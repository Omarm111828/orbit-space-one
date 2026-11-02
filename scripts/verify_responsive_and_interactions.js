import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const localMobileDir = path.resolve(rootDir, 'screenshots', 'mobile');
const artifactMobileDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\mobile';

for (const d of [localMobileDir, artifactMobileDir]) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(500); res.end('err'); }
    else { res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' }); res.end(data); }
  });
});

const PORT = 4190;
const CDP_PORT = 9240;

function createCDPClient(ws) {
  let id = 1;
  const callbacks = new Map();
  ws.addEventListener('message', (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        const cb = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) cb.reject(msg.error);
        else cb.resolve(msg.result);
      }
    } catch {}
  });
  return {
    send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const curId = id++;
        callbacks.set(curId, { resolve, reject });
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    },
  };
}

async function waitForHydration(cdp, timeout = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const res = await cdp.send('Runtime.evaluate', {
      expression: `!!document.getElementById('root') && document.getElementById('root').children.length > 0 && !!document.querySelector('h1')`,
    });
    if (res.result?.value === true) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[Verification] Static server active on http://127.0.0.1:${PORT}`);
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-resp-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  const browserProc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempUserDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    'about:blank',
  ]);

  let wsUrl = '';
  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 200));
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === 'page');
      if (pageTarget?.webSocketDebuggerUrl) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  const cdp = createCDPClient(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const routes = [
    { name: 'home', path: '/' },
    { name: 'destinations', path: '/destinations' },
    { name: 'experience', path: '/experience' },
    { name: 'spacecraft', path: '/spacecraft' },
    { name: 'mission-control', path: '/mission-control' },
    { name: 'booking', path: '/booking' },
  ];

  const viewports = [
    { name: '320px (Mobile Mini)', width: 320, height: 568 },
    { name: '375px (Mobile Std)', width: 375, height: 812, capture: true },
    { name: '768px (Tablet Portrait)', width: 768, height: 1024 },
    { name: '1024px (Small Desktop)', width: 1024, height: 768 },
    { name: '1440px (Desktop Large)', width: 1440, height: 900 },
  ];

  console.log('\n--- 1. RESPONSIVE OVERFLOW & SCREENSHOTS ---');
  for (const vp of viewports) {
    console.log(`\nTesting Viewport: ${vp.name}`);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 2,
      mobile: vp.width < 768,
    });

    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${r.path}` });
      await waitForHydration(cdp);

      // Check overflow
      const overflowCheck = await cdp.send('Runtime.evaluate', {
        expression: `document.documentElement.scrollWidth > window.innerWidth`,
      });
      const hasOverflow = overflowCheck.result?.value;
      console.log(`  [${vp.width}px] Route ${r.path} -> Horizontal Overflow: ${hasOverflow ? 'DETECTED' : 'NONE (PASS)'}`);

      // Capture updated 375px mobile screenshot
      if (vp.capture) {
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const buf = Buffer.from(shot.data, 'base64');
        const localPath = path.join(localMobileDir, `${r.name}_375.png`);
        const artifactPath = path.join(artifactMobileDir, `${r.name}_375.png`);
        fs.writeFileSync(localPath, buf);
        fs.writeFileSync(artifactPath, buf);
        console.log(`    -> Captured updated mobile screenshot: ${localPath} (${buf.length} bytes)`);
      }
    }
  }

  // Restore Desktop Viewport for Full Interactive Regression Suite
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  console.log('\n--- 2. REGRESSION VERIFICATION OF ALL INTERACTIONS ---');
  // Destination Switcher
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
  await waitForHydration(cdp);
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'moon')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const moonOk = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('The Lunar Gateway')`,
  });

  // Spacecraft Tabs
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/spacecraft` });
  await waitForHydration(cdp);
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.toLowerCase().includes('cabin'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const cabinOk = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('6 Private Cocoon Pods')`,
  });

  // Booking Flow Step 1 to 6
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
  await waitForHydration(cdp);

  // Step 1 -> 2
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));

  // Step 2 -> 3
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Passenger Count'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));

  // Step 3 -> 4
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Experience Package'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));

  // Step 4 Fill
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const nameInput = inputs.find(i => i.placeholder && i.placeholder.includes('Julian'));
      const emailInput = inputs.find(i => i.type === 'email');
      if (nameInput) {
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        s.call(nameInput, 'Dr. Sarah Connor');
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
        nameInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (emailInput) {
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        s.call(emailInput, 'sarah.connor@orbit-aero.com');
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`,
  });
  await new Promise((r) => setTimeout(r, 300));

  // Step 4 -> 5
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));

  // Step 5 -> 6
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Lock Demonstration Reservation'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 600));

  const bookingOk = await cdp.send('Runtime.evaluate', {
    expression: `
      document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED') &&
      document.body.innerText.includes('ORBIT PASSENGER MANIFEST')
    `,
  });

  console.log(`\nInteraction Regression Results:`);
  console.log(`  Destination Switcher: ${moonOk.result?.value ? 'PASS' : 'FAIL'}`);
  console.log(`  Spacecraft Cabin Tab: ${cabinOk.result?.value ? 'PASS' : 'FAIL'}`);
  console.log(`  Booking Flow (6 Steps): ${bookingOk.result?.value ? 'PASS' : 'FAIL'}`);

  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(0);
});

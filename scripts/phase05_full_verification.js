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
const desktopDir = path.resolve(rootDir, 'screenshots', 'desktop');
const artifactDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\desktop';

for (const d of [desktopDir, artifactDir]) {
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

const PORT = 4195;
const CDP_PORT = 9245;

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
  console.log(`[Phase 05 Runner] Active on http://127.0.0.1:${PORT}`);
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-phase05-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  const browserProc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempUserDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1440,900',
    `http://127.0.0.1:${PORT}/`,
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
  await cdp.send('Network.enable');

  const consoleErrors = [];
  const networkFailures = [];

  ws.addEventListener('message', (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.method === 'Runtime.consoleAPICalled' && (data.params.type === 'error' || data.params.type === 'exception')) {
        consoleErrors.push(data.params.args.map((a) => a.value || a.description || '').join(' '));
      } else if (data.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(data.params.exceptionDetails?.text || 'Uncaught error');
      } else if (data.method === 'Network.responseReceived' && data.params.response.status >= 400) {
        networkFailures.push({ url: data.params.response.url, status: data.params.response.status });
      }
    } catch {}
  });

  const report = {
    webgl: {},
    threeScenes: {},
    navigation: [],
    interactions: {},
    consoleErrors: 0,
    networkFailures: 0,
  };

  // =========================================================================
  // 1. HOME: 3D Earth Scene Inspection & Capture
  // =========================================================================
  console.log('\n--- 1. HOME: 3D EARTH SCENE ---');
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  await waitForHydration(cdp);
  await new Promise((r) => setTimeout(r, 1200));

  const home3DInspect = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const canvas = document.querySelector('canvas');
      return {
        canvasFound: !!canvas,
        canvasWidth: canvas?.width,
        canvasHeight: canvas?.height,
        hasWebglContext: !!(canvas?.getContext('webgl2') || canvas?.getContext('webgl')),
        h1: document.querySelector('h1')?.innerText,
      };
    })()`,
    returnByValue: true,
  });
  console.log('Home 3D Inspection:', JSON.stringify(home3DInspect.result.value, null, 2));
  report.threeScenes.earth = home3DInspect.result.value;

  // Capture Home Desktop Screenshot with 3D Earth
  const homeShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const homeBuf = Buffer.from(homeShot.data, 'base64');
  fs.writeFileSync(path.join(desktopDir, 'home_1440.png'), homeBuf);
  fs.writeFileSync(path.join(artifactDir, 'home_1440.png'), homeBuf);
  console.log(`  -> Captured home_1440.png (${homeBuf.length} bytes)`);

  // =========================================================================
  // 2. DESTINATIONS: Moon, Mars, Saturn 3D Inspection & Captures
  // =========================================================================
  console.log('\n--- 2. DESTINATIONS: 3D PLANETS (Earth, Moon, Mars, Saturn) ---');
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
  await waitForHydration(cdp);
  await new Promise((r) => setTimeout(r, 800));

  // Capture Destinations Earth view
  const destShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const destBuf = Buffer.from(destShot.data, 'base64');
  fs.writeFileSync(path.join(desktopDir, 'destinations_1440.png'), destBuf);
  fs.writeFileSync(path.join(artifactDir, 'destinations_1440.png'), destBuf);
  console.log(`  -> Captured destinations_1440.png (${destBuf.length} bytes)`);

  // Switch to Moon & capture
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'moon')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 800));
  const moonShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const moonBuf = Buffer.from(moonShot.data, 'base64');
  fs.writeFileSync(path.join(desktopDir, 'destinations_3d_moon_1440.png'), moonBuf);
  fs.writeFileSync(path.join(artifactDir, 'destinations_3d_moon_1440.png'), moonBuf);
  console.log(`  -> Captured destinations_3d_moon_1440.png (${moonBuf.length} bytes)`);

  // Switch to Mars & capture
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'mars')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 800));
  const marsShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const marsBuf = Buffer.from(marsShot.data, 'base64');
  fs.writeFileSync(path.join(desktopDir, 'destinations_3d_mars_1440.png'), marsBuf);
  fs.writeFileSync(path.join(artifactDir, 'destinations_3d_mars_1440.png'), marsBuf);
  console.log(`  -> Captured destinations_3d_mars_1440.png (${marsBuf.length} bytes)`);

  // Switch to Saturn & capture
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'saturn')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 800));
  const saturnShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const saturnBuf = Buffer.from(saturnShot.data, 'base64');
  fs.writeFileSync(path.join(desktopDir, 'destinations_3d_saturn_1440.png'), saturnBuf);
  fs.writeFileSync(path.join(artifactDir, 'destinations_3d_saturn_1440.png'), saturnBuf);
  console.log(`  -> Captured destinations_3d_saturn_1440.png (${saturnBuf.length} bytes)`);

  // =========================================================================
  // 3. CAPTURE ALL REMAINING ROUTES (Experience, Spacecraft, Mission Control, Booking)
  // =========================================================================
  console.log('\n--- 3. REMAINING ROUTE CAPTURES ---');
  const otherRoutes = [
    { name: 'experience', path: '/experience' },
    { name: 'spacecraft', path: '/spacecraft' },
    { name: 'mission-control', path: '/mission-control' },
    { name: 'booking', path: '/booking' },
  ];

  for (const r of otherRoutes) {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${r.path}` });
    await waitForHydration(cdp);
    await new Promise((res) => setTimeout(res, 600));

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(shot.data, 'base64');
    fs.writeFileSync(path.join(desktopDir, `${r.name}_1440.png`), buf);
    fs.writeFileSync(path.join(artifactDir, `${r.name}_1440.png`), buf);
    console.log(`  -> Captured ${r.name}_1440.png (${buf.length} bytes)`);
  }

  // =========================================================================
  // 4. REGRESSION SUITE: ALL INTERACTIONS
  // =========================================================================
  console.log('\n--- 4. INTERACTION REGRESSION CHECK ---');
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

  // Booking Flow
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
  await waitForHydration(cdp);
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Passenger Count'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Experience Package'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const nameInput = inputs.find(i => i.placeholder && i.placeholder.includes('Julian'));
      const emailInput = inputs.find(i => i.type === 'email');
      if (nameInput) {
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        s.call(nameInput, 'Dr. Sarah Connor');
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (emailInput) {
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        s.call(emailInput, 'sarah.connor@orbit-aero.com');
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    })()`,
  });
  await new Promise((r) => setTimeout(r, 300));
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Lock Demonstration Reservation'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 600));

  const bookingOk = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED')`,
  });

  report.interactions = {
    spacecraftCabin: cabinOk.result?.value === true,
    bookingFlow: bookingOk.result?.value === true,
  };

  report.consoleErrors = consoleErrors.length;
  report.networkFailures = networkFailures.length;

  console.log('\n=== PHASE 05 VERIFICATION COMPLETE ===');
  console.log(`Console Errors: ${consoleErrors.length}`);
  console.log(`Network Failures: ${networkFailures.length}`);
  console.log(`Spacecraft Tabs: ${report.interactions.spacecraftCabin ? 'PASS' : 'FAIL'}`);
  console.log(`Booking Flow: ${report.interactions.bookingFlow ? 'PASS' : 'FAIL'}`);

  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(0);
});

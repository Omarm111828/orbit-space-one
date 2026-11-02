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
const diagDir = path.resolve(rootDir, 'diagnostics');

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

const PORT = 4187;
const CDP_PORT = 9237;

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
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-green-'));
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

  const suiteResults = [];

  // 1. Navigation Test for all 6 routes
  const routes = [
    { name: 'Home', path: '/', expect: 'THE UNIVERSE IS YOURS.' },
    { name: 'Destinations', path: '/destinations', expect: 'ORBITAL DESTINATIONS' },
    { name: 'Experience', path: '/experience', expect: 'THE PASSENGER EXPERIENCE' },
    { name: 'Spacecraft', path: '/spacecraft', expect: 'ORBIT STARLINER APEX' },
    { name: 'Mission Control', path: '/mission-control', expect: 'MISSION CONTROL RADAR' },
    { name: 'Booking', path: '/booking', expect: 'CONFIGURE YOUR EXPEDITION' },
  ];

  for (const r of routes) {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${r.path}` });
    await waitForHydration(cdp);

    const h1Res = await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('h1')?.innerText?.trim()`,
    });
    const actualH1 = h1Res.result?.value;
    const passed = actualH1 === r.expect;
    console.log(`[NAV CHECK] Route ${r.path} -> actual: "${actualH1}", expected: "${r.expect}" (Passed: ${passed})`);
    suiteResults.push({ test: `Route ${r.name} (${r.path})`, passed, actualH1 });
  }

  // 2. Destination Switcher Test
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
  await waitForHydration(cdp);

  // Switch to Moon
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'moon')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const moonCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('The Lunar Gateway')`,
  });

  // Switch to Mars
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'mars')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const marsCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Mars Odyssey Horizon')`,
  });

  // Switch to Saturn
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase() === 'saturn')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const saturnCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Saturn Ring Concept')`,
  });

  suiteResults.push({
    test: 'Destination Switcher (Moon, Mars, Saturn)',
    passed: Boolean(moonCheck.result?.value && marsCheck.result?.value && saturnCheck.result?.value),
  });

  // 3. Spacecraft Subsystem Tabs Test
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/spacecraft` });
  await waitForHydration(cdp);

  // Click Cabin Tab
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.toLowerCase().includes('cabin'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const cabinCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('6 Private Cocoon Pods')`,
  });

  // Click Life Support Tab
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.toLowerCase().includes('life support'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const eclssCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Closed-Loop Oxygen Recycling')`,
  });

  // Click Safety Tab
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.toLowerCase().includes('safety'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const safetyCheck = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Full-Envelope SuperDraco Abort')`,
  });

  suiteResults.push({
    test: 'Spacecraft Subsystem Tabs (Cabin, ECLSS, Safety)',
    passed: Boolean(cabinCheck.result?.value && eclssCheck.result?.value && safetyCheck.result?.value),
  });

  // 4. Mission Control Telemetry Test
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/mission-control` });
  await waitForHydration(cdp);

  const mcCheck = await cdp.send('Runtime.evaluate', {
    expression: `
      document.body.innerText.includes('UTC') &&
      document.body.innerText.includes('NOMINAL') &&
      document.querySelectorAll('svg polyline, svg path').length > 0
    `,
  });
  suiteResults.push({ test: 'Mission Control Telemetry & Radar', passed: mcCheck.result?.value === true });

  // 5. Complete 6-Step Booking Flow Test
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
  await waitForHydration(cdp);

  // Step 1 -> Step 2
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const step2Reached = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Select Launch Window')`,
  });

  // Step 2 -> Step 3
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Passenger Count'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const step3Reached = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Number of Explorers')`,
  });

  // Step 3 -> Step 4
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Experience Package'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const step4Reached = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Lead Passenger Information')`,
  });

  // Step 4 Validation Test
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 300));
  const validationPrevented = await cdp.send('Runtime.evaluate', {
    expression: `
      document.body.innerText.includes('Lead passenger name is required.') &&
      document.body.innerText.includes('A valid communication email is required.')
    `,
  });

  // Fill valid inputs
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const nameInput = inputs.find(i => i.placeholder && i.placeholder.includes('Julian'));
      const emailInput = inputs.find(i => i.type === 'email');
      if (nameInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(nameInput, 'Dr. Sarah Connor');
        nameInput.dispatchEvent(new Event('input', { bubbles: true }));
        nameInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (emailInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(emailInput, 'sarah.connor@orbit-aero.com');
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`,
  });
  await new Promise((r) => setTimeout(r, 300));

  // Step 4 -> Step 5
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 400));
  const step5Reached = await cdp.send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('Expedition Dossier Review') && document.body.innerText.includes('Dr. Sarah Connor')`,
  });

  // Step 5 -> Step 6
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Lock Demonstration Reservation'))?.click()`,
  });
  await new Promise((r) => setTimeout(r, 600));
  const step6Reached = await cdp.send('Runtime.evaluate', {
    expression: `
      document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED') &&
      document.body.innerText.includes('ORBIT PASSENGER MANIFEST') &&
      document.body.innerText.includes('Dr. Sarah Connor')
    `,
  });

  suiteResults.push({
    test: 'Booking Flow End-to-End (Steps 1-6 & Validation Guards)',
    passed: Boolean(
      step2Reached.result?.value &&
      step3Reached.result?.value &&
      step4Reached.result?.value &&
      validationPrevented.result?.value &&
      step5Reached.result?.value &&
      step6Reached.result?.value
    ),
  });

  console.log('\n=============================================');
  console.log('       ALL VERIFIED INTERACTION TESTS        ');
  console.log('=============================================');
  suiteResults.forEach((s) => {
    console.log(`  [${s.passed ? 'PASS' : 'FAIL'}] ${s.test}`);
  });
  console.log('=============================================\n');

  fs.writeFileSync(path.join(diagDir, 'verified_green_results.json'), JSON.stringify(suiteResults, null, 2));

  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(0);
});

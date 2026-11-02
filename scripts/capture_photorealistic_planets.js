import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { preview } from 'vite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const PREVIEW_PORT = 4174;
const CDP_PORT = 9260;

const localDesktopDir = path.resolve(rootDir, 'screenshots', 'desktop');
const localMobileDir = path.resolve(rootDir, 'screenshots', 'mobile');
const artifactDesktopDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\desktop';
const artifactMobileDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\mobile';

for (const d of [localDesktopDir, localMobileDir, artifactDesktopDir, artifactMobileDir]) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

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

async function waitForHydration(cdp, timeout = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const res = await cdp.send('Runtime.evaluate', {
      expression: `!!document.getElementById('root') && document.getElementById('root').children.length > 0 && !!document.querySelector('canvas')`,
    });
    if (res.result?.value === true) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

async function capture(cdp, filename, isMobile = false) {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(shot.data, 'base64');
  const localTarget = path.join(isMobile ? localMobileDir : localDesktopDir, filename);
  const artifactTarget = path.join(isMobile ? artifactMobileDir : artifactDesktopDir, filename);
  fs.writeFileSync(localTarget, buf);
  fs.writeFileSync(artifactTarget, buf);
  console.log(`  -> Saved ${filename} (${buf.length} bytes) to workspace & artifacts.`);
}

async function run() {
  console.log('[1/4] Starting Vite programmatic preview on 127.0.0.1:' + PREVIEW_PORT + '...');
  const previewServer = await preview({
    preview: {
      port: PREVIEW_PORT,
      host: '127.0.0.1',
      strictPort: true,
    },
  });

  const resolvedPort = previewServer.httpServer.address().port;
  console.log(`  Preview active on http://127.0.0.1:${resolvedPort}`);

  console.log('\n[2/4] Spawning Chromium headless session with hardware acceleration flags...');
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-planets-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  // Use angle/swiftshader for high-quality WebGL texture rendering in headless mode
  const browserProc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempUserDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    'about:blank',
  ]);

  let wsUrl = '';
  for (let i = 0; i < 30; i++) {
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

  console.log('\n[3/4] Capturing Desktop 1440px Photorealistic Planets:');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // 1. Earth on Destinations
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}/destinations` });
  await waitForHydration(cdp);
  // Wait for textures to decode and render into WebGL
  await new Promise((r) => setTimeout(r, 2000));
  await capture(cdp, 'earth_photoreal_1440.png', false);

  // 2. Moon on Destinations
  console.log('Switching to Moon...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'moon')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1800));
  await capture(cdp, 'moon_photoreal_1440.png', false);

  // 3. Mars on Destinations
  console.log('Switching to Mars...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'mars')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1800));
  await capture(cdp, 'mars_photoreal_1440.png', false);

  // 4. Saturn on Destinations
  console.log('Switching to Saturn...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'saturn')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 2000));
  await capture(cdp, 'saturn_photoreal_1440.png', false);

  console.log('\n[4/4] Capturing Mobile 375px Photorealistic Planets:');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 375,
    height: 812,
    deviceScaleFactor: 2,
    mobile: true,
  });

  // Switch back through mobile
  console.log('Mobile: Earth...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'earth')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1500));
  await capture(cdp, 'earth_photoreal_375.png', true);

  console.log('Mobile: Moon...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'moon')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1500));
  await capture(cdp, 'moon_photoreal_375.png', true);

  console.log('Mobile: Mars...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'mars')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1500));
  await capture(cdp, 'mars_photoreal_375.png', true);

  console.log('Mobile: Saturn...');
  await cdp.send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim().toLowerCase() === 'saturn')?.click()`,
  });
  await new Promise((r) => setTimeout(r, 1800));
  await capture(cdp, 'saturn_photoreal_375.png', true);

  // Test Drag Rotation Interaction
  console.log('\nTesting Drag Interaction...');
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: 187,
    y: 350,
    button: 'left',
    clickCount: 1,
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: 250,
    y: 350,
    button: 'left',
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: 250,
    y: 350,
    button: 'left',
  });
  console.log('  -> Mouse drag dispatched successfully.');

  // Check console errors
  const errRes = await cdp.send('Runtime.evaluate', {
    expression: 'window.__errors || []',
  });
  console.log('Runtime Errors:', errRes.result?.value || 0);

  try {
    browserProc.kill();
    previewServer.httpServer.close();
  } catch {}

  console.log('\n=== ALL PHOTOREALISTIC PLANETARY SCREENSHOTS CAPTURED ===');
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

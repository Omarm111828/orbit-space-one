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
const mobileDir = path.resolve(rootDir, 'screenshots', 'mobile');
const artifactMobileDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\mobile';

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

const PORT = 4198;
const CDP_PORT = 9248;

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
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-mob-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  const browserProc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempDir}`,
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

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 375,
    height: 812,
    deviceScaleFactor: 2,
    mobile: true,
  });

  const routes = ['home', 'destinations'];
  for (const name of routes) {
    const url = name === 'home' ? '/' : `/${name}`;
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${url}` });
    await waitForHydration(cdp);
    await new Promise((r) => setTimeout(r, 1000));
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(shot.data, 'base64');
    fs.writeFileSync(path.join(mobileDir, `${name}_375.png`), buf);
    fs.writeFileSync(path.join(artifactMobileDir, `${name}_375.png`), buf);
    console.log(`Updated mobile 375px: ${name}_375.png (${buf.length} bytes)`);
  }

  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(0);
});

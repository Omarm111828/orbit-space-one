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

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath);
  const mimes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
  };
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(500); res.end('err'); }
    else { res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' }); res.end(data); }
  });
});

const PORT = 4181;
const CDP_PORT = 9231;

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[Diagnostic] Server running on 4181`);
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-target-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  const proc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    `http://127.0.0.1:${PORT}/`,
  ]);

  await new Promise((r) => setTimeout(r, 1200));

  // Inspect /json/list
  const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const targets = await res.json();
  console.log('ALL CDP TARGETS IN /json/list:');
  targets.forEach((t, i) => {
    console.log(`  Target [${i}]: type=${t.type}, url=${t.url}, id=${t.id}`);
  });

  const pageTarget = targets.find((t) => t.type === 'page');
  console.log('\nFOUND PAGE TARGET:', pageTarget?.url, pageTarget?.webSocketDebuggerUrl);

  if (pageTarget) {
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        const onMsg = (event) => {
          const d = JSON.parse(event.data);
          if (d.id === id) {
            ws.removeEventListener('message', onMsg);
            resolve(d.result);
          }
        };
        ws.addEventListener('message', onMsg);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Runtime.enable');
    const evalRes = await send('Runtime.evaluate', {
      expression: `({
        url: window.location.href,
        title: document.title,
        h1: document.querySelector('h1')?.innerText,
        rootChildren: document.getElementById('root')?.children.length,
        bodyTextSnippet: document.body.innerText.slice(0, 150),
      })`,
      returnByValue: true,
    });
    console.log('\nPAGE EVALUATION ON PROPER TARGET:');
    console.log(JSON.stringify(evalRes.value, null, 2));
  }

  proc.kill();
  fs.rmSync(tempDir, { recursive: true, force: true });
  server.close();
  process.exit(0);
});

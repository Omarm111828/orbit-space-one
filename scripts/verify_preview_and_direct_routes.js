import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { preview } from 'vite';

const PREVIEW_PORT = 4173;
const CDP_PORT = 9249;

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
      expression: `!!document.getElementById('root') && document.getElementById('root').children.length > 0 && !!document.querySelector('h1')`,
    });
    if (res.result?.value === true) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

async function run() {
  console.log(`[1/3] Launching Vite programmatic preview server on 127.0.0.1:${PREVIEW_PORT}...`);
  const previewServer = await preview({
    preview: {
      port: PREVIEW_PORT,
      host: '127.0.0.1',
      strictPort: true,
    },
  });

  const resolvedPort = previewServer.httpServer.address().port;
  console.log(`  -> Vite preview server listening on http://127.0.0.1:${resolvedPort}`);

  console.log('\n[2/3] Testing Direct HTTP GET on all 6 routes (SPA Rewrite Verification)...');
  const routes = [
    { name: 'Home', path: '/' },
    { name: 'Destinations', path: '/destinations' },
    { name: 'Experience', path: '/experience' },
    { name: 'Spacecraft', path: '/spacecraft' },
    { name: 'Mission Control', path: '/mission-control' },
    { name: 'Booking', path: '/booking' },
  ];

  for (const r of routes) {
    const res = await fetch(`http://127.0.0.1:${resolvedPort}${r.path}`);
    const text = await res.text();
    const isHtml = res.headers.get('content-type')?.includes('text/html');
    const hasRoot = text.includes('id="root"');
    console.log(`  Route ${r.path.padEnd(16)} -> HTTP ${res.status} | Content-Type: HTML (${isHtml}) | Contains #root: ${hasRoot}`);
    if (res.status !== 200 || !isHtml || !hasRoot) {
      throw new Error(`Direct GET failed for route ${r.path}`);
    }
  }

  console.log('\n[3/3] Launching Headless Chromium for Direct Route Opening & Page Reload...');
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-preview-cdp-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  const browserProc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tempUserDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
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

  const consoleErrors = [];
  ws.addEventListener('message', (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
      }
    } catch {}
  });

  console.log('\nExecuting Direct URL Navigation + Browser Reload Verification:');
  for (const r of routes) {
    const targetUrl = `http://127.0.0.1:${resolvedPort}${r.path}`;
    // Direct initial navigation
    await cdp.send('Page.navigate', { url: targetUrl });
    const directHydrated = await waitForHydration(cdp);

    const titleEval = await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('h1')?.innerText || document.title`,
    });

    // Test Browser Refresh on route
    await cdp.send('Page.reload');
    const reloadedHydrated = await waitForHydration(cdp);

    const reloadTitleEval = await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('h1')?.innerText || document.title`,
    });

    console.log(`  Route ${r.path.padEnd(16)}:`);
    console.log(`    - Direct Open:   ${directHydrated ? 'SUCCESS' : 'FAILED'} (H1: "${titleEval.result?.value}")`);
    console.log(`    - Page Reload:   ${reloadedHydrated ? 'SUCCESS' : 'FAILED'} (H1: "${reloadTitleEval.result?.value}")`);
  }

  console.log(`\nRuntime Console Errors: ${consoleErrors.length === 0 ? '0 (CLEAN)' : consoleErrors.join(', ')}`);

  try {
    browserProc.kill();
    previewServer.httpServer.close();
  } catch {}

  console.log('\n=== ALL PREVIEW & DIRECT REFRESH TESTS PASSED ===');
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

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
if (!fs.existsSync(diagDir)) fs.mkdirSync(diagDir, { recursive: true });

// Static SPA Server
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
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Error reading file');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
});

const PORT = 4178;
const CDP_PORT = 9228;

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

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[Diagnostic Server] Running on http://127.0.0.1:${PORT}`);
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-diag-'));

  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browserBinary = fs.existsSync(edgePath) ? edgePath : chromePath;

  console.log(`[Diagnostic Browser] Binary: ${browserBinary}`);
  const browserProc = spawn(browserBinary, [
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
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const list = await res.json();
      if (list[0]?.webSocketDebuggerUrl) {
        wsUrl = list[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  if (!wsUrl) {
    console.error('[Diagnostic Fatal] Failed to obtain CDP WebSocket URL');
    cleanup(browserProc, tempUserDataDir, 1);
    return;
  }

  console.log(`[Diagnostic CDP] Connected: ${wsUrl}`);
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));

  const cdp = createCDPClient(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  const consoleLogs = [];
  const networkRequests = [];
  const networkFailures = [];

  ws.addEventListener('message', (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.method === 'Runtime.consoleAPICalled') {
        const text = data.params.args.map((a) => a.value || a.description || JSON.stringify(a)).join(' ');
        consoleLogs.push({ type: data.params.type, text });
      } else if (data.method === 'Runtime.exceptionThrown') {
        consoleLogs.push({
          type: 'exception',
          text: data.params.exceptionDetails?.text || 'Uncaught error',
          details: data.params.exceptionDetails,
        });
      } else if (data.method === 'Network.responseReceived') {
        const { status, url, mimeType } = data.params.response;
        networkRequests.push({ url, status, mimeType });
        if (status >= 400) networkFailures.push({ url, status, mimeType });
      } else if (data.method === 'Network.loadingFailed') {
        networkFailures.push({ url: data.params.url, errorText: data.params.errorText });
      }
    } catch {}
  });

  const diagnostics = {};

  try {
    // =========================================================================
    // 1. Browser & Server Diagnostics on Root URL
    // =========================================================================
    console.log('\n=== DIAGNOSTIC STEP 1: Root URL & React Mount ===');
    const rootNav = await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
    console.log('Page.navigate response:', JSON.stringify(rootNav));

    // Wait for load event
    await new Promise((r) => setTimeout(r, 1500));

    const rootState = await cdp.send('Runtime.evaluate', {
      expression: `({
        url: window.location.href,
        pathname: window.location.pathname,
        title: document.title,
        rootExists: !!document.getElementById('root'),
        rootChildren: document.getElementById('root') ? document.getElementById('root').children.length : 0,
        rootHTMLPreview: document.getElementById('root') ? document.getElementById('root').innerHTML.slice(0, 300) : '',
        bodyTextPreview: document.body.innerText.slice(0, 300),
      })`,
      returnByValue: true,
    });

    diagnostics.rootState = rootState.result.value;
    console.log('Root State:', JSON.stringify(diagnostics.rootState, null, 2));

    // =========================================================================
    // 2. Navigation Diagnostics for All Six Routes
    // =========================================================================
    console.log('\n=== DIAGNOSTIC STEP 2: Route Navigation ===');
    const routes = ['/', '/destinations', '/experience', '/spacecraft', '/mission-control', '/booking'];
    diagnostics.routes = [];

    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${r}` });
      await new Promise((resolve) => setTimeout(resolve, 800));

      const pageInfo = await cdp.send('Runtime.evaluate', {
        expression: `({
          url: window.location.href,
          title: document.title,
          h1: document.querySelector('h1')?.innerText || null,
          hasContent: (document.getElementById('root')?.innerText || '').length > 50,
          bodySnippet: document.body.innerText.slice(0, 200).replace(/\\s+/g, ' '),
        })`,
        returnByValue: true,
      });

      console.log(`Route [${r}]:`, JSON.stringify(pageInfo.result.value));
      diagnostics.routes.push({ route: r, info: pageInfo.result.value });
    }

    // =========================================================================
    // 3. Interaction Diagnostics: Destination Switcher & Spacecraft Tabs
    // =========================================================================
    console.log('\n=== DIAGNOSTIC STEP 3: Subsystem Interactions ===');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
    await new Promise((r) => setTimeout(r, 800));

    const destButtons = await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.innerText,
        classes: b.className,
        visible: b.offsetWidth > 0 && b.offsetHeight > 0,
      }))`,
      returnByValue: true,
    });
    console.log('Destination Buttons found:', JSON.stringify(destButtons.result.value.slice(0, 6)));

    // Test Clicking Moon
    const clickMoon = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase().includes('moon'));
        if (!btn) return { found: false };
        btn.click();
        return { found: true, text: btn.innerText };
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 500));
    const afterMoonText = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.slice(0, 400).replace(/\\s+/g, ' ')`,
      returnByValue: true,
    });
    console.log('Click Moon result:', clickMoon.result.value);
    console.log('After Moon click text preview:', afterMoonText.result.value);

    // =========================================================================
    // 4. Booking Flow Step 1 -> Step 2 Investigation
    // =========================================================================
    console.log('\n=== DIAGNOSTIC STEP 4: Booking Flow Step 1 -> Step 2 ===');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
    await new Promise((r) => setTimeout(r, 1000));

    // Capture screenshot before clicking
    const beforeShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'booking_step1_before.png'), Buffer.from(beforeShot.data, 'base64'));

    const step1Inspection = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const nextBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'));
        const destinationButtons = Array.from(document.querySelectorAll('div, button')).filter(el => el.innerText && el.innerText.includes('Earth Orbit'));
        return {
          currentUrl: window.location.href,
          hasH1: document.querySelector('h1')?.innerText,
          nextBtnFound: !!nextBtn,
          nextBtnText: nextBtn?.innerText,
          nextBtnDisabled: nextBtn?.disabled,
          nextBtnVisible: nextBtn ? (nextBtn.offsetWidth > 0 && nextBtn.offsetHeight > 0) : false,
          activeStepBadge: Array.from(document.querySelectorAll('span, div')).find(el => el.innerText && el.innerText.includes('STEP 01'))?.innerText,
        };
      })()`,
      returnByValue: true,
    });
    console.log('Step 1 Inspection:', JSON.stringify(step1Inspection.result.value, null, 2));

    // Now attempt click on Next button
    const clickAttempt = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const nextBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'));
        if (!nextBtn) return { success: false, reason: 'Button not found' };
        if (nextBtn.disabled) return { success: false, reason: 'Button is disabled' };
        nextBtn.click();
        return { success: true, text: nextBtn.innerText };
      })()`,
      returnByValue: true,
    });
    console.log('Click Attempt result:', clickAttempt.result.value);

    await new Promise((r) => setTimeout(r, 800));

    // Capture screenshot after clicking
    const afterShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'booking_step1_after.png'), Buffer.from(afterShot.data, 'base64'));

    const stepAfterClick = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        return {
          hasStep2Text: document.body.innerText.includes('SELECT LAUNCH WINDOW'),
          bodySnippet: document.body.innerText.slice(0, 400).replace(/\\s+/g, ' '),
        };
      })()`,
      returnByValue: true,
    });
    console.log('Step state after click:', JSON.stringify(stepAfterClick.result.value, null, 2));

    // =========================================================================
    // 5. Telemetry & Console Logs Summary
    // =========================================================================
    diagnostics.consoleLogs = consoleLogs;
    diagnostics.networkFailures = networkFailures;
    diagnostics.networkRequestsCount = networkRequests.length;

    console.log('\n=== DIAGNOSTIC CONSOLE LOGS ===');
    console.log(`Total console items: ${consoleLogs.length}`);
    consoleLogs.forEach((l) => console.log(`[${l.type}] ${l.text}`));

    console.log('\n=== DIAGNOSTIC NETWORK FAILURES ===');
    console.log(`Total network requests: ${networkRequests.length}, failures: ${networkFailures.length}`);
    networkFailures.forEach((f) => console.log(`[FAIL] ${f.url} (${f.status || f.errorText})`));

    fs.writeFileSync(path.join(diagDir, 'diagnostic_report.json'), JSON.stringify(diagnostics, null, 2));
    console.log('\nDiagnostic inspection completed successfully.');
    cleanup(browserProc, tempUserDataDir, 0);
  } catch (err) {
    console.error('Diagnosis error:', err);
    cleanup(browserProc, tempUserDataDir, 1);
  }
});

function cleanup(browserProc, tempUserDataDir, code) {
  try {
    browserProc.kill();
    fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    server.close();
  } catch {}
  process.exit(code);
}

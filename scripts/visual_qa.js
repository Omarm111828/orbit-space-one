import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const artifactDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots';
const localScreenshotsDir = path.resolve(rootDir, 'screenshots');

// Ensure screenshot directories exist
for (const dir of [
  localScreenshotsDir,
  path.join(localScreenshotsDir, 'desktop'),
  path.join(localScreenshotsDir, 'mobile'),
  artifactDir,
  path.join(artifactDir, 'desktop'),
  path.join(artifactDir, 'mobile'),
]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 1. Static SPA Server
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

const PORT = 4173;
server.listen(PORT, async () => {
  console.log(`[QA Server] Running on http://127.0.0.1:${PORT}`);
  await runBrowserTests();
});

// Helper for CDP requests
function createCDPClient(ws) {
  let id = 1;
  const callbacks = new Map();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && callbacks.has(msg.id)) {
      callbacks.get(msg.id)(msg.result, msg.error);
      callbacks.delete(msg.id);
    }
  };

  return {
    send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const curId = id++;
        callbacks.set(curId, (res, err) => {
          if (err) reject(err);
          else resolve(res);
        });
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    },
  };
}

async function runBrowserTests() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browserBinary = fs.existsSync(edgePath) ? edgePath : chromePath;

  console.log(`[QA Browser] Launching: ${browserBinary}`);

  const browserProc = spawn(browserBinary, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--hide-scrollbars',
    'about:blank',
  ]);

  // Wait 2.5s for remote debugging port
  await new Promise((r) => setTimeout(r, 2500));

  let wsUrl = '';
  try {
    const res = await fetch('http://127.0.0.1:9222/json/list');
    const tabs = await res.json();
    wsUrl = tabs[0]?.webSocketDebuggerUrl;
    if (!wsUrl) throw new Error('No webSocketDebuggerUrl found');
  } catch (err) {
    console.error('[QA Error] Could not connect to remote debugging port:', err.message);
    cleanup(browserProc, 1);
    return;
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  console.log('[QA Browser] Connected via Chrome DevTools Protocol');

  const cdp = createCDPClient(ws);

  // Enable Page, Runtime, DOM
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('DOM.enable');

  const consoleLogs = [];
  ws.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.consoleAPICalled') {
      const text = data.params.args.map((a) => a.value || a.description || '').join(' ');
      consoleLogs.push(`[Console ${data.params.type}] ${text}`);
    }
    if (data.method === 'Runtime.exceptionThrown') {
      consoleLogs.push(`[Exception] ${data.params.exceptionDetails.text}`);
    }
  });

  const routes = [
    { name: 'home', path: '/' },
    { name: 'destinations', path: '/destinations' },
    { name: 'experience', path: '/experience' },
    { name: 'spacecraft', path: '/spacecraft' },
    { name: 'mission-control', path: '/mission-control' },
    { name: 'booking', path: '/booking' },
  ];

  const testResults = {
    screenshots: [],
    interactions: [],
    consoleIssues: [],
  };

  try {
    for (const route of routes) {
      console.log(`\n[Testing Route] ${route.path}`);
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${route.path}` });
      await new Promise((r) => setTimeout(r, 1200));

      // 1. Desktop Screenshot (1440x900)
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await new Promise((r) => setTimeout(r, 600));

      const desktopShot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const desktopBuffer = Buffer.from(desktopShot.data, 'base64');

      const localDesktopPath = path.join(localScreenshotsDir, 'desktop', `${route.name}_1440.png`);
      const artifactDesktopPath = path.join(artifactDir, 'desktop', `${route.name}_1440.png`);
      fs.writeFileSync(localDesktopPath, desktopBuffer);
      fs.writeFileSync(artifactDesktopPath, desktopBuffer);
      console.log(`  -> Desktop screenshot saved: ${localDesktopPath} (${desktopBuffer.length} bytes)`);
      testResults.screenshots.push({ route: route.path, mode: 'desktop', path: localDesktopPath, bytes: desktopBuffer.length });

      // 2. Mobile Screenshot (375x812)
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 375,
        height: 812,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await new Promise((r) => setTimeout(r, 600));

      const mobileShot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const mobileBuffer = Buffer.from(mobileShot.data, 'base64');

      const localMobilePath = path.join(localScreenshotsDir, 'mobile', `${route.name}_375.png`);
      const artifactMobilePath = path.join(artifactDir, 'mobile', `${route.name}_375.png`);
      fs.writeFileSync(localMobilePath, mobileBuffer);
      fs.writeFileSync(artifactMobilePath, mobileBuffer);
      console.log(`  -> Mobile screenshot saved: ${localMobilePath} (${mobileBuffer.length} bytes)`);
      testResults.screenshots.push({ route: route.path, mode: 'mobile', path: localMobilePath, bytes: mobileBuffer.length });
    }

    // 3. Test Interactive Features on Desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Test Destination Switcher
    console.log('\n[Testing Interaction] Destinations Switcher');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
    await new Promise((r) => setTimeout(r, 1000));
    const marsBtn = await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('mars'));
        if (btn) { btn.click(); true; } else { false; }
      `,
    });
    console.log(`  -> Clicked Mars destination button: ${marsBtn.result.value}`);
    await new Promise((r) => setTimeout(r, 800));
    const marsHeading = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Mars Odyssey Horizon')`,
    });
    console.log(`  -> Mars details displayed: ${marsHeading.result.value}`);
    testResults.interactions.push({ test: 'Destinations Switcher', pass: marsHeading.result.value === true });

    // Test Spacecraft Subsystem Tabs
    console.log('\n[Testing Interaction] Spacecraft Subsystem Tabs');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/spacecraft` });
    await new Promise((r) => setTimeout(r, 1000));
    const cabinTab = await cdp.send('Runtime.evaluate', {
      expression: `
        const tab = Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.textContent.includes('Cabin'));
        if (tab) { tab.click(); true; } else { false; }
      `,
    });
    console.log(`  -> Clicked Cabin tab: ${cabinTab.result.value}`);
    await new Promise((r) => setTimeout(r, 600));
    const cabinContent = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('6 Private Cocoon Pods')`,
    });
    console.log(`  -> Cabin content verified: ${cabinContent.result.value}`);
    testResults.interactions.push({ test: 'Spacecraft Tabs', pass: cabinContent.result.value === true });

    // Test Full Booking Flow
    console.log('\n[Testing Interaction] Complete Booking Flow');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
    await new Promise((r) => setTimeout(r, 1000));

    // Step 1 -> Next
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Launch Window'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));
    console.log('  -> Advanced to Step 2');

    // Step 2 -> Next
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Passenger Count'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));
    console.log('  -> Advanced to Step 3');

    // Step 3 -> Next
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Experience Package'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));
    console.log('  -> Advanced to Step 4');

    // Step 4: Fill form
    await cdp.send('Runtime.evaluate', {
      expression: `
        const inputs = Array.from(document.querySelectorAll('input'));
        const nameInput = inputs.find(i => i.placeholder.includes('Julian'));
        const emailInput = inputs.find(i => i.type === 'email');
        if (nameInput) {
          nameInput.value = 'Dr. Julian Sterling';
          nameInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (emailInput) {
          emailInput.value = 'julian.sterling@cosmic.org';
          emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Review Expedition Summary'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));
    console.log('  -> Advanced to Step 5 (Summary)');

    // Step 5: Lock confirmation
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Lock Demonstration Reservation'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 800));

    // Step 6: Verify confirmation pass
    const confirmationResult = await cdp.send('Runtime.evaluate', {
      expression: `
        document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED') &&
        document.body.innerText.includes('Dr. Julian Sterling')
      `,
    });
    console.log(`  -> Reached Step 6 Confirmation: ${confirmationResult.result.value}`);
    testResults.interactions.push({ test: 'Booking 6-Step Flow', pass: confirmationResult.result.value === true });

    // Capture Confirmation Screen Screenshot
    const confirmShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const confirmBuffer = Buffer.from(confirmShot.data, 'base64');
    fs.writeFileSync(path.join(localScreenshotsDir, 'desktop', 'booking_confirmation_1440.png'), confirmBuffer);
    fs.writeFileSync(path.join(artifactDir, 'desktop', 'booking_confirmation_1440.png'), confirmBuffer);
    console.log('  -> Captured booking confirmation pass screenshot');

    // Output final summary
    console.log('\n=== VISUAL QA AUTOMATION REPORT ===');
    console.log(`Total Screenshots: ${testResults.screenshots.length + 1}`);
    console.log('Interactions:');
    testResults.interactions.forEach((i) => console.log(`  - ${i.test}: ${i.pass ? 'PASS' : 'FAIL'}`));
    console.log('Console Messages / Errors:');
    if (consoleLogs.length === 0) {
      console.log('  (Clean - zero runtime errors or warnings detected)');
    } else {
      consoleLogs.forEach((l) => console.log(`  ${l}`));
    }
  } catch (err) {
    console.error('[QA Run Error]:', err);
  } finally {
    cleanup(browserProc, 0);
  }
}

function cleanup(browserProc, code) {
  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(code);
}

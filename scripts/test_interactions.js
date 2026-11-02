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
const artifactDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots\\desktop';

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

const PORT = 4175;
const CDP_PORT = 9225;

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
  console.log(`[QA Server] Running on http://127.0.0.1:${PORT}`);
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-edge-qa-'));
  
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browserBinary = fs.existsSync(edgePath) ? edgePath : chromePath;

  console.log(`[QA Browser] Spawning: ${browserBinary}`);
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
    console.error('[QA Fatal] Failed to obtain CDP WebSocket debugger URL.');
    cleanup(browserProc, tempUserDataDir, 1);
    return;
  }

  console.log(`[QA CDP] Connected to: ${wsUrl}`);
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));

  const cdp = createCDPClient(ws);

  // Enable telemetry domains
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  const consoleLogs = [];
  const networkErrors = [];

  ws.addEventListener('message', (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.method === 'Runtime.consoleAPICalled') {
        const text = data.params.args.map((a) => a.value || a.description || '').join(' ');
        consoleLogs.push({ type: data.params.type, text });
      } else if (data.method === 'Runtime.exceptionThrown') {
        consoleLogs.push({ type: 'error', text: data.params.exceptionDetails?.text || 'Uncaught error' });
      } else if (data.method === 'Network.responseReceived') {
        const { status, url } = data.params.response;
        if (status >= 400) {
          networkErrors.push({ url, status });
        }
      } else if (data.method === 'Network.loadingFailed') {
        networkErrors.push({ url: data.params.url, errorText: data.params.errorText });
      }
    } catch {}
  });

  const testResults = {
    navigation: [],
    destinationSwitcher: null,
    spacecraftTabs: null,
    missionControl: null,
    bookingFlow: null,
    consoleSummary: { errors: 0, warnings: 0, logs: 0 },
    networkSummary: { failed: 0 },
  };

  try {
    // ----------------------------------------------------
    // TEST 1: Navigation Between All Six Pages
    // ----------------------------------------------------
    const pagesToTest = [
      { name: 'Home', path: '/', expectText: 'HUMANITY BEYOND ORBIT' },
      { name: 'Destinations', path: '/destinations', expectText: 'ORBITAL DESTINATIONS' },
      { name: 'Experience', path: '/experience', expectText: 'THE EXPEDITION' },
      { name: 'Spacecraft', path: '/spacecraft', expectText: 'ORBIT STARLINER APEX' },
      { name: 'Mission Control', path: '/mission-control', expectText: 'MISSION CONTROL RADAR' },
      { name: 'Booking', path: '/booking', expectText: 'CONFIGURE YOUR EXPEDITION' },
    ];

    console.log('\n--- 1. Testing Page Navigation ---');
    for (const page of pagesToTest) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${page.path}` });
      await new Promise((r) => setTimeout(r, 600));

      const res = await cdp.send('Runtime.evaluate', {
        expression: `document.body.innerText.includes('${page.expectText}')`,
      });
      const passed = res.result?.value === true;
      testResults.navigation.push({ page: page.name, path: page.path, passed });
      console.log(`  Navigation to ${page.name} (${page.path}): ${passed ? 'PASS' : 'FAIL'}`);
    }

    // ----------------------------------------------------
    // TEST 2: Destination Switching
    // ----------------------------------------------------
    console.log('\n--- 2. Testing Destination Switching ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
    await new Promise((r) => setTimeout(r, 800));

    // Switch to Moon
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.toLowerCase().includes('moon'));
        if (btn) btn.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const moonCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Lunar Gateway Artemis')`,
    });

    // Switch to Mars
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.toLowerCase().includes('mars'));
        if (btn) btn.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const marsCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Mars Odyssey Horizon')`,
    });

    // Switch to Saturn
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.toLowerCase().includes('saturn'));
        if (btn) btn.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const saturnCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Saturn Grand Voyager')`,
    });

    const destPassed = moonCheck.result?.value && marsCheck.result?.value && saturnCheck.result?.value;
    testResults.destinationSwitcher = {
      passed: Boolean(destPassed),
      moon: moonCheck.result?.value,
      mars: marsCheck.result?.value,
      saturn: saturnCheck.result?.value,
    };
    console.log(`  Destination Switcher (Moon, Mars, Saturn): ${destPassed ? 'PASS' : 'FAIL'}`);

    // ----------------------------------------------------
    // TEST 3: Spacecraft Subsystem Tabs
    // ----------------------------------------------------
    console.log('\n--- 3. Testing Spacecraft Subsystem Tabs ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/spacecraft` });
    await new Promise((r) => setTimeout(r, 800));

    // Click Cabin Tab
    await cdp.send('Runtime.evaluate', {
      expression: `
        const tab = Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.textContent.includes('Cabin'));
        if (tab) tab.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const cabinTabCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('6 Private Cocoon Pods')`,
    });

    // Click ECLSS Tab
    await cdp.send('Runtime.evaluate', {
      expression: `
        const tab = Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.textContent.includes('Life Support'));
        if (tab) tab.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const eclssTabCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Quad-Redundant Sabatier')`,
    });

    // Click Safety Tab
    await cdp.send('Runtime.evaluate', {
      expression: `
        const tab = Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.textContent.includes('Safety'));
        if (tab) tab.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 400));
    const safetyTabCheck = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('PICA-X Dual Heat Shield')`,
    });

    const tabsPassed = cabinTabCheck.result?.value && eclssTabCheck.result?.value && safetyTabCheck.result?.value;
    testResults.spacecraftTabs = {
      passed: Boolean(tabsPassed),
      cabin: cabinTabCheck.result?.value,
      eclss: eclssTabCheck.result?.value,
      safety: safetyTabCheck.result?.value,
    };
    console.log(`  Spacecraft Subsystem Tabs (Cabin, Life Support, Safety): ${tabsPassed ? 'PASS' : 'FAIL'}`);

    // ----------------------------------------------------
    // TEST 4: Mission Control Telemetry
    // ----------------------------------------------------
    console.log('\n--- 4. Testing Mission Control Telemetry ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/mission-control` });
    await new Promise((r) => setTimeout(r, 800));

    const mcTelemetryCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        const hasClock = document.body.innerText.includes('UTC');
        const hasVelocity = document.body.innerText.includes('km/s');
        const hasAltitude = document.body.innerText.includes('km');
        const hasSvgTrack = document.querySelectorAll('svg polyline, svg path').length > 0;
        const hasTelemetryBadges = document.body.innerText.includes('NOMINAL');
        hasClock && hasVelocity && hasAltitude && hasSvgTrack && hasTelemetryBadges;
      `,
    });
    const mcPassed = mcTelemetryCheck.result?.value === true;
    testResults.missionControl = {
      passed: mcPassed,
    };
    console.log(`  Mission Control Telemetry & Radar Rendering: ${mcPassed ? 'PASS' : 'FAIL'}`);

    // ----------------------------------------------------
    // TEST 5: Complete Booking Flow (6 Steps)
    // ----------------------------------------------------
    console.log('\n--- 5. Testing Complete Booking Flow ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
    await new Promise((r) => setTimeout(r, 800));

    // Step 1: Destination Selection (Select Moon)
    await cdp.send('Runtime.evaluate', {
      expression: `
        const moonCard = Array.from(document.querySelectorAll('button, div')).find(el => el.textContent.includes('The Moon'));
        if (moonCard) moonCard.click();
      `,
    });
    await new Promise((r) => setTimeout(r, 300));

    // Advance to Step 2
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Launch Window'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));
    const step2Check = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('SELECT LAUNCH WINDOW')`,
    });
    console.log(`  -> Advanced to Step 2 (Launch Window): ${step2Check.result?.value}`);

    // Advance to Step 3
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Passenger Count'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));
    const step3Check = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('PASSENGERS & SUITE')`,
    });
    console.log(`  -> Advanced to Step 3 (Passengers & Suite): ${step3Check.result?.value}`);

    // Advance to Step 4
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed to Experience Package'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));
    const step4Check = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('PRIMARY PASSENGER DOSSIER')`,
    });
    console.log(`  -> Advanced to Step 4 (Passenger Dossier): ${step4Check.result?.value}`);

    // Validation Check on Step 4: Click Next with empty required fields
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Review Expedition Summary'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 300));
    const validationCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        const hasNameError = document.body.innerText.includes('Full legal name is required');
        const hasEmailError = document.body.innerText.includes('Valid email is required');
        hasNameError && hasEmailError;
      `,
    });
    console.log(`  -> Form Validation on Step 4: ${validationCheck.result?.value ? 'PASS (Properly prevented progression)' : 'FAIL'}`);

    // Fill valid passenger dossier data
    await cdp.send('Runtime.evaluate', {
      expression: `
        const inputs = Array.from(document.querySelectorAll('input'));
        const nameInput = inputs.find(i => i.placeholder && i.placeholder.includes('Julian'));
        const emailInput = inputs.find(i => i.type === 'email');
        if (nameInput) {
          nameInput.value = 'Dr. Sarah Connor';
          nameInput.dispatchEvent(new Event('input', { bubbles: true }));
          nameInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (emailInput) {
          emailInput.value = 'sarah.connor@orbit-aero.com';
          emailInput.dispatchEvent(new Event('input', { bubbles: true }));
          emailInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
      `,
    });
    await new Promise((r) => setTimeout(r, 400));

    // Advance to Step 5 (Summary)
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Review Expedition Summary'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));
    const step5Check = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('EXPEDITION SUMMARY') && document.body.innerText.includes('Dr. Sarah Connor')`,
    });
    console.log(`  -> Advanced to Step 5 (Expedition Summary): ${step5Check.result?.value}`);

    // Advance to Step 6 (Confirmation)
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Lock Demonstration Reservation'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));
    const step6Check = await cdp.send('Runtime.evaluate', {
      expression: `
        document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED') &&
        document.body.innerText.includes('Dr. Sarah Connor') &&
        document.body.innerText.includes('CONFIRMATION CODE')
      `,
    });
    console.log(`  -> Reached Step 6 (Boarding Pass Confirmation): ${step6Check.result?.value}`);

    // Save Confirmation Screenshot
    const confirmShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const confirmBuf = Buffer.from(confirmShot.data, 'base64');
    const localConfirmPath = path.join(rootDir, 'screenshots', 'desktop', 'booking_confirmation_1440.png');
    const artifactConfirmPath = path.join(artifactDir, 'booking_confirmation_1440.png');
    fs.writeFileSync(localConfirmPath, confirmBuf);
    fs.writeFileSync(artifactConfirmPath, confirmBuf);
    console.log(`  -> Saved confirmation pass screenshot (${confirmBuf.length} bytes)`);

    testResults.bookingFlow = {
      passed: Boolean(step2Check.result?.value && step3Check.result?.value && step4Check.result?.value && validationCheck.result?.value && step5Check.result?.value && step6Check.result?.value),
      validationGuardsWorking: validationCheck.result?.value,
      confirmationCodeGenerated: step6Check.result?.value,
    };

    // ----------------------------------------------------
    // CONSOLE & NETWORK SUMMARY
    // ----------------------------------------------------
    testResults.consoleSummary.errors = consoleLogs.filter((l) => l.type === 'error').length;
    testResults.consoleSummary.warnings = consoleLogs.filter((l) => l.type === 'warning').length;
    testResults.consoleSummary.logs = consoleLogs.length;
    testResults.networkSummary.failed = networkErrors.length;

    console.log('\n=== COMPREHENSIVE QA RESULTS SUMMARY ===');
    console.log(JSON.stringify(testResults, null, 2));

    console.log('\nConsole Errors & Exceptions:');
    const errorsOnly = consoleLogs.filter((l) => l.type === 'error');
    if (errorsOnly.length === 0) {
      console.log('  [PASS] 0 Console Errors');
    } else {
      errorsOnly.forEach((e) => console.log(`  [CONSOLE ERROR] ${e.text}`));
    }

    console.log('\nNetwork Failures (HTTP >= 400 or aborted):');
    if (networkErrors.length === 0) {
      console.log('  [PASS] 0 Network Failures');
    } else {
      networkErrors.forEach((n) => console.log(`  [NET ERROR] ${n.url} (${n.status || n.errorText})`));
    }

    // Write results JSON file for final reporting
    fs.writeFileSync(
      path.join(rootDir, 'test_results.json'),
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          testResults,
          consoleLogs,
          networkErrors,
        },
        null,
        2
      )
    );

    cleanup(browserProc, tempUserDataDir, 0);
  } catch (err) {
    console.error('[QA Test Runner Error]:', err);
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

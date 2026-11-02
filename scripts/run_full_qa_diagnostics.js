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
const screenshotsDir = path.resolve(rootDir, 'screenshots', 'desktop');

if (!fs.existsSync(diagDir)) fs.mkdirSync(diagDir, { recursive: true });
if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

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
      res.end('Server error');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
});

const PORT = 4182;
const CDP_PORT = 9232;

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
  console.log(`[Diagnostic Runner] HTTP Server active on http://127.0.0.1:${PORT}`);
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-full-diag-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  console.log(`[Diagnostic Runner] Spawning Edge on CDP port ${CDP_PORT}`);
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

  // Wait for remote debugging port
  let wsUrl = '';
  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 200));
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const targets = await res.json();
      // FIX ROOT CAUSE: Specifically find target with type === 'page'
      const pageTarget = targets.find((t) => t.type === 'page');
      if (pageTarget?.webSocketDebuggerUrl) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        console.log(`[Diagnostic Runner] Successfully located PAGE target (ID: ${pageTarget.id})`);
        break;
      }
    } catch {}
  }

  if (!wsUrl) {
    console.error('[Diagnostic Fatal] Failed to connect to Edge page target');
    cleanup(browserProc, tempUserDataDir, 1);
    return;
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  const cdp = createCDPClient(ws);

  // Enable telemetry domains
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  const consoleLogs = [];
  const networkEvents = [];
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
          text: data.params.exceptionDetails?.text || 'Uncaught exception',
          details: data.params.exceptionDetails,
        });
      } else if (data.method === 'Network.responseReceived') {
        const { status, url, mimeType } = data.params.response;
        networkEvents.push({ url, status, mimeType });
        if (status >= 400) networkFailures.push({ url, status, mimeType });
      } else if (data.method === 'Network.loadingFailed') {
        networkFailures.push({ url: data.params.url, errorText: data.params.errorText });
      }
    } catch {}
  });

  const fullReport = {
    serverAndBrowser: {},
    navigationTests: [],
    subsystemInteractions: {},
    bookingInvestigation: {},
    consoleSummary: {},
    networkSummary: {},
  };

  try {
    // -------------------------------------------------------------------------
    // 1. Root & React Diagnostics
    // -------------------------------------------------------------------------
    console.log('\n--- 1. BROWSER & SERVER DIAGNOSTICS ---');
    await new Promise((r) => setTimeout(r, 1000));

    const rootEval = await cdp.send('Runtime.evaluate', {
      expression: `({
        url: window.location.href,
        title: document.title,
        rootNodeFound: !!document.getElementById('root'),
        rootChildrenCount: document.getElementById('root') ? document.getElementById('root').children.length : 0,
        h1Found: !!document.querySelector('h1'),
        h1Text: document.querySelector('h1')?.innerText || '',
        navLinksCount: document.querySelectorAll('nav a').length,
      })`,
      returnByValue: true,
    });

    fullReport.serverAndBrowser = {
      targetUrl: `http://127.0.0.1:${PORT}/`,
      ...rootEval.result.value,
    };
    console.log('Root Diagnosis:', JSON.stringify(fullReport.serverAndBrowser, null, 2));

    // -------------------------------------------------------------------------
    // 2. Navigation Verification Across All 6 Routes
    // -------------------------------------------------------------------------
    console.log('\n--- 2. NAVIGATION TESTS ACROSS ALL SIX ROUTES ---');
    const routesToTest = [
      { name: 'Home', path: '/', expectH1: 'THE UNIVERSE IS YOURS.' },
      { name: 'Destinations', path: '/destinations', expectH1: 'ORBITAL DESTINATIONS' },
      { name: 'Experience', path: '/experience', expectH1: 'THE PASSENGER EXPERIENCE' },
      { name: 'Spacecraft', path: '/spacecraft', expectH1: 'ORBIT STARLINER APEX' },
      { name: 'Mission Control', path: '/mission-control', expectH1: 'MISSION CONTROL RADAR' },
      { name: 'Booking', path: '/booking', expectH1: 'CONFIGURE YOUR EXPEDITION' },
    ];

    for (const r of routesToTest) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${r.path}` });
      await new Promise((resolve) => setTimeout(resolve, 800));

      const navEval = await cdp.send('Runtime.evaluate', {
        expression: `({
          url: window.location.href,
          title: document.title,
          h1: document.querySelector('h1')?.innerText?.trim() || '',
          contentLength: document.body.innerText.length,
          hasFooter: !!document.querySelector('footer'),
        })`,
        returnByValue: true,
      });

      const actualH1 = navEval.result.value.h1;
      const passed = actualH1 === r.expectH1;
      console.log(`  Route ${r.path} -> H1: "${actualH1}" (Passed: ${passed})`);

      fullReport.navigationTests.push({
        name: r.name,
        path: r.path,
        expectedH1: r.expectH1,
        actualH1,
        passed,
        meta: navEval.result.value,
      });
    }

    // -------------------------------------------------------------------------
    // 3. Subsystem Interactions: Destinations Switcher
    // -------------------------------------------------------------------------
    console.log('\n--- 3. DESTINATIONS SWITCHER INTERACTION ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/destinations` });
    await new Promise((r) => setTimeout(r, 800));

    const destInteraction = {
      selectorUsed: "button with text 'moon'",
      elementFound: false,
      visibleAndEnabled: false,
      beforeText: '',
      afterText: '',
      passed: false,
    };

    const destButtons = await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.innerText.trim(),
        disabled: b.disabled,
        visible: b.offsetWidth > 0 && b.offsetHeight > 0,
      }))`,
      returnByValue: true,
    });
    console.log('Available buttons on /destinations:', JSON.stringify(destButtons.result.value));

    // Inspect initial destination name (Earth Orbit Sanctuary)
    const initDest = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Earth Orbit Sanctuary')`,
    });
    destInteraction.beforeText = initDest.result.value ? 'Earth Orbit Sanctuary visible' : 'Not found';

    // Click Moon button
    const clickMoon = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase().includes('moon'));
        if (!btn) return { found: false };
        const visible = btn.offsetWidth > 0 && btn.offsetHeight > 0;
        const enabled = !btn.disabled;
        btn.click();
        return { found: true, visible, enabled, text: btn.innerText };
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 500));

    destInteraction.elementFound = clickMoon.result.value.found;
    destInteraction.visibleAndEnabled = clickMoon.result.value.visible && clickMoon.result.value.enabled;

    const afterMoon = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('The Lunar Gateway')`,
    });
    destInteraction.afterText = afterMoon.result.value ? 'The Lunar Gateway visible' : 'Not updated';
    destInteraction.passed = Boolean(afterMoon.result.value);
    console.log('Destination Switcher Result:', JSON.stringify(destInteraction, null, 2));
    fullReport.subsystemInteractions.destinationSwitcher = destInteraction;

    // -------------------------------------------------------------------------
    // 4. Spacecraft Subsystem Tabs
    // -------------------------------------------------------------------------
    console.log('\n--- 4. SPACECRAFT SUBSYSTEM TABS INTERACTION ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/spacecraft` });
    await new Promise((r) => setTimeout(r, 800));

    const tabsInteraction = {
      selectorUsed: "button[role='tab']",
      elementFound: false,
      visibleAndEnabled: false,
      cabinPassed: false,
      eclssPassed: false,
      safetyPassed: false,
    };

    const tabsFound = await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button[role="tab"]')).map(t => ({
        text: t.innerText.trim(),
        selected: t.getAttribute('aria-selected') === 'true',
        disabled: t.disabled,
        visible: t.offsetWidth > 0 && t.offsetHeight > 0,
      }))`,
      returnByValue: true,
    });
    console.log('Spacecraft tabs found:', JSON.stringify(tabsFound.result.value));
    tabsInteraction.elementFound = tabsFound.result.value.length >= 4;

    // Click Cabin Tab
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.includes('Cabin'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 400));
    const cabinContent = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('6 Private Cocoon Pods')`,
    });
    tabsInteraction.cabinPassed = Boolean(cabinContent.result.value);

    // Click Life Support Tab
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.includes('Life Support'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 400));
    const eclssContent = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Quad-Redundant Sabatier')`,
    });
    tabsInteraction.eclssPassed = Boolean(eclssContent.result.value);

    // Click Safety Tab
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button[role="tab"]')).find(t => t.innerText.includes('Safety'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 400));
    const safetyContent = await cdp.send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('PICA-X Dual Heat Shield')`,
    });
    tabsInteraction.safetyPassed = Boolean(safetyContent.result.value);
    tabsInteraction.passed = tabsInteraction.cabinPassed && tabsInteraction.eclssPassed && tabsInteraction.safetyPassed;

    console.log('Spacecraft Tabs Result:', JSON.stringify(tabsInteraction, null, 2));
    fullReport.subsystemInteractions.spacecraftTabs = tabsInteraction;

    // -------------------------------------------------------------------------
    // 5. Mission Control Telemetry
    // -------------------------------------------------------------------------
    console.log('\n--- 5. MISSION CONTROL TELEMETRY VERIFICATION ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/mission-control` });
    await new Promise((r) => setTimeout(r, 800));

    const mcEval = await cdp.send('Runtime.evaluate', {
      expression: `({
        hasUtcClock: document.body.innerText.includes('UTC'),
        hasVelocity: document.body.innerText.includes('km/s') || document.body.innerText.includes('KM/S'),
        hasAltitude: document.body.innerText.includes('km') || document.body.innerText.includes('KM'),
        hasSvgTrack: document.querySelectorAll('svg polyline, svg path').length > 0,
        hasNominalStatus: document.body.innerText.includes('NOMINAL'),
      })`,
      returnByValue: true,
    });
    console.log('Mission Control Diagnosis:', JSON.stringify(mcEval.result.value, null, 2));
    fullReport.subsystemInteractions.missionControl = {
      ...mcEval.result.value,
      passed: Boolean(mcEval.result.value.hasUtcClock && mcEval.result.value.hasSvgTrack),
    };

    // -------------------------------------------------------------------------
    // 6. Complete Booking Flow (Step 1 to Step 6) Investigation
    // -------------------------------------------------------------------------
    console.log('\n--- 6. BOOKING FLOW END-TO-END INVESTIGATION ---');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/booking` });
    await new Promise((r) => setTimeout(r, 800));

    // Capture Step 1 Before Screenshot
    const b1Shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'booking_step1_before.png'), Buffer.from(b1Shot.data, 'base64'));

    const step1Inspect = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const nextBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'));
        const destCards = Array.from(document.querySelectorAll('button')).filter(b => b.innerText.includes('Earth Orbit') || b.innerText.includes('The Moon'));
        return {
          currentStepLabel: Array.from(document.querySelectorAll('span, div')).find(el => el.innerText && el.innerText.includes('STEP 01'))?.innerText,
          nextBtnSelector: "button:contains('Proceed to Launch Window')",
          nextBtnFound: !!nextBtn,
          nextBtnDisabled: nextBtn?.disabled,
          nextBtnVisible: nextBtn ? (nextBtn.offsetWidth > 0 && nextBtn.offsetHeight > 0) : false,
          destCardsCount: destCards.length,
        };
      })()`,
      returnByValue: true,
    });
    console.log('Booking Step 1 Inspection:', JSON.stringify(step1Inspect.result.value, null, 2));

    // Click Next Button to Step 2
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Launch Window'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));

    // Capture Step 1 After Screenshot
    const b1After = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'booking_step1_after.png'), Buffer.from(b1After.data, 'base64'));

    const step2Inspect = await cdp.send('Runtime.evaluate', {
      expression: `({
        hasStep2Heading: document.body.innerText.includes('SELECT LAUNCH WINDOW'),
        launchWindowsFound: Array.from(document.querySelectorAll('button')).filter(b => b.innerText.includes('Window')).length,
      })`,
      returnByValue: true,
    });
    console.log('Step 2 Reached:', JSON.stringify(step2Inspect.result.value, null, 2));

    // Step 2 -> Step 3
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Passenger Count'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));

    const step3Inspect = await cdp.send('Runtime.evaluate', {
      expression: `({
        hasStep3Heading: document.body.innerText.includes('PASSENGERS & SUITE'),
      })`,
      returnByValue: true,
    });
    console.log('Step 3 Reached:', JSON.stringify(step3Inspect.result.value, null, 2));

    // Step 3 -> Step 4
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Proceed to Experience Package'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 500));

    // Step 4: Test Validation Handling
    console.log('Testing Form Validation on Step 4...');
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 300));

    const validationInspect = await cdp.send('Runtime.evaluate', {
      expression: `({
        nameErrorPresent: document.body.innerText.includes('Full legal name is required'),
        emailErrorPresent: document.body.innerText.includes('Valid email is required'),
        preventedProgression: !document.body.innerText.includes('EXPEDITION SUMMARY'),
      })`,
      returnByValue: true,
    });
    console.log('Validation Guard Check:', JSON.stringify(validationInspect.result.value, null, 2));

    // Fill valid passenger dossier data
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
    await new Promise((r) => setTimeout(r, 400));

    // Advance to Step 5 (Summary)
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Review Expedition Summary'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 600));

    const step5Inspect = await cdp.send('Runtime.evaluate', {
      expression: `({
        hasSummaryHeading: document.body.innerText.includes('EXPEDITION SUMMARY'),
        hasPassengerName: document.body.innerText.includes('Dr. Sarah Connor'),
        hasFictionalPricing: document.body.innerText.includes('$'),
      })`,
      returnByValue: true,
    });
    console.log('Step 5 Summary Reached:', JSON.stringify(step5Inspect.result.value, null, 2));

    // Advance to Step 6 (Confirmation)
    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Lock Demonstration Reservation'))?.click()`,
    });
    await new Promise((r) => setTimeout(r, 800));

    const step6Inspect = await cdp.send('Runtime.evaluate', {
      expression: `({
        hasConfirmationHeading: document.body.innerText.includes('EXPEDITION DOSSIER REGISTERED'),
        hasPassengerName: document.body.innerText.includes('Dr. Sarah Connor'),
        hasConfirmationCode: document.body.innerText.includes('CONFIRMATION CODE'),
        hasFictionalBadge: document.body.innerText.includes('FICTIONAL BOOKING DEMONSTRATION'),
      })`,
      returnByValue: true,
    });
    console.log('Step 6 Boarding Pass Reached:', JSON.stringify(step6Inspect.result.value, null, 2));

    // Capture Boarding Pass Screenshot
    const b6Shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const b6Buf = Buffer.from(b6Shot.data, 'base64');
    fs.writeFileSync(path.join(diagDir, 'booking_confirmation_step6.png'), b6Buf);
    fs.writeFileSync(path.join(screenshotsDir, 'booking_confirmation_1440.png'), b6Buf);

    fullReport.bookingInvestigation = {
      step1: step1Inspect.result.value,
      step2: step2Inspect.result.value,
      step3: step3Inspect.result.value,
      validationGuards: validationInspect.result.value,
      step5: step5Inspect.result.value,
      step6: step6Inspect.result.value,
      allStepsPassed: Boolean(
        step2Inspect.result.value.hasStep2Heading &&
        step3Inspect.result.value.hasStep3Heading &&
        validationInspect.result.value.preventedProgression &&
        step5Inspect.result.value.hasSummaryHeading &&
        step6Inspect.result.value.hasConfirmationHeading
      ),
    };

    // -------------------------------------------------------------------------
    // 7. Telemetry & Console Summaries
    // -------------------------------------------------------------------------
    fullReport.consoleSummary = {
      total: consoleLogs.length,
      errors: consoleLogs.filter((l) => l.type === 'error' || l.type === 'exception'),
      warnings: consoleLogs.filter((l) => l.type === 'warning'),
      logs: consoleLogs.filter((l) => l.type === 'log' || l.type === 'info'),
    };

    fullReport.networkSummary = {
      totalRequests: networkEvents.length,
      failures: networkFailures,
    };

    console.log('\n=== COMPLETE DIAGNOSTIC TELEMETRY SUMMARY ===');
    console.log(`Console Errors: ${fullReport.consoleSummary.errors.length}`);
    console.log(`Network Failures: ${fullReport.networkSummary.failures.length}`);
    console.log(`Navigation Tests Passed: ${fullReport.navigationTests.filter((t) => t.passed).length} / 6`);
    console.log(`Destination Switcher Passed: ${fullReport.subsystemInteractions.destinationSwitcher.passed}`);
    console.log(`Spacecraft Tabs Passed: ${fullReport.subsystemInteractions.spacecraftTabs.passed}`);
    console.log(`Mission Control Passed: ${fullReport.subsystemInteractions.missionControl.passed}`);
    console.log(`Booking Flow Passed: ${fullReport.bookingInvestigation.allStepsPassed}`);

    fs.writeFileSync(path.join(diagDir, 'final_diagnostic_report.json'), JSON.stringify(fullReport, null, 2));
    console.log(`Report written to ${path.join(diagDir, 'final_diagnostic_report.json')}`);

    cleanup(browserProc, tempUserDataDir, 0);
  } catch (err) {
    console.error('Fatal runner error:', err);
    cleanup(browserProc, tempUserDataDir, 1);
  }
});

function cleanup(browserProc, tempUserDataDir, code) {
  try {
    browserProc.kill();
    server.close();
  } catch {}
  process.exit(code);
}

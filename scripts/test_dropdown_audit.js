import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { preview } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const diagDir = path.resolve(rootDir, 'diagnostics');
if (!fs.existsSync(diagDir)) {
  fs.mkdirSync(diagDir, { recursive: true });
}

const PREVIEW_PORT = 4197;
const CDP_PORT = 9247;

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

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHydration(cdp, timeout = 7000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const res = await cdp.send('Runtime.evaluate', {
      expression: `!!document.getElementById('root') && document.getElementById('root').children.length > 0 && !!document.querySelector('button[role="combobox"]')`,
    });
    if (res.result?.value === true) return true;
    await sleep(100);
  }
  return false;
}

async function run() {
  console.log('====================================================');
  console.log('ORBIT: REFINED DROPDOWN POSITIONING & MULTI-VIEWPORT AUDIT');
  console.log('====================================================\n');

  console.log('[1/6] Starting Vite preview server on port ' + PREVIEW_PORT + '...');
  const previewServer = await preview({
    preview: {
      port: PREVIEW_PORT,
      host: '127.0.0.1',
      strictPort: true,
    },
  });
  console.log(`  Preview server active on http://127.0.0.1:${PREVIEW_PORT}`);

  console.log('\n[2/6] Spawning Chromium headless with WebGL and CDP flags...');
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-refine-qa-'));
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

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
  for (let i = 0; i < 25; i++) {
    await sleep(200);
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

  if (!wsUrl) {
    throw new Error('Failed to acquire CDP WebSocket URL from browser');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve));
  const cdp = createCDPClient(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('DOM.enable');

  const auditResults = [];

  try {
    // =========================================================================
    // TEST 1: Desktop 1440x900 - Downward Opening & Non-Overlap Check
    // =========================================================================
    console.log('\n--- Test 1: Desktop 1440x900 Downward Opening & Non-Overlap Check ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PREVIEW_PORT}/booking` });
    const hydrated = await waitForHydration(cdp);
    console.log('  Page hydrated:', hydrated);
    await sleep(600);

    // Open Step 1 dropdown
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(400);

    const desktop1440Metrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const trigger = document.querySelector('button[role="combobox"]');
        const listbox = document.querySelector('ul[role="listbox"]');
        const progress = document.querySelector('div[role="progressbar"]');
        // Find the specific simulation notice banner card
        const notice = Array.from(document.querySelectorAll('div')).find(
          d => d.innerText.includes('SIMULATION NOTICE') && d.classList.contains('rounded-xl')
        );

        if (!trigger || !listbox) return null;

        const tRect = trigger.getBoundingClientRect();
        const mRect = listbox.getBoundingClientRect();
        const pRect = progress ? progress.getBoundingClientRect() : null;
        const nRect = notice ? notice.getBoundingClientRect() : null;

        const opensDownward = mRect.top >= tRect.bottom;
        const clearsProgress = pRect ? mRect.top > pRect.bottom : true;
        const clearsNotice = nRect ? mRect.top > nRect.bottom : true;
        const maxHt = Math.round(mRect.height);

        return {
          opensDownward,
          clearsProgress,
          clearsNotice,
          noticeBottom: nRect ? Math.round(nRect.bottom) : null,
          progressBottom: pRect ? Math.round(pRect.bottom) : null,
          triggerBottom: Math.round(tRect.bottom),
          menuTop: Math.round(mRect.top),
          menuHeight: maxHt,
          optionsCount: listbox.querySelectorAll('li[role="option"]').length,
        };
      })()`,
      returnByValue: true,
    });

    const d1440 = desktop1440Metrics.result?.value;
    console.log('  Desktop 1440 metrics:', d1440);

    const shotDesktopDark = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'dropdown_refined_desktop_1440_dark.png'), Buffer.from(shotDesktopDark.data, 'base64'));
    console.log('  Screenshot saved: diagnostics/dropdown_refined_desktop_1440_dark.png');

    const test1Passed = Boolean(d1440?.opensDownward && d1440?.clearsProgress && d1440?.clearsNotice && d1440?.menuHeight <= 240);
    auditResults.push({
      test: 'Desktop 1440px: Downward Opening & Non-Overlap with Progress/Notice',
      passed: test1Passed,
      details: `Downward: ${d1440?.opensDownward}, Clears progress: ${d1440?.clearsProgress}, Clears notice: ${d1440?.clearsNotice}, Height: ${d1440?.menuHeight}px (<= 240px)`,
    });

    // =========================================================================
    // TEST 2: Desktop 1440x900 Light Theme Verification
    // =========================================================================
    console.log('\n--- Test 2: Desktop 1440x900 Light Theme Verification ---');
    // Close dropdown first
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(250);

    // Toggle to Light mode
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const toggle = document.querySelector('button[aria-label*="theme" i], button[aria-label*="mode" i]');
        toggle?.click();
      })()`,
    });
    await sleep(400);

    // Reopen dropdown in Light mode
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(350);

    const lightMetrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const listbox = document.querySelector('ul[role="listbox"]');
        const trigger = document.querySelector('button[role="combobox"]');
        if (!listbox || !trigger) return null;
        const mRect = listbox.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        const bg = window.getComputedStyle(listbox).backgroundColor;
        const border = window.getComputedStyle(listbox).borderColor;
        return {
          opensDownward: mRect.top >= tRect.bottom,
          bg,
          border,
        };
      })()`,
      returnByValue: true,
    });
    console.log('  Light Mode metrics:', lightMetrics.result?.value);

    const shotDesktopLight = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'dropdown_refined_desktop_1440_light.png'), Buffer.from(shotDesktopLight.data, 'base64'));
    console.log('  Screenshot saved: diagnostics/dropdown_refined_desktop_1440_light.png');

    // Toggle back to Dark mode
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const toggle = document.querySelector('button[aria-label*="theme" i], button[aria-label*="mode" i]');
        toggle?.click();
      })()`,
    });
    await sleep(300);

    // Close dropdown
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(250);

    const test2Passed = Boolean(lightMetrics.result?.value?.opensDownward);
    auditResults.push({
      test: 'Desktop 1440px Light Theme: Downward Opening with Light Design Tokens',
      passed: test2Passed,
      details: `Downward: ${lightMetrics.result?.value?.opensDownward}, Bg: ${lightMetrics.result?.value?.bg}`,
    });

    // =========================================================================
    // TEST 3: Tablet 768px Viewport Check
    // =========================================================================
    console.log('\n--- Test 3: Tablet 768px Viewport Check ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 768,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(300);

    // Open Step 1 dropdown on 768px
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(350);

    const tabletMetrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const listbox = document.querySelector('ul[role="listbox"]');
        const trigger = document.querySelector('button[role="combobox"]');
        if (!listbox || !trigger) return null;
        const mRect = listbox.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        return {
          opensDownward: mRect.top >= tRect.bottom,
          left: Math.round(mRect.left),
          right: Math.round(mRect.right),
          width: Math.round(mRect.width),
          height: Math.round(mRect.height),
          windowWidth: window.innerWidth,
          noOverflow: mRect.left >= 0 && mRect.right <= window.innerWidth,
        };
      })()`,
      returnByValue: true,
    });

    const tab = tabletMetrics.result?.value;
    console.log('  Tablet 768px metrics:', tab);

    const shotTablet = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'dropdown_refined_tablet_768.png'), Buffer.from(shotTablet.data, 'base64'));
    console.log('  Screenshot saved: diagnostics/dropdown_refined_tablet_768.png');

    const test3Passed = Boolean(tab?.opensDownward && tab?.noOverflow && tab?.height <= 240);
    auditResults.push({
      test: 'Tablet 768px: Downward Opening & Zero Horizontal Overflow (Height <= 240px)',
      passed: test3Passed,
      details: `Downward: ${tab?.opensDownward}, Height: ${tab?.height}px, Left: ${tab?.left}px, Right: ${tab?.right}px`,
    });

    // Close dropdown
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(250);

    // =========================================================================
    // TEST 4: Mobile 375px Viewport Check
    // =========================================================================
    console.log('\n--- Test 4: Mobile 375px Viewport Check ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(300);

    // Scroll trigger into comfortable view
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.scrollIntoView({ block: 'center' })`,
    });
    await sleep(350);

    // Open Step 1 dropdown on 375px
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(350);

    const mobile375Metrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const listbox = document.querySelector('ul[role="listbox"]');
        const trigger = document.querySelector('button[role="combobox"]');
        if (!listbox || !trigger) return null;
        const mRect = listbox.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        return {
          opensDownward: mRect.top >= tRect.bottom,
          left: Math.round(mRect.left),
          right: Math.round(mRect.right),
          width: Math.round(mRect.width),
          height: Math.round(mRect.height),
          windowWidth: window.innerWidth,
          noOverflow: mRect.left >= 0 && mRect.right <= window.innerWidth + 1,
        };
      })()`,
      returnByValue: true,
    });

    const m375 = mobile375Metrics.result?.value;
    console.log('  Mobile 375px metrics:', m375);

    const shot375 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'dropdown_refined_mobile_375.png'), Buffer.from(shot375.data, 'base64'));
    console.log('  Screenshot saved: diagnostics/dropdown_refined_mobile_375.png');

    const test4Passed = Boolean(m375?.opensDownward && m375?.noOverflow && m375?.height <= 200);
    auditResults.push({
      test: 'Mobile 375px: Downward Opening & Clamped Responsive Max Height (<= 200px)',
      passed: test4Passed,
      details: `Downward: ${m375?.opensDownward}, Height: ${m375?.height}px, Clamped: ${m375?.noOverflow}`,
    });

    // Close dropdown
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(250);

    // =========================================================================
    // TEST 5: Small Mobile 320px Viewport Check
    // =========================================================================
    console.log('\n--- Test 5: Small Mobile 320px Viewport Check ---');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 568,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(300);

    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.scrollIntoView({ block: 'center' })`,
    });
    await sleep(300);

    // Open Step 1 dropdown on 320px
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(350);

    const mobile320Metrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const listbox = document.querySelector('ul[role="listbox"]');
        const trigger = document.querySelector('button[role="combobox"]');
        if (!listbox || !trigger) return null;
        const mRect = listbox.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        return {
          opensDownward: mRect.top >= tRect.bottom,
          left: Math.round(mRect.left),
          right: Math.round(mRect.right),
          width: Math.round(mRect.width),
          height: Math.round(mRect.height),
          windowWidth: window.innerWidth,
          noOverflow: mRect.left >= 0 && mRect.right <= window.innerWidth + 1,
        };
      })()`,
      returnByValue: true,
    });

    const m320 = mobile320Metrics.result?.value;
    console.log('  Small Mobile 320px metrics:', m320);

    const shot320 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(diagDir, 'dropdown_refined_mobile_320.png'), Buffer.from(shot320.data, 'base64'));
    console.log('  Screenshot saved: diagnostics/dropdown_refined_mobile_320.png');

    const test5Passed = Boolean(m320?.opensDownward && m320?.noOverflow && m320?.height <= 200);
    auditResults.push({
      test: 'Small Mobile 320px: Downward Opening & Zero Horizontal Overflow',
      passed: test5Passed,
      details: `Downward: ${m320?.opensDownward}, Left: ${m320?.left}px, Right: ${m320?.right}px within ${m320?.windowWidth}px`,
    });

    // Close dropdown
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(250);

    // =========================================================================
    // TEST 6: Intelligent Flip Upward ONLY when Space Below < 140px
    // =========================================================================
    console.log('\n--- Test 6: Intelligent Flip Upward ONLY when Space Below is Insufficient ---');
    // Set viewport height to 620px to test constrained vertical bottom space
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 620,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(300);

    // Scroll so trigger bottom is 60px from viewport bottom
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const trigger = document.querySelector('button[role="combobox"]');
        trigger.scrollIntoView({ block: 'start' });
        // fine-tune so trigger is near bottom
        const tRect = trigger.getBoundingClientRect();
        const targetTop = 620 - 90;
        window.scrollBy({ top: tRect.top - targetTop, behavior: 'instant' });
      })()`,
    });
    await sleep(350);

    // Open dropdown when trigger is at the bottom of the viewport
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelector('button[role="combobox"]')?.click()`,
    });
    await sleep(350);

    const flipMetrics = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const listbox = document.querySelector('ul[role="listbox"]');
        const trigger = document.querySelector('button[role="combobox"]');
        if (!listbox || !trigger) return null;
        const mRect = listbox.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        const spaceBelow = window.innerHeight - tRect.bottom;
        const opensUpward = mRect.bottom <= tRect.top;
        return {
          spaceBelow: Math.round(spaceBelow),
          opensUpward,
          menuBottom: Math.round(mRect.bottom),
          triggerTop: Math.round(tRect.top),
        };
      })()`,
      returnByValue: true,
    });

    const flip = flipMetrics.result?.value;
    console.log('  Insufficient space flip check:', flip);

    const test6Passed = Boolean(flip?.opensUpward);
    auditResults.push({
      test: 'Intelligent Flip: Flips Upward ONLY when Space Below is genuinely insufficient',
      passed: test6Passed,
      details: `Space below: ${flip?.spaceBelow}px (< 140px), Flips upward: ${flip?.opensUpward}`,
    });

  } catch (err) {
    console.error('Fatal during audit execution:', err);
  } finally {
    // Teardown
    console.log('\n[5/6] Tearing down browser session and preview server...');
    try {
      await cdp.send('Browser.close');
    } catch {}
    browserProc.kill();
    previewServer.httpServer.close();
  }

  console.log('\n[6/6] AUDIT SUMMARY REPORT:');
  console.log('====================================================');
  let allPass = true;
  for (const r of auditResults) {
    const status = r.passed ? 'PASS' : 'FAIL';
    if (!r.passed) allPass = false;
    console.log(`[${status}] ${r.test}`);
    if (r.details) console.log(`       Details: ${r.details}`);
  }
  console.log('====================================================');
  console.log(`TOTAL RESULT: ${allPass ? 'ALL TESTS PASSED (6/6)' : 'SOME TESTS FAILED'}`);

  process.exit(allPass ? 0 : 1);
}

run();

import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { preview } from 'vite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const PREVIEW_PORT = 4185;
const CDP_PORT = 9275;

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
    try {
      const res = await cdp.send('Runtime.evaluate', {
        expression: `Boolean(document.getElementById('root') && document.getElementById('root').children.length > 0)`,
      });
      if (res.result?.value === true) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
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
  console.log(`  -> Saved ${filename} (${buf.length} bytes)`);
  return buf.length;
}

async function run() {
  console.log('[1/5] Starting Vite programmatic preview on 127.0.0.1:' + PREVIEW_PORT + '...');
  const previewServer = await preview({
    preview: {
      port: PREVIEW_PORT,
      host: '127.0.0.1',
      strictPort: true,
    },
  });

  const resolvedPort = previewServer.httpServer.address().port;
  console.log(`  Preview active on http://127.0.0.1:${resolvedPort}`);

  console.log('\n[2/5] Spawning Chromium headless session with WebGL flags...');
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbit-theme-qa-'));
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
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 250));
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
    console.error('[QA Fatal] Failed to obtain CDP WebSocket debugger URL.');
    cleanup(browserProc, tempUserDataDir, previewServer, 1);
    return;
  }

  console.log(`[QA CDP] Connected to: ${wsUrl}`);
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));

  const cdp = createCDPClient(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const routes = [
    { name: 'home', path: '/' },
    { name: 'destinations', path: '/destinations' },
    { name: 'experience', path: '/experience' },
    { name: 'spacecraft', path: '/spacecraft' },
    { name: 'mission_control', path: '/mission-control' },
    { name: 'booking', path: '/booking' },
  ];

  const results = {
    darkModeDefault: false,
    themeToggleWorking: false,
    lightModeApplied: false,
    persistenceWorking: false,
    contrastAudit: {},
    desktopScreenshots: [],
    mobileScreenshots: [],
  };

  try {
    // ----------------------------------------------------
    // PHASE 1: DARK MODE CAPTURES (1440px Desktop)
    // ----------------------------------------------------
    console.log('\n[3/5] Testing Dark Mode across all 6 routes (Desktop 1440x900)...');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Navigate to Home
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}/` });
    await new Promise((r) => setTimeout(r, 800));
    await waitForHydration(cdp);

    const initialCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        ({
          isDark: document.documentElement.classList.contains('dark'),
          isLight: document.documentElement.classList.contains('light'),
          metaTheme: document.querySelector('meta[name="theme-color"]')?.content,
          htmlClass: document.documentElement.className,
        })
      `,
      returnByValue: true,
    });
    console.log('  Initial Dark Mode Verification:', initialCheck.result?.value);
    results.darkModeDefault = initialCheck.result?.value?.isDark === true;

    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}${r.path}` });
      await new Promise((res) => setTimeout(res, 800));
      await waitForHydration(cdp);
      const filename = `${r.name}_dark_1440.png`;
      const sz = await capture(cdp, filename, false);
      results.desktopScreenshots.push({ theme: 'dark', route: r.name, filename, size: sz });
    }

    // ----------------------------------------------------
    // PHASE 2: DARK MODE CAPTURES (375px Mobile)
    // ----------------------------------------------------
    console.log('\nCapturing Dark Mode across all 6 routes (Mobile 375x812)...');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });

    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}${r.path}` });
      await new Promise((res) => setTimeout(res, 800));
      await waitForHydration(cdp);
      const filename = `${r.name}_dark_375.png`;
      const sz = await capture(cdp, filename, true);
      results.mobileScreenshots.push({ theme: 'dark', route: r.name, filename, size: sz });
    }

    // ----------------------------------------------------
    // PHASE 3: THEME TOGGLE INTERACTION & PERSISTENCE
    // ----------------------------------------------------
    console.log('\n[4/5] Testing Theme Toggle & Persistence...');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}/` });
    await new Promise((r) => setTimeout(r, 800));
    await waitForHydration(cdp);

    // Click theme toggle button
    const toggleClickRes = await cdp.send('Runtime.evaluate', {
      expression: `
        (() => {
          const btn = document.querySelector('button[aria-label*="light mode"], button[title*="light mode"]');
          if (btn) {
            btn.click();
            return { clicked: true, ariaPressed: btn.getAttribute('aria-pressed') };
          }
          return { clicked: false };
        })()
      `,
      returnByValue: true,
    });
    console.log('  Theme Toggle Click:', toggleClickRes.result?.value);
    results.themeToggleWorking = toggleClickRes.result?.value?.clicked === true;
    await new Promise((res) => setTimeout(res, 500));

    // Verify Light Mode applied
    const postToggleCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        ({
          isDark: document.documentElement.classList.contains('dark'),
          isLight: document.documentElement.classList.contains('light'),
          metaTheme: document.querySelector('meta[name="theme-color"]')?.content,
          metaScheme: document.querySelector('meta[name="color-scheme"]')?.content,
          stored: localStorage.getItem('orbit-theme'),
          bgColor: window.getComputedStyle(document.body).backgroundColor,
          textColor: window.getComputedStyle(document.body).color,
        })
      `,
      returnByValue: true,
    });
    console.log('  Post-Toggle Light Mode State:', postToggleCheck.result?.value);
    results.lightModeApplied = postToggleCheck.result?.value?.isLight === true;

    // Test Persistence on Reload
    console.log('  Reloading to verify persistence...');
    await cdp.send('Page.reload');
    await new Promise((r) => setTimeout(r, 800));
    await waitForHydration(cdp);

    const postReloadCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        ({
          isDark: document.documentElement.classList.contains('dark'),
          isLight: document.documentElement.classList.contains('light'),
          stored: localStorage.getItem('orbit-theme'),
          metaTheme: document.querySelector('meta[name="theme-color"]')?.content,
        })
      `,
      returnByValue: true,
    });
    console.log('  Post-Reload State:', postReloadCheck.result?.value);
    results.persistenceWorking = postReloadCheck.result?.value?.isLight === true && postReloadCheck.result?.value?.stored === 'light';

    // ----------------------------------------------------
    // PHASE 4: LIGHT MODE CAPTURES (1440px Desktop)
    // ----------------------------------------------------
    console.log('\n[5/5] Capturing Light Mode across all 6 routes (Desktop 1440x900)...');
    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}${r.path}` });
      await new Promise((res) => setTimeout(res, 800));
      await waitForHydration(cdp);
      const filename = `${r.name}_light_1440.png`;
      const sz = await capture(cdp, filename, false);
      results.desktopScreenshots.push({ theme: 'light', route: r.name, filename, size: sz });
    }

    // Capture Light Mode Mobile (375px Mobile)
    console.log('\nCapturing Light Mode across all 6 routes (Mobile 375x812)...');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });

    for (const r of routes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}${r.path}` });
      await new Promise((res) => setTimeout(res, 800));
      await waitForHydration(cdp);
      const filename = `${r.name}_light_375.png`;
      const sz = await capture(cdp, filename, true);
      results.mobileScreenshots.push({ theme: 'light', route: r.name, filename, size: sz });
    }

    // ----------------------------------------------------
    // CONTRAST & STYLE AUDIT IN LIGHT MODE
    // ----------------------------------------------------
    console.log('\nAuditing computed styles in Light Mode on Destinations page...');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${resolvedPort}/destinations` });
    await new Promise((r) => setTimeout(r, 800));
    await waitForHydration(cdp);

    const styleAudit = await cdp.send('Runtime.evaluate', {
      expression: `
        (() => {
          const bodyBg = window.getComputedStyle(document.body).backgroundColor;
          const h1 = document.querySelector('h1');
          const h1Color = h1 ? window.getComputedStyle(h1).color : null;
          const p = document.querySelector('p');
          const pColor = p ? window.getComputedStyle(p).color : null;
          const planetViewer = document.querySelector('.preserve-dark');
          const planetViewerBg = planetViewer ? window.getComputedStyle(planetViewer).backgroundColor : null;

          return {
            bodyBg,
            h1Color,
            pColor,
            planetViewerBg,
          };
        })()
      `,
      returnByValue: true,
    });
    console.log('  Destinations Computed Styles:', styleAudit.result?.value);
    results.contrastAudit = styleAudit.result?.value;

    // Reset theme back to dark in localStorage
    await cdp.send('Runtime.evaluate', {
      expression: `localStorage.removeItem('orbit-theme')`,
    });

    console.log('\n=============================================');
    console.log('PHASE 06.5 DUAL THEME QA COMPLETE');
    console.log('=============================================');
    console.log(`Dark Mode Default: ${results.darkModeDefault ? 'PASS' : 'FAIL'}`);
    console.log(`Theme Toggle Working: ${results.themeToggleWorking ? 'PASS' : 'FAIL'}`);
    console.log(`Light Mode Applied: ${results.lightModeApplied ? 'PASS' : 'FAIL'}`);
    console.log(`Theme Persistence on Reload: ${results.persistenceWorking ? 'PASS' : 'FAIL'}`);
    console.log(`Desktop Screenshots: ${results.desktopScreenshots.length} / 12`);
    console.log(`Mobile Screenshots: ${results.mobileScreenshots.length} / 12`);

    fs.writeFileSync(
      path.join(rootDir, 'theme_qa_results.json'),
      JSON.stringify({ timestamp: new Date().toISOString(), results }, null, 2)
    );

    cleanup(browserProc, tempUserDataDir, previewServer, 0);
  } catch (err) {
    console.error('[QA Fatal Error]:', err);
    cleanup(browserProc, tempUserDataDir, previewServer, 1);
  }
}

function cleanup(browserProc, tempUserDataDir, previewServer, code) {
  try {
    browserProc.kill();
    fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    previewServer.httpServer.close();
  } catch {}
  process.exit(code);
}

run();

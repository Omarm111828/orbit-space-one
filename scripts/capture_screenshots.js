import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const artifactDir = 'C:\\Users\\I Tech\\.gemini\\antigravity\\brain\\e78a8de2-0fd0-4fd1-b41d-b26a23ab1e9a\\screenshots';
const localScreenshotsDir = path.resolve(rootDir, 'screenshots');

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
server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[QA Server] Running on http://127.0.0.1:${PORT}`);

  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browserBinary = fs.existsSync(edgePath) ? edgePath : chromePath;

  console.log(`[QA Browser] Using binary: ${browserBinary}`);

  const routes = [
    { name: 'home', path: '/' },
    { name: 'destinations', path: '/destinations' },
    { name: 'experience', path: '/experience' },
    { name: 'spacecraft', path: '/spacecraft' },
    { name: 'mission-control', path: '/mission-control' },
    { name: 'booking', path: '/booking' },
  ];

  const results = [];

  for (const route of routes) {
    const url = `http://127.0.0.1:${PORT}${route.path}`;
    console.log(`\nCapturing: ${route.name} (${url})`);

    // 1. Desktop 1440x900
    const desktopLocal = path.join(localScreenshotsDir, 'desktop', `${route.name}_1440.png`);
    const desktopArtifact = path.join(artifactDir, 'desktop', `${route.name}_1440.png`);
    try {
      await execFileAsync(
        browserBinary,
        [
          '--headless',
          '--disable-gpu',
          '--no-sandbox',
          '--hide-scrollbars',
          '--window-size=1440,900',
          `--screenshot=${desktopLocal}`,
          url,
        ],
        { timeout: 15000 }
      );
      if (fs.existsSync(desktopLocal)) {
        const bytes = fs.statSync(desktopLocal).size;
        fs.copyFileSync(desktopLocal, desktopArtifact);
        console.log(`  -> Desktop 1440px: OK (${bytes} bytes)`);
        results.push({ route: route.path, mode: 'desktop', file: `${route.name}_1440.png`, size: bytes });
      } else {
        console.log(`  -> Desktop 1440px: FAILED`);
      }
    } catch (err) {
      console.error(`  -> Desktop Error: ${err.message}`);
    }

    // 2. Mobile 375x812
    const mobileLocal = path.join(localScreenshotsDir, 'mobile', `${route.name}_375.png`);
    const mobileArtifact = path.join(artifactDir, 'mobile', `${route.name}_375.png`);
    try {
      await execFileAsync(
        browserBinary,
        [
          '--headless',
          '--disable-gpu',
          '--no-sandbox',
          '--hide-scrollbars',
          '--window-size=375,812',
          `--screenshot=${mobileLocal}`,
          url,
        ],
        { timeout: 15000 }
      );
      if (fs.existsSync(mobileLocal)) {
        const bytes = fs.statSync(mobileLocal).size;
        fs.copyFileSync(mobileLocal, mobileArtifact);
        console.log(`  -> Mobile 375px: OK (${bytes} bytes)`);
        results.push({ route: route.path, mode: 'mobile', file: `${route.name}_375.png`, size: bytes });
      } else {
        console.log(`  -> Mobile 375px: FAILED`);
      }
    } catch (err) {
      console.error(`  -> Mobile Error: ${err.message}`);
    }
  }

  console.log('\n=== CAPTURE COMPLETE ===');
  console.log(`Total Captures: ${results.length} / 12`);
  server.close();
  process.exit(0);
});

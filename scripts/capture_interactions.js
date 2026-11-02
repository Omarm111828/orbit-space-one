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

const PORT = 4174;
server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[Interaction Server] Running on http://127.0.0.1:${PORT}`);
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browserBinary = fs.existsSync(edgePath) ? edgePath : chromePath;

  // Test Booking with search params
  const bookingConfirmPath = path.join(localScreenshotsDir, 'desktop', 'booking_mars_1440.png');
  const bookingConfirmArtifact = path.join(artifactDir, 'desktop', 'booking_mars_1440.png');

  try {
    await execFileAsync(
      browserBinary,
      [
        '--headless',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        '--window-size=1440,900',
        `--screenshot=${bookingConfirmPath}`,
        `http://127.0.0.1:${PORT}/booking?destination=mars`,
      ],
      { timeout: 15000 }
    );
    if (fs.existsSync(bookingConfirmPath)) {
      fs.copyFileSync(bookingConfirmPath, bookingConfirmArtifact);
      console.log('  -> Captured booking pre-filtered Mars state');
    }
  } catch (err) {
    console.error('Error:', err.message);
  }

  server.close();
  process.exit(0);
});

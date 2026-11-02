import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(500); res.end('err'); }
    else { res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' }); res.end(data); }
  });
});

const PORT = 4198;

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`Server running on port ${PORT}...`);
  const relReportPath = 'diagnostics/lighthouse_booking.json';
  try {
    await execFileAsync('npx.cmd', [
      'lighthouse',
      `http://127.0.0.1:${PORT}/booking`,
      '--output=json',
      `--output-path=${relReportPath}`,
      '--preset=desktop',
      '--chrome-flags="--headless=new --no-sandbox --disable-gpu"',
      '--only-categories=performance,accessibility,best-practices,seo',
      '--quiet',
    ], { timeout: 90000, shell: true });

    const raw = JSON.parse(fs.readFileSync(relReportPath, 'utf8'));
    console.log('BOOKING SCORES:', {
      performance: Math.round(raw.categories.performance.score * 100),
      accessibility: Math.round(raw.categories.accessibility.score * 100),
      bestPractices: Math.round(raw.categories['best-practices'].score * 100),
      seo: Math.round(raw.categories.seo.score * 100),
    });
    console.log('BOOKING METRICS:', {
      fcp: raw.audits['first-contentful-paint'].displayValue,
      lcp: raw.audits['largest-contentful-paint'].displayValue,
      tbt: raw.audits['total-blocking-time'].displayValue,
      cls: raw.audits['cumulative-layout-shift'].displayValue,
    });
  } catch (err) {
    console.error('Audit failed:', err);
  } finally {
    server.close();
    process.exit(0);
  }
});

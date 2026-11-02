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
const diagDir = path.resolve(rootDir, 'diagnostics');

if (!fs.existsSync(diagDir)) fs.mkdirSync(diagDir, { recursive: true });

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

const PORT = 4199;

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`[Lighthouse Audit Runner] Serving dist/ on http://127.0.0.1:${PORT}`);

  const routes = [
    { name: 'Home', path: '/' },
    { name: 'Destinations', path: '/destinations' },
    { name: 'Experience', path: '/experience' },
    { name: 'Spacecraft', path: '/spacecraft' },
    { name: 'Mission Control', path: '/mission-control' },
    { name: 'Booking', path: '/booking' },
  ];

  const results = [];

  for (const r of routes) {
    const url = `http://127.0.0.1:${PORT}${r.path}`;
    const relReportPath = `diagnostics/lighthouse_${r.name.toLowerCase().replace(/\s+/g, '_')}.json`;
    console.log(`\nAuditing route: ${r.name} (${url})...`);

    try {
      await execFileAsync(
        'npx.cmd',
        [
          'lighthouse',
          url,
          '--output=json',
          `--output-path="${relReportPath}"`,
          '--preset=desktop',
          '--chrome-flags="--headless=new --no-sandbox --disable-gpu"',
          '--only-categories=performance,accessibility,best-practices,seo',
          '--quiet',
        ],
        { timeout: 90000, shell: true }
      );

      const absPath = path.resolve(rootDir, relReportPath);
      if (fs.existsSync(absPath)) {
        const raw = JSON.parse(fs.readFileSync(absPath, 'utf8'));
        const cats = raw.categories || {};
        const audits = raw.audits || {};

        const entry = {
          name: r.name,
          path: r.path,
          scores: {
            performance: Math.round((cats.performance?.score || 0) * 100),
            accessibility: Math.round((cats.accessibility?.score || 0) * 100),
            bestPractices: Math.round((cats['best-practices']?.score || 0) * 100),
            seo: Math.round((cats.seo?.score || 0) * 100),
          },
          metrics: {
            fcp: audits['first-contentful-paint']?.displayValue || 'N/A',
            lcp: audits['largest-contentful-paint']?.displayValue || 'N/A',
            tbt: audits['total-blocking-time']?.displayValue || 'N/A',
            cls: audits['cumulative-layout-shift']?.displayValue || 'N/A',
            speedIndex: audits['speed-index']?.displayValue || 'N/A',
          },
          transferSize: audits['total-byte-weight']?.displayValue || 'N/A',
        };

        console.log(`  Scores for ${r.name}:`, JSON.stringify(entry.scores));
        console.log(`  Metrics: FCP=${entry.metrics.fcp}, LCP=${entry.metrics.lcp}, TBT=${entry.metrics.tbt}, CLS=${entry.metrics.cls}`);
        results.push(entry);
      }
    } catch (err) {
      console.error(`  Error running lighthouse for ${r.name}:`, err.message);
    }
  }

  fs.writeFileSync(path.join(diagDir, 'lighthouse_summary.json'), JSON.stringify(results, null, 2));
  console.log('\n=== LIGHTHOUSE AUDIT COMPLETE ===');
  console.log(`Audited ${results.length} / ${routes.length} routes.`);

  server.close();
  process.exit(0);
});

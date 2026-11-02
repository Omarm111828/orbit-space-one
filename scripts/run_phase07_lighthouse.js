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
const diagDir = path.resolve(rootDir, 'diagnostics', 'phase07_lighthouse');

if (!fs.existsSync(diagDir)) {
  fs.mkdirSync(diagDir, { recursive: true });
}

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
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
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
    if (err) {
      res.writeHead(500);
      res.end('Error loading file');
    } else {
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      res.end(data);
    }
  });
});

const PORT = 4198;

const routes = [
  { name: 'Home', path: '/' },
  { name: 'Destinations', path: '/destinations' },
  { name: 'Experience', path: '/experience' },
  { name: 'Spacecraft', path: '/spacecraft' },
  { name: 'Mission Control', path: '/mission-control' },
  { name: 'Booking', path: '/booking' },
];

server.listen(PORT, '127.0.0.1', async () => {
  console.log('====================================================');
  console.log(`ORBIT: PHASE 07 COMPREHENSIVE LIGHTHOUSE AUDIT RUNNER`);
  console.log(`Server running on http://127.0.0.1:${PORT}`);
  console.log('====================================================\n');

  const summaryResults = {
    desktop: [],
    mobile: [],
  };

  const formFactors = [
    { type: 'desktop', flags: ['--preset=desktop'] },
    { type: 'mobile', flags: [] },
  ];

  for (const ff of formFactors) {
    console.log(`\n====================================================`);
    console.log(`RUNNING AUDITS FOR: ${ff.type.toUpperCase()}`);
    console.log(`====================================================`);

    for (const r of routes) {
      const url = `http://127.0.0.1:${PORT}${r.path}`;
      const fileSlug = `${r.name.toLowerCase().replace(/\s+/g, '_')}_${ff.type}`;
      // Use relative posix path to avoid spaces in absolute path on Windows
      const relReportPath = `diagnostics/phase07_lighthouse/${fileSlug}.json`;
      const absReportPath = path.resolve(rootDir, relReportPath);

      console.log(`\nAuditing [${ff.type.toUpperCase()}] ${r.name} (${url})...`);

      try {
        await execFileAsync(
          'npx.cmd',
          [
            'lighthouse',
            url,
            '--output=json',
            `--output-path="${relReportPath}"`,
            ...ff.flags,
            '--chrome-flags="--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage"',
            '--only-categories=performance,accessibility,best-practices,seo',
            '--quiet',
          ],
          { timeout: 120000, shell: true }
        );

        if (fs.existsSync(absReportPath)) {
          const raw = JSON.parse(fs.readFileSync(absReportPath, 'utf8'));
          const cats = raw.categories || {};
          const audits = raw.audits || {};

          // Extract INP or Interaction metric
          const inpAudit = audits['interaction-to-next-paint'] || audits['experimental-interaction-to-next-paint'];
          const inpVal = inpAudit?.displayValue || 'N/A (Lab proxy: TBT)';
          const ttiVal = audits['interactive']?.displayValue || 'N/A';

          const entry = {
            name: r.name,
            path: r.path,
            mode: ff.type,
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
              tti: ttiVal,
              inp: inpVal,
            },
            transferSize: audits['total-byte-weight']?.displayValue || 'N/A',
          };

          console.log(`  [COMPLETED] ${r.name} (${ff.type}):`);
          console.log(`    Scores:`, JSON.stringify(entry.scores));
          console.log(`    Metrics: FCP=${entry.metrics.fcp}, LCP=${entry.metrics.lcp}, TBT=${entry.metrics.tbt}, CLS=${entry.metrics.cls}, SpeedIndex=${entry.metrics.speedIndex}`);
          summaryResults[ff.type].push(entry);
        }
      } catch (err) {
        console.error(`  Error running lighthouse for ${r.name} (${ff.type}):`, err.message);
      }
    }
  }

  const summaryPath = path.join(rootDir, 'diagnostics', 'phase07_lighthouse_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(summaryResults, null, 2));

  console.log('\n====================================================');
  console.log('ALL LIGHTHOUSE AUDITS COMPLETED SUCCESSFULLY');
  console.log(`Summary written to: ${summaryPath}`);
  console.log('====================================================');

  server.close();
  process.exit(0);
});

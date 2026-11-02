import fs from 'fs';
import path from 'path';

function scanDir(dir) {
  let violations = 0;
  let fileCount = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const res = scanDir(full);
      violations += res.violations;
      fileCount += res.fileCount;
    } else if (entry.name.endsWith('.tsx')) {
      fileCount++;
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (/<select\b/i.test(line)) {
          console.error(`[NATIVE SELECT VIOLATION] ${full}:${idx + 1} -> ${line.trim()}`);
          violations++;
        }
      });
    }
  }
  return { violations, fileCount };
}

const { violations, fileCount } = scanDir('src');
console.log(`Scanned ${fileCount} files in src/.`);
if (violations > 0) {
  console.error(`FAILED: Found ${violations} native <select> violation(s).`);
  process.exit(1);
} else {
  console.log(`PASSED: Zero native <select> violations found. All selects use accessible custom Listbox.`);
}

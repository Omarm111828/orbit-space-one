import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const earthDayPath = path.resolve(rootDir, 'public', 'textures', 'planets', 'earth_day.jpg');
const earthSpecPath = path.resolve(rootDir, 'public', 'textures', 'planets', 'earth_specular.png');

const earthDayBase64 = fs.readFileSync(earthDayPath).toString('base64');

// HTML that processes earth_day into specular map
const html = `
<!DOCTYPE html>
<html>
<body>
<canvas id="c"></canvas>
<script>
  const img = new Image();
  img.onload = () => {
    const canvas = document.getElementById('c');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, img.width, img.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Detect water vs land:
      // In Blue Marble, oceans are dark deep blue (b >= r and b >= g - 10, lum < 75).
      // Land is brown, green, desert (r > b or g > b, or higher lum).
      const isWater = (b > r - 5 && lum < 85 && (r < 100 && g < 110));
      const isIce = (r > 190 && g > 190 && b > 200);

      let spec = 0;
      if (isIce) {
        spec = 140; // Semi-reflective ice
      } else if (isWater) {
        spec = 255; // Highly specular ocean water
      } else {
        spec = 15;  // Matte dry land
      }

      data[i] = spec;
      data[i + 1] = spec;
      data[i + 2] = spec;
      data[i + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);
    window.SPECULAR_DATA_URL = canvas.toDataURL('image/png');
  };
  img.src = 'data:image/jpeg;base64,${earthDayBase64}';
</script>
</body>
</html>
`;

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'specular-gen-'));
const tempHtmlPath = path.join(tempDir, 'gen.html');
fs.writeFileSync(tempHtmlPath, html);

const CDP_PORT = 9255;
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const proc = spawn(edgePath, [
  '--headless=new',
  `--remote-debugging-port=${CDP_PORT}`,
  `--user-data-dir=${tempDir}`,
  '--no-first-run',
  '--disable-gpu',
  `file:///${tempHtmlPath.replace(/\\/g, '/')}`,
]);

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

async function run() {
  let wsUrl = '';
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 200));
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

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  const cdp = createCDPClient(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  console.log('Waiting for specular generation in headless browser...');
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 300));
    const res = await cdp.send('Runtime.evaluate', {
      expression: 'window.SPECULAR_DATA_URL',
    });
    if (res.result?.value) {
      const dataUrl = res.result.value;
      const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      const buf = Buffer.from(base64, 'base64');
      fs.writeFileSync(earthSpecPath, buf);
      console.log(`Successfully generated ${earthSpecPath} (${buf.length} bytes)!`);
      break;
    }
  }

  try {
    proc.kill();
  } catch {}
  process.exit(0);
}

run();

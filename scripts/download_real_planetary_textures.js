import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '..', 'public', 'textures', 'planets');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const downloads = [
  {
    name: 'earth_day.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/c/c3/Solarsystemscope_texture_2k_earth_daymap.jpg',
      'https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg',
    ],
  },
  {
    name: 'earth_clouds.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/1/14/Solarsystemscope_texture_2k_earth_clouds.jpg',
      'https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg',
    ],
  },
  {
    name: 'earth_night.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/9/90/Solarsystemscope_texture_2k_earth_nightmap.jpg',
      'https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg',
    ],
  },
  {
    name: 'moon.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/7/74/Solarsystemscope_texture_2k_moon.jpg',
      'https://www.solarsystemscope.com/textures/download/2k_moon.jpg',
    ],
  },
  {
    name: 'mars.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/0/02/Solarsystemscope_texture_2k_mars.jpg',
      'https://www.solarsystemscope.com/textures/download/2k_mars.jpg',
    ],
  },
  {
    name: 'saturn.jpg',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_saturn.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/saturn.jpg',
    ],
  },
  {
    name: 'saturn_ring.png',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_saturn_ring_alpha.png',
    ],
  },
];

async function downloadFile(destPath, urls) {
  for (const u of urls) {
    try {
      console.log(`Downloading ${path.basename(destPath)} from ${u}...`);
      const res = await fetch(u, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 5000) {
          fs.writeFileSync(destPath, buf);
          console.log(`  -> Saved ${destPath} (${buf.length} bytes)`);
          return true;
        }
      }
      console.warn(`  HTTP ${res.status} or small payload from ${u}`);
    } catch (e) {
      console.warn(`  Failed from ${u}: ${e.message}`);
    }
  }
  return false;
}

async function run() {
  console.log('Downloading Photorealistic Planetary Textures...');
  for (const item of downloads) {
    const dest = path.join(outDir, item.name);
    const ok = await downloadFile(dest, item.urls);
    if (!ok) {
      console.error(`FAILED to download ${item.name}!`);
    }
  }
  console.log('Finished downloading planetary textures.');
}

run();

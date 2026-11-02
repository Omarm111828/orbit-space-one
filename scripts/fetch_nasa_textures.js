import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '..', 'public', 'textures', 'planets');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const files = [
  {
    filename: 'earth_day.jpg',
    wikiName: 'Solarsystemscope_texture_2k_earth_daymap.jpg',
  },
  {
    filename: 'earth_clouds.jpg',
    wikiName: 'Solarsystemscope_texture_2k_earth_clouds.jpg',
  },
  {
    filename: 'earth_night.jpg',
    wikiName: 'Solarsystemscope_texture_2k_earth_nightmap.jpg',
  },
  {
    filename: 'moon.jpg',
    wikiName: 'Solarsystemscope_texture_2k_moon.jpg',
  },
  {
    filename: 'mars.jpg',
    wikiName: 'Solarsystemscope_texture_2k_mars.jpg',
  },
  {
    filename: 'saturn.jpg',
    wikiName: 'Solarsystemscope_texture_2k_saturn.jpg',
  },
  {
    filename: 'saturn_ring.png',
    wikiName: 'Solarsystemscope_texture_2k_saturn_ring_alpha.png',
  },
];

async function downloadOne(item) {
  const destPath = path.join(outDir, item.filename);
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 20000) {
    console.log(`[SKIP] Already have ${item.filename} (${fs.statSync(destPath).size} bytes)`);
    return true;
  }

  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${item.wikiName}`;
  console.log(`Fetching ${item.filename} from ${url}...`);

  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'OrbitAerospaceApp/1.0 (https://orbit.aerospace; contact@orbit.aerospace) NodeFetch/3.0',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });

    if (!res.ok) {
      console.error(`  -> HTTP Error ${res.status} ${res.statusText}`);
      return false;
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 5000) {
      console.error(`  -> Received suspicious small buffer (${buf.length} bytes)`);
      return false;
    }

    fs.writeFileSync(destPath, buf);
    console.log(`  -> SUCCESS! Saved ${item.filename} (${buf.length} bytes)`);
    return true;
  } catch (err) {
    console.error(`  -> Fetch failed: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('--- Starting NASA / Solar System Scope Texture Downloads ---');
  for (const item of files) {
    await downloadOne(item);
    // Respect Wikimedia rate limiting policy with 1.5s interval
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.log('--- Finished Texture Fetching ---');
}

main();

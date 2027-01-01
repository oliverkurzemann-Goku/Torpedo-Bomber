import fs from 'node:fs/promises';
import path from 'node:path';

export const appPages = [
  'index.html', 'torpedo-carrier.html', 'remagen-mission.html',
  'hangar.html', 'space-coop.html', 'credits.html'
];

const directories = ['assets', 'audio', 'vendor', 'okinawa', 'terrain-system'];
const extensions = new Set(['.js', '.css', '.glb', '.fbx', '.bin', '.json', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.txt', '.wav', '.md']);
const excluded = new Set(['tests', 'node_modules', '__pycache__', 'real-tools', 'tools', 'source']);

export async function collectAppFiles(root) {
  const files = [...appPages, 'zero.glb', 'ASSET-CREDITS.md', 'GROUND-MODELS.md'];

  async function collect(relative) {
    // The superseded TBF and B-17 engine loops are no longer used.
    if (/^audio\/engines\/(r2600|r1820)-(idle|power)\.wav$/.test(relative)) return;
    if ((await fs.stat(path.join(root, relative))).isDirectory()) {
      for (const name of await fs.readdir(path.join(root, relative))) {
        if (!excluded.has(name)) await collect(path.posix.join(relative, name));
      }
    } else if (extensions.has(path.extname(relative).toLowerCase())) {
      files.push(relative);
    }
  }

  for (const file of await fs.readdir(root)) {
    if (/\.(js|css)$/.test(file) && file !== 'sw.js') files.push(file);
  }
  for (const directory of directories) await collect(directory);
  return [...new Set(files)].sort();
}

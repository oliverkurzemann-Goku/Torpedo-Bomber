import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {collectAppFiles} from './app-files.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifestPath = path.join(root, 'pwa/offline-assets.json');
const appFiles = await collectAppFiles(root);
const webManifest = JSON.parse(await fs.readFile(path.join(root, 'pwa/manifest.webmanifest'), 'utf8'));
const icons = webManifest.icons.map(icon => path.posix.normalize(path.posix.join('pwa', icon.src)));
const paths = [...new Set([
  // GitHub Pages serves runtime files verbatim and may convert Markdown to HTML.
  ...appFiles.filter(file => !file.endsWith('.md')),
  ...icons, 'pwa/manifest.webmanifest', 'pwa/offline.js'
])].sort();

const files = [];
let bytes = 0;
for (const file of paths) {
  const data = await fs.readFile(path.join(root, file));
  files.push([file, createHash('sha256').update(data).digest('base64')]);
  bytes += data.length;
}

const release = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 20);
const manifest = JSON.stringify({release, bytes, files}, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (await fs.readFile(manifestPath, 'utf8') !== manifest) {
    throw new Error('Offline asset list is out of date. Run npm run build:pwa.');
  }
} else {
  await fs.writeFile(manifestPath, manifest);
}
console.log(`Offline web app: ${files.length} files, ${(bytes / 1e6).toFixed(1)} MB.`);

// Kronenklau build: bundles src/ into a single classic script in dist/.
// The dist folder can be opened directly (file:// works for the game itself;
// service worker + install need http/https) or served as a static PWA.
//
// Run: npm run build
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// 1. Bundle JS + minify CSS
await build({
  entryPoints: [path.join(root, 'src', 'main.js')],
  bundle: true,
  format: 'iife',
  target: ['es2019'],
  minify: true,
  legalComments: 'none',
  outfile: path.join(dist, 'app.js'),
});

await build({
  entryPoints: [path.join(root, 'style.css')],
  bundle: false,
  minify: true,
  loader: { '.css': 'css' },
  outfile: path.join(dist, 'style.css'),
});

// 2. index.html: rewrite asset paths and switch to the bundled script
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replaceAll('./public/', './');
html = html.replace(
  '<script type="module" src="./src/main.js"></script>',
  '<meta name="kk-pwa" content="1" />\n    <script src="./app.js" defer></script>'
);
html = html.replace(
  '<link rel="apple-touch-icon" href="./icons/icon-192.png" />',
  '<link rel="apple-touch-icon" href="./icons/icon-180.png" />'
);
fs.writeFileSync(path.join(dist, 'index.html'), html);

// 3. Static PWA files
const iconsDir = path.join(dist, 'icons');
fs.mkdirSync(iconsDir, { recursive: true });
fs.copyFileSync(path.join(root, 'public', 'manifest.webmanifest'), path.join(dist, 'manifest.webmanifest'));
for (const file of fs.readdirSync(path.join(root, 'public', 'icons'))) {
  fs.copyFileSync(path.join(root, 'public', 'icons', file), path.join(iconsDir, file));
}

// 4. Service worker with a content hash as cache version
const assets = ['./', './index.html', './app.js', './style.css', './manifest.webmanifest', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
const hash = crypto.createHash('md5');
for (const file of ['index.html', 'app.js', 'style.css', 'manifest.webmanifest', path.join('icons', 'icon-192.png')]) {
  hash.update(fs.readFileSync(path.join(dist, file)));
}
const version = hash.digest('hex').slice(0, 10);
const swTemplate = fs.readFileSync(path.join(root, 'scripts', 'sw.template.js'), 'utf8');
const sw = swTemplate.replace('__VERSION__', version).replace('__ASSETS__', JSON.stringify(assets, null, 2));
fs.writeFileSync(path.join(dist, 'sw.js'), sw);

// 5. Report
function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(p));
    else out.push(p);
  }
  return out;
}
console.log('Build fertig → dist/');
let total = 0;
for (const file of walk(dist)) {
  const size = fs.statSync(file).size;
  total += size;
  console.log(`  ${path.relative(dist, file).padEnd(34)} ${(size / 1024).toFixed(1).padStart(7)} kB`);
}
console.log(`  gesamt: ${(total / 1024).toFixed(1)} kB`);

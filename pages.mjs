import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
// Pages serves main:/ directly. Keep the Vite entry separate from the published HTML.
const html = readFileSync('dist/CASTO.html','utf8');
writeFileSync('index.html', html.replace('<head>', '<head><link rel="icon" href="./small.png"><link rel="manifest" href="./game.webmanifest">'));
for (const name of ['game.webmanifest','sw.js','icon.png','small.png']) {
  copyFileSync('public/'+name,name);
}

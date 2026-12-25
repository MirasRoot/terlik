// Her şeyi tek dosyaya gömer: terlik.html çift tıkla açılır, sunucu gerekmez.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/oyun.js'], bundle: true, minify: true, format: 'iife', write: false, charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const sayfa = readFileSync('src/sayfa.html', 'utf8').replace('/*OYUN*/', () => js);
for (const ad of ['terlik.html', 'index.html']) writeFileSync(ad, sayfa); // index.html: GitHub Pages
console.log('terlik.html', (js.length / 1024 | 0) + ' KB');

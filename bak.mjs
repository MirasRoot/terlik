// Kare al: node bak.mjs
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
mkdirSync('ekran', { recursive: true }); const url = pathToFileURL('terlik.html').href;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--mute-audio'] });
async function sayfa(ad, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log(ad, 'HATA', e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(ad, m.text().slice(0, 600)));
  const cek = n => p.screenshot({ path: `ekran/${ad}-${n}.png` });
  await p.goto(url); await p.waitForTimeout(1800); await cek('menu');
  await p.evaluate(() => { window.__elle = 1; __terlik.basla(); });
  const ileri = (sn, bot = true) => p.evaluate(([sn, bot]) => { for (let i = 0; i < sn * 120; i++) { if (bot) __terlik.bot(); if (__terlik.durum().mod === 'oyun') __terlik.adim(1 / 120); if (i % 4 === 0) __terlik.ciz(1 / 30); } return __terlik.durum(); }, [sn, bot]);
  await ileri(1.6); await cek('basla'); for (const n of [1, 2, 3, 4]) { const d = await ileri(4.3); console.log(ad, n, JSON.stringify(d).slice(0, 230)); await cek('kos' + n); }
  await p.evaluate(() => { __terlik.kur({ dist: 900 }); __terlik.kay(); }); await ileri(.3, false); await cek('kay'); await p.evaluate(() => __terlik.zipla()); await ileri(.2, false); await cek('zipla');
  await p.evaluate(() => __terlik.ol()); await ileri(.32, false); await cek('ol1'); await ileri(.9, false); await cek('ol2'); await ileri(.6, false); await cek('son'); await p.close();
}
await Promise.all([sayfa('genis', 1280, 720), sayfa('dik', 412, 860)]); await b.close();

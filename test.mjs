// Kural testleri, uzun bot koşuları, gerçek klavye/dokunma ve fps. Önce: npm run build
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'node:url';
const url = pathToFileURL('terlik.html').href, b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--mute-audio'] });
let kirik = 0; const bak = (ad, ok, ek = '') => { if (!ok) kirik++; console.log(ok ? 'GEÇTİ' : 'KIRIK', ad, ek); };
const ac = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 720 }, ...o }), p = await c.newPage(); p.on('pageerror', e => bak('sayfa hatası', false, e.message)); await p.goto(url); await p.waitForFunction(() => window.__terlik); return p; };
async function kurallar() {
  const p = await ac(), r = await p.evaluate(() => {
    window.__elle = 1; const t = __terlik, son = {};
    const dene = (f, sn = 1.6) => { if (t.durum().mod !== 'oyun') { document.getElementById('menuye').click(); t.basla(); } else { document.getElementById('menuye').click(); t.basla(); } t.kur({ dist: 400, bos: 200 }); f(); let maxY = 0; for (let i = 0; i < sn * 120 && t.durum().mod === 'oyun'; i++) { t._kare?.(i); t.adim(1 / 120); maxY = Math.max(maxY, t.durum().py); } const d = t.durum(); t._kare = null; return { ...d, maxY }; };
    const an = (n, f) => { t._kare = i => i === n && f(); };
    son.sungereCarpar = dene(() => t.engelKoy('sunger', 0, 12)).mod === 'ol';
    son.sungerdenZiplar = dene(() => { t.engelKoy('sunger', 0, 12); an(70, t.zipla); }).mod === 'oyun';
    son.havluyaCarpar = dene(() => t.engelKoy('havlu', 0, 12)).mod === 'ol';
    son.havluAltindanKayar = dene(() => { t.engelKoy('havlu', 0, 12); an(75, t.kay); }).mod === 'oyun';
    son.kutuZiplaylaGecilmez = dene(() => { t.engelKoy('kutu', 0, 12); an(70, t.zipla); }).mod === 'ol';
    const y = dene(() => { t.engelKoy('peynir', 0, 8); t.engelKoy('paket', 0, 13); }); son.peynirdenPakete = y.mod === 'oyun' && Math.abs(y.maxY - 2.1) < .05;
    const s = dene(() => { t.engelKoy('paket', 1, 2); an(40, () => t.git(1)); }, .8); son.yandanSendeler = s.mod === 'oyun' && s.serit === 0 && s.sendele > 0;
    son.ikinciSendelemeYakalar = dene(() => { t.engelKoy('paket', 1, 2); t.engelKoy('paket', 1, 14); an(40, () => t.git(1)); t._kare = i => (i === 40 || i === 110) && t.git(1); }, 1.4).mod === 'ol';
    const k = dene(() => { t.kur({ guc: 'kapak' }); t.engelKoy('kutu', 0, 12); }); son.kapakKurtarir = k.mod === 'oyun' && !k.etkin.kapak; return son;
  }); for (const k in r) bak(k, r[k]); await p.close();
}
async function kosu(no) { // aynı bot, rastgele bölümler: üretim tıkanıyor mu
  const p = await ac(), r = await p.evaluate(() => { window.__elle = 1; const l = [], t = __terlik, son = performance.now() + 9000; while (l.length < 25 && performance.now() < son) { document.getElementById('menuye').click(); t.basla(); let i = 0; for (; i < 120 * 200 && t.durum().mod === 'oyun'; i++) { t.bot(); t.adim(1 / 120); } const d = t.durum(); l.push([Math.round(d.dist), d.mod === 'ol' ? JSON.stringify(d.engeller.filter(e => Math.abs(e[2]) < 14)) + ' ş' + d.serit + ' y' + d.py.toFixed(1) : 'sürüyor']); } return l; });
  const m = r.map(x => x[0]).sort((a, c) => a - c); console.log(`bot ${no}: ${r.length} koşu, ortanca ${m[m.length >> 1]} m, en uzun ${m.at(-1)} m`); if (no === 1) r.slice(0, 6).forEach(x => console.log('  ', x.join(' '))); await p.close();
}
async function klavye() {
  const p = await ac(); await p.keyboard.press('Space'); await p.waitForTimeout(200); const d = () => p.evaluate(() => __terlik.durum());
  await p.keyboard.press('ArrowRight'); bak('klavye sağ', (await d()).serit === 1); await p.keyboard.press('ArrowLeft'); bak('klavye sol', (await d()).serit === 0);
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); bak('klavye zıpla', (await d()).py > .3); await p.waitForTimeout(700); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80); bak('klavye kay', (await d()).kayT > 0);
  await p.keyboard.press('KeyP'); bak('mola', (await d()).mod === 'dur'); await p.keyboard.press('KeyP'); bak('devam', (await d()).mod === 'oyun');
  await p.evaluate(() => __terlik.ol()); await p.waitForTimeout(3000); await p.click('#tekrar'); bak('tekrar', (await d()).mod === 'oyun'); await p.close();
}
async function dokunma() {
  const p = await ac({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true }); await p.tap('#basla'); const c = await p.context().newCDPSession(p);
  const kaydir = async (dx, dy) => { const t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', 200, 500); for (let i = 1; i < 5; i++) await t('touchMove', 200 + dx * i / 4, 500 + dy * i / 4); await t('touchEnd'); };
  await kaydir(90, 5); bak('dokunma sağ', (await p.evaluate(() => __terlik.durum().serit)) === 1); await kaydir(-90, 0); bak('dokunma sol', (await p.evaluate(() => __terlik.durum().serit)) === 0); await kaydir(0, -90); await p.waitForTimeout(150); bak('dokunma zıpla', (await p.evaluate(() => __terlik.durum().py)) > .2); await p.close();
}
await Promise.all([kurallar(), kosu(1), kosu(2)]); await klavye(); await dokunma();
const p = await ac(); await p.goto(url + '?demo=1'); await p.waitForTimeout(3000);
const f = await p.evaluate(() => new Promise(r => { let n = 0, t0 = performance.now(); const k = () => { n++; performance.now() - t0 > 3000 ? r({ fps: Math.round(n / 3), ...(({ cagri, ucgen }) => ({ cagri, ucgen }))(__terlik.durum()) }) : requestAnimationFrame(k); }; k(); })); console.log('1280x720', JSON.stringify(f));
await b.close(); console.log(kirik ? kirik + ' KIRIK' : 'hepsi geçti'); process.exit(kirik ? 1 : 0);

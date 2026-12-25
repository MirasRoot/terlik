import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BUK, Yapi, parlak } from './ortak.js';
import { KARAKTERLER } from './karakter.js';
import { SERIT, TANIM, GUCLER, engelAl, engelBirak, mutfakYap, terlikYap } from './dunya.js';
import * as Ses from './ses.js';

const $ = id => document.getElementById(id), { sin, abs, min, max, floor, exp, PI, random } = Math;
const oku = k => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const Q = new URLSearchParams(location.search), BOT = Q.has('demo');
const kucult = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Sahne ----
const cizer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.08; cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#ffdfae'); sahne.fog = new THREE.Fog('#ffdfae', 45, 118);
const pm = new THREE.PMREMGenerator(cizer); sahne.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sahne.environmentIntensity = .42;
const kamera = new THREE.PerspectiveCamera(62, 1, .1, 200);
sahne.add(new THREE.HemisphereLight('#fff3dc', '#c98a5a', 1.05));
const gunes = new THREE.DirectionalLight('#ffe9c4', 3); gunes.position.set(9, 17, 7); gunes.target.position.set(0, 0, -9); gunes.castShadow = true;
Object.assign(gunes.shadow.camera, { left: -17, right: 17, top: 24, bottom: -18, near: 1, far: 60 }); gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03; gunes.shadow.radius = 3;
sahne.add(gunes, gunes.target);
const mutfak = mutfakYap(sahne), terlik = terlikYap(), kar = KARAKTERLER[0].yap();
kar.kok.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); sahne.add(kar.kok, terlik);

const HMAX = 260, hy = new Yapi(); hy.halka(.27, .095, '#ffb21a', { m: parlak });
const halkaMesh = new THREE.InstancedMesh(hy.yap().children[0].geometry, new THREE.MeshStandardMaterial({ color: '#ffb21a', roughness: .3, metalness: .25, emissive: '#c96a00', emissiveIntensity: .35 }), HMAX);
halkaMesh.frustumCulled = false; halkaMesh.castShadow = true; sahne.add(halkaMesh);
const TMAX = 90, tozMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: .9 }), TMAX); tozMesh.frustumCulled = false; sahne.add(tozMesh);
const toz = Array.from({ length: TMAX }, () => ({ o: 0, s: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 })); let tozS = 0; const rk = new THREE.Color();
function tozAt(n, x, y, z, renk, g = 3, r = .12) { for (let i = 0; i < n; i++) { const k = tozS++ % TMAX, p = toz[k]; Object.assign(p, { o: .5 + random() * .3, s: .8, x, y, z, vx: (random() - .5) * g * 2, vy: random() * g, vz: (random() - .5) * g * 2, r: r * (.6 + random() * .8) }); tozMesh.setColorAt(k, rk.set(renk)); } if (tozMesh.instanceColor) tozMesh.instanceColor.needsUpdate = true; }
const kalkan = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 20), new THREE.MeshStandardMaterial({ color: '#58e08a', transparent: true, opacity: .2, roughness: .1, depthWrite: false })); kalkan.frustumCulled = false; sahne.add(kalkan);

// ---- Durum ----
const Y = { g: 38, v: 11.7 };               // zıplama: tepe ~1.8, süre ~0.62 sn
let mod = 'menu', T = 0, dist, hiz, serit, onceki, px, py, vy, yerde, kayT, zTampon, kayTampon, faz, sendele, terlikY, halkaS, puan, olT, sonS, engeller = [], halkalar = [], gucler = [], etkin = {}, sars = 0, kamGec = 0, gorulen = 0;
let enIyi = oku('terlik.eniyi'), kasa = oku('terlik.halka');
function sifirla() {
  engeller.forEach(e => engelBirak(e.m)); gucler.forEach(g => sahne.remove(g.m));
  engeller = []; halkalar = []; gucler = []; etkin = {};
  dist = 0; hiz = 13; serit = onceki = 0; px = py = vy = 0; yerde = true; kayT = zTampon = kayTampon = 0; faz = 0; sendele = 0; terlikY = 1; halkaS = puan = 0; olT = 0; sonS = 34;
  kar.kok.scale.setScalar(1);
}

// ---- Bölüm üretimi: her parçada en az bir geçilebilir yol var ----
const sec = a => a[floor(random() * a.length)], karis = a => a.map(x => [random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
function engel(tip, l, s) { const d = TANIM[tip]; engeller.push({ ...d, tip, l, s, k: d.k ?? 1, m: engelAl(tip, floor(random() * d.v), sahne), muaf: 0 }); }
function halkaDizi(l, s, n, y = .75, ara = 1.7) { for (let i = 0; i < n; i++) halkalar.push({ l, x: l * SERIT, y, s: s + i * ara }); }
function halkaYay(l, s) { const w = hiz * .31; for (let i = -3; i <= 3; i++) halkalar.push({ l, x: l * SERIT, y: .75 + 1.75 * (1 - (i / 3.4) ** 2), s: s + i / 3 * w }); }
function gucKoy(l, s, y = 1) { const tur = sec(Object.keys(GUCLER)), m = GUCLER[tur].yap(); sahne.add(m); gucler.push({ tur, l, y, s, m }); }
const SABLON = {
  sira(s) {
    const L = karis([-1, 0, 1]), tip = [sec(['sunger', 'havlu']), sec(['sunger', 'havlu', 'kutu']), sec(['kutu', 'kutu', 'sunger', null])];
    L.forEach((l, i) => tip[i] && engel(tip[i], l, s)); if (tip[0] === 'sunger') halkaYay(L[0], s + .4); else halkaDizi(L[0], s - 5, 7, .45); return 2;
  },
  koridor(s) {
    const L = karis([-1, 0, 1]), n = sec([1, 2]); for (let i = 0; i < n; i++) { engel('paket', L[0], s + i * 12); engel('paket', L[1], s + 3 + i * 12); }
    if (hiz > 16) { const t = sec(['sunger', 'havlu']); engel(t, L[2], s + 9); if (t === 'sunger') halkaYay(L[2], s + 9.4); else halkaDizi(L[2], s + 6, 5, .45); if (n > 1) halkaDizi(L[2], s + 17, 5); } else halkaDizi(L[2], s + 2, 7);
    return n * 12 + 3;
  },
  rampa(s) {
    const L = karis([-1, 0, 1]), n = sec([1, 2]); engel('peynir', L[0], s); for (let i = 0; i < n; i++) engel('paket', L[0], s + 5 + i * 12);
    halkaDizi(L[0], s + 7, n * 6, 2.85); if (random() < .3) gucKoy(L[0], s + 4 + n * 12, 3.1);
    engel('kutu', L[1], s + 8); if (n > 1) engel(sec(['sunger', 'havlu']), L[2], s + 14); halkaDizi(L[2], s + 1, 4); return 5 + n * 12;
  },
  tren(s) { const L = karis([-1, 0, 1]); engel('tren', L[0], s + 10); if (hiz > 18 && random() < .6) engel('tren', L[1], s + 13); else engel(sec(['sunger', 'kutu']), L[1], s + 10); halkaDizi(L[2], s + 2, 8); return 18; },
  duvar(s) { // üç şerit de kapalı: peynirden çık
    const L = karis([-1, 0, 1]); engel('peynir', L[0], s); engel('paket', L[0], s + 5); engel('paket', L[1], s + 5); engel('paket', L[2], s + 5);
    halkaDizi(L[0], s + 6, 3, 2.85); halkaDizi(L[1], s + 11.5, 3, 2.85); return 17;
  },
  mola(s) { const L = karis([-1, 0, 1]); halkaDizi(L[0], s, 5); halkaDizi(L[1], s + 10, 5); gucKoy(L[2], s + 9); return 18; },
};
let sonAd = '';
function uret() {
  while (sonS < dist + 125) {
    const z = [['sira', 4], ['koridor', 2.4], ['rampa', 2], ['mola', 1]]; if (dist > 180) z.push(['tren', 2]); if (dist > 320) z.push(['duvar', 1.3]);
    let a; do { let r = random() * z.reduce((t, x) => t + x[1], 0); a = z.find(x => (r -= x[1]) < 0)[0]; } while (a === sonAd && a !== 'sira');
    sonAd = a; sonS += SABLON[a](sonS) + max(11, hiz * (.95 - min(.25, dist / 12000)));
  }
}
const onZ = e => (e.s - dist) * e.k;        // ön yüzün oyuncuya uzaklığı (trenler üstüne gelir)

// ---- Girdi ----
function git(y) { if (mod !== 'oyun') return; const h = max(-1, min(1, serit + y)); if (h === serit) return; onceki = serit; serit = h; Ses.cal('serit'); }
const zipla = () => { if (mod === 'oyun') { zTampon = .16; kayTampon = 0; } }, kay = () => { if (mod === 'oyun') { kayTampon = .2; zTampon = 0; } };
addEventListener('keydown', e => {
  const k = e.code; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) { if (k !== 'Space' || e.target.tagName !== 'BUTTON') e.preventDefault(); }
  if (e.repeat) return;
  if (k === 'KeyM') return sesTus();
  if (k === 'KeyP' || k === 'Escape') return mola();
  if (mod === 'oyun') { if (k === 'ArrowLeft' || k === 'KeyA') git(-1); else if (k === 'ArrowRight' || k === 'KeyD') git(1); else if (k === 'ArrowUp' || k === 'KeyW' || k === 'Space') { e.preventDefault(); zipla(); } else if (k === 'ArrowDown' || k === 'KeyS') kay(); return; }
  if ((k === 'Space' || k === 'Enter') && e.target.tagName !== 'BUTTON') { if (mod === 'dur') mola(); else if (mod === 'menu' || !$('son').hidden) basla(); }
});
let dk = null;
addEventListener('pointerdown', e => { if (!e.target.closest('button')) dk = { x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (!dk || mod !== 'oyun') return; const x = e.clientX - dk.x, y = e.clientY - dk.y; if (max(abs(x), abs(y)) < 26) return; abs(x) > abs(y) ? git(x > 0 ? 1 : -1) : y < 0 ? zipla() : kay(); dk = null; });
addEventListener('pointerup', () => { if (dk && mod === 'menu') basla(); dk = null; }); addEventListener('pointercancel', () => { dk = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mod === 'oyun') mola(); });
function sesTus() { Ses.sesAc(); sesCiz(Ses.sesDegistir()); } const sesCiz = s => $('dalga').setAttribute('d', s ? 'M17 9l5 6M22 9l-5 6' : 'M17 9c1.5 2 1.5 4 0 6'); sesCiz(Ses.sessiz);
$('ses').onclick = e => { sesTus(); e.currentTarget.blur(); }; $('mola').onclick = e => { mola(); e.currentTarget.blur(); }; $('devam').onclick = mola; $('basla').onclick = $('tekrar').onclick = basla; $('menuye').onclick = menu;

const dokunmatik = matchMedia('(pointer: coarse)').matches;
function menu() { sifirla(); mod = 'menu'; kamGec = 0; for (const [i, g] of [['menu', 1], ['hud', 0], ['son', 0], ['dur', 0], ['mola', 0]]) $(i).hidden = !g; $('nasil').innerHTML = (dokunmatik ? 'Şerit için yana kaydır. Yukarı kaydırınca zıplar, aşağı kaydırınca yerde kayar.' : '<kbd>← →</kbd> şerit, <kbd>↑</kbd> zıpla, <kbd>↓</kbd> yerde kay. WASD de olur.') + (enIyi ? `<br>Rekorun <kbd>${enIyi.toLocaleString('tr')}</kbd>, kasada ${kasa.toLocaleString('tr')} halka` : ''); }
function basla() { if (mod === 'oyun') return; Ses.sesAc(); Ses.muzik(true); const m = mod === 'menu'; sifirla(); mod = 'oyun'; if (!m) kamGec = 1; for (const [i, g] of [['menu', 0], ['hud', 1], ['son', 0], ['dur', 0], ['mola', 1]]) $(i).hidden = !g; document.activeElement?.blur(); uret(); }
function mola() { if (mod === 'oyun') { mod = 'dur'; Ses.muzik(false); } else if (mod === 'dur') { mod = 'oyun'; Ses.muzik(true); document.activeElement?.blur(); } $('dur').hidden = mod !== 'dur'; }

// ---- Çarpışma ----
function sendelet() { if (sendele > 0) return ol(); sendele = 5; terlikY = max(terlikY, .01); sars = .35; Ses.cal('sendele'); serit = onceki; }
function ol() { mod = 'ol'; olT = 0; hiz = 0; Ses.muzik(false); Ses.cal('sendele'); sars = .4; tozAt(10, px, py + 1, -.4, '#fff1cf', 4); }
function carp(e) {
  if (etkin.kapak > 0) { delete etkin.kapak; Ses.cal('kir'); sars = .5; tozAt(26, px, 1.2, -1, '#58e08a', 7, .16); engeller = engeller.filter(q => { const f = onZ(q); if (f < 16 && f + q.L > -1 && !(q.yol && py >= q.h - .45 && abs(px - q.l * SERIT) < 1.15)) { engelBirak(q.m); return false; } return true; }); return true; }
  const yan = abs(px - serit * SERIT) > .12 && e.l === serit && onZ(e) < -.7;
  if (yan) { e.muaf = .35; sendelet(); } else ol(); return false;
}

// ---- Simülasyon adımı ----
function adim(dt) {
  hiz = min(31, 13 + dist * .0052); dist += hiz * dt; uret();
  const c = etkin.iki > 0 ? 2 : 1; puan += hiz * dt * c; faz += dt * (8 + hiz * .42);
  for (const k in etkin) if ((etkin[k] -= dt) <= 0) delete etkin[k];
  sendele = max(0, sendele - dt); zTampon -= dt; kayTampon -= dt;
  const hx = serit * SERIT, adimX = (13 + hiz * .35) * dt; px += max(-adimX, min(adimX, hx - px));
  // zemin yüksekliği
  let z = 0; const hz = hiz * dt;
  for (const e of engeller) { const f = onZ(e); if (f > .3 || f + e.L < -.3 || abs(px - e.l * SERIT) > 1.15) continue; if (e.rampa) { const t = min(1, max(0, -f / e.L)) * e.h; if (py >= t - .65) z = max(z, t); } else if (e.yol && py >= e.h - .5) z = max(z, e.h); }
  if (yerde) { if (z < py - .3) { yerde = false; vy = 0; } else py = z; }
  if (!yerde) { vy -= Y.g * dt; py += vy * dt; if (py <= z && vy <= 0) { py = z; yerde = true; vy = 0; tozAt(4, px, py + .05, .2, '#f3e3c8', 2, .09); } }
  if (zTampon > 0 && yerde) { vy = Y.v; yerde = false; kayT = 0; zTampon = 0; Ses.cal('zipla'); }
  if (kayTampon > 0) { if (yerde) { kayT = .68; kayTampon = 0; Ses.cal('kay'); } else vy = min(vy, -19); }
  kayT = max(0, kayT - dt);
  const boy = kayT > 0 ? .7 : 1.6;
  for (const e of engeller) {
    if (e.muaf > 0) { e.muaf -= dt; continue; }
    const f = onZ(e); if (f > .25 || f + e.L < 0 || abs(px - e.l * SERIT) > 1.15) continue;
    const ust = e.rampa ? min(1, max(0, -f / e.L)) * e.h : e.h;
    if (py >= ust - (e.yol ? .5 : e.rampa ? .65 : .12) || py + boy <= e.alt) continue;
    if (e.yol && f + e.L < .7) continue;
    if (carp(e) || mod !== 'oyun') break;
  }
  if (mod !== 'oyun') return;
  // toplama
  for (const h of halkalar) { const d = h.s - dist; if (etkin.miknatis > 0 && d < 13 && d > -1) { h.cek = min(1, (h.cek ?? 0) + dt * 3.4); } if (h.cek) { h.x += (px - h.x) * h.cek * .5; h.y += (py + .8 - h.y) * h.cek * .5; h.s += (dist - h.s) * h.cek * .3; }
    if (abs(h.s - dist) < .55 + hz && abs(h.x - px) < .95 && h.y > py - .3 && h.y < py + boy + .5) { h.al = 1; halkaS++; puan += 5 * c; Ses.cal('halka'); tozAt(2, h.x, h.y, -.2, '#ffd76a', 2.4, .06); } }
  halkalar = halkalar.filter(h => !h.al && h.s > dist - 7);
  gucler = gucler.filter(g => { const al = abs(g.s - dist) < .6 + hz && abs(g.l * SERIT - px) < 1 && abs(g.y + .3 - (py + .9)) < 1.4; if (al) { etkin[g.tur] = GUCLER[g.tur].sure; Ses.cal('guc'); tozAt(14, px, py + 1, 0, GUCLER[g.tur].renk, 5, .1); } if (al || g.s < dist - 7) { sahne.remove(g.m); return false; } return true; });
  engeller = engeller.filter(e => { if (onZ(e) + e.L < -9) { engelBirak(e.m); return false; } return true; });
}

// ---- Kendi kendine oynayan bot (?demo=1 ve test) ----
function bot() {
  if (mod !== 'oyun') return;
  const tepede = py > 1.6, engelVar = l => { // şeritteki ilk aşılamaz engele uzaklık
    let e0 = 1e9; const rampa = engeller.find(e => e.l === l && e.rampa && onZ(e) > -4.5 && onZ(e) < 45);
    for (const e of engeller) { const f = onZ(e); if (e.l !== l || f + e.L < -.4) continue; if (e.rampa) { if (f < 0 && l !== serit) e0 = min(e0, 0); continue; } if (e.yol && (tepede || (rampa && onZ(rampa) < f))) continue; if (e.tip === 'kutu' || e.yol) e0 = min(e0, max(0, f)); } return e0; };
  const bosmu = l => !engeller.some(e => { const f = onZ(e); return e.l === l && f < hiz * .28 && f + e.L > -.6 && !(e.yol && tepede); });
  if (abs(px - serit * SERIT) < .1) {
    const simdi = engelVar(serit), al = [serit - 1, serit + 1].filter(l => abs(l) < 2 && bosmu(l));
    if (simdi < hiz * 2.2) { let iyi = serit, d = simdi; for (const l of al) { let u = engelVar(l); if (l === 0 && u < 1e8) u = max(u, min(u + 6, engelVar(-serit) - 4)); if (u > d + 2) { d = u; iyi = l; } } if (iyi !== serit) git(iyi - serit); }
  }
  for (const e of engeller) { const f = onZ(e); if (e.l !== serit || f < 0 || py > 1.6) continue; if (e.tip === 'sunger' && f < hiz * .24 && yerde) zipla(); if (e.tip === 'havlu' && f < hiz * .16 && kayT <= 0) kay(); }
}

// ---- Çizim ----
const M = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), KP = new THREE.Vector3(), KB = new THREE.Vector3(), TP = new THREE.Vector3(0, 4, 9);
let sonPuan = -1, sonH = -1, gucHtml = '';
function ciz(dt) {
  T += dt; mutfak(dist); const dar = kamera.aspect < .8;
  BUK.value.set(sin(dist * .0045) * .0011 * min(1, dist / 150), -.00125);
  for (const e of engeller) { const f = onZ(e); e.m.position.set(e.l * SERIT, 0, -f); e.m.visible = f < 125; }
  let n = 0; for (const h of halkalar) { if (n >= HMAX || h.s - dist > 118) continue; eu.set(0, T * 3.4 + h.s * .25, 0); M.compose(v1.set(h.x, h.y, dist - h.s), q4.setFromEuler(eu), v2.setScalar(1)); halkaMesh.setMatrixAt(n++, M); } halkaMesh.count = n; halkaMesh.instanceMatrix.needsUpdate = true;
  for (const g of gucler) { g.m.position.set(g.l * SERIT, g.y + .35 + sin(T * 4) * .1, dist - g.s); g.m.rotation.y = T * 2.6; g.m.scale.setScalar(1.35); }
  toz.forEach((p, i) => { if (p.o > 0) { p.o -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y = max(.04, p.y + p.vy * dt); p.z += (p.vz + hiz * .5 * (mod === 'oyun')) * dt; } const s = p.o > 0 ? p.r * min(1, p.o * 3) : 0; M.compose(v1.set(p.x, p.y, p.z), q4.identity(), v2.setScalar(s)); tozMesh.setMatrixAt(i, M); }); tozMesh.instanceMatrix.needsUpdate = true;
  if (mod === 'oyun' && yerde && kayT > 0 && random() < .5) tozAt(1, px, py + .08, .6, '#f3e3c8', 1.6, .1);

  const durum = mod === 'menu' ? 'bekle' : mod === 'ol' ? 'ezik' : kayT > 0 ? 'kay' : yerde ? 'kos' : 'zipla';
  kar.kok.position.set(px, py, mod === 'ol' ? min(.9, olT * 4) : 0); kar.kok.rotation.y = PI;
  kar.guncelle(dt, { t: T, faz, durum, vy, yat: (serit * SERIT - px) * .16, sendele: max(0, sendele - 4.3) / .7 });
  kalkan.visible = mod !== 'ol' && etkin.kapak > 0 && (etkin.kapak > 3 || sin(T * 18) > 0); kalkan.position.set(px, py + .95, 0);

  // terlik: başta ve sendeleyince ensede, yoksa kameranın arkasında
  if (mod === 'menu') { TP.set(px + 1.15, 3.3 + sin(T * 2) * .12, 2.6); terlik.rotation.set(-.95 + sin(T * 2) * .06, .3, .35); }
  else if (mod === 'ol') {
    olT += dt; const vur = .38, k = min(1, olT / vur);
    if (olT < vur) { TP.set(px, py + 4.6 - 4.3 * k ** 3 + .9 * sin(k * PI), .9); terlik.rotation.set(-1.1 * (1 - k ** 2), 0, 0); }
    else { if (!gorulen) { gorulen = 1; sars = kucult ? .1 : 1; Ses.cal('sap'); tozAt(30, px, py + .2, .9, '#f3e3c8', 7, .2); kar.kok.scale.set(1.5, .09, 1.35); } const u = max(0, olT - vur - .38); TP.set(px + u * 1.2, py + .3 + min(4, u * u * 14), .9 + u * 2.4); terlik.rotation.set(-min(.9, u * 1.6), 0, 0); }
    if (olT > 1.35 && $('son').hidden) bitir();
  } else {
    gorulen = 0; const yakin = sendele > 0 || dist < 34 ? 1 : 0; terlikY += (yakin - terlikY) * (1 - exp(-(yakin ? 7 : 1.6) * dt)); const s = abs(sin(T * 7));
    v1.set(px * .9 + 1.5 * (dar ? .55 : 1), py * .7 + 2.6 + s * .45 + (1 - terlikY) * 3, 2.1 + (1 - terlikY) * 9); TP.lerp(v1, 1 - exp(-12 * dt)); terlik.rotation.set(-.75 + s * .5, .15, .25);
  }
  terlik.position.copy(TP); terlik.scale.setScalar(mod === 'ol' ? 1.05 : .82);

  // kamera: menüde önden alçak açı, oyunda arkadan
  kamGec = mod === 'menu' ? 0 : min(1, kamGec + dt * 1.15); const g = kamGec * kamGec * (3 - 2 * kamGec), a = PI * (1 - g);
  const o = dar ? 1.32 : 1, ry = 5.7 * o;
  v1.set(px * .82, 3.7 * (dar ? 1.12 : 1) + py * .62, ry); v2.set(px * .8, 1.35 + py * .62, -7);
  const mx = dar ? 0 : .95; KP.set(mx + .25, .72, dar ? -3.9 : -2.9); KB.set(mx, dar ? 1.22 : 1.42, 0);
  if (g < 1) { const r = 3 + (ry - 3) * g; v1.set(px * .82 * g + sin(a) * r + KP.x * (1 - g), KP.y + (v1.y - KP.y) * g, Math.cos(a) * r * g + KP.z * (1 - g) * 1); v2.lerp(KB, 1 - g); }
  sars = max(0, sars - dt * 1.9); const sk = sars * sars * .35; kamera.position.set(v1.x + sin(T * 71) * sk, v1.y + sin(T * 57) * sk, v1.z); kamera.lookAt(v2);
  const fv = mod === 'menu' ? (dar ? 50 : 46) : (dar ? 66 : 58) + (hiz - 13) * .55; kamera.fov += (fv - kamera.fov) * (1 - exp(-4 * dt)); kamera.updateProjectionMatrix();
  cizer.render(sahne, kamera);

  if (mod === 'oyun') {
    const p = floor(puan); if (p !== sonPuan) $('puan').textContent = (sonPuan = p).toLocaleString('tr'); if (halkaS !== sonH) $('hals').textContent = sonH = halkaS;
    $('kat').textContent = etkin.iki > 0 ? 'x2' : 'x1'; $('uyari').hidden = !(sendele > 3.6);
    const l = Object.keys(etkin), s = l.join(); if (s !== gucHtml) { gucHtml = s; $('guc').innerHTML = l.map(k => `<div>${GUCLER[k].ad}<b style="background:${GUCLER[k].renk}"></b></div>`).join(''); } l.forEach((k, i) => { $('guc').children[i].lastChild.style.transform = `scaleX(${etkin[k] / GUCLER[k].sure})`; });
  }
}
function bitir() { const p = floor(puan), r = p > enIyi; if (r) yaz('terlik.eniyi', enIyi = p); yaz('terlik.halka', kasa += halkaS); $('sonp').textContent = p.toLocaleString('tr'); $('sona').innerHTML = `<i class="hl"></i> ${halkaS} halka, ${floor(dist)} metre<br>${r ? 'Yeni rekor!' : 'Rekor ' + enIyi.toLocaleString('tr')}`; $('son').hidden = false; $('hud').hidden = $('mola').hidden = true; }

function boyut() { const w = innerWidth, h = innerHeight; cizer.setPixelRatio(min(devicePixelRatio, 1.75) * kalite); cizer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
let kalite = 1; addEventListener('resize', boyut); boyut(); menu();
let once = performance.now(), birikim = 0, yavas = 0; const DT = 1 / 120;
function kare(t) {
  requestAnimationFrame(kare); const dt = min(.05, (t - once) / 1000); once = t; if (window.__elle) return;
  if (mod === 'oyun') { birikim += dt; while (birikim >= DT && mod === 'oyun') { birikim -= DT; if (BOT) bot(); adim(DT); } }
  Ses.muzikAdim(hiz); if (mod !== 'dur') ciz(dt);
  yavas = dt > .026 ? yavas + 1 : max(0, yavas - .5); if (yavas > 90 && kalite > .6) { kalite -= .2; yavas = 0; boyut(); } // zayıf cihazda çözünürlüğü düşür
}
requestAnimationFrame(kare); if (BOT) basla();
// Test kancası
window.__terlik = { basla, bot, adim, ciz, git, zipla, kay, ol, durum: () => ({ mod, dist, hiz, puan, halkaS, serit, px, py, sendele, kayT, etkin: { ...etkin }, engeller: engeller.map(e => [e.tip, e.l, +onZ(e).toFixed(1)]).filter(e => e[2] < 20), cagri: cizer.info.render.calls, ucgen: cizer.info.render.triangles }), engelKoy(tip, l, s) { engel(tip, l, dist + s); }, kur: o => { if ('dist' in o) { dist = o.dist; sonS = dist + (o.bos ?? 30); engeller.forEach(e => engelBirak(e.m)); engeller = []; halkalar = []; } if (o.guc) etkin[o.guc] = 9; } };

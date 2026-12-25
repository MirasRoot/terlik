import * as THREE from 'three';
import { Yapi, doku, mat, parlak, metal, tohumlu } from './ortak.js';

export const SERIT = 2.4;
const FONT = '"Lilita One", "Arial Black", Impact, sans-serif';

// ---- Engeller ----
const kareli = doku(256, 256, (c, w) => { c.fillStyle = '#fff4e4'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(214,52,44,.62)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 32, w); c.fillRect(0, i * 64, w, 32); } });
const bezMat = new THREE.MeshStandardMaterial({ map: kareli, roughness: .9, side: THREE.DoubleSide });

const PAKET = [
  { ad: 'KITIR', alt: 'yulaflı bisküvi', a: '#d8342b', b: '#ffcf3f', y: '#fff6e3' },
  { ad: 'BURGU', alt: 'makarna', a: '#1c4fa8', b: '#ffcf3f', y: '#ffffff' },
  { ad: 'ÇITIR', alt: 'mısır gevreği', a: '#f08a1c', b: '#fff1cf', y: '#7a1f12' },
];
const etiketler = new Map();
function etiket(p, w, h) {
  const k = p.ad + w + h; if (etiketler.has(k)) return etiketler.get(k);
  const olc = 1024 / Math.max(w, h), t = doku(w * olc, h * olc, (c, W, H) => {
    c.fillStyle = p.a; c.fillRect(0, 0, W, H);
    c.fillStyle = p.b; c.beginPath(); c.ellipse(W * .5, H * .5, W * .42, H * .38, 0, 0, 7); c.fill();
    c.fillStyle = p.a; c.beginPath(); c.ellipse(W * .5, H * .5, W * .4, H * .345, 0, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = p.y;
    let f = H * .42; c.font = `${f}px ${FONT}`; const g = c.measureText(p.ad).width; if (g > W * .66) f *= W * .66 / g;
    c.font = `${f}px ${FONT}`; c.fillText(p.ad, W / 2, H * .46); c.font = `${f * .34}px ${FONT}`; c.fillText(p.alt, W / 2, H * .46 + f * .62);
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); etiketler.set(k, m); return m;
}
function levha(g, m, w, h, x, y, z, rx, ry, rz = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, rz, 'YXZ'); p.receiveShadow = true; p.frustumCulled = false; g.add(p); }

// Her engel z=0'dan başlar, -L'ye uzanır (ileri = -z).
const YAP = {
  sunger(v) {
    const y = new Yapi(), r = tohumlu(v + 3), renk = ['#ffd23e', '#ff8fb0', '#7fd0f2'][v];
    y.kutu(2, .62, .8, renk, { y: .31, z: -.4, r: .1 }).kutu(2.02, .2, .82, ['#2f8f4e', '#7a3fa0', '#1c4fa8'][v], { y: .7, z: -.4, r: .06 });
    for (let i = 0; i < 16; i++) y.sil(.03 + r() * .05, .05, .02, '#b98a14', { x: -.9 + r() * 1.8, y: .1 + r() * .42, z: .001, rx: Math.PI / 2, n: 10 });
    return y.yap();
  },
  havlu(v) {
    const y = new Yapi();
    for (const s of [-1, 1]) { // saplanmış çatallar
      y.kutu(.12, 1.7, .06, '#cfd3d8', { x: s * 1.03, y: .85, z: -.3, m: metal, r: .03 }).kutu(.4, .3, .07, '#cfd3d8', { x: s * 1.03, y: 1.85, z: -.3, m: metal, r: .1 });
      for (let i = -1; i <= 1; i++) y.kutu(.07, .75, .05, '#cfd3d8', { x: s * 1.03 + i * .15, y: 2.32, z: -.3, m: metal, r: .02 });
    }
    y.sil(.045, .045, 2.3, '#b9813f', { y: 2.45, z: -.3, rz: Math.PI / 2 });
    const g = y.yap(), b = new THREE.PlaneGeometry(1.86, 1.5, 24, 8), p = b.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = .5 - p.getY(i) / 1.5; p.setZ(i, Math.sin(p.getX(i) * 7) * .09 * u); p.setY(i, p.getY(i) - Math.abs(Math.sin(p.getX(i) * 3.4)) * .07 * u); }
    b.computeVertexNormals(); const h = new THREE.Mesh(b, bezMat); h.position.set(0, 1.74, -.28); h.castShadow = true; h.frustumCulled = false; g.add(h); return g;
  },
  kutu(v) {
    const y = new Yapi();
    if (v === 0) { // süt
      y.kutu(1.9, 2.6, 1.6, '#fbfbf7', { y: 1.3, z: -.8, r: .05 }).kutu(1.92, .7, 1.62, '#2f7fd6', { y: .36, z: -.8, r: .05 });
      const c = new THREE.CylinderGeometry(.02, 1.33, .8, 4, 1); y.ekle(c, '#eef0ee', { y: 3, z: -.8, ry: Math.PI / 4, s: [1, 1, .84] }).kutu(1.9, .34, .1, '#2f7fd6', { y: 3.4, z: -.8, r: .02 });
      const g = y.yap(); levha(g, etiket({ ad: 'SÜT', alt: 'günlük', a: '#fbfbf7', b: '#2f7fd6', y: '#1c4fa8' }, 1.7, 1.5), 1.7, 1.5, 0, 1.65, .004, 0, 0); return g;
    }
    if (v === 1) { // reçel
      y.sil(.95, .95, 2, '#a3122a', { y: 1.1, z: -.95, m: parlak, n: 32 }).sil(.86, .95, .16, '#c22a40', { y: 2.18, z: -.95, m: parlak, n: 32 }).sil(.93, .93, .4, '#fff1cf', { y: 2.42, z: -.95, n: 32 }).halka(.93, .05, '#d8342b', { y: 2.24, z: -.95, rx: Math.PI / 2 });
      y.sil(.965, .965, .95, '#fff6e3', { y: 1.1, z: -.95, n: 32 }); const g = y.yap(); levha(g, etiket({ ad: 'VİŞNE', alt: 'ev reçeli', a: '#fff6e3', b: '#fff6e3', y: '#a3122a' }, 1.3, .8), 1.3, .8, 0, 1.1, .03, 0, 0); return g;
    }
    y.sil(.92, .92, 2.5, '#c9ced4', { y: 1.25, z: -.92, m: metal, n: 32 }); for (const h of [.05, 2.45]) y.halka(.92, .05, '#e3e6ea', { y: h, z: -.92, rx: Math.PI / 2, m: metal });
    y.sil(.935, .935, 1.9, '#2f8f4e', { y: 1.25, z: -.92, n: 32 }); const g = y.yap(); levha(g, etiket({ ad: 'BEZELYE', alt: 'konserve', a: '#2f8f4e', b: '#ffcf3f', y: '#ffffff' }, 1.4, 1.1), 1.4, 1.1, 0, 1.3, .03, 0, 0); return g;
  },
  paket(v) {
    const p = PAKET[v], y = new Yapi(), H = 2.1, W = 2.08, L = 12;
    y.kutu(W, H, L - .1, p.a, { y: H / 2, z: -L / 2, r: .06 }); const g = y.yap();
    levha(g, etiket(p, 6, 2), 5.8, 1.9, 0, H + .006, -L * .27, -Math.PI / 2, 0, Math.PI / 2); levha(g, etiket(p, 6, 2), 5.8, 1.9, 0, H + .006, -L * .75, -Math.PI / 2, 0, Math.PI / 2);
    for (const s of [-1, 1]) for (const q of [.27, .75]) levha(g, etiket(p, 6, 2), 5.8, 1.9, s * (W / 2 + .006), H / 2, -L * q, 0, s * Math.PI / 2);
    levha(g, etiket(p, 1.9, 1.9), 1.95, 1.95, 0, H / 2, -.04, 0, 0); return g;
  },
  peynir() {
    const s = new THREE.Shape([[0, 0], [5, 0], [5, 2.1]].map(a => new THREE.Vector2(...a))), y = new Yapi(), g = new THREE.ExtrudeGeometry(s, { depth: 1.96, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 });
    y.ekle(g, '#ffc83d', { x: -.98, ry: Math.PI / 2, s: 1 });
    const r = tohumlu(5); for (let i = 0; i < 11; i++) { const z = .8 + r() * 3.9; y.kure(.1 + r() * .13, '#d9930f', { x: -.8 + r() * 1.6, y: z * .42 + .01, z: -z, rx: Math.atan(.42), s: [1, .12, 1] }); }
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 2 + r() * 2.7; y.kure(.12 + r() * .14, '#d9930f', { x: k * 1.02, y: .25 + r() * (z * .42 - .5), z: -z, s: [.1, 1, 1] }); }
    return y.yap();
  },
  tren(v) {
    const y = new Yapi(), a = ['#e0392f', '#1f8f7a', '#7a4fc0'][v], t = '#e9bd7c';
    y.kutu(1.9, .5, 6.8, t, { y: .55, z: -3.4, r: .1 }).kutu(1.95, 1.3, 2.6, a, { y: 1.45, z: -5.3, r: .12 }).kutu(2.08, .16, 6.9, '#ffcf3f', { y: 2.03, z: -3.45, r: .07 });
    y.sil(.62, .62, 3.6, a, { y: 1.3, z: -2.1, rx: Math.PI / 2, m: parlak }).sil(.66, .66, .22, '#ffcf3f', { y: 1.3, z: -.28, rx: Math.PI / 2, m: parlak }).sil(.5, .5, .1, '#3a1a0a', { y: 1.3, z: -.16, rx: Math.PI / 2 });
    for (const s of [-1, 1]) { y.kure(.16, '#ffffff', { x: s * .2, y: 1.42, z: -.1, m: parlak }).kure(.08, '#14100e', { x: s * .2, y: 1.4, z: .04, m: parlak }); y.sil(.14, .17, .2, '#fff3b0', { x: s * .72, y: .82, z: .02, rx: Math.PI / 2, m: parlak }); for (const z of [-1, -2.6, -4.3, -5.9]) y.sil(.45, .45, .24, '#ffcf3f', { x: s * .92, y: .45, z, rz: Math.PI / 2 }).sil(.15, .15, .28, '#d8342b', { x: s * .92, y: .45, z, rz: Math.PI / 2 }); }
    y.boru([[-.22, 1.12, -.1], [0, 1.03, -.08], [.22, 1.12, -.1]], .035, '#ffffff'); return y.yap();
  },
};
export const TANIM = {
  sunger: { L: .8, h: .78, alt: 0, v: 3 }, havlu: { L: .6, h: 2.7, alt: 1.0, v: 1 }, kutu: { L: 1.7, h: 3.4, alt: 0, v: 3 },
  paket: { L: 12, h: 2.1, alt: 0, v: 3, yol: true }, peynir: { L: 5, h: 2.1, alt: 0, v: 1, rampa: true }, tren: { L: 6.9, h: 2.1, alt: 0, v: 3, yol: true, k: 1.7 },
};
const havuz = {};
export function engelAl(tip, v, sahne) { const k = tip + v, l = havuz[k] ??= []; const m = l.pop() ?? YAP[tip](v); m.userData.k = k; m.visible = true; if (!m.parent) sahne.add(m); return m; }
export function engelBirak(m) { m.visible = false; havuz[m.userData.k].push(m); }

// ---- Güçler ----
export const GUCLER = {
  miknatis: { ad: 'Mıknatıs', sure: 10, renk: '#e0392f', yap() { const y = new Yapi(); y.halka(.3, .11, '#e0392f', { yay: Math.PI, m: parlak }); for (const s of [-1, 1]) y.sil(.11, .11, .22, '#e0392f', { x: s * .3, y: -.11, m: parlak }).sil(.112, .112, .15, '#eef0f3', { x: s * .3, y: -.29, m: metal }); return y.yap(); } },
  kapak: { ad: 'Kapak kalkanı', sure: 20, renk: '#1f8f4e', yap() { const y = new Yapi(); y.sil(.36, .42, .16, '#1f8f4e', { rx: Math.PI / 2, m: parlak }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; y.kure(.06, '#1f8f4e', { x: Math.cos(a) * .41, y: Math.sin(a) * .41, z: -.06, m: parlak }); } y.ekle(new THREE.CylinderGeometry(.2, .2, .02, 5), '#ffcf3f', { z: .09, rx: Math.PI / 2, m: parlak }); return y.yap(); } },
  iki: { ad: 'Çift puan', sure: 12, renk: '#ffb300', yap() { const y = new Yapi(), s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .2 : .44, a = i / 10 * Math.PI * 2 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } y.ekle(new THREE.ExtrudeGeometry(s, { depth: .12, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }), '#ffc21c', { z: -.06, m: parlak }); return y.yap(); } },
};

// ---- Terlik ----
export function terlikYap() {
  const y = new Yapi(), s = new THREE.Shape();
  s.moveTo(0, -1.5); s.bezierCurveTo(.62, -1.5, .66, -.9, .58, -.3); s.bezierCurveTo(.54, .2, .82, .5, .8, 1); s.bezierCurveTo(.78, 1.5, .35, 1.7, 0, 1.7); s.bezierCurveTo(-.45, 1.7, -.72, 1.4, -.74, .95); s.bezierCurveTo(-.76, .5, -.54, .2, -.58, -.3); s.bezierCurveTo(-.66, -.9, -.62, -1.5, 0, -1.5);
  const ex = d => ({ depth: d, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 20 });
  y.ekle(new THREE.ExtrudeGeometry(s, ex(.16)), '#f4f7fb', { rx: -Math.PI / 2 }).ekle(new THREE.ExtrudeGeometry(s, ex(.08)), '#1f5fd1', { rx: -Math.PI / 2, y: .2, s: [.97, .97, 1] });
  for (let i = -6; i <= 7; i++) y.kutu(.9, .06, .09, '#1748a3', { y: -.06, z: -i * .2, r: .02 }); // taban dişleri
  const b = new THREE.CylinderGeometry(.8, .74, 1.05, 28, 1, true, -Math.PI / 2, Math.PI), m = new THREE.MeshStandardMaterial({ color: '#1f5fd1', roughness: .4, side: THREE.DoubleSide });
  const g = y.yap(), kayis = new THREE.Mesh(b, m); kayis.rotation.set(-Math.PI / 2, 0, 0); kayis.rotation.y = 0; kayis.scale.set(1, 1, .8); kayis.position.set(.02, .22, -.75); kayis.castShadow = true; kayis.frustumCulled = false; g.add(kayis);
  const d = new Yapi(); for (const z of [-.42, 0, .42]) d.halka(.79, .035, '#ffffff', { yay: Math.PI, x: .02, y: .22, z: -.75 + z, s: [1, .8, 1] }); g.add(d.yap());
  return g;
}

// ---- Mutfak ----
export function mutfakYap(sahne) {
  const rnd = tohumlu(77);
  const mermer = (c, x, y, w, h, renk) => { c.fillStyle = renk; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '120,80,50' : '255,255,255'},${rnd() * .07})`; c.beginPath(); c.arc(x + rnd() * w, y + rnd() * h, 2 + rnd() * 26, 0, 7); c.fill(); } c.restore(); const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.06, 'rgba(255,255,255,0)'); g.addColorStop(.95, 'rgba(80,40,20,0)'); g.addColorStop(1, 'rgba(80,40,20,.2)'); c.fillStyle = g; c.fillRect(x, y, w, h); };
  const yol = doku(1536, 1024, (c, W, H) => { c.fillStyle = '#b79a7c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) mermer(c, i * 512 + 7, j * 512 + 7, 498, 498, (i + j) % 2 ? '#e6cfa8' : '#f2dfbd'); });
  const yan = doku(1024, 1024, (c, W, H) => { c.fillStyle = '#8d5a41'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) mermer(c, i * 512 + 7, j * 512 + 7, 498, 498, (i + j) % 2 ? '#c9603c' : '#ecd3b0'); });
  for (const t of [yol, yan]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const UZ = 192, zemin = new THREE.Group(); yol.repeat.set(1, UZ / 4.8); yan.repeat.set(4, UZ / 4.8);
  const duz = (w, t, x) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, UZ, 2, 96), new THREE.MeshStandardMaterial({ map: t, roughness: .38 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0, 48 - UZ / 2); p.receiveShadow = true; p.frustumCulled = false; zemin.add(p); };
  duz(7.2, yol, 0); duz(19.2, yan, -13.2); duz(19.2, yan, 13.2); sahne.add(zemin);

  const PARCA = 24, N = 8, sus = [
    y => (x, z) => y.kure(1.1, '#d8342b', { x, y: 1, z, s: [1, .86, 1], m: parlak }).sil(.05, .08, .3, '#2f7a3a', { x, y: 1.95, z }).kure(.35, '#2f8f4e', { x, y: 1.88, z, s: [1.5, .15, 1.5] }),
    y => (x, z) => y.kure(.95, '#ffd23e', { x, y: .85, z, s: [1.25, .9, .9], ry: 1 }).kure(.2, '#e6b51f', { x: x + .62, y: .85, z: z - 1, m: mat }),
    y => (x, z) => { y.sil(1.05, .85, 2, '#1f8f7a', { x, y: 1, z, m: parlak, n: 32 }).halka(.62, .15, '#1f8f7a', { x: x + 1.1, y: 1.05, z, m: parlak }).sil(.95, .95, .05, '#4a2412', { x, y: 1.98, z, n: 32 }).halka(1.0, .07, '#fff6e3', { x, y: 2, z, rx: Math.PI / 2, m: parlak }); },
    y => (x, z) => { y.sil(.55, .75, 2.2, '#eef4f7', { x, y: 1.1, z, m: parlak }).sil(.45, .56, .5, '#c3c8ce', { x, y: 2.42, z, m: metal }).kure(.45, '#d7dbe0', { x, y: 2.66, z, s: [1, .5, 1], m: metal }); },
    y => (x, z) => { for (let i = 0; i < 7; i++) y.kure(.24, i % 2 ? '#57a63a' : '#6dbb4b', { x: x + Math.sin(i * 2.4) * (.3 + i * .14), y: .24, z: z + Math.cos(i * 2.4) * (.3 + i * .14), m: parlak }); },
    y => (x, z) => { for (let i = 0; i < 3; i++) y.kutu(1.3, .28, 1.3, '#e0a453', { x: x + (i - 1) * .1, y: .16 + i * .3, z, ry: i * .5, r: .1 }).kutu(1.0, .05, 1.0, '#f3c988', { x: x + (i - 1) * .1, y: .3 + i * .3, z, ry: i * .5 }); },
  ];
  const DOLAP = ['#2a7f86', '#2a7f86', '#246f78'];
  const parcalar = [];
  for (let i = 0; i < N; i++) {
    const y = new Yapi(), D = -10;
    // sol: mutfak dolapları
    y.kutu(6, 1.3, PARCA, '#3a2a22', { x: D - 3.4, y: .65, z: -PARCA / 2, r: .01 });
    const cihaz = i % 4 === 2;
    for (let k = 0; k < 3; k++) {
      const z = -4 - k * 8, c = DOLAP[k];
      if (cihaz && k === 1) { // fırın
        y.kutu(6, 13, 7.9, '#e9ecef', { x: D - 3, y: 7.6, z, r: .15 }).kutu(.2, 6.6, 6.4, '#26282c', { x: D + .05, y: 5.6, z, r: .3, m: parlak }).kutu(.1, 4.6, 5, '#ff9a3c', { x: D + .14, y: 5.4, z, r: .4, m: parlak }).sil(.16, .16, 6, '#cfd3d8', { x: D + .55, y: 9.7, z, rx: Math.PI / 2, m: metal });
        for (let q = -2; q <= 2; q++) y.sil(.42, .42, .4, '#2b2e33', { x: D + .2, y: 11.8, z: z + q * 1.3, rz: Math.PI / 2, m: parlak });
        continue;
      }
      y.kutu(6, 13, 7.94, c, { x: D - 3, y: 7.8, z, r: .08 });
      y.kutu(.18, 8.4, 7.1, '#359aa0', { x: D + .05, y: 5.9, z, r: .09 }).kutu(.18, 6.6, 5.4, '#2d8b92', { x: D + .14, y: 5.9, z, r: .09 });
      y.kutu(.18, 2.7, 7.1, '#359aa0', { x: D + .05, y: 12, z, r: .09 }).kure(.36, '#ffcf7a', { x: D + .55, y: 12, z, m: metal }).kure(.36, '#ffcf7a', { x: D + .5, y: 8.4, z: z + 2.7, m: metal });
    }
    y.kutu(7.4, .9, PARCA, '#fff6ea', { x: D - 2.6, y: 14.8, z: -PARCA / 2, r: .1, m: parlak });
    // sağ: masa ve sandalye ayakları, arkada duvar
    const ah = '#b8743a';
    y.sil(.62, .4, 16, ah, { x: 11, y: 8, z: -5 }).kure(.75, ah, { x: 11, y: 10, z: -5, s: [1, .5, 1] }).kure(.7, ah, { x: 11, y: 2.4, z: -5, s: [1, .5, 1] });
    if (i % 2) { for (const z of [-13, -19]) y.sil(.42, .3, 10, '#e9bd7c', { x: 9.6, y: 5, z }).sil(.42, .3, 10, '#e9bd7c', { x: 14.5, y: 5, z }); y.sil(.2, .2, 6, '#e9bd7c', { x: 9.6, y: 3.4, z: -16, rx: Math.PI / 2 }).kutu(6.4, .7, 7.4, '#d8342b', { x: 12, y: 10.2, z: -16, r: .3 }); }
    y.kutu(1, 26, PARCA, '#ffe2b4', { x: 23, y: 13, z: -PARCA / 2, r: .01 }).kutu(.5, 2.4, PARCA, '#fffaf0', { x: 22.3, y: 1.2, z: -PARCA / 2, r: .1 });
    y.kutu(1, 26, PARCA, '#ffe2b4', { x: -17.5, y: 28, z: -PARCA / 2, r: .01 });
    for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; sus[(i * 5 + k * 3 + (i >> 1)) % sus.length](y)(s * (5.7 + rnd() * 1.6), -3 - k * 5.6 - rnd() * 2); }
    for (let k = 0; k < 26; k++) y.kure(.05 + rnd() * .1, ['#d99a4a', '#f0c98a', '#a9672b'][k % 3], { x: (rnd() < .5 ? -1 : 1) * (3.9 + rnd() * 5), y: .05, z: -rnd() * PARCA, s: [1, .7, 1.2] });
    const g = y.yap(); sahne.add(g); parcalar.push(g);
  }
  return dist => {
    yol.offset.y = yan.offset.y = (dist / 4.8) % 1;
    const bas = Math.floor((dist - 46) / PARCA);
    for (let i = 0; i < N; i++) { const n = bas + i, g = parcalar[((n % N) + N) % N]; g.position.z = dist - n * PARCA; }
  };
}

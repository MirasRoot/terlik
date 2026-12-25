import * as THREE from 'three';
import { Yapi, tohumlu } from './ortak.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
const deri = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .8, clearcoatRoughness: .18 });
const sac = std({ roughness: .42 }), kumas = std({ roughness: .92 }), mont = std({ roughness: .7, side: THREE.DoubleSide });
const cam = std({ roughness: .08 }), tel = std({ roughness: .25, metalness: .9 }), plastik = std({ roughness: .4 });

const R = .34;
// Kafa yüzeyi: geniş çene, dar alın, ortada uzun burun sırtı.
function yuzey(d, pay = 0) {
  const y = d.y, on = Math.max(0, d.z);
  let r = R * (1 + .1 * Math.exp(-((y + .5) ** 2) / .16) - .05 * Math.max(0, y));
  r += .062 * Math.exp(-(d.x ** 2) / .022 - ((y + .08) ** 2) / .1) * on;
  r += .02 * Math.exp(-((Math.abs(d.x) - .5) ** 2) / .03 - ((y + .38) ** 2) / .03) * on;
  r += pay;
  return V(d.x * r * .98, d.y * r * 1.08, d.z * r * .95);
}
function kafaGeo() {
  const g = new THREE.SphereGeometry(1, 56, 42), p = g.attributes.position, v = V(), c = new THREE.Color();
  const acik = new THREE.Color('#e8973c'), orta = new THREE.Color('#bf6a20'), koyu = new THREE.Color('#8a4212'), renk = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const merkez = Math.exp(-(v.x ** 2) / .2 - ((v.y + .1) ** 2) / .4) * Math.max(0, v.z);
    c.copy(koyu).lerp(orta, THREE.MathUtils.smoothstep(v.z, -.5, .5)).lerp(acik, merkez).toArray(renk, i * 3);
    const s = yuzey(v); p.setXYZ(i, s.x, s.y, s.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(renk, 3)); g.computeVertexNormals(); return g;
}

function sacEkle(y) {
  const rnd = tohumlu(11), tepe = V(-.25, .95, -.1).normalize(), tonlar = ['#4a2d1a', '#553520', '#603d26', '#6d482e'];
  // Kafatasına oturan taban
  const g = new THREE.SphereGeometry(1, 40, 30), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const sinir = v.z > .1 ? .62 : v.z > -.25 ? .22 : -.42;
    const s = yuzey(v, v.y > sinir ? .03 : -.05); p.setXYZ(i, s.x, s.y, s.z);
  }
  g.computeVertexNormals(); y.ekle(g, '#38200f', { m: sac });
  // Uzun, üst üste binen tutamlar: tepeden yana ve enseye akar
  const N = 150;
  for (let i = 0; i < N; i++) {
    const yy = 1 - 2 * (i + .5) / N, a = i * 2.39996, q = Math.sqrt(1 - yy * yy), d = V(Math.cos(a) * q, yy, Math.sin(a) * q);
    if (d.y < (d.z > .25 ? .72 : d.z > -.25 ? .42 : .02)) continue;
    const on = THREE.MathUtils.smoothstep(d.z, -.05, .55);
    const t = d.clone().addScaledVector(tepe, -d.dot(tepe)).normalize();
    t.lerp(V(.95, .05, .3), on * .85).lerp(V(.35, 0, 0), .12).normalize();
    const boy = (d.y > .5 ? 1.15 : .75) * (.85 + rnd() * .35) * (1 - on * .2), kabar = .035 + rnd() * .035 + on * .075, uc = .01 + rnd() * .05, kiv = (rnd() - .5) * .22, pts = [];
    const yanal = V().crossVectors(d, t);
    for (let k = 0; k <= 5; k++) {
      const u = k / 5, e = d.clone().multiplyScalar(Math.cos(u * boy)).addScaledVector(t, Math.sin(u * boy)).addScaledVector(yanal, kiv * u * u);
      if (e.z > .3) e.y = Math.max(e.y, .46); if (e.y < -.5) e.y = -.5; e.normalize();
      pts.push(yuzey(e, .012 + kabar * Math.sin(Math.PI * Math.min(1, u * .85 + .15)) + uc * u * u));
    }
    y.boru(pts, .058 + rnd() * .022, tonlar[rnd() * 4 | 0], { m: sac, n: 16, k: 7, incel: u => (.35 + .65 * Math.min(1, u * 3)) * Math.pow(1 - u, .42) + .01 });
  }
}

function kafaYap() {
  const y = new Yapi();
  y.ekle(kafaGeo(), 0, { m: deri });
  for (const s of [-1, 1]) {
    const x = s * .128, ey = .055;
    y.kure(.1, '#fbf8f2', { x, y: ey, z: .262, m: cam, s: [1, 1.06, .72] });
    const ix = x + .01;
    y.kure(.05, '#5a2c10', { x: ix, y: ey - .004, z: .318, m: cam, s: [1, 1, .38] });
    y.kure(.03, '#0d0705', { x: ix, y: ey - .004, z: .33, m: cam, s: [1, 1, .38] });
    y.kure(.011, '#ffffff', { x: ix + .016, y: ey + .018, z: .34, m: cam });
    // üst göz kapağı
    y.ekle(new THREE.SphereGeometry(.107, 24, 10, 0, Math.PI * 2, 0, 1.05), '#a85a1c', { x, y: ey, z: .258, rx: .1, rz: -s * .06, s: [1.02, 1.05, .78], m: deri });
    // kaş
    y.boru([[x - s * .085, .2 + (s < 0 ? .0 : .012), .315], [x, .232 + (s > 0 ? .014 : 0), .322], [x + s * .1, .19, .275]], .019, '#3a1f10', { m: sac, incel: u => .55 + .6 * Math.sin(Math.PI * Math.min(1, u + .15)) });
    // gözlük
    y.halka(.132, .0085, '#8d9096', { x: s * .138, y: .04, z: .352, ry: s * .16, m: tel });
    y.boru([[s * .268, .055, .325], [s * .33, .06, .2], [s * .345, .05, 0]], .007, '#8d9096', { m: tel });
    // kulaklık
    y.sil(.128, .128, .075, '#e2e2e4', { x: s * .4, y: -.02, z: .0, rz: Math.PI / 2, m: plastik, n: 32 });
    y.halka(.098, .036, '#c9c9cd', { x: s * .355, y: -.02, z: 0, ry: Math.PI / 2, m: kumas });
    y.halka(.1, .03, '#ededf0', { x: s * .43, y: -.02, z: 0, ry: Math.PI / 2, m: plastik });
    y.kutu(.035, .17, .055, '#d3d3d7', { x: s * .412, y: .14, z: 0, rz: s * .1, m: plastik, r: .015 });
  }
  y.boru([[-.012, .055, .4], [0, .068, .412], [.012, .055, .4]], .008, '#8d9096', { m: tel });
  y.ekle(new THREE.TorusGeometry(.415, .026, 10, 40, Math.PI * .84), '#e6e6e8', { y: .09, rz: Math.PI * .08, s: [1, 1.0, 1.5], m: plastik });
  // yarım gülüş
  const agiz = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; agiz.push(yuzey(V(u * .46 + .03, -.47 + .07 * u * u + .06 * Math.max(0, u), .8).normalize(), .001)); }
  y.boru(agiz, .0095, '#3b0f05', { m: deri, n: 24, incel: u => .45 + .7 * Math.sin(Math.PI * u) });
  sacEkle(y);
  const kafa = y.yap(), antenler = [];
  for (const s of [-1, 1]) {
    const a = new Yapi();
    a.boru([[0, 0, 0], [s * .06, .2, 0], [s * .2, .4, -.02], [s * .42, .42, -.02], [s * .58, .2, 0], [s * .63, -.04, .03]], .016, '#7a2f10', { m: deri, n: 30, incel: u => 1.1 - u * .72 });
    for (const [q, w, r] of [[.035, .13, .35], [.12, .3, .75]]) a.sil(.02, .02, .02, '#5a1f08', { x: s * q, y: w, rz: -s * r, m: deri, n: 10 });
    const g = a.yap(); g.position.set(s * .1, .33, .08); kafa.add(g); antenler.push(g);
  }
  return { kafa, antenler };
}

function kol(s) {
  const ust = new Yapi(), alt = new Yapi(), gri = '#77787d';
  [[.0, .115], [-.085, .112], [-.17, .104]].forEach(([y, r]) => ust.kure(r, gri, { y, s: [1, .62, 1], m: mont }));
  [[-.01, .1], [-.09, .1], [-.17, .094]].forEach(([y, r]) => alt.kure(r, gri, { y, s: [1, .62, 1], m: mont }));
  alt.sil(.068, .064, .05, '#1b1b1e', { y: -.225, m: kumas });
  alt.kure(.068, '#bf6a20', { y: -.29, s: [.8, 1.05, 1], m: deri }).kure(.028, '#bf6a20', { x: -s * .045, y: -.27, z: .045, s: [1, 1.5, 1], m: deri });
  const o = ust.yap(), d = alt.yap(); d.position.y = -.23; o.add(d); o.position.set(s * .315, .46, 0);
  return { o, d };
}
function bacak(s) {
  const u = new Yapi(), a = new Yapi(), kot = '#27313f';
  u.ekle(new THREE.CapsuleGeometry(.108, .2, 6, 16), kot, { y: -.13, m: kumas });
  a.ekle(new THREE.CapsuleGeometry(.088, .17, 6, 16), kot, { y: -.1, m: kumas }).sil(.1, .1, .05, '#1f2834', { y: -.2, m: kumas });
  a.kutu(.17, .11, .32, '#f1efe9', { y: -.262, z: .055, r: .05, m: plastik }).kutu(.18, .045, .335, '#ffffff', { y: -.31, z: .055, r: .02, m: plastik }).kutu(.175, .04, .1, '#1f5fd1', { y: -.25, z: .03, r: .015, m: plastik });
  const o = u.yap(), d = a.yap(); d.position.y = -.29; o.add(d); o.position.set(s * .115, .63, 0);
  return { o, d };
}

function govdeYap() {
  const y = new Yapi(), siyah = '#1a1a1d', gri = '#7b7c81';
  y.ekle(new THREE.CapsuleGeometry(.215, .22, 8, 24), siyah, { y: .27, s: [1.08, 1, .82], m: kumas });
  y.sil(.11, .13, .16, '#9a4d16', { y: .56, m: deri });
  y.halka(.13, .035, '#8a8a8c', { y: .515, rx: Math.PI / 2, m: kumas });
  // dilimli mont, önü açık
  const pr = []; for (let i = 0; i <= 60; i++) { const u = i / 60, om = u > .82 ? Math.cos((u - .82) / .18 * 1.25) : 1; pr.push(new THREE.Vector2((.262 + .034 * Math.abs(Math.sin(u * Math.PI * 5))) * (.42 + .58 * om) * (1 + .06 * (1 - u)), -.02 + u * .56)); }
  y.ekle(new THREE.LatheGeometry(pr, 40, .62, Math.PI * 2 - 1.24), gri, { s: [1.12, 1, .95], m: mont });
  for (const s of [-1, 1]) {
    const ic = [], ax = s * .62; for (const u of [0, .3, .6, .82, .95]) { const q = pr[Math.round(u * 60)]; ic.push([Math.sin(ax) * q.x * 1.12, q.y, Math.cos(ax) * q.x * .95 + .005]); }
    y.boru(ic, .026, '#9a9a9c', { m: kumas }); y.boru(ic.map(([a, b, c]) => [a + s * .012, b, c + .02]), .009, '#111113', { m: kumas });
    y.boru([[s * .07, .47, .2], [s * .078, .36, .222], [s * .085, .2, .225]], .009, '#050506', { m: kumas }).sil(.009, .009, .035, '#c9ccd0', { x: s * .086, y: .185, z: .226, m: tel, n: 8 });
  }
  y.kutu(.014, .34, .014, '#a9acb1', { y: .27, z: .185, m: tel, r: .004 }).kutu(.026, .05, .016, '#d8dade', { y: .4, z: .195, m: tel, r: .005 });
  // kapüşonlar: siyah hoodie + montunki
  y.halka(.185, .075, siyah, { y: .5, z: -.045, rx: Math.PI / 2 - .32, s: [1.08, .95, .95], m: kumas });
  y.kure(.17, siyah, { y: .42, z: -.21, s: [1.15, .85, .55], m: kumas });
  y.ekle(new THREE.TorusGeometry(.25, .06, 10, 30, Math.PI * 1.1), gri, { y: .455, z: -.04, rx: Math.PI / 2 - .2, rz: 0, ry: 0, s: [1, -1, 1], m: mont });
  y.kutu(.12, .05, .012, '#1f5fd1', { y: .27, z: -.29, r: .01, m: kumas });
  return y.yap();
}

export function bocekYap() {
  const kok = new THREE.Group(), poz = new THREE.Group(), govde = new THREE.Group(); kok.add(poz);
  const { kafa, antenler } = kafaYap(); kafa.position.y = .93; govde.add(govdeYap(), kafa); govde.position.y = .63;
  const kL = kol(-1), kR = kol(1), bL = bacak(-1), bR = bacak(1);
  govde.add(kL.o, kR.o); poz.add(govde, bL.o, bR.o);
  const h = { px: 0, pz: 0, gx: 0, gy: 0, gz: 0, kx: 0, ky: 0, kz: 0, kLx: 0, kLz: 0, dL: 0, kRx: 0, kRz: 0, dR: 0, bL: 0, eL: 0, bR: 0, eR: 0, y: 0, z: 0 }, a = { ...h };
  // Duruş hedefini yazar, eklemler yumuşak yaklaşır.
  function guncelle(dt, d) {
    const t = d.t, f = d.faz, s = Math.sin(f), c = Math.cos(f);
    for (const k in h) h[k] = 0;
    let hiz = 18;
    if (d.durum === 'bekle') {
      const n = Math.sin(t * 4.4); h.y = -.008 + .008 * n; h.kx = .05 * n; h.kz = .06 * Math.sin(t * 2.2); h.gy = .08 * Math.sin(t * 1.1);
      h.kLx = .05; h.kLz = -.14; h.dL = -.25; h.kRx = -.1; h.kRz = 2.3 + .28 * Math.sin(t * 7) * (Math.sin(t * .8) > 0); h.dR = -.35;
      if (Math.sin(t * .8) <= 0) { h.kRz = .14; h.kRx = .05; } hiz = 9;
    } else if (d.durum === 'kos') {
      h.bL = -s * .95 - .2; h.bR = s * .95 - .2; h.eL = .2 + 1.35 * Math.max(0, c); h.eR = .2 + 1.35 * Math.max(0, -c);
      h.kLx = s * 1.0; h.kRx = -s * 1.0; h.dL = h.dR = -1.55; h.kLz = -.22; h.kRz = .22;
      h.gx = .2; h.gy = s * .16; h.kx = -.12; h.ky = -s * .12; h.y = .07 * Math.abs(c); hiz = 40;
    } else if (d.durum === 'zipla') {
      const yuk = d.vy > 0; h.bL = -1.25; h.eL = 1.5; h.bR = yuk ? .5 : -.3; h.eR = .7; h.kLx = -2.3; h.kRx = -2.0; h.kLz = -.5; h.kRz = .5; h.dL = h.dR = -.4; h.gx = yuk ? .12 : .3; h.kx = yuk ? -.2 : .1; hiz = 16;
    } else if (d.durum === 'kay') {
      h.px = -1.22; h.z = .75; h.y = .16; h.bL = -.35; h.eL = .1; h.bR = -.9; h.eR = 1.2; h.kLx = .5; h.kLz = -1.1; h.kRx = .5; h.kRz = 1.1; h.kx = .7; hiz = 26;
    } else if (d.durum === 'ezik') { h.kLz = -1.5; h.kRz = 1.5; h.bL = 0; hiz = 30; }
    h.pz = d.yat; if (d.sendele > 0) { h.gz = Math.sin(t * 22) * .28 * d.sendele; h.kz = -h.gz; }
    const k = 1 - Math.exp(-hiz * dt); for (const q in h) a[q] += (h[q] - a[q]) * k;
    poz.rotation.set(a.px, 0, a.pz); poz.position.set(0, a.y, a.z);
    govde.rotation.set(a.gx, a.gy, a.gz); kafa.rotation.set(a.kx, a.ky, a.kz);
    kL.o.rotation.set(a.kLx, 0, a.kLz); kR.o.rotation.set(a.kRx, 0, a.kRz); kL.d.rotation.x = a.dL; kR.d.rotation.x = a.dR;
    bL.o.rotation.x = a.bL; bR.o.rotation.x = a.bR; bL.d.rotation.x = a.eL; bR.d.rotation.x = a.eR;
    const sal = d.durum === 'bekle' ? .05 : .13;
    antenler.forEach((g, i) => g.rotation.set(-.12 - (d.durum === 'kos' ? .3 : 0) + sal * Math.sin(t * 9 + i * 1.7), 0, sal * Math.sin(t * 7 + i * 2.1)));
  }
  return { kok, guncelle };
}

// Yeni karakter eklemek için: { ad, yap } döndüren bir satır daha.
export const KARAKTERLER = [{ ad: 'Böcek', yap: bocekYap }];

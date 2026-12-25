import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Dünya eğriliği: ufka giden her şey aşağı ve yana kıvrılır. Gölge haritası düz kalır.
export const BUK = { value: new THREE.Vector2(0, 0) };
THREE.Material.prototype.onBeforeCompile = function (s) {
  if (this.isMeshDepthMaterial || this.isMeshDistanceMaterial) return;
  s.uniforms.uBuk = BUK;
  s.vertexShader = 'uniform vec2 uBuk;\n' + s.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      mvPosition = instanceMatrix * mvPosition;
    #endif
    mvPosition = modelMatrix * mvPosition;
    mvPosition.xy += uBuk * mvPosition.z * mvPosition.z;
    mvPosition = viewMatrix * mvPosition;
    gl_Position = projectionMatrix * mvPosition;`);
};

export const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
export const parlak = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .05 });
export const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .85 });

// Parçaları malzeme başına tek mesh'e toplayan küçük yapıcı.
export class Yapi {
  constructor() { this.p = new Map(); }
  ekle(geo, renk, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, m = mat } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    const o = new THREE.Object3D();
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
    o.updateMatrix(); g.applyMatrix4(o.matrix);
    if (!g.attributes.color) {
      const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(a, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (!this.p.has(m)) this.p.set(m, []);
    this.p.get(m).push(g);
    return this;
  }
  kutu(w, h, d, renk, o = {}) { const r = Math.min(o.r ?? .06, w / 2.01, h / 2.01, d / 2.01); return this.ekle(new RoundedBoxGeometry(w, h, d, 2, r), renk, o); }
  sil(r1, r2, h, renk, o = {}) { return this.ekle(new THREE.CylinderGeometry(r1, r2, h, o.n ?? 24), renk, o); }
  kure(r, renk, o = {}) { return this.ekle(new THREE.SphereGeometry(r, 24, 16), renk, o); }
  halka(r, t, renk, o = {}) { return this.ekle(new THREE.TorusGeometry(r, t, o.k ?? 10, 32, o.yay ?? Math.PI * 2), renk, o); }
  boru(noktalar, r, renk, o = {}) {
    // Uca doğru incelen boru (saç tutamı, anten, bağcık).
    const c = new THREE.CatmullRomCurve3(noktalar.map(p => p.isVector3 ? p : new THREE.Vector3(...p)));
    const n = o.n ?? 14, k = o.k ?? 7, g = new THREE.TubeGeometry(c, n, r, k), a = g.attributes.position, m = new THREE.Vector3(), v = new THREE.Vector3();
    if (o.incel) for (let i = 0; i <= n; i++) {
      c.getPointAt(i / n, m); const f = o.incel(i / n);
      for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; v.fromBufferAttribute(a, q).sub(m).multiplyScalar(f).add(m); a.setXYZ(q, v.x, v.y, v.z); }
    }
    g.computeVertexNormals();
    return this.ekle(g, renk, o);
  }
  yap() {
    const g = new THREE.Group();
    for (const [m, l] of this.p) { const h = new THREE.Mesh(mergeGeometries(l), m); h.castShadow = h.receiveShadow = true; h.frustumCulled = false; g.add(h); }
    return g;
  }
}

export function doku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function tohumlu(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

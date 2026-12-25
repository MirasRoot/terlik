// Bütün sesler WebAudio ile üretilir; dosya yok.
let ac, ana, muzikG, gurultu, sonraki = 0, adim = 0, caliyor = false;
export let sessiz = false;
try { sessiz = localStorage.getItem('terlik.sessiz') === '1'; } catch {}
export function sesAc() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); ana = ac.createGain(); ana.gain.value = sessiz ? 0 : .5;
    const k = ac.createDynamicsCompressor(); ana.connect(k).connect(ac.destination);
    muzikG = ac.createGain(); muzikG.gain.value = .3; muzikG.connect(ana);
    gurultu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
export function sesDegistir() { sessiz = !sessiz; if (ana) ana.gain.value = sessiz ? 0 : .5; try { localStorage.setItem('terlik.sessiz', sessiz ? '1' : '0'); } catch {} return sessiz; }
function nota(f, sure, { tip = 'triangle', g = .3, f2 = f, t = ac.currentTime, c = ana } = {}) {
  const o = ac.createOscillator(), v = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + sure);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + sure); o.connect(v).connect(c); o.start(t); o.stop(t + sure + .02);
}
function hisir(sure, f, { g = .3, tip = 'bandpass', t = ac.currentTime, c = ana } = {}) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = gurultu; b.type = tip; b.frequency.value = f;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + sure); s.connect(b).connect(v).connect(c); s.start(t, Math.random() * .5); s.stop(t + sure);
}
let zincir = 0, sonHalka = 0;
const S = {
  halka() { const n = ac.currentTime; zincir = n - sonHalka < .5 ? Math.min(zincir + 1, 12) : 0; sonHalka = n; const f = 880 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][zincir] / 12); nota(f, .12, { g: .14 }); nota(f * 1.5, .16, { g: .09, t: n + .05 }); },
  zipla() { nota(260, .2, { f2: 620, g: .22 }); }, kay() { hisir(.35, 900, { g: .3 }); }, serit() { hisir(.12, 1700, { g: .14 }); },
  sendele() { nota(180, .25, { f2: 80, tip: 'square', g: .2 }); hisir(.2, 500, { g: .4 }); },
  guc() { [523, 659, 784, 1047].forEach((f, i) => nota(f, .2, { t: ac.currentTime + i * .06, g: .18 })); },
  kir() { hisir(.3, 2600, { g: .5 }); nota(500, .2, { f2: 120, g: .2 }); },
  sap() { hisir(.22, 1400, { g: 1.1, tip: 'lowpass' }); nota(150, .35, { f2: 38, tip: 'sine', g: .9 }); },
};
export function cal(ad) { if (ac && !sessiz && ac.state === 'running') S[ad]?.(); }
export function muzik(ac_) { caliyor = ac_; if (ac) sonraki = ac.currentTime + .05; }
const BAS = [45, 45, 52, 45, 41, 41, 48, 41, 43, 43, 50, 43, 40, 40, 47, 44], EZGI = [69, 0, 72, 76, 0, 74, 72, 0, 69, 0, 72, 77, 0, 76, 72, 0, 71, 0, 74, 79, 0, 77, 74, 0, 71, 72, 71, 68, 0, 64, 68, 0];
export function muzikAdim(hiz) {
  if (!ac || !caliyor || ac.state !== 'running') return;
  const h = v => 440 * 2 ** ((v - 69) / 12), b = 60 / (128 + hiz * 1.4) / 2;
  if (sonraki < ac.currentTime - .3) sonraki = ac.currentTime;
  while (sonraki < ac.currentTime + .15) {
    const t = sonraki, i = adim++ % 32;
    if (i % 2 === 0) nota(h(BAS[i >> 1]), b * 1.6, { tip: 'sawtooth', g: .22, t, c: muzikG });
    if (EZGI[i]) nota(h(EZGI[i]), b * 1.3, { tip: 'square', g: .13, t, c: muzikG });
    if (i % 4 === 0) nota(130, .13, { f2: 42, tip: 'sine', g: .8, t, c: muzikG });
    if (i % 4 === 2) hisir(.1, 2200, { g: .4, t, c: muzikG }); hisir(.03, 7500, { g: .16, t, c: muzikG, tip: 'highpass' });
    sonraki += b;
  }
}

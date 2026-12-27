// Tek canvas, tüm sahneler. render(t) yalnızca zamana bağlıdır.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const W = 1080, H = 1920, K = 10, ST = .0627, SQ = ST * K, Y = .018 * K, UP = new T.Vector3(0, 1, 0);
export const CUT = [0, 4.2, 8.2, 14.2, 20.2, 26.8, 33.6];
const cl = x => Math.min(1, Math.max(0, x)), pr = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const out3 = x => 1 - (1 - x) ** 3, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, back = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const slow = (u, a = .75) => u + a * Math.sin(2 * Math.PI * u) / (2 * Math.PI);           // ortada ağır çekim
const decay = (t, t0, f = 11, d = 9) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f * 2 * Math.PI);
const sq = s => new T.Vector3((3.5 - (s.charCodeAt(0) - 97)) * SQ, Y, (+s[1] - 4.5) * SQ);

const canvas = document.getElementById('gl');
const r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
const sc = new T.Scene(); sc.background = new T.Color(0x020202); sc.fog = new T.FogExp2(0x020202, .022);
const cam = new T.PerspectiveCamera(31, W / H, .1, 80);

const env = new T.Scene();
const strip = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
strip(0xffe2b0, 7, -6, 5, -3, 2, 7); strip(0xffffff, 5, 6, 6, 2, 1.5, 7); strip(0xffc860, 4, 0, 7, 6, 8, 1); strip(0xffffff, 2, 0, 9, 0, 5, 5);
sc.environment = new T.PMREMGenerator(r).fromScene(env, .03).texture;
const key = new T.DirectionalLight(0xffe0b0, 2); key.position.set(5, 9, -4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
const rim = new T.DirectionalLight(0xffffff, 1.6); rim.position.set(-6, 4, 6); sc.add(key, rim, new T.AmbientLight(0xffffff, .15));
const spots = [0, 1, 2].map(() => { const l = new T.SpotLight(0xffd98a, 0, 9, .32, .7, 1.6); sc.add(l, l.target); return l; });
const spot = (i, p, I, c = 0xffd98a) => { const l = spots[i]; l.color.set(c); l.intensity = I; l.position.set(p.x + .4, 4.2, p.z - 1.2); l.target.position.copy(p); };

const tex = (f, w = 256, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const rad = (...s) => tex(g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); s.forEach(([o, c]) => d.addColorStop(o, c)); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
const tSq = tex(g => { g.fillStyle = 'rgba(212,175,55,.42)'; g.fillRect(8, 8, 240, 240); g.strokeStyle = '#ffdc6e'; g.lineWidth = 12; g.strokeRect(12, 12, 232, 232); });
const tDot = rad([0, '#fff0b0'], [.32, '#f0c548'], [.4, 'rgba(212,175,55,.35)'], [.94, 'rgba(212,175,55,0)']);
const tGl = rad([0, 'rgba(255,214,100,.9)'], [.4, 'rgba(212,175,55,.35)'], [1, 'rgba(212,175,55,0)']);
const tWave = rad([.55, 'rgba(255,220,130,0)'], [.8, 'rgba(255,220,130,.85)'], [.98, 'rgba(255,220,130,0)']);

const glow = o => new T.MeshBasicMaterial({ color: 0xffd45e, toneMapped: false, ...o });
class Stage {
  constructor() { this.g = new T.Group(); this.g.visible = false; sc.add(this.g); }
  flat(s, t, k = .96, o = 1) { const m = new T.Mesh(new T.PlaneGeometry(SQ, SQ), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(typeof s === 'string' ? sq(s) : s); m.position.y = Y + .016; m.scale.setScalar(k); m.userData.k = k; this.g.add(m); return m; }
  ring(s, R = .33) { const m = new T.Mesh(new T.TorusGeometry(R, .016, 12, 80), glow({ transparent: true })); m.rotation.x = Math.PI / 2; m.position.copy(sq(s)); m.position.y = Y + .03; this.g.add(m); return m; }
  tube(pts, R = .02) { const n = 90, m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, R, 10), glow({ transparent: true })); m.userData.draw = (a, b) => { const i = Math.round(cl(a) * n), j = Math.round(cl(b) * n); m.geometry.setDrawRange(i * 60, Math.max(0, j - i) * 60); }; this.g.add(m); return m; }
  bar(a, b) { const d = b.clone().sub(a), L = d.length(), m = new T.Mesh(new T.BoxGeometry(.07, .02, 1), glow({ color: 0xffe08a })); m.rotation.y = Math.atan2(d.x, d.z); m.userData.draw = p => { m.visible = p > .01; m.scale.z = L * p + .07; m.position.copy(a).addScaledVector(d, p / 2); m.position.y = Y + .035; }; this.g.add(m); return m; }
  tag(txt, w, h, draw, size) { const m = new T.Sprite(new T.SpriteMaterial({ map: tex(g => draw(g, txt), w, h), transparent: true, depthTest: false, toneMapped: false, fog: false })); m.userData.s = [size, size * h / w]; this.g.add(m); return m; }
}
const N = {}, SRC = { K: 'King_W', k: 'King_B', Q: 'Queen_W', q: 'Queen_B', R: 'Castle_W1', r: 'Castle_B1', N: 'Knight_W1', n: 'Knight_B1', B: 'Bishop_W1', b: 'Bishop_B1', P: 'Pawn_Body_W1', p: 'Pawn_Body_B1' };
const put = (st, c, s, yaw = 0) => { const g = new T.Group(), m = N[SRC[c]].clone(true); m.scale.setScalar(K); m.position.set(0, 0, 0); g.add(m); g.rotation.order = 'YXZ'; g.rotation.y = yaw; g.position.copy(sq(s)); st.g.add(g); return g; };
const HOME = ['Ra1', 'Nb1', 'Bc1', 'Qd1', 'Ke1', 'Bf1', 'Ng1', 'Rh1', 'Pa2', 'Pb2', 'Pc2', 'Pd2', 'Pe2', 'Pf2', 'Pg2', 'Ph2'];
const home = (st, skip = []) => { const o = {}; HOME.forEach(p => { if (!skip.includes(p)) o[p] = put(st, p[0], p.slice(1)); }); return o; };
const arc = (A, B, h, y0 = .05) => Array.from({ length: 31 }, (_, i) => { const k = i / 30, p = A.clone().lerp(B, k); p.y = Y + y0 + 4 * h * k * (1 - k); return p; });
const leap = (g, A, B, k, h) => { g.position.lerpVectors(A, B, k); g.position.y = Y + 4 * h * k * (1 - k); g.rotation.x = k > 0 && k < 1 ? -.32 * Math.cos(Math.PI * k) * Math.min(1, Math.min(k, 1 - k) * 8) : 0; };
const wave = (m, t, t0, R = 3.4) => { const u = pr(t, t0, t0 + .6); m.visible = u > 0 && u < 1; m.scale.setScalar(mix(.6, R, out3(u))); m.material.opacity = (1 - u) * .9; };
let shake = 0;
const orb = (x, y, z, D, el, az, fov, dy) => {
  el *= Math.PI / 180; az *= Math.PI / 180; cam.fov = fov;
  cam.position.set(x + D * Math.cos(el) * Math.sin(az), y + D * Math.sin(el) + shake, z + D * Math.cos(el) * Math.cos(az));
  cam.lookAt(x, y + shake * .4, z); cam.setViewOffset(W, H, 0, dy, W, H); cam.updateProjectionMatrix();
};
const dust = new T.Group(); { let a = 7; const R = () => (a = a * 16807 % 2147483647) / 2147483647, v = []; for (let i = 0; i < 420; i++) v.push((R() - .5) * 22, R() * 9 - 1, (R() - .5) * 22); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); dust.add(new T.Points(g, new T.PointsMaterial({ color: 0xe8cf88, size: .022, transparent: true, opacity: .55 }))); sc.add(dust); }

const SC = [];
function build() {
  // 1. Piyon duvarı iner
  { const s = new Stage(), h = home(s, ['Ke1', 'Qd1']), ring = s.ring('g1'), gl = s.flat('g1', tGl, 1.9), drop = [['Ph2', .34], ['Pf2', .58], ['Pg2', .84]], w = s.flat('g2', tWave, 1);
    SC.push([s, t => {
      drop.forEach(([p, e]) => { const u = pr(t, e - .42, e); h[p].position.y = Y + 1.7 * (1 - u * u) + Math.abs(decay(t, e, 5, 14)) * .06; });
      shake = decay(t, .34) * .02 + decay(t, .58) * .02 + decay(t, .84) * .045; wave(w, t, .84, 2.6);
      const q = pr(t, 2.75, 3.0) - pr(t, 3.5, 3.9); h.Ng1.rotation.x = -.13 * io(cl(q)); h.Ng1.rotation.y = .28 * io(pr(t, 2.75, 3.15)) * (1 - pr(t, 3.7, 4.1));
      const p = .75 + .25 * Math.sin(t * 5); ring.material.opacity = out3(pr(t, .9, 1.3)) * p; gl.material.opacity = .7 * out3(pr(t, .9, 1.3)) * p; spot(0, sq('g1'), 60 * out3(pr(t, .1, 1.1)));
      orb(-1.45, .55, -1.9, mix(9.0, 7.9, io(pr(t, 0, 4.2))), 17, mix(-20, -9, pr(t, 0, 4.2)), 31, 95); }]); }
  // 2. Sıçrayış, ağır çekim
  { const s = new Stage(); home(s, ['Ng1']); const n = put(s, 'N', 'g1'), A = sq('g1'), B = sq('f3'), tr = s.tube(arc(A, B, 1.05)), g1 = s.flat('g1', tGl, 1.8), sf = s.flat('f3', tSq), gf = s.flat('f3', tGl, 1.8), w = s.flat('f3', tWave);
    SC.push([s, t => {
      const u = pr(t, .75, 2.65), k = cl(slow(u, .8)); leap(n, A, B, k, 1.05); if (u === 0) n.position.y = Y - .03 * Math.sin(Math.PI * pr(t, .4, .75));
      tr.userData.draw(k - .62, k - .02); tr.material.opacity = 1 - pr(t, 2.65, 3.1); g1.material.opacity = .6 * (1 - pr(t, 2.6, 3));
      const l = out3(pr(t, 2.65, 2.8)); sf.material.opacity = mix(.45, 1, l); gf.material.opacity = .35 + .65 * l * (1 - .4 * pr(t, 3, 3.8)); wave(w, t, 2.65, 4); shake = decay(t, 2.65) * .06;
      spot(0, n.position, 40); spot(1, sq('f3'), 26 + 40 * l);
      orb(-1.35, 1, -1.5, mix(10.4, 9.5, io(pr(t, 0, 2.7))), mix(17, 20, pr(t, 0, 4)), mix(-30, -52, io(pr(t, .2, 3.4))), 31, 85); }]); }
  // 3. L yolu çizilir, at uygular
  { const s = new Stage(); home(s, ['Ng1']); const n = put(s, 'N', 'g1', 1.15), P = ['g1', 'g2', 'g3', 'f3'], on = [.35, .95, 1.45, 2.35], f = P.map(p => s.flat(p, tSq)), gl = s.flat('f3', tGl, 2), b1 = s.bar(sq('g1'), sq('g3')), b2 = s.bar(sq('g3'), sq('f3')), w = s.flat('f3', tWave);
    SC.push([s, t => {
      f.forEach((m, i) => { const p = pr(t, on[i], on[i] + .22); m.visible = p > 0; m.scale.setScalar(.96 * mix(.5, 1, back(p))); m.material.opacity = p; });
      b1.userData.draw(io(pr(t, .7, 1.6))); b2.userData.draw(io(pr(t, 2.05, 2.5)));
      const k = io(pr(t, 2.95, 3.6)); leap(n, sq('g1'), sq('f3'), k, .9); gl.material.opacity = .9 * pr(t, 3.55, 3.7); wave(w, t, 3.58, 3.4); shake = decay(t, 3.58) * .05;
      spot(0, sq('g1'), 24); spot(1, sq('f3'), 14 + 26 * pr(t, 2.35, 2.6)); orb(-1.3, .2, -1.55, mix(11, 10.1, pr(t, 0, 6)), mix(52, 56, pr(t, 0, 6)), mix(184, 177, pr(t, 0, 6)), 29, 70); }]); }
  // 4. Merkezde 8, köşede 2
  { const s = new Stage(), a = put(s, 'N', 'd4', 1.15), b = put(s, 'N', 'h1', 1.15), D = ['e6', 'f5', 'f3', 'e2', 'c2', 'b3', 'b5', 'c6'].map(p => s.flat(p, tDot, 1.15)), E = ['f2', 'g3'].map(p => s.flat(p, tDot, 1.15)), ga = s.flat('d4', tGl, 2.2), gb = s.flat('h1', tGl, 2.2);
    SC.push([s, t => {
      const dim = 1 - .72 * io(pr(t, 3.0, 3.4));
      D.forEach((m, i) => { const p = pr(t, .7 + i * .2, .95 + i * .2); m.visible = p > 0; m.scale.setScalar(1.15 * back(p)); m.material.opacity = p * dim; });
      E.forEach((m, i) => { const p = pr(t, 3.6 + i * .35, 3.85 + i * .35); m.visible = p > 0; m.scale.setScalar(1.15 * back(p) * (1 + .08 * Math.sin(t * 6))); m.material.opacity = p; });
      a.rotation.y = 1.15 - .35 * Math.sin(pr(t, .6, 2.8) * Math.PI * 2); const c = io(pr(t, 3.0, 3.4)); b.rotation.y = 1.15 + .5 * decay(t, 4.4, 1.4, 1.6);
      ga.material.opacity = .9 * dim; gb.material.opacity = c; spot(0, sq('d4'), 60 * dim); spot(1, sq('h1'), 90 * c);
      const z = io(pr(t, 2.9, 4.2)); orb(mix(0, -.12, z), 0, 0, mix(18.4, 17.5, pr(t, 0, 6)), mix(52, 56, pr(t, 0, 6)), 180, 33, 135); shake = 0; }]); }
  // 5. Atladığına dokunmaz, konduğunu alır
  { const s = new Stage(), n = put(s, 'N', 'd3'), p = put(s, 'p', 'd4'), A = sq('d3'), B = sq('e5'), dir = new T.Vector3(.62, 0, .78).normalize(), ax = new T.Vector3().crossVectors(UP, dir), rr = .2;
    const piv = new T.Group(), bi = put(s, 'b', 'e5'); s.g.remove(bi); piv.add(bi); s.g.add(piv); bi.position.copy(dir).multiplyScalar(-rr); const mats = []; bi.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
    const ring = s.ring('e5'), gl = s.flat('e5', tGl, 1.9), w = s.flat('e5', tWave), pts = Array.from({ length: 31 }, (_, i) => { const k = i / 30, q = A.clone().lerp(B, k); q.y = Y + mix(1.08, 1.42, k) + .42 * Math.sin(Math.PI * k); return q; }), tb = s.tube(pts), cone = new T.Mesh(new T.ConeGeometry(.075, .2, 24), glow({ transparent: true })); cone.quaternion.setFromUnitVectors(UP, pts[30].clone().sub(pts[28]).normalize()); s.g.add(cone);
    const L = 2.55;
    SC.push([s, t => {
      const d = io(pr(t, .55, 1.25)), fade = 1 - pr(t, 1.5, 1.8); tb.userData.draw(0, d); cone.visible = d > .03 && fade > 0; cone.position.copy(pts[Math.round(d * 30)]); if (d < 1) { const i = Math.min(28, Math.round(d * 30)); cone.quaternion.setFromUnitVectors(UP, pts[i + 2].clone().sub(pts[i]).normalize()); } tb.material.opacity = cone.material.opacity = fade;
      const k = cl(slow(pr(t, 1.65, L), .35)); leap(n, A, B, k, 1.0);
      p.rotation.z = .17 * Math.sin(Math.PI * pr(t, 1.85, 2.45)) + .1 * decay(t, 2.45, 2.2, 4);
      const f = pr(t, L - .1, L + .32), sl = out3(pr(t, L - .1, L + .75)); piv.position.copy(B).addScaledVector(dir, rr + sl * .62); piv.quaternion.setFromAxisAngle(ax, Math.PI / 2 * f * f); piv.position.y = Y + .0; const o = 1 - pr(t, L + 1.0, L + 1.5); mats.forEach(m => m.opacity = o); piv.visible = o > 0;
      const q = .75 + .25 * Math.sin(t * 5); ring.material.opacity = q; gl.material.opacity = .7 * q; wave(w, t, L, 4); shake = decay(t, L) * .06;
      spot(0, sq('e5'), 50); spot(1, sq('d3'), 26 * (1 - k)); spot(2, sq('d4'), 14 + 30 * pr(t, 2.7, 3), 0xffffff);
      orb(0, .78, mix(-.3, .16, io(pr(t, 1.7, 3.0))), mix(9.7, 9.1, io(pr(t, 0, 6.6))), 21, mix(-118, -106, pr(t, 0, 6.6)), 30, 75); }]); }
  // 6. Bulmaca
  { const s = new Stage(), n = put(s, 'N', 'd5', 1.15);['qc8', 'kg8', 'pf7', 'pg7', 'ph7', 'Kg1', 'Pf2', 'Pg2', 'Ph2'].forEach(p => put(s, p[0], p.slice(1))); const gl = s.flat('d5', tGl, 2.2);
    const pick = (g, x) => { g.fillStyle = '#D4AF37'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.fillStyle = '#120d00'; g.font = '800 150px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(x, 128, 138); };
    const lab = (g, x) => { g.fillStyle = 'rgba(0,0,0,.78)'; g.beginPath(); g.roundRect(4, 4, 312, 88, 18); g.fill(); g.fillStyle = '#fff'; g.font = '800 58px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(x, 160, 52); };
    const C = [['b6', 'A'], ['e7', 'B'], ['f6', 'C']].map(([p, l]) => { const f = s.flat(p, tSq), m = s.tag(l, 256, 256, pick, .42); m.position.copy(sq(p)); m.position.y = Y + .05; return [f, m]; });
    const L = [['c8', 'VEZİR'], ['g8', 'ŞAH']].map(([p, l]) => { const m = s.tag(l, 320, 96, lab, 1.0); m.position.copy(sq(p)); m.position.x += .76; m.position.y = Y + 1.2; return m; });
    SC.push([s, t => {
      C.forEach(([f, m], i) => { const p = pr(t, 1.3 + i * .35, 1.55 + i * .35), z = 1 + .07 * Math.max(0, Math.sin((t - 2.6 - i * .5) * Math.PI / .75)) * (t > 2.6 ? 1 : 0); f.visible = m.visible = p > 0; f.material.opacity = p; const b = back(p) * z; m.scale.set(m.userData.s[0] * b, m.userData.s[1] * b, 1); });
      L.forEach((m, i) => { const p = pr(t, .75 + i * .2, 1 + i * .2); m.visible = p > 0; m.scale.set(...m.userData.s, 1); m.material.opacity = p; });
      n.rotation.y = 1.15 + .22 * Math.sin(pr(t, 2.4, 6.8) * Math.PI * 2); gl.material.opacity = .8 + .2 * Math.sin(t * 4); shake = 0;
      spot(0, sq('d5'), 50); spot(1, sq('c8'), 50, 0xffffff); spot(2, sq('g8'), 50, 0xffffff);
      const z = io(pr(t, 0, 1.2)); orb(0, 0, 0, mix(19, 20, z) - .3 * pr(t, 1.2, 6.8), mix(48, 57, z), 180, 33, mix(95, 103, z)); }]); }
}
export function render(t) {
  t = Math.min(CUT[6] - 1e-4, Math.max(0, t)); let i = 0; while (t >= CUT[i + 1]) i++;
  SC.forEach(([s], j) => s.g.visible = j === i); spots.forEach(l => l.intensity = 0); shake = 0;
  const lt = t - CUT[i], end = CUT[i + 1] - t; dust.rotation.y = t * .02; SC[i][1](lt);
  r.toneMappingExposure = (i ? mix(.12, 1, out3(pr(lt, 0, .2))) : 1) * (i < 5 ? mix(.12, 1, pr(end, 0, .1)) : 1);
  r.render(sc, cam);
}
(async () => {
  const buf = await (await fetch('assets/model/ABeautifulGame.gltf')).text();
  const gl = await new GLTFLoader().parseAsync(buf, 'assets/model/');
  await Promise.all(['800 40px Montserrat', '600 40px Montserrat'].map(f => document.fonts.load(f, 'ŞĞİığşABC')));
  gl.scene.traverse(o => { N[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; m.envMapIntensity = m.name === 'Chessboard' ? .45 : .75; if (m.transmission) { m.transmission = 0; m.roughness = .12; if (!m.name.includes('White')) m.color.multiplyScalar(.35); } } });
  const bd = N.Chessboard.clone(); bd.scale.setScalar(K); sc.add(bd); build();
  for (const c of CUT.slice(0, 6)) render(c + .5);
  window.__renderAt = render; window.addEventListener('hf-seek', e => render(e.detail.time)); render(window.__lastSeek || 0); window.__stageReady();
})().catch(e => { console.error('stage3d', e.message); window.__stageFail(e); });

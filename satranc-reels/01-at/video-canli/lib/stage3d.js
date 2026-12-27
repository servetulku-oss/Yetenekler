// Taşların Hareketi: At. Güneşli bahçe. render(t) yalnızca zamana bağlıdır.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
const W = 1080, H = 1920, K = 10, SQ = .627, Y = .18, UP = new T.Vector3(0, 1, 0);
export const CUT = [0, 3.2, 9.2, 13.4, 17.6, 22.4];
const cl = x => Math.min(1, Math.max(0, x)), pr = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const out3 = x => 1 - (1 - x) ** 3, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, back = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const slow = (u, a) => u + a * Math.sin(2 * Math.PI * u) / (2 * Math.PI);
const decay = (t, t0, f = 11, d = 9) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f * 2 * Math.PI);
const sq = s => new T.Vector3((3.5 - (s.charCodeAt(0) - 97)) * SQ, Y, (+s[1] - 4.5) * SQ);
const rng = a => () => (a = a * 16807 % 2147483647) / 2147483647;

const r = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.autoClear = false;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(31, W / H, .1, 80);
const tex = (f, w = 256, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---- arka plan: gökyüzü, yeşillik, ışık lekeleri (ekrana sabit katman)
const bg = new T.Scene(), ocam = new T.OrthographicCamera(0, W, H, 0, -1, 1), flatM = o => new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, depthWrite: false, transparent: true, ...o });
{ const m = new T.Mesh(new T.PlaneGeometry(W, H), flatM({ map: tex((g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h * .62); d.addColorStop(0, '#bfe6fb'); d.addColorStop(.38, '#eaf7f4'); d.addColorStop(.62, '#fdf3cf'); d.addColorStop(.8, '#cfe596'); d.addColorStop(1, '#8fc25a'); g.fillStyle = d; g.fillRect(0, 0, w, h); const s = g.createRadialGradient(w * .86, h * .04, 0, w * .86, h * .04, w * .95); s.addColorStop(0, 'rgba(255,250,220,1)'); s.addColorStop(.35, 'rgba(255,240,180,.55)'); s.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); }, 540, 960) })); m.position.set(W / 2, H / 2, 0); bg.add(m); }
const disc = tex(g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 126); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(.82, 'rgba(255,255,255,.7)'); d.addColorStop(.92, 'rgba(255,255,255,.95)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
const soft = tex(g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
const bok = []; { const R = rng(11), C = ['#7fb84a', '#a8d267', '#5fa648', '#d9ec9a', '#fff3b8', '#ffffff', '#ffe08a'];
  for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), flatM({ map: soft, color: C[i % 3], opacity: .5 })), s = 240 + R() * 330; m.scale.set(s, s, 1); m.userData = { x: R() * W * 1.2 - 100, y: H - 330 - R() * 480, a: 10 + R() * 16, p: R() * 6.28, w: .3 + R() * .4 }; bg.add(m); bok.push(m); }
  for (let i = 0; i < 34; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), flatM({ map: disc, color: C[3 + i % 4], opacity: .1 + R() * .26 })), s = 40 + R() * 130; m.scale.set(s, s, 1); m.userData = { x: R() * W, y: H - 40 - R() * 760, a: 16 + R() * 26, p: R() * 6.28, w: .25 + R() * .45, o: m.material.opacity }; bg.add(m); bok.push(m); } }

// ---- masa, tahta ışığı, yaprak gölgesi
const key = new T.DirectionalLight(0xffe9bd, 6.2); key.position.set(-5, 7.4, 5.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 26 }); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 3.5; sc.add(key, new T.HemisphereLight(0xfff6e2, 0xd9e6a8, .8));
{ const R = rng(5), wood = tex((g, w, h) => { g.fillStyle = '#e3bd86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { g.strokeStyle = `rgba(${150 + R() * 40 | 0},${96 + R() * 30 | 0},${46 + R() * 24 | 0},${.05 + R() * .12})`; g.lineWidth = .6 + R() * 2.2; const y = R() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R() * 14 - 7, w * .7, y + R() * 14 - 7, w, y); g.stroke(); } for (let i = 1; i < 7; i++) { g.fillStyle = 'rgba(110,66,28,.35)'; g.fillRect(0, i * h / 7, w, 2.2); } }, 1024, 1024);
  const fade = tex(g => { const d = g.createRadialGradient(128, 128, 60, 128, 128, 127); d.addColorStop(0, '#fff'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
  const m = new T.Mesh(new T.PlaneGeometry(22, 22), new T.MeshStandardMaterial({ map: wood, alphaMap: fade, transparent: true, roughness: .7, color: 0xcfa878, envMapIntensity: .25 })); m.rotation.x = -Math.PI / 2; m.rotation.z = .5; m.receiveShadow = true; sc.add(m); }
const leaves = []; { const R = rng(29), sh = new T.Shape(); sh.moveTo(0, -.5); sh.quadraticCurveTo(.34, 0, 0, .55); sh.quadraticCurveTo(-.34, 0, 0, -.5); const g = new T.ShapeGeometry(sh, 8), mt = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: 2 }), dir = key.position.clone().normalize();
  for (let i = 0; i < 46; i++) { const m = new T.Mesh(g, mt); m.castShadow = true; const a = R() * 6.28, q = 3.75 + R() * 2.2; m.position.set(Math.cos(a) * q, 0, Math.sin(a) * q).addScaledVector(dir, 6 + R() * 1.4); m.lookAt(m.position.clone().add(dir)); m.rotateZ(R() * 6.28); m.scale.setScalar(.5 + R() * .55); m.userData = { b: m.position.clone(), z: m.rotation.z, p: R() * 6.28, w: 1 + R() * 1.2 }; sc.add(m); leaves.push(m); } }

const tSq = tex(g => { g.fillStyle = 'rgba(255,178,20,.86)'; g.fillRect(6, 6, 244, 244); g.strokeStyle = '#fff7d6'; g.lineWidth = 11; g.strokeRect(13, 13, 230, 230); });
const tDot = tex(g => { g.fillStyle = '#fff7d6'; g.beginPath(); g.arc(128, 128, 82, 0, 7); g.fill(); g.fillStyle = '#ffa800'; g.beginPath(); g.arc(128, 128, 66, 0, 7); g.fill(); });
const tWave = tex(g => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(.55, 'rgba(255,255,255,0)'); d.addColorStop(.82, 'rgba(255,252,230,.95)'); d.addColorStop(.98, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
const tNum = n => tex(g => { g.fillStyle = '#123d2e'; g.font = '800 190px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 140); });
const amber = o => new T.MeshBasicMaterial({ color: 0xff9d00, toneMapped: false, ...o });
class Stage {
  constructor() { this.g = new T.Group(); this.g.visible = false; sc.add(this.g); }
  flat(s, t, k = .97, up = .016) { const m = new T.Mesh(new T.PlaneGeometry(SQ, SQ), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.position.copy(sq(s)); m.position.y = Y + up; m.scale.setScalar(k); this.g.add(m); return m; }
  tube(pts, R = .028) { const n = 90, m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, R, 12), amber({ transparent: true })); m.userData.draw = (a, b) => { const i = Math.round(cl(a) * n), j = Math.round(cl(b) * n); m.geometry.setDrawRange(i * 72, Math.max(0, j - i) * 72); }; this.g.add(m); return m; }
}
const N = {}; const put = (st, c, s, yaw = 0) => { const g = new T.Group(), m = N[c].clone(true); m.scale.setScalar(K); m.position.set(0, 0, 0); g.add(m); g.rotation.order = 'YXZ'; g.rotation.y = yaw; g.position.copy(sq(s)); st.g.add(g); const b = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: soft, color: 0x1c1408, transparent: true, depthWrite: false, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 3; st.g.add(b); (st.bl ||= []).push([g, b]); return g; };
const arc = (A, B, h) => Array.from({ length: 31 }, (_, i) => { const k = i / 30, p = A.clone().lerp(B, k); p.y = Y + .05 + 4 * h * k * (1 - k); return p; });
const leap = (g, A, B, k, h) => { g.position.lerpVectors(A, B, k); g.position.y = Y + 4 * h * k * (1 - k); g.rotation.x = k > 0 && k < 1 ? -.3 * Math.cos(Math.PI * k) * Math.min(1, Math.min(k, 1 - k) * 8) : 0; };
const wave = (m, t, t0, R = 3) => { const u = pr(t, t0, t0 + .55); m.visible = u > 0 && u < 1; m.scale.setScalar(mix(.6, R, out3(u))); m.material.opacity = 1 - u; };
const popIn = (m, t, a, k = .97, d = .24) => { const p = pr(t, a, a + d); m.visible = p > 0; m.scale.setScalar(k * mix(.4, 1, back(p))); m.material.opacity = cl(p * 2); };
let shake = 0;
const orb = (x, y, z, D, el, az, fov, dy, dx = 0) => { el *= Math.PI / 180; az *= Math.PI / 180; cam.fov = fov; cam.position.set(x + D * Math.cos(el) * Math.sin(az), y + D * Math.sin(el) + shake, z + D * Math.cos(el) * Math.cos(az)); cam.lookAt(x, y + shake * .4, z); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); };
const L4 = [['d4', ['d5', 'd6', 'e6']], ['e6', ['f6', 'g6', 'g5']], ['g5', ['g4', 'g3', 'f3']], ['f3', ['e3', 'd3', 'd4']]], WN = 'Knight_W1';

const SC = [];
function build() {
  { const s = new Stage(), n = put(s, WN, 'd4'), w = s.flat('d4', tWave, 1, .02), E = .45;                       // 1. sahneye iner
    SC.push([s, t => { const u = pr(t, 0, E); n.position.y = Y + 3.2 * (1 - u * u) + Math.abs(decay(t, E, 3.2, 8)) * .16; n.rotation.y = mix(-3.4, -.95, out3(pr(t, .1, 1.3))) + .1 * Math.sin(Math.max(0, t - 1) * 1.6); n.rotation.x = -.12 * io(pr(t, 1.5, 1.8)) * (1 - pr(t, 2.1, 2.5)); wave(w, t, E, 4.2); shake = decay(t, E) * .05;
      orb(.31, .5, -.31, mix(6.6, 5.6, io(pr(t, 0, 3.2))), mix(15, 19, pr(t, 0, 3.2)), mix(222, 208, pr(t, 0, 3.2)), 31, -210); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), P = ['d5', 'd6', 'e6'], on = [.7, 1.3, 2.35], f = P.map(p => s.flat(p, tSq)), q = ['1', '2', '1'].map((c, i) => s.flat(P[i], tNum(c), .8, .024)), st = s.flat('d4', tSq), tr = s.tube(arc(sq('d4'), sq('e6'), .95)), w = s.flat('e6', tWave, 1, .03); q.forEach(m => m.rotation.y = Math.PI + .45);   // 2. iki düz, bir yana
    SC.push([s, t => { popIn(st, t, .15); st.material.opacity *= .7; f.forEach((m, i) => popIn(m, t, on[i])); q.forEach((m, i) => { popIn(m, t, on[i] + .06, .8); m.material.opacity *= 1 - pr(t, 3.75, 3.95); });
      const k = io(pr(t, 3.4, 4.2)); leap(n, sq('d4'), sq('e6'), k, .95); tr.userData.draw(k - .7, k - .03); tr.material.opacity = 1 - pr(t, 4.2, 4.7); wave(w, t, 4.2, 4); shake = decay(t, 4.2) * .05;
      orb(-.05, .35, .3, mix(8.3, 7.6, pr(t, 0, 6)), mix(31, 35, pr(t, 0, 6)), mix(214, 206, pr(t, 0, 6)), 31, -175, -40); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), T0 = [.25, 1.15, 2.05, 2.95], G = L4.map(([a, p]) => [a, ...p].map(x => s.flat(x, tSq))), w = L4.map(([, p]) => s.flat(p[2], tWave, 1, .03));     // 3. her yöne L
    SC.push([s, t => { shake = 0; n.position.copy(sq('d4')); n.rotation.x = 0; L4.forEach(([a, p], i) => { const b = T0[i], end = b + .85; G[i].forEach((m, j) => { popIn(m, t, b + j * .07, .97, .16); m.material.opacity *= 1 - pr(t, end - .02, end + .22); }); const k = io(pr(t, b + .28, b + .8)); if (t >= b) leap(n, sq(a), sq(p[2]), k, .7); wave(w[i], t, b + .8, 3); shake += decay(t, b + .8) * .035; });
      n.rotation.y = -.95; orb(-.68, .3, .15, mix(10.7, 10.3, pr(t, 0, 4.2)), 41, mix(204, 196, pr(t, 0, 4.2)), 31, -130, -22); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), w = s.flat('e6', tWave, 1, .03), tr = s.tube(arc(sq('d4'), sq('e6'), .98)), sf = s.flat('e6', tSq), RN = ['c3', 'd3', 'e3', 'e4', 'e5', 'd5', 'c5', 'c4'], pw = RN.map(p => put(s, 'Pawn_Body_B1', p));   // 4. etrafı kapalı, yine de atlar
    SC.push([s, t => { pw.forEach((p, i) => { const e = .35 + i * .07, u = pr(t, e - .3, e); p.position.y = Y + 1.2 * (1 - u * u) + Math.abs(decay(t, e, 4, 14)) * .05; p.visible = u > 0; });
      popIn(sf, t, 1.1); const u = pr(t, 1.45, 3.0), k = cl(slow(u, .75)); leap(n, sq('d4'), sq('e6'), k, .98); tr.userData.draw(k - .7, k - .03); tr.material.opacity = 1 - pr(t, 3.0, 3.4); wave(w, t, 3.0, 4.2); shake = decay(t, .84) * .02 + decay(t, 3.0) * .06;
      orb(.05, .5, .1, mix(10.0, 9.3, io(pr(t, 0, 3))), mix(27, 31, pr(t, 0, 4)), mix(222, 204, io(pr(t, .2, 3.6))), 31, -190, -62); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -1.0), D = ['e6', 'f5', 'f3', 'e2', 'c2', 'b3', 'b5', 'c6'].map(p => s.flat(p, tDot, 1.05)), st = s.flat('d4', tSq);   // 5. ortada sekiz kare
    SC.push([s, t => { shake = 0; popIn(st, t, .3); D.forEach((m, i) => { popIn(m, t, .7 + i * .17, 1.05); if (t > 2.3) m.scale.multiplyScalar(1 + .1 * Math.max(0, Math.sin((t - 2.3 - i * .12) * 5)) * (1 - pr(t, 4.3, 4.7))); }); n.rotation.y = -1.0 - .5 * Math.sin(pr(t, .6, 2.6) * Math.PI * 2);
      const z = io(pr(t, 0, 1.1)); orb(0, 0, 0, mix(16.4, 17.4, z), mix(44, 53, z), 180, 33, mix(20, 24, z)); }]); }
}
export function render(t) {
  t = Math.min(CUT[5] - 1e-4, Math.max(0, t)); let i = 0; while (t >= CUT[i + 1]) i++;
  SC.forEach(([s], j) => s.g.visible = j === i); shake = 0; SC[i][1](t - CUT[i]); SC[i][0].bl.forEach(([g, b]) => { const y = Math.max(0, g.position.y - Y); b.visible = g.visible; b.position.set(g.position.x + y * .3, Y + .022, g.position.z - y * .3); b.scale.setScalar(.92 + y * .5); b.material.opacity = .62 / (1 + y * 2.2); });
  bok.forEach(m => { const u = m.userData; m.position.set(u.x + Math.sin(t * u.w + u.p) * u.a + (cam.position.x * -14), u.y + Math.cos(t * u.w * .8 + u.p) * u.a * .6, 0); if (u.o) m.material.opacity = u.o * (.75 + .25 * Math.sin(t * u.w * 2 + u.p)); });
  leaves.forEach(m => { const u = m.userData; m.position.copy(u.b); m.position.x += Math.sin(t * u.w + u.p) * .07; m.position.z += Math.cos(t * u.w * .8 + u.p) * .06; m.rotation.z = u.z + Math.sin(t * u.w + u.p) * .16; });
  r.clear(); r.render(bg, ocam); r.clearDepth(); r.render(sc, cam);
}
(async () => {
  const buf = await (await fetch('assets/model/ABeautifulGame.gltf')).text();
  const [gl, hd] = await Promise.all([new GLTFLoader().parseAsync(buf, 'assets/model/'), new EXRLoader().loadAsync('assets/isik.exr'), document.fonts.load('800 40px Montserrat', '12')]);
  hd.mapping = T.EquirectangularReflectionMapping; sc.environment = new T.PMREMGenerator(r).fromEquirectangular(hd).texture;
  gl.scene.traverse(o => { N[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; m.shadowSide = T.DoubleSide; m.envMapIntensity = m.name === 'Chessboard' ? .2 : .45; if (m.name === 'Chessboard') m.color.setRGB(1.75, 2.0, 1.6); if (m.name.startsWith('Knight_White')) m.color.setRGB(1.9, 1.7, 1.36); if (m.transmission) { m.transmission = 0; m.roughness = .15; } } });
  const bd = N.Chessboard.clone(); bd.scale.setScalar(K); sc.add(bd); build();
  for (const c of CUT.slice(0, 5)) render(c + 1);
  window.addEventListener('hf-seek', e => render(e.detail.time)); render(window.__lastSeek || 0); window.__stageReady();
})().catch(e => { console.error('stage3d', e.message); window.__stageFail(e); });

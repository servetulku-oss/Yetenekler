// Canlı sahne çekirdeği: ışık, bahçe, masa, tahta, kamera, yardımcılar. Bölüme özel hareketler bolum.js içinde.
// render(t) yalnızca zamana bağlıdır; aynı t her zaman aynı kareyi verir.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { CUT } from './cut.js';
import * as B from './bolum.js';
const W = 1080, H = 1920, K = 10, SQ = .627, Y = .18, UP = new T.Vector3(0, 1, 0);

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
  tube(pts, R = .028) { const n = 90, m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, R, 12), amber({ transparent: true, depthWrite: false })); m.userData.draw = (a, b) => { const i = Math.round(cl(a) * n), j = Math.round(cl(b) * n); m.geometry.setDrawRange(i * 72, Math.max(0, j - i) * 72); }; this.g.add(m); return m; }
}
const N = {}; const put = (st, c, s, yaw = 0) => { const g = new T.Group(), m = N[c].clone(true); m.scale.setScalar(K); m.position.set(0, 0, 0); g.add(m); g.rotation.order = 'YXZ'; g.rotation.y = yaw; g.position.copy(sq(s)); st.g.add(g); const b = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: soft, color: 0x1c1408, transparent: true, depthWrite: false, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 3; st.g.add(b); (st.bl ||= []).push([g, b]); return g; };
const arc = (A, B, h) => Array.from({ length: 31 }, (_, i) => { const k = i / 30, p = A.clone().lerp(B, k); p.y = Y + .05 + 4 * h * k * (1 - k); return p; });
const leap = (g, A, B, k, h) => { g.position.lerpVectors(A, B, k); g.position.y = Y + 4 * h * k * (1 - k); g.rotation.x = k > 0 && k < 1 ? -.3 * Math.cos(Math.PI * k) * Math.min(1, Math.min(k, 1 - k) * 8) : 0; };
const wave = (m, t, t0, R = 3) => { const u = pr(t, t0, t0 + .55); m.visible = u > 0 && u < 1; m.scale.setScalar(mix(.6, R, out3(u))); m.material.opacity = 1 - u; };
const popIn = (m, t, a, k = .97, d = .24) => { const p = pr(t, a, a + d); m.visible = p > 0; m.scale.setScalar(k * mix(.4, 1, back(p))); m.material.opacity = cl(p * 2); };
const orb = (x, y, z, D, el, az, fov, dy, dx = 0) => { el *= Math.PI / 180; az *= Math.PI / 180; cam.fov = fov; cam.position.set(x + D * Math.cos(el) * Math.sin(az), y + D * Math.sin(el) + A.shake, z + D * Math.cos(el) * Math.cos(az)); cam.lookAt(x, y + A.shake * .4, z); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); };
// düz kayan taşlar için (fil, kale, vezir, şah, piyon)
const slide = (g, P, Q, k) => { g.position.lerpVectors(P, Q, k); g.position.y = Y; };
const line = (P, Q) => Array.from({ length: 31 }, (_, i) => { const p = P.clone().lerp(Q, i / 30); p.y = Y + .05; return p; });
// kadraj: verilen kareler ve üstlerindeki taş, metnin altındaki güvenli kutuya sığsın. orb(...sigdir(['c1','g5'], 38, 200)) diye kullan.
// kutu = [sol, sağ, üst, alt] piksel. Tek satır kutucuk yoksa üst sınır 440'a çekilebilir. boy = en yüksek taş (şah 1.5, at 1.1, zıplama varsa ekle).
const sigdir = (kareler, el, az, { fov = 31, boy = 1.35, kutu = [90, 990, 560, 1300], yakin = 1 } = {}) => {
  const ps = kareler.map(s => typeof s === 'string' ? sq(s) : s), c = ps.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(ps.length), h = SQ * .5;
  const pts = ps.flatMap(p => [[-h, 0, -h], [h, 0, -h], [-h, 0, h], [h, 0, h], [0, boy, 0]].map(([x, y, z]) => new T.Vector3(p.x + x, p.y + y, p.z + z)));
  const e = el * Math.PI / 180, a = az * Math.PI / 180, dir = new T.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), kc = new T.PerspectiveCamera(fov, W / H, .1, 80), y = .35;
  const box = D => { kc.position.set(c.x, y, c.z).addScaledVector(dir, D); kc.lookAt(c.x, y, c.z); kc.updateMatrixWorld(true); const b = [1e9, -1e9, 1e9, -1e9]; pts.forEach(p => { const q = p.clone().project(kc), X = (q.x + 1) / 2 * W, V = (1 - q.y) / 2 * H; b[0] = Math.min(b[0], X); b[1] = Math.max(b[1], X); b[2] = Math.min(b[2], V); b[3] = Math.max(b[3], V); }); return b; };
  let lo = 4, hi = 30; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2, b = box(D); (b[1] - b[0] > kutu[1] - kutu[0] || b[3] - b[2] > kutu[3] - kutu[2]) ? lo = D : hi = D; }
  const D = Math.max(hi, 5.6) * yakin, b = box(D); return [c.x, y, c.z, D, el, az, fov, (b[2] + b[3]) / 2 - (kutu[2] + kutu[3]) / 2, (b[0] + b[1]) / 2 - (kutu[0] + kutu[1]) / 2];
};
const A = { T, sigdir, Y, SQ, sq, Stage, put, leap, slide, arc, line, wave, popIn, orb, decay, pr, mix, io, out3, back, slow, cl, tSq, tDot, tWave, tNum, tex, shake: 0 };
let SC = [];
export function render(t) {
  t = Math.min(CUT[CUT.length - 1] - 1e-4, Math.max(0, t)); let i = 0; while (t >= CUT[i + 1]) i++;
  ciz(SC[i], t - CUT[i], t);
}
function ciz(S, u, t) {
  SC.forEach(x => x[0].g.visible = x === S); A.shake = 0; S[1](u); (S[0].bl || []).forEach(([g, b]) => { const y = Math.max(0, g.position.y - Y); b.visible = g.visible; b.position.set(g.position.x + y * .3, Y + .022, g.position.z - y * .3); b.scale.setScalar(.92 + y * .5); b.material.opacity = .62 / (1 + y * 2.2); });
  bok.forEach(m => { const u = m.userData; m.position.set(u.x + Math.sin(t * u.w + u.p) * u.a + (cam.position.x * -14), u.y + Math.cos(t * u.w * .8 + u.p) * u.a * .6, 0); if (u.o) m.material.opacity = u.o * (.75 + .25 * Math.sin(t * u.w * 2 + u.p)); });
  leaves.forEach(m => { const u = m.userData; m.position.copy(u.b); m.position.x += Math.sin(t * u.w + u.p) * .07; m.position.z += Math.cos(t * u.w * .8 + u.p) * .06; m.rotation.z = u.z + Math.sin(t * u.w + u.p) * .16; });
  r.clear(); r.render(bg, ocam); r.clearDepth(); r.render(sc, cam);
}
(async () => {
  const buf = await (await fetch('assets/model/ABeautifulGame.gltf')).text();
  const [gl, hd] = await Promise.all([new GLTFLoader().parseAsync(buf, 'assets/model/'), new EXRLoader().loadAsync('assets/isik.exr'), document.fonts.load('800 40px Montserrat', '12')]);
  hd.mapping = T.EquirectangularReflectionMapping; sc.environment = new T.PMREMGenerator(r).fromEquirectangular(hd).texture;
  gl.scene.traverse(o => { N[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; m.shadowSide = T.DoubleSide; m.envMapIntensity = m.name === 'Chessboard' ? .2 : .45; if (m.name === 'Chessboard') m.color.setRGB(1.75, 2.0, 1.6); if (m.name.startsWith('Knight_White')) m.color.setRGB(1.9, 1.7, 1.36); if (m.transmission) { m.transmission = 0; m.roughness = .15; } } });
  const bd = N.Chessboard.clone(); bd.scale.setScalar(K); sc.add(bd); SC = B.build(A);
  if (window.__kapak) { SC.push(B.kapak(A)); ciz(SC[SC.length - 1], 0, 6); return window.__stageReady(); }
  for (const c of CUT.slice(0, -1)) render(c + 1);
  window.addEventListener('hf-seek', e => render(e.detail.time)); render(window.__lastSeek || 0); window.__stageReady();
})().catch(e => { console.error('stage3d', e.message); window.__stageFail(e); });

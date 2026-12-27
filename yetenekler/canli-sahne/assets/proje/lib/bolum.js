// Bölüm: At. Her blok bir sahne: [Stage, t => kareyi çiz]. t sahnenin kendi saniyesidir. Kesme anları bolum.json'dan gelir.
const L4 = [['d4', ['d5', 'd6', 'e6']], ['e6', ['f6', 'g6', 'g5']], ['g5', ['g4', 'g3', 'f3']], ['f3', ['e3', 'd3', 'd4']]], WN = 'Knight_W1';
export function build(A) {
  const { T, Y, sq, Stage, put, leap, arc, wave, popIn, orb, decay, pr, mix, io, out3, cl, slow, tSq, tDot, tWave, tNum } = A, SC = [];
  { const s = new Stage(), n = put(s, WN, 'd4'), w = s.flat('d4', tWave, 1, .02), E = .45;                       // 1. sahneye iner
    SC.push([s, t => { const u = pr(t, 0, E); n.position.y = Y + 3.2 * (1 - u * u) + Math.abs(decay(t, E, 3.2, 8)) * .16; n.rotation.y = mix(-3.4, -.95, out3(pr(t, .1, 1.3))) + .1 * Math.sin(Math.max(0, t - 1) * 1.6); n.rotation.x = -.12 * io(pr(t, 1.5, 1.8)) * (1 - pr(t, 2.1, 2.5)); wave(w, t, E, 4.2); A.shake = decay(t, E) * .05;
      orb(.31, .5, -.31, mix(6.6, 5.6, io(pr(t, 0, 3.2))), mix(15, 19, pr(t, 0, 3.2)), mix(222, 208, pr(t, 0, 3.2)), 31, -210); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), P = ['d5', 'd6', 'e6'], on = [.7, 1.3, 2.35], f = P.map(p => s.flat(p, tSq)), q = ['1', '2', '1'].map((c, i) => s.flat(P[i], tNum(c), .8, .024)), st = s.flat('d4', tSq), tr = s.tube(arc(sq('d4'), sq('e6'), .95)), w = s.flat('e6', tWave, 1, .03); q.forEach(m => m.rotation.y = Math.PI + .45);   // 2. iki düz, bir yana
    SC.push([s, t => { popIn(st, t, .15); st.material.opacity *= .7; f.forEach((m, i) => popIn(m, t, on[i])); q.forEach((m, i) => { popIn(m, t, on[i] + .06, .8); m.material.opacity *= 1 - pr(t, 3.75, 3.95); });
      const k = io(pr(t, 3.4, 4.2)); leap(n, sq('d4'), sq('e6'), k, .95); tr.userData.draw(k - .7, k - .03); tr.material.opacity = 1 - pr(t, 4.2, 4.7); wave(w, t, 4.2, 4); A.shake = decay(t, 4.2) * .05;
      orb(-.05, .35, .3, mix(8.3, 7.6, pr(t, 0, 6)), mix(31, 35, pr(t, 0, 6)), mix(214, 206, pr(t, 0, 6)), 31, -175, -40); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), T0 = [.25, 1.15, 2.05, 2.95], G = L4.map(([a, p]) => [a, ...p].map(x => s.flat(x, tSq))), w = L4.map(([, p]) => s.flat(p[2], tWave, 1, .03));     // 3. her yöne L
    SC.push([s, t => { A.shake = 0; n.position.copy(sq('d4')); n.rotation.x = 0; L4.forEach(([a, p], i) => { const b = T0[i], end = b + .85; G[i].forEach((m, j) => { popIn(m, t, b + j * .07, .97, .16); m.material.opacity *= 1 - pr(t, end - .02, end + .22); }); const k = io(pr(t, b + .28, b + .8)); if (t >= b) leap(n, sq(a), sq(p[2]), k, .7); wave(w[i], t, b + .8, 3); A.shake += decay(t, b + .8) * .035; });
      n.rotation.y = -.95; orb(-.68, .3, .15, mix(10.7, 10.3, pr(t, 0, 4.2)), 41, mix(204, 196, pr(t, 0, 4.2)), 31, -130, -22); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -.95), w = s.flat('e6', tWave, 1, .03), tr = s.tube(arc(sq('d4'), sq('e6'), .98)), sf = s.flat('e6', tSq), RN = ['c3', 'd3', 'e3', 'e4', 'e5', 'd5', 'c5', 'c4'], pw = RN.map(p => put(s, 'Pawn_Body_B1', p));   // 4. etrafı kapalı, yine de atlar
    SC.push([s, t => { pw.forEach((p, i) => { const e = .35 + i * .07, u = pr(t, e - .3, e); p.position.y = Y + 1.2 * (1 - u * u) + Math.abs(decay(t, e, 4, 14)) * .05; p.visible = u > 0; });
      popIn(sf, t, 1.1); const u = pr(t, 1.45, 3.0), k = cl(slow(u, .75)); leap(n, sq('d4'), sq('e6'), k, .98); tr.userData.draw(k - .7, k - .03); tr.material.opacity = 1 - pr(t, 3.0, 3.4); wave(w, t, 3.0, 4.2); A.shake = decay(t, .84) * .02 + decay(t, 3.0) * .06;
      orb(.05, .5, .1, mix(10.0, 9.3, io(pr(t, 0, 3))), mix(27, 31, pr(t, 0, 4)), mix(222, 204, io(pr(t, .2, 3.6))), 31, -190, -62); }]); }
  { const s = new Stage(), n = put(s, WN, 'd4', -1.0), D = ['e6', 'f5', 'f3', 'e2', 'c2', 'b3', 'b5', 'c6'].map(p => s.flat(p, tDot, 1.05)), st = s.flat('d4', tSq);   // 5. ortada sekiz kare
    SC.push([s, t => { A.shake = 0; popIn(st, t, .3); D.forEach((m, i) => { popIn(m, t, .7 + i * .17, 1.05); if (t > 2.3) m.scale.multiplyScalar(1 + .1 * Math.max(0, Math.sin((t - 2.3 - i * .12) * 5)) * (1 - pr(t, 4.3, 4.7))); }); n.rotation.y = -1.0 - .5 * Math.sin(pr(t, .6, 2.6) * Math.PI * 2);
      const z = io(pr(t, 0, 1.1)); orb(0, 0, 0, mix(16.4, 17.4, z), mix(44, 53, z), 180, 33, mix(20, 24, z)); }]); }
  return SC;
}

// kapak karesi: videoda görünmez, yalnızca scripts/kapak.cjs çizer
export function kapak(A) {
  const { sq, Stage, put, orb, tSq } = A, s = new Stage(); put(s, WN, 'd4', -.95);
  ['d4', 'd5', 'd6', 'e6'].forEach((p, i) => s.flat(p, tSq).material.opacity = i ? 1 : .7);
  return [s, () => orb(-.05, .35, .3, 7.95, 33, 210, 29, -330, -20)];
}

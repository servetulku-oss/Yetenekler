# Kayan taş örneği: Fil

Kareleri sırayla yakıp taşı kaydıran, denenmiş iki sahne ve kapak. Tam bölüm değildir: "aynı renkte kalır" ve "üstünden atlayamaz" sahneleri eklenmeli.

`lib/bolum.js`:

```js
const WB = 'Bishop_W1';
export function build(A) {
  const { Y, sq, Stage, put, slide, line, wave, popIn, orb, sigdir, decay, pr, mix, io, tSq, tWave } = A, SC = [];
  { const s = new Stage(), n = put(s, WB, 'd4'), w = s.flat('d4', tWave, 1, .02), E = .45;
    SC.push([s, t => { const u = pr(t, 0, E); n.position.y = Y + 3.2 * (1 - u * u); wave(w, t, E, 4.2); A.shake = decay(t, E) * .05;
      orb(.31, .5, -.31, mix(6.6, 5.6, io(pr(t, 0, 3.2))), mix(15, 19, pr(t, 0, 3.2)), mix(222, 208, pr(t, 0, 3.2)), 31, -210); }]); }
  { const P = ['c1', 'd2', 'e3', 'f4', 'g5'], s = new Stage(), n = put(s, WB, 'c1'), f = P.map(p => s.flat(p, tSq)), tr = s.tube(line(sq('c1'), sq('g5'))), w = s.flat('g5', tWave, 1, .03);
    SC.push([s, t => { f.forEach((m, i) => popIn(m, t, .4 + i * .25)); const k = io(pr(t, 2.0, 2.9)); slide(n, sq('c1'), sq('g5'), k); tr.userData.draw(0, k - .03); tr.material.opacity = 1 - pr(t, 3.0, 3.5); wave(w, t, 2.9, 3);
      orb(...sigdir(P, 38, mix(206, 198, pr(t, 0, 4.8)))); }]); }
  return SC;
}
export function kapak(A) { const { sq, Stage, put, orb, tSq, sigdir } = A, s = new Stage(); put(s, WB, 'c3'); ['c3', 'd4', 'e5'].forEach(p => s.flat(p, tSq)); return [s, () => orb(...sigdir(['c3', 'd4', 'e5'], 33, 206, { fov: 29, kutu: [110, 970, 720, 1520] }))]; }
```

`bolum.json`:

```json
{"ad":"fil","baslik":"Taşların Hareketi: Fil","kapak":["TAŞLARIN HAREKETİ","FİL"],"kesme":[0,3.2,8.0],"sahneler":[
 {"id":"soru","baslik":[["TAŞLARIN HAREKETİ",60,0,0],["FİL",190,1,0.42],["NASIL GİDER?",98,0,0.85]],"kutu":[]},
 {"id":"capraz","baslik":[["HEP ÇAPRAZ",104,0,0.1],["GİDER.",104,1,0.6]],"kutu":[["İstediği kadar *uzağa* gidebilir.",2.6,4.6]]}]}
```

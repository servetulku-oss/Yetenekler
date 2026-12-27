"""Efekt sesi miksi: her kaydın tepe anı görüntüdeki vuruşa hizalanır. Bütün kayıtlar CC0."""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
LIB, OUT = sys.argv[1] + '/', sys.argv[2]
SR, DUR = 48000, 33.6
CUT = [0, 4.2, 8.2, 14.2, 20.2, 26.8]
# (sahne, sahne içi an, kayıt, dB, hız, pan, uzunluk sınırı)
Q = []
def c(s, t, f, db, rate=1., pan=0., cap=None, note=''): Q.append((CUT[s] + t, f, db, rate, pan, cap, note))
def thunk(s, t, db, pan=0., r=1., note=''):
    c(s, t, 'impact/kenney-impact-impactpunch-heavy-001.ogg', db, .92 * r, pan, note=note)
    c(s, t, 'impact/fs745291.ogg', db - 5, .62 * r, pan)
W = ['kit/whoosh.ogg', 'whoosh/fs393811.ogg', 'whoosh/fs-683101-quick-woosh.ogg', 'transition/fs-786514-swoosh-v2.ogg', 'kit/whoosh.ogg']
for i in range(1, 6): c(i, 0, W[i - 1], -17, [1, .8, .8, 1, .85][i - 1], [.2, -.2, .1, -.1, 0][i - 1], note='sahne geçişi')
thunk(0, .34, -9, -.35, 1.06, 'h2 piyonu iner'); thunk(0, .58, -9, .25, 1., 'f2 piyonu iner'); thunk(0, .84, -4, -.05, .88, 'g2 piyonu iner, yol kapanır')
c(1, 2.65, 'kit/riser.ogg', -15, note='yükseliş, inişte biter'); c(1, 1.35, 'whoosh/fs-169867-swoosh.ogg', -9, 1., -.1, note='at havada')
thunk(1, 2.65, -1.5, .15, .8, 'at f3 karesine iner'); c(1, 2.65, 'impact/fs-222517-dramatic-hit.ogg', -11, 1., 0, 1.4)
for t, r in zip([.35, .95, 1.45, 2.35], [1., 1.06, 1.12, 1.26]): c(2, t + .06, 'pop/kenney-interface-drop-002.ogg', -10, r, .1, note='L yolunda kare yanar')
c(2, 3.25, 'kit/whoosh.ogg', -11, .9, .1, note='at L yolunu atlar'); thunk(2, 3.58, -4, -.1, .9, 'at f3 karesine iner')
for i in range(8): c(3, .78 + i * .2, 'kit/pop.ogg' if i % 2 else 'pop/fs527522.ogg', -11, .94 + i * .045, [.15, .3, .3, .15, -.15, -.3, -.3, -.15][i], note=f'merkez karesi {i + 1}')
c(3, 3.2, 'whoosh/fs830856.ogg', -12, .8, .2, note='ışık köşeye kayar')
for i in range(2): c(3, 3.68 + i * .35, 'pop/kenney-interface-drop-003.ogg', -9, [.82, .72][i], .35, note=f'köşe karesi {i + 1}')
c(4, .8, 'transition/fs-702773-swipe-wav.ogg', -17, .8, 0, note='ok çizilir'); c(4, 2.1, 'transition/fs-683096-woosh.ogg', -9, 1.25, 0, note='at piyonun üstünden geçer')
thunk(4, 2.5, -2, .3, .95, 'fil alınır'); c(4, 2.52, 'impact/fs524817.ogg', -8, 1., .3); thunk(4, 2.87, -10, .45, .78, 'fil devrilir')
for i in range(2): c(5, .8 + i * .2, 'kit/tick.ogg', -16, 1., [-.25, .3][i], note='etiket')
for i in range(3): c(5, 1.4 + i * .35, 'pop/fs-258269-mouth-pop.ogg', -7, [1., 1.1, 1.2][i], [-.35, 0, .2][i], note='ABC'[i] + ' seçeneği')
for i in range(8): c(5, 2.9 + i * .5, 'tick/fs528561.ogg', -17, [1., .84][i % 2], .0, note='satranç saati')
def load(f):
    a, sr = sf.read(LIB + f, always_2d=True); a = a.mean(1); a = a / np.abs(a).max()
    return resample_poly(a, SR, sr) if sr != SR else a
bus = np.zeros((int(DUR * SR), 2)); log = []
for t, f, db, rate, pan, cap, note in Q:
    a = load(f); n = int(len(a) / rate); a = np.interp(np.arange(n) * rate, np.arange(len(a)), a)
    if cap: a = a[:int(cap * SR)]; k = int(.5 * cap * SR); a[-k:] *= np.linspace(1, 0, k) ** 2
    k = min(len(a), 240); a[-k:] *= np.linspace(1, 0, k)
    pk = np.convolve(a ** 2, np.ones(480) / 480, 'same').argmax(); i = int((t + 1 / 30) * SR) - pk; j = max(0, -i); i = max(0, i)
    a = a[j:][:len(bus) - i] * 10 ** (db * .68 / 20); th = (pan + 1) * np.pi / 4
    bus[i:i + len(a), 0] += a * np.cos(th) * 1.2; bus[i:i + len(a), 1] += a * np.sin(th) * 1.2
    if note: log.append((round(t, 2), f, note))
# hafif oda yankısı ve oda tınısı: kayıtlar aynı mekânda dursun
g = np.random.default_rng(3); n = int(.9 * SR); ir = g.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7.5)[:, None]; ir = sosfilt(butter(2, [250, 4200], 'band', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(bus[:, k], ir[:, k])[:len(bus)] for k in (0, 1)], 1); mix = bus + .16 * wet
room, rs = sf.read(LIB + 'ambience/fs-426767-apartment-room-tone-wav.ogg', always_2d=True); room = resample_poly(room.mean(1), SR, rs) if rs != SR else room.mean(1); room = np.tile(room, 3)[:len(mix)]; room /= np.sqrt((room ** 2).mean()); mix += (room * 10 ** (-56 / 20))[:, None]
mix = sosfilt(butter(2, 45, 'high', fs=SR, output='sos'), mix, axis=0)
# yumuşak tepe sınırlayıcı (ileri bakışlı)
ceil = 10 ** (-4.6 / 20); mix *= 10 ** (1 / 20); env = np.abs(mix).max(1); w = int(.004 * SR); from scipy.ndimage import maximum_filter1d, uniform_filter1d
gain = np.minimum(1, ceil / np.maximum(maximum_filter1d(env, 2 * w + 1), 1e-9)); mix *= uniform_filter1d(gain, w)[:, None]; mix[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
sf.write(OUT, mix, SR, subtype='PCM_24'); print(len(Q), 'kayıt yerleşti, en az', round(20 * np.log10(gain.min()), 1), 'dB bastırma')
import json; json.dump(sorted(log), open(OUT.replace('.wav', '.json'), 'w'), ensure_ascii=False, indent=0)

"""Efekt sesi miksi: her kaydın tepe anı görüntüdeki vuruşa hizalanır. Bütün kayıtlar CC0."""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
LIB, OUT = sys.argv[1] + '/', sys.argv[2]
SR, DUR = 48000, 22.4
CUT = [0, 3.2, 9.2, 13.4, 17.6]
# (sahne, sahne içi an, kayıt, dB, hız, pan, uzunluk sınırı)
Q = []
def c(s, t, f, db, rate=1., pan=0., cap=None, note=''): Q.append((CUT[s] + t, f, db, rate, pan, cap, note))
def thunk(s, t, db, pan=0., r=1., note=''):
    c(s, t, 'impact/kenney-impact-impactpunch-heavy-001.ogg', db, .92 * r, pan, note=note)
    c(s, t, 'impact/fs745291.ogg', db - 5, .62 * r, pan)
GAM = [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2]   # majör gam
def tik(s, t, r, db=-9, pan=0., note=''): c(s, t, 'pop/kenney-interface-pluck-001.ogg', db, r, pan, note=note)
W = ['kit/whoosh.ogg', 'whoosh/fs-683101-quick-woosh.ogg', 'transition/fs-786514-swoosh-v2.ogg', 'kit/whoosh.ogg']
for i in range(1, 5): c(i, 0, W[i - 1], -17, [1, .9, 1, .9][i - 1], [.2, -.2, .1, 0][i - 1], note='sahne geçişi')
# 1: at iner
c(0, .22, 'whoosh/fs-169867-swoosh.ogg', -11, 1.15, 0, note='at yukarıdan gelir'); thunk(0, .45, -3, 0, .95, 'at tahtaya iner, AT yazısı çıkar'); tik(0, .95, 1, -13, 0, 'NASIL GİDER? yazısı')
# 2: iki düz, bir yana
for t, k, n in zip([.7, 1.3, 2.35], [0, 1, 4], ['düz 1', 'düz 2', 'yana 1']): tik(1, t + .06, GAM[k], -6, .15, n); c(1, t + .06, 'pop/kenney-interface-drop-002.ogg', -11, 1 + k * .05, .15)
c(1, 3.8, 'kit/whoosh.ogg', -10, .95, .1, note='at L yolunu atlar'); thunk(1, 4.2, -3, .15, .95, 'at L nin ucuna iner')
# 3: dört L
for i, b in enumerate([.25, 1.15, 2.05, 2.95]):
    for j in range(1, 4): tik(2, b + j * .07 + .03, GAM[[0, 1, 2, 4][i]] * [1, 1.125, 1.25][j - 1], -14, [.2, .3, -.1, -.25][i])
    c(2, b + .55, 'whoosh/fs393811.ogg' if i % 2 else 'whoosh/fs-169867-swoosh.ogg', -14, 1.25, [.2, .3, -.1, -.25][i]); thunk(2, b + .8, -6, [.3, .3, -.1, -.3][i], [1.02, 1.06, 1.1, .98][i], f'{i + 1}. L inişi')
# 4: piyon çemberi, üstünden atlama
for i in range(8): c(3, .35 + i * .07, 'impact/kenney-impact-impactpunch-heavy-001.ogg', -13 + (i == 7) * 4, 1.15 + (i % 3) * .07, [-.2, 0, .2, .3, .3, 0, -.3, -.3][i], note='piyonlar iner' if i in (0, 7) else '')
tik(3, 1.16, 1.5, -10, .25, 'hedef kare yanar'); c(3, 3.0, 'kit/riser.ogg', -16, note='yükseliş, inişte biter'); c(3, 2.0, 'whoosh/fs-169867-swoosh.ogg', -9, .95, 0, note='at piyonların üstünde'); thunk(3, 3.0, -1.5, .2, .85, 'at çemberin dışına iner')
# 5: sekiz kare
for i in range(8): tik(4, .76 + i * .17, GAM[i], -7, [.15, .3, .3, .15, -.15, -.3, -.3, -.15][i], f'{i + 1}. kare')
c(4, 2.35, 'ding/fs-349504-triangle-open-04.ogg', -17, 1., 0, 2.2, note='kapanış tınısı')
AYAR = {'impact': -3, 'whoosh': -10, 'transition': -8, 'kit': -12, 'pop': -2, 'ding': 4}
Q = [(t - (.03 if f.startswith('impact/') else 0), f, db + AYAR[f.split('/')[0]], r, p, k, n) for t, f, db, r, p, k, n in Q]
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
ceil = 10 ** (-6.8 / 20); mix *= 10 ** (5 / 20); env = np.abs(mix).max(1); w = int(.004 * SR); from scipy.ndimage import maximum_filter1d, uniform_filter1d
gain = np.minimum(1, ceil / np.maximum(maximum_filter1d(env, 2 * w + 1), 1e-9)); mix *= uniform_filter1d(gain, w + 1)[:, None]; mix[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
sf.write(OUT, mix, SR, subtype='PCM_24'); print(len(Q), 'kayıt yerleşti, en az', round(20 * np.log10(gain.min()), 1), 'dB bastırma')
import json; json.dump(sorted(log), open(OUT.replace('.wav', '.json'), 'w'), ensure_ascii=False, indent=0)

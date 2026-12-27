"""Efekt sesi miksi: her kaydın tepe anı görüntüdeki vuruşa hizalanır. Bütün kayıtlar CC0."""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
import json, os
LIB, OUT = sys.argv[1] + '/', sys.argv[2]
P = os.path.dirname(os.path.abspath(__file__)); CUT = json.load(open(P + '/bolum.json'))['kesme']
SR, DUR = 48000, CUT[-1]
# (sahne, sahne içi an, kayıt, dB, hız, pan, uzunluk sınırı)
Q = []
def c(s, t, f, db, rate=1., pan=0., cap=None, note=''): Q.append((CUT[s] + t, f, db, rate, pan, cap, note))
def thunk(s, t, db, pan=0., r=1., note=''):
    c(s, t, 'impact/kenney-impact-impactpunch-heavy-001.ogg', db, .92 * r, pan, note=note)
    c(s, t, 'impact/fs745291.ogg', db - 5, .62 * r, pan)
exec(open(P + '/bolum_ses.py').read())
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

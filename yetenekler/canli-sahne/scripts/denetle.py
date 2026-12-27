"""denetle.py <proje> <video.mp4>: boyut, kare sayısı, donuk kare, ses düzeyi ve ses-görüntü hizası."""
import sys, json, subprocess as sp, numpy as np
P, F = sys.argv[1:3]; D = json.load(open(P + '/bolum.json')); dur = D['kesme'][-1]; bad = []
i = json.loads(sp.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_type,width,height,nb_read_packets', '-of', 'json', F], capture_output=True, text=True).stdout)['streams']
v = next(s for s in i if s['codec_type'] == 'video'); n = int(v['nb_read_packets']); print(f"{v['width']}x{v['height']}, {n} kare, beklenen {round(dur * 30)}")
if (v['width'], v['height'], n) != (1080, 1920, round(dur * 30)): bad.append('boyut veya kare sayısı')
g = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', F, '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, 192, 108).astype(float)
d = np.abs(np.diff(g, axis=0)).mean((1, 2)); fr = int((d < .02).sum()); print('donuk kare', fr, '| en karanlık kare', g.mean((1, 2)).min().round(0), '(canlı görünümde 150 üstü beklenir)')
if fr > 6: bad.append('donuk kare')
if g.mean((1, 2)).min() < 130: bad.append('kasvetli kare')
print(' '.join(x.strip() for x in sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', F, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines() if 'I:' in x or 'Peak:' in x), '(hedef -22..-18 LUFS, tepe -4 altı)')
a = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', F, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); e = np.sqrt(np.convolve(a ** 2, np.ones(144) / 144, 'same'))
for t, f, note in json.load(open(P + '/renders/ses.json')):
    if 'impact' not in f: continue
    t += .03  # efekt.py vuruşları görüntüden 30 ms önce başlatır, burada görüntü anına göre ölç
    k = int(max(0, t - .03) * 48000); w = e[k:k + 11000]; on = np.argmax(w > w.max() * .5) / 48 - 30 + (max(0, .03 - t) * 1000); print(f'  {t:5.2f} sn {note}: ses {on:+.0f} ms')
print('SORUN: ' + ', '.join(bad) if bad else 'Tamam. Ses ölçüldü, dinlenmedi: kullanıcı kulaklıkla dinlemeli.')

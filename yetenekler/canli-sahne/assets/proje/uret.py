"""bolum.json -> index.html, compositions/*.html ve lib/cut.js. Yazı veya süre değişince yeniden çalıştır."""
import sys, json, re, os, glob
P = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
D = json.load(open(P + '/bolum.json')); CUT = D['kesme']; N = len(D['sahneler'])
assert len(CUT) == N + 1, 'kesme listesi sahne sayısından bir fazla olmalı'
SC = [(s['id'], s['baslik'], [(None, re.sub(r'\*(.+?)\*', r'<span class="g">\1</span>', m), a, b) for m, a, b in s['kutu']]) for s in D['sahneler']]
# büyük İ, Ö, Ü üst satıra binmesin
NOKTA = lambda x, z: ';padding-top:.13em' if z >= 150 and re.search('[İÖÜĞ]', x) else ''
assert all(abs(c * 30 - round(c * 30)) < 1e-6 for c in CUT), 'kesme anları 1/30 saniyenin katı olmalı'
os.makedirs(P + '/compositions', exist_ok=True); [os.remove(f) for f in glob.glob(P + '/compositions/*.html')]
open(P + '/lib/cut.js', 'w').write('export const CUT = ' + json.dumps(CUT) + ';\n')
FONT="".join(f"@font-face{{font-family:Montserrat;font-weight:{w};src:url(assets/fonts/montserrat-{s}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in (600,800) for s,r in (('latin','U+0000-00FF,U+0131,U+2000-206F'),('latin-ext','U+0100-0130,U+0132-02BA')))
hosts=''
for i,(id,T,S) in enumerate(SC):
    d=round(CUT[i+1]-CUT[i],3); last=i==N-1
    hosts+=f'      <div id="{id}" data-composition-id="{id}" data-composition-src="compositions/{id}.html" data-start="{CUT[i]}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>\n'
    tt=''.join(f'<div class="ln{" g" if g else ""}" id="{id}-t{k}" style="font-size:{z}px{NOKTA(x, z)}">{x}</div>' for k,(x,z,g,_) in enumerate(T))
    ss=''.join(f'<div class="clip sb" id="{id}-s{k}" data-start="{a}" data-duration="{round(b-a,3)}" data-track-index="{2+k}"><div id="{id}-s{k}i" class="in">'+(f'<b class="{"at" if w=="AT" else "p"}">{w}</b>' if w else '')+f'<p class="{"" if w else "q"}">{x}</p></div></div>' for k,(w,x,a,b) in enumerate(S))
    js=''
    for k,(_,_,_,a) in enumerate(T):
        js+=f"tl.fromTo('#{id}-t{k}',{{opacity:{1 if a==0 else 0},y:{0 if a==0 else 46},rotationX:{0 if a==0 else -60},transformPerspective:900}},{{opacity:1,y:0,rotationX:0,duration:.45,ease:'back.out(1.5)'}},{a});\n"
    if not last: js+=f"tl.to('#{id}-title',{{opacity:0,duration:.2,ease:'power1.in'}},{round(d-.22,3)});\n"
    for k,(_,_,a,b) in enumerate(S): js+=f"tl.fromTo('#{id}-s{k}i',{{opacity:0,y:18}},{{opacity:1,y:0,duration:.22,ease:'power3.out'}},{a});\n"
    js+=f"tl.set({{}},{{}},{d});\n"
    open(f'{P}/compositions/{id}.html','w').write(f'''<template>
<style>
#root{{position:absolute;inset:0;font-family:Montserrat;color:#fff}}
.ttl{{position:absolute;left:64px;right:64px;top:196px;text-align:center;font-weight:800;line-height:1.06;letter-spacing:-.01em}}
.ln{{color:#103a2b;text-shadow:0 2px 0 #fff,0 0 26px rgba(255,255,255,.85),0 0 10px rgba(255,255,255,.7)}}
.ln.g{{color:#c44d00;text-shadow:0 2px 0 #fff3cf,0 0 26px rgba(255,255,255,.85),0 0 10px rgba(255,255,255,.7)}}
.sb{{position:absolute;left:60px;right:60px;top:440px;text-align:center}}
.sb .in{{display:inline-block;background:#fffaf0;border-radius:26px;padding:20px 38px 22px;box-shadow:0 10px 30px rgba(20,50,30,.28)}}
.sb p{{margin:0;font-weight:800;font-size:48px;line-height:1.2;color:#103a2b}}.sb .g{{color:#c44d00}}
</style>
<div id="root" data-composition-id="{id}" data-width="1080" data-height="1920"><div class="ttl" id="{id}-title">{tt}</div>{ss}</div>
<script>
const tl=gsap.timeline({{paused:true}});
{js}window.__timelines["{id}"]=tl;
</script>
</template>
''')
open(f'{P}/index.html','w').write(f'''<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>{D['baslik']}</title>
    <script src="lib/gsap.min.js"></script>
    <script type="importmap">{{"imports":{{"three":"./lib/three.module.js","three/addons/":"./lib/jsm/"}}}}</script>
    <style>
      {FONT}
      *{{margin:0;padding:0;box-sizing:border-box}}
      html,body{{width:1080px;height:1920px;overflow:hidden;background:#000}}
      #gl,.vig{{position:absolute;inset:0;width:1080px;height:1920px}}#gl{{filter:saturate(1.22)}}
      .vig{{background:linear-gradient(rgba(255,255,255,.28) 0,rgba(255,255,255,0) 24%,rgba(12,44,30,0) 74%,rgba(12,44,30,.22) 100%)}}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{CUT[-1]}" data-width="1080" data-height="1920" data-fps="30">
      <canvas id="gl" width="1080" height="1920" data-layout-ignore></canvas>
      <div class="vig" data-layout-ignore></div>
{hosts}    </div>
    <script>
      window.__hf = window.__hf || {{}}; window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady.stage = new Promise((ok, no) => {{ window.__stageReady = ok; window.__stageFail = no; }});
      window.addEventListener('hf-seek', (e) => {{ window.__lastSeek = e.detail.time; }});
      const tl = gsap.timeline({{ paused: true }}); tl.set({{}}, {{}}, {CUT[-1]});
      window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
    </script>
    <script type="module" src="lib/stage3d.js"></script>
  </body>
</html>
''')

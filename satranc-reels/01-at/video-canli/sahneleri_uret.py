import sys,json
P=sys.argv[1]
CUT=[0,3.2,9.2,13.4,17.6,22.4]
G=lambda x:f'<span class="g">{x}</span>'
SC=[
 ('soru',[('TAŞLARIN HAREKETİ',60,0,.0),('AT',190,1,.42),('NASIL GİDER?',98,0,.85)],[]),
 ('l-yolu',[('2 KARE DÜZ,',104,0,.6),('1 KARE YANA.',104,1,2.2)],[(None,'Yolu hep '+G('L harfi')+' gibidir.',3.3,5.8)]),
 ('her-yone',[('HER YÖNE',104,0,.1),('L ÇİZER.',104,1,.3)],[(None,'İleri, geri, sağa, sola.',.5,4.0)]),
 ('atlar',[('ETRAFI KAPALI MI?',88,0,.1),('ÜSTÜNDEN ATLAR.',88,1,1.4)],[]),
 ('sekiz',[('ORTADA',92,0,.15),('8 KAREYE GİDER.',92,1,.6)],[]),
]
FONT="".join(f"@font-face{{font-family:Montserrat;font-weight:{w};src:url(assets/fonts/montserrat-{s}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in (600,800) for s,r in (('latin','U+0000-00FF,U+0131,U+2000-206F'),('latin-ext','U+0100-0130,U+0132-02BA')))
hosts=''
for i,(id,T,S) in enumerate(SC):
    d=round(CUT[i+1]-CUT[i],3); last=i==4
    hosts+=f'      <div id="{id}" data-composition-id="{id}" data-composition-src="compositions/{id}.html" data-start="{CUT[i]}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>\n'
    tt=''.join(f'<div class="ln{" g" if g else ""}" id="{id}-t{k}" style="font-size:{z}px">{x}</div>' for k,(x,z,g,_) in enumerate(T))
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
.ln.g{{color:#e07b00;text-shadow:0 2px 0 #fff3cf,0 0 26px rgba(255,255,255,.85),0 0 10px rgba(255,255,255,.7)}}
.sb{{position:absolute;left:60px;right:60px;top:440px;text-align:center}}
.sb .in{{display:inline-block;background:#fffaf0;border-radius:26px;padding:20px 38px 22px;box-shadow:0 10px 30px rgba(20,50,30,.28)}}
.sb p{{margin:0;font-weight:800;font-size:48px;line-height:1.2;color:#103a2b}}.sb .g{{color:#e07b00}}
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
    <title>Taşların Hareketi: At</title>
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
    <div id="root" data-composition-id="main" data-start="0" data-duration="{CUT[5]}" data-width="1080" data-height="1920" data-fps="30">
      <canvas id="gl" width="1080" height="1920" data-layout-ignore></canvas>
      <div class="vig" data-layout-ignore></div>
{hosts}    </div>
    <script>
      window.__hf = window.__hf || {{}}; window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady.stage = new Promise((ok, no) => {{ window.__stageReady = ok; window.__stageFail = no; }});
      window.addEventListener('hf-seek', (e) => {{ window.__lastSeek = e.detail.time; }});
      const tl = gsap.timeline({{ paused: true }}); tl.set({{}}, {{}}, {CUT[5]});
      window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
    </script>
    <script type="module" src="lib/stage3d.js"></script>
  </body>
</html>
''')

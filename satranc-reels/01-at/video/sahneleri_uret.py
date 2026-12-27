import sys,json
P=sys.argv[1]
CUT=[0,4.2,8.2,14.2,20.2,26.8,33.6]
G=lambda x:f'<span class="g">{x}</span>'
# başlık: (metin, px, altın mı, giriş); altyazı: (konuşan, metin, başla, bitir)
SC=[
 ('duvar',[('ÖNÜ KAPALI.',104,0,.0),('NASIL ÇIKACAK?',98,1,.95)],[('PİYON','Yolunu kapattık. Buradan çıkamazsın.',.95,2.7),('AT','Emin misin?',2.8,4.1)]),
 ('sicrama',[('DUVAR ONA',104,0,.15),('ENGEL DEĞİL.',104,1,2.65)],[('AT','Dolaşmam. Üstünden geçerim.',.5,3.9)]),
 ('l-yolu',[('2 KARE DÜZ,',104,0,.7),('1 KARE YANA.',104,1,2.1)],[('AT','Önce iki, sonra bir. Yolum hep L harfi.',.5,3.55),('PİYON','Yani iki düz, bir yana.',3.75,5.9)]),
 ('merkez',[(f'MERKEZDE {G("8")} KARE,',84,0,.5),(f'KÖŞEDE {G("2")}.',84,0,3.1)],[('AT','Merkezde önüm açık.',.5,2.9),('AT','Beni köşeye koyma. Orada sıkılırım.',3.2,5.9)]),
 ('alma',[('ATLADIĞINI DEĞİL,',86,0,.3),('KONDUĞUNU ALIR.',86,1,2.55)],[('PİYON','Üstümden geçti, bana dokunmadı bile!',2.75,4.65),('AT','Ben sadece konduğum kareye bakarım.',4.75,6.5)]),
 ('bulmaca',[('HANGİ HAMLE',84,0,.2),('VEZİRİ KAZANIR?',84,1,.4)],[(None,'Sıra beyazda. A mı, B mi, C mi?<br>'+G('Yoruma yaz.'),2.3,6.8)]),
]
FONT="".join(f"@font-face{{font-family:Montserrat;font-weight:{w};src:url(assets/fonts/montserrat-{s}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in (600,800) for s,r in (('latin','U+0000-00FF,U+0131,U+2000-206F'),('latin-ext','U+0100-0130,U+0132-02BA')))
hosts=''
for i,(id,T,S) in enumerate(SC):
    d=round(CUT[i+1]-CUT[i],3); last=i==5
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
.ln{{text-shadow:0 1px 0 #bbb,0 2px 0 #aaa,0 3px 0 #999,0 4px 0 #888,0 5px 0 #777,0 12px 22px rgba(0,0,0,.8)}}
.ln.g,.ln .g{{color:#D4AF37;text-shadow:0 1px 0 #a88620,0 2px 0 #97781c,0 3px 0 #866a18,0 4px 0 #755c14,0 5px 0 #644e10,0 12px 22px rgba(0,0,0,.8)}}
.sb{{position:absolute;left:60px;right:60px;bottom:590px;text-align:center}}
.sb b{{display:inline-block;font-weight:800;font-size:30px;line-height:1.2;letter-spacing:.08em;padding:7px 20px 6px;border-radius:7px;margin-bottom:14px}}
.sb b.at{{background:#D4AF37;color:#120d00}}.sb b.p{{background:#f3efe4;color:#151515}}
.sb p{{margin:0;font-weight:600;font-size:46px;line-height:1.24;text-shadow:0 0 18px #000,0 0 8px #000,0 3px 6px #000}}.sb p.q{{font-weight:800}}.sb .g{{color:#D4AF37}}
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
    <title>Taşlar Konuşuyor: At</title>
    <script src="lib/gsap.min.js"></script>
    <script type="importmap">{{"imports":{{"three":"./lib/three.module.js","three/addons/":"./lib/jsm/"}}}}</script>
    <style>
      {FONT}
      *{{margin:0;padding:0;box-sizing:border-box}}
      html,body{{width:1080px;height:1920px;overflow:hidden;background:#000}}
      #gl,.vig{{position:absolute;inset:0;width:1080px;height:1920px}}
      .vig{{background:linear-gradient(#000 0,rgba(0,0,0,.8) 15%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 57%,rgba(0,0,0,.73) 62%,rgba(0,0,0,.87) 70%,#000 88%),radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 45%,rgba(0,0,0,.66) 100%)}}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{CUT[6]}" data-width="1080" data-height="1920" data-fps="30">
      <canvas id="gl" width="1080" height="1920" data-layout-ignore></canvas>
      <div class="vig" data-layout-ignore></div>
{hosts}    </div>
    <script>
      window.__hf = window.__hf || {{}}; window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady.stage = new Promise((ok, no) => {{ window.__stageReady = ok; window.__stageFail = no; }});
      window.addEventListener('hf-seek', (e) => {{ window.__lastSeek = e.detail.time; }});
      const tl = gsap.timeline({{ paused: true }}); tl.set({{}}, {{}}, {CUT[6]});
      window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
    </script>
    <script type="module" src="lib/stage3d.js"></script>
  </body>
</html>
''')

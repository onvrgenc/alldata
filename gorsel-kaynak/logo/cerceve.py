import glob,base64
src=open("pano3.py").read();exec(src[:src.index("O=[")].replace("from yazi import *",""))
N="#0b1f4b"
O=[("1","Montserrat","Yuvarlak ve dengeli","montserrat",700,"normal",.02),("2","Poppins","Yumuşak, modern","poppins",600,"normal",.03),("3","Sora","Geniş, teknoloji firması","sora",700,"normal",.02),("4","Barlow","Dar ve uzun, resmî","barlow-condensed",700,"normal",.045),("5","Saira İtalik","Öne yatık, savunma havası","saira",800,"italic",.03),("6","Chakra","Köşeleri kesik, donanım havası","chakra-petch",700,"normal",.03),("7","Exo","Hafif köşeli, teknik","exo-2",700,"normal",.03),("8","Michroma","Çok geniş, havacılık","michroma",400,"normal",.03)]
F="";
for n,a,m,pk,w,st,ls in O:
    f=glob.glob(f"node_modules/@fontsource/{pk}/files/{pk}-latin-{w}-{st}.woff2")[0];F+=f"@font-face{{font-family:F{n};src:url(data:font/woff2;base64,{base64.b64encode(open(f,'rb').read()).decode()})}}"
h=f"""<style>{ff}{F}*{{box-sizing:border-box;margin:0}}body{{width:1080px;font:400 22px P;color:{N};background:#dfe5f0;padding:28px;display:grid;grid-auto-rows:max-content;gap:18px}}.c{{background:#fff;border-radius:8px;overflow:hidden;display:grid;grid-template-columns:1fr 300px;height:236px}}.s{{padding:20px 30px;display:flex;flex-direction:column}}.s p b{{font-size:25px;font-weight:600;margin-right:12px}}.s p{{color:#4c5a78}}.s p b{{color:{N}}}.o{{flex:1;display:flex;align-items:center}}.o span{{color:transparent;-webkit-text-stroke:3px {N};paint-order:stroke;white-space:nowrap;line-height:1;display:inline-block;transform-origin:left center}}.d{{background:{N};display:grid;place-items:center;align-content:center;gap:34px}}.d span{{white-space:nowrap;line-height:1;color:transparent;-webkit-text-stroke:1.5px #fff;display:inline-block}}.d span+span{{color:#fff;-webkit-text-stroke:0}}</style>"""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon as P
from shapely.ops import unary_union
from shapely.affinity import affine_transform as AT
from son import d
def yazi(pk,w,st,ls):
    f=TTFont(glob.glob(f"node_modules/@fontsource/{pk}/files/{pk}-latin-{w}-{st}.woff2")[0]);gs=f.getGlyphSet();cm=f.getBestCmap()
    class F_(BasePen):
        def __init__(s): super().__init__(gs);s.c=[]
        def _moveTo(s,p): s.p=[p]
        def _lineTo(s,p): s.p.append(p)
        def _curveToOne(s,a,b,c):
            o=s.p[-1]
            for i in range(1,17):
                t=i/16;s.p.append(tuple((1-t)**3*o[j]+3*(1-t)**2*t*a[j]+3*(1-t)*t*t*b[j]+t**3*c[j] for j in (0,1)))
        def _closePath(s): s.c.append(s.p)
    al=lambda q:sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q)))
    H={}
    for c in "ALDT":
        p=F_();gs[cm[ord(c)]].draw(p);b=max(p.c,key=lambda q:abs(al(q)));sg=al(b)>0
        g=unary_union([P(q).buffer(0) for q in p.c if (al(q)>0)==sg])
        for q in p.c:
            if (al(q)>0)!=sg: g=g.difference(P(q).buffer(0))
        H[c]=(g,gs[cm[ord(c)]].width)
    y0,y1=H["L"][0].bounds[1],H["L"][0].bounds[3];k=100/(y1-y0);x=0;o=[]
    for i,c in enumerate("ALLDATA"):
        g,ad=H[c];o.append(AT(g,[k,0,0,-k,x,100]));x+=ad*k+ls*100+{"AT":-9,"TA":-9,"DA":-3}.get("ALLDATA"[i:i+2],0)
    L=o[0].bounds[0];return [AT(g,[1,0,0,1,-L,0]) for g in o],o[-1].bounds[2]-L
def sv(o,W,wm,hm,c,cz):
    s=min(wm/W,hm/100);G=[g.difference(g.buffer(-cz/s,join_style=2,mitre_limit=6)) for g in o] if cz else o
    return f'<svg viewBox="0 -1 {W:.1f} 102" width="{W*s:.0f}" height="{102*s:.0f}"><path fill="{c}" fill-rule="evenodd" d="{d(G)}"/></svg>'
for n,a,m,pk,w,st,ls in O:
    o,W=yazi(pk,w,st,ls)
    h+=f'<div class="c"><div class="s"><p><b>{n}. {a}</b>{m}</p><div class="o">{sv(o,W,620,112,N,3)}</div></div><div class="d">{sv(o,W,220,44,"#fff",1.5)}{sv(o,W,140,30,"#fff",0)}</div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();g=x.new_page(viewport={"width":1080,"height":900});g.set_content(h);g.wait_for_timeout(500)
    0 and g.evaluate("document.querySelectorAll('span[data-w]').forEach(e=>{const w=e.getBoundingClientRect().width;e.style.fontSize=Math.min(100*e.dataset.w/w, e.dataset.h/.72)+'px'})")
    g.screenshot(path="cerceve-fontlar.png",full_page=True);x.close()

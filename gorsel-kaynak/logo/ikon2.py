KS=open("ikon.py").read();exec(KS[:KS.index("I=[(")]);exec(KS[KS.index("def im("):KS.index("if __name__")])
import math
from shapely.affinity import rotate as RO
def Df(m):  # iç içe D: m kadar içeriden
    y0,y1=m,100-m;r=(y1-y0)/2
    return U([box(m,y0,42,y1),P([(42+r*math.cos(t*math.pi/90),50+r*math.sin(t*math.pi/90)) for t in range(-45,46)]).buffer(0),box(m,y0,43,y1)])
w,g=12.5,6.5
dser=[Df(0).difference(Df(w)),Df(w+g).difference(Df(2*w+g)),Df(2*(w+g))]
hx=lambda r,a=0:P([(50+r*math.cos(math.radians(a+60*i)),50+r*math.sin(math.radians(a+60*i))) for i in range(6)])
def neg(cx,cy,h):  # negatif A, taban aşağı açık
    b=A.bounds;k=h/100;return T(SC(A,k,k,origin=(0,0)),cx-b[2]*k/2,cy-h/2)
hexA=[hx(52,30).difference(neg(50,50,52))]
cir=__import__("shapely.geometry",fromlist=["Point"]).Point
dk=cir(50,50).buffer(50,96)
yolk=LineString([(-5,81),(34,81),(66,19),(105,19)]).buffer(4.2,join_style=2,cap_style=2)
dai=list(dk.difference(yolk).geoms)
kil=U([box(0,0,64,27),box(0,0,27,64)]);kil2=RO(kil,180,origin=(50,50));cek=box(36,36,64,64)
kili=[kil,kil2,cek]
trp=P([(36,0),(64,0),(100,100),(0,100)]);ser=[trp.intersection(box(-1,y,101,y+15.5)) for y in (0,21.1,42.2,63.3,84.5)]
nt=P([(50,42),(50+.36*63*.72,105),(50-.36*63*.72,105)])
seri=[ser[0],ser[1],ser[2],ser[3].difference(P([(38,62),(62,62),(68,80),(32,80)])) ,ser[4].difference(box(31,80,69,101))]
c0=29
okt=P([(c0,0),(100-c0,0),(100,c0),(100,100-c0),(100-c0,100),(c0,100),(0,100-c0),(0,c0)])
hal=okt.difference(okt.buffer(-19,join_style=2)).difference(U([box(46,-1,54,101),box(-1,46,101,54)]))
sek=list(hal.geoms)+[box(36,36,64,64)]
I=[("1","İç içe D","Üç katman, tek D. Koruma katmanlarını anlatır.",dser),("2","Altıgen","Dolu altıgenin içinde boşlukla çizilen A.",hexA),("3","Daire","İkiye ayrılıp birbirine oturan daire.",dai),("4","Kilit","İki parça birbirini tutar, ortada veri.",kili),("5","Şerit","Yatay şeritlerden oluşan A.",seri),("6","Sekizgen","Dört yönden korunan çekirdek.",sek)]
h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;font:400 22px P;color:{R};background:#dfe5f0;padding:28px;display:grid;grid-auto-rows:max-content;gap:20px}}.c{{background:#fff;border-radius:8px;overflow:hidden}}.c p{{padding:22px 32px 0;color:#4c5a78}}.c p b{{font-size:26px;font-weight:600;margin-right:12px;color:{R}}}.a{{height:206px;display:flex;align-items:center;justify-content:center;gap:40px}}.g{{display:grid;grid-template-columns:1fr 1fr}}.g>div{{height:130px;display:flex;gap:22px;align-items:center;justify-content:center}}.t{{display:grid;place-items:center;border-radius:23%;background:{R}}}</style>"""
for n,t,m,G in I[:5]:
    tl=lambda z:f'<span class="t" style="width:{z}px;height:{z}px">{im(G,z*.54,"#fff",0)}</span>'
    h+=f'<div class="c"><p><b>{n}. {t}</b>{m}</p><div class="a">{im(G,122,R,0)}{yz(88,R,3)}</div><div class="g"><div style="background:{R}">{im(G,54,"#fff",0)}{yz(39,"#fff",1.7)}</div><div style="background:#f3f6fb">{tl(92)}{tl(58)}{tl(34)}{im(G,24,R,0)}</div></div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();gg=x.new_page(viewport={"width":1080,"height":900});gg.set_content(h);gg.wait_for_timeout(400);gg.screenshot(path="ikonlar-kurumsal.png",full_page=True);x.close()

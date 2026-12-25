KS=open("ikon.py").read();exec(KS[:KS.index("I=[(")]);exec(KS[KS.index("def im("):KS.index("if __name__")])
import math
from shapely.affinity import rotate as RO
def Df(m):  # iç içe D: m kadar içeriden
    y0,y1=m,100-m;r=(y1-y0)/2
    return U([box(m,y0,42,y1),P([(42+r*math.cos(t*math.pi/90),50+r*math.sin(t*math.pi/90)) for t in range(-45,46)]).buffer(0),box(m,y0,43,y1)])
cir=__import__("shapely.geometry",fromlist=["Point"]).Point
# 1 AD blok: solda A eğimi, sağda D yayı
S_=.36
Al=P([(0,100),(36,0),(60,0),(96,100)]);Al=Al.difference(P([(48-S_*22,100),(48,100-22),(48+S_*22,100)])).difference(P([(48,34),(48+S_*30*.62,34+30),(48-S_*30*.62,34+30)]))
dd=U([box(40,0,82,100),cir(82,50).buffer(50,96)]);dd=dd.difference(P([(30,-1),(68,0),(104,100),(30,101)]))
adb=[Al,dd]
# 2 kayan yarım daireler
yar=[cir(47,42).buffer(42,96).intersection(box(0,-9,47,200)),cir(53,58).buffer(42,96).intersection(box(53,-9,200,200))]
# 3 bağ: iç içe iki halka
def hk(x,y): 
    q=box(x+14,y+14,x+48,y+48).buffer(14,64);return q.difference(box(x+17,y+17,x+45,y+45).buffer(2,16))
h1,h2=hk(0,0),hk(38,38)
z1=box(38,38,62,50) 
bag1=h1.difference(h2.buffer(4.5,join_style=2).intersection(box(47,30,70,56)));bag2=h2.difference(h1.buffer(4.5,join_style=2).intersection(box(30,47,56,70)))
# 4 yükselen
yuk=[P([(x+S_*hh,100-hh),(x+S_*hh+23,100-hh),(x+23,100),(x,100)]) for x,hh in ((0,42),(30,71),(60,100))]
# 5 çember kapı
cem=cir(50,50).buffer(50,96).difference(cir(50,50).buffer(29,96)).difference(box(41,60,59,120));kp=U([cir(50,46).buffer(14.5,64),box(41+4.5,50,59-4.5,100)])
# 6 üç parça altıgen
hx=lambda r:[(50+r*math.sin(math.radians(60*i)),50-r*math.cos(math.radians(60*i))) for i in range(6)]
v=hx(52);uc=[]
for i in (0,2,4):
    q=P([v[i],v[(i+1)%6],v[(i+2)%6],(50,50)]).buffer(-2.6,join_style=2)
    ic=P(hx(20));uc.append(q.difference(ic))
uc.append(P(hx(13)))
I=[("A","AD blok","Solda A'nın eğimi, sağda D'nin yayı. Tek gövde.",adb),("B","Kayan yarımlar","Birbirini tamamlayan iki yarım daire.",yar),("C","Yükselen","A'nın eğiminde üç blok, giderek büyüyor.",yuk),("D","Çember","Halka, kapı ve anahtar deliği tek işarette.",[cem,kp]),("E","Üç kanat","Çekirdeğin çevresinde üç koruma parçası.",uc)]
h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;font:400 22px P;color:{R};background:#dfe5f0;padding:28px;display:grid;grid-auto-rows:max-content;gap:20px}}.c{{background:#fff;border-radius:8px;overflow:hidden}}.c p{{padding:22px 32px 0;color:#4c5a78}}.c p b{{font-size:26px;font-weight:600;margin-right:12px;color:{R}}}.a{{height:206px;display:flex;align-items:center;justify-content:center;gap:40px}}.g{{display:grid;grid-template-columns:1fr 1fr}}.g>div{{height:130px;display:flex;gap:22px;align-items:center;justify-content:center}}.t{{display:grid;place-items:center;border-radius:23%;background:{R}}}</style>"""
for n,t,m,G in I:
    tl=lambda z:f'<span class="t" style="width:{z}px;height:{z}px">{im(G,z*.54,"#fff",0)}</span>'
    h+=f'<div class="c"><p><b>{n}. {t}</b>{m}</p><div class="a">{im(G,122,R,0)}{yz(88,R,3)}</div><div class="g"><div style="background:{R}">{im(G,54,"#fff",0)}{yz(39,"#fff",1.7)}</div><div style="background:#f3f6fb">{tl(92)}{tl(58)}{tl(34)}{im(G,24,R,0)}</div></div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();gg=x.new_page(viewport={"width":1080,"height":900});gg.set_content(h);gg.wait_for_timeout(400);gg.screenshot(path="ikonlar-kurumsal-2.png",full_page=True);x.close()

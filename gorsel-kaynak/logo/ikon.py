import math
src=open("sora.py").read();exec(src[:src.index("def a(k,v,z)")])
from shapely.affinity import translate as T,scale as SC
from shapely.geometry import LineString
from shapely.ops import unary_union as U
bfr=lambda g,w:g.buffer(w,join_style=2,mitre_limit=6)
A,Dh=o7[0],T(o7[3],-o7[3].bounds[0],0)
aw=A.bounds[2]
def kal(k):  # kalkan, k ölçek
    f=lambda t:(math.cos(t),math.sin(t))
    p=[(0,8),(46,-3),(92,8),(92,52)]
    p+=[((1-t)**3*92+3*(1-t)**2*t*92+3*(1-t)*t*t*74+t**3*46,(1-t)**3*52+3*(1-t)**2*t*78+3*(1-t)*t*t*95+t**3*105) for t in [i/20 for i in range(1,21)]]
    p+=[(92-x,y) for x,y in reversed(p[4:-1])]+[(0,52)]
    return P(p)
def rh(cx,cy,w,h): return P([(cx,cy-h),(cx+w,cy),(cx,cy+h),(cx-w,cy)])
K0=kal(1)
c,s=math.cos(math.pi/6),.5;r=52
ust=P([(46,50-r),(46+r*c,50-r*s),(46,50),(46-r*c,50-r*s)])
sol=P([(46-r*c,50-r*s),(46,50),(46,50+r),(46-r*c,50+r*s)]);sag=P([(46+r*c,50-r*s),(46+r*c,50+r*s),(46,50+r),(46,50)])
kup=[g.buffer(-3.2,join_style=2) for g in (ust,sol,sag)]
l=[rh(52,28,52,29),rh(52,50,52,29),rh(52,72,52,29)];kat=[l[0],l[1].difference(bfr(l[0],7)),l[2].difference(bfr(l[1],7)).difference(bfr(l[0],7))]
def zig(x):
    L=[(x+(21 if i%2 else 0),i*25) for i in range(5)];return P(L+[(a+25,b) for a,b in reversed(L)])
I=[("1","A harfi","Yazıdaki A'nın aynısı. En sade ve en tutarlı.",[A]),
("2","AD","A ile D yan yana, D arkadan çıkıyor.",[A,max(T(Dh,aw*.60,0).difference(bfr(A,7)).geoms,key=lambda q:q.area)]),
("3","Kalkan","İki çizgili kalkan, ortasında veri karesi.",[K0.difference(K0.buffer(-15,join_style=2)),box(33,34,59,60)]),
("4","Küp","Üç yüzlü veri bloğu.",kup),
("5","Katman","Üst üste üç katman, sitedeki mimari çizimin özü.",kat),
("6","Orhun AD","Orhun alfabesindeki AD harfi.",[zig(0),zig(34)])]
def im(G,h,c,cz):  # cz: ekranda çizgi kalınlığı
    B=U(G).bounds;k=h/(B[3]-B[1]);w=cz/k
    return f'<svg viewBox="{B[0]:.1f} {B[1]:.1f} {B[2]-B[0]:.1f} {B[3]-B[1]:.1f}" height="{h}" style="display:block;overflow:visible">{pt([g if cz==0 else ger(g,w) for g in G],c)}</svg>'
def yz(h,c,cz): return f'<svg viewBox="0 0 {W7:.1f} 100" height="{h}" style="display:block">{pt([ger(g,cz*100/h) for g in o7],c)}</svg>'
if __name__=="__main__":
    h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;font:400 22px P;color:{R};background:#dfe5f0;padding:28px;display:grid;grid-auto-rows:max-content;gap:20px}}.c{{background:#fff;border-radius:8px;overflow:hidden}}.c p{{padding:22px 32px 0;color:#4c5a78}}.c p b{{font-size:26px;font-weight:600;margin-right:12px;color:{R}}}.a{{height:216px;display:flex;align-items:center;justify-content:center;gap:42px}}.g{{display:grid;grid-template-columns:1fr 1fr}}.g>div{{height:136px;display:flex;gap:22px;align-items:center;justify-content:center}}.t{{display:grid;place-items:center;border-radius:23%;background:{R}}}</style>"""
    for n,t,m,G in I:
        tl=lambda z,cz:f'<span class="t" style="width:{z}px;height:{z}px">{im(G,z*.54,"#fff",cz)}</span>'
        h+=f'<div class="c"><p><b>{n}. {t}</b>{m}</p><div class="a">{im(G,132,R,3.4)}{yz(94,R,3)}</div><div class="g"><div style="background:{R}">{im(G,58,"#fff",2)}{yz(40,"#fff",1.7)}</div><div style="background:#f3f6fb">{tl(96,3)}{tl(60,2.2)}{tl(34,1.6)}{im(G,60,R,2.2)}</div></div></div>'
    with sync_playwright() as p:
        x=p.chromium.launch();g=x.new_page(viewport={"width":1080,"height":900});g.set_content(h);g.wait_for_timeout(400);g.screenshot(path="ikonlar.png",full_page=True);x.close()

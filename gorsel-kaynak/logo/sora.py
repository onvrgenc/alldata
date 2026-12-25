src=open("cerceve.py").read()
exec(src[:src.index("for n,a,m,pk,w,st,ls in O:\n    o,W=")])
from shapely.geometry import box
M="#1f5cff";R="#0b1f4b"
def ger(g,w): return g.difference(g.buffer(-w,join_style=2,mitre_limit=6))
def pt(G,c): return f'<path fill="{c}" fill-rule="evenodd" d="{d(G)}"/>'
o7,W7=yazi("sora",700,"normal",.0);o6,W6=yazi("sora",600,"normal",.01);o8,W8=yazi("sora",800,"normal",.0)
bf=lambda o,w:[g.buffer(-w,join_style=2,mitre_limit=6) for g in o]
def a(k,v,z): return pt([ger(g,3) for g in o6],k),W6
def b(k,v,z): return pt([ger(g,2.6) for g in o8],k)+pt(bf(o8,6.4),v),W8
def c(k,v,z): return pt(o7,z)+pt([ger(g,3) for g in o7],k),W7
def e(k,v,z): return pt([ger(g,3) for g in o7],k)+pt([g.intersection(box(-9,52,999,120)) for g in o7],k),W7
def f(k,v,z): return pt([ger(g,3.2) for g in o7[:3]],k)+pt(o7[3:],k),W7
def s(x,h): p,W=x;return f'<svg viewBox="0 -1 {W:.1f} 102" height="{h*1.02:.0f}" style="display:block">{p}</svg>'
S=[("A","Daraltılmış","Gövde inceldi, harfler sıklaştı. Boşluk azaldı.",a),("B","Çift katman","Dışta çerçeve, içinde mavi çekirdek: koruma ve veri.",b),("C","Açık dolgu","Çerçevenin içi çok açık mavi.",c),("D","Yarı dolu","Alt yarısı dolu, üstü çerçeve.",e),("E","DATA dolu","ALL çerçeve, DATA dolu.",f)]
h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;font:400 22px P;color:{R};background:#dfe5f0;padding:28px;display:grid;grid-auto-rows:max-content;gap:20px}}.c{{background:#fff;border-radius:8px;overflow:hidden}}.c p{{padding:22px 32px 0;color:#4c5a78}}.c p b{{font-size:26px;font-weight:600;margin-right:12px;color:{R}}}.a{{height:210px;display:grid;place-items:center}}.g{{display:grid;grid-template-columns:1fr 1fr 1fr}}.g>div{{height:112px;display:flex;gap:16px;align-items:center;justify-content:center}}.g u{{width:2px;height:36px;background:#9fb0cf}}.g b{{font-size:17px;font-weight:600;letter-spacing:.05em}}</style>"""
for n,t,m,q in S:
    h+=f'<div class="c"><p><b>{n}. {t}</b>{m}</p><div class="a">{s(q(R,M,"#dbe6ff"),118)}</div><div class="g"><div style="background:{R}">{s(q("#fff","#6f9bff","#24407c"),40)}</div><div style="background:#060d1f">{s(q("#fff","#6f9bff","#24407c"),21)}</div><div style="background:#f3f6fb">{s(q(R,M,"#dbe6ff"),22)}<u></u><b>AD FIREWALL</b></div></div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();g=x.new_page(viewport={"width":1080,"height":900});g.set_content(h);g.wait_for_timeout(400);g.screenshot(path="sora-logolar.png",full_page=True);x.close()

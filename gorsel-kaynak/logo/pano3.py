import re
src=open("pano.py").read();exec(src[:src.index("Y=[")])
from yazi import *
N="#0b1f4b"; 
O=[("7","Dolu",set7(),0,"Ağır ve güven veren. Harf uçları A'nın eğimiyle kesilir."),("8","Kesim",set8(),0,"Harflerde ince kesikler. Savunma sanayisi ciddiyeti."),("9","Geniş",set9(),0,"Daha ince ve aralıklı. Banka ve holding havası.")]
def L(st,iki,k,v,w,alt=True,c2="#5a6782"):
    o,x=dizi(st,k,v,iki);H=100
    t="SİBER GÜVENLİK";ek=""
    if alt: H=136;ek=f'<text x="1" y="134" letter-spacing="7.6" font-size="21.5" font-weight="500" fill="{c2}">{t}</text>'
    return f'<svg viewBox="0 0 {x:.1f} {H}" width="{w}" style="display:block">{o}{ek}</svg>'
def mono(st,k,v,s): 
    o,x=dizi(st,k,v,False,"A" );return f'<svg viewBox="0 0 {x:.1f} 100" height="{s}">{o}</svg>'
port="".join('<i></i>' for _ in range(16))
h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}svg text{{font-family:P}}body{{font:400 26px/1.4 P;color:{N};width:1080px}}.b{{padding:44px 56px 52px}}.b h2{{font-size:34px;font-weight:600}}.b p{{color:#4c5a78}}.k{{display:grid;place-items:center;border-radius:6px}}.r{{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}}
.cihaz{{background:linear-gradient(#2a3347,#161d2e);height:110px;border-radius:5px;display:flex;align-items:center;justify-content:space-between;padding:0 24px}}.pt{{display:grid;grid-template-columns:repeat(8,17px);gap:6px 4px}}.pt i{{height:15px;background:#05080f;border:1.5px solid #55617c}}.pn{{color:#c4d0ea;font-size:17px;font-weight:500;letter-spacing:.06em;margin-top:8px}}
.u{{display:flex;align-items:center;justify-content:center;gap:16px;height:110px;background:#fff;border:1px solid #d5ddec;border-radius:5px;font-size:27px;font-weight:600;letter-spacing:.03em}}.u u{{width:2px;height:44px;background:#9fb0cf}}</style>"""
V="#1f5cff";A="#6f9bff"
for i,(n,a,st,iki,m) in enumerate(O):
    h+=f'<div class="b" style="background:{"#fff" if i%2 else "#eef2f9"}"><h2>{n}. {a}</h2><p>{m}</p><div class="k" style="height:300px;background:#fff;margin-top:24px;{"border:1px solid #d5ddec" if i%2 else ""}">{L(st,iki,N,V,760)}</div><div class="r"><div class="k" style="background:{N};height:190px">{L(st,iki,"#fff",A,360,True,"#b7c6e6")}</div><div class="k" style="background:#fff;height:190px;border:1px solid #d5ddec"><div style="display:flex;gap:34px;align-items:center">{L(st,iki,N,V,200,False)}<span class="k" style="width:92px;height:92px;border-radius:21px;background:{N}">{mono(st,"#fff",A,46)}</span></div></div></div><div class="r"><div class="cihaz"><div>{L(st,iki,"#fff",A,170,False)}<div class="pn">AD FIREWALL</div></div><div class="pt">{port}</div></div><div class="u">{L(st,iki,N,V,190,False)}<u></u>AD FIREWALL</div></div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();g=x.new_page(viewport={"width":1080,"height":900});g.set_content(h);g.wait_for_timeout(400);g.screenshot(path="yazi-logolar.png",full_page=True);x.close()

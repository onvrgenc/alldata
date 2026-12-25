import base64,glob
from isaret import *
from playwright.sync_api import sync_playwright
F="/home/claude/alldata/node_modules/@fontsource-variable/ibm-plex-sans/files/"
ff="".join(f"@font-face{{font-family:P;font-weight:100 700;src:url(data:font/woff2;base64,{base64.b64encode(open(glob.glob(F+n)[0],'rb').read()).decode()});unicode-range:{u}}}" for n,u in (("*latin-ext-wght-normal.woff2","U+0100-0130,U+0132-02BA,U+1E00-1E9F"),("*sans-latin-wght-normal.woff2","U+0000-00FF,U+0131,U+2000-206F")))
N,B,A="#0a1530","#1f5cff","#5d8bff"
Y=[("1","AD harfi",ad),("2","Sur",sur),("3","Kapı",anit)]
lk=lambda f,k,v,s: f'<span class="lk" style="font-size:{s}px;color:{k}">{svg(f(k,v),s*1.12)}<b>AllData</b></span>'
T=[("1","Orhun AD harfi",ad,"Orhun alfabesinde \u201cad\u201d okunan harf. Yan yana iki katman."),("2","Sur",sur,"Bugünkü logonun sadeleşmiş hâli. Duvar, kapı, çekirdek."),("3","AD kemeri",anit,"A ile D tek biçimde. Hem harf hem kapı.")]
def panel(f):
    port="".join('<i></i>' for _ in range(16))
    return f'<div class="cihaz"><div class="kulak"></div><span class="cl">{svg(f("#fff",A),40)}<span><b>AllData</b><em>AD Firewall</em></span></span><div class="pt">{port}</div><div class="kulak"></div></div>'
h=f"""<style>{ff}*{{box-sizing:border-box;margin:0}}body{{font:400 26px/1.4 P;color:{N};width:1080px;background:#fff}}.lk{{display:inline-flex;align-items:center;gap:.36em;letter-spacing:-.03em;line-height:1}}.lk b{{font-weight:600}}
.b{{padding:44px 56px 52px}}.b h2{{font-size:38px;font-weight:600;letter-spacing:-.02em}}.b p{{color:#4c5a78}}.r1{{display:grid;grid-template-columns:330px 1fr;gap:24px;margin-top:28px}}.r1>div{{border-radius:14px;display:grid;place-items:center;height:330px}}.r2{{display:grid;grid-template-columns:1fr 330px;gap:24px;margin-top:24px}}
.cihaz{{background:linear-gradient(#2a3347,#161d2e);height:120px;border-radius:7px;display:flex;align-items:center;gap:26px;color:#fff}}.kulak{{width:26px;height:100%;background:#0e1422;border-radius:5px}}.cl{{display:flex;gap:14px;align-items:center;flex:1;letter-spacing:-.02em}}.cl b{{font-size:30px;font-weight:600;display:block;line-height:1.1}}.cl em{{font-style:normal;font-size:19px;color:#b9c6e2}}.pt{{display:grid;grid-template-columns:repeat(8,22px);gap:7px 5px}}.pt i{{height:19px;background:#05080f;border:1.5px solid #55617c;border-radius:2px}}
.ik{{display:flex;gap:22px;align-items:end;justify-content:end}}.ap{{border-radius:23%;display:grid;place-items:center;background:{N}}}.g{{display:grid;grid-template-columns:repeat(3,1fr);gap:42px 20px;margin-top:36px}}.g div{{display:flex;gap:18px;align-items:center;font-size:30px;letter-spacing:-.02em}}.g b{{font-weight:650}}</style>"""
ap=lambda f,s: f'<span class="ap" style="width:{s}px;height:{s}px">{svg(f("#fff",A),s*.58)}</span>'
for i,(n,a,f,m) in enumerate(T):
    h+=f'<div class="b" style="background:{"#fff" if i%2 else "#f2f5fb"}"><h2>{n}. {a}</h2><p>{m}</p><div class="r1"><div style="background:{"#f2f5fb" if i%2 else "#fff"}">{svg(f(N,B),200)}</div><div style="background:{N}">{lk(f,"#fff",A,92)}</div></div><div class="r2">{panel(f)}<div class="ik">{ap(f,120)}{ap(f,72)}{svg(f(N,B),44)}{svg(f(N,B),24)}</div></div></div>'
open("yon.html","w").write(h)
h2=h[:h.index("</style>")+8]+f'<div class="b"><h2>Ürün işaretleri</h2><p>Aynı ızgara, aynı açılar, aynı iki renk. Hangi ana logo seçilirse seçilsin uyar.</p><div class="g">'+"".join(f'<div>{svg(u(N,B),68)}<span><b>AD</b> {k}</span></div>' for k,u in U.items())+f'</div></div><div class="b" style="background:{N};color:#fff"><div class="g" style="margin:0">'+"".join(f'<div>{svg(u("#fff",A),44)}<span><b>AD</b> {k}</span></div>' for k,u in U.items())+'</div></div>'
with sync_playwright() as p:
    x=p.chromium.launch();g=x.new_page(viewport={"width":1080,"height":900})
    for n,k in (("logo-yonleri",h),("urun-isaretleri",h2)): g.set_content(k);g.wait_for_timeout(400);g.screenshot(path=n+".png",full_page=True)
    x.close()

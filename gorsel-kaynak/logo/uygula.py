from marka import *
import marka
from playwright.sync_api import sync_playwright
AR_="/home/claude/alldata/";ff=marka.ff
def kare(z,r,c="#0b1f4b",o=.62,k_="#fff"):
    k=z*o/IW;return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {z} {z}"><rect width="{z}" height="{z}" rx="{r}" fill="{c}"/><g transform="translate({z*(1-o)/2:.2f} {(z-100*k)/2:.2f}) scale({k:.4f})">{pt(IKON,k_)}</g></svg>'
if __name__=="__main__":
    with sync_playwright() as p:
        b=p.chromium.launch()
        def shot(h,w,H,f):
            g=b.new_page(viewport={"width":w,"height":H});g.set_content(h);g.wait_for_timeout(300);g.screenshot(path=f);g.close()
        open(AR_+"app/icon.svg","w").write(kare(64,13,o=.74)+"\n")
        shot(f'<body style="margin:0">{kare(180,0)}',180,180,AR_+"app/apple-icon.png")
        shot(f'<style>{ff}body{{margin:0;width:1200px;height:630px;background:#0b1f4b;color:#fff;font:500 34px P;display:flex;flex-direction:column;justify-content:center;padding-left:110px;box-sizing:border-box}}</style><svg viewBox="0 0 {KW:.1f} {KH}" width="820">{pt(kilit(3.6),"#fff")}</svg><div style="margin-top:60px;color:#c4d1ee">Kurumlar için siber güvenlik platformu</div>',1200,630,AR_+"app/opengraph-image.png")
        b.close()
    open(AR_+"components/Logo.tsx","w").write(f'''/* AD blok ikon ve çerçeve ALLDATA yazısı. Çizim: gorsel-kaynak/logo/marka.py */
const IKON = "{d(IKON)}";
const YAZI = "{d([T(g,IW*IK+AR,(IK*100-100)/2) for g in cer(6)])}";

export default function Logo() {{
  return (
    <svg className="logo" viewBox="0 0 {KW:.1f} {KH:g}" role="img" aria-label="AllData" fill="currentColor" fillRule="evenodd">
      <path d={{IKON}} transform="scale({IK})" /><path d={{YAZI}} />
    </svg>
  );
}}
/* Yalnız ikon */
export function Isaret() {{
  return <svg className="isaret" viewBox="0 0 {IW:.1f} 100" aria-hidden="true" fill="currentColor" fillRule="evenodd"><path d={{IKON}} /></svg>;
}}
''')

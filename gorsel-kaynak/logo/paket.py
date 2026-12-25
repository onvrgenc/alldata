from uygula import *
import os,shutil,cairosvg
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
K="/home/claude/logo/AllData-Logo";shutil.rmtree(K,ignore_errors=True)
R_={"lacivert":"#0b1f4b","beyaz":"#ffffff","siyah":"#000000"}
_f=TTFont(glob.glob("node_modules/@fontsource/sora/files/sora-latin-600-normal.woff2")[0]);_g=_f.getGlyphSet();_c=_f.getBestCmap();CP=_f["OS/2"].sCapHeight
def metin(s,h,ls=.05):
    k=h/CP;x=0;o=""
    for ch in s:
        n=_c[ord(ch)];p=SVGPathPen(_g,ntos=lambda v:f"{v:.2f}".rstrip("0").rstrip("."));_g[n].draw(TransformPen(p,(k,0,0,-k,x,h)));o+=p.getCommands();x+=_g[n].width*k+ls*h
    return o,x-ls*h
def svgy(ic,W,H): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.2f} {H:.2f}" width="{W:.0f}" height="{H:.0f}">{ic}</svg>\n'
def yaz(yol_,ic,W,H,en=(3000,)):
    os.makedirs(os.path.dirname(yol_),exist_ok=True);s=svgy(ic,W,H);open(yol_+".svg","w").write(s)
    for e in en: cairosvg.svg2png(bytestring=s.encode(),write_to=yol_+(".png" if len(en)==1 else f"-{e}.png"),output_width=e)
YB={"standart":3.4,"kucuk":6}
def dikey(w,c):
    k=2.5;h=100*k;return pt([AT(g,[k,0,0,k,(YW-IW*k)/2,0]) for g in IKON],c)+pt([T(g,0,h+62) for g in cer(w)],c),YW,h+162
URUN=["WAF","DNS","DDoS","Firewall","VPN","SD-WAN","Switch","Wi-Fi","NAC","Center","Scanner","SIEM"]
def urun(u,c,w=4.6):
    m,x=metin("AD "+u.upper() if u not in("DDoS","Wi-Fi") else "AD "+u,58,.06);a=KW+46
    return pt(kilit(w),c)+f'<rect x="{a:.1f}" y="14" width="4" height="108" fill="{c}" opacity=".45"/><path transform="translate({a+50:.1f} 39)" d="{m}" fill="{c}"/>',a+50+x,136
def kisa(u,c):
    m,x=metin(u,74,.01);return pt(IKON,c)+f'<path transform="translate({IW+30:.1f} 26)" d="{m}" fill="{c}"/>',IW+30+x,100
if __name__=="__main__":
    for r,c in R_.items():
        for b_,w in YB.items():
            yaz(f"{K}/1-Ana-logo/alldata-logo-{r}-{b_}",pt(kilit(w),c),KW,KH);yaz(f"{K}/3-Yazi/alldata-yazi-{r}-{b_}",pt(cer(w),c),YW,100)
        yaz(f"{K}/2-Dikey-logo/alldata-dikey-{r}",*dikey(3.4,c),en=(2000,));yaz(f"{K}/4-Ikon/alldata-ikon-{r}",pt(IKON,c),IW,100,en=(1500,))
    for a,rx in (("kare",0),("yuvarlak-kose",225)):
        s=kare(1024,rx);os.makedirs(K+"/5-Uygulama-simgesi",exist_ok=True);open(f"{K}/5-Uygulama-simgesi/simge-{a}.svg","w").write(s)
        for z in (1024,512,192): cairosvg.svg2png(bytestring=s.encode(),write_to=f"{K}/5-Uygulama-simgesi/simge-{a}-{z}.png",output_width=z)
    shutil.copy(AR_+"app/icon.svg",K+"/5-Uygulama-simgesi/sekme-simgesi.svg");cairosvg.svg2png(url=AR_+"app/icon.svg",write_to=K+"/5-Uygulama-simgesi/sekme-simgesi-32.png",output_width=32)
    for u in URUN:
        n=u.lower()
        for r in ("lacivert","beyaz"):
            yaz(f"{K}/6-Urunler/{r}/ad-{n}-uzun",*urun(u,R_[r]),en=(2400,));yaz(f"{K}/6-Urunler/{r}/ad-{n}-kisa",*kisa(u,R_[r]),en=(1200,))
    N="#0b1f4b";V=lambda t,h,ek="":(lambda i,W,H:f'<svg viewBox="0 0 {W:.1f} {H:.1f}" height="{h}" style="display:block;{ek}">{i}</svg>')(*t)
    ana=lambda c,w=3.4:(pt(kilit(w),c),KW,KH)
    def S(n,t,ic): return f'<section><h1>{t}</h1>{ic}<footer><span>AllData marka kılavuzu</span><span>{n}</span></footer></section>'
    tablo=lambda r:"<table>"+"".join("<tr>"+"".join(f"<{'th' if not i else 'td'}>{x}</{'th' if not i else 'td'}>" for i,x in enumerate(q))+"</tr>" for q in r)+"</table>"
    bos=f'<div style="position:relative;display:inline-block;padding:14mm;border:.3mm dashed #7f93bd">{V(ana(N),"14mm")}<i style="position:absolute;left:0;top:0;width:14mm;height:14mm;background:#dfe8ff"></i><i style="position:absolute;right:0;bottom:0;width:14mm;height:14mm;background:#dfe8ff"></i></div>'
    h=f"""<!doctype html><html lang="tr"><meta charset="utf-8"><title>AllData marka kılavuzu</title><style>{ff}@page{{size:297mm 210mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font:400 11pt/1.5 P;color:{N};-webkit-print-color-adjust:exact}}section{{width:297mm;height:210mm;padding:18mm 22mm 14mm;page-break-after:always;display:flex;flex-direction:column;position:relative}}section:last-child{{page-break-after:auto}}h1{{font-size:23pt;font-weight:600;letter-spacing:-.02em;margin-bottom:9mm}}h2{{font-size:12.5pt;font-weight:600;margin-bottom:2mm}}p{{max-width:120mm}}footer{{margin-top:auto;display:flex;justify-content:space-between;font-size:9pt;color:#5a6782;border-top:.2mm solid #c3cde0;padding-top:3mm}}.i{{display:grid;grid-template-columns:1fr 1fr;gap:12mm}}.k{{display:grid;place-items:center;height:46mm;border:.2mm solid #c3cde0}}table{{border-collapse:collapse;width:100%;font-size:10.5pt}}th,td{{text-align:left;padding:2.6mm 3mm;border-bottom:.2mm solid #c3cde0;vertical-align:top}}th{{font-weight:600;width:48mm}}.r{{display:grid;grid-template-columns:repeat(4,1fr);gap:7mm}}.r div{{height:42mm;padding:4mm;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;font-size:9.6pt;line-height:1.45}}.u{{display:grid;grid-template-columns:1fr 1fr;gap:9.4mm 14mm;align-items:center}}</style>
<section style="background:{N};color:#fff;justify-content:center">{V(ana("#fff"),"34mm")}<div style="margin-top:20mm;font-size:17pt;color:#c4d1ee">Marka kılavuzu</div></section>
{S(2,"Logo",f'<div class="i"><div><div class="k">{V(ana(N),"15mm")}</div><h2 style="margin-top:4mm">Ana logo</h2><p>Her yerde ilk tercih budur.</p></div><div><div class="k" style="background:{N}">{V(ana("#fff"),"15mm")}</div><h2 style="margin-top:4mm">Koyu zeminde</h2><p>Logo bütünüyle beyaz kullanılır.</p></div><div><div class="k">{V(dikey(3.4,N),"30mm")}</div><h2 style="margin-top:4mm">Dikey</h2><p>Afiş, stant ve kare alanlar için.</p></div><div><div class="k"><div style="display:flex;gap:9mm;align-items:end">{V((pt(IKON,N),IW,100),"22mm")}<span style="width:20mm">{kare(100,22)}</span><span style="width:10mm">{kare(100,22)}</span></div></div><h2 style="margin-top:4mm">İkon</h2><p>AllData adının zaten geçtiği yerde tek başına kullanılır.</p></div></div>')}
{S(3,"Boşluk ve boyut",f'<div class="i"><div>{bos}<h2 style="margin-top:6mm">Boş alan</h2><p>Logonun dört yanında en az ikon yüksekliği kadar boşluk bırakılır. Dar yerlerde bu ölçü yarıya inebilir.</p></div><div>{tablo([("Boy","Dosya"),("20 mm veya 80 piksel üstü","Standart. İnce çerçeve."),("20 mm veya 80 piksel altı","Küçük. Çerçevesi kalınlaştırılmıştır."),("5 mm veya 20 piksel altı","Yalnızca ikon.")])}<p style="margin-top:3mm;color:#5a6782">Ölçüler logonun yüksekliğidir.</p><div style="margin-top:9mm;display:flex;gap:14mm;align-items:center">{V(ana(N),"9mm")}{V(ana(N,6),"6mm")}</div></div></div>')}
{S(4,"Renk",f'<div class="r"><div style="background:#0b1f4b"><b>Lacivert</b>#0B1F4B<br>RGB 11, 31, 75</div><div style="background:#1f5cff"><b>Kobalt</b>#1F5CFF<br>RGB 31, 92, 255</div><div style="background:#060d1f"><b>Gece</b>#060D1F<br>RGB 6, 13, 31</div><div style="background:#f2f5fb;color:{N};border:.2mm solid #c3cde0"><b>Buz</b>#F2F5FB<br>RGB 242, 245, 251</div></div><div class="i" style="margin-top:12mm"><div><h2>Logo rengi</h2><p>Logo yalnızca lacivert, beyaz veya siyah olur. Kobalt düğme ve vurgu rengidir, logoda kullanılmaz.</p></div><div><h2>Baskı</h2><p>Kurumsal baskıda Pantone karşılığı matbaadan renk örneğiyle seçilmelidir. Ekran renkleri baskıda birebir çıkmaz.</p></div></div>')}
{S(5,"Ürünler",f'<div class="u">{V(urun("Firewall",N),"11mm")}{V(kisa("Firewall",N),"12mm")}{V(urun("Switch",N),"11mm")}{V(kisa("Switch",N),"12mm")}{V(urun("Center",N),"11mm")}{V(kisa("Center",N),"12mm")}</div><div class="i" style="margin-top:14mm"><div><h2>Uzun</h2><p>Broşür, teklif ve sunumlarda kullanılır.</p></div><div><h2>Kısa</h2><p>Cihaz üstü ve uygulama içinde kullanılır. İkon AD diye okunur, yanına yalnızca ürünün adı gelir.</p></div></div>')}
{S(6,"Yapılmaması gerekenler",f'<div class="r" style="grid-template-columns:repeat(3,1fr)">'+"".join(f'<figure style="margin:0"><div class="k" style="height:40mm;padding:0;background:{bg};color:inherit;display:grid;justify-content:center">{x}</div><figcaption style="margin-top:3mm">{t}</figcaption></figure>' for x,t,bg in ((V(ana(N),"11mm","transform:scaleX(1.12) scaleY(.6)"),"Oranını bozmayın.","#fff"),(V(ana("#d9480f"),"11mm"),"Rengini değiştirmeyin.","#fff"),(V(ana(N),"11mm","transform:rotate(-9deg)"),"Eğmeyin, döndürmeyin.","#fff"),(V(ana(N),"11mm"),"Koyu zeminde lacivert kullanmayın.","#24345c"),(V(ana(N),"11mm","filter:drop-shadow(1mm 1.2mm .8mm #0008)"),"Gölge ve efekt eklemeyin.","#fff"),('<span style="font:700 25pt Arial;color:#0b1f4b">AllData</span>',"Başka yazı tipiyle yazmayın.","#fff")))+'</div>')}"""
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page();g.set_content(h);g.wait_for_timeout(400);g.pdf(path=K+"/AllData-Marka-Kilavuzu.pdf",prefer_css_page_size=True,print_background=True);b.close()
    open(K+"/OKU-BENI.txt","w").write("""ALLDATA LOGO PAKETI

SVG dosyalari her boyda bozulmaz. Matbaa, web ve tasarim icin bunlari verin.
PNG dosyalari saydam zeminlidir. Word, PowerPoint ve sosyal medya icindir.

Logo buyukse "standart", kucukse "kucuk" yazan dosyayi kullanin.
Koyu zeminde "beyaz", acik zeminde "lacivert" olani secin.

Ayrintilar: AllData-Marka-Kilavuzu.pdf

Yazi, SIL Open Font License ile dagitilan Sora fontundan uyarlanmistir. Ticari kullanima uygundur.
""")

"""AllData marka çizimi: AD blok ikon ve çerçeve ALLDATA yazısı (Sora, SIL OFL). Birim: harf yüksekliği 100."""
import json
KS=open("ikon3.py").read()
exec(KS[:KS.index("# 2 kayan")])
IKON=adb;IW,IH=unary_union(adb).bounds[2],100
HARF=[]
for g in o7:
    b=g.bounds;HARF.append(AT(g,[1,0,0,100/(b[3]-b[1]),0,-b[1]*100/(b[3]-b[1])]))
YW=HARF[-1].bounds[2]
cer=lambda w:[ger(g,w) for g in HARF]
IK=1.36;AR=44   # ikonun yazıya oranı ve ara boşluk
def kilit(w):   # yatay logo: ikon + yazı
    k=IK;return [AT(g,[k,0,0,k,0,0]) for g in IKON]+[T(g,IW*k+AR,(k*100-100)/2) for g in (cer(w) if w else HARF)]
KW,KH=IW*IK+AR+YW,IK*100
def halka(G): 
    r=[]
    for g in G:
        for q in ([g] if g.geom_type=="Polygon" else g.geoms):
            if q.area>.5: r.append([list(map(lambda p:[round(p[0],3),round(p[1],3)],c.simplify(.04).coords[:-1])) for c in [q.exterior,*q.interiors]])
    return r
if __name__=="__main__":
    json.dump(dict(ikon=halka(IKON),yazi=halka(cer(6.5)),iw=IW,yw=YW),open("/home/claude/render/marka.json","w"))
    print(round(IW,1),round(YW,1),round(KW,1),KH)

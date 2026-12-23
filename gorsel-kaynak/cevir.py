from PIL import Image
import os
import numpy as np
D="/home/claude/render/";O="/home/claude/alldata/public/urun/";B={}
for a in ["aile","firewall","switch","center","sdwan","wifi","waf","dns","ddos","vpn","nac","scanner","siem"]:
    y=D+f"tam_{a}.png" if os.path.exists(D+f"tam_{a}.png") else D+f"son_{a}.png" if os.path.exists(D+f"son_{a}.png") else D+(f"{a}.png" if os.path.exists(D+f"{a}.png") else "ddos.png")
    m=Image.open(y).convert("RGBA").resize((1600,900));k=m.crop((0,40,1600,860))
    w,h=k.size;yy,xx=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(xx,w-1-xx)/110,np.minimum(yy,h-1-yy)/90).clip(0,1);d=d*d*(3-2*d)
    r=np.array(k);golge=r[...,:3].max(2)<26;al=r[...,3].astype(float);r[...,3]=np.where((al<250),al*d,al).astype("uint8");k=Image.fromarray(r)
    k.save(O+a+".webp",quality=88,method=6);B[a]=k.size;print(a,"son" if "son_" in y else "TASLAK",os.path.getsize(O+a+".webp")//1024,"KB")
open("/home/claude/alldata/lib/foto.ts","w").write("/* Görsel boyutları: genişlik, yükseklik */\nexport const FOTO: Record<string, [number, number]> = {\n"+"".join(f"  {k}: [{v[0]}, {v[1]}],\n" for k,v in B.items())+"};\n")

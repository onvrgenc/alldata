import cv2,numpy as np,json
P=json.load(open("kose.json"));f=lambda sx,sy:next(p[2:] for p in P if (p[0]>0)==sx and (p[1]>0)==sy)
H=np.float32([f(False,True),f(True,True),f(True,False),f(False,False)])
for a in ["waf","dns","ddos","vpn","nac","scanner","siem"]:
    m=cv2.imread(f"son_{a}.png",-1).astype(np.float32);e=cv2.imread(f"ekran/{a}.png").astype(np.float32);h,w=e.shape[:2];k=4
    T=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),H*k)
    b=cv2.resize(cv2.warpPerspective(e,T,(1600*k,900*k),flags=cv2.INTER_AREA),(1600,900),interpolation=cv2.INTER_AREA)
    q=cv2.resize(cv2.warpPerspective(np.full((h,w),255,np.float32),T,(1600*k,900*k)),(1600,900),interpolation=cv2.INTER_AREA)[...,None]/255
    g=np.linspace(1.0,.93,900)[:,None,None]  # hafif ışık düşüşü
    r=m.copy();r[...,:3]=m[...,:3]*(1-q)+(b*g*.97+2)*q;r[...,3]=np.maximum(m[...,3],q[...,0]*255);cv2.imwrite(f"tam_{a}.png",r.clip(0,255).astype(np.uint8))

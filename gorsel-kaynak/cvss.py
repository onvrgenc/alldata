import math
def up(x): i=round(x*100000); return i/100000 if i%10000==0 else (math.floor(i/10000)+1)/10
def cvss(v):
    m=dict(p.split(":") for p in v.split("/"));s=m["S"]=="C"
    iss=1-math.prod(1-{"H":.56,"L":.22,"N":0}[m[k]] for k in "CIA")
    imp=7.52*(iss-.029)-3.25*(iss-.02)**15 if s else 6.42*iss
    pr={"N":.85,"L":.68 if s else .62,"H":.5 if s else .27}[m["PR"]]
    ex=8.22*{"N":.85,"A":.62,"L":.55,"P":.2}[m["AV"]]*{"L":.77,"H":.44}[m["AC"]]*pr*{"N":.85,"R":.62}[m["UI"]]
    return 0 if imp<=0 else up(min((1.08 if s else 1)*(imp+ex),10))

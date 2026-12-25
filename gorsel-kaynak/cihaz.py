import bpy,math,sys
from mathutils import Vector
C=bpy.context
def temiz():
    bpy.ops.wm.read_factory_settings(use_empty=True)
MAT={}
def mat(ad,renk,metal=0,puru=.5,isik=0,kat=0):
    if ad in MAT:return MAT[ad]
    m=bpy.data.materials.new(ad);m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value=(*renk,1);b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=puru
    if kat:b.inputs["Coat Weight"].default_value=kat;b.inputs["Coat Roughness"].default_value=.12
    if isik:b.inputs["Emission Color"].default_value=(*renk,1);b.inputs["Emission Strength"].default_value=isik
    if ad in("govde","acik","beyaz"): # ince boya dokusu
        nt=m.node_tree;n=nt.nodes.new("ShaderNodeTexNoise");n.inputs["Scale"].default_value=260;u=nt.nodes.new("ShaderNodeBump");u.inputs["Strength"].default_value=.045;u.inputs["Distance"].default_value=.004
        tc=nt.nodes.new("ShaderNodeTexCoord");nt.links.new(tc.outputs["Object"],n.inputs["Vector"]);nt.links.new(n.outputs[0],u.inputs["Height"]);nt.links.new(u.outputs[0],b.inputs["Normal"])
    MAT[ad]=m;return m
def malz():
    MAT.clear()
    mat("govde",(.022,.027,.038),.55,.42);mat("on",(.010,.013,.020),.2,.38,kat=.25);mat("kobalt",(.0,.045,.85),0,.38,kat=.3)
    mat("celik",(.62,.64,.68),1,.27);mat("koyu",(.004,.004,.005),0,.6);mat("plastik",(.03,.032,.038),0,.45);mat("altin",(.95,.62,.2),1,.25)
    mat("yesil",(.05,1,.32),0,.3,7);mat("mavi",(.05,.28,1),0,.3,9);mat("sari",(1,.45,.03),0,.3,6);mat("yazi",(.82,.86,.93),0,.4,.25);mat("beyaz",(.93,.94,.96),0,.42,kat=.15);mat("gri",(.25,.28,.34),0,.5);mat("ekran",(.002,.004,.012),0,.08,kat=1)
def kutu(x,y,z,w,d,h,m,pah=0,seg=3,ebeveyn=None):
    """x,y,z merkez"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=C.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(mat_(m))
    if pah:
        b=o.modifiers.new("b","BEVEL");b.width=pah;b.segments=seg;b.harden_normals=True;b.limit_method="ANGLE"
        for p in o.data.polygons:p.use_smooth=True
    return o
def mat_(m):return MAT[m]
def silindir(x,y,z,r,h,m,yon="y",v=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=(x,y,z));o=C.object
    if yon=="y":o.rotation_euler=(math.pi/2,0,0)
    if yon=="x":o.rotation_euler=(0,math.pi/2,0)
    o.data.materials.append(mat_(m));return o
FONT=None
def yazi(s,x,y,z,b,m="yazi",hiza="LEFT",rot=(math.pi/2,0,0),kal=.0015):
    global FONT
    try:FONT.name
    except Exception:FONT=bpy.data.fonts.load("/home/claude/render/plex.ttf")
    c=bpy.data.curves.new("t","FONT");c.body=s;c.font=FONT;c.size=b;c.extrude=kal;c.align_x=hiza;c.align_y="CENTER"
    o=bpy.data.objects.new("t",c);C.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=rot;c.materials.append(mat_(m));return o
import json
MRK=json.load(open("/home/claude/render/marka.json"))
def marka(tur,x,y,z,h,m="yazi",yatay=False,orta=False,kal=.0015):
    """tur: ikon ya da yazi. Sol orta noktadan (orta=True ise merkezden) h yüksekliğinde çizer."""
    c=bpy.data.curves.new("m","CURVE");c.dimensions="2D";c.fill_mode="BOTH";c.extrude=kal;k=h/100
    en=MRK["iw" if tur=="ikon" else "yw"]*k
    for q in MRK[tur]:
        for r in q:
            sp=c.splines.new("POLY");sp.points.add(len(r)-1);sp.use_cyclic_u=True
            for p,(a,b) in zip(sp.points,r):p.co=(a*k-(en/2 if orta else 0),h/2-b*k,0,1)
    o=bpy.data.objects.new("m",c);C.collection.objects.link(o);o.location=(x,y,z)
    if not yatay:o.rotation_euler=(math.pi/2,0,0)
    c.materials.append(mat_(m));return o
def logo(x,y,z,b,yatay=False,kal=.006,renk="yazi"):
    return [marka("ikon",x,y,z+(.004 if yatay else 0),b*.74,renk,yatay,True)]
KOPYA={}
def kopya(anahtar,yap,x,y,z):
    """ortak mesh ile hızlı çoğaltma: yap() orijinde nesneler üretir"""
    if anahtar not in KOPYA:
        KOPYA[anahtar]=[(o,o.location.copy()) for o in yap()]
        for o,_ in KOPYA[anahtar]:o.location=o.location+Vector((x,y,z))
        return
    for o,l in KOPYA[anahtar]:
        n=o.copy();n.location=l+Vector((x,y,z));C.collection.objects.link(n)
def rj45(ters=False,led="yesil"):
    s=-1 if ters else 1;w,h,t,dr=.152,.128,.010,.046
    O=[kutu(0,.0205,0,w-t,.003,h-t,"koyu"),kutu(0,.0185,s*(h/2-.040),w-.045,.003,.045,"plastik")]
    O+=[kutu(0,0,s*(h/2-t/2),w,dr,t,"celik"),kutu(-w/2+t/2,0,0,t,dr,h,"celik"),kutu(w/2-t/2,0,0,t,dr,h,"celik"),kutu(0,0,-s*(h/2-t/2),w,dr,t,"celik")]
    O+=[kutu(-w/2+.026,.004,-s*(h/2-.020),.036,dr-.008,.024,"plastik"),kutu(w/2-.026,.004,-s*(h/2-.020),.036,dr-.008,.024,"plastik")]
    O+=[kutu(-.042+i*.012,.012,s*(h/2-.036),.0055,.012,.034,"altin") for i in range(8)]
    O+=[kutu(-.05,.016,s*(h/2+.013),.026,.006,.011,led),kutu(.05,.016,s*(h/2+.013),.026,.006,.011,"yesil")]
    return O
def sfp():
    w,h,t,dr=.155,.105,.010,.050
    return [kutu(0,.0205,0,w-t,.003,h-t,"koyu"),kutu(0,.016,.004,w-.04,.008,.030,"plastik"),kutu(0,0,h/2-t/2,w,dr,t,"celik"),kutu(0,0,-h/2+t/2,w,dr,t,"celik"),kutu(-w/2+t/2,0,0,t,dr,h,"celik"),kutu(w/2-t/2,0,0,t,dr,h,"celik"),kutu(0,-.004,-h/2+.016,.05,.04,.012,"celik")]
def izgara(x0,x1,z0,z1,y,ad=.058,r=.019):
    nx=int((x1-x0)/ad);nz=int((z1-z0)/(ad*.87))+1
    for j in range(nz):
        for i in range(nx):kopya("del",lambda:[silindir(0,0,0,r,.012,"koyu",v=12)],x0+ad/2+i*ad+(ad/2 if j%2 else 0),y,z0+j*ad*.87)
def govde1u(W,H,DP,renk="govde",kulak=True):
    kutu(0,DP/2,H/2,W,DP,H,renk,.018);kutu(0,-.022,H/2,W-.03,.05,H-.03,"on",.012)
    if kulak:
        for s in(-1,1):
            kutu(s*(W/2+.12),-.012,H/2,.26,.03,H-.01,renk,.008)
            for z in(H*.24,H*.76):kutu(s*(W/2+.13),-.029,z,.11,.004,.055,"koyu",.02)
    # üst yüzde havalandırma yarıkları
    for i in range(16):
        for s in(-1,1):kopya("yarik",lambda:[kutu(0,0,0,.022,.52,.004,"koyu",.009)],s*(W/2-.35-i*.055),DP-.62,H+.0005)
Y=-.049
def firewall(ox=0,oy=0,oz=0):
    a=set(bpy.data.objects);W,H=4.4,.44;govde1u(W,H,3.1)
    kutu(-W/2+.045,Y,H/2,.05,.008,H-.05,"kobalt",.003)
    logo(-1.93,Y-.002,.255,.19);marka("yazi",-1.80,Y-.002,.258,0.0855);yazi("AD Firewall",-2.02,Y-.002,.095,.078)
    kutu(-.93,Y-.003,.22,.50,.012,.25,"ekran",.012)
    yazi("Durum: normal",-1.15,Y-.0105,.275,.044,"mavi");yazi("Durdurulan tehdit 12.480",-1.15,Y-.0105,.215,.030,"mavi");kutu(-.93,Y-.0105,.155,.42,.002,.008,"mavi")
    izgara(-.62,-.30,.09,.36,Y+.002)
    for i in range(8):
        kopya("rjA",lambda:rj45(False),-.15+i*.166,Y-.0205,.305);kopya("rjB",lambda:rj45(True),-.15+i*.166,Y-.0205,.130)
        if i%2==0:yazi(str(i*2+1),-.15+i*.166+.083,Y-.002,.218,.026,hiza="CENTER")
    for i in range(4):
        kopya("sfp",sfp,1.32+i*.17,Y-.0205,.295);kopya("sfp",sfp,1.32+i*.17,Y-.0205,.145)
    yazi("SFP+",1.24,Y-.002,.395,.030);yazi("USB",1.985,Y-.002,.395,.026)
    kutu(2.03,Y,.300,.07,.01,.030,"koyu");kutu(2.03,Y-.002,.245,.07,.01,.030,"koyu")
    silindir(2.03,Y-.004,.125,.040,.014,"celik");silindir(2.03,Y-.012,.125,.017,.006,"mavi")
    return tasi(a,ox,oy,oz)
def switch(ox=0,oy=0,oz=0):
    a=set(bpy.data.objects);W,H=4.4,.44;govde1u(W,H,2.7)
    kutu(-W/2+.045,Y,H/2,.05,.008,H-.05,"kobalt",.003)
    logo(-1.98,Y-.002,.27,.155);marka("yazi",-1.885,Y-.002,.272,0.054);yazi("AD Switch",-2.05,Y-.002,.115,.070)
    for i in range(3):kutu(-1.44,Y-.001,.17+i*.05,.018,.006,.018,["yesil","yesil","mavi"][i])
    izgara(-1.36,-1.02,.09,.36,Y+.002)
    for g in range(2):
        for i in range(6):
            x=-.84+g*1.03+i*.163;n=g*6+i
            sl="sari" if n in(4,9) else "yesil"
            kopya("sa"+sl,lambda sl=sl:rj45(False,sl),x,Y-.0205,.305);kopya("sb",lambda:rj45(True),x,Y-.0205,.130)
            yazi(str(n*2+1),x,Y-.002,.218,.024,hiza="CENTER")
    yazi("SFP+",1.29,Y-.002,.395,.030)
    for i in range(4):
        kopya("sfp",sfp,1.37+i*.17,Y-.0205,.295);kopya("sfp",sfp,1.37+i*.17,Y-.0205,.145)
    kutu(2.07,Y,.29,.07,.01,.030,"koyu");kutu(2.07,Y-.002,.19,.018,.006,.018,"mavi")
    return tasi(a,ox,oy,oz)
def tasi(once,ox,oy,oz):
    n=[o for o in bpy.data.objects if o not in once]
    if ox or oy or oz:
        for o in n:o.location+=Vector((ox,oy,oz))
    KOPYA.clear();return n
def sunucu(ox=0,oy=0,oz=0):
    a=set(bpy.data.objects);W,H=4.4,.88;govde1u(W,H,3.6)
    kutu(-W/2+.045,Y,H/2,.05,.008,H-.05,"kobalt",.003)
    logo(-1.88,Y-.002,.60,.27);marka("yazi",-1.71,Y-.002,.603,0.1);yazi("AD Center",-2.01,Y-.002,.30,.115)
    kutu(-1.02,Y-.003,.44,.02,.006,.7,"gri")
    def disk():
        O=[kutu(0,0,0,.66,.05,.185,"govde",.012),kutu(-.27,-.028,0,.07,.012,.15,"plastik",.01),kutu(-.27,-.036,0,.022,.004,.09,"kobalt")]
        O+=[kutu(-.17+i*.036,-.026,0,.014,.004,.12,"koyu",.005) for i in range(11)]
        return O+[kutu(.285,-.028,.045,.018,.005,.018,"mavi"),kutu(.285,-.028,-.03,.018,.005,.018,"yesil")]
    for i in range(4):
        for j in range(4):kopya("disk",disk,-.60+i*.70,Y-.02,.145+j*.198)
    silindir(2.05,Y-.004,.66,.05,.014,"celik");silindir(2.05,Y-.012,.66,.022,.006,"mavi")
    for z in(.42,.34):kutu(2.05,Y,z,.075,.01,.032,"koyu")
    return tasi(a,ox,oy,oz)
def ap(ox=0,oy=0,oz=0):
    a=set(bpy.data.objects)
    # döndürme profili
    P=[(0,.300),(.45,.296),(.80,.278),(.98,.245),(1.06,.19),(1.075,.12),(1.05,.06),(.98,.02),(.90,0),(0,0)]
    me=bpy.data.meshes.new("ap");N=160;v=[];f=[]
    for r,z in P[1:-1]:
        for i in range(N):t=2*math.pi*i/N;v.append((r*math.cos(t),r*math.sin(t),z))
    k=len(P)-2
    for j in range(k-1):
        for i in range(N):f.append((j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N))
    v+=[(0,0,.300),(0,0,0)]
    for i in range(N):f.append((len(v)-2,i,(i+1)%N));f.append((len(v)-1,(k-1)*N+(i+1)%N,(k-1)*N+i))
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new("ap",me);C.collection.objects.link(o);me.materials.append(mat_("beyaz"))
    for p in me.polygons:p.use_smooth=True
    s=o.modifiers.new("s","SUBSURF");s.levels=1;s.render_levels=2
    bpy.ops.mesh.primitive_torus_add(major_radius=.60,minor_radius=.0085,major_segments=160,minor_segments=10,location=(0,0,.2925));C.object.data.materials.append(mat_("mavi"));C.object.scale=(1,1,.7)
    logo(0,0,.301,.30,True,.008,"gri")
    yazi("AD Wi-Fi",0,-.80,.279,.075,"gri","CENTER",(.13,0,0),.001)
    return tasi(a,ox,oy,oz)
def sube(ox=0,oy=0,oz=0):
    a=set(bpy.data.objects);W,H,DP=2.5,.40,1.7
    kutu(0,DP/2,H/2+.03,W,DP,H,"govde",.05,5);kutu(0,-.004,H/2+.03,W-.12,.05,H-.09,"on",.02)
    yy=-.031
    logo(-1.05,yy,.29,.135);marka("yazi",-.955,yy,.292,0.0581);yazi("AD SD-WAN",-1.115,yy,.165,.062)
    for i in range(4):kutu(-.42+i*.06,yy-.001,.165,.022,.006,.022,["yesil","yesil","mavi","yesil"][i])
    for i in range(6):kopya("rs",lambda:rj45(False),-.02+i*.175+(.07 if i>1 else 0),yy-.0205,.225)
    yazi("WAN",-.085,yy-.001,.125,.036);yazi("LAN",.335,yy-.001,.125,.036)
    for i in range(18):kopya("ys",lambda:[kutu(0,0,0,.03,.75,.004,"koyu",.012)],-.85+i*.1,1.0,H+.0305)
    for s in(-1,1):
        silindir(s*1.0,DP+.05,.30,.055,.14,"plastik");o=silindir(s*1.0,DP+.12,.74,.050,.82,"plastik","z",32);b=o.modifiers.new("b","BEVEL");b.width=.02;b.segments=4;silindir(s*1.0,DP+.12,.30,.07,.12,"plastik","z",32)
        for p in o.data.polygons:p.use_smooth=True
    for x in(-1,1):
        for yk in(.2,1.5):silindir(x,yk,.015,.09,.03,"koyu","z")
    logo(0,.42,H+.031,.26,True,.004,"gri")
    return tasi(a,ox,oy,oz)
def isik(ad,yer,hedef,boy,guc,renk=(1,1,1),boy2=None):
    d=bpy.data.lights.new(ad,"AREA");d.energy=guc;d.color=renk;d.shape="RECTANGLE";d.size=boy;d.size_y=boy2 or boy;o=bpy.data.objects.new(ad,d);C.collection.objects.link(o);o.location=yer
    o.rotation_euler=(Vector(hedef)-Vector(yer)).to_track_quat("-Z","Y").to_euler();return o
def sahne(kam,hedef,mm,cik,gen,yuk,orn=96,golge=True,studyo=1.0,zemin=None):
    s=C.scene;s.render.engine="CYCLES";s.cycles.samples=orn;s.cycles.use_denoising=True;s.cycles.denoiser="OPENIMAGEDENOISE";s.cycles.max_bounces=4;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.06
    s.render.resolution_x=gen;s.render.resolution_y=yuk;s.render.film_transparent=True;s.view_settings.view_transform="AgX";s.view_settings.look="AgX - Punchy"
    w=bpy.data.worlds.new("w");s.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.05,.07,.12,1);w.node_tree.nodes["Background"].inputs[1].default_value=.55*studyo
    if golge:
        bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,0));p=C.object
        if zemin:p.data.materials.append(mat_(zemin))
        else:p.is_shadow_catcher=True
    isik("ana",(-3.2,-4.5,5.2),(0,0,.2),4,430*studyo,(1,.98,.95),2);isik("dolgu",(4.8,-4.2,2.2),(0,0,.2),3,170*studyo,(.78,.87,1),2);isik("on",(0,-6.5,1.0),(0,0,.25),6,120*studyo,(1,1,1),1)
    isik("kenar",(3.6,5.6,3.4),(0,1.5,.3),4,620*studyo,(.32,.52,1),1);isik("ust",(-1,2.2,5.6),(0,1.6,0),5,330*studyo,(.9,.95,1),1.4)
    c=bpy.data.cameras.new("k");c.lens=mm;o=bpy.data.objects.new("k",c);C.collection.objects.link(o);o.location=kam;o.rotation_euler=(Vector(hedef)-Vector(kam)).to_track_quat("-Z","Y").to_euler();s.camera=o
    c.dof.use_dof=False
    s.render.image_settings.file_format="PNG";s.render.image_settings.color_mode="RGBA";s.render.filepath=cik;bpy.ops.render.render(write_still=True)
def aile():
    sunucu(.25,.55,0);firewall(.25,.55,.90);switch(.25,.55,1.36)
    for o in sube(2.75,-1.75,0):pass
    n=ap(0,0,0);e=bpy.data.objects.new("e",None);C.collection.objects.link(e)
    for o in n:o.parent=e
    e.rotation_euler=(math.radians(74),0,math.radians(-20));e.location=(-2.95,-.85,1.06)
AYAR={"aile":(aile,(-.6,-14.2,3.7),(.0,-.1,.90),53),"firewall":(firewall,(-3.0,-8.6,3.0),(.0,.75,.16),62),"switch":(switch,(2.7,-8.7,2.7),(.05,.7,.18),62),"center":(sunucu,(-3.3,-9.2,3.5),(0,.9,.34),60),"wifi":(ap,(-1.0,-4.6,3.3),(0,.02,.10),58),"sdwan":(sube,(-2.4,-6.6,2.7),(0,.6,.46),58)}
if __name__=="__main__":
    ad=sys.argv[1];ol=float(sys.argv[2]);orn=int(sys.argv[3]);temiz();malz();f,k,h,mm=AYAR[ad];f()
    sahne(k,h,mm,f"/home/claude/render/{ad}.png",int(1600*ol),int(900*ol),orn,studyo=1.45 if ad=='wifi' else 1.15)

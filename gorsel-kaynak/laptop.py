import sys;sys.argv=[sys.argv[0]]+sys.argv[1:]
from cihaz import *
import cihaz
def laptop(ad):
    a=1.6 # ekran en/boy
    W,D=3.0,2.06
    # gövde
    kutu(0,0,.055,W,D,.085,"celikmat",.035,5);kutu(0,.10,.0985,W-.26,.98,.004,"koyu",.02)
    T="1234567890-=" ; 
    for r in range(5):
        n=[14,14,13,12,9][r];gen=(W-.32)/n
        for i in range(n):
            w=gen-.022
            kopya(f"k{n}",lambda w=w:[kutu(0,0,0,w,.155,.022,"tus",.012,2)],-(W-.32)/2+gen*(i+.5),.50-r*.182-.02,.106)
    kutu(0,-.70,.0985,1.05,.52,.003,"iz",.02)
    # kapak
    e=bpy.data.objects.new("m",None);C.collection.objects.link(e)
    once=set(bpy.data.objects);h=W/a+.02
    kutu(0,.022,h/2,W,.045,h,"celikmat",.03,5);kutu(0,-.003,h/2,W-.03,.006,h-.03,"ekran",.03)
    sw=W-.13;sh=sw/a
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-.0072,h/2+.012),rotation=(math.pi/2,0,0));o=C.object;o.scale=(sw,sh,1)
    m=bpy.data.materials.new("img");m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    im=nt.nodes.new("ShaderNodeTexImage");im.image=bpy.data.images.load(f"/home/claude/render/ekran/{ad}.png");em=nt.nodes.new("ShaderNodeEmission");em.inputs["Strength"].default_value=2.7
    gl=nt.nodes.new("ShaderNodeBsdfGlossy");gl.inputs["Roughness"].default_value=.08;mx=nt.nodes.new("ShaderNodeMixShader");mx.inputs[0].default_value=.018;ou=nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(im.outputs[0],em.inputs[0]);nt.links.new(em.outputs[0],mx.inputs[1]);nt.links.new(gl.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0]);o.data.materials.append(m)
    for q in [x for x in bpy.data.objects if x not in once]:q.parent=e
    e.location=(0,D/2-.03,.075);e.rotation_euler=(math.radians(-17),0,0)
    silindir(0,D/2-.03,.085,.035,W-.5,"koyu","x")
if __name__=="__main__":
    ad=sys.argv[1];ol=float(sys.argv[2]);orn=int(sys.argv[3]);temiz();malz();cihaz.mat("celikmat",(.30,.32,.36),.85,.36);cihaz.mat("tus",(.012,.013,.016),0,.5);cihaz.mat("iz",(.22,.24,.28),.7,.3)
    laptop(ad);sahne((-1.9,-7.0,2.7),(.0,.35,.78),47,f"/home/claude/render/{ad}.png",int(1600*ol),int(900*ol),orn,studyo=.8)
    # arayüz renkleri bozulmasın

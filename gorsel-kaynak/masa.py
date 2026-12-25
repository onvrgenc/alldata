import bpy,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def mat(n,c,r=.6,img=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=r
    if img:
        t=m.node_tree.nodes.new("ShaderNodeTexImage");t.image=bpy.data.images.load(img);t.interpolation="Cubic";m.node_tree.links.new(t.outputs[0],b.inputs["Base Color"])
    return m
K=mat("kagit",(.82,.82,.8))
def yaprak(img,x,y,z,a,kiv=0,n=1):
    W,H=2.1,2.97
    for j in range(n):
        me=bpy.data.meshes.new("y");N=24;V=[];F=[];U=[]
        for i in range(N+1):
            for k in range(N+1):
                u,v=i/N,k/N;V.append(((u-.5)*W,(v-.5)*H,kiv*(max(0,u-.55)**2)*(1-v*.55)))
        for i in range(N):
            for k in range(N): F.append((i*(N+1)+k,(i+1)*(N+1)+k,(i+1)*(N+1)+k+1,i*(N+1)+k+1))
        me.from_pydata(V,[],F);uv=me.uv_layers.new()
        for l in me.loops:
            i,k=divmod(l.vertex_index,N+1);uv.data[l.index].uv=(i/N,k/N)
        for p in me.polygons:p.use_smooth=True
        me.materials.append(mat("s",(1,1,1),.55,img) if j==n-1 else K)
        o=bpy.data.objects.new("y",me);S.collection.objects.link(o);o.location=(x+math.sin(j*7)*.006,y+math.cos(j*5)*.006,z+j*.0055);o.rotation_euler[2]=math.radians(a+math.sin(j*3)*.25)
        sd=o.modifiers.new("k","SOLIDIFY");sd.thickness=.0035
D="/home/claude/rapor/"
yaprak(D+"s-4.png",1.62,.35,.004,-13,.0,3)
yaprak(D+"s-5.png",.98,-.02,.03,-4.5,.0,5)
yaprak(D+"s-1.png",-.98,.02,.004,6,.16,14)
bpy.ops.mesh.primitive_plane_add(size=60);g=bpy.context.object;g.data.materials.append(mat("masa",(.79,.835,.92),.7))
def isik(t,l,e,b,h=(0,0,0)):
    L=bpy.data.lights.new("l",t);L.energy=e;L.size=b;o=bpy.data.objects.new("l",L);S.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(h)-Vector(l)).to_track_quat("-Z","Y").to_euler()
isik("AREA",(-5,4.5,6),620,3.2);isik("AREA",(5,-3,7),150,6)
w=bpy.data.worlds.new("w");S.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.86,.9,1,1);w.node_tree.nodes["Background"].inputs[1].default_value=.42
c=bpy.data.cameras.new("k");c.lens=60;k=bpy.data.objects.new("k",c);S.collection.objects.link(k);k.location=(-.5,-5.6,5.9);k.rotation_euler=(Vector((.3,-.02,0))-k.location).to_track_quat("-Z","Y").to_euler();S.camera=k
R=S.render;R.engine="CYCLES";S.cycles.samples=72;S.cycles.use_denoising=True;S.cycles.adaptive_threshold=.04;S.cycles.max_bounces=5;R.resolution_x=1600;R.resolution_y=1200;S.view_settings.view_transform="Standard";S.view_settings.exposure=-.1;R.filepath=D+"masa.png"
bpy.ops.render.render(write_still=True)

from laptop import *
from bpy_extras.object_utils import world_to_camera_view as w2c
temiz();malz();cihaz.mat("celikmat",(.3,.32,.36),.85,.36);cihaz.mat("tus",(.01,.01,.01));cihaz.mat("iz",(.2,.2,.2))
laptop("waf");o=[x for x in bpy.data.objects if x.type=="MESH" and x.data.materials and x.data.materials[0].name.startswith("img")][0]
c=bpy.data.cameras.new("k");c.lens=47;k=bpy.data.objects.new("k",c);C.collection.objects.link(k);k.location=(-1.9,-7.0,2.7);k.rotation_euler=(Vector((.0,.35,.78))-Vector(k.location)).to_track_quat("-Z","Y").to_euler();C.scene.camera=k
C.scene.render.resolution_x=1600;C.scene.render.resolution_y=900;C.view_layer.update()
P=[]
for v in o.data.vertices:
    q=w2c(C.scene,k,o.matrix_world@v.co);P.append((v.co.x,v.co.y,q.x*1600,(1-q.y)*900))
import json;json.dump(P,open("kose.json","w"));print(P)

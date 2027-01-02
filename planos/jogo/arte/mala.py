import bpy,math,random,time,sys
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def mat(name,c1,c2,scale=6,rough=.5,metal=0,bump=.15,detail=8,edge=None,stretch=(1,1,1)):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=detail;no.inputs['Distortion'].default_value=.6
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.68
    l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],no.inputs['Vector']);l.new(no.outputs[0],r.inputs[0])
    out=r.outputs[0]
    if edge:
        bv=n.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=.05;bv.samples=8
        g=n.new('ShaderNodeNewGeometry');d=n.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT'
        l.new(bv.outputs[0],d.inputs[0]);l.new(g.outputs['Normal'],d.inputs[1])
        r2=n.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.86;r2.color_ramp.elements[0].color=(1,1,1,1);r2.color_ramp.elements[1].position=.985;r2.color_ramp.elements[1].color=(0,0,0,1)
        l.new(d.outputs['Value'],r2.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(r2.outputs[0],mu.inputs[0]);l.new(no.outputs[0],mu.inputs[1]);mu.use_clamp=True
        mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(mu.outputs[0],mx.inputs[0]);l.new(out,mx.inputs[6]);mx.inputs[7].default_value=(*edge,1);out=mx.outputs[2]
    l.new(out,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    n2=n.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=scale*9;n2.inputs['Detail'].default_value=4;l.new(mp.outputs[0],n2.inputs['Vector'])
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.02;l.new(n2.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
    return m
couro=mat('couro',(.30,.035,.018),(.55,.10,.04),3,.42,0,.35,edge=(.75,.36,.16))
tira=mat('tira',(.10,.035,.012),(.22,.085,.03),5,.5,0,.4,edge=(.5,.28,.12))
latao=mat('latao',(.45,.24,.06),(.85,.55,.18),7,.28,1,.1,edge=(1,.8,.4))
madeira=mat('madeira',(.045,.012,.016),(.17,.05,.04),3,.33,0,.25,stretch=(.35,4,4))
azul=mat('azul',(.008,.085,.08),(.02,.17,.15),2,.16,0,.04,edge=(.12,.35,.3))
papel=mat('papel',(.62,.48,.30),(.88,.76,.55),5,.85,0,.1)
pv=mat('pv',(.5,.03,.02),(.72,.09,.04),6,.8);pa=mat('pa',(.02,.09,.2),(.05,.2,.34),6,.8);linha=mat('linha',(.7,.5,.3),(.9,.7,.45),9,.8)
def cube(loc,dim,m,bev=.03,rot=(0,0,0),seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;bpy.ops.object.shade_smooth()
    o.data.materials.append(m);return o
def cyl(loc,r,d,m,rot=(0,0,0),bev=.006):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=48);o=bpy.context.object
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
W,D,H=3.0,.95,1.95;F=-D/2
corpo=cube((0,.13,H/2+.03),(W,D*.7,H),couro,.13,seg=8); tampa=cube((0,-.33,H/2+.03),(W,D*.29,H),couro,.13,seg=8)
F=-.33-D*.29/2
cube((0,-.19,H/2+.03),(W+.025,.035,H+.025),latao,.012)
for x in(-.85,.85):
    cube((x,F-.008,H/2+.03),(.25,.035,H-.1),tira,.012);cube((x,0,H+.045),(.25,.95,.035),tira,.012)
    for s in(-1,1):
        for k in range(15): cube((x+s*.1,F-.03,.2+k*.115),(.009,.008,.06),linha,.002)
    cube((x,F-.04,1.38),(.36,.045,.30),latao,.02);cube((x,F-.055,1.38),(.23,.05,.17),tira,.008);cyl((x,F-.095,1.38),.02,.2,latao,(math.pi/2*0,math.pi/2,0))
    for z in(1.0,.85,.7): cyl((x,F-.028,z),.018,.01,madeira,(math.pi/2,0,0),.002)
for sx in(-1,1):
    for z in(.13,H-.07):
        cube((sx*(W/2-.13),F-.005,z),(.32,.05,.30),latao,.02)
        for dx,dz in((-.09,-.08),(.09,-.08),(-.09,.08),(.09,.08)): cyl((sx*(W/2-.13)+dx,F-.035,z+dz),.02,.02,latao,(math.pi/2,0,0))
# alca
cu=bpy.data.curves.new('al','CURVE');cu.dimensions='3D';cu.bevel_depth=.065;cu.bevel_resolution=8;sp=cu.splines.new('BEZIER');pts=[(-.42,0,H+.05),(-.34,0,H+.27),(.34,0,H+.27),(.42,0,H+.05)];sp.bezier_points.add(3)
for p,c in zip(sp.bezier_points,pts): p.co=c;p.handle_left_type=p.handle_right_type='AUTO'
o=bpy.data.objects.new('al',cu);S.collection.objects.link(o);cu.materials.append(tira)
for s in(-1,1): cube((s*.42,0,H+.07),(.17,.2,.1),latao,.02)
# fechadura
cube((0,F-.03,1.52),(.34,.05,.38),latao,.03);cyl((0,F-.06,1.56),.045,.03,madeira,(math.pi/2,0,0));cube((0,F-.062,1.49),(.03,.02,.1),madeira,.004)
def rot_plane(loc,dim,m,r): return cube(loc,(dim[0],.008,dim[1]),m,.003,(0,r,0),2)
def txt(s,loc,size,m,r=0,font=None):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.001
    if font:c.font=bpy.data.fonts.load(font)
    o=bpy.data.objects.new('t',c);o.location=loc;o.rotation_euler=(math.pi/2,-r,0);c.materials.append(m);S.collection.objects.link(o)
import glob
fs=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)];fn=next((f for f in fs if 'Serif' in f and 'Bold' in f),fs[0] if fs else None)
rot_plane((-.27,F-.006,.72),(.72,.5),papel,.12);rot_plane((-.27,F-.012,.79),(.66,.12),pv,.12)
txt('SERRA VELHA',(-.27,F-.02,.79),.083,papel,-.12,fn);txt('Nº 07',(-.29,F-.02,.62),.17,pa,-.12,fn)
c=cyl((.33,F-.006,.55),.27,.01,pa,(math.pi/2,0,0),.002);cyl((.33,F-.011,.55),.225,.01,papel,(math.pi/2,0,0),.002);txt('SALINAS',(.33,F-.02,.55),.095,pv,.15,fn)
# etiqueta pendurada
lb=cube((.62,F-.12,1.72),(.34,.012,.5),papel,.01,(.05,.16,0));txt('?',(.62,F-.14,1.70),.3,pv,-.16,fn)
# cenario
for i in range(3): cube((0,-1.35+i*.9,-.09),(12,.88,.18),madeira,.02)
cube((0,-1.85,-.22),(12,.12,.42),latao,.03)
for i in range(-8,9):
    for j in range(7): cube((i*.78,2.4,.2+j*.78),(.755,.12,.755),azul,.035)
# lampiao
cyl((2.35,.3,.08),.3,.16,latao,bev=.04);cyl((2.35,.3,1.12),.24,.12,latao,bev=.04);cyl((2.35,.3,1.27),.13,.2,latao,bev=.03)
g=bpy.data.materials.new('v');g.use_nodes=True;b=g.node_tree.nodes['Principled BSDF'];b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=.05;b.inputs['Base Color'].default_value=(1,.9,.7,1)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.27,location=(2.35,.3,.6),segments=48,ring_count=24);o=bpy.context.object;o.scale=(1,1,1.55);bpy.ops.object.shade_smooth();o.data.materials.append(g);o.visible_shadow=False
f=bpy.data.materials.new('f');f.use_nodes=True;b=f.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.42,.09,1);b.inputs['Emission Strength'].default_value=30
bpy.ops.mesh.primitive_uv_sphere_add(radius=.07,location=(2.35,.3,.52));o=bpy.context.object;o.scale=(1,1,2.3);bpy.ops.object.shade_smooth();o.data.materials.append(f)
def luz(t,loc,e,c,size,alvo=(0,0,1)):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=c
    if t=='AREA':d.size=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d);o.location=loc;S.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
luz('POINT',(2.35,.1,.75),110,(1,.55,.2),.16);luz('AREA',(-3.5,-3.6,4.8),330,(1,.72,.45),1.6);luz('AREA',(-4,1.8,3),190,(.2,.65,.75),1.5);luz('AREA',(3,-5,2),40,(.9,.3,.35),3)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.05,.07,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
cd=bpy.data.cameras.new('c');cd.lens=62;co=bpy.data.objects.new('c',cd);co.location=(-1.1,-8.6,2.7);S.collection.objects.link(co);S.camera=co
from mathutils import Vector
co.rotation_euler=(Vector((.35,0,1.05))-co.location).to_track_quat('-Z','Y').to_euler();cd.dof.use_dof=True;cd.dof.focus_distance=8.4;cd.dof.aperture_fstop=1.4
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=70;S.cycles.use_denoising=True;S.render.resolution_x=1100;S.render.resolution_y=760;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35
S.render.filepath='/tmp/claude-0/s/083717926521/scratchpad/bl/mala.png';t=time.time();bpy.ops.render.render(write_still=True);print('segundos',time.time()-t)

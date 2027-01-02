"""Ferramentas comuns dos renders do jogo (Blender/bpy). Tudo é feito por script, sem material de terceiros."""
import bpy, math, random, os, json, time
from mathutils import Vector, Matrix
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, 'render'); os.makedirs(SAIDA, exist_ok=True)
FD = os.path.join(AQUI, '..', 'node_modules', '@fontsource')
FONTES = {'placa': FD + '/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff',
          'texto': FD + '/alegreya/files/alegreya-latin-700-normal.woff',
          'fina': FD + '/alegreya/files/alegreya-latin-400-normal.woff',
          'mao': FD + '/caveat/files/caveat-latin-700-normal.woff'}
_f = {}
def fonte(n):
    if n not in _f: _f[n] = bpy.data.fonts.load(FONTES[n])
    return _f[n]

def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True); _f.clear(); random.seed(4)
    return bpy.context.scene

def mat(name, c1, c2, scale=6, rough=.5, metal=0, bump=.15, detail=8, edge=None, stretch=(1, 1, 1), manchas=None, brilho=0, coat=0):
    """Ruído de duas cores + quina gasta + relevo. manchas=[((x,y,z),raio,cor,nitidez)] pinta por posição no mundo."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = detail; no.inputs['Distortion'].default_value = .6
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = (*c1, 1); e[1].color = (*c2, 1); e[0].position = .35; e[1].position = .68
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); l.new(no.outputs[0], r.inputs[0]); out = r.outputs[0]
    def mix(fac, a, cor):
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(fac, mx.inputs[0]); l.new(a, mx.inputs[6]); mx.inputs[7].default_value = (*cor, 1); return mx.outputs[2]
    if edge:
        bv = n.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value = .05; bv.samples = 6
        g = n.new('ShaderNodeNewGeometry'); d = n.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
        l.new(bv.outputs[0], d.inputs[0]); l.new(g.outputs['Normal'], d.inputs[1])
        r2 = n.new('ShaderNodeValToRGB'); q = r2.color_ramp.elements; q[0].position = .86; q[0].color = (1, 1, 1, 1); q[1].position = .985; q[1].color = (0, 0, 0, 1)
        l.new(d.outputs['Value'], r2.inputs[0]); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.use_clamp = True
        l.new(r2.outputs[0], mu.inputs[0]); l.new(no.outputs[0], mu.inputs[1]); out = mix(mu.outputs[0], out, edge)
    for (p, raio, cor, nit) in (manchas or []):
        g = n.new('ShaderNodeNewGeometry'); d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = p; l.new(g.outputs['Position'], d.inputs[0])
        nn = n.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value = 3.2 / raio; nn.inputs['Detail'].default_value = 5; l.new(g.outputs['Position'], nn.inputs['Vector'])
        a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = raio * 1.1; a.inputs[2].default_value = -raio * .55; l.new(nn.outputs[0], a.inputs[0])
        s = n.new('ShaderNodeMath'); s.operation = 'ADD'; l.new(d.outputs['Value'], s.inputs[0]); l.new(a.outputs[0], s.inputs[1])
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = raio * nit; mr.inputs['From Max'].default_value = raio; mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = 0
        l.new(s.outputs[0], mr.inputs[0]); out = mix(mr.outputs[0], out, cor)
    l.new(out, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if brilho: l.new(out, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = brilho
    if bump:
        n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = scale * 9; n2.inputs['Detail'].default_value = 4; l.new(mp.outputs[0], n2.inputs['Vector'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02; l.new(n2.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m

def vidro(cor=(1, 1, 1), rough=.02):
    g = bpy.data.materials.new('vidro'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*cor, 1); return g
def luzm(cor, forca):
    g = bpy.data.materials.new('luz'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (*cor, 1); b.inputs['Emission Strength'].default_value = forca; b.inputs['Base Color'].default_value = (*cor, 1); return g

class M:  # paleta: criada a cada cena
    def __init__(s):
        s.latao = mat('latao', (.45, .24, .06), (.85, .55, .18), 7, .28, 1, .1, edge=(1, .8, .4))
        s.latao_velho = mat('latao_velho', (.20, .12, .05), (.5, .32, .13), 6, .42, 1, .25, edge=(.8, .6, .3))
        s.cromo = mat('cromo', (.55, .56, .55), (.78, .78, .75), 6, .22, 1, .05, edge=(1, 1, 1))
        s.madeira = mat('madeira', (.05, .014, .012), (.20, .065, .035), 3, .33, 0, .25, stretch=(.35, 4, 4), edge=(.42, .2, .1))
        s.madeira_v = mat('madeira_v', (.07, .022, .012), (.27, .10, .045), 3, .3, 0, .22, stretch=(4, 4, .35), edge=(.5, .27, .13), coat=.4)
        s.papel = mat('papel', (.62, .48, .30), (.88, .76, .55), 5, .85, 0, .1)
        s.preto = mat('preto', (.012, .012, .014), (.035, .033, .036), 8, .5, 0, .3, edge=(.2, .17, .14))
        s.tinta = mat('tinta', (.02, .015, .012), (.05, .035, .03), 8, .7, 0, 0)
        s.escuro = mat('escuro', (.004, .003, .003), (.01, .008, .007), 8, .8, 0, 0)
        s.vinho = mat('vinho', (.22, .012, .018), (.42, .035, .035), 4, .5, 0, .2, edge=(.7, .25, .18))
        s.azul = mat('azul', (.012, .06, .14), (.035, .16, .28), 5, .4, 0, .1, edge=(.3, .5, .6))

def _fim(o, m, bev, seg=4, liso=True):
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'
    if liso: bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o
def cubo(loc, dim, m, bev=.03, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.dimensions = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return _fim(o, m, bev, seg, bool(bev))
def cil(loc, r, d, m, rot=(0, 0, 0), bev=.006, v=56, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, vertices=v)
    return _fim(bpy.context.object, m, bev, 3)
def esf(loc, r, m, esc=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24, rotation=rot); o = bpy.context.object; o.scale = esc; return _fim(o, m, 0)
def toro(loc, R, r, m, rot=(0, 0, 0), esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=72, minor_segments=20); o = bpy.context.object; o.scale = esc; return _fim(o, m, 0)
def tubo(pts, r, m, fecha=False, raios=None, res=6):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = fecha
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
        if raios: p.radius = raios[i]
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def risco(pts, r, m):
    c = bpy.data.curves.new('r', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 2; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = .35 if i in (0, len(pts) - 1) else random.uniform(.7, 1.25)
    o = bpy.data.objects.new('r', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def forma(pts, prof, m, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), bev=.02, curvo=False):
    """Contorno 2D preenchido e com espessura (no plano XZ, virado para -Y)."""
    c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = prof / 2; c.bevel_depth = bev; c.bevel_resolution = 3
    if curvo:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts): p.co = (q[0], q[1], 0); p.handle_left_type = p.handle_right_type = 'AUTO' if len(q) < 3 else 'VECTOR'
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
    s.use_cyclic_u = True; o = bpy.data.objects.new('f', c); o.location = loc; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def torno(perfil, m, loc=(0, 0, 0), n=96, fn=None, sub=1):
    """Superfície de revolução. perfil=[(r,z)]; fn(r,z,ang) devolve r deformado."""
    vs, fs = [], []
    for (r, z) in perfil:
        for k in range(n):
            a = 2 * math.pi * k / n; q = fn(r, z, a) if fn else r; vs.append((q * math.cos(a), q * math.sin(a), z))
    for i in range(len(perfil) - 1):
        for k in range(n): fs.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    me = bpy.data.meshes.new('torno'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('torno', me); o.location = loc; bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    me.materials.append(m); return o
def txt(s, loc, tam, m, fnt='texto', costas=False, ang=0, rot=None, ext=.002, al='CENTER'):
    c = bpy.data.curves.new('x', 'FONT'); c.body = s; c.size = tam; c.align_x = al; c.align_y = 'CENTER'; c.extrude = ext; c.font = fonte(fnt)
    o = bpy.data.objects.new('x', c); o.location = loc
    if rot is None:
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = (Matrix.Rotation(math.pi if costas else 0, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(ang, 4, 'Z')).to_quaternion()
    else: o.rotation_euler = rot
    c.materials.append(m); bpy.context.scene.collection.objects.link(o); return o
def grupo(objs, loc=(0, 0, 0), rot=(0, 0, 0), esc=1):
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = rot; e.scale = (esc,) * 3; return e
def novos(fn):
    antes = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in antes]

def luz(t, loc, e, c, tam, alvo=(0, 0, 0), pai=None):
    d = bpy.data.lights.new('l', t); d.energy = e; d.color = c
    if t == 'AREA': d.size = tam
    elif t != 'SUN': d.shadow_soft_size = tam
    o = bpy.data.objects.new('l', d); o.location = loc; bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if pai: o.parent = pai
    return o
def mundo(cor=(.03, .05, .07), f=.6):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (*cor, 1); w.node_tree.nodes['Background'].inputs[1].default_value = f
def config(w, h, amostras=56, exp=.35, alfa=True, threads=0):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = amostras; S.cycles.use_denoising = True
    S.cycles.use_adaptive_sampling = True; S.cycles.max_bounces = 6; S.render.film_transparent = alfa
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.image_settings.color_mode = 'RGBA' if alfa else 'RGB'
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = exp
def render(nome):
    S = bpy.context.scene; S.render.filepath = os.path.join(SAIDA, nome + '.png'); t = time.time(); bpy.ops.render.render(write_still=True); print('FEITO', nome, round(time.time() - t, 1), flush=True)

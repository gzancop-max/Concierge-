"""Os três cartões de final. Uso: python3 finais.py [fica|viaja|mercado ...] [--rapido] [--so=h|v]
Cada cena é um cenário inteiro, com os objetos do próprio jogo; sai deitada (1600x900) e em pé (900x1200)."""
import sys
from cena import *
import numpy as np, escultura as E, objetos as O

# As peças básicas de base.py usam bpy.ops, que reavalia a cena a cada chamada: em cenário cheio fica lento demais. Aqui, as mesmas peças sem bpy.ops.
import bmesh, base
def _peca(bm, loc, rot, m, bev, seg, liso):
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [liso] * len(me.polygons)); o = bpy.data.objects.new('p', me); o.location = loc; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'
    if m: me.materials.append(m)
    return o
def cubo(loc, dim, m, bev=.03, rot=(0, 0, 0), seg=4): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=dim, verts=bm.verts); return _peca(bm, loc, rot, m, bev, seg, bool(bev))
def cil(loc, r, d, m, rot=(0, 0, 0), bev=.006, v=56, r2=None): bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=v, radius1=r, radius2=r if r2 is None else r2, depth=d); return _peca(bm, loc, rot, m, bev, 3, True)
def esf(loc, r, m, esc=(1, 1, 1), rot=(0, 0, 0)): n = (48, 24) if r > .03 else (14, 8); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n[0], v_segments=n[1], radius=r); o = _peca(bm, loc, rot, m, 0, 3, True); o.scale = esc; return o
def toro(loc, R, r, m, rot=(0, 0, 0), esc=(1, 1, 1)):
    A, B = 72, 20; vs = [((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)) for a in [2 * PI * i / A for i in range(A)] for b in [2 * PI * j / B for j in range(B)]]; fs = [(i * B + j, (i + 1) % A * B + j, (i + 1) % A * B + (j + 1) % B, i * B + (j + 1) % B) for i in range(A) for j in range(B)]
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.materials.append(m); o = bpy.data.objects.new('t', me); o.location = loc; o.rotation_euler = rot; o.scale = esc; bpy.context.scene.collection.objects.link(o); return o
for _m in (base, O, E, sys.modules['cena']):
    for _f in (cubo, cil, esf, toro): setattr(_m, _f.__name__, _f)

def bota(fn, var, loc, rot=(0, 0, 0), esc=1, P=None): random.seed(4); return grupo(O.novos(lambda: fn(P, var)), loc, rot, esc)
def ceu(paradas, y=60, z0=-6, z1=16, forca=1):
    """Céu pintado: paradas = [(altura 0..1, cor)]."""
    m = bpy.data.materials.new('ceu'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); em = n.new('ShaderNodeEmission'); tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); o = n.new('ShaderNodeOutputMaterial'); no = n.new('ShaderNodeTexNoise'); mp = n.new('ShaderNodeMapping'); a = n.new('ShaderNodeMath')
    e = r.color_ramp.elements; e[0].position, e[0].color = paradas[0][0], (*paradas[0][1], 1); e[1].position, e[1].color = paradas[-1][0], (*paradas[-1][1], 1)
    for p, c in paradas[1:-1]: k = e.new(p); k.color = (*c, 1)
    mp.inputs['Scale'].default_value = (5, 1, 22); no.inputs['Scale'].default_value = 1.1; no.inputs['Detail'].default_value = 5; a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .10; l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); l.new(no.outputs[0], a.inputs[0]); l.new(tc.outputs['Generated'], se.inputs[0]); l.new(se.outputs[2], a.inputs[2])
    l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], em.inputs[0]); em.inputs[1].default_value = forca; l.new(em.outputs[0], o.inputs[0]); bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, (z0 + z1) / 2)); q_ = bpy.context.object; q_.scale = (170, .1, z1 - z0); q_.data.materials.append(m)
def morro(y, z, amp, b, c, brilho=.8, f=0): pts = [(-80, -14)] + [(x, z + amp * math.sin(x * b + y + f) + amp * .45 * math.sin(x * b * 2.7 + 1 + f)) for x in range(-80, 81)] + [(80, -14)]; forma(pts, .1, mat('mo', c, tuple(k * 1.25 for k in c), .4, 1, 0, 0, brilho=brilho), (0, y, 0), bev=0)
def halo(loc, r, cor, forca):
    """Clarão macio em volta de uma luz: disco virado para nós que some na borda."""
    m = bpy.data.materials.new('halo'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); e = n.new('ShaderNodeEmission'); a = n.new('ShaderNodeAddShader'); g = n.new('ShaderNodeTexGradient'); g.gradient_type = 'QUADRATIC_SPHERE'; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = forca
    mp.inputs['Scale'].default_value = (1 / r,) * 3; l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], g.inputs[0]); l.new(g.outputs[1], mu.inputs[0]); l.new(mu.outputs[0], e.inputs[1]); e.inputs[0].default_value = (*cor, 1); l.new(t.outputs[0], a.inputs[0]); l.new(e.outputs[0], a.inputs[1]); l.new(a.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new('h'); me.from_pydata([(r * math.cos(k * PI / 24), 0, r * math.sin(k * PI / 24)) for k in range(48)], [], [tuple(range(48))]); me.materials.append(m); q_ = bpy.data.objects.new('h', me); q_.location = loc; bpy.context.scene.collection.objects.link(q_); q_.visible_shadow = False; q_.visible_diffuse = False; q_.visible_glossy = False
def etiq(P, texto, loc, tam=.2, rz=0, ang=.1):
    """Etiqueta de preço pendurada num barbante."""
    def f(): w = max(1.5, .62 * len(texto) + .5); forma([(-w / 2, -.5), (w / 2, -.5), (w / 2, .30), (w / 2 - .25, .55), (-w / 2 + .25, .55), (-w / 2, .30)], .03, mat('et', (.80, .72, .55), (.95, .90, .74), 5, .8, 0, .05, brilho=.10), bev=.015); txt(texto, (0, -.04, -.06), .74, mat('vm', (.45, .012, .012), (.60, .02, .02), 5, .7), 'placa'); toro((0, -.03, .40), .07, .025, P.latao, (PI / 2, 0, 0)); tubo([(0, -.02, .42), (.1, 0, .8), (.0, .1, 1.15)], .022, P.papel)
    return grupo(O.novos(f), loc, (0, ang, rz), tam)

# ================================================================ a estação vista da plataforma
AX0, AX1, AZ, QX = -3.3, .9, 1.70, 1.95; CH = -1.25     # vão do guichê, quina do prédio e chão
def estacao(P, frio, v, letreiro=None):
    cx, R = (AX0 + AX1) / 2, (AX1 - AX0) / 2; azl = mat('azl', (.008, .085, .08), (.02, .17, .15), 2, .18, 0, .04, edge=(.12, .35, .3)); azc = mat('azc', (.30, .24, .15), (.48, .40, .27), 3, .2, 0, .04, edge=(.6, .5, .35)); vi = mat('vz', (.10, .012, .016), (.19, .03, .03), 2, .2, 0, .05, edge=(.4, .15, .1))
    fer = mat('fer', (.010, .045, .042), (.03, .10, .09), 5, .4, .3, .2, edge=(.25, .3, .24)); piso = mat('piso', (.030, .036, .036), (.075, .078, .070), 1.6, .20 if not frio else .12, 0, .25, edge=(.14, .13, .11)); dentro = lambda x, z, f=0: abs(x - cx) <= R + f and z < AZ + f + math.sqrt(max(0, 1 - ((x - cx) / (R + f)) ** 2)) * .75; pc = .40
    # molde do vão: recorta os azulejos que a curva do arco atravessa
    rf = R + .10; arco = [(cx - rf, CH - 1), (cx - rf, AZ)] + [(cx - rf * math.cos(PI * k / 40), AZ + .85 * math.sin(PI * k / 40)) for k in range(1, 40)] + [(cx + rf, AZ), (cx + rf, CH - 1)]; na = len(arco)
    me = bpy.data.meshes.new('molde'); me.from_pydata([(x, y, z) for y in (-.5, .5) for x, z in arco], [], [tuple(range(na)), tuple(range(2 * na - 1, na - 1, -1))] + [(k, na + k, na + (k + 1) % na, (k + 1) % na) for k in range(na)]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    molde = bpy.data.objects.new('molde', me); bpy.context.scene.collection.objects.link(molde); molde.hide_render = True
    for i in range(-14, 5):
        for j in range(0, 13):
            x, z = QX - .2 + i * pc - pc, CH + .2 + j * pc; q4 = [(x + a * pc / 2, z + b * pc / 2) for a in (-1, 1) for b in (-1, 1)]
            if x > QX or all(dentro(a, b, .10) for a, b in q4): continue
            az = cubo((x, 0, z), (pc - .014, .12, pc - .014), vi if j == 9 else (azc if j == 10 else azl), .018, seg=3)
            if any(dentro(a, b, .10) for a, b in q4) or abs(z - AZ - .8) < pc and abs(x - cx) < R: bo = az.modifiers.new('arco', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'; bo.object = molde
    for a, b, c, d in ((QX - .52, .92, 1.2, 5), (-7.45, 7.9, 1.2, 5), (cx, 5.2, 3.28, 1.0)): cubo((a, .10, c), (b, .06, d), P.escuro, 0)
    cubo((QX - .16, 1.6, 1.2), (.10, 3.3, 5), azl, .02); cubo((QX - .06, -.02, 1.2), (.26, .26, 5), P.madeira_v, .04)
    pt = lambda f, h: [(cx - (R + f), CH), (cx - (R + f), AZ)] + [(cx - (R + f) * math.cos(a), AZ + h * math.sin(a)) for a in [PI * k / 40 for k in range(1, 40)]] + [(cx + R + f, AZ), (cx + R + f, CH)]
    a, b = pt(.20, .95), pt(0, .75); n = len(a); vs = [(p[0], -.05 + s * .23, p[1]) for s in (-1, 1) for lin in (a, b) for p in lin]; fs = []
    for i in range(n - 1): fs += [(i, i + 1, n + i + 1, n + i), (2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1), (i, 2 * n + i, 2 * n + i + 1, i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i)]
    me = bpy.data.meshes.new('mold'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('mold', me); bpy.context.scene.collection.objects.link(o); me.materials.append(P.madeira_v); m = o.modifiers.new('b', 'BEVEL'); m.width = .03; m.segments = 3; m.limit_method = 'ANGLE'; tubo([(p[0], -.30, p[1]) for p in b[1:-1]], .022, P.latao)
    zp = AZ + 1.02; cubo((cx, -.32, zp), (2.9, .06, .42), mat('esm', (.008, .04, .09), (.014, .065, .13), 3, .62, 0, .04), .04); cubo((cx, -.305, zp), (2.98, .05, .49), P.latao, .05); es_ = mat('esc', (.8, .72, .55), (.95, .88, .7), 6, .6, brilho=.30)
    if letreiro: letreiro(P, cx, zp, es_)
    else: txt('ACHADOS E PERDIDOS', (cx, -.36, zp), .27, es_, 'placa')
    # balcão
    tampo = mat('tampo', (.045, .012, .012), (.21, .062, .034), 2.4, .26, 0, .22, stretch=(.30, 4, 4), coat=.5, edge=(.5, .24, .12)); bx, bw = cx, 2 * R + .9
    for i in range(4): cubo((bx, -.98 + i * .45, -.06), (bw, .442, .13), tampo, .012)
    cubo((bx, -1.22, -.10), (bw + .06, .07, .22), P.latao, .03); cubo((bx, -1.05, -.68), (bw - .1, .20, 1.1), tampo, .02); cubo((bx, -1.10, CH + .06), (bw, .22, .16), P.preto, .02)
    for k in range(5): x = bx - bw / 2 + .55 + k * (bw - 1.1) / 4; cubo((x, -1.17, -.68), (.88, .05, .76), P.madeira, .05); cubo((x, -1.19, -.68), (.72, .05, .60), tampo, .04)
    # sala por dentro: estante de fundo verde
    tab = mat('tab', (.014, .055, .05), (.035, .11, .095), 2.2, .5, 0, .35, stretch=(.5, 1, 3)); cubo((cx, 2.55, 1), (5.4, .1, 4.6), tab, .01); cubo((cx - 2.65, 1.3, 1), (.1, 2.6, 4.6), tab, .01); cubo((cx + 2.65, 1.3, 1), (.1, 2.6, 4.6), tab, .01); cubo((cx, 1.3, 3.2), (5.4, 2.7, .1), P.madeira, .01)
    for z in (.10, .86, 1.62): cubo((cx, 2.15, z - .04), (4.9, .70, .08), P.madeira, .02); cubo((cx, 1.80, z - .04), (4.9, .03, .05), P.latao_velho, .008)
    for x in (-2.42, -.8, .8, 2.42): cubo((cx + x, 2.15, 1.1), (.08, .70, 3.0), P.madeira_v, .02)
    # plataforma, cobertura e colunas
    for i in range(-9, 18):
        for j in range(-9, 5): cubo((i * .9, -.6 + j * .9 - .3, CH - .05), (.89, .89, .1), piso, .01)
    pe = mat('pedra', (.05, .05, .05), (.12, .11, .10), 5, .9, 0, .6); cubo((4, 3.52, CH - .03), (30, .26, .12), mat('am', (.5, .3, .04), (.7, .45, .08), 6, .6, 0, .3), .02); cubo((4, 3.75, CH - .2), (30, .22, .4), pe, .03); cubo((4, 7, CH - .75), (60, 7, .1), pe, 0)
    for y in (4.75, 5.95): cubo((4, y, CH - .58), (60, .08, .14), P.cromo, .02)
    for i in range(-12, 34): cubo((i * .62, 5.35, CH - .68), (.24, 2.0, .1), P.madeira, .02)
    for x in (5.75, 9.6): cil((x, 2.5, 1.2), .11, 4.9, fer, v=12); cil((x, 2.5, CH + .3), .22, .6, fer, v=12, bev=.03); toro((x, 2.5, 2.35), .14, .04, fer); [(tubo([(x, 2.5, 2.4), (x + s * .45, 2.5, 2.9), (x + s * 1.05, 2.5, 3.07)], .05, fer), toro((x + s * .42, 2.5, 2.67), .15, .028, fer, (PI / 2, 0, 0))) for s in (-1, 1)]
    cubo((5, 2.5, 3.2), (24, .16, .22), fer, .02); cubo((3, .9, 3.72), (26, 6.4, .08), P.madeira, .01)
    for k in range(-30, 62): cubo((k * .3 - 1, 4.0, 3.45), (.20, .04, .40), fer, .02)
    for k in range(-26, 40): cubo((k * .3 - 1, -2.35, 3.86), (.21, .05, .46), fer, .03)
    cubo((3, -2.42, 4.55), (26, .16, 1.0), mat('beiral', (.012, .055, .05), (.035, .12, .10), 3, .5, 0, .3, edge=(.25, .32, .24)), .03); cubo((3, -2.52, 4.10), (26, .05, .06), P.latao_velho, .01); cubo((3, -2.52, 5.0), (26, .05, .06), P.latao_velho, .01)
    # nome da estação pendurado na cobertura
    pl, br = mat('esm2', (.01, .05, .12), (.02, .09, .19), 3, .4, 0, .04), mat('esc2', (.8, .72, .55), (.95, .88, .7), 6, .5, brilho=.30)
    if v == 'h': cubo((3.95, 2.2, 2.50), (2.5, .08, .50), pl, .04); txt('PEDRA FUNDA', (3.95, 2.14, 2.50), .30, br, 'placa'); fs_ = (2.95, 4.95)
    else: cubo((2.86, 2.2, 2.50), (1.36, .08, .78), pl, .04); txt('PEDRA', (2.86, 2.14, 2.66), .29, br, 'placa'); txt('FUNDA', (2.86, 2.14, 2.34), .29, br, 'placa'); fs_ = (2.36, 3.36)
    for x in fs_: cil((x, 2.2, 3.15), .015, .9, P.preto)
    cil((-2.95, -.75, .03), .17, .05, P.madeira, bev=.015); esf((-2.95, -.75, .05), .145, P.latao, (1, 1, .85)); cil((-2.95, -.75, .19), .022, .06, P.latao)
    return cx, fer
def camera_est(v): camera((1.75, -12.4, 2.85), (1.02, 0, .62), 46) if v == 'h' else camera((1.35, -11.8, 3.0), (.42, 0, .42), 47)

def casaco_dobrado(P):
    """O casaco do balcão dobrado em três, deitado: gola para trás (+y), mangas recolhidas por cima, os quatro botões à vista."""
    c1 = (.13, .235, .31); la = E.mat_cor('la', .92, grao=.16, bump=.5, trama=38, sheen=.35); fel = E.mat_fio('fel', (.05, .10, .14), (.24, .38, .46), .8); X = lambda k, c, h, q=.09: E.caixa(k, c, h, q)
    def f(p):
        x, y, z = p; o = .012 * np.sin(x * 5 + 1) + .010 * np.sin(x * 11 + y * 4); q = (x, y, z - o); d = X(q, (0, 0, 0), (1.10, .72, .115), .11)
        for k, (dx, h) in enumerate(((.03, 1.13), (-.04, 1.09))): d = E.uni(d, X((x, y, z - o * (1 - k)), (dx, -.02 * k, -.225 * (k + 1)), (h, .73, .115), .11), .03)      # as dobras de baixo
        hh = .60 - y; u = np.abs(x); vv = .20 * np.clip(1 - hh / .62, 0, 1); lw = np.clip(.30 - .42 * np.maximum(0, hh - .12), 0, 1); cima = z > 0
        lap = E.suave(u - vv, -.004, .010) * E.suave(vv + lw - u, -.004, .012) * (hh > -.04) * (hh < .66); d = d - cima * .038 * lap + cima * .030 * E.suave(vv - u, -.004, .02) * (hh < .62) + cima * .020 * lap * (1 - E.suave(np.abs(hh - .20 + u * .25), .004, .014))                    # lapelas
        d = d - cima * .030 * (1 - E.suave(x - .30, -.006, .006)) * (hh > .60)                                                                # trespasse
        for s in (-1, 1):
            m = E.fio((x, y, (z - .15) * 1.35), [(s * .92, .52, 0), (s * .90, .10, .03), (s * .78, -.38, .02)], [.20, .185, .165], .05); m = E.tira(m, E.fio(p, [(s * .66, .02, .30), (s * .90, .08, .34), (s * 1.10, .20, .28)], .012), .06); m = np.maximum(m, -(y + .46)); d = E.uni(d, m, .025)
        d = E.uni(d, E.fio((x, y, z), [(-.36, .52, .12), (-.20, .67, .20), (.20, .67, .20), (.36, .52, .12)], [.07, .095, .095, .07], .04), .04)       # gola
        return d + .004 * E.ruido(p, 11)
    o = E.malha(f, ((-1.32, 1.32), (-.86, .86), (-.62, .46)), .0125, la, lambda q: E.pinta(len(q[0]), c1, (.35 * (E.ruido(q, 5) * .5 + .5), (.06, .115, .16)))); r_, n_ = E.amostra(o, 26000, lambda c, n: (n[:, 2] > .1) | (n[:, 1] < -.2)); E.fios(r_, n_, .022, fel, cai=.6, espalha=1.1, raio=.0030, curva=.9, seg=4)
    chifre = mat('chifre', (.045, .018, .010), (.16, .07, .03), 5, .22, 0, .05, edge=(.4, .22, .12), coat=.6); outro = mat('outro', (.72, .30, .03), (.98, .55, .08), 5, .16, 0, 0, coat=1, brilho=.10); z = .165
    for i, (x, y) in enumerate(((-.17, -.16), (.17, -.16), (-.17, -.50), (.17, -.50))):
        if i == 3: forma([(.115 * (1 + .16 * math.cos(5 * a)) * math.cos(a), .115 * (1 + .16 * math.cos(5 * a)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 60, endpoint=False)], .035, outro, (x, y, z + .015), (0, 0, 0), bev=.012); toro((x, y, z + .038), .062, .012, outro)
        else: cil((x, y, z + .012), .095, .040, chifre, bev=.014); toro((x, y, z + .032), .074, .015, chifre)
        for a, b in ((-1, -1), (1, 1), (-1, 1), (1, -1)): cil((x + a * .025, y + b * .025, z + .040), .010, .014, P.escuro, bev=.001)
def placa_nova(P, cx, z, letra):
    """O letreiro cede lugar a uma plaquinha nova, embrulhada em papel pardo: o nome é de quem joga, então não aparece."""
    txt('ACHADOS E PERDIDOS', (cx - .50, -.36, z), .195, letra, 'placa'); pp = mat('pardo', (.36, .20, .085), (.56, .36, .17), 4, .85, 0, .45, stretch=(1, 1, 2.2)); bar = mat('barb', (.62, .50, .34), (.88, .78, .58), 9, .9); novo = mat('novo', (.010, .10, .20), (.02, .16, .29), 3, .22, 0, .03, coat=1)
    def f():
        cubo((0, 0, 0), (1.02, .05, .40), novo, .03); cubo((0, -.004, 0), (1.06, .04, .44), P.latao, .03); forma([(-.46, -.155), (.46, -.155), (.46, .155), (-.46, .155)], .004, letra, (0, -.030, 0), bev=0); forma([(-.445, -.14), (.445, -.14), (.445, .14), (-.445, .14)], .004, novo, (0, -.034, 0), bev=0)
        am = lambda u, w: -.052 - .012 * math.sin(u * 17 + w * 9) * math.sin(w * 13 + 1) - .008 * math.sin(u * 41 + 2 * w)      # papel amassado, com um canto rasgado
        G = lambda a, b: (a, am(a, b), b); nx, nz = 64, 28; vs = [G(-.555 + 1.11 * i / nx, -.245 + .49 * k / nz) for k in range(nz + 1) for i in range(nx + 1)]; corte = lambda a, b: a - .30 + (b - .02) * .9 + .025 * math.sin(b * 60) > 0 and b > .02 + .02 * math.sin(a * 50)
        fs = [(k * (nx + 1) + i, k * (nx + 1) + i + 1, (k + 1) * (nx + 1) + i + 1, (k + 1) * (nx + 1) + i) for k in range(nz) for i in range(nx) if not corte(-.555 + 1.11 * (i + .5) / nx, -.245 + .49 * (k + .5) / nz)]
        me = bpy.data.meshes.new('papel'); me.from_pydata(vs, [], fs); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(pp); o = bpy.data.objects.new('papel', me); bpy.context.scene.collection.objects.link(o); so = o.modifiers.new('e', 'SOLIDIFY'); so.thickness = .010; so.offset = 1
        tubo([(-.17, -.02, -.262), (-.17, -.075, -.20), (-.165, -.078, 0), (-.17, -.075, .20), (-.17, -.02, .262)], .010, bar); tubo([(-.575, -.02, -.01), (-.50, -.075, -.01), (-.165, -.082, 0), (.30, -.078, -.02), (.50, -.075, -.03), (.575, -.02, -.03)], .010, bar)
        for s in (-1, 1): tubo([(-.165, -.09, 0), (-.165 + s * .07, -.11, .055), (-.165 + s * .11, -.10, .01), (-.165 + s * .05, -.10, -.02), (-.165, -.09, 0)], .009, bar); tubo([(-.165, -.09, 0), (-.165 + s * .05, -.105, -.06), (-.165 + s * .08, -.10, -.13)], .009, bar)
    grupo(O.novos(f), (cx + .98, -.385, z - .005), (0, .035, 0), .92)
def fica(v):
    P = M(); cx, fer = estacao(P, False, v, placa_nova)
    for fn, var, x, z, e, r in ((O.radio, 'frente', -1.65, .86, .30, .1), (O.livro, 'capa', -1.04, .86, .27, -.2), (O.boneca, 'frente', -.35, .85, .245, .1), (O.camera, 'frente', .38, .90, .33, -.1), (O.filtro, 'frente', 1.22, .86, .235, 0), (O.bule, 'frente', -1.6, 1.62, .33, .2), (O.santo, 'frente', -1.02, 1.62, .22, .1), (O.relogio, 'frente', -.32, 1.86, .20, 0), (O.livro, 'capa', .42, 1.62, .25, .25), (O.radio, 'frente', 1.2, 1.62, .27, -.1), (O.violino, 'frente', -2.05, .10, .15, 0)): bota(fn, var, (cx + x, 2.05, z), (0, 0, r), e, P)
    # a mala aberta, com o casaco dentro
    def ma(): O.mala(P, 'aberta'); grupo(O.novos(lambda: casaco_dobrado(P)), (.02, -.36, 1.06), (.46, 0, .03), .98)
    grupo(O.novos(ma), (-.95, -.36, .01), (.02, 0, -.10), .60)
    tr = O.novos(lambda: trem_corpo(P)); grupo(tr, (7.6, 5.7, CH - .52))
    for o in tr:
        for m in (o.data.materials if o.type == 'MESH' else ()):
            if m.name.startswith('luz'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.5
    for z in (CH + .52, CH + .84, CH + 1.04): cubo((6.7, 2.0 + (0 if z < CH + .6 else .12), z), (1.9, .42 if z < CH + .6 else .05, .06 if z < CH + .6 else .14), P.madeira, .02)
    for x in (5.9, 7.5): cubo((x, 2.0, CH + .26), (.07, .4, .5), fer, .02)
    sx = 7.6 if v == 'h' else 6.5; ceu([(.20, (1, .34, .08)), (.30, (1, .44, .16)), (.40, (.72, .36, .26)), (.62, (.20, .27, .36))], forca=1.0); morro(30, -1.5, .5, .21, (.10, .050, .045), .7); morro(42, -.1, .55, .15, (.34, .13, .075), .8); esf((sx, 40, -.40), .95, luzm((1, .72, .32), 9)); halo((sx, 39, -.40), 7, (1, .46, .14), 1.0)
    luz('SUN', (14, -8, 6.5), 4.6, (1, .60, .30), .06, (0, 0, 0)); luz('AREA', (13, 14, 7), 2600, (1, .50, .22), 4, (3, 0, 0)); luz('AREA', (cx, 1.2, 2.9), 130, (1, .66, .34), 1.6, (cx, 2.4, .6)); luz('POINT', (cx + .78, .9, 2.10), 70, (1, .60, .28), .15); luz('AREA', (-6, -9, 5), 260, (.55, .66, .78), 4, (-1, 0, 0)); luz('AREA', (6, 1.5, 3.3), 160, (1, .62, .36), 3, (6, 4.5, 0)); mundo((.20, .17, .17), .55)
    cil((cx + .78, .9, 2.62), .012, .5, P.preto); torno([(.05, .16), (.34, -.04), (.38, -.10), (.35, -.10), (.05, .10)], fer, (cx + .78, .9, 2.28), 40); esf((cx + .78, .9, 2.17), .10, luzm((1, .66, .30), 18)); camera_est(v)

def mercado(v):
    P = M(); cx, fer = estacao(P, True, v); T = lambda *a, **k: etiq(P, *a, **k)
    for fn, var, x, z, e, r, pr in ((O.radio, 'frente', -1.75, .86, .30, .1, '95'), (O.livro, 'capa', -1.12, .86, .27, -.2, '45'), (O.camera, 'frente', .0, .90, .36, -.1, '110'), (O.filtro, 'frente', 1.25, .86, .235, 0, '55'), (O.acordeao, 'frente', 1.95, .86, .26, 0, '110'), (O.relogio, 'frente', .0, 1.98, .25, 0, '80'), (O.santo, 'frente', 1.2, 1.62, .235, .1, '90'), (O.oculos, 'verso', 1.95, 1.84, .22, PI, '25')):
        bota(fn, var, (cx + x, 2.05, z), (0, 0, r), e, P); T(pr, (cx + x + .24, 1.72, z + .10), .20, 0, random.uniform(-.12, .12))
    # vitrine de vidro sobre o balcão
    vx, vw, vd, vh, vy = -2.02, 1.42, .72, .74, -.62; q8 = [(vx + s * vw / 2, vy + t * vd / 2) for s in (-1, 1) for t in (-1, 1)]
    for x, y in q8: cubo((x, y, vh / 2 + .02), (.035, .035, vh), P.latao, .006)
    for z in (.03, vh + .02):
        for t in (-1, 1): cubo((vx, vy + t * vd / 2, z), (vw + .03, .035, .035), P.latao, .006)
        for s in (-1, 1): cubo((vx + s * vw / 2, vy, z), (.035, vd, .035), P.latao, .006)
    cubo((vx, vy, .05), (vw - .04, vd - .04, .04), mat('vel', (.13, .006, .014), (.26, .015, .03), 9, .95, 0, .6), .01); vd_ = O.verniz((.92, 1, 1), .06); cubo((vx, vy - vd / 2, vh / 2), (vw, .008, vh), vd_, 0); cubo((vx, vy, vh + .02), (vw, vd, .008), vd_, 0)
    bota(O.alianca, 'gasta', (vx - .42, vy + .05, .08), (0, 0, .1), .19, P); bota(O.broche, 'frente', (vx + .06, vy + .1, .36), (0, 0, 0), .17, P); bota(O.colar, 'frente', (vx + .47, vy + .08, .34), (0, 0, 0), .17, P)
    for x, p in ((-.42, '110'), (.06, '150'), (.47, '200')): T(p, (vx + x, vy - .24, .14), .125, 0, .0)
    # a mala do tio, fechada, com preço
    bota(O.mala, 'frente', (-.15, -.55, -.01), (0, 0, -.12), .50, P); T('160', (.42, -.90, .52), .34, -.05, .12)
    # faixa nova
    cubo((cx - .55, -.40, AZ + .50), (1.55, .03, .36), mat('fx', (.72, .70, .62), (.88, .86, .78), 4, .7, brilho=.10), .01); txt('À VENDA', (cx - .55, -.43, AZ + .50), .26, mat('vv', (.50, .012, .012), (.64, .02, .02), 5, .7), 'placa'); [tubo([(cx - .55 + s * .7, -.40, AZ + .67), (cx - .55 + s * .7, -.34, AZ + .82)], .012, P.preto) for s in (-1, 1)]
    ceu([(.20, (.36, .43, .44)), (.36, (.24, .31, .33)), (.62, (.10, .15, .18))], forca=.62); morro(30, -1.5, .5, .21, (.050, .070, .078), .7); morro(42, -.1, .55, .15, (.115, .155, .165), .8)
    # a lâmpada nova, forte demais
    L = Vector((.12, -1.05, 2.08)); cil(L + Vector((0, 0, .75)), .012, 1.6, P.preto); torno([(.05, .16), (.34, -.02), (.38, -.08), (.35, -.08), (.05, .10)], mat('lt', (.45, .47, .47), (.62, .64, .64), 5, .3, .6, .05), tuple(L + Vector((0, 0, .10))), 40); esf(L, .13, luzm((.86, .96, 1), 60), (1, 1, 1.15)); halo(L + Vector((0, -.45, -.02)), 1.6, (.70, .90, 1), .60)
    luz('POINT', L + Vector((0, -.05, -.16)), 620, (.80, .93, 1), .10); luz('AREA', (cx, 1.0, 2.9), 150, (.80, .94, 1), 1.4, (cx, 2.4, .8)); luz('AREA', (9, -5, 7), 330, (.50, .66, .74), 5, (3, 1, -1)); luz('AREA', (8, 9, 7), 500, (.42, .58, .66), 5, (4, 2, -1)); luz('AREA', (-6, -9, 5), 120, (.45, .60, .70), 4, (-1, 0, 0)); mundo((.10, .14, .16), .6); camera_est(v)

# ================================================================ a janela do trem
def viaja(v):
    P = M(); random.seed(8); mad = mat('mj', (.06, .018, .012), (.24, .085, .038), 2.6, .30, 0, .22, stretch=(.4, 3, 3), edge=(.5, .27, .13), coat=.5); madv = mat('mjv', (.06, .018, .012), (.24, .085, .038), 2.6, .30, 0, .22, stretch=(3, 3, .4), edge=(.5, .27, .13), coat=.5); vel = mat('vel', (.006, .050, .045), (.018, .12, .10), 6, .92, 0, .6, edge=(.08, .30, .26)); cre = mat('cre', (.40, .30, .17), (.56, .44, .28), 3, .4, 0, .06, edge=(.7, .55, .35))
    X0, X1, Z0, Z1 = -2.35, 2.35, .25, 2.85; r = .34
    def canto(f): return [(cx_ + (r + f) * math.cos(a), cz_ + (r + f) * math.sin(a)) for cx_, cz_, a0 in ((X1 - r, Z1 - r, 0), (X0 + r, Z1 - r, PI / 2), (X0 + r, Z0 + r, PI), (X1 - r, Z0 + r, 1.5 * PI)) for a in [a0 + PI / 2 * k / 10 for k in range(11)]]
    # parede com o vão da janela
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .10; c.bevel_depth = .02
    for pts in ([(-7, -3), (7, -3), (7, 5), (-7, 5)], canto(.02)):
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q_ in zip(s.points, pts): p.co = (*q_, 0, 1)
    o = bpy.data.objects.new('p', c); o.rotation_euler = (PI / 2, 0, 0); o.location = (0, .05, 0); bpy.context.scene.collection.objects.link(o); c.materials.append(cre)
    tubo([(x, -.10, z) for x, z in canto(.06)], .10, madv, True, res=5); tubo([(x, -.17, z) for x, z in canto(-.03)], .024, P.latao, True); cubo((0, -.30, Z0 - .12), (5.1, .42, .09), mad, .03); cubo((0, -.09, Z0 - .30), (14, .08, .26), mad, .03)
    for x in [k * .62 - 6.2 for k in range(21)]: cubo((x, -.09, -.95), (.58, .06, 1.02), madv, .03)
    cubo((0, -.10, 3.32), (14, .10, .16), mad, .03); cubo((0, -.05, .55), (.01, .01, .01), mad, 0)
    # fora: noite, morros e a luz do balcão ficando para trás
    ceu([(.30, (.075, .20, .21)), (.42, (.030, .085, .105)), (.80, (.004, .011, .020))], y=80, z0=-12, z1=34, forca=2.2); morro(62, 4.2, 2.2, .10, (.022, .070, .080), .9, .5); morro(46, 1.6, 1.3, .16, (.011, .038, .044), .9, 2.0); morro(24, -2.0, .35, .25, (.004, .013, .015), .9)
    S = Vector((-3.3, 34, 1.35)) if v == 'h' else Vector((-2.9, 34, 1.6)); quente = luzm((1, .58, .20), 20); esc = mat('casa', (.012, .022, .022), (.02, .035, .033), 4, .9, brilho=.6)
    cubo(S + Vector((.2, .6, .1)), (3.4, 1, 2.1), esc, .02); forma([(-2.3, 1.05), (2.7, 1.05), (2.2, 1.55), (-1.8, 1.55)], .5, esc, S + Vector((0, .3, .05)), bev=0); forma([(-.75, -.45), (.75, -.45), (.75, .35)] + [(.75 * math.cos(a), .35 + .35 * math.sin(a)) for a in np_ang(24)[1:12]] + [(-.75, .35)], .05, quente, S + Vector((0, 0, 0)), bev=0); cubo(S + Vector((0, -.05, -.32)), (1.9, .1, .22), esc, 0); cubo(S + Vector((.1, -.05, .02)), (.22, .05, .28), esc, 0)
    esf(S + Vector((1.45, -.4, .75)), .10, luzm((1, .62, .28), 26)); halo(S + Vector((.2, -1, .1)), 6.0, (1, .50, .16), .85); halo(S + Vector((0, -1.1, 0)), 2.4, (1, .60, .24), 1.3)
    for k in range(9): cubo((S.x + random.uniform(-1.0, 1.0), 33 - k * .8, S.z - 1.25 - k * .11), (random.uniform(.5, 1.8), .05, .035), luzm((1, .50, .16), 1.9 - .17 * k), 0)          # reflexo no chão molhado
    for k, (x, y) in enumerate(((3.6, 14), (7.5, 24), (-8, 30))): h = 3.4; cubo((x, y, 1.5), (.10, .1, 7), mat('poste', (.003, .008, .009), (.004, .010, .011), 4, 1), 0); cubo((x, y, 4.0), (1.1, .1, .09), mat('poste', (.003, .008, .009), (.004, .010, .011), 4, 1), 0)
    # vidro: reflexo de dentro e chuva escorrendo
    cubo((0, .06, 1.55), (5.2, .006, 3.2), O.verniz((.92, 1, 1), .75), 0); agua = bpy.data.materials.new('agua'); agua.use_nodes = True; n, l = agua.node_tree.nodes, agua.node_tree.links; n.clear(); ou = n.new('ShaderNodeOutputMaterial'); gl = n.new('ShaderNodeBsdfGlass'); gl.inputs['IOR'].default_value = 1.33; gl.inputs['Roughness'].default_value = .02; em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (.45, .75, .85, 1); em.inputs[1].default_value = .035; ad = n.new('ShaderNodeAddShader'); l.new(gl.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ou.inputs[0])
    cam = Vector((-.25, -7.9, 1.45) if v == 'h' else (-.45, -7.6, 1.55)); f_ = cam + (S - cam) * (-cam.y / (S.y - cam.y)); limpo = lambda x, z, k=.26: (x - f_.x) ** 2 + (z - f_.z) ** 2 < k * k      # em volta da luz do balcão o vidro fica quase limpo
    for k in range(430):
        x, z, t = random.uniform(X0, X1), random.uniform(Z0, Z1), random.uniform(.006, .021) * random.choice((1, 1, 1.5))
        if not limpo(x, z): esf((x, .045, z), t, agua, (1, .55, random.uniform(1, 1.5)))
    for k in range(46): # filetes tortos, com a gota na ponta; o vento do trem os empurra de lado
        x, z = random.uniform(X0 - .4, X1), random.uniform(1.0, Z1 + .1); p = []; q_ = random.randint(6, 16)
        for i in range(q_): p.append((x, .043, z)); x += random.uniform(.004, .045); z -= random.uniform(.04, .10)
        if any(limpo(a[0], a[2], .22) for a in p): continue
        t = random.uniform(.0055, .011); tubo(p, t, agua, raios=[.35 + .65 * i / (q_ - 1) for i in range(q_)], res=2); esf(p[-1], t * 2.0, agua, (1, .7, 1.5))
    # cortinas, varão, abajur
    cor = mat('cort', (.16, .010, .018), (.30, .022, .034), 5, .85, 0, .35, edge=(.5, .12, .1)); tubo([(-3.6, -.34, 3.06), (3.6, -.34, 3.06)], .035, P.latao); [esf((s * 3.6, -.34, 3.06), .07, P.latao) for s in (-1, 1)]
    for s in (-1, 1):
        def pano(u, w, s=s): ap = 1 - .42 * math.exp(-((w - .62) / .16) ** 2); xx = 2.92 + (u - .5) * 1.15 * ap; return (s * xx, -.34 - .075 * math.sin(u * 34) * ap - .03 * math.sin(u * 13 + w * 4), 3.05 - 2.95 * w)
        O.grade(pano, 110, 40, cor, None, .02); toro((s * 2.92, -.34, 3.05 - 2.95 * .62), .30, .035, P.latao, (0, 0, 0), (1, .62, 1)); [toro((s * (2.42 + k * .20), -.34, 3.06), .055, .014, P.latao, (0, PI / 2, 0)) for k in range(6)]
    # banco estofado
    for k in range(-4, 5): cubo((k * 1.28, -1.05, -.60), (1.265, 1.50, .42), vel, .15, seg=8); esf((k * 1.28, -1.05, -.388), .035, P.latao, (1, 1, .4))
    cubo((0, -1.76, -.98), (14, .10, .36), mad, .03); cubo((0, -1.82, -.80), (14, .03, .035), P.latao, .008); cubo((0, -1.5, -1.8), (14, .1, 1.4), P.preto, 0)
    mx = 1.42 if v == 'h' else .98; bota(O.mala, 'frente', (mx, -.92, -.40), (0, 0, -.16), .66, P)
    # passagem e lampião pequeno na parede
    def bil(): cubo((0, 0, 0), (.62, .34, .008), mat('bi', (.70, .56, .36), (.90, .79, .57), 3, .85, brilho=.03), .002); txt('PEDRA FUNDA', (0, .07, .006), .075, P.tinta, 'placa', rot=(0, 0, 0)); txt('SÓ IDA', (0, -.07, .006), .10, P.vinho, 'placa', rot=(0, 0, 0))
    grupo(O.novos(bil), (-.55, -1.22, -.375), (.05, .03, .30), 1.5)
    halo((-3.62, -.70, 2.05), 1.3, (1, .55, .2), .30); cubo((-3.62, -.08, 1.85), (.16, .08, .34), P.latao, .03); tubo([(-3.62, -.1, 1.85), (-3.62, -.34, 1.80), (-3.62, -.42, 1.95)], .025, P.latao); torno([(.10, .0), (.22, .16), (.17, .36), (.10, .42)], luzm((1, .60, .26), 3.5), (-3.62, -.42, 1.93), 40); luz('POINT', (-3.3, -1.0, 2.1), 34, (1, .60, .28), .2)
    luz('AREA', (-3.2, -5.5, 4.4), 190, (1, .68, .40), 1.4, (.8, -.6, 0)); luz('AREA', (4.5, -4.5, 1.6), 70, (.35, .72, .82), 2, (1, -.8, 0)); luz('AREA', (1, 3.5, 3.4), 60, (.30, .65, .75), 2, (1.2, -1, 0)); mundo((.03, .05, .06), .5)
    esf((3.4, -9.4, 3.9), .15, luzm((1, .62, .28), 6))      # lâmpada do corredor: só aparece no reflexo do vidro
    for o in bpy.context.scene.objects:
        if o.type == 'LIGHT' and o.data.color[0] < .5: o.visible_glossy = False
    camera((-.25, -7.9, 1.45), (.08, 0, .68), 40) if v == 'h' else camera((-.45, -7.6, 1.55), (-.02, 0, .62), 46)

CENAS = {'fica': fica, 'viaja': viaja, 'mercado': mercado}
if __name__ == '__main__':
    so = [a[5:] for a in sys.argv if a.startswith('--so=')]
    for n in [a for a in sys.argv[1:] if not a.startswith('--')] or CENAS:
        for v in so or 'hv':
            try:
                t0 = time.time(); S = limpar(); CENAS[n](v); print('montou', n, v, round(time.time() - t0), flush=True); w, h = (1600, 900) if v == 'h' else (900, 1200); q(w, h, 56, alfa=False, exp=.75 if n == 'fica' else .4); S.cycles.max_bounces = 7; S.cycles.transparent_max_bounces = 24; S.render.threads_mode = 'FIXED'; S.render.threads = 2; render(f'final_{n}_{v}')
            except Exception as e: import traceback; traceback.print_exc(); print('FALHOU', n, v, e, flush=True)

"""Cenário e peças de interface. Uso: python3 cena.py [nome ...] [--rapido]"""
import sys
from base import *
RAPIDO = '--rapido' in sys.argv; PI = math.pi
def q(w, h, am, **k): config(w, h, 16 if RAPIDO else am, **k); bpy.context.scene.render.resolution_percentage = 45 if RAPIDO else 100
def camera(loc, alvo, lente=40, orto=None, foco=None, f=2.8):
    S = bpy.context.scene; cd = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cd); c.location = loc; c.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lente
    if orto: cd.type = 'ORTHO'; cd.ortho_scale = orto
    if foco: cd.dof.use_dof = True; cd.dof.focus_distance = foco; cd.dof.aperture_fstop = f
    S.collection.objects.link(c); S.camera = c; return c
def frente(orto, w, h, z=0, am=64):  # câmera frontal para peças de interface
    camera((0, -20, z), (0, 0, z), orto=orto); q(w, h, am)
def luzes_ui(k=1, r=1): luz('AREA', (-4 * r, -7 * r, 6 * r), 900 * k * r * r, (1, .76, .52), 2 * r); luz('AREA', (5 * r, -4 * r, 1 * r), 180 * k * r * r, (.35, .7, .8), 2 * r); luz('AREA', (0, -9 * r, -1 * r), 160 * k * r * r, (1, .85, .7), 4 * r); mundo((.05, .06, .07), .8)

# ---------- a sala: três camadas da mesma câmera ----------
ARCO_X0, ARCO_X1, ARCO_Z = -3.35, .75, 2.55   # vão do guichê
def sala(P, camada, retrato=False):
    azl = mat('azl', (.008, .085, .08), (.02, .17, .15), 2, .16, 0, .04, edge=(.12, .35, .3)); azc = mat('azc', (.30, .24, .15), (.48, .40, .27), 3, .2, 0, .04, edge=(.6, .5, .35)); vinho = mat('vz', (.10, .012, .016), (.19, .03, .03), 2, .2, 0, .05, edge=(.4, .15, .1)); rej = mat('rej', (.01, .02, .03), (.02, .04, .05), 9, .9)
    y0 = 1.25; cx = (ARCO_X0 + ARCO_X1) / 2; R = (ARCO_X1 - ARCO_X0) / 2
    objs_parede = []
    def parede():
        # azulejos fora do vão (arco abatido)
        def dentro(x, z, f=0): 
            if abs(x - cx) > R + f: return False
            return z < ARCO_Z + f + math.sqrt(max(0, 1 - ((x - cx) / (R + f)) ** 2)) * .85
        pc = .40
        for i in range(-16, 20):
            for j in range(-3, 13):
                x, z = i * pc, -.9 + j * pc + .2
                if any(dentro(x + dx * pc / 2, z + dz * pc / 2, .22) for dx in (-1, 1) for dz in (-1, 1)) and all(dentro(x + dx * pc / 2, z + dz * pc / 2, .10) for dx in (-1, 1) for dz in (-1, 1)): continue
                if all(dentro(x + dx * pc / 2, z + dz * pc / 2, .0) for dx in (-1, 1) for dz in (-1, 1)): continue
                m = vinho if j == 9 else (azc if j in (10,) else azl); cubo((x, y0, z), (pc - .014, .12, pc - .014), m, .018, seg=3)
        # corte limpo do vão: moldura de madeira grossa
        ext = [(ARCO_X0 - .20, -1), (ARCO_X0 - .20, ARCO_Z)] + [(cx - (R + .20) * math.cos(a), ARCO_Z + 1.05 * math.sin(a)) for a in [PI * k / 40 for k in range(1, 40)]] + [(ARCO_X1 + .20, ARCO_Z), (ARCO_X1 + .20, -1)]
        inn = [(ARCO_X0, -1), (ARCO_X0, ARCO_Z)] + [(cx - R * math.cos(a), ARCO_Z + .85 * math.sin(a)) for a in [PI * k / 40 for k in range(1, 40)]] + [(ARCO_X1, ARCO_Z), (ARCO_X1, -1)]
        for a, b, prof, yy in ((ext, inn, .46, y0 - .05),):
            vs = [(p[0], yy + s * prof / 2, p[1]) for s in (-1, 1) for lin in (a, b) for p in lin]; n = len(a); fs = []
            for i in range(n - 1): fs += [(i, i + 1, n + i + 1, n + i), (2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1), (i, 2 * n + i, 2 * n + i + 1, i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i)]
            me = bpy.data.meshes.new('mold'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('mold', me); bpy.context.scene.collection.objects.link(o); me.materials.append(P.madeira_v); m = o.modifiers.new('b', 'BEVEL'); m.width = .03; m.segments = 3; m.limit_method = 'ANGLE'
        tubo([(p[0], y0 - .30, p[1]) for p in inn[1:-1]], .022, P.latao)
        # placa sobre o arco
        es = mat('esm', (.008, .04, .09), (.014, .065, .13), 3, .62, 0, .04)   # fosco: com verniz, o reflexo do lampião apagava as letras
        cubo((cx, y0 - .32, ARCO_Z + 1.02), (2.7, .06, .40), es, .04); cubo((cx, y0 - .305, ARCO_Z + 1.02), (2.78, .05, .47), P.latao, .05); txt('ACHADOS E PERDIDOS', (cx, y0 - .36, ARCO_Z + 1.02), .25, mat('esc', (.8, .72, .55), (.95, .88, .7), 6, .6, brilho=.30), 'placa')
        # prateleira e lampião na parede, à direita do vão
        cubo((1.32, y0 - .20, 3.02), (.05, .34, .30), P.latao, .01); tubo([(1.32, y0 - .1, 3.10), (1.32, y0 - .5, 3.32), (1.32, y0 - .72, 3.10)], .025, P.latao)
        torno([(.05, .10), (.26, -.08), (.30, -.14), (.28, -.14), (.05, .06)], mat('cup', (.02, .09, .08), (.04, .16, .14), 4, .25, 0, .05, coat=1), (1.32, y0 - .72, 3.02), 48); esf((1.32, y0 - .72, 2.86), .10, luzm((1, .52, .18), 30), (1, 1, 1.2))
    def balcao():
        tampo = mat('tampo', (.045, .012, .012), (.21, .062, .034), 2.4, .26, 0, .22, stretch=(.30, 4, 4), coat=.5, edge=(.5, .24, .12))
        for i in range(4): cubo((0, -1.02 + i * .52, -.06), (14, .512, .13), tampo, .012)
        cubo((0, -1.30, -.10), (14, .07, .24), P.latao, .03); cubo((0, -1.22, -.75), (14, .06, 1.1), tampo, .02)
        for x in [k * 1.05 - 6 for k in range(13)]: cubo((x, -1.27, -.80), (.86, .05, .72), P.madeira, .05); cubo((x, -1.29, -.80), (.70, .05, .56), tampo, .04)
        # tapete de couro onde o objeto fica
        cubo((-.55, -.38, .012), (2.15, 1.12, .022), mat('tap', (.018, .05, .045), (.04, .09, .075), 14, .7, 0, .5, edge=(.3, .28, .18)), .008); 
        for s in (-1, 1): cubo((-.55 + s * 1.02, -.38, .025), (.02, 1.02, .008), P.latao_velho, .003); cubo((-.55, -.38 + s * .50, .025), (2.05, .02, .008), P.latao_velho, .003)
        # campainha e tinteiro
        cil((-2.65, -.35, .03), .17, .05, P.madeira, bev=.015); esf((-2.65, -.35, .05), .145, P.latao, (1, 1, .85)); cil((-2.65, -.35, .19), .022, .06, P.latao)
    def fundo():
        piso = mat('piso', (.018, .026, .028), (.05, .062, .06), 1.6, .13, 0, .25, edge=(.1, .1, .09)); fer = mat('fer', (.010, .045, .042), (.03, .10, .09), 5, .4, .3, .2, edge=(.25, .3, .24)); pedra = mat('pedra', (.05, .05, .05), (.12, .11, .10), 5, .9, 0, .6); am = mat('am', (.5, .3, .04), (.7, .45, .08), 6, .6, 0, .3)
        for i in range(-13, 10):
            for j in range(5): cubo((i * .9, 1.9 + j * .9, -1.05), (.89, .89, .1), piso, .01)
        cubo((-2, 6.55, -1.04), (22, .28, .12), am, .02); cubo((-2, 6.85, -1.2), (22, .3, .5), pedra, .03); cubo((-2, 9, -1.75), (40, 6, .1), pedra, 0)
        for y in (7.7, 8.9): cubo((-2, y, -1.60), (40, .08, .14), P.cromo, .02)
        for i in range(-30, 24): cubo((i * .62, 8.3, -1.70), (.24, 2.0, .1), P.madeira, .02)
        for x in (-8.2, -4.55, .75, 6): 
            cil((x, 5.7, 1.2), .11, 4.6, fer, v=12); cil((x, 5.7, -.75), .22, .6, fer, v=12, bev=.03); toro((x, 5.7, -.35), .14, .04, fer); toro((x, 5.7, 2.7), .14, .04, fer)
            for s in (-1, 1): tubo([(x, 5.7, 2.75), (x + s * .45, 5.7, 3.25), (x + s * 1.05, 5.7, 3.42)], .05, fer); toro((x + s * .42, 5.7, 3.02), .15, .028, fer, (PI / 2, 0, 0))
        cubo((-1, 5.7, 3.55), (24, .16, .22), fer, .02); cubo((-1, 5.2, 3.75), (24, 3.6, .08), P.madeira, .01)
        for k in range(-40, 40): cubo((k * .3 - 1, 7.02, 3.55), (.20, .04, .42), fer, .02)
        for x in (-5.3, -.75, 3.75):
            cil((x, 5.0, 3.35), .012, .7, P.preto); torno([(.05, .16), (.34, -.04), (.38, -.10), (.35, -.10), (.05, .10)], fer, (x, 5.0, 2.98), 40); esf((x, 5.0, 2.86), .11, luzm((1, .60, .26), 45)); luz('POINT', (x, 5.0, 2.68), 330, (1, .58, .26), .12)
        # relógio pendurado; no retrato ele desce e vai para a direita, para a fala não o cobrir
        rx, rz = (.15, 1.70) if retrato else (-2.35, 2.62)
        cil((rx, 4.6, (3.65 + rz + .4) / 2), .015, 3.65 - rz - .4, P.preto); cil((rx, 4.6, rz), .43, .16, P.preto, (PI / 2, 0, 0), .03); cil((rx, 4.51, rz), .37, .02, luzm((1, .86, .6), 1.7), (PI / 2, 0, 0))
        for k in range(12): a = k * PI / 6; cubo((rx + .30 * math.cos(a), 4.49, rz + .30 * math.sin(a)), (.07, .01, .02), P.tinta, 0, (0, -a, 0))
        # os ponteiros são desenhados pelo jogo
        # banco
        for z in (-.52, -.18, .02): cubo((.0, 5.35 + (0 if z < -.4 else .12), z), (1.9, .42 if z < -.4 else .05, .06 if z < -.4 else .14), P.madeira, .02)
        for x in (-.8, .8): cubo((x, 5.35, -.76), (.07, .4, .46), fer, .02)
        # placa azul do outro lado
        es = mat('esm2', (.01, .05, .12), (.02, .09, .19), 3, .2, 0, .04, coat=1); cubo((-4.7, 11.2, .55), (3.6, .08, .7), es, .04); txt('PEDRA FUNDA', (-4.7, 11.14, .55), .42, mat('esc2', (.8, .72, .55), (.95, .88, .7), 6, .4, brilho=.25), 'placa')
        for x in (-6.2, -3.2): cil((x, 11.25, -.6), .05, 2.4, fer)
        luz('AREA', (-9, 9.5, 7), 900, (.25, .6, .7), 5, (-2, 6, -1)); luz('AREA', (6, 3, 3.4), 260, (1, .6, .3), 1.5, (0, 6, -1))
        luz('AREA', (-4.7, 9.2, 2.4), 130, (1, .75, .45), 1, (-4.7, 11.2, .5))
        # morros e céu
        for y, c, a, b in ((26, (.010, .030, .036), 2.3, .23), (34, (.016, .052, .060), 4.0, .17)):
            pts = [(-40, -6)] + [(x, a + 1.5 * math.sin(x * b + y) + .7 * math.sin(x * b * 2.7 + 1)) for x in range(-40, 41)] + [(40, -6)]
            forma(pts, .1, mat('mo', c, tuple(k * 1.3 for k in c), .4, 1, 0, 0, brilho=.8), (0, y, 0), bev=0)
        for (x, z) in ((-13, 1.0), (-11.6, 1.5), (-8.8, .7), (-3.6, 1.35), (-14.6, .8), (2.2, 1.1), (5, .8)): esf((x, 25, z), .05, luzm((1, .6, .25), 22))
        ceu = bpy.data.materials.new('ceu'); ceu.use_nodes = True; n = ceu.node_tree.nodes; l = ceu.node_tree.links; n.clear(); em = n.new('ShaderNodeEmission'); tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); out = n.new('ShaderNodeOutputMaterial')
        e = r.color_ramp.elements; e[0].position = .34; e[0].color = (.045, .135, .145, 1); e[1].position = .62; e[1].color = (.006, .016, .028, 1); l.new(tc.outputs['Generated'], se.inputs[0]); l.new(se.outputs[2], r.inputs[0]); l.new(r.outputs[0], em.inputs[0]); l.new(em.outputs[0], out.inputs[0]); em.inputs[1].default_value = 1.3
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 42, 6)); o = bpy.context.object; o.scale = (120, .1, 34); o.data.materials.append(ceu)
    A = novos(parede); B = novos(balcao); C = novos(fundo)
    # luz da sala
    luz('POINT', (1.32, .50, 2.72), 75, (1, .55, .22), .15); luz('AREA', (-2.6, -4.2, 4.8), 330, (1, .70, .42), 1.3, (-.6, 0, .3)); luz('AREA', (3.8, -4.0, 3.6), 120, (1, .52, .30), 2, (2.4, 1, 1)); luz('AREA', (-5, .2, 2.5), 22, (.3, .75, .8), 1.5, (0, 0, 0)); mundo((.03, .05, .06), .55)
    bpy.context.view_layer.update(); longe = [o for o in C if o.type != 'LIGHT' and max((o.matrix_world @ Vector(c)).y for c in o.bound_box) > 7.3]
    ver = {'fundo': longe, 'plat': [o for o in C if o not in longe], 'parede': A, 'balcao': B}[camada]
    vs = set(ver)
    for o in A + B + C:
        if o not in vs and o.type != 'LIGHT': o.visible_camera = False
def _sala(camada, retrato):
    limpar(); P = M(); sala(P, camada, retrato)
    if retrato: camera((.55, -6.7, 2.35), (-1.22, .6, 1.30), 37); w, h = 1000, 1240
    else: camera((2.05, -7.6, 2.55), (.42, .4, 1.22), 35); w, h = 1920, 1200
    q(w, h, 72 if camada != 'fundo' else 96, alfa=camada != 'fundo', exp=.4); render(('salav_' if retrato else 'salah_') + camada)

# quem vai em cada janela: (vagão, janela) -> (silhueta de passageiros.json, lado para onde olha)
LUGARES = {(0, 0): ('chapeu', 1), (0, 2): ('turbante', 1), (0, 4): ('lendo', 1), (0, 5): ('crianca', 1), (0, 6): ('perfil', -1), (1, 0): ('crianca', -1), (1, 1): ('perfil', 1), (1, 4): ('chapeu', -1), (1, 6): ('lendo', -1)}
def passageiro(nome, lado, loc):
    """Silhueta recortada, atrás do caixilho e na frente da luz da janela."""
    c = bpy.data.curves.new('pas', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .0012
    for pts in json.load(open(os.path.join(AQUI, 'passageiros.json')))[nome]:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, (x, z) in zip(s.points, pts): p.co = (x * .72 * lado, z * .68, 0, 1)
    o = bpy.data.objects.new('pas', c); o.location = loc; o.rotation_euler = (PI / 2, 0, 0); bpy.context.scene.collection.objects.link(o); c.materials.append(mat('pas', (.010, .005, .004), (.022, .011, .008), 8, .9, 0, 0)); return o
def trem_corpo(P):
    cor = mat('cor', (.16, .015, .018), (.30, .035, .035), 2, .22, 0, .05, edge=(.5, .2, .14), coat=.5); cre = mat('cre', (.5, .38, .22), (.68, .55, .36), 3, .3, 0, .05, edge=(.8, .65, .45)); tet = mat('tet', (.02, .03, .03), (.05, .06, .06), 4, .5, .2, .2)
    for c in range(2):
        x0 = -10 + c * 10.0
        cubo((x0 + 5, 0, 1.45), (9.7, 1.4, 1.15), cor, .06); cubo((x0 + 5, 0, 2.55), (9.7, 1.4, 1.15), cre, .06); cubo((x0 + 5, .0, 3.25), (9.75, 1.5, .34), tet, .15); cubo((x0 + 5, -.71, 2.02), (9.7, .04, .07), P.latao, .01); cubo((x0 + 5, 0, .72), (9.4, 1.2, .34), P.preto, .04)
        for k in range(7):
            x = x0 + 1.55 + k * 1.15
            if k == 3: cubo((x, -.71, 2.0), (.72, .05, 2.15), cor, .05); cubo((x, -.74, 2.62), (.44, .03, .62), luzm((1, .60, .24), 5), .02); cubo((x + .26, -.76, 1.95), (.05, .06, .28), P.latao, .01); continue
            cubo((x, -.70, 2.56), (.84, .05, .80), P.madeira, .03); cubo((x, -.72, 2.56), (.72, .04, .68), luzm((1, .62, .27), 4.5), .02); cubo((x, -.745, 2.56), (.72, .02, .03), P.madeira, 0)
            if (c, k) in LUGARES: passageiro(*LUGARES[c, k], (x, -.7425, 2.56))
        txt('NOTURNO', (x0 + 3.0, -.74, 1.45), .36, P.latao, 'placa'); txt('PEDRA FUNDA', (x0 + 7.15, -.74, 1.45), .30, P.latao, 'placa')
        for w in (1.3, 2.5, 7.5, 8.7): cil((x0 + w, -.55, .42), .42, .12, P.preto, (PI / 2, 0, 0), .02); toro((x0 + w, -.62, .42), .36, .03, P.cromo, (PI / 2, 0, 0)); cil((x0 + w, -.63, .42), .10, .08, P.cromo, (PI / 2, 0, 0))
        cubo((x0 + 10, 0, 1.6), (.4, .8, 1.6), P.preto, .05)
def trem():
    limpar(); P = M(); trem_corpo(P)
    luz('AREA', (-4, -9, 8), 1500, (1, .66, .38), 4, (0, 0, 1)); luz('AREA', (8, -9, 3), 500, (.3, .7, .8), 4, (4, 0, 1)); mundo((.03, .05, .06), 1); camera((0, -30, 1.75), (0, 0, 1.75), orto=20); q(2048, 366, 48); render('trem')

# célula = 1 unidade; o desenho encaixa na grade do código
BLOQ = [(0, 3), (0, 4), (0, 5), (1, 4), (1, 5), (2, 5)]
def estante():
    limpar(); P = M(); m = .30; tab = mat('tab', (.014, .055, .05), (.035, .11, .095), 2.2, .5, 0, .35, stretch=(.5, 1, 3), edge=(.2, .28, .2)); mad = mat('mq', (.07, .020, .012), (.26, .09, .042), 2.4, .3, 0, .25, stretch=(.4, 3, 3), edge=(.55, .3, .15), coat=.4); madv = mat('mqv', (.07, .020, .012), (.26, .09, .042), 2.4, .3, 0, .25, stretch=(3, 3, .4), edge=(.55, .3, .15), coat=.4)
    for k in range(10): cubo((0, .30, -2.5 + .25 + k * .5), (6, .1, .494), tab, .012)
    vin = mat('vin', (.008, .028, .026), (.012, .04, .036), 6, .8)
    for i in range(1, 6): cubo((-3 + i, .246, 0), (.014, .01, 5), vin, 0)
    for j in range(1, 5): cubo((0, .246, 2.5 - j), (6, .01, .014), vin, 0)
    for i in range(1, 6):
        for j in range(1, 5): cil((-3 + i, .235, 2.5 - j), .035, .03, P.latao_velho, (PI / 2, 0, 0), .008, 20)
    for s in (-1, 1): cubo((s * (3 + m / 2), 0, 0), (m, .8, 5 + 2 * m), madv, .04); cubo((0, 0, s * (2.5 + m / 2)), (6 + 2 * m, .82, m), mad, .04)
    # degraus da escada que passa por cima
    for (r, c) in BLOQ: x, z = -3 + c + .5, 2.5 - r - .5; cubo((x, .05, z), (1.0, .5, 1.0), madv, .006)
    for (r, c0) in ((0, 3), (1, 4), (2, 5)):
        z = 2.5 - r - 1; cubo((-3 + (c0 + 6) / 2, -.08, z + .06), (6 - c0 + .04, .72, .13), mad, .03); cubo((-3 + c0 + .055, -.02, z + .5), (.11, .60, 1.0), madv, .025)
    for s in (-1, 1):
        for z in (-2.5 - m / 2 + .02, 2.5 + m / 2 - .02): cubo((s * (3 + m / 2), -.42, z), (.34, .05, .34), P.latao, .03); [cil((s * (3 + m / 2) + dx, -.45, z + dz), .022, .03, P.latao, (PI / 2, 0, 0)) for dx in (-.1, .1) for dz in (-.1, .1)]
    luz('AREA', (-3.5, -6, 6.5), 620, (1, .72, .46), 1.6); luz('AREA', (5, -5, -1), 130, (.35, .7, .8), 2); luz('AREA', (0, -8, 0), 130, (1, .85, .7), 4); mundo((.05, .06, .07), .7); frente(6 + 2 * m, 1320, 1120); render('estante')
def carrinho():
    limpar(); P = M(); mad = mat('mc', (.07, .02, .012), (.28, .10, .045), 2.6, .32, 0, .25, stretch=(.4, 3, 3), edge=(.6, .33, .16), coat=.4)
    cubo((0, 0, -.55), (7.2, 1.4, .22), mad, .05); cubo((0, -.72, -.55), (7.3, .06, .30), P.latao, .03)
    for x in (-3.45, 3.45): tubo([(x, 0, -.5), (x, 0, .9), (x * .985, 0, 1.12)], .06, P.latao); esf((x * .985, 0, 1.18), .11, P.latao)
    for x in (-2.5, 2.5):
        cil((x, -.55, -1.02), .42, .12, P.preto, (PI / 2, 0, 0), .03); toro((x, -.62, -1.02), .36, .05, P.latao, (PI / 2, 0, 0)); cil((x, -.64, -1.02), .09, .1, P.latao, (PI / 2, 0, 0))
        for k in range(8): a = k * PI / 4; cubo((x + .2 * math.cos(a), -.62, -1.02 + .2 * math.sin(a)), (.3, .04, .045), P.latao, .01, (0, -a, 0))
    txt('BAGAGEM', (0, -.76, -.55), .20, P.tinta, 'placa'); luzes_ui(1.0, 1.1); frente(7.6, 1024, 380, -.13); render('carrinho')
def carimbo():
    limpar(); P = M(); torno([(.001, 1.75), (.20, 1.72), (.30, 1.55), (.28, 1.32), (.16, 1.12), (.13, .85), (.17, .62), (.30, .50), (.32, .42)], P.madeira_v, n=64); toro((0, 0, .46), .31, .03, P.latao); cubo((0, 0, .27), (1.35, .72, .32), P.madeira, .05); cubo((0, 0, .27), (1.38, .75, .07), P.latao, .02); cubo((0, 0, .06), (1.24, .62, .10), P.vinho, .02)
    luzes_ui(.5, .8); camera((0, -9, 2.6), (0, 0, .82), orto=1.95); q(512, 512, 64); render('carimbo')
def lupa():
    limpar(); P = M(); toro((0, 0, 0), 1.0, .085, P.latao, (PI / 2, 0, 0)); toro((0, -.05, 0), .945, .03, P.preto, (PI / 2, 0, 0)); grupo(novos(lambda: (cil((0, 0, -1.18), .085, .22, P.latao), cil((0, 0, -1.30), .12, .08, P.latao, bev=.02), torno([(.10, -1.34), (.13, -1.5), (.155, -1.8), (.14, -2.15), (.16, -2.38), (.10, -2.48), (.001, -2.5)], P.madeira_v, n=48), toro((0, 0, -1.36), .11, .025, P.latao))), rot=(0, -.62, 0))
    luzes_ui(.45, .7); camera((.42, -20, -.52), (.42, 0, -.52), orto=3.4); q(1024, 1024, 48); render('lupa')
def etiqueta():
    limpar(); P = M(); pa = mat('pa', (.60, .46, .27), (.84, .71, .48), 2.4, .85, 0, .12, manchas=[((.55, -.03, -1.1), .5, (.50, .36, .19), .1), ((-.6, -.03, .9), .3, (.52, .38, .2), .1)]); ptsx = [(-.95, -1.5), (.95, -1.5), (.95, 1.12), (.55, 1.5), (-.55, 1.5), (-.95, 1.12)]
    forma(ptsx, .02, pa, bev=.012); toro((0, -.025, 1.22), .11, .035, P.latao, (PI / 2, 0, 0)); cil((0, -.02, 1.22), .09, .03, P.escuro, (PI / 2, 0, 0)); bar = mat('bar', (.35, .24, .12), (.6, .45, .26), 30, .9, 0, .5); tubo([(0, -.05, 1.24), (-.05, -.06, 1.5), (.07, -.03, 1.8), (.0, 0, 2.05)], .022, bar); tubo([(0, -.05, 1.20), (.10, -.06, 1.5), (-.04, -.03, 1.8), (.02, 0, 2.05)], .022, bar)
    for s in (0, 1): forma([(-.84 + s * .012, -1.39 + s * .012), (.84 - s * .012, -1.39 + s * .012), (.84 - s * .012, 1.07), (.50, 1.40 - s * .012), (-.50, 1.40 - s * .012), (-.84 + s * .012, 1.07)], .003, mat('fi', (.35, .05, .03), (.5, .08, .05), 9, .9) if s == 0 else pa, (0, -.026 - s * .002, 0), bev=0)
    luzes_ui(.75, .8); frente(3.6, 640, 1024 - 64 * 0, .27); bpy.context.scene.camera.data.ortho_scale = 3.66; render('etiqueta')
def papel(nome='bilhete', w=1024, h=512, W=4.0, H=2.0, m1=None):
    limpar(); P = M(); random.seed(6); pa = mat('pa', (.70, .56, .36), (.90, .79, .57), 1.4, .9, 0, .10, manchas=[((W * .4, -.02, -H * .38), .55, (.60, .45, .25), .1), ((-W * .42, -.02, H * .3), .4, (.62, .47, .27), .1)])
    def borda():
        p = []; n = 60
        for (a, b, c, d) in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
            for k in range(n): t = k / n; j = random.uniform(-.010, .010); p.append(((a + (c - a) * t) * W / 2 * .955 + j, (b + (d - b) * t) * H / 2 * .93 + j))
        return p
    forma(borda(), .015, pa, bev=.006); luz('AREA', (-4, -8, 6), 1500, (1, .84, .64), 5); luz('AREA', (5, -7, -2), 420, (1, .84, .7), 5); mundo((.05, .05, .05), 1); frente(max(W, H), w, h, am=32); render(nome)
def carta(): papel('carta', 1024, 1408, 2.9, 4.0)
def bilhete(): papel()
def placa():
    limpar(); P = M(); es = mat('esm', (.006, .038, .085), (.014, .075, .145), 1.6, .42, 0, .03, manchas=[((1.86, -.06, .42), .13, (.05, .02, .01), .6), ((-1.7, -.06, -.47), .10, (.05, .02, .01), .6)]); br = mat('br', (.72, .64, .48), (.9, .82, .64), 5, .25)
    cubo((0, 0, 0), (3.92, .08, 1.12), es, .06); 
    for s in (-1, 1): cubo((0, -.042, s * .46), (3.62, .008, .022), br, .003); cubo((s * 1.81, -.042, 0), (.022, .008, .94), br, .003); [cil((s * 1.72, -.05, z), .045, .03, P.latao, (PI / 2, 0, 0)) for z in (-.36, .36)]
    luz('AREA', (-5, -4, 6), 1300, (1, .8, .58), 2); luz('AREA', (5, -3, -4), 260, (.4, .75, .85), 2); mundo((.12, .13, .14), 1); frente(4, 1024, 300); render('placa')
def moeda():
    limpar(); P = M(); r = (PI / 2, .0, 0); cil((0, 0, 0), .95, .16, P.latao, r, .04); toro((0, -.07, 0), .86, .035, P.latao, r); txt('R', (0, -.10, -.02), 1.1, P.latao_velho, 'placa'); luzes_ui(.4, .7); frente(2, 128, 128); render('moeda')
def lampiao(P):
    """Lampião de mão aceso, de latão, com 2 de altura e a base em z = 0."""
    lt = mat('ltl', (.55, .30, .07), (.95, .62, .20), 6, .26, 1, .10, edge=(1, .85, .45), brilho=.05); chama = lambda c, f: luzm(c, f)
    torno([(.001, 0), (.50, 0), (.54, .04), (.54, .10), (.47, .16), (.45, .34), (.36, .44), (.20, .48), (.20, .56), (.30, .60), (.30, .65), (.001, .65)], lt); toro((0, 0, .25), .462, .022, lt); cil((.30, -.36, .36), .05, .12, lt, (.6, .5, 0)); 
    v = bpy.data.materials.new('vl'); v.use_nodes = True; n, l = v.node_tree.nodes, v.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); e = n.new('ShaderNodeEmission'); g = n.new('ShaderNodeBsdfGlossy'); f = n.new('ShaderNodeFresnel'); a, b = n.new('ShaderNodeAddShader'), n.new('ShaderNodeMixShader'); w = n.new('ShaderNodeLayerWeight'); r = n.new('ShaderNodeValToRGB'); q_ = r.color_ramp.elements
    q_[0].color = (1, .50, .12, 1); q_[1].color = (.30, .10, .02, 1); e.inputs[1].default_value = .30; g.inputs['Roughness'].default_value = .05; l.new(w.outputs['Facing'], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); l.new(t.outputs[0], a.inputs[0]); l.new(e.outputs[0], a.inputs[1]); l.new(f.outputs[0], b.inputs[0]); l.new(a.outputs[0], b.inputs[1]); l.new(g.outputs[0], b.inputs[2]); l.new(b.outputs[0], o.inputs[0])
    torno([(.27, .64), (.40, .82), (.42, 1.00), (.35, 1.20), (.25, 1.34)], v, n=64); torno([(.001, .70), (.075, .78), (.105, .90), (.075, 1.04), (.03, 1.16), (.001, 1.24)], chama((1, .52, .05), 3.2), n=32); torno([(.001, .73), (.04, .79), (.05, .87), (.03, .96), (.001, 1.02)], chama((1, .85, .45), 9), (0, -.09, 0), n=24); esf((0, .10, .98), .345, chama((1, .26, .006), .55), (1, .35, 1.02)); esf((0, .02, .95), .20, chama((1, .34, .012), .85), (1, .3, 1.35))
    torno([(.001, 1.33), (.32, 1.33), (.36, 1.37), (.34, 1.42), (.22, 1.50), (.20, 1.60), (.25, 1.63), (.20, 1.70), (.08, 1.74), (.001, 1.75)], lt); toro((0, 0, 1.79), .06, .018, lt, (PI / 2, 0, 0))
    for s in (-1, 1): tubo([(s * .50, 0, .10), (s * .56, 0, .5), (s * .55, 0, 1.0), (s * .47, 0, 1.36), (s * .33, 0, 1.40)], .032, lt)
    for z in (.92, 1.10): tubo([(.47 * math.cos(a), .47 * math.sin(a), z) for a in np_ang(24)], .016, lt, True)
    tubo([(-.55, 0, 1.12), (-.60, 0, 1.55), (-.36, 0, 1.96), (0, 0, 2.08), (.36, 0, 1.96), (.60, 0, 1.55), (.55, 0, 1.12)], .030, lt); tubo([(-.17, 0, 2.06), (0, 0, 2.085), (.17, 0, 2.06)], .058, P.madeira_v); [esf((s * .55, 0, 1.12), .05, lt) for s in (-1, 1)]
np_ang = lambda n: [2 * PI * k / n for k in range(n)]
def lanterna():
    limpar(); P = M(); lampiao(P); luz('POINT', (0, -.75, .95), 14, (1, .6, .25), .3); luzes_ui(.45, .7); camera((-1.6, -9, 3.0), (0, 0, 1.04), orto=2.36); q(512, 512, 96); bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 2; render('lanterna')
def interruptor():
    limpar(); P = M(); lou = mat('lou', (.62, .56, .45), (.82, .76, .62), 4, .2, 0, .04, coat=.6); cil((0, 0, 0), .9, .16, lou, (PI / 2, 0, 0), .05); toro((0, -.07, 0), .78, .02, P.latao, (PI / 2, 0, 0)); cil((0, -.14, 0), .42, .2, P.latao, (PI / 2, 0, 0), .04); cubo((0, -.36, .16), (.12, .34, .12), P.latao, .05, (.6, 0, 0)); esf((0, -.52, .28), .11, P.latao)
    for s in (-1, 1): cil((s * .6, -.09, 0), .06, .03, P.latao, (PI / 2, 0, 0))
    luzes_ui(.4, .7); frente(2, 384, 384); render('interruptor')
TUDO = {'salah_fundo': lambda: _sala('fundo', 0), 'salah_plat': lambda: _sala('plat', 0), 'salah_parede': lambda: _sala('parede', 0), 'salah_balcao': lambda: _sala('balcao', 0), 'salav_fundo': lambda: _sala('fundo', 1), 'salav_plat': lambda: _sala('plat', 1), 'salav_parede': lambda: _sala('parede', 1), 'salav_balcao': lambda: _sala('balcao', 1), 'trem': trem, 'estante': estante, 'carrinho': carrinho, 'carimbo': carimbo, 'lupa': lupa, 'etiqueta': etiqueta, 'bilhete': bilhete, 'carta': carta, 'placa': placa, 'moeda': moeda, 'interruptor': interruptor, 'lanterna': lanterna}
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if not a.startswith('--')] or TUDO:
        try: TUDO[n]()
        except Exception as e: import traceback; traceback.print_exc(); print('FALHOU', n, e, flush=True)

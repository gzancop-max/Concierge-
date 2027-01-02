"""Os 12 objetos das noites 1 a 3. Uso: python3 objetos.py [id ...] [--rapido]"""
import sys
from base import *
from bpy_extras.object_utils import world_to_camera_view
RAPIDO = '--rapido' in sys.argv
PI = math.pi
MARCAS = {}

# ---------- cada função monta o objeto e devolve {marca: (x,y,z)} dos pontos que a lupa revela ----------
def guardachuva(P, v):
    pano = mat('pano', (.010, .012, .018), (.030, .034, .05), 5, .55, 0, .35, edge=(.12, .13, .17))
    N = 8
    def dobra(r, z, a):
        k = a * N + z * 1.3; return r * (1 + .20 * math.cos(k) + .07 * math.cos(2 * k + 1))
    perf = [(.02, -1.32), (.05, -1.22), (.13, -1.0), (.23, -.6), (.32, -.1), (.37, .3), (.345, .62), (.22, .80), (.08, .88), (.05, .9)]
    torno(perf, pano, n=128, fn=dobra)
    cil((0, 0, -1.42), .03, .3, P.latao, r2=.012); cil((0, 0, 1.0), .045, .5, P.madeira_v)
    toro((0, 0, .12), .365, .026, P.preto); cubo((.05, -.385, .10), (.14, .03, .10), P.preto, .02); cil((.05, -.405, .10), .034, .02, P.latao, (PI / 2, 0, 0))
    cil((0, 0, 1.10), .115, .26, P.latao, bev=.015); toro((0, 0, .98), .115, .018, P.latao); toro((0, 0, 1.22), .115, .018, P.latao)
    tubo([(0, 0, 1.18), (0, 0, 1.45), (.12, 0, 1.74), (.50, 0, 1.92), (.90, 0, 1.72), (1.0, 0, 1.38)], .095, P.madeira_v, res=10)
    esf((1.0, 0, 1.36), .098, P.latao)
    if v == 'dm':
        cubo((0, .125, 1.10), (.40, .03, .24), P.latao, .012); txt('D. M.', (0, .143, 1.10), .165, P.tinta, 'texto', True); return {'letras': (0, .143, 1.10)}
    # sem letras: rachadura no cabo
    a = [(-.03 + k * .055, .098 - .003 * abs(k - 3), 1.42 + .062 * k + random.uniform(-.022, .022)) for k in range(7)]
    risco(a, .015, P.escuro); risco([a[3], (.17, .088, 1.58), (.215, .08, 1.55)], .011, P.escuro); return {'racha': (.13, .095, 1.62)}

def _mala_corpo(P, couro, tira):
    W, D, H = 3.0, .95, 1.95; F = -.33 - D * .29 / 2; linha = mat('linha', (.7, .5, .3), (.9, .7, .45), 9, .8)
    cubo((0, .13, H / 2 + .03), (W, D * .7, H), couro, .13, seg=8); cubo((0, -.33, H / 2 + .03), (W, D * .29, H), couro, .13, seg=8)
    cubo((0, -.19, H / 2 + .03), (W + .025, .035, H + .025), P.latao, .012)
    for x in (-.85, .85):
        cubo((x, F - .008, H / 2 + .03), (.25, .035, H - .1), tira, .012); cubo((x, 0, H + .045), (.25, .95, .035), tira, .012)
        for s in (-1, 1):
            for k in range(15): cubo((x + s * .1, F - .03, .2 + k * .115), (.009, .008, .06), linha, .002)
        cubo((x, F - .04, 1.38), (.36, .045, .30), P.latao, .02); cubo((x, F - .055, 1.38), (.23, .05, .17), tira, .008); cil((x, F - .095, 1.38), .02, .2, P.latao, (0, PI / 2, 0))
        for z in (1.0, .85, .7): cil((x, F - .028, z), .018, .01, P.madeira, (PI / 2, 0, 0), .002)
    for sx in (-1, 1):
        for z in (.13, H - .07):
            for y, s in ((F - .005, -1), (.13 + .7 * D / 2 + .005, 1)):
                cubo((sx * (W / 2 - .13), y, z), (.32, .05, .30), P.latao, .02)
                for dx, dz in ((-.09, -.08), (.09, -.08), (-.09, .08), (.09, .08)): cil((sx * (W / 2 - .13) + dx, y + s * .03, z + dz), .02, .02, P.latao, (PI / 2, 0, 0))
    tubo([(-.42, 0, H + .05), (-.34, 0, H + .27), (.34, 0, H + .27), (.42, 0, H + .05)], .065, tira, res=8)
    for s in (-1, 1): cubo((s * .42, 0, H + .07), (.17, .2, .1), P.latao, .02)
    cubo((0, F - .03, 1.52), (.34, .05, .38), P.latao, .03); cil((0, F - .06, 1.56), .045, .03, P.madeira, (PI / 2, 0, 0)); cubo((0, F - .062, 1.49), (.03, .02, .1), P.madeira, .004)
    return W, D, H, F
def mala(P, v):
    yb = .13 + .95 * .35
    mm = [((-.2, yb, 1.0), .1, (.1, .1, .1), .5)] if False else None
    couro = mat('couro', (.30, .035, .018), (.55, .10, .04), 3, .42, 0, .35, edge=(.75, .36, .16), manchas=mm)
    tira = mat('tira', (.10, .035, .012), (.22, .085, .03), 5, .5, 0, .4, edge=(.5, .28, .12)); pv = mat('pv', (.5, .03, .02), (.72, .09, .04), 6, .8); pa = mat('pa', (.02, .09, .2), (.05, .2, .34), 6, .8)
    if v == 'aberta':
        forro = mat('forro', (.30, .20, .11), (.52, .38, .22), 7, .9, 0, .3); lista = mat('lista', (.02, .12, .12), (.04, .22, .2), 7, .9, 0, .2)
        def tabua(prof, fundo):
            W, H = 3.0, 1.95; cubo((0, 0, .05), (W, H, .1), couro, .05)
            for s in (-1, 1): cubo((s * (W / 2 - .05), 0, prof / 2), (.1, H, prof), couro, .04); cubo((0, s * (H / 2 - .05), prof / 2), (W, .1, prof), couro, .04)
            cubo((0, 0, fundo), (W - .2, H - .2, .05), forro, .01)
            for k in range(-6, 7): cubo((k * .22, 0, fundo + .027), (.05, H - .21, .006), lista, .001)
            for sx in (-1, 1):
                for sy in (-1, 1): cubo((sx * (W / 2 - .13), sy * (H / 2 - .12), .03), (.30, .28, .09), P.latao, .02)
        g1 = grupo(novos(lambda: tabua(.72, .46)), (0, -.35, 0), (0, 0, 0))
        def t2():
            tabua(.34, .12)
            for x in (-.85, .85): cubo((x, 0, .16), (.2, 1.72, .02), tira, .005)
        grupo(novos(t2), (0, .72, .92), (PI / 2 + .22, 0, 0))
        for x in (-.9, .9): cil((x, .64, .68), .05, .3, P.latao, (0, PI / 2, 0))
        def bil(): cubo((0, 0, 0), (1.25, .8, .012), P.papel, .003); txt('Para quem ficar', (0, .12, .012), .2, P.tinta, 'mao', rot=(0, 0, 0)); txt('no balcão.', (0, -.13, .012), .2, P.tinta, 'mao', rot=(0, 0, 0))
        grupo(novos(bil), (-.15, -.40, .53), (.10, 0, -.12))
        return {'bilhete': (-.15, -.40, .55)}
    W, D, H, F = _mala_corpo(P, couro, tira)
    if v == 'verso':
        # sombra clara de etiqueta arrancada, com restos de papel e cola
        claro = mat('claro', (.62, .22, .11), (.78, .34, .17), 4, .5, 0, .3); y = yb + .002
        pts = [(-.52, -.32), (-.1, -.34), (.50, -.31), (.53, .02), (.50, .31), (.05, .33), (-.5, .31), (-.54, 0)]
        forma(pts, .004, claro, (.25, y, 1.02), (PI / 2, 0, PI), .001)
        for (cx, cz, s) in ((-.40, .22, .16), (.42, -.2, .14), (.3, .25, .08), (-.45, -.24, .1)):
            q = [(cx + s * random.uniform(.6, 1.2) * math.cos(a * PI / 5), cz + s * .6 * random.uniform(.5, 1.2) * math.sin(a * PI / 5)) for a in range(10)]
            forma(q, .008, P.papel, (.25, y + .006, 1.02), (PI / 2, 0, PI), .001)
        for x in (-.85, .85): cubo((x, yb + .01, H / 2 + .03), (.25, .03, H - .1), tira, .01)
        return {'sombra': (.25, y, 1.02)}
    def rp(loc, dim, m, r): return cubo(loc, (dim[0], .008, dim[1]), m, .003, (0, r, 0), 2)
    rp((-.27, F - .006, .72), (.72, .5), P.papel, .12); rp((-.27, F - .012, .79), (.66, .12), pv, .12); txt('SERRA VELHA', (-.27, F - .02, .79), .088, P.papel, 'placa', ang=-.12); txt('Nº 07', (-.29, F - .02, .62), .17, pa, 'placa', ang=-.12)
    cil((.33, F - .006, .55), .27, .01, pa, (PI / 2, 0, 0), .002); cil((.33, F - .011, .55), .225, .01, P.papel, (PI / 2, 0, 0), .002); txt('SALINAS', (.33, F - .02, .55), .088, pv, 'placa', ang=.15)
    return {'selos': (-.05, F, .66)}

def radio(P, v):
    arco = [(-.82, 0), (.82, 0), (.82, 1.15)] + [(.82 * math.cos(a), 1.15 + .82 * math.sin(a)) for a in [PI * k / 20 for k in range(1, 20)]] + [(-.82, 1.15)]
    mad = mat('mad', (.09, .028, .012), (.32, .12, .045), 3, .28, 0, .18, stretch=(4, 4, .4), edge=(.55, .3, .13), coat=.6)
    pano = mat('pano', (.42, .29, .14), (.62, .46, .24), 30, .95, 0, .8); osso = mat('osso', (.55, .42, .26), (.75, .6, .4), 6, .4, 0, .05, edge=(.9, .8, .6))
    forma(arco, .72, mad, (0, 0, .12), bev=.045); cubo((0, 0, .06), (1.86, .9, .14), mad, .035); cubo((0, 0, .17), (1.76, .84, .07), P.latao_velho, .02)
    if v in ('verso', 'verso-def'):
        dentro = [(q[0] * .86, q[1] * .86 + .10) for q in arco]; y = .36 + .045
        forma(dentro, .01, P.escuro, (0, y + .004, .16), bev=.002)
        cubo((0, y + .06, .62), (1.25, .16, .07), P.latao_velho, .015); chapa = mat('chapa', (.12, .12, .12), (.26, .25, .23), 6, .5, .8, .2, edge=(.6, .55, .5)); cubo((0, y + .06, .42), (1.3, .2, .34), chapa, .02)
        for i, x in enumerate((-.45, -.15, .15, .45)):
            cil((x, y + .06, .69), .085, .08, P.preto)
            if v == 'verso-def' and i == 1:
                for a in range(5): cil((x + .045 * math.cos(a * 1.25), y + .06 + .045 * math.sin(a * 1.25), .735), .012, .01, P.latao)
                continue
            g = vidro((1, .93, .82)); torno([(.07, .72), (.10, .82), (.105, 1.0), (.075, 1.12), (.02, 1.17), (.001, 1.175)], g, (x, y + .06, 0), 32); cil((x, y + .06, .88), .035, .2, P.cromo); esf((x, y + .06, .82), .035, luzm((1, .35, .08), 30))
        esf((0, y + .02, 1.52), .17, chapa, (1, .7, 1)); toro((0, y + .08, 1.52), .19, .025, P.latao_velho, (PI / 2, 0, 0))
        par = P.cromo if v == 'verso-def' else P.latao_velho
        for sx in (-1, 1):
            for z in (.42, 1.22):
                c = cil((sx * .745, y + .012, z), .05, .035, par, (PI / 2, 0, 0), .008); cubo((sx * .745, y + .03, z), (.075, .012, .014), P.escuro, 0, (0, random.uniform(0, 3), 0))
        if v == 'verso-def': return {'valvula': (.15 * -1, y + .06, .80), 'parafusos': (-.745, y, 1.22)}
        return {'valvulas': (0, y + .06, .95)}
    y = -.36 - .045
    tela = [(q[0] * .70, q[1] * .60 + .72) for q in arco if q[1] > 1.0] ; tela = [(-.574, .98), (.574, .98)] + [(.574 * math.cos(PI * k / 16), 1.25 + .56 * math.sin(PI * k / 16)) for k in range(17)]
    forma(tela, .02, pano, (0, y, .12), bev=.004)
    tubo([(q[0], y - .01, q[1] + .12) for q in tela[2:]], .028, mad); cubo((0, y - .01, 1.10), (1.2, .06, .05), mad, .015)
    for a in (-.9, -.45, 0, .45, .9):
        x2, z2 = .62 * math.sin(a) * .9, 1.10 + .70 * math.cos(a) * (1 - .10 * abs(a)); tubo([(x2 * .08, y - .015, 1.10), (x2 * .5, y - .02, 1.10 + (z2 - 1.10) * .5), (x2, y - .015, z2)], .026, mad)
    cubo((0, y - .005, .80), (.82, .05, .34), P.latao, .03); cubo((0, y - .025, .80), (.72, .03, .25), luzm((1, .55, .17), 1.6), .02)
    for k in range(13): cubo((-.32 + k * .0533, y - .043, .85), (.007, .005, .06 if k % 3 else .10), P.tinta, 0)
    txt('SERENATA', (0, y - .043, .745), .078, P.tinta, 'placa'); cubo((.09, y - .046, .82), (.011, .006, .2), mat('ag', (.6, .02, .02), (.7, .04, .03), 4), 0)
    for x, r in ((-.45, .10), (0, .085), (.45, .10)):
        cil((x, y - .06, .44), r, .12, osso, (PI / 2, 0, 0), .02); cil((x, y - .125, .44), r * .55, .02, P.latao, (PI / 2, 0, 0)); cubo((x, y - .125, .44 + r * .7), (.012, .02, .04), P.tinta, 0)
    return {'marca': (0, y, .75)}

def relogio(P, v):
    r90 = (PI / 2, 0, 0); cil((0, 0, 0), 1, .26, P.latao, r90, .10); toro((0, -.11, 0), .93, .055, P.latao, r90); toro((0, .11, 0), .93, .05, P.latao, r90)
    cil((0, 0, 1.10), .10, .2, P.latao); cil((0, 0, 1.24), .15, .16, P.latao, bev=.02, v=24); toro((0, 0, 1.46), .22, .038, P.latao, r90)
    if v.startswith('verso'):
        y = .135; ini, ano = ('A. P.', '1931') if v == 'verso-ap' else ('J. B.', '1928'); esc = mat('grav', (.035, .015, .005), (.07, .03, .01), 5, .7, 0, 0)
        for R in (.80, .755): toro((0, y, 0), R, .008, esc, r90)
        for k in range(48): a = k * PI / 24; cubo((.7775 * math.cos(a), y, .7775 * math.sin(a)), (.05, .006, .010), esc, 0, (0, -a + .7, 0))
        txt(ini, (0, y + .004, .14), .56, esc, 'texto', True); txt(ano, (0, y + .004, -.36), .33, esc, 'texto', True)
        tubo([(-.42, y, -.12), (-.1, y, -.16), (.1, y, -.10), (.42, y, -.14)], .011, esc)
        for k in range(26):
            x, z, a = random.uniform(-.65, .65), random.uniform(-.65, .65), random.uniform(0, PI); l = random.uniform(.05, .2)
            if x * x + z * z < .42: risco([(x, y + .001, z), (x + l * math.cos(a), y + .001, z + l * math.sin(a))], .0028, P.latao_velho)
        return {'gravacao': (0, y, .0)}
    mos = mat('mos', (.66, .56, .40), (.86, .78, .62), 3, .35, 0, .03, manchas=[((.45, -.14, -.45), .22, (.42, .28, .13), .2)] if v == 'frente' else None)
    y = -.14; cil((0, y + .01, 0), .87, .02, mos, r90, .002)
    for k, n in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')):
        a = PI / 2 - k * PI / 6; txt(n, (.68 * math.cos(a), y - .004, .68 * math.sin(a)), .19, P.tinta, 'texto', ang=a - PI / 2)
    for k in range(60): a = k * PI / 30; cubo((.82 * math.cos(a), y - .003, .82 * math.sin(a)), (.045 if k % 5 == 0 else .025, .004, .012 if k % 5 == 0 else .006), P.tinta, 0, (0, -a, 0))
    if v == 'frente': txt('REGÊNCIA', (0, y - .004, .30), .125, P.tinta, 'texto')
    else:  # mostrador refeito: cada letra de um jeito
        x = -.33
        for c, f, t, dz in zip('REGÊNCIA', ('texto', 'fina', 'placa', 'fina', 'texto', 'placa', 'fina', 'placa'), (.125, .13, .108, .125, .14, .11, .115, .12), (0, .012, -.008, .02, -.012, .01, 0, -.018)):
            txt(c, (x, y - .004, .30 + dz), t, P.tinta, f, ang=random.uniform(-.09, .09)); x += .094
    for ang, l, w in ((2.55, .40, .05), (.95, .60, .034)):
        cubo((l / 2 * math.cos(ang), y - .02, l / 2 * math.sin(ang)), (l, .008, w), P.azul, .003, (0, -ang, 0)); esf((l * .72 * math.cos(ang), y - .02, l * .72 * math.sin(ang)), w * 1.05, P.azul, (1, .1, 1))
    cil((0, y - .025, 0), .05, .02, P.latao, r90); cil((0, y - .003, -.36), .15, .004, mos, r90, .001); toro((0, y - .004, -.36), .15, .006, P.tinta, r90); cubo((.03, y - .01, -.32), (.012, .004, .12), P.azul, 0, (0, .7, 0))
    return {'mostrador': (0, y, .30)}

def camera(P, v):
    cour = mat('cour', (.014, .012, .012), (.04, .034, .032), 26, .55, 0, .9, edge=(.16, .12, .09)); r90 = (PI / 2, 0, 0)
    cubo((0, 0, .55), (2.1, .62, .95), cour, .10); cubo((0, 0, 1.08), (2.1, .60, .24), P.cromo, .06); cubo((0, 0, .10), (2.1, .60, .12), P.cromo, .05); cubo((0, 0, 1.28), (.72, .46, .24), P.cromo, .06)
    for x, r in ((-.75, .17), (.75, .20), (.45, .09)): cil((x, 0, 1.25), r, .14, P.cromo, bev=.02, v=36)
    for s in (-1, 1): toro((s * 1.07, 0, 1.0), .06, .016, P.cromo, (0, 0, 0))
    if v.startswith('verso'):
        y = .315; cil((-.55, y, .5), .10, .03, mat('verm', (.3, .01, .01), (.5, .02, .02), 5, .15), r90); toro((-.55, y + .01, .5), .10, .02, P.cromo, r90); cubo((0, y - .05, 1.28), (.30, .10, .13), P.escuro, .02)
        cubo((.18, y + .005, .52), (.86, .03, .34), P.latao_velho, .015); txt('PROP. DE', (.18, y + .024, .61), .085, P.tinta, 'texto', True); txt('R. MOURA', (.18, y + .024, .48), .155, P.tinta, 'placa', True)
        cl = mat('riscado', (.8, .6, .3), (1, .8, .45), 6, .3, 1, 0)
        for k in range(5): risco([(-.18 + random.uniform(-.03, .03), y + .026, .40 + k * .035), (.2, y + .028, .45 + k * .03), (.55 + random.uniform(-.05, .03), y + .026, .42 + k * .036)], .006, cl)
        return {'placa': (.18, y, .5)}
    y = -.31; cil((0, y - .10, .55), .50, .22, P.cromo, r90, .02); cil((0, y - .27, .55), .43, .16, P.preto, r90, .02, v=72); toro((0, y - .35, .55), .37, .045, P.cromo, r90)
    for k in range(36): a = k * PI / 18; cubo((.44 * math.cos(a), y - .27, .55 + .44 * math.sin(a)), (.022, .13, .022), P.preto, .004, (0, -a, 0))
    cil((0, y - .345, .55), .30, .01, P.escuro, r90, .002)
    lente = mat('lente', (.02, .02, .06), (.05, .04, .12), 2, .03, 0, 0, coat=1); esf((0, y - .30, .55), .31, lente, (1, .30, 1))
    txt('LUMAR', (0, y + .005 - .32, 1.29) if False else (0, -.235, 1.29), .15, P.tinta, 'placa'); cubo((-.62, -.305, 1.08), (.22, .03, .12), P.escuro, .02)
    for a in range(8): t = -PI * .8 + a * .24; txt('· ' , (.40 * math.cos(t), y - .36, .55 + .40 * math.sin(t)), .06, P.papel)
    if v == 'fungo':
        f = mat('fungo', (.62, .66, .60), (.85, .88, .8), 6, .9, 0, 0, brilho=.25); random.seed(11)
        def ramo(x, z, a, n, e):
            pts = []
            for k in range(n):
                q = max(0, 1 - (x * x + z * z) / .31 ** 2) ** .5; pts.append((x, y - .305 - .093 * q, .55 + z)); a += random.uniform(-.45, .45); x += .024 * math.cos(a); z += .024 * math.sin(a)
                if x * x + z * z > .27 ** 2: break
                if n > 3 and random.random() < .42: ramo(x, z, a + random.choice((-.8, .8)), n - 2, e * .72)
            if len(pts) > 1: risco(pts, e, f)
        for a in range(7): ramo(-.07, .05, a * .9, 9, .0042)
        return {'lente': (-.05, y - .39, .60)}
    return {'lente': (0, y - .39, .55)}

def livro(P, v):
    capa = mat('capa', (.02, .075, .05), (.05, .15, .10), 5, .75, 0, .5, edge=(.32, .30, .18), manchas=[((.42, -.27, .45), .28, (.05, .06, .03), .3)]); ouro = mat('ouro', (.6, .4, .12), (.95, .7, .28), 6, .35, 1, .1)
    folha = mat('folha', (.58, .45, .27), (.78, .65, .44), 5, .9, 0, .1)
    if v == 'capa':
        cubo((0, 0, 1.0), (1.32, .36, 1.92), folha, .01); cubo((0, -.21, 1.0), (1.44, .06, 2.05), capa, .02); cubo((0, .21, 1.0), (1.44, .06, 2.05), capa, .02); cubo((-.71, 0, 1.0), (.07, .46, 2.05), capa, .03)
        y = -.243
        for w, h in ((1.18, 1.78), (1.08, 1.68)):
            for s in (-1, 1): cubo((.02 + s * w / 2, y, 1.0), (.013, .008, h), ouro, 0); cubo((.02, y, 1.0 + s * h / 2), (w, .008, .013), ouro, 0)
        txt('RECEITAS', (.02, y - .003, 1.50), .185, ouro, 'placa'); txt('DA SERRA', (.02, y - .003, 1.27), .185, ouro, 'placa')
        forma([(-.05, 0), (-.28, .12), (-.32, .3), (-.2, .34), (.2, .34), (.32, .3), (.28, .12), (.05, 0)], .006, ouro, (.02, y, .55), bev=.002, curvo=True)
        for x in (-.14, .02, .18): tubo([(x, y - .003, .95), (x + .04, y - .003, 1.02), (x - .02, y - .003, 1.08)], .012, ouro)
        return {'capa': (0, y, 1.4)}
    claro = mat('claro', (.95, .95, .93), (1, 1, 1), 5, .6, 0, .02) if v == 'trocada' else folha
    def lv():
        cubo((0, 0, -.02), (2.9, 2.0, .06), capa, .02)
        for s in (-1, 1):
            vs, fs = [], []; nx = 24
            for j in range(2):
                for i in range(nx + 1):
                    t = i / nx; x = s * (.0 + 1.36 * t); z = .02 + .22 * math.sin(min(1, t * 2.4) * PI / 2) * (1 - .55 * t); vs.append((x, -.92 + 1.84 * j, z))
            for i in range(nx): fs.append((i, i + 1, nx + 2 + i, nx + 1 + i) if s > 0 else (i + 1, i, nx + 1 + i, nx + 2 + i))
            for k in range(6 if s < 0 else 5):
                me = bpy.data.meshes.new('p'); me.from_pydata([(x * (1 - .006 * k), y_, z - .016 * k) for x, y_, z in vs], [], fs); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o)
                for p in me.polygons: p.use_smooth = True
                me.materials.append(claro if (s > 0 and k == 0) else folha)
        z = .235; q = (0, 0, 0)
        for i, (t, h, f, tm) in enumerate((('RECEITAS', .52, 'placa', .19), ('DA SERRA', .30, 'placa', .19), ('colhidas por', .02, 'fina', .12), ('D. Eulália Prates', -.16, 'texto', .145), ('1919' if v != 'trocada' else '1919', -.62, 'texto', .14))): txt(t, (.70, h, z - .02), tm, P.tinta, f, rot=(0, .10, 0))
        for k in range(12): cubo((-.70 - (.08 if k == 11 else 0), .68 - k * .115, z - .025), (.98 if k != 11 else .8, .022, .003), mat('l', (.15, .1, .07), (.3, .2, .12), 40, .9), 0, (0, -.10, 0))
        if v != 'trocada': txt('para a Nena', (.72, -.38, z - .015), .15, P.azul, 'mao', rot=(0, .10, .1))
        tubo([(.02, .95, .05), (.03, .2, .13), (.05, -.8, .10), (.12, -1.15, -.03)], .018, P.vinho)
    grupo(novos(lv), (0, 0, .3), (.62, 0, 0)); return {'rosto': (.70, 0, .5)}

def filtro(P, v):
    pts = [((.12, .80, 1.35), .50, (.17, .055, .025), .3)] if v == 'verso-def' else None
    barro = mat('barro', (.36, .115, .045), (.58, .22, .10), 3, .85, 0, .45, edge=(.75, .42, .25), manchas=pts); fr = (lambda r, z, a: r)
    torno([(.001, 0), (.66, 0), (.72, .05), (.80, .45), (.82, .9), (.76, 1.18), (.70, 1.24), (.70, 1.27), (.001, 1.27)], barro); torno([(.001, 1.27), (.74, 1.27), (.78, 1.31), (.84, 1.7), (.85, 2.1), (.80, 2.32), (.74, 2.36), (.001, 2.36)], barro)
    torno([(.001, 2.36), (.83, 2.36), (.86, 2.40), (.80, 2.48), (.4, 2.58), (.10, 2.62), (.09, 2.68), (.15, 2.74), (.10, 2.80), (.001, 2.81)], barro)
    fx = mat('fx', (.62, .5, .33), (.8, .68, .48), 6, .9, 0, .3)
    for z, R in ((.62, .815), (.70, .82), (1.86, .852), (1.94, .855)): toro((0, 0, z), R, .012, fx)
    if v.startswith('verso'):
        if v == 'verso-def':
            random.seed(3); a = PI / 2; z = 2.30; pts = []
            while z > .95: R = .857 if z > 1.35 else (.775 if z > 1.22 else .80); pts.append((R * math.cos(a), R * math.sin(a), z)); z -= .06; a += random.uniform(-.10, .085)
            risco(pts, .013, P.escuro); q = pts[8]; b = math.atan2(q[1], q[0]); risco([q] + [(.857 * math.cos(b - k * .07), .857 * math.sin(b - k * .07), q[2] - .035 * k + random.uniform(-.02, .02)) for k in range(1, 6)], .009, P.escuro)
            return {'trinca': (.0, .85, 1.75)}
        return {'costas': (0, .85, 1.7)}
    y = -.86; cil((0, -.86, .28), .075, .2, P.latao, (PI / 2, 0, 0)); cil((0, -1.0, .26), .06, .2, P.latao); cubo((0, -1.0, .40), (.30, .06, .05), P.latao, .02); cil((0, -1.0, .15), .045, .08, P.latao, r2=.055)
    o = esf((0, -.80, 1.62), .34, fx, (1, .22, .62)); txt('PUREZA', (0, -.885, 1.62), .135, P.azul, 'placa'); return {'selo': (0, -.88, 1.62)}

def bule(P, v):
    fer = [((-.22, .80, .62), .20, (.02, .014, .012), .72), ((.22, .78, .36), .12, (.02, .014, .012), .7), ((-.38, .70, .28), .07, (.02, .014, .012), .7)]
    hal = [(p, r * 1.55, (.42, .14, .04), .55) for p, r, _, _ in fer]
    ag = mat('ag', (.62, .66, .62), (.82, .84, .78), 3, .16, 0, .04, manchas=(hal + fer) if v == 'verso-def' else None, coat=.8); az = mat('az', (.01, .05, .15), (.02, .10, .25), 3, .15, 0, .03, coat=.8)
    torno([(.001, 0), (.70, 0), (.76, .04), (.82, .3), (.80, .7), (.66, 1.1), (.54, 1.3), (.54, 1.34)], ag); toro((0, 0, .02), .74, .03, az); toro((0, 0, 1.34), .55, .032, az)
    torno([(.56, 1.35), (.50, 1.42), (.25, 1.52), (.05, 1.55), (.001, 1.55)], ag); esf((0, 0, 1.62), .085, az)
    tubo([(-.70, 0, .42), (-1.0, 0, .62), (-1.12, 0, .95), (-1.34, 0, 1.22)], .13, ag, raios=[1.5, 1.1, .75, .6]); toro((-1.345, 0, 1.225), .07, .02, az, (0, -.7, 0))
    tubo([(.58, 0, 1.18), (.98, 0, 1.22), (1.14, 0, .85), (.98, 0, .45), (.76, 0, .34)], .058, az, res=8)
    fl = -1 if v == 'frente' else 1
    for a, z, s in ((0, .62, 1), (.42, .45, .7), (-.42, .45, .7)):
        if v == 'verso-def': break
        R = .835; x, y = R * math.sin(a), fl * R * math.cos(a)
        for k in range(5): b = k * 2 * PI / 5; esf((x * 1 + .09 * s * math.cos(b), y, z + .09 * s * math.sin(b)), .06 * s, az, (1, .16, 1))
        esf((x, y * 1.01, z), .04 * s, P.latao, (1, .3, 1))
    return {'lascas': (-.22, .80, .62)} if v == 'verso-def' else {'esmalte': (0, fl * .82, .62)}

def broche(P, v):
    es = mat('es', (.008, .035, .13), (.02, .09, .28), 4, .12, 0, .05, coat=1); cr = mat('cr', (.65, .58, .45), (.85, .78, .62), 5, .2, 0, .03, coat=1)
    corpo = [(-1.02, .30), (-.80, .46), (-.55, .42), (-.25, .28), (.02, .34), (.35, .72), (.80, 1.06), (1.22, 1.20, 1), (1.02, .86), (.72, .42), (.55, .12), (.80, -.12), (1.28, -.52, 1), (.80, -.36), (.62, -.32), (.72, -.62), (.86, -1.05, 1), (.44, -.60), (.18, -.26), (-.10, -.22), (-.20, -.52), (-.10, -.98), (.10, -1.30, 1), (-.38, -1.02), (-.62, -.50), (-.66, -.10), (-.86, .10), (-1.05, .20), (-1.30, .16, 1)]
    forma(corpo, .10, P.latao, bev=.035, curvo=True)
    if v.startswith('verso'):
        y = .09; cil((-.05, y + .06, .03), .028, 1.25, P.latao, (0, PI / 2, 0)); cubo((-.62, y + .03, .03), (.14, .10, .14), P.latao, .03); cubo((.55, y + .03, .03), (.12, .10, .12), P.latao, .03)
        esc = mat('grav', (.035, .015, .005), (.07, .03, .01), 5, .7, 0, 0); txt('p/ Celina', (.12, y + .004, .22), .27, esc, 'mao', True, ang=.0); return {'dedicatoria': (.12, y, .22)}
    y = -.075; en = [(q[0] * .90 - .0, q[1] * .88 + .01, *q[2:]) for q in corpo]; forma(en, .03, es, (0, y, 0), bev=.012, curvo=True)
    forma([(-.90, .20), (-.70, .06), (-.55, -.02), (-.30, -.06), (0, -.02), (.25, .10), (.05, .16), (-.3, .14), (-.6, .22)], .02, cr, (0, y - .035, 0), bev=.01, curvo=True)
    ped = vidro((.9, .97, 1), .01); lum = mat('lum', (.75, .85, .9), (1, 1, 1), 9, .05, .4, 0, brilho=.35)
    for k in range(7):
        t = k / 6; x, z = .16 + .82 * t, .40 + .60 * t ** .9; r = .062 - .022 * t; toro((x, y - .045, z), r, .014, P.latao, (PI / 2, 0, 0))
        if k == 2 and v == 'frente-def': cil((x, y - .04, z), r * .85, .02, P.escuro, (PI / 2, 0, 0)); buraco = (x, y, z); continue
        o = esf((x, y - .05, z), r * .95, lum, (1, .55, 1)); 
    toro((-.86, y - .035, .31), .045, .012, P.latao, (PI / 2, 0, 0)); esf((-.86, y - .04, .31), .040, mat('rubi', (.45, .0, .01), (.7, .01, .02), 5, .05, 0, 0, coat=1, brilho=.3))
    return {'pedra': buraco if v == 'frente-def' else (.4, y, .6)}

def alianca(P, v):
    vel = mat('vel', (.13, .006, .014), (.26, .015, .03), 9, .95, 0, .9, edge=(.45, .12, .12))
    if v == 'fechada':
        cubo((0, 0, .42), (1.5, 1.2, .62), vel, .14, seg=8); cubo((0, 0, .98), (1.5, 1.2, .46), vel, .16, seg=8); cubo((0, 0, .745), (1.53, 1.23, .035), P.latao, .01); cubo((0, -.63, .74), (.24, .06, .20), P.latao, .02); cil((0, -.67, .74), .05, .04, P.latao, (PI / 2, 0, 0)); return {'caixa': (0, -.6, .7)}
    cet = mat('cet', (.55, .43, .30), (.78, .66, .50), 4, .4, 0, .2)
    cubo((0, .1, .20), (2.2, 1.5, .40), vel, .12, seg=8); cubo((0, .1, .42), (2.0, 1.3, .05), cet, .02); cubo((0, .95, 1.15), (2.2, .34, 1.55), vel, .14, (-.18, 0, 0), 8); cubo((0, .78, 1.13), (1.9, .06, 1.25), cet, .02, (-.18, 0, 0)); txt('OURIVES MOTA', (0, .715, 1.42), .13, P.latao, 'texto', rot=(PI / 2 - .18, 0, 0))
    novo = v == 'nova'; ouro = mat('ouro', (.75, .42, .09), (1, .68, .22), 5, .22 if novo else .30, 1, .05, edge=(1, .9, .6)); R, H = .74, .36; z0 = .72
    torno([(R - .07, -H / 2), (R - .02, -H / 2 - .012), (R, -H / 2 + .03), (R + .012, 0), (R, H / 2 - .03), (R - .02, H / 2 + .012), (R - .07, H / 2), (R - .075, 0), (R - .07, -H / 2)], ouro, (0, -.05, z0), 128)
    g = P.escuro if novo else mat('gasta', (.13, .06, .015), (.30, .16, .05), 14, .6, .3, 0)
    for c, a in zip('T . E . L .'.split(' '), (-.62, -.44, -.12, .06, .38, .56)):
        c = c; a2 = a * 1.0; txt(c, ((R + .013) * math.sin(a2), -.05 - (R + .013) * math.cos(a2), z0), .30, g, 'texto', rot=(PI / 2, 0, a2), ext=.004 if novo else .001)
    random.seed(5); cl = mat('cl', (.3, .15, .04), (1, .85, .5), 20, .3, 1, 0)
    for k in range(90 if novo else 40):
        a = random.uniform(-1.3, 1.3); z = random.uniform(-.14, .14); d = random.uniform(.03, .16); s = random.uniform(-.10, .10)
        if novo and abs(z) < .10 and -.75 < a < .7 and random.random() < .8: continue
        risco([((R + .011) * math.sin(a + d * t), -.05 - (R + .011) * math.cos(a + d * t), z0 + z + s * t) for t in (0, .5, 1)], .0035, cl)
    return {'gravacao': (0, -.05 - R, z0)}

def santo(P, v):
    cap = mat('cap', (.03, .09, .15), (.07, .19, .27), 5, .6, 0, .4, edge=(.5, .32, .18)); tun = mat('tun', (.30, .13, .055), (.50, .25, .11), 5, .6, 0, .5, edge=(.68, .45, .26)); pele = mat('pele', (.52, .30, .17), (.70, .45, .28), 4, .5, 0, .2, edge=(.4, .22, .1)); mad = mat('nua', (.20, .085, .035), (.42, .21, .10), 3, .7, 0, .5, stretch=(5, 5, .5))
    costas = v.startswith('verso')
    def dob(r, z, a): return r * (1 + (.075 * math.cos(a * 11 + z * 2) + .035 * math.cos(a * 5)) * min(1, max(0, (1.7 - z)))) * (.86 if abs(math.sin(a)) > .5 else 1)
    cil((0, 0, .10), .66, .20, P.madeira_v, v=8, bev=.03); cil((0, 0, .24), .56, .10, P.latao_velho, v=8, bev=.02)
    torno([(.50, .28), (.48, .5), (.42, .9), (.37, 1.3), (.36, 1.6), (.28, 1.82), (.14, 1.92)], tun, fn=dob)
    def capa(r, z, a): b = (a + PI / 2) % (2 * PI); b = min(b, 2 * PI - b); return r * (1 + .06 * math.cos(a * 9 + z)) if b > .62 else r * .72
    torno([(.60, .29), (.57, .6), (.50, 1.0), (.46, 1.4), (.45, 1.65), (.34, 1.88), (.17, 1.98)], mad if costas else cap, fn=capa, n=128)
    cil((0, 0, 1.98), .11, .2, pele); esf((0, -.02, 2.24), .23, pele, (.86, .92, 1.12)); cab = mat('cab', (.05, .02, .01), (.12, .05, .025), 9, .7, 0, .6); esf((0, .05, 2.30), .235, cab, (.93, .95, 1.03)); esf((0, -.13, 2.09), .13, cab, (.95, .7, 1.2)); esf((0, -.245, 2.23), .032, pele, (.8, 1, 1.5))
    for s in (-1, 1): esf((s * .075, -.215, 2.29), .022, P.escuro, (1.2, .5, .8)); tubo([(s * .40, -.05, 1.62), (s * .42, -.28, 1.30), (s * .10, -.46, 1.42)], .105, tun, raios=[1, 1.1, .8]); esf((s * .035, -.50, 1.50), .06, pele, (.7, .8, 1.7), (-.3, 0, 0))
    toro((0, .16, 2.36), .36, .024, P.latao, (PI / 2, 0, 0)); [cubo((.36 * math.cos(a), .16, 2.36 + .36 * math.sin(a)), (.10, .02, .03), P.latao, .005, (0, -a, 0)) for a in [k * PI / 6 for k in range(12)]]
    tubo([(-.30, -.34, 1.05), (0, -.44, 1.0), (.30, -.34, 1.05)], .03, P.latao_velho); random.seed(8)
    def furo(a, z, r, lado):
        bpy.context.view_layer.update(); o = Vector((.95 * math.sin(a), lado * 3, z)); ok, p, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), o, Vector((-.42 * math.sin(a) / 3, -lado, 0)).normalized())
        if ok: esf(p, r, P.escuro, (1, .5, 1))
    if v == 'frente-def':  # furos iguais, em fila: broca, não cupim
        for i in range(4):
            for j in range(3): z = .55 + i * .16; a = -.33 + j * .33 + (.16 if i % 2 else 0); furo(a * .8, z, .034, -1)
        return {'furos': (0, -.45, .8)}
    if v == 'verso':
        for k in range(34): furo(random.uniform(-.55, .45), random.uniform(.45, 1.7) if k > 14 else random.uniform(.9, 1.3), random.choice((.012, .018, .026, .042)), 1)
        return {'costas': (0, .5, 1.0)}
    if v == 'verso-def': return {'costas': (0, .5, 1.0)}
    return {'manto': (0, -.45, .8)}

def acordeao(P, v):
    ver = mat('ver', (.30, .008, .014), (.62, .04, .05), 2.2, .16, .1, .02, coat=1); osso = mat('osso', (.70, .62, .48), (.88, .82, .68), 6, .25, 0, .03, coat=.4); fole = mat('fole', (.012, .02, .025), (.03, .05, .06), 5, .6, 0, .3, edge=(.2, .22, .2))
    for s, w in ((-1, .55), (1, .62)): cubo((s * 1.18, 0, .95), (w, .85, 1.75), ver, .10, seg=8); cubo((s * (1.18 - s * 0 - .0) - s * w / 2 * .98, 0, .95), (.05, .88, 1.78), P.latao, .015)
    n = 11
    for k in range(n):
        x = -.82 + k * 1.62 / (n - 1); g = 1.62 - .02 * abs(k - n / 2); cubo((x, 0, .95), (.085, .80, g), fole, .03); cubo((x + .07, 0, .95), (.06, .66, g - .14), P.vinho, .01); 
        for sz in (-1, 1):
            for sy in (-1, 1): cubo((x, sy * .37, .95 + sz * (g / 2 - .05)), (.095, .09, .12), P.latao, .015)
    if v.startswith('verso'):
        for s in (-1, 1): tubo([(s * 1.2, .42, 1.65), (s * 1.12, .72, 1.3), (s * 1.12, .72, .6), (s * 1.2, .42, .25)], .06, P.madeira, raios=[1, 1.6, 1.6, 1]); cubo((s * 1.2, .43, 1.66), (.2, .06, .12), P.latao, .02); cubo((s * 1.2, .43, .24), (.2, .06, .12), P.latao, .02)
        if v == 'verso-def':
            fita = mat('fita', (.60, .47, .28), (.80, .66, .42), 8, .75, 0, .4)
            cubo((-.10, .435, 1.05), (.72, .02, .26), fita, .004, (0, .25, 0)); cubo((-.05, .447, 1.02), (.62, .02, .22), fita, .004, (0, -.45, 0)); return {'fita': (-.08, .45, 1.03)}
        return {'fole': (0, .42, .95)}
    y = -.43; cubo((1.18, y - .10, .95), (.52, .20, 1.62), osso, .02)
    for k in range(13): cubo((1.18, y - .205, .20 + k * .125), (.52, .02, .006), P.escuro, 0)
    for k in (0, 1, 3, 4, 5, 7, 8, 10, 11): cubo((1.08, y - .23, .262 + k * .125), (.30, .07, .07), P.preto, .012)
    for i in range(4):
        for j in range(7): cil((-1.33 + i * .10, y - .03, .35 + j * .20 + (i % 2) * .06), .034, .05, osso, (PI / 2, 0, 0), .01)
    lum = mat('lum', (.75, .85, .9), (1, 1, 1), 9, .05, .4, 0, brilho=.6); L = {'R': ['110', '101', '110', '101', '101'], 'U': ['101', '101', '101', '101', '111'], 'T': ['111', '010', '010', '010', '010'], 'H': ['101', '101', '111', '101', '101']}
    cubo((0, y + .0, .95), (1.42, .03, .52), P.preto, .02)
    for i, c in enumerate('RUTH'):
        for r_, lin in enumerate(L[c]):
            for q, b in enumerate(lin):
                if b == '1': esf((-.56 + i * .33 + q * .075, y - .03, 1.12 - r_ * .083), .030, lum, (1, .6, 1))
    return {'nome': (0, y, .95)}

# id: (função, {vista: elevação}, giro)  — vistas que começam com "verso" são vistas por trás
CAT = {
 'guardachuva': (guardachuva, ['frente:dm', 'verso:dm', 'verso-b:b'], 8),
 'mala': (mala, ['frente:frente', 'verso:verso', 'aberto:aberta'], 14),
 'radio': (radio, ['frente:frente', 'verso:verso', 'verso-def:verso-def'], 16),
 'relogio': (relogio, ['frente:frente', 'frente-def:refeito', 'verso-ap:verso-ap', 'verso-jb:verso-jb'], 13),
 'camera': (camera, ['frente:frente', 'frente-def:fungo', 'verso:verso'], 15),
 'livro': (livro, ['frente:capa', 'aberto:aberto', 'aberto-def:trocada'], 18),
 'filtro': (filtro, ['frente:frente', 'verso:verso', 'verso-def:verso-def'], 14),
 'bule': (bule, ['frente:frente', 'verso:verso', 'verso-def:verso-def'], 6),
 'broche': (broche, ['frente:frente', 'frente-def:frente-def', 'verso:verso'], 10),
 'alianca': (alianca, ['frente:fechada', 'aberto:gasta', 'aberto-def:nova'], 14),
 'santo': (santo, ['frente:frente', 'frente-def:frente-def', 'verso:verso', 'verso-def:verso-def'], 14),
 'acordeao': (acordeao, ['frente:frente', 'verso:verso', 'verso-def:verso-def'], 14),
}
def fazer(id_):
    fn, vistas, giro = CAT[id_]
    for vv in vistas:
        nome, var = vv.split(':'); S = limpar(); P = M(); marcas = fn(P, var); bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); pts = []
        for o in S.objects:
            if o.type in ('MESH', 'CURVE', 'FONT'):
                e = o.evaluated_get(dg); me = e.to_mesh(); vs = me.vertices; pas = max(1, len(vs) // 400); pts += [e.matrix_world @ vs[i].co for i in range(0, len(vs), pas)]; e.to_mesh_clear()
        mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)]); ce = (mn + mx) / 2; tam = (mx - mn).length
        costas = nome.startswith('verso'); abre = nome.startswith('aberto'); el = math.radians({'mala': 40, 'alianca': 24, 'livro': 16}.get(id_, 10) if abre else (4 if id_ in ('relogio', 'broche') else 11)); az = math.radians(-giro if not abre else -6) + (PI if costas else 0)
        d = tam * 3.4; cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; cd.lens = 100
        cam.location = ce + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d; cam.rotation_euler = (ce - cam.location).to_track_quat('-Z', 'Y').to_euler()
        config(1100, 1100, 20 if RAPIDO else 64, .35)
        if RAPIDO: S.render.resolution_percentage = 40
        bpy.context.view_layer.update(); 
        # enquadra: ajusta a lente para o objeto ocupar ~92%
        for _ in range(3):
            q = [world_to_camera_view(S, cam, p) for p in pts]; ext = max(max(abs(a.x - .5), abs(a.y - .5)) for a in q) * 2; cd.lens *= .93 / ext; bpy.context.view_layer.update()
        rig = bpy.data.objects.new('rig', None); S.collection.objects.link(rig); k = tam / 3.7
        def L(t, p, e, c, s): luz(t, Vector(p) * k, e * k * k, c, s * k, (0, 0, 0), rig)
        L('AREA', (-3.2, -4.0, 4.4), 400, (1, .74, .48), 1.7); L('AREA', (3.6, 2.4, 2.6), 300, (.22, .68, .78), 1.4); L('AREA', (4.2, -4.2, .6), 75, (1, .42, .28), 2.6); L('AREA', (-1, -6.5, .4), 55, (1, .9, .78), 3.2); L('AREA', (-4.2, 2.0, 1.0), 110, (1, .6, .25), 1)
        rig.location = ce; rig.rotation_euler = (0, 0, az); mundo((.05, .065, .08), .75)
        MARCAS.setdefault(id_, {})[nome] = {m: [round(w.x, 4), round(1 - w.y, 4)] for m, p in marcas.items() for w in [world_to_camera_view(S, cam, Vector(p))]}
        render(f'obj_{id_}_{nome}'); json.dump(MARCAS[id_], open(os.path.join(SAIDA, f'marcas_{id_}.json'), 'w'))
if __name__ == '__main__':
    for i in [a for a in sys.argv[1:] if not a.startswith('--')] or CAT: 
        try: fazer(i)
        except Exception as e: import traceback; traceback.print_exc(); print('FALHOU', i, e, flush=True)

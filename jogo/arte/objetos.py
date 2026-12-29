"""Os 12 objetos das noites 1 a 3 e os 7 das noites 4 a 7. Uso: python3 objetos.py [id ...] [--rapido]"""
import sys
from base import *
import numpy as np
import escultura as E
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
        txt(ini, (0, y + .004, .30), .52, esc, 'texto', True); txt(ano, (0, y + .004, -.10), .42, esc, 'texto', True)
        tubo([(-.42, y, -.40), (-.1, y, -.44), (.1, y, -.38), (.42, y, -.42)], .011, esc)
        for k in range(26):
            x, z, a = random.uniform(-.65, .65), random.uniform(-.65, .65), random.uniform(0, PI); l = random.uniform(.05, .2)
            if x * x + z * z < .42: risco([(x, y + .001, z), (x + l * math.cos(a), y + .001, z + l * math.sin(a))], .0028, P.latao_velho)
        return {'gravacao': (0, y, .10)}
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
    return {'mancha': (.45, y, -.45)} if v == 'frente' else {'mostrador': (0, y, .30)}

def camera(P, v):
    cour = mat('cour', (.014, .012, .012), (.04, .034, .032), 26, .55, 0, .9, edge=(.16, .12, .09)); r90 = (PI / 2, 0, 0)
    cubo((0, 0, .55), (2.1, .62, .95), cour, .10); cubo((0, 0, 1.08), (2.1, .60, .24), P.cromo, .06); cubo((0, 0, .10), (2.1, .60, .12), P.cromo, .05); cubo((0, 0, 1.28), (.72, .46, .24), P.cromo, .06)
    for x, r in ((-.75, .17), (.75, .20), (.45, .09)): cil((x, 0, 1.25), r, .14, P.cromo, bev=.02, v=36)
    for s in (-1, 1): toro((s * 1.07, 0, 1.0), .06, .016, P.cromo, (0, 0, 0))
    if v.startswith('verso'):
        y = .315; cil((-.55, y, .5), .10, .03, mat('verm', (.3, .01, .01), (.5, .02, .02), 5, .15), r90); toro((-.55, y + .01, .5), .10, .02, P.cromo, r90); cubo((0, y - .05, 1.28), (.30, .10, .13), P.escuro, .02)
        cubo((.18, y + .005, .52), (.86, .03, .34), P.latao_velho, .015); txt('PROP. DE', (.18, y + .024, .61), .085, P.tinta, 'texto', True); txt('R. MOURA', (.18, y + .024, .48), .155, P.tinta, 'placa', True)
        cl = mat('riscado', (.8, .6, .3), (1, .8, .45), 6, .3, 1, 0)
        for k in range(5): z = (.372, .384, .396, .562, .664)[k]; risco([(-.18 + random.uniform(-.03, .03), y + .026, z), (.2, y + .028, z + .006), (.55 + random.uniform(-.05, .03), y + .026, z - .004)], .004, cl)  # gasta, mas o nome se lê: a lista do fiscal manda conferir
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
    o = torno([(.001, .06), (.36, .055), (.385, .03), (.39, 0), (.39, -.12)], mat('louca', (.80, .74, .60), (.90, .85, .72), 6, .45), (0, -.845, 1.62), 64); o.rotation_euler = (PI / 2, 0, 0); o.scale = (1, .62, 1); txt('PUREZA', (0, -.912, 1.62), .165, mat('anil', (.01, .03, .10), (.02, .05, .16), 6, .6), 'placa', ext=.006); return {'selo': (0, -.88, 1.62)}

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
    brilho = mat('corte', (1, .80, .38), (1, .93, .66), 6, .16, 1, .02, edge=(1, 1, .9)) if novo else None    # metal recém-cortado em volta da letra
    for c, a in zip('T . E . L .'.split(' '), (-.62, -.44, -.12, .06, .38, .56)):
        def poe(ds, dz, r, m, ext): txt(c, ((R + r) * math.sin(a + ds), -.05 - (R + r) * math.cos(a + ds), z0 + dz), .30, m, 'texto', rot=(PI / 2, 0, a + ds), ext=ext)
        if novo:
            for ds, dz in ((-.016, 0), (.016, 0), (0, -.012), (0, .012)): poe(ds, dz, .011, brilho, .002)
        poe(0, 0, .015 if novo else .013, g, .003 if novo else .001)
    random.seed(5); cl = mat('cl', (.3, .15, .04), (1, .85, .5), 20, .3, 1, 0)
    for k in range(26 if novo else 60):      # os riscos ficam no metal; na gravação nova, nenhum passa por cima da letra
        a = random.uniform(-1.3, 1.0); z = random.uniform(-.13, .13); d = random.uniform(.03, .16); s = random.uniform(-.10, .10); fim = max(-.14, min(.14, z + s))
        if novo and a + d > -.80 and a < .74: continue
        risco([((R + .011) * math.sin(a + d * t), -.05 - (R + .011) * math.cos(a + d * t), z0 + z + (fim - z) * t) for t in (0, .5, 1)], .0035, cl)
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

# ================================================================ objetos das noites 4 a 7
def contorno(pts, passo=.012, folga=.4, n=14):
    """Contorno fechado (x, z[, 1 = quina]) -> função de distância 2D (negativa dentro) e a linha suavizada."""
    from scipy.spatial import cKDTree; from scipy.ndimage import map_coordinates; from skimage.measure import points_in_poly
    q = [np.array(p[:2], float) for p in pts]; k = len(q); tg = [np.zeros(2) if len(pts[i]) > 2 else (q[(i + 1) % k] - q[i - 1]) / 2 for i in range(k)]; L = []
    for i in range(k):
        a, b = q[i], q[(i + 1) % k]; ta, tb = tg[i], tg[(i + 1) % k]
        for t in np.linspace(0, 1, n, endpoint=False): L.append(a * (2 * t ** 3 - 3 * t * t + 1) + ta * (t ** 3 - 2 * t * t + t) + b * (3 * t * t - 2 * t ** 3) + tb * (t ** 3 - t * t))
    L = np.array(L); den = np.concatenate([L + (np.roll(L, -1, 0) - L) * t for t in np.linspace(0, 1, 8, endpoint=False)]); mn, mx = L.min(0) - folga, L.max(0) + folga
    X, Z = np.meshgrid(np.arange(mn[0], mx[0], passo), np.arange(mn[1], mx[1], passo), indexing='ij'); g = np.stack([X.ravel(), Z.ravel()], 1); d = cKDTree(den).query(g)[0]; d[points_in_poly(g, L)] *= -1; d = d.reshape(X.shape).astype(np.float32)
    return (lambda x, z: map_coordinates(d, [(x - mn[0]) / passo, (z - mn[1]) / passo], order=1, mode='nearest')), L
def espelha(m): return m + [(-p[0], *p[1:]) for p in reversed(m) if abs(p[0]) > 1e-6]
def gruda(o, x, z, lado=-1, folga=0):
    """Ponto da superfície de o em (x, z), visto de frente (lado -1) ou de trás (+1)."""
    bpy.context.view_layer.update(); ok, p, n, _ = o.ray_cast((x, lado * 9, z), (0, -lado, 0)); return Vector((x, 0, z)) if not ok else p + n * folga
def costura(pts, m, r=.012, ponto=.09, vao=.05, solto=0):
    """Pontos de linha ao longo de uma polilinha."""
    q = [Vector(p) for p in pts]; ac = 0; seg = []; ini = None
    for a, b in zip(q, q[1:]):
        L = (b - a).length; n = max(1, int(L / .01))
        for i in range(n):
            c = a.lerp(b, i / n); t = ac % (ponto + vao)
            if t < ponto: seg.append(c)
            elif seg: seg_fim(seg, m, r, solto); seg = []
            ac += L / n
    if len(seg) > 2: seg_fim(seg, m, r, solto)
def seg_fim(seg, m, r, solto): j = Vector([random.uniform(-solto, solto) for _ in range(3)]); tubo([seg[0], (seg[0] + seg[-1]) / 2 + j, seg[-1]], r, m, res=3)
def verniz(cor=(1, .62, .22), forca=.10):
    """Camada transparente e brilhante: o que está embaixo continua à vista, mas o reflexo passa liso por cima."""
    m = bpy.data.materials.new('verniz'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); g = n.new('ShaderNodeBsdfGlossy'); f = n.new('ShaderNodeFresnel'); x = n.new('ShaderNodeMixShader'); a = n.new('ShaderNodeMath')
    t.inputs[0].default_value = (*(1 - (1 - c) * .35 for c in cor), 1); g.inputs['Roughness'].default_value = .06; f.inputs[0].default_value = 1.5; a.inputs[1].default_value = forca; l.new(f.outputs[0], a.inputs[0]); l.new(a.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m

def violino(P, v):
    ico = v == 'icone'; mad = mat('mad', *(((.20, .045, .012), (.50, .155, .035)) if v == 'verso' else ((.50, .19, .055), (.86, .43, .13)) if ico else ((.30, .085, .022), (.64, .24, .06))), 3.2, .30, 0, .10, stretch=(5, 5, .4), edge=(.72, .38, .15), coat=.7); eb = mat('eb', *(((.045, .022, .016), (.12, .055, .035)) if ico else ((.010, .008, .008), (.035, .026, .022))), 6, .32, 0, .12, stretch=(5, 5, .4), edge=(.22, .15, .10), coat=.3)
    d2, _ = contorno(espelha([(0, .0), (.34, .03), (.68, .17), (.86, .48), (.82, .80), (.72, .98, 1), (.605, 1.12), (.575, 1.32), (.60, 1.52), (.68, 1.66, 1), (.715, 1.86), (.66, 2.14), (.42, 2.36), (0, 2.42)]))
    A, B = (.43, .72), (.315, 1.60)
    def efe(x, z):  # abertura em f, mais larga no meio para se ler a etiqueta lá dentro
        x = np.abs(x); c2 = lambda a, b, ra, rb: E.caps((x, z, 0 * x), (*a, 0), (*b, 0), ra, rb); M1, M2 = (.375, 1.00), (.322, 1.36)
        d = E.uni(c2(M1, M2, .132, .132), E.uni(c2(M1, A, .128, .034), c2(M2, B, .128, .034), .03), .06); d = E.uni(d, c2(A, (.50, .655), .034, .030), .03); d = E.uni(d, c2(B, (.265, 1.655), .034, .028), .03); return E.uni(d, np.minimum(c2((.555, .700), (.555, .705), .066, .066), c2((.212, 1.615), (.212, 1.62), .052, .052)), .03)
    alt = lambda d: .17 + .13 * E.suave(-d, .02, .55)
    def corpo(p, inc=0):  # inc = película de verniz por cima do fundo
        d = d2(p[0], p[2]); h = alt(d); ay = np.abs(p[1]); s = E.corta(d + (.035 if inc else 0), ay - h, .05) - inc
        if inc: return np.maximum(s, -(p[1] - .16))
        s = np.maximum(s, -np.maximum(-(d + .045), ay - .115)); s = np.maximum(s, -np.maximum(d + .10, ay - h + .05)); return np.maximum(s, -np.maximum(efe(p[0], p[2]), p[1] + .02))
    o = E.malha(corpo, ((-.95, .95), (-.36, .36), (-.08, 2.50)), .0125, mad); lado = 1 if v == 'verso' else -1
    from skimage.measure import find_contours
    xs, zs = np.arange(-.95, .95, .02), np.arange(-.05, 2.5, .02); g = d2(*np.meshgrid(xs, zs, indexing='ij')); c = max(find_contours(g, -.075), key=len)[::3]; risco([gruda(o, xs[0] + i * .02, zs[0] + j * .02, lado, -.002) for i, j in c], .010, eb)
    # braço, voluta e cravelhas
    E.malha(lambda p: E.uni(E.caps(p, (0, -.10, 2.36), (0, -.13, 3.86), .125 + .075 * ico, .10 + .080 * ico), E.uni(E.elip(p, (0, .04, 2.40), (.17, .20, .15)), E.caps(p, (0, -.10, 3.86), (0, .06, 4.24), .115 + .06 * ico, .085 + .06 * ico), .06), .08), ((-.4, .4), (-.5, .5), (2.2, 4.55)), .014, mad)
    esp = [(0, .06 + .185 * (1 - k / 26) * math.sin(k * .52 + 2.2) - .13, 4.36 + .185 * (1 - k / 26) * math.cos(k * .52 + 2.2) + .02) for k in range(22)]; tubo(esp, .075 + .045 * ico, mad, raios=[1.15 - .025 * k for k in range(22)], res=8); cil((0, -.07, 4.38), .055 + .04 * ico, .30 + .10 * ico, mad, (0, PI / 2, 0), .02)
    for i, (z, s) in enumerate(((3.93, -1), (4.03, 1), (4.13, -1), (4.22, 1))): y = -.08 + i * .035; cil((s * .15, y, z), .026 + .022 * ico, .24 + .12 * ico, eb, (0, PI / 2, 0)); esf((s * (.30 + .05 * ico), y, z), .075 + .035 * ico, eb, (1, .45, 1)); esf((s * (.372 + .09 * ico), y, z), .017 + .02 * ico, P.latao)
    if v == 'verso':
        risco([gruda(o, 0, z, 1, -.004) for z in np.linspace(.05, 2.36, 40)], .006, eb)
        claro = mat('claro', (.60, .30, .11), (.78, .46, .20), 9, .6); random.seed(9); x = .50; pts = []
        for z in np.linspace(.20, 1.80, 30): x += random.uniform(-.042, .027); pts.append((x, z))
        den = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(pts, pts[1:]) for t in (0, .34, .67)]
        for r, m, f in ((.034, claro, -.021), (.019, P.escuro, .001)): tubo([gruda(o, *q, 1, f) for q in den], r, m, raios=[min(1, .3 + k / 12, .3 + (len(den) - 1 - k) / 12) for k in range(len(den))], res=3)
        for i0, dx in ((8, .05), (17, -.045), (23, .04)): q = pts[i0]; risco([gruda(o, q[0] + dx * k, q[1] + .055 * k, 1, 0) for k in range(5)], .010, P.escuro)
        E.malha(lambda p: corpo(p, .022), ((-.95, .95), (.10, .42), (-.08, 2.50)), .0125, verniz(forca=.07))
        pingo = mat('pingo', (.20, .05, .012), (.34, .09, .02), 4, .05, 0, 0, coat=1)
        for x, z, l in ((-.52, .36, .13), (-.30, .22, .10), (.62, .52, .10), (-.62, .75, .12)): esf(gruda(o, x, z, 1, .012), .030, pingo, (1, .6, l / .03))
        i = 22; return {'racha': tuple(gruda(o, *pts[i], 1))}
    # etiqueta por dentro, encostada na abertura
    eti = mat('eti', (.72, .58, .36), (.92, .80, .58), 5, .8, 0, .05, brilho=.22); inc = math.atan2(1.38 - 1.00, -.325 + .385); c = Vector((-.350, -.150, 1.19)); cubo(c, (.80, .012, .36), eti, .002, (0, -inc, 0))
    u = Vector((math.cos(inc), 0, math.sin(inc))); w = Vector((-u.z, 0, u.x))
    txt('C. Brum', c + w * .052 + Vector((0, -.012, 0)) + u * .0, .215, P.tinta, 'texto', ang=inc); txt('1949', c - w * .092 + Vector((0, -.012, 0)), .19, P.tinta, 'texto', ang=inc)
    # espelho, cordas, cavalete, estandarte, queixeira
    forma([(-.125, 1.72), (.125, 1.72), (.088, 3.86), (-.088, 3.86)], .07, eb, (0, -.32, 0), bev=.022); cubo((0, -.33, 3.88), (.19, .10, .035), mat('osso', (.55, .42, .26), (.75, .6, .4), 6, .4), .008)
    forma([(-.19, 0), (-.21, .05), (-.13, .10), (-.17, .19), (-.10, .25), (0, .27), (.10, .25), (.17, .19), (.13, .10), (.21, .05), (.19, 0), (.07, .05), (-.07, .05)], .04, mat('cav', (.50, .30, .13), (.74, .50, .26), 5, .6), (0, -.37, 1.20), (PI / 2 - .9, 0, 0), .008)
    forma([(-.06, .10), (.06, .10), (.17, .84), (.10, .92), (-.10, .92), (-.17, .84)], .06, eb, (0, -.35, 0), bev=.02); esf((0, -.10, -.03), .055, eb)
    E.malha(lambda p: E.corta(E.elip(p, (-.40, -.34, .27), (.30, .10, .21)), -E.elip(p, (-.42, -.47, .30), (.26, .12, .18)), .03), ((-.8, 0), (-.5, -.2), (0, .55)), .011, eb)
    for i in range(4): x = -.075 + i * .05; tubo([(x * 1.2, -.40, .84), (x * 1.5, -.52, 1.28), (x * 1.1, -.385, 2.6), (x * .9, -.385, 3.88), (x * .6, -.20, 3.96 + .07 * i)], .0075 - .001 * i, P.cromo if i < 3 else P.latao, res=3)
    return {'rotulo': (-.355, -.2, 1.19)}

def boneca(P, v):
    alg = E.mat_cor('algodao', .9, grao=.09, bump=.35, trama=60, sheen=.12); pano = E.mat_cor('chita', .85, grao=.10, bump=.35, trama=52, sheen=.12); la = mat('la', (.26, .055, .014), (.58, .17, .045), 16, .95, 0, .9, edge=(.75, .33, .12)); linha = mat('linha', (.40, .012, .02), (.62, .03, .04), 9, .8); preta = mat('preta', (.03, .015, .012), (.08, .04, .03), 9, .8); crua = mat('crua', (.62, .50, .34), (.85, .74, .55), 9, .9)
    pele, cz, R = (.76, .53, .36), 2.13, .56
    cab = E.malha(lambda p: E.elip(p, (0, 0, cz), (R * 1.06, R * .86, R)) + .006 * E.ruido(p, 7), ((-.7, .7), (-.6, .6), (1.55, 2.9)), .016, alg, lambda q: E.pinta(len(q[0]), pele, *[(.8 * (1 - E.suave(np.sqrt((q[0] - s * .33) ** 2 + (q[2] - 1.97) ** 2), .04, .17)) * (q[1] < 0), (.80, .16, .10)) for s in (-1, 1)], (.35 * (E.ruido(q, 9) * .5 + .5), (.50, .32, .19))))
    # braços e pernas de pano, recheados
    def memb(p):
        d = None
        for s in (-1, 1):
            b = E.fio(p, [(s * .36, 0, 1.40), (s * .52, -.05, 1.20), (s * .60, -.16, .92)], [.12, .125, .11], .04); b = E.uni(b, E.esfera(p, (s * .615, -.18, .80), .125), .03); l = E.fio(p, [(s * .20, 0, .75), (s * .215, -.02, .42), (s * .22, -.04, .20)], [.15, .15, .135], .04); b = np.minimum(b, l); d = b if d is None else np.minimum(d, b)
        return d + .006 * E.ruido(p, 13)
    def cm(q): perna = q[2] < .74; return E.pinta(len(q[0]), pele, ((np.abs(q[0]) < .42) * perna, (.80, .72, .58)), ((np.abs(q[0]) < .42) * perna * (np.sin(q[2] * 42) > .1), (.55, .035, .04)))
    E.malha(memb, ((-.85, .85), (-.42, .3), (.05, 1.72)), .014, alg, cm)
    bota = mat('bota', (.035, .016, .012), (.09, .04, .025), 5, .42, 0, .3, edge=(.38, .20, .11))
    E.malha(lambda p: np.minimum(*[E.uni(E.caps(p, (s * .22, -.03, .24), (s * .22, -.05, .12), .155, .14), E.elip(p, (s * .235, -.17, .09), (.145, .24, .115)), .06) for s in (-1, 1)]), ((-.5, .5), (-.5, .25), (-.06, .45)), .014, bota)
    # vestido de chita rodado com pregas, mangas fofas e gola
    def vest(p):
        a = np.arctan2(p[0], -p[1]); t = np.clip((1.62 - p[2]) / 1.06, 0, 1); r = .20 + .10 * E.suave(t, 0, .25) + .36 * E.suave(t, .18, .95) ** 1.15; liso = (1 - .85 * E.suave(p[1], -.05, .15)) if v == 'verso' else 1; r = r * (1 + .085 * np.sin(a * 11 + 1.5 * t) * E.suave(t, .38, .9) * liso); rr = np.sqrt((p[0] / 1.06) ** 2 + (p[1] / .80) ** 2); d = (rr - r) * .8; d = E.corta(d, np.abs(p[2] - 1.10) - .53, .05); d = np.maximum(d, -np.maximum(rr - r + .05, p[2] - .85))
        for s in (-1, 1): d = E.uni(d, E.elip(p, (s * .345, -.01, 1.46), (.185, .175, .165)), .05)
        return d + .005 * E.ruido(p, 11)
    verde, creme, ver = (.045, .20, .15), (.86, .76, .56), (.66, .05, .045)
    def cv(q):
        a = np.arctan2(q[0], -q[1]); u, w = a * 4.0, q[2] * 6.2; cam = []
        i, j = np.floor(u), np.floor(w); fu, fw = u - i - .5, w - j - .5; par = ((i + j) % 2) == 0; rr = np.sqrt(fu ** 2 + fw ** 2); an = np.arctan2(fw, fu); limpo = 1 - (q[1] > 0) * (np.abs(q[0]) < .42) * (q[2] > .72) * (q[2] < 1.20) if v == 'verso' else 1
        limpo = limpo * (q[2] < 1.44) * (np.abs(q[0]) < .30 + (1.44 - q[2]) * .9); cam.append((par * limpo * (rr < .27 + .09 * np.cos(5 * an)), creme)); cam.append((par * limpo * (rr < .10), ver)); cam.append(((q[2] < .635) * 1., ver)); cam.append((((q[2] > .655) & (q[2] < .69)) * 1., creme)); return E.pinta(len(q[0]), verde, *cam)
    ves = E.malha(vest, ((-.80, .80), (-.70, .70), (.50, 1.72)), .0125, pano, cv)
    gola = E.malha(lambda p: E.corta(np.abs(np.sqrt(p[0] ** 2 + (p[1] / .85) ** 2 + ((p[2] - 1.36) * 1.0) ** 2) - .335 - .012 * np.sin(np.arctan2(p[0], -p[1]) * 9)) - .018, -(p[2] - 1.535 - .02 * np.cos(np.arctan2(p[0], -p[1]) * 9)), .02), ((-.45, .45), (-.4, .4), (1.45, 1.75)), .010, alg, lambda q: E.pinta(len(q[0]), (.85, .78, .64)))
    # rosto
    if v != 'verso':
        for s, c1, c2 in ((-1, (.01, .20, .05), (.04, .50, .13)), (1, (.012, .10, .42), (.05, .30, .85))):
            p = gruda(cab, s * .225, 2.16); y = p.y; m = mat('olho', c1, c2, 5, .10, 0, 0, coat=1, brilho=.12); r90 = (PI / 2, 0, 0)
            cil((p.x, y - .022, p.z), .158, .05, m, r90, .018); toro((p.x, y - .050, p.z), .118, .022, m, r90); cil((p.x, y - .045, p.z), .062, .02, P.escuro, r90, .004)
            for a in (.785, 2.356): tubo([(p.x - .05 * math.cos(a), y - .05, p.z - .05 * math.sin(a)), (p.x, y - .072, p.z), (p.x + .05 * math.cos(a), y - .05, p.z + .05 * math.sin(a))], .013, crua, res=3)
            for k in (-1, 0, 1): a = PI / 2 + k * .42 - s * .30; tubo([gruda(cab, p.x + .172 * math.cos(a), p.z + .172 * math.sin(a), -1, .004), gruda(cab, p.x + .235 * math.cos(a - k * .05), p.z + .235 * math.sin(a), -1, .008)], .010, preta, res=3)
        costura([gruda(cab, x, 1.895 + 1.5 * x * x, -1, .006) for x in np.linspace(-.17, .17, 24)], linha, .014, .052, .014); forma([(-.05, .035), (.05, .035), (0, -.035)], .02, linha, gruda(cab, 0, 2.02, -1, .006), bev=.008, curvo=True)
    # cabelo de lã repartido em duas tranças
    random.seed(3); C = Vector((0, .01, cz))
    def fiol(a, b, meio=None, r=.040, inc=.035):
        pts = [];
        for k in range(9):
            t = k / 8; d = (a.lerp(b, t) if meio is None else (a * (1 - t) ** 2 + meio * 2 * t * (1 - t) + b * t * t)).normalized(); pts.append(C + Vector((d.x * R * 1.06, d.y * R * .88, d.z * R)) * (1 + inc / R + .015 * math.sin(t * 3.1)))
        tubo(pts, r, la, res=4)
    for s in (-1, 1):
        fim = Vector((s * .93, .10, -.28))
        for k in range(17):
            t = k / 16; ang = -.92 + t * 3.25; a = Vector((s * .02, math.sin(ang) * 1.0, math.cos(ang))); 
            fiol(a, fim + Vector((0, (t - .5) * .30, (.5 - t) * .22)), Vector((s * .75, a.y * .95 - (.22 if k < 3 else 0), a.z * .8 + .28)), .044, .030 + .012 * (k % 2))
        x0 = s * .60; z0 = 1.93
        for k in range(3): tubo([(x0 + s * (.02 + .02 * j) + .060 * math.sin(j * 1.55 + k * 2.09), -.02 - .010 * j + .045 * math.sin(2 * (j * 1.55 + k * 2.09)), z0 - j * .066) for j in range(10)], .062, la, res=5)
        for k in range(9): a = k * .7; x1 = x0 + s * .20; tubo([(x1 + .02 * math.cos(a), -.11 + .02 * math.sin(a), 1.35), (x1 + .065 * math.cos(a), -.11 + .06 * math.sin(a), 1.25), (x1 + .055 * math.cos(a) + s * .02, -.12 + .05 * math.sin(a), 1.16)], .024, la, res=3)
        fita = mat('fita', (.45, .02, .03), (.70, .05, .05), 6, .55, 0, .15, edge=(.9, .3, .25))
        cil((x0 + s * .19, -.11, 1.35), .075, .06, fita); [esf((x0 + s * .19 + q * .085, -.17, 1.365), .075, fita, (1.1, .45, .72), (0, q * .3, 0)) for q in (-1, 1)]; esf((x0 + s * .19, -.195, 1.36), .034, fita)
    if v == 'verso':
        return _nome_boneca(P, ves, linha, crua, preta, pano)
    return {'olho': (0, -.45, 2.16)}
def _nome_boneca(P, ves, linha, crua, preta, pano):
    g = lambda x, z, f=.012: gruda(ves, x, z, 1, f)
    costura([g(0, z) for z in np.linspace(1.56, 1.32, 14)], crua, .013, .05, .03)
    for z in np.linspace(1.53, 1.33, 6): tubo([g(-.045, z + .012), g(0, z, .022), g(.045, z - .012)], .012, crua, res=3)
    # ponto cheio, letra de forma: L de pé longo, I com serifa. Visto por trás, a esquerda de quem lê é o +x
    z0, z1 = .765, 1.075
    for c, x in zip('LILI', (.385, .092, -.056, -.348)):
        L = [((x, z1), (x, z0)), ((x + .018, z0), (x - .160, z0))] if c == 'L' else [((x, z1), (x, z0)), ((x + .052, z1), (x - .052, z1)), ((x + .052, z0), (x - .052, z0))]
        for a, b in L:
            de = abs(a[1] - b[1]) > .1; n = round((abs(a[1] - b[1]) + abs(a[0] - b[0])) / .024)
            for k in range(n + 1): t = k / n; px, pz = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; dx, dz = (.023, .004) if de else (.004, .020); tubo([g(px - dx, pz - dz, .004), g(px, pz, .022 if de else .026), g(px + dx, pz + dz, .004)], .0135, crua, res=3)
    return {'nome': tuple(g(.0, .92))}

def casaco(P, v):
    c1 = (.13, .235, .31); la = E.mat_cor('la', .92, grao=.16, bump=.5, trama=38, sheen=.35); seda = mat('seda', (.15, .012, .024), (.27, .022, .040), 4, .36, 0, .12, edge=(.65, .20, .16)); fel = E.mat_fio('fel', (.05, .10, .14), (.24, .38, .46), .8); chifre = mat('chifre', (.045, .018, .010), (.16, .07, .03), 5, .22, 0, .05, edge=(.4, .22, .12), coat=.6); linha = mat('linha', (.62, .50, .34), (.85, .74, .55), 9, .9)
    aberto = v == 'aberto'; d2, _ = contorno(espelha([(0, 0), (.45, .01), (.86, .05, 1), (.78, .65), (.70, 1.25), (.70, 1.85), (.80, 2.22), (.62, 2.40), (.24, 2.53), (0, 2.50)]))
    def mangas(p, dy=0, ab=0):
        d = None
        for s in (-1, 1):
            q = (p[0], (p[1] - dy) * 1.25, p[2]); b = E.fio(q, [(s * .70, .02, 2.20), (s * (.95 + ab), -.02, 1.72), (s * (1.05 + ab), -.12, 1.20), (s * (1.02 + ab), -.20, .78)], [.225, .215, .20, .19], .06)
            for z, i in ((1.45, .3), (1.32, -.2), (1.60, -.1), (1.18, .15)): b = E.tira(b, E.fio(q, [(s * (.80 + ab), -.22, z + i * .3), (s * (1.02 + ab), -.27, z), (s * (1.24 + ab), -.14, z - i * .3)], .012), .06)
            b = np.maximum(b, -(p[2] - .74)); b = np.maximum(b, -E.caps(q, (s * (1.02 + ab), -.21, .60), (s * (1.02 + ab), -.20, .90), .15)); d = b if d is None else np.minimum(d, b)
        return d
    def feltro(o, N, f=None): r, n = E.amostra(o, N, f); E.fios(r, n, .022, fel, cai=.6, espalha=1.1, raio=.0030, curva=.9, seg=4)
    # cabide (sem ele quando o casaco vai dobrado na mala)
    if v != 'dobrado': cab = mat('cab', (.22, .10, .04), (.46, .25, .11), 3, .34, 0, .15, stretch=(.4, 4, 4), edge=(.7, .45, .22), coat=.4); tubo([(-.66, 0, 2.36), (-.35, 0, 2.52), (0, 0, 2.62), (.35, 0, 2.52), (.66, 0, 2.36)], .062, cab, res=8); cil((0, 0, 2.68), .035, .12, P.latao); tubo([(0, 0, 2.66), (0, 0, 2.90), (.15, 0, 3.02), (.135, 0, 3.20), (-.02, 0, 3.26), (-.14, 0, 3.16)], .026, P.latao); esf((-.14, 0, 3.155), .035, P.latao)
    if aberto:
        y0 = lambda x: .20 * (1 - E.suave(np.abs(x), .40, .56)) - .34 * np.clip(np.abs(x) - .50, 0, 1) ** 1.1      # frentes viradas para nós
        ab, _ = contorno(espelha([(0, .10), (.44, .10, 1), (.52, .0, 1), (1.46, .06, 1), (1.42, .7), (1.38, 1.25), (1.42, 1.58), (1.36, 1.80, 1), (1.16, 1.84, 1), (1.24, 2.04, 1), (.92, 2.22), (.66, 2.40), (.26, 2.55, 1), (.14, 2.42), (0, 2.38)]))
        o = E.malha(lambda p: E.corta(ab(p[0], p[2]), np.abs(p[1] - y0(p[0])) - .045, .03) + .003 * E.ruido(p, 12), ((-1.55, 1.55), (-.55, .35), (-.08, 2.65)), .014, la, lambda q: E.pinta(len(q[0]), c1)); m = E.malha(lambda p: mangas(p, .42, .34), ((-1.75, 1.75), (-.2, .85), (.5, 2.5)), .017, la, lambda q: E.pinta(len(q[0]), tuple(k * .85 for k in c1)))
        # forro acolchoado com costuras em losango e vinco do meio
        def fo(p): d = ab(p[0], p[2]) + .15; t = np.minimum(np.abs(np.sin((p[0] + p[2] * .75) * 9)), np.abs(np.sin((p[0] - p[2] * .75) * 9))); liso = (p[0] > .50) * (p[2] > .3) * (p[2] < 1.8); return E.corta(d, np.abs(p[1] - y0(p[0]) + .045) - .030 - .014 * np.minimum(1, t * 2.6) * (1 - liso) - .010 * liso, .03)
        E.malha(fo, ((-1.4, 1.4), (-.60, .3), (0, 2.5)), .0115, seda); feltro(o, 15000, lambda c, n: (n[:, 1] < .3)); feltro(m, 9000)
        for s in (-1, 1): costura([(s * x, y0(np.array(x)) - .055, z) for x, z in ((1.16, 1.70), (1.28, 1.45), (1.29, .95), (1.33, .25))], linha, .010, .06, .05)
        cubo((0, .10, 2.20), (.46, .02, .19), P.preto, .008); txt('ALFAIATE LEAL', (0, .083, 2.225), .055, P.latao, 'texto'); costura([(-.2, .085, 2.155), (.2, .085, 2.155)], P.latao, .006, .04, .03)
        # bolso de dentro, com o bilhete
        xb, zb = .93, .98; bol = mat('bol', (.15, .012, .022), (.27, .024, .038), 5, .5, 0, .2, edge=(.6, .2, .16)); E.malha(lambda p: E.caixa((p[0], p[1] - y0(p[0]) + .115, p[2]), (xb, 0, zb - .20), (.36, .034, .30), .03), ((.4, 1.5), (-.6, .1), (.4, 1.3)), .010, bol); E.malha(lambda p: E.caixa((p[0], p[1] - y0(p[0]) + .150, p[2]), (xb, 0, zb + .06), (.37, .022, .042), .02), ((.4, 1.5), (-.65, .1), (.8, 1.3)), .008, la, lambda q: E.pinta(len(q[0]), c1))
        yb = float(y0(np.array(xb))) - .115; inc = math.atan2(float(y0(np.array(xb + .3)) - y0(np.array(xb - .3))), .6)
        def bil(): cubo((0, 0, 0), (.68, .012, .74), mat('bi', (.80, .68, .46), (.96, .86, .66), 5, .85, 0, .1, brilho=.10), .003); txt('Volto', (0, -.012, .235), .265, P.tinta, 'mao', ang=.0); txt('sábado', (0, -.012, .020), .265, P.tinta, 'mao', ang=.0); None
        g = grupo(novos(bil), (xb, yb - .005, 1.32), (.03, .06, inc)); return {'bolso': (xb, yb, 1.42)}
    def frente(p):
        x, y, z = p; t = E.suave(1.7 - z, 0, 1.6); d = d2(x, z); h = .10 + .20 * E.suave(-d, 0, .42) + .018 * t * np.sin(x * 15 + .6 * np.sin(z * 3)); b = E.corta(d, np.abs(y) - h, .06)
        for s in (-1, 1): b = E.tira(b, E.fio(p, [(s * .62, -.30, 2.02), (s * .52, -.32, 1.75), (s * .50, -.32, 1.5)], .010), .07)
        # decote, lapelas largas, trespasse, bolsos
        fr = y < 0; hh = 2.50 - z; u = np.abs(x); vv = .24 * np.clip(1 - hh / .86, 0, 1); lw = np.where(hh < .34, .20 + .45 * hh, .353 * np.clip(1 - (hh - .34) / .62, 0, 1)); lap = E.suave(u - vv, -.004, .008) * E.suave(vv + lw - u, -.004, .010) * (hh > -.02) * (hh < .96); cr = 1 - E.suave(np.abs(hh - .30 + u * .25), .004, .014)
        b = b - fr * (.042 * lap - .020 * lap * cr); b = np.maximum(b, -np.maximum(np.maximum((u - vv) * .7, hh - .84), y + .05))
        tr = x - .36 * E.suave(hh, .60, 1.05); b = b - fr * .036 * (1 - E.suave(tr, -.006, .006)) * (hh > .86); 
        for s in (-1, 1): q = (x - s * .50, z - .82 + s * .10 * (x - s * .5)); bb = np.maximum(np.abs(q[0]) - .20, np.abs(q[1]) - .068); b = b - fr * .040 * (1 - E.suave(bb, -.008, .004)) + fr * .02 * (np.abs(bb) < .012)
        return b + .004 * E.ruido(p, 11)
    def cf(q): return E.pinta(len(q[0]), c1, (.35 * (E.ruido(q, 5) * .5 + .5), (.06, .115, .16)))
    o = E.malha(frente, ((-1.0, 1.0), (-.48, .42), (-.06, 2.62)), .0125, la, cf); m = E.malha(mangas, ((-1.40, 1.40), (-.50, .42), (.55, 2.5)), .015, la, cf); feltro(o, 24000, lambda c, n: n[:, 1] < .3); feltro(m, 14000)
    E.malha(lambda p: E.corta(d2(p[0], p[2]) + .10, np.abs(p[1] - .06) - .05, .02), ((-.5, .5), (-.1, .2), (1.4, 2.55)), .016, seda)   # forro visto no decote
    E.malha(lambda p: E.caps((p[0], p[1] * 1.1, p[2]), (-.26, .10, 2.50), (.26, .10, 2.50), .105) + .003 * E.ruido(p, 9), ((-.5, .5), (-.15, .35), (2.3, 2.7)), .014, la, cf)
    outro = mat('outro', (.72, .30, .03), (.98, .55, .08), 5, .16, 0, 0, coat=1, brilho=.10); r90 = (PI / 2, 0, 0); al = None
    for i, (x, z) in enumerate(((-.24, 1.44), (.18, 1.44), (-.24, 1.04), (.18, 1.04))):
        p = gruda(o, x, z); mb = outro if i == 3 else chifre
        if i == 3: al = p; forma([(.150 * (1 + .16 * math.cos(5 * a)) * math.cos(a), .150 * (1 + .16 * math.cos(5 * a)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 60, endpoint=False)], .04, mb, (p.x, p.y - .028, p.z), bev=.014); toro((p.x, p.y - .055, p.z), .085, .014, mb, r90)
        else: cil((p.x, p.y - .025, p.z), .125, .045, mb, r90, .015); toro((p.x, p.y - .048, p.z), .098, .018, mb, r90)
        for a, b in ((-1, -1), (1, 1), (-1, 1), (1, -1)): cil((p.x + a * .032, p.y - .058, p.z + b * .032), .013, .02, P.escuro, r90, .001)
        tubo([(p.x - .032, p.y - .064, p.z - .032), (p.x, p.y - .074, p.z), (p.x + .032, p.y - .064, p.z + .032)], .010, linha, res=3); tubo([(p.x + .032, p.y - .064, p.z - .032), (p.x, p.y - .078, p.z), (p.x - .032, p.y - .064, p.z + .032)], .010, linha, res=3)
    return {'botao': tuple(al)}

def irisa(m):
    """Oriente da pérola: rosado de frente, esverdeado na beirada."""
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; k = b.inputs['Base Color'].links[0].from_socket; w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .45; c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].color = (1, .93, .86, 1); e[1].color = (.40, .46, .60, 1); q = e.new(.36); q.color = (.96, .70, .72, 1); q = e.new(.62); q.color = (.56, .80, .72, 1)
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .9; l.new(w.outputs['Facing'], c.inputs[0]); l.new(k, x.inputs[6]); l.new(c.outputs[0], x.inputs[7]); l.new(x.outputs[2], b.inputs['Base Color'])
def perola(nome='per'):
    m = mat(nome, (.70, .60, .52), (.90, .84, .76), 2.2, .17, 0, 0, coat=.8); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.9, .5, .4); b.inputs['Subsurface Scale'].default_value = .06; b.inputs['Sheen Weight'].default_value = .4; b.inputs['Sheen Tint'].default_value = (1, .7, .8, 1); irisa(m); return m
def colar(P, v):
    vel = mat('vel', (.006, .055, .045), (.018, .13, .10), 7, .95, 0, .7, edge=(.10, .38, .30)); per = perola()
    def almof(p, a=1.35, b=1.25, h=.34): u = (np.abs(p[0] / a) ** 4 + np.abs(p[1] / b) ** 4) ** .25; d = (u - 1) * a * .8; return E.corta(d, np.abs(p[2]) - h * np.sqrt(np.clip(1 - u ** 2.2, 0, 1)) - .035, .06) + .010 * np.sin(u * 9 + 6 * np.arctan2(p[1], p[0])) * (u > .6)
    top = lambda o, x, y: next((q[1] for q in [o.ray_cast((x, y, 5), (0, 0, -1))] if q[0]), Vector((x, y, 0)))
    if v == 'frente':
        def cena():
            o = E.malha(almof, ((-1.5, 1.5), (-1.4, 1.4), (-.5, .5)), .02, vel); bpy.context.view_layer.update()
            pip = [(1.35 * math.copysign(abs(math.cos(a)) ** .5, math.cos(a)) * 1.0, 1.25 * math.copysign(abs(math.sin(a)) ** .5, math.sin(a)), 0) for a in np.linspace(0, 2 * PI, 64, endpoint=False)]; tubo(pip, .038, P.latao, True)
            for sx in (-1, 1):
                for sy in (-1, 1): esf((sx * 1.23, sy * 1.14, 0), .085, P.latao); 
            N = 21; ts = np.linspace(-PI / 2, 1.5 * PI, 400); ln = np.concatenate([[0], np.cumsum(np.hypot(np.diff(.96 * np.cos(ts)), np.diff(.84 * np.sin(ts))))]); folga = .43
            for k in range(N):
                a = np.interp(folga + (ln[-1] - 2 * folga) * k / (N - 1), ln, ts); x, y = .96 * math.cos(a), .84 * math.sin(a) + .06; q = top(o, x, y); r = .098 + .040 * math.sin(PI * (k + .5) / N) ** 1.5; r *= .97; esf((x, y, q.z + r * .82), r, per, rot=(k, k * 2, 0))
            tubo([(.96 * math.cos(a), .84 * math.sin(a) + .06, top(o, .96 * math.cos(a), .84 * math.sin(a) + .06).z + .10) for a in np.linspace(0, 2 * PI, 40, endpoint=False)], .012, mat('fio', (.7, .6, .45), (.9, .8, .6), 8, .8), True)
            z = top(o, 0, -.74).z + .10; pt = 12
            forma([((.33 + .035 * math.cos(pt * a)) * math.cos(a), (.29 + .035 * math.cos(pt * a)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 144, endpoint=False)], .06, P.latao, (0, -.76, z), (0, 0, 0), .025); toro((0, -.76, z + .05), .225, .020, P.latao, esc=(1.08, .94, 1)); cil((0, -.76, z + .045), .205, .02, P.latao_velho, bev=.003)
            for a in range(12): b = a * PI / 6 + .26; esf((.285 * math.cos(b), -.76 + .245 * math.sin(b), z + .058), .022, P.latao)
            txt('R', (0, -.76, z + .062), .44, mat('ouro', (.95, .62, .20), (1, .85, .45), 6, .2, 1, 0, brilho=.25), 'texto', rot=(0, 0, 0), ext=.012)
        g = grupo(novos(cena), (0, 0, 0), (PI / 2 - .62, 0, 0)); bpy.context.view_layer.update(); return {'fecho': tuple(g.matrix_world @ Vector((0, -.76, .5)))}
    # de perto: o fio solto e o furo de uma conta grande virado para nós
    falsa = v == 'falsa'; fio = mat('fio', (.55, .45, .30), (.85, .74, .52), 12, .85, 0, .6)
    E.malha(lambda p: almof((p[0], p[1], p[2] + .42), 2.1, 1.35, .42), ((-2.3, 2.3), (-1.6, 1.6), (-1.1, .3)), .026, vel); tubo([(2.1 * math.copysign(abs(math.cos(a)) ** .5, math.cos(a)), 1.35 * math.copysign(abs(math.sin(a)) ** .5, math.sin(a)), -.42) for a in np.linspace(0, 2 * PI, 64, endpoint=False)], .045, P.latao, True)
    C = Vector((-.10, -.25, .86)); R = .90; D = Vector((-.12, -1, .22)).normalized(); rf = .20; dd = lambda p: (p[0] - C.x) * D.x + (p[1] - C.y) * D.y + (p[2] - C.z) * D.z
    esc = lambda p: np.sqrt(np.maximum((p[0] - C.x) ** 2 + (p[1] - C.y) ** 2 + (p[2] - C.z) ** 2 - dd(p) ** 2, 0))    # distância ao eixo do furo
    fur = lambda p, r: np.maximum(esc(p) - r, -dd(p) + .15); lim = ((C.x - 1, C.x + 1), (C.y - 1, C.y + 1), (C.z - 1, C.z + 1))
    if not falsa:
        m = E.mat_cor('nacar', .16, grao=.03, bump=0, coat=1, sss=.2); irisa(m); E.malha(lambda p: E.corta(E.esfera(p, C, R), -fur(p, rf), .05), lim, .0165, m, lambda q: E.pinta(len(q[0]), (.84, .74, .64), (.30 * E.suave(E.ruido(q, 3.2), .0, .8), (.88, .62, .62)), (.25 * E.suave(E.ruido(q, 2.6, 2), .1, .9), (.60, .74, .78)), (1 - E.suave(esc(q), rf - .02, rf + .01), (.80, .56, .47))))
    else:
        vd = E.mat_cor('vidroverde', .04, grao=.05, bump=0, coat=1); b = vd.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = .92; b.inputs['IOR'].default_value = 1.35; b.inputs['Emission Color'].default_value = (.05, .55, .28, 1); b.inputs['Emission Strength'].default_value = .03; bol = E.liso('bolha', (.80, 1, .90), .1, 1, .25); random.seed(21)
        for k in range(16): a, q = random.uniform(0, 2 * PI), random.uniform(.25, .40); u = Vector((math.cos(a) * q, 0, math.sin(a) * q)); u -= D * u.dot(D); esf(C + u + D * (math.sqrt((R - .05) ** 2 - u.length ** 2) - random.uniform(.0, .02)), random.uniform(.008, .021), bol)      # bolhas de ar no vidro
        E.malha(lambda p: E.corta(E.esfera(p, C, R - .035), -fur(p, rf), .03), lim, .0165, vd, lambda q: E.pinta(len(q[0]), (.30, .78, .52), (1 - E.suave(esc(q), rf - .02, rf + .01), (.03, .26, .15))))
        def casca(p):
            u = E.gira(p, C); n = E.ruido(p, 7) * .55 + E.ruido(p, 15, 1) * .28 + E.ruido(p, 31, 2) * .10; peel = esc(p) - .40 - .20 * n - .20 * E.suave(u[0], .1, .5) * E.suave(-u[2], -.15, .25); ilha = -(np.sqrt((u[0] - .52) ** 2 + (u[2] + .36) ** 2) - .17 - .10 * n); d = np.abs(E.esfera(p, C, R - .012)) - .017; fr = dd(p) > 0; ilha2 = -(np.sqrt((u[0] + .50) ** 2 + (u[2] - .42) ** 2) - .08 - .09 * n)
            return np.maximum(d, np.where(fr, np.maximum(peel * -1., np.maximum(ilha, ilha2)), -1))
        tin = mat('tin', (.74, .68, .60), (.86, .81, .73), 3, .38, 0, .06, coat=.2, edge=(.98, .95, .88)); E.malha(casca, lim, .0145, tin)
        for k in range(7): a, q = random.uniform(-.9, .9), random.uniform(-1.12, -.92); forma([(random.uniform(.05, .10) * math.cos(b), random.uniform(.04, .08) * math.sin(b)) for b in np.linspace(0, 2 * PI, 7, endpoint=False)], .012, tin, (a, q, .02 - .02 * abs(a)), (random.uniform(-.3, .3), .2, a), .003)
    for x, y, z, r in ((1.42, .10, .62, .62), (-1.48, .22, .60, .60)): esf((x, y, z), r, per if not falsa else mat('tin2', (.74, .68, .60), (.86, .81, .73), 3, .34, 0, .05, coat=.3), rot=(0, .4, 1))
    cil((.86, -.02, .70), .055, .30, fio, (0, PI / 2, .3)); cil((-1.0, .02, .70), .055, .25, fio, (0, PI / 2, -.3))
    pf = C + D * R; a = pf + Vector((0, .12, -rf * .75)); tubo([a + Vector((0, .3, .02)), a, a + Vector((.03, -.20, -.07)), a + Vector((.12, -.27, -.34)), a + Vector((.44, -.24, -.62)), a + Vector((.90, -.10, -.66)), a + Vector((1.25, -.06, -.60))], .034, fio, res=4)
    for k in range(5): e = a + Vector((1.25, -.06, -.60)); tubo([e, e + Vector((.10, -.03 + .02 * k, .01)), e + Vector((.20, -.08 + .04 * k, .03 * (k - 2)))], .012, fio, res=2)
    return {'furo': tuple(pf)}

def pasta(P, v):
    cou = mat('cou', (.050, .004, .014), (.150, .010, .030), 3.4, .36, 0, .38, edge=(.52, .17, .15), coat=.15); esc = mat('esc', (.030, .004, .009), (.080, .008, .018), 5, .45, 0, .35, edge=(.50, .20, .14)); linha = mat('linha', (.62, .42, .24), (.86, .66, .42), 9, .85); W, D, H = 3.1, .80, 2.15; r90 = (PI / 2, 0, 0)
    def fivela(x, y, z):
        cubo((x, y, z), (.40, .05, .34), P.latao, .03); cubo((x, y - .012, z), (.25, .05, .20), esc, .015); cil((x, y - .045, z), .022, .24, P.latao)
    def fole(yc=0):
        for s in (-1, 1):
            for k in range(3): cubo((s * (W / 2 - .06), yc - .20 + k * .20, H / 2 - .02), (.10, .17, H - .22), esc, .045, seg=6)
    if v == 'frente':
        cubo((0, .24, H / 2), (W, .22, H), cou, .10, seg=8); cubo((0, -.24, H / 2 - .06), (W, .22, H - .12), cou, .10, seg=8); fole(); y = -.40
        ab = [(-W / 2 + .02, 1.02), (-W / 2 + .30, .74), (-.62, .64), (0, .56), (.62, .64), (W / 2 - .30, .74), (W / 2 - .02, 1.02), (W / 2 - .01, 1.6), (W / 2 - .04, 2.10, 1), (0, 2.13), (-W / 2 + .04, 2.10, 1), (-W / 2 + .01, 1.6)]
        forma(ab, .05, cou, (0, y, 0), bev=.03, curvo=True); cubo((0, -.03, H + .005), (W - .04, .80, .09), cou, .045, seg=6)
        costura([(-W / 2 + .11, y - .062, 2.0), (-W / 2 + .10, y - .062, 1.06), (-W / 2 + .36, y - .062, .85), (-.62, y - .062, .745), (0, y - .062, .665), (.62, y - .062, .745), (W / 2 - .36, y - .062, .85), (W / 2 - .10, y - .062, 1.06), (W / 2 - .11, y - .062, 2.0)], linha, .012, .075, .05)
        for x in (-.98, .98): cubo((x, y - .06, 1.28), (.24, .05, 1.72), esc, .018); cubo((x, 0, H + .055), (.24, .84, .05), esc, .018); [costura([(x + s * .09, y - .092, 2.05), (x + s * .09, y - .092, .50)], linha, .008, .05, .04) for s in (-1, 1)]; fivela(x, y - .09, .92); [cil((x, y - .088, z), .020, .01, P.escuro, r90, .001) for z in (.66, .55)]
        for s in (-1, 1): cubo((s * .46, 0, H + .08), (.20, .24, .10), P.latao, .025); toro((s * .46, 0, H + .15), .075, .024, P.latao, (0, PI / 2, 0))
        tubo([(-.46, 0, H + .16), (-.40, 0, H + .36), (0, 0, H + .43), (.40, 0, H + .36), (.46, 0, H + .16)], .078, esc, raios=[.75, 1, 1.15, 1, .75], res=8)
        cubo((0, y - .055, .80), (.36, .07, .34), P.latao, .035); cil((0, y - .10, .83), .042, .02, P.escuro, r90); cubo((0, y - .10, .76), (.026, .02, .09), P.escuro, .002)
        cubo((0, y - .05, 1.52), (1.42, .045, .56), P.latao, .03); cubo((0, y - .062, 1.52), (1.32, .04, .46), mat('lt', (.55, .32, .09), (.88, .60, .22), 7, .42, .8, .08, edge=(1, .85, .5), brilho=.05), .012); txt('A. Prata', (0, y - .086, 1.515), .40, P.escuro, 'texto')
        for s in (-1, 1):
            for t in (-1, 1): cil((s * .64, y - .078, 1.52 + t * .21), .022, .02, P.latao, r90)
        for sx in (-1, 1): cubo((sx * (W / 2 - .10), -.33, .12), (.26, .12, .26), P.latao, .03)
        return {'iniciais': (0, y - .09, 1.52)}
    # aberta: aba para trás, papelada saindo e o recibo por cima
    cubo((0, .26, H / 2 - .2), (W, .20, H - .4), cou, .09, seg=8); fole(); cubo((0, -.30, H / 2 - .32), (W, .20, H - .64), cou, .09, seg=8); random.seed(6)
    def aba():
        forma([(-W / 2 + .02, 0, 1), (W / 2 - .02, 0, 1), (W / 2 - .01, .55), (W / 2 - .06, 1.02), (W / 2 - .40, 1.30), (0, 1.42), (-W / 2 + .40, 1.30), (-W / 2 + .06, 1.02), (-W / 2 + .01, .55)], .06, esc, bev=.03, curvo=True); costura([(-W / 2 + .11, -.066, .06), (-W / 2 + .13, -.066, 1.0), (-W / 2 + .44, -.066, 1.19), (0, -.066, 1.31), (W / 2 - .44, -.066, 1.19), (W / 2 - .13, -.066, 1.0), (W / 2 - .11, -.066, .06)], linha, .012, .075, .05)
        for x in (-.98, .98): cubo((x, -.05, .70), (.24, .05, 1.32), cou, .015)
    grupo(novos(aba), (0, .32, 1.70), (-.30, 0, 0)); lin = mat('l', (.12, .09, .07), (.25, .18, .12), 30, .9); az = mat('az', (.10, .22, .27), (.20, .36, .40), 5, .9, 0, .1); am = mat('am', (.60, .42, .16), (.80, .60, .28), 5, .9, 0, .1)
    for i, (x, h, a, c) in enumerate(((-.70, 2.22, -.10, P.papel), (.62, 2.30, .09, az), (-.10, 2.40, .03, P.papel), (.85, 2.10, .16, P.papel), (-.95, 2.05, -.17, am), (.25, 2.16, -.05, P.papel))):
        y = .12 - i * .045
        def fo(): cubo((0, 0, 0), (1.25, .010, 1.5), c, .003); [cubo((-.05 * (k % 3), -.008, .62 - k * .10), (.95 - .10 * (k % 3), .004, .020), lin, 0) for k in range(5)]
        grupo(novos(fo), (x, y, h - .75), (.04, a, 0))
    ver = mat('ver', (.52, .015, .02), (.72, .05, .045), 14, .8); yr = -.46
    def rec():
        cubo((0, 0, 0), (2.10, .016, 1.42), mat('rec', (.80, .70, .50), (.95, .87, .68), 4, .85, 0, .08, brilho=.06), .004); txt('RECIBO', (-.52, -.012, .52), .17, P.tinta, 'placa'); cubo((0, -.012, .38), (1.90, .004, .014), P.tinta, 0)
        txt('Recebi 200.', (-.12, -.012, .14), .40, P.azul, 'mao'); txt('A. Prata', (-.36, -.012, -.35), .40, P.azul, 'mao', ang=.04); cubo((-.36, -.012, -.54), (1.15, .004, .010), P.tinta, 0)
        for R, r in ((.29, .017), (.235, .008)): toro((.66, -.012, -.33), R, r, ver, r90, (1, 1, .3))
        txt('PAGO', (.66, -.014, -.33), .165, ver, 'placa', ang=.28); [txt('*', (.66 + .17 * s, -.014, -.33 + t), .12, ver, 'placa') for s, t in ((-.35, .145), (.25, -.19))]
    grupo(novos(rec), (.05, yr, 1.08), (-.05, -.045, 0)); cubo((-.30, yr - .015, 1.80), (.13, .06, .26), P.latao, .02, (0, -.045, 0))
    for sx in (-1, 1): cubo((sx * (W / 2 - .10), -.37, .12), (.26, .12, .26), P.latao, .03)
    return {'recibo': (.0, yr - .02, 1.10)}

def oculos(P, v):
    tar = mat('tar', (.035, .010, .004), (.42, .145, .030), 3.6, .16, 0, 0, detail=3, coat=1, edge=(.62, .30, .10)); r90 = (PI / 2, 0, 0); R, X = .70, .86; lente = bpy.data.materials.new('lente'); lente.use_nodes = True; n, l = lente.node_tree.nodes, lente.node_tree.links; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); d = n.new('ShaderNodeBsdfDiffuse'); g = n.new('ShaderNodeBsdfGlossy'); f = n.new('ShaderNodeFresnel'); a, b = n.new('ShaderNodeMixShader'), n.new('ShaderNodeMixShader'); d.inputs[0].default_value = (.55, .78, .80, 1); a.inputs[0].default_value = .24; g.inputs['Roughness'].default_value = .03; f.inputs[0].default_value = 1.7
    l.new(t.outputs[0], a.inputs[1]); l.new(d.outputs[0], a.inputs[2]); l.new(f.outputs[0], b.inputs[0]); l.new(a.outputs[0], b.inputs[1]); l.new(g.outputs[0], b.inputs[2]); l.new(b.outputs[0], o.inputs[0])
    for s in (-1, 1):
        toro((s * X, 0, 0), R, .098, tar, r90, (1, 1, .9)); toro((s * X, 0, 0), R - .075, .022, P.latao, r90); torno([(.001, -.075), (.30, -.060), (.55, -.022), (R - .05, .015)], lente, (s * X, 0, 0), 64).rotation_euler = (PI / 2, 0, 0)
        cubo((s * (X + R + .07), .03, .22), (.24, .15, .20), tar, .05); [cil((s * (X + R + .07), -.052, .22 + q * .045), .024, .02, P.latao, r90, .004) for q in (-1, 1)]; tubo([(s * .22, .02, -.10), (s * .13, .16, -.18), (s * .10, .20, -.30)], .020, P.latao); esf((s * .10, .20, -.36), .10, mat('plaq', (.55, .42, .30), (.78, .66, .50), 5, .2, 0, 0, coat=.6), (.42, .6, 1.25), (0, s * .3, 0))
    tubo([(-.19, 0, .12), (-.09, -.02, .25), (.09, -.02, .25), (.19, 0, .12)], .082, tar, res=8)
    XH = X + R + .10
    if v == 'frente':
        for s in (-1, 1): cil((s * XH, .12, .22), .045, .15, P.latao); tubo([(s * XH, .14, .22), (s * (XH - .01), .9, .23), (s * (XH - .05), 1.55, .20), (s * (XH - .10), 1.95, -.05), (s * (XH - .12), 2.10, -.36)], .062, tar, raios=[.9, .9, 1, 1.35, 1.2], res=8)
        # risco fundo: sulco claro e lascado de fora a fora da lente
        br = mat('br', (.24, .30, .30), (.36, .43, .43), 20, .5, 0, 0); random.seed(12); Y = lambda x, z: -.075 + .075 * ((x * x + z * z) / .42) - .010
        pts = [(-.42 + .84 * k / 14, .40 - .78 * k / 14 + .05 * math.sin(k * .8) + random.uniform(-.006, .006)) for k in range(15)]; tubo([(x + X, Y(x, z), z) for x, z in pts], .0105, br, raios=[.25 + .75 * math.sin(PI * (k + .5) / 15) ** .5 * (1.15 if k % 3 else .8) for k in range(15)], res=3); risco([(x + X + .008, Y(x, z) + .003, z + .005) for x, z in pts], .0055, P.escuro)
        for k, (dx, a, b) in enumerate(((.035, 4, 8), (-.03, 8, 11))): risco([(x + X + dx, Y(x, z), z + dx) for x, z in pts[a:b]], .0045, br)
        # estrela da batida, no meio: raios curtos saindo do mesmo ponto
        cx, cz = pts[7]
        for ang, comp in ((.35, .30), (1.35, .24), (2.75, .27), (4.0, .20), (5.6, .25)): risco([(x + X, Y(x, z) - .002, z) for k in range(5) for x, z in [(cx + math.cos(ang + .12 * (k % 2)) * comp * k / 4, cz + math.sin(ang + .12 * (k % 2)) * comp * k / 4)]], .0065, br)
        return {'lente': (X, -.08, 0)}
    # por trás, hastes dobradas; uma remendada com esparadrapo
    for s, y, dz in ((1, .20, .20), (-1, .34, .16)):
        cil((s * XH, .12, .22), .045, .16, P.latao); tubo([(s * XH, .13, .22), (s * (XH - .06), y, .22), (s * .60, y + .02, dz), (-s * .55, y + .03, dz - .06), (-s * 1.0, y + .03, dz - .22), (-s * 1.18, y + .02, dz - .50)], .066, tar, raios=[.9, .9, .95, 1, 1.35, 1.2], res=8)
    esp = E.mat_cor('esp', .95, grao=.08, bump=.5, trama=55); x0, y0 = -.42, .355
    def fita(p):
        x, y, z = E.gira(p, (x0, y0, .165), ry=-.03); r = np.sqrt((y * .95) ** 2 + z ** 2); w = np.floor((x + .5 * z) / .115 + 20); q = (x + .5 * z) / .115 + 20 - w; return E.corta(np.abs(x + .04 * np.sin(z * 25)) - .36, r - .135 - .022 * q - .012 * np.sin(np.arctan2(z, y) * 3 + w), .02)
    E.malha(fita, ((-1.0, .15), (.1, .6), (-.1, .42)), .0085, esp, lambda q: E.pinta(len(q[0]), (.90, .86, .77), (.5 * E.suave(E.ruido(q, 8), .2, .9), (.66, .55, .40))))
    cubo((x0 + .30, y0 + .12, .03), (.15, .018, .22), mat('ponta', (.72, .66, .55), (.92, .88, .78), 8, .95, 0, .4), .006, (.25, .35, .1)); return {'haste': (x0, y0 + .15, .165)}

def grade(f, nu, nv, m, cor=None, esp=.02):
    """Pano solto: f(u, v) -> ponto; cor(u, v) -> tinta."""
    vs = [f(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; fs = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]; me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], fs); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.materials.append(m)
    if cor: at = me.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([(*cor(i / nu, j / nv), 1) for i in range(nu + 1) for j in range(nv + 1)], dtype=np.float32).ravel())
    o = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; return o
def cachorro(P, v):
    acorda = v == 'acordado'; CAR, CLA, CRE, ESC = (.52, .235, .070), (.70, .39, .15), (.86, .76, .60), (.10, .045, .022); S_ = E.suave
    pel = E.mat_cor('pelo', .85, grao=.08, bump=.2); fc = E.mat_fio('fcar', (.25, .095, .024), (.72, .36, .115), .55); fe = E.mat_fio('fcre', (.55, .43, .29), (.95, .87, .72), .6); fd = E.mat_fio('fesc', (.05, .02, .010), (.22, .10, .045), .5); preto = E.liso('focinho', (.022, .014, .014), .22, .8)
    def pelagem(o, N, comp, creme, escuro=None, pent=None, sem=1, raio=.0042, tufo=.25, fil=None):
        """Pelo curto em três tons, cada um onde a máscara manda."""
        def deita(r_, nn): w = pent(r_); w = w - nn * (w * nn).sum(1, keepdims=True); return lambda _: w - nn * .30      # rente à pele, nunca para dentro
        q = lambda c: [c[:, i] for i in range(3)]; k = lambda c: np.clip(creme(q(c)), 0, 1); d = (lambda c: np.clip(escuro(q(c)), 0, 1)) if escuro else (lambda c: 0 * c[:, 0]); ff = fil or (lambda c, n: 1); L = (lambda r: comp(q(r))) if callable(comp) else (lambda r: comp)
        for j, (m, w) in enumerate(((fc, lambda c, n: (1 - k(c)) * (1 - d(c)) * ff(c, n)), (fe, lambda c, n: k(c) * ff(c, n)), (fd, lambda c, n: d(c) * (1 - k(c)) * ff(c, n)))):
            t = o.data; ce = np.array([p.center[:] for p in t.polygons]); a = np.array([p.area for p in t.polygons]); fr = float((a * np.clip(w(ce, np.array([p.normal[:] for p in t.polygons])) * np.ones(len(ce)), 0, 1)).sum() / a.sum()); n_ = int(N * fr)
            if n_ < 60: continue
            r_, nn = E.amostra(o, n_, w, sem + j); E.fios(r_, nn, L(r_), m, cai=.22, espalha=.22, raio=raio, curva=.16, seg=5, semente=sem + j, penteia=deita(r_, nn), tufo=tufo)
    # ---------- cesto de vime trançado ----------
    vim = mat('vim', (.20, .095, .035), (.52, .30, .125), 5, .52, 0, .35, edge=(.78, .55, .30)); vie = mat('vie', (.11, .045, .018), (.28, .14, .055), 5, .55, 0, .35, edge=(.55, .34, .17)); RX, RY, AL = 1.62, 1.26, .80; ab = lambda z: .86 + .14 * (z / AL) ** .8; NV = 26
    for j in range(9):
        z = .05 + j * .083
        tubo([((RX * ab(z) + .040 * math.cos(NV / 2 * a + j * PI)) * math.cos(a), (RY * ab(z) + .040 * math.cos(NV / 2 * a + j * PI)) * math.sin(a), z) for a in np.linspace(0, 2 * PI, NV * 4, endpoint=False)], .050, vie if j in (3, 4) else vim, True, res=4)
    for k in range(NV): a = (k + .0) * 2 * PI / NV; tubo([(RX * ab(z) * math.cos(a), RY * ab(z) * math.sin(a), z) for z in (0, .3, .6, AL)], .038, vim, res=3)
    for q in range(3): tubo([((RX + .055 * math.cos(17 * a + q * 2.094)) * math.cos(a), (RY + .055 * math.cos(17 * a + q * 2.094)) * math.sin(a), AL + .02 + .055 * math.sin(17 * a + q * 2.094)) for a in np.linspace(0, 2 * PI, 272, endpoint=False)], .056, vim, True, res=4)
    # manta xadrez: forra o cesto e cai por cima da beirada
    ma = E.mat_cor('manta', .92, grao=.10, bump=.45, trama=44, sheen=.25); xad = lambda x, y: (.62, .10, .055) if (math.sin(x * 15) > .55) != (math.sin(y * 15) > .55) else ((.84, .72, .50) if math.sin(x * 15) > .55 else (.055, .20, .20))
    grade(lambda u, w: ((lambda a, q: (RX * .97 * q * math.cos(a), RY * .97 * q * math.sin(a), .62 + .20 * q ** 6 + .022 * math.sin(7 * a + 5 * q)))(2 * PI * u, w)), 260, 70, ma, lambda u, w: xad(1.6 * w * math.cos(2 * PI * u), 1.3 * w * math.sin(2 * PI * u)))
    a0, a1 = (-1.02, -.42) if not acorda else (-.72, -.18)
    def cai(u, w):
        a = a0 + (a1 - a0) * u; o = .030 * math.sin(u * 15 + .6) * min(1, w * 1.6); L = .30 + .66 * w
        if w < .25: q, z = .86 + .16 * (w / .25), AL + .06 + .06 * math.sin(w / .25 * PI / 2)
        elif w < .40: t = (w - .25) / .15; q, z = 1.02 + .055 * math.sin(t * PI / 2), AL + .12 - .07 * (1 - math.cos(t * PI / 2))
        else: t = (w - .40) / .60; q, z = 1.075 - .055 * t, AL + .05 - .52 * t - .03 * math.sin(u * 9)
        return ((RX * q + o) * math.cos(a), (RY * q + o) * math.sin(a), z)
    grade(cai, 90, 90, ma, lambda u, w: xad(u * 1.05, w * 1.05), .028); fr = mat('fr', (.60, .50, .34), (.88, .76, .56), 9, .9)
    for k in range(30): p = Vector(cai((k + .5) / 30, 1)); tubo([p, p + Vector((random.uniform(-.015, .015), -.012, -.05)), p + Vector((random.uniform(-.03, .03), -.01, -.10))], .012, fr, res=2)
    # ---------- cabeça (focinho para -Y, no próprio eixo) ----------
    def orelha(s, pts, larg, ponta, sem):
        """Orelha de couro mole: corrente achatada, com a pontinha clara ou não."""
        pts = [Vector(p) for p in pts]; c = pts[0]
        def f(p):
            d = None
            for i in range(len(pts) - 1): e = E.caps(p, pts[i], pts[i + 1], larg[i], larg[i + 1]); d = e if d is None else E.uni(d, e, .06)
            n = (pts[1] - pts[0]).cross(Vector((0, 1, 0)) if abs((pts[1] - pts[0]).normalized().y) < .9 else Vector((1, 0, 0))); n = N_ if N_ is not None else n.normalized(); q = (p[0] - pts[1].x) * n[0] + (p[1] - pts[1].y) * n[1] + (p[2] - pts[1].z) * n[2]; return E.corta(d, np.abs(q + .10 * (d + larg[1])) - .050, .05)
        N_ = orelha.n; al = [(min(p[i] for p in pts) - .26, max(p[i] for p in pts) + .26) for i in range(3)]; a, b = pts[-2], pts[-1]; dd = (b - a).normalized(); cre = (lambda q: S_((q[0] - b.x) * dd.x + (q[1] - b.y) * dd.y + (q[2] - b.z) * dd.z + .012 * np.sin(q[0] * 40) * 1., -.13, -.06)) if ponta else (lambda q: 0 * q[0])
        o = E.malha(f, al, .013, pel, lambda q: E.pinta(len(q[0]), tuple(k * .82 for k in CAR), (cre(q), CRE))); pelagem(o, 9000, .055, cre, lambda q: .10 * (1 - cre(q)), lambda r: np.tile(np.array(dd) * 1.3, (len(r), 1)), sem, .0040); return o
    def cabeca():
        ol = [(s * .195, -.315, .115) for s in (-1, 1)]
        def f(p):
            d = E.elip(p, (0, .06, .12), (.43, .43, .37)); m = E.caps(p, (0, -.22, -.09), (0, -.64, -.115), .235, .165); d = E.uni(d, m, .16); d = E.uni(d, E.caps(p, (0, -.10, -.25), (0, -.555, -.245), .16, .095), .06)
            for s in (-1, 1):
                d = E.uni(d, E.elip(p, (s * .235, -.08, -.10), (.215, .26, .22)), .10); d = E.uni(d, E.elip(p, (s * .085, -.64, -.155), (.105, .135, .095)), .05)      # bochecha e beiço
                d = E.uni(d, E.elip(p, (s * .165, -.265, .255), (.115, .10, .070)), .07)                                                                              # sobrancelha
                d = E.tira(d, E.fio(p, [(s * .012, -.80, -.17), (s * .055, -.775, -.232), (s * .13, -.68, -.245), (s * .20, -.50, -.215), (s * .245, -.36, -.150)], [.014, .016, .018, .018, .010]), .022)
                if acorda: d = E.tira(d, E.esfera(p, (s * .192, -.350, .112), .105), .03)
                else: d = E.uni(d, E.elip(p, (s * .195, -.285, .105), (.118, .085, .085)), .035)
            d = E.tira(d, E.caps(p, (0, -.79, -.10), (0, -.81, -.20), .010), .02); d = E.tira(d, E.caps(p, (0, -.36, .22), (0, .05, .52), .05), .10); return d
        cre = lambda q: np.maximum(S_(-(np.abs(q[0]) - .085 - .17 * S_(-q[1], .34, .62) + .012 * np.sin(q[2] * 45)), -.03, .03) * S_(-q[1], .20, .34), S_(-q[2], .16, .26) * S_(-q[1], -.1, .1)); esc = lambda q: np.maximum(.55 * np.maximum(*[np.exp(-(((q[0] - s * .20) / .15) ** 2 + ((q[1] + .33) / .16) ** 2 + ((q[2] - .10) / .11) ** 2)) for s in (-1, 1)]), .28 * S_(q[2], .30, .50))
        c = E.malha(f, ((-.60, .60), (-.95, .60), (-.55, .62)), .0125, pel, lambda q: E.pinta(len(q[0]), CAR, (esc(q), ESC), (cre(q), CRE), (S_(-(np.sqrt((np.abs(q[0]) - .10) ** 2 + (q[1] + .74) ** 2 + (q[2] + .235) ** 2) - .05), 0, .03) * .7, (.12, .05, .04))))
        nar = Vector((0, -.72, -.05)); pen = lambda r: (lambda w: w / np.maximum(np.linalg.norm(w, axis=1, keepdims=True), 1e-4) * 1.25)(r - np.array(nar)); comp = lambda q: .024 + .046 * S_(q[1], -.60, -.10) + .035 * S_(q[1], .0, .4) * S_(-q[2], -.2, .2)
        def fil(ce, n):
            w = np.ones(len(ce)); w *= S_(np.sqrt(ce[:, 0] ** 2 + ((ce[:, 1] + .80) / .9) ** 2 + (ce[:, 2] + .045) ** 2), .085, .12)
            for o in ol: w *= S_(np.sqrt(((ce[:, 0] - o[0]) / 1.15) ** 2 + ((ce[:, 1] + .38) / 1.2) ** 2 + (ce[:, 2] - o[2]) ** 2), .085, .115) if acorda else 1
            return w
        pelagem(c, 38000, comp, cre, esc, pen, 11, .0036, .18, fil)
        # nariz molhado
        E.malha(lambda p: E.tira(E.tira(E.uni(E.elip(p, (0, -.79, -.035), (.118, .080, .075)), E.elip(p, (0, -.80, -.090), (.055, .055, .055)), .04), np.minimum(*[E.elip(p, (s * .056, -.868, -.045), (.026, .040, .020)) for s in (-1, 1)]), .015), E.caps(p, (0, -.88, -.06), (0, -.87, -.16), .006), .012), ((-.16, .16), (-.92, -.66), (-.18, .07)), .0065, preto)
        boca = [(0, -.150), (0, -.195), (.045, -.232), (.100, -.232), (.150, -.200), (.182, -.150)]
        for s in (-1, 1): tubo([gruda(c, s * x, z, -1, .006) for x, z in boca], .0105, preto, raios=[.7, 1, 1, 1, .8, .4], res=3)
        if acorda: E.malha(lambda p: E.tira(E.elip(p, (.012, -.705, -.262), (.058, .075, .062)), E.caps(p, (.012, -.80, -.20), (.012, -.79, -.32), .006), .02), ((-.1, .12), (-.82, -.58), (-.36, -.16)), .006, E.liso('lingua', (.72, .16, .17), .25, .6))
        for s in (-1, 1):
            for k in range(4): b = gruda(c, s * (.115 + .014 * (k % 2)), -.125 - .022 * k); tubo([b, b + Vector((s * .10, -.05, .015 - .01 * k)), b + Vector((s * .22, -.05, -.02 - .02 * k))], .0028, fd, raios=[1, .8, .3], res=2)
            if acorda:
                o = Vector((s * .192, -.312, .118)); esf(o, .120, E.liso('branco', (.80, .74, .66), .15, 1)); d = Vector((-s * .05, -1, .06)).normalized(); E.calota(o, .1215, d, 64, E.liso('iris', (.20, .070, .016), .12, 1)); E.calota(o, .1225, d, 40, E.liso('pup', (.004, .003, .003), .05, 1))
                br = E.liso('luzinha', (1, .97, .9), .2, 0, 3.5); esf(o + (d + Vector((-.34, 0, .30))).normalized() * .122, .027, br); esf(o + (d + Vector((.30, 0, -.32))).normalized() * .122, .012, br)
                # pálpebras: a de cima cai um pouco para fora, olhar doce; risca escura acompanha a beirada
                for up, ang, R_, esq in ((Vector((s * .30, .42, 1)).normalized(), 58, .132, .75), (Vector((-s * .10, .42, -1)).normalized(), 50, .127, .45)):
                    E.calota(o, R_, up, ang, E.liso('palp', tuple(k * esq for k in CAR), .6)); a = up.orthogonal().normalized(); b = up.cross(a); q = [o + R_ * 1.01 * (math.cos(math.radians(ang)) * up + math.sin(math.radians(ang)) * (math.cos(t) * a + math.sin(t) * b)) for t in np.linspace(0, 2 * PI, 72, endpoint=False)]; k0 = min(range(72), key=lambda k: q[k].y); q = [q[(k0 + k) % 72] for k in range(-17, 18)]; tubo(q[::2], .0135 if esq > .5 else .008, preto, res=3)
            else:
                def pt(t): x = s * .195 + .128 * t; z = .075 - .050 * (1 - t * t) + .012; return gruda(c, x, z, -1, .010)
                bpy.context.view_layer.update(); tubo([pt(t) for t in np.linspace(-1, 1, 13)], .0185, preto, raios=[.4] + [.8 + .3 * math.sin(k * PI / 12) for k in range(1, 12)] + [.4], res=3)
                for t in (.55, .8, 1.0): a = pt(s * t); tubo([a, a + Vector((s * .030, -.028, -.022)), a + Vector((s * .065, -.030, -.020))], .0065, preto, raios=[1, .7, .3], res=2)
        if acorda:
            orelha.n = Vector((-.15, -1, .15)).normalized(); orelha(-1, [(-.27, .08, .36), (-.44, .06, .62), (-.50, .02, .84)], [.17, .155, .055], False, 31)
            orelha.n = Vector((.45, -1, .35)).normalized(); o = orelha(1, [(.27, .06, .38), (.48, -.03, .47), (.62, -.12, .27), (.655, -.15, .02)], [.15, .17, .165, .085], True, 41)
        else:
            for s in (-1, 1): orelha.n = Vector((s * 1, -.25, .30)).normalized(); orelha(s, [(s * .30, .08, .34), (s * .46, .02, .20), (s * .50, -.04, -.08), (s * .46, -.10, -.28)], [.14, .18, .18, .085], s > 0, 31 + s)
    # ---------- corpo ----------
    if not acorda:
        C = Vector((.02, .10, 0))
        def corpo(p):
            d = E.fio(p, [(-.70, -.10, .98), (-.82, .22, .98), (-.45, .58, 1.03), (.10, .68, 1.06), (.62, .50, 1.03), (.86, .10, .96)], [.36, .45, .50, .51, .50, .46], .12); d = E.uni(d, E.caps(p, (-.80, .15, 1.04), (-.52, -.30, 1.20), .37, .35), .12); d = E.uni(d, E.elip(p, (.70, -.16, .98), (.50, .46, .43)), .10)
            d = E.tira(d, E.fio(p, [(.26, -.02, 1.30), (.30, -.36, 1.24), (.50, -.62, 1.02)], .012), .07)                                     # dobra da coxa
            d = E.uni(d, E.fio(p, [(.80, -.62, .80), (.45, -.80, .80), (.10, -.86, .82)], [.17, .135, .125], .04), .06); return d + .008 * E.ruido(p, 5)
        def rabo(p): return E.fio(p, [(1.16, .16, .98), (1.28, -.22, .98), (1.10, -.66, .96), (.74, -.92, .97), (.36, -1.00, 1.00)], [.15, .145, .135, .12, .06], .05)
        cb = lambda q: S_(-(q[2] - .86), -.02, .10) * S_(-(np.sqrt((q[0] - .15) ** 2 + (q[1] + .85) ** 2) - .30), -.04, .05); eb = lambda q: .12 * S_(q[2], 1.30, 1.52)
        o = E.malha(corpo, ((-1.45, 1.5), (-1.15, 1.32), (.40, 1.68)), .018, pel, lambda q: E.pinta(len(q[0]), CAR, (eb(q), ESC), (cb(q), CRE)))
        def tg(r): w = np.stack([(r[:, 1] - .08) * 1.0, -(r[:, 0] - .05), np.full(len(r), -.25)], 1); return w / np.linalg.norm(w, axis=1, keepdims=True) * 1.5
        pelagem(o, 60000, .085, cb, eb, tg, 51, .0045, .30, lambda c, n: S_(c[:, 2], .60, .72)); cr = lambda q: S_(-(q[0] - .66 + .02 * np.sin(q[2] * 40)), -.05, .05); o = E.malha(rabo, ((.2, 1.5), (-1.2, .4), (.7, 1.2)), .016, pel, lambda q: E.pinta(len(q[0]), CAR, (cr(q), CRE)))
        pelagem(o, 22000, .13, cr, None, lambda r: (lambda w: w / np.linalg.norm(w, axis=1, keepdims=True) * 1.5)(np.stack([(r[:, 1] - .10), -(r[:, 0] - .10) , 0 * r[:, 0]], 1)), 61, .0045, .35)
        # pata da frente debaixo do queixo
        o = E.malha(lambda p: _pata(p, (-.62, -.62, .86), (.02, -1.02, .90)), ((-.95, .35), (-1.35, -.3), (.6, 1.2)), .014, pel, lambda q: E.pinta(len(q[0]), CAR, (S_(q[0], -.42, -.30), CRE))); pelagem(o, 14000, .045, lambda q: S_(q[0], -.42, -.30), None, lambda r: np.tile((1.1, -.8, 0), (len(r), 1)), 71)
        g = grupo(novos(cabeca), (-.30, -.52, 1.26), (.10, -.10, math.radians(40)), 1.18); cg = Vector((-.70, -.09, 1.12)); eixo = Vector((.28, -.45, .16)).normalized()
        col = mat('coleira', (.02, .12, .13), (.05, .26, .26), 5, .45, 0, .3, edge=(.35, .55, .5)); cr_ = Vector((0, 0, 1)).cross(eixo).normalized(); cs = eixo.cross(cr_)
        def cinta(q, l, larg, m): grade(lambda u, w: tuple(q[round(u * (len(q) - 1))] + l[round(u * (len(q) - 1))] * larg * (w - .5)), len(q) - 1, 4, m, None, .035)
        cinta([cg + (cr_ * math.cos(a) + cs * math.sin(a)) * .435 for a in np.linspace(0, 2 * PI, 80)], [eixo] * 80, .15, col)
        # ponta da coleira passa por cima da beirada e segura a plaquinha
        px, py, pz = -.80, -1.345, .47; cp = [Vector(p) for p in ((-1.04, -.36, 1.16), (-1.00, -.66, 1.06), (-.90, -.98, 1.00), (-.83, -1.20, .965), (-.81, -1.315, .88), (-.80, -1.345, .76))]; cn = [cp[0]] + cp + [cp[-1]]; q = []
        for i in range(1, len(cn) - 2):
            for t in np.linspace(0, 1, 10, endpoint=False): a, b, c, d = cn[i - 1:i + 3]; q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        cinta(q, [Vector((.95, -.30 + .2 * (k / len(q)), 0)).normalized() for k in range(len(q))], .15, col); costura([p + Vector((0, -.015, .022)) for p in q[4:-4]], P.papel, .008, .05, .04); toro((px, py - .005, pz + .27), .066, .017, P.latao, (0, PI / 2, .3))
        w = 1.02; rz = -.16
    else:
        def corpo(p):
            d = E.elip(p, (0, .02, 1.16), (.50, .44, .66)); d = E.uni(d, E.elip(p, (.12, .46, .92), (.66, .52, .46)), .20); d = E.uni(d, E.caps(p, (0, -.04, 1.50), (0, -.06, 1.88), .36, .33), .14)
            for s in (-1, 1): d = E.uni(d, E.fio(p, [(s * .33, -.14, 1.32), (s * .40, -.52, 1.12), (s * .40, -.92, 1.03)], [.21, .165, .135], .06), .08)
            return d + .008 * E.ruido(p, 5)
        cb = lambda q: S_(-(np.abs(q[0]) - .20 + .02 * np.sin(q[2] * 30)), -.04, .05) * S_(-q[1], .05, .2) * S_(q[2], .7, .9) * (q[1] > -.62); eb = lambda q: .12 * S_(q[1], .2, .5)
        o = E.malha(corpo, ((-.95, .95), (-1.15, 1.05), (.45, 2.25)), .018, pel, lambda q: E.pinta(len(q[0]), CAR, (eb(q), ESC), (cb(q), CRE))); pelagem(o, 52000, lambda q: .070 + .055 * cb(q), cb, eb, lambda r: np.tile((0, .15, -1.4), (len(r), 1)) + np.stack([r[:, 0] * .8, -.9 * (r[:, 1] < -.5), .9 * (r[:, 1] < -.5)], 1), 51, .0045, .30, lambda c, n: S_(c[:, 2], .60, .72))
        for s in (-1, 1): o = E.malha(lambda p: _pata(p, (s * .40, -.86, 1.02), (s * .41, -1.30, .98)), ((s * .4 - .32, s * .4 + .32), (-1.62, -.6), (.68, 1.3)), .013, pel, lambda q: E.pinta(len(q[0]), CAR, (S_(-q[1], .98, 1.10), CRE))); pelagem(o, 10000, .040, lambda q: S_(-q[1], .98, 1.10), None, lambda r: np.tile((0, -1.2, -.2), (len(r), 1)), 71 + s)
        rb = lambda p: E.fio(p, [(-.62, .62, 1.05), (-.98, .62, 1.26), (-1.18, .56, 1.56), (-1.10, .50, 1.86), (-.90, .46, 2.00)], [.13, .135, .13, .11, .05], .05); cr = lambda q: S_(q[2] + .02 * np.sin(q[0] * 40), 1.66, 1.78); o = E.malha(rb, ((-1.45, -.4), (.2, .9), (.8, 2.3)), .016, pel, lambda q: E.pinta(len(q[0]), CAR, (cr(q), CRE)))
        pelagem(o, 20000, .13, cr, None, lambda r: np.stack([-.9 * S_(-r[:, 2], -1.4, -1.1) + 1.3 * S_(r[:, 2], 1.62, 1.82), 0 * r[:, 0], .9 + 0 * r[:, 0]], 1), 61, .0045, .35)
        inc = math.radians(-9); g = grupo(novos(cabeca), (0, -.22, 2.20), (-.10, inc, math.radians(-4)), 1.24); col = mat('coleira', (.02, .12, .13), (.05, .26, .26), 5, .45, 0, .3, edge=(.35, .55, .5)); toro((0, -.07, 1.70), .425, .055, col, (.22, 0, 0), (1, 1, 1.5)); px, py, pz = .0, -.60, 1.36; toro((0, -.535, 1.60), .060, .016, P.latao, (0, PI / 2, 0)); w = .66; rz = 0
    # plaquinha
    def pl():
        h = .40; lt = mat('lt', (.62, .36, .10), (.95, .66, .24), 7, .42, .75, .08, edge=(1, .85, .5), brilho=.10 if not acorda else .03); forma([(-.5, -h * .32), (-.42, -h / 2), (.42, -h / 2), (.5, -h * .32), (.5, h * .32), (.42, h / 2), (-.42, h / 2), (-.5, h * .32)], .03, lt, bev=.022, curvo=False); toro((0, 0, h / 2 + .045), .045, .016, P.latao, (PI / 2, 0, 0)); txt('SERENO', (0, -.040, -.005), .245, P.escuro, 'placa')
    grupo(novos(pl), (px, py, pz), (-.10 if not acorda else -.12, 0, rz), w); bpy.context.view_layer.update()
    return {'orelha': tuple(g.matrix_world @ Vector((.65, -.20, .04)))} if acorda else {'coleira': (px, py - .05, pz)}
def _pata(p, a, b):
    """Pata: antebraço, almofada e quatro dedos na direção a -> b."""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); l = Vector((-d.y, d.x, 0)).normalized(); f = E.uni(E.caps(p, a, b - d * .06, .135, .115), E.esfera(p, b, .135), .05)
    for k in range(4): q = b + d * (.115 - .03 * abs(k - 1.5)) + l * (k - 1.5) * .072 + Vector((0, 0, -.015)); f = E.uni(f, E.esfera(p, q, .060), .022)
    return f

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
 'violino': (violino, ['frente:frente', 'verso:verso', 'icone:icone'], 10),
 'boneca': (boneca, ['frente:frente', 'verso:verso'], 12),
 'casaco': (casaco, ['frente:frente', 'aberto:aberto'], 12),
 'colar': (colar, ['frente:frente', 'verso:real', 'verso-def:falsa'], 8),
 'pasta': (pasta, ['frente:frente', 'aberto:aberto'], 14),
 'oculos': (oculos, ['frente:frente', 'verso:verso'], 12),
 'cachorro': (cachorro, ['frente:dorme', 'verso:acordado'], 4),
}
def fazer(id_):
    fn, vistas, giro = CAT[id_]; so = [a[5:] for a in sys.argv if a.startswith('--so=')]
    if so and os.path.exists(os.path.join(SAIDA, f'marcas_{id_}.json')): MARCAS[id_] = json.load(open(os.path.join(SAIDA, f'marcas_{id_}.json')))
    for vv in vistas:
        nome, var = vv.split(':')
        if so and nome not in so: continue
        S = limpar(); P = M(); marcas = fn(P, var); bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); pts = []
        for o in S.objects:
            if o.type in ('MESH', 'CURVE', 'FONT'):
                e = o.evaluated_get(dg); me = e.to_mesh(); vs = me.vertices; pas = max(1, len(vs) // 400); pts += [e.matrix_world @ vs[i].co for i in range(0, len(vs), pas)]; e.to_mesh_clear()
        mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)]); ce = (mn + mx) / 2; tam = (mx - mn).length
        costas = nome.startswith('verso') and id_ not in ('colar', 'cachorro'); abre = nome.startswith('aberto'); el = math.radians({'mala': 40, 'alianca': 24, 'livro': 16, 'casaco': 4, 'pasta': 8}.get(id_, 10) if abre else (4 if id_ in ('relogio', 'broche') else (30 if nome == 'frente' else 14) if id_ == 'cachorro' else 11)); az = math.radians(-giro if not abre else -6) + (PI if costas else 0)
        d = tam * 3.4; cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; cd.lens = 100
        cam.location = ce + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d; cam.rotation_euler = (ce - cam.location).to_track_quat('-Z', 'Y').to_euler()
        config(1100, 1100, 20 if RAPIDO else 64, .35)
        if RAPIDO: S.render.resolution_percentage = 50
        S.render.threads_mode = 'FIXED'; S.render.threads = 2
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

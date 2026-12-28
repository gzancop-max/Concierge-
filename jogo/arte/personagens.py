"""Pessoas do balcão: escultura original feita por fórmula. Cada uma sai em corpo + cabeças (4 expressões, olhos fechados, boca falando).
Uso: python3 personagens.py [nome ...] [--rapido] [--so=neutro] [--junto]   (--junto: corpo e cabeça na mesma imagem, para olhar; --corpo: só o corpo, para preparar.py corpo)"""
import sys
from rosto import *
from base import _fim
RAPIDO = '--rapido' in sys.argv; W, H = 880, 1120
def tecido(nome='tecido', **k): return mat_cor(nome, **{**dict(rough=.88, grao=.10, bump=.30, trama=46, sheen=.10), **k})
def fibra(nome='fibra', **k): return mat_cor(nome, **{**dict(rough=.48, grao=.12, bump=.10, escala=30), **k})
def cor_lisa(c, *cam): return lambda v: pinta(len(v[0]), c, *[(m(v), k) for m, k in cam])

def corpo_base(c, larg=.62, alt=-1.02, prof=.36, caido=.12, m=None, cor=None, extra=None, lim=None, passo=.018, peito=0, barriga=0):
    """Tronco com ombros e braços; extra(p, d) acrescenta dobras."""
    def f(p):
        d = elip(p, (0, .08, -1.55), (larg * .98, prof, .75)); d = uni(d, caps(p, (-larg * .72, .10, alt), (larg * .72, .10, alt), .20), .16); d = uni(d, elip(p, (0, .08, alt + .10), (.27, .22, .20)), .16)
        if peito: d = uni(d, elip(p, (0, -.16, alt - .36), (larg * .70, .24, .22 * peito)), .16)
        if barriga: d = uni(d, elip(p, (0, -.10, -1.85), (larg * .92, .40 * barriga, .46)), .20)
        for s in (-1, 1): d = uni(d, fio(p, [(s * larg * .98, .08, alt - .05 - caido * .3), (s * (larg + .14), .06, alt - .52), (s * (larg + .10), -.10, alt - 1.05)], [.185, .165, .15], .05), .09)
        for s in (-1, 1): # vincos do pano no ombro e no cotovelo
            for k in range(3): d = tira(d, fio(p, bez((s * (larg * .72 + k * .05), -.22 + k * .02, alt - .22 - k * .05), (s * (larg * .90), -.16, alt - .30 - k * .06), (s * (larg + .02), -.10, alt - .42 - k * .10), 6), .010), .04)
        d = d + .006 * ruido(p, 6)
        return extra(p, d) if extra else d
    return malha(f, lim or ((-1.05, 1.05), (-.62, .62), (-2.30, -.60)), passo, m or tecido(), cor or cor_lisa(c, (lambda v: .5 * (ruido(v, 7) * .5 + .5), tuple(k * .7 for k in c))))
def pescoco(P, r=.135, m=None, a=(0, .10, -1.0), b=(0, .05, -.42)): P = {**PADRAO, **P}; return malha(lambda p: caps(p, a, b, r * 1.12, r), ((-.35, .35), (-.3, .4), (-1.05, -.30)), .015, m or pele(), cor_lisa(tuple(k * .85 for k in P['pele'])))
def pelo(p, a=.03, f=1):
    """Tufos de pele de bicho: ruído esticado para baixo e para fora."""
    ang = np.arctan2(p[0], -p[1] + .06); r = np.sqrt(p[0] ** 2 + p[1] ** 2); u, v = ang * 11 * f, p[2] * 13 * f + r * 9 * f; s = 0
    for k, (i, j) in enumerate(((1, 1), (2.1, 1.7), (3.9, 2.6))): s = s + np.abs(np.sin(u * i + 1.6 * np.sin(v * j * .6 + k)) * np.sin(v * j + 1.9 * np.sin(u * i * .45 + 2 * k))) / (1 + k * .8)
    return a * (.8 - s)
def pele(): return mat_cor('pele', .50, .10, grao=.05, bump=.10, escala=42)

# ================================================================ ÍRIS — triângulo de cabeça para baixo: gola de pele enorme, rosto comprido, chapéu torto com pena
IRIS = dict(pele=(.42, .215, .13), rubor=(.55, .11, .08), cw=.40, cz=.46, fw=.345, jw=.225, jz=-.40, ch=.075, chz=-.575, chy=-.33, boch=.115, bx=.215, bz=-.13, ex=.155, re=.118, ez=.01, nl=.175, nt=.050, nb=.030, nz=-.17, na=.032, corc=.18, ore=.7,
    mz=-.355, mw=.105, lu=.030, ll=.036, labio=(.36, .012, .022), iris=(.05, .20, .10), sob=(.018, .010, .010), sg=.0145, sl=.110, sz=.170, cilio=.0165, rabo=7, sombra=(.10, .16, .14), pinta=(.155, -.265))
IRIS_E = dict(neutro=expr(ps=14, pi=-28, sm=.12, sh=.25, sd=.3, gx=4), simpatico=expr(ps=8, pi=-18, sm=.95, tor=.2, mw=1.30, sh=.3, sd=.35, boch=.8, gx=4, gz=-3, cab=(0, 4, 0)),
    desconfiado=expr(ps=6, pi=-13, sm=-.05, tor=-.4, sd=.9, sa=.25, gx=-12, mw=.95, cab=(-3, -4, 5)), contrariado=expr(ps=7, pi=-24, tilt=-12, sm=-.85, sa=1.0, sh=-.45, mw=.92, bico=.5, gx=2, cab=(5, 0, 0)))
def iris_corpo():
    v = (.13, .012, .055); corpo_base(v, .52, -1.04, .32, cor=cor_lisa(v, (lambda q: .6 * (np.sin(q[0] * 26) > .72), (.20, .03, .08))))
    def gola(p):
        ang = np.arctan2(p[0], -(p[1] - .06)); r = np.sqrt((p[0] / 1.22) ** 2 + (p[1] - .06) ** 2); alt = -.90 - .16 * np.cos(ang); d = np.sqrt((r - .36) ** 2 + ((p[2] - alt) / 1.0) ** 2) - .19 - .018 * np.sin(ang * 13 + p[2] * 9)
        return d 
    g = malha(gola, ((-.85, .85), (-.66, .74), (-1.42, -.52)), .016, fibra(rough=.75), lambda q: pinta(len(q[0]), (.30, .17, .085), (.75 * (np.sin(np.arctan2(q[0], -(q[1] - .06)) * 13 + q[2] * 9) * .5 + .5) ** 2, (.09, .045, .025)), (.55 * suave(q[2], -.80, -.62), (.52, .36, .21))))
    r, n = amostra(g, 26000, lambda c, n: c[:, 1] < .45); fios(r, n, .125, mat_fio('pelego', (.055, .026, .013), (.50, .33, .18)), cai=.75, espalha=.30, raio=.0032, tufo=.55)
    pescoco(IRIS, .105); M_ = M(); esf((0, -.66, -1.14), .062, M_.latao, (1, .5, 1.15)); esf((0, -.69, -1.14), .040, mat('jade', (.01, .16, .10), (.03, .34, .22), 4, .08, coat=1), (1, .5, 1.2))
def iris_adereco(E, R, sup):
    c = (.022, .010, .012); hb = (.115, .05, .035)
    def cab(p):
        d = elip(p, (0, .10, .17), (.455, .50, .47)); d = np.maximum(d, -elip(p, (.02, -.40, -.16), (.335, .36, .42)))
        for s in (-1, 1): d = uni(d, elip(p, (s * .375, -.02, -.16), (.10, .24, .25)), .10); d = uni(d, fio(p, bez((s * .40, -.14, -.20), (s * .44, -.24, -.34), (s * .30, -.35, -.335), 8), [.075, .07, .062, .054, .045, .034, .022, .010], .03), .05) # vírgula de cabelo no rosto
        d = uni(d, elip(p, (0, .34, -.10), (.36, .22, .30)), .12); a = np.arctan2(p[0], p[2] - .1); return d + .0035 * np.sin(p[2] * 46 + 12 * np.abs(p[0]) + p[1] * 16 + 1.5 * np.sin(p[1] * 9))
    malha(cab, ((-.62, .62), (-.60, .70), (-.56, .72)), .0135, fibra(rough=.36, bump=.05), cor_lisa(c, (lambda v: .30 * (np.sin(v[2] * 46 + 12 * np.abs(v[0]) + v[1] * 16 + 1.5 * np.sin(v[1] * 9)) > .3), hb)))
    # chapéu torto
    m = tecido(trama=70, sheen=.15); vc = (.20, .012, .055)
    def chap(p):
        q = gira(p, (.03, .06, .455), ry=-.24, rx=.12); d = elip(q, (0, .02, .06), (.52, .50, .20)); d = np.maximum(d, -(q[2] + .02)); d = uni(d, elip(q, (.10, .05, .20), (.30, .30, .12)), .08); ab = np.maximum(np.abs(q[2] + .015 + .10 * np.maximum(0, -q[1] - .2) ** 1.5) - .021, np.sqrt((q[0] / 1.05) ** 2 + (q[1] + .04) ** 2) - .585); return uni(d, ab, .03) + .004 * ruido(p, 9)
    def cc(v): q = gira(v, (.03, .06, .455), ry=-.24, rx=.12); return pinta(len(v[0]), vc, (1 - suave(np.abs(q[2] - .045), .026, .034), (.02, .10, .085)), (.4 * (ruido(v, 8) * .5 + .5), (.10, .006, .03)))
    malha(chap, ((-.70, .74), (-.72, .70), (.10, .86)), .0085, m, cc)
    pluma(bez((-.34, -.18, .55), (-.66, .07, 1.05), (-.02, .30, 1.13), 28), .150, mat_fio('penaf', (.004, .05, .05), (.03, .26, .21), .35), liso('eixo', (.45, .30, .12), .4))
    M_ = M(); esf((-.34, -.215, .55), .05, M_.latao, (1, .6, 1)); j = mat('jade', (.01, .16, .10), (.03, .34, .22), 4, .08, coat=1)
    for s in (-1, 1): esf((s * .375, -.17, -.40), .024, M_.latao); esf((s * .375, -.17, -.505), .050, j, (.75, .75, 1.7)); esf((s * .375, -.17, -.60), .017, M_.latao)

# ================================================================ peças de roupa e cabelo reaproveitadas
def ombros(c, c2, larg=.60, alt=-1.02, prof=.36, estampa=None, lapela=True, gravata=None, colete=None, camisa=(.60, .55, .45), botoes=2, abre=.20, fundo=.86, barriga=0, peito=0, caido=.12, bmat=None, trama=46, colarinho=True, passo=.0095):
    """Paletó ou casaco: abertura em V, lapela em relevo, camisa, gravata, botões."""
    zt = alt + .16
    def reg(p):
        h = zt - p[2]; u = np.abs(p[0]); v = abre * np.clip(1 - h / fundo, 0, 1) + .012; lw = np.where(h < .30, .125 + .25 * h, np.clip(.20 * (1 - (h - .30) / (fundo - .22)), 0, 1)); fr = p[1] < .05; return h, u, v, lw, fr
    def f(p):
        d = elip(p, (0, .08, -1.55), (larg * .98, prof, .75)); d = uni(d, caps(p, (-larg * .72, .10, alt), (larg * .72, .10, alt), .20), .16); d = uni(d, elip(p, (0, .08, alt + .08), (.25, .20, .20)), .16)
        if peito: d = uni(d, elip(p, (0, -.16, alt - .36), (larg * .70, .24, .22 * peito)), .16)
        if barriga: d = uni(d, elip(p, (0, -.10, -1.85), (larg * .95, .40 * barriga, .50)), .20)
        for s in (-1, 1):
            d = uni(d, fio(p, [(s * larg * .98, .08, alt - .05 - caido * .3), (s * (larg + .14), .06, alt - .52), (s * (larg + .10), -.10, alt - 1.05)], [.185, .165, .15], .05), .09)
            for k in range(3): d = tira(d, fio(p, bez((s * (larg * .78 + k * .05), -.22 + k * .02, alt - .26 - k * .05), (s * (larg * .92), -.16, alt - .34 - k * .06), (s * (larg + .02), -.10, alt - .46 - k * .10), 6), .009), .035)
        d = d + .005 * ruido(p, 6)
        if lapela:
            h, u, v, lw, fr = reg(p); den = suave(v - u, -.004, .008); lap = suave(u - v, -.004, .006) * suave(v + lw - u, -.004, .008) * suave(h, -.05, .02); d = d - fr * (.030 * lap - .020 * den * (h > -.1)); cr = np.abs(u - (v + lw * .5)) ; d = d + fr * .016 * lap * (1 - suave(np.abs(h - .30 + u * .35), .003, .010))
            d = d + fr * .008 * (1 - suave(np.abs(p[0] - .012), .002, .008)) * (h > fundo)
        return d
    def cor(v):
        h, u, vv, lw, fr = reg(v); b = pinta(len(h), c, (.45 * (ruido(v, 7) * .5 + .5), tuple(k * .7 for k in c)))
        if estampa: b = estampa(v, b)
        if lapela:
            la = (suave(u - vv, -.002, .004) * suave(vv + lw - u, -.002, .004) * (h > -.02) * fr)[:, None]; b = b * (1 - la) + (np.array(c2, F) if not callable(c2) else c2(v, b)) * la; de = (suave(vv - u, -.002, .004) * fr * (h > -.1))[:, None]; b = b * (1 - de) + np.array(camisa, F) * de
            if colete: k = de * (h > .30 + u * -.8 + .1)[:, None]; b = b * (1 - k) + np.array(colete, F) * k
        return b
    malha(f, ((-1.02, 1.02), (-.62, .60), (-2.05, -.66)), passo, bmat or tecido(trama=trama), cor)
    yf = lambda z: -(prof * .80) - .07 if not barriga else -.40 - .1 * barriga * (z < -1.6)
    def fr(x, z): # frente do corpo
        ys = np.linspace(-.9, .2, 600, dtype=F); d = f((np.full_like(ys, x), ys, np.full_like(ys, z))); return float(ys[np.argmax(d < 0)])
    if colarinho:
        def col(p): # pé de gola + folha dobrada, com as duas pontas na frente
            q = gira(p, (0, .05, alt + .16), rx=-.22); r = np.sqrt(q[0] ** 2 + q[1] ** 2); a = np.abs(np.arctan2(q[0], -q[1])); t = .10 - q[2]; tb = .115 + .095 * np.exp(-((a - .50) / .34) ** 2)
            folha = np.maximum(np.maximum(np.abs(r - (.176 + .30 * t + 1.1 * np.maximum(0, t) ** 2)) * .90 - .009, np.maximum(t - tb, -t - .004) * .85), (.035 + 2.0 * np.maximum(0, t) - a) * (.17 + .3 * np.abs(t))); pe = np.maximum(np.maximum(np.abs(r - .163) - .009, np.abs(q[2] - .02) - .075), (.03 - a) * .16); return uni(folha, pe, .012) - .004
        malha(col, ((-.40, .40), (-.40, .40), (alt - .10, alt + .36)), .0070, tecido('camisa', trama=80, bump=.12), cor_lisa(camisa))
    if gravata and gravata != 'borboleta':
        def gv(p): h = alt + .10 - p[2]; w = np.where(h < .07, .052 - .1 * np.clip(h, 0, .1), .034 + .055 * np.clip(h, 0, .8)); y = np.interp(p[2], zs, ys); return np.maximum(np.maximum(np.abs(p[0]) - w, np.abs(p[1] - y + .022) - .016 - .014 * (h < .07)), np.abs(h - .36) - .38) * .8 - .006
        zs = np.linspace(alt - .8, alt + .16, 14); ys = np.array([fr(0, z) for z in zs]); ys[-3:] = ys[-4]; malha(gv, ((-.14, .14), (ys.min() - .1, ys.max() + .1), (alt - .76, alt + .16)), .0085, tecido('grav', trama=90, rough=.55, bump=.1), lambda v: pinta(len(v[0]), gravata, ((np.sin((v[0] + v[2]) * 60) > .6).astype(F), tuple(k * 1.8 + .06 for k in gravata))))
    M_ = M(); pt = [(.03, zt - fundo - .07 - .26 * k) for k in range(botoes)]
    for x, z in pt: cil((x, fr(x, z) - .008, z), .034, .022, M_.latao, (PI / 2, 0, 0))
    return fr, M_
def xadrez(e, *cs, giro=0):
    def g(v, b):
        a = v[0] + (np.arctan2(v[0], -v[1] + .1) * .15); k1 = np.sin(a * e) , np.sin((v[2] + .05 * np.abs(v[0])) * e); m1 = suave(k1[0], .15, .30) * .5 + suave(k1[1], .15, .30) * .5; b = b * (1 - m1[:, None]) + np.array(cs[0], F) * m1[:, None]
        if len(cs) > 1: f = np.maximum(1 - suave(np.abs(k1[0] + .55), .08, .16), 1 - suave(np.abs(k1[1] + .55), .08, .16))[:, None]; b = b * (1 - f) + np.array(cs[1], F) * f
        return b
    return g
def bolas(cor, passo=.105, raio=.026, sem=3):
    """Bolinhas redondas de verdade: centros espalhados na própria superfície, pintadas pela distância no espaço."""
    def g(v, b):
        from scipy.spatial import cKDTree; X = np.stack(v, 1).astype(float); rg = np.random.default_rng(sem); c = X[rg.choice(len(X), min(len(X), 24000), replace=False)]; t = cKDTree(c); vivo = np.ones(len(c), bool); f = []
        for i in range(len(c)):
            if vivo[i]: f.append(i); vivo[t.query_ball_point(c[i], passo)] = False
        d, _ = cKDTree(c[f]).query(X); m = (1 - suave(d, raio - .003, raio + .003))[:, None]; return b * (1 - m) + np.array(cor, F) * m
    return g
def cachecol(c, c2, z=-.93, r=.27, g=.115, ponta=.16, listra=30, y=.04, comp=.75, dx=.13):
    def f(p):
        a = np.arctan2(p[0], -(p[1] - y)); rr = np.sqrt(p[0] ** 2 + (p[1] - y) ** 2); d = np.sqrt((rr - r) ** 2 + ((p[2] - z - .05 * np.cos(a + PI)) * 1.0) ** 2) - g; d = np.minimum(d, np.sqrt((rr - r + .03) ** 2 + ((p[2] - z - .13 - .035 * np.sin(a)) * 1.1) ** 2) - g * .82)
        t = caixa(gira(p, (dx, -r - g * .8 + y - .02, z - comp * .5), ry=.06, rx=.06), (0, 0, 0), (.115, .045, comp * .5), .04); d = uni(d, t, .05); return d + .007 * np.sin(a * 34) * (rr < r + g) * (p[2] > z - .15) + .007 * np.sin(p[0] * 95) * (p[2] < z - .15)
    m = malha(f, ((-.56, .56), (-.62, .56), (z - comp - .05, z + .36)), .0105, tecido('la', trama=0, bump=.35, escala=90, rough=.95), lambda v: pinta(len(v[0]), c, (.8 * (np.sin(np.where(v[2] > z - .15, np.arctan2(v[0], -v[1]) * 6, v[2] * listra)) > .45), c2)))
    zz = z - comp; ps = np.array([(dx + x, -r - g * .8 + y - .02 + .03, zz + .03) for x in np.linspace(-.10, .10, 60)]); fios(np.repeat(ps, 5, 0) + np.random.default_rng(1).normal(0, .006, (300, 3)), np.tile([0, 0, -1.], (300, 1)), .10, mat_fio('franja', c, c), espalha=.10, raio=.005, tufo=.7); return m
def chapeu(c, fita, R=.46, alt=.34, aba=.30, loc=(0, .06, .40), ry=0, rx=0, vinco=.08, vira=.06, palha=False, chato=False, rz=0, frente=0):
    """Chapéu de feltro ou palha: copa com vinco, aba ondulada, fita."""
    lx = loc
    def f(p):
        q = gira(p, lx, rx, ry, rz); x, y = q[0], q[1] * .93; r = np.sqrt(x * x + y * y); a = np.arctan2(x, -y)
        if chato: cp = np.maximum(r - R, np.abs(q[2] - alt / 2) - alt / 2) - .012
        else: cp = np.maximum(r - R + .22 * np.clip(q[2], 0, 1) ** 1.6 * 1.0, np.abs(q[2] - alt / 2) - alt / 2 + .02) - .03; cp = tira(cp, elip(q, (0, .02, alt + .03), (R * .34, R * .80, vinco * 1.3)), .10); cp = tira(cp, elip(q, (-R * .86, -R * .62, alt * .80), (.12, .16, .15)), .13); cp = tira(cp, elip(q, (R * .86, -R * .62, alt * .80), (.12, .16, .15)), .13)
        zb = vira * ((r - R) / max(.05, aba)) ** 2 * (np.abs(np.sin(a)) * 1.3 - .25 - frente * (np.cos(a) > 0) * np.cos(a)) if not chato else 0 * r; ab = np.maximum(np.abs(q[2] - zb) - .013, r - R - aba) - .006; d = uni(cp, ab, .02)
        if palha: d = d + .0035 * np.sin(np.where(q[2] > .03, q[2] * 210, r * 210)) + .0025 * np.sin(a * 90)
        return d
    def cr(v): q = gira(v, lx, rx, ry, rz); r = np.sqrt(q[0] ** 2 + (q[1] * .93) ** 2); a = np.arctan2(q[0], -q[1]); return pinta(len(r), c, (.45 * (ruido(v, 8) * .5 + .5), tuple(k * .65 for k in c)), *([(.35 * (np.sin(a * 60 + 6 * np.sin(r * 105)) > .2), tuple(k * .55 for k in c))] if palha else []), ((1 - suave(np.abs(q[2] - .068), .038, .045)) * (r < R + .05), fita))
    t = R + aba + .10; malha(f, ((lx[0] - t, lx[0] + t), (lx[1] - t, lx[1] + t), (lx[2] - .28, lx[2] + alt + .20)), .0098, tecido('chapeu', trama=0 if palha else 0, bump=.15, escala=70, rough=.8 if not palha else .6), cr)
def capacete(P, c, frente=-.30, tras=-.30, lado=.0, folga=.028, c2=None, testa=.27, fundo=.09, extra=None, costel=0):
    """Couro cabeludo: base do cabelo, recortada na testa."""
    P = {**PADRAO, **P}
    def f(p):
        d = uni(elip(p, (0, .10, .17), (P['cw'] + folga, .485 + folga * .5, P['cz'] + folga)), elip(p, (0, .16, -.10), (P['fw'] * .98 + folga * .5, .36, .34)), .10); lim = testa - .9 * np.clip(-p[1] * 0 + np.abs(p[0]) - .16, 0, 1) * 1.2 + lado; frente_ = (p[1] + .20) * .8; corte = np.maximum(-(p[2] - np.where(p[1] < .05, lim, -.35)), 0 * p[0] - 1); d = np.maximum(d, corte * .7); d = np.maximum(d, -(p[2] + .38))
        if extra: d = extra(p, d)
        return d + (costel * np.sin(p[0] * 60 + 5 * p[2]) if costel else 0)
    return malha(f, ((-.62, .62), (-.60, .72), (-.50, .72)), .0125, fibra(rough=.85), cor_lisa(c))
def cabelo_fios(o, n, comp, c1, c2, filtro=None, dire=(0, .5, -.6), cai=.6, pent=None, tufo=.4, raio=.0034, espalha=.18, curva=.12, sem=3, rough=.42): r, nn = amostra(o, n, filtro, sem); return fios(r, nn, comp, mat_fio('cabf', c1, c2, rough), dire=dire, cai=cai, espalha=espalha, raio=raio, curva=curva, penteia=pent, tufo=tufo, semente=sem)
def bigode(P, sup, w, esp, cai, c1, c2, comp=.085, n=2600, z=None, vira=0, grosso=1):
    """Bigode de fios saindo do meio para os lados."""
    P = {**PADRAO, **P}; z0 = z if z is not None else P['nz'] - P['nt'] - .030; rg = np.random.default_rng(4); t = rg.uniform(-1, 1, n); t = np.sign(t) * np.abs(t) ** .9; x = t * w; zz = z0 - cai * np.abs(t) ** 1.6 + rg.uniform(-.5, .5, n) * esp * (1 - .55 * np.abs(t)); gx = np.linspace(-w, w, 23); gy = np.array([sup(a, z0 - cai * abs(a / w) ** 1.6) for a in gx]); y = np.interp(x, gx, gy) + .004
    r = np.stack([x, y, zz], 1); nn = np.stack([np.sign(x) * (.15 + 1.6 * np.abs(t)), np.full(n, -.55 * grosso), np.full(n, -.55) + vira * np.abs(t)], 1); return fios(r, nn, comp * (1 - (.25 if vira < 1 else -.3) * np.abs(t)), mat_fio('big', c1, c2), dire=(0, 0, -1), cai=.35 - vira * .3, espalha=.14, raio=.0036, curva=.05, tufo=.25)
def oculos(P, m, r=.125, aro=.0115, vidro_=True, y=None, quadrado=0):
    P = {**PADRAO, **P}; y = y or P['ey'] - P['re'] - .055; z = P['ez'] - .012; ex = P['ex'] + .008; e = P['fw'] + .022
    for s in (-1, 1):
        toro((s * ex, y, z), r, aro, m, (PI / 2, 0, s * .10)); tubo([(s * (ex + r), y + .01, z + .02), (s * (e - .035), y + .20, z + .03), (s * e, .06, z + .035)], aro * .8, m)
        tubo([(s * ex + r * .80 * math.cos(a) , y - .012, z + r * .80 * math.sin(a)) for a in (2.2, 2.45, 2.7)], .0045, liso('reflexo', (.75, .9, 1), .3, 0, .9))
    tubo([(-(ex - r), y, z + .02), (0, y - .035, z + .045), (ex - r, y, z + .02)], aro, m)
def barba_fios(P, o, n, comp, c1, c2, filtro, **k): return cabelo_fios(o, n, comp, c1, c2, filtro, **{**dict(dire=(0, -.15, -1), cai=.8, tufo=.45, espalha=.25), **k})
SORRI = dict(ps=20, pi=-15, sm=1.0, mw=1.32, boch=.9, sh=.30, op=.34, dentes=1)
DESC = dict(ps=9, pi=-13, sm=-.15, tor=.5, sd=.9, sa=.25, gx=-11, cab=(-2, -4, 5))
BRAVO = dict(ps=13, pi=-22, tilt=-11, sa=1.0, sh=-.4, sm=-.8, cab=(5, 0, 0))
MAGOA = dict(ps=17, pi=-26, tilt=13, sa=-1.0, sh=.25, sm=-.75, gz=-8, gx=3, cab=(8, 3, -3))

# ================================================================ DALVA — coração: rosto redondo, olheiras, coque e touca; capa de lã com forro vinho
DALVA = dict(pele=(.27, .118, .062), rubor=(.40, .07, .045), cw=.435, cz=.44, fw=.40, jw=.27, jz=-.36, ch=.085, chz=-.50, boch=.145, bx=.22, bz=-.17, ex=.168, re=.128, nl=.105, nt=.060, nb=.030, nz=-.14, na=.044, ore=.85, mz=-.325, mw=.130, lu=.030, ll=.038, labio=(.36, .055, .05), bolsa=.75, iris=(.12, .05, .02), sob=(.012, .008, .007), sg=.020, sz=.178, cilio=.0145, rabo=4)
DALVA_E = dict(neutro=expr(ps=17, pi=-27, sm=.05, sa=-.25, gx=3), simpatico=expr(**SORRI), desconfiado=expr(**DESC), contrariado=expr(**{**BRAVO, 'ps': 10, 'sa': .6, 'sm': -.6, 'gz': 0}))
def dalva_corpo():
    az = (.018, .055, .115); fo = (.30, .015, .025); br = (.62, .59, .52); fr, M_ = ombros(br, br, .40, -1.05, .32, lapela=False, colarinho=True, camisa=br, botoes=0, peito=.8, passo=.016)
    def capa(p):
        d = elip(p, (0, .10, -1.62), (.80, .47, .90)); d = uni(d, caps(p, (-.46, .10, -1.04), (.46, .10, -1.04), .24), .16); d = np.abs(d + .012 * np.sin(np.arctan2(p[0], -p[1]) * 16) * suave(-p[2], 1.1, 1.8)) - .020; h = -.90 - p[2]; ab = .085 + .30 * np.clip(h, 0, 1.4); d = corta(d, (ab - np.abs(p[0])) * np.where(p[1] < .1, 1, -1) + np.where(p[1] < .1, 0, -1), .015); return np.maximum(d, .215 - np.sqrt(p[0] ** 2 + (p[1] - .08) ** 2))
    malha(capa, ((-1.0, 1.0), (-.62, .70), (-2.1, -.72)), .0135, tecido(trama=40), lambda v: pinta(len(v[0]), az, (.4 * (ruido(v, 6) * .5 + .5), tuple(k * .6 for k in az)), ((1 - suave(np.abs(v[0]) - (.085 + .30 * np.clip(-.90 - v[2], 0, 1.4)), .035, .045)) * (v[1] < .1), fo)))
    def gol(p): # gola da capa: folha larga dobrada, pontas arredondadas
        q = gira(p, (0, .06, -.86), rx=-.30); r = np.sqrt(q[0] ** 2 + q[1] ** 2); a = np.abs(np.arctan2(q[0], -q[1])); t = .10 - q[2]; tb = .135 + .085 * np.exp(-((a - .82) / .42) ** 2)
        return np.maximum(np.maximum(np.abs(r - (.242 + .25 * t + 1.1 * np.maximum(0, t) ** 2)) * .88 - .013, np.maximum(t - tb, -t - .006) * .85), (.42 + 1.1 * np.maximum(0, t) - a) * .24) - .006
    malha(gol, ((-.52, .52), (-.52, .52), (-1.16, -.60)), .0085, tecido(trama=40), cor_lisa(az)); pescoco(DALVA, .115)
    for s in (-1, 1): cil((s * .155, -.365, -1.02), .035, .02, M_.latao, (PI / 2, 0, 0))
    tubo([(-.15, -.38, -1.02), (0, -.41, -1.07), (.15, -.38, -1.02)], .010, M_.latao)
def dalva_adereco(E, R, sup):
    c = (.010, .007, .006); o = capacete(DALVA, c, testa=.34, folga=.022, extra=lambda p, d: uni(d, elip(p, (0, .44, .26), (.19, .19, .19)), .05)); cabelo_fios(o, 15000, .11, c, (.10, .055, .035), dire=(0, 1, .15), cai=1.6, tufo=.25, espalha=.03, curva=.03, raio=.003)
    br = tecido('touca', trama=80, bump=.12); w = (.70, .67, .60)
    def t(p): q = gira(p, (0, .02, .50), rx=-.16); a = np.arctan2(q[0], -q[1]); r = np.sqrt(q[0] ** 2 + q[1] ** 2); fr = np.maximum(np.abs(r - .345 - .22 * q[2]) - .013, np.abs(q[2] - .085) - .115 - .04 * np.cos(a * 2)); fr = np.maximum(fr, (np.abs(a) - 1.75) * .3); tp = np.maximum(np.abs(q[2] - .10 - .06 * (r < .36)) - .012, r - .355); return uni(fr, tp, .02) - .005
    malha(t, ((-.50, .50), (-.50, .50), (.36, .82)), .0095, br, lambda v: pinta(len(v[0]), w, (1 - suave(np.abs(gira(v, (0, .02, .50), rx=-.16)[2] - .165), .016, .022), (.03, .13, .20))))
    M_ = M(); 
    for s in (-1, 1): esf((s * (.41), -.01, -.15), .022, M_.latao)

# ================================================================ OTACÍLIO — vela: comprido, tudo cai (nariz, bigode, ombros, olhos)
OTACILIO = dict(pele=(.44, .245, .165), rubor=(.52, .14, .10), cw=.385, cz=.45, fw=.335, jw=.23, jz=-.42, ch=.095, chz=-.625, boch=.10, bx=.20, bz=-.20, ex=.148, re=.108, nl=.185, nt=.080, nb=.036, nz=-.215, na=.044, corc=.22, ore=1.45, oz=-.06, mz=-.462, mw=.120, lu=.016, ll=.028, labio=(.42, .12, .09), rugas=1, bolsa=1, iris=(.10, .17, .22), sob=(.50, .47, .42), sg=.026, sl=.108, sz=.172)
OTACILIO_E = dict(neutro=expr(ps=15, tilt=13, sa=-.8, sm=-.15, gx=2, gz=-3, cab=(4, 0, 0)), simpatico=expr(ps=17, pi=-17, tilt=12, sa=-.7, sm=1.05, mw=1.40, boch=.9, sh=.35, op=.22, dentes=1, cab=(0, 4, 0)), desconfiado=expr(ps=10, pi=-16, tilt=5, sd=.8, sa=-.2, sm=-.2, tor=.4, gx=-10, cab=(-3, -3, 5)), contrariado=expr(**{**MAGOA, 'ps': 12, 'gz': -14}))
def otacilio_corpo():
    c = (.050, .052, .058); ombros(c, (.075, .076, .083), .50, -1.08, .33, gravata=None, camisa=(.42, .39, .33), colarinho=False, caido=.5, botoes=2); cachecol((.33, .155, .045), (.20, .035, .03), z=-.93, r=.215, g=.095, comp=.80); pescoco(OTACILIO, .10)
def otacilio_adereco(E, R, sup):
    c = (.42, .40, .36); o = capacete(OTACILIO, c, testa=.30, folga=.015); cabelo_fios(o, 9000, .11, (.24, .22, .20), (.62, .59, .53), filtro=lambda p, n: (np.abs(p[:, 0]) > .20) * (p[:, 2] < .42) * (p[:, 2] > -.26), dire=(0, .5, -1), cai=1.2, tufo=.4); bigode(OTACILIO, sup, .165, .055, .075, (.30, .28, .25), (.72, .69, .62), .105, 4200, z=-.335); chapeu((.034, .034, .040), (.010, .010, .012), R=.395, alt=.33, aba=.22, loc=(0, .07, .372), rx=.10, ry=.03, vira=.07)

# ================================================================ TEODORO — ponta de lança: queixo fino, bigodinho, palheta caída no olho, xadrez berrante
TEODORO = dict(pele=(.40, .215, .135), rubor=(.52, .13, .085), cw=.40, cz=.44, fw=.36, jw=.21, jz=-.40, ch=.080, chz=-.575, chy=-.37, boch=.125, bx=.225, bz=-.12, ex=.158, re=.116, nl=.20, nt=.050, nb=.030, nz=-.125, na=.032, corc=.05, ore=1.1, mz=-.345, mw=.150, lu=.016, ll=.024, labio=(.40, .13, .10), barba=((.12, .085, .075), .35), iris=(.17, .09, .02), sob=(.018, .012, .010), sg=.021, sl=.115, sz=.190)
TEODORO_E = dict(neutro=expr(ps=17, pi=-20, sm=.55, tor=.45, sd=.75, mw=1.1, gx=3, cab=(0, 3, 0)), simpatico=expr(**{**SORRI, 'mw': 1.42, 'sm': 1.15, 'op': .40, 'sd': .4, 'ps': 17}), desconfiado=expr(ps=12, pi=-15, sm=.1, tor=-.7, sd=-.7, gx=14, mw=.85, bico=.6, cab=(-2, 4, -5)), contrariado=expr(ps=26, pi=-30, tilt=8, sa=-.7, sh=.5, sm=-.6, mw=1.15, gx=-9, cab=(3, -4, 4)))
def teodoro_corpo():
    c = (.42, .25, .06); fr, M_ = ombros(c, lambda v, b: b * .72, .58, -1.03, .32, estampa=xadrez(30, (.16, .075, .02), (.44, .06, .03)), camisa=(.62, .56, .46), botoes=2, fundo=.70); pescoco(TEODORO, .105)
    ve = (.42, .02, .03); mv = tecido('seda', trama=0, bump=.05, rough=.35, sheen=.3); y = fr(0, -.93) - .055
    def lac(p): d = esfera(p, (0, y, -.90), .040); 
    def lac(p):
        d = elip(p, (0, y - .01, -.90), (.036, .034, .042))
        for s in (-1, 1): d = uni(d, np.maximum(elip(p, (s * .105, y, -.90), (.115, .036, .035 + .0)), -1) if False else caps(p, (s * .03, y, -.90), (s * .155, y + .015, -.90), .018, .066), .02); d = tira(d, caps(p, (s * .05, y - .04, -.90), (s * .13, y - .055, -.885), .007), .02)
        return d
    malha(lac, ((-.26, .26), (y - .10, y + .11), (-1.0, -.80)), .0065, mv, lambda v: pinta(len(v[0]), ve, ((np.sin(v[0] * 90) * np.sin(v[2] * 90) > .45).astype(F), (.70, .62, .48))))
    f = (.36, fr(.36, -1.22) - .05, -1.22); cr = tecido('cravo', trama=0, bump=.2)
    def cravo(p): x, yy, z = (p[i] - f[i] for i in range(3)); r = np.sqrt(x * x + yy * yy + z * z); a = np.arctan2(z, x); return r - .058 - .012 * np.sin(a * 9 + r * 60) - .010 * np.sin(r * 190 + 3 * np.sin(a * 5))
    malha(cravo, tuple((k - .09, k + .09) for k in f), .005, cr, cor_lisa((.55, .02, .04))); esf((f[0], f[1] + .03, f[2] - .06), .03, liso('folha', (.03, .14, .05), .6), (.6, .6, 1.4))
def teodoro_adereco(E, R, sup):
    c = (.012, .008, .007); o = capacete(TEODORO, c, testa=.30, folga=.012, lado=-.02); cabelo_fios(o, 9000, .10, c, (.12, .07, .045), filtro=lambda p, n: p[:, 2] < .36, dire=(0, 1, -.1), cai=1.5, tufo=.3, espalha=.03, curva=.03, rough=.25); bigode(TEODORO, sup, .135, .018, -.012, c, (.10, .06, .04), .055, 1500, z=-.262, vira=.7); chapeu((.55, .40, .18), (.035, .05, .13), R=.385, alt=.23, aba=.20, loc=(.05, .04, .395), ry=.20, rx=.10, palha=True, chato=True)

# ================================================================ BENTO — porta: largo, nariz de batata, barba branca, chapéu de palha enorme
BENTO = dict(pele=(.30, .135, .072), rubor=(.48, .09, .05), cw=.455, cz=.43, fw=.435, jw=.35, jz=-.34, ch=.13, chz=-.51, boch=.155, bx=.245, bz=-.15, ex=.172, re=.110, nl=.150, nt=.094, nb=.044, nz=-.165, na=.056, ore=1.2, mz=-.398, mw=.140, lu=.022, ll=.034, labio=(.46, .11, .08), rugas=1, iris=(.10, .045, .018), sob=(.46, .43, .38), sg=.030, sl=.120, sz=.168)
BENTO_E = dict(neutro=expr(ps=19, tilt=5, sa=-.35, sm=.10, gx=3), simpatico=expr(**{**SORRI, 'pi': -12, 'ps': 16, 'op': .50, 'mw': 1.4}), desconfiado=expr(**{**DESC, 'sd': .7}), contrariado=expr(**{**MAGOA, 'sm': -.6, 'gz': -10}))
def bento_corpo():
    ombros((.34, .045, .03), None, .68, -1.02, .40, estampa=xadrez(24, (.05, .045, .05), (.62, .45, .25)), lapela=False, camisa=(.34, .045, .03), barriga=1.05, botoes=0, colarinho=True, trama=36); pescoco(BENTO, .155)
    su = tecido('susp', trama=60); 
    for s in (-1, 1): malha(lambda p: np.maximum(np.maximum(np.abs(elip(p, (0, .02, -1.60), (.70, .47, .86))) - .02, np.abs(p[0] - s * (.36 - .05 * (p[2] + 1.0))) - .058), p[1] - .02) - .008, ((-.6, .6), (-.62, .05), (-2.1, -.74)), .012, su, cor_lisa((.13, .065, .03)))
def bento_adereco(E, R, sup):
    c = (.40, .37, .33); o = capacete(BENTO, c, testa=.28, folga=.015); cabelo_fios(o, 9000, .10, (.22, .20, .17), (.66, .62, .55), filtro=lambda p, n: (p[:, 2] < .44) * (np.abs(p[:, 0]) > .2), dire=(0, .5, -1), cai=1.0)
    def linha(p): # a barba desce da costeleta em curva e rareia na borda, sem degrau
        u, z = np.abs(p[:, 0]), p[:, 2] + .018 * np.sin(p[:, 0] * 41) + .012 * np.sin(p[:, 0] * 97 + p[:, 2] * 60); lim = np.interp(u, [.0, .16, .24, .31, .37, .42, .50], [-.44, -.33, -.285, -.215, -.10, .06, .12]); boca = np.sqrt((p[:, 0] / .195) ** 2 + ((p[:, 2] + .400) / .070) ** 2)
        return (lim - z), suave(boca, 1.0, 1.35) * (p[:, 1] < .10) * (p[:, 2] > -.70)
    barba_fios(BENTO, R[0], 21000, .110, (.26, .24, .21), (.74, .70, .62), lambda p, n: (lambda q, k: suave(q, .015, .11) * k)(*linha(p))); barba_fios(BENTO, R[0], 5200, .050, (.26, .24, .21), (.70, .66, .58), lambda p, n: (lambda q, k: suave(q, -.045, .03) * suave(-q, -.13, -.05) * k)(*linha(p)), tufo=.2, raio=.0028)
    bigode(BENTO, sup, .185, .060, .055, (.30, .28, .25), (.80, .76, .68), .095, 4500, z=-.295); chapeu((.52, .34, .13), (.16, .035, .02), R=.455, alt=.30, aba=.40, loc=(0, .06, .385), rx=.06, vira=.13, palha=True, vinco=.09)

# ================================================================ ADEMAR — lápis: magro, óculos enormes, boina de trabalhador, paletó de lã verde
ADEMAR = dict(pele=(.155, .066, .036), rubor=(.28, .05, .032), cw=.415, cz=.46, fw=.365, jw=.265, jz=-.40, ch=.10, chz=-.56, boch=.115, bx=.215, bz=-.14, ex=.165, re=.122, nl=.125, nt=.070, nb=.034, nz=-.15, na=.050, ore=1.15, mz=-.355, mw=.130, lu=.028, ll=.036, labio=(.21, .065, .05), iris=(.09, .035, .014), sob=(.010, .007, .006), sg=.023, sl=.112, sz=.205)
ADEMAR_E = dict(neutro=expr(ps=26, sm=.05, sa=-.4, sh=.15, gx=4), simpatico=expr(**{**SORRI, 'ps': 23}), desconfiado=expr(**{**DESC, 'gx': 11, 'cab': (-2, 3, -5)}), contrariado=expr(**{**BRAVO, 'sa': .7, 'ps': 17}))
def ademar_corpo(): ombros((.055, .095, .05), (.075, .125, .065), .53, -1.03, .32, estampa=xadrez(52, (.075, .12, .065)), camisa=(.58, .54, .45), gravata=(.25, .085, .02), colete=(.21, .12, .05), botoes=2, trama=30); pescoco(ADEMAR, .110)
def ademar_adereco(E, R, sup):
    c = (.010, .007, .006); o = capacete(ADEMAR, c, testa=.31, folga=.016); cabelo_fios(o, 14000, .030, c, (.06, .04, .03), filtro=lambda p, n: p[:, 2] < .40, cai=0, espalha=.5, tufo=0, raio=.004); oculos(ADEMAR, M().latao, .143, .012)
    m = tecido('boina', trama=30, bump=.45); b = (.13, .115, .075)
    def f(p):
        q = gira(p, (0, .06, .435), rx=.13, ry=-.05); d = elip(q, (0, .04, .10), (.535, .56, .20)); a = np.arctan2(q[0], q[1]); r = np.sqrt(q[0] ** 2 + q[1] ** 2); d = d + .012 * (np.abs(np.sin(a * 4)) < .10) * (r > .08); d = np.maximum(d, -(q[2] + .03)); d = uni(d, np.maximum(np.abs(q[2] + .01) - .045, np.sqrt((q[0] / (.455)) ** 2 + (q[1] / .50) ** 2) * .47 - .47), .03); ab = np.maximum(np.maximum(np.abs(q[2] + .03 + .55 * np.maximum(0, -q[1] - .40) ** 1.4 + .25 * q[0] ** 2) - .014, np.sqrt((q[0] / 1.0) ** 2 + (q[1] + .33) ** 2) - .385), q[1] + .30); d = uni(d, ab, .02); return uni(d, esfera(q, (0, .04, .305), .035), .015)
    malha(f, ((-.66, .66), (-.80, .74), (.20, .84)), .0105, m, lambda v: xadrez(46, (.075, .065, .045), (.30, .14, .05))(v, pinta(len(v[0]), b)))

# ================================================================ CELINA — sino amarelo: criança, olhos enormes, tranças, capa de chuva grande demais
CELINA = dict(pele=(.33, .150, .080), rubor=(.56, .10, .06), cw=.455, cz=.45, fw=.415, jw=.27, jz=-.31, ch=.075, chz=-.415, chy=-.32, boch=.160, bx=.235, bz=-.17, ex=.178, re=.146, ez=-.015, nl=.055, nt=.046, nb=.022, nz=-.135, na=.028, ore=.95, mz=-.285, mw=.105, lu=.018, ll=.026, labio=(.44, .10, .08), sardas=.55, iris=(.17, .075, .02), sob=(.055, .024, .012), sg=.017, sl=.105, sz=.205, cilio=.0125)
CELINA_E = dict(neutro=expr(ps=32, pi=-34, sm=.25, sh=.2, gz=3, gx=3, cab=(-4, 0, 0)), simpatico=expr(**{**SORRI, 'ps': 29, 'pi': -20, 'op': .50, 'mw': 1.45, 'cab': (-5, 5, 0)}), desconfiado=expr(**{**DESC, 'ps': 15, 'pi': -18}), contrariado=expr(**{**MAGOA, 'ps': 25, 'pi': -32, 'op': 0, 'mw': .95, 'gz': 6, 'bico': .7, 'cab': (2, 0, 0)}))
def celina_corpo():
    am = (.62, .33, .025); mt = tecido('capa', trama=0, bump=.10, escala=24, rough=.32, coat=.4, sheen=0)
    def f(p):
        d = elip(p, (0, .08, -1.72), (.66, .46, .95)); d = uni(d, caps(p, (-.32, .08, -1.02), (.32, .08, -1.02), .19), .18)
        for s in (-1, 1): d = uni(d, fio(p, [(s * .46, .06, -1.08), (s * .68, .03, -1.55), (s * .72, -.12, -2.05)], [.17, .19, .20], .05), .06)
        d = d + .012 * np.sin(np.arctan2(p[0], -p[1]) * 11 + 1) * suave(-p[2], 1.2, 1.9); d = d + .010 * (1 - suave(np.abs(p[0] - .02), .003, .012)) * (p[1] < 0) - .014 * suave(p[0], -.12, -.10) * suave(-p[0], -.02, -.012) * (p[1] < 0)
        cp = np.sqrt((np.sqrt(p[0] ** 2 + (p[1] - .10) ** 2) - .275 - .03 * np.cos(np.arctan2(p[0], p[1]))) ** 2 * .8 + ((p[2] + .90 - .20 * (p[1] - .1)) * .85) ** 2) - .092 - .012 * np.sin(np.arctan2(p[0], -p[1]) * 9); return uni(d, cp, .03)
    malha(f, ((-1.0, 1.0), (-.64, .66), (-2.1, -.62)), .0135, mt, cor_lisa(am, (lambda v: .35 * (ruido(v, 5) * .5 + .5), (.46, .20, .01)))); M_ = M()
    for k in range(3): cil((-.055, -.40 - .035 * k, -1.22 - .24 * k), .036, .03, M_.latao, (PI / 2, 0, 0))
    pescoco(CELINA, .095)
    cachecol((.10, .26, .24), (.55, .47, .33), z=-.83, r=.175, g=.070, comp=.42, dx=.11, y=.03)
def celina_adereco(E, R, sup):
    c = (.050, .020, .010); c2 = (.26, .115, .05); o = capacete(CELINA, c, testa=.32, folga=.030, lado=-.06); cabelo_fios(o, 17000, .15, c, c2, dire=(0, .2, -1), cai=.9, tufo=.35, espalha=.04, curva=.04, pent=lambda q: np.stack([np.sign(q[:, 0]) * 1.4, .4 + 0 * q[:, 0], -.3 + 0 * q[:, 0]], 1) * 1.0)
    rg = np.random.default_rng(2); n = 700; x = rg.uniform(-.23, .23, n); r = np.stack([x, np.array([sup(a, .335) for a in np.linspace(-.23, .23, 15)])[np.clip(((x + .23) / .46 * 14).astype(int), 0, 14)] - .02, np.full(n, .385) + rg.uniform(-.02, .05, n)], 1); fios(r, np.tile([0, -.5, -.6], (n, 1)) + np.stack([x * 1.2, 0 * x, 0 * x], 1), .125, mat_fio('fr', c, c2), cai=.8, espalha=.10, tufo=.5, raio=.004)
    fx = tecido('laco', trama=0, bump=.08, rough=.4)
    for s in (-1, 1):
        pts = [np.array((s * (.44 + .035 * math.sin(k * .5)), -.06 - .030 * k, -.10 - .066 * k)) for k in range(9)]
        def tr(p):
            d = np.full_like(p[0], 9)
            for k, q in enumerate(pts): g = .070 - .0028 * k; d = uni(d, np.minimum(elip(gira(p, (q[0] - .020, q[1], q[2]), ry=.55), (0, 0, 0), (g * .62, g * .8, g)), elip(gira(p, (q[0] + .020, q[1] - .01, q[2] - .03), ry=-.55), (0, 0, 0), (g * .62, g * .8, g))), .008)
            return d
        t = malha(tr, ((s * .47 - .16, s * .47 + .16), (-.46, .06), (-.78, .02)), .0095, fibra(), cor_lisa(c2)); r, nn = amostra(t, 5000); fios(r, nn, .05, mat_fio('tra', c, c2), cai=1.1, espalha=.05, raio=.003, tufo=.2)
        e = pts[-1] + np.array((0, 0, -.05)); toro(tuple(e), .038, .017, fx if False else liso('fita', (.50, .03, .04), .5)); 
        for w in (-1, 1): esf((e[0] + w * .055, e[1] - .02, e[2]), .045, liso('fita2', (.50, .03, .04), .5), (1.1, .4, .75), (0, w * .4, 0))
        ps = np.tile(e, (260, 1)) + rg.normal(0, .012, (260, 3)); fios(ps, np.tile([0., 0, -1], (260, 1)), .11, mat_fio('pt', c, c2), espalha=.22, raio=.004, tufo=.3)

# ================================================================ ANSELMO — bloco: cabeça quadrada, quepe, bigode de escova, farda com botões
ANSELMO = dict(pele=(.41, .225, .15), rubor=(.50, .13, .09), cw=.42, cz=.42, fw=.405, jw=.36, jz=-.40, ch=.15, chz=-.52, chy=-.29, boch=.12, bx=.235, bz=-.18, ex=.165, re=.100, nl=.155, nt=.064, nb=.042, nz=-.16, na=.040, corc=.12, ore=1.05, mz=-.375, mw=.130, lu=.012, ll=.022, labio=(.36, .14, .11), rugas=.8, bolsa=.5, barba=((.16, .12, .10), .22), iris=(.10, .14, .17), sob=(.085, .055, .035), sg=.027, sl=.115, sz=.150)
ANSELMO_E = dict(neutro=expr(ps=13, pi=-24, sm=-.12, sa=.25), simpatico=expr(ps=15, pi=-16, sm=.75, mw=1.25, boch=.6, sh=.3, sa=-.1, cab=(3, 0, 0)), desconfiado=expr(**{**DESC, 'ps': 7, 'pi': -10, 'sd': 1.0, 'gx': 9, 'cab': (3, 0, -5)}), contrariado=expr(**{**BRAVO, 'ps': 11, 'sm': -.7}))
def anselmo_corpo():
    c = (.022, .048, .095); fr, M_ = ombros(c, (.030, .062, .118), .66, -1.00, .37, camisa=(.60, .56, .47), gravata=(.03, .03, .035), botoes=3, fundo=.52, abre=.17, caido=0, barriga=.85); pescoco(ANSELMO, .155); 
    for s in (-1, 1):
        cubo((s * .56, .08, -.845), (.36, .24, .045), M_.azul, .02, (0, s * .20, 0)); [toro((s * (.46 + .09 * k), .08, -.822 - .018 * k), .030, .009, M_.latao, (0, s * .2, 0)) for k in range(3)]
    for k in range(3): x, z = .36, -1.20; cubo((-.38 + .075 * k, fr(-.38 + .075 * k, -1.22) - .012, -1.22), (.062, .02, .035), [liso('f1', (.45, .03, .04)), M_.latao, liso('f3', (.03, .28, .20))][k], .006)
def anselmo_adereco(E, R, sup):
    c = (.075, .05, .034); c2 = (.30, .22, .15); o = capacete(ANSELMO, c, testa=.26, folga=.010); cabelo_fios(o, 9000, .045, c, c2, filtro=lambda p, n: p[:, 2] < .30, dire=(0, .5, -1), cai=.8, espalha=.12, tufo=.1); bigode(ANSELMO, sup, .135, .055, .025, c, c2, .080, 4200)
    m = tecido('quepe', trama=60); az = (.020, .045, .090)
    def f(p):
        q = gira(p, (0, .05, .345), rx=-.04); r = np.sqrt(q[0] ** 2 + (q[1] * .92) ** 2); fx_ = np.maximum(r - .440, np.abs(q[2] - .07) - .10) - .008; cp = np.maximum(r - (.445 + .62 * np.clip(q[2] - .15, 0, .17)), np.abs(q[2] - .23) - .09 + .10 * np.clip(r - .30, 0, 1) + .25 * q[1] * .25) - .022; return uni(fx_, cp, .02) + .003 * ruido(p, 9)
    malha(f, ((-.66, .66), (-.66, .74), (.18, .80)), .0105, m, lambda v: pinta(len(v[0]), az, (1 - suave(np.abs(gira(v, (0, .05, .345), rx=-.04)[2] - .07), .052, .058), (.28, .025, .03))))
    vis = liso('visor', (.008, .008, .010), .12, 1); malha(lambda p: (lambda q: np.maximum(np.maximum(np.abs(q[2] + .015 + .9 * np.maximum(0, -q[1] - .36) ** 1.25 + .35 * q[0] ** 2) - .011, np.sqrt((q[0] / 1.05) ** 2 + (q[1] + .28) ** 2) - .36), q[1] + .30) - .004)(gira(p, (0, .05, .345), rx=-.04)), ((-.45, .45), (-.72, -.18), (.04, .48)), .0095, vis)
    M_ = M(); tubo([(-.40, -.22, .375), (-.25, -.395, .385), (0, -.462, .388), (.25, -.395, .385), (.40, -.22, .375)], .013, M_.latao); esf((0, -.475, .55), .062, M_.latao, (1, .35, 1.1)); esf((0, -.498, .55), .030, liso('esm', (.45, .03, .04), .2, 1), (1, .4, 1))
    for s in (-1, 1): esf((s * .405, -.22, .375), .026, M_.latao)

# ================================================================ CAETANO — ponto de interrogação: rosto fino, cavanhaque, bigode em pontas, boina mole, veludo
CAETANO = dict(pele=(.43, .245, .155), rubor=(.54, .12, .085), cw=.40, cz=.45, fw=.34, jw=.215, jz=-.41, ch=.075, chz=-.585, boch=.105, bx=.21, bz=-.13, ex=.155, re=.114, nl=.205, nt=.056, nb=.032, nz=-.185, na=.034, corc=.20, ore=1.05, mz=-.385, mw=.115, lu=.018, ll=.028, labio=(.42, .12, .10), rugas=.6, iris=(.10, .16, .06), sob=(.13, .055, .022), sg=.024, sl=.115, sz=.200)
CAETANO_E = dict(neutro=expr(ps=18, sm=.25, sd=.5, gx=-3, cab=(-3, -3, 0)), simpatico=expr(**{**SORRI, 'sm': .95, 'ps': 20}), desconfiado=expr(ps=10, pi=-9, sa=.4, sm=-.1, tor=-.5, sd=-.6, bico=.6, mw=.85, gx=8, gz=-7, cab=(9, 4, -4)), contrariado=expr(**{**BRAVO, 'cab': (-6, -4, 5), 'gx': -8, 'ps': 12}))
def caetano_corpo():
    c = (.115, .045, .135); ombros(c, (.155, .065, .175), .54, -1.05, .32, camisa=(.50, .45, .36), botoes=2, caido=.35, colarinho=False, bmat=tecido('veludo', trama=0, bump=.12, escala=80, rough=.7, sheen=.9)); cachecol((.50, .27, .045), (.36, .12, .03), z=-.93, r=.21, g=.085, comp=.62, dx=-.12); pescoco(CAETANO, .10)
def caetano_adereco(E, R, sup):
    c = (.10, .040, .014); c2 = (.42, .20, .085); o = capacete(CAETANO, c, testa=.30, folga=.030); cabelo_fios(o, 15000, .20, c, c2, filtro=lambda p, n: p[:, 2] < .42, dire=(0, .45, -1), cai=1.1, tufo=.65, espalha=.14, curva=.30, pent=lambda q: np.stack([np.sign(q[:, 0]) * .9, .6 + 0 * q[:, 0], 0 * q[:, 0]], 1))
    barba_fios(CAETANO, R[0], 9500, .15, c, c2, lambda p, n: (np.abs(p[:, 0]) < .095) * (p[:, 1] < -.20) * (p[:, 2] < -.475) * 1.0, tufo=.35, dire=(0, -.25, -1), espalha=.08, raio=.003, pent=lambda q: np.stack([-q[:, 0] * 6, 0 * q[:, 0], -.8 + 0 * q[:, 0]], 1)); bigode(CAETANO, sup, .150, .030, .010, c, c2, .115, 2600, vira=1.5); oculos(CAETANO, M().latao, .128, .010)
    v = (.20, .018, .035)
    def f(p): q = gira(p, (.05, .10, .42), ry=.20, rx=.05); d = elip(q, (.06, .02, .07), (.60, .57, .145)); d = uni(d, elip(q, (.30, .02, .015), (.33, .40, .12)), .10); d = d + .008 * np.sin(np.arctan2(q[0] - .05, q[1]) * 14) * suave(np.sqrt(q[0] ** 2 + q[1] ** 2), .1, .5); f_ = np.maximum(np.sqrt((q[0] + .02) ** 2 + (q[1] - .02) ** 2) - .435, np.abs(q[2] + .055) - .045); return uni(uni(d, f_, .03), caps(q, (.02, .02, .20), (.03, .02, .28), .022, .016), .02)
    malha(f, ((-.70, .84), (-.64, .82), (.18, .84)), .0105, tecido('boina', trama=0, bump=.2, escala=110, rough=.95, sheen=.5), cor_lisa(v, (lambda q: .4 * (ruido(q, 6) * .5 + .5), (.11, .008, .02))))

# ================================================================ CELESTE — sino: redonda, velhinha, véu e touca branca, óculos pequenos
CELESTE = dict(pele=(.150, .064, .036), rubor=(.30, .055, .035), cw=.42, cz=.40, fw=.41, jw=.30, jz=-.31, ch=.095, chz=-.41, chy=-.31, boch=.165, bx=.235, bz=-.17, ex=.158, re=.100, nl=.090, nt=.066, nb=.030, nz=-.125, na=.044, ore=.6, mz=-.290, mw=.120, lu=.016, ll=.024, labio=(.24, .07, .055), rugas=1.25, bolsa=.9, papada=1, iris=(.10, .045, .02), sob=(.42, .39, .35), sg=.018, sl=.100, sz=.165)
CELESTE_E = dict(neutro=expr(ps=16, pi=-20, tilt=6, sm=.55, mw=1.1, boch=.4, gx=3), simpatico=expr(**{**SORRI, 'ps': 11, 'pi': -9, 'mw': 1.42, 'op': .40, 'cab': (-2, 5, 0)}), desconfiado=expr(ps=13, pi=-17, sd=.9, sm=.1, tor=.5, gz=8, cab=(11, 0, 3)), contrariado=expr(**{**MAGOA, 'sm': -.5, 'ps': 13, 'gz': -4, 'cab': (4, -5, 0)}))
def celeste_corpo():
    p_ = (.020, .018, .022); ombros(p_, p_, .60, -1.04, .40, lapela=False, colarinho=False, botoes=0, peito=1.0, barriga=.95, caido=.4, passo=.016); b = (.66, .63, .55)
    def pl(p): d = elip(p, (0, .04, -1.10), (.52, .47, .34)); d = d + .014 * np.cos(np.arctan2(p[0], -p[1]) * 22) * suave(-p[2], .95, 1.2); return np.maximum(np.maximum(np.abs(d) - .012, p[2] + .84), -(p[2] + 1.36)) - .006
    malha(pl, ((-.62, .62), (-.60, .62), (-1.42, -.80)), .0105, tecido(trama=70, bump=.12), cor_lisa(b)); P_ = M(); y = -.575; tubo([(-.20, -.44, -.97), (-.10, y + .02, -1.22), (0, y - .03, -1.40), (.10, y + .02, -1.22), (.20, -.44, -.97)], .010, P_.madeira_v); cubo((0, y - .06, -1.52), (.045, .035, .26), P_.madeira_v, .01); cubo((0, y - .065, -1.47), (.16, .035, .045), P_.madeira_v, .01)
def celeste_adereco(E, R, sup):
    b = (.68, .65, .57); pr = (.018, .016, .020)
    def to(p): d = uni(elip(p, (0, .04, -.02), (.495, .485, .575)), elip(p, (0, -.03, -.58), (.30, .30, .17)), .08); ab = np.sqrt((p[0] / .355) ** 2 + ((p[2] + .055) / .375) ** 2) - 1; return corta(np.maximum(np.abs(d) - .022, p[1] - .30), -ab * .35 - .010 * np.sin(np.arctan2(p[0], p[2]) * 34) * .5, .02) - .006
    malha(to, ((-.56, .56), (-.60, .36), (-.80, .64)), .0098, tecido('touca', trama=70, bump=.12), cor_lisa(b))
    def ve(p):
        d = elip(p, (0, .14, .04), (.545, .56, .64)); d = uni(d, elip(p, (0, .24, -.60), (.60, .42, .55)), .20); d = d + .016 * np.sin(np.arctan2(p[0], p[1] - .1) * 11) * suave(-p[2], -.1, .5); fr_ = np.sqrt((p[0] / .435) ** 2 + ((p[2] + .12) / .60) ** 2) - 1; return np.maximum(np.maximum(np.abs(d) - .016, np.where(p[1] < .12, -fr_ * .42, -1)), -(p[2] + .98)) - .006
    malha(ve, ((-.76, .76), (-.56, .80), (-1.02, .72)), .0115, tecido('veu', trama=50), cor_lisa(pr)); oculos(CELESTE, M().latao, .108, .0095, y=-.505)

# ================================================================ ZULMIRA — bule: ombros largos, lenço com nó, argolas, avental e vassoura
ZULMIRA_P = dict(pele=(.21, .090, .048), rubor=(.38, .065, .04), cw=.44, cz=.42, fw=.435, jw=.34, jz=-.33, ch=.11, chz=-.46, boch=.165, bx=.245, bz=-.17, ex=.170, re=.116, nl=.110, nt=.084, nb=.038, nz=-.145, na=.056, ore=.95, mz=-.335, mw=.145, lu=.030, ll=.040, labio=(.34, .06, .05), rugas=.7, papada=1.1, iris=(.10, .04, .016), sob=(.016, .011, .010), sg=.022, sl=.118, sz=.168, cilio=.013)
ZULMIRA_E = dict(neutro=expr(ps=14, pi=-24, sm=.15, sd=.5, gx=3), simpatico=expr(**{**SORRI, 'op': .45}), desconfiado=expr(**{**DESC, 'ps': 7, 'sd': 1.1}), contrariado=expr(**{**BRAVO, 'ps': 10}))
def zulmira_corpo():
    c = (.045, .115, .16); fr, M_ = ombros(c, c, .70, -1.02, .42, lapela=False, camisa=(.60, .56, .47), barriga=1.05, peito=1.1, botoes=0, estampa=bolas((.55, .50, .40)), passo=.0095); pescoco(ZULMIRA_P, .160); b = (.60, .54, .42)
    malha(lambda p: np.maximum(np.maximum(np.abs(elip(p, (0, -.02, -1.72), (.70, .53, .72))) - .016, np.abs(p[0]) - .40 - .15 * (-1.2 - p[2])), np.maximum(p[1] + .05, p[2] + 1.20)) - .008, ((-.75, .75), (-.66, .0), (-2.1, -1.14)), .012, tecido(trama=40), cor_lisa(b))
    for s in (-1, 1): tubo([(s * .36, -.40, -1.22), (s * .30, -.42, -1.0), (s * .22, -.18, -.84)], .035, tecido('alca', trama=40) if False else liso('al', b, .9))
    m = mat('vass', (.10, .04, .02), (.30, .14, .06), 5, .5); tubo([(.70, -.42, -2.2), (.72, -.38, .30)], .036, m); r = np.random.default_rng(1); n = 3200; a = r.uniform(0, 2 * PI, n); q = r.uniform(0, 1, n) ** .5; fios(np.stack([.72 + .07 * q * np.cos(a), -.38 + .05 * q * np.sin(a), np.full(n, .22)], 1), np.stack([.55 * q * np.cos(a), .3 * q * np.sin(a), np.full(n, 1.)], 1), .42, mat_fio('piac', (.10, .05, .02), (.55, .34, .13)), cai=-.05, espalha=.04, raio=.006, curva=.05); toro((.72, -.38, .28), .070, .016, liso('barb', (.45, .04, .04), .7)); toro((.72, -.38, .34), .078, .014, liso('barb2', (.45, .04, .04), .7))
def zulmira_adereco(E, R, sup):
    v = (.44, .035, .035); br = (.68, .58, .42)
    def f(p):
        d = elip(p, (0, .10, .19), (.485, .515, .445)); lim = .262 - .55 * np.clip(np.abs(p[0]) - .10, 0, 1) - .9 * np.clip(p[1] + .15, 0, 1); d = np.maximum(d, (lim - p[2]) * .7); d = d + .007 * np.sin(p[0] * 26 + 14 * np.abs(p[0]) * (p[2] - .3)) * suave(p[2], .2, .5) - .018 * (1 - suave(np.abs(p[2] - lim - .03), .02, .05)); d = uni(d, elip(p, (.03, -.30, .60), (.085, .075, .075)), .03)
        for s in (-1, 1): d = uni(d, elip(gira(p, (.03 + s * .165, -.30, .69), ry=s * .62), (0, 0, 0), (.080, .045, .165)), .035)
        return d
    malha(f, ((-.62, .62), (-.58, .72), (-.40, .94)), .0088, tecido('lenco', trama=70, bump=.12), lambda q: bolas(br, .115, .030, 5)(q, pinta(len(q[0]), v)))
    M_ = M()
    for s in (-1, 1): toro((s * .475, -.01, -.27), .078, .013, M_.latao, (PI / 2, 0, .4))

# ================================================================ lantejoulas: disquinhos de verdade presos ao pano
def lantejoulas(o, n, c, raio=.0165, falta=.06, filtro=None, sem=4, rough=.24):
    r, nn = amostra(o, n * 6, filtro, sem); from scipy.spatial import cKDTree; rg = np.random.default_rng(sem); t = cKDTree(r); vivo = np.ones(len(r), bool); fica = []
    for i in range(len(r)):                                                      # espaçamento regular (disco de Poisson)
        if vivo[i]: fica.append(i); vivo[t.query_ball_point(r[i], raio * 1.42)] = False
    r, nn = r[fica], nn[fica]; k = rg.random(len(r)) > falta + .45 * np.clip(ruido((r[:, 0], r[:, 1], r[:, 2]), 7) - .62, 0, 1) * 3; r, nn = r[k], nn[k]; N = len(r); nn = nn + rg.normal(0, .16, (N, 3)) + np.array((0, 0, .12)); nn /= np.linalg.norm(nn, axis=1, keepdims=True)
    u = np.cross(nn, np.array((.3, .9, .2))); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(nn, u); K = 9; vs = np.concatenate([r[:, None] + nn[:, None] * .007] + [(r + nn * .004 + raio * (math.cos(2 * PI * j / K) * u + math.sin(2 * PI * j / K) * w))[:, None] for j in range(K)], 1).reshape(-1, 3)
    fs = [(i * (K + 1), i * (K + 1) + 1 + j, i * (K + 1) + 1 + (j + 1) % K) for i in range(N) for j in range(K)]; me = bpy.data.meshes.new('lt'); me.from_pydata(vs.tolist(), [], fs); q = np.repeat(np.array(c, F)[None] * rg.uniform(.55, 1.45, (N, 1)), K + 1, 0); at = me.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([np.clip(q, 0, 1), np.ones((len(q), 1))], 1).astype(F).ravel())
    m = mat_cor('lantejoula', rough, bump=0, grao=.02, coat=.5); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .55; me.materials.append(m); x = bpy.data.objects.new('lt', me); bpy.context.scene.collection.objects.link(x); return x

# ================================================================ VICENTE — cabide: ombros caídos, pescoço enterrado no cachecol, quepe velho amassado; o dono de antes
VICENTE = dict(pele=(.36, .195, .125), rubor=(.50, .13, .09), cw=.415, cz=.45, fw=.345, jw=.215, jz=-.38, ch=.085, chz=-.575, chy=-.35, boch=.095, bx=.215, bz=-.10, ex=.160, re=.118, nl=.200, nt=.058, nb=.034, nz=-.190, na=.038, corc=.26, ore=1.5, oz=-.05, mz=-.400, mw=.125, lu=.014, ll=.024, labio=(.40, .14, .11), rugas=1.35, bolsa=1.25, barba=((.40, .34, .28), .16), iris=(.13, .075, .03), sob=(.52, .49, .44), sg=.021, sl=.112, sz=.185)
VICENTE_E = dict(neutro=expr(ps=17, pi=-24, tilt=11, sa=-.95, sm=.22, sh=.1, gx=4, gz=-2, cab=(3, 0, -2)), simpatico=expr(ps=16, pi=-14, tilt=9, sa=-.75, sm=.85, mw=1.36, boch=.8, sh=.35, op=.20, dentes=1, cab=(2, 4, 0)),
    desconfiado=expr(ps=12, pi=-19, tilt=7, sd=.6, sa=-.55, sm=-.15, tor=.35, gx=-12, gz=-4, cab=(4, -3, 5)), contrariado=expr(ps=11, pi=-26, tilt=15, sa=-1.15, sh=.1, sm=-.55, gz=-14, gx=-3, cab=(10, 2, -4)))
def vicente_corpo():
    c = (.040, .050, .072); fr, M_ = ombros(c, (.055, .068, .092), .47, -1.10, .31, camisa=(.46, .42, .35), colarinho=False, caido=.75, botoes=3, fundo=.60, abre=.15); pescoco(VICENTE, .10, b=(0, .02, -.45))
    cachecol((.060, .105, .055), (.44, .37, .24), z=-.90, r=.235, g=.115, comp=.62, dx=-.16, listra=24)
    for s in (-1, 1): cubo((s * .37, fr(s * .37, -1.12) - .004, -1.115), (.105, .022, .050), M_.latao_velho, .008, (0, s * .16, 0)) # plaquinha da ferrovia na gola
def vicente_adereco(E, R, sup):
    c = (.45, .43, .38); c2 = (.74, .71, .64); o = capacete(VICENTE, c, testa=.30, folga=.006); cabelo_fios(o, 6500, .135, (.34, .32, .28), c2, filtro=lambda p, n: (np.abs(p[:, 0]) > .24) * (p[:, 2] < .30) * (p[:, 2] > -.20), dire=(0, .7, -.6), cai=.7, tufo=.55, espalha=.26, curva=.28, pent=lambda q: np.stack([np.sign(q[:, 0]) * .8, .3 + 0 * q[:, 0], 0 * q[:, 0]], 1))
    bigode(VICENTE, sup, .150, .034, .045, (.40, .38, .34), (.80, .77, .70), .085, 800, z=-.302); barba_fios(VICENTE, R[0], 700, .011, (.40, .38, .34), (.80, .77, .70), lambda p, n: (p[:, 1] < .05) * (p[:, 2] < -.34) * (p[:, 2] > -.66) * 1.0, tufo=0, raio=.0022, cai=.2)
    m = tecido('quepe', trama=50, bump=.4); az = (.085, .098, .118); fx = (.105, .032, .030); K = dict(rx=-.10, ry=.07); C0 = (0, .08, .365)
    def f(p): # copa baixa e murcha, caída para um lado
        q = gira(p, C0, **K); r = np.sqrt(q[0] ** 2 + (q[1] * .92) ** 2); fa = np.maximum(r - .425, np.abs(q[2] - .055) - .080) - .010; a = np.arctan2(q[0], -q[1]); topo = .215 - .16 * np.clip(q[0] + .05, 0, 1) - .10 * np.clip(-q[1], 0, 1) + .012 * np.sin(q[0] * 13 + 2 * q[1]) * np.sin(q[1] * 9)
        cp = np.maximum(r - (.455 + .025 * np.sin(a * 5 + .6) * suave(q[2], .10, .20)), np.abs(q[2] - topo * .5 - .02) - topo * .5) - .035; cp = tira(cp, elip(q, (.04, -.02, .285), (.26, .24, .085)), .10); cp = tira(cp, fio(q, [(-.40, -.22, .17), (-.18, -.41, .135), (.05, -.46, .15)], .014), .05); return uni(fa, cp, .02) + .004 * ruido(p, 11)
    malha(f, ((-.66, .66), (-.62, .74), (.18, .86)), .0100, m, lambda v: (lambda q: pinta(len(v[0]), az, (.6 * (ruido(v, 8) * .5 + .5), (.050, .058, .072)), (1 - suave(np.abs(q[2] - .055), .044, .050), fx), (.45 * suave(q[2], .15, .26) * (ruido(v, 13) * .5 + .5), (.17, .17, .165))))(gira(v, C0, **K)))
    vi = mat('visor', (.010, .008, .007), (.045, .032, .024), 9, .38, 0, .5, edge=(.20, .13, .08)); malha(lambda p: (lambda q: np.maximum(np.maximum(np.abs(q[2] + .010 + 1.0 * np.maximum(0, -q[1] - .34) ** 1.25 + .45 * q[0] ** 2 + .010 * np.sin(q[0] * 11)) - .011, np.sqrt((q[0] / 1.05) ** 2 + (q[1] + .26) ** 2) - .345), q[1] + .28) - .004)(gira(p, C0, **K)), ((-.45, .45), (-.70, -.12), (.04, .56)), .0095, vi)
    M_ = M(); e = [Matrix.Rotation(.0, 3, 'X')]; 
    def w(x, y, z): v = Matrix.Rotation(K['ry'], 3, 'Y') @ Matrix.Rotation(K['rx'], 3, 'X') @ Vector((x, y, z)); return tuple(Vector(C0) + v)
    tubo([w(-.37, -.24, .0), w(-.22, -.40, .004), w(0, -.468, .004), w(.22, -.40, .004), w(.37, -.24, .0)], .011, M_.latao_velho); esf(w(0, -.475, .060), .050, M_.latao_velho, (1.15, .35, 1)); toro(w(0, -.490, .060), .030, .007, M_.latao, (PI / 2, 0, 0))
    for s in (-1, 1): esf(w(s * .375, -.24, 0), .022, M_.latao_velho)

# ================================================================ RUTH — palmeira: turbante alto de nó na frente, argolas enormes, gola larga de lantejoulas
RUTH = dict(pele=(.235, .100, .054), rubor=(.44, .055, .050), cw=.43, cz=.43, fw=.405, jw=.300, jz=-.35, ch=.100, chz=-.515, chy=-.34, boch=.160, bx=.235, bz=-.145, ex=.170, re=.126, nl=.110, nt=.070, nb=.032, nz=-.150, na=.050, ore=.95, mz=-.345, mw=.150, lu=.036, ll=.046, labio=(.36, .010, .045), rugas=.45, bolsa=.35, papada=.45, iris=(.13, .055, .018), sob=(.012, .007, .006), sg=.0165, sl=.118, sz=.205, cilio=.0215, rabo=6, sombra=(.20, .055, .20), pinta=(-.200, -.235))
RUTH_E = dict(neutro=expr(ps=15, pi=-22, sm=.62, mw=1.16, boch=.45, sh=.35, gx=3, cab=(-2, 3, 0)), simpatico=expr(ps=12, pi=-10, sm=1.15, mw=1.42, boch=1.0, sh=.55, op=.62, dentes=1, cab=(-7, 6, 0)),
    desconfiado=expr(ps=8, pi=-15, sm=.12, tor=-.7, sd=1.1, sa=.15, gx=-12, bico=.4, mw=.95, cab=(-2, -5, 5)), contrariado=expr(ps=9, pi=-24, tilt=-8, sa=.8, sh=-.2, sm=-.65, mw=.95, bico=.5, gx=5, cab=(3, -3, 0)))
def ruth_corpo():
    v = (.085, .018, .070); corpo_base(v, .60, -1.03, .38, m=tecido('vest', trama=0, bump=.10, escala=80, rough=.6, sheen=.5), peito=1.1); pe = tuple(k * .92 for k in RUTH['pele']); pescoco(RUTH, .118)
    malha(lambda p: elip(p, (0, .02, -1.07), (.37, .355, .345)), ((-.42, .42), (-.42, .42), (-1.45, -.70)), .014, pele(), lambda q: pinta(len(q[0]), pe, (.35 * np.exp(-((q[2] + .90 + .25 * np.abs(q[0])) / .022) ** 2) * (np.abs(q[0]) > .04), tuple(k * .6 for k in pe)))) # colo
    def gola(p): # xale largo que abre em V e sobe nas costas
        a = np.arctan2(p[0], -(p[1] - .06)); r = np.sqrt((p[0] / 1.16) ** 2 + (p[1] - .06) ** 2); fr = np.cos(a); alt = -.885 - .25 * fr + .02 * np.sin(a * 5); R0 = .415 + .035 * fr; q = np.sqrt(((r - R0) / 1.25) ** 2 + ((p[2] - alt + .62 * (r - R0)) / .85) ** 2) - .150 - .012 * np.sin(a * 9 + 1)
        return corta(q, np.where(p[1] < 0, .060 + .50 * np.clip(p[2] + 1.30, 0, 1) - np.abs(p[0]), -1), .03)
    es = (.012, .125, .075); g = malha(gola, ((-.92, .92), (-.74, .80), (-1.60, -.50)), .012, tecido('forro', trama=60), cor_lisa((.010, .055, .035))); lantejoulas(g, 5200, es)
    M_ = M(); toro((0, .02, -.845), .155, .013, M_.latao, (.22, 0, 0)); tubo([(-.15, -.20, -.90), (-.08, -.350, -1.00), (0, -.385, -1.045), (.08, -.350, -1.00), (.15, -.20, -.90)], .008, M_.latao); esf((0, -.395, -1.09), .040, liso('gota', (.42, .01, .03), .08, 1), (.85, .6, 1.25))
def ruth_adereco(E, R, sup):
    mo = (.62, .33, .035); es = (.36, .155, .012); mt = tecido('turb', trama=0, bump=.10, escala=60, rough=.55, sheen=.45)
    def f(p):
        d = elip(p, (0, .12, .24), (.500, .535, .44)); lim = .325 - .42 * np.clip(np.abs(p[0]) - .06, 0, 1) - .75 * np.clip(p[1] + .18, 0, 1); d = np.maximum(d, (lim - p[2]) * .72)
        for s in (-1, 1): # faixas que se cruzam na frente e sobem para o nó
            for k in range(4): d = uni(d, fio(p, bez((s * .470, .05 + .04 * k, .02 + .105 * k), (s * (.36 - .02 * k), -.42 + .05 * k, .24 + .10 * k), (-s * .03, -.40 + .05 * k, .52 + .055 * k), 9), [.050, .058, .062, .064, .064, .062, .058, .052, .046]), .022)
        c = (.0, -.24, .70)
        for s, an, L in ((-1, -.95, .17), (1, .90, .18), (-1, -.30, .20), (1, .38, .19)): q = gira(p, (c[0] + math.sin(an) * L * .85, c[1] + .05 * abs(an), c[2] + math.cos(an) * L * .72), ry=an); d = uni(d, elip(q, (0, 0, 0), (.112, .085, L * .80)) + .007 * np.sin(q[0] * 48 + 4 * q[2]), .020)
        return uni(d, elip(p, (0, -.35, .60), (.105, .085, .085)), .03) + .004 * np.sin(p[0] * 30 + 22 * p[2] + 5 * np.sin(p[1] * 6))
    malha(f, ((-.66, .66), (-.62, .74), (-.20, 1.12)), .0105, mt, lambda v: pinta(len(v[0]), mo, (.55 * (ruido(v, 10) * .5 + .5), es), (.30 * (np.sin(v[0] * 30 + 22 * v[2] + 5 * np.sin(v[1] * 6)) < -.4), es)))
    M_ = M(); esf((0, -.455, .605), .052, M_.latao, (1, .45, 1)); esf((0, -.480, .605), .036, liso('gema', (.01, .28, .16), .08, 1), (1, .5, 1))
    for s in (-1, 1): esf((s * .435, -.03, -.17), .030, M_.latao); toro((s * .475, -.03, -.375), .180, .015, M_.latao, (PI / 2, 0, .35 * s)); toro((s * .475, -.03, -.330), .120, .010, M_.latao, (PI / 2, 0, .35 * s)); esf((s * .475, -.045, -.565), .036, liso('gema', (.01, .28, .16), .10, 1), (.8, .8, 1.25))
    # cílios postiços: leque de fios na borda da pálpebra de cima
    P = {**PADRAO, **RUTH}; ps = E['ps']; rz, dr = [], []
    for s in (-1, 1):
        a = math.radians(ps); ti = math.radians(E['tilt'] + P['rabo'])
        for th in np.linspace(-.55, 1.12, 26):
            u = Vector((math.sin(th), -math.cos(th) * math.cos(a), math.cos(th) * math.sin(a))); u = Vector((u.x * math.cos(ti) + u.z * math.sin(ti), u.y, u.z * math.cos(ti) - u.x * math.sin(ti) + 2 * u.x * math.sin(ti))); u = Vector((s * u.x, u.y, u.z)).normalized()
            for _ in range(5): rz.append(tuple(Vector((s * P['ex'], P['ey'], P['ez'])) + u * (P['re'] + .030))); dr.append((u.x * .9 + s * .35, u.y * .8, .75 if ps > 0 else -.35))
    fios(np.array(rz), np.array(dr), np.repeat(np.tile(np.interp(np.linspace(0, 1, 26), [0, .75, 1], [.030, .075, .070]), 2), 5), liso('postico', (.008, .005, .005), .5), dire=(0, 0, 1), cai=.9, espalha=.05, raio=.0045, curva=.02, tufo=0)

# ================================================================ NICO — cogumelo: boina de jornaleiro grande demais, orelhas de abano, sardas, dente separado
NICO = dict(pele=(.38, .195, .115), rubor=(.56, .12, .07), cw=.425, cz=.44, fw=.385, jw=.225, jz=-.33, ch=.078, chz=-.455, chy=-.335, boch=.130, bx=.222, bz=-.155, ex=.168, re=.134, ez=-.010, nl=.085, nt=.048, nb=.024, nz=-.130, na=.030, corc=-.10, ore=1.45, oz=-.03, mz=-.305, mw=.125, lu=.017, ll=.025, labio=(.44, .12, .09), sardas=.8, iris=(.13, .11, .035), sob=(.075, .032, .013), sg=.019, sl=.106, sz=.182, arq=.010, cilio=.0115, vao=.011)
NICO_E = dict(neutro=expr(ps=27, pi=-28, sm=.45, tor=.25, sd=.35, gx=4, op=.0, cab=(-3, 3, 0)), simpatico=expr(**{**SORRI, 'ps': 25, 'pi': -16, 'op': .48, 'dentes': 1.15, 'mw': 1.45, 'cab': (-5, 6, 0)}), desconfiado=expr(**{**DESC, 'ps': 13, 'pi': -15, 'mw': .95}), contrariado=expr(**{**MAGOA, 'ps': 20, 'pi': -30, 'mw': 1.0, 'sm': -.6, 'gz': -6, 'bico': .35}))
def nico_corpo():
    cr = (.52, .47, .37); li = (.09, .17, .26); la = (.215, .085, .040)
    est = lambda v, b: np.where((np.sin((v[0] + .10 * np.sign(v[0]) * np.clip(-1 - v[2], 0, 1)) * 58) > .45)[:, None], np.array(li, F), b); fr, M_ = ombros(cr, cr, .42, -1.06, .29, estampa=est, lapela=False, camisa=cr, botoes=0, caido=.35)
    def co(p): # colete de tricô, com a gola em V
        d = elip(p, (0, .08, -1.60), (.485, .345, .80)); d = uni(d, caps(p, (-.25, .10, -1.06), (.25, .10, -1.06), .20), .14); d = d - .012; u = np.abs(p[0]); d = np.abs(d) - .020; d = np.maximum(d, np.where(p[1] < .1, (.050 + .62 * np.clip(p[2] + 1.22, -.08, 1)) - u, -9) * .8); d = np.maximum(d, .20 - np.sqrt(p[0] ** 2 + (p[1] - .08) ** 2)); d = np.maximum(d, u - .375 + .10 * np.clip(-1.0 - p[2], 0, 1)); return d - .006 + .0045 * np.sin(p[0] * 150) * np.sin(p[2] * 95 + 2 * np.sin(p[0] * 150))
    malha(co, ((-.52, .52), (-.46, .56), (-2.1, -.76)), .0090, tecido('trico', trama=0, bump=.3, escala=90, rough=.95), cor_lisa(la, (lambda v: .8 * (np.abs(np.abs(v[0]) - (.050 + .62 * np.clip(v[2] + 1.22, -.08, 1)) - .030) < .010) * (v[1] < .1), (.50, .36, .16)))); pescoco(NICO, .092)
    # alça de couro da garrafa térmica, do ombro ao quadril, com fivela
    cu = mat('couro', (.055, .020, .010), (.16, .065, .028), 7, .45, 0, .3, edge=(.38, .20, .10)); pts = []
    for t in np.linspace(0, 1, 12): x = .285 - .72 * t; z = -.875 - .92 * t; pts.append((x, fr(x, max(z, -1.98)) - .042 if z < -.93 else -.10 - .25 * t * 4, z))
    for i in range(len(pts) - 1): pass
    a = np.array(pts); c = bezier_fita(a, .046, .011, cu); q = a[4]; e = a[5] - a[3]; ang = math.atan2(e[0], e[2])
    for w, h in (((.135, .014, .014), .045), ((.135, .014, .014), -.045)): cubo(tuple(q + np.array((math.sin(ang) * h, -.022, math.cos(ang) * h))), w, M_.latao, .005, (0, ang, 0))
    for s in (-1, 1): cubo(tuple(q + np.array((math.cos(ang) * .064 * s, -.022, -math.sin(ang) * .064 * s))), (.014, .014, .10), M_.latao, .005, (0, ang, 0))
    # a garrafa, no quadril: tampa de copo e corpo esmaltado
    g = grupo_garrafa(M_)
def bezier_fita(a, meia, esp, m):
    """Tira chata que acompanha os pontos (alça)."""
    t = np.gradient(a, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); n = np.array([0, -1., 0]) - t * (t @ np.array([0, -1., 0]))[:, None]; n /= np.linalg.norm(n, axis=1, keepdims=True); l = np.cross(t, n); vs = np.concatenate([a + l * meia + n * esp, a - l * meia + n * esp, a - l * meia - n * esp, a + l * meia - n * esp]); N = len(a); fs = [(i + N * k, i + 1 + N * k, i + 1 + N * ((k + 1) % 4), i + N * ((k + 1) % 4)) for i in range(N - 1) for k in range(4)]
    me = bpy.data.meshes.new('fita'); me.from_pydata(vs.tolist(), [], fs); o = bpy.data.objects.new('fita', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; b = o.modifiers.new('b', 'BEVEL'); b.width = .004; return _fim(o, m, 0)
def grupo_garrafa(M_):
    x, y, z = -.60, -.20, -1.62; cil((x, y, z), .125, .62, mat('esmalte', (.02, .11, .10), (.04, .19, .165), 5, .25, 0, .06, edge=(.45, .42, .34), coat=.5)); cil((x, y, z + .335), .112, .05, M_.cromo); cil((x, y, z + .425), .098, .15, mat('copo', (.52, .47, .36), (.68, .62, .50), 5, .35, 0, .05, edge=(.3, .2, .12)), r2=.088)
def nico_adereco(E, R, sup):
    c = (.055, .022, .010); c2 = (.30, .125, .050); o = capacete(NICO, c, testa=.30, folga=.022); cabelo_fios(o, 11000, .125, c, c2, filtro=lambda p, n: (p[:, 2] < .40) * (p[:, 2] > np.where(np.abs(p[:, 1] - .05) < .16, .09, -.22)), dire=(0, .5, -1), cai=.7, tufo=.60, espalha=.30, curva=.55, pent=lambda q: np.stack([np.sign(q[:, 0]) * .8, .3 + 0 * q[:, 0], 0 * q[:, 0]], 1))
    rg = np.random.default_rng(6); n = 520; x = rg.uniform(-.26, .20, n); gx = np.linspace(-.26, .20, 15); gy = np.array([sup(a, .33) for a in gx]); r = np.stack([x, np.interp(x, gx, gy) - .018, .375 + rg.uniform(-.02, .04, n)], 1); fios(r, np.stack([x * 1.6 + .5, np.full(n, -.65), np.full(n, -.45)], 1), .135, mat_fio('fr', c, c2), cai=.7, espalha=.16, tufo=.65, raio=.004, curva=.5)
    b = (.115, .125, .130); K = dict(rx=-.02, ry=.16); C0 = (.02, .06, .43)
    def f(p): # oito gomos fofos, larga, caída para um lado, com aba curta
        q = gira(p, C0, **K); a = np.arctan2(q[0], q[1]); r = np.sqrt(q[0] ** 2 + q[1] ** 2); d = elip(q, (.05, .05, .13), (.665, .645, .250)); d = d + .020 * np.exp(-(np.sin(a * 4) / .16) ** 2) * suave(r, .04, .2) - .010 * np.abs(np.sin(a * 4)); d = d + .010 * np.sin(q[0] * 9 + 1.5) * np.sin(q[1] * 8) * suave(-q[2], -.25, -.05); d = np.maximum(d, -(q[2] + .045)); d = uni(d, np.maximum(np.abs(q[2] + .035) - .050, np.sqrt((q[0] / .450) ** 2 + (q[1] / .495) ** 2) * .47 - .47), .05)
        ab = np.maximum(np.maximum(np.abs(q[2] + .055 + .70 * np.maximum(0, -q[1] - .40) ** 1.35 + .32 * q[0] ** 2) - .016, np.sqrt((q[0] / 1.02) ** 2 + (q[1] + .34) ** 2) - .345), q[1] + .32); d = uni(d, ab, .02); return uni(d, esfera(q, (.05, .05, .385), .042), .02)
    malha(f, ((-.80, .84), (-.84, .84), (.14, .98)), .0110, tecido('boina', trama=26, bump=.5), lambda v: (lambda q: pinta(len(v[0]), b, (.5 * (ruido(v, 9) * .5 + .5), (.065, .070, .076)), (.75 * (np.abs(np.sin((q[0] + .15 * q[2]) * 26)) < .13), (.33, .30, .23)), (.6 * (np.abs(np.sin(np.arctan2(q[0], q[1]) * 4)) < .05) * (q[2] > .0), (.035, .038, .042))))(gira(v, C0, **K)))

FICHA = {'iris': (IRIS, IRIS_E, iris_corpo, iris_adereco), 'dalva': (DALVA, DALVA_E, dalva_corpo, dalva_adereco), 'otacilio': (OTACILIO, OTACILIO_E, otacilio_corpo, otacilio_adereco), 'teodoro': (TEODORO, TEODORO_E, teodoro_corpo, teodoro_adereco), 'bento': (BENTO, BENTO_E, bento_corpo, bento_adereco), 'ademar': (ADEMAR, ADEMAR_E, ademar_corpo, ademar_adereco),
    'celina': (CELINA, CELINA_E, celina_corpo, celina_adereco), 'anselmo': (ANSELMO, ANSELMO_E, anselmo_corpo, anselmo_adereco), 'caetano': (CAETANO, CAETANO_E, caetano_corpo, caetano_adereco), 'celeste': (CELESTE, CELESTE_E, celeste_corpo, celeste_adereco), 'zulmira': (ZULMIRA_P, ZULMIRA_E, zulmira_corpo, zulmira_adereco),
    'vicente': (VICENTE, VICENTE_E, vicente_corpo, vicente_adereco), 'ruth': (RUTH, RUTH_E, ruth_corpo, ruth_adereco), 'nico': (NICO, NICO_E, nico_corpo, nico_adereco)}
EXPR = ('neutro', 'simpatico', 'desconfiado', 'contrariado')
GIRO_C, GIRO_R = .34, .26   # corpo e rosto virados de leve para o objeto

def palco():
    S = bpy.context.scene
    S.render.threads_mode = "FIXED"; S.render.threads = 2
    luz('AREA', (2.3, -4.0, 1.7), 135, (1, .74, .50), 1.3, (0, 0, -.1))      # lampião do balcão: mostra o rosto
    luz('AREA', (-3.2, -3.4, .4), 48, (.42, .74, .86), 2.2, (0, 0, -.2))     # noite, do outro lado
    luz('AREA', (.3, -3.0, -2.6), 20, (1, .58, .32), 2.0, (0, 0, -.2))       # rebatida da madeira
    luz('AREA', (3.0, 2.6, 2.2), 330, (1, .56, .24), .9, (0, 0, -.2)); luz('AREA', (-2.8, 2.8, 1.8), 300, (.20, .72, .85), 1.0, (0, 0, -.3))  # contornos
    mundo((.05, .08, .09), .5); cd = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cd); c.location = (0, -11, -.18); c.rotation_euler = (PI / 2, 0, 0); cd.lens = 100; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 100 * 2.80 / 11; c.location.z = -.22; S.collection.objects.link(c); S.camera = c
def esconder(objs, v):
    for o in objs: o.visible_camera = v
def montar(n, E):
    P, _, corpo, ader = FICHA[n]; limpar(); palco(); nc = novos(corpo); grupo(nc, rot=(0, 0, GIRO_C)); nr = novos(lambda: ader(E, *cabeca(P, E, pele(), fibra()))); piv = Vector((0, .06, -.50)); cx = E['cab']
    e = grupo(nr, piv, (math.radians(cx[0]), math.radians(cx[1]), GIRO_R + math.radians(cx[2])))
    for o in nr:
        if o.parent is e: o.matrix_parent_inverse = Matrix.Translation(-piv)
    bpy.context.view_layer.update(); return nc, nr, e, P
def ret(e, pts, mg):
    """Retângulo (0..1, origem no alto) que contém os pontos da cabeça."""
    from bpy_extras.object_utils import world_to_camera_view as wc
    S = bpy.context.scene; q = [wc(S, S.camera, e.matrix_world @ (Vector(p) + Vector((0, -.06, .50)))) for p in pts]; return [max(0, min(k.x for k in q) - mg), max(0, 1 - max(k.y for k in q) - mg * W / H), min(1, max(k.x for k in q) + mg), min(1, 1 - min(k.y for k in q) + mg * W / H)]
def borda(r):
    R = bpy.context.scene.render; R.use_border = r is not None
    if r: R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = r[0], r[2], 1 - r[3], 1 - r[1]
def fazer(n, so=None, junto=False):
    Es = FICHA[n][1]; info = {}; am = 20 if RAPIDO else 48
    def cfg(): config(W, H, am, .55); bpy.context.scene.render.resolution_percentage = 50 if RAPIDO else 100
    for e in (so or EXPR):
        E = {**NEUTRO, **Es[e]}; nc, nr, g, P = montar(n, E); cfg()
        if junto: render(f'prova_{n}_{e}'); continue
        if e == 'neutro': esconder(nr, False); render(f'pes_{n}_corpo'); esconder(nr, True); info['piv'] = ret(g, [(0, .06, -.50)], 0)[:2]
        if '--corpo' in sys.argv: return
        esconder(nc, False); render(f'pes_{n}_{e}'); P = {**PADRAO, **P}; ex, ez, r, m = P['ex'], P['ez'], P['re'], P['mw']
        ro = ret(g, [(s * (ex + r), P['ey'] - r, ez + k * r * 1.15) for s in (-1, 1) for k in (-1, 1)], .018); E2 = {**E, 'ps': -12, 'pi': -14, 'tilt': E['tilt'] * .35}; nc, nr, g, _ = montar(n, E2); cfg(); esconder(nc, False); borda(ro); render(f'pes_{n}_{e}_pisca')
        rb = ret(g, [(s * m * 1.5, -.45, P['mz'] + k) for s in (-1, 1) for k in (-.17, .09)], .012); E3 = {**E, 'op': .62 if E['op'] < .1 else .10, 'dentes': 1, 'mw': E['mw'] * (.92 if E['op'] < .1 else .88), 'sm': E['sm'] * .75}; nc, nr, g, _ = montar(n, E3); cfg(); esconder(nc, False); borda(rb); render(f'pes_{n}_{e}_fala'); info[e] = {'olhos': ro, 'boca': rb}
    arq = os.path.join(SAIDA, f'pessoa_{n}.json')
    if so and os.path.exists(arq): info = {**json.load(open(arq)), **info}
    if not junto: json.dump(info, open(os.path.join(SAIDA, f'pessoa_{n}.json'), 'w'))
if __name__ == '__main__':
    so = [a[5:] for a in sys.argv if a.startswith('--so=')]
    for n in [a for a in sys.argv[1:] if not a.startswith('--')] or FICHA:
        try: fazer(n, so[0].split(',') if so else None, '--junto' in sys.argv)
        except Exception: import traceback; traceback.print_exc(); print('FALHOU', n, flush=True)

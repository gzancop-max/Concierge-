"""Cabeça paramétrica esculpida: crânio, nariz, orelhas, pálpebras, boca e sobrancelhas; expressão é só número."""
from escultura import *
from types import SimpleNamespace as NS

# medida da cabeça: ~1 de altura; olhos em z=0; o rosto olha para -Y
PADRAO = dict(pele=(.36, .19, .12), rubor=(.55, .13, .08), cw=.44, cz=.46, fw=.40, jw=.30, jz=-.36, ch=.10, cx=0, chz=-.50, chy=-.33, boch=.13, bx=.23, bz=-.17,
    ex=.170, ez=.0, ey=-.335, re=.120, arq=.03, nl=.16, nt=.066, nb=.034, nz=-.155, na=.040, nx=0, corc=0, ore=1.0, oz=-.03,
    mz=-.325, mw=.135, lu=.024, ll=.030, labio=(.42, .10, .08), rugas=0, bolsa=0, barba=None, sardas=0, papada=0,
    iris=(.16, .07, .025), branco=(.80, .74, .64), sob=(.03, .02, .015), sg=.022, sl=.115, sz=.185, cilio=.012, cil_cor=(.015, .008, .008), rabo=0, sombra=None, pinta=None, vao=0)
NEUTRO = dict(ps=26, pi=-30, tilt=0, sh=0, sa=0, sd=0, gx=0, gz=0, sm=.10, mw=1, op=0, tor=0, bico=0, boch=0, dentes=0, fr=0, cab=(0, 0, 0))
def expr(**k): return {**NEUTRO, **k}

def cabeca(P, E, m_pele, m_cabelo):
    P = NS(**{**PADRAO, **P}); E = NS(**{**NEUTRO, **E}); lados = (-1, 1)
    lz = lambda s: s  # lado da pessoa: -1 = esquerda da imagem
    def base(p):
        d = elip(p, (0, .08, .17), (P.cw, .47, P.cz)); d = uni(d, elip(p, (0, -.05, -.12), (P.fw, .40, .40)), .12); d = uni(d, elip(p, (P.cx, -.12, P.jz), (P.jw, .29, .18)), .14); d = uni(d, esfera(p, (P.cx, P.chy, P.chz), P.ch), .12)
        if P.papada: d = uni(d, elip(p, (0, -.12, -.52), (.24, .22, .10 * P.papada)), .10)
        for s in lados:
            up = E.boch * .045; d = uni(d, elip(p, (s * P.bx, -.27, P.bz + up), (P.boch * 1.05, P.boch, P.boch * .95)), .10)
            d = uni(d, caps(p, (s * .06, -.385, .135 + P.ez), (s * (P.ex + .13), -.29, .15 + P.ez), .045 + P.arq, .03), .08)
        for s in lados: d = tira(d, elip(p, (s * P.ex, P.ey - .10, P.ez - .005), (P.re * 1.22, .13, P.re * 1.0)), .07)
        d = uni(d, elip(p, (0, -.33, P.mz + .02), (P.mw * 1.25, .115, .12)), .10)
        # nariz
        y0 = -.415; tip = (P.nx, y0 - P.nl, P.nz); alto = (0, y0 + .02, .07 + P.ez); meio = (P.nx * .4, y0 - P.nl * (.45 + P.corc), (P.nz + .07) * .42)
        nar = fio(p, bez(alto, (meio[0] * 1.4, meio[1] * 1.0 - .01, meio[2]), tip, 8), list(np.linspace(P.nb, P.nt * .72, 8))); nar = uni(nar, esfera(p, tip, P.nt), .04)
        for s in lados: nar = uni(nar, elip(p, (P.nx + s * P.nt * .95, y0 - P.nl * .38, P.nz - .012), (P.na, P.na * 1.45, P.na * .9)), .035)
        nar = uni(nar, caps(p, (P.nx, y0 - P.nl * .6, P.nz - P.nt * .7), (0, y0 + .03, P.nz - P.nt * .9), .018), .03); d = uni(d, nar, .045)
        for s in lados: d = tira(d, elip(p, (P.nx + s * P.nt * .62, y0 - P.nl * .48, P.nz - P.nt * .88), (.017, .036, .018)), .015)
        # orelhas
        for s in lados:
            c = (s * (P.fw + .035 * P.ore), .07, P.oz); q = gira(p, c, rz=s * .45, ry=s * .12); r = P.ore; o = elip(q, (0, 0, 0), (.036 * r, .085 * r, .125 * r)); o = tira(o, elip(q, (s * .035 * r, -.012 * r, .012 * r), (.028 * r, .052 * r, .080 * r)), .02); d = uni(d, o, .035)
        # rugas
        if P.rugas:
            for s in lados: d = tira(d, fio(p, bez((s * (P.nt + .055), -.475, P.nz + .01), (s * (.17 + .01 * E.sm * 10), -.45, P.nz - .06), (s * (P.mw + .055), -.42, P.mz - .01), 7), .010 * P.rugas), .035)
            for k in range(2): d = tira(d, fio(p, [(x, -.40 + abs(x) * .28 - .0, .27 + k * .055 + E.sh * .3 + P.ez + .015 * math.cos(x * 9)) for x in np.linspace(-.20, .20, 7)], .007 * P.rugas), .025)
        if E.fr:
            for s in lados: d = tira(d, caps(p, (s * .026, -.45, .10 + P.ez), (s * .032, -.43, .185 + P.ez), .008 * E.fr), .025)
        if P.bolsa:
            for s in lados: d = uni(d, fio(p, bez((s * (P.ex - .09), -.435, P.ez - .10), (s * P.ex, -.455, P.ez - .155), (s * (P.ex + .10), -.38, P.ez - .10), 7), .016 * P.bolsa), .025)
        return d
    def sup(x, z, folga=0):
        ys = np.linspace(-.95, .1, 700, dtype=F); d = base((np.full_like(ys, x), ys, np.full_like(ys, z))); i = np.argmax(d < 0); return float(ys[i]) - folga
    # ---- boca
    T = np.linspace(-1, 1, 13); mw = P.mw * E.mw; zc = lambda t: P.mz + E.sm * .082 * (abs(t) ** 2.0) - (E.sm * .026) + E.tor * .03 * t
    # abertura: o lábio de baixo desce mais
    ab = lambda t: E.op * (1 - abs(t) ** 2.4)
    linha = [(P.cx * .5 + mw * t, zc(t)) for t in T]; ys = [sup(x, z) for x, z in linha]; b = E.bico * .03
    cima = [(x, y - .004 - b * (1 - t * t), z + P.lu * .86 * (1 - .45 * abs(t)) + ab(t) * .035 - .007 * math.exp(-(t * 5) ** 2)) for (x, z), y, t in zip(linha, ys, T)]; baixo = [(x, y - .002 - b * (1 - t * t), z - P.ll * .84 * (1 - .4 * abs(t)) - ab(t) * .115) for (x, z), y, t in zip(linha, ys, T)]
    rc = [max(.006, P.lu * (1 - .62 * abs(t) ** 1.6)) for t in T]; rb = [max(.006, P.ll * (1 - .75 * abs(t) ** 1.8)) for t in T]; meio = [(x, y - .016 - b * (1 - t * t), z) for (x, z), y, t in zip(linha, ys, T)]
    def labios(p): return np.minimum(fio(p, cima, rc), fio(p, baixo, rb))
    def vao(p): # espaço entre os lábios
        x, y, z = p; t = np.clip((x - P.cx * .5) / mw, -1, 1); c = np.interp(t, T, [q[1] for q in linha]); a = np.maximum(0, 1 - np.abs(t) ** 2.4) * E.op; s = c + a * .035; i = c - a * .115; m = (s + i) / 2; h = (s - i) / 2; return np.maximum(np.maximum(np.abs(z - m) - h, np.abs(x - P.cx * .5) - mw * .97), y + .20) - .002
    # ---- olhos
    olhos = [(s, (s * P.ex, P.ey, P.ez)) for s in lados]; GR = math.radians
    def plano(p, c, s, ang, tilt): x, y, z = (p[i] - c[i] for i in range(3)); zz = z * math.cos(tilt) + s * x * math.sin(tilt); return zz * math.cos(ang) + y * math.sin(ang)
    def forma_cabeca(p):
        d = base(p)
        for s in lados: d = uni(d, caps(p, (s * mw * 1.05 + P.cx * .5, sup(s * mw * 1.05, zc(s)) + .015, zc(s)), (s * mw * 1.12, sup(s * mw * 1.12, zc(s) + .01) + .02, zc(s) + .03), .020 + .012 * max(0, E.sm)), .04) if E.sm > .25 else d
        d = uni(d, labios(p), .018); d = tira(d, fio(p, meio, .010), .008)
        if E.op > .02: d = tira(d, vao(p), .012)
        for s, c in olhos:
            d = tira(d, esfera(p, c, P.re + .004), .012); casca = np.maximum(esfera(p, c, P.re + .032), -esfera(p, c, P.re + .003))
            u = np.maximum(casca, -plano(p, c, s, GR(E.ps), GR(E.tilt + P.rabo))); l = np.maximum(casca, plano(p, c, s, GR(E.pi), GR(-E.tilt * .2 + P.rabo * .6))); d = uni(d, uni(u, l, .008), .022)
        return d
    def cor(v):
        n = len(v[0]); x, y, z = v; r = ruido(v, 9) * .5 + .5; ca = []
        esc = tuple(k * .62 for k in P.pele); ca.append((suave(z, .18, .45) * .25, esc)); ca.append((.30 * r, tuple(k * .86 for k in P.pele)))
        for s in lados:
            ca.append((.62 * (1 - suave(np.sqrt((x - s * (P.bx + .02)) ** 2 + (y + .37) ** 2 + (z - P.bz - .01) ** 2), .03, .17)), P.rubor)); ca.append((.55 * (1 - suave(np.sqrt((x - s * P.fw * 1.08) ** 2 + (z - P.oz) ** 2 + (y - .07) ** 2 * .3), .05, .14)), P.rubor))
            dc = np.sqrt((x - s * P.ex) ** 2 + (y - P.ey) ** 2 + (z - P.ez) ** 2); ca.append((.45 * (1 - suave(dc, P.re + .02, P.re + .075)), esc))
            if P.sombra: ca.append((.85 * (1 - suave(dc, P.re + .03, P.re + .06)) * suave(z, P.ez + .0, P.ez + .05), P.sombra))
            if P.bolsa: ca.append((.45 * P.bolsa * np.exp(-((z - P.ez + .13) / .035) ** 2) * (np.abs(x - s * P.ex) < .13) * (y < -.2), tuple(k * f for k, f in zip(P.pele, (.60, .45, .55)))))
        ca.append((.50 * (1 - suave(np.sqrt((x - P.nx) ** 2 + (y + .415 + P.nl) ** 2 + (z - P.nz) ** 2), P.nt * .6, P.nt * 1.9)), P.rubor))
        if P.barba: ca.append((P.barba[1] * suave(-z, .20, .30) * suave(-y, -.12, .02) * (.75 + .25 * r), P.barba[0]))
        if P.sardas:
            rg = np.random.default_rng(3)
            fs_ = 1 if P.sardas < .7 else 1.45
            for _ in range(26 if fs_ == 1 else 44): fx, fz = rg.uniform(-.27, .27), rg.uniform(-.22, -.09); ca.append((P.sardas * (1 - suave(np.sqrt((x - fx) ** 2 + (z - fz) ** 2), .005 * fs_, .012 * fs_)) * (y < -.2), tuple(k * .5 for k in P.pele)))
        L = labios(v); ca.append((1 - suave(L, -.002, .006), P.labio)); dm = fio(v, meio, .010); ca.append((1 - suave(dm, -.001, .003), (.05, .012, .010)))
        if E.op > .02: ca.append((1 - suave(vao(v), -.001, .004) if False else ((vao(v) < .006) & (L > .004)).astype(F), (.045, .008, .008)))
        if P.pinta: ca.append((1 - suave(np.sqrt((x - P.pinta[0]) ** 2 + (z - P.pinta[1]) ** 2), .010, .015), (.03, .012, .008)))
        return pinta(n, P.pele, *ca)
    R = []; R.append(malha(forma_cabeca, ((-.62, .62), (-.74, .62), (-.70, .70)), .0092, m_pele, cor))
    # ---- globo, íris, brilho, linha dos cílios
    br = liso('branco', P.branco, .25, .6); ir = liso('irisc', P.iris, .3, 1); ir2 = liso('iris2', tuple(k * .22 for k in P.iris), .3, 1); pu = liso('pup', (.004, .003, .003), .15, 1); luzinha = liso('brilhinho', (1, .93, .82), .3, 0, 5.5); cil = liso('cil', P.cil_cor, .6)
    for s, c in olhos:
        R.append(esf(c, P.re, br)); a, b = GR(E.gx), GR(E.gz); d = (math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)); R += [calota(c, P.re * 1.010, d, 33, ir2), calota(c, P.re * 1.018, d, 28.5, ir), calota(c, P.re * 1.028, d, 15, pu)]
        lx = Vector((d[0] + .24, d[1], d[2] + .24)).normalized(); 
        if E.ps > 8: R.append(calota(c, P.re * 1.045, lx, 6.2, luzinha)); R.append(calota(c, P.re * 1.04, (d[0] - .20, d[1], d[2] - .22), 3.0, luzinha))
        # linha do cílio acompanha a borda da pálpebra
        def borda(ang, tilt, r, a0, a1, n=11):
            ps = []
            for k in range(n):
                th = GR(a0 + (a1 - a0) * k / (n - 1)); u = Vector((math.sin(th), 0, 0)); f = Vector((0, -math.cos(th) * math.cos(ang), math.cos(th) * math.sin(ang))); v = u + f; x, z = v.x, v.z; ca_, sa_ = math.cos(tilt), math.sin(tilt); v = Vector((x * ca_ + s * z * sa_, v.y, z * ca_ - s * x * sa_)); ps.append(tuple(Vector(c) + v.normalized() * r))
            return ps if s > 0 else ps[::-1]
        pts = borda(GR(E.ps), GR(E.tilt + P.rabo), P.re + .030, -68, 68); n = len(pts)
        if P.cilio > .013: q = Vector(pts[-1]); pts = pts + [tuple(q + Vector((s * .030, .008, .020)))]
        R.append(tubo(pts, P.cilio, cil, raios=[.35 + .75 * (k / (len(pts) - 1)) ** .8 if k < len(pts) - 1 or P.cilio <= .013 else .12 for k in range(len(pts))])); R.append(tubo(borda(GR(E.pi), GR(-E.tilt * .2 + P.rabo * .6), P.re + .027, -60, 62), .0045, cil))
    # ---- sobrancelhas: massa de cabelo sobre a pele
    for s in lados:
        sh = P.sz + P.ez + E.sh * .055 + (E.sd * .055 if s > 0 else -E.sd * .020); pts = []
        for k in range(8):
            t = k / 7; x = P.ex - P.sl * .92 + 2.05 * P.sl * t; z = sh + .030 * math.sin(PI * min(1, t * 1.25) * .8) - .035 * max(0, t - .55) - E.sa * .055 * (1 - t) ** 1.2 + E.sa * .012 * t; pts.append((s * x, sup(s * x, z) - P.sg * .25, z))
        rs = [P.sg * f for f in (.62, .95, 1.05, 1.0, .9, .72, .5, .22)]
        def sf(p, pts=pts, rs=rs): d = fio(p, pts, rs, .01); return d + .0010 * np.sin((p[0] * s * 1.0 + p[2] * .9) * 170)
        xs, ysb, zs = zip(*pts); mg = P.sg + .02; R.append(malha(sf, ((min(xs) - mg, max(xs) + mg), (min(ysb) - mg, max(ysb) + mg), (min(zs) - mg, max(zs) + mg)), .0065, m_cabelo, lambda v: pinta(len(v[0]), P.sob)))
        rz, nz_ = amostra(R[-1], int(900 * (P.sg / .02)), lambda c, n: n[:, 1] < .25); R.append(fios(rz, nz_, P.sg * 1.5, mat_fio('sobf', P.sob, tuple(min(1, k * 1.9 + .02) for k in P.sob)), cai=0, espalha=.25, raio=.0022, penteia=lambda q, s=s: np.tile([s * 1.5, 0, .5], (len(q), 1))))
    # ---- dentes e língua
    if E.op > .05:
        de = liso('dente', (.74, .66, .52), .3, .5); li = liso('lingua', (.36, .07, .06), .45, .3); yk = ys[6]
        if E.dentes: R.append(malha(lambda p: np.maximum(np.maximum(np.abs(np.sqrt((p[0]) ** 2 + (p[1] - yk - .20) ** 2) - .172) - .012, np.abs(p[2] - (linha[6][1] + E.op * .035 - .004)) - .028 * E.dentes), np.maximum(np.abs(p[0]) - mw * .82, P.vao - np.abs(p[0]) if P.vao else -9)) - .004, ((-.2, .2), (yk - .02, yk + .2), (P.mz - .12, P.mz + .12)), .008, mat_cor('de', .3, coat=.5, bump=0), lambda v: pinta(len(v[0]), (.72, .64, .50), (.55 * (np.abs(((v[0] / .036) % 1) - .5) > .44), (.25, .16, .10)))))
        R.append(esf((0, yk + .09, P.mz - E.op * .115), .07, li, (mw * 9, 1.0, .5)))
    return R, sup

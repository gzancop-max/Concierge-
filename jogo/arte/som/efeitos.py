"""Efeitos do balcão, por modelagem física: corpos modais, atrito, grãos. Cada função devolve a onda seca; a sala entra no fim."""
from nucleo import *
from instrumentos import violao, baixo, sanfona
MESA = [(74, .16, .9), (118, .13, .8), (187, .1, .55), (263, .08, .35), (410, .05, .2)]  # tampo do balcão
def tranco(r, g=1, d=.3): return modal(d, [(f, t * 1.1, a * g) for f, t, a in MESA], .004, r)
def raspa(d, r, a, b, sobe=.3): return banda(ruido(d, r), a, b, 1) * np.sin(np.linspace(0, np.pi, seg(d)) ** 1) ** (.8 + sobe) * (1 + .3 * pb(ruido(d, r), 28) / .036)
def madeira(r, f, d=.3, c=.0009): return modal(d, [(f, .13, 1), (f * 2.756, .075, .55), (f * 5.404, .04, .25), (f * 1.62, .06, .3)], c, r) + tranco(r, .15, d)
def metal(r, f, d=.8, c=.0005, amort=1): return modal(d, [(f * k, t * amort, g) for k, t, g in [(1, .55, 1), (1.47, .42, .6), (2.09, .5, .7), (2.56, .33, .4), (3.42, .26, .3), (4.21, .2, .18), (5.13, .15, .1)]], c, r)
def barro(r, f, d=.4, c=.0009): return modal(d, [(f, .16, 1), (f * 1.83, .11, .6), (f * 2.71, .08, .4), (f * 4.3, .05, .15), (f * .52, .09, .5)], c, r)
def pano(r, d=.2, g=1): return (banda(ruido(d, r), 220, 1700, 1) * curva(d, [(0, 0), (.02, 1), (d * .4, .45), (d, 0)]) + graos(d, r, 260, 500, 2600, (.002, .007), [1, .6, .1]) * .5) * g
def folha(r, d=.2, a=900, b=4800, taxa=520, env=(.3, 1, .7, .2)): return graos(d, r, taxa, a, b, env=env) + banda(ruido(d, r), a, b * .8, 1) * np.interp(np.linspace(0, 1, seg(d)), np.linspace(0, 1, len(env)), env) * .1
def couro(r, d=.22, f=70):
    ps = np.zeros(seg(d)); t = .01
    while t < d * .8: ps[seg(t)] = r.uniform(.4, 1); t += 1 / (f * r.uniform(.75, 1.3))
    ran = modal(.05, [(420, .03, 1), (910, .022, .6), (1650, .015, .3)], .0006, r); return fftconvolve(ps, ran)[:seg(d)] * curva(d, [(0, .2), (d * .3, 1), (d, .1)]) + banda(ruido(d, r), 120, 700, 1) * curva(d, [(0, 0), (.02, .5), (d, 0)])
def n(x): return x / (np.max(np.abs(x)) + 1e-12)
def cheio(x, k): return np.tanh(k * n(x)) / np.tanh(k)  # satura de leve: mais corpo com o mesmo pico
def pegar(m, r):
    if m == 'madeira': return soma(.32, (0, n(madeira(r, r.uniform(250, 300))), .6), (.028, n(raspa(.09, r, 300, 1500)), .12))
    if m == 'metal': return soma(.6, (0, n(metal(r, r.uniform(760, 860), .55, .0007, .55)), .6), (.045, n(metal(r, r.uniform(980, 1100), .5, .0006, .4)), .25))
    if m == 'pano': return n(pano(r, .22))
    if m == 'barro': return soma(.35, (0, n(barro(r, r.uniform(520, 600))), .6), (.03, n(raspa(.1, r, 500, 2000)), .1))
    if m == 'papel': return n(folha(r, .2, env=(1, .6, .35, .1)))
    return n(couro(r, .2, r.uniform(60, 85)))
def soltar(m, r):
    T = n(tranco(r)); q = r.uniform(.045, .07)  # o quique
    if m == 'madeira': x = n(madeira(r, r.uniform(200, 250), .3, .001)); x2 = n(madeira(r, r.uniform(420, 500), .2, .0007)); return soma(.42, (0, T, .5), (0, x, .7), (0, x2, .45), (q, x2, .12), (q, x, .22), (q * 1.7, x, .08))
    if m == 'metal': x = n(metal(r, r.uniform(560, 640), .7, .0009, .7)); return soma(.8, (0, T, .7), (0, x, .55), (q, n(metal(r, 690, .5, .0008, .5)), .2), (q * 1.8, x, .08))
    if m == 'pano': return soma(.35, (0, T, .5), (0, n(pano(r, .2)), .6))
    if m == 'barro': x = n(barro(r, r.uniform(390, 450), .4, .0012)); return soma(.45, (0, T, .55), (0, x, .75), (q, x, .18), (q * 1.6, x, .07))
    if m == 'papel': return soma(.3, (0, T, .3), (0, n(folha(r, .16, 700, 4000, env=(1, .4, .1))), .6))
    return soma(.38, (0, T, .8), (0, n(banda(ruido(.12, r), 130, 1100, 1) * exp(.12, .09)), .6), (.03, n(couro(r, .2, 90)), .25))
def nao_cabe(r): x = n(madeira(r, r.uniform(185, 210), .2, .0011)); y = n(madeira(r, r.uniform(160, 180), .25, .0013)); z = n(modal(.12, [(r.uniform(430, 470), .05, 1), (780, .035, .6)], .001, r)); return soma(.38, (0, x, .6), (0, z, .4), (.085, y, .75), (.085, z, .5), (0, n(tranco(r)), .2))
def girar(r): return soma(.22, (0, n(raspa(.13, r, 350, 1900)), .6), (.1, n(madeira(r, r.uniform(330, 390), .12)), .28))
def virar(r): return soma(.34, (0, n(raspa(.2, r, 220, 1300)), .55), (.02, n(pano(r, .16)), .25), (.19, n(tranco(r, 1, .15)), .5), (.19, n(madeira(r, r.uniform(270, 320), .14)), .3))
def lupa(r): f = r.uniform(1500, 1650); return soma(.4, (0, modal(.38, [(f, .3, 1), (f * 2.32, .2, .3), (f * 4.25 / 1.6, .16, .2)], .0007, r), .6), (.035, n(raspa(.08, r, 900, 2600)), .03))
def carimbo(r):
    corpo = modal(.35, [(62, .2, 1), (91, .17, .9), (148, .12, .6), (236, .09, .5), (389, .06, .3)], .0045, r); cabo = modal(.2, [(r.uniform(300, 340), .07, 1), (870, .045, .5), (1690, .03, .22)], .0009, r)
    return soma(.55, (0, n(corpo), .85), (.0015, n(cabo), .8), (0, n(banda(ruido(.05, r), 250, 2000, 2) * exp(.05, .04)), .5), (.075, n(folha(r, .07, 700, 3000)), .07), (.13, n(cabo), .1))
def moeda(r):
    f = r.uniform(1950, 2550); m = [(1, .34, 1), (1.009, .3, .5), (1.73, .24, .6), (2.33, .19, .4), (2.91, .12, .2)]; a = modal(.5, [(f * k, t, g) for k, t, g in m], .0005, r)
    q = r.uniform(.05, .075); return soma(.55, (0, n(a), .6), (q, n(a), .25), (q * 1.65, n(a), .12), (q * 2.05, n(a), .06), (0, n(tranco(r, 1, .1)), .14))
def gaveta(r):
    x = raspa(.22, r, 140, 1300) + n(couro(r, .22, 48)) * .02; cx = modal(.35, [(108, .16, 1), (171, .13, .8), (297, .1, .5), (460, .06, .3)], .003, r)
    return soma(1.25, (0, n(x), .4), (.205, n(cx), .75), (.215, n(metal(r, 1180, .9, .0005, 1.15)), .13), *[(.225 + r.uniform(0, .09), moeda(r), .1 + .1 * r.random()) for _ in range(5)])
def papel(r): d = r.uniform(.24, .3); return n(folha(r, d, 700, 4300, 430, (.15, .7, 1, .35, .6, .15)))
def sino(r, f=1174.66):  # sineta da porta: parciais com batimento, duas batidas
    P = [(.5, 1.1, .25), (1, 1.5, 1), (1.183, .9, .3), (1.506, .8, .25), (2, .9, .45), (2.514, .5, .15), (3.01, .4, .1)]; m = [(f * k * (1 + s * .0011), t, g * .5) for k, t, g in P for s in (-1, 1)]
    return soma(1.9, (0, n(modal(1.7, m, .0007, None)), .6), (.17, n(modal(1.6, m, .0009, None)), .35), (.31, n(modal(1.5, m, .001, None)), .16))
def interruptor(r): q = r.uniform(540, 720); a = modal(.09, [(q, .035, 1), (q * 2.33, .026, .9), (q * 4.4, .016, .5)], .0005, r); return soma(.6, (0, n(a), .45), (.032, n(a), .75), (.034, n(modal(.15, [(r.uniform(180, 240), .07, 1), (390, .05, .8)], .0015, r)), .4), (.09, pontas(np.tanh(3 * np.sin(2 * np.pi * 120 * tempo(.45)) + .8 * np.sin(2 * np.pi * 360 * tempo(.45))) * curva(.45, [(0, 0), (.03, 1), (.12, .4), (.2, .75), (.45, 0)]), .02, .1) * .5, .035))
def carrinho(r):
    p, d = [], 1.35; rol = banda(ruido(.8, r), 60, 420, 1); rol *= curva(.8, [(0, .1), (.1, .8), (.65, 1), (.8, 0)]) * (1 + .5 * np.sin(2 * np.pi * 7.5 * tempo(.8))); p.append((0, n(rol), .4)); t = .03
    while t < .66: p += [(t, n(madeira(r, r.uniform(120, 190), .16, .002)), r.uniform(.18, .32)), (t + .012, n(metal(r, r.uniform(700, 900), .25, .0008, .35)), r.uniform(.03, .07))]; t += r.uniform(.07, .13)
    g = np.sin(2 * np.pi * np.cumsum(1150 + 120 * np.sin(2 * np.pi * 3 * tempo(.5))) / SR) * (.5 + .5 * pb(ruido(.5, r), 20) / .02 * .3) * np.hanning(seg(.5)); p.append((.1, n(g), .035))
    return soma(d, *p, (.72, n(tranco(r, 1, .4)), .9), (.72, n(madeira(r, 130, .3, .003)), .4), (.79, n(metal(r, 640, .5, .001, .5)), .1))
def apito(d, r, fs=(311.1, 370, 466.2, 554.4), sopro=.05):  # apito a vapor: quatro bocas em acorde (mi bemol menor com sétima), sobe ao abrir e cai ao fechar
    t = tempo(d); dob = curva(d, [(0, .955), (.13, 1), (d - .3, .995), (d, .93)]); y = np.zeros(len(t))
    for i, f in enumerate(fs):
        w = 2 * np.pi * np.cumsum(f * dob * (1 + .0025 * np.sin(2 * np.pi * (5.1 + i * .3) * t + i))) / SR; y += np.sin(w) + .32 * np.sin(2 * w + i) + .16 * np.sin(3 * w) + .05 * np.sin(4 * w)
    e = curva(d, [(0, 0), (.07, 1), (d - .25, .9), (d, 0)]); return n(y * e) + banda(ruido(d, r), 500, 2600, 1) * e * sopro
def trem(r):
    d = 7.2; t = tempo(d); perto = np.exp(-((t - 3.1) / 1.75) ** 2); T = [(0, n((pb(ruido(d, r), 150, 2) * 2.2 + banda(ruido(d, r), 150, 700, 1) * .5) * perto * (1 + .25 * np.sin(2 * np.pi * 2.6 * t))), .5)]
    for i in range(27):  # vapor: quatro sopros por volta, o primeiro mais forte
        q = .25 + i * .245; T.append((q, n(banda(ruido(.2, r), 140, 1500, 1) * curva(.2, [(0, 0), (.025, 1), (.2, 0)])), (.34 if i % 4 == 0 else .21) * float(np.exp(-((q - 2.2) / 1.6) ** 2))))
    i, q = 0, .9
    while q < 6.6:  # rodas nas juntas do trilho, em pares
        for k in (0, .105): g = float(np.exp(-((q - 3.4) / 1.6) ** 2)); T += [(q + k, n(modal(.25, [(86, .12, 1), (143, .1, .8), (392, .07, .4), (1040, .06, .15), (1710, .05, .07)], .002, r)), .5 * g * (1 if k == 0 else .75))]
        q += .43
    T += [(.12, apito(1.35, r), .17), (1.6, apito(.42, r), .1)]; y = soma(d, *T); return y * curva(d, [(0, .3), (.3, 1), (6, 1), (d, 0)])
def porta(r):
    t, ps = .02, np.zeros(seg(1.15))
    while t < 1.1: ps[seg(t)] = r.uniform(.4, 1); t += 1 / (26 + 70 * np.sin(np.pi * t / 1.15) ** 2) * r.uniform(.85, 1.15)
    rang = fftconvolve(ps, modal(.08, [(310, .05, 1), (690, .045, .9), (1240, .035, .5), (2100, .02, .2)], .0007, r))[:len(ps)] * np.sin(np.linspace(0, np.pi, len(ps))) ** .6
    b = modal(.6, [(55, .32, 1), (83, .28, .9), (131, .2, .7), (212, .14, .5), (347, .09, .3)], .005, r); return soma(2, (0, n(rang), .22), (1.17, n(b), .9), (1.17, n(banda(ruido(.09, r), 200, 1600, 1) * exp(.09, .06)), .35), (1.235, n(metal(r, 900, .4, .0008, .4)), .12))
def tique(r): f = r.uniform(980, 1480); return modal(.09, [(f, .03, 1), (f * 2.3, .018, r.uniform(.25, .55)), (r.uniform(290, 420), .025, r.uniform(.35, .7))], .0007, r)
def trovao(r):
    d = 5.2; y = n(pb(ruido(d, r), 170, 2) * curva(d, [(0, 0), (.3, 1), (2.6, .5), (d, 0)]) * (1 + .5 * pb(ruido(d, r), 3) / .012)) * .3; ts = np.concatenate([[0, .06, .14], np.sort(r.gamma(2, .75, 16)) + .15])
    for k, q in enumerate(ts):
        if q < d - .6: L = r.uniform(.35, 1.1); L = min(L, d - q - .05); s = pb(ruido(L, r), r.uniform(700, 1500) * np.exp(-q * .75) + 110, 2) * curva(L, [(0, 0), (.012 + q * .03, 1), (L, 0)]) ** 1.4; y += soma(d, (q, n(s), (1 if k < 3 else .75) * np.exp(-q * .55)))
    return n(y) * curva(d, [(0, 1), (3.6, .9), (d, 0)])
def rasga(r): d = r.uniform(.5, .6); e = [.2, .5, 1, .8, 1, .9, .3]; return n(graos(d, r, 1500, 700, 4600, (.0006, .0025), e) + .5 * graos(d, r, 500, 400, 1800, (.001, .004), e))
def martelo(r):
    def toc(): return n(modal(.4, [(338, .13, 1), (612, .1, .9), (1010, .07, .7), (1690, .045, .4), (124, .14, .4)], .0008, r)) * .9 + n(tranco(r, 1, .4)) * .25
    return soma(1.1, (0, toc(), .85), (.3 + r.uniform(-.02, .02), toc(), 1))
# ---------- voz (gente e bicho): pulso de glote, sopro e formantes
VOG = {'a': (740, 1250, 2550), 'e': (430, 1950, 2650), 'E': (570, 1750, 2550), 'i': (300, 2200, 2950), 'o': (440, 880, 2500), 'O': (590, 960, 2500), 'u': (330, 760, 2350), 'm': (260, 1050, 2200)}
def glote(fs, r, treme=.008, aspera=.5):
    fs = fs * (1 + treme * pb(r.standard_normal(len(fs)), 25) / .034); w = np.cumsum(fs) / SR % 1; ab = .62; x = np.where(w < ab, np.sin(np.pi * w / ab) ** 2 * (1 - .35 * w / ab), 0); x = np.diff(x, prepend=x[0]); x -= x.mean()
    k = np.arange(len(x)); return x / (np.std(x) + 1e-9) * (1 + aspera * .25 * pb(r.standard_normal(len(x)), 60) / .05 * .3)
def boca(x, forms, larg=(75, 100, 150), g=(1, 1.5, 1)):
    y = np.zeros(len(x))
    for f, b, a in zip(forms, larg, g): R = np.exp(-np.pi * b / SR); c = np.cos(2 * np.pi * f / SR); y += a * lfilter([(1 - R) * np.sqrt(1 - 2 * R * np.cos(4 * np.pi * f / SR) + R * R)], [1, -2 * R * c, R * R], x)
    return y
def silaba(hz, r, v1, v2, cons, d, trato=1, sopro=.08, treme=.008, aspera=.5, queda=-.04):
    t = tempo(d); fs = hz * (1 + queda * t / d + .03 * np.sin(np.pi * t / d)); s = glote(fs, r, treme, aspera) + sopro * r.standard_normal(len(t)); f = lambda v: [q * trato for q in VOG[v]]
    m = np.clip((t / d - .35) / .3, 0, 1); y = boca(s, f(v1)) * (1 - m) + boca(s, f(v2)) * m; on = .03
    if cons == 'm': q = np.clip((t - .035) / .015, 0, 1); y = y * q + boca(s, f('m')) * (1 - q) * .8; on = .012
    e = curva(d, [(0, 0), (on, 1), (d * .55, .85), (d, 0)]); y = n(y * e)
    if cons == 't': k = seg(.012); y[:k] += r.standard_normal(k) * np.hanning(k) * .12
    return pontas(pb(pa(y, 420, 1), 3600, 2), .002, .02)
GENTE = {  # Hz do jogo: (trato vocal, sopro, tremor, aspereza, duração, vogais)
    'zulmira': (190, 1.12, .07, .007, .5, .125, 'aeOu'), 'dalva': (215, 1.14, .05, .004, .3, .11, 'eiEa'), 'otacilio': (105, .97, .2, .03, 1.2, .15, 'ouOa'), 'teodoro': (130, 1.0, .05, .006, .4, .1, 'aEoe'),
    'iris': (230, 1.17, .12, .005, .2, .12, 'iEae'), 'bento': (98, .92, .08, .016, 1.4, .14, 'uoaO'), 'ademar': (145, 1.02, .05, .01, .9, .1, 'aeEi'), 'celina': (260, 1.24, .1, .008, .2, .11, 'ieua'),
    'anselmo': (112, .95, .04, .004, .3, .105, 'eOio'), 'caetano': (125, .98, .16, .008, .6, .13, 'Ouae'), 'celeste': (205, 1.1, .17, .007, .2, .135, 'uoei'), 'geral': (180, 1.06, .1, .008, .5, .12, 'aeou')}
def voz(q, i):
    hz, tr, so, tm, asp, d, vs = GENTE[q]; r = rng('voz', q, i); a = [1, 1.09, .95, 1.04, .9][i]; return silaba(hz * a, r, vs[i % 4], vs[(i + 1) % 4] if i % 2 else vs[i % 4], 'mt-m-'[i], d * r.uniform(.92, 1.12), tr, so, tm, asp)
def cachorro(tipo, r):
    if tipo == 'choro':
        d = r.uniform(.85, 1); t = tempo(d); a, b, c = r.uniform(520, 600), r.uniform(820, 930), r.uniform(560, 640); fs = curva(d, [(0, a), (.18, b), (.45, b * .96), (d, c)]) * (1 + .018 * np.sin(2 * np.pi * 7.5 * t)); w = 2 * np.pi * np.cumsum(fs) / SR
        y = (np.sin(w) + .35 * np.sin(2 * w) + .15 * np.sin(3 * w) + .06 * np.sin(4 * w) + .1 * banda(ruido(d, r), 600, 2500, 1)) * curva(d, [(0, 0), (.09, 1), (.5, .75), (d, 0)]); return soma(d + .5, (0, n(y), .7), (d + .06, n(banda(ruido(.22, r), 400, 1800, 1) * np.hanning(seg(.22))), .1))
    if tipo == 'latido':
        d = r.uniform(.17, .22); f = r.uniform(300, 350); fs = curva(d, [(0, f * .7), (.035, f * 1.35), (.09, f * 1.1), (d, f * .6)]); s = glote(fs, r, .03, 2) + .45 * r.standard_normal(len(fs)); y = boca(s, (720, 1330, 2500), (140, 200, 300), (1, .8, .35)); return pontas(n(np.tanh(1.8 * n(y * curva(d, [(0, 0), (.012, 1), (.08, .8), (d, 0)])))), .002, .02)
    d = 2.3; t = tempo(d); y = np.zeros(len(t))
    for t0, L, f, g in ((0, .95, 27, 1), (1.2, .9, 19, .55)):
        q = tempo(L); p = np.cumsum(f * (1 + .12 * pb(ruido(L, r), 6) / .02)) / SR % 1; s = (np.exp(-p * 7) + .12) * (r.standard_normal(len(q)) * .6 + 1) ; s = boca(s - s.mean(), (270, 620, 1350), (90, 130, 260), (.8, 1, .6)); y += soma(d, (t0, n(s * np.sin(np.pi * q / L) ** 1.2), g))
    return n(y)
def longe(tipo, r):
    if tipo == 'apito': return pb(sala(apito(2.6, r, sopro=.02), 1.8, .5, 1.6, 7), 900, 2)
    if tipo == 'engate': return pb(sala(soma(1.4, *[(q, n(metal(r, 330 + 60 * i, .9, .002, 1.2)) + n(tranco(r, 1, .9)) * 1.2, g) for i, (q, g) in enumerate([(0, .8), (.19, .5), (.36, .3), (.52, .18)])]), 1.6, .6, 1.2, 7), 1100, 2)
    y = [];  # sapo no brejo do outro lado da linha
    for k in range(4): d = .17; t = tempo(d); y.append((k * .27 + r.uniform(0, .03), n(boca((np.exp(-(np.cumsum(np.full(len(t), 62 + 8 * k % 9)) / SR % 1) * 9)) - .1, (560, 1080, 1700), (60, 90, 200), (1, .7, .1)) * np.hanning(len(t))), .6))
    return pb(sala(soma(1.3, *y), 1.2, .5, .8, 7), 1700, 1)
CHEIO = {**{'soltar_' + m: 1.8 for m in ('madeira', 'metal', 'barro', 'couro')}, 'soltar_papel': 2.2, 'pegar_papel': 1.6, 'carimbo': 4, 'interruptor': 2.2, 'porta': 2, 'rasga': 1.8, 'martelo': 2.6}
def _s(m, d, r): x = sanfona(m, r)[:seg(d)]; return n(x * curva(d, [(0, 1), (d * .45, .8), (d, 0)]))
def pista(r): return soma(1.5, (0, n(violao(74, r)), .6), (.1, n(violao(81, r)), .55), (.1, n(violao(69, r)), .18))
def bom(r): return soma(1.6, (0, n(violao(69, r)), .5), (.085, n(violao(74, r)), .55), (.17, n(violao(81, r)), .6))
def ruim(r): return soma(1.5, (0, _s(56, .5, r), .3), (0, _s(50, .5, r), .3), (.26, _s(49, .95, r), .4), (.26, _s(55, .95, r), .3), (.26, n(baixo(33, r)), .5))
MATS = ('madeira', 'metal', 'pano', 'barro', 'papel', 'couro')
def todos():
    """[(chave, onda, alvo em LUFS momentâneo)]"""
    L = []; add = lambda k, f, alvo, v=1, **kw: [L.append((f'{k}.{i}', apara(pa(pb(sala(cheio(f(rng(k, i)), CHEIO[k]) if k in CHEIO else f(rng(k, i)), **kw), 6200, 2), 38)), alvo)) for i in range(v)]
    for m in MATS: add('pegar_' + m, lambda r, m=m: pegar(m, r), -26, 3); add('soltar_' + m, lambda r, m=m: soltar(m, r), -24 if m == 'papel' else -22.5, 3)
    add('naoCabe', nao_cabe, -23, 3); add('girar', girar, -27, 3); add('virar', virar, -25, 3); add('lupa', lupa, -30, 2); add('carimbo', carimbo, -20.5, 3, molhado=.2); add('moeda', moeda, -26, 5); add('gaveta', gaveta, -20, 2); add('papel', papel, -28, 3); add('sino', sino, -22, 1, molhado=.12)
    add('interruptor', interruptor, -21, 2); add('carrinho', carrinho, -19.5, 2); add('trem', trem, -18, 1, molhado=.1); add('porta', porta, -18, 1, molhado=.22); add('tique', tique, -29, 3)
    for t, a, v in (('choro', -23, 2), ('latido', -18, 3), ('ronco', -26, 1)): add('cao_' + t, lambda r, t=t: cachorro(t, r), a, v)
    add('trovao', trovao, -16, 2, molhado=.1); add('rasga', rasga, -22, 2); add('martelo', martelo, -17, 2, rt=.9, molhado=.3)
    for t in ('apito', 'engate', 'sapo'): add('longe_' + t, lambda r, t=t: longe(t, r), {'apito': -34, 'engate': -35, 'sapo': -37}[t], 1, molhado=0, cauda=0)
    for k, f, a in (('pista', pista, -24), ('bom', bom, -24), ('ruim', ruim, -22.5)): add(k, f, a, 1, molhado=.12)
    for q in GENTE:
        for i in range(5): L.append((f'voz_{q}.{i}', apara(sala(voz(q, i), .3, .1, .08), -50), -27))
    return L

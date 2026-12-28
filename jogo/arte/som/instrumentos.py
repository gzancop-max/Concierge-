"""Os instrumentos da banda da estação, nota por nota. O jogo toca essas notas seguindo a partitura (musica.py)."""
from nucleo import *
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def corda(f, d, t60, brilho, r, ponto=.17, macio=.0007, chiado=.06):
    """Karplus-Strong: atraso fracionário (Lagrange), perda por volta com fase linear, ponto de toque, duas polarizações"""
    n = seg(d); y = np.zeros(n)
    for cents, tk, g in ((-.7, 1, .72), (.7, .55, .28)):
        D = SR / (f * 2 ** (cents / 1200)); M = int(D - 2.2); fr = D - M - 1  # 1 = atraso do filtro de perda; fr em [1,2)
        L = np.array([np.prod([(fr - j) / (k - j) for j in range(4) if j != k]) for k in range(4)]); s = .5 * (1 - brilho); g_ = db(-60 / (f * t60 * tk)); h = np.convolve([s, 1 - 2 * s, s], L) * g_
        a = np.zeros(M + len(h)); a[0] = 1; a[M:] = -h; e = np.zeros(n); p = seg(macio); e[:p] = np.hanning(p); q = int(D); e[:q] += pb(r.standard_normal(q), 2600, 1) * chiado * np.hanning(q)
        b = int(ponto * D); e[b:] -= .9 * e[:-b].copy(); y += g * lfilter([1], a, e)
    return y
def caixa(y, modos, seco=.75):
    d = .25; ir = sum(g * np.sin(2 * np.pi * f * tempo(d)) * 10 ** (-3 * tempo(d) / t) for f, t, g in modos); ir /= np.sqrt(np.sum(ir ** 2)); return seco * y + .5 * fftconvolve(y, ir)[:len(y)]
def violao(m, r):
    f = hz(m); d = np.interp(m, [40, 60, 80], [2.5, 2.1, 1.3]); y = corda(f, d, np.interp(m, [40, 60, 80], [4.2, 2.9, 1.5]), np.interp(m, [40, 80], [.72, .9]), r, .19, np.interp(m, [40, 80], [.0011, .0006]))
    y = caixa(pa(y, 60, 1), [(102, .09, 1), (207, .07, .9), (268, .05, .5), (412, .045, .5), (567, .035, .35), (810, .025, .25)]); return pb(y, 5200, 1) * curva(d, [(0, 1), (d - .35, 1), (d, 0)])
def baixo(m, r):
    f = hz(m); d = 2.1; y = corda(f, d, 2.6, .6, r, .24, .0016, .03); return pb(caixa(y, [(72, .12, 1), (118, .1, .8), (190, .06, .5)]), 1900, 1) * curva(d, [(0, 1), (d - .4, 1), (d, 0)])
def sanfona(m, r):
    """duas palhetas quase juntas (batem devagar) e uma oitava abaixo, com fole que abre e respira"""
    f = hz(m); d = 3.4; t = tempo(d); y = np.zeros(len(t)); fole = curva(d, [(0, 0), (.05, .7), (.35, 1), (1.6, .88), (d - .1, .8), (d, 0)]) * (1 + .035 * np.sin(2 * np.pi * 4.7 * t + 1) * np.clip(t / .8, 0, 1))
    for c, g, k0 in ((-3.2, 1, 1), (3.2, .5, 1), (0, .28, .5)):
        w = 2 * np.pi * np.cumsum(f * k0 * 2 ** (c / 1200) * (1 + .0006 * np.sin(2 * np.pi * 4.7 * t))) / SR
        for k in range(1, 40):
            fk = f * k0 * k
            if fk > 6500: break
            a = k ** -.75 * (1 + .9 * np.exp(-((fk - 1500) / 700) ** 2)) * np.exp(-fk / 3000) * (1 if k % 2 else .8); y += g * a * np.sin(k * w + r.uniform(0, 6.28)) * np.clip(t / (.012 + .006 * k), 0, 1)
    return y * fole / np.std(y) + pb(r.standard_normal(len(t)), 2500, 1) * fole * .012
def clarinete(m, r):
    f = hz(m); d = 3.0; t = tempo(d); v = np.clip((t - .35) / .5, 0, 1); w = 2 * np.pi * np.cumsum(f * (1 + .0028 * v * np.sin(2 * np.pi * 4.9 * t)) * 2 ** (-.22 / 12 * np.exp(-t / .03))) / SR; y = np.zeros(len(t)); reg = np.clip((m - 62) / 20, 0, 1)
    for k in range(1, 24):
        if f * k > 6000: break
        a = (1 if k == 1 else (.62 * k ** -.95 * 1.6 if k % 2 else (.07 + .22 * reg) * k ** -.8)) * np.exp(-f * k / 3200); y += a * np.sin(k * w + (0 if k % 2 else 1)) * np.clip((t - .004 * k) / (.03 + .008 * k), 0, 1) * (1 + .1 * v * (k > 2) * np.sin(2 * np.pi * 4.9 * t))
    s = banda(r.standard_normal(len(t)), 900, 3200, 1); return y / np.std(y) * curva(d, [(0, 0), (.05, .9), (.3, 1), (d - .15, .85), (d, 0)]) + s / np.std(s) * .018 * curva(d, [(0, 0), (.02, 2.4), (.12, 1), (d, 0)])
def assobio(m, r):
    f = hz(m); d = 2.8; t = tempo(d); v = np.clip((t - .22) / .4, 0, 1); inst = f * 2 ** ((-.7 * np.exp(-t / .028) + .17 * v * np.sin(2 * np.pi * 5.5 * t) + .012 * pb(r.standard_normal(len(t)), 9) / .02) / 12); w = 2 * np.pi * np.cumsum(inst) / SR
    n = pb(r.standard_normal(len(t)), 90) ; n2 = pb(r.standard_normal(len(t)), 90); s = (n * np.cos(w) + n2 * np.sin(w)) / np.std(n); e = curva(d, [(0, 0), (.06, 1), (d - .2, .85), (d, 0)]) * (1 + .12 * v * np.sin(2 * np.pi * 5.5 * t + .8)); return (np.sin(w) + .035 * np.sin(2 * w) + .07 * s) * e
def bate(tipo, r):
    if tipo == 0: return modal(.35, [(58, .22, 1), (87, .15, .6), (174, .08, .35), (261, .06, .4)], .005, r)               # coração (bumbo abafado)
    if tipo == 1: return modal(.09, [(980, .035, 1), (2150, .02, .4), (410, .03, .5)], .0008, r)                             # tique de madeira
    if tipo == 2: return modal(.18, [(196, .09, 1), (312, .07, .6), (451, .05, .4)], .002, r) + .012 * pb(pa(ruido(.18, r), 3000, 1), 5500, 1) * exp(.18, .12)  # pandeiro
    return banda(graos(.13, r, 1400, 2200, 5200, (.0006, .002), [.2, 1, .5, .1]), 1800, 5500, 1)                             # ganzá
# instrumento: (função, notas gravadas, volume alvo da nota)
BANDA = {'violao': (violao, range(40, 82, 3)), 'baixo': (baixo, range(28, 47, 3)), 'sanfona': (sanfona, range(45, 85, 4)), 'clarinete': (clarinete, range(50, 86, 4)), 'assobio': (assobio, range(70, 95, 4)), 'bate': (bate, range(4))}
NOMES = list(BANDA)
def todas():
    for q, (f, notas) in BANDA.items():
        for m in notas:
            x = pontas(f(m, rng(q, m)), .001 if q in ('violao', 'baixo', 'bate') else .004, .03); g = db(-20 - lufs_m(x)) if q != 'bate' else db((-28 if m == 0 else -22) - lufs_m(x)); yield q, m, x * g

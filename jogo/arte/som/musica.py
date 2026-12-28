"""Partitura de "O Dono Vem Amanhã": valsa de estação em ré menor, 48 compassos (A, B, A variado), com um arranjo por noite.
Cada evento: [segundo, instrumento, nota midi, duração, força 0-100, ligado]. O jogo só segue esta lista."""
from nucleo import rng
import numpy as np
NOTA = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): p = NOTA[s[0]] + s.count('#') - s[1:].count('b'); return p + 12 * (int(s[-1]) + 1)
AC = {'Dm': [2, 5, 9], 'Dm6': [2, 5, 9, 11], 'D': [2, 6, 9], 'Bm7b5': [11, 2, 5, 9], 'Bm': [11, 2, 6], 'Gm': [7, 10, 2], 'G': [7, 11, 2], 'A7': [9, 1, 4, 7], 'D7': [2, 6, 9, 0], 'C7': [0, 4, 7, 10], 'F': [5, 9, 0], 'F#m': [6, 9, 1], 'Bb': [10, 2, 5], 'Em7b5': [4, 7, 10, 2], 'Em7': [4, 7, 11, 2], 'Abo': [8, 11, 2, 5], 'G7': [7, 11, 2, 5], 'Eb': [3, 7, 10]}
def le(s):
    """'Dm/C: F5 2, E5 1 | ...' -> [(acorde, baixo, [(tempo, midi, dur)])]"""
    out = []
    for c in s.split('|'):
        h, m = c.split(':'); h = h.strip(); ac, bx = (h.split('/') + [None])[:2]; b = NOTA[(bx or h)[0]] + ((bx or h)[1:2] == '#') - ((bx or h)[1:2] == 'b'); t, ns = 0, []
        for x in m.split(','):
            p, d = x.split(); d = float(d)
            if p != '-': ns.append((t, midi(p), d))
            t += d
        assert abs(t - 3) < 1e-6, c; out.append((ac, b, ns))
    return out
A = le("""Dm: A4 2, D5 1 | Dm/C: F5 2, E5 1 | Bm7b5: D5 1.5, C5 .5, A4 1 | Gm/Bb: Bb4 2, D5 1 | A7: C#5 1, E5 1, G5 1 | A7/G: F5 1, E5 1, C#5 1 | Dm/F: D5 1.5, E5 .5, F5 1 | D7/F#: A5 2, F#5 1
| Gm: G5 2, Bb5 1 | C7/E: A5 1, G5 1, E5 1 | F: F5 2, C5 1 | Bb: F5 1, D5 1, Bb4 1 | Em7b5: G4 1, Bb4 1, D5 1 | A7: C#5 1, Bb4 .5, A4 .5, G4 1 | Dm: F4 1, A4 1, D5 1 | Dm: D5 2, - 1""")
B = le("""F: C5 1, F5 1, A5 1 | F/A: A5 2, G5 1 | Abo: F5 2, D5 1 | Gm: F5 1, D5 1, Bb4 1 | C7: E5 1, G5 1, Bb5 1 | C7/E: A5 1, G5 1, E5 1 | F: A5 1.5, G5 .5, F5 1 | A7/C#: E5 2, C#5 1
| Dm: D5 1, F5 1, A5 1 | Dm/C: A5 2, F5 1 | G7/B: G5 1, F5 1, D5 1 | Bb: F5 1, D5 1, Bb4 1 | F/C: A4 1.5, C5 .5, F5 1 | D7: F#5 1, D5 1, C5 1 | Gm: Bb4 1, D5 1, G5 1 | A7: E5 1.5, C#5 .5, A4 1""")
A2 = le("""Dm: A4 1, C#5 .5, D5 .5, E5 .5, D5 .5 | Dm/C: F5 1, A5 .5, G5 .5, F5 .5, E5 .5 | Bm7b5: D5 1, F5 .5, D5 .5, B4 .5, A4 .5 | Gm/Bb: Bb4 1.5, A4 .5, Bb4 .5, D5 .5 | A7: C#5 .5, E5 .5, G5 1, E5 .5, G5 .5 | A7/G: F5 .5, G5 .5, E5 1, C#5 1 | Dm/F: D5 1, F5 .5, E5 .5, D5 .5, F5 .5 | D7/F#: A5 1.5, G5 .5, F#5 1
| Gm: G5 1, Bb5 1, A5 .5, G5 .5 | C7/E: A5 .5, Bb5 .5, G5 1, E5 1 | F: F5 1, A5 .5, G5 .5, F5 .5, C5 .5 | Bb: D5 .5, F5 .5, D5 1, Bb4 1 | Em7b5: G4 .5, Bb4 .5, D5 1, E5 1 | A7: F5 .5, E5 .5, C#5 .5, Bb4 .5, G4 .5, A4 .5 | Dm: F4 .5, A4 .5, D5 2 | Dm: D5 2, - 1""")
def maior(s):
    """o mesmo tema em ré maior: a volta para casa"""
    M = {'Dm': 'D', 'Bm7b5': 'Bm', 'Gm': 'G', 'A7': 'A7', 'D7': 'D7', 'C7': 'A7', 'F': 'F#m', 'Bb': 'Bm', 'Em7b5': 'Em7'}; sobe = {5: 6, 0: 1, 10: 11}; o = []
    for i, (a, b, ns) in enumerate(s): d7 = a == 'D7'; o.append((M[a], 1 if a == 'C7' else 11 if a == 'Gm' and b == 10 else 11 if a == 'Bb' else sobe.get(b, b), [(t, m + (0 if d7 else sobe.get(m % 12, m % 12) - m % 12), d) for t, m, d in ns]))
    return o
VIAGEM = A[:8] + B[:8] + B[8:13] + le('C7: G5 1, E5 1, C5 1 | F: F5 1, A5 2 | F: A5 3')
MERCADO = A[:12] + le('Eb/G: G4 1, Bb4 1, Eb5 1 | A7: C#5 1, Bb4 .5, A4 .5, G4 1 | Dm6: F4 1, A4 1, B4 1 | Dm6: D4 1, - 2')
QUEDA = le('Dm: A4 2, F4 1 | Bm7b5: F4 1.5, E4 .5, D4 1 | Bb: D4 2, F4 1 | A7: E4 1, C#4 1, A3 1 | Dm: D4 3')
IDX = {'violao': 0, 'baixo': 1, 'sanfona': 2, 'clarinete': 3, 'assobio': 4, 'bate': 5}
class Pagina:
    def __init__(s, bpm, semente, solto=.008, freio=.05):
        s.bpm, s.solto, s.freio = bpm, solto, freio; s.r = rng('pagina', semente); s.ev, s.tn, s.ini = [], [], [0]; s.esc = (2, 4, 5, 7, 9, 10, 1)
    def compassos(s, n, fim=0):
        """marca os tempos: respira no fim de cada frase de 8; `fim` alarga os últimos compassos"""
        for i in range(n): s.ini.append(s.ini[-1] + 180 / s.bpm * (1 + (s.freio if i % 8 == 7 else s.freio * .4 if i % 8 == 6 else 0)) * (1 + fim * max(0, 3 - (n - 1 - i)) / 3))
        return s
    def t(s, c, b): c += int(b // 3); b %= 3; c = min(c, len(s.ini) - 1); a = s.ini[c]; z = s.ini[c + 1] if c + 1 < len(s.ini) else a + 180 / s.bpm; return a + (z - a) * b / 3
    def poe(s, i, c, b, m, d, v, liga=0, tensa=False, seco=False):
        t = s.t(c, b); f = s.t(c, b + d) - t; (s.tn if tensa else s.ev).append([round(max(0, t + (0 if seco else s.r.normal(0, s.solto))), 3), IDX[i], int(m), round(f, 3), int(np.clip(v * (1 + s.r.normal(0, .06)), 1, 100)), liga])
    # ---- modos de tocar
    def grave(s, b, piso=38): return piso + (b - piso) % 12
    def voz(s, ac, lo, hi, n=3):
        """n notas do acorde entre lo e hi, o mais perto possível das anteriores"""
        c = [m for m in range(lo, hi + 1) if m % 12 in AC[ac]]; ant = getattr(s, '_ant', None) or [lo + (hi - lo) * (k + .5) / n for k in range(n)]; best, bv = None, 1e9
        from itertools import combinations
        for x in combinations(c, n):
            if len({k % 12 for k in x}) < min(n, len(AC[ac])) or any(q - p < 3 for p, q in zip(x, x[1:])): continue
            cst = sum(abs(a - p) for a, p in zip(x, ant if len(ant) == n else x)) + .15 * abs(np.mean(x) - (lo + hi) / 2)
            if cst < bv: best, bv = x, cst
        if best is None: best = tuple(c[:n])
        s._ant = list(best); return best
    def baixos(s, c, bar, prox, v=62, d=2.6, inst='baixo', corre=False, quinta=False):
        g = s.grave(bar[1], 33 if inst == 'baixo' else 40); s.poe(inst, c, 0, g, 1 if corre else d, v)
        if corre and prox is not None:  # baixaria: caminha até o baixo do compasso seguinte
            alvo = s.grave(prox[1], 33 if inst == 'baixo' else 40); esc = s.esc; p = 1 if alvo >= g else -1; w = [m for m in range(alvo - 6 * p, alvo, p) if m % 12 in esc][-3:]
            for k, m in enumerate(w): s.poe(inst, c, 1.5 + .5 * k, m, .5, v * .78, 0)
        elif quinta: s.poe(inst, c, 2, g + 7 if (g + 7) % 12 in AC[bar[0]] else s.grave([x for x in AC[bar[0]] if x != g % 12][-1], g - 5), .9, v * .6)
    def dedilha(s, c, bar, v=46, padrao=(0, 1, 2, 3, 2, 1), cala=()):
        x = s.voz(bar[0], 52, 71, 4 if len(AC[bar[0]]) > 3 else 3); x = list(x) + [x[-1] + 0] * (4 - len(x))
        for k, q in enumerate(padrao):
            if k and k not in cala: s.poe('violao', c, k * .5, x[min(q, len(x) - 1)], 1.3, v * (1.08 if k % 2 == 0 else .85))
    def acorde(s, c, b, bar, d, v, inst='violao', lo=52, hi=70, n=3, rola=.018, tensa=False):
        for k, m in enumerate(s.voz(bar[0], lo, hi, n)): s.poe(inst, c, b + k * rola, m, d, v * (1 - .05 * k), 0, tensa)
    def canta(s, tema, c0, inst, v=70, oit=0, corta=.97, enfeite=0, so=None, cresce=True):
        ult = None
        for i, (ac, _, ns) in enumerate(tema):
            if so and i not in so: ult = None; continue
            fr = 1 + (.12 * np.sin(np.pi * (i % 8) / 7) if cresce else 0)
            for t, m, d in ns:
                m += oit; j = s.t(c0 + i, t)
                if enfeite and d >= 1 and t == 0 and c0 + i and s.r.random() < enfeite: s.poe(inst, c0 + i, t - .16, m - 1, .16, v * .55); lig = 1
                else: lig = int(ult is not None and abs(ult - j) < .02 and corta > .9 and inst != 'violao')
                s.poe(inst, c0 + i, t, m, d * corta, v * fr * (1.05 if t == 0 else .95), lig); ult = s.t(c0 + i, t + d)
    def segunda(s, tema, c0, inst, v=42, oit=0, so=None, corta=.97):
        """segunda voz: nota do acorde uma terça a uma sexta abaixo da melodia"""
        for i, (ac, _, ns) in enumerate(tema):
            if so and i not in so: continue
            for t, m, d in ns:
                b = [x for x in range(m - 9, m - 2) if x % 12 in AC[ac]]
                if b and d >= .5: s.poe(inst, c0 + i, t, b[-1] + oit, d * corta, v)
    def relogio(s, tema, forte=1):
        """camada de tensão: coração no 1, tique de madeira nas colcheias, sanfona grave a meio-tom do acorde, violão em nota repetida"""
        forte *= 1.2
        for c, bar in enumerate(tema):
            s.poe('bate', c, 0, 0, .5, 82 * forte, 0, True, True); s.poe('bate', c, .42, 0, .5, 52 * forte, 0, True, True)
            for k in range(6): s.poe('bate', c, k * .5, 1, .2, (34 if k % 2 == 0 else 20) * forte, 0, True, True); s.poe('violao', c, k * .5, 69 if 9 in AC[bar[0]] or bar[0] in ('Gm', 'Em7b5') else 67 if 7 in AC[bar[0]] else 65, .35, (30 if k % 2 == 0 else 20) * forte, 0, True, True)
            g = s.grave(AC[bar[0]][0], 45); s.poe('sanfona', c, 0, g, 3, 30 * forte, 0, True)
            if c % 4 == 3: s.poe('sanfona', c, 1, g + 13 if g + 13 < 62 else g + 1, 2, 17 * forte, 0, True)
    def pronto(s, laco=True): s.ev.sort(); s.tn.sort(); return {'dur': round(s.ini[-1], 4), 'laco': laco, 'ev': s.ev, 'tn': s.tn, 'comp': [round(x, 3) for x in s.ini]}
T = A + B + A2
def prox(tema, c, volta=True): return tema[(c + 1) % len(tema)] if volta or c + 1 < len(tema) else None
def noite1():
    p = Pagina(84, 1).compassos(48)
    for c, b in enumerate(T): p.baixos(c, b, prox(T, c), 50, 2.7, 'violao', c % 8 == 7); p.dedilha(c, b, 40, cala=(5,) if c % 2 else ()); 16 <= c < 32 and c % 1 == 0 and p.acorde(c, 0, b, 2.9, 15, 'sanfona', 53, 69, 3, 0)
    p.canta(A, 0, 'clarinete', 60); p.canta(B, 16, 'clarinete', 56, so=range(8)); p.canta(B, 16, 'assobio', 40, 12, so=range(8, 16)); p.canta(A2, 32, 'clarinete', 60); p.relogio(T); return p.pronto()
def noite2():
    p = Pagina(88, 2).compassos(48)
    for c, b in enumerate(T): p.baixos(c, b, prox(T, c), 56, 2.6, 'baixo', c % 4 == 3); p.dedilha(c, b, 38, (0, 2, 1, 3, 1, 2), cala=(3,) if c < 16 else ())
    p.canta(A, 0, 'violao', 74); p.canta(B, 16, 'sanfona', 46); p.segunda(B, 16, 'clarinete', 28, so=range(8, 16)); p.canta(A2, 32, 'clarinete', 58); p.segunda(A, 32, 'sanfona', 17); p.relogio(T); return p.pronto()
def noite3():
    p = Pagina(80, 3).compassos(48)
    for c, b in enumerate(T):
        p.baixos(c, (b[0], 2 if c % 16 < 4 else b[1], 0), None, 60, 2.8)
        for k in range(6): p.poe('violao', c, k * .5, p.grave(AC[b[0]][(0, 2, 1, 2, 0, 2)[k]], 50), .4, (40, 24, 30, 24, 34, 24)[k])
        p.acorde(c, 0, b, 2.95, 18, 'sanfona', 48, 65, 3, 0)
    p.canta(A, 0, 'clarinete', 58, -12); p.canta(B, 16, 'sanfona', 40, -12); p.canta(B, 16, 'assobio', 26, 12, so=range(12, 16)); p.canta(A2, 32, 'clarinete', 60, -12); p.relogio(T, 1.05); return p.pronto()
def noite4():
    p = Pagina(126, 4, .005, .02).compassos(48)
    for c, b in enumerate(T):
        p.baixos(c, b, prox(T, c), 66, 1.1, 'baixo', c % 2 == 1, True)
        for q in (1, 2): p.acorde(c, q, b, .42, 46 if q == 1 else 40, 'violao', 55, 72)
        p.poe('bate', c, 0, 2, .3, 34); p.poe('bate', c, 2, 2, .3, 20); [p.poe('bate', c, k * .5, 3, .2, (12, 9, 24, 9, 22, 11)[k]) for k in range(6)]
    p.canta(A, 0, 'sanfona', 54, corta=.8, enfeite=.3); p.canta(B, 16, 'clarinete', 60, enfeite=.2); p.segunda(B, 16, 'sanfona', 26); p.canta(A2, 32, 'sanfona', 52, corta=.86); p.segunda(A2, 32, 'clarinete', 34); p.relogio(T, .9); return p.pronto()
def noite5():
    p = Pagina(98, 5, .007, .06).compassos(48)
    for c, b in enumerate(T):
        g = p.grave(b[1], 33); p.poe('baixo', c, 0, g, .7, 70); h = p.grave(prox(T, c)[1], 33); p.poe('baixo', c, 2.62, h + (1 if c % 2 else -1), .3, 48)  # chega ao baixo seguinte por meio-tom
        p.acorde(c, 1, b, .22, 44, 'violao', 55, 70); c % 2 == 0 and p.acorde(c, 1.66, b, .2, 26, 'violao', 55, 70); c % 4 == 1 and p.acorde(c, 1.66, b, .3, 24, 'sanfona', 57, 72, 3, 0); c % 4 == 3 and p.poe('bate', c, 1.66, 1, .1, 40)
    p.canta(A, 0, 'clarinete', 60, -12, .62, .5); p.canta(B, 16, 'violao', 74, 0, .7); p.segunda(B, 16, 'clarinete', 34, 0, corta=.5); p.canta(A2, 32, 'clarinete', 60, 0, .66, .4); p.relogio(T); return p.pronto()
def noite6():
    p = Pagina(66, 6, .014, .1).compassos(48)
    for c, b in enumerate(T):
        if c % 2 == 0: p.poe('violao', c, 0, p.grave(b[1], 40), 3, 46); x = p.voz(b[0], 55, 71, 3); p.poe('violao', c, 1, x[0], 2, 30); p.poe('violao', c, 2, x[2], 2, 28)
    p.canta(A, 0, 'assobio', 40, 12, so=(0, 1, 2, 3, 12, 13, 14, 15)); p.canta(B, 16, 'clarinete', 34, so=(8, 9, 10, 11)); p.canta(A, 32, 'assobio', 36, 12, so=(0, 1, 6, 7, 12, 13, 14, 15)); p.relogio(T, .8); return p.pronto()
def noite7():
    p = Pagina(72, 7, .009, .08).compassos(48)
    for c, b in enumerate(T):
        p.baixos(c, b, None, 62, 2.9); p.acorde(c, 0, b, 2.96, 27, 'sanfona', 50, 69, 3, 0); c % 2 == 0 and p.acorde(c, .02, b, 2.6, 40, 'violao', 52, 71, 3, .06); c % 4 == 0 and p.poe('bate', c, 0, 0, .5, 50)
    p.canta(A, 0, 'clarinete', 62); p.canta(B, 16, 'sanfona', 46); p.canta(B, 16, 'clarinete', 44, 0, so=range(8, 16)); p.canta(A2, 32, 'clarinete', 60); p.canta(A, 32, 'assobio', 24, 12, so=range(8, 16)); p.relogio(T); return p.pronto()
def apagao():
    p = Pagina(60, 8, .02, .12).compassos(32)
    for c, b in enumerate(A + B):
        if c % 4 == 0: p.poe('baixo', c, 0, p.grave(b[1], 33), 3, 44)
        if c % 4 == 2: p.poe('violao', c, 1, p.voz(b[0], 60, 74, 3)[2], 2, 26)
    p.canta(A, 0, 'assobio', 34, 12, so=(0, 1, 2, 3)); p.canta(A, 16, 'assobio', 30, 12, so=(12, 13, 14, 15)); p.relogio(A + B, .7); return p.pronto()
def fica():  # ré maior: o tema chega em casa
    M = maior(A); p = Pagina(80, 9, .009, .08).compassos(16, .35); p.esc = (2, 4, 6, 7, 9, 11, 1)
    for c, b in enumerate(M): p.baixos(c, b, prox(M, c, False), 58, 2.8, 'baixo', c in (3, 7)); p.dedilha(c, b, 42) if c < 15 else p.acorde(c, 0, b, 3, 48, 'violao', 50, 74, 4, .09); c >= 8 and p.acorde(c, 0, b, 2.95, 20, 'sanfona', 54, 71, 3, 0)
    p.canta(M, 0, 'clarinete', 64); p.canta(M, 0, 'assobio', 30, 12, so=range(8, 16)); return p.pronto(False)
def viaja():  # o trem anda: colcheias, e termina aberto em fá
    V = VIAGEM; p = Pagina(116, 10, .006, .03).compassos(24, .3)
    for c, b in enumerate(V):
        p.baixos(c, b, prox(V, c, False), 60, 1.4, 'baixo', False, c < 22); p.dedilha(c, b, 42, (0, 2, 1, 3, 1, 2)) if c < 23 else p.acorde(c, 0, b, 3, 46, 'violao', 53, 77, 4, .09)
        if c < 22: [p.poe('bate', c, k * .5, 3, .2, (20, 8, 14, 8, 14, 8)[k]) for k in range(6)]
        if c >= 8: p.acorde(c, 0, b, 2.9, 18, 'sanfona', 53, 70, 3, 0)
    p.canta(V, 0, 'clarinete', 60, so=range(8)); p.canta(V, 0, 'sanfona', 46, so=range(8, 24)); p.canta(V, 0, 'assobio', 32, 12, so=range(16, 24)); return p.pronto(False)
def mercado():  # a mesma valsa, vendida: seca, com o acorde napolitano e uma sexta que não resolve
    V = MERCADO; p = Pagina(96, 11, .006, .06).compassos(16, .25)
    for c, b in enumerate(V):
        p.poe('baixo', c, 0, p.grave(b[1], 33), .8, 68)
        if c < 15: p.acorde(c, 1, b, .2, 44, 'violao', 55, 70); p.acorde(c, 2, b, .2, 34, 'violao', 55, 70)
        if 7 < c < 15: p.acorde(c, 1, b, .3, 24, 'sanfona', 57, 72, 3, 0)
    p.canta(V, 0, 'clarinete', 60, -12, .6, .4); p.canta(V, 0, 'violao', 50, 0, .6, so=range(8, 16)); p.acorde(15, 1, V[15], .35, 40, 'violao', 50, 66); return p.pronto(False)
def derrota():
    p = Pagina(62, 12, .012, 0).compassos(5, .3)
    for c, b in enumerate(QUEDA): p.baixos(c, b, None, 60, 2.9); p.acorde(c, 0, b, 2.95, 22, 'sanfona', 48, 65, 3, 0)
    p.canta(QUEDA, 0, 'clarinete', 56); p.poe('bate', 4, 0, 0, .5, 80); return p.pronto(False)
TUDO = {'1': noite1, '2': noite2, '3': noite3, '4': noite4, '5': noite5, '6': noite6, '7': noite7, 'apagao': apagao, 'fica': fica, 'viaja': viaja, 'mercado': mercado, 'derrota': derrota}
ALVO = {'6': -26.5, 'apagao': -29, 'derrota': -22, 'fica': -22, 'viaja': -22, 'mercado': -22}  # LUFS com o controle de música no máximo; padrão -23

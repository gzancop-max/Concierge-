"""Ambiente em laço. Tudo é gerado em círculo (o fim continua no começo), então a emenda não existe."""
from nucleo import *
FOLGA = .12  # o arquivo guarda um pouco do círculo antes e depois do laço
def circ(d, r, forma):
    """ruído circular com o espectro dado"""
    n = seg(d); S = np.fft.rfft(r.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); y = np.fft.irfft(S * forma(np.maximum(f, 1)), n); return y / np.std(y)
def lento(d, r, corte): return circ(d, r, lambda f: 1 / (1 + (f / corte) ** 4))
def poe(y, i, x): j = (i + np.arange(len(x))) % len(y); np.add.at(y, j, x)
def chuva(d=12.4):  # telhado de zinco ao longe e chiado macio
    r = rng('chuva'); y = circ(d, r, lambda f: (f / (f + 260)) * 1 / (1 + (f / 1500) ** 1.7)); y *= 1 + .1 * lento(d, r, .5); g = np.zeros(seg(d))
    for _ in range(int(d * 420)): f = r.uniform(700, 3400); n = seg(r.uniform(.002, .007)); t = np.arange(n) / SR; poe(g, r.integers(len(g)), np.sin(2 * np.pi * f * t) * np.hanning(n) * r.lognormal(-.4, .7))
    return y + g / np.std(g) * .55
def goteira(d=9.7):  # pingos grossos na beirada e na poça: bolha que sobe de tom
    r = rng('goteira'); y = np.zeros(seg(d)); t0 = 0
    while t0 < d - .1:
        f = r.uniform(420, 1150); n = seg(.09); t = np.arange(n) / SR; x = np.sin(2 * np.pi * np.cumsum(f * (1 + 3.2 * t)) / SR) * np.exp(-t / r.uniform(.008, .02)) * np.clip(t / .0012, 0, 1); poe(y, seg(t0), x * r.lognormal(-.5, .6)); t0 += r.exponential(.14) + .02
    return y / np.std(y) + circ(d, r, lambda f: 1 / (1 + (f / 900) ** 2) * (f / (f + 200))) * .25
def vento(d=14.6):
    r = rng('vento'); y = np.zeros(seg(d))
    for f0_, l in ((190, 60), (330, 70), (520, 90)): y += circ(d, r, lambda f, f0_=f0_, l=l: 1 / (1 + ((f - f0_) / l) ** 2)) * np.clip(.55 + .45 * lento(d, r, .25), .05, None) * (300 / f0_) ** .6
    return y / np.std(y)
def zumbido(d=2.0):  # lâmpada velha: 120 Hz da rede de 60 Hz e harmônicos, com um fio de chiado
    r = rng('lampada'); t = np.arange(seg(d)) / SR; y = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((60, .15, 0), (120, 1, .3), (240, .45, 1), (360, .3, 2), (480, .12, .5), (600, .16, 1.4), (840, .06, .2), (1080, .035, 2.2))) * (1 + .05 * np.sin(2 * np.pi * .5 * t)); return y / np.std(y) + circ(d, r, lambda f: (f / (f + 1500)) / (1 + (f / 3500) ** 3)) * .03
def patio(d=11.3):  # estação ao longe: ronco grave do pátio, caldeira parada respirando
    r = rng('patio'); s = circ(d, r, lambda f: 1 / (1 + (f / 170) ** 2) * (f / (f + 45))); t = np.arange(seg(d)) / SR; b = circ(d, r, lambda f: 1 / (1 + ((f - 600) / 260) ** 2)) * (.5 + .5 * np.sin(2 * np.pi * 5 / d * t)) ** 3; return s + b * .16
def todos():
    for k, f in (('chuva', chuva), ('goteira', goteira), ('vento', vento), ('zumbido', zumbido), ('patio', patio)):
        x = f(); n = seg(FOLGA); x = np.concatenate([x[-n:], x, x[:n]]); g = db(-24 - lufs(np.tile(x, 2) if len(x) < SR * 4 else x)); g = min(g, db(-3 - pico(x))); yield k, pontas(x * g, .004, .004), len(x) - 2 * n

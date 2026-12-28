"""Ferramentas de som do jogo: filtros, impacto modal, sala, medições e folha de sons (sprite). Tudo sintetizado; nenhuma amostra de fora."""
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR = 44100
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.normpath(os.path.join(AQUI, '..', '..', 'public', 'som'))
def rng(*s): return np.random.default_rng(abs(hash(tuple(int.from_bytes(str(x).encode(), 'little') % 2**31 for x in s))) % 2**32)
def seg(t): return int(round(t * SR))
def tempo(d): return np.arange(seg(d)) / SR
def pb(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def pa(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def banda(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def ruido(d, r): return r.standard_normal(seg(d))
def db(x): return 10 ** (x / 20)
def exp(d, t60): return 10 ** (-3 * tempo(d) / t60)
def curva(d, pts): """envelope por pontos (t, v)"""; t = tempo(d); return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def soma(d, *partes):
    """soma (instante, som, ganho) numa tela de d segundos"""
    y = np.zeros(seg(d)); k = seg(.05)
    for t, x, g in partes:
        i = seg(t); n = min(len(x), len(y) - i)
        if n > 0:
            x = x[:n] * g
            if i + n >= len(y) and n > 2 * k: x[-k:] *= np.linspace(1, 0, k)  # não corta em seco o que passa do fim
            y[i:i + n] += x
    return y
def pontas(x, a=.0008, b=.012):
    x = x.copy(); n = max(2, seg(a)); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2; n = min(seg(b), len(x)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; return x
def apara(x, piso=-62, sobra=.03):
    """tira a cauda abaixo do piso (dB em relação ao pico)"""
    p = np.max(np.abs(x)) * db(piso); i = np.nonzero(np.abs(x) > p)[0]; return pontas(x[:min(len(x), i[-1] + seg(sobra))], b=.03)
def modal(d, modos, contato=.0008, r=None):
    """corpo que vibra: modos (Hz, T60, ganho), golpe em meio seno de `contato` segundos (duro = curto = claro)"""
    t = tempo(d); y = np.zeros(len(t))
    for f, t60, g in modos:
        if r is not None: f *= 1 + r.normal(0, .006); g *= 1 + r.normal(0, .12)
        if f < SR * .45: y += g * np.sin(2 * np.pi * f * t) * 10 ** (-3 * t / t60)
    n = max(3, seg(contato)); h = np.sin(np.linspace(0, np.pi, n)); return fftconvolve(y, h / h.sum())[:len(t)]
def graos(d, r, taxa, a, b, dur=(.0008, .004), env=None):
    """muitos estalinhos (papel, areia, pano): taxa por segundo, cada um filtrado pela faixa a-b"""
    y = np.zeros(seg(d)); 
    for _ in range(r.poisson(taxa * d)):
        t0 = r.uniform(0, d * .97); g = r.lognormal(-.6, .8); e = 1 if env is None else np.interp(t0 / d, np.linspace(0, 1, len(env)), env)
        n = seg(r.uniform(*dur)); i = seg(t0); s = r.standard_normal(n) * np.hanning(n) * g * e; m = min(n, len(y) - i); y[i:i + m] += s[:m]
    return banda(y, a, b, 1)
_ir = {}
def sala(x, rt=.42, molhado=.16, cauda=None, s=1):
    """sala de madeira pequena: seis reflexões e cauda em três faixas, por convolução"""
    if (rt, s) not in _ir:
        r = rng('sala', s); n = seg(rt * 1.3); t = np.arange(n) / SR; w = r.standard_normal(n); c = pb(w, 500) * 10 ** (-3 * t / rt) + banda(w, 500, 2500) * .8 * 10 ** (-3 * t / (rt * .8)) + pa(w, 2500) * .35 * 10 ** (-3 * t / (rt * .45)); c *= np.clip(t / .018, 0, 1); c /= np.sqrt(np.sum(c ** 2))
        e = np.zeros(n)
        for k, (ms, g) in enumerate([(3.1, .5), (5.9, -.42), (9.7, .36), (13.3, .3), (19.1, -.24), (26.3, .18)]): e[seg(ms / 1000 * (.9 + .2 * r.random()))] = g
        _ir[rt, s] = c + pb(e, 5000, 1) * 1.1
    ir = _ir[rt, s]; y = np.concatenate([x, np.zeros(seg(cauda if cauda is not None else rt * .8))]); return y + molhado * fftconvolve(y, ir)[:len(y)]
# ---------- medições
def pico(x): return 20 * np.log10(np.max(np.abs(x)) + 1e-12)
def _k(x):  # ponderação K (BS.1770) para 44,1 kHz
    from math import tan, pi
    f0, G, Q = 1681.974450955533, 3.999843853973347, .7071752369554196; K = tan(pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** .4996667741545416; a0 = 1 + K / Q + K * K
    x = lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
    f0, Q = 38.13547087602444, .5003270373238773; K = tan(pi * f0 / SR); a0 = 1 + K / Q + K * K; return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
def blocos(x):
    x = np.concatenate([x, np.zeros(max(0, seg(.4) - len(x)))]); e = np.cumsum(np.concatenate([[0], _k(x) ** 2])); n, h = seg(.4), seg(.1); i = np.arange(0, len(x) - n + 1, h); return (e[i + n] - e[i]) / n
def lufs_m(x): """volume momentâneo máximo (janela de 400 ms)"""; return -.691 + 10 * np.log10(blocos(x).max() + 1e-12)
def lufs(x):
    """volume integrado com porta"""
    b = blocos(x); b = b[-.691 + 10 * np.log10(b + 1e-12) > -70]; lim = -.691 + 10 * np.log10(b.mean()) - 10; return -.691 + 10 * np.log10(b[-.691 + 10 * np.log10(b) > lim].mean())
def f0(x, perto):
    """afinação: pico espectral da fundamental perto do valor esperado, em Hz"""
    n = 1 << 18; w = np.abs(np.fft.rfft(x * np.hanning(len(x)), n)); f = np.arange(len(w)) * SR / n; m = (f > perto * .94) & (f < perto * 1.06); i = np.argmax(w * m); a, b, c = np.log(w[i - 1:i + 2] + 1e-12); return (i + .5 * (a - c) / (a - 2 * b + c)) * SR / n
# ---------- folha de sons
MARCA = .05  # um clique em 50 ms: o jogo acha onde ele caiu e corrige o atraso que cada decodificador põe
def grava(nome, sons, kbps, lp=None):
    """sons: [(chave, onda, info)]. Devolve {chave: [início, duração, ...info]} e escreve nome.mp3"""
    m = np.zeros(seg(.25)); n = seg(.002); m[seg(MARCA):seg(MARCA) + n] = np.sin(2 * np.pi * 1500 * np.arange(n) / SR) * .8; tela, mapa, t = [m], {}, len(m)
    for k, x, info in sons: mapa[k] = [round(t / SR, 5), round(len(x) / SR, 5), *info]; tela += [x, np.zeros(seg(.07))]; t += len(x) + seg(.07)
    y = np.concatenate(tela).astype('<f4'); assert np.abs(y).max() <= .9, (nome, np.abs(y).max()); os.makedirs(SAIDA, exist_ok=True); arq = f'{SAIDA}/{nome}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', *(['-cutoff', str(lp)] if lp else []), '-compression_level', '0', '-map_metadata', '-1', '-write_xing', '1', arq], input=y.tobytes(), check=True)
    print(f'{nome}: {len(sons)} sons, {len(y) / SR:.1f} s, {os.path.getsize(arq) / 1024:.0f} KB'); return mapa

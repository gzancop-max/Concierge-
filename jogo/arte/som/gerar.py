"""python3 arte/som/gerar.py : gera public/som (efeitos.mp3, banda.mp3, ambiente.mp3, mapa.json, partitura.json). Precisa de numpy, scipy e ffmpeg."""
import json, sys
from nucleo import *
import efeitos, instrumentos, ambiente, musica
PAN = {'violao': -.22, 'baixo': 0, 'sanfona': .3, 'clarinete': .08, 'assobio': -.4, 'bate': .1}; SOLTA = {'violao': .16, 'baixo': .12, 'sanfona': .09, 'clarinete': .07, 'assobio': .09, 'bate': .05}; ECO = .2
def toca(ev, dur, notas, cauda=2.5):
    """a mesma conta que o jogo faz (som.ts), para calibrar o volume dos arranjos"""
    y = np.zeros(seg(dur + cauda + 4))
    for t, i, m, d, v, lig in ev:
        q = instrumentos.NOMES[i]; b = min(notas[q], key=lambda k: abs(k - m)); x = notas[q][b]; r = 2 ** ((m - b) / 12) if q != 'bate' else 1; ini = .07 if lig else 0; n = min(seg(d + SOLTA[q] * 1.5), int((len(x) - 2 - ini * SR) / r))
        z = np.interp(ini * SR + np.arange(n) * r, np.arange(len(x)), x) * (v / 100) ** 1.3
        if lig: k = seg(.035); z[:k] *= np.linspace(0, 1, k)
        k = seg(d)
        if k < n: z[k:] *= np.exp(-np.arange(n - k) / (SOLTA[q] * SR / 3)); z[-200:] *= np.linspace(1, 0, 200)
        j = seg(t); y[j:j + n] += z
    return y
if __name__ == '__main__':
    fx = []
    for k, x, alvo in efeitos.todos(): x = x * db(-3 - pico(x)); g = min(alvo - lufs_m(x), 1.5); fx.append((k, x, [round(db(g), 4)])); g < alvo - lufs_m(x) - .3 and print('  limitado pelo pico:', k, f'{lufs_m(x) + g:.1f} em vez de {alvo}')
    mapa = {'marca': MARCA, 'efeitos': grava('efeitos', fx, 64)}
    notas, sons = {q: {} for q in instrumentos.BANDA}, []
    for q, m, x in instrumentos.todas(): notas[q][m] = x
    p = max(np.abs(x).max() for v in notas.values() for x in v.values()); k = db(-3) / p; esc = {}
    for q in notas:  # cada instrumento gravado com pico em -3 dBFS; o ganho volta no jogo
        pq = db(-3) / max(np.abs(x).max() for x in notas[q].values()); esc[q] = round(1 / pq, 5); sons += [(f'{q}.{m}', x * pq, []) for m, x in notas[q].items()]
    mapa['banda'] = grava('banda', sons, 64); mapa['inst'] = [[q, esc[q], PAN[q], SOLTA[q]] for q in instrumentos.NOMES]; mapa['eco'] = ECO
    am, L = [], {}
    for k, x, n in ambiente.todos(): am.append((k, x, [round(n / SR, 6)]))
    mapa['ambiente'] = grava('ambiente', am, 56); mapa['folga'] = ambiente.FOLGA; part = {}
    for k, f in musica.TUDO.items():
        P = f(); y = toca(P['ev'], P['dur'], notas); g = db(musica.ALVO.get(k, -23) - lufs(y[:seg(P['dur'])])); P['g'] = round(float(g), 4); part[k] = P; s = f"{k}: {P['dur']:.1f} s, {len(P['ev'])}+{len(P['tn'])} notas, ganho {20 * np.log10(g):.1f} dB, pico {pico(y * g):.1f} dBFS"
        if P['tn']: s += f", tensão {lufs(toca(P['tn'], P['dur'], notas) * g):.1f} LUFS"
        print(s)
    mini = lambda o: json.dumps(o, separators=(',', ':')); open(f'{SAIDA}/mapa.json', 'w').write(mini(mapa)); open(f'{SAIDA}/partitura.json', 'w').write(mini(part)); print('total', round(sum(os.path.getsize(f'{SAIDA}/{f}') for f in os.listdir(SAIDA)) / 1024), 'KB')

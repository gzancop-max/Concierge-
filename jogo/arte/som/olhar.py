"""python3 arte/som/olhar.py <pasta> [arquivo.wav ...] : espectrogramas dos sons já codificados (ou de wavs), para conferir com os olhos."""
import json, sys, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from nucleo import *
def abre(a): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
def quadro(itens, arq, cols=8, fmax=10000):
    n = -(-len(itens) // cols); F, A = plt.subplots(n, cols, figsize=(cols * 2.6, n * 1.9), squeeze=False)
    for a in A.flat: a.axis('off')
    for a, (k, x) in zip(A.flat, itens): a.axis('on'); a.specgram(x + 1e-9, NFFT=1024 if len(x) > 6000 else 512, Fs=SR, noverlap=768 if len(x) > 6000 else 448, vmin=-140, vmax=-40, cmap='magma'); a.set_ylim(0, fmax); a.set_title(k, fontsize=7, pad=2); a.tick_params(labelsize=5); b = a.twinx(); b.plot(np.arange(len(x)) / SR, x / np.abs(x).max(), lw=.25, color='#7fe', alpha=.7); b.set_ylim(-1.1, 5); b.axis('off')
    F.tight_layout(pad=.3); F.savefig(arq, dpi=80); plt.close(F)
if __name__ == '__main__':
    P = sys.argv[1]; os.makedirs(P, exist_ok=True)
    if len(sys.argv) > 2: quadro([(os.path.basename(a), abre(a)) for a in sys.argv[2:]], P + '/musicas.png', 2, 6000); sys.exit()
    M = json.load(open(SAIDA + '/mapa.json'))
    for g in ('efeitos', 'banda', 'ambiente'):
        y = abre(f'{SAIDA}/{g}.mp3'); d = np.argmax(np.abs(y) > .3) / SR - MARCA; I = [(k, y[seg(v[0] + d):seg(v[0] + d + v[1])]) for k, v in M[g].items()]
        if g == 'efeitos': V = [i for i in I if i[0].startswith('voz')]; quadro(V, P + '/vozes.png', 10, 5000); I = [i for i in I if not i[0].startswith('voz')]
        quadro(I, f'{P}/{g}.png')

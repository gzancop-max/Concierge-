"""Recorta, reduz e converte os renders em public/arte/*.webp e escreve src/dados/marcas.json."""
import os, json, glob, sys
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
A = os.path.dirname(os.path.abspath(__file__)); R = A + '/render/'; P = A + '/../public/arte/'; os.makedirs(P, exist_ok=True)
FORMA = {'guardachuva': (2, 3), 'mala': (3, 2), 'radio': (2, 2), 'relogio': (1, 1), 'camera': (2, 1), 'livro': (1, 2), 'filtro': (2, 3), 'bule': (2, 2), 'broche': (1, 1), 'alianca': (1, 1), 'santo': (1, 2), 'acordeao': (2, 2)}
def caixa(im): return im.split()[3].point(lambda a: 255 if a > 10 else 0).getbbox()
def salva(im, nome, q=84): im.save(P + nome + '.webp', quality=q, method=6, alpha_quality=90)
marcas = {}
for o, (cw, ch) in FORMA.items():
    fs = sorted(glob.glob(R + f'obj_{o}_*.png'))
    if not fs: continue
    ims = {os.path.basename(f)[5 + len(o):-4]: Image.open(f).convert('RGBA') for f in fs}
    try: mj = json.load(open(R + f'marcas_{o}.json'))
    except Exception: mj = {}
    for v, im in ims.items():
        b = caixa(im); W = im.width; lado = max(b[2] - b[0], b[3] - b[1]) * 1.04; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; x0, y0 = cx - lado / 2, cy - lado / 2
        g = im.crop((round(x0), round(y0), round(x0 + lado), round(y0 + lado))).resize((1024, 1024), Image.LANCZOS); salva(g, f'{o}_{v}', 82)
        k = {'caixa': [round((b[0] - x0) / lado, 3), round((b[1] - y0) / lado, 3), round((b[2] - x0) / lado, 3), round((b[3] - y0) / lado, 3)], 'pontos': {m: [round((p[0] * W - x0) / lado, 3), round((p[1] * W - y0) / lado, 3)] for m, p in mj.get(v, {}).items()}}
        marcas[f'{o}_{v}'] = k
        if v == 'frente':
            c = im.crop(b); w, h = cw * 160, ch * 160; esc = min((w - 16) / c.width, (h - 16) / c.height); c = c.resize((round(c.width * esc), round(c.height * esc)), Image.LANCZOS); t = Image.new('RGBA', (w, h)); t.paste(c, ((w - c.width) // 2, (h - c.height) // 2)); salva(t, 'est_' + o, 86)
json.dump(marcas, open(A + '/../src/dados/marcas.json', 'w'), indent=0)
for f in glob.glob(R + 'sala*.png'): n = os.path.basename(f)[:-4]; salva(Image.open(f).convert('RGBA' if not n.endswith('fundo') else 'RGB'), n, 84)
for n in ('trem', 'estante', 'carrinho', 'carimbo', 'lupa', 'etiqueta', 'bilhete', 'carta', 'placa', 'moeda', 'interruptor'):
    if os.path.exists(R + n + '.png'):
        im = Image.open(R + n + '.png').convert('RGBA')
        if n not in ('estante', 'trem', 'lupa', 'carrinho', 'carimbo'): im = im.crop(caixa(im))
        salva(im, n, 84)
for f in glob.glob(R + 'pes_*.png'): salva(Image.open(f).convert('RGBA'), os.path.basename(f)[:-4], 84)
print('total MB', round(sum(os.path.getsize(f) for f in glob.glob(P + '*')) / 1e6, 2), len(marcas))

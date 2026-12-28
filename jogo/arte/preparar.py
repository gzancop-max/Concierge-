"""Recorta, reduz e converte os renders em public/arte/*.webp e escreve src/dados/marcas.json."""
import os, json, glob, sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
A = os.path.dirname(os.path.abspath(__file__)); R = A + '/render/'; P = A + '/../public/arte/'; os.makedirs(P, exist_ok=True)
FORMA = {'guardachuva': (2, 3), 'mala': (3, 2), 'radio': (2, 2), 'relogio': (1, 1), 'camera': (2, 1), 'livro': (1, 2), 'filtro': (2, 3), 'bule': (2, 2), 'broche': (1, 1), 'alianca': (1, 1), 'santo': (1, 2), 'acordeao': (2, 2),
         'violino': (1, 3), 'boneca': (1, 2), 'casaco': (2, 2), 'colar': (1, 1), 'pasta': (2, 2), 'oculos': (2, 1), 'cachorro': (2, 2)}
def caixa(im): return im.split()[3].point(lambda a: 255 if a > 10 else 0).getbbox()
def salva(im, nome, q=84): im.save(P + nome + '.webp', quality=q, method=6, alpha_quality=90)
# ---------- gente: uma folha por pessoa (corpo, 4 cabeças, piscar e falar de cada expressão) ----------
EXPR = ('neutro', 'simpatico', 'desconfiado', 'contrariado')
def pessoas():
    if not glob.glob(R + 'pessoa_*.json'): return print('gente: sem renders, mantida a folha atual')
    dados = {}
    for f in sorted(glob.glob(R + 'pessoa_*.json')):
        n = os.path.basename(f)[7:-5]; info = json.load(open(f)); ab = lambda s: Image.open(R + f'pes_{n}_{s}.png').convert('RGBA')
        ims = {'corpo': ab('corpo')}; W, H = ims['corpo'].size
        for e in EXPR: ims[e] = ab(e)
        if n == 'celeste':                              # o avesso do véu saía preto puro, com borda serrilhada
            for k in ims:
                v = np.array(ims[k]).astype(np.float32); f = np.clip((30 - v[..., :3].max(-1)) / 22, 0, 1)[..., None]; v[..., :3] = v[..., :3] * (1 - f) + np.array((34, 31, 31)) * f; v[:int(H * .40)] = np.array(ims[k])[:int(H * .40)]; ims[k] = Image.fromarray(v.round().astype(np.uint8), 'RGBA')
        caixas = {k: caixa(im) for k, im in ims.items()}
        for e in EXPR:                                  # remendos com a borda esfumada, só sobre o rosto
            for tipo, olho in (('pisca', 'olhos'), ('fala', 'boca')):
                x0, y0, x1, y1 = info[e][olho]; b = [int(x0 * W), int(y0 * H), int(x1 * W) + 1, int(y1 * H) + 1]; im = ab(f'{e}_{tipo}'); bb = caixa(im); b = [max(b[0], bb[0]), max(b[1], bb[1]), min(b[2], bb[2]), min(b[3], bb[3])]
                m = Image.new('L', (W, H)); d = 7; m.paste(255, (b[0] + d, b[1] + d, b[2] - d, b[3] - d)); m = m.filter(ImageFilter.GaussianBlur(3.2)); im.putalpha(ImageChops.multiply(im.split()[3], m)); ims[f'{e}_{tipo}'] = im; caixas[f'{e}_{tipo}'] = b
        # arruma em prateleiras
        LARG = 1800; x = y = alt = 4; alt = 0; x = 4; y = 4; pos = {}
        for k in sorted(ims, key=lambda k: -(caixas[k][3] - caixas[k][1])):
            b = caixas[k]; w, h = b[2] - b[0], b[3] - b[1]
            if x + w + 4 > LARG: x = 4; y += alt + 4; alt = 0
            pos[k] = (x, y); x += w + 4; alt = max(alt, h)
        folha = Image.new('RGBA', (LARG, y + alt + 4))
        for k, p in pos.items(): folha.paste(ims[k].crop(caixas[k]), p)
        salva(folha, 'pes_' + n, 86)
        dados[n] = {'piv': [round(info['piv'][0] * W), round(info['piv'][1] * H)], 'q': {k: [*pos[k], caixas[k][2] - caixas[k][0], caixas[k][3] - caixas[k][1], caixas[k][0], caixas[k][1]] for k in pos}}
        o = info['neutro']['olhos']; bo = info['neutro']['boca']; cx = (o[0] + o[2]) / 2 * W; cy = (o[1] * .45 + bo[3] * .55) * H; L = (bo[3] - o[1]) * H * 1.15
        r = Image.alpha_composite(ims['corpo'], ims['simpatico' if n in ('zulmira', 'celina') else 'neutro']).crop((round(cx - L), round(cy - L * 1.12), round(cx + L), round(cy + L * .88))).resize((256, 256), Image.LANCZOS); salva(r, 'ret_' + n, 86)
    json.dump(dados, open(A + '/../src/dados/pessoas-arte.json', 'w'), separators=(',', ':'))
    print('gente', len(dados))
if 'gente' in sys.argv: pessoas(); sys.exit()
marcas = json.load(open(A + '/../src/dados/marcas.json'))      # quem não tem render no disco fica como está
for o, (cw, ch) in FORMA.items():
    fs = sorted(glob.glob(R + f'obj_{o}_*.png'))
    if not fs: continue
    ims = {os.path.basename(f)[5 + len(o):-4]: Image.open(f).convert('RGBA') for f in fs}
    try: mj = json.load(open(R + f'marcas_{o}.json'))
    except Exception: mj = {}
    icone = ims.pop('icone', None)                                       # desenho só da estante, quando o objeto é escuro ou fino demais
    for v, im in ims.items():
        b = caixa(im); W = im.width; lado = max(b[2] - b[0], b[3] - b[1]) * 1.04; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; x0, y0 = cx - lado / 2, cy - lado / 2
        g = im.crop((round(x0), round(y0), round(x0 + lado), round(y0 + lado))).resize((1024, 1024), Image.LANCZOS); salva(g, f'{o}_{v}', 82)
        k = {'caixa': [round((b[0] - x0) / lado, 3), round((b[1] - y0) / lado, 3), round((b[2] - x0) / lado, 3), round((b[3] - y0) / lado, 3)], 'pontos': {m: [round((p[0] * W - x0) / lado, 3), round((p[1] * W - y0) / lado, 3)] for m, p in mj.get(v, {}).items()}}
        marcas[f'{o}_{v}'] = k
        if v == 'frente':
            if icone: im = icone; b = caixa(im)
            c = im.crop(b); w, h = cw * 160, ch * 160; esc = min((w - 16) / c.width, (h - 16) / c.height); c = c.resize((round(c.width * esc), round(c.height * esc)), Image.LANCZOS); t = Image.new('RGBA', (w, h)); t.paste(c, ((w - c.width) // 2, (h - c.height) // 2)); salva(t, 'est_' + o, 86)
json.dump(marcas, open(A + '/../src/dados/marcas.json', 'w'), indent=0)
for f in glob.glob(R + 'sala*.png'): n = os.path.basename(f)[:-4]; salva(Image.open(f).convert('RGBA' if not n.endswith('fundo') else 'RGB'), n, 84)
for n in ('trem', 'estante', 'carrinho', 'carimbo', 'lupa', 'etiqueta', 'bilhete', 'carta', 'placa', 'moeda', 'interruptor'):
    if os.path.exists(R + n + '.png'):
        im = Image.open(R + n + '.png').convert('RGBA')
        if n not in ('estante', 'trem', 'lupa', 'carrinho', 'carimbo'): im = im.crop(caixa(im))
        salva(im, n, 84)
if os.path.exists(R + 'lanterna.png'):       # 256 px, com o halo da chama por trás
    im = Image.open(R + 'lanterna.png').convert('RGBA'); c = im.crop(caixa(im)); k = 232 / max(c.size); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS); t = Image.new('RGBA', (256, 256)); y, x = np.mgrid[0:256, 0:256]; d = np.hypot(x - 128, y - 142) / 112
    h = np.zeros((256, 256, 4), np.uint8); h[..., :3] = (255, 158, 58); h[..., 3] = (np.clip(1 - d, 0, 1) ** 2 * 120).astype(np.uint8); t = Image.fromarray(h, 'RGBA'); t.alpha_composite(c, ((256 - c.width) // 2, (256 - c.height) // 2)); salva(t, 'lanterna', 84)
for f in glob.glob(R + 'final_*.png'):       # cartões de final: o terço de baixo escurece para o texto
    n = os.path.basename(f)[:-4]; W, H = (1600, 900) if n.endswith('_h') else (900, 1200); v = np.asarray(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32); y = np.linspace(0, 1, H)[:, None, None]; e = np.clip((y - .56) / .20, 0, 1); e = e * e * (3 - 2 * e); v = v * (1 - .62 * e) + np.array((8, 14, 18)) * .30 * e; im = Image.fromarray(v.clip(0, 255).astype(np.uint8))
    for q in (88, 84, 80, 76, 72, 66, 60, 52):
        im.save(P + n + '.webp', quality=q, method=6)
        if os.path.getsize(P + n + '.webp') < 158e3: break
pessoas()
print('total MB', round(sum(os.path.getsize(f) for f in glob.glob(P + '*')) / 1e6, 2), len(marcas))

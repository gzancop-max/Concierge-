"""Cola provas (render/prova_*.png) no cenário, no tamanho do jogo. Uso: python3 prova.py saida.jpg nome1 nome2 ..."""
import sys; from PIL import Image
R = 'render/'; out, ns = sys.argv[1], sys.argv[2:]; ims = []
for n in ns:
    b = Image.open(R + 'salah_fundo.png').convert('RGBA')
    for k in ('salah_plat', 0, 'salah_parede', 'salah_balcao'):
        if k: b.alpha_composite(Image.open(R + k + '.png').convert('RGBA'))
        else: a = Image.open(R + n + '.png').convert('RGBA'); h = 860; a = a.resize((round(a.width * h / a.height), h), Image.LANCZOS); b.alpha_composite(a, (490 - a.width // 2, 985 - h))
    ims.append(b.crop((200, 60, 1000, 960)))
w = 800 if len(ims) < 3 else 500; ims = [i.resize((w, w * 9 // 8), Image.LANCZOS) for i in ims]; c = min(4, len(ims)); f = Image.new('RGB', (c * w, ((len(ims) - 1) // c + 1) * w * 9 // 8))
for i, x in enumerate(ims): f.paste(x.convert('RGB'), (i % c * w, i // c * w * 9 // 8))
f.save(out, quality=90)

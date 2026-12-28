"""O vulto da 6ª noite: a média do contorno de todo mundo, borrada. Igual para todos, não entrega quem é."""
import json, glob, os
import numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); L, H = 880, 1120
A = json.load(open(R + '/src/dados/pessoas-arte.json')); soma = np.zeros((H, L)); n = 0
for q, d in A.items():
    f = Image.open(f'{R}/public/arte/pes_{q}.webp').convert('RGBA'); c = Image.new('L', (L, H))
    for k in ('corpo', 'neutro'):
        x, y, w, h, ox, oy = d['q'][k]; a = f.crop((x, y, x + w, y + h)).split()[3]; c.paste(255, (ox, oy), a)
    soma += np.asarray(c) / 255; n += 1
a = Image.fromarray((np.clip((soma / n - .30) / .4, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(20))
a = np.asarray(a).astype(float); yy = np.linspace(0, 1, H)[:, None]; v = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(26))).astype(float)
borda = np.clip((a - v) / 60, 0, 1); im = np.zeros((H, L, 4), np.uint8)
im[..., 0] = 30 + 62 * borda; im[..., 1] = 46 + 92 * borda; im[..., 2] = 70 + 112 * borda; im[..., 3] = a * .96
Image.fromarray(im, 'RGBA').resize((L // 2, H // 2), Image.LANCZOS).save(R + '/public/arte/vulto.webp', quality=82, method=6)

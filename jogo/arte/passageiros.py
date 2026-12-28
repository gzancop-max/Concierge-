"""Silhuetas dos passageiros nas janelas do trem, tiradas dos próprios bonecos do balcão (o contorno de cada um, virado de lado).
Uso: python3 passageiros.py   ->  passageiros.json: {nome: [contornos]}, em fração da janela (x e y de -.5 a .5). Quem usa: cena.py (trem_corpo)."""
from personagens import *
from skimage.measure import find_contours, approximate_polygon
from PIL import Image, ImageDraw, ImageFilter
LJ, AJ = 720, 680                                   # a janela, em px (a do trem mede .72 x .68)
# nome: (boneco, giro em graus, altura da figura na janela, alto da figura (0 = topo), x do meio)
QUEM = {'chapeu': ('otacilio', 38, .76, .20, .54), 'perfil': ('iris', 50, .76, .12, .47), 'crianca': ('celina', -22, .70, .34, .50), 'lendo': ('ademar', 74, .76, .21, .31), 'turbante': ('ruth', -48, .76, .17, .52)}
def mascara(n, giro, alt, topo, meio):
    E = {**NEUTRO, **FICHA[n][1]['neutro']}; nc, nr, g, P = montar(n, E); v = bpy.data.objects.new('vira', None); bpy.context.scene.collection.objects.link(v)
    for o in list(bpy.context.scene.objects):
        if o.parent is None and o.type not in ('LIGHT', 'CAMERA') and o is not v: o.parent = v
    v.rotation_euler = (0, 0, math.radians(giro)); config(W, H, 4, .5); S = bpy.context.scene; S.render.resolution_percentage = 60; S.cycles.use_denoising = False; render('passageiro')
    a = Image.open(os.path.join(SAIDA, 'passageiro.png')).split()[3]; b = a.point(lambda k: 255 if k > 120 else 0).getbbox(); k = alt * AJ / (a.height * .62)
    f = a.crop((0, b[1], a.width, a.height)); f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS); m = Image.new('L', (LJ, AJ)); m.paste(f, (round(meio * LJ - f.width / 2), round(topo * AJ))); return m
def jornal(m):
    """Jornal aberto diante do rosto, a mão que o segura e o braço."""
    d = ImageDraw.Draw(m); d.polygon([(418, 268), (560, 236), (572, 250), (600, 246), (640, 560), (610, 566), (598, 584), (456, 610)], fill=255); d.line([(250, 640), (400, 640), (452, 520)], fill=255, width=74, joint='curve'); d.ellipse((400, 440, 480, 530), fill=255); return m
if __name__ == '__main__':
    r = {}; prova = Image.new('L', (len(QUEM) * (LJ + 20), AJ), 255)
    for i, (k, a) in enumerate(QUEM.items()):
        m = mascara(*a); m = jornal(m) if k == 'lendo' else m; m = m.filter(ImageFilter.GaussianBlur(2.5)); v = np.pad(np.array(m) / 255., 1); r[k] = []
        for c in find_contours(v, .5):
            c = approximate_polygon(c, 1.6)
            if len(c) > 5 and np.ptp(c[:, 0]) * np.ptp(c[:, 1]) > 900: r[k].append([[round(float((x - 1) / LJ - .5), 4), round(float(.5 - (y - 1) / AJ), 4)] for y, x in c[:-1]])
        prova.paste(0, (i * (LJ + 20), 0), m); print(k, [len(c) for c in r[k]])
    json.dump(r, open(os.path.join(AQUI, 'passageiros.json'), 'w'), separators=(',', ':')); prova.resize((prova.width // 2, AJ // 2)).save(os.path.join(SAIDA, 'passageiros.png'))

"""Escultura por campos de distância (numpy + marching cubes): formas orgânicas fundidas, com cor pintada por vértice.
Tudo é original e feito por fórmula: nenhum modelo, foto ou textura de terceiros."""
import numpy as np
from skimage.measure import marching_cubes
from base import *
PI = math.pi; F = np.float32
def V(*a): return np.array(a, dtype=F)

# ---------- primitivas: p = (x, y, z), cada um uma matriz ----------
def elip(p, c, r):
    x, y, z = ((p[i] - c[i]) / r[i] for i in range(3)); k0 = np.sqrt(x * x + y * y + z * z); x, y, z = x / r[0], y / r[1], z / r[2]; return k0 * (k0 - 1) / np.maximum(np.sqrt(x * x + y * y + z * z), 1e-5)
def esfera(p, c, r): return np.sqrt((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2) - r
def caps(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = [b[i] - a[i] for i in range(3)]; L = max(1e-9, sum(k * k for k in ab)); t = np.clip(sum((p[i] - a[i]) * ab[i] for i in range(3)) / L, 0, 1)
    return np.sqrt(sum((p[i] - a[i] - ab[i] * t) ** 2 for i in range(3))) - (ra + (rb - ra) * t)
def fio(p, pts, rs, k=0):
    """Corrente de cápsulas; rs = raio ou lista."""
    if not hasattr(rs, '__len__'): rs = [rs] * len(pts)
    d = None
    for i in range(len(pts) - 1): e = caps(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else (np.minimum(d, e) if not k else uni(d, e, k))
    return d
def caixa(p, c, h, r=.03): q = [np.abs(p[i] - c[i]) - (h[i] - r) for i in range(3)]; return np.sqrt(sum(np.maximum(k, 0) ** 2 for k in q)) + np.minimum(np.maximum(q[0], np.maximum(q[1], q[2])), 0) - r
def uni(a, b, k=.05): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def tira(a, b, k=.05): return -uni(-a, b, k)
def corta(a, b, k=.02): return -uni(-a, -b, k)
def gira(p, c, rx=0, ry=0, rz=0):
    """Coordenadas de p num sistema girado em torno de c (para inclinar peças)."""
    x, y, z = (p[i] - c[i] for i in range(3))
    if rz: x, y = x * math.cos(rz) + y * math.sin(rz), -x * math.sin(rz) + y * math.cos(rz)
    if ry: x, z = x * math.cos(ry) - z * math.sin(ry), x * math.sin(ry) + z * math.cos(ry)
    if rx: y, z = y * math.cos(rx) + z * math.sin(rx), -y * math.sin(rx) + z * math.cos(rx)
    return (x, y, z)
def bez(a, b, c, n=9): return [tuple(a[i] * (1 - t) ** 2 + 2 * b[i] * t * (1 - t) + c[i] * t * t for i in range(3)) for t in [k / (n - 1) for k in range(n)]]

def ruido(p, f, s=0): # ruído barato e contínuo
    x, y, z = p; return (np.sin(x * f + s + 1.7 * np.sin(z * f * .7 + s)) + np.sin(y * f * 1.1 + 2 * s + 1.3 * np.sin(x * f * .8)) + np.sin(z * f * .9 + 3 * s + 1.5 * np.sin(y * f * .6))) / 3
def suave(d, a, b): t = np.clip((d - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)  # 0 em a, 1 em b

def malha(f, lim, passo, m, cor=None):
    """f(p)->distância; cor(v,n)->(N,3) pinta os vértices. Devolve o objeto."""
    ax = [np.arange(a, b + passo, passo, dtype=F) for a, b in lim]; p = np.meshgrid(*ax, indexing='ij', sparse=False); d = np.asarray(f(p), dtype=F)
    vs, fs, ns, _ = marching_cubes(d, 0, spacing=(passo,) * 3); vs = vs + np.array([a[0] for a in ax]); me = bpy.data.meshes.new('e'); me.from_pydata(vs.tolist(), [], fs.tolist())
    me.polygons.foreach_set('use_smooth', np.ones(len(fs), dtype=bool))
    if cor is not None:
        c = np.clip(cor([vs[:, 0].astype(F), vs[:, 1].astype(F), vs[:, 2].astype(F)]), 0, 1); at = me.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1))], 1).astype(F).ravel())
    me.materials.append(m); o = bpy.data.objects.new('e', me); bpy.context.scene.collection.objects.link(o)
    return o
def pinta(n, base, *camadas):
    """camadas = (máscara 0..1, cor)."""
    c = np.tile(np.array(base, dtype=F), (n, 1))
    for m, k in camadas: m = np.clip(m, 0, 1)[:, None]; c = c * (1 - m) + np.array(k, dtype=F) * m
    return c

def mat_cor(nome, rough=.6, sss=0, sss_cor=(1, .35, .2), grao=.06, bump=.12, escala=60, sheen=0, coat=0, trama=0):
    """Material que usa a cor pintada no vértice, com variação de tom e relevo fino feito à mão."""
    m = bpy.data.materials.new(nome); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; a = n.new('ShaderNodeVertexColor'); a.layer_name = 'cor'; tc = n.new('ShaderNodeTexCoord')
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 7; no.inputs['Detail'].default_value = 6; l.new(tc.outputs['Object'], no.inputs['Vector']); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = 1 - grao * 2; mr.inputs['To Max'].default_value = 1 + grao; l.new(no.outputs[0], mr.inputs[0])
    vm = n.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; l.new(a.outputs[0], vm.inputs[0]); l.new(mr.outputs[0], vm.inputs['Scale']); l.new(vm.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = sss_cor; b.inputs['Subsurface Scale'].default_value = .05
    if sheen: b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .4
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15
    if bump:
        if trama: # tecido: dois fios cruzados
            w = [n.new('ShaderNodeTexWave') for _ in (0, 1)]; w[0].bands_direction = 'X'; w[1].bands_direction = 'Z'
            for k in w: k.inputs['Scale'].default_value = trama; k.inputs['Distortion'].default_value = .6; l.new(tc.outputs['Object'], k.inputs['Vector'])
            h = n.new('ShaderNodeMath'); h.operation = 'ADD'; l.new(w[0].outputs[1], h.inputs[0]); l.new(w[1].outputs[1], h.inputs[1]); alt = h.outputs[0]
        else: h = n.new('ShaderNodeTexNoise'); h.inputs['Scale'].default_value = escala; h.inputs['Detail'].default_value = 3; l.new(tc.outputs['Object'], h.inputs['Vector']); alt = h.outputs[0]
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .012; l.new(alt, bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m
def liso(nome, c, rough=.4, coat=0, emite=0, metal=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Roughness'].default_value = .03
    if emite: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emite
    return m
def calota(c, r, d, ang, m, ang0=0, n=40, an=10):
    """Pedaço de casca esférica virado para d, de ang0 até ang (graus)."""
    d = Vector(d).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); vs, fs = [], []
    for i in range(an + 1):
        a = math.radians(ang0 + (ang - ang0) * i / an)
        for k in range(n): b = 2 * PI * k / n; vs.append(Vector(c) + r * (math.cos(a) * d + math.sin(a) * (math.cos(b) * u + math.sin(b) * w)))
    for i in range(an):
        for k in range(n): fs.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.materials.append(m); o = bpy.data.objects.new('c', me); bpy.context.scene.collection.objects.link(o); return o
def mat_fio(nome, c1, c2, rough=.45):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; i = n.new('ShaderNodeHairInfo'); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (*c1, 1); e[1].color = (*c2, 1); e[0].position = .15; e[1].position = .95
    mx = n.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .55; l.new(i.outputs['Intercept'], mx.inputs[0]); m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .45; l.new(i.outputs['Random'], m2.inputs[0]); l.new(m2.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; return m
def fios(raizes, normais, comp, m, dire=(0, 0, -1), cai=.5, espalha=.35, raio=.0035, curva=.3, seg=6, semente=1, penteia=None, tufo=0):
    """Fios de verdade nascendo em `raizes`. penteia(p) -> direção (N,3) extra."""
    rg = np.random.default_rng(semente); N = len(raizes); r = np.asarray(raizes, float); nn = np.asarray(normais, float); g = np.asarray(dire, float)
    d = nn + rg.normal(0, espalha, (N, 3)) + g * cai * .5
    if penteia is not None: d = d + penteia(r)
    d /= np.linalg.norm(d, axis=1, keepdims=True); L = comp * rg.uniform(.65, 1.15, N) if not hasattr(comp, '__len__') else np.asarray(comp) * rg.uniform(.8, 1.1, N); P = np.zeros((N, seg, 3)); P[:, 0] = r - nn * .004; q = d.copy(); tw = rg.normal(0, curva, (N, 3))
    for k in range(1, seg): P[:, k] = P[:, k - 1] + q * (L / (seg - 1))[:, None]; q = q + g * cai * .28 + tw * .30; q /= np.linalg.norm(q, axis=1, keepdims=True)
    if tufo: # pontas se juntam em mechas
        guia = rg.integers(0, N, max(4, N // 45)); from_ = r[guia]; from scipy.spatial import cKDTree; _, j = cKDTree(from_).query(r); g2 = guia[j]
        for k in range(1, seg): w = tufo * (k / (seg - 1)) ** 1.3; P[:, k] = P[:, k] * (1 - w) + P[g2, k] * w
    c = bpy.data.hair_curves.new('h'); c.add_curves([seg] * N); c.attributes['position'].data.foreach_set('vector', P.astype(F).ravel()); a = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.tile(raio * np.linspace(1, .12, seg), N).astype(F)); c.materials.append(m); o = bpy.data.objects.new('h', c); bpy.context.scene.collection.objects.link(o); return o
def amostra(o, N, filtro=None, semente=2):
    """N pontos espalhados na malha (pesados pela área), com normais; filtro(p, n) -> máscara."""
    me = o.data; n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); t = np.empty(len(me.polygons) * 3, int); me.polygons.foreach_get('vertices', t); t = t.reshape(-1, 3); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; w = np.cross(b - a, c - a); ar = np.linalg.norm(w, axis=1) + 1e-12; nn = w / ar[:, None]; ce = (a + b + c) / 3
    if filtro is not None: ar = ar * np.clip(filtro(ce, nn), 0, 1)
    rg = np.random.default_rng(semente); i = rg.choice(len(t), N, p=ar / ar.sum()); u = rg.random((N, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]; return a[i] + u[:, :1] * (b[i] - a[i]) + u[:, 1:] * (c[i] - a[i]), nn[i]

def pluma(pts, larg, m, m_eixo, n=60, raio=.0028, vira=(0, -1, 0)):
    """Pena: eixo + barbas de cada lado."""
    pts = np.array(pts, float); k = len(pts); t = np.linspace(0, 1, 420); i = np.minimum((t * (k - 1)).astype(int), k - 2); f = (t * (k - 1) - i)[:, None]; r = pts[i] * (1 - f) + pts[i + 1] * f; tg = pts[i + 1] - pts[i]; tg /= np.linalg.norm(tg, axis=1, keepdims=True); lado = np.cross(tg, np.array(vira, float)); lado /= np.linalg.norm(lado, axis=1, keepdims=True); L = larg * np.sin(np.pi * np.clip(t, .02, .985) ** .62) ** .7 + .01
    for s in (-1, 1):
        for q in range(3): d = lado * s + tg * .85 + np.array(vira) * (.10 * (q - 1)); fios(r, d, L, m, dire=(0, 0, -1), cai=.22, espalha=.035, raio=raio, curva=.02, seg=7, semente=q + 5 * s + 9)
    tubo([tuple(p) for p in pts[::3]], .008, m_eixo, raios=[1 - .8 * j / len(pts[::3]) for j in range(len(pts[::3]))])

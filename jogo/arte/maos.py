"""Mãos das pessoas do balcão: UMA mão esculpida por fórmula (palma, 4 dedos, polegar, unhas, dobras), com pose, grossura,
idade e unha em números; a manga, o punho e os enfeites vêm da ficha de cada pessoa.
Uso: python3 maos.py [pessoa ...] [--rapido] [--so=repouso,aberta,aponta]   ->  render/mao_<pessoa>_<pose>.png + render/mao_<pessoa>.json
Depois: python3 preparar.py maos   ->  public/arte/mao_<pessoa>.webp + src/dados/maos-arte.json

COMO POSICIONAR (maos-arte.json: {pessoa: {pose: [x, y, w, h, ancoraX, ancoraY]}}, tudo em px da folha; âncora contada do canto do recorte)
 - Mesma escala do quadro do corpo (880 x 1120): 1 px da folha = 1 px do quadro. Use a MESMA escala do corpo (alt / 1120 * altura).
 - A âncora é o ponto da QUINA DE TRÁS do balcão (onde a manga some) na linha do meio do corpo. As três poses têm a mesma âncora
   no mundo: trocar de pose não exige mexer na posição.
 - Ponha a âncora em x = meio do corpo (440 do quadro) e y = quina de trás do balcão na tela. Desenhe DEPOIS do balcão (as mãos ficam
   em cima do tampo; o que está acima da âncora cobre o corpo, o que está abaixo fica sobre a madeira).
 - Quem posiciona é src/tela/gente.ts (vestir): a quina de trás cai em ~895 do quadro do corpo, isto é, y 812 da sala deitada e 810 da sala em pé;
   os ombros passam só uns 100 px acima dela, por isso o braço de aberta desce de lado e dobra em cima do tampo.
 - A sombra de contato já vem no desenho (preto com alfa). repouso e aberta = as duas mãos; aponta = uma mão só, no lugar das duas.
 - aberta: a mão da esquerda da imagem repousa como em repouso; a da direita vem do ombro, com o cotovelo no balcão e a palma para cima. aponta: braço que cruza por cima do balcão, indicador para a direita da imagem."""
import sys
import personagens as PG
from personagens import *
QW, QH, PX = 1040, 620, 400        # quadro das mãos e px por unidade (o mesmo do corpo)
INC = math.radians(25)             # a câmera olha o balcão de cima, como no cenário
BORDA = -.30                       # y da quina de trás do balcão; o tampo é z = 0
Vt = lambda *a: np.array(a, dtype=float)
def nrm(v): return v / np.linalg.norm(v)
def rot(v, eixo, a): e = nrm(eixo); return v * math.cos(a) + np.cross(e, v) * math.sin(a) + e * (e @ v) * (1 - math.cos(a))

# medidas em fração do comprimento da mão (punho -> ponta do médio). local: (lado do polegar, para a ponta, dorso)
NOS = [(.150, .485, .012), (.048, .520, .026), (-.056, .500, .018), (-.148, .445, -.004)]
FAL = [(.205, .130, .092), (.225, .145, .096), (.205, .135, .094), (.155, .098, .084)]
RD = [(.064, .060, .055, .049), (.066, .061, .056, .050), (.063, .058, .053, .047), (.056, .051, .047, .042)]
G = math.radians
POSES = {
    # dedos: (abre, dobra1, dobra2, dobra3) em graus; polegar: pontos locais (raiz, nó, junta, ponta) e para onde olha a unha
    'repouso': dict(dedos=[(9, 14, 30, 16), (1, 12, 34, 18), (-7, 14, 34, 18), (-17, 16, 30, 16)], pol=[(.085, .10, -.035), (.215, .220, -.070), (.315, .330, -.095), (.355, .440, -.115)], unha=(.30, -.1, .93)),
    'aberta': dict(dedos=[(13, 8, 16, 10), (2, 13, 20, 14), (-9, 17, 25, 16), (-22, 20, 28, 18)], pol=[(.085, .10, -.035), (.220, .205, -.065), (.325, .320, -.095), (.372, .435, -.130)], unha=(.35, -.2, .9)),
    'aponta': dict(dedos=[(4, 3, 7, 4), (0, 72, 92, 48), (-3, 76, 94, 50), (-7, 78, 92, 50)], pol=[(.085, .10, -.035), (.205, .225, -.075), (.262, .345, -.080), (.268, .460, -.070)], unha=(.75, .05, .66)),
}
LINHAS = (bez((.145, .39, 0), (.0, .36, 0), (.025, .09, 0), 9), bez((.16, .37, 0), (.0, .36, 0), (-.13, .22, 0), 9), bez((-.175, .37, 0), (-.03, .33, 0), (.06, .45, 0), 9))   # vida, cabeça, coração
class Mao:
    """Esqueleto no mundo. W = punho, d = direção dos dedos, u = dorso, lado = +1 / -1 (qual mão)."""
    def __init__(s, W, d, u, pose, L, gross=1, esguia=1, lado=1, abre=1, var=0):
        s.L = L; s.g = gross; s.d = nrm(d); s.u = nrm(u - s.d * (u @ s.d)); s.t = np.cross(s.d, s.u) * lado; s.W = np.array(W, float); s.lado = lado; P = POSES[pose]; s.pose = pose; s.dedos = []; rg = np.random.default_rng(int(7 + lado * 3 + var))
        for i, (n, f, r, a) in enumerate(zip(NOS, FAL, RD, P['dedos'])):
            j = rg.uniform(-2.5, 2.5, 3) if pose != 'aponta' else np.zeros(3); d0 = rot(s.d, s.u, -G(a[0] * abre) * lado * s.sinal()); eixo = np.cross(d0, s.u); p = [s.loc(n)]; dors = []; ang = 0
            for k in range(3): ang += G(a[k + 1] + j[k]); dd = rot(d0, eixo, -ang); p.append(p[-1] + dd * f[k] * L * esguia); dors.append(rot(s.u, eixo, -ang))
            s.dedos.append((p, [q * L * gross for q in r], dors))
        pp = [s.loc(q) for q in P['pol']]; nu = P['unha']; du = nrm(s.t * nu[0] + s.d * nu[1] + s.u * nu[2]); s.pol = (pp, [q * L * gross for q in (.082, .066, .057, .047)], [du] * 3)
    def sinal(s): return 1
    def loc(s, q): return s.W + (s.t * q[0] * (.5 + .5 * s.g) + s.d * q[1] + s.u * q[2]) * s.L
    def baixo(s): return min((p[2] - r) for D in s.dedos + [s.pol] for p, r in zip(D[0], D[1]))
    def desce(s, z=0, quanto=None):
        k = Vt(0, 0, z - s.baixo() if quanto is None else quanto); s.W = s.W + k
        s.dedos = [([p + k for p in D[0]], *D[1:]) for D in s.dedos]; s.pol = ([p + k for p in s.pol[0]], *s.pol[1:]); return s

def esculpe(M, c, m, idade=0, unha=None, palma=None, luva=False, manchas=0, sujo=None, passo=.0062, pele_=None):
    L = M.L; g = M.g
    def Q(p): v = [p[i] - M.W[i] for i in range(3)]; return [sum(v[i] * F(e[i]) for i in range(3)) / L for e in (M.t, M.d, M.u)]
    lt = .5 + .5 * g
    def unhas():
        for i, (p, r, do) in enumerate(M.dedos + [M.pol]):
            a, b = p[-2], p[-1]; e = nrm(b - a); n = nrm(do[-1] - e * (do[-1] @ e)); w = np.cross(e, n); rr = r[-1]; yield i, b, e, n, w, rr
    U = list(unhas())
    lon = (unha or {}).get('longa', 0)
    def contorno(p, U_, f=1):                                                      # 1 = borda da unha, visto de cima
        _, o, e, n, w, r = U_; v = [p[i] - o[i] for i in range(3)]; a, b, h = (sum(v[i] * F(k[i]) for i in range(3)) for k in (w, e, n)); b = b + r * .12 - lon * r * .35
        return (np.abs(a / (.80 * r * f)) ** 2.6 + np.abs(b / ((.92 + lon * .35) * r * f)) ** 2.6) ** (1 / 2.6), h, b / r
    def lamina(p, U_): # casca que acompanha o dedo
        i, o, e, n, w, r = U_; P = (M.dedos + [M.pol])[i]; q, h, _ = contorno(p, U_); sup = caps(p, P[0][-2], P[0][-1] + e * r * lon * .8, P[1][-2], r * (1 - .1 * lon)); return np.maximum(np.maximum(np.abs(sup - .0045 * L) - .0065 * L, (q - 1) * r * .8), -h + r * .10)
    def corpo(p):
        q = Q(p); d = None
        for i, n in enumerate(NOS): e = caps(q, (n[0] * .55 * lt, .02, -.004), (n[0] * lt, n[1], n[2] - .012), .070 * g, (.062 - .004 * (i == 3)) * g); d = e if d is None else uni(d, e, .05)
        d = uni(d, elip(q, (.085 * lt, .20, -.045), (.082 * g, .165, .066 * g)), .06); d = uni(d, elip(q, (-.115 * lt, .21, -.040), (.066 * g, .165, .060 * g)), .06)
        k = np.sqrt(q[0] ** 2 + (q[2] / .74) ** 2 + np.maximum(0, q[1] - .05) ** 2 * .7) - (.112 + .020 * np.clip(-q[1], 0, 1)) * g; d = uni(d, k * .85, .12)
        d = tira(d, elip(q, (-.01, .30, -.125), (.075, .15, .055)), .06)            # côncavo da palma
        if not luva:                                                               # tendões (relevo) e sulcos entre eles, só no dorso
            iv = max(.30, idade) if idade >= 0 else .05; jan = suave(q[1], .02, .20) * suave(-q[1], -.50, -.40) * suave(q[2], .005, .035); lq = .35 + .65 * np.clip(q[1] / .5, 0, 1)
            for n in NOS: d = d - .010 * iv * jan * np.exp(-((q[0] - n[0] * lt * lq) / .015) ** 2)
            for i in range(3): d = d + .009 * iv * jan * np.exp(-((q[0] - (NOS[i][0] + NOS[i + 1][0]) / 2 * lt * lq) / .022) ** 2) * suave(q[1], .12, .34)
            for ln in LINHAS: d = d + .0045 * np.exp(-(fio((q[0], q[1], 0 * q[0]), [(*k[:2], 0) for k in ln], 0) / .008) ** 2) * suave(-q[2], .005, .04)
        d = d * L
        for i, (P, R, do) in enumerate(M.dedos):
            f = fio(p, [P[0] - (P[1] - P[0]) * .12] + P[1:], [R[0] * 1.04] + R[1:], .012 * L); e3 = nrm(P[3] - P[2])
            for j in (1, 2): f = uni(f, esfera(p, P[j] + do[j - 1] * R[j] * .10, R[j] * (.95 + .10 * idade - .10 * luva)), .03 * L)  # juntas
            f = uni(f, esfera(p, P[3] - do[2] * R[3] * .16 - e3 * R[3] * .25, R[3] * 1.00), .03 * L)                       # polpa
            if not luva:
                for j in (1, 2):                                                   # dobras no dorso das juntas
                    e = nrm(P[j + 1] - P[j - 1]); n = do[j - 1]; w = np.cross(e, n); o = P[j] + n * R[j] * 1.17
                    for q_ in ((-.22, .22) if j == 1 else (0,)): a_ = o + e * R[j] * q_; f = tira(f, fio(p, [a_ - w * R[j] * .62 - n * R[j] * .22, a_, a_ + w * R[j] * .62 - n * R[j] * .22], .0035 * L * (1 + .8 * idade)), .010 * L)
            f = uni(f, esfera(p, P[0] + M.u * R[0] * (.10 + .12 * idade), R[0] * .98), .05 * L); d_ = f if i == 0 else uni(d_, f, .006 * L)  # nó do dedo
        P, R, do = M.pol; f = fio(p, P, R, .02 * L); f = uni(f, esfera(p, P[2], R[2] * 1.05), .02 * L); d = uni(d, d_, .032 * L); d = uni(d, f, .045 * L if M.pose != 'aponta' else .02 * L)
        if not luva:
            for u_ in U: c_, h, _ = contorno(p, u_); d = d + (h > 0) * .0045 * L * np.exp(-((c_ - 1.06) / .10) ** 2) * (np.sqrt(sum((p[i] - u_[1][i]) ** 2 for i in range(3))) < u_[5] * 2.2)
        else: # luva: três costuras no dorso e pregas do couro
            q = Q(p); dz = suave(q[2], .01, .04)
            for i in range(3): x0 = (NOS[i][0] * .5 + NOS[i + 1][0] * .5) * lt * (.45 + 1.0 * np.clip(q[1], 0, .5)); d = d - .0055 * L * dz * np.exp(-((q[0] - x0) / .010) ** 2) * suave(q[1], .16, .20) * suave(-q[1], -.42, -.38)
            d = d + .0040 * L * np.sin(q[1] * 95 + 5 * np.sin(q[0] * 9)) * np.exp(-((q[1] - .02) / .07) ** 2) + .0020 * L * ruido(p, 34)
        return d
    c = tuple(k * f for k, f in zip(c, (.80, .76, .74))) if not luva else c        # a luz de cima clareia a mão: compensa para casar com o rosto
    if palma is None: lum = sum(c) / 3; palma = tuple(k * (1 - min(1, .24 / max(.05, lum)) * .55) + v * min(1, .24 / max(.05, lum)) * .55 for k, v in zip(c, (.52, .27, .18))) if lum < .24 else tuple(k * f for k, f in zip(c, (1.10, .98, .94)))
    ver = (c[0] * 1.10 + .05, c[1] * .72, c[2] * .66)
    def cor(v):
        n = len(v[0]); q = Q(v); X = np.stack(v, 1).astype(float); ca = []
        if luva: return pinta(n, c, (.4 * (ruido(v, 14) * .5 + .5), tuple(k * .6 for k in c)))
        # lado da palma: pelo osso mais próximo
        melhor = np.full(n, 9.); pal = suave(-q[2], .012, .060).astype(float); bones = [(P[j], P[j + 1], R[j], do[j]) for P, R, do in M.dedos for j in range(3)]
        base_ = (q[1] < .43); 
        for a, b, r, do in bones:
            ab = b - a; t = np.clip(((X - a) @ ab) / (ab @ ab), 0, 1); w = X - a - t[:, None] * ab; dist = np.linalg.norm(w, axis=1) - r; k = suave(-(w @ do) / r, .15, .75); mk = (dist < melhor) & (dist < .02) & ~base_; pal = np.where(mk, k, pal); melhor = np.where(dist < melhor, dist, melhor)
        a, b = M.pol[0][1], M.pol[0][3]; ab = b - a; t = np.clip(((X - a) @ ab) / (ab @ ab), 0, 1); w = X - a - t[:, None] * ab; mk = np.linalg.norm(w, axis=1) < M.pol[1][1] * 1.25; pal = np.where(mk & (t > .1), suave(-(w @ M.pol[2][0]) / M.pol[1][1], .1, .7), pal)
        ca.append((pal, palma)); ca.append((.30 * (ruido(v, 12) * .5 + .5), tuple(k * .85 for k in c)))
        for P, R, do in M.dedos + [M.pol]:
            for j in ((0, 1, 2) if P is not M.pol[0] else (2,)): dd = np.linalg.norm(X - P[j] - do[max(0, j - 1)] * R[j] * .8, axis=1); ca.append((.38 * (1 - suave(dd, R[j] * .3, R[j] * 1.25)), ver))      # nós corados
            dd = np.linalg.norm(X - P[3], axis=1); ca.append((.45 * (1 - suave(dd, R[3] * .5, R[3] * 1.9)), ver))
        # linhas da palma e das juntas de dentro
        esc = tuple(k * .50 for k in c)
        for ln in LINHAS: ca.append((.48 * np.exp(-(fio((q[0], q[1], 0 * q[0]), [(*k[:2], 0) for k in ln], 0) / .0085) ** 2) * (q[2] < -.01) * pal, esc))
        for P, R, do in M.dedos:
            for j in (0, 1, 2):
                e = nrm(P[j + 1] - (P[j - 1] if j else P[0] - (P[1] - P[0]))); o = P[j] + (e * R[0] * .55 if j == 0 else 0); w = X - o; ca.append((.45 * (1 - suave(np.abs(w @ e), .002, .0075)) * (np.linalg.norm(w, axis=1) < R[j] * 1.35) * pal, esc))
        if idade > 0: ca.append((.28 * idade * (1 - suave(np.min([np.abs(q[0] - (NOS[i][0] + NOS[i + 1][0]) / 2 * lt * (.4 + 1.2 * q[1])) for i in range(3)], 0), .004, .016)) * suave(q[1], .08, .16) * (1 - suave(q[1], .38, .46)) * (q[2] > .02), tuple(k * f for k, f in zip(c, (.62, .72, .90)))))
        if manchas:
            rg = np.random.default_rng(5)
            for _ in range(int(16 * manchas)): fx, fy, r = rg.uniform(-.17, .16), rg.uniform(.05, .5), rg.uniform(.007, .017); ca.append((.55 * (1 - suave(np.sqrt((q[0] - fx) ** 2 + (q[1] - fy) ** 2), r * .5, r)) * (q[2] > .02), tuple(k * .55 for k in c)))
        if sujo: # tinta, verniz, graxa nas pontas
            for P, R, do in M.dedos[:3] + [M.pol]: dd = np.linalg.norm(X - P[3], axis=1); ca.append((sujo[1] * (1 - suave(dd, R[3] * .6, R[3] * 2.4)) * suave(ruido(v, 38), -.35, .15), sujo[0]))
        for u_ in U: c_, h, _ = contorno(v, u_); ca.append((.45 * np.exp(-((c_ - 1.07) / .13) ** 2) * (h > 0) * (np.linalg.norm(X - u_[1], axis=1) < u_[5] * 2.2), esc))
        return pinta(n, c, *ca)
    pts = np.array([p for D in M.dedos + [M.pol] for p in D[0]] + [M.W, M.W - M.d * .30 * L]); mn, mx = pts.min(0) - .13 * L * g - .01, pts.max(0) + .13 * L * g + .01
    def f(p): return np.maximum(corpo(p), -(sum((p[i] - M.W[i]) * M.d[i] for i in range(3)) + .30 * L))
    o = malha(f, tuple(zip(mn, mx)), passo, m, cor)
    if not luva:
        uh = unha or {}; uc = uh.get('cor') or tuple(min(.70, a * .72 + b) for a, b in zip(c, (.17, .095, .07))); pb = uh.get('ponta') or (tuple(min(.8, k * .55 + w) for k, w in zip(uc, (.30, .27, .22))) if not uh.get('suja') else (.13, .08, .05)); mu = mat_cor('unha', .22 if uh.get('cor') else .38, coat=.8 if uh.get('cor') else .15, bump=0, grao=.03)
        def cu(v, u_): _, _, b = contorno(v, u_); return pinta(len(b), uc, *([] if uh.get('cor') else [(suave(b, .58, .68) * .8, pb), (.5 * (1 - suave(b, -.85, -.62)), tuple(min(1, k * 1.25 + .05) for k in uc))]))
        for u_ in U: q = u_[1]; h = u_[5] * (1.5 + lon); malha(lambda p, u_=u_: lamina(p, u_), tuple((k - h, k + h) for k in q), .0036 if RAPIDO else .0022, mu, lambda v, u_=u_: cu(v, u_))
    return o

def manga(pts, rs, m, cor, abre=.022, dobras=1, boca=0, passo=.0085, sem=0, plano=True, boca_r=2.2):
    """Tubo de pano ao longo de pts (o primeiro ponto é a boca). cor(s, a, v): s = distância da boca, a = ângulo em volta."""
    pts = [np.array(p, float) for p in pts]; c = [tuple(q) for q in np.array(bezN(pts, 26))]; A = np.array(c); seg = np.linalg.norm(np.diff(A, axis=0), axis=1); S_ = np.concatenate([[0], np.cumsum(seg)]); R_ = np.interp(S_ / S_[-1], np.linspace(0, 1, len(rs)), rs); e0 = nrm(A[1] - A[0]); from scipy.spatial import cKDTree
    fino = np.array([np.interp(np.linspace(0, S_[-1], 400), S_, A[:, i]) for i in range(3)]).T; tr = cKDTree(fino)
    def param(v): _, j = tr.query(np.stack(v, 1)); s = j / 399 * S_[-1]; w = np.stack(v, 1) - fino[j]; tg = np.gradient(fino, axis=0)[j]; tg /= np.linalg.norm(tg, axis=1, keepdims=True); up = np.array([0, 0, 1.]) - tg * tg[:, 2:3]; up /= np.linalg.norm(up, axis=1, keepdims=True) + 1e-6; la = np.cross(tg, up); return s, np.arctan2((w * la).sum(1), (w * up).sum(1))
    def f(p):
        d = None
        for i in range(len(c) - 1):
            e = caps(p, c[i], c[i + 1], R_[i], R_[i + 1]); d = e if d is None else np.minimum(d, e)
        h = sum((p[i] - A[0][i]) * e0[i] for i in range(3)); perto = np.sqrt(sum((p[i] - A[0][i]) ** 2 for i in range(3))) < R_[0] * boca_r
        rg = np.random.default_rng(3 + sem)
        for k in range(int(6 * dobras)): # vincos atravessados, mais juntos perto da boca e do cotovelo
            i = int(np.clip((k + .7) / 6 * 24 + rg.uniform(-1, 1), 2, 24)); t_ = nrm(A[min(i + 1, 25)] - A[i - 1]); w = nrm(np.cross(t_, Vt(0, 0, 1))); n = np.cross(w, t_); a0 = rg.uniform(-1.3, 1.0); arco = [A[i] + t_ * (rg.uniform(-.02, .02) + .05 * math.sin(3 * x)) + (w * math.sin(a0 + x) + n * math.cos(a0 + x)) * R_[i] * 1.01 for x in np.linspace(-.6, .8, 6)]; d = tira(d, fio(p, arco, .011), .045)
        d = d + .006 * ruido(p, 9, sem); d = np.where(perto, np.maximum(d, -h - .006 * np.sin(np.arctan2(p[0] - A[0][0], p[2] - A[0][2]) * 3)), d)
        kf = max(2, int(np.searchsorted(S_, .11))); inn = fio(p, [A[0] - e0 * .05] + list(A[:kf + 1]), [R_[0] - abre] * 2 + list(R_[0] - abre * np.linspace(1, 2.4, kf))); d = tira(d, inn, .006)
        if boca: d = np.where(perto, uni(d, np.abs(np.sqrt((np.sqrt(np.maximum(0, sum((p[i] - A[0][i]) ** 2 for i in range(3)) - h * h)) - R_[0]) ** 2 + (h - boca) ** 2)) - .016, .012), d)
        return np.maximum(d, np.where(p[1] < BORDA, -(p[2] - .004), -9)) if plano else d
    mn, mx = A.min(0) - max(rs) - .05, A.max(0) + max(rs) + .05
    return malha(f, tuple(zip(mn, mx)), passo, m, lambda v: cor(*param(v), v)), A, e0
def bezN(pts, n):
    """Curva suave que passa pelos pontos (Catmull-Rom)."""
    P = [2 * pts[0] - pts[1]] + list(pts) + [2 * pts[-1] - pts[-2]]; o = []
    for t in np.linspace(0, len(pts) - 1 - 1e-6, n): i = int(t); f = t - i; a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]; o.append(.5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return o
def pano(c, est=None, tiras=(), barra=None):
    """cor da manga; est = estampa das roupas (v, b); tiras = [(s0, s1, cor)]; barra = (largura, cor)."""
    def f(s, a, v):
        b = pinta(len(s), c, (.45 * (ruido(v, 7) * .5 + .5), tuple(k * .7 for k in c)))
        if est: b = est((a * .17, np.full_like(s, -9), s), b)
        for s0, s1, k in tiras: w = (suave(s, s0 - .003, s0 + .003) * suave(-s, -s1 - .003, -s1 + .003))[:, None]; b = b * (1 - w) + np.array(k, F) * w
        return b
    return f

# ---------- enfeites (M = mão, b0 = boca da manga, r = raio dela; M.lado +1 = mão esquerda da pessoa)
def vira_(n): return Vector(n).to_track_quat('Z', 'Y').to_euler()
def anel(M, f, tipo='ouro', onde=.42):
    P, R, do = M.dedos[f]; e = nrm(P[1] - P[0]); c = P[0] + (P[1] - P[0]) * onde; r = R[0] * (.99 - onde * .06) + .002; M_ = PG.M(); mt = M_.latao if tipo != 'prata' else M_.cromo; n = do[0]
    toro(tuple(c), r, .0085 if tipo != 'fino' else .006, mt, vira_(e))
    if tipo == 'sinete': esf(tuple(c + n * (r + .003)), .028, mt, (1, 1, .5), vira_(n))
    k = {'pedra': (.02, .10, .30), 'jade': (.01, .28, .16), 'rubi': (.42, .01, .03), 'ambar': (.60, .22, .02)}.get(tipo)
    if k: esf(tuple(c + n * (r + .004)), .036, mt, (1, 1, .45), vira_(n)); esf(tuple(c + n * (r + .013)), .028, liso('gema', k, .08, 1), (1, 1, .7), vira_(n))
def no_pulso(M, s, extra=0): # centro e meia-largura do pulso, s = fração do comprimento para trás do punho
    return M.W - M.d * s * M.L, (.112 + .020 * s) * M.g * M.L + extra
def argola(M, s, r, m, extra=.004): c, w = no_pulso(M, s, extra); o = toro(tuple(c), w, r, m, vira_(M.d)); o.scale = (1, 1, 1); q = Matrix((Vector(M.t), Vector(M.u), Vector(M.d))).transposed(); o.rotation_euler = q.to_euler() if q.determinant() > 0 else Matrix((Vector(-M.t), Vector(M.u), Vector(M.d))).transposed().to_euler(); o.scale = (1.0, .80, 1); return o
def ex_dalva(M, b0, r):
    if M.lado < 0: return
    c, w = no_pulso(M, .05); co = liso('couro', (.085, .03, .015), .5); argola(M, .05, .016, co, .0); M_ = PG.M(); p = c + M.u * (w * .80 + .012); cil(tuple(p), .050, .022, M_.cromo, vira_(M.u)); cil(tuple(p + M.u * .012), .042, .004, liso('mostr', (.80, .76, .66), .4), vira_(M.u))
    for a, l in ((.6, .030), (2.6, .022)): v = M.d * math.cos(a) + M.t * math.sin(a); tubo([tuple(p + M.u * .016), tuple(p + M.u * .016 + v * l)], .0032, M_.escuro)
def ex_otacilio(M, b0, r):
    if M.lado > 0: anel(M, 2, 'ouro', .36); anel(M, 2, 'fino', .56)          # a dele e a dela
def ex_teodoro(M, b0, r):
    if M.lado > 0: anel(M, 3, 'sinete')
    M_ = PG.M(); w = M.t if M.pose != 'aponta' else M.u; p = M.W + M.d * .010 * M.L + (M.u * r * .84 if M.pose != 'aberta' else -M.u * r * .84); esf(tuple(p), .021, M_.latao, (1, 1, .6), vira_(M.u))
def ex_iris(M, b0, r):
    m = mat_fio('pelego', (.055, .026, .013), (.50, .33, .18)); e = M.d; q = Vector(e).to_track_quat('Z', 'Y').to_matrix(); N = 9000; rg = np.random.default_rng(2); a, b = rg.uniform(0, 2 * PI, N), rg.uniform(0, 2 * PI, N); R0, r0 = r * 1.02, .060; u, v = np.array(q.col[0]), np.array(q.col[1]); rad = np.outer(np.cos(a), u) + np.outer(np.sin(a), v)
    c = b0 - e * .035; toro(tuple(c), R0, r0, fibra(rough=.8), vira_(e)).data.materials[0] = liso('fundo', (.10, .055, .03), .9); n = rad * np.cos(b)[:, None] + np.outer(np.sin(b), e); p = c + rad * R0 + n * r0; k = ~((p[:, 2] < .004) & (p[:, 1] < BORDA)); fios(p[k], n[k], .062, m, cai=.6, espalha=.30, raio=.0030, tufo=.5)
    anel(M, 1 if M.lado > 0 else 2, 'jade')
def ex_celina(M, b0, r):
    if M.pose == 'aponta' or M.lado > 0: # curativo no dedo
        P, R, do = M.dedos[0]; a, b = P[1] * .72 + P[2] * .28, P[1] * .18 + P[2] * .82; malha(lambda p: caps(p, a, b, R[1] * 1.05, R[2] * 1.07) - .001 + .02 * (sum((p[i] - ((a + b) / 2)[i]) * nrm(b - a)[i] for i in range(3)) ** 2 > (np.linalg.norm(b - a) * .5) ** 2), tuple((min(a[i], b[i]) - .06, max(a[i], b[i]) + .06) for i in range(3)), .004, tecido('cur', trama=0, bump=.1), cor_lisa((.62, .40, .26)))
def ex_caetano(M, b0, r):
    if M.lado > 0: anel(M, 0, 'ambar')
def ex_celeste(M, b0, r):
    if M.lado > 0: anel(M, 2, 'prata')
def ex_zulmira(M, b0, r):
    rg = np.random.default_rng(1); c, w = no_pulso(M, .10, .010); m = [liso('ct1', (.50, .04, .03), .25, .6), liso('ct2', (.62, .40, .06), .25, .6)]
    if M.lado > 0:
        for k in range(20): a = 2 * PI * k / 20; esf(tuple(c + M.t * math.cos(a) * w + M.u * math.sin(a) * w * .80), .0185, m[k % 2])
def ex_vicente(M, b0, r):
    if M.lado > 0: anel(M, 2, 'fino')
def ex_ruth(M, b0, r):
    M_ = PG.M()
    if M.lado > 0: anel(M, 1, 'rubi'); anel(M, 3, 'ouro')
    else: anel(M, 2, 'ambar')
    for k, e in ((.07, .012), (.115, .016), (.16, .013)): argola(M, k, .0095, M_.latao if k != .115 else liso('esm', (.01, .25, .14), .15, 1), e)
bolinhas = bolas((.55, .50, .40), .098, .025)
# ---------- ficha: L = comprimento; g = grossura; r = raio da boca da manga; recuo = quanto a manga recua do punho; camisa = punho à mostra
BR = (.60, .55, .46)
FM = {
    'dalva': dict(L=.70, g=1.0, r=.140, pano=pano((.62, .59, .52), tiras=[(.075, .083, (.40, .37, .32))]), recuo=.13, capa=(.018, .055, .115), extra=ex_dalva, larg=.52),
    'otacilio': dict(L=.76, g=.92, r=.140, esguia=1.06, idade=1, manchas=1, pano=pano((.050, .052, .058)), camisa=(.42, .39, .33), extra=ex_otacilio, larg=.52),
    'teodoro': dict(L=.74, g=.92, r=.138, esguia=1.05, pano=pano((.42, .25, .06), xadrez(30, (.16, .075, .02), (.44, .06, .03))), fino=.75, camisa=(.62, .56, .46), extra=ex_teodoro, larg=.56),
    'iris': dict(L=.70, g=.90, r=.140, esguia=1.08, luva=(.150, .010, .030), pano=pano((.13, .012, .055)), extra=ex_iris, larg=.52),
    'bento': dict(L=.78, g=1.24, r=.170, idade=.7, manchas=.5, unha=dict(suja=1), pano=pano((.34, .045, .03), xadrez(24, (.05, .045, .05), (.62, .45, .25))), recuo=.20, fino=.75, boca=.032, trama=36, larg=.62),
    'ademar': dict(L=.74, g=.94, r=.135, esguia=1.04, pano=pano((.055, .095, .05), xadrez(52, (.075, .12, .065))), camisa=(.58, .54, .45), trama=30, larg=.53),
    'celina': dict(L=.52, g=1.12, r=.160, esguia=.92, idade=-.6, tec=lambda: tecido('capa', trama=0, bump=.10, escala=24, rough=.32, coat=.4, sheen=0), pano=pano((.62, .33, .025), tiras=[(.050, .057, (.40, .18, .01))]), recuo=-.16, extra=ex_celina, larg=.48, dobras=.8),
    'anselmo': dict(L=.76, g=1.14, r=.155, idade=.4, pano=pano((.022, .048, .095), tiras=[(.075, .10, (.55, .33, .08)), (.115, .14, (.30, .03, .03))]), fino=.7, camisa=(.60, .56, .47), larg=.62),
    'caetano': dict(L=.76, g=.86, r=.140, esguia=1.12, idade=.35, sujo=((.10, .025, .02), .75), tec=lambda: tecido('veludo', trama=0, bump=.12, escala=80, rough=.8, sheen=.30), pano=pano((.105, .036, .125)), camisa=(.50, .45, .36), extra=ex_caetano, larg=.54),
    'celeste': dict(L=.66, g=1.02, r=.185, esguia=.95, idade=1, pano=pano((.020, .018, .022)), camisa=(.66, .63, .55), extra=ex_celeste, larg=.56, abre=.03),
    'zulmira': dict(L=.74, g=1.20, r=.160, idade=.3, pano=pano((.045, .115, .16), bolinhas, tiras=[(0, .035, (.60, .56, .47))]), recuo=.20, fino=.55, extra=ex_zulmira, larg=.62),
    'vicente': dict(L=.76, g=.84, r=.145, esguia=1.05, idade=1.15, manchas=1.3, pano=pano((.030, .040, .062), tiras=[(0, .012, (.12, .12, .13)), (.080, .092, (.38, .24, .08))]), camisa=(.46, .42, .35), extra=ex_vicente, larg=.50),
    'ruth': dict(L=.72, g=1.04, r=.150, esguia=1.05, unha=dict(cor=(.50, .012, .03), longa=.55), trama=60, paete=(.012, .125, .075), pano=pano((.010, .055, .035)), recuo=.24, extra=ex_ruth, larg=.60),
    'nico': dict(L=.58, g=1.02, idade=-.35, r=.135, esguia=1.0, unha=dict(suja=1), pano=pano((.50, .46, .37), lambda v, b: np.where((np.sin(v[0] * 62) > .45)[:, None], np.array((.09, .17, .26), F), b)), recuo=.22, fino=.7, boca=.030, larg=.46),
}

def braco(n, M, cot, meio=None, ombro=None):
    """Mão + manga até o cotovelo (cot), passando por meio. Com ombro, a manga dobra no cotovelo e segue até ele."""
    f = FM[n]; P = {**PADRAO, **(FICHA[n][0] if n in FICHA else {})}; L = M.L; c = f.get('luva') or P['pele']
    m = mat_cor('pele', .60, .10, grao=.05, bump=.10, escala=42) if not f.get('luva') else mat_cor('luva', .72, .0, bump=.22, escala=55, sheen=.12, grao=.10)
    esculpe(M, c, m, f.get('idade', 0), f.get('unha'), luva=bool(f.get('luva')), manchas=f.get('manchas', 0), sujo=f.get('sujo'), passo=.0075 if RAPIDO else .0062)
    r = f['r']; rec = f.get('recuo', .02); b0 = M.W - M.d * rec * L; pts = [b0, b0 - M.d * .16] + ([meio] if meio is not None else []) + [cot]; rs = [r, r * 1.06, r * 1.16, r * 1.22]; ps = .012 if RAPIDO else .0078
    if ombro is not None: ant = nrm(b0 - M.d * .10 - cot); sob = nrm(ombro - cot); pts = [b0, b0 - M.d * .10, cot + ant * .12, cot, cot + sob * .13, ombro]; rs = [r, r * 1.03, r * 1.08, r * 1.12, r * 1.12, r * 1.18]
    if f.get('camisa'): cp = f['camisa']; manga([M.W + M.d * (.055 - rec) * L, b0 - M.d * (.10 if ombro is None else .05)], [r * .86, r * .88], tecido('punho', trama=80, bump=.12), pano(cp), .016, 0, passo=ps * .8)
    mt = f['tec']() if 'tec' in f else tecido('manga', trama=f.get('trama', 46))
    if ombro is not None:
        some_ombro(mt, ombro)
        if f.get('capa'): manga([cot + ant * .17, cot + ant * .09, cot, cot + sob * .13, ombro], [r * 1.42, r * 1.40, r * 1.38, r * 1.36, r * 1.36], some_ombro(tecido('capam', trama=40), ombro), pano(f['capa']), .03, .6, passo=ps, sem=2, boca_r=1.3)
    o = manga(pts, rs, mt, f['pano'], f.get('abre', .022), f.get('dobras', 1), f.get('boca', 0), ps * f.get('fino', 1), sem=int(M.lado), boca_r=2.2 if ombro is None else 1.22 if f.get('boca') else 1.12)
    if f.get('paete'): lantejoulas(o[0], 2600 if ombro is None else 5200, f['paete'], filtro=lambda c, n: (((c - b0) @ -M.d > .012) | (np.linalg.norm(c - b0, axis=1) > r * 1.5)) * (c[:, 2] > -.10) * 1.0)
    if f.get('extra'): f['extra'](M, b0, r)

def some_ombro(m, o, r0=.10, r1=.27):
    """A manga some aos poucos perto do ombro (o), porque o ombro mesmo está na imagem do corpo."""
    n, l = m.node_tree.nodes, m.node_tree.links; sai = next(k for k in n if k.type == 'OUTPUT_MATERIAL'); de = sai.inputs[0].links[0].from_socket
    g = n.new('ShaderNodeNewGeometry'); d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = tuple(o); mr = n.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = r0; mr.inputs['From Max'].default_value = r1
    t = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader'); l.new(g.outputs['Position'], d.inputs[0]); l.new(d.outputs['Value'], mr.inputs[0]); l.new(mr.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(de, x.inputs[2]); l.new(x.outputs[0], sai.inputs[0]); return m

def maos(n, pose):
    limpar(); f = FM[n]; L, g = f['L'], f.get('g', 1); S = bpy.context.scene; PG.palco()
    c = S.camera; c.rotation_euler = (PI / 2 - INC, 0, 0); c.data.sensor_fit = 'HORIZONTAL'; c.data.sensor_width = 100 * QW / PX / 11; alvo = Vector((0, BORDA - .15, .10)); c.location = alvo + Vector((0, -11 * math.cos(INC), 11 * math.sin(INC)))
    larg = f.get('larg', .56); kw = dict(L=L, gross=g, esguia=f.get('esguia', 1), abre=f.get('abre_d', 1))
    def repousa(s):
        d = Vt(-s * math.sin(G(14)), -math.cos(G(14)), .10); M_ = Mao((s * larg * .80, BORDA - .03, .16), d, Vt(s * .10, .1, 1), 'repouso', lado=s, **kw).desce(.0)
        braco(n, M_, Vt(s * (larg + .09), .14, -.62), Vt(s * (larg * .90 + .03), BORDA + .17, -.02))
    ombro = None
    if pose == 'repouso': repousa(-1); repousa(1)
    elif pose == 'aberta':       # a esquerda dela fica no balcão, igual ao repouso; a outra vem do ombro, dobra no cotovelo e abre a palma
        repousa(-1); ox = larg + .02; ombro, cot = Vt(ox, BORDA + .20, .02), Vt(ox + .36, BORDA - .05, .15)
        d = Vt(-.16, -1, -.40); M_ = Mao((ox - .05, BORDA - .34, .34), d, Vt(.10, .50, -1), pose, lado=1, **kw); braco(n, M_, cot, ombro=ombro)
    else:
        d = Vt(1, -.30, .06); M_ = Mao((-.04 - .10 * (L > .73), BORDA - .24, .20), d, Vt(-.20, -.72, .66), pose, lado=-1, **kw).desce(.0)
        braco(n, M_, Vt(-larg - .10, .14, -.62), Vt(-larg * .92, BORDA + .04, .07))
    # tampo: só recebe a sombra e esconde o que passa por trás da quina
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, BORDA - 2, -1), scale=(12, 4, 2)); t = bpy.context.object; t.is_shadow_catcher = True; t.data.materials.append(liso('tampo', (.22, .08, .04), .5))
    config(QW, QH, 16 if RAPIDO else 64, .55); S.render.threads_mode = 'FIXED'; S.render.threads = 2; S.render.resolution_percentage = 60 if RAPIDO else 100
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update(); q = wc(S, c, Vector((0, BORDA, 0))); render(f'mao_{n}_{pose}')
    return [q.x * QW, (1 - q.y) * QH]
if __name__ == '__main__':
    so = [a[5:].split(',') for a in sys.argv if a.startswith('--so=')]
    for n in [a for a in sys.argv[1:] if not a.startswith('--')] or FM:
        arq = os.path.join(SAIDA, f'mao_{n}.json'); info = json.load(open(arq)) if os.path.exists(arq) else {}
        for p in (so[0] if so else POSES): info[p] = maos(n, p)
        json.dump(info, open(arq, 'w'))

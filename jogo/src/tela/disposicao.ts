// Onde fica cada coisa, para cada formato de tela. Medidas em px de CSS.
// Nada aqui sabe em que noite estamos: serve para quantas noites houver.
import { COLS, LINS } from '../regras/estante.ts';

export interface Ret {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Ponto {
  x: number;
  y: number;
}
export interface Disp {
  modo: 'mesa' | 'deitado' | 'retrato';
  w: number;
  h: number;
  u: number;
  /** Tamanho do texto pedido nas opções (1 a 1,5). */
  t: number;
  sala: { pre: 'h' | 'v'; x: number; y: number; e: number };
  estante: { x: number; y: number; cel: number; moldura: Ret };
  objeto: { x: number; base: number; tam: number };
  etiqueta: { x: number; y: number; w: number; h: number };
  /** topo = onde fica o alto do chapéu; peito = onde o balcão corta a pessoa. */
  cliente: { x: number; topo: number; peito: number };
  /** Onde as mãos pousam no balcão (para quando os personagens tiverem mãos). */
  maos: [Ponto, Ponto];
  carimbo: [Ponto, Ponto];
  tamCarimbo: number;
  rotulo: { tam: number; y: number; larg: number };
  carrinho: { x: number; y: number; w: number };
  /** solto: o relógio do cenário não cabe no quadro, então um igual vai pendurado aqui. */
  relogio: { x: number; y: number; r: number; solto: boolean };
  placa: Ret | null;
  lampada: Ponto;
  trem: { y: number; alt: number; ang: number };
  lupa: { x: number; y: number; r: number };
  /** Lugar máximo do balão. rabo: de que lado sai a ponta que aponta para quem fala. */
  fala: Ret & { rabo: 'baixo' | 'esquerda' };
  caderno: Ret;
  acoes: Ponto;
  preco: { x: number; y: number; w: number };
  /** Lugares possíveis para Zulmira e para a conta da oferta; usa-se o que menos tapa. */
  dica: { carrinho: Ret; balcao: Ret[] };
  conta: Ret[];
  abrir: { x: number; y: number; w: number };
  /** Cantos sempre livres da estante (a escada): botões de "Pular dicas" e, no futuro, "Lista". */
  pular: Ret;
  lista: Ret;
  /** Deitado, com o balcão aberto, a lista do fiscal sai da estante: ali ficam os dois lados da oferta. */ listaFora?: Ret;
  barra: number;
}

const MOLDURA = 0.3; // moldura da estante, em casas

const fazEstante = (x: number, y: number, cel: number) => ({
  x,
  y,
  cel,
  moldura: { x: x - cel * MOLDURA, y: y - cel * MOLDURA, w: cel * (COLS + 2 * MOLDURA), h: cel * (LINS + 2 * MOLDURA) },
});

/** A escada tapa o canto de cima à direita: três casas na 1ª linha, duas na 2ª. */
const escada = (E: Disp['estante']) => ({
  pular: { x: E.x + E.cel * 3 + 3, y: E.y - 1, w: E.cel * 3 - 6, h: Math.max(44, E.cel - 6) },
  lista: { x: E.x + E.cel * 4 + 3, y: E.y + E.cel + 1, w: E.cel * 2 - 6, h: Math.max(44, E.cel - 6) },
});

export function dispor(w: number, h: number, t = 1): Disp {
  if (w / h < 0.85) return retrato(w, h, t);
  return h < 560 ? deitado(w, h, t) : mesa(w, h, t);
}

function retrato(w: number, h: number, t: number): Disp {
  const baixo = h < 720; // telefone baixo: a letra para em 120% e tudo aperta um pouco, senão a cena some
  if (baixo) t = Math.min(t, 1.2);
  const grande = t > 1.2,
    barra = grande ? 92 : 48;
  const cel = Math.max(baixo ? 36 : 40, Math.min((w - 10) / (COLS + 2 * MOLDURA), h * (grande ? 0.054 : 0.0595)));
  const alt = cel * (LINS + 2 * MOLDURA),
    topo = h - alt - 6;
  const estante = fazEstante((w - cel * COLS) / 2, topo + cel * MOLDURA, cel);
  const base = topo - (grande ? 158 : 132),
    falaH = grande ? 116 : baixo ? 58 : 78;
  // a sala desce até o objeto pousar logo acima dos carimbos
  const e = Math.max(w / 830, (topo - barra + 20) / 1240, 0.43),
    y = base - 905 * e,
    x = Math.max(w - 1000 * e, Math.min(0, 26 - 227 * e));
  const X = (v: number) => x + v * e,
    Y = (v: number) => y + v * e;
  const falaY = barra + 13,
    alto = falaY + falaH + 16,
    tam = Math.min(w * 0.42, base - alto - 26);
  const m = estante.moldura,
    xCli = Math.max(X(227) + w * 0.2, w * 0.28),
    larEti = grande ? Math.min(102, w * 0.262) : Math.min(82, w * 0.21),
    tamCarimbo = grande ? 72 : Math.min(84, w * 0.215),
    cy = topo - (grande ? 53 : 62);
  const embaixo = { x: 6, y: m.y + m.h - 96, w: w - 12, h: 92 },
    emcima = { x: 6, y: topo + 3, w: w - 12, h: 92 };
  return {
    modo: 'retrato',
    w,
    h,
    u: Math.min(1, w / 390),
    t,
    barra,
    sala: { pre: 'v', x, y, e },
    estante,
    objeto: { x: w * 0.655, base, tam },
    etiqueta: { x: w - larEti / 2 - 3, y: base - Math.min(tam * 0.86, 138), w: larEti, h: larEti * 1.86 },
    cliente: { x: xCli, topo: alto, peito: Y(815) },
    maos: [
      { x: xCli - w * 0.13, y: Y(822) },
      { x: xCli + w * 0.1, y: Y(832) },
    ],
    carimbo: [
      { x: w * (w < 380 ? 0.648 : 0.628), y: cy },
      { x: w * 0.868, y: cy },
    ],
    tamCarimbo,
    rotulo: { tam: grande ? 18.5 : 13, y: topo - 3, larg: w * (w < 380 ? 0.206 : 0.226) },
    carrinho: { x: w / 2, y: Y(985), w: w * 0.97 },
    relogio: { x: X(760), y: Y(517), r: 42 * e, solto: false },
    placa: null,
    lampada: { x: X(966), y: Y(340) },
    trem: { y: Y(760), alt: 330 * e, ang: 1.8 },
    lupa: { x: w * 0.09, y: base + 2, r: w * 0.155 },
    fala: { x: 6, y: falaY, w: w - 12, h: falaH, rabo: 'baixo' },
    caderno: { x: w < 380 ? 2 : 6, y: topo - 62, w: w * 0.485, h: 58 },
    acoes: { x: 6, y: base + 8 },
    preco: { x: 6, y: topo + 3, w: w - 12 },
    dica: {
      carrinho: { x: 6, y: barra + 8, w: w - 12, h: 64 },
      balcao: [
        { x: 6, y: topo + 4, w: estante.x + cel * 3 - 10, h: 72 },
        { x: 6, y: m.y + m.h - 72, w: w - 12, h: 66 },
        { x: 6, y: base + 14, w: w * 0.5, h: 100 },
      ],
    },
    conta: [emcima, embaixo],
    abrir: baixo ? { x: w * 0.335, y: barra + 8, w: w * 0.64 } : { x: w / 2, y: barra + (grande ? 6 : 70), w: Math.min(w * 0.96, 420) },
    pular: escada(estante).pular,
    lista: { x: w - 66, y: Math.min(alto + 2, base - Math.min(tam * 0.86, 138) - 50), w: 60, h: 46 }, // na parede, fora da estante: as fichas da oferta não a tapam
  };
}

function deitado(w: number, h: number, t: number): Disp {
  const grande = t > 1.2,
    barra = grande ? 52 : 46;
  const cel = Math.min((h - barra - 6 - 82 - Math.max(0, Math.min(7, (h - 375) * 0.5))) / (LINS + 2 * MOLDURA), w * 0.068),
    lw = cel * (COLS + 2 * MOLDURA);
  const estante = fazEstante(w - lw - 6 + cel * MOLDURA, barra + 4 + cel * MOLDURA, cel),
    m = estante.moldura,
    livre = w - lw - 8;
  const base = h - 72,
    e = Math.max((w + 116) / 1920, (h - base + 4) / 295, 0.42),
    y = base - 905 * e,
    x = Math.max(w - 1920 * e, 10 - 320 * e);
  const X = (v: number) => x + v * e,
    Y = (v: number) => y + v * e;
  const falaX = livre * 0.425,
    falaH = grande ? 126 : 92,
    falaY = barra + 13,
    topo = barra + 14;
  const tam = Math.min(livre * 0.34, base - (falaY + falaH) - 6),
    xCli = livre * 0.235,
    larEti = grande ? Math.min(104, livre * 0.2) : Math.min(86, livre * 0.165),
    embaixo = m.y + m.h,
    cy = h - 42,
    contaH = grande ? 150 : 104;
  return {
    modo: 'deitado',
    w,
    h,
    u: 0.92,
    t,
    barra,
    sala: { pre: 'h', x, y, e },
    estante,
    objeto: { x: livre * 0.605, base, tam },
    etiqueta: { x: livre - larEti / 2 - 1, y: base - (grande ? 178 : 148), w: larEti, h: larEti * 1.72 },
    cliente: { x: xCli, topo, peito: Y(806) },
    maos: [
      { x: xCli - 52, y: Y(812) },
      { x: xCli + 40, y: Y(822) },
    ],
    carimbo: [
      { x: w - lw * 0.73, y: cy },
      { x: w - lw * 0.27, y: cy },
    ],
    tamCarimbo: 72,
    rotulo: { tam: grande ? 21 : 15, y: h - 2, larg: lw * 0.46 },
    carrinho: { x: livre / 2 + 4, y: h - 38, w: livre * 0.98 },
    relogio: { x: livre - 25, y: barra + 31, r: 21, solto: true },
    placa: { x: Math.min(falaX + 4, X(1030) - livre * 0.4 - 6), y: barra + 6, w: livre * 0.4, h: 0 },
    lampada: { x: X(1175), y: Y(222) },
    trem: { y: Y(742), alt: 330 * e, ang: 2.4 },
    lupa: { x: 34, y: base + 6, r: 58 },
    fala: { x: falaX, y: falaY, w: livre - falaX - 52, h: falaH, rabo: 'esquerda' },
    caderno: { x: 8, y: h - 58, w: livre - 14, h: 52 },
    acoes: { x: 8, y: h - 55 },
    preco: { x: 8, y: h - 56, w: livre * 0.6 },
    dica: {
      carrinho: { x: 8, y: barra + 6, w: livre * 0.62, h: 60 },
      balcao: [
        { x: m.x + 4, y: embaixo - 62, w: m.w - 8, h: 60 },
        { x: 8, y: h - 64, w: livre * 0.62, h: 58 },
        { x: m.x + 4, y: m.y + 4, w: cel * 3.2, h: 78 },
        { x: 152, y: h - 66, w: livre - 168, h: 60 }, // no balcão, à direita de Lanterna
      ],
    },
    conta: [
      { x: m.x, y: embaixo + 4 - contaH, w: m.w, h: contaH },
      { x: m.x, y: m.y, w: m.w, h: contaH },
      { x: 8, y: h - 6 - contaH, w: livre * 0.86, h: contaH }, // sobre o balcão, quando a estante mostra o que pediram
    ],
    abrir: { x: livre / 2 + 4, y: barra + (grande ? 72 : 70), w: Math.min(livre * 0.9, 420) },
    ...escada(estante),
    // um pouco para cima: as fichas da oferta, com letra grande, chegam até aqui ("Pular dicas" só existe na 1ª noite, a lista da 5ª em diante)
    lista: { ...escada(estante).lista, y: estante.y + cel - 15 },
    listaFora: { x: livre - 50, y: barra + 55, w: 50, h: 45 }, // embaixo do relógio, ao lado do balão
  };
}

function mesa(w: number, h: number, t: number): Disp {
  const u = Math.max(1, Math.min(1.35, h / 900)),
    barra = Math.round(62 * u * Math.min(1.36, t));
  const cel = Math.min((h * 0.6 - (barra - 62)) / (LINS + 2 * MOLDURA), (w * 0.41) / (COLS + 2 * MOLDURA)),
    lw = cel * (COLS + 2 * MOLDURA);
  const e = Math.max(w / 1920, h / 1200),
    x = 0,
    y = Math.min(barra, h - 1200 * e + h * 0.072);
  const X = (v: number) => x + v * e,
    Y = (v: number) => y + v * e;
  const estante = fazEstante(w - lw - w * 0.018 + cel * MOLDURA, barra + 12 + cel * MOLDURA, cel),
    m = estante.moldura,
    livre = w - lw - w * 0.02;
  const base = Y(890),
    tam = Math.min(h * 0.325, livre * 0.39),
    ox = X(470) + 205 * e + tam / 2,
    larEti = Math.max(150, h * 0.178),
    embaixo = m.y + m.h;
  const colE = estante.x + lw * 0.3,
    colD = estante.x + lw * 0.74,
    faixa: Ret = { x: m.x + larEti * 0.8, y: embaixo + 8, w: m.w - larEti * 0.8, h: h * 0.155 };
  return {
    modo: 'mesa',
    w,
    h,
    u,
    t,
    barra,
    sala: { pre: 'h', x, y, e },
    estante,
    objeto: { x: ox, base, tam },
    etiqueta: { x: ox + tam * 0.5 + larEti * 0.43, y: Math.max(base - tam * 0.42, embaixo + 14), w: larEti, h: larEti * 1.52 },
    cliente: { x: X(456), topo: Y(347), peito: Y(803) },
    maos: [
      { x: X(350), y: Y(815) },
      { x: X(560), y: Y(828) },
    ],
    carimbo: [
      { x: colE, y: h - h * 0.108 },
      { x: colD, y: h - h * 0.108 },
    ],
    tamCarimbo: h * 0.165,
    rotulo: { tam: 19 * u * Math.min(1.35, t), y: h - 12, larg: lw * 0.42 },
    carrinho: { x: X(640), y: Y(985), w: Math.min(livre * 0.92, 1040 * e) },
    relogio: t > 1.2 ? { x: X(112), y: Y(330), r: 57 * e, solto: true } : { x: X(680), y: Y(282), r: 57 * e, solto: false },
    placa: null,
    lampada: { x: X(1175), y: Y(222) },
    trem: { y: Y(742), alt: 330 * e, ang: 2.4 },
    lupa: { x: X(285), y: Y(950), r: h * 0.115 },
    // com letra grande o balão passa por cima da pessoa, onde há largura; senão a letra teria de encolher
    fala: t > 1.2 ? { x: X(330), y: barra + 22, w: livre - X(330) - 6, h: Y(347) - barra - 34, rabo: 'baixo' } : { x: X(765), y: Y(142), w: Math.min(livre - X(765), 480), h: base - tam - Y(142) - 8, rabo: 'esquerda' },
    caderno: { x: X(40), y: h - 92, w: Math.min(livre, t > 1.2 ? ox + tam * 0.5 - larEti * 0.07 - 6 : livre) - X(40), h: 80 },
    acoes: { x: X(480), y: h - 150 - (t > 1.2 ? 14 : 0) },
    preco: { x: X(40), y: h - 96, w: 0 },
    dica: { carrinho: faixa, balcao: [faixa, { x: m.x + 6, y: embaixo - 96, w: m.w - 12, h: 90 }] },
    conta: [...(t > 1.2 ? [{ x: m.x, y: embaixo - 62, w: m.w, h: h * 0.155 + 72 }, { ...faixa, y: embaixo - 62, h: h * 0.155 + 72 }] : []), faixa, { x: m.x, y: embaixo - 160, w: m.w, h: 156 }],
    abrir: { x: m.x + m.w / 2, y: Math.min(embaixo + h * 0.175, h - 118), w: m.w * 0.96 }, // nesta hora os carimbos ainda não estão ali
    ...escada(estante),
  };
}

/** Quanto de `a` está coberto por `b`, em px². */
const sobra = (a: Ret, b: Ret) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** Dos lugares possíveis, o primeiro que não tapa nada do que importa; se todos tapam, o que tapa menos. */
export function menosTapa(lugares: Ret[], importa: Ret[]): Ret {
  let melhor = lugares[0],
    menor = Infinity;
  for (const l of lugares) {
    const s = importa.reduce((a, r) => a + sobra(l, r), 0);
    if (s < menor - 1) {
      menor = s;
      melhor = l;
    }
  }
  return melhor;
}
/** Um retângulo que não se quer tapar e quanto ele pesa. */
export type Peso = [Ret, number];
/** Quanto um papel em `l` tapa, pesado pelo que importa. */
export const quantoTapa = (l: Ret, importa: Peso[]) => importa.reduce((a, [r, k]) => a + sobra(l, r) * k, 0);
/** Procura na tela inteira o lugar em que um papel tapa menos; no empate, o mais perto de `perto`. */
export function lugarLivre(tamanhos: { w: number; h: number }[], area: Ret, importa: Peso[], perto: Ret): Ret {
  const passo = Math.max(6, area.w / 110);
  let melhor: Ret = { ...perto, ...tamanhos[0] },
    menor = Infinity;
  for (const t of tamanhos)
    for (let y = area.y; y + t.h <= area.y + area.h; y += passo)
      for (let x = area.x; x + t.w <= area.x + area.w; x += passo) {
        const l = { x, y, ...t },
          s = quantoTapa(l, importa) + Math.hypot(x + t.w / 2 - perto.x - perto.w / 2, y + t.h / 2 - perto.y - perto.h / 2) * 2;
        if (s < menor) [menor, melhor] = [s, l];
      }
  return melhor;
}

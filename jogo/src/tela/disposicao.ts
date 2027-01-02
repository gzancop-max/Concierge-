// Onde fica cada coisa, para cada formato de tela. Medidas em px de CSS.
import { COLS, LINS } from '../regras/estante.ts';
export interface Ret { x: number; y: number; w: number; h: number }
export interface Disp {
  modo: 'mesa' | 'deitado' | 'retrato'; w: number; h: number; u: number;
  sala: { pre: 'h' | 'v'; x: number; y: number; e: number };
  estante: { x: number; y: number; cel: number; moldura: Ret };
  objeto: { x: number; base: number; tam: number }; etiqueta: { x: number; y: number; w: number };
  cliente: { x: number; base: number; alt: number }; // alt e base do quadro inteiro da pessoa; o queixo fica a 66% da altura
  carimbo: { x: number; y: number }[]; tamCarimbo: number;
  carrinho: { x: number; y: number; w: number }; relogio: { x: number; y: number; r: number }; lampada: { x: number; y: number };
  trem: { y: number; alt: number; ang: number }; lupa: { x: number; y: number; r: number };
  fala: Ret; caderno: Ret; acoes: { x: number; y: number; dir: 'linha' | 'coluna' }; barra: number;
}
export function dispor(w: number, h: number): Disp {
  const modo: Disp['modo'] = w / h < .85 ? 'retrato' : h < 560 ? 'deitado' : 'mesa'; const m = .30; // moldura da estante, em casas
  const est = (x: number, y: number, cel: number) => ({ x, y, cel, moldura: { x: x - cel * m, y: y - cel * m, w: cel * (COLS + 2 * m), h: cel * (LINS + 2 * m) } });
  if (modo === 'retrato') {
    const barra = 46; let cel = Math.min((w - 10) / (COLS + 2 * m), h * .066); const alt = cel * (LINS + 2 * m), ey = h - alt - 6 + cel * m, topo = h - alt - 6;
    const e = Math.max(w / 830, (topo - barra + 60) / 1240); const x = w / 2 - 520 * e, y = Math.min(barra + 5 - 190 * e, topo - 1130 * e);
    const X = (v: number) => x + v * e, Y = (v: number) => y + v * e; const tam = Math.min(w * .42, (Y(900) - barra) * .48), pt = barra + (y < barra - 200 * e ? 34 : 56), pa = (Y(810) - pt) / .68;
    return { modo, w, h, u: Math.min(1, w / 390), sala: { pre: 'v', x, y, e }, estante: est((w - cel * COLS) / 2, ey, cel), objeto: { x: w * .675, base: Y(905), tam }, etiqueta: { x: w - 43, y: Y(905) - tam * .84, w: 82 },
      cliente: { x: w * .275, base: pt + pa, alt: pa }, carimbo: [{ x: w * .63, y: topo - 62 }, { x: w * .855, y: topo - 62 }], tamCarimbo: Math.min(86, w * .215),
      carrinho: { x: w / 2, y: Y(985), w: w * .97 }, relogio: { x: X(760), y: Y(517), r: 42 * e }, lampada: { x: X(966), y: Y(340) }, trem: { y: Y(760), alt: 330 * e, ang: 1.8 }, lupa: { x: w * .15, y: topo - 152, r: w * .16 },
      fala: { x: 6, y: Y(280), w: w - 12, h: 80 }, caderno: { x: 6, y: topo - 72, w: w * .50, h: 68 }, acoes: { x: 8, y: topo - 122, dir: 'linha' }, barra };
  }
  if (modo === 'deitado') {
    const barra = 34; const cel = Math.min((h - barra - 78) / (LINS + 2 * m), w * .068); const lw = cel * (COLS + 2 * m), ex = w - lw - 6 + cel * m, ey = barra + 5 + cel * m; const livre = w - lw - 8;
    const e = Math.max(w / 1690, .45), x = Math.max(w - 1920 * e, Math.min(0, livre * .5 - 690 * e)), y = h - 1110 * e; const X = (v: number) => x + v * e, Y = (v: number) => y + v * e; const base = Y(905), tam = Math.min(livre * .36, base - barra - 72), pt = barra + 4, pa = (Y(800) - pt) / .67;
    return { modo, w, h, u: .92, sala: { pre: 'h', x, y, e }, estante: est(ex, ey, cel), objeto: { x: livre * .605, base, tam }, etiqueta: { x: livre - 40, y: base - tam * .72, w: 80 },
      cliente: { x: livre * .265, base: pt + pa, alt: pa }, carimbo: [{ x: w - lw * .72, y: h - 42 }, { x: w - lw * .26, y: h - 42 }], tamCarimbo: 72,
      carrinho: { x: livre / 2 + 4, y: h - 38, w: livre * .98 }, relogio: { x: X(680), y: Y(282), r: 57 * e }, lampada: { x: X(1175), y: Y(222) }, trem: { y: Y(742), alt: 330 * e, ang: 2.4 }, lupa: { x: livre * .66, y: h - 80, r: 60 },
      fala: { x: livre * .42, y: barra + 8, w: livre * .575, h: 62 }, caderno: { x: 8, y: h - 52, w: livre - 14, h: 46 }, acoes: { x: 8, y: h - 100, dir: 'linha' }, barra };
  }
  const barra = 52; const cel = Math.min((h * .60) / (LINS + 2 * m), (w * .41) / (COLS + 2 * m)); const lw = cel * (COLS + 2 * m); const e = Math.max(w / 1920, h / 1200), x = 0, y = Math.min(barra + 6 - 16 * e, h - 1200 * e + h * .053); const X = (v: number) => x + v * e, Y = (v: number) => y + v * e;
  const ex = w - lw - w * .018 + cel * m, ey = barra + 14 + cel * m, livre = w - lw - w * .02; const base = Y(890), tam = Math.min(h * .335, livre * .40), ox = X(470) + 205 * e + tam / 2, pa = 795 * e;
  return { modo, w, h, u: Math.max(1, Math.min(1.35, h / 900)), sala: { pre: 'h', x, y, e }, estante: est(ex, ey, cel), objeto: { x: ox, base, tam }, etiqueta: { x: ox + tam * .5 + 66, y: base - tam * .42, w: Math.max(112, h * .135) },
    cliente: { x: X(456), base: Y(905), alt: pa }, carimbo: [{ x: ex + lw * .27, y: Y(985) }, { x: ex + lw * .66, y: Y(1000) }], tamCarimbo: h * .165,
    carrinho: { x: X(640), y: Y(985), w: Math.min(livre * .92, 1040 * e) }, relogio: { x: X(680), y: Y(282), r: 57 * e }, lampada: { x: X(1175), y: Y(222) }, trem: { y: Y(742), alt: 330 * e, ang: 2.4 }, lupa: { x: X(300), y: Y(975), r: h * .105 },
    fala: { x: X(762), y: Y(150), w: Math.min(livre - X(762), 460), h: 120 }, caderno: { x: X(70), y: h - 92, w: livre - X(90), h: 78 }, acoes: { x: X(480), y: h - 150, dir: 'linha' }, barra };
}

// Estante em grade 6x5 com seis casas perdidas para a escada.
export const COLS = 6, LINS = 5;
export const BLOQUEADAS = new Set(['0,3', '0,4', '0,5', '1,4', '1,5', '2,5']);
export interface Lugar { l: number; c: number; giro: number }
export interface NaGrade { uid: string; forma: string[]; lugar: Lugar }

export function girar(forma: string[], giro: number): string[] {
  let f = forma;
  for (let g = 0; g < ((giro % 4) + 4) % 4; g++) f = Array.from({ length: f[0].length }, (_, c) => f.map(l => l[c]).reverse().join(''));
  return f;
}
export function casas(forma: string[], p: Lugar): [number, number][] {
  const r: [number, number][] = [];
  girar(forma, p.giro).forEach((lin, l) => [...lin].forEach((x, c) => { if (x === '1') r.push([p.l + l, p.c + c]); }));
  return r;
}
export function cabe(itens: NaGrade[], uid: string, forma: string[], p: Lugar): boolean {
  const cheio = new Set<string>(BLOQUEADAS);
  for (const i of itens) if (i.uid !== uid) for (const [l, c] of casas(i.forma, i.lugar)) cheio.add(l + ',' + c);
  return casas(forma, p).every(([l, c]) => l >= 0 && c >= 0 && l < LINS && c < COLS && !cheio.has(l + ',' + c));
}
export function lugares(itens: NaGrade[], uid: string, forma: string[], giros = [0, 1, 2, 3]): Lugar[] {
  const r: Lugar[] = [];
  for (const giro of giros) for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) if (cabe(itens, uid, forma, { l, c, giro })) r.push({ l, c, giro });
  return r;
}
/** Tenta encaixar todos (busca com máscaras de bits, com teto). Usado pelos robôs e pela dica de Zulmira. */
const _masc = new Map<string, { m: number; lugar: Lugar }[]>();
function mascaras(forma: string[]) {
  const k = forma.join('/'); let r = _masc.get(k); if (r) return r; r = []; const vistos = new Set<number>();
  for (const lugar of lugares([], '', forma)) { let m = 0; for (const [l, c] of casas(forma, lugar)) m |= 1 << (l * COLS + c); if (!vistos.has(m)) { vistos.add(m); r.push({ m, lugar }); } }
  _masc.set(k, r); return r;
}
export function encaixar(fixos: NaGrade[], novos: { uid: string; forma: string[] }[], teto = 6000): Record<string, Lugar> | null {
  let cheio = 0, n = 0; for (const b of BLOQUEADAS) { const [l, c] = b.split(',').map(Number); cheio |= 1 << (l * COLS + c); }
  for (const f of fixos) for (const [l, c] of casas(f.forma, f.lugar)) cheio |= 1 << (l * COLS + c);
  const area = (f: string[]) => f.join('').replaceAll('0', '').length; let livre = 0; for (let b = 0; b < COLS * LINS; b++) if (!(cheio & (1 << b))) livre++;
  if (novos.reduce((a, o) => a + area(o.forma), 0) > livre) return null;
  const ordem = [...novos].sort((a, b) => area(b.forma) - area(a.forma)), sol: Record<string, Lugar> = {};
  const tenta = (i: number, ch: number): boolean => {
    if (i === ordem.length) return true; if (++n > teto) return false;
    for (const x of mascaras(ordem[i].forma)) if (!(x.m & ch)) { sol[ordem[i].uid] = x.lugar; if (tenta(i + 1, ch | x.m)) return true; }
    return false;
  };
  return tenta(0, cheio) ? sol : null;
}

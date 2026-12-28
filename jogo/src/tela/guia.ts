// A ação guiada: olha o estado e diz qual é o próximo gesto. Um alvo por vez; some quando a pessoa acerta.
import { objeto, falta, vencido, naGrade, encaixar, ZULMIRA, rotulosDe, type Estado, type Objeto } from '../regras/jogo.ts';
import { OBJETOS, oObj } from '../dados/objetos.ts';
import { ECO } from '../dados/economia.ts';
import { girar, lugares, type Lugar } from '../regras/estante.ts';
import type { Disp, Ponto, Ret } from './disposicao.ts';
import { GUIA, type Conta, type Gesto } from './papel.ts';

export interface Passo {
  id: string;
  frase: string;
  gesto?: Gesto;
  /** peça que precisa estar escolhida */ escolhe?: string;
  /** só depois de tantos segundos no passo */ depois?: number;
}
/** O que o guia precisa saber da cena. */
export interface Vista {
  e: Estado;
  d: Disp;
  dedo: boolean;
  feitas: Set<string>;
  nomeDaVista: string | null;
  emCima: number;
  pega: (uid: string) => { x: number; y: number; cx: number; cy: number; giro: number } | null;
  centro: (tipo: string, l: Lugar) => Ponto;
  marca: (id: string) => Ponto | null;
  botao: (sel: string) => Ret | null;
}

const meio = (r: Ret | null): Ponto | null => r && { x: r.x + r.w / 2, y: r.y + r.h / 2 };
const toca = (p: Ponto | null): Gesto | undefined => (p ? { tipo: 'toca', ...p } : undefined);
const arrasta = (a: Ponto, b: Ponto): Gesto => ({ tipo: 'arrasta', x: a.x, y: a.y, x2: b.x, y2: b.y });
const comO = (frase: string, tipo: string) => frase.replace('{o}', oObj(tipo));
const mesmaForma = (tipo: string, a: number, b: number) => girar(OBJETOS[tipo].forma, a).join('/') === girar(OBJETOS[tipo].forma, b).join('/');

const novos = (os: Objeto[]) => os.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma }));
type Plano = { sol: Record<string, Lugar>; muda?: string };
/** Um jeito de guardar tudo. Se não há, qual peça da estante mudar para passar a haver. */
export function plano(e: Estado): Plano | null {
  const fixos = naGrade(e);
  const semGirar = primeiroSemGirar(e);
  if (semGirar) return { sol: semGirar };
  const sol = encaixar(fixos, novos(e.carrinho));
  if (sol) return { sol };
  for (const o of e.estante) {
    const s = encaixar(
      fixos.filter(f => f.uid !== o.uid),
      novos([...e.carrinho, o]),
    );
    if (s) return { sol: s, muda: o.uid };
  }
  return null;
}
/** Na 1ª noite, a primeira peça entra sem girar, e de um jeito em que a outra precise girar: é assim que se aprende. */
function primeiroSemGirar(e: Estado): Record<string, Lugar> | null {
  const [a, ...resto] = e.carrinho;
  if (e.noite !== 1 || !a || !resto.length) return null;
  const fixos = naGrade(e),
    forma = OBJETOS[a.tipo].forma;
  let r: Record<string, Lugar> | null = null;
  for (const lugar of lugares(fixos, a.uid, forma, [0])) {
    const s = encaixar([...fixos, { uid: a.uid, forma, lugar }], novos(resto));
    if (!s) continue;
    r ??= { ...s, [a.uid]: lugar };
    if (Object.values(s).some(l => l.giro % 2)) return { ...s, [a.uid]: lugar };
  }
  return r;
}

function noCarrinho(v: Vista, p: ReturnType<typeof plano>): Passo | null {
  const { e, d } = v;
  if (!e.carrinho.length) return { id: 'abrir', frase: GUIA.abrir, gesto: toca(meio(v.botao('.abrir .placa'))) };
  if (!p) return null;
  const uid = p.muda ?? e.carrinho[0].uid,
    o = [...e.carrinho, ...e.estante].find(x => x.uid === uid)!,
    l = p.sol[uid],
    q = v.pega(uid);
  if (!q || !l) return null;
  if (!mesmaForma(o.tipo, l.giro, q.giro))
    return { id: 'girar-' + uid, frase: o.tipo === 'mala' ? GUIA.girar : GUIA.girarOutro, escolhe: uid, gesto: toca(meio(v.botao('.girar .latao'))) };
  // a peça anda junto do dedo: o deslocamento é o que falta do centro dela até a casa
  const c = v.centro(o.tipo, l),
    z = { x: c.x + q.x - q.cx, y: c.y + q.y - q.cy + (v.dedo ? d.estante.cel * 0.55 : 0) };
  return { id: 'arrastar-' + uid, frase: comO(p.muda ? GUIA.mudar : GUIA.arrastar, o.tipo), gesto: arrasta(q, z) };
}

function aoAtender(v: Vista): Passo | null {
  const { e, d } = v,
    m = e.mesa!,
    vi = m.visita,
    it = objeto(e, m.item),
    o = e.estante.find(x => x.tipo === vi.alvo && (!vi.letra || x.v.letra === vi.letra));
  if (vi.tipo === 'cena') return null;
  const segura = (i: 0 | 1): Gesto => ({ tipo: 'segura', x: d.carimbo[i].x, y: d.carimbo[i].y });
  if (m.modo !== 'normal') return { id: 'boanoite', frase: `Segura o carimbo ${rotulosDe(e)[1]}.`, gesto: segura(1) };
  const trazer = (): Passo | null => {
    const q = o && v.pega(o.uid);
    return o && q
      ? {
          id: 'trazer-' + o.uid,
          frase: it ? GUIA.trocar : comO(GUIA.trazer, o.tipo),
          gesto: arrasta(q, { x: d.objeto.x, y: d.objeto.base - d.objeto.tam * 0.4 }),
        }
      : null;
  };
  if (vi.tipo === 'oferta')
    return v.feitas.has('quisVender') && it !== o ? trazer() : it ? { id: 'historia', frase: ZULMIRA.radio1, depois: 9 } : null;
  if (!o) return null;
  if (it !== o) return trazer();
  if (vi.id === 'dalva1') {
    if (!o.marcas.includes('letras')) {
      const p = v.nomeDaVista === 'verso' ? v.marca('letras') : null;
      if (!p) return { id: 'virar', frase: GUIA.virar, gesto: toca(meio(v.botao('.acoes [data-f="acao-Virar"]'))) };
      return { id: 'lupa', frase: GUIA.lupa, gesto: arrasta({ x: d.lupa.x, y: d.lupa.y }, { x: p.x, y: p.y + (v.dedo ? v.emCima : 0) }) };
    }
    if (!m.perguntou) return { id: 'perguntar', frase: GUIA.perguntar, gesto: toca(meio(v.botao('.recorte[data-id="letras"]'))) };
    return { id: 'devolver', frase: GUIA.devolver, gesto: segura(0) };
  }
  if (vi.id === 'teodoro1') {
    if (!m.perguntou) return { id: 'etiqueta', frase: GUIA.etiqueta, gesto: toca(meio(v.botao('.recorte[data-id="etiqueta"]'))) };
    return v.feitas.has('comparou')
      ? { id: 'negar', frase: GUIA.negar, gesto: segura(1) }
      : { id: 'comparar', frase: GUIA.comparar, gesto: toca({ x: d.etiqueta.x, y: d.etiqueta.y + d.etiqueta.h * 0.6 }) };
  }
  return null;
}

/** 1ª noite: passo a passo. Nas outras, só uma frase, e só para quem travou. */
export function proximoPasso(v: Vista, p: ReturnType<typeof plano>): Passo | null {
  const { e } = v,
    m = e.mesa;
  if (e.noite === 1) return e.fase === 'carrinho' ? noCarrinho(v, p) : m ? aoAtender(v) : null;
  const travou = (id: string, frase: string): Passo => ({ id, frase, depois: 14 });
  if (e.fase === 'carrinho') return e.carrinho.length ? travou('cheio', ZULMIRA.cheio) : null;
  if (!m || m.modo !== 'normal') return null;
  const vi = m.visita;
  if (vi.id === 'ademar2' && m.item) return travou('mentira', ZULMIRA.mentira2);
  if (vi.id === 'caetano3' && !m.item) return travou('prazo', ZULMIRA.prazo3);
  if (vi.id === 'caetano3' && m.pech && m.pech.fechou == null) return travou('pechincha', ZULMIRA.pechincha3);
  if (!m.item && vi.tipo !== 'cena' && vi.tipo !== 'oferta') return travou('trazer', ZULMIRA.trazer);
  return e.minutos > (ECO.limite[e.noite] ?? 999) * 0.8 ? travou('tarde', ZULMIRA.tarde) : null;
}

/** O que muda se vender e o que muda se não vender, antes de decidir. */
export function contaDaOferta(e: Estado): Conta | null {
  const m = e.mesa;
  if (!m || m.visita.tipo !== 'oferta' || m.modo !== 'normal' || m.carimbo) return null;
  const o = e.estante.find(x => x.tipo === m.visita.alvo);
  if (!o) return null;
  const [sim, nao] = rotulosDe(e),
    f = falta(e),
    cedo = !vencido(e, o),
    s = Math.round(ECO.vendaCedo.suspeita + ECO.vendaCedo.porValor * OBJETOS[o.tipo].valor);
  const vende = [`+${m.oferta} na gaveta${f && m.oferta >= f ? ': paga a taxa' : ''}`];
  if (cedo) vende.push(`suspeita sobe ${s}`, 'o dono pode vir amanhã');
  else vende.push('já venceu: é seu');
  if (o.prometido) vende.push('você prometeu guardar');
  const guarda = f
    ? [
        `faltam ${f} para a taxa`,
        e.noite >= ECO.noites
          ? 'hoje não dá para pendurar'
          : +e.fiou < ECO.fiados
            ? `dá para pendurar: vira ${Math.round(f * ECO.fiado)}`
            : 'e não há mais fiado',
      ]
    : ['a taxa já está paga', 'a coisa espera o dono'];
  return { frase: e.noite === 1 ? (m.subiu ? GUIA.insiste : GUIA.decidir) : '', sim: { rot: sim, linhas: vende }, nao: { rot: nao, linhas: guarda } };
}

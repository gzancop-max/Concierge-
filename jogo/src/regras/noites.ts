// O que chega e quem vem em cada noite. Só monta listas; quem joga é jogo.ts.
import { ECO } from '../dados/economia.ts';
import { OBJETOS, type Variante } from '../dados/objetos.ts';
import { sortear } from './sorteio.ts';
import type { Estado, Objeto, Visita } from './jogo.ts';

export const nova = (uid: string, tipo: string, prazo: number | null, origem: string, v: Partial<Variante> = {}, extra: Partial<Objeto> = {}): Objeto =>
  ({ uid, tipo, v: { def: false, letra: '', ...v }, prazo, origem, marcas: [], lugar: null, ...extra });

const COM_DEFEITO = ['radio', 'relogio', 'camera', 'livro', 'filtro', 'bule', 'broche', 'santo', 'acordeao'];
/** Sorteios da campanha, todos de uma vez: a mesma semente conta sempre a mesma história. */
export function sortearFatos(e: Estado) {
  const s = () => sortear(e), f = e.fatos, def = (t: string) => s() < (OBJETOS[t].chance ?? 0);
  f.bentoVem = s() < .6; f.ademarVerdade = s() < .5; f.letra = s() < .5 ? 'ap' : 'jb'; f.teodoroVerdade = s() < .5; f.aliancaNova = !f.teodoroVerdade && s() < .5; f.celinaVem = s() < .85;
  f.def = Object.fromEntries(COM_DEFEITO.map(t => [t, def(t)]));
  // noites 4 a 7
  f.violinoDe = s() < .5 ? 'ruth' : 'caetano'; f.nicoVerdade = s() < .5; f.relogioRoubado = s() < .5; f.santoRoubado = s() < .5; f.vozVerdade = s() < .5; f.fiscalVerdade = s() < .5;
  f.def.colar = def('colar'); f.def.relogio2 = def('relogio');
}
const passou = (e: Estado, tipo: string) => [...e.estante, ...e.carrinho].some(o => o.tipo === tipo) || e.destinos.some(d => d.tipo === tipo);

export function carrinhoDaNoite(e: Estado): Objeto[] {
  const d = e.fatos.def, t = e.trem[e.noite], f = e.fatos;
  /** A primeira coisa da lista que ainda não passou pelo balcão. */
  const inedito = (tipos: string[], prazo: number, origem: string) => { const q = tipos.find(x => !passou(e, x)) ?? tipos[0]; return nova(passou(e, q) ? q + e.noite : q, q, prazo, origem, { def: !!d[q] }); };
  const mala = f.malaVolta && !e.estante.some(o => o.tipo === 'mala') ? [nova('mala', 'mala', null, 'Devolvida por T.', {}, { bilhete: 'Não vender.' })] : [];
  if (e.noite === 2) return [...mala,
    t === 'serra' ? nova('acordeao', 'acordeao', 4, 'Misto da Serra', { def: d.acordeao }) : nova('camera', 'camera', 4, 'Noturno de Salinas', { def: d.camera }),
    nova('livro', 'livro', 2, 'Sala de espera', { def: d.livro }), nova('relogio', 'relogio', 4, 'Trem de Salinas, vagão 3', { def: d.relogio, letra: f.letra }), nova('broche', 'broche', 3, 'Plataforma 2', { def: d.broche })];
  if (e.noite === 3) return [
    t === 'carga' ? nova('filtro', 'filtro', 2, 'Cargueiro da Serra', { def: d.filtro }) : nova('santo', 'santo', 2, 'Expresso do Litoral', { def: d.santo }),
    nova('bule', 'bule', 2, t === 'carga' ? 'Cargueiro da Serra' : 'Expresso do Litoral', { def: d.bule }), nova('alianca', 'alianca', 5, 'Pia do banheiro', { def: f.aliancaNova })];
  if (e.noite === 4) return [
    nova('violino', 'violino', 6, f.violinoDe === 'ruth' ? 'Trem do Teatro, sem embrulho' : 'Trem do Teatro, em jornal'), nova('boneca', 'boneca', 6, 'Vagão 1, embaixo do banco'),
    nova('cachorro', 'cachorro', 5, 'Trem dos romeiros, embaixo do banco', {}, { bilhete: 'Come de tudo.' }),
    t === 'romaria' ? nova('casaco', 'casaco', 6, 'Trem da Romaria') : inedito(['camera', 'acordeao'], 6, 'Noturno do Teatro')];
  if (e.noite === 5) return [nova('pasta', 'pasta', 8, 'Banco da plataforma', {}, { bilhete: 'Particular.' }), t === 'feira' ? inedito(['filtro', 'bule', 'acordeao'], 4, 'Trem da Feira') : inedito(['santo', 'camera', 'acordeao'], 6, 'Trem do Leilão')];
  if (e.noite === 6) return [t === 'postal' ? nova('oculos', 'oculos', 8, 'Trem Postal, com cartas') : nova('colar', 'colar', 8, 'Último Baile, vagão da orquestra', { def: d.colar })];
  return [];
}

export function filaDaNoite(e: Estado): Visita[] {
  const f = e.fatos, tem = (t: string) => e.estante.some(o => o.tipo === t), foi = (t: string) => e.destinos.find(d => d.tipo === t);
  const se = (c: unknown, ...v: Visita[]) => c ? v : [];
  switch (e.noite) {
    case 1: return [{ id: 'dalva1', pessoa: 'dalva', tipo: 'reclama', alvo: 'guardachuva', letra: 'dm', verdade: true }, { id: 'otacilio1', pessoa: 'otacilio', tipo: 'cena' }, { id: 'teodoro1', pessoa: 'teodoro', tipo: 'reclama', alvo: 'mala', verdade: false }, { id: 'iris1', pessoa: 'iris', tipo: 'oferta', alvo: 'radio' }];
    case 2: return [{ id: 'otacilio2', pessoa: 'otacilio', tipo: 'pedido', alvo: 'guardachuva' }, { id: 'ademar2', pessoa: 'ademar', tipo: 'reclama', alvo: 'relogio', verdade: f.ademarVerdade }, ...se(f.bentoVem, { id: 'bento2', pessoa: 'bento', tipo: 'reclama', alvo: 'radio', verdade: true }), { id: 'iris2', pessoa: 'iris', tipo: 'oferta' }, { id: 'celina2', pessoa: 'celina', tipo: 'guarda', alvo: 'broche', verdade: true }];
    case 3: return [{ id: 'caetano3', pessoa: 'caetano', tipo: 'compra' }, { id: 'teodoro3', pessoa: 'teodoro', tipo: 'reclama', alvo: 'alianca', verdade: f.teodoroVerdade }, { id: 'iris3', pessoa: 'iris', tipo: 'oferta', alvo: 'broche' },
      ...se(e.confianca >= 25, { id: 'celeste3', pessoa: 'celeste', tipo: 'compra' }), ...se(f.celinaVem, { id: 'celina3', pessoa: 'celina', tipo: 'reclama', alvo: 'broche', verdade: true })];
    case 4: return [...se(tem('broche') && (!f.celinaVem || f.celinaTarde), { id: 'celina4', pessoa: 'celina', tipo: 'reclama', alvo: 'broche', verdade: true }),
      { id: 'dalva4', pessoa: 'dalva', tipo: 'reclama', alvo: 'boneca', verdade: true }, { id: 'disputa4', pessoa: 'ruth', rival: 'caetano', tipo: 'disputa', alvo: 'violino', verdade: f.violinoDe === 'ruth' },
      { id: 'otacilio4', pessoa: 'otacilio', tipo: 'pedido', alvo: 'cachorro' }, { id: 'iris4', pessoa: 'iris', tipo: 'oferta' }, ...se(tem('casaco') || e.carrinho.some(o => o.tipo === 'casaco'), { id: 'celeste4', pessoa: 'celeste', tipo: 'pedido', alvo: 'casaco' })];
    case 5: return [{ id: 'nico5', pessoa: 'nico', tipo: 'reclama', alvo: 'cachorro', verdade: f.nicoVerdade }, { id: 'ademar5', pessoa: 'ademar', tipo: 'vende', alvo: 'relogio', verdade: !f.relogioRoubado }, { id: 'iris5', pessoa: 'iris', tipo: 'oferta', alvo: 'pasta' },
      ...se(e.confianca >= 25, { id: 'celeste5', pessoa: 'celeste', tipo: 'compra' }), { id: 'anselmo5', pessoa: 'anselmo', tipo: 'reclama', alvo: 'pasta', verdade: true }, { id: 'caetano5', pessoa: 'caetano', tipo: 'vende', alvo: 'santo', verdade: !f.santoRoubado }];
    case 6: {
      const post = e.trem[6] !== 'baile', alvo = post ? 'oculos' : 'colar', v = f.vozVerdade as boolean;
      const cedo = [...e.destinos].reverse().find(d => d.como === 'cedo' && d.para === 'iris' && !['pasta', 'mala'].includes(d.tipo));
      const torto = [...e.destinos].reverse().find(d => d.escondido);
      const cao = foi('cachorro');
      return [post ? { id: v ? 'dalva6' : 'teodoro6', pessoa: v ? 'dalva' : 'teodoro', finge: 'dalva', tipo: 'reclama', alvo, verdade: v } : { id: v ? 'ruth6' : 'iris6', pessoa: v ? 'ruth' : 'iris', finge: 'ruth', tipo: 'reclama', alvo, verdade: v },
        ...se(cedo, { id: 'zulmira6', pessoa: 'zulmira', tipo: 'repara', alvo: cedo?.tipo, preco: Math.round((cedo?.preco ?? 0) * ECO.redime.parte) }),
        ...se(!cedo && torto, { id: 'defeito6', pessoa: torto?.para ?? 'caetano', tipo: 'repara', alvo: torto?.tipo, preco: Math.round((torto?.preco ?? 0) * ECO.defeito.parte) }),
        ...se(foi('radio')?.como === 'devolvido', { id: 'bento6', pessoa: 'bento', tipo: 'cena' }),
        { id: f.fiscalVerdade ? 'anselmo6' : 'ademar6', pessoa: f.fiscalVerdade ? 'anselmo' : 'ademar', finge: 'anselmo', tipo: 'taxa', verdade: f.fiscalVerdade, preco: ECO.taxa(6) - ECO.taxaAdiantada },
        tem('cachorro') ? { id: 'otacilio6', pessoa: 'otacilio', tipo: 'pedido', alvo: 'cachorro' } : { id: 'otacilio6', pessoa: 'otacilio', tipo: 'cena', variante: cao?.para === 'otacilio' ? 'comele' : cao?.para === 'nico' ? 'menino' : 'nada' }];
    }
    case 7: return [{ id: 'caetano7', pessoa: 'caetano', tipo: 'compra' }, ...se(e.confianca >= 25, { id: 'celeste7', pessoa: 'celeste', tipo: 'compra' }), { id: 'iris7', pessoa: 'iris', tipo: 'oferta', alvo: 'mala' }, ...audiencia(e), { id: 'vicente7', pessoa: 'vicente', tipo: 'reclama', alvo: 'mala', verdade: true }];
  }
  return [];
}

/** Três perguntas: o que pesa contra, um boato e, se sobrar lugar, uma coisa boa. A ordem é sorteada. */
export function audiencia(e: Estado): Visita[] {
  const f = e.fatos, D = e.destinos, pega = (t: string) => D.find(d => d.tipo === t);
  const pesa: { acusa: string; alvo: string; testemunha: string }[] = [];
  const cedo = D.filter(d => d.como === 'cedo' && !d.reparado && !['pasta', 'mala'].includes(d.tipo)).sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor);
  if (f.pasta === 'vendeu') pesa.push({ acusa: 'pastaVendida', alvo: 'pasta', testemunha: 'iris' });
  if (cedo[0]) pesa.push({ acusa: 'cedo', alvo: cedo[0].tipo, testemunha: 'iris' });
  const golpe = D.filter(d => d.como === 'golpe' && d.tipo !== 'mala'); if (golpe[0]) pesa.push({ acusa: 'golpe', alvo: golpe[0].tipo, testemunha: 'zulmira' });
  if (f.mentiuSobre) pesa.push({ acusa: 'mentiu', alvo: f.mentiuSobre, testemunha: 'zulmira' });
  if (f.recusouDono) pesa.push({ acusa: 'recusou', alvo: f.recusouDono, testemunha: 'zulmira' });
  if (f.escondeuAlgum && !f.defeitoPago) pesa.push({ acusa: 'escondeu', alvo: f.escondeuAlgum, testemunha: 'caetano' });
  if (cedo[1]) pesa.push({ acusa: 'cedo2', alvo: cedo[1].tipo, testemunha: 'iris' }); if (golpe[1]) pesa.push({ acusa: 'golpe2', alvo: golpe[1].tipo, testemunha: 'zulmira' });
  if (f.pasta === 'guardou') pesa.push({ acusa: 'pastaGuardada', alvo: 'pasta', testemunha: 'zulmira' });
  if (pega('cachorro')?.cedo) pesa.push({ acusa: 'cao', alvo: 'cachorro', testemunha: 'otacilio' }); if (pega('casaco')?.cedo) pesa.push({ acusa: 'casaco', alvo: 'casaco', testemunha: 'celeste' });
  // O que não aconteceu é perguntado com as mesmas palavras do que aconteceu: só a memória, ou o livro, separa.
  const unico = (t: string) => D.filter(d => d.tipo === t).length === 1, certos = D.filter(d => unico(d.tipo) && ['devolvido', 'legal'].includes(d.como) && !['mala', 'pasta', 'cachorro', 'casaco', 'santo'].includes(d.tipo));
  const boatos: [string, string, string][] = []; const nega: [string, string][] = certos.map(d => [d.como === 'legal' ? 'cedo' : ['cedo', 'golpe', 'recusou', 'mentiu'][Math.floor(sortear(e) * 4)], d.tipo] as [string, string]).filter(x => !pesa.some(p => p.acusa === x[0] && ['recusou', 'mentiu'].includes(x[0])));
  // quem não prometeu guardar o broche disse um "não" de verdade: perguntar disso seria pegadinha
  if (e.feitos.some(x => x.ato === 'guarda:nao')) for (let i = nega.length - 1; i >= 0; i--) if (nega[i][0] === 'recusou' && nega[i][1] === 'broche') nega.splice(i, 1);
  if (f.pasta === 'devolveu') nega.push([sortear(e) < .5 ? 'pastaVendida' : 'pastaGuardada', 'pasta']);
  if (pega('cachorro') && !pega('cachorro')!.cedo && pega('cachorro')!.como !== 'golpe') nega.push(['cao', 'cachorro']); if (pega('casaco') && !pega('casaco')!.cedo) nega.push(['casaco', 'casaco']);
  while (nega.length) { const [k, t] = nega.splice(Math.floor(sortear(e) * nega.length), 1)[0]; if (!boatos.some(b => b[0] === k && !['cedo', 'golpe'].includes(k))) boatos.push([k, t, { cedo: 'iris', pastaVendida: 'iris', cao: 'otacilio', casaco: 'celeste' }[k] ?? 'zulmira']); }
  boatos.push(['b_mala', 'mala', 'teodoro'], ['b_nunca', 'moeda', 'zulmira'], ['b_cafe', 'moeda', 'nico']);
  const boas = [['g_relogio', 'relogio', 'ademar', f.relogio === 'certo'], ['g_guarda', 'guardachuva', 'otacilio', f.otacilio === 'deu'], ['g_cao', 'cachorro', 'otacilio', pega('cachorro') && !pega('cachorro')!.cedo && pega('cachorro')!.como !== 'perdido']].filter(x => x[3]) as [string, string, string, boolean][];
  const V = (acusa: string, alvo: string, testemunha: string, verdade: boolean): Visita => ({ id: 'aud', pessoa: 'anselmo', tipo: 'audiencia', acusa, alvo, testemunha, verdade });
  const r = pesa.slice(0, 2).map(p => V(p.acusa, p.alvo, p.testemunha, true)); const b = boatos.shift()!; r.push(V(b[0], b[1], b[2], false));
  if (r.length < 3 && boas.length) { const g = boas[Math.floor(sortear(e) * boas.length)]; r.push(V(g[0], g[1], g[2], true)); }
  while (r.length < 3) { const x = boatos.shift()!; r.push(V(x[0], x[1], x[2], false)); }
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(sortear(e) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  // a segunda pergunta do mesmo tipo vem com outras palavras
  const usou = new Set<string>(); for (const v of r) { const k = v.acusa!.replace('2', ''); if (k === 'cedo' || k === 'golpe') { v.acusa = usou.has(k) ? k + '2' : k; usou.add(k); } }
  return r.map((v, i) => ({ ...v, id: 'aud' + (i + 1) }));
}
/** O que o fiscal procura nesta campanha (5ª e 6ª noites). A letra e o cupim decidem, não o nome da coisa. */
export function lista(e: Estado): { tipo: string; letra?: string; real?: boolean }[] {
  if (e.noite < 5 || e.noite > 6) return []; const outra = e.fatos.letra === 'ap' ? 'jb' : 'ap';
  return [{ tipo: 'relogio', letra: e.fatos.relogioRoubado ? outra : e.fatos.letra }, { tipo: 'santo', real: true }, { tipo: 'camera' }];
}
/** O que quem joga já pode saber sobre a coisa e a lista: a câmera se reconhece; relógio e santo, só pela marca. */
export function sabeDaLista(e: Estado, o: Objeto): 'sim' | 'talvez' | null {
  if (!lista(e).some(l => l.tipo === o.tipo)) return null;
  if (o.tipo === 'camera' || o.marcas.includes(OBJETOS[o.tipo].prova!)) return naLista(e, o) ? 'sim' : null;
  return 'talvez';
}
export const naLista = (e: Estado, o: Objeto) => lista(e).some(l => l.tipo === o.tipo && (!l.letra || l.letra === o.v.letra) && (!l.real || !o.v.def));

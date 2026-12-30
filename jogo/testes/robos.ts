// Jogadores automáticos. Uso: npm run robos [-- campanhas]
import { novaCampanha, agir, objeto, marcasDe, naGrade, falta, vencido, alvoCerto, podeSim, encaixar, dizVerdade, naLista, escuro, type Estado, type Acao, type Objeto } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { PESSOAS } from '../src/dados/pessoas.ts';
import { TRENS } from '../src/dados/falas.ts';
import { ECO } from '../src/dados/economia.ts';
export type Estilo = 'aleatorio' | 'afobado' | 'cuidadoso' | 'misto' | 'umavez' | 'ganancioso' | 'sujo' | 'esperto' | 'perfeito';
export const ESTILOS: Estilo[] = ['aleatorio', 'afobado', 'cuidadoso', 'misto', 'umavez', 'ganancioso', 'sujo', 'esperto', 'perfeito'];
// ganancioso: vende tudo, mas olha quem reclama. sujo: vende tudo, não olha ninguém e mente. esperto: vende até a suspeita apertar.
export function jogar(semente: number, estilo: Estilo, cada?: (e: Estado) => void) {
  const e = novaCampanha(semente); let r = semente * 7919 + 13; const s = () => { r = (Math.imul(r, 1664525) + 1013904223) | 0; return (r >>> 0) / 4294967296; };
  const falas: string[] = [], h = { vendasCedo: 0, falta1: 0, perdeu: 0, caixa: [] as number[], min: Array(9).fill(0) as number[] };
  const faz = (a: Acao) => { const n = e.noite, ev = agir(e, a); for (const x of ev) { if (x.t === 'fala' && !x.releitura) falas.push(x.texto); if (x.t === 'fila') h.perdeu += x.perdidos; } if (e.noite === n) h.min[n] = Math.max(h.min[n], e.minutos); cada?.(e); return ev; };
  const V = (o: Objeto) => o.tipo === 'cachorro' ? 90 : OBJETOS[o.tipo].valor;
  const cuidado = ['cuidadoso', 'misto', 'umavez', 'esperto', 'perfeito'].includes(estilo), acerto = estilo === 'perfeito' ? 1 : cuidado ? .9 : estilo === 'afobado' ? .5 : estilo === 'ganancioso' ? .85 : .62;
  const vendeTudo = estilo === 'ganancioso' || estilo === 'sujo'; const forma = (o: Objeto) => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma });
  const arruma = () => {
    const novos = [...e.carrinho].sort((a, b) => V(b) - V(a)); let sol = null;
    while (novos.length && !(sol = encaixar(naGrade(e), novos.map(forma)))) {
      sol = encaixar([], [...e.estante, ...novos].sort((a, b) => V(b) - V(a)).map(forma)); if (sol) { for (const o of [...e.estante]) faz({ t: 'tirar', uid: o.uid }); break; } novos.pop();
    }
    if (estilo === 'aleatorio' && s() < .3 && e.noite > 1) sol = null;
    if (sol) for (const o of [...e.carrinho]) if (sol[o.uid]) faz({ t: 'guardar', uid: o.uid, lugar: sol[o.uid] });
    if (e.noite === 1 && e.carrinho.length) throw new Error('noite 1 não coube'); faz({ t: 'abrir' });
  };
  const carimba = (q: 'sim' | 'nao') => { if (q === 'sim' && !podeSim(e)) q = 'nao'; faz({ t: 'carimbar', qual: q }); if (!e.mesa?.carimbo) faz({ t: 'carimbar', qual: q }); faz({ t: 'confirmar' }); };
  let n = 0;
  while (e.fase !== 'derrota' && e.fase !== 'fim' && n++ < 4000) {
    if (e.fase === 'carta') { h.caixa[e.noite] = e.caixa; faz({ t: 'levantar' }); continue; }
    if (e.fase === 'carrinho') { arruma(); continue; }
    if (e.fase === 'fechamento') { const T = TRENS[e.noite + 1]; if (T) faz({ t: 'trem', id: T[s() < .5 ? 0 : 1].id }); faz({ t: 'dormir' }); continue; }
    const m = e.mesa!, v = m.visita; if (v.tipo === 'cena') { faz({ t: 'seguir' }); continue; }
    if (escuro(e) && s() < (cuidado ? (v.tipo === 'taxa' ? 1 : v.tipo === 'reclama' ? .35 : 0) : .4)) faz({ t: 'iluminar' });
    if (v.tipo === 'audiencia') { const lembra = estilo === 'aleatorio' ? .5 : cuidado ? .92 : .75; const sabe = s() < lembra; carimba(m.modo === 'sem' ? 'nao' : (sabe === !!v.verdade) ? (estilo === 'sujo' && s() < .4 ? 'nao' : 'sim') : 'nao'); continue; }
    if (m.modo === 'sem') { carimba('nao'); continue; }
    if (m.modo === 'cobra') { carimba(estilo === 'sujo' ? (s() < .5 ? 'sim' : 'nao') : s() < .8 ? 'sim' : 'nao'); continue; }
    if (v.id === 'vicente7') { faz({ t: 'trazer', uid: 'mala' }); carimba(s() < .5 ? 'sim' : 'nao'); continue; }
    if (v.tipo === 'taxa') { carimba(m.luz ? (v.verdade ? 'sim' : 'nao') : !cuidado && s() < .5 ? 'sim' : 'nao'); continue; }
    if (v.tipo === 'repara') { carimba(cuidado ? (e.caixa > m.oferta ? 'sim' : 'nao') : s() < .4 ? 'sim' : 'nao'); continue; }
    if (v.tipo === 'vende') {
      if (cuidado) for (const k of marcasDe(m.trazido!)) faz({ t: 'achar', marca: k.ponto }); const suja = naLista(e, m.trazido!) && cuidado && s() < acerto; faz({ t: 'carimbar', qual: 'nao' }); if (e.mesa?.carimbo) faz({ t: 'desfazer' });
      const quer = cuidado ? e.caixa - m.oferta >= 15 && !suja && !m.trazido!.v.def : s() < .5; carimba(quer ? 'sim' : 'nao'); continue;
    }
    const alvo = e.estante.find(o => alvoCerto(v, o));
    if (estilo === 'aleatorio') {
      const o = e.estante[(s() * e.estante.length) | 0]; if (o) faz({ t: 'trazer', uid: o.uid }); if (e.mesa?.pech) { let k = 0; while (e.mesa?.pech && e.mesa.pech.fechou == null && e.mesa.visita === v && k++ < 5) faz({ t: 'propor', preco: e.mesa.pech.oferta * (1 + s()) }); if (e.mesa?.visita !== v) continue; }
      if (alvo && s() < .6 && !e.mesa!.pech) faz({ t: 'trazer', uid: alvo.uid }); if (v.tipo === 'disputa' && s() < .5) faz({ t: 'ouvir', quem: 1 }); carimba(s() < .5 ? 'sim' : 'nao'); continue;
    }
    if (v.tipo === 'compra') {
      const int = PESSOAS[v.pessoa].interesse!; const c = e.estante.filter(o => o.prazo !== null && !['cachorro', 'pasta'].includes(o.tipo) && (vencido(e, o) || vendeTudo || estilo === 'esperto' && e.suspeita < 40) && !(cuidado && naLista(e, o))).sort((a, b) => V(b) * (.85 + .08 * int[b.tipo]) - V(a) * (.85 + .08 * int[a.tipo]))[0];
      if (!c) { carimba('nao'); continue; } faz({ t: 'trazer', uid: c.uid });
      if (cuidado) for (const k of marcasDe(c)) { faz({ t: 'achar', marca: k.ponto }); faz({ t: 'mostrar', marca: k.ponto }); }
      let k = 0; const est = V(c) * (c.v.def ? .8 : 1) * (.85 + .08 * int[c.tipo]); let pede = est * (vendeTudo ? 1.12 : 1.0) * (.92 + s() * .12);
      while (e.mesa?.visita === v && e.mesa.pech && e.mesa.pech.fechou == null && k++ < 6) { const p = e.mesa.pech; if (p.paciencia <= 1) pede = p.oferta; faz({ t: 'propor', preco: Math.max(p.oferta, pede) }); pede = (pede + (e.mesa?.pech?.oferta ?? 0)) / 2; }
      if (e.mesa?.visita === v) carimba('sim'); continue;
    }
    if (v.tipo === 'oferta') {
      if (e.noite === 1) h.falta1 = falta(e); faz({ t: 'trazer', uid: alvo!.uid }); let q: 'sim' | 'nao' = 'nao'; const aperto = falta(e) > (e.noite === ECO.noiteDivida ? 60 : e.noite === 7 ? 0 : 12);
      if (vendeTudo) q = 'sim'; if (estilo === 'misto' && aperto && !alvo!.prometido) q = 'sim'; if (estilo === 'umavez' && !h.vendasCedo) q = 'sim'; if (estilo === 'esperto' && e.suspeita < 40 && v.id !== 'iris7') q = 'sim'; if (v.id === 'iris7' && cuidado && aperto && estilo !== 'cuidadoso') q = 'sim';
      if (q === 'sim') { h.vendasCedo++; faz({ t: 'carimbar', qual: 'nao' }); faz({ t: 'desfazer' }); } carimba(q); continue;
    }
    if (alvo) faz({ t: 'trazer', uid: alvo.uid });
    if (v.tipo === 'guarda') { carimba('sim'); continue; } if (v.tipo === 'pedido') { carimba(cuidado ? (vencido(e, alvo!) || v.id === 'otacilio2' ? 'sim' : s() < .4 ? 'sim' : 'nao') : s() < .5 ? 'sim' : 'nao'); continue; }
    // reclamação e disputa: olha, pergunta, decide
    if (cuidado) { for (const k of marcasDe(alvo!)) faz({ t: 'achar', marca: k.ponto }); faz({ t: 'perguntar', marca: v.tipo === 'disputa' ? 'etiqueta' : marcasDe(alvo!)[0]?.ponto ?? 'etiqueta' }); }
    if (v.tipo === 'disputa') { faz({ t: 'ouvir', quem: 1 }); if (cuidado) faz({ t: 'perguntar', marca: 'etiqueta' }); const certo = s() < Math.min(acerto, estilo === 'perfeito' ? 1 : .85); if (!!dizVerdade(e.mesa!) !== certo) faz({ t: 'ouvir', quem: 0 }); carimba('sim'); continue; }
    if (escuro(e) && e.mesa!.luz) { carimba(v.verdade ? 'sim' : 'nao'); continue; }
    const certo = v.verdade ? 'sim' : 'nao'; carimba((s() < acerto || v.id === 'dalva1') ? certo : certo === 'sim' ? 'nao' : 'sim');
  }
  return { e, falas, h };
}
if (process.argv[1].endsWith('robos.ts')) {
  const N = +(process.argv[2] ?? 2000), p = (x: number) => (100 * x / N).toFixed(0).padStart(3) + '%';
  console.log('estilo'.padEnd(11), 'vence passa3 caixa conf susp fiou perdeu-gente  caixa ao amanhecer 2..7      min 2..6           derrotas');
  for (const est of ESTILOS) {
    let v = 0, p3 = 0, cx = 0, cf = 0, su = 0, fi = 0, pt = 0; const c: Record<string, number> = {}, fim: Record<string, number> = {}, cs = Array(8).fill(0), cn = Array(8).fill(0), mi = Array(8).fill(0), mn = Array(8).fill(0);
    for (let i = 1; i <= N; i++) {
      const { e, h } = jogar(i, est); if (e.fase === 'fim') { v++; cx += e.caixa; const k = e.fatos.final + '/' + e.fatos.sentenca; fim[k] = (fim[k] ?? 0) + 1; } else { const k = e.derrota!.causa + e.noite; c[k] = (c[k] ?? 0) + 1; }
      if (e.noite > 3) p3++; cf += e.confianca; su += e.suspeita; fi += +!!e.fatos.flagra; pt += +!!h.perdeu; for (let k = 2; k <= 7; k++) { if (h.caixa[k] != null) { cs[k] += h.caixa[k]; cn[k]++; } if (h.min[k]) { mi[k] += h.min[k]; mn[k]++; } }
    }
    console.log(est.padEnd(11), p(v), ' ' + p(p3), String((cx / (v || 1)) | 0).padStart(5), (cf / N).toFixed(0).padStart(4), (su / N).toFixed(0).padStart(4), p(fi), p(pt), '   ', [2, 3, 4, 5, 6, 7].map(k => ((cs[k] / (cn[k] || 1)) | 0)).join('/').padEnd(22), [2, 3, 4, 5, 6].map(k => (mi[k] / (mn[k] || 1)) | 0).join('/').padEnd(16), Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, x]) => k + ' ' + p(x).trim()).join(', '), '|', Object.entries(fim).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, x]) => k + ' ' + p(x).trim()).join(', '));
  }
}

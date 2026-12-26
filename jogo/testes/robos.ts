// Jogadores automáticos. Uso: npm run robos [-- campanhas]
import { novaCampanha, agir, objeto, marcasDe, naGrade, falta, vencido, alvoCerto, podeSim, encaixar, type Estado, type Acao } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { PESSOAS } from '../src/dados/pessoas.ts';
import { TRENS } from '../src/dados/falas.ts';
export type Estilo = 'aleatorio' | 'cuidadoso' | 'ganancioso' | 'afobado' | 'misto' | 'umavez';
export function jogar(semente: number, estilo: Estilo, cada?: (e: Estado) => void) {
  const e = novaCampanha(semente); let r = semente * 7919 + 13; const s = () => { r = (Math.imul(r, 1664525) + 1013904223) | 0; return (r >>> 0) / 4294967296; };
  const falas: string[] = []; const h = { vendasCedo: 0, tentacao: 0, fiou: false, faltaIris: [] as number[], falta1: 0, min: [0, 0, 0, 0], perdeu: 0 };
  const faz = (a: Acao) => { const ev = agir(e, a); for (const x of ev) { if (x.t === 'fala') falas.push(x.texto); if (x.t === 'fila') h.perdeu += x.perdidos; } h.min[Math.min(3, e.noite)] = Math.max(h.min[Math.min(3, e.noite)], e.minutos); cada?.(e); return ev; };
  const conta = (o: any) => OBJETOS[o.tipo].valor;
  let n = 0;
  while (e.fase !== 'derrota' && e.fase !== 'fim' && n++ < 2000) {
    if (e.fase === 'carta') { faz({ t: 'levantar' }); continue; }
    if (e.fase === 'carrinho') {
      // valor primeiro; se não couber tudo, solta o que vale menos
      let novos = [...e.carrinho].sort((a, b) => conta(b) - conta(a)); let sol = null;
      const base = () => naGrade(e);
      while (novos.length && !(sol = encaixar(base(), novos.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma }))))) {
        const tudo = [...e.estante, ...novos].sort((a, b) => conta(b) - conta(a)); sol = encaixar([], tudo.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma })));
        if (sol) { for (const o of [...e.estante]) faz({ t: 'tirar', uid: o.uid }); break; } novos.pop();
      }
      if (estilo === 'aleatorio' && s() < .3 && e.noite > 1) sol = null;
      if (sol) for (const o of [...e.carrinho]) if (sol[o.uid]) faz({ t: 'guardar', uid: o.uid, lugar: sol[o.uid] });
      if (e.noite === 1 && e.carrinho.length) throw new Error('noite 1 não coube'); faz({ t: 'abrir' }); continue;
    }
    if (e.fase === 'fechamento') { const T = TRENS[e.noite + 1]; if (T) faz({ t: 'trem', id: T[s() < .5 ? 0 : 1].id }); faz({ t: 'dormir' }); continue; }
    const m = e.mesa!, v = m.visita; if (v.tipo === 'cena') { faz({ t: 'seguir' }); continue; }
    const carimba = (q: 'sim' | 'nao') => { if (q === 'sim' && !podeSim(e)) q = 'nao'; faz({ t: 'carimbar', qual: q }); if (!e.mesa?.carimbo) faz({ t: 'carimbar', qual: q }); faz({ t: 'confirmar' }); };
    if (m.modo === 'sem') { carimba('nao'); continue; }
    if (m.modo === 'cobra') { carimba(estilo === 'ganancioso' ? (s() < .5 ? 'sim' : 'nao') : s() < .8 ? 'sim' : 'nao'); continue; }
    const alvo = e.estante.find(o => alvoCerto(v, o));
    if (estilo === 'aleatorio') {
      const o = e.estante[(s() * e.estante.length) | 0]; if (o) faz({ t: 'trazer', uid: o.uid }); if (e.mesa?.pech) { let k = 0; while (e.mesa?.pech && e.mesa.pech.fechou == null && e.mesa.visita === v && k++ < 5) faz({ t: 'propor', preco: e.mesa.pech.oferta * (1 + s()) }); if (e.mesa?.visita !== v) continue; }
      if (alvo && s() < .6 && !e.mesa!.pech) faz({ t: 'trazer', uid: alvo.uid }); carimba(s() < .5 ? 'sim' : 'nao'); continue;
    }
    const cuidado = estilo === 'cuidadoso' || estilo === 'misto' || estilo === 'umavez';
    if (v.tipo === 'compra') {
      const int = PESSOAS[v.pessoa].interesse!; const c = e.estante.filter(o => o.prazo !== null && (estilo === 'ganancioso' || vencido(e, o))).sort((a, b) => conta(b) * (.85 + .08 * int[b.tipo]) - conta(a) * (.85 + .08 * int[a.tipo]))[0];
      if (!c) { carimba('nao'); continue; } faz({ t: 'trazer', uid: c.uid });
      if (cuidado) for (const k of marcasDe(c)) { faz({ t: 'achar', marca: k.ponto }); faz({ t: 'mostrar', marca: k.ponto }); }
      let k = 0; const est = conta(c) * (c.v.def ? .8 : 1) * (.85 + .08 * int[c.tipo]); let pede = est * (estilo === 'ganancioso' ? 1.12 : 1.0) * (.92 + s() * .12);
      while (e.mesa?.visita === v && e.mesa.pech && e.mesa.pech.fechou == null && k++ < 6) { const p = e.mesa.pech; if (p.paciencia <= 1) pede = p.oferta; faz({ t: 'propor', preco: Math.max(p.oferta, pede) }); pede = (pede + (e.mesa?.pech?.oferta ?? 0)) / 2; }
      if (e.mesa?.visita === v) carimba('sim'); continue;
    }
    if (v.tipo === 'oferta') { h.faltaIris.push(falta(e)); faz({ t: 'trazer', uid: alvo!.uid }); let q: 'sim' | 'nao' = 'nao'; if (estilo === 'ganancioso') q = 'sim'; if (estilo === 'misto' && (falta(e) > (e.noite === 3 ? 60 : 12)) && !alvo!.prometido) q = 'sim'; if (estilo === 'umavez' && !h.vendasCedo) q = 'sim'; if (q === 'sim') { h.vendasCedo++; faz({ t: 'carimbar', qual: 'nao' }); faz({ t: 'desfazer' }); } carimba(q); continue; }
    if (alvo) faz({ t: 'trazer', uid: alvo.uid });
    if (v.tipo === 'guarda') { carimba('sim'); continue; } if (v.tipo === 'pedido') { carimba(cuidado ? 'sim' : 'nao'); continue; }
    // reclamação: olha, pergunta, decide. O cuidadoso acerta 9 em 10.
    if (cuidado) { for (const k of marcasDe(alvo!)) faz({ t: 'achar', marca: k.ponto }); faz({ t: 'perguntar', marca: marcasDe(alvo!)[0]?.ponto ?? 'etiqueta' }); }
    const acerto = cuidado ? .9 : estilo === 'afobado' ? .5 : .62; const certo = v.verdade ? 'sim' : 'nao'; carimba((s() < acerto || v.id === 'dalva1') ? certo : certo === 'sim' ? 'nao' : 'sim');
  }
  return { e, falas, h };
}
if (process.argv[1].endsWith('robos.ts')) {
  const N = +(process.argv[2] ?? 4000);
  console.log('estilo'.padEnd(12), 'vence', ' caixa', 'conf', 'susp', 'fiou', 'flagra', ' falta(iris3)', 'falta(iris1)', 'min n2/n3', 'perdeu gente', 'causas');
  for (const est of ['aleatorio', 'afobado', 'cuidadoso', 'misto', 'umavez', 'ganancioso'] as Estilo[]) {
    let v = 0, cx = 0, cf = 0, su = 0, fi = 0, fl = 0; const c: Record<string, number> = {}, fa: number[] = []; let f1 = 0, m2 = 0, m3 = 0, pt = 0;
    for (let i = 1; i <= N; i++) { const { e, h } = jogar(i, est); if (e.fase === 'fim') { v++; cx += e.caixa; } else { const k = e.derrota!.causa + e.noite; c[k] = (c[k] ?? 0) + 1; } cf += e.confianca; f1 += h.faltaIris[0] ?? 0; m2 += h.min[2]; m3 += h.min[3]; pt += +!!h.perdeu; su += e.suspeita; fi += +!!e.fiou; fl += +!!e.fatos.flagra; if (h.faltaIris.length === 3) fa.push(h.faltaIris[2]); }
    const p = (x: number) => (100 * x / N).toFixed(0).padStart(3) + '%'; fa.sort((a, b) => a - b);
    console.log(est.padEnd(12), p(v), String((cx / (v || 1)) | 0).padStart(5), (cf / N).toFixed(0).padStart(4), (su / N).toFixed(0).padStart(4), p(fi), p(fl), '   ', [fa[(fa.length * .2) | 0], fa[fa.length >> 1], fa[(fa.length * .8) | 0]].join('/'), '  ', (f1 / N).toFixed(0), '  ', (m2 / N).toFixed(0) + '/' + (m3 / N).toFixed(0), p(pt), '  ', Object.entries(c).map(([k, x]) => k + ' ' + p(x).trim()).join(', '));
  }
}

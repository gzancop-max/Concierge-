// Fotos e conferência das noites 4 a 7, ponto a ponto. Uso: node testes/noites.mjs [formato] [pontos separados por vírgula]
import { navegador, pagina, continua, ate, confere, livre, FOTOS } from './comum.mjs';
const [, , f = 'mesa', so, gestos = ''] = process.argv; // terceiro argumento: também faz o gesto daquele ponto (lanterna, lista, livro, ouvir)
const PONTOS = ['carrinho4', 'dalva4', 'disputa4', 'otacilio4', 'fechamento4', 'carta4', 'nico5', 'ademar5', 'iris5', 'anselmo5', 'caetano5', 'voz6', 'fiscal6', 'otacilio6', 'caetano7', 'iris7', 'celeste7', 'aud1', 'vicente7', 'fechamento7', 'fim'];
/** Uma semente em que o ponto existe. */
export function acha(ponto) {
  const ids = { voz6: ['dalva6', 'teodoro6', 'ruth6', 'iris6'], fiscal6: ['anselmo6', 'ademar6'] }[ponto] ?? [ponto];
  for (const exige of [true, false]) for (let s = 1; s < 60; s++) for (const id of ids) try { const e = ate(id, s, e => { if (e.noite > 2) { e.caixa = Math.max(e.caixa, 160); e.confianca = Math.max(e.confianca, 60); e.estante = e.estante.filter(o => !['radio', 'livro', 'acordeao', 'bule', 'filtro'].includes(o.tipo)); } }); if (exige && e.mesa?.modo && e.mesa.modo !== 'normal') continue; return e; } catch {}
  throw new Error('sem semente para ' + ponto);
}
if (process.argv[1].endsWith('noites.mjs')) {
  const b = await navegador(); let ruins = 0;
  for (const x of so ? so.split(',') : PONTOS) {
    const e = acha(x), p = await pagina(b, f, { partida: e });
    try {
      await p.click('.menu .placa >> nth=0'); await p.waitForTimeout(700); await livre(p).catch(() => {}); await p.waitForTimeout(x.startsWith('carrinho') ? 900 : 2600);
      const faz = { voz6: '[data-f="acao-Lanterna"]', ademar5: '.canto.lista', aud1: '.canto.lista', disputa4: '.acoes .latao' }[x];
      if (faz && gestos) { await p.click(faz); await p.waitForTimeout(1500); await livre(p); await p.waitForTimeout(1500); }
      if (x === 'fim' && gestos) { await p.waitForTimeout(6000); await p.screenshot({ path: `${FOTOS}n-${f}-fim-1.png` }); for (const i of [2, 3]) { await p.click('[data-f="seguir-final"]'); await p.waitForTimeout(1800); await p.screenshot({ path: `${FOTOS}n-${f}-fim-${i}.png` }); } }
      const r = await confere(p); await p.screenshot({ path: `${FOTOS}n-${f}-${x}${gestos}.png` });
      if (r.length || p.erros.length) ruins++; console.log(r.length || p.erros.length ? 'RUIM' : 'ok  ', x, ...r.map(k => '\n     ' + k), ...p.erros.map(k => '\n     ERRO ' + k));
    } catch (k) { ruins++; console.log('FALHOU', x, k.message, p.erros); }
    await p.context().close();
  }
  await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);
}

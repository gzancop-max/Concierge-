// Perde cada noite pela tela, do livro-caixa até a derrota, e volta a jogar. Uso: node testes/derrota.mjs [formato|todos]
import { navegador, pagina, ate, continua, confere, FOTOS, TAM } from './comum.mjs';
import { acha } from './noites.mjs';
const qual = process.argv[2] ?? 'todos', b = await navegador(); let ruins = 0;
for (const f of qual === 'todos' ? Object.keys(TAM) : [qual]) for (const n of [1, 2, 3, 4, 5, 6, 7]) {
  const e = n < 4 ? ate('fechamento' + n) : n === 7 ? acha('fechamento7') : acha('fechamento4'); e.noite = n; e.caixa = 0; e.fiou = n === 3 || n === 7 ? 0 : 2;
  const comeco = ate('carrinho1'); if ('semente' in e) comeco.semente = e.semente; const p = await pagina(b, f, { partida: e, noites: Array.from({ length: n }, (_, i) => ({ ...structuredClone(comeco), noite: i + 1 })) });
  try {
    await continua(p); await p.waitForSelector('.fecha', { timeout: 15000 }); await p.click('.fecha .placa'); await p.waitForSelector('.derrota', { timeout: 25000 }); await p.waitForTimeout(700);
    const r = [...(await confere(p)), ...p.erros]; if ((await p.locator('.derrota .sub', { hasText: 'jogadas de novo' }).count()) !== (n > 1 ? 1 : 0)) r.push('aviso das noites seguintes'); await p.screenshot({ path: `${FOTOS}derrota-${f}-${n}.png` }); await p.click('.derrota .bilh'); await p.waitForFunction(() => window.__jogo.scene.getScene('balcao').e?.noite === 1 && !document.querySelector('.tela:not(.sai)'), null, { timeout: 15000 });
    if (r.length) ruins++; console.log(r.length ? 'RUIM' : 'ok  ', f, n + 'ª noite', r.join(' | '));
  } catch (k) { ruins++; console.log('FALHOU', f, n + 'ª noite', k.message.split('\n')[0], p.erros); await p.screenshot({ path: `${FOTOS}derrota-${f}-${n}.png` }); }
  await p.context().close();
}
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

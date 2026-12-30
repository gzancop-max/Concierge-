// Jogador parado, com as dicas ligadas: toda frase que aparece sozinha, em cada visita e em cada carrinho das 7 noites, antes e depois de pôr a coisa no balcão. Nada pode ficar embaixo dela.
// Uso: node testes/parado.mjs [formato] [visita]
import { navegador, pagina, livre, confere, FOTOS } from './comum.mjs';
import { leitor, JOGADAS } from './leitor.ts';
import { alvoCerto } from '../src/regras/jogo.ts';
const [, , f = 'em-pe', so] = process.argv, casos = new Map();
for (const j of [JOGADAS.bem, {}, JOGADAS.simATudo]) for (let s = 1; s <= 200; s++) leitor(s, j, k => {
  if (k.fase === 'carrinho' && k.carrinho.length && !casos.has('carrinho' + k.noite)) casos.set('carrinho' + k.noite, structuredClone(k));
  const m = k.mesa; if (!m || k.fase !== 'balcao' || m.item && !m.trazido || m.carimbo || m.perguntou) return;
  const gemeo = m.trazido && k.estante.some(o => alvoCerto(m.visita, o)), id = m.visita.id + (m.modo !== 'normal' ? '-' + m.modo : '') + (gemeo ? ' (com outro igual)' : '');
  if (!casos.has(id)) casos.set(id, structuredClone(k));
});
const lista = [...casos].filter(([v]) => !so || so.split(',').some(x => v.startsWith(x))).sort((a, b) => a[1].noite - b[1].noite); let b = await navegador(), n = 0, ruins = 0, frases = 0;
console.log(lista.length, 'visitas'); const ditas = new Set();
for (const [v, e] of lista) for (const texto of [1, 1.25, 1.5]) {
  if (++n % 15 === 0) { await b.close(); b = await navegador(); }
  const p = await pagina(b, f, { partida: e, opcoes: { som: 0, musica: 0, texto } }), r = [];
  const ve = async onde => {
    await p.evaluate(() => { window.__jogo.scene.getScene('balcao').parado = 60; }); await p.waitForTimeout(900);
    const t = await p.evaluate(() => { const z = document.querySelector('.zul:not([hidden])'); return z?.offsetWidth ? z.textContent.trim() : ''; });
    if (t) { frases++; ditas.add(t); } let mal = await confere(p); if (mal.length) { await p.waitForTimeout(900); mal = await confere(p); } // o que passa sozinho não conta
    for (const x of mal) r.push(`${onde}${t ? ` “${t.slice(0, 30)}”` : ''}: ${x}`);
    await p.screenshot({ path: `${FOTOS}p-${f}-${v.replace(/\W+/g, '_')}-${texto}-${onde}.png` });
  };
  try {
    await p.click('.menu .placa >> nth=0'); await livre(p); await p.waitForTimeout(2300); await ve('chega');
    const q = await p.evaluate(() => { const s = window.__jogo.scene.getScene('balcao'), m = s.e.mesa; if (s.e.fase === 'carrinho') { const c = s.pecas.get(s.e.carrinho[0].uid).c; return { x: c.x, y: c.y }; } if (!m || m.trazido || m.item) return null; const o = s.pecaDoPedido(); return o && { x: o.x + o.w / 2, y: o.y + o.h / 2 }; });
    if (q) { await p.mouse.click(q.x, q.y); await p.waitForTimeout(1700); await livre(p); await p.waitForTimeout(700); await ve('objeto'); }
  } catch (k) { r.push('FALHOU ' + k.message.split('\n')[0]); }
  r.push(...p.erros); if (r.length) ruins++;
  console.log(r.length ? 'RUIM' : 'ok  ', v, Math.round(texto * 100) + '%', ...r.map(x => '\n     ' + x)); await p.context().close();
}
await b.close(); console.log(`${frases} dicas vistas, ${ditas.size} diferentes`); console.log(ruins ? `${ruins} de ${n} com problema` : `${n} certas`); process.exit(ruins ? 1 : 0);

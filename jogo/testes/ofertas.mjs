// Em toda visita das 7 noites em que o cliente quer uma coisa da estante: ela está à vista, um toque no meio dela a traz ao balcão, e as fichas aparecem inteiras.
// Visitas com fichas (ofertas, pedidos, o tio): letra de 100, 110, 125 e 150%, com e sem dicas, com a coisa em até dois lugares da estante. As outras: 100 e 150%.
// Uso: node testes/ofertas.mjs [formato] [visita]
import { navegador, pagina, alvoDe, livre, FOTOS } from './comum.mjs';
import { leitor, JOGADAS } from './leitor.ts';
import { contaDaOferta } from '../src/regras/conta.ts';
const [, , f = 'em-pe', so] = process.argv, b = await navegador(); let ruins = 0, n = 0;
const casos = new Map(), lugar = e => JSON.stringify(alvoDe(e).lugar);
for (const j of [{}, JOGADAS.bem]) for (let s = 1; s <= 250; s++) leitor(s, j, k => {
  const m = k.mesa; if (!m || k.fase !== 'balcao' || m.modo !== 'normal' || m.item || m.carimbo || m.trazido || m.perguntou || ['compra', 'cena'].includes(m.visita.tipo) || !alvoDe(k)) return;
  const l = casos.get(m.visita.id) ?? [], fichas = !!contaDaOferta(k); if (l.length >= (fichas ? 2 : 1) || l.some(x => lugar(x.e) === lugar(k))) return;
  casos.set(m.visita.id, [...l, { e: structuredClone(k), fichas }]);
});
const lista = [...casos].filter(([v]) => !so || so.split(',').includes(v)).sort(([, a], [, b]) => a[0].e.noite - b[0].e.noite);
console.log(`${lista.length} visitas:`, lista.map(([v, l]) => v + (l[0].fichas ? '*' : '')).join(' '));
const olha = p => p.evaluate(() => {
  const s = window.__jogo.scene.getScene('balcao'), q = s.e.mesa && s.pecaDoPedido(), c = document.querySelector('.conta-oferta:not([hidden])'), r = c?.getBoundingClientRect();
  const cobre = (a, x) => { const b = x.getBoundingClientRect(); return b.width ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / (b.width * b.height) : 0; };
  const papeis = [...document.querySelectorAll('.conta-oferta p:not([hidden]),.conta-oferta .lados,.zul')].filter(x => !x.closest('[hidden]')).map(x => x.getBoundingClientRect()).filter(x => x.width);
  const area = q && papeis.reduce((t, k) => t + Math.max(0, Math.min(q.x + q.w, k.right) - Math.max(q.x, k.left)) * Math.max(0, Math.min(q.y + q.h, k.bottom) - Math.max(q.y, k.top)), 0) / (q.w * q.h);
  return { q, tapa: q ? +area.toFixed(2) : 0, item: s.e.mesa?.item, lados: !!c?.querySelector('.lados'), fora: r && r.width ? r.top < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 : false,
    botao: r && r.width ? [...document.querySelectorAll('.acoes button,.pular,.canto')].filter(x => x.offsetWidth && papeis.some(k => cobre(k, x) > .25)).map(x => x.textContent.trim()) : [] };
});
for (const [v, l] of lista) for (const [i, { e, fichas }] of l.entries()) for (const texto of fichas ? [1, 1.1, 1.25, 1.5] : [1, 1.5]) for (const semDicas of fichas ? [false, true] : [false]) {
  const p = await pagina(b, f, { partida: e, semDicas, opcoes: { som: 0, musica: 0, texto } }), nome = `${v}${i ? ' (outro lugar)' : ''} ${Math.round(texto * 100)}%${semDicas ? '' : ' dicas'}`; n++;
  try {
    await p.click('.menu .placa >> nth=0'); await livre(p); await p.waitForTimeout(3000);
    const a = await olha(p), r = [];
    await p.screenshot({ path: `${FOTOS}o-${f}-${v}${i || ''}-${texto}${semDicas ? '' : '-dicas'}.png` });
    if (!a.q) r.push('o objeto pedido não está na estante');
    else {
      if (a.tapa > .3) r.push(`objeto pedido tapado em ${Math.round(a.tapa * 100)}%`);
      if (a.botao.length || a.fora) r.push(`papel sobre ${a.botao} ${a.fora ? 'ou fora da tela' : ''}`);
      await p.mouse.click(a.q.x + a.q.w / 2, a.q.y + a.q.h / 2); await p.waitForTimeout(1800); await livre(p); await p.waitForTimeout(900);
      const d = await olha(p); await p.screenshot({ path: `${FOTOS}o-${f}-${v}${i || ''}-${texto}${semDicas ? '' : '-dicas'}-b.png` });
      if (!d.item) r.push('o toque no meio não trouxe o objeto'); else if (fichas && !d.lados) r.push('as fichas não apareceram com o objeto no balcão');
      if (d.botao.length || d.fora) r.push(`no balcão: papel sobre ${d.botao} ${d.fora ? 'ou fora da tela' : ''}`);
    }
    if (r.length || p.erros.length) ruins++; console.log(r.length || p.erros.length ? 'RUIM' : 'ok  ', nome, a.lados ? 'fichas' : fichas ? 'linha' : '', ...r.map(k => '\n     ' + k), ...p.erros);
  } catch (k) { ruins++; console.log('FALHOU', nome, k.message); }
  await p.context().close();
}
await b.close(); console.log(ruins ? `${ruins} de ${n} com problema` : `${n} certas`); process.exit(ruins ? 1 : 0);

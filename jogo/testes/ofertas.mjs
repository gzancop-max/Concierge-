// Toda oferta e pedido, de 100% a 150%, com e sem dicas: o objeto pedido está à vista, um toque no meio dele o traz ao balcão, e aí as fichas aparecem inteiras.
// Uso: node testes/ofertas.mjs [formato] [visita]
import { navegador, pagina, ate, alvoDe, livre, FOTOS } from './comum.mjs';
import { acha } from './noites.mjs';
import { leitor } from './leitor.ts';
const [, , f = 'em-pe', so] = process.argv, b = await navegador(); let ruins = 0, n = 0;
const VISITAS = so ? [so] : ['iris1', 'iris2', 'iris3', 'iris5', 'iris7', 'otacilio4', 'celeste4', 'iris4'];
const olha = p => p.evaluate(() => {
  const s = window.__jogo.scene.getScene('balcao'), q = s.e.mesa && s.pecaDoPedido(), c = document.querySelector('.conta-oferta:not([hidden])'), r = c?.getBoundingClientRect();
  const cobre = (a, x) => { const b = x.getBoundingClientRect(); return b.width ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / (b.width * b.height) : 0; };
  const papeis = [...document.querySelectorAll('.conta-oferta p:not([hidden]),.conta-oferta .lados,.zulmira,.dica')].filter(x => !x.closest('[hidden]')).map(x => x.getBoundingClientRect()).filter(x => x.width);
  const area = q && papeis.reduce((t, k) => t + Math.max(0, Math.min(q.x + q.w, k.right) - Math.max(q.x, k.left)) * Math.max(0, Math.min(q.y + q.h, k.bottom) - Math.max(q.y, k.top)), 0) / (q.w * q.h);
  return { q, tapa: q ? +area.toFixed(2) : 0, item: s.e.mesa?.item, lados: !!c?.querySelector('.lados'), fora: r && r.width ? r.top < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 : false,
    botao: r && r.width ? [...document.querySelectorAll('.acoes button,.pular,.canto')].filter(x => x.offsetWidth && papeis.some(k => cobre(k, x) > .25)).map(x => x.textContent.trim()) : [] };
});
for (const v of VISITAS) for (const texto of [1, 1.1, 1.25, 1.5]) for (const semDicas of v === 'iris1' ? [false, true] : [true]) {
  let e; for (let s = 5; s < 80 && !e; s++) try { const k = ate(v, s); if (alvoDe(k)) e = k; } catch { /* outra semente */ }
  if (!e) try { const k = acha(v); if (alvoDe(k)) e = k; } catch { /* visita rara */ }
  if (!e) for (let s = 1; s < 400 && !e; s++) leitor(s, {}, k => { if (!e && k.mesa?.visita.id === v && k.mesa.modo === 'normal' && !k.mesa.item && !k.mesa.carimbo && alvoDe(k)) e = structuredClone(k); });
  if (!e) { console.log('FALTOU partida com', v); ruins++; break; }
  const p = await pagina(b, f, { partida: e, semDicas, opcoes: { som: 0, musica: 0, texto } }), nome = `${v} ${Math.round(texto * 100)}%${semDicas ? '' : ' dicas'}`; n++;
  try {
    await p.click('.menu .placa >> nth=0'); await livre(p); await p.waitForTimeout(3000);
    const a = await olha(p), r = [];
    await p.screenshot({ path: `${FOTOS}o-${f}-${v}-${texto}${semDicas ? '' : '-dicas'}.png` });
    if (!a.q) r.push('o objeto pedido não está na estante');
    else {
      if (a.tapa > .3) r.push(`objeto pedido tapado em ${Math.round(a.tapa * 100)}%`);
      if (a.botao.length || a.fora) r.push(`papel sobre ${a.botao} ${a.fora ? 'ou fora da tela' : ''}`);
      await p.mouse.click(a.q.x + a.q.w / 2, a.q.y + a.q.h / 2); await p.waitForTimeout(1800); await livre(p); await p.waitForTimeout(900);
      const d = await olha(p); await p.screenshot({ path: `${FOTOS}o-${f}-${v}-${texto}${semDicas ? '' : '-dicas'}-b.png` });
      if (!d.item) r.push('o toque no meio não trouxe o objeto'); else if (!d.lados) r.push('as fichas não apareceram com o objeto no balcão');
      if (d.botao.length || d.fora) r.push(`no balcão: papel sobre ${d.botao} ${d.fora ? 'ou fora da tela' : ''}`);
    }
    if (r.length || p.erros.length) ruins++; console.log(r.length || p.erros.length ? 'RUIM' : 'ok  ', nome, a.lados ? 'fichas' : 'linha', ...r.map(k => '\n     ' + k), ...p.erros);
  } catch (k) { ruins++; console.log('FALHOU', nome, k.message); }
  await p.context().close();
}
await b.close(); console.log(ruins ? `${ruins} de ${n} com problema` : `${n} certas`); process.exit(ruins ? 1 : 0);

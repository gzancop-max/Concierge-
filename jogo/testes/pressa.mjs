// A segunda rodada desajeitada: quem continua batendo no mesmo lugar, ou segura o toque ou o Enter, não pula o fechamento, as cartas, a derrota nem o final, e não apaga a partida.
// Uso: node testes/pressa.mjs [formato]
import { navegador, pagina, ate, livre, FOTOS, TAM } from './comum.mjs';
import { acha } from './noites.mjs';
import { agir } from '../src/regras/jogo.ts';
const b = await navegador(); let ruins = 0;
const diz = (n, bom, x = '') => { if (!bom) ruins++; console.log(bom ? 'ok  ' : 'RUIM', n, x); };
const MIN = 900; // o tempo em que uma tela nova não pode sumir sozinha debaixo de quem bate sem olhar
/** Anota quando cada tela nasce e quando sai. */
const vigia = p => p.evaluate(() => {
  const T = (window.__telas = []), nome = t => t.querySelector('h1,h2')?.textContent.slice(0, 40) ?? t.className;
  const ve = () => { const t = [...document.querySelectorAll('.tela:not(.sai)')].at(-1), n = t ? nome(t) : '', u = T.at(-1); if ((u?.n ?? '') !== n) { if (u && !u.fim) u.fim = performance.now(); T.push({ n, ini: performance.now() }); } };
  ve(); setInterval(ve, 16);
});
const telas = p => p.evaluate(() => window.__telas.filter(t => t.n).map(t => [t.n, t.fim ? Math.round(t.fim - t.ini) : null]));
const guardado = p => p.evaluate(() => ({ e: JSON.parse(localStorage.getItem('odva.v1.partida')), n: Object.keys(localStorage).filter(k => /noite\d/.test(k)).length }));
const noites = [1, 2, 3].map(n => { const e = ate('carrinho' + n); return e; });
const derrotado = () => { const e = ate('fechamento3'); e.caixa = 0; e.fiado = 0; e.trem[4] ??= 'x'; return e; };
for (const f of process.argv[2] ? [process.argv[2]] : Object.keys(TAM)) {
  const dedo = TAM[f][2];
  for (const jeito of ['bate', 'enter']) for (const [nome, e] of [['fechamento 2', ate('fechamento2')], ['derrota na 3ª', derrotado()], ['cartas 3', ate('carta2')], ['final', acha('fim')]]) {
    const p = await pagina(b, f, { partida: e, noites, semDicas: true }); await p.click('.menu .placa >> nth=0');
    const sel = '.tela:not(.sai):not(.menu) .placa'; await p.waitForSelector(sel, { timeout: 60000 }); await p.waitForTimeout(1600);
    if (await p.locator('.escolha .bilh').count()) await p.locator('.escolha .bilh').first().click();
    const bt = p.locator(sel).last(); await bt.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); const q = await bt.boundingBox(), x = q.x + q.width / 2, y = q.y + q.height / 2;
    await vigia(p); if (jeito === 'enter') { await bt.focus(); }
    const t0 = Date.now(); // cinco segundos sem parar
    while (Date.now() - t0 < 5000) { if (jeito === 'enter') await p.keyboard.down('Enter'); else if (dedo) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(jeito === 'enter' ? 40 : 140); }
    if (jeito === 'enter') await p.keyboard.up('Enter'); await p.screenshot({ path: `${FOTOS}pressa-${f}-${nome.replace(/\W+/g, '')}-${jeito}.png` });
    const t = await telas(p), g = await guardado(p), voou = t.slice(1).filter(([, ms]) => ms != null && ms < MIN);
    const perdeu = nome.startsWith('derrota') && (g.n < 3 || g.e?.fase !== 'derrota');
    diz(`${f} ${nome} ${jeito}`, !voou.length && !perdeu && !p.erros.length, JSON.stringify(t) + (perdeu ? ' APAGOU ' + g.n + ' ' + g.e?.fase : '') + p.erros.join('|'));
    // e depois de parar, um toque só funciona
    const antes = (await telas(p)).length, aberto = await p.locator(sel).count(); if (aberto && !nome.startsWith('derrota')) { await p.waitForTimeout(700); await p.locator(sel).last().click(); await p.waitForTimeout(700); const d = await telas(p); diz(`${f} ${nome} ${jeito}: um toque basta`, d.length > antes || d.at(-1)[1] != null, ''); }
    await p.context().close();
  }
  { // o dedo que segurou o último carimbo da noite continua na tela
    const e = ate('fechamento1'); const u = ate(e.fila.at(-1).id); agir(u, { t: 'carimbar', qual: 'nao' }); agir(u, { t: 'confirmar' }); // recusada a primeira oferta, a próxima recusa fecha a noite
    const p = await pagina(b, f, { partida: u, semDicas: true }); await p.click('.menu .placa >> nth=0'); await livre(p); await p.waitForTimeout(1200); await vigia(p);
    const c = await p.evaluate(() => window.__jogo.scene.getScene('balcao').d.carimbo[1]), cdp = await p.context().newCDPSession(p), toque = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    if (dedo) await toque('touchStart', [{ x: c.x, y: c.y }]); else { await p.mouse.move(c.x, c.y); await p.mouse.down(); }
    await p.waitForSelector('.fecha', { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(1500); if (dedo) await toque('touchEnd', []); else await p.mouse.up(); await p.waitForTimeout(1200);
    const t = await telas(p); await p.screenshot({ path: `${FOTOS}pressa-${f}-segurou.png` }); diz(`${f} dedo que não larga o último carimbo (${u.mesa.visita.id})`, t.length <= 1 && !p.erros.length, JSON.stringify([t, await p.evaluate(() => window.__jogo.scene.getScene('balcao').e.fase)])); await p.context().close(); }
}
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

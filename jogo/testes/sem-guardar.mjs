// Onde o navegador não deixa guardar, a partida segue na memória: perde na 2ª noite e volta à 1ª sem recarregar.
// Uso: node testes/moldura.mjs dist 4330, e depois MOLDURA=1 PORTA=4330 node testes/sem-guardar.mjs
import { navegador, pagina, ate, livre, FOTOS } from './comum.mjs';
const b = await navegador(), p = await pagina(b, 'em-pe'), aviso = await p.locator('.sem-guardar').count();
await p.click('.menu .placa >> nth=0'); await p.waitForTimeout(1500);
const e = ate('fechamento2'); e.caixa = 0; e.fiou = 2;
await p.evaluate(e => { window.__jogo.scene.getScene('balcao').largarTudo(); document.querySelectorAll('.tela').forEach(t => t.remove()); window.__jogo.scene.getScene('balcao').iniciar(e, false); }, e);
await p.waitForSelector('.fecha', { timeout: 20000 }); await p.click('.fecha .placa'); await p.waitForSelector('.derrota .bilh', { timeout: 25000 }); await p.waitForTimeout(700);
const noites = await p.locator('.derrota .bilh').count(); await p.screenshot({ path: FOTOS + 'sem-guardar.png' }); await p.click('.derrota .bilh'); await p.waitForTimeout(3000); await livre(p);
const n = await p.evaluate(() => window.__jogo.scene.getScene('balcao').e.noite), ok = aviso === 1 && noites >= 1 && n === 1 && !p.erros.length;
console.log(ok ? 'ok  ' : 'RUIM', { aviso, noites, voltouA: n, erros: p.erros }); await b.close(); process.exit(ok ? 0 : 1);

// Faz ao pé da letra cada dica com mão, no instante em que aparece, saindo de situações incomuns: estante mal arrumada, objeto errado no balcão, toque em vez de arrasto.
// Cada gesto tem de mudar alguma coisa; quem segue as dicas chega ao fim do passo. Uso: node testes/seguir.mjs [formato]
import { navegador, pagina, ate, traz, livre, FOTOS, TAM } from './comum.mjs';
import { agir, naGrade } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { lugares } from '../src/regras/estante.ts';
const b = await navegador(); let ruins = 0;
const diz = (n, bom, x = '') => { if (!bom) ruins++; console.log(bom ? 'ok  ' : 'RUIM', n, x); };
/** A 1ª noite com uma peça já guardada em cada lugar possível, bom ou ruim. */
const arrumacoes = () => ['gca', 'mala'].flatMap(u => { const o = ate('carrinho1').carrinho.find(o => o.uid === u); return lugares(naGrade(ate('carrinho1')), u, OBJETOS[o.tipo].forma, [0, 1, 2, 3]).map(l => { const e = ate('carrinho1'); agir(e, { t: 'guardar', uid: u, lugar: l }); return [`${u} em ${l.l},${l.c} giro ${l.giro}`, e]; }).filter(([, e]) => e.carrinho.length === 1); });
const trava = e => { const f = lugares(naGrade(e), 'x', OBJETOS[e.carrinho[0].tipo].forma, [0, 1, 2, 3]); return !f.length; };
const errado = id => { const e = ate(id), v = e.mesa.visita, o = e.estante.find(o => o.tipo !== v.alvo); agir(e, { t: 'trazer', uid: o.uid }); return e; };
const todas = arrumacoes(), travadas = todas.filter(([, e]) => trava(e)), livres = todas.filter(([, e]) => !trava(e)).filter((_, i) => i % 9 === 0);
for (const f of process.argv[2] ? [process.argv[2]] : Object.keys(TAM)) {
  const dedo = TAM[f][2];
  const casos = [...travadas.map(([n, e]) => ['travada: ' + n, e, 'carrinho']), ...livres.map(([n, e]) => [n, e, 'carrinho']), ['só com toques', ate('carrinho1'), 'carrinho', 'toque'],
    ['objeto errado, Dalva', errado('dalva1'), 'visita'], ['objeto errado, Teodoro', errado('teodoro1'), 'visita'], ['perguntou antes, Dalva', traz(ate('dalva1'), false, true), 'visita'], ['pechincha', (() => { const e = ate('caetano3'); for (const o of e.estante) if (o.prazo !== null) { agir(e, { t: 'trazer', uid: o.uid }); if (e.mesa.pech) break; } return e; })(), 'uma'], ...(dedo ? [] : [['lista', ate('ademar5'), 'uma']])] /* no celular o botão da lista pisca, sem mão */;
  for (const [nome, e, alvo, modo] of casos) {
    const p = await pagina(b, f, { partida: e }), cdp = await p.context().newCDPSession(p); await (dedo ? p.locator('.menu .placa').first().tap() : p.click('.menu .placa >> nth=0')); await livre(p); // com o dedo do começo ao fim: a mão segue o último ponteiro
    const toque = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), baixa = async (x, y) => (dedo ? toque('touchStart', [{ x, y }]) : (await p.mouse.move(x, y), p.mouse.down())), vai = (x, y) => (dedo ? toque('touchMove', [{ x, y }]) : p.mouse.move(x, y)), solta = () => (dedo ? toque('touchEnd', []) : p.mouse.up());
    const ve = () => p.evaluate(() => { const s = window.__jogo.scene.getScene('balcao'), d = document.querySelector('.dedo'), z = document.querySelector('.zul'); return { g: d && !d.hidden ? { ...d.dataset } : null, frase: z && !z.hidden ? z.textContent : '', tela: !!document.querySelector('.tela:not(.sai)'), livre: !s.ocupado, fase: s.e.fase, visita: s.e.mesa?.visita.id, est: JSON.stringify([!!document.querySelector('.tela:not(.sai)'), s.e.fase, s.e.estante.map(o => [o.uid, o.lugar, o.marcas]), s.e.carrinho.length, s.e.mesa && [s.e.mesa.item, s.e.mesa.perguntou, s.e.mesa.carimbo, s.e.mesa.pech?.rodadas], s.preco, s.sel, [...s.pecas.values()].map(q => q.giro), [...s.feitas], document.querySelector('.acoes')?.textContent]) }; });
    const ini = await ve(), passos = []; let fim = false, por = '', parado = Date.now();
    while (Date.now() - parado < 14000 && passos.length < 24) {
      const v = await ve();
      if (alvo === 'carrinho' ? v.fase !== 'carrinho' : alvo === 'visita' ? v.visita !== ini.visita : passos.length) { fim = true; break; }
      if (v.tela || !v.livre || !v.g) { if (!v.livre) await p.evaluate(() => window.__jogo.scene.getScene('balcao').pular()); await p.waitForTimeout(60); continue; }
      const { gesto, x, y, x2, y2 } = v.g; passos.push(v.frase || gesto);
      if (modo === 'toque' && gesto === 'arrasta') { await baixa(+x, +y); await p.waitForTimeout(50); await solta(); }
      else if (gesto === 'arrasta') { await baixa(+x, +y); for (let i = 1; i <= 8; i++) { await vai(+x + ((x2 - x) * i) / 8, +y + ((y2 - y) * i) / 8); await p.waitForTimeout(30); } await p.waitForTimeout(700); await solta(); }
      else { await baixa(+x, +y); await p.waitForTimeout(gesto === 'segura' ? 800 : 60); await solta(); }
      let mudou = false; for (let i = 0; i < 25 && !mudou; i++) { await p.waitForTimeout(80); mudou = (await ve()).est !== v.est; }
      if (!mudou) { por = `nada mudou em “${v.frase}” ${JSON.stringify(v.g)}`; await p.screenshot({ path: `${FOTOS}seguir-${f}-${nome.replace(/\W+/g, '_')}.png` }); break; }
      parado = Date.now();
    }
    if (!fim && !por) { por = 'ficou sem mão: ' + JSON.stringify(await ve()).slice(0, 260); await p.screenshot({ path: `${FOTOS}seguir-${f}-${nome.replace(/\W+/g, '_')}.png` }); }
    diz(`${f} ${nome}`, fim && !p.erros.length, fim ? passos.length + ' passos' : por + ' | ' + passos.join(' > ') + p.erros.join('|')); await p.context().close();
  }
}
for (const f of process.argv[2] ? [process.argv[2]] : Object.keys(TAM)) { // quatro toques seguidos em Girar, sem mirar de novo: a peça dá a volta inteira
  const dedo = TAM[f][2], p = await pagina(b, f, { partida: ate('carrinho1'), semDicas: true }); await (dedo ? p.locator('.menu .placa').first().tap() : p.click('.menu .placa >> nth=0')); await livre(p); await p.waitForTimeout(900);
  for (const u of ['mala', 'gca']) { await p.evaluate(u => { const s = window.__jogo.scene.getScene('balcao'); s.sel = null; s.escolhe(u); }, u); await p.waitForTimeout(1000); const q = await p.locator('.girar .latao').boundingBox(), x = q.x + q.width / 2, y = q.y + q.height / 2, giros = [];
    for (let i = 0; i < 4; i++) { if (dedo) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(250); giros.push(await p.evaluate(u => window.__jogo.scene.getScene('balcao').pecas.get(u).giro, u)); }
    diz(`${f} girar ${u} quatro vezes no mesmo lugar`, giros.join() === '1,2,3,0', giros.join()); await p.waitForTimeout(900); }
  await p.context().close(); }
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

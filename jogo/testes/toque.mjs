// Joga sem arrastar (tocar a peça, girar, tocar a casa; lupa por toque), confere que toque sem efeito explica o porquê
// e que ninguém fica mais de 3 segundos sem controle. Uso: node testes/toque.mjs [em-pe|deitado|mesa]
import { FOTOS, navegador, pagina, continua, livre, ate, traz } from './comum.mjs';

const [nome = 'em-pe'] = process.argv.slice(2),
  b = await navegador();
let ruins = 0;
const diz = (ok, t) => {
  console.log(ok ? 'ok   ' : 'RUIM ', t);
  if (!ok) ruins++;
};
const J = (p, f, a) => p.evaluate(f, a);
const toca = async (p, q, ms = 60) => {
  await p.mouse.move(q.x, q.y);
  await p.mouse.down();
  await p.waitForTimeout(ms);
  await p.mouse.up();
  await p.waitForTimeout(350);
};
const motivo = p =>
  J(p, () => {
    const z = document.querySelector('.zul.motivo:not([hidden])');
    return z?.textContent ?? '';
  });
const abre = async ponto => {
  const p = await pagina(b, nome, { partida: ponto, semDicas: true });
  await continua(p);
  return p;
};

// 1. arrumar tocando
let p = await abre(ate('carrinho2'));
const uid = await J(p, () => window.__jogo.scene.getScene('balcao').e.carrinho[0].uid);
await toca(p, await J(p, u => window.__jogo.scene.getScene('balcao').pega(u), uid));
diz(await p.locator('.girar button').isVisible(), 'tocar a peça escolhe e mostra Girar');
const g0 = await J(p, u => window.__jogo.scene.getScene('balcao').pega(u).giro, uid);
await p.locator('.girar button').click();
await p.waitForTimeout(300);
diz((await J(p, u => window.__jogo.scene.getScene('balcao').pega(u).giro, uid)) === (g0 + 1) % 4, 'o botão Girar gira');
await p.screenshot({ path: `${FOTOS}toque_${nome}_girar.png` });
for (let k = 0; k < 3; k++) (await p.locator('.girar button').click(), await p.waitForTimeout(250));
const E = await J(p, () => window.__jogo.scene.getScene('balcao').d.estante);
const casa = (l, c) => ({ x: E.x + (c + 0.5) * E.cel, y: E.y + (l + 0.5) * E.cel });
await toca(p, casa(0, 5));
diz(/escada/i.test(await motivo(p)), 'casa da escada: “' + (await motivo(p)) + '”');
const l = await J(
  p,
  u => {
    const s = window.__jogo.scene.getScene('balcao'),
      q = s.solucao(u)[u],
      f = s.forma(s.pecas.get(u));
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = s.lugarCobrindo(s.pecas.get(u), i, j);
        if (x) return { l: i, c: j };
      }
    return q;
  },
  uid,
);
await toca(p, casa(l.l, l.c));
diz(await J(p, u => !!window.__jogo.scene.getScene('balcao').obj(u).lugar, uid), 'tocar a casa guarda');
// a peça guardada volta ao carrinho com dois toques, sem arrastar
await toca(p, await J(p, u => window.__jogo.scene.getScene('balcao').pega(u), uid));
const vago = await J(p, () => {
  const s = window.__jogo.scene.getScene('balcao'), C = s.d.carrinho;
  for (let y = C.y; y < C.y + C.w * 0.2 && y < innerHeight - 4; y += 6) for (let x = C.x - C.w * 0.45; x < C.x + C.w * 0.45; x += 8) if (!s.pecaEm(x, y) && document.elementFromPoint(x, y)?.tagName === 'CANVAS') return { x, y };
  return null;
});
diz(!!vago, 'há pedaço livre do carrinho para tocar');
if (vago) await toca(p, vago);
diz(await J(p, u => window.__jogo.scene.getScene('balcao').e.carrinho.some(o => o.uid === u), uid), 'tocar no carrinho devolve a peça escolhida');
await p.context().close();

// 2. lupa por toque
p = await abre(traz(ate('teodoro1')));
const m = await J(p, () =>
  window.__jogo.scene
    .getScene('balcao')
    .marcasNaTela()
    .find(m => m.nesta),
);
await toca(p, m);
diz(await J(p, () => window.__jogo.scene.getScene('balcao').lente.on), 'a lupa fica onde se tocou');
await p.screenshot({ path: `${FOTOS}toque_${nome}_lupa.png` });
await p.waitForTimeout(900);
diz(await J(p, i => window.__jogo.scene.getScene('balcao').vistaAtual().o.marcas.includes(i), m.id), 'e acha a marca');
await livre(p);
await p.waitForTimeout(1800);

// 3. toque sem efeito nunca é mudo
const C = await J(p, () => window.__jogo.scene.getScene('balcao').d.carimbo);
await toca(p, C[1]);
diz(/Segura/i.test(await motivo(p)), 'carimbo só tocado: “' + (await motivo(p)) + '”');
await p.context().close();
p = await abre(ate('teodoro1'));
await toca(p, C[0], 700);
diz(!!(await motivo(p)), 'carimbo sem objeto: “' + (await motivo(p)) + '”');
await p.waitForTimeout(3000);
const lup = await J(p, () => window.__jogo.scene.getScene('balcao').d.lupa);
await toca(p, lup);
diz(!!(await motivo(p)), 'lupa sem objeto: “' + (await motivo(p)) + '”');
await p.waitForTimeout(3000);
const cab = await J(p, () => {
  const c = window.__jogo.scene.getScene('balcao').gente.cabeca;
  return { x: c.x + c.w / 2, y: c.y + c.h / 2 };
});
await toca(p, cab);
diz(!!(await motivo(p)), 'tocar na pessoa: “' + (await motivo(p)) + '”');
await p.context().close();
p = await abre(ate('carrinho2'));
await toca(p, casa(4, 0));
diz(!!(await motivo(p)) || (await J(p, () => !!window.__jogo.scene.getScene('balcao').sel)), 'casa sem escolher peça: “' + (await motivo(p)) + '”');
for (const [s, n] of [
  ['.item.conf', 'confiança'],
  ['.item.susp', 'suspeita'],
  ['.item.falta', 'taxa'],
  ['.item.rel', 'relógio'],
  ['.item.divida', 'dívida'],
]) {
  if (!(await p.locator(s).isVisible())) {
    console.log('       (sem ' + n + ' na faixa deste formato)');
    continue;
  }
  await p.locator(s).click();
  const t = await p
    .locator('.explica')
    .innerText()
    .catch(() => '');
  diz(!!t, n + ': “' + t + '”');
}
await p.context().close();

// 4. sem controle por mais de 3 s? Carimba e mede; com um toque por segundo, e com nenhum.
for (const [t, partida] of [
  ['cliente comum', ate('teodoro1')],
  ['último da noite', ate('iris1')],
]) {
  p = await abre(partida);
  const r = await J(p, async () => {
    const s = window.__jogo.scene.getScene('balcao'),
      t0 = performance.now();
    s.carimbou(1);
    let ult = t0,
      pior = 0,
      toques = 0;
    const fim = () =>
      (!s.ocupado && s.jogando && s.e.mesa?.visita.id !== 'x') ||
      document.querySelector('.tela:not(.sai) .placa') ||
      document.querySelector('.tela:not(.sai) .bilh');
    await new Promise(r => setTimeout(r, 500));
    const id = setInterval(() => {
      toques++;
      s.pular();
    }, 450);
    while (!fim() && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30));
    clearInterval(id);
    return { ms: Math.round(performance.now() - t0), toques };
  });
  diz(r.ms < 4500, `${t}: de carimbar a poder agir, tocando para pular, ${r.ms} ms (${r.toques} toques)`);
  await p.context().close();
}
// 5. o Desfazer desfaz no botão inteiro, com dedo de verdade (apertar não pode tirar o botão de baixo do dedo)
for (const parte of [0.08, 0.3, 0.5, 0.7, 0.92]) {
  p = await abre(ate('teodoro1'));
  await J(p, () => void window.__jogo.scene.getScene('balcao').carimbou(1));
  await p.waitForSelector('.desfaz');
  const r = await p.locator('.desfaz').boundingBox();
  await p.mouse.move(r.x + r.width * parte, r.y + r.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(90);
  await p.mouse.up();
  await p.waitForTimeout(250);
  diz(await J(p, () => { const m = window.__jogo.scene.getScene('balcao').e.mesa; return m?.visita.id === 'teodoro1' && !m.carimbo; }), `Desfazer tocado a ${parte * 100}% da largura desfaz`);
  await p.context().close();
}
await b.close();
process.exit(ruins ? 1 : 0);

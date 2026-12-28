// Vira o aparelho no meio de cada coisa (arrastando, com a lupa na mão, com cliente entrando, no desfazer, nas telas cheias)
// e confere que a tela se arruma, o controle volta e a partida não muda.
import { TAM, FOTOS, navegador, pagina, continua, livre, ate, traz, confere } from './comum.mjs';

const b = await navegador();
let ruins = 0;
const balcao = (p, f, a) => p.evaluate(f, a);
const pegaPeca = async p => {
  await continua(p);
  const q = await balcao(p, () => {
    const s = window.__jogo.scene.getScene('balcao');
    return s.pega(s.e.carrinho[0].uid);
  });
  await p.mouse.move(q.x, q.y);
  await p.mouse.down();
  await p.mouse.move(q.x + 60, q.y + 40, { steps: 5 });
};
const pegaLupa = async p => {
  await continua(p);
  const q = await balcao(p, () => {
    const o = window.__jogo.scene.getScene('balcao').d.objeto;
    return { x: o.x, y: o.base - o.tam * 0.5 };
  });
  await p.mouse.move(q.x, q.y);
  await p.mouse.down();
  await p.mouse.move(q.x + 20, q.y - 20, { steps: 4 });
};
const MOMENTOS = {
  arrastando: [() => ate('carrinho2'), pegaPeca],
  lupa: [() => traz(ate('ademar2')), pegaLupa],
  entrando: [
    () => ate('iris1'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForTimeout(500);
    },
  ],
  desfazer: [
    () => ate('teodoro1'),
    async p => {
      await continua(p);
      await balcao(p, () => {
        window.__jogo.scene.getScene('balcao').carimbou(1);
      });
      await p.waitForSelector('.desfaz');
    },
  ],
  oferta: [() => ate('iris1'), continua],
  preco: [() => traz(ate('caetano3'), true), continua],
  pausa: [
    () => ate('ademar2'),
    async p => {
      await continua(p);
      await p.click('.engr');
      await p.waitForSelector('.opc');
    },
  ],
  fechamento: [
    () => ate('fechamento1'),
    async p => {
      await continua(p);
      await p.waitForSelector('.fecha');
    },
  ],
  cartas: [
    () => ate('carta3'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForSelector('.cartas');
    },
  ],
};
for (const [nome, [estado, vai]] of Object.entries(MOMENTOS)) {
  const p = await pagina(b, 'em-pe', { partida: estado(), opcoes: { som: 0, musica: 0, texto: 1, calmo: false } });
  const mal = [];
  try {
    await vai(p);
    for (const f of ['deitado', 'mesa', 'em-pe']) {
      await p.setViewportSize({ width: TAM[f][0], height: TAM[f][1] });
      await p.waitForTimeout(f === 'deitado' ? 900 : 700);
      if (f === 'deitado') {
        await p.mouse.up();
        await livre(p);
        await p.waitForTimeout(900);
      }
      const d = await balcao(p, () => {
        const s = window.__jogo.scene.getScene('balcao');
        return {
          modo: s.d.modo,
          w: s.d.w,
          on: s.lente.on,
          arr: !!s.arr,
          soltas: [...s.pecas.values()].filter(x => x.c.visible && (x.c.x < 0 || x.c.x > innerWidth || x.c.y > innerHeight)).length,
        };
      });
      if (d.w !== TAM[f][0]) mal.push(f + ': ficou no desenho de ' + d.modo);
      if (d.arr || d.on || d.soltas) mal.push(f + ': algo ficou na mão ou fora do quadro ' + JSON.stringify(d));
      for (const m of await confere(p)) mal.push(f + ': ' + m);
      await p.screenshot({ path: `${FOTOS}rotacao_${nome}_${f}.png` });
    }
  } catch (e) {
    mal.push(e.message.split('\n')[0]);
  }
  mal.push(...p.erros);
  ruins += mal.length;
  console.log(mal.length ? 'RUIM ' : 'ok   ', nome, mal.slice(0, 6).join('\n      '));
  await p.context().close();
}
await b.close();
process.exit(ruins ? 1 : 0);

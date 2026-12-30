// Fecha o jogo em oito momentos diferentes e confere que ele volta à mesma noite, ao mesmo cliente e ao mesmo estado.
// Uso: node testes/recarregar.mjs
import { navegador, pagina, continua, livre, ate, traz } from './comum.mjs';

const b = await navegador();
let ruins = 0;
const lido = p => p.evaluate(() => JSON.parse(localStorage.getItem('odva.v1.partida')));
const vivo = p =>
  p.evaluate(() => {
    const s = window.__jogo.scene.getScene('balcao');
    return JSON.parse(JSON.stringify(s.e));
  });
const cena = (p, f) => p.evaluate(f);
/** nome, partida de onde sai, o que se faz antes de fechar. O estado comparado é o que as regras tinham ao fechar. */
const MOMENTOS = [
  [
    'carta de abertura',
    null,
    async p => {
      await p.click('.menu .placa');
      await p.waitForTimeout(900);
      for (let i = 0; i < 60 && !(await p.locator('.cartas .placa').count()); i++) { await p.evaluate(() => window.__jogo.scene.getScene('balcao').confirmaJa?.()); await p.waitForTimeout(400); } // a luz pode demorar a aparecer com a máquina cheia
      await p.waitForSelector('.cartas .placa');
    },
    'carta',
  ],
  [
    'peça guardada no meio da arrumação',
    () => ate('carrinho2'),
    async p => {
      await continua(p);
      await cena(p, () => {
        const s = window.__jogo.scene.getScene('balcao'),
          sol = s.solucao(),
          u = s.e.carrinho.find(o => sol[o.uid]).uid;
        s.testaGuardar(u, sol[u]);
        s.reassentar();
      });
    },
  ],
  [
    'cliente chegando',
    () => ate('otacilio1'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForTimeout(700);
    },
  ],
  [
    'objeto no balcão, marca achada',
    () => traz(ate('ademar2')),
    async p => {
      await continua(p);
      await cena(p, () => {
        const s = window.__jogo.scene.getScene('balcao');
        s.executar({ t: 'achar', marca: s.marcasNaTela()[0].id });
      });
      await p.waitForTimeout(300);
    },
  ],
  [
    'depois da pergunta',
    () => traz(ate('ademar2'), true),
    async p => {
      await continua(p);
      cena(p, () => {
        window.__jogo.scene.getScene('balcao').executar({ t: 'perguntar', marca: 'etiqueta' });
      });
      await p.waitForTimeout(500);
    },
  ],
  [
    'nos segundos de desfazer',
    () => ate('teodoro1'),
    async p => {
      await continua(p);
      await cena(p, () => {
        window.__jogo.scene.getScene('balcao').carimbou(1);
      });
      await p.waitForSelector('.desfaz');
    },
    'desfazer',
  ],
  [
    'cliente saindo depois do carimbo',
    () => ate('teodoro1'),
    async p => {
      await continua(p);
      await cena(p, () => {
        const s = window.__jogo.scene.getScene('balcao');
        s.carimbou(1);
      });
      await p.waitForSelector('.desfaz');
      await p.waitForTimeout(700);
      await cena(p, () => {
        const s = window.__jogo.scene.getScene('balcao');
        s.confirmaJa();
      });
      await p.waitForTimeout(250);
    },
  ],
  [
    'livro-caixa, trem escolhido',
    () => ate('fechamento1'),
    async p => {
      await continua(p);
      await p.waitForSelector('.fecha .bilh');
      await p.waitForTimeout(500);
      await p.locator('.fecha .bilh').first().click();
      await p.waitForTimeout(200);
    },
  ],
];
for (const [nome, estado, faz, especial] of MOMENTOS) {
  const p = await pagina(b, 'em-pe', { partida: estado?.() ?? null });
  try {
    await faz(p);
    const antes = await vivo(p),
      guardado = await lido(p);
    await p.reload();
    await p.waitForSelector('.menu .placa', { timeout: 60000 });
    const convite = (await p.locator('.menu .placa').first().innerText()).replace(/\s+/g, ' ');
    await p.click('.menu .placa >> nth=0');
    await p.waitForTimeout(600);
    if (especial === 'carta') {
      if (!(await p.locator('.cartas').count())) throw new Error('a carta de abertura não voltou');
    } else await livre(p);
    const depois = await vivo(p),
      tira = e => {
        const x = structuredClone(e);
        if (especial === 'desfazer' && x.mesa) delete x.mesa.carimbo;
        return JSON.stringify(x);
      };
    if (depois.noite !== antes.noite) throw new Error('noite diferente');
    const alvo = especial === 'desfazer' ? guardado : antes;
    // a cena do viúvo anda sozinha depois de lida; os outros têm de voltar idênticos
    if (nome !== 'cliente chegando' && tira(depois) !== tira(alvo))
      throw new Error(
        'estado diferente: ' +
          Object.keys(alvo)
            .filter(k => JSON.stringify(alvo[k]) !== JSON.stringify(depois[k]))
            .join(', '),
      );
    if (nome === 'cliente chegando' && JSON.stringify(guardado) !== JSON.stringify(antes)) throw new Error('não guardou a cena');
    if (p.erros.length) throw new Error(p.erros[0]);
    console.log('ok   ', nome, '→', convite);
  } catch (e) {
    ruins++;
    console.log('RUIM ', nome, e.message.split('\n')[0]);
  }
  await p.context().close();
}
await b.close();
console.log(ruins ? ruins + ' de 8 falharam' : 'os 8 momentos voltam iguais');
process.exit(ruins ? 1 : 0);

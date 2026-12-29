// Fotografa cada tela, em cada formato, e acusa texto cortado, coisa fora do quadro e rosto tapado.
// Uso: node testes/telas.mjs [em-pe|deitado|mesa|todos] [normal|grande] [tela,...]
import { writeFileSync } from 'fs';
import { TAM, FOTOS, navegador, pagina, continua, ate, traz, confere, letras } from './comum.mjs';
import { acha } from './noites.mjs';

const [qual = 'todos', modo = 'normal', so = ''] = process.argv.slice(2);
const grande = modo === 'grande',
  toque = (p, f) => p.evaluate(f);
const fala = p => p.evaluate(() => window.__jogo.scene.getScene('balcao').pular());
const TELAS = {
  menu: [null],
  menu_continuar: [() => ate('ademar2')],
  carta_inicio: [
    null,
    async p => {
      await p.click('.menu .placa');
      await p.waitForTimeout(900);
      for (let i = 0; i < 60 && !(await p.locator('.cartas .placa').count()); i++) { await p.evaluate(() => window.__jogo.scene.getScene('balcao').confirmaJa?.()); await p.waitForTimeout(400); } // a luz pode demorar a aparecer com a máquina cheia
      await p.waitForSelector('.cartas .placa');
    },
  ],
  carrinho1: [() => ate('carrinho1'), continua],
  dalva: [() => ate('dalva1'), continua],
  dalva_item: [() => traz(ate('dalva1')), continua],
  dalva_marca: [() => traz(ate('dalva1'), true), continua],
  cena: [
    () => ate('otacilio1'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForTimeout(2600);
    },
  ],
  teodoro: [() => traz(ate('teodoro1'), true), continua],
  teodoro_resposta: [() => traz(ate('teodoro1'), true, true), continua],
  iris_oferta: [() => ate('iris1'), continua],
  iris_item: [() => traz(ate('iris1'), true), continua],
  fechamento1: [
    () => ate('fechamento1'),
    async p => {
      await continua(p);
      await p.waitForSelector('.fecha');
    },
  ],
  carta2: [
    () => ate('carta2'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForSelector('.cartas');
      await p.waitForTimeout(700);
    },
  ],
  carta3: [
    () => ate('carta3'),
    async p => {
      await p.click('.menu .placa');
      await p.waitForSelector('.cartas');
      await p.waitForTimeout(700);
    },
  ],
  carrinho2: [() => ate('carrinho2'), continua],
  ademar: [() => traz(ate('ademar2'), true), continua],
  celina: [() => traz(ate('celina2'), true), continua],
  carrinho3: [() => ate('carrinho3'), continua],
  caetano: [() => traz(ate('caetano3'), true), continua],
  explica: [
    () => ate('ademar2'),
    async p => {
      await continua(p);
      await p.click('.item.conf');
    },
  ],
  motivo: [
    () => ate('ademar2'),
    async p => {
      await continua(p);
      await toque(p, () => {
        const s = window.__jogo.scene.getScene('balcao');
        s.apertaCarimbo(0);
      });
    },
  ],
  pausa: [
    () => ate('ademar2'),
    async p => {
      await continua(p);
      await p.click('.engr');
    },
  ],
  recado: [
    () => ate('ademar2'),
    async p => {
      await continua(p);
      p.evaluate(() => {
        const s = window.__jogo.scene.getScene('balcao');
        s.ficaramSem(3);
      });
      await p.waitForSelector('.recado');
    },
  ],
  derrota: [
    () => {
      const e = ate('carrinho3');
      e.derrota = { causa: 'parcela', x: 23 };
      e.fase = 'derrota';
      return e;
    },
    async p => {
      await continua(p);
      await p.waitForSelector('.derrota');
    },
    () => [1, 2, 3].map(n => ate('carrinho' + n)),
  ],
  // noites 4 a 7
  disputa: [() => traz(acha('disputa4'), true), continua],
  lista: [() => acha('ademar5'), async p => { await continua(p); await p.click('.canto.lista'); await p.waitForSelector('.lista-fiscal'); }],
  vende: [() => acha('ademar5'), continua],
  iris_pasta: [() => acha('iris5'), continua],
  irma_preco: [() => traz(acha('celeste5'), true), continua],
  voz: [() => acha('voz6'), continua],
  taxa: [() => acha('fiscal6'), continua],
  audiencia: [() => acha('aud1'), continua],
  tio: [() => traz(acha('vicente7'), true), continua],
  fechamento7: [() => acha('fechamento7'), async p => { await continua(p); await p.waitForSelector('.fecha'); }],
  fim: [() => acha('fim'), async p => { await continua(p); await p.waitForSelector('.epilogo'); await p.waitForTimeout(6500); }],
  fim2: [() => acha('fim'), async p => { await continua(p); await p.click('[data-f="seguir-final"]'); await p.waitForTimeout(1500); }],
  fim3: [() => acha('fim'), async p => { await continua(p); await p.click('[data-f="seguir-final"]'); await p.waitForTimeout(500); await p.click('[data-f="seguir-final"]'); }],
};

const b = await navegador();
let ruins = 0;
for (const nome of qual === 'todos' ? Object.keys(TAM) : [qual])
  for (const [tela, [estado, vai, noites]] of Object.entries(TELAS)) {
    if (so && !so.split(',').includes(tela)) continue;
    const p = await pagina(b, nome, {
      partida: estado?.() ?? null,
      noites: noites?.() ?? [],
      opcoes: { som: 0, musica: 0, texto: grande ? 1.5 : 1, calmo: grande },
    });
    try {
      await vai?.(p);
      await p.waitForTimeout(/^(dalva|carrinho1|teodoro|iris)/.test(tela) ? 1800 : 1000);
    } catch (e) {
      p.erros.push('NÃO CHEGOU ' + e.message.split('\n')[0]);
    }
    const mal = await confere(p);
    if (process.env.CONTRASTE) writeFileSync(`${FOTOS}tela_${nome}_${modo}_${tela}.json`, JSON.stringify(await letras(p)));
    await p.screenshot({ path: `${FOTOS}tela_${nome}_${modo}_${tela}.png` });
    const tudo = [...mal, ...p.erros];
    ruins += tudo.length;
    if (tudo.length) console.log(nome, modo, tela, '\n   ' + tudo.slice(0, 9).join('\n   '));
    await p.context().close();
  }
await b.close();
console.log(ruins ? ruins + ' problemas' : 'tudo certo');
process.exit(ruins ? 1 : 0);

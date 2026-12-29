// Joga a 1ª noite só com o teclado: Tab/setas, Enter, R, Espaço segurado. Nenhum toque, nenhum mouse.
import { FOTOS, navegador, pagina } from './comum.mjs';

const b = await navegador(),
  p = await pagina(b, 'mesa', { semente: 5 });
let ruins = 0;
const diz = (ok, t) => {
  console.log(ok ? 'ok   ' : 'RUIM ', t);
  if (!ok) ruins++;
};
const st = () =>
  p.evaluate(() => {
    const s = window.__jogo.scene.getScene('balcao'),
      a = document.activeElement;
    return {
      f: a?.dataset?.f ?? a?.className ?? '',
      txt: a?.textContent ?? '',
      fase: s.e?.fase,
      ocupado: s.ocupado,
      jogando: s.jogando,
      visita: s.e?.mesa?.visita.id,
      item: s.e?.mesa?.item,
      carrinho: s.e?.carrinho.length,
      marcas: s.e ? (s.vistaAtual()?.o.marcas ?? []) : [],
      pouso: !!s.pousa,
      tela: [...document.querySelectorAll('.tela:not(.sai)')].at(-1)?.className ?? '',
      perguntou: s.e?.mesa?.perguntou,
      erro: document.querySelector('.zul.motivo:not([hidden])')?.textContent ?? '',
    };
  });
const tecla = async (k, ms = 260) => {
  await p.keyboard.press(k);
  await p.waitForTimeout(ms);
};
/** Anda com Tab até o foco chegar no que se quer. */
const vaiAte = async (teste, max = 40) => {
  for (let i = 0; i < max; i++) {
    const s = await st();
    if (teste(s)) return true;
    await tecla('Tab', 90);
  }
  return false;
};
const espera = async () => {
  for (let i = 0; i < 120; i++) {
    const s = await st();
    if (s.tela || (s.jogando && !s.ocupado)) return s;
    await tecla('Enter', 200);
  }
  return st();
};

await p.waitForTimeout(500);
await tecla('Tab');
diz(await vaiAte(s => /Assumir/.test(s.txt)), 'menu: foco no começar');
await tecla('Enter', 900);
for (let i = 0; i < 20 && !(await p.locator('.cartas .placa').count()); i++) {
  if (await p.evaluate(() => window.__jogo.scene.getScene('balcao').g.inter.visible)) await tecla('Enter', 900);
  else await p.waitForTimeout(400);
}
await p.waitForSelector('.cartas .placa', { timeout: 15000 });
await vaiAte(s => /Come/.test(s.txt));
await tecla('Enter', 1500);
await espera();
for (let i = 0; i < 6; i++) {
  const s = await st();
  if (s.fase !== 'carrinho' || !s.carrinho) break;
  const u = await p.evaluate(() => window.__jogo.scene.getScene('balcao').e.carrinho[0].uid);
  if (!(await vaiAte(s => s.f === 'peca-' + u))) {
    diz(false, 'foco na peça ' + u);
    break;
  }
  await tecla('Enter');
  if (i === 0) await p.screenshot({ path: FOTOS + 'teclado_pouso.png' });
  for (let g = 0; g < 8 && (await st()).pouso; g++) {
    // tenta onde está; se não cabe, gira e anda
    await tecla('Enter', 350);
    if (!(await st()).pouso) break;
    await tecla(['r', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'r', 'ArrowDown', 'ArrowRight', 'ArrowUp'][g]);
  }
  if ((await st()).pouso) await tecla('Escape');
}
diz((await st()).carrinho === 0, 'carrinho vazio só com teclado');
diz(await vaiAte(s => s.f === 'abrir'), 'foco em abrir o balcão');
await tecla('Enter', 1200);
let s = await espera();
diz(s.visita === 'dalva1', 'Dalva no balcão');
const uid = await p.evaluate(() => {
  const e = window.__jogo.scene.getScene('balcao').e;
  return e.estante.find(o => o.uid === e.mesa.visita.pede || (o.marcas !== undefined && o.origem === 'Trem das 19h'))?.uid;
});
diz(await vaiAte(s => s.f === 'peca-' + uid), 'foco no guarda-chuva dela');
await tecla('Enter', 1200);
s = await espera();
diz(s.item === uid, 'objeto no balcão');
diz(await vaiAte(s => s.f === 'acao-Virar'), 'foco em virar');
await tecla('Enter', 900);
diz(await vaiAte(s => s.f === 'objeto'), 'foco no objeto');
await tecla('Enter', 300);
for (let i = 0; i < 80 && !(await st()).marcas.length; i++) {
  // varre com as setas, linha a linha
  await tecla(i % 16 < 7 ? 'ArrowUp' : i % 16 === 7 ? 'ArrowRight' : i % 16 < 15 ? 'ArrowDown' : 'ArrowRight', 110);
  await p.waitForTimeout(330);
}
await p.screenshot({ path: FOTOS + 'teclado_lupa.png' });
diz((await st()).marcas.length > 0, 'lupa andou com as setas e achou a marca');
await tecla('Escape', 500);
await espera();
diz(await vaiAte(s => /^recorte/.test(s.f) || /recorte/.test(s.f)), 'foco no recorte');
await tecla('Enter', 1200);
s = await espera();
diz(!!s.perguntou, 'perguntou');
diz(await vaiAte(s => s.f === 'carimbo-0'), 'foco no carimbo');
await p.screenshot({ path: FOTOS + 'teclado_carimbo.png' });
await tecla('Space', 300);
diz(/Segura/i.test((await st()).erro), 'tocar Espaço só um instante explica que é para segurar');
await p.keyboard.down('Space');
await p.waitForTimeout(1100);
await p.keyboard.up('Space');
await p.waitForSelector('.desfaz', { timeout: 3000 });
await p.keyboard.press('Tab');
await p.keyboard.press('Enter');
await p.waitForTimeout(900);
s = await espera();
diz(s.visita === 'dalva1', 'Tab leva ao Desfazer, e Enter desfaz');
diz(await vaiAte(s => s.f === 'carimbo-0'), 'foco de volta no carimbo');
await p.keyboard.down('Space');
await p.waitForTimeout(800);
await p.keyboard.up('Space');
await p.waitForTimeout(600);
s = await espera();
diz(s.visita !== 'dalva1', 'carimbou segurando Espaço, seguiu para ' + s.visita);
await vaiAte(s => s.f === 'carimbo-1' || !!s.tela, 10);
await tecla('Escape', 500);
diz(/opc|penumbra/.test((await st()).tela), 'Esc abre a pausa');
await tecla('Escape', 900);
diz(!(await st()).tela, 'Esc fecha a pausa');
diz(!p.erros.length, 'sem erros ' + p.erros.slice(0, 2).join(' | '));
await b.close();
process.exit(ruins ? 1 : 0);

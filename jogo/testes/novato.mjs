// Um "jogador" que nunca viu o jogo e só faz o que a tela mandar: segue o dedo, a frase e os botões acesos.
// Não olha as regras nem o estado; se ele não chega ao fim da 1ª noite, o tutorial falhou.
// Uso: node testes/novato.mjs [em-pe|deitado|mesa|todos] [semente]
import { TAM, FOTOS, navegador, pagina } from './comum.mjs';

const [qual = 'todos', semente = '5'] = process.argv.slice(2);
const b = await navegador();
let ruins = 0;

/** Só o que os olhos veem: textos, o dedo e onde estão os dois carimbos. */
const ver = p =>
  p.evaluate(() => {
    const s = window.__jogo.scene.getScene('balcao'),
      t = [...document.querySelectorAll('.tela:not(.sai)')].at(-1),
      d = document.querySelector('.dedo'),
      z = document.querySelector('.zul'),
      c = document.querySelector('.conta-oferta');
    return {
      escuro: !!s.g.inter?.visible,
      tela: t?.className ?? '',
      texto: (t?.innerText ?? '').replace(/\n+/g, ' · '),
      dedo: d && !d.hidden ? { ...d.dataset } : null,
      frase: z && !z.hidden ? z.textContent : c && !c.hidden ? (c.querySelector('p')?.textContent ?? '') : '',
      fala: document.querySelector('.fala .tx')?.textContent ?? '',
      mais: !!document.querySelector('.fala .mais'),
      carimbos: s.d.carimbo,
      livre: !s.ocupado,
      noite: document.querySelector('.item.rel small')?.textContent ?? '',
    };
  });

async function joga(nome) {
  const [w, h, dedo] = TAM[nome],
    p = await pagina(b, nome, { semente }),
    cdp = await p.context().newCDPSession(p);
  const toque = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const baixa = async (x, y) => (dedo ? toque('touchStart', [{ x, y }]) : (await p.mouse.move(x, y), p.mouse.down()));
  const vai = (x, y) => (dedo ? toque('touchMove', [{ x, y }]) : p.mouse.move(x, y));
  const solta = () => (dedo ? toque('touchEnd', []) : p.mouse.up());
  const toca = async (x, y, ms = 60) => {
    await baixa(x, y);
    await p.waitForTimeout(ms);
    await solta();
  };
  const feitos = [],
    esperas = [];
  let nf = 0,
    tentouSoTocar = false,
    viuSegura = false,
    livreDesde = 0,
    repetidos = 0,
    ultimo = '',
    fim = false;
  const foto = n => p.screenshot({ path: `${FOTOS}novato_${nome}_${String(++nf).padStart(2, '0')}_${n}.png` });
  const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const v = await ver(p);
    if (v.escuro) {
      await foto('escuro');
      await toca(w / 2, h / 2);
      await p.waitForTimeout(500);
      continue;
    }
    if (v.tela) {
      await p.waitForTimeout(500);
      if (
        /cartas/.test(await p.evaluate(() => [...document.querySelectorAll('.tela:not(.sai)')].at(-1)?.innerHTML.slice(0, 200) ?? '')) &&
        feitos.length > 5
      ) {
        fim = true;
        await foto('manha');
        break;
      }
      if ((await p.locator('.fecha .bilh').count()) && !(await p.locator('.bilh.sel').count())) {
        await foto('fechamento');
        await p.locator('.bilh').first().click();
        continue;
      }
      const bt = p.locator('.tela:not(.sai) .placa').first();
      if (await bt.count()) await bt.click().catch(() => {});
      await p.waitForTimeout(300);
      continue;
    }
    if (!v.livre) {
      livreDesde = 0;
      if (v.mais) await toca(w * 0.5, h * 0.3);
      await p.waitForTimeout(80);
      continue;
    }
    livreDesde ||= Date.now();
    if (/Segura!/.test(v.frase) && !viuSegura) {
      viuSegura = true;
      await foto('segura');
    }
    const decide = !v.dedo && /um dos carimbos|Segura um carimbo/.test(v.frase);
    if (!v.dedo && !decide) {
      if (Date.now() - livreDesde > 15000) {
        console.log(nome, 'PARADO sem saber o que fazer. Na tela:', v.frase || v.fala);
        ruins++;
        await foto('PARADO');
        break;
      }
      await p.waitForTimeout(100);
      continue;
    }
    const chave = v.frase + (v.dedo?.gesto ?? 'decide');
    if (chave !== ultimo) {
      esperas.push([v.frase, Date.now() - livreDesde]);
      feitos.push(v.frase);
      await p.waitForTimeout(700);
      await foto('passo');
      repetidos = 0;
    } else if (++repetidos > 6) {
      console.log(nome, 'PRESO em', v.frase);
      ruins++;
      await foto('PRESO');
      break;
    }
    ultimo = chave;
    const g = (await ver(p)).dedo ?? v.dedo,
      x = +(g?.x ?? 0),
      y = +(g?.y ?? 0);
    if (decide) {
      const c = v.carimbos[feitos.length % 2];
      await toca(c.x, c.y, 750);
    } else if (g.gesto === 'toca') await toca(x, y);
    else if (g.gesto === 'segura') {
      if (!tentouSoTocar) {
        tentouSoTocar = true;
        await toca(x, y, 90);
        await p.waitForTimeout(400);
        const z = await ver(p);
        if (/Segura!/.test(z.frase)) {
          viuSegura = true;
          await foto('segura');
        }
        ultimo = '';
        await p.waitForTimeout(2700);
        continue;
      }
      await toca(x, y, 750);
    } else {
      const x2 = +g.x2,
        y2 = +g.y2;
      await baixa(x, y);
      for (let i = 1; i <= 8; i++) {
        await vai(x + ((x2 - x) * i) / 8, y + ((y2 - y) * i) / 8);
        await p.waitForTimeout(35);
      }
      await p.waitForTimeout(700);
      await solta();
    }
    livreDesde = 0;
    await p.waitForTimeout(500);
  }
  if (!fim) ruins++;
  if (!viuSegura) {
    ruins++;
    console.log(nome, 'só tocou no carimbo e ninguém disse para segurar');
  }
  for (const f of new Set(feitos))
    if (
      f
        .replace(/[^\p{L} -]/gu, '')
        .trim()
        .split(/\s+/).length > 8
    ) {
      ruins++;
      console.log(nome, 'frase longa:', f);
    }
  ruins += p.erros.length;
  console.log(
    `${nome}: ${fim ? 'terminou a 1ª noite' : 'NÃO TERMINOU'} em ${((Date.now() - t0) / 1000) | 0}s, ${feitos.length} passos, erros ${p.erros.length}`,
    p.erros.slice(0, 3).join(' | '),
  );
  for (const [f, ms] of esperas) console.log(`   ${String(ms).padStart(5)} ms  ${f}`);
  await p.context().close();
}
for (const n of qual === 'todos' ? Object.keys(TAM) : [qual]) await joga(n);
await b.close();
process.exit(ruins ? 1 : 0);

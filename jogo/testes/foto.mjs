// node testes/foto.mjs <saida-prefixo> : abre nos três tamanhos e fotografa menu, carta e carrinho
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [n, w, h, t] of [
  ['v', 390, 844, 1],
  ['d', 844, 390, 1],
  ['m', 1440, 900, 0],
]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t, deviceScaleFactor: t ? 2 : 1 });
  const p = await c.newPage();
  p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(n, m.text().slice(0, 300)));
  p.on('pageerror', e => console.log(n, 'ERRO', e.message, e.stack?.split('\n')[1]));
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 4173}/?semente=5`);
  await p.waitForSelector('.menu .placa', { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: process.argv[2] + n + '1.png' });
  await p.click('.menu .placa >> nth=0');
  await p.waitForTimeout(3000);
  await p.screenshot({ path: process.argv[2] + n + '2.png' });
  await p.mouse.click(w / 2, h / 2);
  await p.waitForSelector('.cartas .placa', { timeout: 30000 });
  await p.waitForTimeout(900);
  await p.screenshot({ path: process.argv[2] + n + '3.png' });
  await p.click('.cartas .placa');
  await p.waitForTimeout(7000);
  await p.screenshot({ path: process.argv[2] + n + '4.png' });
  await c.close();
}
await b.close();

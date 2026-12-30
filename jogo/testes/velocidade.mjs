// Mede o que pesa: quanto se baixa até a primeira tela jogável e quanto custa cada quadro. Uso: node testes/velocidade.mjs
import { navegador, pagina, continua, URL_JOGO, TAM } from './comum.mjs';
import { ate } from './comum.mjs';
import { gzipSync } from 'node:zlib';
const b = await navegador();
for (const nome of Object.keys(TAM)) {
  const [w, h, dedo] = TAM[nome], c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: dedo, isMobile: dedo, deviceScaleFactor: 2 }), p = await c.newPage(), cdp = await c.newCDPSession(p);
  let bytes = 0; const maiores = {}; const url = {};
  await cdp.send('Network.enable'); cdp.on('Network.responseReceived', r => (url[r.requestId] = r.response.url)); cdp.on('Network.loadingFinished', r => { bytes += r.encodedDataLength; maiores[url[r.requestId]?.split('/').pop()] = r.encodedDataLength; });
  await p.goto(URL_JOGO + '?semente=5'); await p.waitForSelector('.menu .placa', { timeout: 90000 }); await p.waitForFunction(() => !document.querySelector('.carrega')); const menu = bytes;
  // rede de celular (10 megabits), para o que chega depois não entrar na conta do que é preciso para jogar
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 1.25e6, uploadThroughput: 5e5 });
  const t0 = Date.now(); await p.click('.menu .placa'); await p.waitForFunction(() => { const s = window.__jogo.scene.getScene('balcao'); return s.jogando && s.confirmaJa; }, null, { timeout: 60000, polling: 50 }); const esperou = Date.now() - t0, jogavel = bytes;
  console.log(nome, 'baixado até o menu', (menu / 1e6).toFixed(2), 'MB · até poder jogar a 1ª noite', (bytes / 1e6).toFixed(2), 'MB, em ' + esperou + ' ms ·', Object.entries(maiores).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ' ' + ((v / 1e3) | 0) + 'k').join(', '));
  // toda hospedagem manda texto comprimido (gzip); o servidor de teste não: as duas contas aparecem
  let poupa = 0; for (const u of new Set(Object.values(url))) if (/\.(js|css|json)$/.test(u)) { const x = Buffer.from(await (await fetch(u)).arrayBuffer()); poupa += x.length - gzipSync(x).length; }
  console.log(nome, 'com texto comprimido:', ((jogavel - poupa) / 1e6).toFixed(2), 'MB até poder jogar');
  await c.close();
}
for (const [nome, ponto, lento] of [['em-pe', 'dalva1', 1], ['em-pe', 'disputa4', 1], ['em-pe', 'disputa4', 4], ['mesa', 'disputa4', 4]]) {
  const p = await pagina(b, nome, { partida: ate(ponto, 1, e => { if (e.noite > 2) { e.caixa = Math.max(e.caixa, 160); e.confianca = Math.max(e.confianca, 60); } }) }), cdp = await p.context().newCDPSession(p); await continua(p); await p.waitForTimeout(1500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: lento });
  // só o trabalho de código (do começo do passo ao fim da montagem do quadro); o desenho aqui é por programa, não por placa de vídeo
  const r = await p.evaluate(() => new Promise(ok => { const j = window.__jogo, t = []; let i = 0; const ini = () => (i = performance.now()), fim = () => { if (i) t.push(performance.now() - i); if (t.length > 90) acaba(); }; const acaba = () => { j.events.off('prestep', ini); j.events.off('postrender', fim); t.sort((a, b) => a - b); ok({ media: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(2), p95: +t[(t.length * .95) | 0].toFixed(2), quadros: t.length }); }; j.events.on('prestep', ini); j.events.on('postrender', fim); setTimeout(acaba, 25000); }));
  console.log(nome, ponto, `processador ${lento}x mais lento:`, JSON.stringify(r)); await p.context().close();
}
await b.close();

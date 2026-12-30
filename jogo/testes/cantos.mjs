// Pressa, letra grande e recarga: o que só quebra no canto. Uso: node testes/cantos.mjs [formato]
import { navegador, pagina, continua, livre, ate, traz, TAM, FOTOS } from './comum.mjs';
import { acha } from './noites.mjs';
const b = await navegador(); let ruins = 0;
const diz = (f, n, bom, x = '') => { if (!bom) ruins++; console.log(bom ? 'ok   ' : 'RUIM ', f, n, x); };
const ex = (p, c) => p.evaluate(c => { const s = window.__jogo.scene.getScene('balcao'); return eval(c); }, c);
const ops = (texto, calmo = false) => ({ som: 0, musica: 0, texto, calmo });
const cruza = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
for (const f of process.argv[2] ? [process.argv[2]] : Object.keys(TAM)) {
  const dedo = TAM[f][2], toca = (p, x, y) => (dedo ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  // 1. os dois rótulos nunca se encostam, nem saem da tela
  for (const texto of [1, 1.3, 1.5]) {
    const p = await pagina(b, f, { partida: ate('ademar2'), opcoes: ops(texto), semDicas: true }); await continua(p);
    const r = await ex(p, `[['DEVOLVIDO','NEGADO'],['DEVOLVER E FICAR','PEGAR E PARTIR'],['VENDIDO por 100','NÃO VENDO'],['É VERDADE','NÃO É']].map(q=>{const c=s.g.car.map(c=>c.t); q.forEach((t,i)=>{c[i].setText(t); s.cabeRotulo(c[i])}); const [a,b]=c.map(t=>t.getBounds()); return {q:q.join('|'),vao:Math.round(b.left-a.right),dir:Math.round(s.d.w-b.right),alt:Math.round(c[0].displayHeight)}})`);
    diz(f, `rótulos ${texto * 100}%`, r.every(x => x.vao >= 4 && x.dir >= 0), JSON.stringify(r.map(x => [x.vao, x.dir]))); await p.context().close();
  }
  // 2. quem entra depois de um toque apressado fica na altura certa
  { const p = await pagina(b, f, { partida: ate('ademar2'), opcoes: ops(1), semDicas: true }); await continua(p); const pior = [];
    for (const espera of [60, 150, 250, 400]) { ex(p, "s.reagir('sorri');s.sair(true).then(()=>s.entrar('zulmira'))"); for (let i = 0; i < 8; i++) { await ex(p, 's.pular()'); await p.waitForTimeout(espera); } await p.waitForTimeout(1500);
      pior.push(await ex(p, "Math.round(Math.abs(s.g.gente.y-s.gente.medir('zulmira',s.d.cliente.topo,s.d.cliente.peito).y)*10)/10+Math.round(Math.abs(s.g.gente.x-s.d.cliente.x))")); }
    diz(f, 'altura de quem entra', pior.every(x => x < 1), JSON.stringify(pior)); await p.context().close(); }
  // 3. "Girar" e a fala não tapam "Abrir o balcão" nem a frase dele
  for (const texto of [1, 1.3, 1.5]) for (const n of [2, 4, 5]) {
    const p = await pagina(b, f, { partida: ate('carrinho' + n), opcoes: ops(texto), semDicas: true }); await continua(p); await p.waitForTimeout(900); const mal = [];
    for (const u of await ex(p, 's.e.carrinho.map(o=>o.uid)')) { await ex(p, `s.sel=null;s.escolhe('${u}');s.p.porque('Vence em duas noites. Até lá, é do dono.',2200)`); await p.waitForTimeout(260);
      const q = await p.evaluate(() => { const R = x => { const e = document.querySelector(x); if (!e || e.hidden) return null; const { left, right, top, bottom } = e.getBoundingClientRect(); return { left, right, top, bottom }; }; return { girar: R('.girar'), zul: R('.zul'), placa: R('.abrir .placa'), nota: R('.abrir p'), lista: R('.canto.lista') }; });
      for (const a of ['girar', 'zul']) for (const c of ['placa', 'nota', 'lista']) if (q[a] && q[c] && cruza(q[a], q[c])) mal.push(`${u}:${a}×${c}`); if (q.girar && q.zul && cruza(q.girar, q.zul)) mal.push(u + ':girar×zul'); if (!q.girar) mal.push(u + ': sem girar'); }
    if (n === 5) await p.screenshot({ path: `${FOTOS}cantos-${f}-${texto}.png` });
    diz(f, `carrinho ${n} a ${texto * 100}%`, !mal.length, mal.join(' ')); await p.context().close();
  }
  // 3b. abrir com coisa no carrinho pede um segundo toque; guardar uma peça desfaz a pergunta; tocar no cenário explica
  { const p = await pagina(b, f, { partida: ate('carrinho2'), opcoes: ops(1), semDicas: true }); await continua(p); await p.waitForTimeout(900); const rot = () => p.locator('.abrir .placa').textContent(), fase = () => ex(p, 's.e.fase');
    const v = await ex(p, '({x:s.d.w*.03,y:s.d.barra+(s.d.h-s.d.barra)*.42})'); await toca(p, v.x, v.y); await p.waitForTimeout(900); const exp = await p.evaluate(() => document.querySelector('.zul.motivo:not([hidden])')?.textContent ?? '');
    await p.click('.abrir .placa'); await p.waitForTimeout(300); const um = [await fase(), await rot()]; await p.screenshot({ path: `${FOTOS}cantos-${f}-deixar.png` });
    await ex(p, "(()=>{const o=s.e.carrinho.find(o=>s.solucao(o.uid)),l=s.solucao(o.uid)[o.uid];s.guardar(s.pecas.get(o.uid),l)})()"); await p.waitForTimeout(700); const volta = await rot();
    await p.click('.abrir .placa'); await p.waitForTimeout(200); await p.click('.abrir .placa'); await p.waitForTimeout(600); const fim = await fase();
    diz(f, 'abrir com carga', um[0] === 'carrinho' && um[1].startsWith('Deixar') && volta === 'Abrir o balcão' && fim === 'balcao' && !!exp, JSON.stringify([exp, um, volta, fim])); await p.context().close(); }
  // 3c. solto no balcão, o objeto começa a pousar de onde o dedo largou, e o topo fica abaixo do queixo na entrega
  { const p = await pagina(b, f, { partida: ate('ademar2'), opcoes: ops(1), semDicas: true }); await continua(p); await livre(p); await p.waitForTimeout(700);
    const q = await ex(p, '(()=>{const o=s.e.estante.find(o=>o.tipo==="radio");return s.centro(o.tipo,o.lugar)})()'), v = await ex(p, '({x:s.d.cliente.x+40,y:s.d.cliente.peito-50})');
    await ex(p, "(()=>{const g=s.g.obj;window.__v=[];const f=s.mostraObjeto.bind(s);s.mostraObjeto=(...a)=>{const t=[...s.pecas.values()].find(p=>p.tipo==='radio').c,de=[t.x,t.y];f(...a);if(!a[0]&&!window.__v.length)window.__v=[de[0],de[1],g.getCenter().x,g.getCenter().y]}})()");
    await p.mouse.move(q.x, q.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(q.x + (v.x - q.x) * i / 8, q.y + (v.y - q.y) * i / 8); await p.waitForTimeout(40); } await p.mouse.up(); await p.waitForTimeout(900);
    const [a, c, x, y] = await p.evaluate(() => window.__v), d = Math.hypot(x - a, y - c);
    diz(f, 'pouso sem salto', d < 25 && Math.hypot(a - q.x, c - q.y) > 100, [a, c, x, y].map(Math.round).join(' ')); await p.context().close(); }
  // 4. tocar num recorte com a lupa parada: ela volta para o lugar, sem "Nada aqui"
  { const p = await pagina(b, f, { partida: traz(ate('ademar2'), true), opcoes: ops(1), semDicas: true }); await continua(p); await p.waitForTimeout(1200);
    const o = await ex(p, '({x:s.d.objeto.x,y:s.d.objeto.base-s.d.objeto.tam*.5})'); await toca(p, o.x, o.y); await p.waitForTimeout(300); const on = await ex(p, 's.lente.on'); const c = await p.locator('.recorte').first().boundingBox(); await toca(p, c.x + c.width / 2, c.y + c.height / 2); await p.waitForTimeout(350);
    const l = await ex(p, '({on:s.lente.on,perg:s.e.mesa.perguntou})'); await p.waitForTimeout(1800); const z = await p.evaluate(() => document.querySelector('.zul.motivo:not([hidden])')?.textContent ?? ''); diz(f, 'lupa e recorte', on && !l.on && l.perg && !z.includes('Nada aqui'), JSON.stringify([on, l, z])); await p.context().close(); }
  // 5. recarregar na audiência traz a pergunta de volta, igual
  { const q = await pagina(b, f, { partida: acha('aud1'), opcoes: ops(1), semDicas: true }); await continua(q); await q.waitForTimeout(3500); const a = await q.evaluate(() => document.querySelector('.fala .tx')?.textContent); await q.reload(); await q.waitForSelector('.menu .placa'); await continua(q); await q.waitForTimeout(3500); const d = await q.evaluate(() => document.querySelector('.fala .tx')?.textContent); diz(f, 'audiência recarregada', !!a && a === d, JSON.stringify([a, d])); diz(f, 'sem erros', !q.erros.length, q.erros.join(' ')); await q.context().close(); }
}
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

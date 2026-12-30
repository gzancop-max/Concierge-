// O que a dica manda fazer funciona: lupa com mouse em tela de toque, lupa solta depressa, dois objetos iguais e a mão que não tapa letra.
// Uso: node testes/dicas.mjs [formato|todos]
import { navegador, pagina, ate, traz, livre, FOTOS, TAM } from './comum.mjs';
import { naGrade, encaixar, agir, objeto } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { lugares } from '../src/regras/estante.ts';

const qual = process.argv[2] ?? 'todos', b = await navegador(); let ruins = 0;
const diz = (nome, ok, extra = '') => { if (!ok) ruins++; console.log(ok ? 'ok  ' : 'RUIM', nome, extra); };
const cena = (p, f, a) => p.evaluate(([f, a]) => new Function('s', 'a', 'return ' + f)(window.__jogo.scene.getScene('balcao'), a), [f, a]);
const abre = async (f, partida, texto = 1) => { const p = await pagina(b, f, { partida, opcoes: { som: 0, musica: 0, texto } }); await p.click('.menu .placa >> nth=0'); await livre(p); await p.waitForTimeout(1500); return p; };
const parado = async (p, seg = 20) => { await cena(p, '(s.parado = a, 0)', seg); await p.waitForTimeout(500); };
const mao = p => p.evaluate(() => { const d = document.querySelector('.dedo'); return d && !d.hidden ? { ...d.dataset } : null; });
const frase = p => p.evaluate(() => { const z = document.querySelector('.zul'); return z && !z.hidden ? z.textContent.trim() : ''; });
/** Dalva com o guarda-chuva dela no balcão. */
const dalva = () => traz(ate('dalva1'));

for (const f of qual === 'todos' ? Object.keys(TAM) : [qual]) {
  // 1. a mão aponta certo para quem usa mouse e para quem usa o dedo, no mesmo aparelho de toque
  for (const jeito of TAM[f][2] ? ['mouse', 'toque'] : ['mouse']) {
    const p = await abre(f, dalva()), cdp = await p.context().newCDPSession(p);
    const toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    if (jeito === 'mouse') await p.mouse.move(5, TAM[f][1] - 5); else { await toque('touchStart', 5, TAM[f][1] - 5); await toque('touchEnd'); }
    await p.click('.acoes [data-f="acao-Virar"]'); await p.waitForTimeout(1200);
    if (jeito === 'mouse') await p.mouse.move(5, TAM[f][1] - 5); else { await toque('touchStart', 5, TAM[f][1] - 5); await toque('touchEnd'); }
    await p.waitForTimeout(2600); await parado(p); const m = await mao(p);
    if (m?.gesto !== 'arrasta') { diz(`${f} lupa com ${jeito}`, false, 'sem a mão: ' + JSON.stringify(m)); await p.context().close(); continue; }
    const de = [+m.x, +m.y], para = [+m.x2, +m.y2];
    if (jeito === 'mouse') { await p.mouse.move(...de); await p.mouse.down(); await p.mouse.move(...para, { steps: 6 }); } else { await toque('touchStart', ...de); for (let i = 1; i <= 6; i++) await toque('touchMove', de[0] + ((para[0] - de[0]) * i) / 6, de[1] + ((para[1] - de[1]) * i) / 6); }
    await p.waitForTimeout(1500); await p.screenshot({ path: `${FOTOS}dicas-${f}-lupa-${jeito}.png` });
    const leu = await cena(p, `s.e.estante.find(o => o.uid === s.e.mesa.item).marcas.includes('letras')`);
    if (jeito === 'mouse') await p.mouse.up(); else await toque('touchEnd');
    diz(`${f} lupa com ${jeito}`, leu); await p.context().close();
  }
  { // 2. passou por cima da marca e soltou antes de ler: a tela diz para segurar
    const p = await abre(f, dalva()); await p.click('.acoes [data-f="acao-Virar"]'); await p.waitForTimeout(1200); await p.mouse.move(5, TAM[f][1] - 5); await p.waitForTimeout(2600); await parado(p); const m = await mao(p);
    await p.mouse.move(+m.x, +m.y); await p.mouse.down(); await p.waitForTimeout(500); await p.mouse.move(+m.x2, +m.y2);
    await p.waitForFunction(() => { const s = window.__jogo.scene.getScene('balcao'); if (!s.lente.alvo) return false; s.lente.t = performance.now() + 5000; return true; }); await p.mouse.up(); await p.waitForTimeout(250); const t = await frase(p), leu = await cena(p, `s.e.estante.find(o => o.uid === s.e.mesa.item).marcas.includes('letras')`);
    await p.screenshot({ path: `${FOTOS}dicas-${f}-solta.png` }); diz(`${f} lupa solta depressa`, !leu && /Segura a lupa/.test(t), t); await p.context().close();
  }
  { // 3. dois guarda-chuvas iguais e a estante travada: a frase diz qual mudar
    let e; const forma = o => OBJETOS[o.tipo].forma;
    for (const l of lugares([], 'gca', OBJETOS.guardachuva.forma, [0, 1])) for (const g of [0, 1]) for (const k of lugares([], 'gcb', OBJETOS.guardachuva.forma, [g])) {
      if (e) break; const x = ate('carrinho1'), gcb = x.estante.find(o => o.uid === 'gcb'), mala = x.carrinho.find(o => o.uid === 'mala'); gcb.lugar = k;
      agir(x, { t: 'guardar', uid: 'gca', lugar: l }); if (x.carrinho.length !== 1) continue;
      if (encaixar(naGrade(x), [{ uid: 'mala', forma: forma(mala) }])) continue;
      for (const o of x.estante) { const sol = encaixar(naGrade(x).filter(q => q.uid !== o.uid), [mala, o].map(q => ({ uid: q.uid, forma: forma(q) }))); if (sol) { if (o.tipo === 'guardachuva' && sol[o.uid].giro % 2 === o.lugar.giro % 2) e = x; break; } }
    }
    if (!e) diz(`${f} dois iguais`, false, 'sem estante travada'); else {
      const p = await abre(f, e); await parado(p); const t = await frase(p); await p.screenshot({ path: `${FOTOS}dicas-${f}-iguais.png` }); diz(`${f} dois iguais`, /Muda o guarda-chuva de (amanhã|2 noites) de lugar/.test(t), t); await p.context().close(); }
  }
  // 4. a mão não tapa o nome do botão que manda tocar, nem o título, nem o rótulo dos carimbos
  const negar = traz(ate('teodoro1')), pede = ate('caetano3');
  for (const o of pede.estante) if (o.prazo !== null) { agir(pede, { t: 'trazer', uid: o.uid }); if (pede.mesa.pech) break; }
  for (const texto of [1, 1.5]) for (const [nome, e, feitas] of [['virar', dalva()], ['perguntar', traz(ate('dalva1'), true)], ['devolver', traz(ate('dalva1'), true, true)], ['etiqueta', negar], ['negar', traz(ate('teodoro1'), false, true), 'comparou'], ['pede', pede]]) {
    const p = await abre(f, e, texto); if (feitas) await cena(p, 's.feitas.add(a) && 0', feitas); await p.waitForTimeout(1500); const r = new Set(); let viu = 0;
    for (let i = 0; i < 6; i++) {
      await cena(p, '(s.parado = a, 0)', 20 + i * 0.35); await p.waitForTimeout(120);
      for (const x of await p.evaluate(() => {
        const d = document.querySelector('.dedo'); if (!d || d.hidden) return document.querySelector('.preco .pulsa') ? [] : null; const q = d.querySelector('svg').getBoundingClientRect(), s = window.__jogo.scene.getScene('balcao'), D = s.d, r = [];
        // o desenho é mais estreito que a caixa: desconta 15% de cada lado
        const m = { l: q.left + q.width * 0.12, r: q.right - q.width * 0.12, t: q.top + q.height * 0.12, b: q.bottom - q.height * 0.12 };
        const ve = (nome, a) => { const w = Math.min(m.r, a.right) - Math.max(m.l, a.left), h = Math.min(m.b, a.bottom) - Math.max(m.t, a.top); if (w > 0 && h > 0 && w * h > 0.2 * (a.right - a.left) * (a.bottom - a.top)) r.push(`${nome} (${Math.round((100 * w * h) / ((a.right - a.left) * (a.bottom - a.top)))}%)`); };
        const alvo = document.elementFromPoint(+d.dataset.x, +d.dataset.y); if (d.dataset.gesto === 'toca' && !alvo?.closest('button')) r.push('a ponta não acerta o botão');
        const dentro = (Math.min(innerWidth, q.right) - Math.max(0, q.left)) * (Math.min(innerHeight, q.bottom) - Math.max(0, q.top)) / (q.width * q.height); if (dentro < 0.75) r.push('mão fora da tela');
        for (const x of document.querySelectorAll('.acoes button,.recorte,.caderno .rot,.preco,.fala .tx,.zul span')) { if (!x.offsetWidth || !x.textContent.trim()) continue; const g = document.createRange(), w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (!w.currentNode.data.trim()) continue; g.selectNodeContents(w.currentNode); const a = g.getBoundingClientRect(); if (a.width) ve(w.currentNode.data.trim().slice(0, 24), a); } }
        const [c0, c1] = D.carimbo; for (const [i, c] of [c0, c1].entries()) { const L = Math.min(D.rotulo.larg, Math.abs(c1.x - c0.x)) * 0.8; ve('rótulo do carimbo ' + i, { left: c.x - L / 2, right: c.x + L / 2, top: c.y + D.tamCarimbo * 0.42, bottom: D.rotulo.y }); }
        return r;
      }) ?? (() => { viu--; return []; })()) r.add(x); viu++;
    }
    await p.screenshot({ path: `${FOTOS}dicas-${f}-mao-${nome}-${texto}.png` }); diz(`${f} mão ${nome} ${texto * 100}%`, viu > 0 && !r.size, viu > 0 ? [...r].join(', ') : 'a mão não apareceu: ' + (await frase(p))); if (p.erros.length) diz(`${f} ${nome} erros`, false, p.erros.join(' | ')); await p.context().close();
  }
}
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

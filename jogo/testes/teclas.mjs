// Só com o teclado, no computador: em cada visita das noites 4 a 7, Tab alcança todo botão e carimbo à vista, o foco se vê, e segurar Espaço decide.
// Uso: node testes/teclas.mjs [pontos separados por vírgula]
import { navegador, pagina, livre } from './comum.mjs';
import { acha } from './noites.mjs';
const PONTOS = process.argv[2]?.split(',') ?? ['dalva4', 'disputa4', 'otacilio4', 'nico5', 'ademar5', 'iris5', 'celeste5', 'anselmo5', 'caetano5', 'voz6', 'fiscal6', 'defeito6', 'zulmira6', 'otacilio6', 'caetano7', 'iris7', 'aud1'];
const b = await navegador(); let ruins = 0;
const st = p => p.evaluate(() => {
  const s = window.__jogo.scene.getScene('balcao'), a = document.activeElement, r = a?.getBoundingClientRect(), k = a && getComputedStyle(a);
  return { f: a?.dataset?.f ?? a?.textContent?.trim().slice(0, 20) ?? '', visivel: !!r?.width && r.top < innerHeight && r.bottom > 0, anel: k && (k.outlineStyle !== 'none' || k.boxShadow !== 'none' || !!a.dataset?.f?.match(/^(carimbo|obj|peca)/)), vez: `${s.e.noite}-${s.e.vez}-${s.e.fase}`, carimbo: s.e.mesa?.carimbo ?? null, tela: document.querySelector('.tela:not(.sai)')?.className ?? '',
    botoes: [...document.querySelectorAll('button')].filter(x => x.offsetWidth && !x.disabled && x.checkVisibility({ opacityProperty: true })).map(x => x.dataset.f ?? x.textContent.trim().slice(0, 20)) };
});
for (const x of PONTOS) {
  let e; try { e = acha(x); } catch { console.log('FALTOU partida', x); ruins++; continue; }
  const p = await pagina(b, 'mesa', { partida: e, semDicas: true }), r = [];
  try {
    await p.waitForTimeout(400); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(700); await livre(p); await p.waitForTimeout(2600);
    for (let i = 0; i < 4 && (await st(p)).tela; i++) { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); await livre(p); }
    await p.waitForTimeout(600); const ini = await st(p); if (ini.tela) r.push('Enter não abriu o balcão: ' + ini.tela);
    const vistos = new Set();
    for (let i = 0; i < 45; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); const s = await st(p); if (!s.f) continue; if (vistos.has(s.f) && i > 30) break; vistos.add(s.f); if (!s.visivel) r.push('foco fora da tela em ' + s.f); if (!s.anel) r.push('foco sem anel em ' + s.f); }
    const faltou = ini.botoes.filter(k => ![...vistos].some(v => v === k)); if (faltou.length) r.push('Tab não alcança: ' + faltou);
    let s; const vai = async () => { s = await st(p); for (let i = 0; i < 45 && s.f !== 'carimbo-1'; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); s = await st(p); } }; await vai();
    if (!ini.botoes.includes('carimbo-1')) { // cena, sem decisão: Enter segue
      const v = async () => (await st(p)).vez; for (let i = 0; i < 20 && await v() === ini.vez; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(800); } if (await v() === ini.vez) r.push(`Enter não segue; à vista: ${ini.botoes}`); } else if (s.f !== 'carimbo-1') r.push('Tab não chega ao carimbo do não'); else { let foi = false; for (let i = 0; i < 40 && !foi; i++) { if (i % 14 === 0) { await vai(); await p.keyboard.down('Space'); await p.waitForTimeout(1000); await p.keyboard.up('Space'); } // há quem insista uma vez
      await p.waitForTimeout(400); const d = await st(p); foi = d.vez !== ini.vez || !!d.carimbo; } if (!foi) r.push('segurar Espaço não decidiu'); }
    if (r.length || p.erros.length) ruins++; console.log(r.length || p.erros.length ? 'RUIM' : 'ok  ', x, vistos.size + ' focos', ...[...new Set(r)].map(k => '\n     ' + k), ...p.erros);
  } catch (k) { ruins++; console.log('FALHOU', x, k.message); }
  await p.context().close();
}
await b.close(); console.log(ruins ? ruins + ' com problema' : 'tudo certo'); process.exit(ruins ? 1 : 0);

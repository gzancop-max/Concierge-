// Tiras de quadros para olhar entrada, disputa e saída. Uso: node testes/movimento.mjs [formato]
import { navegador, pagina, livre, FOTOS } from './comum.mjs';
import { acha } from './noites.mjs';
const f = process.argv[2] ?? 'em-pe', b = await navegador();
const tira = async (p, nome, faz, n = 12, passo = 90) => {
  // o relógio do jogo anda em passos iguais, qualquer que seja a velocidade desta máquina
  await p.evaluate(() => { const j = window.__jogo; j.loop.sleep(); window.__t = performance.now(); });
  const vivo = faz(); for (let i = 0; i < n; i++) { await p.evaluate(q => { const j = window.__jogo; for (let k = 0; k < 3; k++) { window.__t += q / 3; j.step(window.__t, q / 3); } }, passo); await p.screenshot({ path: `${FOTOS}mov-${f}-${nome}-${String(i).padStart(2, '0')}.png` }); }
  await vivo; await p.evaluate(() => window.__jogo.loop.wake());
};
for (const x of ['disputa4']) {
  const p = await pagina(b, f, { partida: acha(x) }); await p.click('.menu .placa >> nth=0'); await p.waitForTimeout(700); await livre(p).catch(() => {}); await p.waitForTimeout(1500);
  const cena = 'window.__jogo.scene.getScene("balcao")';
  await p.evaluate(c => { const s = eval(c); s.trazer(s.e.estante.find(o => o.tipo === 'violino').uid); }, cena); await p.waitForTimeout(2500); await livre(p).catch(() => {}); await p.screenshot({ path: `${FOTOS}mov-${f}-violino.png` });
  await tira(p, 'troca', () => p.evaluate(c => { eval(c).executar({ t: 'ouvir', quem: 1 }); }, cena)); await livre(p).catch(() => {}); await p.waitForTimeout(2500); await p.screenshot({ path: `${FOTOS}mov-${f}-violino2.png` });
  await tira(p, 'sai', () => p.evaluate(c => { eval(c).sair(true); }, cena)); await tira(p, 'entra', () => p.evaluate(c => { eval(c).entrar('teodoro'); }, cena), 14);
  console.log(p.erros); await p.context().close();
}
await b.close();

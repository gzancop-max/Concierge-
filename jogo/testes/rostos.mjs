// Põe cada pessoa no balcão, com as quatro caras, e confere que nada tapa o rosto, a placa e o relógio.
// Uso: node testes/rostos.mjs [em-pe|deitado|mesa|todos] [pessoa,...]   (com `npm run preview` aberto). Fotos em testes/fotos/rosto_*.
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const FOTOS = fileURLToPath(new URL('./fotos/', import.meta.url));
mkdirSync(FOTOS, { recursive: true });
const TAM = { 'em-pe': [390, 844], deitado: [844, 390], mesa: [1440, 900] },
  EXPR = ['neutro', 'simpatico', 'desconfiado', 'contrariado'];
const VISITA = {
  dalva: 'dalva1',
  otacilio: 'otacilio2',
  teodoro: 'teodoro1',
  iris: 'iris1',
  ademar: 'ademar2',
  bento: 'bento2',
  celina: 'celina2',
  caetano: 'caetano3',
  celeste: 'celeste3',
  anselmo: 'dalva1',
  zulmira: 'dalva1',
};
const ALVO = {
  dalva: 'guardachuva',
  otacilio: 'guardachuva',
  teodoro: 'mala',
  iris: 'radio',
  ademar: 'relogio',
  bento: 'radio',
  celina: 'broche',
  caetano: 'camera',
  celeste: 'filtro',
  anselmo: 'mala',
  zulmira: 'santo',
};
const [qual = 'todos', quem = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let ruim = 0;
for (const nome of qual === 'todos' ? Object.keys(TAM) : [qual]) {
  const [w, h] = TAM[nome],
    p = await b.newPage({ viewport: { width: w, height: h } });
  const erros = [];
  p.on('console', m => m.type() === 'error' && erros.push(m.text()));
  p.on('pageerror', e => erros.push(e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 4173}/?semente=5`);
  await p.waitForSelector('.menu .placa', { timeout: 90000 });
  await p.locator('.menu .placa').first().click();
  for (let i = 0; i < 40 && !(await p.locator('.cartas .placa').count()); i++) {
    await p.waitForTimeout(700);
    if (await p.evaluate(() => window.__jogo.scene.getScene('balcao').g.inter.visible)) await p.mouse.click(w / 2, h / 2);
  }
  await p.waitForTimeout(700);
  await p.locator('.cartas .placa').first().click();
  await p.waitForTimeout(1800);
  for (const q of quem ? quem.split(',') : Object.keys(VISITA))
    for (const x of EXPR) {
      const r = await p.evaluate(
        async ([q, x, id, alvo]) => {
          const s = window.__jogo.scene.getScene('balcao'),
            e = s.e;
          e.fase = 'balcao';
          s.ocupado = true;
          s.semDicas = true;
          s.p.abrir(null);
          s.g.carrinho.setVisible(false);
          s.mesaVisivel(true);
          if (s.pessoa !== q) {
            for (const c of s.pecas.values()) c.c.destroy();
            s.pecas.clear();
            e.carrinho = [];
            e.estante = [
              {
                uid: 'x',
                tipo: alvo,
                v: { letra: alvo === 'relogio' ? 'ap' : 'dm' },
                prazo: 2,
                origem: 'Banco da plataforma',
                bilhete: 'O dono vem amanhã.',
                lugar: { l: 2, c: 1, giro: 0 },
                marcas: [],
              },
            ];
            s.criaPecas();
            await s.carrega([...new Set(s.imagens(e.estante[0]))]);
            e.mesa = {
              visita: { id, pessoa: q, tipo: 'reclama', alvo },
              item: 'x',
              modo: 'normal',
              perguntou: false,
              erros: 0,
              oferta: 0,
              subiu: false,
              pech: null,
              carimbo: null,
            };
            e.estante[0].marcas = s.marcasNaTela().map(m => m.id);
            s.preco = 0;
            await s.entrar(q);
            s.mostraObjeto(true);
            s.sincronizar();
            s.ocupado = true;
          }
          s.p.fala(q, 'O meu tinha uma marca aqui atrás. Eu não lembro bem de que lado. Faz muito tempo que ninguém me pergunta.', false);
          await new Promise(r => setTimeout(r, 60));
          s.gente.expr(x);
          await new Promise(r => setTimeout(r, 700));
          document.querySelector('.fala').click();
          await new Promise(r => setTimeout(r, 450));
          s.gente.pisca = 9;
          s.gente.cala();
          await new Promise(r => setTimeout(r, 250));
          const G = s.gente,
            k = G.c.scaleX,
            R = m => ({ x: G.c.x + (G.cab.x + m.x) * k, y: G.c.y + (G.cab.y + m.y) * k, w: m.width * k, h: m.height * k }),
            o = R(G.olhos),
            bo = R(G.boca),
            f = document.querySelector('.fala').getBoundingClientRect(),
            d = s.d,
            O = s.g.obj,
            cx = s.caixaDe(O.texture.key),
            t = d.objeto.tam;
          return {
            rosto: { x: Math.min(o.x, bo.x) + 4, y: o.y + 4, x1: Math.max(o.x + o.w, bo.x + bo.w) - 4, y1: bo.y + bo.h - 4 },
            obj: { x: O.x + (cx[0] - 0.5) * t, y: O.y + (cx[1] - 1) * t, x1: O.x + (cx[2] - 0.5) * t, y1: O.y + (cx[3] - 1) * t },
            fala: { x: f.left, y: f.top, x1: f.right, y1: f.bottom },
            rel: { x: d.relogio.x - d.relogio.r, y: d.relogio.y - d.relogio.r, x1: d.relogio.x + d.relogio.r, y1: d.relogio.y + d.relogio.r },
            cab: { x: G.cabeca.x + G.cabeca.w * 0.1, y: G.cabeca.y + 3, x1: G.cabeca.x + G.cabeca.w * 0.9, y1: G.cabeca.y + G.cabeca.h * 0.95 },
            barra: d.barra,
            estante: { x: d.estante.moldura.x, y: d.estante.moldura.y, x1: d.estante.moldura.x + d.estante.moldura.w, y1: 9999 },
          };
        },
        [q, x, VISITA[q], ALVO[q]],
      );
      const bate = (a, c) => a.x < c.x1 && c.x < a.x1 && a.y < c.y1 && c.y < a.y1;
      const mal = [];
      if (bate(r.rosto, r.obj)) mal.push('objeto no rosto');
      if (bate(r.rosto, r.fala)) mal.push('fala no rosto');
      if (bate(r.cab, r.fala)) mal.push('fala no chapéu');
      if (bate(r.cab, r.rel)) mal.push('chapéu no relógio');
      if (r.cab.y < r.barra) mal.push('chapéu cortado');
      if (r.rel.y > r.barra && bate(r.rel, r.fala)) mal.push('fala no relógio');
      if (r.rel.y > r.barra && bate(r.rel, r.obj)) mal.push('objeto no relógio');
      if (r.rosto.x < 0 || r.rosto.y < r.barra) mal.push('rosto cortado');
      if (mal.length) {
        ruim++;
        console.log(nome, q, x, mal.join(', '));
      }
      await p.screenshot({ path: `${FOTOS}rosto_${nome}_${q}_${x}.png` });
    }
  console.log(nome, 'erros de console:', erros.length, erros.slice(0, 3).join(' | '));
  ruim += erros.length;
  await p.close();
}
await b.close();
console.log(ruim ? ruim + ' problemas' : 'tudo livre');
process.exit(ruim ? 1 : 0);

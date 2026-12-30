// O que os testes de tela têm em comum: navegador, formatos e partidas prontas em qualquer ponto.
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { agir, falta, novaCampanha, naGrade, encaixar, marcasDe, alvoCerto } from '../src/regras/jogo.ts';
import { TRENS } from '../src/dados/falas.ts';
import { OBJETOS } from '../src/dados/objetos.ts';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const URL_JOGO = `http://127.0.0.1:${process.env.PORTA ?? 4173}/`;
export const FOTOS = fileURLToPath(new URL('./fotos/', import.meta.url));
mkdirSync(FOTOS, { recursive: true });
export const TAM = { 'em-pe': [390, 844, true], deitado: [844, 390, true], mesa: [1440, 900, false] };
/** Aparelhos menores, só quando pedidos pelo nome. */
const OUTROS = {
  pequeno: [360, 640, true],
  'pequeno-deitado': [667, 375, true],
  tablet: [820, 1180, true],
  largo: [1920, 1080, false],
  janela: [1100, 640, false],
};
export const navegador = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

/** Página no formato pedido, já anotando erros. `partida` entra direto no armazenamento do aparelho. */
export async function pagina(b, nome, { partida = null, noites = [], opcoes = null, semDicas = false, calmo = false, semente = 5, escala = 1 } = {}) {
  const [w, h, dedo] = TAM[nome] ?? OUTROS[nome];
  const c = await b.newContext({
    viewport: { width: w, height: h },
    hasTouch: dedo,
    isMobile: dedo,
    deviceScaleFactor: escala,
    reducedMotion: calmo ? 'reduce' : 'no-preference',
  });
  const p = await c.newPage();
  p.erros = [];
  p.on('console', m => {
    if (/focus-without-user-activation/.test(m.text())) return; // a moldura não deixa pedir o foco sozinho: não atrapalha
    if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) p.erros.push(m.text().slice(0, 300));
  });
  p.on('pageerror', e => p.erros.push('PAGE ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]));
  await p.addInitScript(
    ([partida, noites, opcoes, semDicas]) => {
      try { if (sessionStorage.getItem('posto')) return; sessionStorage.setItem('posto', '1'); } catch { return; } // na moldura não há armazenamento
      const por = (k, v) => localStorage.setItem('odva.v1.' + k, JSON.stringify(v));
      if (partida) por('partida', partida);
      noites.forEach(n => por('noite' + n.noite, n));
      if (opcoes) por('opcoes', opcoes);
      if (semDicas) por('semdicas', true);
    },
    [partida, noites, opcoes, semDicas],
  );
  await p.goto(`${URL_JOGO}?semente=${semente}`);
  if (process.env.MOLDURA) return naMoldura(p);
  await p.waitForSelector('.menu .placa', { timeout: 90000 });
  await p.waitForFunction(() => !document.querySelector('.carrega'), null, { timeout: 30000 });
  return p;
}
/** O jogo dentro de uma moldura (testes/moldura.mjs): o que mexe na página vai para dentro dela; mouse, toque e foto ficam fora. */
export async function naMoldura(p) {
  const f = await (await p.waitForSelector('#j')).contentFrame();
  await f.waitForSelector('.menu .placa', { timeout: 90000 });
  await f.waitForFunction(() => !document.querySelector('.carrega'), null, { timeout: 30000 });
  const dentro = ['evaluate', 'evaluateHandle', 'click', 'locator', 'waitForSelector', 'waitForFunction', '$', '$$', '$eval', '$$eval', 'tap', 'textContent', 'innerText', 'isVisible'];
  return new Proxy(p, { get: (a, k) => { const de = dentro.includes(k) ? f : a, v = de[k]; return typeof v === 'function' ? v.bind(de) : v; } });
}
/** Espera o jogo devolver o controle, tocando como quem tem pressa. */
export async function livre(p, tocando = true) {
  for (let i = 0; i < 300; i++) {
    const s = await p.evaluate(() => {
      const s = window.__jogo.scene.getScene('balcao');
      return { l: !s.ocupado && s.jogando, t: !!document.querySelector('.tela:not(.sai)') };
    });
    if (s.l || s.t) return;
    if (tocando) await p.evaluate(() => window.__jogo.scene.getScene('balcao').pular());
    await p.waitForTimeout(80);
  }
  throw new Error('nunca devolveu o controle');
}
export const continua = async p => {
  await p.click('.menu .placa >> nth=0');
  await p.waitForTimeout(500);
  await livre(p);
};

// ---------- partidas prontas
const arruma = e => {
  const novos = e.carrinho.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma }));
  const sol = encaixar(naGrade(e), novos) ?? novos.reduce((s, o) => ({ ...s, ...(encaixar(naGrade(e), [o]) ?? {}) }), {});
  for (const u in sol) agir(e, { t: 'guardar', uid: u, lugar: sol[u] });
};
export const alvoDe = e => e.estante.find(o => alvoCerto(e.mesa.visita, o));
export function traz(e, marcas = false, pergunta = false) {
  const o = alvoDe(e) ?? e.estante.find(o => o.prazo !== null);
  if (!o) return e;
  agir(e, { t: 'trazer', uid: o.uid });
  if (marcas) for (const m of marcasDe(o)) agir(e, { t: 'achar', marca: m.ponto });
  if (pergunta) agir(e, { t: 'perguntar', marca: 'etiqueta' });
  return e;
}
const atende = e => {
  const m = e.mesa,
    v = m.visita;
  if (v.tipo === 'cena') return agir(e, { t: 'seguir' });
  if (v.tipo === 'audiencia') { agir(e, { t: 'carimbar', qual: v.verdade && m.modo === 'normal' ? 'sim' : 'nao' }); return agir(e, { t: 'confirmar' }); }
  if (v.tipo === 'disputa' && !v.verdade) agir(e, { t: 'ouvir', quem: 1 });
  let sim = v.verdade !== false && !['oferta', 'compra', 'vende', 'taxa', 'repara'].includes(v.tipo) && m.modo === 'normal';
  if (sim) { traz(e); sim = !!m.item; }
  agir(e, { t: 'carimbar', qual: sim ? 'sim' : 'nao' });
  if (!m.carimbo) agir(e, { t: 'carimbar', qual: 'nao' });
  agir(e, { t: 'confirmar' });
};
/** Joga com cuidado até o ponto pedido: 'carrinho2', 'ademar2', 'fechamento1', 'carta2', 'fim'... */
export function ate(ponto, semente = 5, antes = () => {}) {
  const e = novaCampanha(semente),
    [, fase, n] = ponto.match(/^(carrinho|fechamento|carta|fim|derrota)(\d*)$/) ?? [];
  const chegou = () => (fase ? e.fase === fase && (!n || e.noite === +n) : e.mesa?.visita.id === ponto);
  for (let i = 0; i < 400 && !chegou(); i++) {
    antes(e);
    if (e.fase === 'carrinho') {
      arruma(e);
      agir(e, { t: 'abrir' });
    } else if (e.fase === 'balcao') atende(e);
    else if (e.fase === 'fechamento') {
      const id = { 1: 'salinas', 2: 'litoral' }[e.noite] ?? TRENS[e.noite + 1]?.[0].id;
      if (id) agir(e, { t: 'trem', id });
      if (fase !== 'derrota') e.caixa += falta(e); // aqui importa chegar à tela, não vencer
      agir(e, { t: 'dormir' });
    } else if (e.fase === 'carta') agir(e, { t: 'levantar' });
    else break;
  }
  if (!chegou()) throw new Error('não cheguei a ' + ponto + ', parei em ' + e.fase + e.noite);
  return e;
}

/** Texto cortado, coisa fora do quadro, alvo pequeno, letra miúda, rosto tapado, um elemento sobre o outro. */
export const confere = p =>
  p.evaluate(() => {
    const s = window.__jogo.scene.getScene('balcao'),
      r = [],
      W = innerWidth,
      H = innerHeight,
      tela = [...document.querySelectorAll('.tela:not(.sai)')].at(-1);
    const nome = x => (x.className || x.tagName) + ' “' + (x.textContent ?? '').trim().slice(0, 24) + '”';
    for (const x of (tela ?? document.getElementById('papel')).querySelectorAll(
      'button,span,p,b,small,h1,h2,.fala,.zul,.conta-oferta,.explica,.recorte',
    )) {
      const q = x.getBoundingClientRect();
      if (!q.width || x.closest('.alvo,.dedo,.sai') || getComputedStyle(x).opacity === '0') continue;
      const alto = tela ? tela.scrollHeight : H;
      if (q.left < -2 || q.right > W + 2 || (!tela && (q.top < -2 || q.bottom > H + 2)) || (tela && q.bottom + tela.scrollTop > alto + 2))
        r.push('fora do quadro: ' + nome(x));
      if (x.scrollWidth > x.clientWidth + 2 && x.clientWidth && getComputedStyle(x).display !== 'inline') r.push('cortado: ' + nome(x));
      if (x.tagName === 'BUTTON' && !x.closest('.alvo') && (q.width < 43.5 || q.height < 43.5))
        r.push(`alvo pequeno (${q.width | 0}x${q.height | 0}): ${nome(x)}`);
      const f = parseFloat(getComputedStyle(x).fontSize),
        min = W > 1000 ? 17.9 : 11;
      if (x.children.length === 0 && x.textContent.trim() && f < min) r.push(`letra de ${f.toFixed(1)}: ${nome(x)}`);
    }
    const bate = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
    if (!tela && s.pessoa) {
      const k = s.gente.cabeca,
        cab = { left: k.x + k.w * 0.12, right: k.x + k.w * 0.88, top: k.y + k.h * 0.05, bottom: k.y + k.h * 0.92 };
      for (const q of ['.fala', '.zul', '.conta-oferta', '.preco', '.acoes button', '.recorte', '.explica'])
        for (const x of document.querySelectorAll(q))
          if (!x.hidden && q !== '.explica' && bate(cab, x.getBoundingClientRect())) r.push('tapa a cabeça: ' + q);
    }
    if (!tela) {
      const g = s.d.relogio, rel = { left: g.x - g.r * 0.8, right: g.x + g.r * 0.8, top: g.y - g.r * 0.8, bottom: g.y + g.r * 0.8 },
        m = document.querySelector('.dedo:not([hidden]) svg'), l = document.querySelector('.legenda'), f = document.querySelector('.fala');
      if (m && s.e?.fase === 'balcao' && s.d.modo === 'deitado' && bate(rel, m.getBoundingClientRect())) r.push('a mão tapa o relógio');
      if (l && f && bate(l.getBoundingClientRect(), f.getBoundingClientRect())) r.push('a legenda tapa a fala');
      const O = s.d.objeto, o = { left: O.x - O.tam * 0.36, right: O.x + O.tam * 0.36, top: O.base - O.tam * 0.8, bottom: O.base };
      for (const x of document.querySelectorAll('.zul,.conta-oferta p,.conta-oferta .lados,.acoes button,.recorte,.fala')) {
        const q = x.getBoundingClientRect();
        if (!q.width || x.closest('[hidden]') || getComputedStyle(x).opacity === '0') continue;
        if (s.g.obj.visible && s.e?.mesa && bate(o, q)) r.push('tapa o objeto no balcão: ' + nome(x));
        if (bate(rel, q)) r.push('tapa o relógio: ' + nome(x));
      }
    }
    if (!tela && s.e?.fase === 'carrinho')
      for (const o of s.e.carrinho) {
        const c = s.pecas.get(o.uid);
        if (!c) continue;
        const f = s.forma(c), k = s.d.estante.cel * c.c.scale;
        const a = { left: c.c.x - (f[0].length * k) / 2, right: c.c.x + (f[0].length * k) / 2, top: c.c.y - (f.length * k) / 2, bottom: c.c.y + (f.length * k) / 2 };
        for (const x of document.querySelectorAll('.abrir .placa,.abrir p,.zul'))
          if (x.getBoundingClientRect().width && bate(a, x.getBoundingClientRect())) r.push(`tapa ${o.tipo} no carrinho: ` + nome(x));
      }
    if (!tela && s.e?.mesa) {
      const t = s.d.tamCarimbo;
      for (const q of s.d.carimbo)
        for (const x of document.querySelectorAll('.recorte,.preco,.acoes button,.zul,.conta-oferta p,.conta-oferta .lados'))
          if (
            x.getBoundingClientRect().width &&
            bate({ left: q.x - t * 0.4, right: q.x + t * 0.4, top: q.y - t * 0.3, bottom: s.d.rotulo.y }, x.getBoundingClientRect())
          )
            r.push('tapa um carimbo: ' + nome(x));
    }
    if (!tela) {
      const cs = [
        ...document.querySelectorAll(
          '.fala,.zul,.conta-oferta p,.conta-oferta .lados,.preco,.acoes button,.recorte,.canto,.abrir .placa,.girar button',
        ),
      ].filter(x => x.getBoundingClientRect().width && !x.closest('[hidden]'));
      cs.forEach((a, i) =>
        cs.slice(i + 1).forEach(c => {
          if (!a.contains(c) && !c.contains(a) && bate(a.getBoundingClientRect(), c.getBoundingClientRect()))
            r.push(`um sobre o outro: ${nome(a)} / ${nome(c)}`);
        }),
      );
    }
    return [...new Set(r)];
  });

/** Onde está cada letra na tela e de que cor é, para medir contraste na foto. */
export const letras = p =>
  p.evaluate(() => {
    const s = window.__jogo.scene.getScene('balcao'),
      r = [],
      tela = [...document.querySelectorAll('.tela:not(.sai)')].at(-1);
    const w = document.createTreeWalker(tela ?? document.getElementById('papel'), NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode,
        x = n.parentElement;
      if (!n.textContent.trim() || x.closest('.resto,.sai,[hidden],.rola,.dedo')) continue;
      const g = document.createRange();
      g.selectNodeContents(n);
      const q = g.getClientRects()[0],
        c = getComputedStyle(x)
          .color.match(/[\d.]+/g)
          .map(Number);
      if (q?.width) r.push({ t: n.textContent.trim().slice(0, 30), x: q.x, y: q.y, w: q.width, h: q.height, c });
    }
    const cor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const vivo = o => {
      for (let k = o; k; k = k.parentContainer) if (!k.visible) return false;
      return true;
    };
    if (!tela)
      for (const t of [s.g.et1, s.g.et2, s.g.et3, ...s.g.car.map(c => c.t), ...[...s.pecas.values()].map(p => p.etxt)])
        if (t.text && vivo(t)) {
          const b = t.getBounds();
          r.push({ t: 'desenho: ' + t.text, x: b.x, y: b.y, w: b.width, h: b.height, c: cor(t.style.color) });
        }
    return r;
  });

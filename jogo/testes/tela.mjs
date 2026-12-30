// Joga pela tela, com dedo ou mouse de verdade. Uso: node --experimental-strip-types testes/tela.mjs [em-pe|deitado|mesa|todos] [cuidadoso|misto|ruim|bem] [semente]
// bem: segue na tela as decisões de quem joga bem pelas regras (leitor.ts), para chegar à vitória. Os outros são teimosos e costumam perder.
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const FOTOS = fileURLToPath(new URL('./fotos/', import.meta.url));
mkdirSync(FOTOS, { recursive: true });
const TAM = { 'em-pe': [390, 844, true], deitado: [844, 390, true], mesa: [1440, 900, false] };
const [qual = 'todos', estilo = 'cuidadoso', semente = '5'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const { naMoldura } = await import('./comum.mjs');
const { novaCampanha, agir } = await import('../src/regras/jogo.ts');
/** Repete nas regras puras as mesmas jogadas feitas na tela. */
const repete = jogadas => {
  const e = novaCampanha(+semente);
  for (const a of jogadas) agir(e, a);
  return e;
};
let falhou = 0;
const plano = {}, trens = {};
if (estilo === 'bem') {
  const { leitor, JOGADAS } = await import('./leitor.ts');
  const fim = leitor(+semente, JOGADAS.bem, (e, _ev, a) => {
    if (a.t === 'trem') trens[e.noite] = a.id;
    const m = e.mesa;
    if (!m) return;
    const q = (plano[m.visita.id] ??= {});
    if (a.t === 'carimbar') q.qual = a.qual;
    if (m.item) q.item = m.item;
  });
  console.log('pelas regras:', fim.fase, 'caixa', fim.caixa, fim.fatos.final ?? '');
}
async function joga(nome) {
  const [w, h, dedo] = TAM[nome];
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: dedo, isMobile: dedo, deviceScaleFactor: 1 });
  let p = await c.newPage();
  await p.addInitScript(() => { window.__jogadas = []; try { window.__jogadas = JSON.parse(sessionStorage.getItem('jogadas') ?? '[]'); } catch {} }); // na moldura não há armazenamento
  let conferidas = 0;
  const erros = [];
  p.on('console', m => {
    if (/focus-without-user-activation/.test(m.text())) return;
    if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) erros.push(m.text().slice(0, 300));
  });
  p.on('pageerror', e => erros.push('PAGE ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]));
  p.on('requestfailed', r => erros.push('REDE ' + r.url()));
  const cdp = await c.newCDPSession(p);
  let nf = 0;
  const foto = async n => p.screenshot({ path: `${FOTOS}${nome}_${estilo}_${String(++nf).padStart(2, '0')}_${n}.png` });
  const baixa = (x, y) =>
    dedo ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : p.mouse.move(x, y).then(() => p.mouse.down());
  const vai = (x, y) => (dedo ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }) : p.mouse.move(x, y));
  const solta = () => (dedo ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : p.mouse.up());
  const toca = async (x, y, ms = 50) => {
    await baixa(x, y);
    await p.waitForTimeout(ms);
    await solta();
  };
  const arrasta = async (a, z, fim = true) => {
    await baixa(a.x, a.y);
    for (let i = 1; i <= 7; i++) {
      await vai(a.x + ((z.x - a.x) * i) / 7, a.y + ((z.y - a.y) * i) / 7);
      await p.waitForTimeout(28);
    }
    await p.waitForTimeout(90);
    if (fim) await solta();
  };
  const clica = sel => (dedo ? p.locator(sel).first().tap({ timeout: 8000 }) : p.locator(sel).first().click({ timeout: 8000 }));
  const L = () =>
    p.evaluate(() => {
      const s = window.__jogo.scene.getScene('balcao'),
        e = s.e,
        d = s.d;
      const t = [...document.querySelectorAll('.tela:not(.sai)')].at(-1);
      const r = {
        tela: t?.className ?? '',
        texto: t?.innerText ?? '',
        ocupado: s.ocupado,
        fala: document.querySelector('.fala .tx')?.textContent ?? '',
        mais: !!document.querySelector('.fala .mais'),
        inter: s.g.inter?.visible,
        desf: !!document.querySelector('.desfaz'),
      };
      if (!e || !s.jogando) return r;
      const m = e.mesa;
      const F = u => {
        const q = s.pecas.get(u),
          k = [...e.estante, ...e.carrinho].find(x => x.uid === u);
        return q && k
          ? {
              uid: u,
              tipo: k.tipo,
              giro: q.giro,
              x: q.c.x,
              y: q.c.y,
              k: q.c.scale,
              letra: k.v.letra,
              def: k.v.def,
              marcas: k.marcas,
              prazo: k.prazo,
              prometido: k.prometido,
            }
          : null;
      };
      return {
        ...r,
        d,
        fase: e.fase,
        noite: e.noite,
        caixa: e.caixa,
        conf: e.confianca,
        susp: e.suspeita,
        carrinho: e.carrinho.map(o => F(o.uid)),
        estante: e.estante.map(o => F(o.uid)),
        sol: e.fase === 'carrinho' ? (s.solucao() ?? e.carrinho.map(o => s.solucao(o.uid)).find(Boolean) ?? null) : null,
        v: m?.visita,
        item: m?.item,
        modo: m?.modo,
        perg: m?.perguntou,
        pech: m?.pech,
        subiu: m?.subiu,
        luz: m?.luz,
        frente: m?.frente,
        ouviu: m?.ouviu,
        trazido: m?.trazido?.uid,
        oferta: m?.oferta,
        final: e.fatos.final,
        sim: document.querySelectorAll('.recorte:not([aria-disabled])').length,
        derrota: e.derrota,
      };
    });
  const FORMA = await (async () => {
    await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 4173}/?semente=${semente}`);
    if (process.env.MOLDURA) p = await naMoldura(p);
    await p.waitForSelector('.menu .placa', { timeout: 90000 });
    return p.evaluate(() => window.__jogo.scene.getScene('balcao').formas());
  })();
  const gira = (f, n) => {
    for (; n > 0; n--) f = Array.from({ length: f[0].length }, (_, c) => Array.from({ length: f.length }, (_, l) => f[f.length - 1 - l][c]).join(''));
    return f;
  };
  const pega = (o, s) => {
    const f = gira(FORMA[o.tipo], o.giro),
      cel = s.d.estante.cel * o.k;
    let m = null;
    f.forEach((l, i) =>
      [...l].forEach((v, j) => {
        if (v === '1' && (!m || Math.abs(i - f.length / 2 + 0.5) < Math.abs(m[0] - f.length / 2 + 0.5))) m = [i, j];
      }),
    );
    return { x: o.x + (m[1] + 0.5 - f[0].length / 2) * cel, y: o.y + (m[0] + 0.5 - f.length / 2) * cel };
  };
  await p.waitForTimeout(1200);
  await foto('menu');
  await clica('.menu .placa');
  let ult = '',
    parado = 0,
    vis = {},
    t0 = Date.now();
  const uma = async (k, n) => {
    if (!vis[k]) {
      vis[k] = 1;
      await foto(n ?? k);
    }
  };
  for (let i = 0; i < 4000; i++) {
    const s = await L();
    const ch = JSON.stringify([s.tela, s.texto?.slice(0, 40), s.ocupado, s.fala, s.fase, s.v?.id, s.item, s.carrinho?.length, s.pech, s.perg]);
    if (ch === ult) parado++;
    else parado = 0;
    ult = ch;
    if (parado > 90) {
      await foto('TRAVOU');
      erros.push('TRAVOU ' + ch);
      break;
    }
    if (s.inter) {
      await p.waitForTimeout(900);
      await uma('interruptor');
      await toca(w / 2, h / 2);
      await p.waitForTimeout(500);
      continue;
    }
    if (s.tela) {
      await p.waitForTimeout(700);
      if (/epilogo/.test(s.tela)) {
        await p.waitForTimeout(4500);
        for (let k = 1; k < 4; k++) {
          await foto('final' + k);
          if (k === 1) console.log(nome, estilo, 'FINAL:', s.tela, '|', s.texto.split('\n').slice(0, 3).join(' | '));
          await clica('[data-f="seguir-final"]');
          await p.waitForTimeout(1500);
        }
        await foto('menu_depois');
        break;
      }
      if (/derrota/.test(s.tela)) {
        await foto(/ENCERRADO/.test(s.texto) ? 'derrota' : 'fim');
        console.log(nome, estilo, 'terminou:', s.texto.split('\n').slice(0, 3).join(' | '));
        if (estilo === 'ruim') {
          await clica('.noites .bilh.sel');
          await p.waitForTimeout(3500);
          const z = await L();
          await foto('refez');
          console.log('  refez a noite', z.noite, z.fase, z.caixa);
        }
        break;
      }
      const fecha = await p.locator('.fecha').count(),
        cartas = await p.locator('.cartas').count();
      if (fecha) {
        if (await p.locator('.bilh').count()) {
          const { TRENS } = estilo === 'bem' ? await import('../src/dados/falas.ts') : {};
          const n = await p.evaluate(() => window.__jogo.scene.getScene('balcao').e.noite);
          await clica(`.bilh >> nth=${TRENS ? Math.max(0, TRENS[n + 1].findIndex(t => t.id === trens[n])) : 0}`);
        }
        await p.waitForTimeout(250);
        await foto('fechamento');
        await clica('.fecha .placa');
        await p.waitForTimeout(700);
      } else if (cartas) {
        await foto('cartas');
        await clica('.cartas .placa');
        await p.waitForTimeout(600);
      } else if (await p.locator('.recado').count()) {
        await foto('ultimo_trem');
        await clica('.recado .placa');
      } else await p.waitForTimeout(300);
      continue;
    }
    if (s.ocupado || !s.fase) {
      if (s.mais) {
        await uma('fala_' + (s.v?.id ?? s.noite));
        await p.keyboard.press('Enter');
      }
      if (s.desf) await uma('desfazer' + s.noite);
      await p.waitForTimeout(90);
      continue;
    }
    if (s.fase === 'carrinho') {
      await uma('carrinho' + s.noite);
      const o = s.carrinho.find(x => s.sol?.[x.uid]);
      if (!o || !s.sol) {
        await uma('cheia' + s.noite);
        await clica('.abrir .placa');
        await p.waitForTimeout(500);
        continue;
      }
      const l = s.sol[o.uid];
      if (l.giro !== o.giro) {
        const q = pega(o, s);
        await toca(q.x, q.y);
        await p.waitForTimeout(260);
        continue;
      }
      const f = gira(FORMA[o.tipo], l.giro),
        E = s.d.estante,
        q = pega(o, s),
        z = {
          x: E.x + (l.c + f[0].length / 2) * E.cel + ((q.x - o.x) / o.k) * 1.07,
          y: E.y + (l.l + f.length / 2) * E.cel + ((q.y - o.y) / o.k) * 1.07 + (dedo ? E.cel * 0.55 : 0),
        };
      await arrasta(q, z, false);
      await uma('encaixe' + s.noite);
      await solta();
      await p.waitForTimeout(330);
      continue;
    }
    if (s.fase !== 'balcao' || !s.v) {
      await p.waitForTimeout(150);
      continue;
    }
    const v = s.v,
      quer = plano[v.id],
      carimba = async q => {
        if (quer?.qual && s.modo === 'normal' && !['reclama', 'disputa', 'audiencia'].includes(v.tipo)) q = quer.qual === 'sim' ? 0 : 1;
        const c = s.d.carimbo[q];
        await uma('antes_' + v.id);
        await baixa(c.x, c.y);
        await p.waitForTimeout(330);
        await uma('segura');
        await p.waitForTimeout(500);
        await solta();
        await p.waitForTimeout(100);
      };
    // a cada visita: a gaveta escrita na tela, o estado do jogo e as regras puras, com as mesmas jogadas, têm de dizer o mesmo
    if (!vis['diz' + s.noite + v.id]) {
      vis['diz' + s.noite + v.id] = 1;
      await p.waitForTimeout(900);
      const t = await p.evaluate(() => { const e = window.__jogo.scene.getScene('balcao').e; return { jogadas: window.__jogadas, e: structuredClone(e), escrita: document.querySelector('.item.caixa b')?.textContent ?? document.querySelector('[data-f="barra-caixa"]')?.textContent ?? '' }; });
      const r = repete(t.jogadas), n = e => JSON.stringify([e.noite, e.vez, e.caixa, e.confianca, e.suspeita, e.fiado, e.estante.map(o => o.uid), e.mesa?.visita.id]);
      conferidas++;
      if (n(r) !== n(t.e)) erros.push(`${s.noite}ª ${v.id}: tela ${n(t.e)}, regras ${n(r)}`);
      if (+(t.escrita.match(/\d+(?!.*\d)/)?.[0] ?? -1) !== t.e.caixa) erros.push(`${s.noite}ª ${v.id}: escrito "${t.escrita}", gaveta ${t.e.caixa}`);
    }
    if (v.tipo === 'cena') {
      await uma('cena_' + v.id);
      await p.waitForTimeout(200);
      continue;
    }
    await uma('chega_' + v.id);
    if (s.noite === 6 && !s.luz && estilo !== 'ruim' && (await p.$('[data-f="acao-Lanterna"]'))) {
      await clica('[data-f="acao-Lanterna"]');
      await p.waitForTimeout(500);
      await uma('luz_' + v.id);
      continue;
    }
    if (v.tipo === 'audiencia') {
      if (!vis['livro' + v.id] && v.id === 'aud1') {
        vis['livro' + v.id] = 1;
        await clica('.canto.lista');
        await p.waitForTimeout(700);
        await foto('livro');
        await clica('[data-f="guardar"]');
        await p.waitForTimeout(500);
        continue;
      }
      await carimba(s.modo === 'normal' && (v.verdade || estilo === 'ruim') ? 0 : 1);
      continue;
    }
    if (['taxa', 'repara', 'vende'].includes(v.tipo) && !(v.tipo === 'vende' && s.sim && !s.perg)) {
      await carimba((estilo === 'ruim' && s.caixa >= s.oferta) || (v.verdade !== false && v.tipo !== 'vende' && s.caixa > 90 && v.tipo !== 'repara') ? 0 : 1);
      continue;
    }
    if (v.tipo === 'disputa' && !s.ouviu[1 - s.frente] && s.ouviu[s.frente]) {
      await clica('.acoes .latao:has-text("Ouvir")');
      await p.waitForTimeout(700);
      await uma('ouvir_outro');
      continue;
    }
    if (v.tipo === 'disputa' && s.ouviu[0] && s.ouviu[1] && (s.frente === 0) !== v.verdade) {
      await clica('.acoes .latao:has-text("Ouvir")');
      await p.waitForTimeout(700);
      continue;
    }
    if (s.modo !== 'normal') {
      await carimba(1);
      continue;
    }
    if (estilo === 'misto' && s.noite === 2 && s.item && !vis.recarregou) {
      vis.recarregou = 1;
      await foto('antes_recarregar');
      await p.evaluate(() => sessionStorage.setItem('jogadas', JSON.stringify(window.__jogadas)));
      await p.reload();
      await p.waitForSelector('.menu .placa', { timeout: 90000 });
      await p.waitForTimeout(600);
      await foto('menu_continuar');
      await clica('.menu .placa');
      await p.waitForTimeout(2500);
      const z = await L();
      await foto('depois_recarregar');
      if (z.noite !== s.noite || z.caixa !== s.caixa || z.v?.id !== s.v.id || z.item !== s.item)
        erros.push('SALVAR perdeu algo ' + JSON.stringify([z.noite, z.caixa, z.v?.id, z.item, s.item]));
      continue;
    }
    let alvo = s.estante.find(o => o.tipo === v.alvo && (!v.letra || o.letra === v.letra));
    if (v.tipo === 'compra')
      alvo = s.estante
        .filter(o => o.prazo != null && !o.prometido && (o.prazo < s.noite || estilo === 'ruim'))
        .sort((x, y) => y.uid.length - x.uid.length)[0];
    if (v.tipo === 'compra' && quer) alvo = quer.qual === 'sim' ? (s.estante.find(o => o.uid === quer.item) ?? alvo) : null;
    if (v.tipo === 'vende') alvo = null;
    if (!alvo) {
      await carimba(1);
      continue;
    }
    if (s.item !== alvo.uid) {
      const q = pega(alvo, s);
      if (i % 2 || dedo) await toca(q.x, q.y);
      else await arrasta(q, { x: s.d.objeto.x, y: s.d.objeto.base - 50 });
      await p.waitForTimeout(500);
      continue;
    }
    if (estilo === 'ruim') {
      if (s.pech && s.pech.fechou == null) {
        await clica('.preco .latao:last-child');
        await p.waitForTimeout(300);
        continue;
      }
      await carimba(v.id === 'dalva1' || v.id === 'celina2' ? 1 : 0);
      continue;
    }
    const mk = await p.evaluate(() => {
      const s = window.__jogo.scene.getScene('balcao');
      return s.marcasNaTela();
    });
    const falta = mk.find(m => !m.achada);
    if (falta && !vis[v.id + falta.id + 'x3']) {
      vis[v.id + falta.id + (vis[v.id + falta.id + 'x1'] ? (vis[v.id + falta.id + 'x2'] ? 'x3' : 'x2') : 'x1')] = 1;
      if (!falta.nesta) {
        await clica(`.acoes .latao:has-text("${falta.botao}")`);
        await p.waitForTimeout(500);
        await uma('verso_' + alvo.uid);
        continue;
      }
      const up = dedo ? s.d.lupa.r * 0.95 : 0;
      await arrasta({ x: s.d.objeto.x, y: s.d.objeto.base - s.d.objeto.tam * 0.3 }, { x: falta.x, y: falta.y + up }, false);
      await p.waitForTimeout(250);
      await uma('lupa_' + alvo.uid + '_' + falta.id);
      await p.waitForTimeout(650);
      await solta();
      await p.waitForTimeout(300);
      continue;
    }
    if (v.tipo === 'compra') {
      if (s.pech?.fechou == null) {
        if (s.sim) {
          await clica('.recorte:not([aria-disabled])');
          await p.waitForTimeout(300);
          continue;
        }
        await uma('pechincha_' + v.id);
        const n = s.pech.rodadas;
        if (n) for (let k = 0; k < 4; k++) await clica('.preco .red');
        await clica('.preco .latao:last-child');
        await p.waitForTimeout(300);
        continue;
      }
      await carimba(0);
      continue;
    }
    if (!s.perg && s.sim) {
      await clica('.recorte:not([aria-disabled])');
      await p.waitForTimeout(500);
      await uma('resposta_' + v.id);
      continue;
    }
    await carimba(
      v.tipo === 'oferta' ? (estilo === 'misto' && !alvo.prometido && s.caixa < [0, 0, 60, 130, 60, 60, 60, 0][s.noite] ? 0 : 1) : v.verdade === false ? 1 : 0,
    );
  }
  console.log(`${nome} ${estilo}: ${conferidas} visitas com a mesma gaveta na tela e nas regras; ${erros.length} erros, ${nf} fotos, ${((Date.now() - t0) / 1000) | 0}s`);
  for (const e of [...new Set(erros)].slice(0, 8)) console.log('  ', e);
  falhou += erros.length;
  await c.close();
}
for (const n of qual === 'todos' ? Object.keys(TAM) : [qual]) await joga(n);
await b.close();
process.exit(falhou ? 1 : 0);

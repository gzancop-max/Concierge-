// Tudo que é texto: bilhetes, régua do alto, recortes, livro-caixa, cartas. HTML por cima do quadro.
import './estilo.css';
import { taxa, falta, ganchos, vencido, type Estado, type Objeto } from '../regras/jogo.ts';
import { OBJETOS, oObj, type Marca } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import { DERROTAS } from '../dados/falas.ts';
import { ECO } from '../dados/economia.ts';
import marcas from '../dados/marcas.json';
import type { Disp, Ret } from './disposicao.ts';
import { som } from './som.ts';
import { salvar, type Opcoes } from './salvar.ts';
type Pts = Record<string, { caixa: number[]; pontos: Record<string, number[]> }>;
export const PONTOS = marcas as unknown as Pts;
const raiz = document.getElementById('papel')!;
export function el(tag: string, cls = '', html = '', pai: HTMLElement | null = raiz): HTMLElement { const x = document.createElement(tag); if (cls) x.className = cls; x.innerHTML = html; pai?.appendChild(x); return x; }
const botao = (cls: string, txt: string, fn: () => void, pai: HTMLElement | null = raiz) => { const b = el('button', cls, txt, pai) as HTMLButtonElement; b.type = 'button'; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
const poe = (x: HTMLElement, r: Partial<Ret>) => { if (r.x != null) x.style.left = r.x + 'px'; if (r.y != null) x.style.top = r.y + 'px'; if (r.w != null) x.style.width = r.w + 'px'; if (r.h != null) x.style.height = r.h + 'px'; };
export const espera = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const hora = (min: number) => { const t = 22 * 60 + min; return `${(t / 60 | 0) % 24}h${String(t % 60).padStart(2, '0')}`; };
const din = (n: number) => 'R ' + n; const arte = (n: string) => `/arte/${n}.webp`.replace(/^\//, './');

export class Papel {
  d!: Disp; ops: Opcoes = salvar.opcoes(); visto = { caixa: 0, conf: 0, susp: 0 };
  private barra = el('div', 'barra'); private cad = el('div', 'caderno'); private ac = el('div', 'acoes'); private balao: HTMLElement | null = null; private zul: HTMLElement | null = null; private abre: HTMLElement | null = null; private desf: HTMLElement | null = null; private avanca: (() => void) | null = null;
  aoVoz = (_q: string) => {}; aoPausar = () => {}; aoPular = () => {};
  constructor() { this.barra.style.display = 'none'; this.aplicar(); addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && this.avanca && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); this.avanca(); } }); }
  aplicar() { document.documentElement.style.setProperty('--t', String(this.ops.texto)); document.body.classList.toggle('calmo', this.ops.calmo); som.volumes(this.ops.som, this.ops.musica); }
  dispor(d: Disp) { this.d = d; document.body.classList.remove('mesa', 'deitado', 'retrato'); document.body.classList.add('d-' + d.modo); raiz.className = d.modo; document.documentElement.style.fontSize = `calc(${(d.modo === 'mesa' ? 17 * d.u : 16).toFixed(1)}px * var(--t))`; this.barra.style.height = d.barra + 'px'; poe(this.cad, d.caderno); this.ac.style.left = d.acoes.x + 'px'; this.ac.style.top = d.acoes.y + 'px'; if (this.balao) this.poeBalao(this.balao); }
  // ---------- régua do alto
  mostraBarra(v: boolean) { this.barra.style.display = v ? '' : 'none'; }
  regua(e: Estado, pisca = '') {
    const v = this.visto, dev = taxa(e), f = Math.max(0, dev - v.caixa), lim = ECO.limite[e.noite], fechou = e.fase === 'carta' || e.fase === 'fim';
    const it = (c: string, a: string, b: string, t = '') => `<div class="item ${c} ${pisca.includes(c.split(' ')[0]) ? 'pisca' : ''}" title="${t}"><small>${a}</small><b>${b}</b></div>`;
    this.barra.innerHTML = it('rel' + (!fechou && e.fase === 'balcao' && e.minutos > lim * .72 ? ' perto' : ''), `Noite ${Math.min(e.noite, ECO.noites)}<span class="lim">${lim < 900 && !fechou ? `<i> · último trem</i> <u>até</u> ${hora(lim)}` : ''}</span>`, hora(e.minutos)) + it('caixa', 'Gaveta', din(v.caixa)) + (fechou ? '' : it('falta ' + (f ? '' : 'ok'), `<span class="longo">Para fechar a noite: ${dev}</span><span class="curto">Precisa: ${dev}</span>`, f ? 'faltam ' + f : v.caixa > dev ? 'sobram ' + (v.caixa - dev) : 'na conta')) + (e.noite < ECO.noites && !fechou ? it('divida', `Dívida na ${ECO.noites}ª noite`, String(ECO.parcela)) : '') + '<div class="meio"></div>'
      + `<div class="item conf medida ${pisca.includes('conf') ? 'pisca' : ''}" title="Confiança: se chegar a zero, acabou" style="--v:${v.conf}%;--c:linear-gradient(90deg,#6fae8e,#c4e2a8)"><small>Confiança</small><i></i></div><div class="item susp medida ${pisca.includes('susp') ? 'pisca' : ''}" title="Suspeita: atrai o fiscal" style="--v:${v.susp}%;--c:linear-gradient(90deg,#d98a3a,#e23b24)"><small>Suspeita</small><i></i></div>`;
    const b = botao('engr', '<svg viewBox="0 0 24 24"><path d="M4 6h16v2.4H4zM4 10.8h16v2.4H4zM4 15.6h16V18H4z"/></svg>', () => this.aoPausar(), this.barra); b.setAttribute('aria-label', 'Pausar');
  }
  // ---------- fala
  private poeBalao(b: HTMLElement) { const r = this.d.fala; poe(b, { x: r.x, y: r.y, w: r.w }); b.style.minHeight = r.h * .62 + 'px'; }
  async fala(quem: string, texto: string, esperar: boolean): Promise<void> {
    this.balao?.remove(); this.dica(null); const p0 = PESSOAS[quem]; const b = this.balao = el('div', 'fala'); b.setAttribute('role', 'status'); this.poeBalao(b);
    b.innerHTML = `<div class="quem">${p0?.nome ?? quem}</div><div class="tx"></div>`; const tx = b.querySelector('.tx') as HTMLElement; const resto = document.createElement('span'); resto.style.opacity = '0'; const ja = document.createElement('span'); tx.append(ja, resto); resto.textContent = texto; som.papel();
    let pulou = false; const toque = new Promise<void>(r => { this.avanca = () => { if (!pulou && ja.textContent !== texto) { pulou = true; ja.textContent = texto; resto.textContent = ''; } else r(); }; b.onclick = () => this.avanca?.(); });
    // ritmo pelo relógio, para não arrastar em aparelho lento
    const quando: number[] = []; let t = 0; for (const ch of texto) { t += /[.!?…]/.test(ch) ? 150 : ch === ',' ? 80 : 17; quando.push(t); } const ini = performance.now(); let n = 0, voz = 0;
    while (n < texto.length && !pulou && this.balao === b) { await espera(16); if (pulou) break; const p = performance.now() - ini; while (n < texto.length && quando[n] - quando[0] <= p) n++; ja.textContent = texto.slice(0, n); resto.textContent = texto.slice(n); if (n - voz >= 3) { voz = n; som.fala(p0?.voz ?? 180); this.aoVoz(quem); } }
    if (!esperar) { return; } el('div', 'mais', '▾', b); await Promise.race([toque, espera(1500 + texto.length * 42)]);
  }
  calar() { this.balao?.remove(); this.balao = null; this.avanca = null; }
  get falando() { return !!this.balao; }
  dica(texto: string | null, pular = false) {
    if (this.zul && this.zul.dataset.t === texto) return; this.zul?.remove(); this.zul = null; if (!texto) return; const z = this.zul = el('div', 'zul', `<i></i><span>${texto}</span>`); z.dataset.t = texto; const d = this.d;
    if (d.modo === 'mesa') poe(z, { x: d.w * .02, y: d.h * .665 }); else if (d.modo === 'retrato') poe(z, { x: 8, y: d.barra + (this.balao ? 116 : 14), w: d.w - 16 }); else poe(z, { x: 8, y: d.barra + (this.balao ? 78 : 8), w: d.fala.w }); if (pular) botao('', 'pular dicas', () => this.aoPular(), z);
  }
  // ---------- recortes e ações
  recortes(titulo: string, itens: { marca: Marca | null; img: string; rot: string; id: string; off: boolean; pulsa?: boolean; novo?: boolean }[], fn: (id: string) => void) {
    this.cad.innerHTML = ''; this.ac.classList.remove('sobe'); this.cad.classList.remove('neg'); poe(this.cad, this.d.caderno); if (!itens.length && !titulo) return; if (titulo) el('div', 'rot', titulo, this.cad);
    itens.forEach((it, i) => { const p = it.marca && PONTOS[it.img]?.pontos[it.marca.ponto]; const b = botao(`recorte ${it.pulsa ? 'pulsa' : ''} ${it.novo ? 'novo' : ''}`, `<span class="foto"></span><span>${it.rot}</span>`, () => fn(it.id), this.cad); b.disabled = it.off; b.title = it.rot; b.setAttribute('aria-label', it.rot); b.dataset.id = it.id; b.style.setProperty('--g', [-1.4, 1.1, -.6][i % 3] + 'deg'); const f = b.firstElementChild as HTMLElement; if (p) { const z = 4.6; f.style.background = `#17383a url(${arte(it.img)}) ${((p[0] * z - .5) / (z - 1) * 100).toFixed(1)}% ${((p[1] * z - .5) / (z - 1) * 100).toFixed(1)}% / ${z * 100}%`; } else f.style.background = `url(${arte('etiqueta')}) center / 86% no-repeat #17383a`; });
  }
  acoes(bs: { txt: string; fn: () => void; pulsa?: boolean }[]) { this.ac.innerHTML = ''; for (const b of bs) botao('latao' + (b.pulsa ? ' pulsa' : ''), b.txt, b.fn, this.ac); }
  pechincha(p: { oferta: number; paciencia: number; preco: number; fechou: number | null }, muda: (d: number) => void, propor: () => void, aceitar: () => void) {
    const w = el('div', 'preco', '', null); if (p.fechou != null) w.innerHTML = `<span class="ofe">Fechado por</span><span class="val">R ${p.fechou}</span><span class="ofe">segure o carimbo</span>`; else {
      const fos = [0, 1, 2].map(i => `<span class="fos ${i < p.paciencia ? '' : 'q'}"></span>`).join(''); el('span', 'ofe', `oferece <b>R ${p.oferta}</b><br><span title="Paciência">${fos}</span>`, w);
      const me = botao('latao red', '−', () => muda(-1), w), v = el('span', 'val', 'R ' + p.preco, w), ma = botao('latao red', '+', () => muda(1), w); v.dataset.preco = String(p.preco); me.setAttribute('aria-label', 'Baixar o preço'); ma.setAttribute('aria-label', 'Subir o preço');
      botao('latao', p.preco <= p.oferta ? `Aceitar ${p.oferta}` : 'Pedir', p.preco <= p.oferta ? aceitar : propor, w);
    } this.cad.insertBefore(w, this.cad.firstChild); this.ac.classList.add('sobe');
  }
  abrir(txt: string | null, nota = '', fn = () => {}) { this.abre?.remove(); this.abre = null; if (!txt) return; const a = this.abre = el('div', 'abrir'); botao('placa', txt, fn, a); if (nota) el('p', '', nota, a); const d = this.d, c = d.carrinho; poe(a, { x: d.modo === 'mesa' ? c.x : c.x, y: d.modo === 'mesa' ? d.h - 118 : d.modo === 'retrato' ? d.barra + 70 : d.barra + 22 }); a.style.width = Math.min(d.w * .94, 420) + 'px'; }
  desfazer(ms: number, fn: () => void, x: number, y: number) { this.desf?.remove(); const b = this.desf = botao('latao desfaz', 'Desfazer', () => { b.remove(); fn(); }); poe(b, { x, y }); b.style.setProperty('--d', ms + 'ms'); }
  semDesfazer() { this.desf?.remove(); this.desf = null; }
  limpar() { this.calar(); this.dica(null); this.recortes('', [], () => {}); this.acoes([]); this.abrir(null); this.semDesfazer(); }
  // ---------- telas cheias
  private tela(cls: string) { const t = el('div', 'tela ' + cls); t.addEventListener('pointerdown', e => e.stopPropagation()); return t; }
  private fechaTela(t: HTMLElement) { t.classList.add('sai'); setTimeout(() => t.remove(), 340); }
  menu(tem: Estado | null): Promise<'continuar' | 'nova'> { return new Promise(r => { const t = this.tela('menu'); el('h1', 'titulo', 'O Dono<br>Vem Amanhã<small>Achados e perdidos de Pedra Funda</small>', t); const vai = (x: 'continuar' | 'nova') => { som.ligar(); this.fechaTela(t); r(x); }; if (tem) botao('placa', `Continuar · noite ${Math.min(tem.noite, ECO.noites)}`, () => vai('continuar'), t); botao('placa', tem ? 'Começar de novo' : 'Assumir o balcão', () => vai('nova'), t); botao('placa', 'Opções', () => { som.ligar(); this.opcoes(false); }, t); }); }
  opcoes(emJogo: boolean, sair = () => {}): Promise<void> { return new Promise(r => {
    const t = this.tela('penumbra opc'), f = el('div', 'folha', `<h2>${emJogo ? 'Pausa' : 'Opções'}</h2>`, t), o = this.ops; const lin = (n: string, tipo: string, v: any, fn: (x: any) => void, ex = '') => { const l = el('label', '', `<span>${n}</span>`, f), i = document.createElement('input'); i.type = tipo; if (tipo === 'checkbox') i.checked = v; else { i.setAttribute('min', ex.split(',')[0]); i.setAttribute('max', ex.split(',')[1]); i.step = ex.split(',')[2]; i.value = v; } i.oninput = () => { fn(tipo === 'checkbox' ? i.checked : +i.value); this.aplicar(); salvar.guardarOpcoes(o); }; l.appendChild(i); };
    lin('Efeitos', 'range', o.som, x => o.som = x, '0,1,.05'); lin('Música', 'range', o.musica, x => o.musica = x, '0,1,.05'); lin('Tamanho do texto', 'range', o.texto, x => o.texto = x, '1,1.5,.1'); lin('Menos movimento', 'checkbox', o.calmo, x => o.calmo = x);
    const b = el('div', 'botoes', '', f); const fim = () => { this.fechaTela(t); r(); }; botao('placa', emJogo ? 'Voltar ao balcão' : 'Pronto', fim, b); if (emJogo) botao('placa', 'Sair para o menu', () => { fim(); sair(); }, b); }); }
  fechamento(e: Estado, escolhe: (id: string) => void): Promise<void> { return new Promise(r => {
    som.gaveta(); const t = this.tela('penumbra'), g = el('div', 'fecha', '', t), dev = taxa(e), f = falta(e), ult = e.noite === ECO.noites; const linhas = e.livro.filter(l => l.noite === e.noite); const li = (a: string, b: number, c = '') => `<div class="conta ${b < 0 ? 'neg' : ''} ${c}"><span>${a}</span><b>${b < 0 ? '− ' : ''}${Math.abs(b)}</b></div>`;
    const abriu = e.caixa - linhas.reduce((a, l) => a + l.valor, 0); el('div', 'folha', `<h2>Livro-caixa · ${e.noite}ª noite</h2>` + li('Na gaveta, ao abrir', abriu) + linhas.map(l => li(l.texto, l.valor)).join('') + li('Taxa da noite', -ECO.taxa(e.noite)) + (e.fiado ? li('Fiado de ontem', -e.fiado) : '') + (ult ? li('Dívida do tio', -ECO.parcela) : '') + li(f ? 'Falta' : 'Sobra', e.caixa - dev, 'tot') + (f ? `<p class="aviso">${ult ? 'Não fecha. O fiscal está subindo a plataforma.' : +e.fiou >= ECO.fiados ? 'Não fecha, e não há mais fiado.' : `Dá para pendurar${ECO.fiados - +e.fiou > 1 ? '' : ' só mais esta vez'}: amanhã vira ${Math.round(f * ECO.fiado)}.`}</p>` : ult ? '' : `<p>Dívida do tio na 3ª noite: <b>${ECO.parcela}</b></p>`), g);
    const d = el('div', 'ganchos', '', g), k = ganchos(e); const ga = (tit: string, txt: string, img: string, c = '') => { const x = el('div', 'gancho', `<div class="cena ${c}" style="background-image:url(${arte(img)})"></div><div><small>${tit}</small><p>${txt}</p></div>`, d); return x; };
    let sel = !k.trens.length; const ok = botao('placa', ult ? 'Receber o fiscal' : 'Pagar e apagar a luz', () => { this.fechaTela(t); r(); }, null) as HTMLButtonElement;
    if (!ult) {
      if (k.vence) { const q = k.vence.prazo! - e.noite; ga(q <= 0 ? 'VENCE HOJE' : q === 1 ? 'VENCE AMANHÃ' : `VENCE EM ${q} NOITES`, `${cap(oObj(k.vence.tipo))}. ${q <= 0 ? 'Amanhã é seu.' : k.vence.prometido ? 'Você prometeu guardar.' : 'O dono ainda pode vir.'}`, 'est_' + k.vence.tipo); }
      if (k.volta) ga('PROMETEU VOLTAR', k.volta === 'celina' ? (e.fatos.prometi ? 'Celina, com a mãe e o recibo. No último trem.' : 'Celina. Mesmo sem você ter prometido nada.') : 'Otacílio. Todo dia ele pergunta pelo mesmo guarda-chuva.', 'ret_' + k.volta, 'gente');
      const c = el('div', '', '<small style="color:#dcb56b;font-family:\'Alfa Slab One\';font-size:.74em;letter-spacing:.04em">QUAL TREM VOCÊ RECEBE AMANHÃ?</small>', d), ts = el('div', 'trens', '', c); const bs = k.trens.map(x => { const b = botao('bilh', `<b>${x.nome}</b><span>${x.linha}</span>`, () => { bs.forEach(y => y.classList.remove('sel')); b.classList.add('sel'); escolhe(x.id); sel = true; ok.disabled = false; som.papel(); }, ts); return b; });
    } else { const pend = e.estante.filter(o => o.prometido); ga('NA ESTANTE', pend.length ? 'O broche ainda está aqui. A promessa também.' : `${e.estante.length} ${e.estante.length === 1 ? 'coisa espera' : 'coisas esperam'} um dono.`, pend.length ? 'est_broche' : 'est_' + (e.estante[0]?.tipo ?? 'mala')); ga('NA PLATAFORMA', e.suspeita >= ECO.fiscalMin ? 'Anselmo Prata vem com a pasta. Ele andou ouvindo coisas.' : 'Anselmo Prata vem cobrar a dívida.', 'ret_anselmo', 'gente'); }
    d.appendChild(ok); ok.disabled = !sel; }); }
  cartas(e: Estado, titulo: string, bot: string): Promise<void> { return new Promise(r => { som.papel(); const t = this.tela('penumbra'), c = el('div', 'cartas', `<h2>${titulo}</h2>`, t); e.cartas.forEach(([de, tx], i) => { const f = el('div', 'folha ' + (de === 'Tio Vicente' ? 'tio' : ''), `<p>${tx}</p><p class="ass">${de}</p>`, c); f.style.setProperty('--g', [-1.6, 1.4, -.8, 2, -2.1][i % 5] + 'deg'); f.style.setProperty('--d', i * .13 + 's'); }); const p = el('div', 'pe', '', c); botao('placa', bot, () => { this.fechaTela(t); r(); }, p); }); }
  derrota(e: Estado, temNoite: boolean): Promise<'noite' | 'nova' | 'menu'> { return new Promise(r => { som.porta(); const k = DERROTAS[e.derrota!.causa], t = this.tela('derrota'), f = el('div', 'folha', `<div class="carimbao">ENCERRADO</div><h2>${k.titulo}</h2><p>${k.texto}</p><p><b>${k.porque.replace('{x}', String(e.derrota!.x))}</b></p>`, t); this.destinos(e, f); const b = el('div', 'botoes', '', f); const v = (x: 'noite' | 'nova' | 'menu') => { this.fechaTela(t); r(x); }; if (temNoite) botao('placa', `Refazer a ${Math.min(e.noite, ECO.noites)}ª noite`, () => v('noite'), b); botao('placa', 'Começar de novo', () => v('nova'), b); }); }
  private destinos(e: Estado, f: HTMLElement) { const N = { devolvido: 'voltou ao dono', golpe: 'foi com outro', cedo: 'vendido antes da hora', legal: 'vendido no prazo', perdido: 'o trem levou', dado: 'foi dado' }; if (!e.destinos.length) return; el('p', '', '<b>O que passou por você</b>', f); const g = el('div', 'destinos', '', f); for (const d of e.destinos.slice(-10)) el('div', '', `<i style="background-image:url(${arte('est_' + d.tipo)})"></i>${N[d.como]}`, g); }
  fim(e: Estado): Promise<void> { return new Promise(r => { som.bom(); const t = this.tela('derrota'), f = el('div', 'folha', `<h2>O balcão ainda é seu</h2><p>Três noites, uma dívida paga e ${e.caixa ? `<b>R ${e.caixa}</b> na gaveta` : 'a gaveta vazia'}. ${e.confianca >= 60 ? 'Na plataforma, já dizem o seu nome quando alguém perde alguma coisa.' : e.confianca >= 35 ? 'Na plataforma, dizem que depende da noite.' : 'Na plataforma, dizem para perguntar em outro lugar.'}</p>`, t); this.destinos(e, f); botao('placa', 'Voltar à plataforma', () => { this.fechaTela(t); r(); }, el('div', 'botoes', '', f)); }); }
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const vencidoTxt = (e: Estado, o: Objeto) => o.prazo === null ? '—' : vencido(e, o) ? 'livre' : o.prazo === e.noite ? 'hoje' : o.prazo === e.noite + 1 ? 'amanhã' : `${o.prazo - e.noite} noites`;
export { OBJETOS };

// Tudo que é texto: bilhetes, régua do alto, recortes, livro-caixa, cartas. HTML por cima do quadro.
import './estilo.css';
import { taxa, taxaBase, falta, ganchos, vencido, contaGrande, extra, caucao, podePendurar, juros, type Estado, type Objeto } from '../regras/jogo.ts';
import { blocoDaLicao, epilogo } from './noites.ts';
import { contaDaSentenca } from '../regras/final.ts';
import type { Conta } from '../regras/conta.ts';
import { OBJETOS, oObj, type Marca } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import { DERROTAS } from '../dados/falas.ts';
import { ECO } from '../dados/economia.ts';
import marcas from '../dados/marcas.json';
import { lugarLivre, menosTapa, quantoTapa, type Disp, type Peso, type Ret } from './disposicao.ts';
import { som } from './som.ts';
import { salvar, type Opcoes } from './salvar.ts';

type Pts = Record<string, { caixa: number[]; pontos: Record<string, number[]> }>;
export const PONTOS = marcas as unknown as Pts;

/** O que Zulmira diz na 1ª noite: até oito palavras, sempre uma ação. {o} = o objeto. */
export const GUIA = {
  arrastar: 'Arrasta {o} para a estante.',
  pousar: 'Agora toca no lugar dela, na estante.',
  girar: 'Deitada não cabe. Toca em Girar.',
  girarMala: 'Assim sobra coisa de fora. Gira de novo.',
  acende: 'Está escuro. Toca no interruptor.',
  negarSelos: 'Mala que não viaja, cheia de selo. Segura o NEGADO.',
  girarOutro: 'Gira esta, para caber tudo.',
  mudar: 'Travou. Muda {o} de lugar.',
  abrir: 'Tudo guardado. Abre o balcão.',
  trazer: 'Puxa {o} para o balcão.',
  trocar: 'Não é esse. Traz o outro.',
  virar: 'As letras ficam atrás. Toca em Virar.',
  lupa: 'Passa a lupa na plaquinha do cabo.',
  perguntar: 'Achou! Toca no recorte para perguntar.',
  etiqueta: 'Agora pergunta da etiqueta dela.',
  devolver: 'Bateu. Segura o carimbo DEVOLVIDO.',
  comparar: 'Confere a resposta com a etiqueta.',
  negar: 'Não bateu. Segura o NEGADO.',
  decidir: 'Agora você decide. Segura um dos carimbos.',
  insiste: 'Subiu o preço. Segura um carimbo.',
};
/** Por que um toque não valeu. Nunca fica em silêncio. */
export const PORQUE = {
  segura: 'Segura! Só solta quando bater.',
  semObjeto: 'Primeiro põe o objeto no balcão.',
  semMercadoria: 'Põe alguma coisa no balcão primeiro.',
  naoPediram: 'Não foi isso que pediram.',
  jaPerguntou: 'Uma pergunta por pessoa. Agora confere e carimba.',
  comprador: 'Quem compra não responde. Mostra os recortes.',
  perguntaErrada: 'Isso não é dele. Não sabe responder.',
  etiquetaPresa: 'Até esta data, ainda é do dono. Depois, é seu para vender.',
  etiquetaHoje: 'Vence hoje: amanhã é seu para vender. Hoje ainda não.',
  etiquetaLivre: 'Venceu: é seu, pode vender sem culpa.',
  etiquetaLista: 'Está na lista do fiscal: vender pesa na suspeita. Ache a marca, e ele paga.',
  etiquetaTalvez: 'Venceu, mas parece com um da lista do fiscal. Confere a marca antes de vender.',
  etiquetaSua: 'Você comprou: é seu, pode vender.',
  etiquetaSem: 'Esta não tem prazo. Aqui se lê de onde a coisa veio.',
  lupaSegura: 'Tem algo aí. Segura a lupa em cima um instante.',
  neutra: 'Isso não muda o preço. Mostra defeito, ou o que prova que é bom.',
  semPergunta: 'Agora não adianta perguntar. Escolhe um carimbo.',
  jaMostrou: 'Isso você já mostrou.',
  precoFechado: 'O preço já está fechado.',
  lupaVazia: 'A lupa precisa de algo no balcão.',
  lupaComo: 'Arraste a lupa até o objeto, ou toque nele.',
  nadaAqui: 'Nada aqui. Passa a lupa em outro ponto.',
  naoCabe: 'Aí não cabe. Gira ou muda.',
  cartoes: 'É o que cada carimbo faz. Segura um deles.',
  tapete: 'Aqui fica o que você trouxer da estante.',
  cenario: 'Isso é da estação. O que você usa está na estante e no balcão.',
  escada: 'Aí é a escada. Nada cabe.',
  escolhaPeca: 'Toca primeiro no que quer guardar.',
  etiquetaCompara: 'Veio de Serra Velha. Foi isso que ele disse?',
  falou: 'Já falou. Agora é com você.',
  procura: 'Procura na estante o que pediram.',
  nadaNaCasa: 'Casa vazia. Toca no que quer trazer.',
  naoTira: 'Agora fica: o carrinho já foi embora.',
  tremPrimeiro: 'Escolhe um trem antes de apagar a luz.',
  pessoa: 'Procura na estante o que pediram.',
  pessoaCom: 'Olha com a lupa, faz a pergunta e carimba.',
  compraRosto: 'O rosto mostra se o preço agradou.',
  decide: 'Falta a sua resposta: segura um carimbo.',
  vendedor: 'Agora você é quem compra. Olha o que trouxeram.',
  soDinheiro: 'Aqui não é objeto, é dinheiro. Escolhe um carimbo.',
  audiencia: 'O fiscal quer resposta, não objeto. Segura um carimbo.',
  cena: 'Agora não. Escuta até o fim.',
  teclas: 'Setas escolhem, Enter pega, R gira, Espaço carimba.',
};

const raiz = document.getElementById('papel')!;
export function el(tag: string, cls = '', html = '', pai: HTMLElement | null = raiz): HTMLElement {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  x.innerHTML = html;
  pai?.appendChild(x);
  return x;
}
export function botao(cls: string, txt: string, fn: () => void, pai: HTMLElement | null = raiz): HTMLButtonElement {
  const b = el('button', cls, txt, pai) as HTMLButtonElement;
  b.type = 'button';
  b.onclick = e => {
    e.stopPropagation();
    fn();
  };
  return b;
}
/** O último toque ou tecla, em qualquer lugar da página. */
let ultimoToque = -1e9;
for (const t of ['pointerdown', 'keydown']) window.addEventListener(t, () => (ultimoToque = performance.now()), true);
/** Quem vinha batendo no mesmo lugar não responde sem querer à tela que acabou de aparecer: ela só aceita o toque depois de uma pausa. */
export function calma(t: HTMLElement, pausa = 450) {
  let desde = performance.now();
  const ve = (e: Event) => {
    const agora = performance.now();
    if (e.type === 'keydown' && !['Enter', ' '].includes((e as KeyboardEvent).key)) return;
    if (agora - desde >= pausa) return solta();
    desde = agora;
    if (e.type === 'pointerdown') return; // rolar a folha pode; quem não vale é o clique que vem dele
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const tipos = ['pointerdown', 'click', 'keydown'],
    solta = () => tipos.forEach(x => t.removeEventListener(x, ve, true));
  tipos.forEach(x => t.addEventListener(x, ve, true));
}
/** Um botão que apaga a partida pede um segundo toque, e um toque duplo não vale como os dois. */
export function confirma(b: HTMLButtonElement, fn: () => void) {
  let pediu = 0;
  b.onclick = e => {
    e.stopPropagation();
    if (pediu && performance.now() - pediu > 500) return fn();
    pediu = performance.now();
    b.innerHTML = 'Apagar e recomeçar?<small>Toque outra vez para confirmar</small>';
  };
}
const poe = (x: HTMLElement, r: Partial<Ret>) => {
  if (r.x != null) x.style.left = r.x + 'px';
  if (r.y != null) x.style.top = r.y + 'px';
  if (r.w != null) x.style.width = r.w + 'px';
  if (r.h != null) x.style.height = r.h + 'px';
};
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const hora = (min: number) => {
  const t = 22 * 60 + min;
  return `${((t / 60) | 0) % 24}h${String(t % 60).padStart(2, '0')}`;
};
const din = (n: number) => 'R ' + n;
const arte = (n: string) => `./arte/${n}.webp`;
export const temTela = () => !!document.querySelector('.tela:not(.sai)');

// ---------- esperas que um toque corta
const esperando = new Set<() => void>(),
  relogios = new Set<number>();
export const espera = (ms: number) =>
  new Promise<void>(r => {
    const fim = () => {
      clearTimeout(T);
      relogios.delete(T);
      esperando.delete(fim);
      r();
    };
    const T = window.setTimeout(fim, ms);
    relogios.add(T);
    esperando.add(fim);
  });
export const pularEsperas = () => {
  const n = esperando.size;
  for (const f of [...esperando]) f();
  return n > 0;
};
/** Ao sair para o menu: as esperas morrem sem continuar a cena antiga. */
export const matarEsperas = () => {
  relogios.forEach(clearTimeout);
  relogios.clear();
  esperando.clear();
};
const quadro = () => new Promise<void>(r => setTimeout(r, 16));

export interface Recorte {
  marca: Marca | null;
  img: string;
  rot: string;
  id: string;
  off: boolean;
  pulsa?: boolean;
  novo?: boolean;
}
export interface Gesto {
  tipo: 'toca' | 'arrasta' | 'segura';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  /** o botão ou carimbo: a mão encosta nele pelo lado em que tapa menos */ r?: Ret;
  /** para onde fica o corpo da mão, decidido por poeMao */ lado?: Lado;
  /** a mão espelhada, com o polegar do outro lado */ espelho?: boolean;
}
const SEM_GUARDAR = 'Aqui não dá para guardar a partida. Jogue à vontade, mas se fechar a página ela se perde.';
export type Destino = { t: 'noite'; n: number } | { t: 'nova' };

type Lado = 'baixo' | 'direita' | 'esquerda' | 'cima';
/** Direção do corpo da mão a partir da ponta do dedo. */
const PARA: Record<Lado, [number, number]> = { baixo: [0, 1], direita: [1, 0], esquerda: [-1, 0], cima: [0, -1] };
const MAO = `<svg viewBox="-6 -4 76 96"><defs><linearGradient id="mao" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6df"/><stop offset="1" stop-color="#e3b98a"/></linearGradient></defs>
<path d="M22 72h28l3 17H20z" fill="#7a1717" stroke="#2a120a" stroke-width="3.4" stroke-linejoin="round"/><path d="M19 76h34" stroke="#e0b45c" stroke-width="3.4"/>
<path d="M22 2c-4 0-7 3-7 7v32l-5-5c-3-3-7-3-9-1s-2 5 0 8l14 21c3 5 7 8 13 8h11c9 0 14-6 14-15V37c0-4-3-6-6-6-2 0-4 1-5 3 0-4-3-6-6-6-3 0-5 2-6 4 0-4-2-6-5-6h-1V9c0-4-3-7-7-7z" fill="url(#mao)" stroke="#2a120a" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M36 34v12M47 37v10" stroke="#a9764b" stroke-width="2.4" stroke-linecap="round"/><path d="M19 9c0-2 1-3 3-3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;

export class Papel {
  d!: Disp;
  ops: Opcoes = salvar.opcoes();
  visto = { caixa: 0, conf: 0, susp: 0 };
  aoVoz = (_q: string) => {};
  aoPausar = () => {};
  aoPular = () => {};
  /** Pausa: liga e desliga as dicas. */ aoDicas = (_v: boolean) => {};
  dicasLigadas = () => true;
  aoBalao = () => {};
  teclas = false;
  aoMudarTexto = () => {};
  private barra: HTMLElement;
  private itens: Record<string, HTMLButtonElement> = {};
  private e: Estado | null = null;
  private cad: HTMLElement;
  private ac: HTMLElement;
  private balao: HTMLElement | null = null;
  private abre: HTMLElement | null = null;
  private desf: HTMLElement | null = null;
  private zul: HTMLElement;
  private mao: HTMLElement;
  private anel: HTMLElement;
  private conta_: HTMLElement;
  private chip: HTMLElement;
  private expl: HTMLElement | null = null;
  private btPular: HTMLButtonElement;
  private btLista: HTMLButtonElement;
  private motivo = { txt: '', ate: 0 };
  private completar: (() => void) | null = null;
  private seguir: (() => void) | null = null;
  private digitacao: Promise<void> = Promise.resolve();

  constructor() {
    for (const x of [...raiz.children]) if (!x.classList.contains('carrega')) x.remove();
    // o botão afunda ao encostar do dedo, sem esperar que ele solte
    let preso: Element | null = null;
    const solta = () => (preso?.classList.remove('apertado'), (preso = null));
    raiz.addEventListener('pointerdown', e => {
      solta();
      preso = (e.target as Element).closest?.('button') ?? null;
      preso?.classList.add('apertado');
    });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) raiz.addEventListener(t, solta);
    this.barra = el('div', 'barra');
    this.cad = el('div', 'caderno');
    this.ac = el('div', 'acoes');
    this.conta_ = el('div', 'conta-oferta clica');
    this.conta_.onclick = () => this.porque(PORQUE.cartoes);
    this.zul = el('div', 'zul', '<i></i><span></span>');
    this.btLista = botao('canto lista', 'Lista', () => {});
    this.btPular = botao('canto pular', 'Pular dicas', () => this.aoPular());
    this.btPular.dataset.f = 'pular';
    this.chip = el('div', 'girar');
    this.anel = el('div', 'anel');
    this.mao = el('div', 'dedo', MAO);
    this.mao.setAttribute('aria-hidden', 'true');
    for (const x of [this.barra, this.zul, this.conta_, this.btLista, this.btPular, this.chip, this.anel, this.mao]) x.hidden = true;
    this.montaBarra();
    this.aplicar();
  }
  aplicar() {
    document.documentElement.style.setProperty('--t', String(this.ops.texto));
    document.body.classList.toggle('calmo', this.ops.calmo);
    document.body.classList.toggle('grande', this.ops.texto > 1.2);
    som.volumes(this.ops.som, this.ops.musica);
  }
  dispor(d: Disp) {
    this.d = d;
    raiz.className = d.modo;
    // num telefone baixo a disposição segura o tamanho do texto
    document.documentElement.style.setProperty('--t', String(d.t));
    document.body.classList.toggle('grande', d.t > 1.2);
    const px = d.modo === 'mesa' ? 21 * d.u : 16;
    document.documentElement.style.fontSize = `calc(${px.toFixed(1)}px * var(--t))`;
    document.body.style.fontSize = '1rem';
    this.barra.style.height = d.barra + 'px';
    this.cad.style.setProperty('--fim', d.caderno.x + d.caderno.w + 'px');
    poe(this.cad, d.caderno);
    poe(this.ac, d.acoes);
    poe(this.btPular, d.pular);
    poe(this.btLista, d.lista);
    if (this.balao) this.poeBalao(this.balao);
    this.explica(null);
  }

  // ================================================================ régua do alto
  mostraBarra(v: boolean) {
    this.barra.hidden = !v;
    if (!v) this.explica(null);
  }
  private montaBarra() {
    const it = (k: string, cls = '') => {
      const b = botao('item ' + k + ' ' + cls, '<small></small><b></b>', () => this.explica(k, b), this.barra);
      b.dataset.f = 'barra-' + k;
      this.itens[k] = b;
    };
    it('rel');
    it('caixa');
    it('falta');
    it('divida');
    el('div', 'meio', '', this.barra);
    it('conf', 'medida');
    it('susp', 'medida');
    for (const k of ['conf', 'susp']) this.itens[k].innerHTML = `<small>${k === 'conf' ? 'Confiança' : 'Suspeita'}</small><i></i>`;
    const b = botao(
      'engr',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v2.4H4zM4 10.8h16v2.4H4zM4 15.6h16V18H4z"/></svg>',
      () => this.aoPausar(),
      this.barra,
    );
    b.setAttribute('aria-label', 'Pausar');
    b.dataset.f = 'pausa';
  }
  regua(e: Estado, pisca = '') {
    this.e = e;
    const v = this.visto,
      I = this.itens,
      dev = taxa(e),
      f = Math.max(0, dev - v.caixa),
      lim = ECO.limite[e.noite] ?? 999;
    const fechou = e.fase === 'carta' || e.fase === 'fim',
      curto = this.d.modo === 'retrato' || this.d.t > 1.2;
    const texto = (k: string, a: string, b: string) => {
      const x = I[k].children;
      if (x[0].textContent !== a) x[0].textContent = a;
      if (x[1].textContent !== b) x[1].textContent = b;
    };
    const trem = lim < 900 && !fechou ? (curto ? ` até ${hora(lim)}` : ` · último trem ${hora(lim)}`) : '';
    texto('rel', curto && trem ? `${e.noite}ª ·${trem}` : `Noite ${Math.min(e.noite, ECO.noites)}${trem}`, hora(e.minutos));
    I.rel.classList.toggle('perto', !fechou && e.fase === 'balcao' && e.minutos > lim * 0.72);
    texto('caixa', 'Gaveta', din(v.caixa));
    I.falta.hidden = fechou;
    texto(
      'falta',
      curto ? `Precisa: ${dev}` : `Para fechar a noite: ${dev}`,
      f ? (f === 1 ? 'falta ' : 'faltam ') + f : v.caixa > dev ? (curto ? 'sobra ' : 'sobram ') + (v.caixa - dev) : 'na conta',
    );
    I.falta.classList.toggle('ok', !f);
    const c = contaGrande(e);
    I.divida.hidden = extra(e) > 0 || fechou || (this.d.modo === 'retrato' && this.d.t <= 1.2);
    texto('divida', curto ? `${c.nome.split(' ')[0]}, ${c.noite}ª noite` : `${c.nome.split(' ')[0]} na ${c.noite}ª noite`, String(c.valor));
    I.conf.style.setProperty('--v', v.conf + '%');
    I.susp.style.setProperty('--v', v.susp + '%');
    I.conf.setAttribute('aria-label', `Confiança: ${v.conf} de 100`);
    I.susp.setAttribute('aria-label', `Suspeita: ${v.susp} de 100`);
    for (const k of pisca.split(' ').filter(Boolean)) {
      I[k].classList.remove('pisca');
      void I[k].offsetWidth;
      I[k].classList.add('pisca');
    }
  }
  /** Uma frase sobre o que foi tocado na régua. Sem chave, fecha. */
  /** O que só se ouviria, escrito por um instante: para quem joga sem som ou sem clarões. */
  legenda(txt: string) {
    const x = el('div', 'legenda', `(${txt})`);
    x.setAttribute('role', 'status');
    x.style.top = this.d.barra + 6 + 'px';
    // nunca em cima da fala: desce para logo abaixo dela
    const f = document.querySelector('.fala')?.getBoundingClientRect(), n = document.querySelector('.fala .quem')?.getBoundingClientRect(), q = x.getBoundingClientRect();
    if (f?.width && q.bottom > Math.min(f.top, n?.top || f.top) && q.top < f.bottom) {
      const z = this.zul.hidden ? null : this.zul.getBoundingClientRect(), pe = this.d.h - q.height - 8;
      if (this.d.modo === 'deitado') {
        x.style.top = f.bottom + 6 + 'px';
        x.style.left = f.left + q.width / 2 + 24 + 'px';
      } else x.style.top = (z && z.bottom > pe ? z.top - q.height - 6 : pe) + 'px'; // em pé, embaixo da fala está o rosto: vai para o pé da tela
    }
    setTimeout(() => x.remove(), 2600);
  }
  explica(k: string | null, perto?: HTMLElement) {
    const aberta = this.expl?.dataset.k;
    this.expl?.remove();
    this.expl = null;
    const e = this.e;
    if (!k || !e || aberta === k) return !!aberta; // diz se fechou alguma
    const v = this.visto,
      dev = taxa(e),
      f = Math.max(0, dev - v.caixa),
      lim = ECO.limite[e.noite] ?? 999,
      divida =
        e.noite <= ECO.noiteDivida
          ? `Seu tio deixou uma dívida de ${ECO.parcela}, cobrada no fim da ${ECO.noiteDivida}ª noite.`
          : `Para ficar com o balcão, você paga uma caução na ${ECO.noites}ª noite. Hoje ela seria de ${caucao(e)}: confiança abaixa, suspeita aumenta.`;
    const frase: Record<string, string> = {
      rel:
        lim < 900
          ? `Às ${hora(lim)} sai o último trem: quem ainda estiver na fila vai embora sem ser atendido.`
          : 'Hoje não há pressa: atender e perguntar gastam minutos, mas o trem espera.',
      caixa: `Há ${v.caixa} na gaveta; no fim da noite saem ${dev}, somando tudo o que se deve hoje.`,
      falta: `${extra(e) || e.fiado ? `São ${[`${taxaBase(e)} de taxa`, e.fiado ? `${e.fiado} de ontem` : '', extra(e) ? `${extra(e)} ${e.noite === ECO.noites ? 'de caução' : 'da dívida do tio'}` : ''].filter(Boolean).join(' + ')}: ${dev}.` : `A taxa desta noite é ${dev}.`} ${f ? `${f === 1 ? 'Falta' : 'Faltam'} ${f}, que entram com gratificações ou vendas.` : 'A gaveta já cobre.'}${e.noite === ECO.noites ? ' Confiança baixa a caução; suspeita aumenta.' : ''}`,
      divida,
      conf: `Confiança ${v.conf} de 100: cai quando alguém sai sem o que é seu; no zero, acabou.`,
      susp: `Suspeita ${v.susp} de 100: sobe se você vende antes do prazo, mente ao dono ou deixa passar coisa da lista do fiscal; ${e.noite <= ECO.noiteDivida ? `a partir de ${ECO.fiscalMin}, pode vir multa na ${ECO.noiteDivida}ª noite; ` : ''}em ${ECO.interdicao}, ${e.fatos.advertido ? 'interditam o balcão' : 'o fiscal multa e avisa; na segunda vez, interdita'}.`,
    };
    // no celular em pé a dívida não cabe na faixa: vai junto com a taxa
    if (k === 'falta' && e.noite < ECO.noites && this.d.modo === 'retrato') frase.falta += ' ' + divida;
    const x = (this.expl = el('div', 'explica clica', `<p>${frase[k]}</p>`));
    x.dataset.k = k;
    x.setAttribute('role', 'status');
    x.onclick = () => this.explica(null);
    const r = perto?.getBoundingClientRect(),
      larg = Math.min(this.d.w - 16, 21 * parseFloat(getComputedStyle(document.documentElement).fontSize)),
      cx = r ? r.left + r.width / 2 : this.d.w / 2;
    const esq = Math.max(8, Math.min(this.d.w - larg - 8, cx - larg / 2));
    poe(x, { x: esq, y: this.d.barra + 10, w: larg });
    x.style.setProperty('--bico', cx - esq + 'px');
    return true;
  }

  // ================================================================ fala
  private poeBalao(b: HTMLElement) {
    const r = this.d.fala,
      C = this.d.cliente;
    poe(b, { x: r.x, w: r.w });
    b.dataset.rabo = r.rabo;
    b.style.fontSize = '';
    // letra um pouco menor só quando a fala é longa demais para o lugar dela
    for (let k = 1; k > 0.72 && b.offsetHeight > r.h; k -= 0.04)
      b.style.fontSize = k * (this.d.modo === 'mesa' ? 1.12 : this.d.modo === 'retrato' ? 1.06 : 1) + 'em';
    if (r.rabo === 'baixo') {
      b.style.top = r.y + Math.max(0, r.h - b.offsetHeight) + 'px';
      b.style.setProperty('--rx', C.x - r.x + 'px');
    } else b.style.top = r.y + (this.d.modo === 'mesa' ? Math.max(0, r.h - 14 - b.offsetHeight) : 0) + 'px';
  }
  async fala(quem: string, texto: string, esperar: boolean, nome = PESSOAS[quem]?.nome ?? quem): Promise<void> {
    this.balao?.remove();
    const b = (this.balao = el('div', 'fala clica'));
    b.setAttribute('role', 'status');
    b.innerHTML = `<div class="quem">${nome}</div><div class="tx"><span></span><span class="resto"></span></div><i class="rabo"></i>`;
    const [ja, resto] = [...b.querySelectorAll('.tx span')] as HTMLElement[];
    texto = texto.replace(/\b([A-Z]\.) (?=[A-Z]\.)/g, '$1\u00a0'); // iniciais ficam juntas
    resto.textContent = texto;
    this.poeBalao(b);
    som.papel();
    b.onclick = () => {
      if (!this.avancar()) this.aoBalao();
    };
    this.seguir = null;
    this.digitacao = this.digita(b, ja, resto, quem, texto);
    if (esperar) await this.leitura(texto.length);
  }
  /** Ritmo pelo relógio, para não arrastar em aparelho lento. Um toque mostra tudo. */
  private async digita(b: HTMLElement, ja: HTMLElement, resto: HTMLElement, quem: string, texto: string) {
    const quando: number[] = [];
    let t = 0;
    for (const ch of texto) {
      t += /[.!?…]/.test(ch) ? 150 : ch === ',' ? 80 : 17;
      quando.push(t);
    }
    let pulou = false;
    const fim = () => {
      pulou = true;
    };
    this.completar = fim;
    const ini = performance.now();
    let n = 0,
      voz = 0;
    while (n < texto.length && !pulou && this.balao === b) {
      await quadro();
      const p = performance.now() - ini;
      while (n < texto.length && quando[n] - quando[0] <= p) n++;
      ja.textContent = texto.slice(0, n);
      resto.textContent = texto.slice(n);
      if (n - voz >= 3) {
        voz = n;
        som.fala(PESSOAS[quem]?.voz ?? 180, quem);
        this.aoVoz(quem);
      }
    }
    ja.textContent = texto;
    resto.textContent = '';
    if (this.completar === fim) this.completar = null;
  }
  /** Espera a leitura da fala que está na tela. Segue sozinha; um toque segue antes. */
  async leitura(letras: number) {
    const b = this.balao;
    await this.digitacao;
    if (!b || this.balao !== b) return;
    el('div', 'mais', '▾', b);
    const toque = new Promise<void>(r => {
      this.seguir = r;
    });
    await Promise.race([toque, espera((1500 + letras * 42) * this.ops.texto)]);
    while (temTela()) await quadro();
    this.seguir = null;
  }
  /** Um toque: completa o texto ou passa para a próxima fala. Diz se havia algo a fazer. */
  avancar(): boolean {
    if (this.completar) {
      this.completar();
      this.completar = null;
      return true;
    }
    if (this.seguir) {
      const s = this.seguir;
      this.seguir = null;
      s();
      return true;
    }
    return false;
  }
  calar() {
    this.balao?.remove();
    this.balao = null;
    this.seguir = null;
    this.completar = null;
  }
  get falando() {
    return !!this.balao;
  }
  get textoDaFala() {
    return this.balao?.querySelector('.tx')?.textContent ?? '';
  }

  // ================================================================ Zulmira: frase curta, dedo e motivos
  /** `neutro`: é uma explicação, não um erro. */
  porque(txt: string, ms = 2800, neutro = false) {
    this.neutro = neutro;
    this.motivo = { txt, ate: performance.now() + ms * this.ops.texto };
  }
  private neutro = false;
  get explicando() {
    return performance.now() < this.motivo.ate;
  }
  semMotivo() {
    this.motivo.ate = 0;
  }
  private medidas = new Map<string, { w: number; h: number }>();
  /** Onde a frase está agora, para ela não pular enquanto o lugar servir. */
  private frase = { t: '', k: '', r: null as (Ret & { livre?: boolean; aperta?: boolean }) | null };
  private medeFrase(t: string, larg: number) {
    const z = this.zul,
      k = [t, larg, this.d.t, this.d.modo].join('|');
    let m = this.medidas.get(k);
    if (!m) {
      z.lastElementChild!.textContent = t;
      z.hidden = false;
      z.dataset.t = '';
      z.style.left = '0px';
      z.style.maxWidth = larg + 'px';
      z.classList.toggle('estreita', larg < 190);
      this.medidas.set(k, (m = { w: z.offsetWidth, h: z.offsetHeight }));
    }
    return m;
  }
  /** O lugar em que a frase tapa menos, com o tamanho que ela tem de verdade: com letra grande ela passa do espaço previsto.
   *  `grave` é o que ela nunca deve tapar. Se nenhum lugar previsto o livra, procura na tela inteira; `aperta` diz que nem assim coube. */
  lugarDaFrase(txt: string | null, lugares: Ret[], importa: Ret[], grave: Ret[]): Ret & { livre?: boolean; aperta?: boolean } {
    const t = this.explicando ? this.motivo.txt : txt,
      F = this.frase;
    if (!t) return lugares[0];
    const g: Peso[] = grave.map(r => [{ x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 }, 1]),
      k = g.flatMap(([r]) => [r.x, r.y, r.w, r.h].map(v => Math.round(v / 3))).join(),
      folga = 12; // px² que não se veem
    if (F.t === t && F.r?.livre && (F.k === k || !F.r.aperta && quantoTapa({ ...F.r, ...this.medeFrase(t, F.r.w) }, g) < folga)) return F.r;
    const limite = new Map<Ret, number>();
    const cabem = lugares.flatMap(q => {
      const m = this.medeFrase(t, q.w),
        alto = { x: q.x, y: Math.min(q.y, this.d.h - m.h - 4), ...m },
        pares = m.h > q.h ? [alto, { ...alto, y: q.y + q.h - m.h }] : [alto];
      for (const c of pares) limite.set(c, q.w);
      return pares;
    });
    const r = menosTapa(cabem, importa);
    let onde: Ret & { livre?: boolean; aperta?: boolean } = { ...r, w: limite.get(r) ?? r.w };
    if (quantoTapa(r, g) >= folga) {
      const topo = this.d.barra + 6,
        larguras = [...new Set([...lugares.map(q => q.w), 130, 160, 185, 230, 290, 360, 460])].filter(w => w <= this.d.w - 12),
        tams = larguras.map(w => ({ ...this.medeFrase(t, w), max: w })),
        l = lugarLivre(tams, { x: 6, y: topo, w: this.d.w - 12, h: this.d.h - topo - 4 }, [...g.map(([q]): Peso => [q, 40]), ...importa.map((q): Peso => [q, 1])], r) as Ret & { max?: number };
      onde = { x: l.x, y: l.y, w: l.max ?? l.w, h: l.h, livre: true, aperta: quantoTapa(l, g) >= folga };
    }
    this.frase = { t, k, r: onde };
    return onde;
  }
  zulmira(txt: string | null, r: Ret & { livre?: boolean }) {
    const t = this.explicando ? this.motivo.txt : txt,
      z = this.zul;
    if (!t) {
      z.hidden = true;
      z.dataset.t = '';
      return;
    }
    if (z.dataset.t !== t) {
      z.dataset.t = t;
      z.lastElementChild!.textContent = t;
      z.hidden = false;
      z.classList.remove('nova');
      void z.offsetWidth;
      z.classList.add('nova');
    }
    z.hidden = false;
    z.classList.toggle('motivo', this.explicando && !this.neutro);
    z.style.left = r.x + 'px';
    z.style.maxWidth = r.w + 'px';
    z.classList.toggle('estreita', r.w < 190);
    if (r.livre) {
      z.style.top = r.y + 'px'; // já foi posta onde não tapa nada
      return;
    }
    // o botão de abrir e a frase dele ficam à mostra: a fala desce para baixo deles
    const a = this.abre?.getBoundingClientRect(),
      cobre = a && r.y < a.bottom && r.y + z.offsetHeight > a.top && r.x < a.right && r.x + z.offsetWidth > a.left;
    let topo = Math.min(this.d.h - z.offsetHeight - 4, cobre ? a.bottom + 6 : r.y);
    // com letra grande, a frase sobe para não tapar os dois lados da oferta
    const c = document.querySelector('.conta:not([hidden])')?.getBoundingClientRect();
    if (c?.width && this.d.modo === 'mesa' && topo < c.bottom && topo + z.offsetHeight > c.top && r.x < c.right && r.x + z.offsetWidth > c.left) topo = Math.max(this.d.barra + 6, c.top - z.offsetHeight - 6);
    const l = cobre && !this.btLista.hidden && this.btLista.getBoundingClientRect(); // e não passa por cima de "Lista"
    if (l && topo < l.bottom && topo + z.offsetHeight > l.top && r.x < l.left && r.x + z.offsetWidth > l.left) z.style.maxWidth = l.left - r.x - 6 + 'px';
    z.style.top = this.sobreCarimbos(topo, z.offsetHeight, r.x, z.offsetWidth) + 'px';
  }
  /** O carimbo sobe quando o rótulo tem duas linhas: o papel sobe junto, para não tapar o cabo dele. */
  alturaConta = 0;
  private sobreCarimbos(topo: number, alt: number, x: number, larg: number) {
    const c = this.d.carimbo,
      k = this.d.tamCarimbo,
      teto = c[0].y - k * 0.5 - 2;
    if (this.d.modo === 'retrato' || x + larg < c[0].x - k * 0.5 || x > c[1].x + k * 0.5 || topo > c[0].y) return topo;
    return Math.max(this.d.barra + 2, Math.min(topo, teto - alt));
  }
  pularDicas(v: boolean) {
    this.btPular.hidden = !v;
  }
  /** Botão guardado para a lista de quem vem hoje. Sem função, não aparece. */
  lista(fn: (() => void) | null, rot = 'Lista') {
    this.btLista.hidden = !fn;
    if (this.btLista.textContent !== rot) this.btLista.textContent = rot;
    this.btLista.classList.toggle('livro', rot.includes('×')); // rótulo mais comprido: placa mais larga
    const fora = rot === 'Lista' && this.d.listaFora && this.e?.fase === 'balcao';
    this.btLista.classList.toggle('fora', !!fora);
    poe(this.btLista, fora ? this.d.listaFora! : this.d.lista);
    this.btLista.dataset.f = 'consulta';
    if (fn) this.btLista.onclick = fn;
  }
  /** O dedo que mostra o gesto. `s` = segundos desde que ele apareceu. */
  private mao_ = '';
  /** Escolhe de que lado a mão encosta no alvo (e com o polegar para onde) para tapar menos, e diz que espaço ela ocupa.
   *  `letras` são os nomes de botões e carimbos: pesam mais. Fica como está enquanto a troca não valer a pena. */
  poeMao(g: Gesto, evita: Ret[], letras: Ret[]): { gesto: Gesto; caixa: Ret; aperto: boolean } {
    const r = g.r!,
      [a, b, c] = this.d.modo === 'mesa' ? [29, 49, 90] : [23, 39, 71],
      peso = [...evita.map((k): Peso => [k, 1]), [r, 1] as Peso, ...letras.map((k): Peso => [k, 5])];
    const borda = (v: number) => Math.max(8, Math.min(12, v * 0.06)), // a ponta fica dentro do botão mesmo quando ele pulsa ou afunda
      dentroX = borda(r.w),
      dentroY = borda(r.h),
      canto = Math.max(0, 0.5 - (r.h * 0.45) / r.w); // sem cair fora do canto redondo
    let melhor = null as { gesto: Gesto; caixa: Ret } | null,
      menor = Infinity,
      qual = '';
    for (const lado of Object.keys(PARA) as Lado[])
      for (const [espelho, ao] of [false, true].flatMap(v => (PARA[lado][0] || r.w < 60 ? [0] : [0, -canto, canto]).map(q => [v, q] as const))) {
        const [dx, dy] = PARA[lado],
          x = r.x + r.w * (0.5 + ao) + dx * (r.w / 2 - dentroX),
          y = r.y + r.h / 2 + dy * (r.h / 2 - dentroY),
          // o lado do polegar (a) e o dos outros dedos (b): girar a mão os leva junto
          vira = (lado === 'direita') !== espelho,
          [antes, depois] = vira ? [b, a] : [a, b],
          caixa = dx ? { x: dx > 0 ? x : x - c, y: y - antes, w: c, h: a + b } : { x: x - antes, y: dy > 0 ? y : y - c, w: a + b, h: c },
          dentro = Math.max(0, Math.min(this.d.w, caixa.x + caixa.w) - Math.max(0, caixa.x)) * Math.max(0, Math.min(this.d.h, caixa.y + caixa.h) - Math.max(this.d.barra, caixa.y)),
          nome = lado + espelho + ao,
          s = quantoTapa(caixa, peso) + (caixa.w * caixa.h - dentro) * 6 + (ao ? 60 : 0) - (nome === this.mao_ ? 150 : 0);
        if (s < menor) [melhor, menor, qual] = [{ gesto: { ...g, x, y, lado, espelho }, caixa }, s, nome];
      }
    this.mao_ = qual;
    // não há lado bom: em qualquer um a mão esconderia o nome de um vizinho
    const aperto = letras.some(q => q.x >= r.x + r.w - 1 || q.x + q.w <= r.x + 1 || q.y >= r.y + r.h - 1 || q.y + q.h <= r.y + 1 ? quantoTapa(melhor!.caixa, [[q, 1]]) > q.w * q.h * 0.3 : false);
    return { ...melhor!, aperto };
  }
  dedo(g: Gesto | null, s = 0) {
    const m = this.mao,
      a = this.anel;
    if (!g) {
      m.hidden = a.hidden = true;
      return;
    }
    m.hidden = false;
    m.dataset.gesto = g.tipo;
    m.dataset.x = String(g.x);
    m.dataset.y = String(g.y);
    m.dataset.x2 = String(g.x2 ?? '');
    m.dataset.y2 = String(g.y2 ?? '');
    let x = g.x,
      y = g.y,
      k = 1,
      op = 1,
      anel = 0;
    const suave = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
    if (g.tipo === 'arrasta') {
      const p = (s % 2) / 2,
        v = this.ops.calmo ? (p < 0.5 ? 0 : 1) : suave((p - 0.18) / 0.55);
      x += (g.x2! - g.x) * v;
      y += (g.y2! - g.y) * v;
      k = p > 0.1 && p < 0.82 ? 0.88 : 1;
      op = p > 0.92 ? (1 - p) / 0.08 : p < 0.06 ? p / 0.06 : 1;
      anel = p > 0.1 && p < 0.82 ? 0.8 : 0;
    } else if (g.tipo === 'toca') {
      const p = (s % 1.1) / 1.1,
        d = p > 0.35 && p < 0.6;
      k = d ? 0.86 : 1;
      if (!d && !this.ops.calmo) [x, y] = [x + 9 * PARA[g.lado ?? 'baixo'][0], y + 9 * PARA[g.lado ?? 'baixo'][1]];
      anel = p > 0.35 ? 1 - (p - 0.35) / 0.65 : 0;
    } else {
      const p = (s % 2) / 2;
      k = p > 0.15 && p < 0.85 ? 0.86 : 1;
      anel = p > 0.15 && p < 0.85 ? 1 : 0;
      a.style.setProperty('--p', String(suave((p - 0.15) / 0.5)));
    }
    m.style.opacity = String(op);
    m.style.transformOrigin = '0 0';
    const vira = g.lado ? g.lado === 'cima' : y > innerHeight - (this.d.modo === 'mesa' ? 84 : 66); // perto da borda de baixo, a mão aponta de cima
    m.style.transform = `translate(${x}px, ${y - (vira && !g.lado ? 16 : 0)}px) rotate(${g.lado === 'direita' ? -90 : g.lado === 'esquerda' ? 90 : 0}deg) scale(${g.espelho ? -k : k}, ${vira ? -k : k})`;
    a.hidden = !anel;
    a.className = 'anel ' + g.tipo;
    a.style.opacity = String(anel);
    a.style.transform = `translate(${x}px, ${y}px) scale(${g.tipo === 'toca' ? 1.7 - anel * 0.8 : 1})`;
  }
  /** Botão "Girar" junto da peça escolhida (jogar sem arrastar). */
  girar(r: Ret | null, fn = () => {}, vizinhas: Ret[] = []) {
    const c = this.chip;
    if (!r) {
      c.hidden = true;
      return;
    }
    if (!c.firstChild) {
      const b = botao('latao', '<span aria-hidden="true">↻</span> Girar', () => {
        this.girou = performance.now();
        this.aoGirar();
      }, c);
      b.dataset.f = 'girar';
    }
    const estava = !c.hidden;
    this.aoGirar = fn;
    c.hidden = false;
    // quem gira duas vezes seguidas acha o botão no mesmo lugar: ele só acompanha a peça depois de uma pausa
    if (estava && performance.now() - this.girou < 800) return;
    const w = c.offsetWidth,
      h = c.offsetHeight,
      X = (x: number) => Math.max(4, Math.min(this.d.w - w - 4, x)),
      Y = (y: number) => Math.max(this.d.barra + 4, Math.min(this.d.h - h - 4, y)),
      // acima, abaixo ou ao lado da peça: onde não tapar nem ela, nem "Abrir o balcão", nem a frase
      evita = [r, r, ...vizinhas, ...this.caixas()],
      tapa = (p: { x: number; y: number }) => evita.reduce((s, q) => s + Math.max(0, Math.min(p.x + w, q.x + q.w) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + h, q.y + q.h) - Math.max(p.y, q.y)), 0),
      meio = r.x + r.w / 2 - w / 2,
      lado = r.y + r.h / 2 - h / 2;
    let melhor = { x: X(meio), y: Y(r.y - h - 8) },
      menos = tapa(melhor);
    for (const [x, y] of [[meio, r.y + r.h + 8], [r.x - w - 8, lado], [r.x + r.w + 8, lado], [r.x - w - 8, r.y + r.h - h], [r.x + r.w + 8, r.y + r.h - h]]) {
      const p = { x: X(x), y: Y(y) },
        t = tapa(p);
      if (t < menos) [melhor, menos] = [p, t];
    }
    poe(c, melhor);
  }
  /** Onde estão, no carrinho, o botão de abrir, a frase dele e a fala da Zulmira. */
  private caixas(): Ret[] {
    return [...(this.abre?.children ?? []), ...(this.zul.hidden ? [] : [this.zul])]
      .map(x => x.getBoundingClientRect())
      .filter(q => q.width)
      .map(q => ({ x: q.left - 4, y: q.top - 4, w: q.width + 8, h: q.height + 8 }));
  }
  private girou = -1e9;
  private aoGirar = () => {};
  /** Os dois lados de uma oferta antes do prazo, perto dos carimbos. */
  /** As fichas recolhidas numa linha. Devolve a altura. */
  contaMini(texto: string, r: Ret): number {
    const x = this.conta_;
    if (x.dataset.k !== 'mini' + texto) {
      x.dataset.k = 'mini' + texto;
      x.style.fontSize = '';
      x.style.setProperty('--frase', '100%');
      x.style.setProperty('--linha', '0px');
      x.innerHTML = `<p><i></i><span>${texto}</span></p>`;
    }
    x.hidden = false;
    poe(x, { x: r.x, w: r.w });
    x.style.top = r.y + 'px';
    return x.offsetHeight;
  }
  conta(c: Conta | null, r?: Ret): Ret {
    const x = this.conta_,
      k = c && r ? JSON.stringify([c, r, this.ops.texto]) : ''; // muda também quando a tela muda
    if (!c || !r) {
      x.hidden = true;
      return { x: 0, y: 0, w: 0, h: 0 };
    }
    const nova = x.dataset.k !== k;
    if (nova) {
      x.dataset.k = k;
      const lado = (l: Conta['sim'], cls: string) => `<div class="${cls}"><b>${l.rot}</b>${l.linhas.map(t => `<span>${t.replace(/ (\d+)/g, '\u00a0$1')}</span>`).join('')}</div>`;
      x.innerHTML = (c.frase ? `<p><i></i>${c.frase}</p>` : '') + `<div class="lados">${lado(c.sim, 'sim')}${lado(c.nao, 'nao')}</div>`;
    }
    x.hidden = false;
    poe(x, { x: r.x, w: r.w });
    const P = this.d.pular,
      junto = !this.btPular.hidden && r.y < P.y + P.h && r.y + r.h > P.y; // divide a linha com "Pular dicas"
    x.style.setProperty('--linha', junto ? P.y + P.h - r.y + 'px' : '0px');
    x.style.setProperty('--frase', junto ? P.x - r.x - 6 + 'px' : '100%');
    if (nova && this.d.modo === 'mesa') this.encolhe(x, () => x.offsetHeight > r.h);
    this.alturaConta = x.offsetHeight;
    const sobe = r.y + r.h - x.offsetHeight;
    const topo = ((this.d.modo === 'retrato' && r.y > this.d.h * 0.8) || (this.d.modo === 'deitado' && r.y > this.d.h * 0.4) ? sobe : r.y);
    const cima = this.sobreCarimbos(topo, x.offsetHeight, r.x, x.offsetWidth);
    x.style.top = cima + 'px';
    // com a letra grande o papel cresce para cima e pode alcançar "Pular dicas": a frase passa a dividir a linha com ele
    const f = x.querySelector('p');
    if (!junto && f && !this.btPular.hidden && cima < P.y + P.h && cima + f.offsetHeight > P.y && r.x + f.offsetWidth > P.x - 4) {
      const antes = x.offsetHeight;
      x.style.setProperty('--frase', P.x - r.x - 6 + 'px');
      const cresceu = topo === sobe ? x.offsetHeight - antes : 0; // encostado embaixo, cresce para cima
      x.style.top = Math.min(cima, this.sobreCarimbos(topo - cresceu, x.offsetHeight, r.x, x.offsetWidth)) + 'px';
    }
    return { x: r.x, y: parseFloat(x.style.top), w: x.offsetWidth, h: x.offsetHeight };
  }

  /** Diminui a letra só o bastante para caber (janela baixa ou texto maior no computador). */
  private encolhe(x: HTMLElement, sobra: () => boolean) {
    x.style.fontSize = '';
    let f = parseFloat(getComputedStyle(x).fontSize);
    const chao = this.d.t > 1.2 && x.matches('.conta-oferta') ? f * 0.92 : 12; // quem pediu letra grande fica com ela: o papel é que cresce
    while (f > chao && sobra()) x.style.fontSize = --f + 'px';
  }

  // ================================================================ recortes, ações e preço
  recortes(titulo: string, itens: Recorte[], fn: (it: Recorte) => void) {
    this.cad.innerHTML = '';
    this.cad.classList.remove('comPreco');
    this.ac.classList.remove('sobe');
    document.querySelector('.preco')?.remove();
    if (!itens.length) return;
    if (titulo) el('div', 'rot', titulo, this.cad);
    const fila = el('div', 'fila', '', this.cad);
    fila.dataset.n = String(itens.length);
    itens.forEach((it, i) => {
      const b = botao(
        `recorte ${it.pulsa ? 'pulsa' : ''} ${it.novo ? 'novo' : ''}`,
        `<span class="foto"></span><span>${it.rot}</span>`,
        () => fn(it),
        fila,
      );
      if (it.off) b.setAttribute('aria-disabled', 'true');
      b.setAttribute('aria-label', it.rot);
      b.dataset.id = it.id;
      b.dataset.f = 'recorte-' + it.id;
      b.style.setProperty('--g', [-1.4, 1.1, -0.6][i % 3] + 'deg');
      const f = b.firstElementChild as HTMLElement,
        p = it.marca && PONTOS[it.img]?.pontos[it.marca.ponto],
        z = it.img.startsWith('alianca') ? 2.05 : it.img.startsWith('relogio_verso') ? 2.2 : 4.6; // a gravação precisa caber inteira: a volta da aliança, as letras e o ano do relógio
      if (p) {
        const alt = (f.clientWidth || 1) / (f.clientHeight || 1), // a ficha é mais larga que alta
          zy = z * alt;
        f.style.background = `#17383a url(${arte(it.img)}) ${(((p[0] * z - 0.5) / (z - 1)) * 100).toFixed(1)}% ${(((p[1] * zy - 0.5) / (zy - 1)) * 100).toFixed(1)}% / ${z * 100}%`;
      } else f.style.background = `url(${arte('etiqueta')}) center / 86% no-repeat #17383a`;
    });
    this.cadernoCabe();
  }
  private cadernoCabe() {
    if (this.d.modo === 'mesa') this.encolhe(this.cad, () => this.cad.scrollWidth > this.cad.clientWidth + 1);
    else {
      this.cad.style.fontSize = '';
      // em pé, com letra grande: cada nome fica do maior tamanho que a fila aguenta
      const fila = this.cad.querySelector<HTMLElement>('.fila'),
        nomes = [...this.cad.querySelectorAll<HTMLElement>('.recorte span + span')];
      nomes.forEach(n => (n.style.fontSize = ''));
      if (!fila || this.d.modo !== 'retrato' || this.d.t <= 1.2) return;
      const estoura = () => fila.scrollWidth > fila.clientWidth + 1 || nomes.some(n => n.scrollWidth > n.clientWidth + 1 || n.parentElement!.scrollHeight > n.parentElement!.clientHeight + 1 || n.parentElement!.scrollWidth > n.parentElement!.clientWidth + 1);
      for (let f = 17; f >= 12.5; f -= 0.5) {
        nomes.forEach(n => (n.style.fontSize = f + 'px'));
        if (!estoura()) return;
      }
    }
  }
  acoes(bs: { txt: string; fn: () => void; pulsa?: boolean }[]) {
    this.ac.innerHTML = '';
    for (const b of bs) botao('latao' + (b.pulsa ? ' pulsa' : ''), b.txt, b.fn, this.ac).dataset.f = 'acao-' + b.txt;
    this.ac.classList.remove('aperta');
    this.ac.style.left = this.d.acoes.x + 'px';
    const ficha = this.cad.querySelector('.recorte')?.getBoundingClientRect(),
      a = this.ac.getBoundingClientRect();
    const parede = this.d.modo === 'deitado' ? (ficha?.left ?? Infinity) : this.d.modo === 'retrato' && this.d.t <= 1.2 ? Math.min(this.d.etiqueta.x - this.d.etiqueta.w / 2, this.d.carimbo[0].x - this.d.tamCarimbo * 0.24) : this.d.etiqueta.x - this.d.etiqueta.w / 2; // as fichas, deitado; a etiqueta, em pé
    if (a.right > parede - 2) this.ac.classList.add('aperta');
    if (this.d.modo === 'mesa') this.ac.style.left = this.d.acoes.x - Math.max(0, this.ac.getBoundingClientRect().right - parede + 6) + 'px';
  }
  pechincha(
    p: { oferta: number; paciencia: number; preco: number; fechou: number | null; susp: number; lista?: string },
    muda: (d: number) => void,
    propor: () => void,
    aceitar: () => void,
    pecas: Ret[] = [],
  ) {
    const w = el('div', 'preco'),
      cedo = p.susp ? `<b class="cedo" title="Ainda não venceu">suspeita +${p.susp}</b>` : p.lista ? `<b class="cedo" title="Lista do fiscal">${p.lista}</b>` : '';
    if (p.fechou != null) {
      w.innerHTML = `<span class="ofe">Fechado por</span><span class="val">R ${p.fechou}</span><span class="ofe">${cedo || 'segure o carimbo'}</span>`;
    } else {
      const fos = [0, 1, 2].map(i => `<span class="fos ${i < p.paciencia ? '' : 'q'}"></span>`).join('');
      el(
        'span',
        'ofe',
        `Oferece <b>R ${p.oferta}</b><br><span class="pac" role="img" aria-label="Paciência: ${p.paciencia}">paciência ${fos}</span>${cedo && '<br>' + cedo}`,
        w,
      );
      const me = botao('latao red', '−', () => muda(-1), w),
        v = el('span', 'val', 'R ' + p.preco, w),
        ma = botao('latao red', '+', () => muda(1), w);
      v.dataset.preco = String(p.preco);
      me.setAttribute('aria-label', 'Baixar o preço');
      ma.setAttribute('aria-label', 'Subir o preço');
      me.dataset.f = 'preco-';
      ma.dataset.f = 'preco+';
      const pede = p.preco > p.oferta;
      botao('latao', pede ? 'Pedir' : 'Aceitar', pede ? propor : aceitar, w).dataset.f = 'pedir';
    }
    if (this.d.modo === 'mesa') {
      this.cad.insertBefore(w, this.cad.firstChild);
      this.cadernoCabe();
    } else {
      poe(w, { x: this.d.preco.x, y: this.d.preco.y });
      if (this.d.modo === 'retrato') {
        // em pé, a barra passa por cima da estante: fica na fileira em que tapa menos coisa
        w.style.width = this.d.preco.w + 'px';
        const h = w.offsetHeight,
          E = this.d.estante,
          { x, y, w: larg } = this.d.preco;
        w.style.top = menosTapa([y, ...[1, 2, 3, 4].map(k => E.y + E.cel * k - 4), this.d.h - h - 4].filter(t => t + h < this.d.h).map(t => ({ x, y: t, w: larg, h })), pecas).y + 'px';
      }
    }
    if (this.d.modo === 'deitado') {
      w.style.top = Math.min(this.d.preco.y, this.d.h - w.offsetHeight - 3) + 'px';
      this.ac.classList.add('sobe');
      this.cad.classList.add('comPreco');
    }
  }
  abrir(txt: string | null, nota = '', fn = () => {}) {
    this.abre?.remove();
    this.abre = null;
    if (!txt) return;
    const a = (this.abre = el('div', 'abrir')),
      d = this.d.abrir;
    botao('placa', txt, fn, a).dataset.f = 'abrir';
    if (nota) el('p', '', nota, a);
    poe(a, { x: d.x, y: d.y, w: d.w });
  }
  /** Troca o botão de abrir por uma pergunta. Devolve falso se ela já estava feita: aí é para abrir. */
  confirmaAbrir(txt: string, nota: string) {
    const a = this.abre!;
    if (a.dataset.certeza) return false;
    a.dataset.certeza = '1';
    a.querySelector('.placa')!.textContent = txt;
    a.querySelector('p')!.textContent = nota;
    som.naoCabe();
    return true;
  }
  desfazer(ms: number, fn: () => void, x: number, y: number) {
    this.semDesfazer();
    const b = (this.desf = botao('latao desfaz', this.teclas ? 'Desfazer (Z)' : 'Desfazer', fn));
    b.dataset.f = 'desfazer';
    poe(b, { x, y });
    b.style.setProperty('--d', ms + 'ms');
  }
  semDesfazer() {
    this.desf?.remove();
    this.desf = null;
  }
  limparMesa() {
    this.recortes('', [], () => {});
    this.acoes([]);
    this.conta(null);
    this.girar(null);
  }
  limpar() {
    this.calar();
    this.limparMesa();
    this.zul.hidden = true;
    this.motivo.ate = 0;
    this.dedo(null);
    this.pularDicas(false);
    this.abrir(null);
    this.semDesfazer();
    this.explica(null);
    this.lista(null);
  }

  // ================================================================ telas cheias
  tela(cls: string, nome: string) {
    const t = el('div', 'tela ' + cls);
    t.setAttribute('role', 'dialog');
    t.setAttribute('aria-label', nome);
    t.addEventListener('pointerdown', e => e.stopPropagation());
    this.explica(null);
    // aviso de que há mais embaixo: só aparece quando a tela rola e ainda não chegou ao fim
    const s = el('div', 'rola', '<span>▾ role para ver o resto</span>', t);
    const ve = () => {
      s.hidden = t.scrollHeight - t.clientHeight - t.scrollTop < 14;
    };
    t.addEventListener('scroll', ve, { passive: true });
    const o = new ResizeObserver(ve);
    o.observe(t);
    new MutationObserver(() => {
      for (const c of t.children) if (c !== s) o.observe(c);
      ve();
    }).observe(t, { childList: true, subtree: true });
    return t;
  }
  fechaTela(t: HTMLElement) {
    t.classList.add('sai');
    setTimeout(() => t.remove(), 340);
  }
  menu(tem: Estado | null): Promise<'continuar' | 'nova'> {
    return new Promise(r => {
      const t = this.tela('menu', 'O Dono Vem Amanhã');
      el('h1', 'titulo', 'O Dono<br>Vem Amanhã<small>Achados e perdidos de Pedra Funda</small>', t);
      if (!salvar.deixa) el('p', 'sem-guardar', SEM_GUARDAR, t);
      const vai = (x: 'continuar' | 'nova') => {
        som.ligar();
        this.fechaTela(t);
        r(x);
      };
      if (tem) botao('placa', 'Continuar<small>' + ondeParou(tem) + '</small>', () => vai('continuar'), t);
      const nova = botao('placa', tem ? 'Começar de novo' : 'Assumir o balcão', () => vai('nova'), t);
      if (tem) confirma(nova, () => vai('nova'));
      if (performance.now() - ultimoToque < 700) calma(t); // chegou aqui no embalo do final
      botao(
        'placa',
        'Opções',
        () => {
          som.ligar();
          this.opcoes(false);
        },
        t,
      );
    });
  }
  opcoes(emJogo: boolean, sair = () => {}): Promise<void> {
    return new Promise(r => {
      const t = this.tela('penumbra opc', emJogo ? 'Pausa' : 'Opções'),
        f = el('div', 'folha', `<h2>${emJogo ? 'Pausa' : 'Opções'}</h2>${emJogo && !salvar.deixa ? `<p>${SEM_GUARDAR}</p>` : ''}`, t),
        o = this.ops;
      const lin = (n: string, tipo: string, v: any, fn: (x: any) => void, ex = '') => {
        const l = el('label', '', `<span>${n}</span>`, f),
          i = document.createElement('input');
        i.type = tipo;
        if (tipo === 'checkbox') i.checked = v;
        else {
          [i.min, i.max, i.step] = ex.split(',');
          i.value = v;
        }
        i.oninput = () => {
          fn(tipo === 'checkbox' ? i.checked : +i.value);
          this.aplicar();
          salvar.guardarOpcoes(o);
        };
        l.appendChild(i);
      };
      lin('Efeitos', 'range', o.som, x => (o.som = x), '0,1,.05');
      lin('Música', 'range', o.musica, x => (o.musica = x), '0,1,.05');
      lin(
        'Tamanho do texto',
        'range',
        o.texto,
        x => {
          o.texto = x;
          this.aoMudarTexto();
        },
        '1,1.5,.1',
      );
      lin('Menos movimento', 'checkbox', o.calmo, x => (o.calmo = x));
      if (emJogo) lin('Dicas', 'checkbox', this.dicasLigadas(), x => this.aoDicas(x));
      if (matchMedia('(pointer: fine)').matches || this.teclas) el('p', 'ass', 'Teclado: setas escolhem, Enter pega e solta, R gira, segurar Espaço carimba, Z desfaz, Esc pausa.', f);
      const b = el('div', 'botoes', '', f),
        fim = () => {
          this.fechaTela(t);
          r();
        };
      botao('placa', emJogo ? 'Voltar ao balcão' : 'Pronto', fim, b).dataset.f = 'voltar';
      const esc = (k: KeyboardEvent) => {
        if (!t.isConnected || t.classList.contains('sai')) return removeEventListener('keydown', esc, true);
        if (k.key !== 'Escape' || k.repeat || [...document.querySelectorAll('.tela:not(.sai)')].at(-1) !== t) return;
        k.preventDefault();
        k.stopImmediatePropagation();
        fim();
      };
      addEventListener('keydown', esc, true);
      if (emJogo)
        botao(
          'placa',
          'Sair para o menu',
          () => {
            fim();
            sair();
          },
          b,
        );
      el('p', 'ass', '<a href="./licencas.txt" target="_blank" rel="noopener">Licenças de letra e código</a>', f);
    });
  }
  /** Quem ficou na fila quando o último trem saiu. Só some com um toque. */
  aviso(titulo: string, texto: string, retratos: string[]): Promise<void> {
    return new Promise(r => {
      const t = this.tela('penumbra recado', titulo),
        f = el(
          'div',
          'folha clica',
          `<h2>${titulo}</h2><div class="faltou">${retratos.map(q => `<div><i style="background-image:url(${arte('ret_' + q)})"></i>${PESSOAS[q].nome}</div>`).join('')}</div><p>${texto}</p>`,
          t,
        );
      let feito = false;
      const fim = () => {
        if (feito) return;
        feito = true;
        this.fechaTela(t);
        r();
      };
      botao('placa', 'Seguir', fim, el('div', 'botoes', '', f));
      setTimeout(() => {
        t.onclick = fim;
      }, 350);
    });
  }
  fechamento(e: Estado, escolhe: (id: string) => void): Promise<void> {
    return new Promise(r => {
      som.gaveta();
      const t = this.tela('penumbra', 'Livro-caixa'),
        g = el('div', 'fecha', '', t),
        ult = e.noite === ECO.noites,
        grande = extra(e) > 0,
        k = ganchos(e),
        deve = Math.max(0, taxa(e) - e.caixa),
        perdida = deve > 0 && !podePendurar(e);
      if (perdida) k.trens = []; // a noite não fecha: não há amanhã para escolher
      el('div', 'folha', this.livroCaixa(e), g);
      const d = el('div', 'ganchos', '', g),
        ga = (tit: string, txt: string, img: string, c = '') => {
          el(
            'div',
            'gancho',
            `<div class="cena ${c}" style="background-image:url(${arte(img)})"></div><div><small>${tit}</small><p>${txt}</p></div>`,
            d,
          );
        };
      calma(t);
      let sel = perdida || !k.trens.length || !!e.trem[e.noite + 1];
      let ts: HTMLElement | null = null;
      if (e.noite === ECO.noiteDivida && !e.fatos.fiscal)
        ga(
          'O FISCAL CONFERE HOJE',
          e.suspeita >= ECO.fiscalMin ? `Suspeita em ${Math.round(e.suspeita)}: ele pode multar em ${ECO.multa(e.suspeita)}. Quanto mais suspeita, maior a chance.` : `Suspeita abaixo de ${ECO.fiscalMin}: não há multa.`,
          'ret_anselmo',
          'gente',
        );
      if (e.noite === 1 && deve && !e.destinos.some(x => x.como === 'cedo' || x.como === 'golpe'))
        ga('NA PLATAFORMA', `Zulmira: “Ninguém levou o que não era seu. Os ${deve} ficam para amanhã, sem juros.”`, 'ret_zulmira', 'gente');
      if (!ult && !perdida) {
        if (k.vence) {
          const q = k.vence.prazo! - e.noite;
          ga(
            q <= 0 ? 'VENCE HOJE' : q === 1 ? 'VENCE AMANHÃ' : `VENCE EM ${q} NOITES`,
            `${cap(oObj(k.vence.tipo))}. ${q <= 0 ? 'Amanhã é seu.' : k.vence.prometido ? 'Você prometeu guardar.' : 'O dono ainda pode vir.'}`,
            'est_' + k.vence.tipo,
          );
        }
        if (k.volta)
          ga(
            'VEM AMANHÃ',
            k.volta.texto,
            'ret_' + k.volta.quem,
            'gente',
          );
        if (k.trens.length) {
          const c = el('div', 'escolha', '<small>QUAL TREM VOCÊ RECEBE AMANHÃ?</small>', d),
            lista = (ts = el('div', 'trens', '', c));
          const bs = k.trens.map(x => {
            const b = botao(
              'bilh' + (e.trem[e.noite + 1] === x.id ? ' sel' : ''),
              `<b>${x.nome}</b><span>${x.linha}</span>`,
              () => {
                bs.forEach(y => {
                  y.classList.remove('sel');
                  y.setAttribute('aria-pressed', 'false');
                });
                b.classList.add('sel');
                b.setAttribute('aria-pressed', 'true');
                escolhe(x.id);
                sel = true;
                d.querySelector('.falta-trem')?.remove();
                ok.classList.remove('espera');
                som.papel();
              },
              lista,
            );
            b.setAttribute('aria-pressed', String(b.classList.contains('sel')));
            return b;
          });
        }
      } else if (ult) {
        const pend = e.estante.filter(o => o.prometido);
        ga(
          'NA ESTANTE',
          pend.length
            ? 'O broche ainda está aqui. A promessa também.'
            : `${e.estante.length} ${e.estante.length === 1 ? 'coisa espera' : 'coisas esperam'} um dono.`,
          pend.length ? 'est_broche' : 'est_' + (e.estante[0]?.tipo ?? 'mala'),
        );
        ga(
          'NA PLATAFORMA',
          'Anselmo Prata vem receber a caução e dizer o que decidiu.',
          'ret_anselmo',
          'gente',
        );
      }
      const ok = botao(
        'placa' + (sel ? '' : ' espera'),
        grande ? 'Receber o fiscal' : deve && podePendurar(e) ? `Ficar devendo ${deve} e apagar a luz` : perdida ? 'Receber o fiscal' : 'Pagar e apagar a luz',
        () => {
          if (sel) {
            this.fechaTela(t);
            r();
            return;
          }
          som.naoCabe();
          let n = d.querySelector('.falta-trem');
          if (!n) n = el('p', 'falta-trem', PORQUE.tremPrimeiro, d);
          ts!.classList.remove('chama');
          void ts!.offsetWidth;
          ts!.classList.add('chama');
          ts!.scrollIntoView({ block: 'center' });
        },
        d,
      );
    });
  }
  private livroCaixa(e: Estado) {
    const dev = taxa(e),
      f = falta(e),
      linhas = e.livro.filter(l => l.noite === e.noite),
      abriu = e.caixa - linhas.reduce((a, l) => a + l.valor, 0),
      c = contaGrande(e),
      hoje = extra(e);
    const li = (a: string, b: number, c = '') =>
      `<div class="conta ${b < 0 ? 'neg' : ''} ${c}"><span>${a}</span><b>${b < 0 ? '− ' : ''}${Math.abs(b)}</b></div>`;
    const k = juros(e),
      vira = Math.round(f * k);
    const nota = f
      ? `<p class="aviso">${hoje ? 'Não fecha. O fiscal está subindo a plataforma.' : !podePendurar(e) ? 'Não fecha, e não há mais fiado.' : k === 1 ? `Dá para pendurar sem juros: amanhã você deve mais ${vira}.` : `Dá para pendurar${e.noite === 1 ? '' : ' só mais esta vez'}: amanhã vira ${vira}.`}</p>${hoje ? '' : `<p>E ainda vem: ${c.nome.toLowerCase()} de ${c.valor}, na ${c.noite}ª noite.</p>`}`
      : hoje
        ? ''
        : `<p>${c.nome} na ${c.noite}ª noite: <b>${c.valor}</b>${c.nome === 'Caução' ? '<br>Confiança baixa a caução. Suspeita aumenta.' : ''}</p>`;
    return (
      `<h2>Livro-caixa · ${e.noite}ª noite</h2>` +
      li('Na gaveta, ao abrir', abriu) +
      linhas.map(l => li(l.texto, l.valor)).join('') +
      (taxaBase(e) ? li('Taxa da noite', -taxaBase(e)) : '') +
      (e.fiado ? li('Fiado de ontem', -e.fiado) : '') +
      (hoje ? li(c.nome, -hoje) : '') +
      li(f ? 'Falta' : 'Sobra', e.caixa - dev, 'tot') +
      nota
    );
  }
  cartas(e: Estado, titulo: string, bot: string): Promise<void> {
    return new Promise(r => {
      som.papel();
      const t = this.tela('penumbra', titulo),
        c = el('div', 'cartas', `<h2>${titulo}</h2>`, t);
      calma(t);
      c.dataset.n = String(Math.min(4, e.cartas.length));
      e.cartas.forEach(([de, tx], i) => {
        const f = el('div', 'folha ' + (de === 'Tio Vicente' ? 'tio' : ''), `${tx.split('|').map((x, j) => `<p${j ? ' class="regra"' : ''}>${x}</p>`).join('')}<p class="ass">${de}</p>`, c);
        f.style.setProperty('--g', [-1.6, 1.4, -0.8, 2, -2.1][i % 5] + 'deg');
        f.style.setProperty('--d', i * 0.13 + 's');
      });
      botao(
        'placa',
        bot,
        () => {
          this.fechaTela(t);
          r();
        },
        el('div', 'pe', '', c),
      );
    });
  }
  derrota(e: Estado, noites: Estado[]): Promise<Destino> {
    return new Promise(r => {
      som.porta();
      som.derrota();
      const k = DERROTAS[e.derrota!.causa],
        t = this.tela('derrota', k.titulo),
        f = el(
          'div',
          'folha',
          `<div class="carimbao">ENCERRADO</div><h2>${k.titulo}</h2><p>${k.texto}</p><p><b>${k.porque.replace('{x}', String(e.derrota!.x)).replace('{conta}', () => contaDaSentenca(e)).replace('{s}', String(Math.round(e.suspeita))).replace('{lim}', String(ECO.interdicao)).replace('Faltaram 1 ', 'Faltou 1 ')}</b></p>`,
          t,
        ),
        nasceu = blocoDaLicao(e, f);
      const v = (x: Destino) => {
        this.fechaTela(t);
        r(x);
      };
      if (noites.length) {
        el('p', 'sub', '<b>Voltar a qual noite?</b> ' + (noites.length > 1 ? 'As que vêm depois dela serão jogadas de novo.' : ''), f);
        const g = el('div', 'noites', '', f);
        const boa = noites.some(n => n.noite === nasceu) ? nasceu : noites.at(-1)!.noite;
        // de uma noite que já começa sem dinheiro quase não há saída: aponta também a última com folga
        const folga = noites.findLast(n => n.noite <= boa && !n.fiado && n.caixa >= [0, 0, 8, 40, 20, 30, 50, 70][n.noite])?.noite ?? noites[0].noite;
        noites.forEach(n => {
          const b = botao(
            'bilh' + (n.noite === folga ? ' sel' : ''),
            `<b>${n.noite}ª noite</b><span>${n.noite === folga ? 'Melhor recomeço · ' : n.noite === boa ? 'Onde mais pesou · ' : ''}Gaveta ${n.caixa} · confiança ${n.confianca}${n.fiado ? ` · fiado ${n.fiado}` : ''}</span>`,
            () => v({ t: 'noite', n: n.noite }),
            g,
          );
          b.dataset.noite = String(n.noite);
        });
      }
      confirma(
        botao('placa', 'Começar de novo', () => {}, el('div', 'botoes', '', f)),
        () => v({ t: 'nova' }),
      );
      calma(t);
    });
  }
  fim(e: Estado, aoMudar?: (parte: number) => void): Promise<void> {
    som.final(e.fatos.final ?? 'fica');
// numa variável de CSS, o caminho relativo partiria da folha de estilo. As duas formas vão juntas: girar o aparelho troca a cena
    const img = (f: string) => `url(${new URL(arte(`final_${e.fatos.final ?? 'fica'}_${f}`), document.baseURI).href})`;
    return epilogo(this, e, p => {
      if (!p) for (const f of ['h', 'v']) document.querySelector<HTMLElement>('.epilogo')!.style.setProperty('--cena-' + f, img(f));
      aoMudar?.(p);
    });
  }
}

/** "2ª noite, com Ademar": o ponto exato em que a partida parou. */
export function ondeParou(e: Estado): string {
  const n = `${Math.min(e.noite, ECO.noites)}ª noite`;
  if (e.fase === 'balcao' && e.mesa) return `${n}, com ${PESSOAS[e.mesa.visita.pessoa].nome}`;
  return {
    carrinho: `${n}, arrumando a estante`,
    fechamento: `${n}, fechando a gaveta`,
    carta: `${n}, com as cartas da manhã`,
    derrota: `${n}, balcão encerrado`,
    fim: 'O fim da história',
    balcao: n,
  }[e.fase];
}
export const vencidoTxt = (e: Estado, o: Objeto) =>
  o.comprado != null
    ? 'comprado'
    : o.prazo === null
    ? 'não vender'
    : vencido(e, o)
      ? 'livre'
      : o.prazo === e.noite
        ? 'hoje'
        : o.prazo === e.noite + 1
          ? 'amanhã'
          : `${o.prazo - e.noite} noites`;
export { OBJETOS };

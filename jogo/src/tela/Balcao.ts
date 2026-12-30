// O balcão: monta a cena, recebe o dedo, o mouse e o teclado, e mostra o que as regras respondem.
import Phaser from 'phaser';
import {
  sabeDaLista,
  agir as regra,
  novaCampanha,
  objeto,
  vistas,
  marcasDe,
  naGrade,
  rotulosDe,
  podeSim,
  podeLuz,
  vencido,
  alvoCerto,
  textoPrazo,
  naFrente,
  impede,
  precoDoSim,
  type Estado,
  type Acao,
  type Evento,
  type Objeto,
} from '../regras/jogo.ts';
import { OBJETOS, oObj } from '../dados/objetos.ts';
import { PESSOAS, type Expr } from '../dados/pessoas.ts';
import { Gente, type Pose } from './gente.ts';
import { ECO } from '../dados/economia.ts';
import { ROTEIROS, FISCAL } from '../dados/falas.ts';
import { cabe, casas, girar, lugares, BLOQUEADAS, COLS, LINS, type Lugar } from '../regras/estante.ts';
import { dispor, menosTapa, type Disp, type Ret } from './disposicao.ts';
import { Papel, PONTOS, GUIA, PORQUE, cap, vencidoTxt, espera, pularEsperas, matarEsperas, temTela, type Recorte } from './papel.ts';
import { proximoPasso, comTeclas, plano, suspeitaDaVenda, contaDaOferta, type Passo, type Vista } from './guia.ts';
import { Teclado, type Alvo } from './teclado.ts';
/** Toda jogada passa por aqui. O teste que joga pela tela anota cada uma, para repetir nas regras e comparar. */
const agir: typeof regra = (e, a) => {
  (window as unknown as { __jogadas?: Acao[] }).__jogadas?.push(structuredClone(a));
  return regra(e, a);
};
import { som } from './som.ts';
import { salvar } from './salvar.ts';
import { consulta } from './noites.ts';
import { dpr } from './dpr.ts';

type Img = Phaser.GameObjects.Image;
type Txt = Phaser.GameObjects.Text;
interface Peca {
  uid: string;
  tipo: string;
  c: Phaser.GameObjects.Container;
  img: Img;
  sombra: Img;
  eti: Phaser.GameObjects.Container;
  etxt: Txt;
  giro: number;
}
interface Arrasto {
  p: Peca;
  dx: number;
  dy: number;
  x0: number;
  y0: number;
  moveu: boolean;
  vx: number;
  toque: boolean;
}

const ZOOM = 2.5; // quanto a lupa aumenta
const SEGURAR = 0.4; // segundos com o carimbo apertado
const PRESSA = 14; // quanto um toque acelera uma animação
const CAMADAS = ['fundo', 'plat', 'parede', 'balcao'];
/** Luz de cada noite: lâmpada, poça de luz no chão, a cor da plataforma lá fora, a da sala e quanto chove. */
const LUZ: { lampada: number; poca: number; fora: number; sala: number; chuva: number; gente?: number }[] = [
  { lampada: 0xffa448, poca: 0xffa54a, fora: 0xffffff, sala: 0xffffff, chuva: 22 }, // chuva mansa, lâmpada quente
  { lampada: 0xffc890, poca: 0x9cb8ff, fora: 0x7f9cff, sala: 0xaabfff, chuva: 30, gente: 0xe2eaff }, // azul, fim de noite fria
  { lampada: 0xff7a2a, poca: 0xff8a38, fora: 0xff9448, sala: 0xffb474, chuva: 60, gente: 0xffe4cc }, // cobre, a noite da dívida
  { lampada: 0xe89aff, poca: 0xc880ff, fora: 0xc080ff, sala: 0xdcacff, chuva: 26, gente: 0xf4e2ff }, // lilás de teatro
  { lampada: 0xe8e070, poca: 0xd0e070, fora: 0x9fe0a0, sala: 0xcfe6b4, chuva: 40, gente: 0xf0ffe0 }, // verde de feira
  { lampada: 0x5a78a0, poca: 0x5a78a0, fora: 0x6f86b4, sala: 0x8a96b8, chuva: 9 },
  { lampada: 0xfff0c0, poca: 0xffe08a, fora: 0xffb890, sala: 0xffdcae, chuva: 90, gente: 0xfff0d0 }, // dourado: a noite acaba, e o dia vem
];
const BREU = 0x1b2838; // quem está no escuro é só um vulto

export class Balcao extends Phaser.Scene {
  e!: Estado;
  d!: Disp;
  p!: Papel;
  ocupado = true;
  jogando = false;
  private g: Record<string, any> = {};
  private pecas = new Map<string, Peca>();
  private gente!: Gente;
  /** O segundo dono da disputa, ou a testemunha da audiência: espera atrás. */
  private outro!: Gente;
  private vozNoEscuro = ''; // nome que a voz deu, até a lanterna mostrar o rosto
  private raio = 6;
  private teclado!: Teclado;
  private vista = 0;
  private preco = 0;
  private ultimaPista = '';
  private pessoa: string | null = null;
  private arr: Arrasto | null = null;
  private sel: string | null = null;
  private limpaEm = 0;
  private lente = { on: false, fixa: false, teclas: false, x: 0, y: 0, t: 0, alvo: '', ini: 0, x0: 0, y0: 0, ate: 0 };
  private segura: { i: number; ini: number } | null = null;
  private pousa: { p: Peca; l: Lugar; giro0: number } | null = null;
  private correndo = new Set<Phaser.Tweens.Tween>();
  private confirmaJa: (() => void) | null = null;
  private sujo = false;
  /** o que está desenhado no balcão: depois do carimbo as regras já o levaram, mas ele segue na tela até a fala acabar */ private naTela: ReturnType<Balcao['vistaAtual']> = null;
  /** o objeto está indo para as mãos de alguém */ private entregando = false;
  private semDicas = false;
  private pulou1 = false;
  private ensinaTeclas = false;
  /** Sem dica nenhuma agora: desligadas em Pausa, ou puladas na 1ª noite. */
  private get caladas() {
    return this.semDicas || (this.pulou1 && this.e?.noite === 1);
  }
  private feitas = new Set<string>();
  private parado = 0;
  /** o que a pessoa pediu ao chegar */ private pedido = '';
  private passo: { id: string; t: number } = { id: '', t: 0 };
  private pl: ReturnType<typeof plano> | undefined;
  private proxTrem = 9;
  private luz = 0;
  private pausado = false;
  private prox = 0;
  constructor() {
    super('balcao');
  }

  // ================================================================ carga
  preload() {
    const pre = dispor(innerWidth, innerHeight).sala.pre;
    const nomes = [
      ...CAMADAS.map(n => `sala${pre}_${n}`),
      'trem',
      'estante',
      'carrinho',
      'carimbo',
      'lupa',
      'etiqueta',
      'moeda',
      'interruptor',
      ...Object.keys(OBJETOS).map(t => 'est_' + t),
      'pes_dalva',
      'vulto',
    ].filter(n => !this.textures.exists(n));
    if (!nomes.length) return;
    const c = document.createElement('div');
    c.className = 'carrega';
    c.innerHTML = '<div>O trem está chegando<i></i></div>';
    document.getElementById('papel')!.appendChild(c);
    this.load.on('progress', (v: number) => (c.querySelector('i') as HTMLElement).style.setProperty('--v', v * 100 + '%'));
    this.load.once('complete', () => {
      c.style.opacity = '0';
      setTimeout(() => c.remove(), 600);
    });
    nomes.forEach(n => this.load.image(n, `./arte/${n}.webp`));
  }
  private carrega(nomes: string[]): Promise<void> {
    const n = [...new Set(nomes)].filter(x => !this.textures.exists(x));
    if (!n.length) return Promise.resolve();
    return new Promise(r => {
      n.forEach(x => this.load.image(x, `./arte/${x}.webp`));
      this.load.once('complete', () => r());
      this.load.start();
    });
  }
  private texturasDaNoite() {
    const e = this.e,
      objetos = [...e.estante, ...e.carrinho].flatMap(x => vistas(x).map(v => v.vista.img));
    const gente = new Set(['anselmo', ...e.fila.flatMap(v => [v.pessoa, v.rival, v.testemunha].filter(q => q && PESSOAS[q]) as string[])]);
    const trazidos = e.fila.filter(v => v.tipo === 'vende').flatMap(v => (v.alvo === 'relogio' ? ['relogio_frente', 'relogio_frente-def', 'relogio_verso-ap', 'relogio_verso-jb'] : ['santo_frente', 'santo_frente-def', 'santo_verso', 'santo_verso-def']));
    const de = (qs: Iterable<string>) => [...qs].flatMap(q => ['pes_' + q, 'mao_' + q]),
      primeiros = new Set(e.fila.slice(0, 2).flatMap(v => [v.pessoa, v.rival, v.testemunha].filter(q => q && PESSOAS[q]) as string[])),
      depois = e.fila.slice(2).some(v => v.rival || v.testemunha); // quem vem em dupla precisa estar pronto junto
    // abre com o que a primeira parte da noite usa; o resto da gente chega enquanto se joga
    return this.carrega([...objetos, ...trazidos, ...de(depois ? gente : primeiros)]).then(() => {
      som.podeMusica();
      void this.carrega(de(gente));
    });
  }

  // ================================================================ montagem
  create() {
    this.ocupado = true;
    this.jogando = false;
    this.pausado = false;
    this.pessoa = null;
    this.arr = null;
    this.sel = null;
    this.segura = null;
    this.pousa = null;
    this.pecas.clear();
    this.correndo.clear();
    this.gerarTexturas();
    this.p = new Papel();
    this.d = this.medida();
    this.p.dispor(this.d);
    this.cameras.main.setOrigin(0, 0).setZoom(dpr);
    this.montaSala();
    this.montaMesa();
    this.montaEfeitos();
    this.ligaEntrada();
    this.arrumar(true);
    this.menu();
  }
  private medida() {
    return dispor(innerWidth, innerHeight, this.p.ops.texto);
  }
  private im(k: string, z: number) {
    return this.add.image(0, 0, k).setDepth(z);
  }
  private montaSala() {
    const a = this.add,
      g = this.g,
      pre = this.d.sala.pre;
    g.fundo = this.im(`sala${pre}_fundo`, 0).setOrigin(0);
    const vagao = (x: number) => a.image(x, 0, 'trem').setOrigin(0, 1).setDisplaySize(2048, 366);
    g.trem = a
      .container(0, 0, [vagao(0), vagao(2040)])
      .setDepth(1)
      .setVisible(false);
    g.chuva = a
      .particles(0, 0, 'gota', {
        x: { min: 0, max: 100 },
        y: -20,
        lifespan: 700,
        speedY: { min: 620, max: 800 },
        speedX: -90,
        alpha: { min: 0.1, max: 0.3 },
        scaleY: { min: 0.7, max: 1.4 },
        quantity: 2,
        frequency: 22,
        rotate: 6,
      })
      .setDepth(2);
    g.plat = this.im(`sala${pre}_plat`, 3).setOrigin(0);
    g.alva = a.image(0, 0, 'brilho').setDepth(2.5).setBlendMode('ADD').setTint(0xff6e3e).setVisible(false); // o clarão do amanhecer, só na última noite
    g.poca = a.image(0, 0, 'brilho').setDepth(3.1).setBlendMode('ADD').setAlpha(0.1);
    g.pont = a.graphics().setDepth(3.2);
    g.vapor = a
      .particles(0, 0, 'fumaca', {
        lifespan: 5200,
        speedY: { min: -22, max: -8 },
        speedX: { min: 5, max: 20 },
        scale: { start: 0.4, end: 2 },
        alpha: { onEmit: () => 0, onUpdate: (_p: any, _k: string, t: number) => 0.1 * Math.sin(t * Math.PI) },
        frequency: 420,
        tint: 0xbfe0dc,
      })
      .setDepth(3.4);
    this.outro = new Gente(this, 3.8);
    this.gente = new Gente(this);
    g.gente = this.gente.c;
    g.cab = this.gente.cab;
    this.p.aoVoz = q => {
      if (q === this.pessoa) this.gente.silaba();
    };
    g.parede = this.im(`sala${pre}_parede`, 5).setOrigin(0);
    g.parede2 = this.im(`sala${pre}_parede`, 4.9).setOrigin(0).setFlipX(true).setVisible(false);
    g.lamp = a.image(0, 0, 'brilho').setDepth(6).setBlendMode('ADD').setAlpha(0.5);
    g.placa = a.image(0, 0, 'brilho').setDepth(3.3).setOrigin(0).setVisible(false);
    g.rel = a.image(0, 0, 'brilho').setDepth(5.3).setVisible(false);
    g.madeira = a.rectangle(0, 0, 10, 10, 0x140805).setOrigin(0).setDepth(6.5);
    g.balcao = this.im(`sala${pre}_balcao`, 7).setOrigin(0);
    g.balcao2 = this.im(`sala${pre}_balcao`, 6.9).setOrigin(0).setFlipX(true).setVisible(false);
    g.treva = a.rectangle(0, 0, 10, 10, 0x02060c).setOrigin(0).setDepth(6.4).setAlpha(0);
    g.treva2 = a.rectangle(0, 0, 10, 10, 0x030a14).setOrigin(0).setDepth(9.9).setAlpha(0);
    g.lant = a.image(0, 0, 'brilho').setDepth(7.7).setBlendMode('ADD').setTint(0xff9a3c).setAlpha(0);
    g.varre = a.image(0, 0, 'brilho').setDepth(7.5).setBlendMode('ADD').setTint(0xffc27a).setAlpha(0);
  }
  private montaMesa() {
    const a = this.add,
      g = this.g;
    g.estante = this.im('estante', 8).setOrigin(0);
    g.casas = a.graphics().setDepth(8.5);
    g.carrinho = this.im('carrinho', 9.5).setVisible(false);
    g.selo = a.graphics().setDepth(21);
    g.sobj = this.im('sombra', 11).setAlpha(0);
    g.obj = this.im('est_mala', 12).setVisible(false).setOrigin(0.5, 1);
    g.eti = a.container(0, 0).setDepth(13).setVisible(false);
    g.etiI = a.image(0, 0, 'etiqueta').setOrigin(0.5, 0.02);
    const T = (f: string, s: number, c = '#2a1a10'): Txt =>
      a
        .text(0, 0, '', { fontFamily: f, fontSize: s, color: c, align: 'center' })
        .setOrigin(0.5, 0)
        .setResolution(dpr * 1.2);
    g.et1 = T('"Alfa Slab One"', 20, '#7a1717');
    g.et2 = T('Alegreya', 15);
    g.et3 = T('Caveat', 19, '#0c1d30');
    g.tinta = T('"Alfa Slab One"', 22, '#9c1f14').setOrigin(0.5).setAngle(-14).setAlpha(0);
    g.eti.add([g.etiI, g.et1, g.et2, g.et3, g.tinta]);
    g.car = [0, 1].map(i => ({
      s: this.im('sombra', 13.8).setAlpha(0.55),
      b: a.image(0, 0, 'brilho').setDepth(13.7).setBlendMode('ADD').setTint(0xffa860).setAlpha(0.4), // luz atrás: madeira escura some no balcão escuro
      c: this.im('carimbo', 14).setOrigin(0.5, 0.92),
      t: T('"Alfa Slab One"', 15, i ? '#ffd9b0' : '#ffe9b0')
        .setDepth(29)
        .setStroke('#1a0a05', 5)
        .setOrigin(0.5, 1),
    }));
    g.anel = a.graphics().setDepth(16);
    g.lbg = a.circle(0, 0, 10, 0x0d2f31).setDepth(17).setVisible(false);
    g.limg = this.im('est_mala', 17.1).setOrigin(0.5, 1).setVisible(false);
    g.lmask = this.make.graphics();
    g.limg.enableFilters();
    g.limg.filters.external.addMask(g.lmask);
    g.lupa = this.im('lupa', 18).setOrigin(0.3765, 0.347);
    this.tweens.add({ targets: g.eti, angle: { from: -2.2, to: 2.2 }, duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  private montaEfeitos() {
    const a = this.add,
      g = this.g;
    g.po = a
      .particles(0, 0, 'fumaca', {
        speed: { min: 20, max: 70 },
        lifespan: 500,
        scale: { start: 0.12, end: 0.5 },
        alpha: { start: 0.3, end: 0 },
        tint: 0xd8c39a,
        emitting: false,
      })
      .setDepth(10.5);
    g.vinheta = this.im('vinheta', 28).setOrigin(0);
    g.breu = a.rectangle(0, 0, 10, 10, 0x020608).setOrigin(0).setDepth(30).setAlpha(0.8);
    g.inter = this.im('interruptor', 31).setVisible(false);
    g.claro = a.image(0, 0, 'brilho').setDepth(30.5).setBlendMode('ADD').setTint(0xffb050).setVisible(false);
  }
  private ligaEntrada() {
    const inp = this.input;
    for (const t of ['pointerdown', 'pointermove'] as const)
      addEventListener(
        t,
        ev => {
          if (ev.pointerType === 'touch' || ev.pointerType === 'mouse') this.comDedo = ev.pointerType === 'touch';
        },
        { capture: true, passive: true },
      );
    inp.on('pointerdown', this.desce, this);
    inp.on('pointermove', this.move, this);
    inp.on('pointerup', this.sobe, this);
    inp.on('pointerupoutside', this.sobe, this);
    inp.on('wheel', () => this.giraArrasto());
    this.p.aoPausar = () => this.pausar();
    this.p.aoPular = () => {
      this.pulou1 = true;
      salvar.guardarPulou(true);
      this.p.pularDicas(false);
      this.p.dedo(null);
      if (this.jogando && !this.ocupado) this.sincronizar();
    };
    this.p.dicasLigadas = () => !this.caladas;
    this.p.aoDicas = v => {
      this.semDicas = !v;
      salvar.guardarSemDicas(!v);
      if (v) salvar.guardarPulou((this.pulou1 = false));
    };
    this.p.aoBalao = () => {
      const m = this.e?.mesa;
      if (this.jogando && !this.ocupado && m) this.p.porque(!m.item && ['reclama', 'compra', 'disputa', 'pedido'].includes(m.visita.tipo) && m.modo === 'normal' ? PORQUE.procura : PORQUE.falou, 2200, true);
    };
    this.p.aoMudarTexto = () => this.arrumar();
    this.teclado = new Teclado({
      alvos: () => this.alvos(),
      tecla: k => this.tecla(k),
      livre: () => this.jogando && !this.ocupado && !this.pousa,
      primeira: () => {
        this.ensinaTeclas = true; // espera a carta fechar e a noite começar
      },
    });
    const medir = () => (this.semMoedas(), this.arrumar()),
      some = () => {
        if (som.ctx) document.hidden ? som.ctx.suspend() : som.ctx.resume();
      };
    this.scale.on('resize', medir);
    document.addEventListener('visibilitychange', some);
    this.events.once('shutdown', () => {
      this.scale.off('resize', medir);
      document.removeEventListener('visibilitychange', some);
      this.teclado.destruir();
      matarEsperas();
    });
  }
  private gerarTexturas() {
    if (this.textures.exists('brilho')) return;
    const cv = (k: string, w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => {
      const t = this.textures.createCanvas(k, w, h)!;
      f(t.context);
      t.refresh();
    };
    const rad = (c: CanvasRenderingContext2D, r: number, ps: [number, string][]) => {
      const g = c.createRadialGradient(r, r, 0, r, r, r);
      ps.forEach(([a, b]) => g.addColorStop(a, b));
      c.fillStyle = g;
      c.fillRect(0, 0, r * 2, r * 2);
    };
    cv('brilho', 256, 256, c =>
      rad(c, 128, [
        [0, 'rgba(255,255,255,.9)'],
        [0.25, 'rgba(255,255,255,.38)'],
        [0.6, 'rgba(255,255,255,.09)'],
        [1, 'rgba(255,255,255,0)'],
      ]),
    );
    cv('sombra', 256, 256, c =>
      rad(c, 128, [
        [0, 'rgba(0,0,0,.85)'],
        [0.45, 'rgba(0,0,0,.5)'],
        [1, 'rgba(0,0,0,0)'],
      ]),
    );
    cv('fumaca', 128, 128, c =>
      rad(c, 64, [
        [0, 'rgba(255,255,255,.7)'],
        [1, 'rgba(255,255,255,0)'],
      ]),
    );
    cv('gota', 4, 32, c => {
      const g = c.createLinearGradient(0, 0, 0, 32);
      g.addColorStop(0, 'rgba(190,225,230,0)');
      g.addColorStop(1, 'rgba(190,225,230,.9)');
      c.fillStyle = g;
      c.fillRect(1, 0, 1.6, 32);
    });
    cv('aro', 128, 128, c => {
      c.strokeStyle = 'rgba(255,217,122,.95)';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(64, 64, 50, 0, 7);
      c.stroke();
      c.strokeStyle = 'rgba(255,200,90,.35)';
      c.lineWidth = 18;
      c.stroke();
    });
    cv('vinheta', 256, 256, c => {
      const g = c.createRadialGradient(128, 118, 70, 128, 128, 190);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(1,5,7,.72)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    });
  }
  /** Recorta do próprio cenário a placa e o relógio, para o celular deitado, onde eles não caberiam no quadro. */
  private soltarPlacaERelogio() {
    if (this.textures.exists('placa_solta') || !this.textures.exists('salah_parede')) return;
    const fonte = (k: string) => this.textures.get(k).getSourceImage() as CanvasImageSource;
    const p = this.textures.createCanvas('placa_solta', 564, 126)!,
      c = p.context;
    c.beginPath();
    c.moveTo(2, 21);
    c.lineTo(562, 3);
    c.lineTo(562, 106);
    c.lineTo(8, 121);
    c.closePath();
    c.clip();
    c.drawImage(fonte('salah_parede'), 351, 15, 564, 126, 0, 0, 564, 126);
    p.refresh();
    const r = this.textures.createCanvas('relogio_solto', 134, 134)!,
      q = r.context;
    q.beginPath();
    q.arc(67, 67, 65, 0, 7);
    q.clip();
    q.drawImage(fonte('salah_plat'), 616, 215, 134, 134, 0, 0, 134, 134);
    r.refresh();
    // a plataforma sem o relógio pintado: solto na parede, ele não pode aparecer duas vezes
    const f = this.textures.get('salah_plat').getSourceImage() as HTMLImageElement,
      m = this.textures.createCanvas('salah_plat_sem', f.width, f.height)!,
      z = m.context;
    z.drawImage(f, 0, 0);
    z.globalCompositeOperation = 'destination-out';
    z.beginPath();
    z.arc(684, 286, 67, 0, 7);
    z.fill();
    z.fillRect(675, 183, 18, 42);
    m.refresh();
    // o nome da estação ficaria sempre pela metade atrás do balão: um pedaço do mesmo morro cobre a tabuleta
    const h = this.textures.get('salah_fundo').getSourceImage() as HTMLImageElement,
      n = this.textures.createCanvas('salah_fundo_sem', h.width, h.height)!,
      w = document.createElement('canvas'),
      L = 380,
      A = 272,
      F = 26;
    w.width = L;
    w.height = A;
    const r2 = w.getContext('2d')!;
    r2.drawImage(h, 505 + 385, 440 + 23, L, A, 0, 0, L, A);
    r2.globalCompositeOperation = 'destination-in';
    for (const [x2, y2] of [[L, 0], [0, A]]) {
      const gr = r2.createLinearGradient(0, 0, x2, y2),
        q2 = F / (x2 || y2);
      gr.addColorStop(0, '#0000');
      gr.addColorStop(q2, '#000');
      gr.addColorStop(1 - q2, '#000');
      gr.addColorStop(1, '#0000');
      r2.fillStyle = gr;
      r2.fillRect(0, 0, L, A);
    }
    n.context.drawImage(h, 0, 0);
    n.context.drawImage(w, 505, 440 - 10);
    n.refresh();
  }

  // ================================================================ arrumação para o formato da tela
  private async arrumar(ja = false) {
    this.largarTudo();
    // quem está andando chega já: a altura e o lugar do formato antigo não servem no novo
    const voando = [this.g.gente, this.outro.c, this.g.obj, this.g.eti, this.g.sobj, this.g.carrinho, ...[...this.pecas.values()].map(p => p.c)];
    for (const t of this.tweens.getTweensOf(voando)) t.complete();
    this.d = this.medida();
    this.p.dispor(this.d);
    this.cameras.main.setSize(this.d.w * dpr, this.d.h * dpr);
    const pre = this.d.sala.pre;
    if (!this.textures.exists(`sala${pre}_fundo`)) await this.carrega(CAMADAS.map(k => `sala${pre}_${k}`));
    this.poeSala();
    this.poeMesa();
    this.repousaLupa(true);
    this.poeRelogio();
    for (const p of this.pecas.values()) this.assentar(p, true);
    if (this.pessoa) this.vestir(this.pessoa);
    else if (this.gente.c.visible) this.someGente(); // estava de saída
    if (this.g.carrinho.visible) this.g.carrinho.setPosition(this.d.carrinho.x, this.d.carrinho.y);
    if (!this.jogando || ja) return;
    this.p.regua(this.e);
    if (this.ocupado) {
      this.sujo = true;
      this.reassentaObjeto();
      return;
    }
    this.mostraObjeto(true);
    this.sincronizar();
  }
  /** Virou o aparelho no meio de uma fala ou do carimbo: o objeto e a etiqueta, com a tinta que tiverem, vão para o lugar novo. */
  private reassentaObjeto() {
    const { obj, eti, tinta, et1, et2, et3 } = this.g;
    if (this.entregando) return void this.escondeObjeto();
    if (!obj.visible || !this.naTela) return;
    const viaEti = eti.visible,
      a = [tinta, et1, et2, et3].map(t => t.alpha);
    this.mostraObjeto(true, this.vistaAtual() ?? this.naTela);
    [tinta, et1, et2, et3].forEach((t, i) => t.setAlpha(a[i]));
    eti.setVisible(viaEti);
  }
  private poeSala() {
    const g = this.g,
      d = this.d,
      { pre, x, y, e } = d.sala,
      larg = (pre === 'h' ? 1920 : 1000) * e,
      alt = (pre === 'h' ? 1200 : 1240) * e;
    for (const k of CAMADAS) g[k].setTexture(`sala${pre}_${k}`).setPosition(x, y).setDisplaySize(larg, alt);
    for (const k of ['parede', 'balcao'])
      g[k + '2']
        .setTexture(`sala${pre}_${k}`)
        .setPosition(x + larg - 1, y)
        .setDisplaySize(larg, alt)
        .setVisible(x + larg < d.w);
    const passando = g.trem.visible ? g.trem.getData('t') ?? 0 : -1;
    this.tweens.killTweensOf(g.trem);
    g.trem
      .setVisible(false)
      .setPosition(d.w, d.trem.y)
      .setScale(d.trem.alt / 366)
      .setAngle(d.trem.ang);
    if (passando >= 0) this.andaTrem(passando); // girou o aparelho com o trem passando: segue do mesmo ponto, na altura nova
    g.chuva.setPosition(0, d.barra);
    g.chuva.ops.x.loadConfig({ x: { min: 0, max: d.w * 1.1 } });
    g.vapor.setPosition(d.cliente.x + 60, d.trem.y);
    g.alva.setPosition(d.cliente.x + 60 * e, d.trem.y - 120 * e).setDisplaySize(2100 * e, 1150 * e);
    g.poca.setPosition(d.relogio.x, d.relogio.y).setDisplaySize(640 * e, 640 * e);
    g.lamp.setPosition(d.lampada.x, d.lampada.y).setDisplaySize(760 * e, 760 * e);
    this.luzDaNoite(this.e?.noite ?? 1);
    g.madeira
      .setPosition(0, y + 1100 * e)
      .setSize(d.w, d.h)
      .setVisible(d.modo === 'retrato');
    if (d.relogio.solto || d.placa) this.soltarPlacaERelogio();
    g.rel.setVisible(d.relogio.solto);
    if (d.relogio.solto && this.textures.exists('salah_plat_sem')) g.plat.setTexture('salah_plat_sem');
    if (d.modo === 'deitado' && this.textures.exists('salah_fundo_sem')) g.fundo.setTexture('salah_fundo_sem');
    if (d.relogio.solto)
      g.rel
        .setTexture('relogio_solto')
        .setPosition(d.relogio.x, d.relogio.y)
        .setDisplaySize(d.relogio.r * 2.35, d.relogio.r * 2.35);
    g.pont.setDepth(d.relogio.solto ? 5.4 : 3.2);
    g.placa.setVisible(!!d.placa);
    if (d.placa)
      g.placa
        .setTexture('placa_solta')
        .setPosition(d.placa.x, d.placa.y)
        .setDisplaySize(d.placa.w, (d.placa.w * 126) / 564);
    g.vinheta.setDisplaySize(d.w, d.h).setAlpha(d.modo === 'mesa' ? 0.75 : 0.55); // no celular o escuro das bordas cairia nas etiquetas
    g.breu.setSize(d.w, d.h);
    g.treva.setSize(d.w, d.h);
    g.treva2.setSize(d.w, d.h);
    g.lant.setPosition(d.cliente.x, d.cliente.peito - 30).setDisplaySize(900 * e, 900 * e);
    const t = Math.min(150, d.h * 0.28);
    g.inter.setPosition(d.w / 2, d.h * 0.5).setDisplaySize(t, t);
    g.claro.setPosition(d.w / 2, d.h * 0.5).setDisplaySize(500, 500);
  }
  private poeMesa() {
    const g = this.g,
      d = this.d,
      m = d.estante.moldura,
      t = d.tamCarimbo;
    g.estante.setPosition(m.x, m.y).setDisplaySize(m.w, m.h);
    g.carrinho.setDisplaySize(d.carrinho.w, (d.carrinho.w * 380) / 1024);
    g.car.forEach((c: any, i: number) => {
      const q = d.carimbo[i];
      c.c.setPosition(q.x, q.y + t * 0.4).setDisplaySize(t, t);
      c.s.setPosition(q.x, q.y + t * 0.36).setDisplaySize(t * 1.2, t * 0.34);
      c.t.setPosition(q.x, d.rotulo.y);
      this.cabeRotulo(c.t);
    });
  }
  /** Letra do carimbo no maior tamanho que cabe na largura dele. */
  private cabeRotulo(t: Txt) {
    const r = this.d.rotulo;
    t.setText(t.text.replace('\n', ' ')).setFontSize(r.tam).setLineSpacing(-6);
    // quebra antes do preço; uma letra só nunca fica sozinha na linha de cima
    if (t.width > r.larg && /\S\S /.test(t.text)) t.setText(t.text.includes(' por ') ? t.text.replace(' por ', '\npor ') : t.text.replace(/(\S\S) /, '$1\n'));
    t.setScale(this.d.t > 1.2 ? Math.max(0.82, Math.min(1, r.larg / t.width)) : 1, 1); // texto maior: aperta um pouco a letra antes de diminuir
    if (t.displayWidth > r.larg + 1) t.setFontSize(Math.max(11, (r.tam * r.larg) / t.displayWidth));
  }
  private luzDaNoite(n: number) {
    const l = LUZ[n - 1] ?? LUZ[0],
      g = this.g;
    g.alva.setVisible(n === 7).setAlpha(0.85);
    g.lamp.setTint(l.lampada);
    g.poca.setTint(l.poca);
    for (const k of ['fundo', 'plat', 'trem']) (k === 'trem' ? g.trem.list : [g[k]]).forEach((x: Img) => x.setTint(l.fora));
    for (const k of ['parede', 'parede2', 'balcao', 'balcao2', 'estante']) g[k].setTint(l.sala);
    if (!this.d.relogio.solto) g.rel.clearTint();
    else g.rel.setTint(l.fora); // pendurado na parede, o relógio pega a cor da noite como o da plataforma
    g.chuva.setFrequency(this.p.ops.calmo ? l.chuva * 4 : l.chuva);
  }
  /** Noite do apagão: a sala some, quem chega é um vulto, e só a lanterna mostra o rosto. */
  private escurece(ja = false) {
    const g = this.g,
      noite = this.jogando && this.e?.noite === 6 && this.e.fase === 'balcao',
      v = noite ? 0.66 : 0;
    if (g.treva.alpha !== v) {
      this.tweens.add({ targets: g.treva, alpha: v, duration: ja ? 1 : 500 });
      this.tweens.add({ targets: g.treva2, alpha: v * 0.45, duration: ja ? 1 : 500 });
    }
    som.apagao(noite);
  }
  private get corDaGente() {
    return LUZ[(this.e?.noite ?? 1) - 1]?.gente ?? 0xffffff;
  }
  private get apagada() {
    return this.e?.noite === 6 && this.e.fase === 'balcao';
  }
  private poeRelogio() {
    const { x, y, r } = this.d.relogio,
      m = this.e ? this.e.minutos : 0,
      g = this.g.pont;
    g.clear();
    const h = (((22 + m / 60) % 12) / 12) * Math.PI * 2,
      mi = ((m % 60) / 60) * Math.PI * 2;
    const ponteiro = (a: number, c: number, w: number) => {
      g.lineStyle(w, 0x1a120c, 1);
      g.lineBetween(x, y, x + Math.sin(a) * c, y - Math.cos(a) * c);
    };
    ponteiro(h, r * 0.5, Math.max(1.6, r * 0.11));
    ponteiro(mi, r * 0.76, Math.max(1.2, r * 0.07));
    g.fillStyle(0x7a1717).fillCircle(x, y, Math.max(1.5, r * 0.09));
  }
  private repousaLupa(ja = false) {
    const l = this.d.lupa,
      L = this.lente,
      v = this.g.lupa,
      de = { x: v.x, y: v.y, scaleX: v.scaleX, scaleY: v.scaleY, angle: v.angle },
      longe = L.on && !ja && !this.p?.ops.calmo && Math.hypot(v.x - l.x, v.y - l.y) > 12;
    this.tweens.killTweensOf([v, this.puxa]);
    this.puxa.r = 0;
    v.setPosition(l.x, l.y)
      .setDisplaySize((l.r * 0.62) / 0.294, (l.r * 0.62) / 0.294)
      .setAngle(this.d.modo === 'mesa' ? 0 : 62)
      .setAlpha(1);
    if (longe) {
      const para = { x: v.x, y: v.y, scaleX: v.scaleX, scaleY: v.scaleY, angle: v.angle };
      v.setPosition(de.x, de.y).setScale(de.scaleX, de.scaleY).setAngle(de.angle);
      this.tweens.add({ targets: v, ...para, duration: 190, ease: 'Sine.inOut' });
    }
    this.g.lbg.setVisible(false);
    this.g.limg.setVisible(false);
    L.on = L.fixa = L.teclas = false;
    L.alvo = '';
    this.limpaLente(true);
  }
  /** Enquanto a lupa está sobre um botão, um recorte ou a fala, eles somem: o vidro fica inteiro. Voltam quando ela sai. */
  private limpaLente(solta = false) {
    const L = this.lente,
      agora = performance.now();
    if (!solta && agora < this.limpaEm) return;
    this.limpaEm = agora + 90;
    for (const b of document.querySelectorAll<HTMLElement>(solta ? '.sobLente' : '.fala, .acoes button, .recorte')) {
      const q = b.getBoundingClientRect(),
        dx = L.x - Math.max(q.left, Math.min(L.x, q.right)),
        dy = L.y - Math.max(q.top, Math.min(L.y, q.bottom));
      b.classList.toggle('sobLente', !solta && q.width > 0 && Math.hypot(dx, dy) < this.d.lupa.r);
    }
  }
  /** Solta o que estiver na mão (girar o aparelho, abrir a pausa). */
  private largarTudo() {
    if (this.arr) {
      const p = this.arr.p;
      this.arr = null;
      const o = this.obj(p.uid);
      if (o?.lugar) p.giro = o.lugar.giro;
      if (o) this.assentar(p, true);
    }
    if (this.pousa) this.desistePouso();
    this.segura = null;
    this.sel = null;
    this.g.casas?.clear();
    if (this.lente.on) this.repousaLupa();
  }

  // ================================================================ ritmo: nada segura o jogador
  /** Animação que faz esperar. Um toque a acelera. */
  private anda(cfg: object): Promise<void> {
    return new Promise(r => {
      const fim = (cfg as any).onComplete;
      const t = this.tweens.add({
        ...cfg,
        onComplete: () => {
          this.correndo.delete(t);
          fim?.();
          r();
        },
      } as any) as Phaser.Tweens.Tween;
      this.correndo.add(t);
    });
  }
  /** Um toque (ou Enter) corta a fala, a entrada, a saída, o trem ou a pausa que estiver na frente. */
  private pular() {
    if (this.confirmaJa) return this.confirmaJa();
    if (this.p.avancar()) return;
    for (const t of this.correndo) t.setTimeScale(PRESSA);
    pularEsperas();
  }

  // ================================================================ menu e fluxo
  private async menu() {
    this.jogando = false;
    this.p.limpar();
    this.p.mostraBarra(false);
    this.g.breu.setAlpha(this.d.modo === 'mesa' ? 0.42 : 0.5);
    this.mesaVisivel(false);
    this.limpaPecas();
    this.pessoa = null;
    this.someGente();
    som.noite(1);
    this.luzDaNoite(1);
    this.escurece(true);
    const tem = salvar.partida(),
      r = await this.p.menu(tem);
    if (r === 'continuar') this.iniciar(tem!, false);
    else this.nova();
  }
  private semente() {
    const q = new URLSearchParams(location.search).get('semente');
    return q ? +q : (Math.random() * 2 ** 31) | 0;
  }
  private nova() {
    const e = novaCampanha(this.semente());
    salvar.esquecerDepoisDe(0);
    salvar.guardar(e);
    salvar.guardarNoite(e);
    salvar.guardarPendente('inicio');
    salvar.guardarSemDicas(false);
    salvar.guardarPulou(false);
    this.iniciar(e, true);
  }
  private async iniciar(e: Estado, nova: boolean) {
    this.e = e;
    this.feitas.clear();
    this.pl = undefined;
    this.limpaPecas();
    this.semDicas = salvar.semDicas();
    this.pulou1 = salvar.pulouAPrimeira();
    this.p.visto = { caixa: e.caixa, conf: e.confianca, susp: e.suspeita };
    this.jogando = true;
    this.ocupado = true;
    this.luzDaNoite(e.noite);
    this.escurece(true);
    som.noite(e.noite);
    await this.texturasDaNoite();
    const pend = salvar.pendente();
    if (nova) await this.acenderLuz();
    else this.tweens.add({ targets: this.g.breu, alpha: e.fase === 'carta' ? 0.92 : 0, duration: 400 });
    if (pend === 'inicio' && e.noite === 1 && e.fase === 'carrinho') {
      await this.p.cartas(e, 'Preso no balcão com um alfinete', 'Começar a noite');
      salvar.guardarPendente(null);
    } else if (e.fase === 'carta') {
      await this.manha();
      return;
    }
    this.p.mostraBarra(true);
    this.p.regua(e);
    this.retomar();
  }
  /** 0:00 — estação escura; só o interruptor brilha. */
  private async acenderLuz() {
    const { breu, inter, claro } = this.g;
    this.tweens.add({ targets: breu, alpha: 0.93, duration: 500 });
    inter.setVisible(true).setAlpha(0);
    claro.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: inter, alpha: 1, duration: 500 });
    const pulso = this.tweens.add({ targets: claro, alpha: { from: 0.08, to: 0.34 }, duration: 900, yoyo: true, repeat: -1 });
    // quem não percebe o interruptor recebe a mão e a frase
    const ajuda = this.time.delayedCall(2200, () => {
      this.p.zulmira(GUIA.acende, this.d.dica.carrinho);
      this.p.dedo({ tipo: 'toca', x: inter.x, y: inter.y + inter.displayHeight * 0.1 }, 0);
      const t0 = performance.now();
      const mexe = this.time.addEvent({ delay: 30, loop: true, callback: () => (this.confirmaJa ? this.p.dedo({ tipo: 'toca', x: inter.x, y: inter.y + inter.displayHeight * 0.1 }, (performance.now() - t0) / 1000) : mexe.remove()) });
    });
    await new Promise<void>(r => {
      this.confirmaJa = () => {
        this.confirmaJa = null;
        ajuda.remove();
        this.p.zulmira(null, this.d.dica.carrinho);
        this.p.dedo(null);
        r();
      };
    });
    som.ligar();
    som.interruptor();
    pulso.stop();
    claro.setVisible(false);
    inter.setVisible(false);
    breu.setAlpha(0.2);
    await espera(70);
    breu.setAlpha(0.85);
    await espera(110);
    breu.setAlpha(0);
    this.tremer(2);
    await espera(450);
  }
  /** Volta ao ponto exato em que a partida parou. */
  private async retomar() {
    const e = this.e;
    if (e.fase === 'carrinho') return this.fazCarrinho();
    this.criaPecas();
    if (e.fase === 'fechamento') return this.fechar();
    if (e.fase === 'derrota') return this.perdeu();
    if (e.fase === 'fim') return this.venceu();
    this.mesaVisivel(true);
    this.poeRelogio();
    const v = e.mesa!.visita,
      quem = naFrente(e.mesa!);
    this.escurece(true);
    this.vozNoEscuro = this.apagada && !e.mesa!.luz ? PESSOAS[v.finge ?? v.pessoa].nome + '?' : '';
    await this.entrar(quem);
    this.poeOutro();
    if (e.mesa!.item) this.mostraObjeto(true);
    this.p.fala(quem, e.falas?.[quem]?.[1] ?? ROTEIROS[v.id]?.entra ?? '', false, this.vozNoEscuro || undefined);
    this.ocupado = false;
    this.sincronizar();
  }
  private async pausar() {
    if (!this.jogando || this.pausado || temTela()) return;
    this.largarTudo();
    this.pausado = true;
    await this.p.opcoes(true, () => this.scene.restart());
    this.pausado = false;
  }
  private limpaPecas() {
    for (const p of this.pecas.values()) p.c.destroy();
    this.pecas.clear();
    const g = this.g;
    g.obj.setVisible(false);
    g.sobj.setAlpha(0);
    g.eti.setVisible(false);
    g.carrinho.setVisible(false);
  }
  private mesaVisivel(v: boolean) {
    this.g.car.forEach((c: any) => [c.c, c.s, c.t, c.b].forEach((x: any) => x.setVisible(v)));
    this.g.lupa.setVisible(v);
    this.g.anel.clear();
  }

  // ================================================================ peças da estante
  private novaPeca(o: Objeto): Peca {
    const c = this.add.container(0, 0).setDepth(9),
      k = 'est_' + o.tipo,
      sombra = this.add.image(0, 0, k).setTint(0).setTintMode(Phaser.TintModes.FILL).setAlpha(0.45),
      img = this.add.image(0, 0, k),
      eti = this.add.container(0, 0);
    const etxt = this.add
      .text(0, 0, '', { fontFamily: 'Alegreya', fontStyle: 'bold', fontSize: 12, color: '#2a1a10' })
      .setOrigin(0.5)
      .setResolution(dpr * 1.2);
    eti.add([this.add.graphics(), etxt]);
    c.add([sombra, img, eti]);
    const p: Peca = { uid: o.uid, tipo: o.tipo, c, img, sombra, eti, etxt, giro: o.lugar?.giro ?? 0 };
    this.pecas.set(o.uid, p);
    return p;
  }
  private obj(uid: string) {
    return [...this.e.estante, ...this.e.carrinho].find(o => o.uid === uid)!;
  }
  private forma(p: Peca) {
    return girar(OBJETOS[p.tipo].forma, p.giro);
  }
  private criaPecas() {
    for (const o of [...this.e.estante, ...this.e.carrinho]) if (!this.pecas.has(o.uid)) this.assentar(this.novaPeca(o), true);
  }
  private centro(tipo: string, l: Lugar) {
    const f = girar(OBJETOS[tipo].forma, l.giro),
      E = this.d.estante;
    return { x: E.x + (l.c + f[0].length / 2) * E.cel, y: E.y + (l.l + f.length / 2) * E.cel };
  }
  /** Ajusta tamanho, giro, sombra e etiqueta; leva a peça para o lugar dela. */
  private assentar(p: Peca, ja = false) {
    const o = this.obj(p.uid);
    if (!o) return;
    const cel = this.d.estante.cel,
      f0 = OBJETOS[p.tipo].forma,
      w = f0[0].length * cel * 0.97,
      h = f0.length * cel * 0.97;
    let k = 1,
      x = 0,
      y = 0;
    if (o.lugar) {
      p.giro = o.lugar.giro;
      ({ x, y } = this.centro(p.tipo, o.lugar));
      p.c.setDepth(9);
    } else {
      ({ x, y, k } = this.vagaCarrinho(p));
      p.c.setDepth(10);
    }
    const de = p.img.angle,
      falta = ja || this.p?.ops.calmo ? 0 : Phaser.Math.Angle.WrapDegrees(p.giro * 90 - de);
    this.tweens.killTweensOf([p.img, p.sombra]);
    p.img.setDisplaySize(w, h).setAngle(p.giro * 90);
    p.sombra
      .setDisplaySize(w, h)
      .setAngle(p.giro * 90)
      .setPosition(cel * 0.07, cel * 0.09);
    if (Math.abs(falta) > 1) {
      // gira até o lugar novo, em vez de aparecer virada
      const giro = [p.img, p.sombra];
      giro.forEach(i => i.setAngle(de));
      this.tweens.add({ targets: giro, angle: de + falta, duration: 150, ease: 'Back.out', onComplete: () => giro.forEach(i => i.setAngle(p.giro * 90)) });
    }
    this.poeEti(p, o);
    p.c.setVisible(this.e.mesa?.item !== p.uid);
    this.tweens.killTweensOf(p.c);
    if (ja) p.c.setPosition(x, y).setScale(k).setAngle(0);
    else this.tweens.add({ targets: p.c, x, y, angle: 0, scale: k, duration: 190, ease: 'Back.out' });
  }
  private poeEti(p: Peca, o: Objeto) {
    const t = vencidoTxt(this.e, o),
      g = p.eti.list[0] as Phaser.GameObjects.Graphics,
      cel = this.d.estante.cel,
      f = this.forma(p),
      s = this.d.modo === 'mesa' ? 18 * Math.min(1.25, this.d.t) : Math.min(cel * (this.d.t > 1.2 ? 0.36 : 0.32), 13.5 * this.d.t);
    p.etxt
      .setText(t)
      .setFontSize(s)
      .setColor(t === 'livre' ? '#0b3018' : t === 'hoje' ? '#5e0803' : '#1d110a');
    const w = p.etxt.width + 9,
      h = s * 1.28;
    g.clear();
    g.fillStyle(0, 0.4).fillRoundedRect(-w / 2 + 1.5, -h / 2 + 2, w, h, 3);
    g.fillStyle(t === 'livre' ? 0xdcf0be : 0xfbeac2).fillRoundedRect(-w / 2, -h / 2, w, h, 3);
    g.fillStyle(o.prometido ? 0x9c1f14 : 0x7a5b3c).fillCircle(-w / 2 + 3, -h / 2 + 3, 1.6);
    const lx = Math.max(0, f[f.length - 1].indexOf('1'));
    p.eti.setPosition((-f[0].length / 2 + lx + 0.5) * cel, (f.length / 2) * cel - h * (f.flat().join('').replace(/0/g, '').length === 1 ? 0.3 : 0.62)).setAngle(-3); // canto de baixo de uma casa realmente ocupada
    p.eti.setData('larg', w).setData('alto', h).setData('y0', p.eti.y);
  }
  /** Duas etiquetas vizinhas não se tapam: a da peça mais larga anda para dentro dela. */
  private separaEtis() {
    const cel = this.d.estante.cel,
      l = [...this.pecas.values()].filter(p => p.c.visible && p.eti.visible && p !== this.arr?.p),
      caixa = (p: Peca) => ({ x: p.c.x + p.eti.x * p.c.scaleX, y: p.c.y + p.eti.y * p.c.scaleY, w: p.eti.getData('larg') ?? 0, h: p.eti.getData('alto') ?? 0 });
    for (const a of l)
      for (const b of l) {
        if (a === b || this.forma(a)[0].length < this.forma(b)[0].length) continue;
        const A = caixa(a),
          B = caixa(b),
          entra = (A.w + B.w) / 2 + 3 - Math.abs(A.x - B.x);
        if (entra <= 0 || Math.abs(A.y - B.y) >= (A.h + B.h) / 2) continue;
        const meia = (this.forma(a)[0].length * cel) / 2;
        a.eti.x = Phaser.Math.Clamp(a.eti.x + (A.x >= B.x ? entra : -entra), -meia + A.w / 2 - 4, Math.max(-meia + A.w / 2, meia - A.w / 2 + 6));
      }
  }
  /** Deitado, o cabo do carimbo entra na estante: a etiqueta que ficaria atrás dele sobe. */
  private livraEtis() {
    if (this.d.modo !== 'deitado' || this.e.fase !== 'balcao' || !this.e.mesa) return;
    const k = this.d.tamCarimbo;
    for (const p of this.pecas.values()) {
      const y0 = p.eti.getData('y0') as number | undefined;
      if (!p.c.visible || !p.eti.visible || y0 === undefined) continue;
      const w = p.eti.getData('larg'),
        h = p.eti.getData('alto'),
        x = p.c.x + p.eti.x * p.c.scaleX,
        y = p.c.y + y0 * p.c.scaleY,
        atras = this.d.carimbo.filter((c, i) => this.g.car[i].c.visible && Math.abs(c.x - x) < w / 2 + k * 0.2).map(c => c.y - k * 0.5);
      p.eti.y = atras.length ? y0 - Math.max(0, y + h / 2 + 2 - Math.min(...atras)) / p.c.scaleY : y0;
    }
  }
  private vagaCarrinho(p: Peca) {
    const lista = this.e.carrinho.map(o => this.pecas.get(o.uid)).filter(Boolean) as Peca[],
      cel = this.d.estante.cel,
      C = this.d.carrinho,
      tot = lista.reduce((a, q) => a + this.forma(q)[0].length, 0) * cel + (lista.length - 1) * 8;
    const altMax = Math.max(1, ...lista.map(q => this.forma(q).length)) * cel,
      espaco = C.y - this.d.barra - (this.d.modo === 'retrato' ? 90 : 24),
      k = Math.min(1, (C.w * 0.9) / tot, espaco / altMax),
      chao = C.y + C.w * 0.029;
    let x = this.g.carrinho.x - (tot * k) / 2;
    for (const q of lista) {
      const f = this.forma(q),
        w = f[0].length * cel * k;
      if (q === p) return { x: x + w / 2, y: chao - (f.length * cel * k) / 2, k };
      x += w + 8 * k;
    }
    return { x: C.x, y: C.y, k };
  }
  private async fazCarrinho() {
    const e = this.e;
    this.ocupado = true;
    this.mesaVisivel(false);
    this.criaPecas();
    this.p.regua(e);
    this.poeRelogio();
    for (const p of this.pecas.values()) this.assentar(p, true);
    const C = this.d.carrinho,
      car = this.g.carrinho as Img,
      ps = e.carrinho.map(o => this.pecas.get(o.uid)!);
    car.setVisible(true).setPosition(-C.w, C.y);
    som.carrinho();
    const segue = () => ps.forEach(p => this.assentar(p, true));
    segue();
    await this.anda({ targets: car, x: C.x, duration: 800, ease: 'Cubic.out', onUpdate: segue });
    car.setPosition(this.d.carrinho.x, this.d.carrinho.y);
    segue();
    this.tremer(3);
    ps.forEach((p, i) => this.tweens.add({ targets: p.c, y: p.c.y - 9, duration: 90, yoyo: true, delay: i * 35 }));
    await espera(200);
    this.livre();
  }

  // ================================================================ entrada (dedo e mouse)
  private pt(p: Phaser.Input.Pointer) {
    return { x: p.x / dpr, y: p.y / dpr };
  }
  private pecaEm(x: number, y: number): Peca | null {
    let r: Peca | null = null,
      perto = 22;
    for (const p of this.pecas.values()) {
      if (!p.c.visible) continue;
      const f = this.forma(p),
        cel = this.d.estante.cel * p.c.scale,
        c = Math.floor((x - p.c.x) / cel + f[0].length / 2),
        l = Math.floor((y - p.c.y) / cel + f.length / 2);
      if (f[l]?.[c] === '1') {
        r = p;
        perto = -1;
      } else if (this.e.fase === 'carrinho' && !this.obj(p.uid)?.lugar) {
        // no carrinho as peças são pequenas e nada divide o espaço com elas: a mais perto do dedo responde
        const dx = Math.max(0, Math.abs(x - p.c.x) - (f[0].length * cel) / 2),
          dy = Math.max(0, Math.abs(y - p.c.y) - (f.length * cel) / 2),
          d = Math.hypot(dx, dy);
        if (d < perto) {
          r = p;
          perto = d;
        }
      } else if (!this.sel && perto > 0) {
        // na estante, a beira do desenho passa um pouco da casa: 8 px de folga
        const fora = Math.min(...f.flatMap((lin, i) => [...lin].flatMap((q, j) => (q === '1' ? [Math.hypot(Math.max(0, Math.abs(x - p.c.x - (j + 0.5 - f[0].length / 2) * cel) - cel / 2), Math.max(0, Math.abs(y - p.c.y - (i + 0.5 - f.length / 2) * cel) - cel / 2))] : []))));
        if (fora <= 8 && fora < perto) {
          r = p;
          perto = Math.max(0.01, fora);
        }
      }
    }
    return r;
  }
  private casaEm(x: number, y: number) {
    const E = this.d.estante,
      l = Math.floor((y - E.y) / E.cel),
      c = Math.floor((x - E.x) / E.cel);
    return l >= 0 && c >= 0 && l < LINS && c < COLS ? { l, c } : null;
  }
  private noObjeto(x: number, y: number) {
    const o = this.g.obj as Img,
      t = this.d.objeto.tam;
    return o.visible && x > o.x - t * 0.56 && x < o.x + t * 0.56 && y > o.y - t * 1.06 && y < o.y + t * 0.06;
  }
  private naEtiqueta(x: number, y: number) {
    const et = this.g.eti,
      E = this.d.etiqueta;
    return et.visible && Math.abs(x - et.x) < E.w * 0.55 && y > et.y - 6 && y < et.y + E.h;
  }
  private carimboEm(x: number, y: number) {
    const d = this.d,
      t = d.tamCarimbo;
    return d.carimbo.findIndex(q => Math.abs(x - q.x) < t * 0.58 && y > q.y - t * 0.62 && y < d.rotulo.y + 6);
  }
  private desce(ptr: Phaser.Input.Pointer) {
    som.ligar();
    this.parado = 0;
    const { x, y } = this.pt(ptr);
    if (this.p.explica(null)) return;
    if (this.ocupado || !this.jogando) {
      this.pular();
      return;
    }
    if (this.pausado) return;
    if ((ptr.event?.target as Element | null)?.closest?.('.fala')) return; // o balão fica por cima do objeto: tocar nele não chama a lupa
    if (this.arr) {
      this.giraArrasto();
      return;
    }
    if (this.pousa) this.desistePouso();
    const e = this.e,
      m = e.mesa;
    if (e.fase === 'balcao' && m) {
      const i = this.carimboEm(x, y);
      if (i >= 0 && !this.pecaEm(x, y)) {
        this.apertaCarimbo(i);
        return;
      }
      if (this.naEtiqueta(x, y) && !this.marcasNaTela().some(q => q.nesta && Math.hypot(x - q.x, y - q.y) < 24)) {
        this.leEtiqueta();
        return;
      }
      const L = this.d.lupa;
      if (this.noObjeto(x, y) || (m.item && Math.hypot(x - L.x, y - L.y) < L.r)) {
        this.pegaLupa(x, y, ptr.wasTouch);
        return;
      }
      if (this.lente.fixa) this.repousaLupa();
    }
    const p = this.pecaEm(x, y);
    if (p) {
      this.arr = { p, dx: p.c.x - x, dy: p.c.y - y, x0: x, y0: y, moveu: false, vx: 0, toque: ptr.wasTouch };
      this.encosta(p);
      return;
    }
    this.tocaVazio(x, y);
  }
  /** Tocou onde não há nada para pegar: ou põe a peça escolhida ali, ou explica. */
  private tocaVazio(x: number, y: number) {
    const e = this.e,
      d = this.d,
      casa = this.casaEm(x, y);
    if (Math.hypot(x - d.relogio.x, y - d.relogio.y) < Math.max(24, d.relogio.r)) {
      this.p.explica('rel', document.querySelector<HTMLElement>('.item.rel')!);
      return;
    }
    if (casa) {
      const p = this.sel ? this.pecas.get(this.sel) : null;
      if (BLOQUEADAS.has(casa.l + ',' + casa.c)) return this.naoVale(PORQUE.escada);
      if (!p) return this.naoVale(e.fase === 'carrinho' ? PORQUE.escolhaPeca : PORQUE.nadaNaCasa);
      const l = this.lugarCobrindo(p, casa.l, casa.c);
      if (l) this.guardar(p, l);
      else this.naoVale(PORQUE.naoCabe);
      return;
    }
    // tocar no carrinho devolve a peça escolhida, para quem não arrasta
    const posta = this.sel ? this.pecas.get(this.sel) : null;
    if (e.fase === 'carrinho' && posta && this.obj(posta.uid)?.lugar && Math.abs(x - d.carrinho.x) < d.carrinho.w / 2 && Math.abs(y - d.carrinho.y) < d.carrinho.w * 0.22) {
      agir(e, { t: 'tirar', uid: posta.uid });
      som.soltar(OBJETOS[posta.tipo].material);
      this.reassentar(posta);
      return;
    }
    if (e.fase === 'balcao') {
      if (!e.mesa?.item && Math.hypot(x - d.lupa.x, y - d.lupa.y) < d.lupa.r) return this.naoVale(PORQUE.lupaVazia);
      const c = this.gente.cabeca;
      if (this.pessoa && x > c.x && x < c.x + c.w && y > c.y && y < d.cliente.peito) {
        const t = e.mesa?.visita.tipo ?? '';
        som.tique();
        this.gente.expr('desconfiado', 1200);
        return this.p.porque(['vende', 'taxa', 'repara', 'audiencia'].includes(t) ? PORQUE.decide : t === 'compra' ? PORQUE.compraRosto : e.mesa?.item ? PORQUE.pessoaCom : PORQUE.pessoa);
      }
    }
    // o resto do cenário não faz nada, mas responde ao dedo e diz isso
    som.tique();
    const O = d.objeto;
    if (e.fase === 'balcao') this.p.porque(!e.mesa?.item && !this.apagada && Math.abs(x - O.x) < O.tam * 0.6 && Math.abs(y - O.base) < O.tam * 0.4 ? PORQUE.tapete : PORQUE.cenario, 2200);
    else if (!this.sel) this.p.porque(PORQUE.escolhaPeca, 2200); // com peça escolhida, tocar fora é soltá-la
    this.g.po.emitParticleAt(x, y, 5);
    this.escolhe(null);
  }
  private naoVale(txt: string) {
    som.naoCabe();
    this.p.porque(txt);
  }
  private move(ptr: Phaser.Input.Pointer) {
    const { x, y } = this.pt(ptr),
      a = this.arr,
      L = this.lente;
    if (L.on) {
      if (L.fixa && (!ptr.isDown || !this.noObjeto(x, y))) return; // tocar num recorte não leva a lupa junto
      if (!L.fixa && Math.hypot(x - L.x0, y - L.y0) > 9) L.ini = 0;
      this.moveLente(x, y, ptr.wasTouch && !L.fixa);
      return;
    }
    if (this.segura && ptr.isDown && this.carimboEm(x, y) !== this.segura.i) this.soltaCarimbo();
    if (!a) {
      if (!ptr.wasTouch) this.input.setDefaultCursor(this.cursor(x, y));
      return;
    }
    if (!a.moveu && Math.hypot(x - a.x0, y - a.y0) > (a.toque ? 9 : 5)) {
      a.moveu = true;
      this.sel = null;
      som.pegar(OBJETOS[a.p.tipo].material);
      a.p.c.setDepth(22);
      this.tweens.killTweensOf(a.p.c);
      this.tweens.add({ targets: a.p.c, scale: 1.07, duration: 110 });
    }
    this.realce();
  }
  private cursor(x: number, y: number) {
    if (!this.jogando || this.ocupado) return 'default';
    const b = this.e.fase === 'balcao';
    return b && this.noObjeto(x, y)
      ? 'zoom-in'
      : this.pecaEm(x, y)
        ? 'grab'
        : b && (this.carimboEm(x, y) >= 0 || this.naEtiqueta(x, y))
          ? 'pointer'
          : 'default';
  }
  private sobe(ptr: Phaser.Input.Pointer) {
    const L = this.lente;
    if (L.on) {
      this.soltaLupa(ptr);
      return;
    }
    if (this.segura) {
      this.soltaCarimbo();
      return;
    }
    const a = this.arr;
    if (!a) return;
    const q = a.moveu ? this.alvoArrasto() : { x: 0, y: 0 };
    this.arr = null;
    this.g.casas.clear();
    const e = this.e,
      o = this.obj(a.p.uid),
      d = this.d,
      m = d.estante.moldura;
    if (!a.moveu) {
      if (e.fase === 'balcao') this.trazer(o.uid);
      else if (this.sel === o.uid) this.girarPeca(a.p);
      else {
        this.escolhe(o.uid);
        som.pegar(OBJETOS[o.tipo].material);
        if (e.noite > 1) this.p.porque(o.prazo === null ? 'Sem prazo: não se vende.' : vencido(e, o) ? 'Está livre: pode vender.' : `${cap(textoPrazo(e, o))}. Até lá, é do dono.`, 2200);
      }
      return;
    }
    const naEst = q.x > m.x - d.estante.cel && q.y > m.y - d.estante.cel * 0.8 && this.pt(ptr).x < m.x + m.w + 40;
    if (e.fase === 'balcao' && !naEst) {
      a.p.giro = o.lugar?.giro ?? 0;
      void this.trazer(o.uid); // o voo começa de onde o dedo soltou
      if (e.mesa?.item !== o.uid) this.reassentar(a.p);
      return;
    }
    const l = this.lugarSob(a.p, q.x, q.y);
    if (naEst && cabe(naGrade(e), o.uid, OBJETOS[o.tipo].forma, l)) {
      this.guardar(a.p, l);
      return;
    }
    if (e.fase === 'carrinho' && o.lugar && !naEst) {
      agir(e, { t: 'tirar', uid: o.uid });
      som.soltar(OBJETOS[o.tipo].material);
    } else {
      a.p.giro = o.lugar?.giro ?? a.p.giro;
      if (naEst) this.naoVale(casas(OBJETOS[o.tipo].forma, l).some(([i, c]) => BLOQUEADAS.has(i + ',' + c)) ? PORQUE.escada : PORQUE.naoCabe);
    }
    this.reassentar(a.p);
  }
  private reassentar(q?: Peca) {
    this.pl = undefined;
    for (const p of this.pecas.values()) if (p === q || !this.obj(p.uid).lugar) this.assentar(p);
    salvar.guardar(this.e);
    if (!this.ocupado) this.sincronizar();
  }
  /** Põe a peça na casa: agir, som, poeira e peso. */
  private guardar(p: Peca, l: Lugar) {
    const f = OBJETOS[p.tipo].forma,
      c = this.centro(p.tipo, l);
    agir(this.e, { t: 'guardar', uid: p.uid, lugar: l });
    this.sel = null;
    this.p.semMotivo();
    som.soltar(OBJETOS[p.tipo].material);
    this.g.po.emitParticleAt(c.x, c.y + girar(f, l.giro).length * this.d.estante.cel * 0.45, 6);
    if (!this.p.ops.calmo) this.cameras.main.shake(70, f.join('').length * 0.00028);
    this.reassentar(p);
  }

  // ---------- arrastar
  private alvoArrasto() {
    const a = this.arr!,
      { x, y } = this.pt(this.input.activePointer),
      up = a.toque ? this.d.estante.cel * 0.55 : 0;
    return { x: x + a.dx * a.p.c.scale, y: y + a.dy * a.p.c.scale - up };
  }
  private lugarSob(p: Peca, x: number, y: number): Lugar {
    const f = this.forma(p),
      E = this.d.estante;
    return { l: Math.round((y - E.y) / E.cel - f.length / 2), c: Math.round((x - E.x) / E.cel - f[0].length / 2), giro: p.giro };
  }
  /** A peça responde já ao encostar o dedo, antes de se saber se é toque ou arrasto. */
  private encosta(p: Peca) {
    p.img.setTint(0xffe2a0).setTintMode(Phaser.TintModes.MULTIPLY);
    p.sombra.setAlpha(0.7).setPosition(3, 7);
    p.img.y = -5;
    const solta = () => {
      if (!p.img.active) return;
      p.img.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      p.img.y = 0;
      p.sombra.setAlpha(0.45);
    };
    this.input.once('pointerup', solta);
    this.input.once('pointerupoutside', solta);
  }
  private realce() {
    this.g.casas.clear();
    const a = this.arr;
    if (!a?.moveu) return;
    const q = this.alvoArrasto(),
      m = this.d.estante.moldura;
    if (q.x < m.x - 20 || q.y < m.y - 40 || q.x > m.x + m.w + 20 || q.y > m.y + m.h + 30) return;
    this.pintaCasas(a.p, this.lugarSob(a.p, q.x, q.y));
  }
  /** Dourado e liso onde cabe; vermelho e riscado onde não cabe. */
  private pintaCasas(p: Peca, l: Lugar) {
    const g = this.g.casas,
      E = this.d.estante,
      ok = cabe(naGrade(this.e), p.uid, OBJETOS[p.tipo].forma, l);
    for (const [i, c] of casas(OBJETOS[p.tipo].forma, l)) {
      if (i < 0 || c < 0 || i >= LINS || c >= COLS || BLOQUEADAS.has(i + ',' + c)) continue;
      const x = E.x + c * E.cel,
        y = E.y + i * E.cel;
      g.fillStyle(ok ? 0xffd97a : 0xe24a2c, ok ? 0.34 : 0.3).fillRoundedRect(x + 2, y + 2, E.cel - 4, E.cel - 4, 5);
      g.lineStyle(2, ok ? 0xffe9ad : 0xff8a66, 0.9).strokeRoundedRect(x + 2, y + 2, E.cel - 4, E.cel - 4, 5);
      if (!ok) g.lineBetween(x + 8, y + 8, x + E.cel - 8, y + E.cel - 8);
    }
    return ok;
  }
  private giraDesenho(p: Peca) {
    som.girar();
    this.tweens.add({
      targets: [p.img, p.sombra],
      angle: '+=90',
      duration: 130,
      ease: 'Back.out',
      onComplete: () => {
        p.img.setAngle(p.giro * 90);
        p.sombra.setAngle(p.giro * 90);
      },
    });
    this.poeEti(p, this.obj(p.uid));
  }
  private giraArrasto() {
    const a = this.arr;
    if (!a?.moveu) return;
    a.p.giro = (a.p.giro + 1) % 4;
    const t = a.dx;
    a.dx = -a.dy;
    a.dy = t;
    this.giraDesenho(a.p);
    this.realce();
  }

  // ---------- tocar em vez de arrastar
  private escolhe(uid: string | null) {
    this.sel = uid;
  }
  /** O lugar, no giro atual, em que a peça cobre a casa tocada; de preferência centrada nela. */
  private lugarCobrindo(p: Peca, l: number, c: number): Lugar | null {
    const f = this.forma(p),
      g = naGrade(this.e);
    let r: Lugar | null = null,
      menor = Infinity;
    f.forEach((lin, i) =>
      [...lin].forEach((v, j) => {
        if (v !== '1') return;
        const q = { l: l - i, c: c - j, giro: p.giro },
          d = Math.hypot(i + 0.5 - f.length / 2, j + 0.5 - lin.length / 2);
        if (d < menor && cabe(g, p.uid, OBJETOS[p.tipo].forma, q)) {
          menor = d;
          r = q;
        }
      }),
    );
    return r;
  }
  private girarPeca(p: Peca) {
    const o = this.obj(p.uid);
    this.p.semMotivo();
    if (!o.lugar) {
      p.giro = (p.giro + 1) % 4;
      som.girar();
      for (const q of this.pecas.values()) if (!this.obj(q.uid).lugar) this.assentar(q);
      return;
    }
    for (let k = 1; k < 4; k++) {
      const giro = (o.lugar.giro + k) % 4;
      // no mesmo lugar, se der; senão, na casa livre mais perto: girar só falha quando não cabe em parte nenhuma
      const l0 = o.lugar,
        perto = Array.from({ length: LINS * COLS }, (_, i) => ({ l: Math.floor(i / COLS), c: i % COLS, giro })).sort(
          (a, b) => Math.hypot(a.l - l0.l, a.c - l0.c) - Math.hypot(b.l - l0.l, b.c - l0.c),
        ),
        l = perto.find(q => cabe(naGrade(this.e), o.uid, OBJETOS[o.tipo].forma, q));
      if (l) {
        agir(this.e, { t: 'guardar', uid: o.uid, lugar: l });
        som.girar();
        this.reassentar(p);
        return;
      }
    }
    this.naoVale(PORQUE.naoCabe);
    this.tweens.add({ targets: p.c, x: '+=5', duration: 45, yoyo: true, repeat: 2 });
  }

  // ---------- teclado
  /** Tudo que está no quadro e se pode acionar, para o foco do teclado. */
  private alvos(): Alvo[] {
    const e = this.e,
      d = this.d,
      r: Alvo[] = [];
    if (e.fase !== 'carrinho' && e.fase !== 'balcao') return r;
    for (const p of this.pecas.values()) {
      if (!p.c.visible) continue;
      const o = this.obj(p.uid);
      if (!o) continue;
      const f = this.forma(p),
        k = d.estante.cel * p.c.scale,
        w = f[0].length * k,
        h = f.length * k;
      r.push({
        f: 'peca-' + p.uid,
        rotulo: `${cap(OBJETOS[p.tipo].nome)}, ${o.lugar ? 'na estante' : 'no carrinho'}, ${textoPrazo(e, o)}`,
        r: { x: p.c.x - w / 2, y: p.c.y - h / 2, w, h },
        aperta: () => (e.fase === 'carrinho' ? this.comecaPouso(p) : this.trazer(p.uid)),
      });
    }
    const m = e.mesa;
    if (e.fase !== 'balcao' || !m || m.visita.tipo === 'cena') return r;
    const a = this.vistaAtual(),
      t = d.objeto.tam,
      k = d.tamCarimbo;
    if (a) {
      r.push({
        f: 'objeto',
        rotulo: `Examinar ${oObj(a.o.tipo)} com a lupa`,
        r: { x: d.objeto.x - t / 2, y: d.objeto.base - t, w: t, h: t },
        aperta: () => this.lupaDeTeclas(),
      });
    }
    rotulosDe(e).forEach((rot, i) => {
      const L = Math.max(k * 1.16, (this.g.car[i]?.t.displayWidth ?? 0) + 12); // o anel do foco abraça o rótulo inteiro
      if (rot)
        r.push({
          f: 'carimbo-' + i,
          rotulo: `Carimbo ${rot.replace('\n', ' ')}: segure Espaço`,
          r: { x: d.carimbo[i].x - L / 2, y: d.carimbo[i].y - k * 0.5, w: L, h: d.rotulo.y - d.carimbo[i].y + k * 0.5 + 5 },
          desce: () => this.apertaCarimbo(i),
          sobe: () => this.soltaCarimbo(),
        });
    });
    return r;
  }
  private tecla(k: string): boolean {
    const K = k.toLowerCase();
    this.parado = 0;
    if (this.p.explica(null) && k === 'Escape') return true;
    if (!this.jogando) return false;
    if (this.ocupado) {
      if (k === 'z' || k === 'Backspace') {
        document.querySelector<HTMLElement>('.desfaz')?.click();
        return true;
      }
      const desfaz = document.querySelector<HTMLElement>('.desfaz');
      if (k === 'Tab' && desfaz && document.activeElement !== desfaz) {
        desfaz.focus({ preventScroll: true }); // sem foco sozinho: o Enter de quem quer seguir desfaria o carimbo
        return true;
      }
      if (k !== 'Enter' && k !== ' ') return k !== 'Tab' && k !== 'Escape';
      if (document.activeElement?.classList.contains('desfaz')) return false;
      this.pular();
      return true;
    }
    if (K === 'r' && this.arr) {
      this.giraArrasto();
      return true;
    }
    if (this.pousa) return this.teclaDePouso(k);
    if (this.lente.teclas) return this.teclaDeLupa(k);
    if (k === 'Escape') {
      if (this.sel) this.escolhe(null);
      else this.pausar();
      return true;
    }
    const f = (document.activeElement as HTMLElement)?.dataset?.f ?? '';
    if (K === 'r') {
      const p = this.pecas.get(f.replace('peca-', '')) ?? (this.sel ? this.pecas.get(this.sel) : null);
      if (p && this.e.fase === 'carrinho') this.girarPeca(p);
      return true;
    }
    return false;
  }
  private comecaPouso(p: Peca) {
    const o = this.obj(p.uid),
      g = naGrade(this.e),
      forma = OBJETOS[p.tipo].forma,
      l = o.lugar ?? this.pl?.sol[p.uid] ?? lugares(g, p.uid, forma, [p.giro])[0] ?? lugares(g, p.uid, forma)[0] ?? { l: 1, c: 0, giro: p.giro };
    this.sel = null;
    this.pousa = { p, l: { ...l, giro: p.giro }, giro0: p.giro };
    som.pegar(OBJETOS[p.tipo].material);
    p.c.setDepth(22);
    this.mostraPouso();
  }
  private mostraPouso() {
    const { p, l } = this.pousa!,
      f = this.forma(p);
    l.l = Math.max(0, Math.min(LINS - f.length, l.l));
    l.c = Math.max(0, Math.min(COLS - f[0].length, l.c));
    l.giro = p.giro;
    this.g.casas.clear();
    this.pintaCasas(p, l);
    const c = this.centro(p.tipo, l);
    this.tweens.killTweensOf(p.c);
    this.tweens.add({ targets: p.c, x: c.x, y: c.y - 6, scale: 1.05, angle: 0, duration: 90 });
  }
  private teclaDePouso(k: string): boolean {
    const P = this.pousa!,
      s = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[k];
    if (s) {
      P.l.l += s[0];
      P.l.c += s[1];
      this.mostraPouso();
      return true;
    }
    if (k.toLowerCase() === 'r') {
      P.p.giro = (P.p.giro + 1) % 4;
      this.giraDesenho(P.p);
      this.mostraPouso();
      return true;
    }
    if (k === 'Enter' || k === ' ') {
      if (cabe(naGrade(this.e), P.p.uid, OBJETOS[P.p.tipo].forma, P.l)) {
        this.pousa = null;
        this.g.casas.clear();
        const prox = this.e.carrinho.find(o => o.uid !== P.p.uid);
        this.teclado.quer = prox ? 'peca-' + prox.uid : 'abrir';
        this.guardar(P.p, P.l);
      } else this.naoVale(PORQUE.naoCabe);
      return true;
    }
    if (k === 'Escape' || k === 'Tab') {
      this.desistePouso();
      return true;
    }
    return true;
  }
  private desistePouso() {
    const P = this.pousa;
    if (!P) return;
    this.pousa = null;
    this.g.casas.clear();
    if (this.obj(P.p.uid).lugar) P.p.giro = P.giro0;
    this.assentar(P.p);
  }

  // ================================================================ objeto no balcão, lupa, perguntas
  private async trazer(uid: string) {
    const m = this.e.mesa;
    if (m?.visita.tipo === 'cena') return this.naoVale(PORQUE.cena);
    if (!m || m.carimbo || m.item === uid) return;
    if (m.trazido) return this.naoVale(PORQUE.vendedor);
    if (['taxa', 'repara', 'audiencia'].includes(m.visita.tipo)) return this.naoVale(m.visita.tipo === 'audiencia' ? PORQUE.audiencia : PORQUE.soDinheiro);
    const dizia = this.p.textoDaFala,
      errou = m.erros > 0,
      ant = m.item ? this.pecas.get(m.item) : null,
      o = this.obj(uid);
    this.vista = 0;
    this.teclado.quer = 'objeto';
    this.p.semMotivo();
    if (o.tipo === 'cachorro') som.cachorro('choro');
    else som.pegar(OBJETOS[o.tipo].material);
    await this.executar({ t: 'trazer', uid }, () => {
      if (ant && this.naTela && this.g.obj.visible) void this.voltaPara(ant, this.naTela.v.vista.img);
      else if (ant) this.assentar(ant, true);
      this.preco = 0;
    });
    // o balão não pode continuar negando o que agora está certo, nem falar o preço de outra coisa
    if (this.e.mesa !== m || m.item !== uid || m.modo !== 'normal' || this.p.textoDaFala !== dizia) return;
    if (m.visita.tipo === 'compra') this.p.calar();
    else if (errou && alvoCerto(m.visita, o)) this.pedido ? await this.p.fala(naFrente(m), this.pedido, false) : this.p.calar();
  }
  private vistaAtual() {
    const o = objeto(this.e, this.e.mesa?.item ?? null);
    if (!o) return null;
    const vs = vistas(o);
    return { o, vs, v: vs[this.vista % vs.length] };
  }
  private escondeObjeto() {
    this.naTela = null;
    const g = this.g;
    g.obj.setVisible(false);
    g.sobj.setAlpha(0);
    g.eti.setVisible(false);
    if (this.lente.on) this.repousaLupa();
  }
  /** Tira do balcão o que sobrou nele e mostra a peça de volta na estante. */
  private recolheObjeto() {
    if (!this.g.obj.visible) return;
    this.escondeObjeto();
    for (const p of this.pecas.values()) this.assentar(p, true);
  }
  private mostraObjeto(ja = false, a = this.vistaAtual()) {
    this.naTela = a;
    this.abreEspaco();
    const g = this.g,
      O = this.d.objeto;
    if (!a) {
      if (g.obj.visible) this.escondeObjeto();
      return;
    }
    const img = a.v.vista.img,
      cx = PONTOS[img].caixa,
      X = O.x,
      Y = O.base + (1 - cx[3]) * O.tam,
      lar = (cx[2] - cx[0]) * O.tam;
    this.pecas.get(a.o.uid)?.c.setVisible(false);
    g.obj.setTexture(img).setDisplaySize(O.tam, O.tam).setPosition(X, Y).setAngle(0).setAlpha(1).setVisible(true);
    g.sobj
      .setPosition(X + ((cx[0] + cx[2]) / 2 - 0.5) * O.tam, O.base - 2)
      .setDisplaySize(lar * 1.25, Math.max(16, O.tam * 0.16))
      .setAlpha(0.8);
    this.poeEtiqueta(a.o);
    if (ja) return;
    if (this.p.ops.calmo) {
      g.obj.setAlpha(0);
      g.eti.setAlpha(0);
      this.tweens.add({ targets: [g.obj, g.eti], alpha: 1, duration: 260 });
      som.soltar(OBJETOS[a.o.tipo].material);
      return;
    }
    const q = this.pecas.get(a.o.uid),
      sc = g.obj.scaleX;
    if (q) {
      // começa exatamente em cima da peça: mesmo lugar, tamanho e giro
      const lado = Math.max(q.img.displayWidth, q.img.displayHeight) * q.c.scaleX,
        f = lado / (Math.max(cx[2] - cx[0], cx[3] - cx[1]) * O.tam),
        ang = Phaser.Math.Angle.WrapDegrees(q.giro * 90 + q.c.angle),
        r = Phaser.Math.DegToRad(ang),
        vx = (0.5 - (cx[0] + cx[2]) / 2) * O.tam * f,
        vy = (1 - (cx[1] + cx[3]) / 2) * O.tam * f;
      g.obj.setPosition(q.c.x + vx * Math.cos(r) - vy * Math.sin(r), q.c.y + vx * Math.sin(r) + vy * Math.cos(r)).setScale(sc * f).setAngle(ang);
      this.assentar(q, true);
    } else g.obj.setPosition(this.d.cliente.x, this.d.cliente.peito - 20 + O.tam * 0.2).setScale(sc * 0.45); // o que o vendedor traz sai das mãos dele
    // sobe acima do tampo, cai em cima dele e dá um pulinho só: nunca passa por baixo do balcão
    const x0 = g.obj.x,
      y0 = g.obj.y,
      s0 = g.obj.scaleX,
      a0 = g.obj.angle,
      arco = Math.max(0, y0 - Y) / 4 + O.tam * 0.3,
      cai = 0.8;
    let bateu = false;
    const voo = g.obj as Img & { voo: number };
    voo.voo = 0;
    this.tweens.add({
      targets: voo,
      voo: 1,
      duration: 360,
      onUpdate: () => {
        const u = voo.voo,
          t = Math.min(1, u / cai),
          m = Phaser.Math.Easing.Sine.Out(t);
        voo.setPosition(x0 + (X - x0) * m, u < cai ? y0 + (Y - y0) * t - 4 * arco * t * (1 - t) : Y - 6 * Math.sin((Math.PI * (u - cai)) / (1 - cai)));
        voo.setScale(s0 + (sc - s0) * m).setAngle(a0 * (1 - m));
        if (t < 1 || bateu) return;
        bateu = true;
        som.soltar(OBJETOS[a.o.tipo].material);
        g.po.emitParticleAt(X, O.base, 7);
      },
      onComplete: () => voo.setPosition(X, Y).setScale(sc).setAngle(0),
    });
    g.eti.setAlpha(0);
    this.tweens.add({ targets: g.eti, alpha: 1, delay: 260, duration: 160 });
  }
  /** Do balcão para o lugar dela: a peça sai do tamanho e da posição do objeto e chega ao tamanho, ao giro e à casa. */
  private async voltaPara(p: Peca, img: string) {
    const o = this.g.obj as Img,
      cx = PONTOS[img].caixa,
      W = o.displayWidth,
      H = o.displayHeight,
      x0 = o.x + ((cx[0] + cx[2]) / 2 - 0.5) * W,
      y0 = o.y + ((cx[1] + cx[3]) / 2 - 1) * H;
    this.assentar(p, true);
    const { x, y } = p.c,
      k = p.c.scale,
      k0 = Math.max((cx[2] - cx[0]) * W, (cx[3] - cx[1]) * H) / Math.max(p.img.displayWidth, p.img.displayHeight);
    p.c.setVisible(true).setDepth(20);
    if (this.p.ops.calmo) {
      p.c.setAlpha(0);
      await this.anda({ targets: p.c, alpha: 1, duration: 220 });
    } else {
      p.eti.setAlpha(0);
      p.c.setPosition(x0, y0).setScale(k0).setAngle(Phaser.Math.Angle.WrapDegrees(-p.giro * 90));
      this.tweens.add({ targets: p.eti, alpha: 1, delay: 200, duration: 120 });
      await this.anda({ targets: p.c, x, y, scale: k, angle: 0, duration: 280, ease: 'Cubic.out' });
    }
    p.eti.setAlpha(1);
    p.c.setDepth(this.obj(p.uid)?.lugar ? 9 : 10);
  }
  private poeEtiqueta(o: Objeto) {
    const g = this.g,
      E = this.d.etiqueta,
      { w, h } = E,
      mesa = this.d.modo === 'mesa';
    g.eti.setPosition(E.x, E.y).setVisible(true).setAlpha(1);
    g.etiI.setDisplaySize(w, h);
    const linhas: [Txt, string, number][] = [
      [g.et1, textoPrazo(this.e, o), mesa ? 21 : 13],
      [g.et2, o.origem, mesa ? 18.5 : 12.5],
      [g.et3, o.prometido ? 'Prometido a Celina' : (o.bilhete ?? ''), mesa ? 24 : 15],
    ];
    g.et1.setColor(vencido(this.e, o) ? '#0a2e19' : o.prazo === this.e.noite ? '#6a0a03' : '#560b0b');
    const y0 = h * 0.27,
      cabeEm = h * (this.d.modo === 'deitado' ? 0.58 : 0.69);
    let k = mesa ? this.d.u * Math.min(1.4, this.d.t) : Math.min(1.4, this.d.t);
    for (let i = 0; i < 12; i++, k *= 0.94) {
      let y = y0;
      for (const [t, s, f] of linhas) {
        t.setText(s)
          .setFontSize(f * k)
          .setLineSpacing(-f * k * 0.12)
          .setWordWrapWidth(w * 0.8)
          .setPosition(0, y);
        y += s ? t.height * 0.96 + h * 0.015 : 0;
      }
      if (y - y0 < cabeEm && linhas.every(l => l[0].width < w * 0.83)) break;
    }
    g.tinta.setPosition(0, h * 0.6).setAlpha(0);
    for (const t of [g.et1, g.et2, g.et3]) t.setAlpha(1);
  }
  private async virar(n: number) {
    const g = this.g;
    if (!this.vistaAtual() || this.ocupado) return;
    if (this.lente.on) this.repousaLupa();
    som.virar();
    this.ocupado = true;
    this.p.dedo(null);
    await this.anda({ targets: g.obj, scaleX: 0, duration: 110, ease: 'Sine.in' });
    this.vista = n;
    this.mostraObjeto(true);
    const s = g.obj.scaleX;
    g.obj.scaleX = 0;
    this.tweens.add({ targets: g.obj, scaleX: s, duration: 150, ease: 'Back.out' });
    this.livre();
  }
  private pegaLupa(x: number, y: number, toque: boolean) {
    const L = this.lente;
    Object.assign(L, { on: true, fixa: false, teclas: false, alvo: '', ini: performance.now(), x0: x, y0: y });
    som.lupa();
    this.gente.expr('desconfiado', 2200);
    this.puxaLupa(x, y, toque);
  }
  /** Toque curto no objeto: a lupa fica parada ali. Senão, volta para o lugar dela. */
  private soltaLupa(ptr: Phaser.Input.Pointer) {
    const L = this.lente,
      { x, y } = this.pt(ptr);
    if (L.ini && ptr.upTime - ptr.downTime < 350 && this.noObjeto(L.x0, L.y0)) {
      L.fixa = true;
      L.alvo = '';
      L.t = L.ini = performance.now();
      L.ate = L.t + 2600;
      this.puxaLupa(x, y, false);
    } else {
      if (!L.alvo && this.e.mesa?.item) this.p.porque(Math.hypot(x - L.x0, y - L.y0) > 20 ? PORQUE.nadaAqui : PORQUE.lupaComo);
      else if (L.alvo && !objeto(this.e, this.e.mesa?.item ?? null)?.marcas.includes(L.alvo)) this.p.porque(PORQUE.lupaSegura); // passou por cima da marca e soltou antes de ler
      this.repousaLupa();
    }
  }
  private lupaDeTeclas() {
    const o = this.d.objeto;
    this.pegaLupa(o.x, o.base - o.tam * 0.5, false);
    Object.assign(this.lente, { fixa: true, teclas: true, ate: Infinity });
  }
  private teclaDeLupa(k: string): boolean {
    const L = this.lente,
      s = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[k],
      o = this.d.objeto,
      passo = o.tam * 0.05;
    if (!s) {
      this.repousaLupa();
      return k !== 'Tab';
    }
    this.moveLente(
      Math.max(o.x - o.tam / 2, Math.min(o.x + o.tam / 2, L.x + s[0] * passo)),
      Math.max(o.base - o.tam, Math.min(o.base, L.y + s[1] * passo)),
      false,
    );
    return true;
  }
  /** A lupa sai de onde está e alcança o dedo em poucos quadros; depois só o segue. */
  private puxaLupa(x: number, y: number, toque: boolean) {
    const v = this.g.lupa,
      R = this.d.lupa.r,
      z = this.puxa;
    this.tweens.killTweensOf([v, z]);
    const cy = y - (toque ? R * 0.95 : 0);
    Object.assign(z, { dx: v.x - x, dy: v.y - cy, dk: v.displayWidth / (R / 0.294) - 1, da: v.angle, r: this.p.ops.calmo ? 0 : 1, x, y, toque });
    if (z.r) this.tweens.add({ targets: z, r: 0, duration: 170, ease: 'Sine.out', onUpdate: () => this.lente.on && this.moveLente(z.x, z.y, z.toque), onComplete: () => this.lente.on && this.moveLente(z.x, z.y, z.toque) });
    this.moveLente(x, y, toque);
  }
  private puxa = { dx: 0, dy: 0, dk: 0, da: 0, r: 0, x: 0, y: 0, toque: false };
  private moveLente(x: number, y: number, toque: boolean) {
    Object.assign(this.puxa, { x, y, toque });

    const g = this.g,
      L = this.lente,
      a = this.vistaAtual();
    if (!a) return;
    const z = this.puxa,
      R = this.d.lupa.r * (1 + z.dk * z.r),
      cy = y - (toque ? this.d.lupa.r * 0.95 : 0) + z.dy * z.r,
      o = g.obj as Img;
    x += z.dx * z.r;
    L.x = x;
    L.y = cy;
    g.lupa
      .setAngle(z.da * z.r)
      .setPosition(x, cy)
      .setDisplaySize(R / 0.294, R / 0.294);
    g.lbg
      .setVisible(true)
      .setPosition(x, cy)
      .setRadius(R * 0.96)
      .setAlpha(Math.max(0.12, Math.min(1, 3.2 - 2 * Math.max(Math.abs(x - o.x), Math.abs(cy - o.y + this.d.objeto.tam / 2)) / (this.d.objeto.tam / 2)))); // longe do objeto o vidro é transparente
    g.limg
      .setVisible(true)
      .setTexture(a.v.vista.img)
      .setScale(o.scaleX * ZOOM)
      .setPosition(x - (x - o.x) * ZOOM, cy - (cy - o.y) * ZOOM);
    g.lmask
      .clear()
      .fillStyle(0xffffff)
      .fillCircle(x, cy, R * 0.94);
    const t = this.d.objeto.tam,
      nx = (x - o.x) / t + 0.5,
      ny = (cy - o.y) / t + 1;
    let al = '',
      perto = Math.max(0.15, ((R * 0.62) / ZOOM / t) * 1.6);
    for (const m of Object.keys(a.v.vista.marcas)) {
      const p = PONTOS[a.v.vista.img].pontos[m],
        dist = p ? Math.hypot(p[0] - nx, p[1] - ny) : 9;
      if (dist < perto) [al, perto] = [m, dist]; // a marca mais próxima do vidro
    }
    if (al !== L.alvo) {
      L.alvo = al;
      L.t = performance.now();
    }
    this.parado = 0;
  }
  /** A cada quadro: achou alguma coisa? A lupa parada já olhou o bastante? */
  private olhaLupa() {
    const L = this.lente;
    if (!L.on) return;
    this.limpaLente();
    if (this.ocupado) return;
    const agora = performance.now(),
      o = objeto(this.e, this.e.mesa?.item ?? null);
    if (!o) return;
    if (L.alvo && !o.marcas.includes(L.alvo) && agora - L.t > 380) {
      const ar = this.add
        .image(L.x, L.y, 'aro')
        .setDepth(19)
        .setDisplaySize(this.d.lupa.r * 2, this.d.lupa.r * 2)
        .setBlendMode('ADD');
      this.tweens.add({ targets: ar, scale: '*=1.35', alpha: 0, duration: 420, onComplete: () => ar.destroy() });
      if (L.fixa && !L.teclas) L.ate = agora + 1500;
      this.executar({ t: 'achar', marca: L.alvo });
      return;
    }
    if (L.fixa && agora > L.ate) {
      if (!L.alvo) this.p.porque(PORQUE.nadaAqui);
      this.repousaLupa();
    }
  }
  /** Ler a etiqueta não gasta a pergunta: explica o prazo. */
  private leEtiqueta() {
    const m = this.e.mesa,
      o = m?.trazido ?? (m && objeto(this.e, m.item));
    if (!m || !o) return;
    som.papel();
    if (m.perguntou && m.visita.id === 'teodoro1') this.feitas.add('comparou');
    const d = o.prazo == null ? null : o.prazo - this.e.noite;
    const l = m.trazido ? null : sabeDaLista(this.e, o);
    this.p.porque(
      m.visita.id === 'teodoro1' && m.perguntou && o.tipo === 'mala' ? PORQUE.etiquetaCompara : l === 'sim' ? PORQUE.etiquetaLista : l && (d ?? 0) < 0 ? PORQUE.etiquetaTalvez : o.comprado != null ? PORQUE.etiquetaSua : d == null || m.trazido ? PORQUE.etiquetaSem : d < 0 ? PORQUE.etiquetaLivre : d === 0 ? PORQUE.etiquetaHoje : PORQUE.etiquetaPresa,
      2800,
      true,
    );
  }
  private async pergunta(id: string) {
    const m = this.e.mesa,
      o = m && objeto(this.e, m.item);
    if (!m || !o || this.ocupado || m.carimbo) return;
    if (m.modo !== 'normal') return this.naoVale(PORQUE.semPergunta);
    if (m.visita.tipo === 'compra') return this.naoVale(PORQUE.comprador);
    if (m.perguntou) return this.naoVale(PORQUE.jaPerguntou);
    if (!alvoCerto(m.visita, o)) return this.naoVale(PORQUE.perguntaErrada);
    if (this.lente.on) this.repousaLupa();
    this.feitas.add('perguntou-' + id);
    await this.executar({ t: 'perguntar', marca: id });
    if (!m.perguntou) this.naoVale(PORQUE.semPergunta);
  }

  // ================================================================ carimbo
  private apertaCarimbo(i: number) {
    const e = this.e,
      m = e.mesa;
    if (!m || m.carimbo || this.ocupado || !rotulosDe(e)[i]) return;
    if (i === 0 && !podeSim(e)) {
      this.negaCarimbo();
      return;
    }
    this.segura = { i, ini: performance.now() };
  }
  private soltaCarimbo() {
    const S = this.segura;
    if (!S) return;
    this.segura = null;
    this.parado = 0;
    if (performance.now() - S.ini < SEGURAR * 1000) this.p.porque(PORQUE.segura);
  }
  private negaCarimbo() {
    const c = this.g.car[0],
      m = this.e.mesa!,
      compra = m.visita.tipo === 'compra';
    if (m.visita.tipo === 'oferta') this.feitas.add('quisVender');
    this.tweens.add({ targets: [c.c, c.t], x: '+=4', duration: 45, yoyo: true, repeat: 2, onComplete: () => this.poeMesa() });
    this.naoVale(
      ['vende', 'taxa', 'repara'].includes(m.visita.tipo) ? (impede(this.e) ?? '') : !m.item ? (compra ? PORQUE.semMercadoria : PORQUE.semObjeto) : compra ? (impede(this.e) ?? '') : PORQUE.naoPediram,
    );
  }
  private async carimbou(i: number) {
    const e = this.e,
      g = this.g,
      c = g.car[i],
      q = this.d.carimbo[i],
      t = this.d.tamCarimbo,
      eti = g.eti,
      tem = eti.visible,
      rot = rotulosDe(e)[i],
      y0 = q.y + t * 0.4,
      ax = tem ? eti.x : q.x,
      ay = tem ? eti.y + this.d.etiqueta.h * 0.72 : y0;
    this.ocupado = true;
    this.repousaLupa();
    this.p.dedo(null);
    this.p.semMotivo();
    this.p.conta(null);
    c.c.setDepth(24);
    await this.anda({ targets: c.c, x: ax, y: ay - t * 0.55, angle: -8, duration: 190, ease: 'Sine.out' });
    const ev = agir(e, { t: 'carimbar', qual: i ? 'nao' : 'sim' });
    if (!e.mesa?.carimbo) {
      salvar.guardar(e);
      await this.anda({ targets: c.c, y: '+=8', duration: 60, yoyo: true, repeat: 1 });
      this.volta(i);
      await this.tocar(ev);
      this.livre();
      return;
    } // Íris segura a sua mão no ar
    await this.anda({ targets: c.c, y: ay, angle: 0, duration: 75, ease: 'Quad.in' });
    som.carimbo();
    this.tremer(3);
    g.po.emitParticleAt(ax, ay, 8);
    const modo = e.mesa.modo;
    if (tem) {
      g.tinta
        .setText(rot)
        .setColor(i ? '#8f1d12' : '#1f4d63')
        .setFontSize(Math.min(26, ((this.d.etiqueta.w * 0.98) / Math.max(5, rot.length)) * 1.22))
        .setAlpha(0.95);
      for (const t of [g.et1, g.et2, g.et3]) t.setAlpha(0.22); // a tinta fica por cima, e as duas não brigam
      this.tweens.add({ targets: eti, scale: { from: 0.93, to: 1 }, duration: 160, ease: 'Back.out' });
    }
    this.gente.expr(i || modo !== 'normal' ? (modo === 'sem' ? 'neutro' : 'contrariado') : 'simpatico');
    await espera(120);
    this.volta(i);
    this.p.limparMesa();
    if (await this.prazoDeDesfazer()) {
      agir(e, { t: 'desfazer' });
      g.tinta.setAlpha(0);
      for (const t of [g.et1, g.et2, g.et3]) t.setAlpha(1);
      this.gente.expr(this.gente.base);
      this.livre();
      return;
    }
    this.ocupado = false;
    await this.executar({ t: 'confirmar' });
  }
  /** Dois segundos para se arrepender. Tocar em qualquer outro lugar confirma na hora. */
  private async prazoDeDesfazer(): Promise<boolean> {
    const ms = this.teclado.ligado ? 5000 : 3000,
      d = this.d,
      x = d.modo === 'mesa' ? d.objeto.x : d.w * (d.modo === 'retrato' ? 0.25 : 0.3),
      y = d.modo === 'deitado' ? d.h - 54 : d.acoes.y;
    let desfez = false;
    await new Promise<void>(r => {
      const T = setTimeout(r, ms),
        J = setTimeout(() => {
          this.confirmaJa = () => {
            clearTimeout(T);
            r();
          };
        }, 450);
      this.p.desfazer(
        ms,
        () => {
          desfez = true;
          clearTimeout(T);
          clearTimeout(J);
          r();
        },
        x,
        y,
      );
    });
    this.confirmaJa = null;
    this.p.semDesfazer();
    return desfez;
  }
  private volta(i: number) {
    const c = this.g.car[i],
      q = this.d.carimbo[i],
      t = this.d.tamCarimbo;
    this.tweens.add({ targets: c.c, x: q.x, y: q.y + t * 0.4, angle: 0, duration: 230, ease: 'Sine.inOut', onComplete: () => c.c.setDepth(14) });
  }
  private animaCarimbos() {
    const g = this.g,
      S = this.segura,
      d = this.d,
      t = d.tamCarimbo;
    g.anel.clear();
    if (this.ocupado) return;
    if (S) {
      const q = d.carimbo[S.i],
        f = Math.min(1, (performance.now() - S.ini) / 1000 / SEGURAR);
      g.anel.lineStyle(7, 0x000000, 0.4).strokeCircle(q.x, q.y, t * 0.6);
      g.anel
        .lineStyle(6, 0xffd97a, 1)
        .beginPath()
        .arc(q.x, q.y, t * 0.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f)
        .strokePath();
      g.car[S.i].c.y = q.y + t * (0.4 - 0.1 * f);
      if (f >= 1) {
        this.segura = null;
        g.anel.clear();
        this.carimbou(S.i);
      }
      return;
    }
    g.car.forEach((c: any, i: number) => {
      const y = d.carimbo[i].y + t * 0.4;
      if (Math.abs(c.c.y - y) > 0.5 && !this.tweens.isTweening(c.c)) c.c.y += (y - c.c.y) * 0.3;
    });
  }

  // ================================================================ executar e tocar eventos
  async executar(a: Acao, antes = () => {}) {
    if (this.ocupado) return;
    this.ocupado = true;
    this.parado = 0;
    this.p.dedo(null);
    const ev = agir(this.e, a);
    this.pl = undefined;
    antes();
    if (!this.e.mesa?.carimbo) salvar.guardar(this.e);
    await this.tocar(ev);
    this.livre();
  }
  /** Devolve o controle a quem joga. */
  private livre() {
    this.ocupado = false;
    if (this.sujo) {
      this.sujo = false;
      this.arrumar();
      return;
    }
    if (this.jogando) this.sincronizar();
  }
  private async tocar(ev: Evento[]) {
    const v = this.p.visto;
    for (let i = 0; i < ev.length; i++) {
      const x = ev[i],
        depois = ev.slice(i + 1).some(k => ['fala', 'sai', 'entra', 'fase'].includes(k.t));
      switch (x.t) {
        case 'entra':
          this.anuncia(x.pessoa);
          await this.entrar(x.pessoa, x.modo === 'cobra' ? 'contrariado' : x.modo === 'sem' ? 'desconfiado' : undefined);
          break;
        case 'fala':
          if (['entra', 'troca'].includes(ev[i - 1]?.t)) this.pedido = x.texto;
          if (x.quem === 'anselmo' && this.pessoa !== 'anselmo') await this.entrar('anselmo');
          if (x.quem === this.pessoa) {
            this.gente.expr(this.caraDaFala(ev, i), 5200);
            this.gente.mao(this.maoDaFala(ev, i), 2600);
          } else if (x.quem === this.outro.q && this.outro.c.visible) this.outro.expr(this.caraDaFala(ev, i), 5200);
          await this.p.fala(x.quem, x.texto, depois, (x.quem === this.pessoa && this.vozNoEscuro) || undefined);
          break;
        case 'neutra':
          this.p.porque(PORQUE.neutra);
          break;
        case 'aviso':
          this.p.porque(PORQUE.naoPediram);
          break;
        case 'reacao':
          this.gente.expr(this.caraDaReacao(x.tipo), 5200);
          this.reagir(x.tipo);
          break;
        case 'dinheiro':
          v.caixa += x.d;
          this.p.regua(this.e, 'caixa falta');
          if (x.d > 0) {
            som.moeda(Math.min(8, 2 + x.d / 14));
            this.caiMoedas(Math.min(9, 3 + Math.round(x.d / 10)));
            await espera(420);
          } else {
            som.gaveta();
            await espera(260);
          }
          break;
        case 'confianca':
          v.conf = Math.max(0, Math.min(100, v.conf + x.d));
          this.p.regua(this.e, 'conf');
          if (x.d < -3) som.ruim();
          else if (x.d > 0) som.bom();
          break;
        case 'suspeita':
          v.susp = Math.max(0, v.susp + x.d);
          this.p.regua(this.e, 'susp');
          if (x.d > 0) som.ruim();
          break;
        case 'troca':
          this.p.calar();
          await this.trocaDeLugar(x.pessoa);
          break;
        case 'rosto':
          await this.mostraRosto(x.finge);
          break;
        case 'juri':
          som.martelo();
          this.tremer(2);
          await espera(260);
          break;
        case 'tempo':
          som.tensao(this.e.fase === 'balcao' ? Math.max(0, (this.e.minutos / (ECO.limite[this.e.noite] ?? 999) - 0.7) / 0.3) : 0);
          this.poeRelogio();
          this.p.regua(this.e);
          som.tique();
          break;
        case 'item':
          await this.moveItem(x.uid, x.para);
          break;
        case 'pista':
          this.ultimaPista = x.marca;
          som.pista();
          break;
        case 'sai':
          this.p.calar();
          await this.sair(x.feliz);
          break;
        case 'fila':
          if (x.perdidos) await this.ficaramSem(x.perdidos);
          break;
        case 'fase':
          if (x.fase === 'balcao') {
            this.escurece();
            await this.carrinhoVai();
          } else som.tensao(0);
          if (x.fase !== 'balcao') this.escurece();
          if (x.fase === 'fechamento' || x.fase === 'derrota') await espera(350);
          break;
      }
    }
    v.caixa = this.e.caixa;
    v.conf = this.e.confianca;
    v.susp = this.e.suspeita;
  }
  private carga: any[] = [];
  private async carrinhoVai() {
    const g = this.g;
    this.sel = null;
    this.p.girar(null);
    g.casas.clear();
    som.carrinho();
    this.p.abrir(null);
    const vai = this.carga.splice(0);
    if (this.p.ops.calmo) await this.anda({ targets: [g.carrinho, ...vai], alpha: 0, duration: 300 });
    else await this.anda({ targets: [g.carrinho, ...vai], x: `-=${g.carrinho.x + this.d.carrinho.w}`, duration: 620, ease: 'Cubic.in' });
    for (const c of vai) c.destroy();
    g.carrinho.setVisible(false).setAlpha(1);
    this.mesaVisivel(true);
    g.lupa.setAlpha(0);
    this.tweens.add({ targets: g.lupa, alpha: 1, duration: 300 });
    this.vista = 0;
  }
  /** O último trem saiu com gente na fila. O trem passa atrás; o recado espera ser lido. */
  private async ficaramSem(n: number) {
    this.passaTrem();
    const quem = this.e.fila.slice(-n).map(v => v.pessoa),
      nomes = quem.map(q => PESSOAS[q].nome),
      custo = -ECO.perdeTrem * n,
      lista = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes.at(-1) : nomes[0];
    await this.p.aviso(
      'O último trem saiu',
      `${lista} ${n === 1 ? 'desistiu' : 'desistiram'} de esperar. Isso custou <b>${custo} de confiança</b>.`,
      quem,
    );
  }
  private async moveItem(uid: string, para: string) {
    const g = this.g,
      p = this.pecas.get(uid),
      d = this.d;
    if (para === 'balcao') {
      this.vista = 0;
      this.mostraObjeto();
      await espera(330);
      const V = this.e.mesa?.visita,
        o = objeto(this.e, uid);
      if (V && o && this.e.mesa!.modo === 'normal' && V.tipo !== 'compra' && alvoCerto(V, o)) this.gente.expr('simpatico', 2600);
    } else if (para === 'pessoa') {
      if (g.obj.visible) {
        // a etiqueta sai, a coisa vai até as mãos e só então some atrás do balcão
        this.tweens.add({ targets: [g.eti, g.sobj], alpha: 0, duration: 140 });
        const [a, b] = d.maos,
          s = g.obj.scaleX,
          cx = PONTOS[this.naTela!.v.vista.img].caixa,
          cab = this.gente.cabeca,
          meio = (a.y + b.y) / 2,
          // coisa alta encolhe e desce um pouco: o topo fica abaixo do queixo
          alto = (1 - cx[1]) * d.objeto.tam,
          queixo = cab.y + cab.h * 0.96,
          esc = Math.max(0.42, Math.min(0.6, (meio + d.objeto.tam * 0.12 - queixo) / alto)),
          chega = Math.max(meio + d.objeto.tam * 0.06, queixo + alto * esc);
        this.entregando = true;
        if (this.p.ops.calmo) await this.anda({ targets: g.obj, alpha: 0, duration: 260 });
        else {
          g.obj.setDepth(7.55); // os dedos ficam por cima: são eles que levam
          await this.anda({ targets: g.obj, x: (a.x + b.x) / 2, y: chega, scale: s * esc, duration: 330, ease: 'Sine.inOut' });
          await espera(90);
          g.obj.setDepth(6.9);
          this.gente.poeMaos(false, 150); // as mãos descem com a coisa
          await this.anda({ targets: g.obj, y: `+=${d.objeto.tam * 0.7}`, duration: 230, ease: 'Sine.in' });
        }
        this.entregando = false;
        g.obj.setDepth(12); // as mãos não voltam: a pessoa já está de saída
        g.eti.setScale(1);
      }
      this.escondeObjeto();
      p?.c.destroy();
      this.pecas.delete(uid);
    } else if (para === 'estante') {
      if (!g.obj.visible) return;
      const o = this.obj(uid);
      if (!o) return;
      const novo = !this.pecas.has(uid),
        p = this.pecas.get(uid) ?? this.novaPeca(o); // o que você acabou de comprar ganha lugar na estante
      if (novo) this.assentar(p, true);
      const vai = this.voltaPara(p, this.naTela!.v.vista.img);
      this.escondeObjeto();
      await vai;
      som.soltar(OBJETOS[o.tipo].material);
    } else if (p) {
      if (p.tipo === 'cachorro') som.cachorro('choro');
      this.carga.push(p.c); // vai embora em cima do carrinho
      this.pecas.delete(uid);
    }
  }

  // ---------- gente
  private vestir(q: string) {
    this.semBalanco();
    const C = this.d.cliente;
    this.gente.sombra(!!this.vozNoEscuro);
    this.gente.vestir(q, C.x, C.topo, C.peito, this.quina());
    this.gente.cor(this.apagada ? 0xffcf9a : this.corDaGente);
    this.g.gente.setDepth(this.apagada && !this.vozNoEscuro ? 6.45 : 4); // iluminada, a pessoa sai da treva
    if (this.apagada && !this.vozNoEscuro) this.g.lant.setAlpha(0.6);
    if (this.outro.c.visible) this.vesteOutro(this.outro.q);
    this.relogioNaParede(this.outro.c.visible);
    this.abreEspaco();
  }
  /** Em pé, o objeto fica entre o rosto e a etiqueta: chega para a esquerda e, se for largo, encolhe até não tapar nem ser tapado. */
  private livraEtiqueta(o: Disp['objeto']): Disp['objeto'] {
    const tipo = this.e && (this.vistaAtual() ?? this.naTela)?.o.tipo;
    if (this.d.modo !== 'retrato' || !tipo) return o;
    const caixas = Object.entries(PONTOS).filter(([k]) => k.startsWith(tipo + '_')).map(([, v]) => v.caixa),
      fim = Math.max(0.01, ...caixas.map(c => c[2] - 0.5)),
      ini = Math.max(0.01, ...caixas.map(c => 0.5 - c[0])),
      rosto = this.pessoa && this.outro.c.visible === false ? this.gente.cabeca : null,
      E = this.d.etiqueta,
      cabe = E.x - E.w * 0.51,
      livre = rosto ? rosto.x + rosto.w : 0,
      tam = Math.max(o.tam * 0.72, Math.min(o.tam, (cabe - Math.max(livre, o.x - this.d.w * 0.075 - ini * o.tam)) / (fim + ini)));
    return { ...o, tam, x: Math.min(o.x, cabe - fim * tam) };
  }
  /** Na disputa, o objeto encolhe e chega para o lado: os dois rostos precisam aparecer. */
  private abreEspaco() {
    const v = this.e?.mesa?.visita,
      o = dispor(this.d.w, this.d.h, this.p.ops.texto).objeto;
    this.d.objeto = v?.tipo !== 'disputa' ? this.livraEtiqueta(o) : this.d.modo === 'retrato' ? this.livraEtiqueta({ ...o, x: this.d.w * 0.7, tam: o.tam * 0.74 }) : { ...o, x: o.x + o.tam * 0.13, tam: o.tam * 0.8 };
  }
  /** A linha de trás do balcão, onde as mãos descansam. */
  private quina() {
    const { pre, y, e } = this.d.sala;
    return y + (pre === 'h' ? 812 : 810) * e;
  }
  /** Lugar de quem espera: um passo atrás, entre a pessoa da frente e o objeto. */
  private lugarDoOutro() {
    const C = this.d.cliente,
      alt = C.peito - C.topo;
    // em pé, quem espera fica mais alto e mais perto, para o objeto não passar na frente do rosto
    if (this.d.modo === 'retrato') return { x: C.x + alt * 0.5, topo: C.topo + alt * 0.1, peito: C.peito - alt * 0.2 };
    if (this.d.modo === 'deitado' && this.d.t > 1.2) return { x: C.x + alt * 0.55, topo: C.topo + alt * (this.e?.mesa?.visita.tipo === 'audiencia' ? 0.62 : 0.56), peito: C.peito };
    if (this.d.modo === 'deitado') return { x: C.x + alt * 0.62, topo: C.topo + alt * 0.3, peito: C.peito - alt * 0.02 };
    return { x: C.x + alt * 0.62, topo: C.topo + alt * 0.3, peito: C.peito - alt * 0.02 };
  }
  private vesteOutro(q: string) {
    const L = this.lugarDoOutro();
    this.outro.vestir(q, L.x, L.topo, L.peito);
    this.outro.cor(this.apagada ? BREU : 0x8d8693);
  }
  /** Traz para trás quem disputa o objeto, ou quem veio testemunhar. */
  private poeOutro() {
    const m = this.e.mesa,
      v = m?.visita,
      q = m && v!.tipo === 'disputa' ? (m.frente ? v!.pessoa : v!.rival!) : v?.tipo === 'audiencia' ? v.testemunha : undefined;
    if (!q || !PESSOAS[q] || q === this.pessoa) {
      this.someOutro();
      return;
    }
    this.vesteOutro(q);
    // sai de trás de quem está na frente
    this.tweens.killTweensOf(this.outro.c);
    this.outro.c.setVisible(true).setAlpha(1).setX(this.d.cliente.x);
    this.tweens.add({ targets: this.outro.c, x: this.lugarDoOutro().x, duration: 420, ease: 'Sine.out' });
    this.relogioNaParede(true);
  }
  /** Em pé, o relógio pendurado cai bem no rosto de quem espera atrás: enquanto há dois, ele vai para a parede. */
  private relogioNaParede(v: boolean) {
    const { rel, pont, plat } = this.g,
      d = this.d;
    if (d.modo !== 'retrato') return;
    if (v && !this.textures.exists('relogio_em_pe')) {
      const f = this.textures.get('salav_plat').getSourceImage() as HTMLImageElement,
        k = f.width / 1000,
        c = this.textures.createCanvas('relogio_em_pe', 104 * k, 104 * k)!,
        m = this.textures.createCanvas('salav_plat_sem', f.width, f.height)!,
        z = m.context;
      c.context.arc(52 * k, 52 * k, 50 * k, 0, 7);
      c.context.clip();
      c.context.drawImage(f, 711 * k, 466 * k, 104 * k, 104 * k, 0, 0, 104 * k, 104 * k);
      c.refresh();
      z.drawImage(f, 0, 0);
      z.globalCompositeOperation = 'destination-out';
      z.beginPath();
      z.arc(763 * k, 518 * k, 52 * k, 0, 7);
      z.fill();
      z.fillRect(760 * k, 322 * k, 11 * k, 150 * k);
      m.refresh();
    }
    const casa = this.medida().relogio,
      disputa = this.e?.mesa?.visita.tipo === 'disputa',
      r = Math.min(casa.r, d.w * 0.06);
    if (this.relParede === v && this.relEm === d && this.tweens.isTweening(rel)) return; // já está indo para lá
    const velho = d.relogio;
    d.relogio = v ? { x: d.w - r * 1.3 - 4, y: disputa ? d.lista.y + r * 1.25 : d.lista.y + d.lista.h + r * 1.5, r, solto: false } : casa;
    const poe = () => {
      plat.setTexture(this.relParede ? 'salav_plat_sem' : 'salav_plat');
      rel.setVisible(this.relParede).setAlpha(1);
      pont.setAlpha(1).setDepth(this.relParede ? 5.4 : 3.2);
      if (this.relParede) rel.setTexture('relogio_em_pe').setPosition(d.relogio.x, d.relogio.y).setDisplaySize(r * 2.45, r * 2.45).setDepth(5.3).setTint(this.g.parede.tintTopLeft);
      this.poeRelogio();
    };
    const muda = this.relParede !== v && this.relEm === d,
      novo = d.relogio;
    this.relParede = v;
    this.relEm = d;
    this.tweens.killTweensOf([rel, pont]);
    if (!muda || this.p.ops.calmo) return poe();
    // apaga num lugar e acende no outro, em vez de pular
    const solto = (o: Disp['relogio']) => {
      plat.setTexture('salav_plat_sem');
      rel.setTexture('relogio_em_pe').setVisible(true).setPosition(o.x, o.y).setDisplaySize(o.r * 2.45, o.r * 2.45).setDepth(5.3).setTint(this.g.parede.tintTopLeft);
      pont.setDepth(5.4);
      d.relogio = o;
      this.poeRelogio();
    };
    solto(velho);
    this.tweens.add({
      targets: [rel, pont],
      alpha: 0,
      duration: 120,
      onComplete: () => {
        solto(novo);
        this.tweens.add({ targets: [rel, pont], alpha: 1, duration: 140, onComplete: poe });
      },
    });
  }
  private relParede = false;
  private relEm: Disp | null = null;
  private moedas: Phaser.GameObjects.Image[] = [];
  /** Girar o aparelho acaba com as moedas no ar: o número da gaveta já conta. */
  private semMoedas() {
    for (const m of this.moedas) {
      this.tweens.killTweensOf(m);
      m.destroy();
    }
    this.moedas = [];
  }
  /** As moedas caem no tampo, quicam, param e só então vão para a gaveta. */
  private caiMoedas(n: number) {
    if (this.p.ops.calmo) return; // o número da gaveta e o som contam
    const O = this.d.objeto,
      px = this.d.modo === 'mesa' ? 34 : 22;
    this.semMoedas();
    for (let i = 0; i < n; i++) {
      const x = O.x + (Math.random() - 0.5) * O.tam * 0.7,
        y = O.base - 6 + Math.random() * 12,
        m = this.add.image(x - 12 + Math.random() * 24, y - O.tam * (0.45 + Math.random() * 0.3), 'moeda').setDisplaySize(px, px).setDepth(12.5).setVisible(false),
        s = m.scaleX;
      this.moedas.push(m);
      this.tweens.add({ targets: m, y, delay: i * 38, duration: 430, ease: 'Bounce.out', onStart: () => m.setVisible(true) });
      this.tweens.add({ targets: m, x, angle: 200 + Math.random() * 160, scaleY: s * 0.62, delay: i * 38, duration: 300 });
      this.tweens.add({
        targets: m,
        y: y + O.tam * 0.55, // escorregam para a gaveta, embaixo do tampo, sem cruzar ninguém
        scaleX: s * 0.8,
        scaleY: s * 0.8,
        alpha: { value: 0, delay: 960 + i * 30, duration: 130 },
        delay: 820 + i * 30,
        duration: 280,
        ease: 'Sine.in',
        onComplete: () => m.destroy(),
      });
    }
  }
  private someOutro() {
    const c = this.outro.c;
    if (!c.visible) return;
    this.relogioNaParede(false);
    this.tweens.add({ targets: c, x: this.d.cliente.x, duration: 280, ease: 'Sine.in', onComplete: () => c.setVisible(false) });
  }
  private someGente() {
    this.g.gente.setVisible(false);
    this.gente.maos.setVisible(false);
    this.outro.c.setVisible(false);
    this.vozNoEscuro = '';
  }
  /** Quem chega no escuro é um nome dito por uma voz, até a lanterna. */
  private anuncia(q: string) {
    const v = this.e.fila.find(x => x.pessoa === q);
    this.vozNoEscuro = this.apagada && v ? PESSOAS[v.finge ?? q].nome + '?' : '';
  }
  /** Na disputa, quem estava atrás vem para a frente. */
  private async trocaDeLugar(q: string) {
    const antes = this.pessoa!,
      A = this.g.gente,
      B = this.outro.c,
      C = this.d.cliente,
      L = this.lugarDoOutro(),
      a = this.gente.medir(antes, L.topo, L.peito),
      b = this.outro.medir(q, C.topo, C.peito),
      luz = { v: 0 },
      frente = this.apagada ? 0xffcf9a : this.corDaGente,
      tras = this.apagada ? BREU : 0x8d8693,
      cor = (de: number, para: number) => {
        const X = Phaser.Display.Color.ValueToColor(de),
          Y = Phaser.Display.Color.ValueToColor(para),
          z = Phaser.Display.Color.Interpolate.ColorWithColor(X, Y, 100, luz.v * 100);
        return Phaser.Display.Color.GetColor(z.r, z.g, z.b);
      };
    this.gente.poeMaos(false, 150);
    this.outro.expr(PESSOAS[q].humor);
    som.virar();
    await espera(90);
    if (this.p.ops.calmo) {
      await this.anda({ targets: [A, B], alpha: 0, duration: 200 });
      this.pessoa = q;
      this.vestir(q);
      this.gente.humor(PESSOAS[q].humor);
      this.gente.expr(this.gente.base);
      this.vesteOutro(antes);
      await this.anda({ targets: [A, B], alpha: 1, duration: 240 });
      this.gente.poeMaos(true);
      return void (await espera(150));
    }
    // os dois se cruzam: um recua e escurece, o outro chega à luz por trás dele
    const zA = A.depth;
    this.tweens.add({ targets: B, x: C.x, y: b.y, scaleX: b.k, scaleY: b.k, duration: 440, ease: 'Sine.inOut' });
    const cruza = this.tweens.add({
      targets: luz,
      v: 1,
      duration: 440,
      onUpdate: () => {
        this.gente.cor(cor(frente, tras));
        this.outro.cor(cor(tras, frente));
      },
    });
    // quem recua passa do lugar, some para trás quando os rostos já não se cobrem, e só então encosta
    const folga = (C.peito - C.topo) * (this.d.modo === 'retrato' ? 0.3 : 0.42);
    await this.anda({ targets: A, x: L.x + folga, y: a.y, scaleX: a.k, scaleY: a.k, duration: 440, ease: 'Sine.inOut' });
    cruza.remove();
    A.setDepth(3.7);
    await this.anda({ targets: A, x: L.x, duration: 220, ease: 'Sine.inOut' });
    A.setDepth(zA);
    this.pessoa = q;
    this.vestir(q);
    this.gente.humor(PESSOAS[q].humor);
    this.gente.expr(this.gente.base);
    this.vesteOutro(antes);
    this.gente.poeMaos(true);
    await espera(150);
  }
  /** A lanterna sobe: o vulto ganha cor. Se a voz mentiu o nome, dá para ver. */
  private async mostraRosto(finge: boolean) {
    const g = this.g;
    this.vozNoEscuro = '';
    som.interruptor();
    g.lant.setAlpha(0);
    this.tweens.add({ targets: g.lant, alpha: 0.6, duration: 260, ease: 'Back.out' });
    this.gente.sombra(false);
    this.gente.cor(0xffcf9a);
    this.gente.poeMaos(true);
    g.gente.setDepth(6.45);
    if (finge) {
      som.ruim();
      this.gente.expr('contrariado', 4000);
      this.tremer(2);
    }
    await espera(420);
  }
  /** Quem pede abre a mão, quem acusa aponta. */
  private maoDaFala(ev: Evento[], i: number): Pose {
    const c = this.caraDaFala(ev, i);
    return c === 'contrariado' ? 'aponta' : this.e.mesa?.item ? 'aponta' : 'aberta';
  }
  /** O rosto de uma fala vem do que acontece logo depois dela: a reação ou a saída. */
  private caraDaFala(ev: Evento[], i: number): Expr {
    const f = ev[i];
    if (f.t === 'fala' && f.quem === 'anselmo') {
      const k = Object.entries(FISCAL).find(([, t]) => t === f.texto)?.[0];
      return k === 'paga' ? 'simpatico' : k === 'limpo' ? 'neutro' : k === 'fiado' ? 'desconfiado' : 'contrariado';
    }
    for (const x of ev.slice(i + 1)) {
      if (x.t === 'entra') break;
      if (x.t === 'reacao') return this.caraDaReacao(x.tipo);
      if (x.t === 'sai') return x.feliz ? 'simpatico' : 'contrariado';
    }
    return this.gente.base;
  }
  /** Numa pergunta, quem mente e quem não mente fazem a mesma cara; o que muda é a resposta. */
  private caraDaReacao(t: string): Expr {
    return t === 'sorri'
      ? 'simpatico'
      : t === 'recua' || t === 'nega'
        ? 'contrariado'
        : t === 'pensa' && this.e.mesa?.visita.tipo === 'compra'
          ? 'neutro'
          : 'desconfiado';
  }
  private async entrar(q: string, humor?: Expr) {
    const g = this.g;
    await this.carrega(['pes_' + q, 'mao_' + q]);
    this.pessoa = q;
    this.g.lant.setAlpha(0);
    g.car.forEach((c: any) => c.t.setText('')); // os carimbos de quem saiu não ficam para quem chega
    this.vestir(q);
    const lim = ECO.limite[this.e.noite] ?? 999;
    this.gente.humor(humor ?? (PESSOAS[q].humor === 'neutro' && this.e.minutos > lim * 0.8 ? 'desconfiado' : PESSOAS[q].humor));
    this.gente.expr(this.gente.base);
    const X = this.d.cliente.x,
      calmo = this.p.ops.calmo;
    g.gente
      .setVisible(true)
      .setAlpha(calmo ? 0 : 1)
      .setX(calmo ? X : this.foraDaJanela());
    som.sino();
    if (calmo) await this.anda({ targets: g.gente, alpha: 1, duration: 300 });
    else {
      this.passos(740);
      await this.anda({ targets: g.gente, x: X, duration: 740, ease: 'Sine.out' });
    }
    g.gente.setAlpha(1);
    this.gente.poeMaos(true);
    await espera(120);
    if (this.sujo) this.vestir(q);
    this.poeOutro();
  }
  /** Onde a pessoa inteira fica escondida, atrás da parede à esquerda ou fora da tela. */
  private foraDaJanela() {
    const { pre, x, e } = this.d.sala,
      batente = Math.max(0, x + (pre === 'h' ? 311 : 231) * e);
    return batente - this.gente.c.scaleX * 330;
  }
  /** Balanços e reações: ninguém espera por eles, e não podem continuar no corpo de quem chega depois. */
  private soltos = new Set<Phaser.Tweens.Tween>();
  private balanca(cfg: object) {
    const t = this.tweens.add(cfg as any) as Phaser.Tweens.Tween;
    this.soltos.add(t);
  }
  private semBalanco() {
    for (const t of this.soltos) t.remove();
    this.soltos.clear();
  }
  /** O balanço de quem anda. */
  private passos(ms: number) {
    this.balanca({ targets: this.g.gente, y: '-=6', duration: ms / 6, yoyo: true, repeat: 2, ease: 'Sine.inOut' });
  }
  private async sair(feliz: boolean) {
    const g = this.g;
    if (!this.pessoa) return;
    this.pessoa = null;
    this.gente.poeMaos(false);
    this.someOutro();
    this.tweens.add({ targets: g.lant, alpha: 0, duration: 300 });
    if (feliz) this.balanca({ targets: g.cab, angle: 7, duration: 170, yoyo: true });
    await espera(feliz ? 300 : this.outro.c.visible ? 200 : 100);
    if (this.p.ops.calmo) await this.anda({ targets: g.gente, alpha: 0, duration: 260 });
    else {
      g.gente.setDepth(4); // volta para trás do batente, mesmo quem a lanterna tinha puxado para a frente
      this.passos(560);
      await this.anda({ targets: g.gente, x: this.foraDaJanela(), duration: 560, ease: 'Sine.in' });
    }
    g.gente.setVisible(false).setAlpha(1);
    this.p.regua(this.e);
  }
  private reagir(t: string) {
    const g = this.g,
      X = this.d.cliente.x,
      T = (o: object) => this.balanca(o);
    if (t === 'sorri') {
      T({ targets: g.cab, angle: 6, y: '-=14', duration: 160, yoyo: true, hold: 260 });
      if (!this.p.ops.calmo) T({ targets: g.gente, x: X + 9, duration: 190, yoyo: true, hold: 300 });
    } else if (t === 'pensa') T({ targets: g.cab, angle: -6, duration: 340, yoyo: true, hold: 500, ease: 'Sine.inOut' });
    else if (t === 'aperta') T({ targets: g.cab, angle: 9, y: '+=10', duration: 200, yoyo: true, hold: 520 });
    else if (t === 'recua' && !this.p.ops.calmo) T({ targets: g.gente, x: X - 24, duration: 210, yoyo: true, hold: 620, ease: 'Cubic.out' });
    else if (t === 'nega') {
      // na mesma cabeça (alvo da animação), para o balanço de respirar esperar a vez dela
      const de = g.cab.angle,
        anda = (v: number) => de * (1 - v) + 6 * Math.sin(v * Math.PI * 6) * Math.sin(v * Math.PI);
      T({ targets: g.cab, angle: 0, duration: 660, onUpdate: (w: Phaser.Tweens.Tween) => g.cab.setAngle(anda(w.progress)) });
    }
  }

  // ================================================================ a tela reflete o estado
  private sincronizar() {
    const e = this.e,
      p = this.p,
      m = e.mesa;
    if (!this.jogando) return;
    this.pl = undefined;
    p.regua(e);
    this.poeRelogio();
    this.cantoDeConsulta();
    p.pularDicas(e.noite === 1 && !this.caladas && (e.fase === 'carrinho' || e.fase === 'balcao'));
    if (e.fase === 'fechamento') {
      this.fechar();
      return;
    }
    if (e.fase === 'derrota') {
      this.perdeu();
      return;
    }
    if (e.fase === 'carrinho') {
      this.telaDoCarrinho();
      return;
    }
    if (!m) return;
    if (m.visita.tipo === 'cena') {
      this.cena();
      return;
    }
    this.rotulaCarimbos();
    if (!m.item) this.recolheObjeto();
    const at = this.vistaAtual();
    p.limparMesa();
    if (at && m.modo === 'normal') this.recortesDoObjeto(at);
    this.acoesDaMesa(at); // depois das fichas: precisa saber onde elas começam
  }
  /** A lista do fiscal ou o livro do balcão, no canto, quando a noite tem um. */
  private cantoDeConsulta() {
    const c = consulta(this.e);
    this.p.lista(
      c
        ? async () => {
            if (this.ocupado || temTela()) return;
            this.largarTudo();
            if (c.gasta) await this.executar({ t: 'livro' });
            await c.abre(this.p);
            this.feitas.add('consultou');
          }
        : null,
      c?.rot,
    );
  }
  private telaDoCarrinho() {
    const p = this.p,
      n = this.e.carrinho.length;
    p.limparMesa();
    if (this.e.noite === 1 && n) {
      p.abrir(null);
      return;
    }
    p.abrir(
      'Abrir o balcão',
      n ? (n === 1 ? 'O que ficar no carrinho, o trem leva.' : `${n} coisas no carrinho. O trem leva o que sobrar.`) : '',
      () => {
        if (this.ocupado) return;
        // o que fica no carrinho não volta: pede um segundo toque
        if (n && p.confirmaAbrir(n === 1 ? 'Deixar 1 coisa?' : `Deixar ${n} coisas?`, 'O trem leva e não volta. Toca de novo para abrir.')) return;
        p.abrir(null);
        this.executar({ t: 'abrir' });
      },
    );
  }
  /** Alguém que só passa: fala, espera ser lido e segue. */
  private async cena() {
    const m = this.e.mesa;
    this.g.car.forEach((c: any) => c.t.setText(''));
    this.p.limparMesa();
    this.ocupado = true;
    await this.p.leitura(this.p.textoDaFala.length);
    this.ocupado = false;
    if (this.jogando && this.e.mesa === m) this.executar({ t: 'seguir' });
  }
  private alturaCarimbo = { d: null as Disp | null, y: 0 };
  private rotulaCarimbos() {
    const e = this.e,
      m = e.mesa!,
      car = this.g.car,
      [a, b] = rotulosDe(e),
      preco = precoDoSim(e);
    car[0].t.setText(preco ? `${a}\npor ${preco}` : a);
    car[1].t.setText(b);
    car.forEach((c: any) => this.cabeRotulo(c.t));
    // os dois rótulos no mesmo tamanho: o menor manda
    const [p, q] = car.map((c: any) => c.t as Txt),
      menor = Math.min(p.style.fontSize ? parseFloat(String(p.style.fontSize)) : 99, parseFloat(String(q.style.fontSize)));
    if (a) for (const t of [p, q]) if (parseFloat(String(t.style.fontSize)) > menor) t.setFontSize(menor);
    // rótulo de duas linhas: o carimbo sobe a altura da segunda, para continuar à vista
    const d = this.d,
      sobe = Math.max(0, ...[p, q].map(t => (t.text.includes('\n') ? t.height / 2 : 0))) + (d.modo === 'deitado' ? 12 : 0);
    if (this.alturaCarimbo.d !== d) this.alturaCarimbo = { d, y: d.carimbo[0].y };
    if (!this.segura && !this.ocupado)
      d.carimbo.forEach((c, i) => {
        c.y = this.alturaCarimbo.y - sobe;
        car[i].s.setY(c.y + d.tamCarimbo * 0.36);
        car[i].b.setPosition(c.x, c.y).setDisplaySize(d.tamCarimbo * 1.7, d.tamCarimbo * 1.7);
      });
    for (const x of ['c', 's', 'b']) car[0][x].setVisible(!!a);
    car[0].c.setTint(podeSim(e) ? 0xffffff : 0x77706a);
  }
  private acoesDaMesa(at: ReturnType<Balcao['vistaAtual']>) {
    const nomes: Record<string, string> = { frente: 'Frente', verso: 'Virar', aberto: 'Abrir' },
      e = this.e,
      m = e.mesa!,
      bs: { txt: string; fn: () => void; pulsa?: boolean }[] = [];
    if (podeLuz(e)) bs.push({ txt: 'Lanterna', pulsa: true, fn: () => this.executar({ t: 'iluminar' }) });
    if (m.visita.tipo === 'disputa' && m.modo === 'normal')
      bs.push({
        txt: 'Ouvir ' + PESSOAS[m.frente ? m.visita.pessoa : m.visita.rival!].nome.split(' ')[0],
        pulsa: m.perguntou && !m.ouviu[m.frente ? 0 : 1],
        fn: () => {
          this.repousaLupa();
          this.executar({ t: 'ouvir', quem: m.frente ? 0 : 1 });
        },
      });
    if (at) {
      const n = this.vista % at.vs.length;
      at.vs.forEach((v, i) => {
        if (i !== n) bs.push({ txt: v.nome === 'frente' && at.v.nome === 'aberto' ? 'Fechar' : nomes[v.nome], fn: () => void this.virar(i) });
      });
      if (!m.trazido && bs.length < 3 && !(m.visita.tipo === 'disputa' && alvoCerto(m.visita, at.o)))
        bs.push({
          txt: 'Guardar',
          fn: () => {
            this.repousaLupa();
            this.executar({ t: 'devolver' });
          },
        });
    }
    this.p.acoes(bs);
  }
  private recortesDoObjeto(at: NonNullable<ReturnType<Balcao['vistaAtual']>>) {
    const m = this.e.mesa!,
      o = at.o,
      compra = m.visita.tipo === 'compra',
      certo = compra || alvoCerto(m.visita, o);
    const achadas = marcasDe(o).filter(k => o.marcas.includes(k.ponto)),
      img = (k: string) => at.vs.find(v => v.vista.marcas[k])!.vista.img;
    const it: Recorte[] = achadas.map(k => ({
      marca: k,
      img: img(k.ponto),
      rot: k.rotulo,
      id: k.ponto,
      off: compra ? !!m.pech?.mostradas.includes(k.ponto) || m.pech?.fechou != null : m.perguntou || !certo,
      novo: this.ultimaPista === k.ponto,
    }));
    this.ultimaPista = '';
    if (!compra && certo && !m.trazido) it.push({ marca: null, img: '', rot: 'Etiqueta', id: 'etiqueta', off: m.perguntou });
    const titulo = !it.length || !certo ? '' : compra ? 'Mostrar:' : m.perguntou ? 'Uma pergunta por pessoa' : 'Pergunte sobre um:';
    this.p.recortes(titulo, it, r =>
      !compra
        ? this.pergunta(r.id)
        : r.off
          ? this.naoVale(m.pech?.fechou != null ? PORQUE.precoFechado : PORQUE.jaMostrou)
          : this.executar({ t: 'mostrar', marca: r.id }),
    );
    if (compra && m.pech) this.balcaoDePreco(o);
  }
  private balcaoDePreco(o: Objeto) {
    const q = this.e.mesa!.pech!,
      valor = OBJETOS[o.tipo].valor;
    if (!this.preco) this.preco = Math.round(q.oferta * 1.12);
    this.preco = Math.max(this.preco, q.oferta);
    this.p.pechincha(
      { ...q, preco: this.preco, susp: vencido(this.e, o) ? 0 : suspeitaDaVenda(this.e, o), lista: { sim: 'está na lista', talvez: 'confira a lista', nao: undefined }[sabeDaLista(this.e, o) ?? 'nao'] },
      k => {
        this.preco = Math.max(q.oferta, this.preco + k * Math.max(1, Math.round(valor * 0.04)));
        som.tique();
        this.sincronizar();
      },
      () => this.executar({ t: 'propor', preco: this.preco }),
      () => this.executar({ t: 'propor', preco: q.oferta }),
      [...this.pecas.values()].filter(p => p.uid !== o.uid && this.obj(p.uid)?.lugar).flatMap(p => {
        const c = this.centro(p.tipo, this.obj(p.uid).lugar!),
          f = this.forma(p),
          k = this.d.estante.cel,
          r = { x: c.x - (f[0].length * k) / 2, y: c.y - (f.length * k) / 2, w: f[0].length * k, h: f.length * k };
        return vencido(this.e, this.obj(p.uid)) ? [r, r] : [r]; // o que já se pode vender vale por dois
      }),
    );
  }

  // ================================================================ fim da noite
  private async fechar() {
    this.ocupado = true;
    this.vozNoEscuro = '';
    const e = this.e,
      n = e.noite;
    this.p.limpar();
    this.mesaVisivel(false);
    this.recolheObjeto();
    this.passaTrem();
    this.p.regua(e);
    salvar.guardar(e);
    await espera(400);
    await this.p.fechamento(e, id => {
      agir(e, { t: 'trem', id });
      salvar.guardar(e);
    });
    const ev = agir(e, { t: 'dormir' });
    if (n === 1 && e.estante.some(o => o.tipo === 'mala') && e.fase === 'carta') salvar.guardarPendente('mala');
    salvar.guardar(e);
    await this.tocar(ev.filter(x => x.t !== 'fase'));
    if (this.pessoa) {
      await this.p.leitura(this.p.textoDaFala.length);
      this.p.calar();
      await this.sair(false);
    }
    if (e.fase === 'derrota') return this.perdeu();
    if ((e.fase as string) === 'fim') return this.venceu();
    som.interruptor();
    await this.anda({ targets: this.g.breu, alpha: 0.92, duration: 350 });
    await this.manha();
  }
  /** Do escuro às cartas, e das cartas ao carrinho da noite seguinte. */
  private async manha() {
    const e = this.e;
    this.p.mostraBarra(false);
    if (salvar.pendente() === 'mala') {
      await this.revelaMala();
      salvar.guardarPendente(null);
    }
    await this.p.cartas(e, 'De manhã, por baixo da porta', `Começar a ${e.noite}ª noite`);
    agir(e, { t: 'levantar' });
    salvar.guardar(e);
    salvar.guardarNoite(e);
    await this.texturasDaNoite();
    this.luzDaNoite(e.noite);
    som.noite(e.noite);
    this.p.mostraBarra(true);
    this.p.visto = { caixa: e.caixa, conf: e.confianca, susp: e.suspeita };
    for (const [u, p] of this.pecas)
      if (!e.estante.some(o => o.uid === u)) {
        p.c.destroy();
        this.pecas.delete(u);
      }
    som.interruptor();
    this.tweens.add({ targets: this.g.breu, alpha: 0, duration: 450 });
    this.fazCarrinho();
  }
  /** 3:00 — no escuro, a mala. A etiqueta fala com quem está jogando. */
  private async revelaMala() {
    await this.carrega(['mala_aberto']);
    const d = this.d,
      t = Math.min(d.h * 0.52, d.w * 0.7),
      g = this.add.container(d.w / 2, d.h * 0.56).setDepth(32),
      b = this.add
        .image(0, 0, 'brilho')
        .setBlendMode('ADD')
        .setTint(0xffa24a)
        .setAlpha(0.32)
        .setDisplaySize(t * 2.4, t * 1.9),
      m = this.add.image(0, 0, 'mala_aberto').setDisplaySize(t, t);
    g.add([b, m]).setAlpha(0);
    som.pista();
    this.tweens.add({ targets: g, scale: 1.12, duration: 5200, ease: 'Sine.inOut' });
    await this.anda({ targets: g, alpha: 1, duration: 900 });
    await this.p.fala('zulmira', 'A mala abriu sozinha. O bilhete não é para o dono. É para quem ficar no balcão. É para você.', true);
    this.p.calar();
    await this.anda({ targets: g, alpha: 0, duration: 400 });
    g.destroy();
  }
  private async perdeu() {
    this.ocupado = true;
    this.jogando = false;
    this.p.limpar();
    this.mesaVisivel(false);
    const e = this.e;
    this.p.regua(e);
    salvar.guardar(e);
    const r = await this.p.derrota(
      e,
      salvar.noites().filter(n => n.semente === e.semente && n.noite <= Math.min(e.noite, ECO.noites)),
    );
    this.p.mostraBarra(false);
    this.someGente();
    this.pessoa = null;
    if (r.t === 'nova') {
      this.nova();
      return;
    }
    const n = salvar.noites().find(x => x.noite === r.n)!;
    salvar.esquecerDepoisDe(r.n);
    salvar.guardar(n);
    salvar.guardarPendente(null);
    this.g.breu.setAlpha(0);
    this.iniciar(n, false);
  }
  private async venceu() {
    this.ocupado = true;
    this.jogando = false;
    this.p.limpar();
    this.p.mostraBarra(false);
    this.mesaVisivel(false);
    await this.anda({ targets: this.g.breu, alpha: 0.9, duration: 700 });
    this.someGente();
    this.pessoa = null;
    await this.p.fim(this.e);
    salvar.guardar(null);
    this.scene.restart();
  }

  // ================================================================ o guia
  private pega(uid: string) {
    const p = this.pecas.get(uid);
    if (!p) return null;
    const f = this.forma(p),
      cel = this.d.estante.cel * p.c.scale;
    let m = [0, 0],
      menor = Infinity;
    f.forEach((l, i) =>
      [...l].forEach((v, j) => {
        const d = Math.hypot(i + 0.5 - f.length / 2, j + 0.5 - l.length / 2);
        if (v === '1' && d < menor) {
          menor = d;
          m = [i, j];
        }
      }),
    );
    return { x: p.c.x + (m[1] + 0.5 - f[0].length / 2) * cel, y: p.c.y + (m[0] + 0.5 - f.length / 2) * cel, cx: p.c.x, cy: p.c.y, giro: p.giro };
  }
  /** Joga com o dedo ou com o mouse? Vale o último que tocou ou andou na tela: há notebook que tem os dois. */
  private comDedo = matchMedia('(pointer: coarse)').matches;
  private olhar(): Vista {
    const a = this.vistaAtual(),
      ob = this.g.obj,
      t = this.d.objeto.tam;
    return {
      e: this.e,
      d: this.d,
      dedo: this.comDedo,
      feitas: this.feitas,
      sel: this.sel,
      teclas: this.teclado.ligado,
      nomeDaVista: a?.v.nome ?? null,
      emCima: this.d.lupa.r * 0.95,
      pega: u => this.pega(u),
      centro: (k, l) => this.centro(k, l),
      marca: id => {
        const p = a && PONTOS[a.v.vista.img].pontos[id];
        return p ? { x: ob.x + (p[0] - 0.5) * t, y: ob.y + (p[1] - 1) * t } : null;
      },
      botao: s => {
        const r = document.querySelector(s)?.getBoundingClientRect();
        return r?.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
      },
    };
  }
  private guia(dt: number) {
    if (this.confirmaJa && this.g.inter.visible) return; // no escuro do começo, quem ensina é o interruptor
    const p = this.p,
      e = this.e,
      mudo = this.ocupado || this.pausado || !!this.arr?.moveu || this.lente.on || !!this.pousa || !!this.segura || temTela();
    this.parado += dt;
    const v = this.olhar();
    let passo: Passo | null = null;
    p.teclas = this.teclado.ligado;
    if (this.ensinaTeclas && !mudo) {
      this.ensinaTeclas = false;
      p.porque(PORQUE.teclas, 6000, true);
    }
    if (!mudo && !this.caladas) {
      if (e.fase === 'carrinho' && this.pl === undefined) this.pl = plano(e);
      passo = proximoPasso(v, this.pl ?? null);
      if (passo && v.teclas) passo = comTeclas(passo);
    }
    if (passo && passo.id !== this.passo.id) this.passo = { id: passo.id, t: 0 };
    else if (passo) this.passo.t += dt;
    if (passo?.escolhe && this.sel !== passo.escolhe) this.sel = passo.escolhe;
    if (passo?.id === 'comparar' && this.passo.t > 5) this.feitas.add('comparou');
    this.separaEtis();
    this.livraEtis();
    const mostra = passo && this.parado > (passo.depois ?? 0.7),
      apontado = passo?.gesto,
      conta = mudo || e.fase !== 'balcao' ? null : contaDaOferta(e);
    if (conta && (this.caladas || mostra)) conta.frase = ''; // uma frase por vez
    this.mostraGirar(mudo);
    const rConta = this.poeConta(conta);
    document.querySelector('.canto.lista')?.classList.toggle('pulsa', !!(mostra && passo!.acende));
    const importa: Ret[] = rConta ? Array<Ret>(6).fill(rConta) : [];
    const it = e.mesa ? this.pecaDoPedido() : null,
      mao = mostra && apontado?.r ? p.poeMao(apontado, this.naoTapar(rConta, it), this.letras()) : null,
      semMao = !!mao?.aperto && passo!.id === 'pede', // sem lugar para a mão, é o "+" que pisca
      alvo = semMao ? undefined : (mao?.gesto ?? apontado);
    for (const b of document.querySelectorAll('.preco button')) {
      const q = b.getBoundingClientRect();
      b.classList.toggle('pulsa', semMao && Math.abs(q.left - apontado!.r!.x) < 2 && Math.abs(q.top - apontado!.r!.y) < 2);
    }
    if (mao && !semMao) importa.push(...Array<Ret>(4).fill(mao.caixa));
    else if (alvo) importa.push(alvo.y > this.d.h - (this.d.modo === 'mesa' ? 84 : 66) ? { x: alvo.x - 30, y: alvo.y - 84, w: 68, h: 114 } : { x: alvo.x - 30, y: alvo.y - 30, w: 78, h: 100 }); // o alvo e a mão inteira, que perto do pé da tela aponta de cima
    if (alvo?.x2 != null) importa.push({ x: alvo.x2 - 30, y: alvo.y2! - 30, w: 60, h: 60 });
    if (it) importa.push(...Array<Ret>(12).fill(it));
    if (e.mesa?.item && this.d.modo === 'deitado') importa.push(...this.noBalcao(), ...this.noBalcao());
    if (e.fase === 'balcao') importa.push(...this.naEstante());
    if (this.pessoa) {
      const k = this.gente.cabeca; // mãos e ombros: só se não houver outro lugar
      importa.push(...Array<Ret>(6).fill({ x: k.x - k.w * 0.25, y: k.y + k.h * 0.8, w: k.w * 1.5, h: Math.max(0, this.d.objeto.base - k.y - k.h * 0.8) }));
    }
    // a frase nunca fica em cima de um botão: vale por dois
    if (mostra || p.explicando)
      for (const b of document.querySelectorAll('.acoes button,.canto,.preco,.recorte,.fala')) {
        const q = b.getBoundingClientRect(),
          r = { x: q.left, y: q.top, w: q.width, h: q.height };
        if (q.width) importa.push(...Array<Ret>(b.matches('.acoes button,.canto') ? 8 : 2).fill(r));
      }
    const frase = mostra ? passo!.frase : null,
      onde =
        e.fase === 'carrinho'
          ? p.lugarDaFrase(frase, this.dicaDoCarrinho(), [...importa, ...this.naEstante()], mostra || p.explicando ? this.naoTapar(null, null) : [])
          : p.lugarDaFrase(frase, this.d.dica.balcao, importa, mostra || p.explicando ? this.naoTapar(rConta, it) : []),
      sobrando = passo?.id === 'historia' && 'aperta' in onde && onde.aperta; // comentário que não ensina gesto: sem lugar livre, fica calado
    p.zulmira(sobrando ? null : frase, onde);
    p.dedo(mostra && alvo && !p.explicando ? alvo : null, this.parado - (passo?.depois ?? 0.7));
  }
  /** No carrinho, a frase fica no alto ou logo abaixo do botão de abrir e do aviso dele. */
  private dicaDoCarrinho(): Ret[] {
    const r = this.d.dica.carrinho,
      a = document.querySelector('.abrir')?.getBoundingClientRect();
    return a?.width ? [r, { ...r, y: a.bottom + 6 }] : [r];
  }
  /** O que a frase de Zulmira nunca deve tapar: rosto, relógio, a coisa e a etiqueta, carimbos, fichas, botões, recortes e fala. */
  private naoTapar(conta: Ret | null, pedido: Ret | null): Ret[] {
    const { objeto: o, etiqueta: q, relogio: R, carimbo, tamCarimbo: k, rotulo } = this.d,
      larg = Math.max(k, rotulo.larg),
      r: Ret[] = [{ x: R.x - R.r, y: R.y - R.r, w: R.r * 2, h: R.r * 2 }];
    if (conta) r.push(conta);
    if (pedido) r.push(pedido);
    if (this.pessoa) r.push(this.gente.cabeca);
    if (this.outro.c.visible) r.push(this.outro.cabeca);
    if (this.g.obj.visible) r.push({ x: o.x - o.tam / 2, y: o.base - o.tam, w: o.tam, h: o.tam }, { x: q.x - q.w / 2, y: q.y, w: q.w, h: q.h });
    if (this.e.mesa) for (const c of carimbo) r.push({ x: c.x - larg / 2, y: c.y - k * 0.5, w: larg, h: rotulo.y + 2 - c.y + k * 0.5 });
    if (this.e.fase === 'carrinho')
      for (const p of this.pecas.values()) {
        if (!p.c.visible || this.obj(p.uid)?.lugar) continue;
        const f = this.forma(p),
          k = this.d.estante.cel * p.c.scaleX;
        r.push({ x: p.c.x - (f[0].length * k) / 2, y: p.c.y - (f.length * k) / 2, w: f[0].length * k, h: f.length * k });
      }
    for (const b of document.querySelectorAll('.acoes button,.canto,.pular,.preco,.recorte,.caderno .rot,.fala,.abrir .placa,.abrir p,.girar button')) {
      const c = b.getBoundingClientRect();
      if (c.width) r.push({ x: c.left, y: c.top, w: c.width, h: c.height });
    }
    return r;
  }
  /** Onde estão escritos os nomes dos botões, dos recortes e dos carimbos, e os próprios botões: a mão em cima do vizinho aponta errado. */
  private letras(): Ret[] {
    const { carimbo: c, tamCarimbo: k, rotulo } = this.d,
      larg = Math.min(rotulo.larg, Math.abs(c[1].x - c[0].x)),
      r: Ret[] = this.e.mesa ? c.map(q => ({ x: q.x - larg / 2, y: q.y + k * 0.42, w: larg, h: rotulo.y - q.y - k * 0.42 })) : [],
      g = document.createRange();
    for (const b of document.querySelectorAll('.acoes button,.recorte,.caderno .rot,.preco')) {
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT),
        t = b.getBoundingClientRect();
      if (t.width && b.matches('button')) r.push({ x: t.left, y: t.top, w: t.width, h: t.height });
      while (w.nextNode()) {
        g.selectNodeContents(w.currentNode);
        const q = g.getBoundingClientRect();
        if (q.width) r.push({ x: q.left, y: q.top, w: q.width, h: q.height });
      }
    }
    return r;
  }
  /** O lugar, na estante, do que o cliente quer: nada pode tapar isso enquanto não vier ao balcão. */
  private pecaDoPedido(): Ret | null {
    const m = this.e.mesa!,
      o = this.e.estante.find(x => alvoCerto(m.visita, x));
    if (!o || m.trazido || m.item === o.uid || !this.pecas.get(o.uid)?.c.visible) return null;
    const p = this.pecas.get(o.uid)!,
      f = this.forma(p),
      k = this.d.estante.cel;
    return { x: p.c.x - (f[0].length * k) / 2, y: p.c.y - (f.length * k) / 2, w: f[0].length * k, h: f.length * k };
  }
  /** O que está à mostra na estante: papel nenhum deve cair em cima, se houver outro lugar. */
  private naEstante(): Ret[] {
    const k = this.d.estante.cel;
    return [...this.pecas.values()]
      .filter(p => p.c.visible && this.obj(p.uid)?.lugar)
      .map(p => {
        const f = this.forma(p);
        return { x: p.c.x - (f[0].length * k) / 2, y: p.c.y - (f.length * k) / 2, w: f[0].length * k, h: f.length * k };
      });
  }
  /** Deitado, o papel também pode ir sobre o balcão: conta em dobro o objeto, a etiqueta e os botões. */
  private noBalcao(): Ret[] {
    const { objeto: o, etiqueta: q } = this.d,
      r: Ret[] = [];
    if (this.g.obj.visible) r.push({ x: o.x - o.tam / 2, y: o.base - o.tam, w: o.tam, h: o.tam }, { x: q.x - q.w / 2, y: q.y, w: q.w, h: q.h });
    for (const b of document.querySelectorAll('.caderno .recorte,.acoes button')) {
      const c = b.getBoundingClientRect();
      if (c.width) r.push({ x: c.left, y: c.top, w: c.width, h: c.height });
    }
    return r.flatMap(x => [x, x]);
  }
  /** De que pedido as fichas estão recolhidas. */
  private recolhida = '';
  private altMini = new Map<string, number>();
  private poeConta(c: ReturnType<typeof contaDaOferta>): Ret | null {
    if (!c) {
      this.p.conta(null);
      return null;
    }
    const it = this.pecaDoPedido(),
      E = this.d.etiqueta,
      eti = this.g.eti.visible && this.d.modo === 'mesa' ? [{ x: E.x - E.w / 2, y: E.y, w: E.w, h: E.h }] : [],
      H = this.p.alturaConta,
      // mede com a altura que o papel tem de verdade, encostado no lado em que vai ficar
      lugares = this.d.modo === 'deitado' && H ? this.d.conta.map(q => (q.y > this.d.h * 0.4 ? { ...q, y: q.y + q.h - H, h: H } : { ...q, h: H })) : this.d.conta,
      pedido = it ? Array<Ret>(40).fill(it) : [], // nunca em cima do que a pessoa tem de pegar
      A = this.d.acoes,
      acoes = [...document.querySelectorAll('.acoes button')].map(b => b.getBoundingClientRect()).filter(c => c.width).map(c => ({ x: c.left, y: c.top, w: c.width, h: c.height })),
      // nem de Virar, Abrir ou Lanterna: sem eles não dá para conferir a coisa. O lugar fica guardado mesmo antes de eles aparecerem
      botoes = this.d.modo === 'deitado' ? [{ x: A.x, y: A.y, w: 120, h: 46 }, ...acoes].flatMap(r => Array<Ret>(40).fill(r)) : [],
      melhor = menosTapa(lugares, [...pedido, ...botoes, ...this.naEstante(), ...eti, ...(this.d.modo === 'deitado' ? this.noBalcao() : []), ...(consulta(this.e) && !this.d.listaFora ? Array<Ret>(20).fill(this.d.lista) : [])]);
    const r = this.d.conta[lugares.indexOf(melhor)],
      obj = it && this.e.estante.find(x => alvoCerto(this.e.mesa!.visita, x)),
      quem = obj && it ? [this.e.noite, this.e.vez, obj.uid, Math.round(it.x), Math.round(it.y), this.d.w, this.d.t].join() : '';
    if (!it || this.recolhida !== quem) {
      this.recolhida = '';
      const papel = this.p.conta(c, r),
        tapa = (q: Ret) => Math.max(0, Math.min(q.x + q.w, papel.x + papel.w) - Math.max(q.x, papel.x)) * Math.max(0, Math.min(q.y + q.h, papel.y + papel.h) - Math.max(q.y, papel.y));
      if (!it || tapa(it) <= it.w * it.h * 0.25) return papel;
      this.recolhida = quem;
    }
    // não há lugar que livre o objeto pedido: as fichas esperam ele chegar ao balcão, e só uma linha fica
    const O = OBJETOS[obj!.tipo],
      texto = `Põe ${O.artigo} ${O.nome} no balcão para ver o que muda.`,
      cantos = [...this.d.conta, ...(this.d.modo === 'retrato' ? this.d.dica.balcao : [])].flatMap(q => {
        const k = [texto, q.w, this.d.t].join(),
          h = this.altMini.get(k) ?? this.p.contaMini(texto, q);
        this.altMini.set(k, h);
        return [{ ...q, y: q.y + q.h - h, h }, { ...q, h }]; // empate: a de baixo, longe das mãos
      }),
      cabos = this.d.carimbo.flatMap(c => Array<Ret>(20).fill({ x: c.x - this.d.tamCarimbo * 0.5, y: c.y - this.d.tamCarimbo * 0.55, w: this.d.tamCarimbo, h: this.d.tamCarimbo * 1.3 })),
      m = menosTapa(cantos, [...pedido, ...cabos, ...acoes.flatMap(r => Array<Ret>(20).fill(r)), ...(document.querySelector('.pular')?.checkVisibility() ? Array<Ret>(20).fill(this.d.pular) : []), ...this.naEstante(), ...(consulta(this.e) ? Array<Ret>(20).fill(this.d.lista) : [])]);
    this.p.contaMini(texto, m);
    return m;
  }
  private mostraGirar(mudo: boolean) {
    const p = this.sel && !mudo && this.e.fase === 'carrinho' ? this.pecas.get(this.sel) : null,
      g = this.g.selo;
    g.clear();
    if (!p) {
      this.p.girar(null);
      return;
    }
    const f = this.forma(p),
      k = this.d.estante.cel * p.c.scale,
      x = p.c.x - (f[0].length * k) / 2,
      y = p.c.y - (f.length * k) / 2;
    f.forEach((l, i) =>
      [...l].forEach((v, j) => {
        if (v !== '1') return;
        const q = (a: number, b: number) => f[i + a]?.[j + b] === '1',
          X = x + j * k,
          Y = y + i * k;
        g.lineStyle(4, 0xffe08a, 0.75 + 0.25 * Math.sin(this.time.now / 180));
        if (!q(-1, 0)) g.lineBetween(X, Y, X + k, Y);
        if (!q(1, 0)) g.lineBetween(X, Y + k, X + k, Y + k);
        if (!q(0, -1)) g.lineBetween(X, Y, X, Y + k);
        if (!q(0, 1)) g.lineBetween(X + k, Y, X + k, Y + k);
      }),
    );
    const vizinhas = [...this.pecas.values()].filter(v => v !== p && !this.obj(v.uid)?.lugar).map(v => v.c.getBounds()).map(b => ({ x: b.x, y: b.y, w: b.width, h: b.height }));
    this.p.girar({ x, y, w: f[0].length * k, h: f.length * k }, () => this.girarPeca(p), vizinhas);
  }

  // ================================================================ vida da cena
  private tremer(k: number) {
    if (!this.p.ops.calmo) this.cameras.main.shake(110, k * 0.0009);
  }
  /** O trem passa atrás da cena; ninguém espera por ele. */
  private passaTrem() {
    const g = this.g,
      d = this.d,
      t = g.trem;
    if (t.visible) return;
    som.trem();
    if (this.p.ops.calmo) return this.p.legenda('O trem passa'); // menos movimento: ouve-se, ou lê-se, sem nada cruzar a tela
    this.andaTrem(0);
    this.tweens.add({
      targets: g.varre,
      alpha: { from: 0, to: 0.26 },
      duration: 900,
      yoyo: true,
      repeat: 2,
      onUpdate: () => g.varre.setPosition(d.w - ((this.time.now / 3) % (d.w * 1.3)), d.objeto.base).setDisplaySize(d.w * 0.8, 200),
    });
  }
  /** Leva o trem do ponto `de` (0 a 1) até sair da tela. */
  private andaTrem(de: number) {
    const d = this.d,
      t = this.g.trem,
      larg = 4090 * t.scaleX,
      x0 = d.w + 40,
      y0 = d.trem.y + d.w * 0.02,
      poe = (k: number) => t.setData('t', k).setPosition(x0 + (-larg - 40 - x0) * k, y0 + (d.trem.y - larg * 0.035 - y0) * k + (!this.p.ops.calmo && Math.random() < 0.05 ? Math.random() - 0.5 : 0));
    poe(de).setVisible(true);
    this.viagem?.remove();
    this.viagem = this.tweens.addCounter({ from: de, to: 1, duration: 6200 * (1 - de), onUpdate: w => poe(w.getValue() ?? 1), onComplete: () => t.setVisible(false) });
  }
  private viagem?: Phaser.Tweens.Tween;
  /** De tempos em tempos o céu clareia e o vulto aparece recortado. */
  private tempestade(dt: number) {
    const g = this.g;
    if (g.lant.alpha > 0.5 && !this.tweens.isTweening(g.lant)) g.lant.setAlpha(0.57 + (this.p.ops.calmo ? 0 : (Math.random() - 0.5) * 0.09));
    if ((this.raio -= dt) > 0) return;
    this.raio = 11 + Math.random() * 14;
    this.time.delayedCall(500, () => som.trovao());
    if (this.p.ops.calmo || !this.p.ops.som) this.p.legenda('Trovão');
    if (this.p.ops.calmo) return; // sem clarão para quem pediu calma
    this.tweens.add({ targets: g.treva, alpha: 0.28, duration: 70, yoyo: true, hold: 60, repeat: 1, onComplete: () => this.apagada && g.treva.setAlpha(0.66) });
  }
  private animaArrasto(dt: number) {
    const a = this.arr;
    if (!a?.moveu) return;
    const q = this.alvoArrasto(),
      c = a.p.c,
      k = 1 - Math.pow(0.00002, dt),
      ax = c.x;
    c.x += (q.x - c.x) * k;
    c.y += (q.y - c.y) * k;
    a.vx += ((c.x - ax) / Math.max(dt, 0.001) - a.vx) * 0.2;
    const peso = OBJETOS[a.p.tipo].forma.join('').replaceAll('0', '').length;
    if (!this.p.ops.calmo) c.setAngle(Phaser.Math.Clamp(a.vx * 0.01 * (1 + peso * 0.1), -11, 11));
    a.p.sombra.setPosition(this.d.estante.cel * 0.17, this.d.estante.cel * 0.26);
    this.realce();
  }
  update(tempo: number, delta: number) {
    const dt = Math.min(0.05, delta / 1000),
      g = this.g,
      s = tempo / 1000,
      calmo = this.p.ops.calmo;
    this.luz += (Math.random() - 0.5) * 0.08;
    this.luz *= 0.92;
    if (calmo) this.luz = 0;
    if (this.apagada) g.lamp.setAlpha(0.06);
    else g.lamp.setAlpha(0.4 + (calmo ? 0 : 0.035 * Math.sin(s * 2.1)) + this.luz * 0.35);
    g.poca.setAlpha(0.13 + this.luz * 0.1);
    if (g.placa.visible) g.placa.setAlpha(g.placa.alpha + ((this.p.falando ? 0 : 1) - g.placa.alpha) * Math.min(1, dt * 9)); // pedaço de placa atrás do balão confunde
    this.gente.update(s, dt, calmo);
    this.outro.update(s + 1.7, dt, calmo);
    if (this.apagada && this.jogando) this.tempestade(dt);
    this.proxTrem -= dt;
    if (this.proxTrem < 0) {
      this.proxTrem = 48 + Math.random() * 30;
      if (!this.jogando || !this.p.falando) this.passaTrem();
    }
    this.animaArrasto(dt);
    if (this.jogando && this.e) {
      this.animaCarimbos();
      this.olhaLupa();
      this.guia(Math.min(0.25, delta / 1000));
    }
    if (tempo > this.prox) {
      this.prox = tempo + 180;
      this.teclado.atualiza();
    }
  }

  // ================================================================ leitura para os testes de tela
  /** Um lugar para cada peça do carrinho; com `so`, só para aquela, do jeito que a estante está. */
  solucao(so?: string) {
    if (!so) {
      const p = plano(this.e);
      return p && !p.muda ? p.sol : null;
    }
    const o = this.obj(so),
      l = o && lugares(naGrade(this.e), so, OBJETOS[o.tipo].forma)[0];
    return l ? { [so]: l } : null;
  }
  testaGuardar(uid: string, lugar: Lugar) {
    agir(this.e, { t: 'guardar', uid, lugar });
    for (const p of this.pecas.values()) this.assentar(p);
    this.sincronizar();
  }
  imagens(o: Objeto) {
    return vistas(o).map(v => v.vista.img);
  }
  caixaDe(img: string) {
    return PONTOS[img].caixa;
  }
  formas() {
    return Object.fromEntries(Object.entries(OBJETOS).map(([k, o]) => [k, o.forma]));
  }
  marcasNaTela() {
    const a = this.vistaAtual();
    if (!a) return [];
    const ob = this.g.obj,
      t = this.d.objeto.tam,
      nome: Record<string, string> = { frente: a.v.nome === 'aberto' ? 'Fechar' : 'Frente', verso: 'Virar', aberto: 'Abrir' };
    return a.vs.flatMap(v =>
      Object.keys(v.vista.marcas)
        .filter(id => PONTOS[v.vista.img]?.pontos[id])
        .map(id => {
          const p = PONTOS[v.vista.img].pontos[id];
          return {
            id,
            nesta: v.nome === a.v.nome,
            botao: nome[v.nome],
            x: ob.x + (p[0] - 0.5) * t,
            y: ob.y + (p[1] - 1) * t,
            achada: a.o.marcas.includes(id),
          };
        }),
    );
  }
}

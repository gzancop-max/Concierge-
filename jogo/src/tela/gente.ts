// Quem está do outro lado do balcão: corpo, cabeça com quatro expressões, piscar, falar e respirar.
import Phaser from 'phaser';
import arte from '../dados/pessoas-arte.json';
import maos from '../dados/maos-arte.json';
import { PESSOAS, type Expr } from '../dados/pessoas.ts';
type Arte = Record<string, { piv: number[]; q: Record<string, number[]> }>; // q: [x, y, w, h na folha, x, y no quadro]
const A = arte as unknown as Arte;
const M = maos as unknown as Record<string, Record<Pose, number[]>>; // [x, y, w, h, âncora x, âncora y]
export type Pose = 'repouso' | 'aberta' | 'aponta';
const L = 880,
  H = 1120;
const PEITO = 880; // altura do peito no quadro da pessoa (o queixo fica perto de 740)
/** Profundidade das mãos no tampo e atrás do balcão, e quanto elas encurtam ao recuar. */
const NAFRENTE = 7.6,
  ATRAS = 6.9,
  CURTA = 0.24;
export class Gente {
  c: Phaser.GameObjects.Container;
  cab: Phaser.GameObjects.Container;
  cara: Expr = 'neutro';
  base: Expr = 'neutro';
  private corpo: Phaser.GameObjects.Image;
  private rosto: Phaser.GameObjects.Image;
  private olhos: Phaser.GameObjects.Image;
  private boca: Phaser.GameObjects.Image;
  /** As mãos ficam presas ao balcão, não ao corpo que respira. */
  maos: Phaser.GameObjects.Image;
  private voltaMao = 0;
  private subindo = false; // as mãos ainda não apareceram: a pose pode mudar sem ninguém ver
  /** a pose pedida, que pode ainda estar a caminho */ private quer: Pose = 'repouso';
  /** pousadas no balcão (ou pousando): girar o aparelho não pode fazê-las sumir */ private postas = false;
  private quina = 0;
  /** a pose que está desenhada */ private tem: Pose = 'repouso';
  /** menos movimento */ calmo = false;
  private vulto: Phaser.GameObjects.Image;
  q = '';
  private piv = [0, 0];
  private pisca = 2;
  private volta = 0;
  private boa = 0;
  private cena: Phaser.Scene;
  private troca = 0;
  constructor(cena: Phaser.Scene, z = 4) {
    this.cena = cena;
    const im = () => cena.add.image(0, 0, 'brilho').setOrigin(0);
    this.corpo = im();
    this.rosto = im();
    this.boca = im().setVisible(false);
    this.olhos = im().setVisible(false);
    this.cab = cena.add.container(0, 0, [this.rosto, this.boca, this.olhos]);
    this.vulto = im().setOrigin(0.5, 1).setVisible(false);
    this.c = cena.add.container(0, 0, [this.corpo, this.cab, this.vulto]).setDepth(z).setVisible(false);
    this.maos = cena.add.image(0, 0, 'brilho').setDepth(NAFRENTE).setVisible(false).setAlpha(0);
  }
  private poe(im: Phaser.GameObjects.Image, k: string, ox: number, oy: number) {
    const f = A[this.q].q[k];
    im.setTexture('pes_' + this.q, k).setPosition(f[4] - ox, f[5] - oy);
  }
  /** Onde começa o chapéu no quadro da pessoa. */
  private alto(q: string) {
    return Math.min(...(['neutro', 'simpatico', 'desconfiado', 'contrariado'] as Expr[]).map(x => A[q].q[x][5]));
  }
  /** A caixa do rosto e do chapéu na tela, para ninguém pôr nada por cima. */
  get cabeca() {
    const k = this.c.scaleX,
      r = this.rosto;
    return { x: this.c.x + (this.piv[0] - L / 2 + r.x) * k, y: this.c.y + (this.piv[1] - H + r.y) * k, w: r.width * k, h: r.height * k };
  }
  /** Escala e altura de alguém num lugar da cena. */
  medir(q: string, topo: number, peito: number) {
    const alto = this.alto(q) < 90 ? 90 : 150,
      k = (((peito - topo) / (PEITO - alto)) * PESSOAS[q].altura) / 1.03;
    return { k, y: peito + (H - PEITO) * k };
  }
  /** Do chapéu (topo) ao peito, na linha em que o balcão corta (peito). Quem usa pluma alta encolhe só um pouco. */
  vestir(q: string, x: number, topo: number, peito: number, quina = peito) {
    if (this.q !== q) {
      this.q = q;
      const t = this.cena.textures.get('pes_' + q);
      for (const [k, f] of Object.entries(A[q].q)) if (!t.has(k)) t.add(k, 0, f[0], f[1], f[2], f[3]);
      this.piv = A[q].piv;
      this.poe(this.corpo, 'corpo', L / 2, H);
      this.humor(PESSOAS[q].humor);
      this.ja(this.base);
    }
    const { k, y } = this.medir(q, topo, peito);
    this.c.setScale(k).setPosition(x, y);
    this.repousa(0);
    this.quina = quina;
    this.subindo = false;
    this.cena.tweens.killTweensOf(this.maos);
    this.maos.setPosition(x, quina).setScale(k).setDepth(NAFRENTE);
    this.maos.setAlpha(this.postas ? 1 : 0);
    this.poeMao(this.quer);
  }
  /** As mãos escorregam para trás até sair do tampo e descem escondidas pelo balcão. */
  private recua(ms: number, fim: () => void) {
    this.subindo = false;
    const m = this.maos,
      T = this.cena.tweens,
      k = this.c.scaleX,
      f = M[this.q]?.[this.tem];
    T.killTweensOf(m);
    if (!f || !m.visible) return fim();
    const desce = () => {
      m.setDepth(ATRAS);
      T.add({ targets: m, y: this.quina + f[5] * k * CURTA + 4, duration: ms * 0.7, onComplete: fim });
    };
    if (m.depth === ATRAS) return desce();
    // encolhem na direção da quina, sem subir: os dedos recuam pelo tampo até ela
    T.add({ targets: m, scaleY: k * CURTA, duration: ms, ease: 'Sine.in', onComplete: desce });
  }
  /** O contrário: sobem de trás do balcão e pousam no tampo. */
  private avanca(ms: number, espera = 0) {
    this.subindo = false;
    this.poeMao(this.quer);
    const m = this.maos,
      T = this.cena.tweens,
      k = this.c.scaleX,
      f = M[this.q]?.[this.tem];
    if (!f) return;
    m.setDepth(ATRAS)
      .setAlpha(1)
      .setScale(k, k * CURTA)
      .setPosition(this.c.x, this.quina + f[5] * k * CURTA + 4);
    this.subindo = espera > 0;
    T.add({
      targets: m,
      y: this.quina,
      delay: espera,
      duration: ms * 0.7,
      onComplete: () => {
        this.subindo = false;
        m.setDepth(NAFRENTE);
        T.add({ targets: m, scaleY: k, duration: ms, ease: 'Sine.out' });
      },
    });
  }
  /** Troca a pose das mãos com elas fora de vista. Nunca há duas nem meia mão, nem pose que muda de um quadro para o outro. */
  mao(p: Pose, ms = 0) {
    this.voltaMao = ms / 1000;
    if (p === this.quer) return;
    this.quer = p;
    const m = this.maos;
    if (!this.postas || !m.visible) return this.poeMao(p);
    if (this.subindo) return (this.cena.tweens.killTweensOf(m), this.avanca(120));
    if (this.calmo) return this.esmaece(() => this.poeMao(this.quer));
    this.recua(95, () => this.avanca(120));
  }
  private esmaece(no: () => void) {
    const m = this.maos,
      T = this.cena.tweens;
    T.killTweensOf(m);
    T.add({ targets: m, alpha: 0, duration: 120, onComplete: () => (no(), T.add({ targets: m, alpha: 1, duration: 160 })) });
  }
  /** No escuro só se vê um vulto, igual para todo mundo: nem chapéu, nem mãos. */
  sombra(v: boolean) {
    if (v) this.vulto.setTexture('vulto').setPosition(0, 0).setDisplaySize(L, H);
    this.vulto.setVisible(v);
    this.corpo.setVisible(!v);
    this.cab.setVisible(!v);
    if (v) this.maos.setVisible(false);
  }
  private poeMao(p: Pose) {
    const k = 'mao_' + this.q;
    if (this.vulto.visible || !M[this.q] || !this.cena.textures.exists(k)) {
      this.maos.setVisible(false);
      return;
    }
    const t = this.cena.textures.get(k),
      f = M[this.q][p];
    this.tem = p;
    if (!t.has(p)) t.add(p, 0, f[0], f[1], f[2], f[3]);
    this.maos.setTexture(k, p).setOrigin(f[4] / f[2], f[5] / f[3]);
  }
  /** As mãos sobem de trás do balcão e pousam quando o corpo chega; na saída, voltam para trás dele. */
  poeMaos(v: boolean, ms = 130) {
    const T = this.cena.tweens,
      m = this.maos;
    this.postas = v;
    if (v) {
      T.killTweensOf(m);
      this.voltaMao = 0;
      this.quer = 'repouso';
      this.poeMao('repouso');
      m.setVisible(!this.vulto.visible && this.cena.textures.exists('mao_' + this.q));
      if (!this.calmo) return this.avanca(ms, 260); // espera a primeira fala dizer a pose
      m.setPosition(this.c.x, this.quina).setScale(this.c.scaleX).setDepth(NAFRENTE).setAlpha(0);
      T.add({ targets: m, alpha: 1, duration: 200 });
    } else if (this.calmo) {
      T.killTweensOf(m);
      T.add({ targets: m, alpha: 0, duration: 200 });
    } else this.recua(ms * 0.8, () => m.setAlpha(0));
  }
  /** Escurece quem está atrás, esperando a vez. */
  cor(c: number) {
    for (const i of [this.corpo, this.rosto, this.olhos, this.boca, this.maos]) i.setTint(c);
  }
  /** Rosto a que a pessoa volta quando a reação passa. */
  humor(x: Expr) {
    this.base = x;
  }
  private ja(x: Expr) {
    this.cara = x;
    this.poe(this.rosto, x, this.piv[0], this.piv[1]);
    this.poe(this.olhos, x + '_pisca', this.piv[0], this.piv[1]);
    this.poe(this.boca, x + '_fala', this.piv[0], this.piv[1]);
  }
  /** Troca de expressão escondida numa piscada. Com `ms`, volta sozinha ao humor. */
  expr(x: Expr, ms = 0) {
    this.volta = ms / 1000;
    if (x === this.cara || !this.q) return;
    const n = ++this.troca;
    this.olhos.setVisible(true);
    this.cena.time.delayedCall(60, () => {
      if (n !== this.troca) return;
      this.ja(x);
      this.cena.time.delayedCall(80, () => {
        if (n === this.troca) this.olhos.setVisible(false);
      });
    });
    this.pisca = 2.4 + Math.random() * 3;
  }
  silaba() {
    this.boa = 0.15;
    this.boca.setVisible(!this.boca.visible || Math.random() < 0.25);
  }
  cala() {
    this.boa = 0;
    this.boca.setVisible(false);
  }
  private repousa(s: number) {
    this.cab.setPosition(this.piv[0] - L / 2, this.piv[1] - H - 5 * Math.sin(s * 1.7)).setAngle(1.1 * Math.sin(s * 0.73));
  }
  update(s: number, dt: number, calmo: boolean) {
    this.calmo = calmo;
    if (!this.c.visible || !this.q) return;
    if (this.boa > 0 && (this.boa -= dt) <= 0) this.cala();
    if (this.voltaMao > 0 && (this.voltaMao -= dt) <= 0) this.mao('repouso');
    if (this.volta > 0 && !this.boa && (this.volta -= dt) <= 0) this.expr(this.base);
    if ((this.pisca -= dt) <= 0) {
      const n = ++this.troca;
      this.olhos.setVisible(true);
      this.cena.time.delayedCall(115, () => {
        if (n === this.troca) this.olhos.setVisible(false);
      });
      this.pisca = Math.random() < 0.16 ? 0.28 : 2.2 + Math.random() * 3.6;
    }
    if (calmo) return;
    const r = Math.sin(s * 1.7),
      f = A[this.q].q.corpo;
    this.corpo.setScale(1 + 0.003 * r, 1 + 0.007 * r).setPosition(f[4] - L / 2 - f[2] * 0.0015 * r, f[5] - H - f[3] * 0.007 * r);
    if (!this.cena.tweens.isTweening(this.cab)) this.repousa(s);
  }
}

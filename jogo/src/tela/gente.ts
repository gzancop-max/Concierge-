// Quem está do outro lado do balcão: corpo, cabeça com quatro expressões, piscar, falar e respirar.
import Phaser from 'phaser';
import arte from '../dados/pessoas-arte.json';
import { PESSOAS, type Expr } from '../dados/pessoas.ts';
type Arte = Record<string, { piv: number[]; q: Record<string, number[]> }>; // q: [x, y, w, h na folha, x, y no quadro]
const A = arte as unknown as Arte;
const L = 880,
  H = 1120;
const PEITO = 880; // altura do peito no quadro da pessoa (o queixo fica perto de 740)
export class Gente {
  c: Phaser.GameObjects.Container;
  cab: Phaser.GameObjects.Container;
  cara: Expr = 'neutro';
  base: Expr = 'neutro';
  private corpo: Phaser.GameObjects.Image;
  private rosto: Phaser.GameObjects.Image;
  private olhos: Phaser.GameObjects.Image;
  private boca: Phaser.GameObjects.Image;
  private q = '';
  private piv = [0, 0];
  private pisca = 2;
  private volta = 0;
  private boa = 0;
  private cena: Phaser.Scene;
  private troca = 0;
  constructor(cena: Phaser.Scene) {
    this.cena = cena;
    const im = () => cena.add.image(0, 0, 'brilho').setOrigin(0);
    this.corpo = im();
    this.rosto = im();
    this.boca = im().setVisible(false);
    this.olhos = im().setVisible(false);
    this.cab = cena.add.container(0, 0, [this.rosto, this.boca, this.olhos]);
    this.c = cena.add.container(0, 0, [this.corpo, this.cab]).setDepth(4).setVisible(false);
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
  /** Do chapéu (topo) ao peito, na linha em que o balcão corta (peito). Quem usa pluma alta encolhe só um pouco. */
  vestir(q: string, x: number, topo: number, peito: number) {
    if (this.q !== q) {
      this.q = q;
      const t = this.cena.textures.get('pes_' + q);
      for (const [k, f] of Object.entries(A[q].q)) if (!t.has(k)) t.add(k, 0, f[0], f[1], f[2], f[3]);
      this.piv = A[q].piv;
      this.poe(this.corpo, 'corpo', L / 2, H);
      this.humor(PESSOAS[q].humor);
      this.ja(this.base);
    }
    const alto = this.alto(q) < 90 ? 90 : 150,
      k = (((peito - topo) / (PEITO - alto)) * PESSOAS[q].altura) / 1.03;
    this.c.setScale(k).setPosition(x, peito + (H - PEITO) * k);
    this.repousa(0);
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
    if (!this.c.visible || !this.q) return;
    if (this.boa > 0 && (this.boa -= dt) <= 0) this.cala();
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

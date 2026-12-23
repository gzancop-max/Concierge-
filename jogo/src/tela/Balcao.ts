import Phaser from 'phaser';
import { agir, novaCampanha, objeto, vistas, marcasDe, naGrade, rotulosDe, podeSim, vencido, alvoCerto, textoPrazo, falta, encaixar, ZULMIRA, type Estado, type Acao, type Evento, type Objeto } from '../regras/jogo.ts';
import { OBJETOS } from '../dados/objetos.ts';
import { PESSOAS, type Expr } from '../dados/pessoas.ts';
import { Gente } from './gente.ts';
import { ECO } from '../dados/economia.ts';
import { ROTEIROS, FISCAL } from '../dados/falas.ts';
import { cabe, casas, girar, BLOQUEADAS, COLS, LINS, type Lugar } from '../regras/estante.ts';
import { dispor, type Disp } from './disposicao.ts';
import { Papel, PONTOS, vencidoTxt, espera } from './papel.ts';
import { som } from './som.ts';
import { salvar } from './salvar.ts';
import { dpr } from './dpr.ts';

type Img = Phaser.GameObjects.Image; type Txt = Phaser.GameObjects.Text;
interface Peca { uid: string; tipo: string; c: Phaser.GameObjects.Container; img: Img; sombra: Img; eti: Phaser.GameObjects.Container; etxt: Txt; giro: number }
const ZOOM = 2.5;
export class Balcao extends Phaser.Scene {
  e!: Estado; d!: Disp; p!: Papel; ocupado = true; jogando = false;
  private g: Record<string, any> = {}; private pecas = new Map<string, Peca>(); private vista = 0; private preco = 0; private ultimaPista = '';
  private arr: { p: Peca; dx: number; dy: number; x0: number; y0: number; moveu: boolean; vx: number; toque: boolean; orig: { l: Lugar | null } } | null = null;
  private lente = { on: false, x: 0, y: 0, t: 0, alvo: '' }; private segura: { i: number; t: number; ini: number } | null = null; private parado = 0; private semDicas = false; private pessoa: string | null = null; private feitas = new Set<string>(); private proxTrem = 9; private luz = 0; private pausado = false;
  private gente!: Gente; private sol: ReturnType<Balcao['solucao']> | undefined;
  constructor() { super('balcao'); }

  // ================================================================ carga
  preload() {
    const c = document.createElement('div'); c.className = 'carrega'; c.innerHTML = '<div>O trem está chegando<i></i></div>'; document.getElementById('papel')!.appendChild(c);
    this.load.on('progress', (v: number) => (c.querySelector('i') as HTMLElement).style.setProperty('--v', v * 100 + '%')); this.load.once('complete', () => { c.style.opacity = '0'; setTimeout(() => c.remove(), 600); });
    const I = (n: string) => this.load.image(n, `./arte/${n}.webp`); const pre = dispor(innerWidth, innerHeight).sala.pre;
    for (const n of ['fundo', 'plat', 'parede', 'balcao']) I(`sala${pre}_${n}`);
    ['trem', 'estante', 'carrinho', 'carimbo', 'lupa', 'etiqueta', 'moeda', 'interruptor'].forEach(I); Object.keys(OBJETOS).forEach(t => I('est_' + t));
    for (const n of ['dalva', 'otacilio', 'teodoro', 'iris']) I('pes_' + n);
  }
  private carrega(nomes: string[]): Promise<void> { const n = [...new Set(nomes)].filter(x => !this.textures.exists(x)); if (!n.length) return Promise.resolve(); return new Promise(r => { n.forEach(x => this.load.image(x, `./arte/${x}.webp`)); this.load.once('complete', () => r()); this.load.start(); }); }
  private texturasDaNoite() { const e = this.e; const o = [...e.estante, ...e.carrinho].flatMap(x => vistas(x).map(v => v.vista.img)); const p = e.fila.map(v => 'pes_' + v.pessoa); return this.carrega([...o, ...p, 'pes_anselmo']); }

  // ================================================================ montagem
  create() {
    this.gerarTexturas(); this.p = new Papel(); this.d = dispor(innerWidth, innerHeight); this.p.dispor(this.d); this.cameras.main.setOrigin(0, 0).setZoom(dpr);
    const pre = this.d.sala.pre, a = this.add; const im = (k: string, z: number) => a.image(0, 0, k).setDepth(z);
    const g = this.g; g.fundo = im(`sala${pre}_fundo`, 0).setOrigin(0); g.trem = a.container(0, 0, [a.image(0, 0, 'trem').setOrigin(0, 1).setDisplaySize(2048, 366), a.image(2040, 0, 'trem').setOrigin(0, 1).setDisplaySize(2048, 366)]).setDepth(1).setVisible(false);
    g.chuva = a.particles(0, 0, 'gota', { x: { min: 0, max: 100 }, y: -20, lifespan: 700, speedY: { min: 620, max: 800 }, speedX: -90, alpha: { min: .10, max: .30 }, scaleY: { min: .7, max: 1.4 }, quantity: 2, frequency: 22, rotate: 6 }).setDepth(2);
    g.plat = im(`sala${pre}_plat`, 3).setOrigin(0); g.poca = a.image(0, 0, 'brilho').setDepth(3.1).setBlendMode('ADD').setTint(0xffa54a).setAlpha(.10); g.pont = a.graphics().setDepth(3.2);
    g.vapor = a.particles(0, 0, 'fumaca', { lifespan: 5200, speedY: { min: -22, max: -8 }, speedX: { min: 5, max: 20 }, scale: { start: .4, end: 2 }, alpha: { onEmit: () => 0, onUpdate: (_p: any, _k: string, t: number) => .10 * Math.sin(t * Math.PI) }, frequency: 420, tint: 0xbfe0dc }).setDepth(3.4);
    this.gente = new Gente(this); g.gente = this.gente.c; g.cab = this.gente.cab; this.p.aoVoz = q => { if (q === this.pessoa) this.gente.silaba(); };
    g.parede = im(`sala${pre}_parede`, 5).setOrigin(0); g.lamp = a.image(0, 0, 'brilho').setDepth(6).setBlendMode('ADD').setTint(0xffa448).setAlpha(.5);
    g.madeira = a.rectangle(0, 0, 10, 10, 0x140805).setOrigin(0).setDepth(6.5); g.balcao = im(`sala${pre}_balcao`, 7).setOrigin(0); g.varre = a.image(0, 0, 'brilho').setDepth(7.5).setBlendMode('ADD').setTint(0xffc27a).setAlpha(0);
    g.estante = im('estante', 8).setOrigin(0); g.casas = a.graphics().setDepth(8.5); g.carrinho = im('carrinho', 9.5).setVisible(false);
    g.sobj = im('sombra', 11).setAlpha(0); g.obj = im('est_mala', 12).setVisible(false).setOrigin(.5, 1); g.eti = a.container(0, 0).setDepth(13).setVisible(false);
    g.etiI = a.image(0, 0, 'etiqueta').setOrigin(.5, .02); const T = (x: number, y: number, f: string, s: number, c = '#2a1a10', w = 0): Txt => a.text(x, y, '', { fontFamily: f, fontSize: s, color: c, align: 'center', wordWrap: w ? { width: w } : undefined }).setOrigin(.5, 0).setResolution(dpr * 1.2);
    g.et1 = T(0, 0, '"Alfa Slab One"', 20, '#7a1717'); g.et2 = T(0, 0, 'Alegreya', 15); g.et3 = T(0, 0, 'Caveat', 19, '#1b3550'); g.tinta = T(0, 0, '"Alfa Slab One"', 22, '#9c1f14').setOrigin(.5).setAngle(-14).setAlpha(0); g.eti.add([g.etiI, g.et1, g.et2, g.et3, g.tinta]);
    g.car = [0, 1].map(i => { const s = im('sombra', 13.8).setAlpha(.55), c = im('carimbo', 14).setOrigin(.5, .92), t = T(0, 0, '"Alfa Slab One"', 15, i ? '#ffd9b0' : '#ffe9b0').setDepth(29).setStroke('#1a0a05', 5); return { s, c, t }; }); g.anel = a.graphics().setDepth(16);
    g.lbg = a.circle(0, 0, 10, 0x0d2f31).setDepth(17).setVisible(false); g.limg = im('est_mala', 17.1).setOrigin(.5, 1).setVisible(false); g.lmask = this.make.graphics(); g.limg.enableFilters(); g.limg.filters.external.addMask(g.lmask); g.lupa = im('lupa', 18).setOrigin(.3765, .347);
    g.dedo = a.image(0, 0, 'aro').setDepth(25).setVisible(false).setBlendMode('ADD'); g.moedas = a.particles(0, 0, 'moeda', { speed: { min: 120, max: 300 }, angle: { min: 230, max: 310 }, gravityY: 900, lifespan: 800, scale: { min: .13, max: .24 }, rotate: { start: 0, end: 540 }, emitting: false }).setDepth(26); g.po = a.particles(0, 0, 'fumaca', { speed: { min: 20, max: 70 }, lifespan: 500, scale: { start: .12, end: .5 }, alpha: { start: .3, end: 0 }, tint: 0xd8c39a, emitting: false }).setDepth(10.5);
    g.vinheta = im('vinheta', 28).setOrigin(0); g.breu = a.rectangle(0, 0, 10, 10, 0x020608).setOrigin(0).setDepth(30).setAlpha(.80); g.inter = im('interruptor', 31).setVisible(false).setInteractive({ useHandCursor: true }); g.claro = a.image(0, 0, 'brilho').setDepth(30.5).setBlendMode('ADD').setTint(0xffb050).setVisible(false);
    this.tweens.add({ targets: g.eti, angle: { from: -2.2, to: 2.2 }, duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.scale.on('resize', () => this.arrumar()); this.arrumar(true);
    const inp = this.input; inp.on('pointerdown', this.desce, this); inp.on('pointermove', this.move, this); inp.on('pointerup', this.sobe, this); inp.on('pointerupoutside', this.sobe, this); inp.on('wheel', () => this.giraArrasto()); inp.keyboard?.on('keydown-R', () => this.giraArrasto()); inp.keyboard?.on('keydown-ESC', () => this.pausar());
    this.p.aoPausar = () => this.pausar(); this.p.aoPular = () => { this.semDicas = true; this.p.dica(null); this.g.dedo.setVisible(false); };
    addEventListener('visibilitychange', () => { if (som.ctx) document.hidden ? som.ctx.suspend() : som.ctx.resume(); });
    this.menu();
  }
  private gerarTexturas() {
    const cv = (k: string, w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const t = this.textures.createCanvas(k, w, h)!; f(t.context); t.refresh(); };
    const rad = (c: CanvasRenderingContext2D, r: number, ps: [number, string][]) => { const g = c.createRadialGradient(r, r, 0, r, r, r); ps.forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); };
    cv('brilho', 256, 256, c => rad(c, 128, [[0, 'rgba(255,255,255,.9)'], [.25, 'rgba(255,255,255,.38)'], [.6, 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]));
    cv('sombra', 256, 256, c => rad(c, 128, [[0, 'rgba(0,0,0,.85)'], [.45, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]));
    cv('fumaca', 128, 128, c => rad(c, 64, [[0, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']])); cv('gota', 4, 32, c => { const g = c.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, 'rgba(190,225,230,0)'); g.addColorStop(1, 'rgba(190,225,230,.9)'); c.fillStyle = g; c.fillRect(1, 0, 1.6, 32); });
    cv('aro', 128, 128, c => { c.strokeStyle = 'rgba(255,217,122,.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,200,90,.35)'; c.lineWidth = 18; c.stroke(); });
    cv('vinheta', 256, 256, c => { const g = c.createRadialGradient(128, 118, 70, 128, 128, 190); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(1,5,7,.72)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  }
  private async arrumar(ja = false) {
    const d = this.d = dispor(innerWidth, innerHeight), g = this.g, { x, y, e } = d.sala; this.p.dispor(d); this.cameras.main.setSize(d.w * dpr, d.h * dpr);
    const ks = ['fundo', 'plat', 'parede', 'balcao']; if (!this.textures.exists(`sala${d.sala.pre}_fundo`)) await this.carrega(ks.map(k => `sala${d.sala.pre}_${k}`));
    for (const k of ks) g[k].setTexture(`sala${d.sala.pre}_${k}`).setPosition(x, y).setDisplaySize((d.sala.pre === 'h' ? 1920 : 1000) * e, (d.sala.pre === 'h' ? 1200 : 1240) * e);
    g.trem.setPosition(d.w, d.trem.y).setScale(d.trem.alt / 366).setAngle(d.trem.ang); g.chuva.setPosition(0, d.barra); g.chuva.ops.x.loadConfig({ x: { min: 0, max: d.w * 1.1 } }); g.vapor.setPosition(d.cliente.x + 60, d.trem.y); g.poca.setPosition(d.relogio.x, d.relogio.y).setDisplaySize(400 * e * 1.6, 400 * e * 1.6); g.lamp.setPosition(d.lampada.x, d.lampada.y).setDisplaySize(760 * e, 760 * e);
    const m = d.estante.moldura; g.madeira.setPosition(0, m.y - 200).setSize(d.w, d.h).setVisible(d.modo === 'retrato').setY(d.sala.y + 1100 * e); g.estante.setPosition(m.x, m.y).setDisplaySize(m.w, m.h);
    g.carrinho.setDisplaySize(d.carrinho.w, d.carrinho.w * 380 / 1024); g.vinheta.setDisplaySize(d.w, d.h); g.breu.setSize(d.w, d.h); g.inter.setPosition(d.w / 2, d.h * .5).setDisplaySize(Math.min(150, d.h * .28), Math.min(150, d.h * .28)); g.claro.setPosition(d.w / 2, d.h * .5).setDisplaySize(500, 500);
    g.car.forEach((c: any, i: number) => { const q = d.carimbo[i], t = d.tamCarimbo; c.c.setPosition(q.x, q.y + t * .40).setDisplaySize(t, t); c.s.setPosition(q.x, q.y + t * .36).setDisplaySize(t * 1.2, t * .34); c.t.setPosition(q.x, q.y + t * .43).setFontSize(d.modo === 'mesa' ? 17 * d.u : d.modo === 'retrato' ? 12.5 : 13.5); c.t.setOrigin(.5, d.modo === 'mesa' ? 0 : 1); if (d.modo !== 'mesa') c.t.setPosition(q.x, q.y + (d.modo === 'retrato' ? 59 : 40)); });
    this.repousaLupa(); this.poeRelogio(); for (const p of this.pecas.values()) this.assentar(p, true); if (this.pessoa) this.vestir(this.pessoa); if (this.jogando && !ja) { this.mostraObjeto(true); if (!this.ocupado) this.sincronizar(); }
  }
  private poeRelogio() { const { x, y, r } = this.d.relogio, m = this.e ? this.e.minutos : 0, g = this.g.pont; g.clear(); const h = ((22 + m / 60) % 12) / 12 * Math.PI * 2, mi = (m % 60) / 60 * Math.PI * 2; const L = (a: number, c: number, w: number) => { g.lineStyle(w, 0x1a120c, 1); g.lineBetween(x, y, x + Math.sin(a) * c, y - Math.cos(a) * c); }; L(h, r * .5, Math.max(1.6, r * .11)); L(mi, r * .76, Math.max(1.2, r * .07)); g.fillStyle(0x7a1717).fillCircle(x, y, Math.max(1.5, r * .09)); }
  private repousaLupa() { const l = this.d.lupa; this.g.lupa.setPosition(l.x, l.y).setDisplaySize(l.r * .62 / .294, l.r * .62 / .294).setAngle(this.d.modo === 'mesa' ? -52 : -60).setAlpha(1); this.g.lbg.setVisible(false); this.g.limg.setVisible(false); this.lente.on = false; }

  // ================================================================ menu e fluxo
  private async menu() {
    this.jogando = false; this.p.limpar(); this.p.mostraBarra(false); this.g.breu.setAlpha(this.d.modo === 'mesa' ? .42 : .5); this.mesaVisivel(false); this.limpaPecas(); this.pessoa = null; this.g.gente.setVisible(false); const tem = salvar.partida();
    const r = await this.p.menu(tem && tem.fase !== 'derrota' && tem.fase !== 'fim' ? tem : null); if (r === 'continuar') this.iniciar(tem!, false); else this.iniciar(novaCampanha(this.semente()), true);
  }
  private semente() { const q = new URLSearchParams(location.search).get('semente'); return q ? +q : (Math.random() * 2 ** 31) | 0; }
  private async iniciar(e: Estado, nova: boolean) {
    this.e = e; this.feitas.clear(); this.limpaPecas(); this.semDicas = false; Object.assign(this.p.visto, { caixa: e.caixa, conf: e.confianca, susp: e.suspeita }); const breu = this.g.breu; this.jogando = true; this.ocupado = true; await this.texturasDaNoite();
    if (nova) {
      // 0:00 — estação escura; só o interruptor brilha
      this.tweens.add({ targets: breu, alpha: .93, duration: 500 }); const it = this.g.inter as Img; it.setVisible(true).setAlpha(0); this.g.claro.setVisible(true).setAlpha(0); this.tweens.add({ targets: [it], alpha: 1, duration: 700, delay: 300 }); const pulso = this.tweens.add({ targets: this.g.claro, alpha: { from: .08, to: .34 }, duration: 900, yoyo: true, repeat: -1 });
      await new Promise<void>(r => it.once('pointerdown', () => r())); som.ligar(); som.interruptor(); pulso.stop(); this.g.claro.setVisible(false); it.setVisible(false); breu.setAlpha(.2); await espera(70); breu.setAlpha(.85); await espera(110); breu.setAlpha(0); this.tremer(2); await espera(500);
      await this.p.cartas(e, 'Preso no balcão com um alfinete', 'Começar a noite');
    } else { this.tweens.add({ targets: breu, alpha: 0, duration: 500 }); if (e.fase === 'carta') { await this.p.cartas(e, 'De manhã, por baixo da porta', 'Abrir outra noite'); agir(e, { t: 'levantar' }); } }
    this.p.mostraBarra(true); this.p.regua(e); this.retomar();
  }
  private async retomar() {
    const e = this.e; if (e.fase === 'carrinho') return this.fazCarrinho(); this.criaPecas(); if (e.fase === 'fechamento') return this.fechar(); if (e.fase === 'derrota') return this.perdeu(); if (e.fase === 'fim') return this.venceu();
    this.mesaVisivel(true); const v = e.mesa!.visita; await this.entrar(v.pessoa); const R = ROTEIROS[v.id]; this.ocupado = false; if (e.mesa!.item) this.mostraObjeto(true); this.sincronizar(); const ult = Object.keys(e.ditas).filter(k => !k.startsWith('c:')).at(-1); this.p.fala(v.pessoa, ult ?? R.entra, false); if (v.tipo === 'cena') { await espera(1500); this.executar({ t: 'seguir' }); }
  }
  private async pausar() { if (!this.jogando || this.pausado || document.querySelector('.tela')) return; this.pausado = true; await this.p.opcoes(true, () => this.scene.restart()); this.pausado = false; if (!this.jogando) return; }
  private limpaPecas() { for (const p of this.pecas.values()) p.c.destroy(); this.pecas.clear(); this.g.obj.setVisible(false); this.g.sobj.setAlpha(0); this.g.eti.setVisible(false); this.g.carrinho.setVisible(false); }
  private mesaVisivel(v: boolean) { this.g.car.forEach((c: any) => [c.c, c.s, c.t].forEach((x: any) => x.setVisible(v))); this.g.lupa.setVisible(v); this.g.anel.clear(); }

  // ================================================================ peças da estante
  private novaPeca(o: Objeto): Peca {
    const c = this.add.container(0, 0).setDepth(9), k = 'est_' + o.tipo, sombra = this.add.image(0, 0, k).setTint(0).setTintMode(Phaser.TintModes.FILL).setAlpha(.45), img = this.add.image(0, 0, k); const eti = this.add.container(0, 0), etxt = this.add.text(0, 0, '', { fontFamily: 'Alegreya', fontStyle: 'bold', fontSize: 12, color: '#2a1a10' }).setOrigin(.5).setResolution(dpr * 1.2); eti.add([this.add.graphics(), etxt]); c.add([sombra, img, eti]);
    const p: Peca = { uid: o.uid, tipo: o.tipo, c, img, sombra, eti, etxt, giro: o.lugar?.giro ?? 0 }; this.pecas.set(o.uid, p); return p;
  }
  private obj(uid: string) { return [...this.e.estante, ...this.e.carrinho].find(o => o.uid === uid)!; }
  private criaPecas() { for (const o of [...this.e.estante, ...this.e.carrinho]) if (!this.pecas.has(o.uid)) this.assentar(this.novaPeca(o), true); }
  private centro(tipo: string, l: Lugar) { const f = girar(OBJETOS[tipo].forma, l.giro), E = this.d.estante; return { x: E.x + (l.c + f[0].length / 2) * E.cel, y: E.y + (l.l + f.length / 2) * E.cel }; }
  /** Ajusta tamanho, giro, sombra e etiqueta; leva a peça para o lugar dela. */
  private assentar(p: Peca, ja = false) {
    const o = this.obj(p.uid); if (!o) return; const cel = this.d.estante.cel, f0 = OBJETOS[p.tipo].forma, w = f0[0].length * cel, h = f0.length * cel; let k = 1, x = 0, y = 0;
    if (o.lugar) { p.giro = o.lugar.giro; ({ x, y } = this.centro(p.tipo, o.lugar)); p.c.setDepth(9); } else { const v = this.vagaCarrinho(p); x = v.x; y = v.y; k = v.k; p.c.setDepth(10); }
    p.img.setDisplaySize(w * .97, h * .97).setAngle(p.giro * 90); p.sombra.setDisplaySize(w * .97, h * .97).setAngle(p.giro * 90).setPosition(cel * .07, cel * .09); this.poeEti(p, o); p.c.setVisible(!(this.e.mesa?.item === p.uid));
    if (ja) p.c.setPosition(x, y).setScale(k).setAngle(0); else { this.tweens.add({ targets: p.c, x, y, angle: 0, scale: k, duration: 190, ease: 'Back.out' }); this.tweens.add({ targets: p.sombra, x: cel * .07, y: cel * .09, duration: 160 }); }
  }
  private poeEti(p: Peca, o: Objeto) {
    const t = vencidoTxt(this.e, o), g = p.eti.list[0] as Phaser.GameObjects.Graphics, cel = this.d.estante.cel, f = girar(OBJETOS[p.tipo].forma, p.giro); const s = Math.max(11, Math.min(16, cel * .19)); p.etxt.setText(t).setFontSize(s).setColor(t === 'livre' ? '#174a2a' : t === 'hoje' ? '#9c1f14' : '#2a1a10'); const w = p.etxt.width + 9, h = s * 1.28;
    g.clear(); g.fillStyle(0, .4).fillRoundedRect(-w / 2 + 1.5, -h / 2 + 2, w, h, 3); g.fillStyle(t === 'livre' ? 0xcfe3b0 : 0xeed9ab).fillRoundedRect(-w / 2, -h / 2, w, h, 3); g.fillStyle(o.prometido ? 0x9c1f14 : 0x7a5b3c).fillCircle(-w / 2 + 3, -h / 2 + 3, 1.6);
    // canto de baixo de uma casa realmente ocupada
    let lx = 0; for (let c = 0; c < f[0].length; c++) if (f[f.length - 1][c] === '1') { lx = c; break; } p.eti.setPosition((-f[0].length / 2 + lx + .5) * cel, f.length / 2 * cel - h * .62).setAngle(-3);
  }
  private vagaCarrinho(p: Peca) {
    const lista = this.e.carrinho.map(o => this.pecas.get(o.uid)).filter(Boolean) as Peca[]; const cel = this.d.estante.cel, C = this.d.carrinho; const dim = (q: Peca) => girar(OBJETOS[q.tipo].forma, q.giro); const tot = lista.reduce((a, q) => a + dim(q)[0].length, 0) * cel + (lista.length - 1) * 8; const altMax = Math.max(1, ...lista.map(q => dim(q).length)) * cel; const espV = C.y - this.d.barra - (this.d.modo === 'retrato' ? 90 : 24); const k = Math.min(1, C.w * .90 / tot, espV / altMax); let x = this.g.carrinho.x - tot * k / 2; const chao = C.y + C.w * .029;
    for (const q of lista) { const f = dim(q), w = f[0].length * cel * k; if (q === p) return { x: x + w / 2, y: chao - f.length * cel * k / 2, k }; x += w + 8 * k; } return { x: C.x, y: C.y, k };
  }
  private async fazCarrinho() {
    const e = this.e; this.ocupado = true; this.mesaVisivel(false); this.criaPecas(); this.p.regua(e); for (const p of this.pecas.values()) this.assentar(p, true); const C = this.d.carrinho, car = this.g.carrinho as Img; car.setVisible(true).setPosition(-C.w, C.y); const ps = e.carrinho.map(o => this.pecas.get(o.uid)!); som.carrinho(); const segue = () => ps.forEach(p => this.assentar(p, true)); segue();
    await new Promise<void>(r => this.tweens.add({ targets: car, x: C.x, duration: 900, ease: 'Cubic.out', onUpdate: segue, onComplete: () => r() })); this.tremer(3); ps.forEach((p, i) => this.tweens.add({ targets: p.c, y: p.c.y - 9, duration: 90, yoyo: true, delay: i * 35 })); await espera(250); this.ocupado = false; this.sincronizar();
  }

  // ================================================================ entrada (dedo e mouse)
  private pt(p: Phaser.Input.Pointer) { return { x: p.x / dpr, y: p.y / dpr }; }
  private pecaEm(x: number, y: number): Peca | null {
    let r: Peca | null = null; for (const p of this.pecas.values()) { if (!p.c.visible) continue; const f = girar(OBJETOS[p.tipo].forma, p.giro), cel = this.d.estante.cel * p.c.scale, c = Math.floor((x - p.c.x) / cel + f[0].length / 2), l = Math.floor((y - p.c.y) / cel + f.length / 2); if (f[l]?.[c] === '1') r = p; } return r;
  }
  private noObjeto(x: number, y: number) { const o = this.g.obj as Img, t = this.d.objeto.tam; return o.visible && x > o.x - t * .56 && x < o.x + t * .56 && y > o.y - t * 1.06 && y < o.y + t * .06; }
  private carimboEm(x: number, y: number) { const d = this.d; return d.carimbo.findIndex(q => Math.abs(x - q.x) < d.tamCarimbo * .56 && y > q.y - d.tamCarimbo * .62 && y < q.y + d.tamCarimbo * .72); }
  private desce(ptr: Phaser.Input.Pointer) {
    som.ligar(); this.parado = 0; if (!this.jogando || this.ocupado || this.pausado) return; if (this.arr) { this.giraArrasto(); return; } const { x, y } = this.pt(ptr), e = this.e;
    if (e.fase === 'balcao' && e.mesa) {
      const i = this.carimboEm(x, y); if (i >= 0 && !e.mesa.carimbo) { if (i === 0 && !podeSim(e)) { this.negaCarimbo(); return; } if (i === 0 && rotulosDe(e)[0] === '') return; this.segura = { i, t: 0, ini: performance.now() }; return; }
      const et = this.g.eti; if (et.visible && Math.abs(x - et.x) < this.d.etiqueta.w * .55 && y > et.y - 6 && y < et.y + this.d.etiqueta.w * 1.7) { this.pergunta('etiqueta'); return; }
      const L = this.d.lupa; if (this.noObjeto(x, y) || (e.mesa.item && Math.hypot(x - L.x, y - L.y) < L.r)) { this.lente.on = true; this.lente.alvo = ''; som.lupa(); this.gente.expr('desconfiado', 2200); this.moveLente(x, y, ptr.wasTouch); return; }
    }
    if (e.fase === 'carrinho' || e.fase === 'balcao') { const p = this.pecaEm(x, y); if (p) this.arr = { p, dx: p.c.x - x, dy: p.c.y - y, x0: x, y0: y, moveu: false, vx: 0, toque: ptr.wasTouch, orig: { l: this.obj(p.uid).lugar } }; }
  }
  private move(ptr: Phaser.Input.Pointer) {
    const { x, y } = this.pt(ptr); if (this.lente.on) return this.moveLente(x, y, ptr.wasTouch); if (this.segura && this.carimboEm(x, y) !== this.segura.i) this.segura = null; const a = this.arr;
    if (!a) { if (!ptr.wasTouch) this.input.setDefaultCursor(this.jogando && !this.ocupado && (this.pecaEm(x, y) || (this.e.fase === 'balcao' && this.carimboEm(x, y) >= 0)) ? 'grab' : this.jogando && this.noObjeto(x, y) ? 'zoom-in' : 'default'); return; }
    if (!a.moveu && Math.hypot(x - a.x0, y - a.y0) > (a.toque ? 9 : 5)) { a.moveu = true; const o = OBJETOS[a.p.tipo]; som.pegar(o.material); a.p.c.setDepth(22); this.tweens.killTweensOf(a.p.c); this.tweens.add({ targets: a.p.c, scale: 1.07, duration: 110 }); this.p.dica(null); this.g.dedo.setVisible(false); }
    this.realce();
  }
  private alvoArrasto() { const a = this.arr!, ptr = this.input.activePointer, { x, y } = this.pt(ptr); const up = a.toque ? this.d.estante.cel * .55 : 0; return { x: x + a.dx * a.p.c.scale, y: y + a.dy * a.p.c.scale - up }; }
  private lugarSob(p: Peca, x: number, y: number): Lugar { const f = girar(OBJETOS[p.tipo].forma, p.giro), E = this.d.estante; return { l: Math.round((y - E.y) / E.cel - f.length / 2), c: Math.round((x - E.x) / E.cel - f[0].length / 2), giro: p.giro }; }
  private realce() {
    const g = this.g.casas; g.clear(); const a = this.arr; if (!a?.moveu) return; const q = this.alvoArrasto(), E = this.d.estante, m = E.moldura; if (q.x < m.x - 20 || q.y < m.y - 40 || q.x > m.x + m.w + 20 || q.y > m.y + m.h + 30) return; const l = this.lugarSob(a.p, q.x, q.y), ok = cabe(naGrade(this.e), a.p.uid, OBJETOS[a.p.tipo].forma, l);
    for (const [i, c] of casas(OBJETOS[a.p.tipo].forma, l)) { if (i < 0 || c < 0 || i >= LINS || c >= COLS || BLOQUEADAS.has(i + ',' + c)) continue; const x = E.x + c * E.cel, y = E.y + i * E.cel; g.fillStyle(ok ? 0xffd97a : 0xe24a2c, ok ? .34 : .30).fillRoundedRect(x + 2, y + 2, E.cel - 4, E.cel - 4, 5); g.lineStyle(2, ok ? 0xffe9ad : 0xff8a66, .9).strokeRoundedRect(x + 2, y + 2, E.cel - 4, E.cel - 4, 5); if (!ok) { g.lineBetween(x + 8, y + 8, x + E.cel - 8, y + E.cel - 8); } }
  }
  private giraArrasto() { const a = this.arr; if (!a?.moveu) return; a.p.giro = (a.p.giro + 1) % 4; const t = a.dx; a.dx = -a.dy; a.dy = t; som.girar(); this.tweens.add({ targets: [a.p.img, a.p.sombra], angle: '+=90', duration: 130, ease: 'Back.out', onComplete: () => { a.p.img.setAngle(a.p.giro * 90); a.p.sombra.setAngle(a.p.giro * 90); } }); this.poeEti(a.p, this.obj(a.p.uid)); this.realce(); }
  private sobe(ptr: Phaser.Input.Pointer) {
    if (this.lente.on) { this.repousaLupa(); return; } this.segura = null; const a = this.arr; if (!a) return; const q = a.moveu ? this.alvoArrasto() : { x: 0, y: 0 }; this.arr = null; this.g.casas.clear(); const e = this.e, o = this.obj(a.p.uid), forma = OBJETOS[o.tipo].forma, mat = OBJETOS[o.tipo].material; const { x, y } = this.pt(ptr);
    if (!a.moveu) { if (e.fase === 'balcao') this.trazer(o.uid); else this.giraParado(a.p, o); return; }
    const d = this.d, m = d.estante.moldura; const naEst = q.x > m.x - d.estante.cel && q.y > m.y - d.estante.cel * .8 && x < m.x + m.w + 40;
    if (e.fase === 'balcao' && !naEst) { a.p.giro = o.lugar?.giro ?? 0; this.assentar(a.p, true); this.trazer(o.uid); return; }
    const l = this.lugarSob(a.p, q.x, q.y); const ok = naEst && cabe(naGrade(e), o.uid, forma, l);
    if (ok) { agir(e, { t: 'guardar', uid: o.uid, lugar: l }); som.soltar(mat); const c = this.centro(o.tipo, l); this.g.po.emitParticleAt(c.x, c.y + girar(forma, l.giro).length * d.estante.cel * .45, 6); this.cameras.main.shake(this.p.ops.calmo ? 0 : 70, forma.join('').length * .00028); }
    else if (e.fase === 'carrinho' && o.lugar && !naEst) { agir(e, { t: 'tirar', uid: o.uid }); som.soltar(mat); } else { a.p.giro = o.lugar?.giro ?? a.p.giro; if (naEst) som.naoCabe(); }
    for (const p of this.pecas.values()) if (p === a.p || !this.obj(p.uid).lugar) this.assentar(p); salvar.guardar(e); if (!this.ocupado) this.sincronizar();
  }
  private giraParado(p: Peca, o: Objeto) {
    if (!o.lugar) { p.giro = (p.giro + 1) % 4; som.girar(); for (const q of this.pecas.values()) if (!this.obj(q.uid).lugar) this.assentar(q); this.feitas.add('girou'); return; }
    for (let k = 1; k < 4; k++) { const giro = (o.lugar.giro + k) % 4; for (const [dl, dc] of [[0, 0], [0, -1], [-1, 0], [0, 1], [1, 0], [-1, -1], [-2, 0], [0, -2]]) { const l = { l: o.lugar.l + dl, c: o.lugar.c + dc, giro }; if (cabe(naGrade(this.e), o.uid, OBJETOS[o.tipo].forma, l)) { agir(this.e, { t: 'guardar', uid: o.uid, lugar: l }); som.girar(); this.assentar(p); return; } } } som.naoCabe(); this.tweens.add({ targets: p.c, x: '+=5', duration: 45, yoyo: true, repeat: 2 });
  }

  // ================================================================ objeto no balcão, lupa, perguntas
  private async trazer(uid: string) { const m = this.e.mesa; if (!m || m.carimbo || m.item === uid || m.visita.tipo === 'cena') { return; } const ant = m.item ? this.pecas.get(m.item) : null; this.vista = 0; const o = this.obj(uid); som.pegar(OBJETOS[o.tipo].material); await this.executar({ t: 'trazer', uid }, () => { if (ant) this.assentar(ant, true); this.preco = 0; }); }
  private vistaAtual() { const o = objeto(this.e, this.e.mesa?.item ?? null); if (!o) return null; const vs = vistas(o); return { o, vs, v: vs[this.vista % vs.length] }; }
  private mostraObjeto(ja = false) {
    const g = this.g, a = this.vistaAtual(), d = this.d, O = d.objeto; if (!a) { if (g.obj.visible) { g.obj.setVisible(false); g.sobj.setAlpha(0); g.eti.setVisible(false); } return; } const img = a.v.vista.img, cx = PONTOS[img].caixa; this.pecas.get(a.o.uid)?.c.setVisible(false);
    const fy = 1 - cx[3], X = O.x, Y = O.base + fy * O.tam; g.obj.setTexture(img).setDisplaySize(O.tam, O.tam).setPosition(X, Y).setAngle(0).setAlpha(1).setVisible(true); g.obj.escala = g.obj.scaleX; const lar = (cx[2] - cx[0]) * O.tam; g.sobj.setPosition(X + ((cx[0] + cx[2]) / 2 - .5) * O.tam, O.base - 2).setDisplaySize(lar * 1.25, Math.max(16, O.tam * .16)).setAlpha(.8); this.poeEtiqueta(a.o);
    if (!ja) { const p = this.pecas.get(a.o.uid)!, sc = g.obj.scaleX; g.obj.setPosition(p.c.x, p.c.y + O.tam * .2).setScale(sc * .45); this.tweens.add({ targets: g.obj, x: X, y: { value: Y, ease: 'Bounce.out' }, scale: sc, duration: 330, onComplete: () => { som.soltar(OBJETOS[a.o.tipo].material); g.po.emitParticleAt(X, O.base, 7); } }); g.eti.setAlpha(0); this.tweens.add({ targets: g.eti, alpha: 1, delay: 260, duration: 160 }); }
  }
  private poeEtiqueta(o: Objeto) {
    const g = this.g, E = this.d.etiqueta, w = E.w, k = w / 112; g.eti.setPosition(E.x, E.y).setVisible(true).setAlpha(1); g.etiI.setDisplaySize(w, w * 1.86); const v = textoPrazo(this.e, o), y0 = k < .9 ? .49 : .60; const T = (t: Txt, s: string, y: number, f: number) => t.setText(s).setFontSize(Math.max(f, f * k)).setPosition(0, y * w).setWordWrapWidth(w * .84);
    T(g.et1, v, y0, k < .9 ? 12.5 : 15.5).setColor(vencido(this.e, o) ? '#1d5a33' : o.prazo === this.e.noite ? '#b3200f' : '#7a1717'); T(g.et2, o.origem, y0 + g.et1.height / w + .05, k < .9 ? 11 : 13); T(g.et3, o.prometido ? 'Prometido a Celina' : o.bilhete ?? '', y0 + (g.et1.height + g.et2.height) / w + (k < .9 ? .06 : .10), k < .9 ? 14 : 19); g.tinta.setPosition(0, w * 1.12).setAlpha(0);
  }
  private async virar(n: number) { const g = this.g; if (!this.vistaAtual() || this.ocupado) return; som.virar(); this.feitas.add('virou'); const s = g.obj.scaleY; await new Promise<void>(r => this.tweens.add({ targets: g.obj, scaleX: 0, duration: 110, ease: 'Sine.in', onComplete: () => r() })); this.vista = n; this.mostraObjeto(true); g.obj.scaleX = 0; this.tweens.add({ targets: g.obj, scaleX: g.obj.scaleY, duration: 150, ease: 'Back.out' }); void s; this.sincronizar(); }
  private moveLente(x: number, y: number, toque: boolean) {
    const g = this.g, L = this.d.lupa, a = this.vistaAtual(); if (!a) return; const cy = y - (toque ? L.r * .95 : 0), R = L.r; this.lente.x = x; this.lente.y = cy; g.lupa.setAngle(0).setPosition(x, cy).setDisplaySize(R / .294, R / .294); const o = g.obj as Img; g.lbg.setVisible(true).setPosition(x, cy).setRadius(R * .96); const sx = o.scaleX * ZOOM; g.limg.setVisible(true).setTexture(a.v.vista.img).setScale(sx).setPosition(x - (x - o.x) * ZOOM, cy - (cy - o.y) * ZOOM); g.lmask.clear().fillStyle(0xffffff).fillCircle(x, cy, R * .94);
    const t = this.d.objeto.tam, nx = (x - o.x) / t + .5, ny = (cy - o.y) / t + 1; let al = ''; for (const m of Object.keys(a.v.vista.marcas)) { const p = PONTOS[a.v.vista.img].pontos[m]; if (p && Math.hypot(p[0] - nx, p[1] - ny) < Math.max(.10, R * .62 / ZOOM / t * 1.6)) al = m; } if (al !== this.lente.alvo) { this.lente.alvo = al; this.lente.t = performance.now(); } this.parado = 0;
  }
  private async pergunta(id: string) { const m = this.e.mesa; if (!m || this.ocupado || m.carimbo || m.perguntou || m.visita.tipo === 'compra' || m.modo !== 'normal') return; this.feitas.add('perguntou'); await this.executar({ t: 'perguntar', marca: id }); }
  private negaCarimbo() { const c = this.g.car[0]; som.naoCabe(); this.tweens.add({ targets: [c.c, c.t], x: '+=4', duration: 45, yoyo: true, repeat: 2 }); if (this.e.mesa && !this.e.mesa.item) this.p.dica(this.e.mesa.visita.tipo === 'compra' ? 'Põe alguma coisa no balcão primeiro.' : ZULMIRA.trazer); else if (this.e.mesa?.visita.tipo === 'compra') this.p.dica('Fecha o preço antes do carimbo.'); }
  private async carimbou(i: number) {
    const e = this.e, g = this.g, c = g.car[i], q = this.d.carimbo[i], t = this.d.tamCarimbo; this.ocupado = true; const y0 = q.y + t * .40, eti = g.eti, tem = eti.visible; const rot = rotulosDe(e)[i]; const ax = tem ? eti.x : q.x, ay = tem ? eti.y + this.d.etiqueta.w * 1.35 : y0; const qual = i ? 'nao' : 'sim' as const;
    c.c.setDepth(24); await new Promise<void>(r => this.tweens.add({ targets: c.c, x: ax, y: ay - t * .55, angle: -8, duration: 190, ease: 'Sine.out', onComplete: () => r() })); const ev = agir(e, { t: 'carimbar', qual });
    if (!e.mesa?.carimbo) { // Íris segura a sua mão no ar
      await new Promise<void>(r => this.tweens.add({ targets: c.c, y: '+=8', duration: 60, yoyo: true, repeat: 1, onComplete: () => r() })); this.volta(c, q, t); await this.tocar(ev); this.ocupado = false; this.sincronizar(); return;
    }
    await new Promise<void>(r => this.tweens.add({ targets: c.c, y: ay, angle: 0, duration: 75, ease: 'Quad.in', onComplete: () => r() })); som.carimbo(); this.tremer(3); if (tem) { g.tinta.setText(rot).setColor(i ? '#8f1d12' : '#1f4d63').setFontSize(Math.min(26, this.d.etiqueta.w * .98 / Math.max(5, rot.length) * 1.22)).setAlpha(.9); this.tweens.add({ targets: eti, scale: { from: .93, to: 1 }, duration: 160, ease: 'Back.out' }); } g.po.emitParticleAt(ax, ay, 8); const modo = e.mesa.modo; this.gente.expr(i || modo !== 'normal' ? (modo === 'sem' ? 'neutro' : 'contrariado') : 'simpatico'); await espera(120); this.volta(c, q, t);
    this.p.recortes('', [], () => {}); this.p.acoes([]); this.p.dica(null); let desfez = false; const ms = this.p.ops.calmo ? 3200 : 2000; await new Promise<void>(r => { const T = setTimeout(r, ms); this.p.desfazer(ms, () => { desfez = true; clearTimeout(T); r(); }, this.d.modo === 'mesa' ? this.d.objeto.x : this.d.w * (this.d.modo === 'retrato' ? .25 : .3), this.d.acoes.y); }); this.p.semDesfazer();
    if (desfez) { agir(e, { t: 'desfazer' }); g.tinta.setAlpha(0); this.gente.expr(this.gente.base); this.ocupado = false; this.sincronizar(); return; }
    this.ocupado = false; await this.executar({ t: 'confirmar' });
  }
  private volta(c: any, q: any, t: number) { this.tweens.add({ targets: c.c, x: q.x, y: q.y + t * .40, angle: 0, duration: 230, ease: 'Sine.inOut', onComplete: () => c.c.setDepth(14) }); }

  // ================================================================ executar e tocar eventos
  async executar(a: Acao, antes = () => {}) { if (this.ocupado) return; this.ocupado = true; this.parado = 0; this.g.dedo.setVisible(false); const ev = agir(this.e, a); antes(); if (!this.e.mesa?.carimbo) salvar.guardar(this.e); if (a.t !== 'trazer') this.p.dica(null); await this.tocar(ev); this.ocupado = false; if (this.jogando) this.sincronizar(); }
  private async tocar(ev: Evento[]) {
    const v = this.p.visto; for (let i = 0; i < ev.length; i++) {
      const x = ev[i], depois = ev.slice(i + 1).some(k => ['fala', 'sai', 'entra', 'fase'].includes(k.t));
      switch (x.t) {
        case 'entra': await this.entrar(x.pessoa, x.modo === 'cobra' ? 'contrariado' : x.modo === 'sem' ? 'desconfiado' : undefined); break;
        case 'fala': if (x.quem === 'anselmo' && this.pessoa !== 'anselmo') await this.entrar('anselmo'); if (x.quem === this.pessoa) this.gente.expr(this.caraDaFala(ev, i), 5200); await this.p.fala(x.quem, x.texto, depois); break;
        case 'reacao': this.gente.expr(this.caraDaReacao(x.tipo), 5200); this.reagir(x.tipo); break;
        case 'dinheiro': v.caixa += x.d; this.p.regua(this.e, 'caixa falta'); if (x.d > 0) { som.moeda(Math.min(8, 2 + x.d / 14)); this.g.moedas.emitParticleAt(this.d.objeto.x, this.d.objeto.base - 20, Math.min(12, 3 + x.d / 9)); await espera(420); } else { som.gaveta(); await espera(260); } break;
        case 'confianca': v.conf = Math.max(0, Math.min(100, v.conf + x.d)); this.p.regua(this.e, 'conf'); x.d < -3 ? som.ruim() : x.d > 0 && som.bom(); break;
        case 'suspeita': v.susp = Math.max(0, v.susp + x.d); this.p.regua(this.e, 'susp'); if (x.d > 0) som.ruim(); break;
        case 'tempo': this.poeRelogio(); this.p.regua(this.e); som.tique(); break;
        case 'item': await this.moveItem(x.uid, x.para); break;
        case 'pista': this.ultimaPista = x.marca; som.pista(); break;
        case 'sai': this.p.calar(); await this.sair(x.feliz); break;
        case 'fila': if (x.perdidos) { await this.passaTrem(); this.p.dica(x.perdidos === 1 ? 'O último trem saiu. Alguém ficou sem ser atendido.' : `O último trem saiu. ${x.perdidos} pessoas ficaram sem ser atendidas.`); await espera(2600); this.p.dica(null); } break;
        case 'fase': if (x.fase === 'balcao') { this.g.casas.clear(); const c = this.g.carrinho; som.carrinho(); await new Promise<void>(r => this.tweens.add({ targets: c, x: -this.d.carrinho.w, duration: 600, ease: 'Cubic.in', onComplete: () => r() })); c.setVisible(false); this.mesaVisivel(true); this.g.lupa.setAlpha(0); this.tweens.add({ targets: this.g.lupa, alpha: 1, duration: 300 }); this.p.abrir(null); this.vista = 0; } else if (x.fase === 'fechamento' || x.fase === 'derrota') await espera(350); break;
      }
    }
    v.caixa = this.e.caixa; v.conf = this.e.confianca; v.susp = this.e.suspeita;
  }
  private async moveItem(uid: string, para: string) {
    const g = this.g, p = this.pecas.get(uid);
    if (para === 'balcao') { this.vista = 0; this.mostraObjeto(); await espera(330); const V = this.e.mesa?.visita, o = objeto(this.e, uid); if (V && o && this.e.mesa!.modo === 'normal' && V.tipo !== 'compra' && alvoCerto(V, o)) this.gente.expr('simpatico', 2600); } else if (para === 'pessoa') { if (g.obj.visible) { await new Promise<void>(r => this.tweens.add({ targets: [g.obj, g.eti], x: this.d.cliente.x, y: '-=30', scale: '*=0', alpha: 0, duration: 380, ease: 'Cubic.in', onComplete: () => r() })); g.eti.setScale(1); } g.obj.setVisible(false); g.sobj.setAlpha(0); g.eti.setVisible(false); p?.c.destroy(); this.pecas.delete(uid); }
    else if (para === 'estante') { if (p && g.obj.visible) { p.c.setVisible(true).setPosition(g.obj.x, g.obj.y - this.d.objeto.tam * .4).setDepth(20); g.obj.setVisible(false); g.sobj.setAlpha(0); g.eti.setVisible(false); const o = this.obj(uid), c = this.centro(o.tipo, o.lugar!); this.poeEti(p, o); await new Promise<void>(r => this.tweens.add({ targets: p.c, x: c.x, y: c.y, duration: 260, ease: 'Cubic.out', onComplete: () => r() })); som.soltar(OBJETOS[o.tipo].material); p.c.setDepth(9); } }
    else if (p) { this.tweens.add({ targets: p.c, x: -200, duration: 600, ease: 'Cubic.in', onComplete: () => p.c.destroy() }); this.pecas.delete(uid); }
  }
  // ---------- gente
  private vestir(q: string) { const C = this.d.cliente; this.gente.vestir(q, C.x, C.base, C.alt); }
  /** O rosto de uma fala vem do que acontece logo depois dela: a reação ou a saída. */
  private caraDaFala(ev: Evento[], i: number): Expr {
    const f = ev[i]; if (f.t === 'fala' && f.quem === 'anselmo') { const k = Object.entries(FISCAL).find(([, t]) => t === f.texto)?.[0]; return k === 'paga' ? 'simpatico' : k === 'limpo' ? 'neutro' : k === 'fiado' ? 'desconfiado' : 'contrariado'; }
    for (const x of ev.slice(i + 1)) { if (x.t === 'entra') break; if (x.t === 'reacao') return this.caraDaReacao(x.tipo); if (x.t === 'sai') return x.feliz ? 'simpatico' : 'contrariado'; } return this.gente.base;
  }
  /** Numa pergunta, quem mente e quem não mente fazem a mesma cara; o que muda é a resposta. */
  private caraDaReacao(t: string): Expr { return t === 'sorri' ? 'simpatico' : t === 'recua' || t === 'nega' ? 'contrariado' : t === 'pensa' && this.e.mesa?.visita.tipo === 'compra' ? 'neutro' : 'desconfiado'; }
  private async entrar(q: string, humor?: Expr) { const g = this.g; await this.carrega(['pes_' + q]); this.pessoa = q; this.vestir(q); const lim = ECO.limite[this.e.noite]; this.gente.humor(humor ?? (PESSOAS[q].humor === 'neutro' && this.e.minutos > lim * .8 ? 'desconfiado' : PESSOAS[q].humor)); this.gente.expr(this.gente.base); const X = this.d.cliente.x; g.gente.setVisible(true).setAlpha(0).setX(X - this.d.w * .16); som.sino(); await new Promise<void>(r => { this.tweens.add({ targets: g.gente, x: X, alpha: { value: 1, duration: 260 }, duration: 620, ease: 'Sine.out', onComplete: () => r() }); this.tweens.add({ targets: g.gente, y: '-=5', duration: 155, yoyo: true, repeat: 1 }); }); }
  private async sair(feliz: boolean) { const g = this.g; if (!this.pessoa) return; this.pessoa = null; if (feliz) this.tweens.add({ targets: g.cab, angle: 7, duration: 170, yoyo: true }); await espera(feliz ? 300 : 60); await new Promise<void>(r => this.tweens.add({ targets: g.gente, x: '-=' + this.d.w * .2, alpha: 0, duration: 480, ease: 'Sine.in', onComplete: () => r() })); g.gente.setVisible(false); this.p.regua(this.e); }
  private reagir(t: string) { const g = this.g, X = this.d.cliente.x; const T = (o: object) => this.tweens.add(o as any); if (t === 'sorri') { T({ targets: g.cab, angle: 6, y: '-=14', duration: 160, yoyo: true, hold: 260 }); T({ targets: g.gente, x: X + 9, duration: 190, yoyo: true, hold: 300 }); } else if (t === 'pensa') T({ targets: g.cab, angle: -6, duration: 340, yoyo: true, hold: 500, ease: 'Sine.inOut' }); else if (t === 'aperta') { T({ targets: g.cab, angle: 9, y: '+=10', duration: 200, yoyo: true, hold: 520 }); } else if (t === 'recua') T({ targets: g.gente, x: X - 24, duration: 210, yoyo: true, hold: 620, ease: 'Cubic.out' }); else if (t === 'nega') T({ targets: g.cab, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => g.cab.setAngle(0) }); }

  // ================================================================ a tela reflete o estado
  private sincronizar() {
    this.sol = undefined;
    const e = this.e, p = this.p, m = e.mesa; if (!this.jogando) return; p.regua(e); this.poeRelogio();
    if (e.fase === 'fechamento') { this.fechar(); return; } if (e.fase === 'derrota') { this.perdeu(); return; }
    if (e.fase === 'carrinho') { p.acoes([]); p.recortes('', [], () => {}); const n = e.carrinho.length; if (e.noite === 1 && n) p.abrir(null); else p.abrir('Abrir o balcão', n ? (n === 1 ? 'O que ficar no carrinho, o trem leva.' : `${n} coisas no carrinho. O trem leva o que sobrar.`) : '', () => { p.abrir(null); this.executar({ t: 'abrir' }); }); return; }
    if (!m) return; if (m.visita.tipo === 'cena') { this.g.car.forEach((c: any) => c.t.setText('')); (async () => { this.ocupado = true; await espera(3600); this.ocupado = false; if (this.jogando && this.e.mesa === m) this.executar({ t: 'seguir' }); })(); return; }
    const [a, b] = rotulosDe(e); const preco = m.modo !== 'normal' ? 0 : m.visita.tipo === 'oferta' ? m.oferta : m.pech?.fechou ?? 0; this.g.car[0].t.setText(preco ? `${a}\npor ${preco}` : a).setLineSpacing(-4); this.g.car[1].t.setText(b); for (const x of ['c', 's']) this.g.car[0][x].setVisible(!!a); this.g.car[0].c.setAlpha(1).setTint(podeSim(e) ? 0xffffff : 0x77706a);
    if (!m.item && this.g.obj.visible) this.mostraObjeto(true); const at = this.vistaAtual();
    if (at) { const nomes: Record<string, string> = { frente: 'Frente', verso: 'Virar', aberto: 'Abrir' }; p.acoes([...at.vs.map((v, i) => ({ v, i })).filter(({ i }) => i !== this.vista % at.vs.length).map(({ v, i }) => ({ txt: v.nome === 'frente' && at.v.nome === 'aberto' ? 'Fechar' : nomes[v.nome], fn: () => { this.virar(i); }, pulsa: this.querVirar() && i === 1 })), { txt: 'Guardar', fn: () => { this.executar({ t: 'devolver' }); } }]); } else p.acoes([]);
    if (!at) { p.recortes('', [], () => {}); return; } const o = at.o, compra = m.visita.tipo === 'compra', achadas = marcasDe(o).filter(k => o.marcas.includes(k.ponto)); const img = (k: string) => at.vs.find(v => v.vista.marcas[k])!.vista.img;
    if (m.modo !== 'normal') { p.recortes('', [], () => {}); return; } const certo = compra || m.visita.alvo === o.tipo && (!m.visita.letra || m.visita.letra === o.v.letra);
    const it = achadas.map(k => ({ marca: k, img: img(k.ponto), rot: k.rotulo, id: k.ponto, off: compra ? !!m.pech?.mostradas.includes(k.ponto) || m.pech?.fechou != null : m.perguntou || !certo, novo: this.ultimaPista === k.ponto, pulsa: e.noite === 1 && !m.perguntou && certo && !this.semDicas })); this.ultimaPista = '';
    if (!compra && certo) it.push({ marca: null as any, img: '', rot: 'Etiqueta', id: 'etiqueta', off: m.perguntou, novo: false, pulsa: false });
    p.recortes(compra ? (it.length ? 'Mostrar:' : '') : certo ? (m.perguntou ? 'Já perguntou.' : 'Uma pergunta, sobre:') : '', it, id => compra ? this.executar({ t: 'mostrar', marca: id }) : this.pergunta(id));
    if (compra && m.pech) { const q = m.pech; if (!this.preco) this.preco = Math.round(Math.max(q.oferta, OBJETOS[o.tipo].valor * .95)); this.preco = Math.max(this.preco, q.oferta); p.pechincha({ ...q, preco: this.preco }, k => { this.preco = Math.max(q.oferta, this.preco + k * Math.max(1, Math.round(OBJETOS[o.tipo].valor * .04))); som.tique(); this.sincronizar(); }, () => this.executar({ t: 'propor', preco: this.preco }), () => this.executar({ t: 'propor', preco: q.oferta })); }
  }
  private querVirar() { const m = this.e.mesa; return !this.semDicas && this.e.noite === 1 && !this.feitas.has('virou') && m?.visita.id === 'dalva1' && !!m.item; }
  private async fechar() {
    if (this.ocupado && this.pausado) return; this.ocupado = true; const e = this.e; this.p.limpar(); this.mesaVisivel(false); this.passaTrem(); this.p.regua(e); salvar.guardar(e); await espera(500); await this.p.fechamento(e, id => { agir(e, { t: 'trem', id }); salvar.guardar(e); });
    const n = e.noite, ev = agir(e, { t: 'dormir' }); salvar.guardar(e); await this.tocar(ev.filter(x => x.t !== 'fase')); if (this.pessoa) { await espera(1700); this.p.calar(); await this.sair(false); } if (e.fase === 'derrota') return this.perdeu();
    som.interruptor(); await new Promise<void>(r => this.tweens.add({ targets: this.g.breu, alpha: .92, duration: 350, onComplete: () => r() })); if (n === 1 && e.estante.some(o => o.tipo === 'mala')) await this.revelaMala(); this.p.mostraBarra(false);
    await this.p.cartas(e, n >= ECO.noites ? 'Na manhã seguinte' : 'De manhã, por baixo da porta', n >= ECO.noites ? 'Fechar a porta' : 'Abrir outra noite'); agir(e, { t: 'levantar' }); salvar.guardar(e); if ((e.fase as string) === 'fim') return this.venceu(); salvar.guardarNoite(e); await this.texturasDaNoite(); this.p.mostraBarra(true); this.p.visto = { caixa: e.caixa, conf: e.confianca, susp: e.suspeita }; for (const [u, p] of this.pecas) if (!e.estante.some(o => o.uid === u)) { p.c.destroy(); this.pecas.delete(u); } som.interruptor(); this.tweens.add({ targets: this.g.breu, alpha: 0, duration: 450 }); this.fazCarrinho();
  }
  /** 3:00 — no escuro, a mala. A etiqueta fala com quem está jogando. */
  private async revelaMala() {
    const d = this.d, t = Math.min(d.h * .52, d.w * .7), g = this.add.container(d.w / 2, d.h * .56).setDepth(32), b = this.add.image(0, 0, 'brilho').setBlendMode('ADD').setTint(0xffa24a).setAlpha(.32).setDisplaySize(t * 2.4, t * 1.9), k = this.textures.exists('mala_aberto') ? 'mala_aberto' : 'est_mala', m = this.add.image(0, 0, k).setDisplaySize(t, k === 'est_mala' ? t * .67 : t); g.add([b, m]).setAlpha(0); som.pista(); this.tweens.add({ targets: g, alpha: 1, duration: 900 }); this.tweens.add({ targets: g, scale: 1.12, duration: 5200, ease: 'Sine.inOut' }); await espera(1300); await this.p.fala('zulmira', 'A mala abriu sozinha. O bilhete não é para o dono. É para quem ficar no balcão. É para você.', true); this.p.calar(); await new Promise<void>(r => this.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => { g.destroy(); r(); } }));
  }
  private async perdeu() { this.ocupado = true; this.jogando = false; this.p.limpar(); this.mesaVisivel(false); const e = this.e, n = salvar.noite(); this.p.regua(e); salvar.guardar(null); const r = await this.p.derrota(e, !!n && n.noite === e.noite && n.semente === e.semente); this.p.mostraBarra(false); this.g.gente.setVisible(false); if (r === 'noite') { this.g.breu.setAlpha(0); this.iniciar(n!, false); } else this.iniciar(novaCampanha(this.semente()), true); }
  private async venceu() { this.jogando = false; this.p.limpar(); salvar.guardar(null); await this.p.fim(this.e); this.scene.restart(); }

  /** Uma arrumação em que tudo do carrinho cabe, se houver. */
  solucao(so?: string) { const e = this.e; return encaixar(naGrade(e), e.carrinho.filter(x => !so || x.uid === so).map(x => ({ uid: x.uid, forma: OBJETOS[x.tipo].forma }))); }
  // ---------- leitura para os testes de tela
  testaGuardar(uid: string, lugar: Lugar) { agir(this.e, { t: 'guardar', uid, lugar }); for (const p of this.pecas.values()) this.assentar(p); this.sincronizar(); }
  imagens(o: Objeto) { return vistas(o).map(v => v.vista.img); }
  caixaDe(img: string) { return PONTOS[img].caixa; }
  formas() { return Object.fromEntries(Object.entries(OBJETOS).map(([k, o]) => [k, o.forma])); }
  marcasNaTela() {
    const a = this.vistaAtual(); if (!a) return []; const ob = this.g.obj, t = this.d.objeto.tam; const nome: Record<string, string> = { frente: a.v.nome === 'aberto' ? 'Fechar' : 'Frente', verso: 'Virar', aberto: 'Abrir' };
    return a.vs.flatMap(v => Object.keys(v.vista.marcas).filter(id => PONTOS[v.vista.img]?.pontos[id]).map(id => { const p = PONTOS[v.vista.img].pontos[id]; return { id, nesta: v === a.v || v.nome === a.v.nome, botao: nome[v.nome], x: ob.x + (p[0] - .5) * t, y: ob.y + (p[1] - 1) * t, achada: a.o.marcas.includes(id) }; }));
  }
  // ================================================================ dicas: gesto primeiro, frase depois
  private dicas(dt: number) {
    const e = this.e, g = this.g; if (this.semDicas || this.ocupado || this.arr?.moveu || this.lente.on || this.pausado) { g.dedo.setVisible(false); return; } this.parado += dt; const n1 = e.noite === 1, m = e.mesa; const cedo = n1 ? 1.3 : 8, tarde = n1 ? 3.2 : 15; let alvo: { x: number; y: number; a?: { x: number; y: number }; r?: number } | null = null, frase = '';
    if (e.fase === 'carrinho') { const o = e.carrinho[0]; if (o) { const p = this.pecas.get(o.uid)!, F = OBJETOS[o.tipo].forma, sol = this.sol ??= this.solucao(); const l = sol?.[o.uid]; frase = n1 ? ZULMIRA.carrinho1 : sol ? '' : ZULMIRA.cheio; if (l && n1) { if (l.giro % 2 !== p.giro % 2 && F.length !== F[0].length) { alvo = { x: p.c.x, y: p.c.y }; frase = o.tipo === 'mala' ? ZULMIRA.gira1 : 'Toca nele para girar.'; } else { alvo = { x: p.c.x, y: p.c.y, a: this.centro(o.tipo, { ...l, giro: p.giro }) }; } } } }
    else if (m && m.modo === 'normal') {
      const v = m.visita, o = e.estante.find(x => x.tipo === v.alvo && (!v.letra || x.v.letra === v.letra)); const it = objeto(e, m.item);
      if (n1) {
        if (!it && o) { const c = this.centro(o.tipo, o.lugar!); alvo = { ...c, a: { x: this.d.objeto.x, y: this.d.objeto.base - 60 } }; frase = ZULMIRA.trazer; }
        else if (v.id === 'dalva1' && it === o && o && !o.marcas.includes('letras')) { frase = ZULMIRA.inspecionar; if (this.vistaAtual()!.v.nome === 'verso') { const P = PONTOS[this.vistaAtual()!.v.vista.img].pontos.letras, ob = g.obj; alvo = { x: ob.x + (P[0] - .5) * this.d.objeto.tam, y: ob.y + (P[1] - 1) * this.d.objeto.tam }; } }
        else if (v.id === 'dalva1' && it === o) { frase = ZULMIRA.carimbar; alvo = { x: this.d.carimbo[0].x, y: this.d.carimbo[0].y, r: 1.3 }; }
        else if (v.id === 'teodoro1' && it?.tipo === 'mala' && !m.perguntou) { frase = ZULMIRA.perguntar1; alvo = { x: g.eti.x, y: g.eti.y + this.d.etiqueta.w * .9, r: 1.2 }; }
        else if (v.id === 'iris1' && it && !m.subiu) frase = ZULMIRA.radio1;
      } else if (e.noite === 2 && v.id === 'ademar2' && it) frase = ZULMIRA.mentira2; else if (e.noite === 3 && v.id === 'caetano3' && !it) frase = ZULMIRA.prazo3; else if (e.noite === 3 && v.id === 'caetano3' && m.pech && m.pech.fechou == null) frase = ZULMIRA.pechincha3; else if (e.minutos > ECO.limite[e.noite] * .8) frase = ZULMIRA.tarde;
    }
    if (alvo && this.parado > cedo) { const t = (this.time.now / 1000) % 1.7 / 1.7, k = alvo.a ? Phaser.Math.Easing.Sine.InOut(Math.min(1, t * 1.35)) : 0; g.dedo.setVisible(true).setPosition(alvo.x + (alvo.a ? (alvo.a.x - alvo.x) * k : 0), alvo.y + (alvo.a ? (alvo.a.y - alvo.y) * k : 0)).setDisplaySize(64 * (alvo.r ?? 1), 64 * (alvo.r ?? 1)).setAlpha(alvo.a ? (t > .85 ? (1 - t) / .15 : 1) : .55 + .45 * Math.sin(t * 12)); } else g.dedo.setVisible(false);
    if (frase && this.parado > tarde) this.p.dica(frase, n1); else if (!frase) this.p.dica(null);
  }

  // ================================================================ vida da cena
  private tremer(k: number) { if (!this.p.ops.calmo) this.cameras.main.shake(110, k * .0009); }
  private async passaTrem() { const g = this.g, d = this.d, t = g.trem; if (t.visible) return; som.trem(); const larg = 4090 * t.scaleX; t.setVisible(true).setPosition(d.w + 40, d.trem.y + d.w * .02); this.tweens.add({ targets: g.varre, alpha: { from: 0, to: .26 }, duration: 900, yoyo: true, repeat: 2, onUpdate: () => g.varre.setPosition(d.w - (this.time.now / 3 % (d.w * 1.3)), d.objeto.base).setDisplaySize(d.w * .8, 200) }); await new Promise<void>(r => this.tweens.add({ targets: t, x: -larg - 40, y: d.trem.y - larg * .035, duration: 6200, ease: 'Linear', onUpdate: () => { if (!this.p.ops.calmo && Math.random() < .05) t.y += Math.random() - .5; }, onComplete: () => { t.setVisible(false); r(); } })); }
  update(tempo: number, delta: number) {
    const dt = Math.min(.05, delta / 1000), g = this.g, s = tempo / 1000; this.luz += (Math.random() - .5) * .08; this.luz *= .92; g.lamp.setAlpha(.40 + .035 * Math.sin(s * 2.1) + this.luz * .35); g.poca.setAlpha(.13 + this.luz * .1);
    this.gente.update(s, dt, this.p.ops.calmo);
    this.proxTrem -= dt; if (this.proxTrem < 0) { this.proxTrem = 48 + Math.random() * 30; if (!this.jogando || !this.p.falando) this.passaTrem(); }
    const a = this.arr; if (a?.moveu) { const q = this.alvoArrasto(), c = a.p.c, k = 1 - Math.pow(.00002, dt); const ax = c.x; c.x += (q.x - c.x) * k; c.y += (q.y - c.y) * k; a.vx += ((c.x - ax) / Math.max(dt, .001) - a.vx) * .2; const pes = OBJETOS[a.p.tipo].forma.join('').replaceAll('0', '').length; c.setAngle(Phaser.Math.Clamp(a.vx * .010 * (1 + pes * .1), -11, 11)); a.p.sombra.setPosition(this.d.estante.cel * .17, this.d.estante.cel * .26); this.realce(); }
    if (this.segura && !this.ocupado) { const S = this.segura; S.t = (performance.now() - S.ini) / 1000; const q = this.d.carimbo[S.i], f = Math.min(1, S.t / .4), an = g.anel; an.clear(); an.lineStyle(7, 0x000000, .4).strokeCircle(q.x, q.y, this.d.tamCarimbo * .6); an.lineStyle(6, 0xffd97a, 1).beginPath().arc(q.x, q.y, this.d.tamCarimbo * .6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f).strokePath(); g.car[S.i].c.y = q.y + this.d.tamCarimbo * (.40 - .10 * f); if (f >= 1) { this.segura = null; an.clear(); this.carimbou(S.i); } } else if (!this.segura) { g.anel.clear(); if (!this.ocupado) g.car.forEach((c: any, i: number) => { const y = this.d.carimbo[i].y + this.d.tamCarimbo * .40; if (Math.abs(c.c.y - y) > .5 && !this.tweens.isTweening(c.c)) c.c.y += (y - c.c.y) * .3; }); }
    if (this.lente.on && this.lente.alvo && !this.ocupado) { const o = objeto(this.e, this.e.mesa?.item ?? null); if (o && !o.marcas.includes(this.lente.alvo) && performance.now() - this.lente.t > 380) { const L = this.lente, k = L.alvo; const ar = this.add.image(L.x, L.y, 'aro').setDepth(19).setDisplaySize(this.d.lupa.r * 2, this.d.lupa.r * 2).setBlendMode('ADD'); this.tweens.add({ targets: ar, scale: '*=1.35', alpha: 0, duration: 420, onComplete: () => ar.destroy() }); this.executar({ t: 'achar', marca: k }); } }
    if (this.jogando && this.e) this.dicas(dt);
  }
}

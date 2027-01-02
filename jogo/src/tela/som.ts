// PROVISÓRIO: todo o som é sintetizado aqui, sem arquivo nenhum.
type Mat = 'madeira' | 'metal' | 'pano' | 'barro' | 'papel' | 'couro';
class Som {
  ctx: AudioContext | null = null; efeitos!: GainNode; musica!: GainNode; chuvaG!: GainNode; ruido!: AudioBuffer; vol = { som: .8, musica: .5 }; private prox = 0; private passo = 0; private timer = 0;
  ligar() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx; const m = c.createDynamicsCompressor(); m.connect(c.destination); this.efeitos = c.createGain(); this.efeitos.connect(m); this.musica = c.createGain(); this.musica.connect(m);
    this.ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const r = c.createBufferSource(); r.buffer = this.ruido; r.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .4; this.chuvaG = c.createGain(); this.chuvaG.gain.value = .035; r.connect(f).connect(this.chuvaG).connect(this.efeitos); r.start();
    this.volumes(this.vol.som, this.vol.musica); this.timer = window.setInterval(() => this.valsa(), 200);
  }
  volumes(s: number, m: number) { this.vol = { som: s, musica: m }; if (this.ctx) { this.efeitos.gain.value = s; this.musica.gain.value = m * .5; } }
  private tom(f: number, dur: number, g: number, tipo: OscillatorType = 'sine', t = 0, f2 = f, saida?: AudioNode) { const c = this.ctx; if (!c) return; const o = c.createOscillator(), a = c.createGain(), t0 = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur); a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g, t0 + .006); a.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(a).connect(saida ?? this.efeitos); o.start(t0); o.stop(t0 + dur + .02); }
  private chiado(dur: number, g: number, freq: number, q = 1, t = 0, tipo: BiquadFilterType = 'bandpass', freq2 = freq) { const c = this.ctx; if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), t0 = c.currentTime + t; s.buffer = this.ruido; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(freq, t0); f.frequency.exponentialRampToValueAtTime(freq2, t0 + dur); a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g, t0 + .008); a.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(f).connect(a).connect(this.efeitos); s.start(t0, Math.random()); s.stop(t0 + dur + .02); }
  pegar(m: Mat) { ({ madeira: () => this.tom(260, .07, .15, 'triangle', 0, 200), metal: () => { this.tom(1900, .18, .05); this.tom(2700, .12, .03); }, pano: () => this.chiado(.14, .16, 900, .7), barro: () => this.tom(420, .1, .14, 'sine', 0, 330), papel: () => this.chiado(.1, .2, 3200, .8), couro: () => this.chiado(.12, .2, 500, 1) } as Record<Mat, () => void>)[m](); }
  soltar(m: Mat) { this.tom(130, .12, .35, 'sine', 0, 60); ({ madeira: () => this.tom(320, .08, .22, 'triangle', 0, 150), metal: () => { this.tom(1500, .3, .06); this.tom(2350, .22, .04); }, pano: () => this.chiado(.12, .2, 600, .6), barro: () => this.tom(380, .16, .2, 'sine', 0, 250), papel: () => this.chiado(.08, .25, 2400, .7), couro: () => this.chiado(.1, .25, 380, .8) } as Record<Mat, () => void>)[m](); }
  naoCabe() { this.tom(170, .12, .18, 'square', 0, 120); }
  girar() { this.chiado(.1, .1, 1800, .8, 0, 'bandpass', 900); }
  virar() { this.chiado(.16, .14, 700, .7, 0, 'bandpass', 1600); }
  lupa() { this.tom(2400, .09, .025); }
  pista() { this.tom(880, .22, .08, 'triangle'); this.tom(1320, .35, .07, 'triangle', .09); }
  carimbo() { this.tom(95, .22, .9, 'sine', 0, 38); this.chiado(.07, .5, 900, .5); this.tom(210, .09, .3, 'triangle', .05, 120); }
  moeda(n = 3) { for (let i = 0; i < n; i++) { const t = i * .075 + Math.random() * .02; this.tom(2100 + Math.random() * 700, .22, .06, 'sine', t); this.tom(3400 + Math.random() * 500, .16, .03, 'sine', t); } }
  gaveta() { this.chiado(.22, .22, 400, .8, 0, 'bandpass', 900); this.tom(1250, .5, .07, 'sine', .2); this.tom(140, .1, .3, 'sine', .22, 70); }
  papel() { this.chiado(.2, .14, 2600, .6, 0, 'bandpass', 4200); }
  sino() { for (const [f, g] of [[1318, .1], [2637, .05], [3950, .025]]) this.tom(f, 1.3, g); }
  interruptor() { this.tom(900, .03, .3, 'square', 0, 300); this.tom(60, .5, .12, 'sawtooth', .05, 58); }
  carrinho() { for (let i = 0; i < 5; i++) this.tom(90 + Math.random() * 40, .09, .16, 'triangle', i * .13); this.tom(100, .25, .6, 'sine', .72, 45); this.chiado(.12, .3, 500, .8, .72); }
  trem() { const c = this.ctx; if (!c) return; this.chiado(6.5, .20, 160, .6, 0, 'lowpass', 340); for (let i = 0; i < 15; i++) { const t = .6 + i * .38; this.tom(82, .1, .22, 'sine', t, 50); this.tom(82, .1, .16, 'sine', t + .12, 50); } this.tom(466, 1.3, .035, 'sawtooth', .1, 452); this.tom(554, 1.3, .03, 'sawtooth', .1, 540); }
  ruim() { this.tom(220, .4, .12, 'triangle', 0, 155); this.tom(165, .6, .12, 'triangle', .14, 110); }
  bom() { [523, 659, 784].forEach((f, i) => this.tom(f, .3, .07, 'triangle', i * .08)); }
  porta() { this.chiado(1.3, .35, 260, .9, 0, 'bandpass', 900); this.tom(70, .4, .8, 'sine', 1.2, 34); }
  fala(voz: number) { this.tom(voz * (.92 + Math.random() * .2), .055, .035, 'triangle', 0, voz * .9); }
  tique() { this.tom(1700, .03, .03, 'square'); }
  // valsa lenta em ré menor, tocada por uma "sanfona" de duas ondas
  private valsa() {
    const c = this.ctx; if (!c || c.state !== 'running' || this.vol.musica <= 0) { this.prox = 0; return; } if (!this.prox) this.prox = c.currentTime + .1; const bt = .46;
    const H = [[146.8, 293.7, 349.2, 440], [110, 277.2, 329.6, 440], [116.5, 293.7, 349.2, 466.2], [110, 261.6, 329.6, 392], [98, 293.7, 349.2, 392], [146.8, 293.7, 349.2, 440], [110, 277.2, 329.6, 392], [146.8, 293.7, 349.2, 440]]; const Me = [587.3, 0, 523.3, 440, 0, 466.2, 392, 0, 440, 349.2, 0, 0, 392, 440, 349.2, 0, 329.6, 293.7, 329.6, 0, 277.2, 293.7, 0, 0];
    while (this.prox < c.currentTime + .6) {
      const t = this.prox - c.currentTime, a = H[((this.passo / 3) | 0) % 8], p = this.passo % 3; if (p === 0) this.tom(a[0], .9, .16, 'sine', t, a[0], this.musica); else for (const f of a.slice(1)) this.tom(f, .26, .028, 'triangle', t, f, this.musica);
      const mel = Me[this.passo % 24]; if (mel && ((this.passo / 24) | 0) % 3 !== 2) { this.tom(mel, .85, .040, 'sawtooth', t, mel, this.musica); this.tom(mel * 1.006, .85, .035, 'triangle', t, mel, this.musica); }
      this.passo++; this.prox += bt;
    }
  }
}
export const som = new Som();

// Som do jogo. Os sons são sintetizados por arte/som/*.py e guardados em public/som; a banda toca nota por nota, seguindo a partitura.
// Nada aqui pode parar o jogo: sem rede, sem áudio ou antes de carregar, cada método só fica em silêncio.
type Mat = 'madeira' | 'metal' | 'pano' | 'barro' | 'papel' | 'couro';
type Nota = [t: number, inst: number, midi: number, dur: number, forca: number, liga: number];
export interface Musica { dur: number; laco: boolean; g: number; ev: Nota[]; tn: Nota[]; comp: number[] }
interface Mapa { marca: number; folga: number; eco: number; efeitos: Record<string, [number, number, number]>; banda: Record<string, [number, number]>; ambiente: Record<string, [number, number, number]>; inst: [string, number, number, number][] }
const PASTA = './som/', AR = ['chuva', 'goteira', 'vento', 'zumbido', 'patio'] as const; type Ar = Record<typeof AR[number], number>;
const NOITES: Ar[] = [ // ambiente de cada noite: a chuva começa mansa e vai virando temporal; na sétima, quase para
  { chuva: .3, goteira: .16, vento: .1, zumbido: .09, patio: .3 }, { chuva: .36, goteira: .2, vento: .14, zumbido: .09, patio: .3 }, { chuva: .46, goteira: .2, vento: .24, zumbido: .12, patio: .26 }, { chuva: .28, goteira: .24, vento: .1, zumbido: .08, patio: .36 },
  { chuva: .36, goteira: .26, vento: .2, zumbido: .1, patio: .3 }, { chuva: .58, goteira: .24, vento: .42, zumbido: .13, patio: .22 }, { chuva: .16, goteira: .3, vento: .12, zumbido: .08, patio: .38 }];
const APAGAO: Ar = { chuva: .95, goteira: .5, vento: .95, zumbido: 0, patio: .3 };
const VOZES: Record<string, number> = { zulmira: 190, dalva: 215, otacilio: 105, teodoro: 130, iris: 230, bento: 98, ademar: 145, celina: 260, anselmo: 112, caetano: 125, celeste: 205, geral: 180 };
const PASSO: Record<string, number> = { otacilio: .15, bento: .145, celeste: .13, caetano: .125, zulmira: .12, celina: .105, dalva: .105, teodoro: .095, ademar: .092, anselmo: .108 }; // ritmo da fala, em segundos por sílaba

/** acha o clique de marca e devolve quanto o decodificador atrasou ou adiantou o arquivo */
export const desvio = (b: AudioBuffer, marca: number) => { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .24); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > .3) return i / b.sampleRate - marca - .0001; return 0; };
/** reverberação da plataforma, feita na hora (estéreo) */
const ecoDe = (c: BaseAudioContext, dur = 1.5) => { const n = (c.sampleRate * dur) | 0, b = c.createBuffer(2, n, c.sampleRate); let s = 7; for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let g = 0, e = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / c.sampleRate; g += (s / 1073741823.5 - 1 - g) * (.5 * Math.exp(-t * 2.2) + .06); d[i] = g * Math.exp(-t * 4.6) * Math.min(1, t / .012); e += d[i] * d[i]; } e = Math.sqrt(e); for (let i = 0; i < n; i++) d[i] /= e; } return b; };

/** toca uma partitura com as notas gravadas; serve ao jogo e ao teste (OfflineAudioContext) */
export class Banda {
  c: BaseAudioContext; m: Mapa; b: AudioBuffer; d: number; base: GainNode; tensa: GainNode; saida: GainNode; pans: AudioNode[][]; mus: Musica; t0: number; volta = 0; i = 0; j = 0; fim = false; notas: number[][];
  constructor(c: BaseAudioContext, m: Mapa, b: AudioBuffer, eco: AudioNode, destino: AudioNode, mus: Musica, t0: number, tensao = 0) {
    this.c = c; this.m = m; this.b = b; this.d = desvio(b, m.marca); this.mus = mus; this.t0 = t0; const g = (v: number, para: AudioNode) => { const x = c.createGain(); x.gain.value = v; x.connect(para); return x; };
    this.saida = g(mus.g, destino); this.saida.connect(eco); this.base = g(1, this.saida); this.tensa = g(tensao, this.saida);
    this.pans = [this.base, this.tensa].map(v => m.inst.map(([, , p]) => { if (!c.createStereoPanner) return v; const s = c.createStereoPanner(); s.pan.value = p; s.connect(v); return s; }));
    this.notas = m.inst.map(([q]) => Object.keys(m.banda).filter(k => k.startsWith(q + '.')).map(k => +k.split('.')[1]));
  }
  /** agenda tudo que começa antes de `ate` (relógio do contexto) */
  agenda(ate: number, comTensao: boolean) {
    const M = this.mus; if (this.fim) return;
    for (;;) {
      const o = this.t0 + this.volta * M.dur; while (this.i < M.ev.length && o + M.ev[this.i][0] < ate) this.nota(M.ev[this.i++], o, 0); while (this.j < M.tn.length && o + M.tn[this.j][0] < ate) { const e = M.tn[this.j++]; if (comTensao) this.nota(e, o, 1); }
      if (o + M.dur >= ate) return; if (!M.laco) { this.fim = this.i >= M.ev.length; return; } this.volta++; this.i = this.j = 0;
    }
  }
  /** depois de uma parada longa (aba escondida, música desligada) não toca atrasado: pula para o compasso atual */
  alcanca(agora: number) { const M = this.mus, pula = (l: Nota[], k: number, o: number) => { while (k < l.length && o + l[k][0] < agora - .03) k++; return k; }; while (M.laco && this.t0 + (this.volta + 1) * M.dur < agora) { this.volta++; this.i = this.j = 0; } const o = this.t0 + this.volta * M.dur; this.i = pula(M.ev, this.i, o); this.j = pula(M.tn, this.j, o); }
  private nota([t, i, midi, dur, forca, liga]: Nota, o: number, camada: number) {
    const c = this.c, [q, ganho, , solta] = this.m.inst[i], ns = this.notas[i]; let n = ns[0]; for (const k of ns) if (Math.abs(k - midi) < Math.abs(n - midi)) n = k; const [ini, comp] = this.m.banda[`${q}.${n}`], r = q === 'bate' ? 1 : 2 ** ((midi - n) / 12);
    const s = c.createBufferSource(), a = c.createGain(), t0 = Math.max(c.currentTime, o + t), pula = liga ? .07 : 0, v = ganho * (forca / 100) ** 1.3, total = (comp - pula) / r, fim = Math.min(dur + solta * 1.5, total); s.buffer = this.b; s.playbackRate.value = r;
    a.gain.value = liga ? 0 : v; // sem isto, a primeira amostra pode sair com ganho 1 e estalar
    if (liga) { a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(v, t0 + .035); } else a.gain.setValueAtTime(v, t0);
    if (dur < total) { a.gain.setValueAtTime(v, t0 + Math.max(.036, dur)); a.gain.setTargetAtTime(0, t0 + Math.max(.036, dur), solta / 3); }
    s.connect(a).connect(this.pans[camada][i]); s.start(t0, ini + this.d + pula, total * r); s.stop(t0 + Math.max(.05, fim) + .02); s.onended = () => a.disconnect();
  }
  some(em = 1.6) { const t = this.c.currentTime; this.fim = true; this.saida.gain.setTargetAtTime(0, t, em / 4); setTimeout(() => this.saida.disconnect(), em * 1000 + 400); }
}

class Som {
  ctx: AudioContext | null = null; efeitos!: GainNode; musica!: GainNode; ar!: GainNode; vol = { som: .8, musica: .5 }; mapa: Mapa | null = null; partitura: Record<string, Musica> | null = null; pronto = { efeitos: false, musica: false, ambiente: false };
  private baixou: Record<string, Promise<ArrayBuffer | null>> = {}; private fx: AudioBuffer | null = null; private notas: AudioBuffer | null = null; private banda: Banda | null = null; private abafa!: GainNode; private eco!: GainNode; private camadas: Partial<Record<keyof Ar, GainNode>> = {}; private dfx = 0;
  private n = 1; private tens = 0; private breu = false; private toca = ''; private peca = ''; private ult: Record<string, number> = {}; private vivos = 0; private fila: [string, number, number, number][] = []; private falou = 0; private frase = 0; private relogio = 0; private longe = 0; private acaba = 0;
  constructor() { if (typeof window !== 'undefined') { const vai = () => setTimeout(() => { this.baixa('mapa.json'); this.baixa('efeitos.mp3'); }, 1200); document.readyState === 'complete' ? vai() : addEventListener('load', vai, { once: true }); } } // só adianta o download, depois da primeira tela
  private baixa(nome: string) { return this.baixou[nome] ??= fetch(PASTA + nome).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(b => { if (!b) delete this.baixou[nome]; return b; }); }

  /** chamar em todo toque: cria o áudio no primeiro e o acorda se o aparelho o tiver parado */
  ligar() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden && this.vol.som + this.vol.musica > 0) this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
    const c = this.ctx, g = (v: number, para: AudioNode) => { const x = c.createGain(); x.gain.value = v; x.connect(para); return x; }, lim = c.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 16; lim.attack.value = .002; lim.release.value = .16; lim.connect(g(.72, c.destination)); // só segura o pico de sons empilhados
    this.efeitos = g(0, lim); this.ar = g(1, this.efeitos); this.musica = g(0, lim); this.abafa = g(1, this.musica); const cv = c.createConvolver(); cv.normalize = false; cv.buffer = ecoDe(c); this.eco = g(.2, cv); cv.connect(this.abafa);
    this.volumes(this.vol.som, this.vol.musica); c.resume?.().catch(() => {}); this.carrega(); this.relogio = window.setInterval(() => this.passo(), 180);
  }
  podeMusica = () => {};
  private vez = new Promise<void>(r => (this.podeMusica = r));
  private async carrega() {
    const c = this.ctx!, abre = async (nome: string) => { for (let k = 0; k < 3; k++) { const b = await this.baixa(nome); if (b) try { return await c.decodeAudioData(b.slice(0)); } catch { return null; } await new Promise(r => setTimeout(r, 2500 * (k + 1))); } return null; }, le = async (nome: string) => { for (let k = 0; k < 3; k++) { const b = await this.baixa(nome); if (b) try { return JSON.parse(new TextDecoder().decode(b)); } catch { return null; } await new Promise(r => setTimeout(r, 2500 * (k + 1))); } return null; };
    this.mapa = await le('mapa.json'); const m = this.mapa; if (!m) return;
    const f = await abre('efeitos.mp3'); if (f) { this.dfx = desvio(f, m.marca); this.fx = f; this.pronto.efeitos = true; for (const [k, t, g, p] of this.fila) if (c.currentTime - t < .4) this.som(k, g, 0, p); } this.fila = []; delete this.baixou['efeitos.mp3'];
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return; // economia de dados ligada: só os efeitos
    const a = await abre('ambiente.mp3'); if (a) { const d = desvio(a, m.marca), t = c.currentTime + .05; for (const k of AR) { const [ini, , laco] = m.ambiente[k], v = c.createGain(); v.gain.value = 0; v.connect(this.ar); this.camadas[k] = v; for (const lado of k === 'zumbido' ? [0] : [-.7, .7]) { const s = c.createBufferSource(); s.buffer = a; s.loop = true; s.loopStart = ini + d + m.folga * .5; s.loopEnd = s.loopStart + laco; if (lado && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = lado; s.connect(p).connect(v); } else s.connect(v); s.start(t, s.loopStart + (lado > 0 ? laco * .43 : 0)); } } this.pronto.ambiente = true; this.clima(3); } delete this.baixou['ambiente.mp3'];
    await Promise.race([this.vez, new Promise(r => setTimeout(r, 9000))]); // a música espera a vez: primeiro, tudo o que se joga
    this.partitura = await le('partitura.json'); if (!this.partitura) return; this.notas = await abre('banda.mp3'); delete this.baixou['banda.mp3']; this.pronto.musica = !!this.notas; this.passo();
  }
  volumes(s: number, m: number) { this.vol = { som: s, musica: m }; if (!this.ctx) return; const t = this.ctx.currentTime; this.efeitos.gain.setTargetAtTime(s, t, .03); this.musica.gain.setTargetAtTime(m, t, .03); if (document.hidden) return; if (s + m <= 0) this.ctx.suspend().catch(() => {}); else if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); } // tudo mudo: o áudio dorme e não gasta bateria

  // ---------- efeitos: sorteia uma variação (nunca a mesma duas vezes seguidas) e muda um fio de tom e força
  private som(nome: string, g = 1, atraso = 0, pan = 0, solto = .03): AudioBufferSourceNode | null {
    const c = this.ctx; if (!c) return null; const m = this.mapa, b = this.fx; if (!m || !b) { if (this.fila.length < 6) this.fila.push([nome, c.currentTime, g, pan]); return null; } if (this.vol.som <= 0 || c.state === 'closed' || this.vivos > 26) return null;
    let n = 0; while (m.efeitos[`${nome}.${n}`]) n++; if (!n) return null; let k = (Math.random() * n) | 0; if (n > 1 && k === this.ult[nome]) k = (k + 1) % n; this.ult[nome] = k; const [ini, dur, v] = m.efeitos[`${nome}.${k}`];
    const s = c.createBufferSource(), a = c.createGain(), t = c.currentTime + atraso; s.buffer = b; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * solto; a.gain.value = Math.min(1.18, v * g * (1 - Math.random() * solto * 4)); let fim: AudioNode = a; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; a.connect(p); fim = p; } s.connect(a); fim.connect(this.efeitos); this.vivos++; s.onended = () => { this.vivos--; fim.disconnect(); }; s.start(t, Math.max(0, ini + this.dfx), dur); return s;
  }
  pegar(m: Mat) { this.som('pegar_' + m); }
  soltar(m: Mat) { this.som('soltar_' + m); }
  naoCabe() { this.som('naoCabe'); }
  girar() { this.som('girar'); }
  virar() { this.som('virar'); }
  lupa() { this.som('lupa'); }
  pista() { this.som('pista', 1, 0, 0, 0); }
  carimbo() { this.som('carimbo', 1, 0, 0, .02); }
  moeda(n = 3) { for (let i = 0; i < Math.min(9, n); i++) this.som('moeda', .75 + Math.random() * .25, i * .075 + Math.random() * .025, (Math.random() - .5) * .5, .05); }
  gaveta() { this.som('gaveta'); }
  papel() { this.som('papel'); }
  sino() { this.som('sino', 1, 0, -.3, .004); }
  interruptor() { this.som('interruptor'); }
  carrinho() { this.som('carrinho', 1, 0, -.35); }
  trem() { const s = this.som('trem', 1, 0, 0, .01), c = this.ctx; if (!s || !c || !c.createStereoPanner) return; const p = c.createStereoPanner(), t = c.currentTime; p.pan.setValueAtTime(.75, t); p.pan.linearRampToValueAtTime(-.75, t + 6.4); s.disconnect(); const a = c.createGain(); a.gain.value = this.mapa!.efeitos['trem.0'][2]; s.connect(a).connect(p).connect(this.efeitos); s.addEventListener('ended', () => p.disconnect()); this.recua(.5, 5); }
  ruim() { this.som('ruim', 1, 0, 0, 0); }
  bom() { this.som('bom', 1, 0, 0, 0); }
  porta() { this.som('porta', 1, 0, 0, .015); }
  tique() { this.som('tique'); }
  trovao() { this.som('trovao', this.breu ? 1 : .8, 0, (Math.random() - .5) * .8, .08); }
  rasga() { this.som('rasga'); }
  martelo() { this.som('martelo', 1, 0, 0, .01); this.recua(.45, 1.2); }
  cachorro(tipo: 'choro' | 'latido' | 'ronco') { this.som('cao_' + tipo, 1, 0, .2, .04); if (tipo === 'latido' && Math.random() < .6) this.som('cao_latido', .8, .27 + Math.random() * .06, .2, .04); }
  /** murmúrio de quem fala. `voz` é o tom de PESSOAS; `quem` (opcional) escolhe a pessoa pelo nome. Pode ser chamado a cada letra: ele mesmo guarda o ritmo. */
  fala(voz: number, quem?: string) {
    const c = this.ctx; if (!c) return; let q = quem && VOZES[quem] ? quem : 'geral'; if (q === 'geral' && voz !== 180) for (const k in VOZES) if (Math.abs(VOZES[k] - voz) < Math.abs(VOZES[q] - voz)) q = k;
    const t = c.currentTime; if (t < this.falou) return; if (t - this.falou > .3) this.frase = 0; this.falou = t + (PASSO[q] ?? .12) * (.88 + Math.random() * .3); const s = this.som('voz_' + q, this.frase % 4 === 0 ? 1 : .8, 0, .06, 0); if (s) s.playbackRate.value *= (1.06 - Math.min(9, this.frase) * .012) * (.97 + Math.random() * .07); this.frase++; this.recua(.72, .25);
  }
  /** a música abre espaço por um instante */
  private recua(v: number, dur: number) { const c = this.ctx; if (!c) return; const g = this.abafa.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .06); g.setTargetAtTime(1, t + dur, .5); }

  // ---------- noite, tensão, apagão e finais
  /** 1 a 7: troca a música e o ambiente (e cancela apagão, tensão e final anteriores) */
  noite(n: number) { this.n = Math.max(1, Math.min(7, Math.round(n) || 1)); this.breu = false; this.peca = ''; this.tensao(0); this.clima(3); this.passo(); }
  /** 0 a 1: o relógio perto do último trem. Pode ser chamado a cada mudança de hora. */
  tensao(v: number) { this.tens = Math.max(0, Math.min(1, v || 0)); if (this.ctx && this.banda) this.banda.tensa.gain.setTargetAtTime(this.tens, this.ctx.currentTime, .7); }
  apagao(ligado: boolean) { if (this.breu === ligado) return; this.breu = ligado; this.clima(ligado ? .5 : 1.2); this.passo(); }
  final(tipo: 'fica' | 'viaja' | 'mercado') { this.encerra(tipo); }
  derrota() { this.encerra('derrota'); }
  private encerra(t: string) { this.breu = false; this.peca = t; this.toca = ''; this.tensao(0); this.clima(2); this.passo(); }
  private clima(em: number) { const c = this.ctx; if (!c || !this.pronto.ambiente) return; const a = this.breu ? APAGAO : NOITES[this.n - 1], k = this.peca ? .5 : 1; for (const x of AR) this.camadas[x]!.gain.setTargetAtTime(a[x] * k, c.currentTime, x === 'zumbido' && this.breu ? .03 : em / 3); }
  /** cinco vezes por segundo: agenda as próximas notas e, de vez em quando, um som da estação ao longe */
  private passo() {
    const c = this.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime;
    if (this.fx && !this.peca) { if (!this.longe) this.longe = t + 14 + Math.random() * 20; else if (t > this.longe) { this.longe = t + 28 + Math.random() * 45; this.som(['longe_apito', 'longe_engate', 'longe_sapo', 'longe_sapo'][(Math.random() * 4) | 0], .9, 0, Math.random() * 1.4 - .7, .05); } }
    if (!this.notas || !this.partitura || !this.mapa) return; const quer = this.peca || (this.breu ? 'apagao' : String(this.n));
    if (quer !== this.toca) { this.banda?.some(this.peca ? .8 : 1.8); this.toca = quer; const m = this.partitura[quer]; this.banda = m ? new Banda(c, this.mapa, this.notas, this.eco, this.abafa, m, t + (this.acaba++ ? .7 : .15), this.tens) : null; }
    if (!this.banda) return; this.banda.alcanca(t); if (this.vol.musica > 0) this.banda.agenda(t + 1.3, this.tens > .01);
  }
}
export const som = new Som();

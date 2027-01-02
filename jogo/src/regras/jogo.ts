// O jogo inteiro em regras puras: estado em JSON + agir(estado, ação) → eventos. Nada aqui sabe desenhar.
import { ECO } from '../dados/economia.ts';
import { OBJETOS, pelo, oObj, type Variante, type Vista } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import { ROTEIROS, FISCAL, CARTAS, TIO, TRENS, ZULMIRA, type Resp } from '../dados/falas.ts';
import { sortear } from './sorteio.ts';
import { cabe, encaixar, type Lugar, type NaGrade } from './estante.ts';
import { Extenso } from './extenso.ts';

export interface Objeto { uid: string; tipo: string; v: Variante; prazo: number | null; origem: string; bilhete?: string; marcas: string[]; lugar: Lugar | null; prometido?: string }
export type TipoVisita = 'reclama' | 'cena' | 'oferta' | 'pedido' | 'guarda' | 'compra';
export interface Visita { id: string; pessoa: string; tipo: TipoVisita; alvo?: string; letra?: string; verdade?: boolean }
export interface Pechincha { limite: number; oferta: number; paciencia: number; rodadas: number; provas: number; mostradas: string[]; fechou: number | null; notou: boolean }
export interface Mesa { visita: Visita; item: string | null; modo: 'normal' | 'cobra' | 'sem'; perguntou: boolean; erros: number; oferta: number; subiu: boolean; pech: Pechincha | null; carimbo: 'sim' | 'nao' | null }
export type Fase = 'carrinho' | 'balcao' | 'fechamento' | 'carta' | 'derrota' | 'fim';
export interface Destino { tipo: string; uid: string; como: 'devolvido' | 'golpe' | 'cedo' | 'legal' | 'perdido' | 'dado'; noite: number; preco: number; para: string }
export interface Estado {
  versao: 1; semente: number; rng: number; noite: number; fase: Fase; caixa: number; confianca: number; suspeita: number; fiado: number; fiou: number;
  minutos: number; carrinho: Objeto[]; estante: Objeto[]; fila: Visita[]; vez: number; mesa: Mesa | null; destinos: Destino[]; fatos: Record<string, any>;
  cartas: [string, string][]; ditas: Record<string, number>; trem: Record<number, string>; livro: { noite: number; texto: string; valor: number }[]; derrota: { causa: string; x: number } | null; perguntas: number;
}
export type Acao =
  | { t: 'guardar'; uid: string; lugar: Lugar } | { t: 'tirar'; uid: string } | { t: 'abrir' }
  | { t: 'trazer'; uid: string } | { t: 'devolver' } | { t: 'achar'; marca: string } | { t: 'perguntar'; marca: string }
  | { t: 'carimbar'; qual: 'sim' | 'nao' } | { t: 'desfazer' } | { t: 'confirmar' } | { t: 'seguir' }
  | { t: 'propor'; preco: number } | { t: 'mostrar'; marca: string }
  | { t: 'trem'; id: string } | { t: 'dormir' } | { t: 'levantar' };
export type Evento =
  | { t: 'entra'; pessoa: string; modo: string } | { t: 'fala'; quem: string; texto: string } | { t: 'reacao'; tipo: 'sorri' | 'pensa' | 'aperta' | 'recua' | 'nega' }
  | { t: 'dinheiro'; d: number; por: string } | { t: 'confianca'; d: number } | { t: 'suspeita'; d: number } | { t: 'item'; uid: string; para: 'pessoa' | 'estante' | 'balcao' | 'lixo' }
  | { t: 'sai'; pessoa: string; feliz: boolean } | { t: 'pista'; marca: string } | { t: 'fila'; perdidos: number } | { t: 'fase'; fase: Fase } | { t: 'tempo'; d: number } | { t: 'oferta'; preco: number };

// ---------- criação ----------
const nova = (uid: string, tipo: string, prazo: number | null, origem: string, v: Partial<Variante> = {}, extra: Partial<Objeto> = {}): Objeto => ({ uid, tipo, v: { def: false, letra: '', ...v }, prazo, origem, marcas: [], lugar: null, ...extra });
export function novaCampanha(semente: number): Estado {
  const e: Estado = { versao: 1, semente, rng: semente | 0, noite: 1, fase: 'carrinho', caixa: ECO.caixa, confianca: ECO.confianca, suspeita: ECO.suspeita, fiado: 0, fiou: 0, minutos: 0, carrinho: [], estante: [], fila: [], vez: 0, mesa: null, destinos: [], fatos: {}, cartas: [], ditas: {}, trem: {}, livro: [], derrota: null, perguntas: 0 };
  const s = () => sortear(e); const def = (t: string) => s() < (OBJETOS[t].chance ?? 0);
  const f = e.fatos; f.bentoVem = s() < .6; f.ademarVerdade = s() < .5; f.letra = s() < .5 ? 'ap' : 'jb'; f.teodoroVerdade = s() < .5; f.aliancaNova = !f.teodoroVerdade && s() < .5; f.celinaVem = s() < .85;
  f.def = Object.fromEntries(['radio', 'relogio', 'camera', 'livro', 'filtro', 'bule', 'broche', 'santo', 'acordeao'].map(t => [t, def(t)]));
  e.estante = [
    { ...nova('gcb', 'guardachuva', 2, 'Banco da plataforma 1', { letra: 'b' }), lugar: { l: 0, c: 0, giro: 0 } },
    { ...nova('radio', 'radio', 2, 'Deixado no balcão', { def: f.def.radio }, { bilhete: 'O dono vem amanhã.' }), lugar: { l: 3, c: 4, giro: 0 } },
  ];
  e.carrinho = [nova('gca', 'guardachuva', 3, 'Trem das 19h', { letra: 'dm' }), nova('mala', 'mala', null, 'Trem de Serra Velha', {}, { bilhete: 'Não vender.' })];
  e.fila = filaDaNoite(e); e.cartas = [['Tio Vicente', TIO.inicio]]; return e;
}
function carrinhoDaNoite(e: Estado): Objeto[] {
  const d = e.fatos.def, t = e.trem[e.noite];
  if (e.noite === 2) return [
    ...(e.fatos.malaVolta ? [nova('mala', 'mala', null, 'Devolvida por T.', {}, { bilhete: 'Não vender.' })] : []),
    t === 'serra' ? nova('acordeao', 'acordeao', 4, 'Misto da Serra', { def: d.acordeao }) : nova('camera', 'camera', 4, 'Noturno de Salinas', { def: d.camera }),
    nova('livro', 'livro', 2, 'Sala de espera', { def: d.livro }), nova('relogio', 'relogio', 4, 'Trem de Salinas, vagão 3', { def: d.relogio, letra: e.fatos.letra }), nova('broche', 'broche', 3, 'Plataforma 2', { def: d.broche })];
  if (e.noite === 3) return [
    t === 'carga' ? nova('filtro', 'filtro', 2, 'Cargueiro da Serra', { def: d.filtro }) : nova('santo', 'santo', 2, 'Expresso do Litoral', { def: d.santo }),
    nova('bule', 'bule', 2, t === 'carga' ? 'Cargueiro da Serra' : 'Expresso do Litoral', { def: d.bule }), nova('alianca', 'alianca', 5, 'Pia do banheiro', { def: e.fatos.aliancaNova })];
  return [];
}
function filaDaNoite(e: Estado): Visita[] {
  const f = e.fatos;
  if (e.noite === 1) return [{ id: 'dalva1', pessoa: 'dalva', tipo: 'reclama', alvo: 'guardachuva', letra: 'dm', verdade: true }, { id: 'otacilio1', pessoa: 'otacilio', tipo: 'cena' }, { id: 'teodoro1', pessoa: 'teodoro', tipo: 'reclama', alvo: 'mala', verdade: false }, { id: 'iris1', pessoa: 'iris', tipo: 'oferta', alvo: 'radio' }];
  if (e.noite === 2) return [{ id: 'otacilio2', pessoa: 'otacilio', tipo: 'pedido', alvo: 'guardachuva' }, { id: 'ademar2', pessoa: 'ademar', tipo: 'reclama', alvo: 'relogio', verdade: f.ademarVerdade }, ...(f.bentoVem ? [{ id: 'bento2', pessoa: 'bento', tipo: 'reclama', alvo: 'radio', verdade: true } as Visita] : []), { id: 'iris2', pessoa: 'iris', tipo: 'oferta' }, { id: 'celina2', pessoa: 'celina', tipo: 'guarda', alvo: 'broche', verdade: true }];
  return [{ id: 'caetano3', pessoa: 'caetano', tipo: 'compra' }, { id: 'teodoro3', pessoa: 'teodoro', tipo: 'reclama', alvo: 'alianca', verdade: f.teodoroVerdade }, { id: 'iris3', pessoa: 'iris', tipo: 'oferta', alvo: 'broche' },
    ...(e.confianca >= 25 ? [{ id: 'celeste3', pessoa: 'celeste', tipo: 'compra' } as Visita] : []), ...(f.celinaVem ? [{ id: 'celina3', pessoa: 'celina', tipo: 'reclama', alvo: 'broche', verdade: true } as Visita] : [])];
}

// ---------- consultas ----------
export const objeto = (e: Estado, uid: string | null) => e.estante.find(o => o.uid === uid) ?? null;
export const vistas = (o: Objeto): { nome: string; vista: Vista }[] => Object.entries(OBJETOS[o.tipo].vistas(o.v)).filter(([, v]) => v).map(([nome, vista]) => ({ nome, vista: vista as Vista }));
export const marcasDe = (o: Objeto) => vistas(o).flatMap(v => Object.values(v.vista.marcas));
export const vencido = (e: Estado, o: Objeto) => o.prazo !== null && o.prazo < e.noite;
export const naGrade = (e: Estado): NaGrade[] => e.estante.filter(o => o.lugar).map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma, lugar: o.lugar! }));
export const taxa = (e: Estado) => ECO.taxa(e.noite) + e.fiado + (e.noite === ECO.noites ? ECO.parcela : 0);
export const falta = (e: Estado) => Math.max(0, taxa(e) - e.caixa);
export const alvoCerto = (vi: Visita, o: Objeto) => vi.alvo === o.tipo && (!vi.letra || vi.letra === o.v.letra) && (vi.id !== 'otacilio2' || true);
export function textoPrazo(e: Estado, o: Objeto): string {
  if (o.prazo === null) return 'sem prazo'; const d = o.prazo - e.noite;
  return d < 0 ? 'VENCIDO' : d === 0 ? 'vence hoje' : d === 1 ? 'vence amanhã' : `vence em ${d} noites`;
}
export function rotulos(m: Mesa): [string, string] {
  if (m.modo === 'cobra') return ['VENDI', 'NÃO CHEGOU']; if (m.modo === 'sem') return ['', 'BOA NOITE'];
  switch (m.visita.tipo) { case 'oferta': return ['VENDIDO', 'NÃO VENDO']; case 'compra': return ['VENDIDO', 'HOJE NÃO']; case 'guarda': return ['GUARDO', 'NÃO GUARDO']; case 'pedido': return ['LEVE ESTE', 'HOJE NÃO']; default: return ['DEVOLVIDO', 'NEGADO']; }
}
export const rotulosDe = (e: Estado): [string, string] => { const m = e.mesa!; const r = rotulos(m); if (m.modo === 'cobra' && e.destinos.some(d => d.tipo === m.visita.alvo && d.como === 'perdido')) r[0] = 'SE PERDEU'; return r; };
/** O carimbo "sim" pode descer? */
export function podeSim(e: Estado): boolean {
  const m = e.mesa; if (!m || m.modo === 'sem') return false; if (m.modo === 'cobra') return true; const o = objeto(e, m.item); if (!o) return false;
  if (m.visita.tipo === 'compra') return m.pech?.fechou != null; if (m.visita.tipo === 'reclama' && m.visita.verdade === false) return true; return alvoCerto(m.visita, o);
}

// ---------- motor ----------
export function agir(e: Estado, a: Acao): Evento[] {
  const ev: Evento[] = [];
  const m = e.mesa, vi = m?.visita, R = vi ? ROTEIROS[vi.id] : null;
  const fala = (quem: string, texto: string | undefined, v: Record<string, string> = {}) => { if (!texto) return; const s = texto.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '?'); if (e.ditas[s]) return; e.ditas[s] = e.noite; ev.push({ t: 'fala', quem, texto: s }); };
  const verso = (r: Resp | undefined) => typeof r === 'string' || !r ? (r as string) : vi!.verdade ? r.v : r.m;
  const din = (d: number, por: string) => { d = Math.round(d); if (!d) return; e.caixa += d; e.livro.push({ noite: e.noite, texto: por, valor: d }); ev.push({ t: 'dinheiro', d, por }); };
  const conf = (d: number) => { if (!d) return; e.confianca = Math.max(0, Math.min(100, e.confianca + d)); ev.push({ t: 'confianca', d }); };
  const susp = (d: number) => { if (!d) return; const n = Math.max(0, Math.min(100, e.suspeita + d)); d = n - e.suspeita; e.suspeita = n; if (d) ev.push({ t: 'suspeita', d }); };
  const tempo = (d: number) => { e.minutos += d; ev.push({ t: 'tempo', d }); };
  const carta = (k: string) => { const c = CARTAS[k]; if (c && !e.ditas['c:' + k]) { e.ditas['c:' + k] = e.noite; e.cartas.push(c); } };
  const some = (o: Objeto, como: Destino['como'], para: string, preco = 0) => { e.estante = e.estante.filter(x => x !== o); e.carrinho = e.carrinho.filter(x => x !== o); e.destinos.push({ tipo: o.tipo, uid: o.uid, como, noite: e.noite, preco, para }); ev.push({ t: 'item', uid: o.uid, para: como === 'perdido' ? 'lixo' : 'pessoa' }); };
  const perde = (causa: string, x = 0) => { e.derrota = { causa, x }; e.fase = 'derrota'; e.mesa = null; ev.push({ t: 'fase', fase: 'derrota' }); };
  const valor = (o: Objeto) => OBJETOS[o.tipo].valor;
  const precoIris = (o: Objeto, sobe: boolean) => { const base = vi!.id === 'iris3' && o.tipo === 'broche' ? 150 : vi!.id === 'iris1' ? 45 : Math.round(valor(o) * ECO.vendaCedo.fator * (o.v.def ? .85 : .95) / 5) * 5; return sobe ? (base === 150 ? 180 : Math.round(base * 1.2 / 5) * 5) : base; };
  const fechaBalcao = () => {
    e.mesa = null; e.fase = 'fechamento'; ev.push({ t: 'fase', fase: 'fechamento' });
    if (e.confianca <= 0) return perde('confianca'); if (e.suspeita >= ECO.interdicao) return perde('interdicao');
  };
  const proximo = () => {
    e.vez++; e.mesa = null; if (e.confianca <= 0) return perde('confianca'); if (e.suspeita >= ECO.interdicao) return perde('interdicao');
    if (e.vez >= e.fila.length) return fechaBalcao();
    if (e.minutos >= ECO.limite[e.noite]) {
      const n = e.fila.slice(e.vez); for (const v of n) { conf(ECO.perdeTrem); if (v.id === 'celina3') e.fatos.celinaTarde = true; }
      e.vez = e.fila.length; ev.push({ t: 'fila', perdidos: n.length }); return fechaBalcao();
    }
    chega();
  };
  const chega = () => {
    const v = e.fila[e.vez], r = ROTEIROS[v.id]; const me: Mesa = e.mesa = { visita: v, item: null, modo: 'normal', perguntou: false, erros: 0, oferta: 0, subiu: false, pech: null, carimbo: null };
    if (v.id !== 'otacilio1') tempo(ECO.tempo.atender);
    if (v.tipo === 'oferta') {
      if (!v.alvo) { const c = e.estante.filter(o => o.prazo !== null && !vencido(e, o) && !['broche', 'guardachuva', 'mala'].includes(o.tipo)).sort((x, y) => valor(y) - valor(x))[0]; if (c) v.alvo = c.tipo; }
      const o = e.estante.find(x => x.tipo === v.alvo); if (!o) me.modo = 'sem'; else { me.oferta = o ? (() => { const k = v.id === 'iris3' ? 150 : v.id === 'iris1' ? 45 : Math.round(valor(o) * ECO.vendaCedo.fator * (o.v.def ? .85 : .95) / 5) * 5; return k; })() : 0; }
    } else if (v.alvo && !e.estante.some(o => alvoCerto(v, o))) me.modo = v.tipo === 'reclama' && r.cobra ? 'cobra' : 'sem';
    if (v.id === 'teodoro1' && me.modo !== 'normal') me.modo = 'sem';
    ev.push({ t: 'entra', pessoa: v.pessoa, modo: me.modo });
    if (me.modo === 'cobra') fala(v.pessoa, r.cobra); else if (me.modo === 'sem') fala(v.pessoa, r.sem ?? r.entra); else fala(v.pessoa, r.entra, { P: Extenso(me.oferta || 1), pelo: v.alvo ? pelo(v.alvo) : '' });
  };

  switch (a.t) {
    // ----- carrinho e estante
    case 'guardar': {
      const o = [...e.carrinho, ...e.estante].find(x => x.uid === a.uid); if (!o || (m && m.item === o.uid)) break;
      if (!cabe(naGrade(e), o.uid, OBJETOS[o.tipo].forma, a.lugar)) break;
      o.lugar = a.lugar; if (e.carrinho.includes(o)) { e.carrinho = e.carrinho.filter(x => x !== o); e.estante.push(o); } ev.push({ t: 'item', uid: o.uid, para: 'estante' }); break;
    }
    case 'tirar': { const o = e.estante.find(x => x.uid === a.uid); if (o && e.fase === 'carrinho') { o.lugar = null; e.estante = e.estante.filter(x => x !== o); e.carrinho.push(o); } break; }
    case 'abrir': {
      if (e.fase !== 'carrinho' || (e.noite === 1 && e.carrinho.length)) break;
      for (const o of [...e.carrinho]) { some(o, 'perdido', 'trem'); }
      e.fase = 'balcao'; e.vez = 0; ev.push({ t: 'fase', fase: 'balcao' }); chega(); break;
    }
    // ----- atendimento
    case 'trazer': {
      const o = objeto(e, a.uid); if (!m || !o || m.carimbo || m.item === a.uid || vi!.tipo === 'cena') break; m.item = o.uid; m.pech = null; ev.push({ t: 'item', uid: o.uid, para: 'balcao' });
      if (m.modo !== 'normal') break;
      if (vi!.tipo === 'compra') {
        if (o.prazo === null) { fala(vi!.pessoa, R!.mala); ev.push({ t: 'reacao', tipo: 'nega' }); break; }
        const p = PESSOAS[vi!.pessoa], P = ECO.pechincha; const L = valor(o) * (o.v.def ? P.defeito : 1) * (.85 + .08 * (p.interesse![o.tipo] ?? 0)) * (e.confianca >= 70 ? 1.05 : 1) * (vencido(e, o) ? 1 : 1.12) * (.95 + sortear(e) * .10);
        m.pech = { limite: L, oferta: Math.round(L * P.abre), paciencia: P.paciencia, rodadas: 0, provas: 0, mostradas: [], fechou: null, notou: false };
        fala(vi!.pessoa, R!.abre, { P: Extenso(m.pech.oferta) }); ev.push({ t: 'oferta', preco: m.pech.oferta }, { t: 'reacao', tipo: 'pensa' });
      } else if (!alvoCerto(vi!, o)) { if (m.erros < 2) fala(vi!.pessoa, R!.errado?.[m.erros]); m.erros++; ev.push({ t: 'reacao', tipo: 'nega' }); }
      break;
    }
    case 'devolver': if (m && !m.carimbo && m.item) { ev.push({ t: 'item', uid: m.item, para: 'estante' }); m.item = null; m.pech = null; } break;
    case 'achar': { const o = m && objeto(e, m.item); if (!o || o.marcas.includes(a.marca) || !marcasDe(o).some(x => x.ponto === a.marca)) break; o.marcas.push(a.marca); tempo(ECO.tempo.pista); ev.push({ t: 'pista', marca: a.marca }); break; }
    case 'perguntar': {
      const o = m && objeto(e, m.item); if (!m || !o || m.perguntou || m.modo !== 'normal' || vi!.tipo === 'compra' || m.carimbo) break; if (a.marca !== 'etiqueta' && !o.marcas.includes(a.marca)) break;
      if (!alvoCerto(vi!, o)) break;
      const k = a.marca, q = R!.pergunta; const r = (k === 'gravacao' && o.tipo === 'alianca' && o.v.def ? q.gravacao_nova : undefined) ?? (o.v.letra ? q[k + '_' + o.v.letra] : undefined) ?? (o.v.def ? q[k + '_def'] : undefined) ?? q[k]; if (!r) break;
      m.perguntou = true; e.perguntas++; tempo(ECO.tempo.pergunta); fala(vi!.pessoa, verso(r)); ev.push({ t: 'reacao', tipo: vi!.verdade === false ? 'aperta' : 'pensa' }); break;
    }
    case 'propor': {
      const p = m?.pech; if (!m || !p || p.fechou != null || m.carimbo) break; const P = ECO.pechincha, x = Math.round(a.preco); tempo(ECO.tempo.rodada); p.rodadas++;
      const o = objeto(e, m.item)!; const escondido = marcasDe(o).find(k => k.efeito === 'defeito' && o.marcas.includes(k.ponto) && !p.mostradas.includes(k.ponto));
      if (escondido && !p.notou && x > p.oferta && sortear(e) < P.nota) { p.notou = true; p.limite *= .9; p.paciencia--; fala(vi!.pessoa, R!.notou); ev.push({ t: 'reacao', tipo: 'aperta' }); conf(-2); if (p.paciencia > 0) break; }
      else if (x <= p.limite) { p.fechou = Math.max(x, p.oferta); if (p.rodadas === 1 && x <= p.oferta) { e.fatos.semPechincha = true; fala(vi!.pessoa, R!.primeira); } ev.push({ t: 'reacao', tipo: x <= p.limite * .85 ? 'sorri' : 'pensa' }, { t: 'oferta', preco: p.fechou }); break; }
      else if (x <= p.limite * 1.15) { p.paciencia--; const n = Math.round((p.oferta + p.limite) / 2); p.oferta = Math.max(p.oferta, n); if (p.paciencia > 0) { fala(vi!.pessoa, R!.pede![Math.min(p.rodadas - 1, 1)], { P: Extenso(p.oferta) }); ev.push({ t: 'oferta', preco: p.oferta }, { t: 'reacao', tipo: 'aperta' }); } }
      else { p.paciencia -= 2; if (p.paciencia > 0) { fala(vi!.pessoa, R!.recua![Math.min(p.rodadas - 1, 1)]); ev.push({ t: 'reacao', tipo: 'recua' }); } }
      if (p.paciencia <= 0) { fala(vi!.pessoa, R!.desiste); ev.push({ t: 'reacao', tipo: 'recua' }, { t: 'sai', pessoa: vi!.pessoa, feliz: false }); ev.push({ t: 'item', uid: m.item!, para: 'estante' }); proximo(); }
      break;
    }
    case 'mostrar': {
      const p = m?.pech, o = m && objeto(e, m.item); if (!m || !p || !o || p.fechou != null || p.mostradas.includes(a.marca) || !o.marcas.includes(a.marca)) break; const k = marcasDe(o).find(x => x.ponto === a.marca)!; p.mostradas.push(a.marca); tempo(ECO.tempo.pista);
      if (k.efeito === 'bom' && p.provas < 2) { p.limite *= 1 + ECO.pechincha.prova; fala(vi!.pessoa, R!.provaBoa![p.provas]); p.provas++; ev.push({ t: 'reacao', tipo: 'pensa' }); }
      else if (k.efeito === 'defeito') { conf(ECO.pechincha.contou); p.paciencia = Math.min(4, p.paciencia + 1); fala(vi!.pessoa, R!.provaRuim); ev.push({ t: 'reacao', tipo: 'sorri' }); }
      break;
    }
    case 'carimbar': if (m && !m.carimbo && vi!.tipo !== 'cena' && (a.qual === 'nao' || podeSim(e))) {
      // Íris sobe a oferta uma vez: o "não" vem antes de valer.
      if (a.qual === 'nao' && vi!.tipo === 'oferta' && m.modo === 'normal' && !m.subiu) { m.subiu = true; const o = e.estante.find(x => x.tipo === vi!.alvo)!; m.oferta = precoIris(o, true); fala(vi!.pessoa, R!.sobe, { P: Extenso(m.oferta) }); ev.push({ t: 'oferta', preco: m.oferta }, { t: 'reacao', tipo: 'pensa' }); break; }
      m.carimbo = a.qual;
    } break;
    case 'desfazer': if (m) m.carimbo = null; break;
    case 'seguir': if (m && vi!.tipo === 'cena') { ev.push({ t: 'sai', pessoa: vi!.pessoa, feliz: true }); proximo(); } break;
    case 'confirmar': {
      if (!m || !m.carimbo || !vi || !R) break; const sim = m.carimbo === 'sim', o = objeto(e, m.item), f = e.fatos; let feliz = sim;
      if (m.modo === 'cobra') {
        const d = [...e.destinos].reverse().find(x => x.tipo === vi.alvo)!; const perdido = d?.como === 'perdido', C = ECO.donoCobra; const mente = vi.verdade === false;
        if (sim) { fala(vi.pessoa, perdido ? R.perdeu : R.vendi); if (!mente) { conf(perdido ? C.perdeu : C.vendi); if (vi.id !== 'teodoro3') din(-Math.min(e.caixa, OBJETOS[vi.alvo!].valor * C.indeniza * (perdido ? .5 : 1)), 'Indenização: ' + OBJETOS[vi.alvo!].nome); } }
        else { fala(vi.pessoa, R.mentira); if (!mente) { conf(C.mentira); susp(C.suspeitaMentira); } }
        feliz = false; if (vi.id === 'celina3') f.celina = 'vendido'; if (vi.id === 'bento2') f.radioCobrado = true;
      } else if (m.modo === 'sem') { feliz = false; }
      else switch (vi.tipo) {
        case 'reclama':
          if (sim && o) {
            fala(vi.pessoa, verso(R.sim));
            if (vi.verdade) { some(o, 'devolvido', vi.pessoa); din(ECO.gratFixa + ECO.gratPct * valor(o), 'Gratificação: ' + OBJETOS[o.tipo].nome); conf(ECO.donoAtendido); if (vi.id === 'dalva1') f.dalva = 'sim'; if (vi.id === 'ademar2') f.relogio = 'certo'; if (vi.id === 'celina3') f.celina = 'devolvido'; }
            else { some(o, 'golpe', vi.pessoa); if (vi.id === 'teodoro1') { f.malaVolta = o.tipo === 'mala'; conf(-4); } if (vi.id === 'ademar2' && o.tipo === 'relogio') f.relogio = 'golpe'; if (vi.id === 'teodoro3' && o.tipo === 'alianca') f.aliancaGolpe = true; }
          } else { fala(vi.pessoa, verso(R.nao)); feliz = false; if (vi.verdade) { conf(ECO.donoRecusado); if (vi.id === 'dalva1') f.dalva = 'nao'; if (vi.id === 'ademar2') f.relogio = 'injusto'; } else { conf(ECO.golpistaRecusado); if (vi.id === 'ademar2') f.relogio = 'mentiroso'; } }
          break;
        case 'oferta':
          if (sim && o) { fala(vi.pessoa, R.sim as string); const cedo = !vencido(e, o); some(o, cedo ? 'cedo' : 'legal', vi.pessoa, m.oferta); din(m.oferta, 'Íris levou ' + oObj(o.tipo)); if (cedo) susp(Math.round(ECO.vendaCedo.suspeita + ECO.vendaCedo.porValor * valor(o))); } else fala(vi.pessoa, R.nao as string);
          if (R.depois && e.estante.some(x => x.tipo === 'broche')) fala(vi.pessoa, R.depois); break;
        case 'guarda': if (sim && o) { o.prometido = vi.pessoa; conf(ECO.guardar.sim); f.prometi = true; fala(vi.pessoa, R.sim as string); ev.push({ t: 'item', uid: o.uid, para: 'estante' }); } else { conf(ECO.guardar.nao); fala(vi.pessoa, R.nao as string); feliz = false; } break;
        case 'pedido': if (sim && o) { some(o, 'dado', vi.pessoa); conf(ECO.daGuardaChuva); f.otacilio = 'deu'; fala(vi.pessoa, R.sim as string); } else { fala(vi.pessoa, R.nao as string); f.otacilio = 'nao'; } break;
        case 'compra':
          if (sim && o && m.pech?.fechou != null) {
            const cedo = !vencido(e, o), k = marcasDe(o).find(x => x.efeito === 'defeito'); some(o, cedo ? 'cedo' : 'legal', vi.pessoa, m.pech.fechou); din(m.pech.fechou, PESSOAS[vi.pessoa].nome + ' levou ' + oObj(o.tipo)); if (cedo) susp(Math.round(ECO.vendaCedo.suspeita + ECO.vendaCedo.porValor * valor(o)));
            if (f.semPechincha) { conf(1); f.semPechincha = false; } else fala(vi.pessoa, R.sim as string);
            if (k) { if (m.pech.mostradas.includes(k.ponto)) f.honesto = true; else { f.escondeu = true; } }
          } else { fala(vi.pessoa, R.nao as string); feliz = false; } break;
      }
      if (m.item && e.estante.some(x => x.uid === m.item) && vi.tipo !== 'guarda') ev.push({ t: 'item', uid: m.item, para: 'estante' });
      ev.push({ t: 'sai', pessoa: vi.pessoa, feliz }); proximo(); break;
    }
    // ----- fim da noite
    case 'trem': if (e.fase === 'fechamento' && TRENS[e.noite + 1]?.some(t => t.id === a.id)) e.trem[e.noite + 1] = a.id; break;
    case 'dormir': {
      if (e.fase !== 'fechamento' || (TRENS[e.noite + 1] && !e.trem[e.noite + 1])) break;
      if (e.noite === ECO.noites && !e.fatos.fiscal) {
        e.fatos.fiscal = true;
        if (e.suspeita >= ECO.fiscalMin && sortear(e) * 100 < e.suspeita) { e.fatos.flagra = true; fala('anselmo', FISCAL.flagra); din(-Math.min(e.caixa, ECO.multa(e.suspeita)), 'Multa do fiscal'); conf(ECO.multaConf); if (e.confianca <= 0) { perde('confianca'); break; } }
        else fala('anselmo', FISCAL.limpo);
      }
      const t = taxa(e);
      if (e.caixa >= t) { din(-ECO.taxa(e.noite), 'Taxa da noite'); if (e.fiado) din(-e.fiado, 'Fiado de ontem'); if (e.noite === ECO.noites) { din(-ECO.parcela, 'Dívida do tio'); fala('anselmo', FISCAL.paga); } e.fiado = 0; }
      else if (e.noite === ECO.noites || +e.fiou >= ECO.fiados) { if (e.noite === ECO.noites) fala('anselmo', FISCAL.falta); perde(e.noite === ECO.noites ? 'parcela' : 'taxa', t - e.caixa); break; }
      else { const x = t - e.caixa; e.fiou = +e.fiou + 1; din(-e.caixa, 'Parte da taxa'); e.fiado = Math.round(x * ECO.fiado); fala('anselmo', e.fiou > 1 ? FISCAL.fiado2 : FISCAL.fiado); }
      amanhece(); break;
    }
    case 'levantar': if (e.fase === 'carta') { if (e.noite > ECO.noites) { e.fase = 'fim'; } else e.fase = 'carrinho'; ev.push({ t: 'fase', fase: e.fase }); } break;
  }
  return ev;

  function amanhece() {
    const f = e.fatos, n = e.noite; e.cartas = [];
    const vendido = (t: string) => e.destinos.find(d => d.tipo === t && d.como === 'cedo');
    if (n === 1) {
      e.cartas.push(['Tio Vicente', TIO.noite2]); if (f.malaVolta) carta('mala_teodoro'); carta(vendido('radio') ? 'radio_vendido' : 'radio_guardado'); carta(f.dalva === 'nao' ? 'dalva_nao' : 'dalva_sim');
    } else {
      if (n === 2) { e.cartas.push(['Tio Vicente', TIO.noite3]); if (f.prometi) carta('celina_espera'); if (f.relogio === 'golpe') { carta('relogio_golpe'); conf(ECO.entregaErrada.conf); din(-Math.min(e.caixa, OBJETOS.relogio.valor * ECO.entregaErrada.pct), 'Conta: relógio entregue errado'); } else if (f.relogio === 'injusto') { carta('relogio_injusto'); susp(6); } else if (f.relogio) carta('relogio_' + f.relogio); if (f.otacilio) carta('otacilio_' + f.otacilio); }
      if (n === 3) { if (f.celina === 'devolvido') carta('celina_devolvido'); else if (vendido('broche')) carta('celina_vendido'); else if (e.estante.some(o => o.tipo === 'broche')) carta(f.celinaTarde ? 'celina_tarde' : f.celinaVem ? 'celina_tarde' : 'celina_naoveio'); if (f.escondeu) { carta('escondeu'); conf(ECO.pechincha.escondeu); } if (f.honesto) carta('honesto'); }
      // o que foi vendido antes do prazo volta em carta
      for (const d of e.destinos) if (d.como === 'cedo' && d.noite === n && !(d.tipo === 'broche') && !(d.tipo === 'radio' && f.radioCobrado)) { const dono = d.tipo !== 'guardachuva' && d.tipo !== 'radio' || f.bentoVem; if (dono) { carta('dono_' + d.tipo); conf(-6); const q = n < ECO.noites ? Math.round(Math.min(e.caixa, OBJETOS[d.tipo].valor * ECO.vendaCedo.dono)) : 0; if (q) { din(-q, 'O dono cobrou: ' + OBJETOS[d.tipo].nome); const c = e.cartas.pop(); if (c) e.cartas.push([c[0], `${c[1]} (Saíram ${q} da gaveta, para o dono.)`]); } } }
    }
    if (!e.cartas.length) carta('silencio');
    susp(ECO.suspeitaPorNoite); e.noite++; e.minutos = 0; e.vez = 0;
    if (e.confianca <= 0 && e.noite <= ECO.noites) { perde('confianca'); return; }
    if (e.noite <= ECO.noites) { e.carrinho = carrinhoDaNoite(e); e.fila = filaDaNoite(e); } else e.carrinho = [];
    e.fase = 'carta'; ev.push({ t: 'fase', fase: 'carta' });
  }
}
/** Ganchos do fechamento: o prazo que vence, quem prometeu voltar e os trens. */
export function ganchos(e: Estado) {
  const vence = e.estante.filter(o => o.prazo === e.noite + 1).sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor)[0] ?? e.estante.filter(o => o.prazo !== null && o.prazo >= e.noite).sort((a, b) => a.prazo! - b.prazo!)[0] ?? null;
  const volta = e.noite === 1 ? 'otacilio' : e.noite === 2 ? (e.fila.some(v => v.id === 'celina2') ? 'celina' : 'otacilio') : null;
  return { vence, volta, trens: TRENS[e.noite + 1] ?? [] };
}
export { encaixar, ZULMIRA };

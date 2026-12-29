// O jogo inteiro em regras puras: estado em JSON + agir(estado, ação) → eventos. Nada aqui sabe desenhar.
import { ECO } from '../dados/economia.ts';
import { OBJETOS, pelo, oObj, OObj, type Variante, type Vista } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import { ROTEIROS, FISCAL, CARTAS, TIO, TRENS, ZULMIRA, type Resp } from '../dados/falas.ts';
import { ACUSA, JULGA } from '../dados/falas2.ts';
import { sortear } from './sorteio.ts';
import { cabe, encaixar, lugares, type Lugar, type NaGrade } from './estante.ts';
import { nova, sortearFatos, carrinhoDaNoite, filaDaNoite, naLista } from './noites.ts';
import { Extenso } from './extenso.ts';

export interface Objeto { uid: string; tipo: string; v: Variante; prazo: number | null; origem: string; bilhete?: string; marcas: string[]; lugar: Lugar | null; prometido?: string; comprado?: number }
export type TipoVisita = 'reclama' | 'cena' | 'oferta' | 'pedido' | 'guarda' | 'compra' | 'disputa' | 'vende' | 'taxa' | 'repara' | 'audiencia';
export interface Visita {
  id: string; pessoa: string; tipo: TipoVisita; alvo?: string; letra?: string; verdade?: boolean;
  rival?: string; finge?: string; preco?: number; variante?: string; acusa?: string; testemunha?: string; // disputa · voz no escuro · conserto e taxa · cena · audiência
}
export interface Pechincha { limite: number; oferta: number; paciencia: number; rodadas: number; provas: number; mostradas: string[]; fechou: number | null; notou: boolean }
export interface Mesa {
  visita: Visita; item: string | null; modo: 'normal' | 'cobra' | 'sem'; perguntou: boolean; erros: number; oferta: number; subiu: boolean; pech: Pechincha | null; /** a conversa de preço de cada coisa que já foi ao balcão */ pechs?: Record<string, Pechincha>; carimbo: 'sim' | 'nao' | null;
  frente: 0 | 1; ouviu: [boolean, boolean]; trazido: Objeto | null; luz: boolean; // quem está à frente na disputa · quem já foi perguntado · o que o vendedor trouxe · a lanterna já mostrou o rosto
}
export type Fase = 'carrinho' | 'balcao' | 'fechamento' | 'carta' | 'derrota' | 'fim';
export interface Destino { tipo: string; uid: string; como: 'devolvido' | 'golpe' | 'cedo' | 'legal' | 'perdido' | 'dado' | 'recolhido'; noite: number; preco: number; para: string; cedo?: boolean; escondido?: boolean; reparado?: boolean; prazo?: number | null; /** ficou no carrinho com coisa mais barata na estante */ caro?: boolean }
/** Cada ato e o que ele custou ou rendeu. É daqui que a derrota tira a lição e o final tira a memória. */
export interface Feito { noite: number; pessoa: string; alvo: string; ato: string; conf: number; susp: number; caixa: number; deixou: number }
export interface Estado {
  versao: 2; semente: number; rng: number; noite: number; fase: Fase; caixa: number; confianca: number; suspeita: number; fiado: number; fiou: number;
  minutos: number; carrinho: Objeto[]; estante: Objeto[]; fila: Visita[]; vez: number; mesa: Mesa | null; destinos: Destino[]; fatos: Record<string, any>; feitos: Feito[];
  cartas: [string, string][]; ditas: Record<string, number>; trem: Record<number, string>; livro: { noite: number; texto: string; valor: number }[]; derrota: { causa: string; x: number } | null; perguntas: number;
  /** Do atendimento de agora: a primeira e a última fala de cada pessoa. Serve para reler e para voltar à partida. */
  falas?: Record<string, [string, string]>;
}
export type Acao =
  | { t: 'guardar'; uid: string; lugar: Lugar } | { t: 'tirar'; uid: string } | { t: 'abrir' }
  | { t: 'trazer'; uid: string } | { t: 'devolver' } | { t: 'achar'; marca: string } | { t: 'perguntar'; marca: string }
  | { t: 'carimbar'; qual: 'sim' | 'nao' } | { t: 'desfazer' } | { t: 'confirmar' } | { t: 'seguir' }
  | { t: 'propor'; preco: number } | { t: 'mostrar'; marca: string }
  | { t: 'livro' } | { t: 'ouvir'; quem: 0 | 1 } | { t: 'iluminar' }
  | { t: 'trem'; id: string } | { t: 'dormir' } | { t: 'levantar' };
export type Evento =
  | { t: 'entra'; pessoa: string; modo: string } | { t: 'fala'; quem: string; texto: string; releitura?: boolean } | { t: 'reacao'; tipo: 'sorri' | 'pensa' | 'aperta' | 'recua' | 'nega' }
  | { t: 'dinheiro'; d: number; por: string } | { t: 'confianca'; d: number } | { t: 'suspeita'; d: number } | { t: 'item'; uid: string; para: 'pessoa' | 'estante' | 'balcao' | 'lixo' }
  | { t: 'aviso' } | { t: 'neutra' } | { t: 'sai'; pessoa: string; feliz: boolean } | { t: 'pista'; marca: string } | { t: 'fila'; perdidos: number } | { t: 'fase'; fase: Fase } | { t: 'tempo'; d: number } | { t: 'oferta'; preco: number } | { t: 'troca'; pessoa: string } | { t: 'rosto'; pessoa: string; finge: boolean } | { t: 'juri'; caso: 'admite' | 'desmente' | 'mente' | 'assume' | 'retira' };

// ---------- criação ----------
export function novaCampanha(semente: number): Estado {
  const e: Estado = { versao: 2, semente, rng: semente | 0, noite: 1, fase: 'carrinho', caixa: ECO.caixa, confianca: ECO.confianca, suspeita: ECO.suspeita, fiado: 0, fiou: 0, minutos: 0, carrinho: [], estante: [], fila: [], vez: 0, mesa: null, destinos: [], fatos: {}, feitos: [], cartas: [], ditas: {}, trem: {}, livro: [], derrota: null, perguntas: 0 };
  sortearFatos(e); const f = e.fatos;
  e.estante = [
    { ...nova('gcb', 'guardachuva', 2, 'Banco da plataforma 1', { letra: 'b' }), lugar: { l: 0, c: 0, giro: 0 } },
    { ...nova('radio', 'radio', 2, 'Deixado no balcão', { def: f.def.radio }, { bilhete: 'O dono vem amanhã.' }), lugar: { l: 3, c: 4, giro: 0 } },
  ];
  e.carrinho = [nova('gca', 'guardachuva', 3, 'Trem das 19h', { letra: 'dm' }), nova('mala', 'mala', null, 'Trem de Serra Velha', {}, { bilhete: 'Não vender.' })];
  e.fila = filaDaNoite(e); e.cartas = [['Tio Vicente', TIO.inicio]]; return e;
}

// ---------- consultas ----------
export const objeto = (e: Estado, uid: string | null): Objeto | null => (uid && e.mesa?.trazido?.uid === uid ? e.mesa.trazido : e.estante.find(o => o.uid === uid)) ?? null;
export const vistas = (o: Objeto): { nome: string; vista: Vista }[] => Object.entries(OBJETOS[o.tipo].vistas(o.v)).filter(([, v]) => v).map(([nome, vista]) => ({ nome, vista: vista as Vista }));
export const marcasDe = (o: Objeto) => vistas(o).flatMap(v => Object.values(v.vista.marcas));
export const vencido = (e: Estado, o: Objeto) => o.prazo !== null && o.prazo < e.noite;
export const naGrade = (e: Estado): NaGrade[] => e.estante.filter(o => o.lugar).map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma, lugar: o.lugar! }));
/** Caução da concessão, na 7ª noite: confiança baixa o preço, suspeita sobe; quem devolveu a pasta sabendo o que havia nela ganha um desconto. */
export const caucao = (e: Estado) => ECO.caucao(e.confianca) + Math.round(e.suspeita * ECO.caucaoSuspeita) - (e.fatos.deve ? ECO.descontoPasta : 0);
/** A conta grande que vem pela frente. */
export const indenizacao = (tipo: string, perdido: boolean) => (tipo === 'cachorro' ? ECO.cao.deu : OBJETOS[tipo].valor * ECO.donoCobra.indeniza) * (perdido ? .5 : 1);
export const contaGrande = (e: Estado) => e.noite <= ECO.noiteDivida ? { nome: 'Dívida do tio', noite: ECO.noiteDivida, valor: ECO.parcela } : { nome: 'Caução', noite: ECO.noites, valor: caucao(e) };
export const extra = (e: Estado) => { const c = contaGrande(e); return c.noite === e.noite ? c.valor : 0; };
export const taxaBase = (e: Estado) => e.noite === 6 && e.fatos.taxaPaga ? 0 : ECO.taxa(e.noite);
export const taxa = (e: Estado) => taxaBase(e) + e.fiado + extra(e);
export const podePendurar = (e: Estado) => e.noite !== ECO.noiteDivida && e.noite !== ECO.noites && e.fiou < (e.noite < ECO.noiteDivida ? ECO.fiados : 1);
/** Juros da vez: a primeira noite de quem não vendeu nada antes da hora sai sem juros. */
export const juros = (e: Estado) => e.noite === 1 && !e.destinos.some(d => d.como === 'cedo') ? 1 : ECO.fiado;
export const falta = (e: Estado) => Math.max(0, taxa(e) - e.caixa);
/** Falta dinheiro e não há mais fiado: a noite acaba em derrota, sem trem para escolher. */
export const semSaida = (e: Estado) => falta(e) > 0 && !podePendurar(e);
export const alvoCerto = (vi: Visita, o: Objeto) => vi.alvo === o.tipo && (!vi.letra || vi.letra === o.v.letra);
/** Quem está falando agora. */
export const naFrente = (m: Mesa) => m.frente ? m.visita.rival! : m.visita.pessoa;
/** O que essa pessoa diz é verdade? Na disputa, só um dos dois é o dono. */
export const dizVerdade = (m: Mesa) => m.visita.tipo === 'disputa' ? (m.frente === 0) === m.visita.verdade : m.visita.verdade;
export const roteiro = (m: Mesa) => ROTEIROS[m.visita.id + (m.frente ? 'b' : '')] ?? null;
export const escuro = (e: Estado) => e.noite === 6 && e.fase === 'balcao';
/** Nome no alto da fala: no escuro vale o que a voz diz, até a lanterna mostrar. */
export const nomeNaFala = (e: Estado) => { const m = e.mesa; if (!m) return ''; return escuro(e) && !m.luz ? PESSOAS[m.visita.finge ?? naFrente(m)].nome + '?' : PESSOAS[naFrente(m)].nome; };
export function textoPrazo(e: Estado, o: Objeto): string {
  if (o.comprado != null) return 'COMPRADO'; if (e.mesa?.trazido === o) return 'à venda';
  if (o.prazo === null) return 'sem prazo'; const d = o.prazo - e.noite;
  return d < 0 ? 'VENCIDO' : d === 0 ? 'vence hoje' : d === 1 ? 'vence amanhã' : `vence em ${d} noites`;
}
export function rotulos(m: Mesa): [string, string] {
  if (m.visita.tipo === 'audiencia') return m.modo === 'sem' ? ['', 'SEGUIR'] : ['É VERDADE', 'NÃO É'];
  if (m.modo === 'cobra') return ['VENDI', 'NÃO CHEGOU']; if (m.modo === 'sem') return ['', 'BOA NOITE'];
  if (m.visita.id === 'vicente7') return ['DEVOLVER\nE FICAR', 'PEGAR\nE PARTIR'];
  switch (m.visita.tipo) {
    case 'oferta': return ['VENDIDO', 'NÃO VENDO']; case 'compra': return ['VENDIDO', 'HOJE NÃO']; case 'guarda': return ['GUARDO', 'NÃO GUARDO'];
    case 'pedido': return m.visita.alvo === 'guardachuva' ? ['LEVE ESTE', 'HOJE NÃO'] : ['PODE LEVAR', 'AINDA NÃO'];
    case 'disputa': return ['É SEU', 'DE NENHUM']; case 'vende': return ['COMPRO', 'NÃO COMPRO']; case 'taxa': return ['PAGO AGORA', 'NÃO PAGO']; case 'repara': return ['EU PAGO', 'NÃO PAGO']; default: return ['DEVOLVIDO', 'NEGADO'];
  }
}
export const rotulosDe = (e: Estado): [string, string] => {
  const m = e.mesa!, r = rotulos(m);
  if (m.modo === 'cobra') { const d = [...e.destinos].reverse().find(x => x.tipo === m.visita.alvo); if (d?.como === 'perdido') r[0] = 'SE PERDEU'; else if (d?.como === 'dado' || d?.como === 'golpe' || d?.como === 'devolvido') r[0] = 'JÁ\nENTREGUEI'; }
  return r;
};
/** Preço escrito embaixo do carimbo "sim", se houver. */
export const precoDoSim = (e: Estado) => { const m = e.mesa; if (!m || m.modo !== 'normal') return 0; return ['oferta', 'vende', 'taxa', 'repara'].includes(m.visita.tipo) ? m.oferta : m.pech?.fechou ?? m.pech?.oferta ?? 0; };
const vagaPara = (e: Estado, o: Objeto) => lugares(naGrade(e), o.uid, OBJETOS[o.tipo].forma)[0] ?? null;
/** Por que o carimbo "sim" não desce agora. null = pode. */
export function impede(e: Estado): string | null {
  const m = e.mesa; if (!m || m.modo === 'sem') return 'Não há nada para carimbar aqui.'; if (m.modo === 'cobra' || m.visita.tipo === 'audiencia') return null;
  if (['vende', 'taxa', 'repara'].includes(m.visita.tipo)) { if (e.caixa < m.oferta) return `Na gaveta só há ${e.caixa}.`; return m.trazido && !vagaPara(e, m.trazido) ? 'Não cabe na estante.' : null; }
  const o = objeto(e, m.item); if (!o) return m.visita.tipo === 'compra' ? 'Põe alguma coisa no balcão primeiro.' : 'Traz o objeto da estante para o balcão.';
  if (m.visita.tipo === 'compra') return m.pech ? null : 'Isso não está à venda para esta pessoa.';
  return (m.visita.tipo === 'reclama' && m.visita.verdade === false && o.tipo !== 'cachorro' && o.tipo !== 'pasta') || alvoCerto(m.visita, o) ? null : 'Não foi isso que a pessoa pediu.';
}
/** Ainda há óleo para mais um rosto? */
/** A estação paga por golpe evitado, mas só a quem está com a ficha limpa. */
export const premia = (e: Estado) => e.suspeita < ECO.fichaLimpa;
export const podeLuz = (e: Estado) => escuro(e) && !!e.mesa && !e.mesa.luz && (e.fatos.luzes ?? 0) < ECO.oleo;
/** O carimbo "sim" pode descer? */
export const podeSim = (e: Estado) => impede(e) === null;
/** Placar da audiência, de 0 a 100 e pouco. */
export const sentenca = (e: Estado) => Math.round(e.confianca) + ECO.sentenca.honra * (e.fatos.honra ?? 0) - Math.round(ECO.sentenca.susp * e.suspeita); // a mesma conta que a derrota mostra

// ---------- motor ----------
export function agir(e: Estado, a: Acao): Evento[] {
  const ev: Evento[] = [];
  const m = e.mesa, vi = m?.visita, R = m ? roteiro(m) : null, quem = m ? naFrente(m) : '';
  const fala = (quem: string, texto: string | undefined, v: Record<string, string> = {}) => { if (!texto) return; const s = texto.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? (k === 'p' ? v.P?.toLowerCase() : undefined) ?? '?'); if (e.mesa && (ROTEIROS[e.mesa.visita.id] || e.mesa.visita.tipo === 'audiencia')) (e.falas ??= {})[quem] = [e.falas?.[quem]?.[0] ?? s, s]; if (e.ditas[s]) return; e.ditas[s] = e.noite; ev.push({ t: 'fala', quem, texto: s }); };
  const verso = (r: Resp | undefined) => typeof r === 'string' || !r ? (r as string) : dizVerdade(m!) ? r.v : r.m;
  const din = (d: number, por: string) => { d = Math.round(d); if (!d) return; e.caixa += d; e.livro.push({ noite: e.noite, texto: por, valor: d }); ev.push({ t: 'dinheiro', d, por }); };
  const conf = (d: number) => { if (!d) return; e.confianca = Math.max(0, Math.min(100, e.confianca + d)); ev.push({ t: 'confianca', d }); };
  const susp = (d: number) => { if (!d) return; if (d > 0) d = Math.max(1, Math.round(d * (1 - e.suspeita * ECO.costume))); const n = Math.max(0, Math.min(100, e.suspeita + d)); d = n - e.suspeita; e.suspeita = n; if (d) ev.push({ t: 'suspeita', d }); };
  const tempo = (d: number) => { e.minutos += d; ev.push({ t: 'tempo', d }); };
  const carta = (k: string) => { const c = CARTAS[k]; if (c && !e.ditas['c:' + k]) { e.ditas['c:' + k] = e.noite; e.cartas.push(c); } };
  const some = (o: Objeto, como: Destino['como'], para: string, preco = 0) => { const lista = como !== 'recolhido' && naLista(e, o); e.estante = e.estante.filter(x => x !== o); e.carrinho = e.carrinho.filter(x => x !== o); e.destinos.push({ tipo: o.tipo, uid: o.uid, como, noite: e.noite, preco, para, prazo: o.prazo, ...(como === 'perdido' && e.estante.some(x => x.lugar && !OBJETOS[x.tipo].naoVende && valor(x) < valor(o)) ? { caro: true } : {}), ...(o.prazo !== null && !vencido(e, o) && ['cedo', 'dado'].includes(como) ? { cedo: true } : {}) }); if (lista && (como === 'cedo' || como === 'legal')) e.fatos.vendeuDaLista = (e.fatos.vendeuDaLista ?? 0) + preco; ev.push({ t: 'item', uid: o.uid, para: como === 'perdido' ? 'lixo' : 'pessoa' }); };
  /** Anota o que um ato custou ou rendeu. */
  const regista = (ato: string, pessoa: string, alvo: string, fn: () => void, noite = e.noite, deixou = 0) => { const c = e.confianca, s = e.suspeita, d = e.caixa; fn(); const x: Feito = { noite, pessoa, alvo, ato, conf: e.confianca - c, susp: e.suspeita - s, caixa: e.caixa - d, deixou }; if (x.conf || x.susp || x.caixa || deixou) e.feitos.push(x); };
  const perde = (causa: string, x = 0) => { e.derrota = { causa, x }; e.fase = 'derrota'; e.mesa = null; ev.push({ t: 'fase', fase: 'derrota' }); };
  /** Passou do limite do fiscal: na primeira vez ele multa e avisa; na segunda, lacra. Devolve se acabou. */
  const passouDoLimite = (porCarta = false): boolean => {
    if (e.suspeita < ECO.interdicao) return false; if (e.fatos.advertido) { perde('interdicao'); return true; }
    e.fatos.advertido = e.noite; regista('advertencia', 'anselmo', '', () => { din(-Math.max(Math.round(e.caixa * ECO.advertencia.parte), Math.min(Math.round(ECO.multa(e.suspeita) * ECO.advertencia.multa), e.caixa - taxa(e))), 'Multa: advertência'); conf(ECO.advertencia.conf); susp(ECO.advertencia.volta - e.suspeita); });
    if (porCarta) carta('advertencia'); else fala('anselmo', FISCAL.advertencia); if (e.confianca <= 0) { perde('confianca'); return true; } return false;
  };
  const valor = (o: Objeto) => OBJETOS[o.tipo].valor;
  const precoIris = (v: Visita, o: Objeto, sobe: boolean) => {
    const base = ECO.iris[v.id + ':' + o.tipo] ?? ECO.iris[v.id] ?? Math.round(valor(o) * ECO.vendaCedo.fator * (o.v.def ? .85 : .95) / 5) * 5;
    return sobe ? ECO.irisSobe[v.id + ':' + o.tipo] ?? ECO.irisSobe[v.id] ?? Math.round(base * 1.2 / 5) * 5 : base;
  };
  const fechaBalcao = () => {
    e.mesa = null; e.fase = 'fechamento'; ev.push({ t: 'fase', fase: 'fechamento' });
    if (e.confianca <= 0) return perde('confianca'); if (passouDoLimite()) return;
  };
  const proximo = () => {
    e.vez++; e.mesa = null; if (e.confianca <= 0) return perde('confianca'); if (passouDoLimite()) return;
    if (e.vez >= e.fila.length) return fechaBalcao();
    if (e.minutos >= ECO.limite[e.noite]) {
      const n = e.fila.slice(e.vez); regista('trem', n[0].pessoa, '', () => { for (const v of n) { conf(ECO.perdeTrem); if (v.id === 'celina3') e.fatos.celinaTarde = true; } });
      e.vez = e.fila.length; ev.push({ t: 'fila', perdidos: n.length }); return fechaBalcao();
    }
    chega();
  };
  const chega = () => {
    e.falas = {}; const v = e.fila[e.vez], r = ROTEIROS[v.id]; const me: Mesa = e.mesa = { visita: v, item: null, modo: 'normal', perguntou: false, erros: 0, oferta: 0, subiu: false, pech: null, carimbo: null, frente: 0, ouviu: [false, false], trazido: null, luz: false };
    if (v.id !== 'otacilio1') tempo(ECO.tempo.atender);
    const vars: Record<string, string> = {};
    if (v.tipo === 'audiencia') {
      if (v.acusa?.startsWith('cedo') && e.destinos.some(d => d.tipo === v.alvo && d.como === 'cedo' && !d.reparado)) v.verdade = true;
      if (v.acusa === 'b_mala' && e.destinos.some(d => d.tipo === 'mala' && d.como === 'cedo')) v.verdade = true;
      ev.push({ t: 'entra', pessoa: v.pessoa, modo: 'normal' });
      if (v.id === 'aud3' && e.fatos.pasta === 'guardou' && e.fatos.viuRecibo) { me.modo = 'sem'; e.fatos.retirou = true; fala(v.pessoa, JULGA.retira[0]); ev.push({ t: 'juri', caso: 'retira' }); }
      else fala(v.pessoa, ACUSA[v.acusa!], { o: OBJETOS[v.alvo!] ? oObj(v.alvo!) : '', pelo: OBJETOS[v.alvo!] ? pelo(v.alvo!) : '', O: OBJETOS[v.alvo!] ? OObj(v.alvo!) : '' });
      return;
    }
    if (v.tipo === 'oferta') {
      if (!v.alvo) { const c = e.estante.filter(o => o.prazo !== null && !vencido(e, o) && !['broche', 'guardachuva', 'mala', 'cachorro', 'pasta', 'boneca', 'casaco'].includes(o.tipo)).sort((x, y) => valor(y) - valor(x))[0]; if (c) v.alvo = c.tipo; }
      const o = e.estante.find(x => x.tipo === v.alvo); if (!o) me.modo = 'sem'; else me.oferta = precoIris(v, o, false);
    } else if (v.tipo === 'vende') {
      const t = v.alvo!, roubado = !v.verdade; me.oferta = ECO.vende[v.id][0];
      me.trazido = t === 'relogio' ? nova('relogio2', t, 0, 'Trazido por Ademar', { def: e.fatos.def.relogio2, letra: e.fatos.letra === 'ap' ? 'jb' : 'ap' }) : nova('santo2', t, 0, 'Trazido por Caetano', { def: !roubado }); me.item = me.trazido.uid;
    } else if (v.tipo === 'taxa' || v.tipo === 'repara') { me.oferta = v.preco!; if (v.alvo) { vars.o = oObj(v.alvo); vars.O = OObj(v.alvo); } }
    else if (v.alvo && !e.estante.some(o => alvoCerto(v, o))) me.modo = v.tipo === 'reclama' && r.cobra ? 'cobra' : 'sem';
    if (v.id === 'teodoro1' && me.modo !== 'normal') me.modo = 'sem';
    ev.push({ t: 'entra', pessoa: v.pessoa, modo: me.modo });
    if (me.modo === 'cobra') fala(v.pessoa, r.cobra); else if (me.modo === 'sem') fala(v.pessoa, r.sem ?? r.entra);
    else fala(v.pessoa, v.variante ? r.variantes![v.variante] : r.entra, { P: Extenso(me.oferta || 1), pelo: v.alvo ? pelo(v.alvo) : '', ...vars });
    if (me.trazido) ev.push({ t: 'item', uid: me.trazido.uid, para: 'balcao' });
    if (v.id === 'bento6') din(ECO.vela, 'Trocados de Bento');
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
      for (const o of [...e.carrinho]) regista('perdido', '', o.tipo, () => some(o, 'perdido', 'trem'), e.noite, OBJETOS[o.tipo].naoVende ? 1 : Math.round(ECO.gratFixa + ECO.gratPct * valor(o)));
      e.fase = 'balcao'; e.vez = 0; ev.push({ t: 'fase', fase: 'balcao' }); chega(); break;
    }
    // ----- atendimento
    case 'trazer': {
      const o = objeto(e, a.uid); if (!m || !o || m.carimbo || m.item === a.uid || m.trazido || ['cena', 'taxa', 'repara', 'audiencia'].includes(vi!.tipo)) break; m.item = o.uid; m.pech = null; ev.push({ t: 'item', uid: o.uid, para: 'balcao' }); if (vi!.tipo !== 'compra' && alvoCerto(vi!, o) && e.falas?.[quem]) e.falas[quem][1] = e.falas[quem][0]; // 'esse não é o meu' já não vale
      if (m.modo !== 'normal') break;
      if (vi!.tipo === 'compra') {
        if (o.prazo === null || OBJETOS[o.tipo].naoVende || o.tipo === 'pasta') { fala(vi!.pessoa, R!.recusa?.[o.tipo] ?? R!.mala); ev.push({ t: 'reacao', tipo: 'nega' }); break; }
        const ja = m.pechs?.[o.uid]; if (ja) { m.pech = ja; ev.push({ t: 'oferta', preco: ja.fechou ?? ja.oferta }); break; }
        const p = PESSOAS[vi!.pessoa], P = ECO.pechincha; const L = valor(o) * (o.v.def ? P.defeito : 1) * (.85 + .08 * (p.interesse![o.tipo] ?? 0)) * (e.confianca >= 70 ? 1.05 : 1) * (vencido(e, o) ? 1 : 1.12) * (.95 + sortear(e) * .10);
        m.pech = { limite: L, oferta: Math.round(L * (P.abre[0] + sortear(e) * (P.abre[1] - P.abre[0]))), paciencia: P.paciencia, rodadas: 0, provas: 0, mostradas: [], fechou: null, notou: false }; (m.pechs ??= {})[o.uid] = m.pech;
        fala(vi!.pessoa, R!.abre, { P: Extenso(m.pech.oferta) }); ev.push({ t: 'oferta', preco: m.pech.oferta }, { t: 'reacao', tipo: 'pensa' });
      } else if (!alvoCerto(vi!, o)) { const rec = R!.recusa?.[o.tipo]; if (rec) fala(quem, rec); else if (m.erros < 2) fala(quem, R!.errado?.[m.erros]); else ev.push({ t: 'aviso' }); if (!rec) m.erros++; ev.push({ t: 'reacao', tipo: 'nega' }); }
      break;
    }
    case 'devolver': if (m && !m.carimbo && m.item && !m.trazido) { ev.push({ t: 'item', uid: m.item, para: 'estante' }); m.item = null; m.pech = null; } break;
    case 'achar': { const o = m && objeto(e, m.item); if (!o || o.marcas.includes(a.marca) || !marcasDe(o).some(x => x.ponto === a.marca)) break; o.marcas.push(a.marca); if (a.marca === 'recibo') e.fatos.viuRecibo = true; tempo(ECO.tempo.pista); ev.push({ t: 'pista', marca: a.marca }); break; }
    case 'perguntar': {
      const o = m && objeto(e, m.item); if (!m || !o || m.perguntou || m.modo !== 'normal' || vi!.tipo === 'compra' || m.carimbo || !R) break; if (a.marca !== 'etiqueta' && !o.marcas.includes(a.marca)) break;
      if (!alvoCerto(vi!, o)) break;
      const k = a.marca, q = R!.pergunta; if (k === 'etiqueta' && m.trazido) break; const r = (k === 'gravacao' && o.tipo === 'alianca' && o.v.def ? q.gravacao_nova : undefined) ?? (o.v.letra ? q[k + '_' + o.v.letra] : undefined) ?? (o.v.def ? q[k + '_def'] : undefined) ?? q[k]; if (!r) break;
      m.perguntou = true; e.perguntas++; tempo(ECO.tempo.pergunta); m.ouviu[m.frente] = true; fala(quem, verso(r)); ev.push({ t: 'reacao', tipo: dizVerdade(m) === false ? 'aperta' : 'pensa' }); break;
    }
    case 'livro': if (vi?.tipo === 'audiencia' && !e.fatos.livroEm) e.fatos.livroEm = vi.id; break;
    case 'ouvir': {
      if (!m || vi!.tipo !== 'disputa' || m.modo !== 'normal' || m.carimbo || m.frente === a.quem) break; m.frente = a.quem; m.perguntou = m.ouviu[a.quem]; m.erros = 0;
      ev.push({ t: 'troca', pessoa: naFrente(m) }); { const q = naFrente(m), dita = e.falas?.[q]?.[1]; if (dita) ev.push({ t: 'fala', quem: q, texto: dita, releitura: true }); else fala(q, roteiro(m)!.entra); } break; // quem já falou repete a última fala, para comparar
    }
    case 'iluminar': {
      if (!m || !podeLuz(e)) break; m.luz = true; e.fatos.luzes = (e.fatos.luzes ?? 0) + 1; tempo(ECO.tempo.luz); const finge = !!vi!.finge && vi!.finge !== vi!.pessoa; ev.push({ t: 'rosto', pessoa: quem, finge }); if (vi!.tipo !== 'cena') fala(quem, R?.luz); if (finge) ev.push({ t: 'reacao', tipo: 'recua' }); break;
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
      const p = m?.pech, o = m && objeto(e, m.item); if (!m || !p || !o || p.fechou != null || p.mostradas.includes(a.marca) || !o.marcas.includes(a.marca)) break; const k = marcasDe(o).find(x => x.ponto === a.marca)!; p.mostradas.push(a.marca);
      if (k.efeito !== 'defeito' && !(k.efeito === 'bom' && p.provas < 2)) { ev.push({ t: 'neutra' }); break; }
      tempo(ECO.tempo.pista);
      if (k.efeito === 'bom' && p.provas < 2) { p.limite *= 1 + ECO.pechincha.prova; fala(vi!.pessoa, R!.provaBoa![p.provas]); p.provas++; ev.push({ t: 'reacao', tipo: 'pensa' }); }
      else if (k.efeito === 'defeito') { conf(ECO.pechincha.contou); p.paciencia = Math.min(4, p.paciencia + 1); fala(vi!.pessoa, R!.provaRuim); ev.push({ t: 'reacao', tipo: 'sorri' }); }
      break;
    }
    case 'carimbar': if (m && !m.carimbo && vi!.tipo !== 'cena' && (a.qual === 'nao' || podeSim(e))) {
      // Íris sobe a oferta uma vez: o "não" vem antes de valer.
      if (a.qual === 'nao' && (vi!.tipo === 'oferta' || vi!.tipo === 'vende') && m.modo === 'normal' && !m.subiu) { m.subiu = true; m.oferta = vi!.tipo === 'vende' ? ECO.vende[vi!.id][1] : precoIris(vi!, e.estante.find(x => x.tipo === vi!.alvo)!, true); fala(vi!.pessoa, R!.sobe, { P: Extenso(m.oferta) }); ev.push({ t: 'oferta', preco: m.oferta }, { t: 'reacao', tipo: 'pensa' }); break; }
      m.carimbo = a.qual;
    } break;
    case 'desfazer': if (m) m.carimbo = null; break;
    case 'seguir': if (m && vi!.tipo === 'cena') { ev.push({ t: 'sai', pessoa: vi!.pessoa, feliz: true }); proximo(); } break;
    case 'confirmar': {
      if (!m || !m.carimbo || !vi || (!R && vi.tipo !== 'audiencia')) break; const sim = m.carimbo === 'sim', o = objeto(e, m.item), ato = `${m.modo === 'cobra' ? 'cobra' : vi.tipo}:${m.carimbo}`; let feliz = sim;
      const alvo = o?.tipo ?? vi.alvo ?? '', ideal = m.pech && sim ? Math.max(0, Math.round(m.pech.limite - (m.pech.fechou ?? m.pech.oferta))) : 0;
      const negouDono = !sim && m.modo === 'normal' && vi.tipo === 'reclama' && !!vi.verdade && !!OBJETOS[vi.alvo!].valor && vi.id !== 'vicente7' ? Math.round(ECO.gratFixa + ECO.gratPct * OBJETOS[vi.alvo!].valor) : 0;
      regista(ato, quem, alvo, () => { feliz = decide(sim, o); }, e.noite, ideal + negouDono);
      if (m.item && e.estante.some(x => x.uid === m.item) && vi.tipo !== 'guarda' && vi.tipo !== 'vende') ev.push({ t: 'item', uid: m.item, para: 'estante' });
      ev.push({ t: 'sai', pessoa: quem, feliz }); proximo(); break;
    }
    // ----- fim da noite
    case 'trem': if (e.fase === 'fechamento' && TRENS[e.noite + 1]?.some(t => t.id === a.id)) e.trem[e.noite + 1] = a.id; break;
    case 'dormir': {
      if (e.fase !== 'fechamento' || (TRENS[e.noite + 1] && !e.trem[e.noite + 1] && !semSaida(e))) break; const f = e.fatos, ultima = e.noite === ECO.noites, divida = e.noite === ECO.noiteDivida;
      if (divida && !f.fiscal) {
        f.fiscal = true;
        if (e.suspeita >= ECO.fiscalMin && sortear(e) * 100 < e.suspeita) { f.flagra = true; fala('anselmo', FISCAL.flagra); f.multaSusp = e.suspeita; fala('anselmo', FISCAL.multa, { s: String(e.suspeita), m: String(ECO.multa(e.suspeita)) }); regista('flagra', 'anselmo', '', () => { const M = ECO.multa(e.suspeita), paga = Math.min(e.caixa >= taxa(e) ? e.caixa - taxa(e) : e.caixa, M); f.restoMulta = Math.round((M - paga) * ECO.restoMulta); din(-paga, 'Multa do fiscal'); conf(ECO.multaConf); }); if (e.confianca <= 0) { perde('confianca'); break; } }
        else fala('anselmo', FISCAL.limpo);
      }
      if (e.noite === 5 || e.noite === 6) recolheLista();
      if (passouDoLimite()) break;
      if (ultima) { const s = sentenca(e); if (s < ECO.sentenca.passa) { perde('audiencia'); break; } f.sentenca = s >= ECO.sentenca.louvor ? 'louvor' : s >= ECO.sentenca.bem ? 'aprova' : 'raspa'; }
      const t = taxa(e);
      if (e.caixa >= t) {
        if (taxaBase(e)) din(-taxaBase(e), 'Taxa da noite'); if (e.fiado) din(-e.fiado, 'Fiado de ontem'); e.fiado = 0;
        if (divida) { din(-ECO.parcela, 'Dívida do tio'); fala('anselmo', FISCAL.paga); e.fiou = 0; if (f.restoMulta) { e.fiado = f.restoMulta; fala('anselmo', FISCAL.resto); } } if (ultima) { if (f.deve) fala('anselmo', FISCAL.devo); din(-caucao(e), 'Caução da concessão'); fala('anselmo', FISCAL[f.sentenca as 'louvor' | 'aprova' | 'raspa']); }
      }
      else if (!podePendurar(e)) { if (divida || ultima) fala('anselmo', FISCAL.falta); perde(divida ? 'parcela' : ultima ? 'caucao' : 'taxa', t - e.caixa); break; }
      else { const x = t - e.caixa, k = juros(e); e.fiou++; if (e.caixa) din(-e.caixa, 'Parte da taxa'); e.fiado = Math.round(x * k); fala('anselmo', e.noite > ECO.noiteDivida ? FISCAL.fiado4 : e.fiou > 1 ? FISCAL.fiado2 : k === 1 ? FISCAL.fiado0 : FISCAL.fiado); }
      if (ultima) { e.fase = 'fim'; e.cartas = []; ev.push({ t: 'fase', fase: 'fim' }); break; }
      amanhece(); break;
    }
    case 'levantar': if (e.fase === 'carta') { e.fase = 'carrinho'; ev.push({ t: 'fase', fase: e.fase }); } break;
  }
  return ev;

  /** O carimbo valeu: o que acontece com cada um. Devolve se a pessoa sai contente. */
  function decide(sim: boolean, o: Objeto | null): boolean {
    const f = e.fatos, v = vi!, me = m!; const cedoSusp = (x: Objeto) => susp(Math.round(ECO.vendaCedo.suspeita + ECO.vendaCedo.porValor * valor(x)));
    if (v.tipo === 'audiencia') {
      if (me.modo === 'sem') return false; const caso = sim ? (v.verdade ? 'admite' : 'assume') : v.verdade ? 'mente' : 'desmente', J = ECO.juri[caso]; f.honra = (f.honra ?? 0) + J.honra; f['juri_' + caso] = (f['juri_' + caso] ?? 0) + 1;
      fala('anselmo', JULGA[caso][+v.id.slice(3) - 1]); ev.push({ t: 'juri', caso }); conf(J.conf); susp(J.susp); return caso !== 'mente';
    }
    const r = R!;
    if (me.modo === 'cobra') {
      const d = [...e.destinos].reverse().find(x => x.tipo === v.alvo)!, perdido = d?.como === 'perdido', C = ECO.donoCobra, mente = v.verdade === false, dei = d?.como === 'dado';
      if (sim) { fala(quem, perdido ? r.perdeu : r.vendi); if (!mente && v.id !== 'vicente7') { conf(perdido || dei ? C.perdeu : v.id === 'anselmo5' ? -4 : C.vendi); if (v.id === 'anselmo5') susp(perdido ? 6 : ECO.pastaCobrada); else if (v.id !== 'teodoro3') din(-Math.min(e.caixa, indenizacao(v.alvo!, perdido)), 'Indenização: ' + OBJETOS[v.alvo!].nome); } }
      else { fala(quem, r.mentira); if (!mente) { conf(C.mentira); susp(C.suspeitaMentira); f.mentiuSobre ??= v.alvo; } }
      if (v.id === 'celina3') f.celina = 'vendido'; if (v.id === 'bento2') f.radioCobrado = true; if (v.id === 'vicente7') f.final = perdido || d?.como === 'golpe' ? 'fica' : 'mercado'; if (v.id === 'anselmo5' && perdido) f.pasta = 'perdida'; return false;
    }
    if (me.modo === 'sem') return false;
    switch (v.tipo) {
      case 'reclama': {
        if (v.id === 'vicente7') { fala(quem, verso(sim ? r.sim : r.nao)); f.final = sim ? 'fica' : 'viaja'; if (sim && o) some(o, 'devolvido', 'vicente'); return true; }
        if (sim && o) {
          fala(quem, verso(r.sim));
          if (v.verdade) {
            some(o, 'devolvido', v.pessoa); if (valor(o)) din(ECO.gratFixa + ECO.gratPct * valor(o), 'Gratificação: ' + OBJETOS[o.tipo].nome); conf(ECO.donoAtendido);
            if (v.id === 'dalva1') f.dalva = 'sim'; if (v.id === 'ademar2') f.relogio = 'certo'; if (v.id === 'celina3' || v.id === 'celina4') f.celina = 'devolvido'; if (v.id === 'dalva4') f.boneca = 'sim'; if (v.id === 'nico5') { f.nico = 'certo'; din(ECO.cao.certo, 'Gorjeta do Nico'); conf(3); } if (e.noite === 6) f.voz = 'sim';
            if (v.id === 'anselmo5') { f.pasta = 'devolveu'; f.deve = !!f.viuRecibo; susp(-20); }
          } else {
            some(o, 'golpe', v.pessoa);
            if (v.id === 'teodoro1') { f.malaVolta = o.tipo === 'mala'; conf(-4); } if (v.id === 'ademar2' && o.tipo === 'relogio') f.relogio = 'golpe'; if (v.id === 'teodoro3' && o.tipo === 'alianca') f.aliancaGolpe = true; if (v.id === 'nico5') f.nico = 'errado'; if (e.noite === 6) f.voz = 'golpe';
          }
          return true;
        }
        fala(quem, verso(r.nao));
        if (v.verdade) {
          if (v.id === 'anselmo5') { f.pasta = 'guardou'; susp(10); return false; }
          conf(ECO.donoRecusado); f.recusouDono ??= v.alvo; f.recusouQuem ??= v.pessoa; if (v.id === 'dalva1') f.dalva = 'nao'; if (v.id === 'ademar2') f.relogio = 'injusto'; if (v.id === 'dalva4') f.boneca = 'nao'; if (v.id === 'nico5') f.nico = 'injusto'; if (e.noite === 6) f.voz = 'nao';
        } else { conf(ECO.golpistaRecusado); if (premia(e)) din(ECO.golpe, 'Golpe evitado'); if (v.id === 'ademar2') f.relogio = 'mentiroso'; if (v.id === 'nico5') f.nico = 'mentira'; }
        return false;
      }
      case 'disputa': {
        const outro = ROTEIROS[v.id + (me.frente ? '' : 'b')], outroQuem = me.frente ? v.pessoa : v.rival!, certo = !!dizVerdade(me);
        if (sim && o) {
          fala(quem, verso(r.sim)); fala(outroQuem, (outro.perde as { v: string; m: string })[certo ? 'm' : 'v']); f.violino = certo ? 'certo' : 'errado';
          if (certo) { some(o, 'devolvido', quem); din(ECO.gratFixa + ECO.gratPct * valor(o), 'Gratificação: violino'); conf(ECO.donoAtendido + 1); } else { some(o, 'golpe', quem); conf(-3); }
          return true;
        }
        fala(quem, verso(r.nao)); f.violino = 'nenhum'; f.recusouDono ??= 'violino'; f.recusouQuem ??= v.verdade ? v.pessoa : v.rival; conf(ECO.entregaErrada.nenhum); if (o) some(o, 'recolhido', 'anselmo'); return false;
      }
      case 'oferta':
        if (sim && o) {
          fala(quem, r.sim as string); const cedo = !vencido(e, o); if (o.tipo === 'pasta') f.pasta = 'vendeu'; some(o, cedo ? 'cedo' : 'legal', v.pessoa, me.oferta); din(me.oferta, 'Íris levou ' + oObj(o.tipo)); if (o.tipo === 'mala') susp(ECO.malaSusp); else if (cedo) cedoSusp(o);
        } else fala(quem, r.nao as string);
        if (r.depois && e.estante.some(x => x.tipo === 'broche')) fala(quem, r.depois); return sim;
      case 'guarda': if (sim && o) { o.prometido = v.pessoa; conf(ECO.guardar.sim); f.prometi = true; fala(quem, r.sim as string); ev.push({ t: 'item', uid: o.uid, para: 'estante' }); return true; } conf(ECO.guardar.nao); fala(quem, r.nao as string); return false;
      case 'pedido':
        if (sim && o) { const cedo = !vencido(e, o) && o.tipo !== 'guardachuva'; some(o, 'dado', v.pessoa); conf(cedo ? ECO.daCedo.conf : ECO.daGuardaChuva); if (cedo) susp(ECO.daCedo.susp[o.tipo] ?? 4); if (v.id === 'otacilio6') din(ECO.cao.esperou, 'Otacílio, pela ração'); f[v.id === 'otacilio2' ? 'otacilio' : v.id] = 'deu'; fala(quem, r.sim as string); }
        else { fala(quem, r.nao as string); f[v.id === 'otacilio2' ? 'otacilio' : v.id] = 'nao'; } return sim;
      case 'compra':
        if (sim && o && me.pech) {
          if (me.pech.fechou == null) { me.pech.fechou = me.pech.oferta; if (!me.pech.rodadas) { f.semPechincha = true; fala(quem, r.primeira); } }
          const cedo = !vencido(e, o), k = marcasDe(o).find(x => x.efeito === 'defeito'); some(o, cedo ? 'cedo' : 'legal', v.pessoa, me.pech.fechou); din(me.pech.fechou, PESSOAS[v.pessoa].nome + ' levou ' + oObj(o.tipo)); if (cedo) cedoSusp(o);
          if (f.semPechincha) { conf(1); f.semPechincha = false; } else fala(quem, r.sim as string);
          if (k) { if (me.pech.mostradas.includes(k.ponto)) f.honesto = true; else { f.escondeu = true; f.escondeuAlgum = o.marcas.includes(k.ponto) ? o.tipo : f.escondeuAlgum; e.destinos.at(-1)!.escondido = true; } }
          return true;
        }
        fala(quem, r.nao as string); return false;
      case 'vende':
        if (sim && me.trazido) { const t = me.trazido; t.comprado = me.oferta; t.lugar = vagaPara(e, t); e.estante.push(t); me.trazido = null; me.item = null; din(-me.oferta, 'Comprado: ' + OBJETOS[t.tipo].nome); fala(quem, r.sim as string); ev.push({ t: 'item', uid: t.uid, para: 'estante' }); return true; }
        fala(quem, r.nao as string); ev.push({ t: 'item', uid: me.trazido!.uid, para: 'pessoa' }); me.trazido = null; me.item = null; if (!v.verdade) conf(1); return false;
      case 'taxa':
        fala(quem, verso(sim ? r.sim : r.nao)); if (sim) { din(-me.oferta, v.verdade ? 'Taxa adiantada' : 'Taxa paga no escuro'); if (v.verdade) f.taxaPaga = true; else f.taxaGolpe = true; } else if (!v.verdade) conf(1); return sim;
      case 'repara': {
        const d = [...e.destinos].reverse().find(x => x.tipo === v.alvo && (v.id === 'zulmira6' ? x.como === 'cedo' : x.escondido)); const Z = v.id === 'zulmira6';
        fala(quem, r[sim ? 'sim' : 'nao'] as string); if (sim) { din(-me.oferta, Z ? 'Recomprado: ' + OBJETOS[v.alvo!].nome : 'Dinheiro devolvido'); if (d) d.reparado = true; conf(Z ? ECO.redime.conf : ECO.defeito.conf); if (Z) { susp(ECO.redime.susp); f.redimiu = 'sim'; } else f.defeitoPago = true; } else { if (Z) f.redimiu = 'nao'; else conf(ECO.defeito.naoConf); } return sim;
      }
    }
    return sim;
  }
  /** 5ª e 6ª noites: o fiscal leva o que está na lista. Quem achou a prova com a lupa ganha; quem não viu, paga. */
  function recolheLista() {
    const n = e.noite as 5 | 6;
    for (const o of e.estante.filter(x => naLista(e, x))) {
      const comprou = o.comprado != null, viu = !comprou && o.marcas.includes(OBJETOS[o.tipo].prova!), O = OBJETOS[o.tipo], nome = `${O.artigo.toUpperCase()} ${O.nome}`; regista(viu ? 'lista:viu' : 'lista:cego', 'anselmo', o.tipo, () => {
        fala('anselmo', comprou ? FISCAL.listaComprou : FISCAL[`lista${viu ? 'Viu' : 'Cego'}${n}`], { O: nome }); some(o, 'recolhido', 'anselmo'); if (viu) { din(ECO.lista.premio, 'Recompensa: ' + OBJETOS[o.tipo].nome); conf(ECO.lista.viuConf); susp(ECO.lista.viuSusp); } else susp(ECO.lista.cegoSusp);
      }, e.noite, viu || comprou ? 0 : ECO.lista.premio);
    }
  }
  /** A coisa foi para a pessoa errada: o dono cobra uma parte, a confiança cai e o fiscal anota. */
  /** O que o dono de verdade teria deixado. */
  function gratDe(t: string) { return t === 'cachorro' ? ECO.cao.certo : Math.round(ECO.gratFixa + ECO.gratPct * OBJETOS[t].valor); }
  function errou(t: string, c: number) {
    const escura = e.fatos.voz === 'golpe' && e.noite === 6; conf(c); susp(escura ? ECO.vozErrada.susp : ECO.entregaErrada.susp); const q = Math.round(Math.min(e.caixa, t === 'cachorro' ? ECO.cao.errado : OBJETOS[t].valor * (escura ? ECO.vozErrada.pct : ECO.entregaErrada.pct))); if (!q) return;
    din(-q, 'Conta: ' + OBJETOS[t].nome + ', entregue errado'); const u = e.cartas.at(-1); if (u) e.cartas[e.cartas.length - 1] = [u[0], `${u[1]} (Saíram ${q} da gaveta, para o dono.)`];
  }
  function amanhece() {
    const f = e.fatos, n = e.noite; e.cartas = []; const tio = [, , TIO.noite2, TIO.noite3, TIO.noite4, TIO.noite5, TIO.noite6, TIO.noite7][n + 1]; if (tio) e.cartas.push(['Tio Vicente', tio]);
    const vendido = (t: string) => e.destinos.find(d => d.tipo === t && d.como === 'cedo');
    if (n === 1) { if (f.malaVolta) carta('mala_teodoro'); carta(vendido('radio') ? 'radio_vendido' : 'radio_guardado'); carta(f.dalva === 'nao' ? 'dalva_nao' : 'dalva_sim'); }
    if (n === 2) {
      if (f.prometi) carta('celina_espera');
      if (f.relogio === 'golpe') { carta('relogio_golpe'); regista('carta:golpe', 'ademar', 'relogio', () => errou('relogio', ECO.entregaErrada.conf), n, gratDe('relogio')); }
      else if (f.relogio === 'injusto') { carta('relogio_injusto'); regista('carta:injusto', 'ademar', 'relogio', () => susp(6)); } else if (f.relogio) carta('relogio_' + f.relogio);
      if (f.otacilio) carta('otacilio_' + f.otacilio);
    }
    if (n === 3) { if (f.aliancaGolpe) { carta('alianca_golpe'); regista('carta:golpe', 'teodoro', 'alianca', () => errou('alianca', ECO.entregaErrada.conf), n, gratDe('alianca')); } if (f.celina === 'devolvido') carta('celina_devolvido'); else if (vendido('broche')) carta('celina_vendido'); else if (e.estante.some(o => o.tipo === 'broche')) carta(f.celinaTarde ? 'celina_tarde' : f.celinaVem ? 'celina_tarde' : 'celina_naoveio'); }
    if (n === 4) {
      if (f.celina === 'devolvido') carta('celina_devolvido');
      if (f.violino === 'certo') carta('violino_' + f.violinoDe); else if (f.violino === 'errado') { carta('violino_sem' + f.violinoDe); regista('carta:golpe', f.violinoDe === 'ruth' ? 'caetano' : 'ruth', 'violino', () => errou('violino', ECO.entregaErrada.conf + 2), n, gratDe('violino')); } else if (f.violino) carta('violino_nenhum');
      if (f.boneca) carta('boneca_' + f.boneca); if (f.otacilio4 === 'deu') carta('cao_dado'); if (f.celeste4 === 'nao') carta('casaco_nao');
    }
    if (n === 5) {
      if (f.celeste4 === 'deu') carta('casaco_dado'); if (f.nico) { carta('nico_' + f.nico); if (f.nico === 'errado') regista('carta:golpe', 'nico', 'cachorro', () => errou('cachorro', ECO.entregaErrada.conf - 2), n, gratDe('cachorro')); }
      if (f.pasta) carta('pasta_' + f.pasta);
    }
    if (n === 6) {
      const x = e.trem[6] === 'baile' ? 'colar' : 'oculos'; if (f.voz) carta(`${x}_${f.voz}`); if (f.voz === 'golpe') regista('carta:golpe', x === 'colar' ? 'iris' : 'teodoro', x, () => errou(x, ECO.vozErrada.conf), n, gratDe(x));
      if (f.taxaGolpe) carta('taxa_golpe'); if (f.redimiu) carta(f.redimiu === 'sim' ? 'redimiu' : 'naoredimiu');
    }
    if (n >= 3 && f.escondeu) { carta('escondeu'); regista('carta:escondeu', '', f.escondeuAlgum ?? '', () => conf(ECO.pechincha.escondeu)); f.escondeu = false; } if (n >= 3 && f.honesto) carta('honesto');
    if (n >= 5 && f.vendeuDaLista && !e.ditas['c:lista_vendido']) { carta('lista_vendido'); regista('carta:lista', 'anselmo', '', () => { susp(ECO.lista.vendidoSusp); conf(ECO.lista.vendidoConf); const q = Math.round(Math.min(e.caixa, f.vendeuDaLista * ECO.lista.devolve)); if (q) { din(-q, 'Devolvido: coisa da lista'); const c = e.cartas.pop(); if (c) e.cartas.push([c[0], `${c[1]} (Saíram ${q} da gaveta.)`]); } }); }
    // o que foi vendido antes do prazo volta em carta, e o dono cobra
    if (n >= 2) for (const d of e.destinos) if (d.como === 'cedo' && d.noite === n && !['broche', 'pasta', 'mala'].includes(d.tipo) && !(d.tipo === 'radio' && f.radioCobrado)) {
      if (['guardachuva', 'radio'].includes(d.tipo) && !f.bentoVem) continue; carta('dono_' + d.tipo);
      regista('carta:dono', d.para, d.tipo, () => { conf(ECO.vendaCedo.conf); const q = n !== ECO.noiteDivida ? Math.round(Math.min(e.caixa, OBJETOS[d.tipo].valor * ECO.vendaCedo.dono)) : 0; if (q) { din(-q, 'O dono cobrou: ' + OBJETOS[d.tipo].nome); const c = e.cartas.pop(); if (c) e.cartas.push([c[0], `${c[1]} (Saíram ${q} da gaveta, para o dono.)`]); } });
    }
    if (n === 4) carta('lista');
    if (e.cartas.length < 2) carta('silencio');
    susp(e.noite >= ECO.noiteDivida ? ECO.suspeitaDepois : ECO.suspeitaPorNoite); e.noite++; e.minutos = 0; e.vez = 0;
    if (e.confianca <= 0) { perde('confianca'); return; } if (passouDoLimite(true)) return;
    e.carrinho = carrinhoDaNoite(e); e.fila = filaDaNoite(e); e.fase = 'carta'; ev.push({ t: 'fase', fase: 'carta' });
  }
}
/** Ganchos do fechamento: o prazo que vence, quem vem amanhã e os trens. */
export function ganchos(e: Estado) {
  const p = e.estante.filter(o => o.prazo !== null && o.prazo > 0 && o.prazo >= e.noite);
  const vence = p.filter(o => o.prazo === e.noite + 1).sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor)[0] ?? p.sort((a, b) => a.prazo! - b.prazo!)[0] ?? null;
  const broche = e.estante.some(o => o.tipo === 'broche'), f = e.fatos;
  const volta = ([null,
    { quem: 'otacilio', texto: 'Otacílio. Todo dia ele pergunta pelo mesmo guarda-chuva.' },
    broche ? { quem: 'celina', texto: f.prometi ? 'Celina, com a mãe e o recibo. No último trem.' : 'Celina. Mesmo sem você ter prometido nada.' } : { quem: 'caetano', texto: 'Caetano, que compra coisa vencida.' },
    broche && (!f.celinaVem || f.celinaTarde) ? { quem: 'celina', texto: 'Celina, se o trem parar desta vez.' } : { quem: 'dalva', texto: 'Dalva. Alguém do hospital perdeu uma coisa.' },
    { quem: 'nico', texto: 'Nico, do café. Anda gritando um nome na linha.' }, { quem: 'zulmira', texto: 'Zulmira separou a lanterna. Vem temporal.' }, { quem: 'anselmo', texto: 'Anselmo Prata, com três perguntas para você.' }] as ({ quem: string; texto: string } | null)[])[e.noite] ?? null;
  return { vence, volta, trens: TRENS[e.noite + 1] ?? [] };
}
export { encaixar, ZULMIRA };
export { lista, naLista, sabeDaLista } from './noites.ts';

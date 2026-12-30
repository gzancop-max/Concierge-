// O fim de cada partida: a lição da derrota e a memória do final.
import { ECO } from '../dados/economia.ts';
import { CONSELHO, FINAIS, TOM, destinosDasPessoas } from '../dados/finais.ts';
import { OBJETOS, pelo } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import type { Estado, Feito } from './jogo.ts';

export const VERBO: Record<string, string> = {
  'taxa:nao': 'Você não abriu a gaveta no escuro', 'vende:nao': 'Você não comprou {o} de {p}', advertencia: 'O fiscal deu a advertência, com multa',
  'oferta:sim': 'Você vendeu {o} antes da data, para {p}', 'compra:sim': 'Você vendeu {o} para {p}', 'compra:nao': 'Você não vendeu nada para {p}', 'reclama:nao': 'Você disse não a {p}', 'reclama:sim': 'Você entregou {o} a {p}', 'cobra:sim': 'O dono voltou, e {o} não estava mais lá', 'cobra:nao': 'Você disse que {o} nunca tinha chegado',
  'carta:golpe': '{O} tinha ido para a pessoa errada', 'carta:dono': 'O dono d{o} descobriu a venda', 'carta:injusto': 'Ademar foi reclamar com o fiscal', 'carta:escondeu': 'Um comprador achou o defeito em casa', 'carta:lista': 'Você vendeu uma coisa da lista do fiscal', 'lista:viu': 'Você achou {o} da lista antes do fiscal', 'guarda:sim': 'Você prometeu guardar {o} para {p}', trem: 'O último trem saiu com gente na fila', perdido: 'O trem levou {o}: ficou no carrinho', flagra: 'O fiscal deu falta de uma coisa que ainda tinha dono', 'lista:cego': 'O fiscal achou {o} da lista na sua estante',
  'disputa:nao': 'O violino ficou sem dono', 'disputa:sim': 'O violino foi para {p}', 'pedido:sim': 'Você deu {o} a {p}', 'guarda:nao': 'Você não prometeu guardar {o}', 'taxa:sim': 'Você pagou a taxa no escuro', 'vende:sim': 'Você comprou {o} de {p}', 'repara:nao': 'Você não devolveu o dinheiro', 'repara:sim': 'Você pagou para remediar a venda d{o}', 'audiencia:sim': 'Na audiência, você assumiu', 'audiencia:nao': 'Na audiência, a resposta não bateu',
};
export function descreve(x: Feito): string {
  if (x.ato.startsWith('audiencia') && OBJETOS[x.alvo]) return (x.ato === 'audiencia:sim' && x.susp > 0 ? 'Na audiência, você assumiu o que não fez' : VERBO[x.ato]).replace('Na audiência, ', `Na audiência, sobre ${OBJETOS[x.alvo].artigo} ${OBJETOS[x.alvo].nome}, `);
  const o = OBJETOS[x.alvo], nome = o ? `${o.artigo} ${o.nome}` : 'aquilo'; const s = (x.alvo === 'mala' && x.ato === 'oferta:sim' ? 'Você vendeu a mala do tio para {p}' : x.ato === 'compra:sim' && x.susp > 0 ? VERBO['oferta:sim'] : VERBO[x.ato] ?? 'Aconteceu') .replace('d{o}', 'd' + nome).replace('{o}', nome).replace('{O}', nome[0].toUpperCase() + nome.slice(1)).replace('{p}', PESSOAS[x.pessoa]?.nome ?? 'alguém'); return s;
}
const lista = (x: string[]) => x.length > 1 ? `${x.slice(0, -1).join(', ')} e ${x.at(-1)}` : x[0];
/** Dono de verdade que veio (ou viria) buscar a coisa, e em que noite. */
const DONO: Record<string, (e: Estado) => number> = {
  radio: e => e.fatos.bentoVem ? 2 : 99, relogio: e => e.fatos.ademarVerdade ? 2 : 99, broche: e => e.fatos.celinaVem ? 3 : 4, alianca: e => e.fatos.teodoroVerdade ? 3 : 99, boneca: () => 4, violino: () => 4, oculos: e => e.fatos.vozVerdade ? 6 : 99, colar: e => e.fatos.vozVerdade ? 6 : 99,
};
/** Quantos compradores vieram em cada noite: Celeste só vem a quem tinha confiança ao abrir o balcão. */
const compradores = (e: Estado) => [0, 1, 2, 3, 4, 5, 6, 7].map(n => {
  const conf = e.confianca - e.feitos.filter(x => x.noite >= n).reduce((s, x) => s + x.conf, 0);
  return (n === 3 || n === 7 ? 1 : 0) + ([3, 5, 7].includes(n) && conf >= 25 ? 1 : 0);
});
/** Quanto daria para receber, até o fim, por cada coisa que o trem levou: gratificação do dono, prêmio da lista ou comprador que saiu sem levar nada. */
export function valeu(e: Estado): Map<string, number> {
  const r = new Map<string, number>(), livre = compradores(e).map((q, n) => n > e.noite ? 0 : Math.max(0, q - e.destinos.filter(d => d.noite === n && ['caetano', 'celeste'].includes(d.para) && ['legal', 'cedo'].includes(d.como)).length));
  for (const d of [...e.destinos].filter(d => d.como === 'perdido').sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor)) {
    const o = OBJETOS[d.tipo]; let v = 0;
    if (!o.naoVende && d.tipo !== 'pasta') {
      if ((DONO[d.tipo]?.(e) ?? 99) >= d.noite && (DONO[d.tipo]?.(e) ?? 99) <= e.noite) v = Math.round(ECO.gratFixa + ECO.gratPct * o.valor);
      else if (e.noite >= 5 && d.noite <= 6 && (d.tipo === 'camera' || d.tipo === 'santo' && !e.fatos.def?.santo)) v = ECO.lista.premio;
      else { const n = livre.findIndex((q, k) => q > 0 && k >= d.noite && (d.prazo ?? 99) < k); if (n > 0) { livre[n]--; v = Math.round(o.valor * .7); } }
    }
    r.set(d.noite + d.tipo, v);
  }
  return r;
}
/** nota: o que o jogador lembraria como culpado, mas não foi o que fez faltar. */
export interface Licao { itens: { noite: number; texto: string; custo: string }[]; nota: string; conselho: string; noite: number }
/** Coisas de noites diferentes numa linha só: cada uma leva a sua noite. */
const comNoite = (l: { tipo: string; noite: number }[]) => { const v = new Set(l.map(d => d.noite)).size > 1; return l.map(d => `${OBJETOS[d.tipo].artigo} ${OBJETOS[d.tipo].nome}${v ? ` (${d.noite}ª noite)` : ''}`); };
/** Os atos que mais pesaram na causa da derrota, com o custo de cada um, e um conselho só. */
export function licao(e0: Estado): Licao {
  const vale = valeu(e0), e = { ...e0, feitos: e0.feitos.map(x => x.ato === 'perdido' ? { ...x, deixou: vale.get(x.noite + x.alvo) ?? 0 } : x) };
  const c = e.derrota?.causa ?? 'taxa', eixo = c === 'interdicao' ? 'susp' : c === 'confianca' ? 'conf' : c === 'audiencia' ? 'juri' : 'din';
  const avisado = e.feitos.findIndex(x => x.ato === 'advertencia'), S = ECO.sentenca;
  // na audiência tudo entra numa soma só: confiança, resposta e suspeita
  const juri = (x: Feito) => ({ conf: -x.conf + S.honra * (x.ato === 'audiencia:nao' ? (x.conf < 0 ? 2 : -1) : x.ato === 'audiencia:sim' ? (x.susp < 0 ? -1 : 1) : 0), susp: e.feitos.indexOf(x) > avisado ? S.susp * x.susp : 0 });
  const peso = (x: Feito) => eixo === 'juri' ? Math.max(0, juri(x).conf + juri(x).susp) : eixo === 'susp' ? x.susp : eixo === 'conf' ? -x.conf : Math.max(0, -(x.ato === 'carta:lista' || x.ato.startsWith('vende') || x.ato === 'taxa:sim' && e.fatos.taxaPaga ? 0 : x.caixa)) + x.deixou;
  // a advertência recomeça a conta da suspeita: o que veio antes dela não lacrou o balcão
  const corte = eixo === 'susp' ? e.feitos.findIndex(x => x.ato === 'advertencia') + 1 : 0, feitos = e.feitos.slice(corte);
  // venda antes da data: o que rendeu e o que multa, dono e devolução levaram depois são uma conta só, na noite da venda
  const cedo = e.destinos.filter(d => d.como === 'cedo'), de = (x: Feito) => cedo.filter(d => x.ato === 'flagra' ? d.noite <= x.noite : d.tipo === x.alvo);
  const pagos = eixo === 'din' ? e.feitos.filter(x => x.caixa < 0 && ['flagra', 'carta:dono', 'cobra:sim', 'repara:sim'].includes(x.ato) && de(x).length) : [];
  const vendas = cedo.filter(d => pagos.some(x => de(x).includes(d))), rendeu = vendas.reduce((s, d) => s + d.preco, 0), saiu = -pagos.reduce((s, x) => s + x.caixa, 0);
  // se a venda ainda deu lucro, a cobrança do dono não é o que fez faltar; a multa aparece, mas não vira o conselho se houver outra causa
  const lucro = pagos.length > 0 && saiu <= rendeu, levou = lucro ? pagos.filter(x => x.ato !== 'flagra') : pagos;
  const n = (x: number) => Math.round(x);
  const custo = (x: Feito) => eixo === 'juri' ? `−${n(peso(x))} na sentença` : eixo === 'susp' ? `+${n(x.susp)} de suspeita` : eixo === 'conf' ? `−${n(-x.conf)} de confiança` : x.deixou > -x.caixa ? `deixou de ganhar ${n(x.deixou)}` : `−${n(-x.caixa)} na gaveta`;
  // o dono só cobra depois: o ato foi a noite em que a coisa saiu, e cada saída tem o seu conselho
  const origem = (x: Feito) => {
    if (eixo === 'din' && x.ato === 'compra:sim' && x.deixou > -x.caixa) { const o = OBJETOS[x.alvo]; return { noite: x.noite, ato: x.ato, texto: `${PESSOAS[x.pessoa]?.nome ?? 'Quem comprou'} pagaria mais ${pelo(x.alvo)}` }; }
    const d = x.ato === 'cobra:sim' ? e.destinos.findLast(d => d.tipo === x.alvo) : undefined, o = OBJETOS[x.alvo]; if (!d) return { noite: x.noite, texto: descreve(x), ato: x.ato };
    return { noite: d.noite, ato: d.como === 'perdido' || d.como === 'dado' ? 'cobra:' + d.como : x.ato, texto: `${d.como === 'perdido' ? 'O trem levou' : d.como === 'dado' ? 'Você deu' : 'Você vendeu'} ${o.artigo} ${o.nome}, e o dono voltou ${d.noite === x.noite ? 'na mesma noite' : `na ${x.noite}ª noite`}` };
  };
  const cobrados = new Set(e.feitos.filter(x => x.ato === 'cobra:sim').map(x => x.alvo)); // a coisa que o trem levou e o dono cobrou aparece uma vez só
  const doTrem = (x: Feito) => x.ato === 'perdido' || x.ato === 'cobra:sim' && e.destinos.findLast(d => d.tipo === x.alvo)?.como === 'perdido';
  const foram = eixo === 'din' ? feitos.filter(x => x.ato === 'perdido' && x.deixou > 0) : [], junta = foram.length > 1; // duas ou mais coisas largadas no carrinho são uma conta só
  const cegos = eixo === 'din' ? feitos.filter(x => x.ato === 'lista:cego' && x.deixou > 0) : [], juntaLista = cegos.length > 1;
  const itens = feitos.filter(x => peso(x) > 0 && !(juntaLista && cegos.includes(x)) && !levou.includes(x) && !(junta ? doTrem(x) : x.ato === 'perdido' && cobrados.has(x.alvo) && !e.feitos.some(y => y.ato === 'cobra:sim' && y.alvo === x.alvo && peso(y) < peso(x))) && !(!junta && x.ato === 'cobra:sim' && doTrem(x) && e.feitos.some(y => y.ato === 'perdido' && y.alvo === x.alvo && peso(y) > peso(x)))).sort((a, b) => peso(b) - peso(a)).slice(0, 3).map(x => ({ ...origem(x), custo: custo(x), chave: x.ato.split(':')[0], peso: peso(x) })) as { noite: number; texto: string; ato: string; custo: string; chave: string; peso: number; volta?: number; fica?: boolean; bom?: string }[];
  if (saiu > rendeu) {
    const t = lista(comNoite(vendas)), quem = lista([...new Set(levou.map(x => x.ato === 'flagra' ? 'a multa' : x.ato === 'repara:sim' ? 'a devolução' : 'o dono'))]);
    itens.push({ noite: Math.min(...vendas.map(d => d.noite)), texto: `Você vendeu ${t} antes da data, por ${rendeu}${vendas.length > 1 ? ' ao todo' : ''}. Depois, ${quem} ${quem.includes(' e ') ? 'levaram' : 'levou'} ${saiu}`, custo: `−${saiu - rendeu} no fim`, chave: 'cedo', ato: 'cedo', peso: saiu - rendeu });
  }
  if (junta) {
    const nomes = comNoite([...foram].sort((a, b) => b.deixou - a.deixou).map(x => ({ tipo: x.alvo, noite: x.noite }))), pago = -feitos.filter(x => doTrem(x) && x.ato !== 'perdido').reduce((s, x) => s + x.caixa, 0), vale = foram.reduce((s, x) => s + x.deixou, 0);
    const porNoite = (k: number) => foram.filter(x => x.noite === k).reduce((s, x) => s + x.deixou, 0), ns = [...new Set(foram.map(x => x.noite))];
    itens.push({ noite: ns.sort((a, b) => porNoite(b) - porNoite(a))[0], texto: `O trem levou ${nomes.length} coisas do carrinho: ${lista(nomes.length > 3 ? [...nomes.slice(0, 2), `mais ${nomes.length - 2}`] : nomes)}${pago ? `. Um dono cobrou ${n(pago)}` : ''}`, custo: `deixou de ganhar ${n(vale)}`, chave: 'perdido', ato: 'perdido', peso: vale + pago });
  }
  if (juntaLista) itens.push({ noite: cegos[0].noite, texto: `O fiscal achou ${cegos.length} coisas da lista na sua estante: ${lista(cegos.map(x => `${OBJETOS[x.alvo].artigo} ${OBJETOS[x.alvo].nome}`))}`, custo: `deixou de ganhar ${n(cegos.reduce((s, x) => s + x.deixou, 0))}`, chave: 'lista', ato: 'lista:cego', peso: cegos.reduce((s, x) => s + x.deixou, 0) });
  // a multa é o sintoma; o ato foi a venda antes da data
  for (const i of itens) if (i.chave === 'flagra') {
    const v = e.feitos.filter(x => ['oferta:sim', 'compra:sim'].includes(x.ato) && x.susp > 0 && x.noite <= i.noite).sort((a, b) => b.susp - a.susp).slice(0, 2);
    if (v.length) { const t = comNoite(v.map(x => ({ tipo: x.alvo, noite: x.noite }))).join(' e '); i.texto = `Multa do fiscal, com suspeita em ${e.fatos.multaSusp ?? n(e.suspeita)}: ${t} ${v.length > 1 ? 'saíram' : 'saiu'} antes da data`; i.volta = v[0].noite; } else i.texto = `Multa do fiscal, com suspeita em ${e.fatos.multaSusp ?? n(e.suspeita)}`;
  }
  if (eixo === 'din' && e.fiado > 0) itens.push({ noite: Math.max(1, e.noite - 1), texto: e.noite === ECO.noiteDivida + 1 && e.fatos.restoMulta ? 'O resto da multa do fiscal' : 'O que ficou devendo na véspera', custo: `−${n(e.fiado)} na gaveta`, ...(e.noite === ECO.noiteDivida + 1 && e.fatos.restoMulta ? { chave: 'flagra', ato: 'flagra' } : { chave: 'fiado', ato: 'fiado' }), peso: e.fiado });
  // o que venceu e ficou na estante com comprador na fila é dinheiro que não entrou
  if (eixo === 'din') {
    const vendidos = e.destinos.filter(d => d.noite === e.noite && d.como === 'legal').length, compradores = e.fila.filter(v => v.tipo === 'compra').length;
    const livres = e.estante.filter(o => o.prazo !== null && o.prazo < e.noite && !OBJETOS[o.tipo].naoVende && o.tipo !== 'pasta' && !e.feitos.some(x => x.noite === e.noite && x.ato === 'vende:sim' && x.pessoa === 'caetano' && x.alvo === o.tipo)).sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor).slice(0, Math.max(0, compradores - vendidos));
    const vale = Math.round(livres.reduce((s, o) => s + OBJETOS[o.tipo].valor * .8, 0));
    if (vale) itens.push({ noite: e.noite, texto: `Ficou na estante, já vencido: ${livres.map(o => `${OBJETOS[o.tipo].artigo} ${OBJETOS[o.tipo].nome}`).join(' e ')}`, custo: `rendia perto de ${vale}`, chave: 'sobra', ato: 'sobra', peso: vale });
  }
  // na 7ª noite, suspeita e confiança viram dinheiro: entram na caução
  if (c === 'caucao') {
    // a suspeita baixa a cada noite, e o que é antigo se apaga primeiro: só pesa hoje o que sobrou de cada ato
    const vivos: { x: Feito; s: number }[] = [], baixa = (q: number) => { for (const v of vivos) { const d = Math.min(q, v.s); v.s -= d; q -= d; } };
    let noite = 1;
    for (const x of e.feitos) {
      for (; noite < x.noite; noite++) baixa(-(noite >= ECO.noiteDivida ? ECO.suspeitaDepois : ECO.suspeitaPorNoite));
      if (x.ato === 'advertencia') vivos.splice(0, Infinity, { x, s: ECO.advertencia.volta }); else if (x.susp > 0) vivos.push({ x, s: x.susp }); else if (x.susp < 0) baixa(-x.susp);
    }
    // quanto a venda deixou na gaveta, já sem o que o dono levou depois: se cobre a alta da caução, ela ajudou, e não é a culpada
    const rende = (x: Feito) => ['oferta:sim', 'compra:sim'].includes(x.ato) ? Math.max(0, x.caixa + e.feitos.filter(y => y.alvo === x.alvo && ['carta:dono', 'cobra:sim', 'repara:sim'].includes(y.ato)).reduce((s, y) => s + y.caixa, 0)) : 0;
    const paga = (v: { x: Feito; s: number }) => rende(v.x) >= v.s * ECO.caucaoSuspeita;
    const pior = (f: (x: Feito) => number) => e.feitos.slice(e.feitos.findIndex(x => x.ato === 'advertencia') + 1).filter(x => f(x) > 0).sort((a, b) => f(b) - f(a))[0];
    const pesa = (nome: string, valor: number, x: Feito | undefined, chave: string) => {
      if (valor > 0) itens.push({ noite: x ? origem(x).noite : e.noite, texto: x ? `${nome}. ${origem(x).texto}` : nome, custo: `+${valor} na caução`, chave, ato: x ? `@${chave}:${origem(x).ato}` : chave, peso: valor });
    };
    // de onde veio a suspeita que sobrou, em dinheiro: as duas maiores partes, cada uma com o seu número
    const parte = (x: Feito): string => {
      const o = OBJETOS[x.alvo], O = o ? `${o.artigo} ${o.nome}` : '';
      if (x.ato.startsWith('audiencia')) return 'a audiência';
      if (x.ato === 'advertencia') return 'o aviso do fiscal';
      if (x.alvo === 'mala' && x.ato === 'oferta:sim') return 'a venda da mala';
      if (['oferta:sim', 'compra:sim', 'carta:lista'].includes(x.ato)) return `a venda d${O}`;
      if (x.ato === 'pedido:sim') return `dar ${O} antes da data`;
      if (x.ato === 'cobra:nao') return `a mentira sobre ${O}`;
      if (x.ato === 'carta:golpe') return `entregar ${O} à pessoa errada`;
      if (x.ato === 'lista:cego') return `${O} da lista na estante`;
      if (x.ato === 'reclama:nao' && x.alvo === 'pasta') return 'ficar com a pasta';
      return x.ato === 'carta:injusto' ? 'a queixa de Ademar' : `o caso d${O || 'o balcão'}`;
    };
    const soma = new Map<string, { s: number; bom: boolean; x: Feito; m: number }>();
    for (const v of vivos) if (v.s > 0) { const k = parte(v.x), q = soma.get(k) ?? { s: 0, bom: false, x: v.x, m: 0 }; soma.set(k, { s: q.s + v.s, bom: rende(v.x) > 0 && paga(v), x: v.s > q.m ? v.x : q.x, m: Math.max(v.s, q.m) }); }
    // uma causa por linha, cada uma na noite em que aconteceu; a maior nunca fica de fora
    [...soma].map(([k, q]) => ({ ...q, k, v: n(q.s * ECO.caucaoSuspeita) })).filter(q => q.v > 0).sort((a, b) => b.v - a.v).slice(0, 2).forEach((q, i) => {
      const o = origem(q.x), jeito = q.k === 'a audiência' ? `${o.texto}, e a suspeita subiu` : `${q.k[0].toUpperCase()}${q.k.slice(1)} deixou suspeita`;
      itens.push({ noite: o.noite, texto: jeito, bom: q.bom ? `${jeito} e somou ${q.v} à caução, mas rendeu ${n(rende(q.x))}.` : undefined, custo: `+${q.v} na caução`, chave: 'susp', ato: ['oferta', 'compra', 'repara'].includes(q.x.ato.split(':')[0]) ? 'susp' : `@susp:${o.ato}`, peso: q.bom ? 1 : q.v, fica: !i });
    });
    pesa(`Confiança em ${n(e.confianca)}`, ECO.caucao(e.confianca) - ECO.caucao(100), pior(x => -x.conf), 'conf');
  }
  // o que não fez faltar sai da conta e vira uma frase: a venda que rendeu mais do que custou, e a dívida da véspera, que é sintoma
  const notas: string[] = [], tira = (f: (i: (typeof itens)[number]) => boolean, frase: (i: (typeof itens)[number]) => string) => { const i = itens.findIndex(f); if (i >= 0 && itens.some((x, j) => j !== i && !x.bom && x.peso >= 3)) notas.push(frase(itens.splice(i, 1)[0])); };
  if (lucro) tira(i => i.chave === 'flagra' && i.peso > 0, i => { const M = n(-pagos.filter(x => x.ato === 'flagra').reduce((s, x) => s + x.caixa, 0)), v = cedo.filter(d => pagos.some(x => x.ato === 'flagra' && de(x).includes(d))); return `A multa da ${i.noite}ª noite levou ${M}, mas não foi isso que faltou: ${v.length > 1 ? 'as vendas que a causaram tinham' : 'a venda que a causou tinha'} rendido ${v.reduce((s, d) => s + d.preco, 0)}.`; });
  tira(i => !!i.bom, i => notas.length && Number(i.custo.match(/\d+/)![0]) < 30 ? '' : i.bom!); // uma frase basta; a segunda só entra se pesar de verdade
  tira(i => i.chave === 'fiado', i => notas.length ? '' : `A ${i.noite}ª noite já tinha fechado devendo, e ${n(i.peso)} saíram da gaveta por isso.`);
  // a coisa que a pessoa comprou e não vendeu: não foi erro, mas o dinheiro está parado na estante
  if (eixo === 'din' && !notas.some(Boolean)) {
    const x = e.feitos.filter(x => x.ato === 'vende:sim' && x.caixa <= -10 && e.estante.some(o => o.tipo === x.alvo && o.comprado != null) && !itens.some(i => i.texto.includes(OBJETOS[x.alvo].nome))).sort((a, b) => a.caixa - b.caixa)[0];
    if (x) notas.push(`Você pagou ${n(-x.caixa)} ${pelo(x.alvo)} na ${x.noite}ª noite e ainda não tinha vendido.`);
  }
  for (const x of foram) if (!junta) { const o = OBJETOS[x.alvo].nome, i = itens.findIndex(y => y.ato === 'perdido'); if (i >= 0 && itens.some(y => y.texto.includes(o) && y.texto.includes('o dono voltou'))) itens.splice(i, 1); }
  itens.sort((a, b) => b.peso - a.peso);
  { const i = itens.findIndex(x => x.fica); if (i > 2) itens.splice(2, 0, itens.splice(i, 1)[0]); } // a maior suspeita na caução nunca fica de fora
  itens.splice(3); while (itens.length > 1 && itens.at(-1)!.peso < itens[0].peso * .12 && !itens.at(-1)!.fica) itens.pop(); // miudeza não explica derrota
  // dever na véspera é sintoma: o conselho sai do que fez faltar, se isso pesou de verdade
  const maior = itens[0]?.chave === 'fiado' && itens[1] && itens[1].peso >= itens[0].peso * .1 ? itens[1] : itens[0], lado = eixo === 'juri' ? (maior && e.feitos.some(x => origem(x).texto === maior.texto && juri(x).susp > juri(x).conf) ? 'susp' : 'conf') : eixo, ato = maior?.ato.startsWith('@') ? maior.ato.slice(1) : '', dica = maior && (CONSELHO[ato] ?? CONSELHO[ato.split(':').slice(0, 2).join(':')] ?? CONSELHO[`${lado}:${maior.ato}`] ?? CONSELHO[`${lado}:${maior.chave}`]) || CONSELHO[lado]; itens.sort((a, b) => a.noite - b.noite);
  // quem só perdeu o que não coube não precisa ouvir "deixe de fora o que vale menos": já deixou
  const semTroca = maior?.chave === 'perdido' && !e.destinos.some(d => d.como === 'perdido' && d.caro);
  const soTrem = maior?.chave === 'perdido' && !e.destinos.some(d => d.como === 'cedo' || d.como === 'golpe') && !e.feitos.some(x => x.susp > 0 || ['carta:golpe', 'reclama:nao', 'cobra:sim', 'cobra:nao'].includes(x.ato));
  const limpo = maior?.chave !== 'sobra' && !e.feitos.some(x => x.susp > 0) && (c === 'parcela' || c === 'taxa') && !e.destinos.some(d => d.como === 'cedo' || d.como === 'golpe' || d.como === 'perdido' && (d.caro || vale.get(d.noite + d.tipo))) && !e.feitos.some(x => x.ato === 'carta:golpe' || x.ato === 'carta:injusto' || x.ato === 'cobra:nao' || x.ato === 'flagra' || x.ato === 'reclama:nao' && x.deixou > 0);
  // suspeita e confiança se juntam de muitos atos pequenos: diz quanto ficou de fora da lista
  if (eixo === 'susp' || eixo === 'conf') {
    const ditos = itens.reduce((s, i) => s + i.peso, 0), todos = feitos.filter(x => peso(x) > 0), resto = n(todos.reduce((s, x) => s + peso(x), 0) - ditos), sobrou = eixo === 'susp' && avisado >= 0 ? ECO.advertencia.volta : 0, q = todos.length - itens.length;
    const p = [sobrou ? `${sobrou} que ficaram do aviso do fiscal` : '', q > 0 && resto > 0 ? `${resto} de ${q === 1 ? 'outro ato' : `outros ${q} atos menores`}` : ''].filter(Boolean);
    if (p.length) notas.push(`Contam também ${lista(p)}.`);
  }
  return { nota: notas.filter(Boolean).join(' '), itens: itens.map(({ noite, texto, custo }) => ({ noite, texto, custo })), conselho: limpo ? CONSELHO['din:limpo'] : soTrem ? CONSELHO['din:naocoube'] : semTroca ? CONSELHO['din:cheio'] : dica, noite: maior ? Math.max(1, maior.volta ?? maior.noite) : e.noite };
}
/** A soma da audiência, em números. */
export function contaDaSentenca(e: Estado): string {
  const S = ECO.sentenca, h = S.honra * (e.fatos.honra ?? 0), s = Math.round(S.susp * e.suspeita), c = Math.round(e.confianca), m = (x: number) => x ? `${x < 0 ? '−' : '+'}${Math.abs(x)}` : '0';
  return `Confiança ${c}, respostas ${m(h)}, suspeita ${m(-s)}: deu ${String(c + h - s).replace('-', '−')}. Precisava de ${S.passa}.`;
}
const conta = (n: number, um: string, varios: string) => n === 0 ? `Nenhuma ${um}` : `${n} ${n === 1 ? um : varios}`;
/** Quatro atos: os que mais pesaram, sempre com os dois lados quando os dois existem. */
function lembram(e: Estado): Feito[] {
  const p = (x: Feito) => (x.ato === 'pedido:sim' && x.alvo === 'guardachuva' ? 0.3 : 1) * (Math.abs(x.conf) + Math.max(0, x.susp)), por = (a: Feito, b: Feito) => p(b) - p(a);
  const entregou = (x: Feito) => ['reclama:sim', 'disputa:sim'].includes(x.ato) && x.pessoa !== 'vicente' && e.destinos.some(d => d.tipo === x.alvo && d.como === 'devolvido');
  const bons = e.feitos.filter(x => x.susp <= 0 && (entregou(x) || x.conf > 0 && ['pedido:sim', 'repara:sim', 'lista:viu', 'guarda:sim', 'audiencia:sim'].includes(x.ato))).sort(por);
  const maus = e.feitos.filter(x => x.conf <= -5 || x.susp >= 12).sort(por), nb = Math.min(bons.length, Math.max(e.fatos.sentenca === 'raspa' ? 1 : 2, 4 - maus.length));
  return [...bons.slice(0, nb), ...maus.slice(0, 4 - nb)];
}
export function final(e: Estado) {
  const k = (e.fatos.final ?? 'fica') as keyof typeof FINAIS;
  const D = e.destinos, atos = [conta(D.filter(d => d.como === 'devolvido' && d.tipo !== 'mala').length, 'coisa voltou ao dono', 'coisas voltaram ao dono'), conta(D.filter(d => d.cedo || d.tipo === 'mala' && d.como === 'cedo').length, 'coisa saiu antes da data', 'coisas saíram antes da data'), conta(e.perguntas, 'pergunta feita', 'perguntas feitas')];
  return { chave: k, ...FINAIS[k](e), tom: k === 'mercado' ? 'Na plataforma, dizem que agora dá para comprar de volta o que se perdeu.' : TOM[e.fatos.sentenca ?? 'aprova'], pessoas: destinosDasPessoas(e), atos, provas: lembram(e).sort((a, b) => a.noite - b.noite).map(x => ({ noite: x.noite, texto: descreve(x) })) };
}

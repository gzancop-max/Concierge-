// O fim de cada partida: a lição da derrota e a memória do final.
import { ECO } from '../dados/economia.ts';
import { CONSELHO, FINAIS, TOM, destinosDasPessoas } from '../dados/finais.ts';
import { OBJETOS } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import type { Estado, Feito } from './jogo.ts';

export const VERBO: Record<string, string> = {
  'taxa:nao': 'Você não abriu a gaveta no escuro', 'vende:nao': 'Você não comprou {o} de {p}', advertencia: 'O fiscal deu a advertência, com multa',
  'oferta:sim': 'Você vendeu {o} antes da data, para {p}', 'compra:sim': 'Você vendeu {o} para {p}', 'compra:nao': 'Você não vendeu nada para {p}', 'reclama:nao': 'Você disse não a {p}', 'reclama:sim': 'Você entregou {o} a {p}', 'cobra:sim': 'O dono voltou, e {o} não estava mais lá', 'cobra:nao': 'Você disse que {o} nunca tinha chegado',
  'carta:golpe': '{O} tinha ido para a pessoa errada', 'carta:dono': 'O dono d{o} descobriu a venda', 'carta:injusto': 'Ademar foi reclamar com o fiscal', 'carta:escondeu': 'Um comprador achou o defeito em casa', 'carta:lista': 'Você vendeu uma coisa da lista do fiscal', 'lista:viu': 'Você achou {o} da lista antes do fiscal', 'guarda:sim': 'Você prometeu guardar {o} para {p}', trem: 'O último trem saiu com gente na fila', perdido: 'O trem levou {o}: ficou no carrinho', flagra: 'O fiscal achou etiqueta sem objeto', 'lista:cego': 'O fiscal achou {o} da lista na sua estante',
  'disputa:nao': 'O violino ficou sem dono', 'disputa:sim': 'O violino foi para {p}', 'pedido:sim': 'Você deu {o} a {p}', 'guarda:nao': 'Você não prometeu guardar {o}', 'taxa:sim': 'Você pagou a taxa no escuro', 'vende:sim': 'Você comprou {o} de {p}', 'repara:nao': 'Você não devolveu o dinheiro', 'repara:sim': 'Você pagou para remediar a venda d{o}', 'audiencia:sim': 'Na audiência, você assumiu', 'audiencia:nao': 'Na audiência, a resposta não bateu',
};
export function descreve(x: Feito): string {
  const o = OBJETOS[x.alvo], nome = o ? `${o.artigo} ${o.nome}` : 'aquilo'; const s = (x.alvo === 'mala' && x.ato === 'oferta:sim' ? 'Você vendeu a mala do tio para {p}' : x.ato === 'compra:sim' && x.susp > 0 ? VERBO['oferta:sim'] : VERBO[x.ato] ?? 'Aconteceu') .replace('d{o}', 'd' + nome).replace('{o}', nome).replace('{O}', nome[0].toUpperCase() + nome.slice(1)).replace('{p}', PESSOAS[x.pessoa]?.nome ?? 'alguém'); return s;
}
export interface Licao { itens: { noite: number; texto: string; custo: string }[]; conselho: string; noite: number }
/** Os atos que mais pesaram na causa da derrota, com o custo de cada um, e um conselho só. */
export function licao(e: Estado): Licao {
  const c = e.derrota?.causa ?? 'taxa', eixo = c === 'interdicao' ? 'susp' : c === 'confianca' ? 'conf' : c === 'audiencia' ? (e.suspeita * ECO.sentenca.susp > 50 - e.confianca ? 'susp' : 'conf') : 'din';
  const peso = (x: Feito) => eixo === 'susp' ? x.susp : eixo === 'conf' ? -x.conf : Math.max(0, -(x.ato.startsWith('vende') || x.ato === 'taxa:sim' && e.fatos.taxaPaga ? 0 : x.caixa)) + x.deixou;
  // a advertência recomeça a conta da suspeita: o que veio antes dela não lacrou o balcão
  const corte = eixo === 'susp' ? e.feitos.findIndex(x => x.ato === 'advertencia') + 1 : 0, feitos = e.feitos.slice(corte);
  const top = feitos.filter(x => peso(x) > 0).sort((a, b) => peso(b) - peso(a)).slice(0, 3); const n = (x: number) => Math.round(x);
  const custo = (x: Feito) => eixo === 'susp' ? `+${n(x.susp)} de suspeita` : eixo === 'conf' ? `−${n(-x.conf)} de confiança` : x.deixou > -x.caixa ? `deixou de ganhar ${n(x.deixou)}` : `−${n(-x.caixa)} na gaveta`;
  const itens = top.map(x => ({ noite: x.noite, texto: descreve(x), custo: custo(x), chave: x.ato.split(':')[0], ato: x.ato, peso: peso(x) }));
  // o que o trem levou não foi venda: o conselho é outro
  for (const [i, x] of itens.entries()) if (x.chave === 'cobra' && e.destinos.some(d => d.como === 'perdido' && d.tipo === top[i].alvo)) x.ato = 'cobra:perdido';
  // a multa é o sintoma; o ato foi a venda antes da data
  for (const i of itens) if (i.chave === 'flagra') {
    const v = e.feitos.filter(x => ['oferta:sim', 'compra:sim'].includes(x.ato) && x.susp > 0 && x.noite <= i.noite).sort((a, b) => b.susp - a.susp).slice(0, 2);
    if (v.length) { const t = v.map(x => `${OBJETOS[x.alvo].artigo} ${OBJETOS[x.alvo].nome}`).join(' e '); i.texto = `Multa: ${t} ${v.length > 1 ? 'saíram' : 'saiu'} antes da data`; i.noite = Math.min(...v.map(x => x.noite)); }
  }
  if (eixo === 'din' && e.fiado > 0) itens.push({ noite: Math.max(1, e.noite - 1), texto: 'O que ficou devendo na véspera', custo: `−${n(e.fiado)} na gaveta`, chave: 'fiado', ato: 'fiado', peso: e.fiado });
  // o que venceu e ficou na estante com comprador na fila é dinheiro que não entrou
  if (eixo === 'din') {
    const vendidos = e.destinos.filter(d => d.noite === e.noite && d.como === 'legal').length, compradores = e.fila.filter(v => v.tipo === 'compra').length;
    const livres = e.estante.filter(o => o.prazo !== null && o.prazo < e.noite && !OBJETOS[o.tipo].naoVende && o.tipo !== 'pasta').sort((a, b) => OBJETOS[b.tipo].valor - OBJETOS[a.tipo].valor).slice(0, Math.max(0, compradores - vendidos));
    const vale = Math.round(livres.reduce((s, o) => s + OBJETOS[o.tipo].valor * .8, 0));
    if (vale) itens.push({ noite: e.noite, texto: `Ficou na estante, já vencido: ${livres.map(o => `${OBJETOS[o.tipo].artigo} ${OBJETOS[o.tipo].nome}`).join(' e ')}`, custo: `rendia perto de ${vale}`, chave: 'sobra', ato: 'sobra', peso: vale });
  }
  // na 7ª noite, suspeita e confiança viram dinheiro: entram na caução
  if (c === 'caucao') {
    const pior = (f: (x: Feito) => number) => e.feitos.filter(x => f(x) > 0).sort((a, b) => f(b) - f(a))[0];
    const pesa = (nome: string, valor: number, x: Feito | undefined, chave: string) => {
      if (valor > 0) itens.push({ noite: x?.noite ?? e.noite, texto: x ? `${nome}. ${descreve(x)}` : nome, custo: `+${valor} na caução`, chave, ato: chave, peso: valor });
    };
    pesa(`Suspeita em ${n(e.suspeita)}`, n(e.suspeita * ECO.caucaoSuspeita), pior(x => (x.ato === 'flagra' ? 0 : x.susp)), 'susp');
    pesa(`Confiança em ${n(e.confianca)}`, ECO.caucao(e.confianca) - ECO.caucao(100), pior(x => -x.conf), 'conf');
  }
  itens.sort((a, b) => b.peso - a.peso).splice(3); while (itens.length > 1 && itens.at(-1)!.peso < itens[0].peso * .12) itens.pop(); // miudeza não explica derrota
  const maior = itens[0], dica = maior && (CONSELHO[`${eixo}:${maior.ato}`] ?? CONSELHO[`${eixo}:${maior.chave}`]) || CONSELHO[eixo]; itens.sort((a, b) => a.noite - b.noite);
  const limpo = maior?.chave !== 'sobra' && !e.feitos.some(x => x.susp > 0) && (c === 'parcela' || c === 'taxa') && !e.destinos.some(d => d.como === 'cedo' || d.como === 'golpe' || d.como === 'perdido') && !e.feitos.some(x => x.ato === 'carta:golpe' || x.ato === 'carta:injusto' || x.ato === 'cobra:nao' || x.ato === 'flagra' || x.ato === 'reclama:nao' && x.deixou > 0);
  return { itens: itens.map(({ noite, texto, custo }) => ({ noite, texto, custo })), conselho: limpo ? CONSELHO['din:limpo'] : dica, noite: limpo ? e.noite : maior ? Math.max(1, maior.noite) : e.noite };
}
const conta = (n: number, um: string, varios: string) => n === 0 ? `Nenhuma ${um}` : `${n} ${n === 1 ? um : varios}`;
/** Quatro atos: os que mais pesaram, sempre com os dois lados quando os dois existem. */
function lembram(e: Estado): Feito[] {
  const p = (x: Feito) => Math.abs(x.conf) + Math.max(0, x.susp), por = (a: Feito, b: Feito) => p(b) - p(a);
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

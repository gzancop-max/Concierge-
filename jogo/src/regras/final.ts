// O fim de cada partida: a lição da derrota e a memória do final.
import { ECO } from '../dados/economia.ts';
import { CONSELHO, FINAIS, TOM, destinosDasPessoas } from '../dados/finais.ts';
import { OBJETOS } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import type { Estado, Feito } from './jogo.ts';

const VERBO: Record<string, string> = {
  'oferta:sim': 'Você vendeu {o} antes da data, para {p}', 'compra:sim': 'Você vendeu {o} para {p}', 'compra:nao': 'Você não vendeu nada para {p}', 'reclama:nao': 'Você disse não a {p}', 'reclama:sim': 'Você entregou {o} a {p}', 'cobra:sim': 'O dono voltou, e {o} não estava mais lá', 'cobra:nao': 'Você disse que {o} nunca tinha chegado',
  'carta:golpe': '{O} tinha ido para a pessoa errada', 'carta:dono': 'O dono d{o} descobriu a venda', 'carta:injusto': 'Ademar foi reclamar com o fiscal', 'carta:escondeu': 'Um comprador achou o defeito em casa', 'carta:lista': 'Você vendeu uma coisa da lista do fiscal', trem: 'O último trem saiu com gente na fila', perdido: 'O trem levou {o}: não coube', flagra: 'O fiscal achou etiqueta sem objeto', 'lista:cego': 'O fiscal achou {o} da lista na sua estante',
  'disputa:nao': 'O violino ficou sem dono', 'disputa:sim': 'O violino foi para {p}', 'pedido:sim': 'Você deu {o} a {p}', 'guarda:nao': 'Você não prometeu guardar {o}', 'taxa:sim': 'Você pagou a taxa no escuro', 'vende:sim': 'Você comprou {o} de {p}', 'repara:nao': 'Você não devolveu o dinheiro', 'repara:sim': 'Você pagou para consertar o que fez', 'audiencia:sim': 'Na audiência, você assumiu', 'audiencia:nao': 'Na audiência, a resposta não bateu',
};
export function descreve(x: Feito): string {
  const o = OBJETOS[x.alvo], nome = o ? `${o.artigo} ${o.nome}` : 'aquilo'; const s = (x.alvo === 'mala' && x.ato === 'oferta:sim' ? 'Você vendeu a mala do tio para {p}' : VERBO[x.ato] ?? 'Aconteceu') .replace('d{o}', 'd' + nome).replace('{o}', nome).replace('{O}', nome[0].toUpperCase() + nome.slice(1)).replace('{p}', PESSOAS[x.pessoa]?.nome ?? 'alguém'); return s;
}
export interface Licao { itens: { noite: number; texto: string; custo: string }[]; conselho: string; noite: number }
/** Os atos que mais pesaram na causa da derrota, com o custo de cada um, e um conselho só. */
export function licao(e: Estado): Licao {
  const c = e.derrota?.causa ?? 'taxa', eixo = c === 'interdicao' ? 'susp' : c === 'confianca' ? 'conf' : c === 'audiencia' ? (e.suspeita * ECO.sentenca.susp > 50 - e.confianca ? 'susp' : 'conf') : 'din';
  const peso = (x: Feito) => eixo === 'susp' ? x.susp : eixo === 'conf' ? -x.conf : Math.max(0, -(x.ato.startsWith('vende') || x.ato.startsWith('taxa') && x.caixa > -30 ? 0 : x.caixa)) + x.deixou;
  const top = e.feitos.filter(x => peso(x) > 0).sort((a, b) => peso(b) - peso(a)).slice(0, 3); const n = (x: number) => Math.round(x);
  const custo = (x: Feito) => eixo === 'susp' ? `+${n(x.susp)} de suspeita` : eixo === 'conf' ? `−${n(-x.conf)} de confiança` : x.deixou > -x.caixa ? `deixou de ganhar ${n(x.deixou)}` : `−${n(-x.caixa)} na gaveta`;
  const k = top[0] ? `${eixo}:${top[0].ato.split(':')[0]}` : eixo;
  return { itens: top.slice().sort((a, b) => a.noite - b.noite).map(x => ({ noite: x.noite, texto: descreve(x), custo: custo(x) })), conselho: CONSELHO[k] ?? CONSELHO[eixo], noite: top[0] ? Math.max(1, top[0].noite) : e.noite };
}
export function final(e: Estado) {
  const k = (e.fatos.final ?? 'fica') as keyof typeof FINAIS;
  const D = e.destinos, atos = [`${D.filter(d => d.como === 'devolvido' && d.tipo !== 'mala').length} voltaram ao dono`, `${D.filter(d => d.cedo && d.como === 'cedo').length} saíram antes da data`, `${e.perguntas} perguntas feitas`];
  return { chave: k, ...FINAIS[k](e), tom: k === 'mercado' ? 'Na plataforma, dizem que agora dá para comprar de volta o que se perdeu.' : TOM[e.fatos.sentenca ?? 'aprova'], pessoas: destinosDasPessoas(e), atos, provas: e.feitos.filter(x => Math.abs(x.conf) >= 5 || x.susp >= 12).sort((a, b) => Math.abs(b.conf) + b.susp - Math.abs(a.conf) - a.susp).slice(0, 4).sort((a, b) => a.noite - b.noite).map(x => ({ noite: x.noite, texto: descreve(x) })) };
}

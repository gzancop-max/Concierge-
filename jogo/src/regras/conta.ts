// A conta do cartão de decisão: o que muda com o sim e com o não. Só o que a pessoa pode saber na hora.
import { falta, vencido, rotulosDe, type Estado, type Objeto, sabeDaLista, caucao, indenizacao, taxa, taxaBase, extra, podePendurar, juros } from './jogo.ts';
import { OBJETOS } from '../dados/objetos.ts';
import { ECO } from '../dados/economia.ts';

/** "falta 1", "faltam 9". */
export const faltam = (n: number) => `${n === 1 ? 'falta' : 'faltam'} ${n}`;
/** `frase` é a chave da fala do guia, ou vazia. */
export interface Conta {
  frase: string;
  sim: { rot: string; linhas: string[] };
  nao: { rot: string; linhas: string[] };
}
/** Quanto a suspeita sobe de verdade: quem já está marcado sobe menos. */
const sobe = (e: Estado, d: number) => Math.min(100 - Math.round(e.suspeita), Math.max(1, Math.round(d * (1 - e.suspeita * ECO.costume))));
/** Quanto a suspeita sobe se `o` for vendido agora, antes da data. */
export const suspeitaDaVenda = (e: Estado, o: Objeto) =>
  Math.min(100 - e.suspeita, Math.max(1, Math.round((o.tipo === 'mala' ? ECO.malaSusp : Math.round(ECO.vendaCedo.suspeita + ECO.vendaCedo.porValor * OBJETOS[o.tipo].valor)) * (1 - e.suspeita * ECO.costume))));
/** O estado logo depois de vender: suspeita, advertência e multa, sem passar do que a pessoa já pode calcular. */
function depoisDeVender(e: Estado, preco: number, s: number) {
  const susp = e.suspeita + s, avisa = susp >= ECO.interdicao && !e.fatos.advertido, caixa = e.caixa + preco;
  const d = { ...e, caixa, suspeita: Math.min(100, avisa ? ECO.advertencia.volta : susp), confianca: Math.max(0, e.confianca + (avisa ? ECO.advertencia.conf : 0)) };
  const multa = avisa ? Math.max(Math.round(caixa * ECO.advertencia.parte), Math.min(Math.round(ECO.multa(Math.min(100, susp)) * ECO.advertencia.multa), caixa - taxa({ ...e, caixa, suspeita: Math.min(100, susp) }))) : 0;
  return { ...d, caixa: caixa - multa, multa };
}
export function contaDaOferta(e: Estado): Conta | null {
  const m = e.mesa;
  if (m?.visita.id === 'vicente7' && m.modo === 'normal' && !m.carimbo) {
    const [a, b] = rotulosDe(e);
    return { frase: '', sim: { rot: a.replace('\n', ' '), linhas: ['o tio viaja com a mala', 'você fica com o balcão'] }, nao: { rot: b.replace('\n', ' '), linhas: ['você viaja com a mala', 'o tio fica no balcão'] } };
  }
  if (m?.visita.tipo === 'pedido' && m.modo === 'normal' && !m.carimbo) {
    const o = e.estante.find(x => x.tipo === m.visita.alvo);
    if (!o || vencido(e, o) || o.tipo === 'guardachuva') return null;
    const [a, b] = rotulosDe(e);
    return { frase: '', sim: { rot: a, linhas: [`confiança +${ECO.daCedo.conf}`, `suspeita +${sobe(e, ECO.daCedo.susp[o.tipo] ?? 4)}: ainda tem data`, 'o dono pode vir cobrar'] }, nao: { rot: b, linhas: ['a coisa espera o dono'] } };
  }
  if (m?.modo === 'cobra' && !m.carimbo) {
    const [a, b] = rotulosDe(e), fiscal = m.visita.id === 'anselmo5', tio = m.visita.id === 'vicente7', C = ECO.donoCobra, d = e.destinos.findLast(x => x.tipo === m.visita.alvo), perdido = d?.como === 'perdido';
    const paga = Math.min(e.caixa, Math.round(indenizacao(m.visita.alvo!, perdido)));
    const cai = tio ? 0 : perdido || d?.como === 'dado' ? -C.perdeu : fiscal ? 4 : -C.vendi;
    const duvida = m.visita.id === 'ademar2' || m.visita.id === 'teodoro3' || m.visita.id === 'nico5' ? ['isso, se for mesmo o dono'] : [];
    return { frase: '', sim: { rot: a, linhas: [...(cai ? [`confiança −${cai}`] : []), ...(tio ? ['o tio fica sabendo por você'] : fiscal ? [`suspeita +${sobe(e, perdido ? 6 : ECO.pastaCobrada)}`] : m.visita.id === 'teodoro3' ? [] : [paga ? `até ${paga} de indenização` : e.caixa > 0 ? 'nada sai da gaveta' : 'a gaveta está vazia: nada a pagar']), ...duvida] }, nao: { rot: b, linhas: [`confiança −${-C.mentira}, suspeita +${sobe(e, C.suspeitaMentira)}`, ...(tio ? ['tudo entra na sentença de hoje'] : [duvida.length ? 'e, se for o dono, a mentira pode voltar na audiência' : 'e a mentira pode voltar na audiência'])] } };
  }
  if (!m || !['oferta', 'vende', 'taxa', 'repara'].includes(m.visita.tipo) || m.modo !== 'normal' || m.carimbo) return null;
  const [sim, nao] = rotulosDe(e),
    f = falta(e),
    faz = (a: string[], b: string[], frase = ''): Conta => ({ frase, sim: { rot: sim, linhas: a }, nao: { rot: nao, linhas: b } });
  if (m.visita.tipo === 'vende') return faz([`−${m.oferta} na gaveta`, 'é seu na hora, se não estiver na lista do fiscal'], [f ? `ainda ${faltam(f)} hoje` : 'a gaveta fica como está']);
  if (m.visita.tipo === 'taxa') return faz([`−${m.oferta} agora`, 'sem taxa hoje, se for o fiscal'], [`a taxa de ${taxaBase(e)} fica para o fim da noite`]);
  if (m.visita.tipo === 'repara')
    return faz(
      [`−${m.oferta} na gaveta`, 'confiança sobe', ...(m.visita.id === 'zulmira6' ? ['suspeita cai'] : [])],
      m.visita.id === 'zulmira6' ? ['fica como está', 'a venda ainda pesa na audiência'] : ['confiança cai'],
    );
  const o = e.estante.find(x => x.tipo === m.visita.alvo);
  if (!o) return null;
  const mala = o.tipo === 'mala',
    cedo = !vencido(e, o),
    s = suspeitaDaVenda(e, o);
  const dep = cedo || mala ? depoisDeVender(e, m.oferta, s) : null,
    resta = dep ? falta(dep) : Math.max(0, f - m.oferta);
  const vende = [`+${m.oferta} na gaveta${f && !resta ? ': paga hoje' : ''}`];
  const passa = cedo && e.suspeita + s >= ECO.interdicao;
  if (cedo) vende.push(passa ? (e.fatos.advertido ? 'o fiscal lacra o balcão' : `o fiscal avisa e multa ${dep!.multa}`) : `suspeita sobe ${s}`);
  if (cedo && !(passa && e.fatos.advertido)) vende.push(mala ? 'o tio vem buscar hoje' : o.tipo === 'pasta' ? 'o dono pode vir cobrar' : e.noite < 2 || ['radio', 'guardachuva', 'broche'].includes(o.tipo) ? `o dono pode cobrar até ${Math.round(OBJETOS[o.tipo].valor * ECO.donoCobra.indeniza)}` : e.noite === ECO.noiteDivida ? 'o dono vai reclamar' : `amanhã o dono cobra ${Math.round(OBJETOS[o.tipo].valor * ECO.vendaCedo.dono)}`);
  else vende.push('já venceu: é seu');
  if (e.noite >= ECO.noiteDivida + 1 && (cedo || mala)) {
    const cai = (ECO.noites - e.noite) * -ECO.suspeitaDepois, // a suspeita ainda desce um pouco por noite até a caução
      em7 = (q: Estado) => caucao({ ...q, suspeita: Math.max(0, Math.min(100, q.suspeita) - cai) }),
      c = em7(dep!) - em7(e);
    if (c) vende.push(`a caução ${c > 0 ? 'sobe' : 'cai'} ${Math.abs(c)}`);
    if (e.noite === ECO.noites && resta) vende.push(`mesmo assim, ${faltam(resta)}`);
  }
  if (!cedo && sabeDaLista(e, o)) vende.push(sabeDaLista(e, o) === 'sim' ? 'está na lista do fiscal' : 'confira a lista do fiscal');
  if (cedo && e.noite === ECO.noiteDivida && !e.fatos.fiscal && e.suspeita + s >= ECO.fiscalMin) vende.push(`multa possível hoje: ${ECO.multa(Math.min(100, e.suspeita + s))}`);
  if (o.prometido) vende.push('você prometeu guardar');
  const dividaTio = e.noite < ECO.noiteDivida,
    porVir = extra(e) ? 0 : (dividaTio ? ECO.parcela : caucao(e)) - (e.caixa - taxa(e));
  const guarda = f
    ? [`${faltam(f)} para hoje`, extra(e) ? 'hoje não dá para ficar devendo' : podePendurar(e) ? (juros(e) === 1 ? 'dá para dever até amanhã, sem juros' : `dá para dever: amanhã vira ${Math.round(f * juros(e))}`) : 'e não há mais fiado']
    : ['hoje já está pago', ...(porVir > 0 ? [`${faltam(porVir)} para a ${dividaTio ? 'dívida' : 'caução'}`] : []), 'a coisa espera o dono'];
  return faz(vende, guarda, e.noite === 1 ? (m.subiu ? 'insiste' : 'decidir') : '');
}

// Conferências das regras, sem tela. npm run testar-regras
import { jogar, type Estilo } from './robos.ts';
import { leitor, JOGADAS } from './leitor.ts';
import { novaCampanha, agir, naGrade, objeto, falta } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { ROTEIROS, CARTAS, TIO, FISCAL, ZULMIRA } from '../src/dados/falas.ts';
import { ACUSA, JULGA, LISTA } from '../src/dados/falas2.ts';
import { contaDaOferta } from '../src/regras/conta.ts';
import { ECO } from '../src/dados/economia.ts';
import { final, licao, descreve, valeu } from '../src/regras/final.ts';
import marcas from '../src/dados/marcas.json' with { type: 'json' };
import { encaixar, cabe, COLS, LINS } from '../src/regras/estante.ts';
let ok = 0; const erros: string[] = []; const t = (nome: string, v: boolean) => { if (v) ok++; else { erros.push(nome); console.log('FALHOU', nome); } };
// 1. nenhuma frase escrita duas vezes
const frases: string[] = []; const varre = (x: unknown) => { if (typeof x === 'string') { if (x.length > 3) frases.push(x); } else if (x && typeof x === 'object') Object.values(x).forEach(varre); };
varre(ROTEIROS); varre(Object.values(CARTAS).map(c => c[1])); varre(TIO); varre(FISCAL); varre(ACUSA); varre(JULGA); varre(ZULMIRA); varre(LISTA); const dup = frases.filter((f, i) => frases.indexOf(f) !== i); t('frases duplicadas: ' + dup.join(' / '), !dup.length); t('marcador esquecido', !frases.some(f => /\{(?!P\}|p\}|pelo\}|o\}|O\}|x\}|s\}|m\}|conta\})/.test(f)));
// 2. campanhas: nada repetido, nada quebrado, estado sempre salvável
const estilos: Estilo[] = ['aleatorio', 'afobado', 'cuidadoso', 'misto', 'ganancioso', 'sujo', 'esperto', 'perfeito']; const finais: Record<string, number> = {};
for (const est of estilos) for (let i = 1; i <= 400; i++) {
  let bom = true; const { e, falas } = jogar(i, est, x => { if (x.caixa < 0 || !Number.isInteger(x.caixa) || x.confianca < 0 || x.confianca > 100) bom = false; const u = [...x.estante, ...x.carrinho].map(o => o.uid); if (new Set(u).size !== u.length) bom = false; });
  if (!bom) t(`estado inválido ${est} ${i}`, false); if (new Set(falas).size !== falas.length) t(`fala repetida ${est} ${i}`, false); if (falas.some(f => f.includes('{') || f.includes('?.') || f.includes('undefined'))) t(`fala com buraco ${est} ${i}`, false); if (e.fase !== 'fim' && e.fase !== 'derrota') t(`não terminou ${est} ${i}`, false);
  if (e.feitos.some(x => descreve(x) === 'Aconteceu')) t(`ato sem nome: ${e.feitos.find(x => descreve(x) === 'Aconteceu')!.ato}`, false); const fecho = e.fase === 'fim' ? final(e) : licao(e), txt = JSON.stringify(fecho); if (/undefined|NaN|\{\w+\}/.test(txt)) t(`final com buraco ${est} ${i}: ${txt.slice(0, 200)}`, false); if (e.fase === 'fim') finais[e.fatos.final] = (finais[e.fatos.final] ?? 0) + 1;
}
t('campanhas', true); t('os três finais acontecem: ' + JSON.stringify(finais), ['fica', 'viaja', 'mercado'].every(k => finais[k] > 0));
// 3. mesma semente, mesma história; salvar e recarregar não muda nada
for (let i = 1; i < 60; i++) { const a = jogar(i, 'misto'), b = jogar(i, 'misto'); if (JSON.stringify(a.e) !== JSON.stringify(b.e)) t('determinismo ' + i, false); }
{ const a = novaCampanha(9), b = novaCampanha(9); const passos = (e: any, rec: boolean) => { const sol = encaixar(naGrade(e), e.carrinho.map((o: any) => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma })))!; for (const u of Object.keys(sol)) agir(e, { t: 'guardar', uid: u, lugar: sol[u] }); for (const ac of [{ t: 'abrir' }, { t: 'trazer', uid: 'gca' }, { t: 'achar', marca: 'letras' }, { t: 'perguntar', marca: 'letras' }, { t: 'carimbar', qual: 'sim' }, { t: 'confirmar' }] as any[]) { if (rec) e = JSON.parse(JSON.stringify(e)); agir(e, ac); } return JSON.stringify(e); }; t('salvar e recarregar', passos(a, false) === passos(b, true)); }
// 4. noite 1: a mala e o guarda-chuva cabem juntos
{ const e = novaCampanha(1); t('noite 1 cabe', !!encaixar(naGrade(e), e.carrinho.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma })))); agir(e, { t: 'abrir' }); t('noite 1 não abre com coisa no carrinho', e.fase === 'carrinho');
  let presa = false; const g = naGrade(e); for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) if (cabe(g, 'mala', OBJETOS.mala.forma, { l, c, giro: 0 })) { const e2 = structuredClone(e); agir(e2, { t: 'guardar', uid: 'mala', lugar: { l, c, giro: 0 } }); if (!encaixar(naGrade(e2), [{ uid: 'gca', forma: OBJETOS.guardachuva.forma }])) presa = true; } console.log('  mala mal posta pode travar o guarda-chuva (dá para mover):', presa); }
// 5. não dá para vender duas vezes nem carimbar sem objeto
{ const e = novaCampanha(3); const sol = encaixar(naGrade(e), e.carrinho.map(o => ({ uid: o.uid, forma: OBJETOS[o.tipo].forma })))!; for (const u in sol) agir(e, { t: 'guardar', uid: u, lugar: sol[u] }); agir(e, { t: 'abrir' }); agir(e, { t: 'carimbar', qual: 'sim' }); t('carimbo exige objeto', e.mesa!.carimbo === null); agir(e, { t: 'trazer', uid: 'gcb' }); agir(e, { t: 'carimbar', qual: 'sim' }); t('objeto errado não é devolvido', e.mesa!.carimbo === null); t('objeto continua na estante', !!objeto(e, 'gcb')); }
// 6. faltou dinheiro e acabou o fiado: a derrota vem em qualquer noite, mesmo sem trem escolhido
for (const [n, fiou] of [[1, 2], [2, 2], [3, 0], [4, 1], [5, 1], [6, 1], [7, 0]]) { const e = novaCampanha(5); e.noite = n; e.fase = 'fechamento'; e.caixa = 0; e.fiou = fiou; e.trem = {} as typeof e.trem; e.mesa = null; agir(e, { t: 'dormir' }); t(`derrota na ${n}ª noite`, (e.fase as string) === 'derrota'); }
// 7. toda pista tem um ponto na arte: sem ele a lupa nunca a encontra
{ const falta = new Set<string>(); for (const [tipo, o] of Object.entries(OBJETOS)) for (const letra of [undefined, ...(o.variantes ?? []), 'dm', 'b', 'jb', 'ap']) for (const def of [false, true]) for (const v of Object.values((o.vistas as any)({ letra, def }))) for (const k of Object.keys((v as any).marcas)) { if ((v as any).img.endsWith('undefined') || tipo === 'relogio' && (v as any).img.startsWith('relogio_verso') && !['jb', 'ap'].includes(letra!)) continue; if (!(marcas as any)[(v as any).img]?.pontos[k]) falta.add((v as any).img + ':' + k); } t('pista sem ponto na arte: ' + [...falta].join(' '), !falta.size); }
// 8. audiência: a forma da pergunta e a testemunha não entregam a resposta; o livro só abre uma vez
{ const c: Record<string, [number, number]> = {}; let livro = true; for (const est of ['cuidadoso', 'misto', 'esperto'] as Estilo[]) for (let i = 1; i <= 500; i++) { let vi = ''; jogar(i, est, x => { const v = x.mesa?.visita; if (v?.tipo !== 'audiencia' || v.id === vi) return; vi = v.id; (c[v.acusa! + ' de ' + v.testemunha] ??= [0, 0])[v.verdade ? 0 : 1]++; const y = structuredClone(x); agir(y, { t: 'livro' }); const era = y.fatos.livroEm; agir(y, { t: 'livro' }); if (!era || y.fatos.livroEm !== era) livro = false; }); }
  for (const k of ['cedo', 'cedo2', 'golpe', 'golpe2']) { const f = Object.keys(c).filter(x => x.startsWith(k + ' de ')); t(`${k}: uma testemunha só (${f})`, f.length === 1); const [v, m] = c[f[0]]; t(`${k}: verdade e mentira (${v}/${m})`, Math.min(v, m) / (v + m) > .2); } t('livro abre uma vez', livro); console.log('  audiência:', JSON.stringify(c)); }
// 9. a derrota aponta a causa certa
{ let listaCalada = 0, atoVelho = 0, antes = 0, limpo = 0, semSusp = 0, fiscal = 0, falso = 0, dobrado = 0, noiteErrada = 0, multaCalada = 0, suspCalada = 0, trem = 0; for (const est of estilos) for (let i = 1; i <= 1500; i++) { const { e } = jogar(i, est); if (e.fase !== 'derrota') continue; const l = licao(e), txt = l.itens.map(x => x.texto).join('|'), adv = e.feitos.find(x => x.ato === 'advertencia');
  if (e.derrota!.causa === 'interdicao' && adv && l.itens.some(x => x.noite < adv.noite)) antes++;
  if (l.conselho.startsWith('Você não errou') && (e.feitos.some(x => x.susp > 0) || e.destinos.some(d => d.como === 'golpe' || d.como === 'cedo'))) limpo++;
  if (e.derrota!.causa === 'caucao' && e.suspeita * ECO.caucaoSuspeita >= 45 && !l.itens.some(x => /suspeita/.test(x.texto) && /caução/.test(x.custo)) && !/suspeita e somou/.test(l.nota)) semSusp++;
  if (e.derrota!.causa === 'caucao') { const na7 = e.feitos.filter(x => x.noite === 7 && x.ato.startsWith('audiencia') && x.susp > 0).reduce((s, x) => s + x.susp, 0), is = l.itens.filter(x => /suspeita/.test(x.texto) && /caução/.test(x.custo)); if (is.length && !/audiência/.test(l.nota) && !is.some(i => i.noite === 7) && na7 > e.suspeita / 2 + 1) atoVelho++; }
  if (['parcela', 'taxa', 'caucao'].includes(e.derrota!.causa)) { const cegos = e.feitos.filter(x => x.ato === 'lista:cego' && x.deixou > 0).reduce((s, x) => s + x.deixou, 0); if (cegos >= 44 && cegos >= e.derrota!.x && l.itens.length < 3 && !/da lista/.test(txt)) listaCalada++ /* com três causas maiores, ela pode ficar de fora */; }
  if (l.conselho.includes('do que rendeu') && !l.itens.some(x => x.custo.endsWith('no fim'))) falso++;
  if (est === 'cuidadoso' && !e.destinos.some(d => d.como === 'cedo') && l.conselho.includes('antes da data sai mais caro')) falso++;
  for (const d of e.destinos) { const nome = OBJETOS[d.tipo].nome, cita = l.itens.filter(x => x.texto.includes(nome) && x.texto.includes('o dono voltou')); if (l.itens.filter(x => x.texto.includes('levou') && x.texto.includes(nome + ':')).length && cita.length) dobrado++; if (d === e.destinos.findLast(q => q.tipo === d.tipo) && cita.some(x => x.noite !== d.noite)) noiteErrada++; }
  const M = -(e.feitos.find(x => x.ato === 'flagra')?.caixa ?? 0); if (['parcela', 'taxa'].includes(e.derrota!.causa) && e.noite <= 4 && M >= e.derrota!.x && !/multa/i.test(txt)) multaCalada++;
  if (e.derrota!.causa === 'audiencia') { const alta = e.feitos.slice(e.feitos.indexOf(adv!) + 1).filter(x => x.susp > 0).sort((a, b) => b.susp - a.susp)[0]; if (alta && alta.susp * ECO.sentenca.susp > 12 && !l.itens.some(x => x.noite === alta.noite)) suspCalada++; if (l.itens.some(x => !x.custo.endsWith('na sentença'))) suspCalada++; }
  { const p = [...valeu(e).values()].filter(x => x > 0), v = p.reduce((s, x) => s + x, 0); if (p.length > 1 && v >= 90 && ['parcela', 'taxa'].includes(e.derrota!.causa) && !txt.includes(`${p.length} coisas`)) trem++; }
  if (e.fatos.taxaPaga && txt.includes('taxa no escuro')) fiscal++; }
  t(`recompensa da lista que decidiu aparece (${listaCalada})`, !listaCalada); t(`caução culpa a audiência quando foi ela (${atoVelho})`, !atoVelho); t(`interdição não cita o que a advertência já zerou (${antes})`, !antes); t(`"não errou" só para quem não errou (${limpo})`, !limpo); t(`caução cita a suspeita (${semSusp})`, !semSusp); t(`conselho corresponde ao ato (${falso})`, !falso); t(`perda citada uma vez (${dobrado})`, !dobrado); t(`cobrança cita a noite em que a coisa saiu (${noiteErrada})`, !noiteErrada); t(`multa que decidiu a derrota aparece (${multaCalada})`, !multaCalada); t(`audiência cita a suspeita que pesou (${suspCalada})`, !suspCalada); t(`coisas do carrinho somadas (${trem})`, !trem); t(`fiscal verdadeiro não é culpa (${fiscal})`, !fiscal); }
// 9a. as parcelas da suspeita somam no máximo o que a caução subiu, e cada uma tem o seu número
{ let errada = 0, vistas = 0; for (const k of ['bem', 'preguica', 'ignora'].filter(x => x in JOGADAS).concat(Object.keys(JOGADAS)[0])) for (let s = 1; s <= 600; s++) { const e = leitor(s, (JOGADAS as any)[k]); if (e.derrota?.causa !== 'caucao') continue;
const L9 = licao(e), partes = [...L9.itens.filter(i => /suspeita/i.test(i.texto) && /caução/.test(i.custo)).map(i => Number(i.custo.match(/\d+/)![0])), ...[...L9.nota.matchAll(/somou (\d+) à caução/g)].map(m => Number(m[1]))], soma = partes.reduce((q, i) => q + i, 0); if (Math.round(e.suspeita * ECO.caucaoSuspeita) > 0) { vistas++; if (!partes.length || soma > Math.round(e.suspeita * ECO.caucaoSuspeita) + 1) errada++; } }
  t(`parcelas da suspeita não batem: ${errada} de ${vistas}`, !errada && vistas > 50); }
{ // 9b. o conselho e a noite apontada saem da maior perda da lista
  const N = (c: string) => Number(c.match(/\d+/)?.[0] ?? 0); let vistas = 0, longe = 0;
  for (const j of [{}, JOGADAS.bem, JOGADAS.simATudo, { iris: ['iris1', 'iris2', 'iris3', 'iris4', 'iris5', 'iris7'] }]) for (let s = 1; s <= 250; s++) {
    const e = leitor(s, j as any); if (!['taxa', 'parcela', 'caucao'].includes(e.derrota?.causa ?? '')) continue;
    const l = licao(e), a = l.itens.filter(i => i.noite === l.noite); vistas++; if (!a.length || Math.max(...a.map(i => N(i.custo))) < Math.max(...l.itens.map(i => N(i.custo))) * .5) longe++;
  }
  t(`conselho longe da maior perda: ${longe} de ${vistas}`, vistas > 200 && longe === 0);
}
// 9b. o cartão da oferta promete o que acontece: "paga hoje", quanto ainda falta, a multa do aviso e a alta da caução
{ let vistas = 0, erradas = 0, culpada = 0; for (const est of ['misto', 'esperto', 'ganancioso', 'umavez'] as Estilo[]) for (let i = 1; i <= 1200; i++) { let vi = ''; const { e: fim } = jogar(i, est, x => {
    const m = x.mesa; if (m?.visita.tipo !== 'oferta' || !m.item || m.carimbo || vi === x.noite + m.visita.id + m.oferta) return; vi = x.noite + m.visita.id + m.oferta; const c = contaDaOferta(x); if (!c) return; vistas++;
    const txt = c.sim.linhas.join('|'), d = structuredClone(x); agir(d, { t: 'carimbar', qual: 'sim' }); agir(d, { t: 'confirmar' }); if (d.fase === 'derrota') { if (!/lacra|paga|avisa/.test(txt)) erradas++; return; }
    const f0 = falta(x), f1 = falta(d); if (txt.includes('paga hoje') && f1 > 0) erradas++; if (f0 > 0 && f1 <= 0 && !txt.includes('paga hoje')) erradas++;
    const ainda = txt.match(/mesmo assim, faltam? (\d+)/); if (x.noite === 7 && f1 > 0 !== !!ainda || ainda && Math.abs(+ainda[1] - f1) > 1) erradas++;
    const mu = txt.match(/avisa e multa (\d+)/); if (mu && Math.abs(x.caixa + m.oferta - d.caixa - +mu[1]) > 1) erradas++; });
    if (fim.derrota?.causa === 'caucao' && /quase tudo volta|vendeu a mala/i.test(licao(fim).conselho + licao(fim).itens.map(x => x.texto).join())) culpada++; }
  t(`cartão da oferta diz a verdade (${erradas} de ${vistas})`, !erradas && vistas > 1000); t(`derrota não culpa a venda da mala quando ela ajudou (${culpada})`, !culpada); }
// 10. dizer sim a tudo sem ler, ou ignorar as regras das noites 4 a 7, não pode ganhar o jogo
{ const N = 1500, vence = (op: object) => { let v = 0; for (let i = 0; i < N; i++) if (leitor(700000 + i, op).fase === 'fim') v++; return Math.round(100 * v / N); };
  const bem = vence(JOGADAS.bem), ignora = vence(JOGADAS.ignora47), sim = vence(JOGADAS.simATudo); console.log(`  jogando bem ${bem}%, ignorando as noites 4 a 7 ${ignora}%, sim a tudo ${sim}%`);
  t('ignorar as regras novas custa 15 pontos ou mais', bem - ignora >= 15); t('sim a tudo fica abaixo de 35%', sim < 35); }
console.log(`${ok} conferências certas, ${erros.length} erros`); process.exit(erros.length ? 1 : 0);

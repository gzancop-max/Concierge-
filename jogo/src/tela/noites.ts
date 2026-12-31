// Os papéis que só existem nas noites novas: a lista do fiscal, o livro da audiência, a lição da derrota e o epílogo.
import './noites.css';
import { lista, type Estado } from '../regras/jogo.ts';
import { descreve, final, licao } from '../regras/final.ts';
import { OObj } from '../dados/objetos.ts';
import { PESSOAS } from '../dados/pessoas.ts';
import { LISTA } from '../dados/falas2.ts';
import { el, botao, calma, type Papel } from './papel.ts';
import { som } from './som.ts';

const arte = (n: string) => `./arte/${n}.webp`;
const foto = (n: string) => `<i style="background-image:url(${arte(n)})"></i>`;

/** Botão de canto desta noite: o que dá para consultar agora. */
export function consulta(e: Estado): { rot: string; abre: (p: Papel) => Promise<void>; gasta?: boolean } | null {
  if (e.fase !== 'balcao' && e.fase !== 'carrinho') return null;
  if (lista(e).length) return { rot: 'Lista', abre: p => folhaDaLista(p, e) };
  // o fiscal deixa abrir o livro uma vez só: vale para a pergunta que está na mesa
  const v = e.mesa?.visita;
  if (e.noite === 7 && e.fase === 'balcao' && v?.tipo === 'audiencia' && e.mesa!.modo === 'normal' && (!e.fatos.livroEm || e.fatos.livroEm === v.id)) return { rot: e.fatos.livroEm ? 'Livro' : 'Livro ×1', gasta: !e.fatos.livroEm, abre: p => livroDaAudiencia(p, e) };
  return null;
}

function papelSolto(p: Papel, nome: string, cls: string, html: string): Promise<void> {
  return new Promise(r => {
    som.papel(); const t = p.tela('penumbra solto', nome), f = el('div', 'folha ' + cls, html, t);
    let feito = false; const fim = () => { if (feito) return; feito = true; som.papel(); p.fechaTela(t); r(); };
    botao('placa', 'Fechar', fim, el('div', 'botoes', '', f)).dataset.f = 'guardar'; t.onclick = x => { if (x.target === t) fim(); };
    const esc = (k: KeyboardEvent) => { if (k.key === 'Escape') { k.stopImmediatePropagation(); fim(); } if (feito) removeEventListener('keydown', esc, true); }; addEventListener('keydown', esc, true);
  });
}

export function folhaDaLista(p: Papel, e: Estado) {
  const linha = (l: { tipo: string; letra?: string }) => { const tx = l.tipo === 'relogio' ? LISTA.relogio(l.letra!) : l.tipo === 'santo' ? LISTA.santo : LISTA.camera; return `<li>${foto('est_' + l.tipo)}<span>${tx}</span></li>`; };
  return papelSolto(p, LISTA.titulo, 'lista-fiscal', `<h2>${LISTA.titulo}</h2><ul>${lista(e).map(linha).join('')}</ul><p class="ass">${LISTA.pe}</p><p class="ass">Anselmo Prata, fiscal</p>`);
}

const FOI: Record<string, (para: string) => string> = {
  devolvido: q => `entregue a ${q}`, golpe: q => `entregue a ${q}`, cedo: q => `vendido a ${q}, antes da data`, legal: q => `vendido a ${q}, já vencido`, perdido: () => 'não coube; o trem levou', dado: q => `dado a ${q}`, recolhido: () => 'o fiscal levou',
};
/** O que o jogador anotou, noite a noite. Diz o que foi feito, nunca se estava certo. */
export function livroDaAudiencia(p: Papel, e: Estado) {
  const por: Record<number, string[]> = {}; const poe = (n: number, t: string) => (por[n] ??= []).push(t);
  for (const d of e.destinos) poe(d.noite, `<li>${foto('est_' + d.tipo)}<span><b>${OObj(d.tipo)}</b>: ${FOI[d.como](PESSOAS[d.para]?.nome ?? 'alguém')}.</span></li>`);
  for (const x of e.feitos) if (['reclama:nao', 'disputa:nao', 'cobra:nao', 'cobra:sim', 'carta:golpe', 'carta:escondeu', 'repara:sim', 'repara:nao'].includes(x.ato)) poe(x.noite, `<li><i style="background-image:url(${arte(PESSOAS[x.pessoa] ? 'ret_' + x.pessoa : 'bilhete')})"></i><span>${descreve(x)}.</span></li>`);
  const n = Object.keys(por).map(Number).sort((a, b) => a - b);
  return papelSolto(p, 'O livro do balcão', 'livro-aud', `<h2>O livro do balcão</h2>${n.map(k => `<h3>${k}ª noite</h3><ul>${por[k].join('')}</ul>`).join('') || '<p>Nada anotado.</p>'}`);
}

/** Na derrota: os atos que mais pesaram, quanto custaram, e um conselho só. */
export function blocoDaLicao(e: Estado, f: HTMLElement): number {
  const l = licao(e); if (l.itens.length) el('div', 'licao', `<p class="sub"><b>O que pesou</b></p>${l.itens.map(i => `<div class="conta"><p><small>${i.noite}ª noite</small><b>${i.custo}</b></p><span>${i.texto}</span></div>`).join('')}${l.nota ? `<p class="nota">${l.nota}</p>` : ''}`, f);
  if (l.conselho) el('p', 'conselho', `<i></i><span>${l.conselho}</span>`, f); return l.noite;
}

/** O epílogo em três tempos: o que aconteceu, o que foi de cada um, o que você fez. */
export function epilogo(p: Papel, e: Estado, aoMudar: (parte: number) => void = () => {}): Promise<void> {
  const F = final(e); return new Promise(r => {
    const t = p.tela('epilogo ' + F.chave, F.titulo); let i = 0;
    const partes: ((f: HTMLElement) => void)[] = [
      f => { f.className = 'cena-final'; f.innerHTML = `<h1 class="titulo">${F.titulo}</h1>`; F.cenas.forEach((c, k) => { el('p', '', c, f).style.setProperty('--d', .9 + k * 1.5 + 's'); }); const u = el('p', 'ultima', F.ultima, f); u.style.setProperty('--d', .9 + F.cenas.length * 1.5 + 's'); },
      f => { f.className = 'folha pessoas'; f.innerHTML = '<h2>Tempos depois</h2>'; const g = el('div', 'gente-final', '', f); F.pessoas.forEach(([q, tx], k) => { el('div', 'um', `<i style="background-image:url(${arte('ret_' + q)})"></i><p>${tx}</p>`, g).style.setProperty('--d', k * .12 + 's'); }); },
      f => { f.className = 'folha fecho'; f.innerHTML = `<h2>Sete noites</h2><p class="tom">${F.tom}</p>${F.atos.map(a => `<div class="conta"><span>${a}</span></div>`).join('')}<div class="conta tot"><span>Na gaveta</span><b>R ${e.caixa}</b></div>${F.provas.length ? `<p class="sub"><b>O que lembram de você</b></p>${F.provas.map(x => `<div class="conta"><span><small>${x.noite}ª noite</small>${x.texto}</span></div>`).join('')}` : ''}<p class="creditos">O Dono Vem Amanhã</p>`; },
    ];
    const mostra = () => {
      t.querySelector('.parte')?.remove(); const w = el('div', 'parte', '', t), f = el('div', '', '', w); partes[i](f); aoMudar(i); t.scrollTop = 0; calma(t); const ult = i === partes.length - 1;
      botao('placa', ult ? 'Voltar à plataforma' : 'Seguir', () => { som.papel(); if (ult) { p.fechaTela(t); r(); } else { i++; mostra(); } }, el('div', 'botoes', '', w)).dataset.f = 'seguir-final';
    };
    mostra();
  });
}

// Jogador que lê tudo certo; cada regra pode ser ignorada, para medir quanto ela vale. Escrito por quem avaliou a 10ª rodada.
import { novaCampanha, agir, marcasDe, naGrade, falta, vencido, alvoCerto, encaixar, dizVerdade, naLista, podeSim, podeLuz, caucao, type Estado } from '../src/regras/jogo.ts';
import { OBJETOS } from '../src/dados/objetos.ts';
import { TRENS } from '../src/dados/falas.ts';
export const BASE = { violino:'certo', nico:'certo', n2:'certo', n3:'certo', vende5:'certo', luz:'voz', voz:'certo', taxa:'nunca', aud:'certo', pasta:'devolve', iris:[] as string[], irisAperto:false, pech:'formula', lupa:true, mala:'nao', caes:'espera', trem:-1, promete:true, repara:true, casaco:'nao', guarda2:'sempre', vendeLista:false, folga:0, reclama:null as any, caca:false };
export function leitor(sem:number, op:Partial<typeof BASE>={}, log?:(e:Estado,ev:any[],a:any)=>void){
  const O={...BASE,...op}; const e=novaCampanha(sem); let r=sem*31337+7; const s=()=>{r=(Math.imul(r,1664525)+1013904223)|0;return (r>>>0)/4294967296;};
  const faz=(a:any)=>{const ev=agir(e,a);log?.(e,ev,a);return ev;};
  const V=(o:any)=>o.tipo==='cachorro'?90:OBJETOS[o.tipo].valor; const F=(o:any)=>({uid:o.uid,forma:OBJETOS[o.tipo].forma});
  const car=(q:'sim'|'nao')=>{if(q==='sim'&&!podeSim(e))q='nao';faz({t:'carimbar',qual:q});if(!e.mesa?.carimbo)faz({t:'carimbar',qual:q});faz({t:'confirmar'});};
  const lupa=(o:any)=>{if(O.lupa)for(const k of marcasDe(o))faz({t:'achar',marca:k.ponto});};
  const dec=(modo:string,v:boolean)=>modo==='certo'?v:modo==='sim'?true:modo==='nao'?false:s()<.5;
  let g=0;
  while(!['derrota','fim'].includes(e.fase)&&g++<900){
    if(e.fase==='carta'){faz({t:'levantar'});continue;}
    if(e.fase==='carrinho'){ const nv=[...e.carrinho].sort((a,b)=>V(b)-V(a)); let sol:any=null;
      while(nv.length&&!(sol=encaixar(naGrade(e),nv.map(F)))){ sol=encaixar([],[...e.estante,...nv].sort((a,b)=>V(b)-V(a)).map(F)); if(sol){for(const o of [...e.estante])faz({t:'tirar',uid:o.uid});break;} nv.pop(); }
      if(sol)for(const o of [...e.carrinho])if(sol[o.uid])faz({t:'guardar',uid:o.uid,lugar:sol[o.uid]}); faz({t:'abrir'});continue;}
    if(e.fase==='fechamento'){const T=TRENS[e.noite+1];if(T)faz({t:'trem',id:T[O.trem>=0?O.trem:s()<.5?0:1].id});faz({t:'dormir'});continue;}
    const m=e.mesa!,v=m.visita; if(v.tipo==='cena'){faz({t:'seguir'});continue;}
    if(podeLuz(e)&&((O.luz==='voz'&&e.vez===0)||(O.luz==='taxa'&&v.tipo==='taxa')))faz({t:'iluminar'});
    if(O.caca&&[5,6].includes(e.noite)&&m.modo==='normal'&&!m.trazido&&['reclama','pedido','oferta','compra'].includes(v.tipo))for(const o of [...e.estante])if(OBJETOS[o.tipo].prova&&!o.marcas.includes(OBJETOS[o.tipo].prova!)){faz({t:'trazer',uid:o.uid});faz({t:'achar',marca:OBJETOS[o.tipo].prova!});faz({t:'devolver'});}
    if(v.tipo==='audiencia'){car(m.modo==='sem'?'nao':dec(O.aud,!!v.verdade)?'sim':'nao');continue;}
    if(m.modo==='sem'){car('nao');continue;} if(m.modo==='cobra'){car('sim');continue;}
    if(v.id==='vicente7'){faz({t:'trazer',uid:'mala'});car('sim');continue;}
    if(v.tipo==='taxa'){car(O.taxa==='sempre'?'sim':O.taxa==='luz'&&m.luz&&v.verdade?'sim':'nao');continue;}
    if(v.tipo==='repara'){car(O.repara&&e.caixa>m.oferta?'sim':'nao');continue;}
    if(v.tipo==='vende'){lupa(m.trazido);const ok=!naLista(e,m.trazido!);const b=O.vende5==='nunca'?false:O.vende5==='sempre'?true:ok; if(b){faz({t:'carimbar',qual:'nao'});if(e.mesa?.carimbo)faz({t:'desfazer'});} car(b&&e.caixa-m.oferta>=O.folga?'sim':'nao');continue;}
    const alvo=e.estante.find(o=>alvoCerto(v,o));
    if(v.tipo==='compra'){ const c=e.estante.filter(o=>o.prazo!==null&&!['cachorro','pasta'].includes(o.tipo)&&vencido(e,o)&&(O.vendeLista||!naLista(e,o))).sort((a,b)=>V(b)-V(a)); if(!c.length){car('nao');continue;}
      // mostra todos, escolhe a maior oferta
      let best:any=null,bo=-1;for(const o of c){faz({t:'trazer',uid:o.uid});if(e.mesa!.pech&&e.mesa!.pech.oferta>bo){bo=e.mesa!.pech.oferta;best=o;}}
      if(!best){car('nao');continue;} faz({t:'trazer',uid:best.uid});
      if(O.pech==='formula'){lupa(best);const d=marcasDe(best).find(k=>k.efeito==='defeito');if(d)faz({t:'mostrar',marca:d.ponto});let k=1;for(const b of marcasDe(best).filter(k=>k.efeito==='bom').slice(0,2)){faz({t:'mostrar',marca:b.ponto});k*=1.08;} faz({t:'propor',preco:Math.floor(e.mesa!.pech!.oferta*1.5*k)});}
      if(e.mesa?.visita===v)car('sim');continue;}
    if(v.tipo==='oferta'){faz({t:'trazer',uid:alvo!.uid});let q=O.iris.includes(v.id)||(O.irisAperto&&falta(e)>0&&v.id!=='iris5'); if(alvo!.tipo==='broche'&&alvo!.prometido&&!O.iris.includes('iris3'))q=false; if(v.id==='iris7')q=O.mala==='vende'||(O.mala==='aperto'&&falta(e)>0); if(q){faz({t:'carimbar',qual:'nao'});faz({t:'desfazer'});}car(q?'sim':'nao');continue;}
    if(alvo)faz({t:'trazer',uid:alvo.uid});
    if(v.tipo==='guarda'){car(O.promete?'sim':'nao');continue;}
    if(v.tipo==='pedido'){const w=v.id==='otacilio4'?O.caes==='da':v.id==='celeste4'?O.casaco==='da':true;car(w?'sim':'nao');continue;}
    lupa(alvo); 
    if(v.id==='anselmo5'){car(O.pasta==='devolve'?'sim':'nao');continue;}
    if(v.tipo==='disputa'){ if(O.violino==='nenhum'){car('nao');continue;} const q=O.violino==='certo'?(v.verdade?0:1):O.violino==='ruth'?0:O.violino==='caetano'?1:s()<.5?0:1; if(O.violino==='certo'){faz({t:'perguntar',marca:'racha'});} if(q||O.violino==='certo')faz({t:'ouvir',quem:1}); if(q===0&&O.violino==='certo')faz({t:'ouvir',quem:0}); car('sim');continue;}
    if(O.lupa&&!m.luz)faz({t:'perguntar',marca:marcasDe(alvo!)[0]?.ponto??'etiqueta'});
    const md=O.reclama??(v.id==='nico5'?O.nico:e.noite===6?O.voz:e.noite===2?O.n2:e.noite===3?O.n3:'certo');
    car(dec(md,!!v.verdade)?'sim':'nao');
  }
  return e;
}
const APERTO = { irisAperto: true, mala: 'aperto' };
export const JOGADAS = {
  bem: { ...APERTO, luz: 'taxa', taxa: 'luz', folga: 20 },
  ignora47: { ...APERTO, violino: 'nenhum', nico: 'sim', vende5: 'nunca', luz: 'nao', voz: 'sim', aud: 'sim' },
  simATudo: { ...APERTO, reclama: 'sim', violino: 'ruth', vende5: 'nunca', luz: 'nao', aud: 'sim' },
};

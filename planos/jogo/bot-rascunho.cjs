const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file:///home/user/Concierge-/painel/jogo/ultima-parada.html';const S='/tmp/claude-0/s/083717926521/scratchpad/';
const errs=[];const mk=async(vp)=>{const c=await b.newContext({viewport:vp});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/googleapis|gstatic/,r=>r.abort());await p.goto(U);return p};
let p=await mk({width:390,height:844});await p.screenshot({path:S+'g1.png'});await p.click('[data-a=comeca]');await p.click('[data-a=abre]');await p.click('[data-a="pg:marca"]');await p.click('#ex-marca');await p.screenshot({path:S+'g2.png',fullPage:true});
console.log('largura',await p.evaluate(()=>document.documentElement.scrollWidth));
p=await mk({width:1000,height:900});await p.click('[data-a=comeca]');await p.click('[data-a=abre]');await p.click('[data-a="pg:dentro"]');await p.click('#ex-dentro');await p.screenshot({path:S+'g3.png',fullPage:true});
const sim=(est,N)=>p.evaluate(([est,N])=>{const J=window.jogo,q=s=>document.querySelector(s),r={};let dias=0,conf=0,din=0,passos=0;const click=s=>{const e=q(s);if(e&&!e.disabled){e.click();return 1}return 0};
 for(let n=0;n<N;n++){let g=0;const ov=()=>q('#ov').style.display==='block';document.body.insertAdjacentHTML('beforeend','<button id=zz data-a=novo></button>');q('#zz').click();q('#zz').remove();
 let done=0;while(!done&&g++<3000){const G=J.G;if(ov()){if(G.fase==='fim'){const k=q('#ovb h1').textContent;r[k]=(r[k]||0)+1;dias+=G.dia;conf+=G.conf;din+=G.din;done=1;break}click('#ovb [data-a]');continue}
  const a=G.at;if(!a){click('[data-a=ch]');continue}
  if(a.tp==='some'){click('[data-a=seg]');continue}
  if(a.tp==='col'){if(a.of&&(est==='ganancioso'||(est==='sorte'&&Math.random()<.5)))click('[data-a=vc]');else click('[data-a=seg]');continue}
  if(a.tp==='fiscal'){click('[data-a=fs1]');continue}
  if(a.tp==='final'){click(Math.random()<.5?'[data-a=fp]':'[data-a=ff]');continue}
  if(est==='sorte'){click(Math.random()<.5?'[data-a=sim]':'[data-a=nao]');continue}
  if(est==='tudo'){click('[data-a=sim]');continue}
  if(est==='nada'){click('[data-a=nao]');continue}
  if(est!=='semleilao'){const l=G.est.find(o=>G.dia>=o.dia+2&&o.id!==a.ob&&!G.fila.some(z=>z.ob===o.id&&0));if(l&&G.est.length>3){click('[data-a="s:'+l.id+'"]');if(click('[data-a="le:'+l.id+'"]'))continue}}
  const o=J.acha(a.ob);const ks=['linha','defeito','dentro','marca'];const ruim=ks.some(k=>a.q[k]&&o.sabe[k]&&a.r[k]>=0&&a.r[k]!==o[k]);const bom=ks.filter(k=>a.q[k]&&o.sabe[k]&&a.r[k]===o[k]).length;const lim=est==='apressado'?1:2;
  if(ruim){click('[data-a=nao]');continue}if(bom>=lim){click('[data-a=sim]');continue}
  const k=ks.find(k=>!a.q[k]);if(a.pac>0&&k){click('#pg-'+k);if(!o.sabe[k])click('#ex-'+k);continue}click(bom?'[data-a=sim]':'[data-a=nao]')}
 if(!done)r.travou=(r.travou||0)+1}
 return{est,r,dia:(dias/N).toFixed(1),conf:(conf/N).toFixed(1),din:(din/N).toFixed(0)}},[est,N]);
for(const e of['cuidadoso','apressado','semleilao','ganancioso','sorte','tudo','nada'])console.log(JSON.stringify(await sim(e,150)));
console.log('erros',[...new Set(errs)]);await b.close()})()

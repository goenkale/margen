"use strict";
// Motor determinista. No hay ruido aleatorio en las series de mercado.
const BASE=100000, FIRST=HISTORY[0][0], LAST=HISTORY.at(-1)[0];
const PRESETS=[
  {name:'Prudente',w:[15,0,30,55]},
  {name:'Mixta',w:[45,10,30,15]},
  {name:'Audaz',w:[65,25,10,0]}
];
const BM=[60,0,40,0], SAFE=[0,0,0,100];
const seeds=()=>String(Math.floor(100000+Math.random()*900000));
function randomStream(seed){
  let x=Number(seed)>>>0;
  return ()=>{ x=(x+0x6d2b79f5)|0; let v=Math.imul(x^x>>>15,1|x);
    v=v+Math.imul(v^v>>>7,61|v)^v;
    return ((v^v>>>14)>>>0)/4294967296 }
}
function shuffle(rng,list){
  const copy=list.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function market(year){
  const row=HISTORY[year-FIRST], prior=year===FIRST ? CPI1927 : HISTORY[year-FIRST-1][5];
  return {year, rates:row.slice(1,5),cpi:row[5],before:prior,ipc:100*(row[5]/prior-1),recession:row[6]}
}
const weighted=(weights,rates)=>rates.reduce((s,v,i)=>s+v*weights[i]/100,0);
const revalue=(nom,ipc)=>100*((1+nom/100)/(1+ipc/100)-1);
const ratio=(s,i)=>i===0?1:market(s.start+i-1).cpi/market(s.start).before;
function createGame(cfg){
  const rng=randomStream(cfg.seed);
  const draw=Math.floor(rng()*(LAST-FIRST-cfg.n+2))+FIRST;
  const start=cfg.mode==='choose'?cfg.year:draw;
  const zone=Math.floor(rng()*ZONES.length);
  const jobs=shuffle(rng,ZONES[zone].jobs.map((_,i)=>i));
  const tests=shuffle(rng,QUESTIONS.map((_,i)=>i));
  const cards=Array.from({length:cfg.n},(_,i)=>({
    job:jobs[i],base:1800+100*Math.floor(rng()*28),q:tests[i],order:shuffle(rng,[0,1,2])
  }));
  return {cfg:{...cfg},start,zone,cards,n:cfg.n,blind:cfg.mode==='blind',log:[],
    plan:Array(cfg.n).fill(1),i:0,cash:BASE,points:0,total:2*cfg.n,stage:'plan',weights:PRESETS[1].w.slice(),level:1,answer:null};
}
// Restar primero de las letras y luego del peso mayor, y devolver a letras al reducir.
// El puntero calcula siempre desde la posición inicial para que un arrastre sea reversible.
function changeWeight(weights,k,value){
  let next=weights.slice(),target=Math.max(0,Math.min(100,Math.round(value/5)*5)),d=target-weights[k];
  let src=[0,1,2,3].filter(i=>i!==k).sort((a,b)=>a===3?-1:b===3?1:weights[b]-weights[a]);
  next[k]=target;
  if(d<0)next[src[0]]-=d;
  for(const j of src){if(d<=0)break;const sub=Math.min(d,next[j]);next[j]-=sub;d-=sub}
  return next
}
const impact=[0,1,3];
const grade=['Pasar','Parcial','Completo'];
function price(s,level=s.level){
  return s.cards[s.i].base*ratio(s,s.i)*[0,0.4,1][level]*(s.answer===0?.7:1)
}
function project(s){return ZONES[s.zone].jobs[s.cards[s.i].job]}
function pnl(r,k){return r.invested*(r.w[k]/100)*(market(r.year).rates[k]/100)}
function budget(s,plan){
  const costs=plan.map((v,j)=>j===0?price(s,v)/ratio(s,s.i):s.cards[s.i+j].base*[0,.4,1][v]);
  const points=s.points+plan.reduce((sum,v)=>sum+impact[v],0);
  const spend=costs.reduce((sum,v)=>sum+v,0);
  const balance=s.cash/ratio(s,s.i);
  const endAt=rate=>costs.reduce((cash,cost)=>Math.max(0,cash-cost)*(1+rate),balance);
  // Solo se emplean el capital ya conocido y gastos reales, sin consultar rendimientos futuros.
  let lo=-1,hi=1;
  while(endAt(hi)<BASE&&hi<1024)hi*=2;
  for(let i=0;i<60;i++){
    const mid=(lo+hi)/2;
    if(endAt(mid)>=BASE)hi=mid;else lo=mid
  }
  return {points,spend,rate:hi>=1024?null:100*hi}
}
function result(s){
  const m=market(s.start+s.i), cost=price(s), start=s.cash, invested=start-cost;
  if(invested<0||s.weights.reduce((a,b)=>a+b,0)!==100)throw Error('Orden inválida');
  const w=s.weights.slice(), ret=weighted(w,m.rates);
  const end=invested*(1+ret/100),ix=ratio(s,s.i+1);
  const prev=s.log.at(-1);
  function reference(field,alloc){
    const money=prev?prev[field]:BASE;
    return Math.max(0,money-cost)*(1+weighted(alloc,m.rates)/100)
  }
  return {i:s.i,year:m.year,start,cost,level:s.level,points:impact[s.level],answer:s.answer,
    invested,w,ret,realRet:revalue(ret,m.ipc),end,real:end/ix,ix,
    bm:reference('bm',BM),safe:reference('safe',SAFE)}
}
function closeYear(s){
  if(s.stage!=='plan')return;
  const r=result(s);
  s.log.push(r);s.cash=r.end;s.points+=r.points;s.stage='report';
}
function nextYear(s){
  if(s.stage!=='report')return;
  if(s.i+1===s.n){s.stage='finish';return}
  s.i++;s.level=s.plan?.[s.i]??1;s.answer=null;s.stage='plan';
  while(s.level>0&&price(s)>s.cash)s.level--;
}
function score(s){
  const last=s.log.at(-1),value=last?.real??BASE;
  let peak=BASE,drop=0;
  for(const r of s.log){peak=Math.max(peak,r.real);drop=Math.min(drop,(r.real/peak-1)*100)}
  const tests=s.log.filter(r=>r.answer!==null),correct=tests.filter(r=>r.answer===0).length;
  return {value,correct,taken:tests.length,drop,met:s.points>=s.total,preserved:value>=BASE,
    won:s.points>=s.total&&value>=BASE,beat:last?last.end>last.bm:false,
    funded:s.log.filter(r=>r.points>0).length}
}
function validGame(s){
  return s&&[6,8,12].includes(s.n)&&Number.isInteger(s.start)&&s.start>=FIRST&&s.start+s.n<=LAST+1&&
    s.cards?.length===s.n&&s.i>=0&&s.i<s.n&&['plan','report','finish'].includes(s.stage)&&
    s.log?.length===s.i+Number(s.stage!=='plan')&&s.weights?.length===4&&
    s.weights.every(w=>w>=0&&w<=100&&w%5===0)&&s.weights.reduce((a,b)=>a+b,0)===100&&
    !!ZONES[s.zone]&&Number.isFinite(s.cash)&&s.cash>=0&&/^\d{6}$/.test(s.cfg.seed)
}

// Ejecutar con node pruebas.cjs (sin dependencias externas).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const text=f=>fs.readFileSync(__dirname+'/dist/'+f,'utf8');
const lib=['data.js','ciudad.js','motor.js','cronica.js','arte.js'].map(text).join('\n');
const code=text('juego.js');
new vm.Script(code);
assert.match(code,/signed\(pnl\(r,i\)\)/);
const check=(x,y)=>assert.ok(Math.abs(x-y)<Math.max(1e-6,Math.abs(y)*1e-10),String(x)+' ≠ '+y);
function tests(){
 assert.equal(HISTORY.length,98);assert.equal(FIRST,1928);assert.equal(LAST,2025);
 assert.equal(QUESTIONS.length,20);
 for(const z of ZONES)assert.equal(z.jobs.length,12);
 let totals=[0,0,0,0],ipc=1;
 HISTORY.forEach((row,i)=>{
  const y=FIRST+i,m=market(y);assert.equal(y,row[0]);assert(row.every(Number.isFinite));
  assert(m.recession>=0&&m.recession<=12);
  for(const blind of [false,true])assert.equal(story(m,blind).length,2);
  totals=totals.map((v,k)=>(i===0?100:v)*(1+m.rates[k]/100));
  ipc*=1+m.ipc/100
 });
 const published=[1157598.95,6546298.52,7714.81,2578.30];
 totals.forEach((v,i)=>assert(Math.abs(v/published[i]-1)<.002));
 check(ipc,324.054/17.3);check(market(2008).rates[0],-36.55);check(market(2022).rates[2],-17.83);
 check(revalue(5,8),-2.7777777777778);check(market(1929).recession,4);check(market(2020).recession,2);
 check(weighted([50,50,0,0],[20,-10,0,0]),5);
 let cases=0,turns=0,wins=0;
 const ref=createGame({mode:'choose',year:1928,n:6,seed:'541619'});
 assert.equal(ref.zone,1);ref.level=2;ref.answer=0;ref.weights=[50,10,30,10];check(price(ref),2940);
 const refRow=result(ref);check(pnl(refRow,0),97060*.5*.4381);check(refRow.end,97060*1.2868);
 const target=budget(ref,[2,1,1,2,2,1]);
 assert.equal(target.points,12);assert.ok(Number.isFinite(target.rate));
 const r0=randomStream(392);
 let w=SAFE.slice();
 for(let i=0;i<10000;i++){
  const k=Math.floor(r0()*4),v=Math.floor(r0()*21)*5;
  w=changeWeight(w,k,v);assert.equal(w[k],v);
  assert(w.every(n=>n>=0&&n<=100&&n%5===0));assert.equal(w.reduce((a,b)=>a+b),100)
 }
 for(const n of [6,8,12]){
  for(let year=FIRST;year<=LAST-n+1;year++){
   for(let p=0;p<8;p++){
    const seed=String(111111+year*123+p);
    const config={mode:'choose',year,n,seed};
    const s=createGame(config);
    assert.deepEqual(s,createGame(config));
    assert.equal(new Set(s.cards.map(c=>c.job)).size,n);
    assert.equal(new Set(s.cards.map(c=>c.q)).size,n);
    let cash=BASE,at60=BASE,atBills=BASE,points=0,priorCpi=market(year).before;
    for(let i=0;i<n;i++){
     assert.equal(s.stage,'plan');assert(validGame(s));assert.equal(s.i,i);
     s.level=p===0?0:p===1?2:Math.floor(3*r0());s.answer=[0,1,null][Math.floor(r0()*3)];
     s.weights=[...PRESETS.map(p=>p.w),SAFE,BM,[0,100,0,0],[100,0,0,0],[0,0,100,0]][p].slice();
     if(price(s)>s.cash)s.level=0;
     const m=market(year+i),cost=s.cards[i].base*(m.before/priorCpi)*[0,.4,1][s.level]*(s.answer===0?.7:1);
     check(cost,price(s));
     const plan=[s.level,...s.plan.slice(s.i+1)],forecast=budget(s,plan);
     if(forecast.rate!==null){
       let proj=cash*priorCpi/m.before;
       for(let j=0;j<plan.length;j++)proj=(proj-s.cards[i+j].base*[0,.4,1][plan[j]]*(!j&&s.answer===0?.7:1))*(1+forecast.rate/100);
       check(proj,BASE)
     }
     cash=s.weights.reduce((sum,w,k)=>sum+(cash-cost)*w*(100+m.rates[k])/10000,0);
     at60=Math.max(0,at60-cost)*(1+.006*m.rates[0]+.004*m.rates[2]);
     atBills=Math.max(0,atBills-cost)*(1+.01*m.rates[3]);points+=[0,1,3][s.level];
     closeYear(s);closeYear(s);assert(validGame(s));assert.equal(s.log.length,i+1);
     const row=s.log.at(-1);assert(!lesson(row).includes('NaN'));
     check(row.end,cash);check(row.real,cash*priorCpi/m.cpi);check(row.bm,at60);check(row.safe,atBills);
     check(s.weights.reduce((sum,w,k)=>sum+pnl(row,k),0),row.end-row.invested);
     assert.equal(points,s.points);assert.equal(row.year,year+i);
     nextYear(s);assert(validGame(s));turns++
    }
    const sc=score(s);
    assert.equal(s.stage,'finish');assert.equal(sc.won,points>=n*2&&cash*priorCpi/market(year+n-1).cpi>=BASE);
    cases++;if(sc.won)wins++
   }
  }
  for(let i=0;i<1000;i++){
   const cfg={mode:'random',seed:String(100000+i),year:1928,n};
   const a=createGame(cfg),b=createGame({...cfg,mode:'blind'});
   assert.equal(a.start,b.start);assert.deepEqual(a.cards,b.cards);assert(validGame(a)&&validGame(b))
  }
 }
 assert(wins>0&&wins<cases);
 console.log('OK · '+cases+' partidas completas, '+turns+' cierres, 10.000 ajustes, 3.000 pares de semillas. '+wins+' victorias y '+(cases-wins)+' derrotas en la batería de pruebas.')
}
vm.runInNewContext(lib+'\n('+tests.toString()+')()', {assert,check,console});


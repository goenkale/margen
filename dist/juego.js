"use strict";
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const app=$('#app'),modal=$('#dialog'),jazz=$('#jazz');
let staging=null;
let screen='home',cfg=null,game=null,drag=null,bookPage='guide',archivePage='runs',sound=true;
let ready=false,storageOK=true,synth=null,toastTimer;
const keys={game:'margen.game.v1',runs:'margen.records.v1',sound:'margen.audio.v1'};
function get(key,def){try{return JSON.parse(localStorage.getItem(keys[key])??'null')??def}catch{storageOK=false;return def}}
function put(key,value){try{localStorage.setItem(keys[key],JSON.stringify(value));return true}catch{storageOK=false;return false}}
game=get('game',null);if(!validGame(game))game=null;
if(game&&!game.plan)game.plan=Array(game.n).fill(1);
let records=get('runs',[]);if(!Array.isArray(records))records=[];
sound=get('sound',true);jazz.volume=.42;
function save(){put('game',game)}
function toast(str){const el=$('#toast');el.textContent=str;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3100)}
// La música arranca con la primera acción. La sesión respeta la preferencia de silencio.
function unlock(){
 if(!sound)return;
 ready=true;
 if(jazz.paused)jazz.play().catch(()=>{});
 try{
   if(!synth)synth=new (window.AudioContext||window.webkitAudioContext)();
   if(synth.state==='suspended')synth.resume().catch(()=>{})
 }catch{}
}
function chime(notes=[440],vol=.022){
 if(!synth||!sound)return;
 notes.forEach((f,i)=>{
   const t=synth.currentTime+i*.088,o=synth.createOscillator(),gain=synth.createGain();
   o.type='sine';o.frequency.value=f;gain.gain.setValueAtTime(.00001,t);
   gain.gain.exponentialRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.00001,t+.3);
   o.connect(gain);gain.connect(synth.destination);o.start(t);o.stop(t+.32)
 })
}
function tool(action,ic,title,cls=''){
 return `<button type="button" class="tool ${cls}" data-a="${action}" title="${title}" aria-label="${title}">${icon(ic,21)}</button>`
}
function button(action,label,ic='',cls='btn'){
 return `<button type="button" class="${cls}" data-a="${action}">${ic?icon(ic):''}<span>${label}</span></button>`
}
function audioButton(){return tool('sound',sound?'sound':'mute',sound?'Silenciar sonido':'Activar sonido','audio')}
function fullButton(){return document.fullscreenEnabled?tool('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa','full'):''}
function titlebar(title,opts=''){
 return `<header class="topbar"><div class="brand"><button aria-label="Menú principal" data-a="home">${logo}</button><span>${title}</span></div><div class="tools">${opts}${audioButton()}${tool('menu','menu','Menú de juego')}</div></header>`
}
function openModal(title,body,wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML=`<div class="modalTop"><h2 id="modalHeading">${title}</h2>${tool('dismiss','close','Cerrar')}</div><div class="modalBody">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;modal.querySelector('.modalTop button').focus({preventScroll:true})
}
function dismiss(){modal.close()}
function render(reset=true){
 if(modal.open)dismiss();
 document.body.dataset.view=screen;
 app.innerHTML=screen==='home'?home():screen==='setup'?setup():game.stage==='plan'?desk():game.stage==='report'?report():finish();
 if(reset){window.scrollTo(0,0);app.setAttribute('tabindex','-1');app.focus({preventScroll:true})}
 if(screen==='game'&&game.stage==='plan')syncWeights()
}
function home(){
 const resume=game&&game.stage!=='finish';
 return `<section class="home"><div class="frame"></div>
 <div class="tools floating">${audioButton()}${fullButton()}</div>
 <div class="intro">
 <div class="wordmark">${skyline}<h1>${logo}</h1>
 <div class="subline"><i></i><span>Crónicas de Wall Street</span><i></i></div></div>
 <nav class="mainmenu" aria-label="Menú principal">
 ${resume?button('resume','Continuar','play','btn primary heroaction'):''}
 ${button('new','Nueva partida',resume?'plus':'play',resume?'btn heroaction':'btn primary heroaction')}
 ${button('guide','Cómo jugar','book','btn heroaction')}
 ${button('archive','Archivo histórico','archive','btn heroaction')}
 </nav></div>
 <div class="imprint">Nueva York <b>✦</b> 1928 – 2025</div></section>`
}
function goHome(){screen='home';render()}
function setUp(){
 cfg={mode:'choose',year:1928,n:8,seed:seeds()};
 screen='setup';render()
}
function setup(){
 let preview=createGame(cfg),z=ZONES[preview.zone];
 const mode=(m,title,ic)=>`<button data-a="mode" data-v="${m}" class="choice" aria-pressed="${cfg.mode===m}">${icon(ic,19)}${title}</button>`;
 const durations=[6,8,12].map(n=>`<button data-a="length" data-v="${n}" aria-pressed="${cfg.n===n}">${n} años</button>`).join('');
 const start=cfg.mode==='choose'?`<label class="yearpick"><span>Año inicial</span><select id="year" aria-label="Año inicial">${HISTORY.filter(r=>r[0]<=LAST+1-cfg.n).map(([v])=>`<option ${v===cfg.year?'selected':''} value="${v}">${v} – ${v+cfg.n-1}</option>`).join('')}</select></label>`:`<p class="modeText">${cfg.mode==='blind'?'Las fechas y los titulares se revelan al terminar. Juega guiándote por los resultados previos.':`El sorteo ha elegido <b>${preview.start} – ${preview.start+cfg.n-1}</b>. Cambia la semilla para sortear otro periodo.`}</p>`;
 return `<div class="shell setup">${titlebar('Nueva partida')}
 <section class="panel setupgrid">
 <div class="vignette">${photo(preview.zone)}
 <div class="pad"><div class="eyebrow">Tu encargo</div><h2>${z.name}</h2><p>${z.story}</p>
 <div class="objective">${icon('target',25)}<div><b>Para ganar</b><p>Consigue <strong>${preview.total} puntos de impacto</strong> y termina con al menos <strong>100.000 $</strong> de poder adquisitivo inicial.</p></div></div></div></div>
 <div class="pad setupform"><div class="eyebrow">Nueva York · EE. UU.</div><h2>Elige tu partida</h2>
 <div class="options modes">${mode('choose','Histórica','clock')}${mode('random','Al azar','dice')}${mode('blind','A ciegas','shield')}</div>
 <label class="label">Duración</label><div class="options">${durations}</div>${start}
 <div class="seed"><label for="seed">Semilla</label><input id="seed" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" value="${cfg.seed}" aria-describedby="hint">${tool('shuffle','dice','Nueva semilla')}</div>
 <p class="hint" id="hint">Usa los mismos seis dígitos, modo y duración para repetir un encargo. En histórica, elige también el mismo año.</p>
 ${game&&game.stage!=='finish'?'<p class="alert">Empezar sustituirá tu partida en curso.</p>':''}
 <div class="actions">${button('home','Volver')}${button('start','Empezar','play','btn primary')}</div></div></section></div>`
}
function start(gameConfig){
 game=createGame(gameConfig);screen='game';save();render();if(!storageOK)toast('El navegador no permite guardar. La partida durará mientras la pestaña siga abierta.')
}
function labelYear(i,full=false){
 return game.blind&&game.stage!=='finish'&&!full?`Año ${i+1}`:String(game.start+i)
}
function topStats(reporting=false){
 const s=game,t=s.i+1,r=s.cash/ratio(s,s.i+Number(reporting));
 const timeline=Array.from({length:s.n},(_,i)=>`<i class="${i<s.log.length?'done':i===s.i?'now':''}"></i>`).join('');
 return `<section class="stats panel">
 <div class="date"><div class="eyebrow">${reporting?'Diciembre':'Enero'} · ${t} de ${s.n}</div><b>${labelYear(s.i)}</b><div class="timeline">${timeline}</div></div>
 <div><span>Saldo nominal</span><b class="${s.cash>=1e6?'large':''}">${dollars(s.cash)}</b><small>${reporting?'Al cierre':'Antes del proyecto'}</small></div>
 <div><span>Saldo real</span><b class="${col(r-BASE)} ${r>=1e6?'large':''}">${dollars(r)}</b><small>Meta de 100.000 $</small></div>
 <div><span>Impacto</span><b class="gold">${icon('star',21)} ${s.points} / ${s.total}</b><small>${s.points>=s.total?'Objetivo cumplido':'Puntos del barrio'}</small></div>
 </section>`
}
function fundPanel(){
 const s=game,[name,desc]=project(s),q=s.answer,z=ZONES[s.zone];
 const options=grade.map((g,i)=>`<button data-a="fund" data-v="${i}" aria-pressed="${i===s.level}" ${price(s,i)>s.cash?'disabled':''}><b>${g}</b><span>${dollars(price(s,i))}</span><em>+${impact[i]} ${icon('star',13)}</em></button>`).join('');
 const needed=s.total-s.points-impact[s.level],future=s.n-s.i-1;
 const warning=s.total-s.points>3*(future+1)?'La meta social ya es inalcanzable. Aún puedes proteger el capital y sumar impacto.':needed>3*future?'Con esta opción no alcanzarás la meta de impacto.':needed===3*future&&future&&needed>0?'Tendrás que financiar por completo todos los proyectos restantes.':'';
 return `<section class="panel project">${photo(s.zone,'city')}<div class="pad">
 <div class="eyebrow">${z.name}</div>
 <h2>${name}</h2><p class="ask">${desc}</p>
 <div class="planlink">${button('budget','Planificar proyectos','book','flat')}<span>${s.n-s.i} ${s.n-s.i===1?'año':'años'} por jugar</span></div>
 <div class="options levels">${options}</div>
 <button class="sponsor ${q===0?'yes':''}" data-a="quiz">${icon(q===null?'seal':q===0?'check':'book',21)}<span>${q===null?'Reto del mecenas · Ahorra un 30 %':q===0?'Mecenas activo · 30 % de ahorro':'Repasar el reto del mecenas'}</span></button>
 ${warning?`<div class="alert">${warning}</div>`:''}</div></section>`
}
function sliderRow(a,i,prev){
 return `<div class="asset" style="--asset:${a[2]}">
 <div class="assetlabel"><button data-a="explain" data-v="${i}" aria-label="Información sobre ${a[0]}"><i></i>${a[0]} ${icon('info',15)}</button>
 <small>${a[1]}</small></div>
 <div class="slider"><button data-a="dec" data-v="${i}" aria-label="Reducir ${a[0]}">${icon('minus',15)}</button>
 <input type="range" min="0" max="100" step="5" data-index="${i}" aria-label="Peso de ${a[0]}" value="${game.weights[i]}">
 <button data-a="inc" data-v="${i}" aria-label="Aumentar ${a[0]}">${icon('plus',15)}</button></div>
 <output class="weight"></output>
 <span class="previous ${prev?col(prev.rates[i]):''}">${prev?pct(prev.rates[i]):'—'}</span></div>`
}
function desk(){
 const s=game,year=s.start+s.i,prev=year>FIRST?market(year-1):null;
 return `<div class="shell">${titlebar('Mesa de inversión',tool('ledger','book','Libro del fondo')+tool('guide','info','Cómo jugar'))}
 ${topStats()}
 <div class="desk">${fundPanel()}
 <section class="panel portfolio pad">
 <div class="row"><div><div class="eyebrow">Capital a invertir</div><h2>${dollars(s.cash-price(s))}</h2></div>${button('stress','Ensayar','stress','btn mini')}</div>
 <div class="allocation" aria-hidden="true">${ASSETS.map(a=>`<i style="background:${a[2]}"></i>`).join('')}</div>
 <div class="presets">${PRESETS.map((p,i)=>`<button data-a="preset" data-v="${i}">${p.name}</button>`).join('')}</div>
 <div class="assetheader"><span>Activo</span><span>Reparto</span><span>${s.blind?'Anterior':prev?year-1:'Anterior'}</span></div>
 <div class="assets">${ASSETS.map((a,i)=>sliderRow(a,i,prev)).join('')}</div>
 <div class="context"><span>IPC anterior <b>${prev?pct(prev.ipc):'—'}</b></span>${button('past','Ver historial','chart','flat')}</div>
 <div class="trade"><div id="mix"></div>${button('closeYear',s.blind?'Cerrar el año':'Cerrar '+year,'seal','btn primary')}</div></section></div>
 <footer class="footnote"><span>${s.blind?'A ciegas':'Datos históricos de EE. UU.'} · ${storageOK?'Guardado automático':'Sin guardado local'}</span>${button('guide','Reglas y fuentes','','flat')}</footer></div>`
}
function syncWeights(){
 const w=game.weights;
 $$('.asset').forEach((el,i)=>{
  const v=w[i],input=el.querySelector('input');
  input.value=v;input.style.setProperty('--pos',v+'%');input.setAttribute('aria-valuetext',v+' %');
  el.querySelector('output').textContent=v+' %';el.querySelector('[data-a="dec"]').disabled=v===0;el.querySelector('[data-a="inc"]').disabled=v===100;
  $$('.allocation i')[i].style.width=v+'%'
 });
 $$('.presets button').forEach((b,i)=>b.setAttribute('aria-pressed',w.join()===PRESETS[i].w.join()));
 $('#mix').innerHTML=`<b>${w[0]+w[1]} % bolsa</b><small>${w[2]+w[3]} % deuda pública</small>`;
 save()
}
function finRow(title,value,shade=''){
 return `<div class="finrow"><span>${title}</span><b class="${shade}">${value}</b></div>`
}
function recap(r,blind){
 const m=market(r.year),[headline,copy]=story(m,blind);
 return `<article class="paper">
 <div class="newshead">${icon('paper',22)} La Gaceta del Puerto</div>
 <div class="dateline"><span>Nueva York</span><span>${blind?'Año '+(r.i+1):'Diciembre de '+r.year}</span></div>
 <h2>${headline}</h2><p>${copy}</p>
 <div class="tape">${ASSETS.map((a,i)=>`<div><span>${a[4]}</span><b class="${col(m.rates[i])}">${pct(m.rates[i])}</b></div>`).join('')}</div>
 <div class="dateline"><span>IPC ${pct(m.ipc)}</span><span>${m.recession===1?'1 mes':m.recession+' meses'} en recesión</span></div>
 <small>Crónica recreada · Ciclo económico fechado a posteriori</small></article>`
}
function report(){
 const s=game,r=s.log.at(-1),end=s.i+1===s.n;
 return `<div class="shell">${titlebar('Cierre anual',tool('ledger','book','Libro del fondo'))}${topStats(true)}
 <div class="reportgrid">${recap(r,s.blind)}<section class="panel pad statement">
 <div class="eyebrow">Tu cartera · ${dollars(r.invested)} invertidos</div>
 <div class="returns"><div><strong class="${col(r.ret)}">${pct(r.ret)}</strong><small>Rentabilidad nominal</small></div>
 <div><strong class="${col(r.realRet)}">${pct(r.realRet)}</strong><small>Rentabilidad real</small></div></div>
 ${finRow('Saldo inicial',dollars(r.start))}${finRow(`Proyecto · +${r.points} ★`,dollars(-r.cost))}
 ${finRow('Resultado de la inversión',signed(r.end-r.invested),col(r.ret))}
 ${finRow('Saldo final',dollars(r.end),'gold')}
 <div class="note">${icon('bulb',22)}<p>${lesson(r)}</p></div>
 <div class="actions">${button('whatif','¿Y si…?','chart')}${button('next',end?'Ver resultado':'Siguiente año',end?'seal':'clock','btn primary')}</div>
 </section></div></div>`
}
function whatIf(){
 const r=game.log.at(-1),m=market(r.year);
 const opts=[...PRESETS,{name:'60 / 40',w:BM},{name:'Solo letras',w:SAFE},{name:'Solo grandes',w:[100,0,0,0]}];
 openModal('¿Y si hubiera elegido otra cartera?',`<p>Con los mismos ${dollars(r.invested)} después del proyecto, tu cartera terminó con <strong>${dollars(r.end)}</strong>.</p>
 <div class="sheet"><table><thead><tr><th>Cartera</th><th>Rentabilidad</th><th>Saldo</th><th>Frente a ti</th></tr></thead><tbody>
 ${opts.map(p=>{const ret=weighted(p.w,m.rates),end=r.invested*(1+ret/100);return `<tr><th>${p.name}</th><td>${pct(ret)}</td><td>${dollars(end)}</td><td class="${col(end-r.end)}">${signed(end-r.end)}</td></tr>`}).join('')}</tbody></table></div>
 <h3>Tu resultado por activo</h3>${ASSETS.map((a,i)=>finRow(`${a[0]} · ${r.w[i]} %`,signed(pnl(r,i)),r.w[i]?col(m.rates[i]):'')).join('')}
 <p class="hint">60 / 40 invierte un 60 % en grandes empresas y un 40 % en bonos. Se comparan saldos nominales de este año. Saber ahora qué ganó más no permite predecir el siguiente cierre.</p>`,true)
}
const curves=[['real','Tu fondo','#f2bf6e'],['bm','60 / 40','#67d3bc'],['safe','Letras','#93bafa']];
function chart(){
 const s=game,n=s.log.length;
 if(!n)return '';
 const series=curves.map(([key])=>[BASE,...s.log.map(r=>key==='real'?r.real:r[key]/r.ix)]);
 const all=series.flat(),min=Math.min(...all),max=Math.max(...all);
 const range=Math.max(5000,max-min),low=Math.max(0,min-.13*range),high=max+.13*range;
 const X=i=>66+474*i/n,Y=v=>175-152*(v-low)/(high-low);
 const lines=series.map((values,i)=>`<polyline fill="none" stroke="${curves[i][2]}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${i===0?3.5:2}" points="${values.map((v,j)=>X(j)+','+Y(v)).join(' ')}"/><circle fill="${curves[i][2]}" cx="${X(n)}" cy="${Y(values[n])}" r="4"/>`);
 const label=(x,y,t,anchor='end')=>`<text font-family="system-ui,sans-serif" x="${x}" y="${y}" font-size="13" fill="#c0cfcf" text-anchor="${anchor}">${t}</text>`;
 return `<div class="chart"><svg role="img" aria-label="Evolución anual del saldo real en miles de dólares" viewBox="0 0 555 204">
 ${[high,(high+low)/2,low].map(v=>`<path stroke="#ffffff25" d="M66 ${Y(v)}H544"/>${label(57,Y(v)+4,Math.round(v/1000)+' mil')}`).join('')}
 <path stroke="#ffc87870" stroke-dasharray="4 5" d="M66 ${Y(BASE)}H544"/>${lines.reverse().join('')}
 ${label(66,198,'Inicio','middle')}${s.log.map((r,j)=>(n<=6||j===n-1||(n-j-1)%2===0)?label(X(j+1),198,labelYear(j).replace('Año ','T'),j===n-1?'end':'middle'):'').join('')}
 </svg><div class="key">${curves.map(([k,name,c],i)=>`<div><span style="color:${c}">● ${name}</span><b>${dollars(series[i].at(-1))}</b></div>`).join('')}</div></div>`
}
function ledger(){
 const s=game;
 const list=s.log.slice().reverse().map(r=>`<details><summary>${labelYear(r.i)} · ${dollars(r.real)} reales · +${r.points} ★</summary>
 <p><b>${ZONES[s.zone].jobs[s.cards[r.i].job][0]}</b> · ${grade[r.level]} · ${dollars(r.cost)}${r.answer===0?' · Con mecenas':''}</p>
 <p>${ASSETS.map((a,i)=>a[4]+' '+r.w[i]+' %').join(' · ')}</p>
 ${finRow('Saldo al inicio',dollars(r.start))}${finRow('Capital invertido',dollars(r.invested))}${finRow('Rentabilidad nominal',pct(r.ret),col(r.ret))}${finRow('Rentabilidad real',pct(r.realRet),col(r.realRet))}${finRow('Saldo de cierre',dollars(r.end))}
 <p>${lesson(r)}</p>${recap(r,s.blind&&s.stage!=='finish')}</details>`).join('');
 openModal('Libro del fondo',`<p>${ZONES[s.zone].name} · ${s.points} de ${s.total} puntos de impacto.</p>
 ${s.log.length?`<h3>Saldo real en dólares iniciales</h3>${chart()}<p class="hint">Las referencias pagan los mismos proyectos cada enero. Una invierte el 60 % en grandes empresas y el 40 % en bonos. La otra renueva letras. Si agotan el dinero, quedan en cero.</p>${list}`:'<p>Aquí verás el balance, los proyectos y la crónica de cada año después de tu primer cierre.</p>'}
 <p class="hint">${s.blind?'Modo a ciegas':'Inicio en '+s.start} · Semilla ${s.cfg.seed} · ${s.n} años</p>`,true)
}
function archiveResult(s){
 const sc=score(s);
 records.unshift({cfg:s.cfg,zone:s.zone,start:s.start,value:sc.value,points:s.points,won:sc.won,correct:sc.correct});
 records=records.slice(0,20);put('runs',records)
}
function finish(){
 const s=game,sc=score(s),last=s.log.at(-1),z=ZONES[s.zone];
 const headline=sc.won?'El barrio prospera':sc.met?'Un fondo bajo presión':sc.preserved?'Faltó llegar al barrio':'Un encargo pendiente';
 const note=sc.won?'Financiaste las necesidades del barrio y mantuviste el poder de compra del fondo.':[
 !sc.met?'Faltaron '+(s.total-s.points)+' puntos de impacto.':'',
 !sc.preserved?'Para conservar el capital te faltaron '+dollars(BASE-sc.value)+' en dólares iniciales.':''
 ].join(' ');
 return `<div class="shell">${titlebar('Balance final',tool('ledger','book','Libro del fondo'))}
 <div class="finishgrid"><section class="panel closing">${photo(s.zone,'city')}
 <div class="pad"><div class="eyebrow">${sc.won?'Victoria':'Fin de partida'} · ${s.start} – ${last.year}</div><h2>${headline}</h2>
 <p>${note}</p>
 ${finRow('Impacto del barrio',s.points+' / '+s.total+' ★',sc.met?'up':'down')}
 ${finRow('Saldo real',dollars(sc.value),sc.preserved?'up':'down')}
 ${finRow('Proyectos financiados',sc.funded+' de '+s.n)}
 ${finRow('Retos acertados',sc.correct+' de '+s.n)}
 <p class="hint">${z.name} · Semilla ${s.cfg.seed}</p>
 </div></section><section class="panel pad finalcomp">
 <div class="eyebrow">Después de proyectos e inflación</div><h2>Tu fondo frente al mercado</h2>${chart()}
 <p>${sc.beat?'Superaste a':last.end===last.bm?'Igualaste a':'Quedaste por debajo de'} la cartera 60 / 40. ${last.end===last.bm?'Ambas terminaron igual.':`La diferencia fue de <b>${dollars(Math.abs(last.end-last.bm)/last.ix)}</b> en poder de compra.`}</p>
 <p class="hint">Peor caída real desde un máximo anual, incluidos los pagos, <b>${pct(sc.drop)}</b>. Inflación acumulada <b>${pct((last.ix-1)*100)}</b>.</p>
 <div class="actions">${button('ledger','Ver años','book')}${button('compare','Comparar','chart')}</div>
 <div class="actions">${button('again','Repetir')}${button('new','Nueva partida','play','btn primary')}</div>
 </section></div></div>`
}
function compare(){
 const s=game;
 const opts=[...PRESETS,{name:'60 / 40',w:BM},{name:'Solo letras',w:SAFE},{name:'Solo grandes',w:[100,0,0,0]}];
 const out=opts.map(p=>{
   let v=BASE;for(const r of s.log)v=Math.max(0,v-r.cost)*(1+weighted(p.w,market(r.year).rates)/100);
   const real=v/s.log.at(-1).ix;
   return `<tr><th>${p.name}</th><td>${dollars(real)}</td><td class="${col(real-BASE)}">${pct((real/BASE-1)*100)}</td></tr>`
 });
 openModal('Otras estrategias',`<p>Repasamos los mismos años con idénticos gastos y ayudas. Tu saldo real fue de <b>${dollars(s.log.at(-1).real)}</b>.</p><div class="sheet"><table><thead><tr><th>Estrategia</th><th>Saldo real</th><th>Cambio real</th></tr></thead><tbody>${out.join('')}</tbody></table></div><p>El cambio incluye las retiradas. Cada estrategia vuelve a sus porcentajes iniciales cada enero. La que mejor funcionó en este periodo podría perder en otro.</p>${presetInfo()}`,true)
}
function quiz(){
 const s=game,c=s.cards[s.i],q=QUESTIONS[c.q],solved=s.answer!==null;
 const opts=c.order.map(i=>`<button class="ans ${solved?(i===0?'yes':i===s.answer?'no':''):''}" data-a="answer" data-v="${i}" ${solved?'disabled':''}>${solved&&i===0?icon('check'):solved&&i===s.answer?icon('close'):icon('diamond',12)} ${q[i+1]}</button>`).join('');
 openModal('Reto del mecenas',`<p>Si aciertas, un donante cubre el 30 % del proyecto de este año. Tienes un intento.</p>
 <h3>${q[0]}</h3><div class="answers">${opts}</div>
 ${solved?`<div class="note"><div><b class="${s.answer===0?'up':'gold'}">${s.answer===0?'¡Correcto! Descuento aplicado.':'Esta vez no hay ayuda.'}</b><p>${q[4]}</p></div></div>${button('dismiss','Volver a la mesa','','btn primary stretch')}`:''}`)
}
function stress(){
 const s=game,invested=s.cash-price(s);
 const tests=[
  ['Desplome bursátil',[-30,-45,6,2],1],
  ['Subida de tipos',[-12,-18,-15,4],7],
  ['Expansión',[20,28,2,3],3]
 ];
 openModal('Ensayo de resistencia',`<p>Prueba tu reparto con situaciones <b>hipotéticas</b>. No adelantan el próximo cierre ni afectan a tu partida.</p>
 <div class="eyebrow">${dollars(invested)} en juego · ${s.weights[0]+s.weights[1]} % en bolsa</div>
 ${tests.map(([label,rates,ipc])=>{const ret=weighted(s.weights,rates);
 return `<section class="block">${finRow(label,pct(ret),col(ret))}
 <small>${ASSETS.map((a,i)=>a[4]+' '+pct(rates[i],0)).join(' · ')} · IPC ${pct(ipc,0)}</small>
 <p>Saldo nominal de <b>${dollars(invested*(1+ret/100))}</b>. La inversión rinde <strong class="${col(ret-ipc)}">${pct(revalue(ret,ipc))}</strong> tras la inflación.</p></section>`}).join('')}
 ${button('dismiss','Ajustar mi cartera','','btn primary stretch')}`,true)
}
function past(){
 const s=game,year=s.start+s.i;
 const years=HISTORY.filter(r=>r[0]<year).slice(-5).reverse().map(r=>market(r[0]));
 openModal('Historial del mercado',`<p>Rentabilidades nominales e inflación de los últimos años disponibles antes de tomar tu decisión.</p>
 ${years.length?historyTable(years,s.blind?year:null):'<div class="note">Estás al inicio de la serie. Aún no hay cierres anteriores que mostrar.</div>'}
 <p class="hint">El último resultado de una inversión no garantiza el siguiente.</p>`,true)
}
function historyTable(rows,blindYear=null){
 return `<div class="sheet"><table><thead><tr><th>${blindYear?'Hace':'Año'}</th>${ASSETS.map(a=>`<th>${a[4]}</th>`).join('')}<th>IPC</th></tr></thead><tbody>
 ${rows.map(m=>`<tr><th>${blindYear?(blindYear-m.year)+(blindYear-m.year===1?' año':' años'):m.year}</th>
 ${m.rates.map(v=>`<td class="${col(v)}">${pct(v)}</td>`).join('')}<td>${pct(m.ipc)}</td></tr>`).join('')}
 </tbody></table></div>`
}
function presetInfo(){return `<h3>Repartos predeterminados</h3><p class="hint">En orden, grandes empresas, pequeñas empresas, bonos y letras.</p>
 ${PRESETS.map(p=>finRow(p.name,p.w.join(' / ')+' %')).join('')}
 ${finRow('60 / 40','60 / 0 / 40 / 0 %')}`}
function sources(){
 const fr='https://www.federalreservehistory.org/essays/';
 const link=(url,txt)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
 const links=[
 ['great-depression','Gran Depresión'],['treasury-fed-accord','Acuerdo de 1951'],['great-inflation','Gran Inflación'],['oil-shock-of-1973-74','Petróleo en 1973'],['oil-shock-of-1978-79','Petróleo en 1979'],['stock-market-crash-of-1987','Lunes negro'],['ltcm-near-failure','LTCM'],['great-recession-and-its-aftermath','Crisis financiera']
 ];
 return `<h3>Qué es histórico</h3>
 <p>Las rentabilidades de EE. UU. entre 1928 y 2025 proceden de ${link('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html','Aswath Damodaran, NYU Stern')} (tabla de enero de 2026). Usamos los porcentajes anuales publicados con dos decimales. No interpolamos años ni inventamos movimientos diarios.</p>
 <p>El IPC urbano nacional sin ajuste estacional, de diciembre a diciembre, es del BLS vía ${link('https://fred.stlouisfed.org/series/CPIAUCNS','FRED, CPIAUCNS')}. Los meses de recesión siguen ${link('https://fred.stlouisfed.org/series/USREC','USREC de FRED')}, desde el mes posterior al máximo hasta el mínimo del ciclo según el NBER. Es una clasificación retrospectiva.</p>
 <p>Crónicas redactadas para el juego a partir de las series, la ${link('https://www.spglobal.com/spdji/en/documents/additional-material/sp-500-brochure.pdf','historia del S&P 500')}, los ${link('https://www.federalreserve.gov/monetarypolicy/openmarket.htm','tipos de la Reserva Federal')} y Federal Reserve History. ${links.map(([slug,name])=>link(fr+slug,name)).join(' · ')}.</p>
 <h3>Qué simula el juego</h3>
 <p>El fondo, los encargos, las cantidades iniciales, los mecenas, los puntos, el periódico y las ilustraciones son ficción. La estética evoca los años treinta en todas las épocas. No se recrean las restricciones de acceso a cada mercado ni los productos contratables entonces.</p>
 <p>Usamos referencias de mercado, algunas reconstruidas. La serie de grandes empresas anterior al lanzamiento del S&P 500 en 1957 es retrospectiva. Las letras emplean el tipo medio anual como aproximación. Se reinvierte cada año sin comisiones, impuestos, crédito ni operaciones dentro del año. El IPC anterior se considera conocido al abrir el turno, sin simular el retraso de publicación. Los saldos se redondean solo al mostrarse.</p>
 <p>Para profundizar, consulta ${link('https://www.investor.gov/introduction-investing/getting-started/asset-allocation','diversificación y reparto de activos')} y ${link('https://www.investor.gov/sites/default/files/ib_interestraterisk.pdf','riesgo de tipos de interés')} de Investor.gov. Es un ejercicio educativo. Los resultados históricos no predicen rendimientos futuros.</p>`
}
function tabs(choices,sel,action){return `<div class="options tabs">${choices.map(([k,t])=>`<button data-a="${action}" data-v="${k}" aria-pressed="${sel===k}">${t}</button>`).join('')}</div>`}
function guide(tab='guide'){
 bookPage=tab;
 let body=`<h3>Tu misión</h3><p>Diriges un fondo vecinal con 100.000 $. Al final debes conservar <strong>100.000 $ de poder de compra inicial</strong> y sumar <strong>dos puntos de impacto por año, de media</strong>. Por ejemplo, en ocho años necesitas 16 puntos.</p>
 <div class="block"><h3>Decide cuánto aportar</h3><p>Cada enero eliges entre pasar (0 ★), financiar una parte (1 ★) o completar el proyecto (3 ★). Un proyecto parcial cuesta el 40 % del completo. Acertar el reto opcional reduce ambos precios un 30 %. La ayuda caduca al cerrar el año.</p><p><b>Planificar proyectos</b> te permite reservar tu elección para los años siguientes y estimar qué rendimiento real anual necesitarías. Podrás revisarla en cada turno.</p></div>
 <div class="block"><h3>Reparte lo que queda</h3><p>Elige una cartera o mueve los controles en pasos de 5 puntos. Al aumentar una posición se usan primero las letras y después la posición más grande. Al reducirla, el dinero vuelve a las letras. Si mueves las propias letras se compensa con la mayor posición restante.</p><p>Pulsa el nombre de cada activo para conocerlo. Con <b>Ensayar</b> puedes probar tu reparto ante tres escenarios ficticios antes de decidir.</p></div>
 <div class="block"><h3>Cierra el año</h3><p>Tu orden queda fijada. Verás el resultado histórico y podrás comprobar qué habría pasado con otras carteras. El siguiente enero se recuperan los porcentajes elegidos, con reequilibrio anual. Puedes cambiarlos antes del nuevo cierre.</p></div>
 <p>La partida se guarda en este navegador. Repite una semilla para practicar con los mismos proyectos o juega a ciegas para ocultar el periodo hasta el balance final.</p>`;
 if(tab==='math')body=`<h3>Cómo se calcula tu saldo</h3>
 <p>Primero se paga el proyecto con el saldo de enero. El resto gana o pierde la media ponderada de las cuatro rentabilidades anuales. El <b>saldo nominal</b> es la cantidad de dólares tras invertir.</p>
 <p>El <b>saldo real</b> divide esa cantidad por el crecimiento acumulado del IPC desde el diciembre anterior al inicio. Compara cuánto podrías comprar al principio y al final. Los costes de los proyectos se actualizan por el mismo índice hasta cada enero.</p>
 <div class="note">Con 100.000 $, un proyecto de 4.000 $ y un rendimiento del 10 %, acabarías con 105.600 $. Si el IPC sube un 10 % ese primer año, solo te quedarían 96.000 $ en dólares iniciales.</div>
 <p>La cartera puede ganar dinero y el saldo real caer. La <b>rentabilidad real</b> de la inversión se calcula dividiendo 1 más el rendimiento entre 1 más la inflación y restando 1. Excluye el gasto del barrio.</p>
 ${ASSETS.map(a=>`<h3 style="color:${a[2]}">${a[0]}</h3><p>${a[3]}</p>`).join('')}${presetInfo()}`;
 if(tab==='sources')body=sources();
 openModal('Cómo jugar',tabs([['guide','Partida'],['math','Finanzas'],['sources','Fuentes']],bookPage,'booktab')+body,true)
}
function archive(tab=records.length?'runs':'series'){
 archivePage=tab;
 const list=records.map((r,i)=>`<section class="record"><div><strong>${r.start} – ${r.start+r.cfg.n-1} · ${r.won?'Victoria':'Finalizada'}</strong>
 <p>${ZONES[r.zone].name} · ${dollars(r.value)} reales · ${r.points} ★</p><small>Semilla ${r.cfg.seed} · ${r.cfg.mode==='blind'?'A ciegas':r.cfg.mode==='random'?'Al azar':'Histórica'}</small></div>
 <button class="btn mini" data-a="loadrun" data-v="${i}">Repetir</button></section>`).join('');
 const table=`<p>Mercado estadounidense · 1928 – 2025. Rendimientos anuales nominales e inflación de diciembre a diciembre. Selecciona un año para leer su crónica.</p><label class="yearpick">Año<select id="newsYear">${HISTORY.map(r=>`<option value="${r[0]}" ${r[0]===1929?'selected':''}>${r[0]}</option>`).join('')}</select></label><div id="news">${recap({year:1929},false)}</div><details><summary>Ver la serie completa</summary>${historyTable(HISTORY.map(r=>market(r[0])))}</details>`;
 openModal('Archivo histórico',tabs([['series','Mercados'],['runs','Partidas'],['sources','Fuentes']],tab,'archtab')+(tab==='runs'?list||'<p>Todavía no has terminado ninguna partida. Aquí se guardarán los últimos veinte resultados de este navegador.</p>':tab==='series'?table:sources()),true)
}
function menu(){
 const ongoing=screen==='game'&&game.stage!=='finish';
 openModal('Margen',`<div class="menuBtns">
 ${button('dismiss',ongoing?'Seguir jugando':'Volver','play','btn primary')}
 ${screen==='game'?button('ledger','Libro del fondo','book'):''}
 ${button('guide','Cómo jugar','info')}
 ${document.fullscreenEnabled?button('full',document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa','expand'):''}
 ${button('home','Menú principal','menu')}</div>
 ${ongoing?`<p class="hint">${storageOK?'Se guarda el progreso automáticamente en este navegador.':'El guardado local está desactivado.'} Semilla ${game.cfg.seed}.</p>`:''}`)
}
function storeSeed(){
 const input=$('#seed');if(!input)return true;
 if(!/^\d{6}$/.test(input.value)){input.setCustomValidity('Escribe seis dígitos.');input.reportValidity();return false}
 cfg.seed=input.value;return true
}
function changeCfg(key,val){
 if(key!=='seed'&&!storeSeed())return;
 cfg[key]=val;cfg.year=Math.min(cfg.year,LAST-cfg.n+1);render(false)
}
function confirmReplay(c){
 if(game&&game.stage!=='finish'){
  cfg={...c};screen='setup';render()
 }else start(c)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');
 if(!b||b.disabled)return;
 const a=b.dataset.a,v=b.dataset.v,k=Number(v);
 if(a!=='sound'){unlock();if(!['answer','closeYear','next','start'].includes(a))chime([660],.012)}
 switch(a){
 case 'sound':
  sound=!sound;put('sound',sound);
  if(sound){unlock();chime([523,659])}else jazz.pause();
  $$('.audio').forEach(el=>el.outerHTML=audioButton());break;
 case 'full':
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen().catch(()=>toast('La pantalla completa no está disponible aquí.'));
  if(modal.open)dismiss();break;
 case 'dismiss':dismiss();break;
 case 'home':goHome();break;
 case 'menu':menu();break;
 case 'new':setUp();break;
 case 'mode':changeCfg('mode',v);break;
 case 'length':changeCfg('n',k);break;
 case 'shuffle':changeCfg('seed',seeds());break;
 case 'start':if(storeSeed()){start(cfg);chime([392,493.88,587])}break;
 case 'resume':screen='game';render();break;
 case 'guide':guide();break;
 case 'booktab':guide(v);break;
 case 'archive':archive();break;
 case 'archtab':archive(v);break;
 case 'loadrun':confirmReplay(records[k].cfg);break;
 case 'again':start(game.cfg);break;
 case 'fund':game.level=k;game.plan[game.i]=k;save();render(false);break;
 case 'budget':staging=game.plan.slice(game.i);staging[0]=game.level;planner();break;
 case 'planlevel':staging[+b.dataset.j]=k;refreshPlan();break;
 case 'applyplan':game.level=staging[0];game.plan.splice(game.i,staging.length,...staging);save();render(false);break;
 case 'preset':game.weights=PRESETS[k].w.slice();syncWeights();break;
 case 'inc':case 'dec':game.weights=changeWeight(game.weights,k,game.weights[k]+(a==='inc'?5:-5));syncWeights();break;
 case 'explain':openModal(ASSETS[k][0],`<p>${ASSETS[k][3]}</p>${finRow('Tu peso',game.weights[k]+' %')}${finRow('Inversión',dollars((game.cash-price(game))*game.weights[k]/100))}<p class="hint">Los porcentajes de la derecha corresponden al año anterior.</p>`);break;
 case 'ledger':ledger();break;
 case 'stress':stress();break;
 case 'past':past();break;
 case 'quiz':quiz();break;
 case 'answer':
  if(game.answer===null&&game.stage==='plan'){
   game.answer=k;save();if(k===0)chime([523.25,659.26,783.99]);else chime([392,329.63]);
   const scroll=window.scrollY;render(false);window.scrollTo(0,scroll);quiz()
  }break;
 case 'closeYear':if(game.stage==='plan'){
   closeYear(game);save();render();
   chime(game.log.at(-1).realRet>=0?[392,493.88,587.33,783.99]:[493.88,440,329.63])
  }break;
 case 'next':
  if(game.stage==='report'){
    nextYear(game);if(game.stage==='finish'){archiveResult(game);chime(score(game).won?[392,493.88,587,783.99,987.77]:[392,440,493.88])}
    else chime([523,659]);
    save();render()
  }break;
 case 'whatif':whatIf();break;
 case 'compare':compare();break;
 }
});
document.addEventListener('pointerdown',e=>{
 if(e.target.matches('input[type="range"]')){unlock();drag={el:e.target,w:game.weights.slice()}}
});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>drag=null);
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='seed'){
   el.setCustomValidity('');el.value=el.value.replace(/\D/g,'').slice(0,6);
   if(el.value.length===6&&el.value!==cfg.seed){
     const key=el.selectionStart;cfg.seed=el.value;render(false);$('#seed').focus({preventScroll:true});$('#seed').setSelectionRange(key,key)
   }
 }else if(el.matches('input[type="range"]')){
   game.weights=changeWeight(drag?.el===el?drag.w:game.weights,+el.dataset.index,+el.value);syncWeights()
 }
});
document.addEventListener('change',e=>{
 if(e.target.id==='year')changeCfg('year',+e.target.value);
 else if(e.target.id==='newsYear')$('#news').innerHTML=recap({year:+e.target.value},false);
 else if(e.target.matches('input[type="range"]'))chime([330+4*Number(e.target.value)])
});
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&screen!=='home'&&!document.fullscreenElement){e.preventDefault();menu()}
});
document.addEventListener('fullscreenchange',()=>$$('.full').forEach(b=>b.outerHTML=fullButton()));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)jazz.pause();else if(sound&&ready)jazz.play().catch(()=>{})
});
function planner(){
 const s=game;
 openModal('Plan de proyectos',`<p>Elige las aportaciones de los años que quedan. Podrás cambiarlas en cada turno.</p>
 <div id="forecast"></div>
 <div class="projectsList">${staging.map((level,j)=>{
  const card=s.cards[s.i+j],title=ZONES[s.zone].jobs[card.job][0];
  return `<section class="planitem"><div><b>${labelYear(s.i+j)} · ${title}</b><small></small></div>
  <div class="options">${['Pasar','Parcial','Completo'].map((l,v)=>`<button data-a="planlevel" data-j="${j}" data-v="${v}" ${j===0&&price(s,v)>s.cash?'disabled':''}>${l}<span>+${impact[v]} ★</span></button>`).join('')}</div></section>`
 }).join('')}</div>
 <p class="hint">Importes en dólares de poder adquisitivo inicial. La estimación supone la misma rentabilidad real todos los años y solo incluye las ayudas ya ganadas. En una partida los rendimientos varían y el orden importa.</p>
 <div class="actions">${button('dismiss','Cancelar')}${button('applyplan','Aplicar plan','check','btn primary')}</div>`,true);
 refreshPlan()
}
function refreshPlan(){
 const s=game,b=budget(s,staging);
 $('#forecast').innerHTML=`<div><small>Impacto final</small><b class="${b.points>=s.total?'up':'gold'}">${b.points} / ${s.total} ★</b></div><div><small>Gasto previsto</small><b>${dollars(b.spend)}</b></div><div><small>Rendimiento real anual necesario</small><b>${b.rate===null?'Inviable':Math.abs(b.rate)<.005?'0,00 %':pct(b.rate)}</b></div>`;
 $$('.planitem').forEach((el,j)=>{
   const cost=j===0?price(s,staging[0])/ratio(s,s.i):s.cards[s.i+j].base*[0,.4,1][staging[j]];
   el.querySelector('small').textContent=dollars(cost)+(j===0&&s.answer===0?' · Con mecenas':'');
   el.querySelectorAll('button').forEach((bt,v)=>bt.setAttribute('aria-pressed',v===staging[j]))
 })
}
makeDust();render();

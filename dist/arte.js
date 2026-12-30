"use strict";
const SHAPES={
 play:'<path fill="currentColor" stroke="none" d="M5 2L22 12 5 22Z"/>',
 book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9h4M5 13h4M15 9h4M15 13h4"/>',
 archive:'<path d="M2 4h20v5H2zm2 5v12h16V9M9 13h6"/>',
 mute:'<path d="M2 9h4l6-5v16l-6-5H2zM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M2 9h4l6-5v16l-6-5H2zM16 9q3 3 0 6M19 5q7 7 0 14"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 shrink:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 minus:'<path d="M4 12h16"/>',
 check:'<path d="M3 12l6 6L21 5"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><path stroke-width="3" d="M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 bulb:'<path d="M8 16c0-3-3-3-3-8a7 7 0 0114 0c0 5-3 5-3 8zM9 19h6m-5 3h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 star:'<path fill="currentColor" stroke="none" d="M12 0l3.3 7.9L24 9l-6.4 5.8L19.4 23 12 18.6 4.6 23l1.8-8.2L0 9l8.7-1.1z"/>',
 diamond:'<path fill="currentColor" stroke="none" d="M12 0L22 12 12 24 2 12Z"/>',
 chart:'<path d="M3 3v18h18M6 15l4-5 4 3 7-8"/>',
 money:'<ellipse cx="9" cy="6" rx="7" ry="3"/><path d="M2 6v9q0 3 7 3M2 10q0 3 7 3m7-7v3"/><circle cx="16" cy="15" r="6"/><path d="M16 13v4"/>',
 safe:'<path d="M2 8l10-6 10 6zm1 13h18M4 18h16M6 11v5m6-5v5m6-5v5"/>',
 paper:'<path d="M6 3h16v16q0 2-2 2H4q-2 0-2-2V8h4zm0 0v16q0 2-2 2m6-14h8m-8 5h8m-8 5h5"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 seal:'<circle cx="12" cy="9" r="7"/><path d="M8 15L6 22l6-3 6 3-2-7M9 9l2 2 4-4"/>',
 stress:'<path d="M1 12h5l4-9 4 18 4-9h5"/>',
 shield:'<path d="M12 2l9 4v5q0 7-9 11-9-4-9-11V6zm-4 9 3 3 5-5"/>',
 badge:'<path d="M3 6h18v13H3zm5 0V3h8v3M3 11q9 3 18 0m-9 1v3"/>'
};
function icon(name,size=20){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SHAPES[name]}</svg>`
}
const logo=`<svg class="logo" role="img" aria-label="Margen" viewBox="0 0 551 119">
<defs><linearGradient id="ore" x2="0" y2="100%"><stop stop-color="#ffe9ae"/><stop offset=".45" stop-color="#ffdc8d"/><stop offset="1" stop-color="#d49242"/></linearGradient></defs>
<g fill="url(#ore)" fill-rule="evenodd">
<path d="M1 4H26L54 81 81 4H105V7L97 9V106L105 109V112H73V109L81 106V19L48 114 14 21V106L23 109V112H1V109L9 106V9L1 7Z"/>
<path d="M105 112V109L112 106 147 2H152L188 106 195 109V112H162V109L170 106 160 76H128L118 106 126 109V112ZM130 70H158L144 28Z"/>
<path d="M198 4H231Q268 4 268 31Q268 53 244 59L272 106 280 109V112H254L226 61H222V106L230 109V112H198V109L206 106V9L198 7ZM222 9V56H229Q251 56 251 32Q251 9 230 9Z"/>
<path d="M360 9V35H356Q350 6 327 6Q299 6 299 58Q299 110 327 110Q338 110 345 103V66L334 64V60H368V64L361 66V105Q345 115 325 115Q280 115 280 59Q280 2 328 2Q345 2 360 9Z"/>
<path d="M377 4H444V28H440L435 10 401 9V53H425L429 41H432V71H429L425 59H401V107L436 106 443 86H447L445 112H377V109L385 106V9L377 7Z"/>
<path d="M457 4H481L535 86V9L525 7V4H549V7L541 9V114H536L471 18V106L481 109V112H457V109L465 106V9L457 7Z"/></g></svg>`;
const skyline=`<svg class="skyline" aria-hidden="true" viewBox="0 0 324 65" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="miter">
<path d="M1 60h322M35 64h70m114 0h70M83 60V49h10v-9h9v20m4 0V32h9v-8h5v8h4v28m5 0V44h7V34h4v10h5v16m5 0V29h5V18h4v-8h6v8h4v11h5v31m5 0V37h5V26h7v11h5v23m5 0V45h4V35h7v10h4v15m5 0V42h9v8h11v10M162 1v12"/>
<path stroke-width="2.3" d="M114 39v16m5-16v16m18-6v6m19-20v21m6-34v34m6-21v21m18-14v14m5-14v14m17-6v6"/>
<path d="M62 52h15m170 0h15M69 56h9m168 0h9"/></svg>`;
function photo(zone,cls=''){return `<div class="photo z${zone} ${cls}" role="img" aria-label="${ZONES[zone].name}"></div>`}
function makeDust(){
 document.getElementById('dust').innerHTML=Array.from({length:42},(_,i)=>`<i style="left:${Math.random()*98}%;top:${Math.random()*96}%;--t:${8+Math.random()*19}s;animation-delay:-${Math.random()*27}s"></i>`).join('')
}

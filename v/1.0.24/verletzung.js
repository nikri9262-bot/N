// Genaue Verletzungen: 15 Koerperteile, Art der Wunde, Blutung, Knochenbrueche, Verband und Schiene
import {THREE,zufall,eins,klemm} from './teile.js';
export const TEILE={kopf:['Kopf',1],torso:['Brust',1],becken:['Bauch',1],oberarmL:['linker Oberarm',.6],oberarmR:['rechter Oberarm',.6],unterarmL:['linker Unterarm',.45],unterarmR:['rechter Unterarm',.45],handL:['linke Hand',.3],handR:['rechte Hand',.3],schenkelL:['linker Oberschenkel',.65],schenkelR:['rechter Oberschenkel',.65],wadeL:['linker Unterschenkel',.48],wadeR:['rechter Unterschenkel',.48],fussL:['linker Fuß',.3],fussR:['rechter Fuß',.3]};
const ausZone=(z,art)=>{const s=z[z.length-1];return z=='kopf'?'kopf':z=='torso'?'torso':z.startsWith('arm')?eins(['oberarm','unterarm','oberarm'])+s:art=='sturz'?eins(['fuss','wade'])+s:eins(['schenkel','wade'])+s};
export const teilVon=(zone,teil,art)=>teil&&TEILE[teil]?teil:ausZone(zone,art);
export const faktor=t=>TEILE[t][1];
const glied=/arm|hand|schenkel|wade|fuss/;
// Was genau ist es? Haengt ab von Waffe, Stelle und Schwere
function wasIstEs(t,e,art){
 if(art=='feuer')return'Verbrennung '+e.g+'. Grades';if(art=='faust')return t=='kopf'&&e.g>1?'Platzwunde':'Prellung';if(art=='sturz')return e.g>2?'Knochenbruch':'verstaucht';
 if(e.ader)return'Schlagader getroffen';if(e.g>2&&glied.test(t))return'Knochenbruch';if(art=='knall')return t=='kopf'?'Gehirnerschütterung':e.g>1?'Splitter tief drin':'Splitter';
 if(e.g<2)return'Streifschuss';if(t=='torso'&&e.g>2)return'Lunge getroffen';if(t=='becken'&&e.g>2)return'Bauchschuss';if(t=='kopf')return'Kopfschuss';return e.steck?'Kugel steckt drin':'Durchschuss'}
// Verletzung eintragen. Gibt zurueck, ob es schlimmer geworden ist
export function eintragen(f,t,s,art){const T=f.teil||(f.teil={}),e=T[t]||(T[t]={s:0,art:'',g:0}),alt=e.g;e.s+=s;e.g=e.s>30?3:e.s>11?2:1;e.zu=false;if(alt<2&&e.g>1){e.steck=Math.random()<.4;if(art=='kugel'&&/schenkel|oberarm/.test(t)&&Math.random()<.24)e.ader=true}
 e.art=wasIstEs(t,e,art);if(e.art=='Knochenbruch')e.bruch=true;
 if(art=='kugel'||art=='knall'||e.art=='Platzwunde'){const gross=/torso|becken|schenkel|oberarm|kopf/.test(t)?1:.5;e.bl=Math.min(1.5,(e.bl||0)+[0,.08,.26,.45][e.g]*gross+(e.ader&&alt<2?.8:0));f.blut=summe(f)}f.adr=1;return e.g>alt}
const summe=f=>{let b=0;for(const t in f.teil||{})b+=f.teil[t].bl||0;return Math.min(2,b)};
export const schlimm=(f,re)=>{let g=0;for(const t in f.teil||{})if(re.test(t)&&!f.teil[t].zu)g=Math.max(g,f.teil[t].g);if(g<1&&f.schiene)for(const t of f.schiene)if(re.test(t))g=1;return g};
export const hat=(f,was)=>Object.values(f.teil||{}).some(e=>e[was]||e.art==was);
// Wie schnell kann man mit diesen Beinen laufen? 1 = gesund
export const beine=f=>{let v=1;for(const[re,w] of[[/fussL/,.1],[/fussR/,.1],[/wadeL/,.17],[/wadeR/,.17],[/schenkelL/,.24],[/schenkelR/,.24]]){const g=schlimm(f,re);v-=w*[0,.25,.75,1.25][g]}return Math.max(.32,v)};
// Verbinden: die Wunden sind zu, der Verband bleibt sichtbar. Gebrochene Knochen bekommen eine Schiene
// ---- Kreislauf: jeder Koerper hat 5 Liter Blut. Jede Wunde blutet fuer sich, kleine hoeren von selbst auf
export const VOLL=5;
export function kreislauf(f,dt,druck){if(f.l===undefined)f.l=VOLL;f.adr=Math.max(0,(f.adr||0)-dt/9);let b=0;for(const t in f.teil||{}){const e=f.teil[t];if(!(e.bl>0))continue;/* gerinnt langsam, eine Schlagader fast gar nicht. Druck auf die Wunde hilft sehr */e.bl=Math.max(0,e.bl-dt*((e.ader?.0015:e.g>2?.004:e.g>1?.009:.03)+(druck?e.ader?.05:.04:0)));b+=e.bl}f.blut=Math.min(2,b);if(f.blut>0)f.l=Math.max(0,f.l-f.blut*.036*dt/(f.lp||1));else if(f.l<VOLL)f.l=Math.min(VOLL,f.l+.012*dt);if(f.heilR>0&&!(f.blut>.3)){const h=Math.min(f.heilR,7*dt);f.heilR-=h;f.schaden=Math.max(0,f.schaden-h)}}
// Wie schlimm ist der Blutverlust? 0 = nichts, 1 = gleich ohnmaechtig
export const verlust=f=>klemm((4.5-(f.l??VOLL))/1.5,0,1);
// ---- Behandeln: eine Wunde nach der anderen, die gefaehrlichste zuerst
export function schritte(f){const L=Object.entries(f.teil||{}).filter(([,e])=>!e.zu).sort(([,a],[,b])=>(b.ader?9:0)+(b.bl||0)*3+b.g-(a.ader?9:0)-(a.bl||0)*3-a.g).map(([t,e])=>{const n=TEILE[t][0];return{t,d:.45+e.g*.32+(e.ader?.8:0)+(e.bruch?.75:0)+(e.steck&&e.g>1?.4:0),text:e.ader?n+': Schlagader abbinden':e.bruch?n+': Schiene anlegen':/Verbrennung/.test(e.art)?n+': kühlen und abdecken':e.art=='Lunge getroffen'?n+': Wunde abkleben':e.steck&&e.g>1?n+': Kugel raus, Druckverband':e.g>1?n+': Druckverband':/Prellung|verstaucht/.test(e.art)?n+': kühlen':n+': Pflaster'}});const s=L.reduce((a,x)=>a+x.d,0),k=s>6?6/s:s<1.3&&s>0?1.3/s:1;for(const x of L)x.d*=k;return L.length?L:[{t:null,d:1.3,text:'Ausruhen und verbinden'}]}
export function eineWunde(f,t){const e=f.teil&&f.teil[t];if(!e)return;f.verband=f.verband||new Set();if(e.g>1||!/Prellung|verstaucht/.test(e.art))f.verband.add(t);if(e.bruch)(f.schiene=f.schiene||new Set()).add(t);delete f.teil[t];if(f.loch)f.loch=f.loch.filter(l=>l.teil!=t);f.blut=summe(f)}
// Was die Verletzung macht, kurz gesagt
export const folge=(t,e)=>e.ader?'Blutet sehr stark, sofort verbinden':e.bruch?/arm|hand/.test(t)?'Zittert, du zielst schlecht':'Kann nicht auftreten, knickt weg':t=='kopf'?'Schwindelig, Ohren klingeln':e.art=='Lunge getroffen'?'Husten, kaum Luft':t=='torso'||t=='becken'?'Außer Atem':/(arm|hand)R/.test(t)?'Du zielst schlechter':/(arm|hand)L/.test(t)?'Nachladen dauert länger':'Du humpelst';
export function verbinden(f){f.verband=f.verband||new Set();for(const t in f.teil||{}){const e=f.teil[t];if(e.g>1||!/Prellung|verstaucht/.test(e.art))f.verband.add(t);if(e.bruch)(f.schiene=f.schiene||new Set()).add(t)}f.teil={};f.blut=0;if(f.loch)f.loch.length=0}
export const text=(f,n=2)=>Object.entries(f.teil||{}).filter(([,e])=>!e.zu).sort((a,b)=>b[1].g-a[1].g||b[1].s-a[1].s).slice(0,n).map(([t,e])=>TEILE[t][0]+': '+e.art);
// Puls in Schlaegen pro Minute: steigt mit Schmerz, Blutverlust und Rennen
export const puls=f=>Math.round(72+(f.schaden||0)*.72+Math.min(1,f.blut||0)*18+(VOLL-(f.l??VOLL))*24+((f.tempo||0)>4||f.rennt?22:0));
// Wunde genau dort, wo die Kugel getroffen hat (Knochen + Stelle am Knochen). Das Blut darum herum wird groesser und laeuft runter
export function loch(f,node,lok,art,mass){if(!node||!lok)return;const L=f.loch||(f.loch=[]);if(L.length>9)L.shift();const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,zufall(6)));let ax=2;let teil=null;for(const n in f.kn)if(f.kn[n]==node)teil=n=='rumpf'?'torso':n;if(mass){let b=0;[lok.x,lok.y,lok.z].forEach((v,i)=>{const k=Math.abs(v)/(mass[i]/2);if(k>b){b=k;ax=i}})}L.push({teil,node,lok:lok.clone(),ax,t:0,g:zufall(.75,1.25),m:new THREE.Matrix4().compose(lok,q,new THREE.Vector3(1,1,1).multiplyScalar(art=='knall'?1.3:zufall(.8,1.15)))});/* Durchschuss: auf der anderen Seite kommt die Kugel wieder raus, das Loch ist groesser */if(mass&&art=='kugel'&&Math.random()<.55){const a=lok.clone(),k='xyz'[ax];a[k]=-a[k];a[ax==1?'x':'y']+=zufall(-.03,.03);if(L.length>9)L.shift();L.push({teil,node,lok:a,ax,t:0,g:zufall(1.25,1.8),m:new THREE.Matrix4().compose(a,q,new THREE.Vector3(1,1,1).multiplyScalar(1.5))})}}

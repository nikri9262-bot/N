// Das Pixel-Buero: nur fuer den Besitzer. Zeigt live, was Claude und seine 4 Helfer gerade an N machen.
// Der Stand liegt in der Datenbank der Seite (buero/stand vom Chef, buero/h0 bis h3 von den Helfern). Claude und die Helfer schreiben ihn beim Arbeiten, hier wird nur gelesen
const B=384,H=216,zuf=(a,b)=>a+Math.random()*(b-a),eins=L=>L[Math.floor(Math.random()*L.length)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const LEUTE=[['Pixel','#3f8cff','#2a62bd'],['Krümel','#ff9a2e','#c26a10'],['Turbo','#b06bff','#7b3fc4'],['Bohne','#35c98a','#1f8f5f']];
const TUT={arbeitet:'programmiert',liest:'liest Code',testet:'testet',bericht:'berichtet dem Chef',pause:'macht Pause'};
// ---- Wege: alles laeuft ueber den Gang im Arbeitsraum
const HUB=[204,110],TISCH=[[50,70],[150,70],[50,140],[150,140]];
const PLATZ={};TISCH.forEach(([x,y],i)=>PLATZ['t'+i]={x,y:y+27,weg:i<2?[[x+30,y+27],[x+30,110]]:[[x+30,y+27],[x+30,182],[204,182]],blick:'hinten'});
const pause=(x,y,w,m)=>({x,y,weg:[...w,[244,164],[204,164]],...m});
Object.assign(PLATZ,{sofa1:pause(256,147,[[256,164]],{art:'schlaf'}),sofa2:pause(277,147,[[277,164]],{art:'sitz'}),kaffee:pause(311,145,[[311,160]],{art:'kaffee'}),spiel:pause(365,148,[[365,160]],{blick:'hinten',art:'spiel'}),ttL:pause(301,192,[[290,178]],{art:'tt',blick:'rechts'}),ttR:pause(371,192,[[376,165]],{art:'tt',blick:'links'}),...Object.fromEntries([258,290,322,354].map((x,i)=>['chef'+i,{x,y:88,weg:[[250,88],[250,82],[204,82]],blick:'hinten',art:'rede'}]))});
const FREI=['sofa1','sofa2','kaffee','spiel','ttL','ttR'];
const route=(a,b)=>[...PLATZ[a].weg,HUB,...[...PLATZ[b].weg].reverse(),[PLATZ[b].x,PLATZ[b].y]];
let uhr=0,wurzel=null,x=null,grund=null,stand=null,figuren=[],ball=0,sauger={x:120,y:200,vx:16,vy:0},lebt=false,chefA='ruhe',letzt=0,lauf=0;
const sichtbar=()=>!!wurzel?.isConnected&&wurzel.getClientRects().length>0;
const R=(f,a,b,c,d)=>{x.fillStyle=f;x.fillRect(Math.round(a),Math.round(b),c,d)};
// ---- Der Raum, einmal gemalt
function malGrund(){const c=document.createElement('canvas');c.width=B;c.height=H;const alt=x;x=c.getContext('2d');R('#1a1e27',0,0,B,H);
 const raum=(a,b,w,h,f1,f2,wand,leiste,muster)=>{for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8)R(muster(i/8,j/8)?f1:f2,a+i,b+j,Math.min(8,w-i),Math.min(8,h-j));R(wand,a,b,w,24);R(leiste,a,b+22,w,2);R('#00000030',a,b+24,w,2)};
 raum(4,4,222,208,'#8b98ad','#8492a8','#e9e3d4','#b9ae97',(i,j)=>(i+j)%2);raum(232,4,148,92,'#a5563f','#9c4f39','#33435f','#d9b25a',(i,j)=>j%2);raum(232,102,148,110,'#d9b98a','#d1b081','#8fd0c0','#4f9686',(i,j)=>(i+j)%2);
 // Tueren
 for(const[y,f]of[[66,'#9c4f39'],[150,'#d1b081']]){R('#8492a8',226,y,3,24);R(f,229,y,3,24);R('#b9ae97',226,y-2,6,2);R('#b9ae97',226,y+24,6,2)}
 // Arbeitsraum: Fenster, Tafel, Regal, Pflanzen, Teppich
 const nacht=(h=>h<7||h>19)(new Date().getHours()),himmel=nacht?'#182347':'#8fd3ff';for(const a of[16,160]){R('#7d6f58',a-1,7,30,15);R(himmel,a,8,28,13);if(nacht){for(let i=0;i<6;i++)R('#fff6c9',a+2+i*4.4,9+(i*5)%8,1,1);R('#fff1b0',a+21,10,4,4)}else{R('#fff',a+4,11,9,3);R('#fff',a+7,9,5,2);R('#6cc06a',a,18,28,3)}R('#7d6f58',a+13,8,1,13)}
 R('#6b7688',64,6,70,16);R('#f7f7f2',65,7,68,14);R('#e2231c',69,10,14,2);R('#1f6dff',69,14,24,2);R('#444',69,17,18,1);R('#35c98a',99,10,9,8);R('#ff9a2e',111,12,8,6);R('#b06bff',122,9,7,9);
 R('#7b88a0',20,112,186,2);
 const pflanze=(a,b)=>{R('#b5623c',a,b,8,7);R('#8f4a2b',a,b+5,8,2);R('#2f8f4e',a-2,b-8,5,9);R('#3fae62',a+2,b-11,5,12);R('#2f8f4e',a+6,b-7,4,8)};pflanze(208,34);pflanze(10,202);pflanze(238,90);pflanze(368,200);
 // Chefraum: Fenster, Pokale, Bild, Teppich
 R('#1f2a3d',244,7,40,16);R(himmel,245,8,38,14);R(nacht?'#2b3556':'#9fb4c8',247,14,7,8);R(nacht?'#36426a':'#b4c6d6',256,11,8,11);R(nacht?'#2b3556':'#9fb4c8',267,15,9,7);if(nacht)for(const[a,b]of[[249,16],[258,13],[261,17],[270,17]])R('#ffe07a',a,b,1,1);
 R('#d9b25a',296,7,20,15);R('#14181e',297,8,18,13);R('#fff',301,10,2,9);R('#fff',303,11,2,2);R('#fff',305,13,2,2);R('#fff',307,15,2,2);R('#fff',309,10,2,9);R('#7a4a2c',330,18,44,3);for(const[a,f]of[[335,'#ffd23e'],[349,'#d5dbe3'],[363,'#d98b4a']]){R(f,a,10,7,5);R(f,a+2,15,3,2);R('#444',a+1,17,5,1)}
 R('#33435f',262,66,90,28);R('#3d5074',264,68,86,24);
 // Pausenraum: Theke, Kaffeemaschine, Kuehlschrank, Spielautomat, Sofa, Tischtennis
 R('#5b4636',292,118,38,14);R('#efe6d2',291,115,40,4);R('#2b2f38',306,104,13,12);R('#e2231c',308,106,4,2);R('#6b7688',308,110,9,2);R('#fff',296,111,4,4);R('#ff9a2e',323,111,5,4);
 R('#dfe6ee',333,104,15,28);R('#b9c4d0',333,115,15,1);R('#8792a0',345,108,1,5);R('#8792a0',345,118,1,7);R('#ffd23e',336,107,3,3);R('#e2231c',340,109,3,2);
 R('#2a2140',356,104,18,30);R('#7b3fc4',356,104,18,4);R('#120c20',358,109,14,10);R('#463a66',356,121,18,4);R('#e2231c',360,122,2,2);R('#35c98a',366,122,2,2);
 R('#a8324a',244,126,46,9);R('#c23e59',244,135,46,10);R('#8a2339',244,145,46,4);R('#a8324a',241,130,5,18);R('#a8324a',288,130,5,18);R('#8a2339',266,136,1,8);
 R('#14563c',311,172,50,16);R('#1f7d57',311,170,50,15);R('#fff',311,177,50,1);R('#fff',335,166,2,20);R('#333',314,188,3,5);R('#333',355,188,3,5);
 R('#7fb8ab',252,186,34,18);R('#94cabd',254,188,30,14);x=alt;return c}
function tischMal(i,t){const[a,b]=TISCH[i],f=figuren[i],da=f&&f.sitzt&&f.platz=='t'+i,z=da?f.was:null;R('#00000028',a-22,b+13,45,4);R('#8a5a34',a-22,b,44,12);R('#a87144',a-22,b-2,44,9);R('#5f3d22',a-21,b+12,3,7);R('#5f3d22',a+18,b+12,3,7);
 R('#20242d',a-13,b-18,26,17);R('#20242d',a-3,b-2,6,2);const on=!!z;R(on?'#0e1830':'#0a0c11',a-12,b-17,24,14);if(on){if(z=='testet'){/* kleines N im Bildschirm */R('#8fd3ff',a-12,b-17,24,7);R('#9aa0a8',a-12,b-10,24,7);R('#f0ead9',a-4,b-14,9,6);for(let k=0;k<3;k++){const q=(t*9+k*9+i*5)%26-1;if(q<23)R('#e2231c',a-12+q,b-9+k*2,2,3)}R('#1f6dff',a-1,b-6,2,3);if(Math.sin(t*14+i)>.6)R('#ffe07a',a+1,b-6,3,1)}else for(let k=0;k<5;k++){const s=Math.floor(t*(z=='liest'?.7:2.4)+k+i*3),l=4+(s*7)%15;R(['#5fd38d','#ffb454','#7fb2ff','#e6e6e6','#ff7a90'][s%5],a-10+(s%3)*2,b-15+k*2.4,z=='arbeitet'&&k==4?Math.max(1,l*((t*2.4)%1)):l,1)}R('#ffffff14',a-12,b-17,24,14)}else R('#2c3442',a+9,b-5,1,1);
 R('#d7dce4',a-8,b+2,16,3);R('#fff',a+14,b,4,4);R(LEUTE[i][1],a+15,b+1,2,2);R('#ffd23e',a-19,b+1,5,4)}
const stuhl=(a,b)=>{R('#2b303b',a-5,b-9,10,8);R('#3a4150',a-4,b-8,8,6);R('#20242d',a-1,b-1,2,3);R('#20242d',a-4,b+2,8,1)};
// ---- Eine kleine Klotz-Figur wie in N, ohne Gesicht
function figur(f,t){const{x:a,y:b}=f,[,c,d]=f.farben,g=f.geht?Math.sin(t*13+f.i)*2:0,hu=f.geht?Math.abs(Math.sin(t*13+f.i)):0;const art=f.sitzt?PLATZ[f.platz]?.art:null;
 if(art=='schlaf'){R(c,a-5,b-13,8,8);R(d,a-5,b-6,8,1);R(c,a-4,b-5,9,5);R(d,a+5,b-4,5,4);const z=(t*.6)%3;x.fillStyle='#fff';x.font='6px monospace';for(let k=0;k<=z;k++)x.fillText('z',a+4+k*4,b-13-k*4);return}
 const tippt=f.sitzt&&f.platz[0]=='t'&&f.platz!='ttL'&&f.platz!='ttR';R('#00000030',a-5,b-1,10,2);if(!tippt&&art!='sitz'){R(d,a-3,b-4+Math.max(0,g*.6),3,4-Math.max(0,g*.6));R(d,a+1,b-4+Math.max(0,-g*.6),3,4-Math.max(0,-g*.6))}else if(art=='sitz')R(d,a-3,b-3,7,3);
 const h=b-hu;if(tippt)stuhl(a,b);R(c,a-4,h-10,8,tippt?5:6);R(d,a-4,h-5,8,1);R(c,a-4,h-18,8,8);R('#ffffff38',a-4,h-18,8,2);R('#00000022',a-4,h-11,8,1);
 if(tippt){const k=f.was=='liest'?0:Math.sin(t*22+f.i*2)>0?1:0;R(d,a-7,h-12-k,3,5);R(d,a+4,h-13+k,3,5)}
 else if(art=='kaffee'){R(d,a-6,h-10,2,5);const s=(t+f.i)%5<1.2;R(d,a+4,h-(s?14:10),2,5);R('#fff',a+5,h-(s?16:10),3,3);if(Math.sin(t*3)>0)R('#ffffff90',a+6,h-(s?19:13),1,2)}
 else if(art=='spiel'){R(d,a-6,h-12+(Math.sin(t*17)>0),2,5);R(d,a+4,h-12+(Math.cos(t*13)>0),2,5)}
 else if(art=='tt'){const l=f.platz=='ttL',s=Math.sin(t*5.2)*(l?1:-1)>.55?-2:0;R(d,l?a+4:a-6,h-10+s,2,4);R('#e2231c',l?a+6:a-9,h-12+s,3,4);R(d,l?a-6:a+4,h-9,2,4)}
 else if(art=='rede'){R(d,a-6,h-10-(Math.sin(t*6)>0?2:0),2,5);R(d,a+4,h-10-(Math.sin(t*6)>0?0:2),2,5)}
 else{R(d,a-6,h-10+g*.4,2,5);R(d,a+4,h-10-g*.4,2,5)}}
function chef(t){const a=306,b=58,an=chefA!='ruhe',k=Math.sin(t*20)>0?1:0;/* Sessel */R('#20242d',a-8,b-22,16,22);R('#3a2430',a-7,b-21,14,20);const c='#f2c14e',d='#b98514',w=an?0:Math.sin(t*1.4);R(c,a-5,b-22+w,10,10);R('#ffffff40',a-5,b-22+w,10,2);/* Krone */R('#ffe98a',a-5,b-25+w,10,3);for(const q of[-5,-1,3])R('#ffe98a',a+q,b-27+w,2,2);R('#e2231c',a-1,b-24+w,2,1);R('#1d2230',a-5,b-12,10,10);R('#fff',a-2,b-12,4,6);R('#e2231c',a-1,b-11,2,7);
 if(an){R('#1d2230',a-9,b-9-k,4,6);R('#1d2230',a+5,b-10+k,4,6)}else{R('#1d2230',a-9,b-9,4,6);R('#1d2230',a+5,b-9,4,6)}
 R('#00000030',a-30,b+14,62,4);R('#6a2f1c',a-30,b-2,60,16);R('#8a4329',a-30,b-5,60,8);R('#d9b25a',a-30,b+2,60,1);R('#20242d',a-9,b-13,19,11);R('#2f3542',a-8,b-12,17,9);R('#1f6dff',a-1,b-9,3,3);R('#20242d',a-2,b-2,5,1);if(an)R('#7fb2ff30',a-9,b-15,19,2);R('#fff',a+18,b-6,5,4);R('#efe6d2',a-25,b-4,9,5);R('#1f6dff',a-24,b-3,6,1);R('#ffd23e',a+25,b-9,2,5);R('#ffd23e',a+23,b-11,6,2)}
// ---- Bewegen
function neuPlatz(f){const bel=new Set(figuren.filter(g=>g!=f).map(g=>g.ziel));if(f.soll=='arbeit')return't'+f.i;if(f.soll=='bericht')return['chef0','chef1','chef2','chef3'].find(p=>!bel.has(p))||'chef0';const tt=['ttL','ttR'].filter(p=>!bel.has(p));/* spielt schon einer Tischtennis, geht der Naechste gern dazu */if(tt.length==1&&Math.random()<.7)return tt[0];const L=FREI.filter(p=>!bel.has(p)&&p!=f.platz);return eins(L)}
function geh(f,z){if(z==f.platz&&f.sitzt||z==f.ziel&&f.geht)return;if(f.geht){f.danach=z;return}f.weg=route(f.platz,z);f.ziel=z;f.geht=true;f.sitzt=false}
function bewegen(dt){for(const f of figuren){if(f.geht){let s=46*dt;while(s>0&&f.weg.length){const[a,b]=f.weg[0],q=Math.hypot(a-f.x,b-f.y);if(q<=s){f.x=a;f.y=b;s-=q;f.weg.shift()}else{f.x+=(a-f.x)/q*s;f.y+=(b-f.y)/q*s;s=0}}if(!f.weg.length){f.geht=false;f.sitzt=true;f.platz=f.ziel;f.wechsel=zuf(18,45);if(f.danach){const z=f.danach;f.danach=null;geh(f,z)}}}else if(f.soll=='pause'){f.wechsel-=dt;if(f.wechsel<0||f.platz[0]=='t'&&!/^tt/.test(f.platz)||/^chef/.test(f.platz))geh(f,neuPlatz(f))}else if(f.soll=='arbeit'&&f.platz!='t'+f.i)geh(f,'t'+f.i);else if(f.soll=='bericht'&&!/^chef/.test(f.platz))geh(f,neuPlatz(f))}
 const s=sauger;s.x+=s.vx*dt;if(s.x>188){s.vx=-16}if(s.x<26){s.vx=16}}
function malen(t){x.drawImage(grund,0,0);{const s=sauger;R('#00000030',s.x-5,s.y+2,11,2);R('#e2231c',s.x-5,s.y-3,10,6);R('#a3140f',s.x-5,s.y+1,10,2);R(Math.sin(t*5)>0?'#9fffb0':'#3c8a4b',s.x-1,s.y-2,2,1)}
 /* Automat flackert */{for(let k=0;k<3;k++)R(['#35c98a','#ffd23e','#e2231c'][k],359+((t*8+k*5)%11),110+k*3,2,2)}
 const L=[...TISCH.map((p,i)=>({y:p[1]+12,m:()=>tischMal(i,t)})),{y:72,m:()=>chef(t)},...figuren.map(f=>({y:f.y,m:()=>figur(f,t)}))];for(let i=0;i<4;i++)if(!(figuren[i].sitzt&&figuren[i].platz=='t'+i))L.push({y:TISCH[i][1]+26,m:()=>stuhl(TISCH[i][0],TISCH[i][1]+27)});L.sort((a,b)=>a.y-b.y).forEach(q=>q.m());
 /* Tischtennisball */const l=figuren.some(f=>f.sitzt&&f.platz=='ttL'),r=figuren.some(f=>f.sitzt&&f.platz=='ttR');if(l&&r){const q=(Math.sin(t*5.2-.9)+1)/2;R('#fff',308+q*56,173-Math.abs(Math.sin(t*10.4))*6,2,2)}else if(l||r)R('#fff',l?309:363,178-Math.abs(Math.sin(t*6))*9,2,2)}
// Das Buero laeuft immer weiter, auch wenn niemand hineinschaut. Am Anfang sitzt jeder gleich da, wo er gerade hingehoert
function hinsetzen(){const voll=new Set();for(const f of figuren){const z=f.soll=='arbeit'?'t'+f.i:f.soll=='bericht'?['chef0','chef1','chef2','chef3'].find(p=>!voll.has(p)):FREI.map((_,k)=>FREI[(k+f.i*2+Math.floor(Date.now()/6e5))%FREI.length]).find(p=>!voll.has(p));voll.add(z);Object.assign(f,{platz:z,ziel:z,x:PLATZ[z].x,y:PLATZ[z].y,sitzt:true,geht:false,weg:[],danach:null,wechsel:zuf(12,40)})}}
function imHintergrund(){const j=performance.now(),d=Math.min(120,(j-(uhr||j))/1000);uhr=j;if(sichtbar()&&lebt)return;for(let t=0;t<d;t+=.1)bewegen(Math.min(.1,d-t))}
// ---- Anzeige
const zeit=ms=>{const s=Math.max(0,(Date.now()-ms)/1000);return s<60?'gerade eben':s<3600?'vor '+Math.floor(s/60)+' Min.':s<86400?'vor '+Math.floor(s/3600)+' Std.':'am '+new Date(ms).toLocaleDateString('de-DE')};
const text=(v,n)=>String(v??'').slice(0,n);
function uebernehmen(){const S=stand||{},alt=!S.stand||Date.now()-S.stand>45*6e4;/* meldet sich 45 Minuten keiner, ist Feierabend */const L=Array.isArray(S.leute)?S.leute:[];chefA=alt||!(Date.now()-S.chefT<45*6e4)?'ruhe':S.chef?.was=='ruhe'||!S.chef?'ruhe':'arbeit';
 figuren.forEach((f,i)=>{const q=alt||!(Date.now()-(+L[i]?.t||0)<45*6e4)?{}:L[i],w=TUT[q.was]?q.was:'pause';f.was=w;f.text=w=='pause'?'':text(q.text,90);f.soll=w=='pause'?'pause':w=='bericht'?'bericht':'arbeit';f.fertig=text(L[i]?.zuletzt,90);const k=f.karte;k.querySelector('span').textContent=f.text||(w=='pause'?(f.fertig?'Zuletzt: '+f.fertig:'Wartet im Pausenraum.'):'');k.querySelector('i').textContent=TUT[w];k.classList.toggle('an',w!='pause')});
 const c=wurzel.querySelector('.bchef');c.classList.toggle('an',chefA!='ruhe');c.querySelector('i').textContent=chefA=='ruhe'?'wartet':'arbeitet';c.querySelector('span').textContent=chefA=='ruhe'?'Wartet auf deinen nächsten Auftrag.':text(S.chef.text,110);
 wurzel.querySelector('.bauftrag').textContent=alt?'Gerade ist nichts zu tun':text(S.auftrag,80)||'Gerade ist nichts zu tun';wurzel.querySelector('.bzeit').textContent=Buero.fehler||(S.stand?'Letzte Meldung '+zeit(S.stand):Buero.geladen?'Noch keine Meldung':'Verbinde …');
 const log=wurzel.querySelector('.blog');log.replaceChildren(...(Array.isArray(S.log)?S.log:[]).filter(l=>l&&+l.t).slice(-12).reverse().map(l=>{const p=el('p');p.append(el('time','',new Date(l.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})),el('b','',text(l.wer,14)),' '+text(l.text,140));return p}));if(!log.children.length)log.append(el('p','','Hier steht, was fertig geworden ist.'))}
function blasen(){/* beim Chef redet immer nur einer, der ganze Text steht auf der Karte */let redet=false;for(const f of figuren){const ch=f.soll=='bericht',da=f.sitzt&&f.text&&f.soll!='pause'&&!(ch&&redet),b=f.blase;if(da&&ch)redet=true;b.hidden=!da;if(da){const t=f.text.length>42?f.text.slice(0,40).trimEnd()+'…':f.text;if(b.textContent!=t)b.textContent=t;b.style.left=f.x/B*100+'%';b.style.top=(f.y-(f.soll=='bericht'?20:47))/H*100+'%'}f.schild.style.left=f.x/B*100+'%';f.schild.style.top=(f.y+2)/H*100+'%'}}
function bauen(){wurzel=el('div','buero');const kopf=el('header');const t=el('div');t.append(el('h2','bauftrag','Büro'),el('p','bzeit','Verbinde …'));kopf.append(t);const b=el('div','braum'),c=el('canvas');c.width=B;c.height=H;c.setAttribute('role','img');c.setAttribute('aria-label','Pixel-Büro mit Arbeitsraum, Chefraum und Pausenraum');b.append(c);x=c.getContext('2d');x.imageSmoothingEnabled=false;grund=malGrund();
 for(const[n,a,y]of[['Arbeitsraum',30,98],['Chefraum',80.5,42.6],['Pausenraum',80.5,98]]){const s=el('em','raumname',n);s.style.left=a+'%';s.style.top=y+'%';b.append(s)}
 const k=el('div','bkarten'),karte=(n,f,cl)=>{const s=el('section',cl);s.style.setProperty('--f',f);const h=el('h3','',n);h.append(el('i'));s.append(h,el('span'));k.append(s);return s};karte('Claude, der Chef','#f2c14e','bchef');
 figuren=LEUTE.map((L,i)=>{const p=FREI[[2,4,5,1][i]],f={i,farben:L,platz:p,ziel:p,x:PLATZ[p].x,y:PLATZ[p].y,sitzt:true,geht:false,weg:[],soll:'pause',was:'pause',wechsel:zuf(12,40),text:''};f.karte=karte(L[0],L[1],'');f.blase=el('div','bblase');f.blase.hidden=true;f.schild=el('div','bschild',L[0]);f.schild.style.setProperty('--f',L[1]);b.append(f.schild,f.blase);return f});
 wurzel.append(kopf,b,k,el('h3','blogt','Was zuletzt passiert ist'),el('div','blog'))}
function runde(t){if(!sichtbar()){lebt=false;uhr=performance.now();return}requestAnimationFrame(runde);const dt=Math.min(.1,(t-letzt)/1000||.016);letzt=t;bewegen(dt);if((lauf+=dt)>1/24){lauf=0;malen(t/1000);blasen()}if(t>(Buero.zt||0)){Buero.zt=t+20000;uebernehmen()}}
export const Buero={darf:false,geladen:false,fehler:'',get offen(){return sichtbar()},
 // Nur der Besitzer von N bekommt den Knopf. Andere duerfen die Daten auch nicht lesen
 async los(neu){const use=n=>window.claude?.use?Promise.resolve(window.claude.use(n)).catch(()=>null):null;try{const u=await use('user');this.darf=!!(u&&await u.isOwner())&&!window.NWEB}catch{this.darf=false}if(!this.darf)return;bauen();hinsetzen();uhr=performance.now();setInterval(imHintergrund,1000);neu();const db=await use('db');if(!db){this.fehler='Keine Verbindung zum Büro';if(wurzel)uebernehmen();return}db.collection('buero').onSnapshot(s=>{const erst=!this.geladen;this.geladen=true;this.fehler='';const D={};for(const d of s.docs)D[d.id]=d.data()||{};stand={...D.stand,leute:LEUTE.map((_,i)=>D['h'+i]||{})};stand.chefT=+D.stand?.stand||0;stand.stand=Math.max(+D.stand?.stand||0,...stand.leute.map(l=>+l.t||0));if(wurzel)uebernehmen();if(erst)hinsetzen()},()=>{this.fehler='Verbindung weg. Mach N zu und wieder auf.';if(wurzel)uebernehmen()})},
 seite(){if(!wurzel)bauen();uebernehmen();if(!lebt){lebt=true;letzt=performance.now();setTimeout(()=>requestAnimationFrame(runde))}return wurzel},
 test:{figuren:()=>figuren,schritt:(s)=>{for(let i=0;i<s*20;i++)bewegen(.05);malen(s);blasen()},PLATZ}};

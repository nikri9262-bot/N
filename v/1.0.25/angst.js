// Gefangene wollen leben: sie haben Angst, betteln, handeln, weichen aus, beruhigen sich wieder
import {THREE,zufall,eins,klemm,nach} from './teile.js';import {Fest,raum} from './haus.js';import {W,ruf,sprich} from './leute.js';import {verrat,gesagt,naechste,wahr} from './verhoer.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const S={
 bitte:['Warte. Lebend nütz ich dir mehr.','Nicht schießen. Ich bin gefangen, ich kann dir nichts tun.','Nimm die Waffe runter, bitte. Wir können reden.','Denk nach: Tot kann ich dir nichts mehr verraten.','Ich hab morgen noch was vor. Und zwar leben.','Ich hab mich ergeben. Halt dich an die Regeln, ich tus auch.','Du hast schon gewonnen. Das hier musst du nicht tun.'],
 handel:['Machen wir einen Deal: Ich rede, du lässt mich gehen.','Ich weiß, von wo die Nächsten kommen. Das ist doch was wert.','Frag mich was über den nächsten Angriff. Ich antworte ehrlich.','Lass mich leben, und ihr seht mich hier nie wieder.'],
 zeuge:['Nein! Er hatte sich ergeben!','Okay. Okay. Ich mach, was ihr sagt. Bitte nicht ich.','Ich rede! Fragt mich, was ihr wollt!','Er war wehrlos! Das war nicht nötig!'],
 puh:['Danke. Das war vernünftig.','Gut. Jetzt können wir reden.','Okay. Durchatmen. Danke.','Das merk ich mir. Danke.'],
 knall:['Granate! Ich bin gefesselt, zieht mich hier weg!','Weg, weg, das geht gleich hoch!','Feuer! Holt mich hier raus!'],
 aua:['Hör auf! Ich hab mich ergeben!','Ich tu euch doch nichts mehr! Hört auf!','Aufhören! Ich sag euch doch, was ihr wollt!'],
 leise:['Was habt ihr mit mir vor?','Wenn ihr mich gut behandelt, mach ich keinen Ärger.','Ein Schluck Wasser wäre nett.','Ich sitz lieber hier als da draußen in eurem Feuer.'],
 danke:['Danke. Ich halt mein Wort, mich seht ihr nicht wieder.','Das vergess ich euch nicht. Viel Glück.','Anständig von euch. Passt auf die Fenster auf.']};
const sag=(r,art,pause=3.2)=>{if(r.tot||W.zeit<(r.angstWort||0))return false;r.angstWort=W.zeit+pause+zufall(1.5);ruf(r,eins(art=='knall'?S.knall.filter(s=>(/^Feuer/.test(s)==!W.wurf.some(g=>g.p.distanceTo(r.p)<6))&&(r.zustand=='gefesselt'||!/gefesselt|Holt/.test(s))).concat(r.zustand!='gefesselt'&&!W.wurf.some(g=>g.p.distanceTo(r.p)<6)?['Feuer! Weg hier!']:[]):S[art]),0);return true};
export const angstSagt=sag;
// Zielt gerade ein Blauer auf ihn?
function bedroht(r){const I=W.ich,P=W.partner,m=r.mitte;if(I&&!I.amboden&&!I.gefangen&&I.hand&&(I.zielt||W.zeit-(I.schoss||-9)<2.5)){/* nur anschauen ist keine Drohung, erst richtig zielen oder schiessen */const a=I.auge,x=m.clone().sub(a),d=x.length();if(d<14&&x.multiplyScalar(1/d).dot(I.blick)>Math.cos(Math.min(.35,.42/d+.02))&&Fest.sicht(a.x,a.y,a.z,m.x,m.y,m.z))return I}
 if(P&&!P.amboden&&!P.gefangen&&P.auftrag.was=='toeten'&&P.auftrag.wer==r&&P.p.distanceTo(r.p)<14)return P;return null}
export const angstWort=r=>r.angst>.75?'hat riesige Angst um sein Leben':r.angst>.4?'hat Angst':r.angst>.15?'ist nervös':'ist ruhig';
// Gibt [Tempo, Haltung] zurueck, wenn die Angst gerade bestimmt, sonst null
export function angstSchritt(r,dt){if(r.angst===undefined)r.angst=.3+(1-r.mut)*.3;
 r.angstT=(r.angstT||0)-dt;if(r.angstT<0){r.angstT=.12;const b=bedroht(r);if(b&&!r.von){r.zielT=0;if(r.angst<.55)r.angst=.55}if(!b&&r.von&&r.zielT>1.2&&r.angst>.4)r.puhT=1.3;r.von=b}
 const ruhe=.12+r.mut*.15;if(r.von){r.zielT+=dt;if(r.vertrauen)r.vertrauen=Math.max(0,r.vertrauen-dt*.03);r.angst=Math.min(1,r.angst+dt*(.32-.14*r.mut))}else r.angst=Math.max(ruhe,r.angst-dt*.035);
 if(r.puhT>0&&!r.von){r.puhT-=dt;if(r.puhT<=0)sag(r,'puh',2)}
 r.zitter=Math.max(r.zitter,r.angst>.35?(r.angst-.2)*1.15:0);
 const fest=r.zustand=='gefesselt',g=W.wurf.find(g=>g.p.distanceTo(r.p)<6),f=W.wirk.feuer.find(f=>f.p.distanceTo(r.p)<f.r+1.3),weg=g?g.p:f?f.p:null;
 if(weg){/* wer nicht gefesselt ist, springt weg. Gefesselte bleiben sitzen */r.angst=1;sag(r,'knall',4);if(fest)return[0,'kauern',true];const x=r.p.x-weg.x,z=r.p.z-weg.z,l=Math.hypot(x,z)||1,v=(r.lahm?.8:fest?1.5:2.8)*dt;Fest.lauf(r.p,x/l*v,z/l*v,r.r,1.4);return[0,fest?'kauern':'ergeben',true]}
 if(r.von&&W.zeit>(r.redetMit||0)){const w=r.von;if(r.zielT>.25)sag(r,r.zielT>5&&Math.random()<.5?'handel':'bitte');
  /* Wer lange bedroht wird, redet lieber, als zu sterben */
  if(r.zielT>4&&!gesagt(r)&&r.wollte!=naechste()){r.wollte=naechste();if(Math.random()<.75-.45*r.mut){const p=W.plan,a=Math.random()<.6?'richtung':'anzahl',s='Gut, ich rede! '+wahr(p,a);r.angstWort=0;setTimeout(()=>{if(!r.tot&&!r.raus){ruf(r,s,0);r.angstWort=W.zeit+5;verrat(r,s,[a],W.ich)}},900)}}
  r.dreh(w,dt,5);r.schaut=true;/* bleibt dabei auf seinem Platz */
  return[0,r.kriecht?null:fest?'betteln':r.angst>.8?'flehen':'ergeben',true]}
 if(fest&&!r.folgt&&!r.kriecht&&r.angst>.6)return[0,'kauern',false];if(fest&&Math.random()<dt*.02*r.angst)sag(r,'leise',9);/* Kameraden in der Naehe und keiner passt auf: um Hilfe rufen */if(fest&&!r.von&&Math.random()<dt*.5&&W.zeit>(r.hilfT||0)&&W.rote.some(x=>!x.tot&&x.zustand=='sturm'&&x.p.distanceTo(r.p)<13)&&!W.blaue().some(x=>x&&!x.amboden&&!x.gefangen&&x.p.distanceTo(r.p)<7)){r.hilfT=W.zeit+12;ruf(r,eins(['Hier drüben! Macht mich los!','Leute, ich bin gefesselt! Helft mir!','Psst! Hier! Schneidet mich los!']),0)}return null}
// ---- Was man ueber uns erzaehlt: gut behandelt oder umgebracht? Das spricht sich bei den Roten rum
export const leumund=()=>{const l=W.leumund||(W.leumund={tot:0,frei:0});return l.frei-l.tot};
export const leumundText=()=>{const l=W.leumund||{tot:0,frei:0};return l.tot||l.frei?`Man erzählt sich über die Blauen: ${l.tot?l.tot+' wehrlose Gefangene haben sie umgebracht. ':''}${l.frei?l.frei+' Gefangene haben sie freigelassen und ihr Wort gehalten.':''} Das beeinflusst, wie sehr er ihnen traut und wie viel Angst er hat.`:''};
// ---- Angst im Kampf. kA: 0 = ruhig, 1 = will nur noch weg. Gibt [Tempo, Haltung] zurueck, wenn die Angst entscheidet
const K={zuviel:['Wir verlieren hier! Die sind zu gut!','Das überleben wir nicht!','Ich will hier nicht sterben!','Wir müssen hier weg!'],allein:['Bin ich der Letzte? Verdammt.','Alle weg. Ich bin ganz allein hier!'],weg:['Ich hau ab! Das ist es nicht wert!','Rückzug! Jeder für sich!','Ich will leben! Ich bin raus!'],fall:['# ist gefallen!','Nein! # hats erwischt!','Sie haben #!']};
const kruf=(r,a,n='')=>{if(W.zeit<(W.kRuf||0))return;W.kRuf=W.zeit+3.5;ruf(r,(n=='Der Boss'?eins(K[a]).replace('haben #','haben den Boss').replace('# hats','Den Boss hats'):eins(K[a])).replace('#',n),1)};
export function kampfAngst(r,dt){if(r.sorte)return null;if(r.kA===undefined)r.kA=.1+(1-r.mut)*.22+Math.max(0,-leumund())*.03;r.kT=(r.kT||0)-dt;
 if(r.kT<0){r.kT=.4;const L=W.rote.filter(x=>x!=r&&!x.tot&&!x.raus&&x.zustand=='sturm'),nah=L.filter(x=>x.p.distanceTo(r.p)<9).length;let d=nah>1?-.018:nah?-.006:.012;if(!L.length)d+=.03;if(r.schaden>40)d+=.012;if(r.trupp&&r.trupp.chef!=r&&nah&&r.trupp.chef?.p.distanceTo(r.p)<10)d-=.01;r.kA=Math.max(.05,Math.min(1,r.kA+d));if(!L.length&&!r.kAllein){r.kAllein=1;r.kA=Math.min(1,r.kA+.2);kruf(r,'allein')}}
 r.zitter=Math.max(r.zitter,r.kA>.5?(r.kA-.3)*.9:0);if(r.kA<.78)return null;
 r.kE=(r.kE??0)-dt;if(r.kE>0)return null;r.kE=zufall(1.2,2.4);const max=Math.ceil((W.gesamt||4)*.4);if((W.aufN||0)>=max){kruf(r,'zuviel');return null}
 const b=W.blaue().filter(x=>x&&!x.amboden&&!x.gefangen).sort((a,c)=>a.p.distanceTo(r.p)-c.p.distanceTo(r.p))[0],d=b?b.p.distanceTo(r.p):99,w=Math.random(),gut=Math.max(-.25,Math.min(.25,leumund()*.06));
 if(d<16&&w<.34+gut-r.mut*.15){W.aufN=(W.aufN||0)+1;r.aufgeben();r.angst=.8;return[0,'ergeben']}kruf(r,'zuviel');return null}
// Einer von ihnen faellt: das macht den anderen Angst
export function kampfZeuge(t){for(const r of W.rote){if(r==t||r.tot||r.raus||r.zustand!='sturm'||r.p.distanceTo(t.p)>10)continue;const a=r.auge,m=t.mitte;if(!Fest.sicht(a.x,a.y,a.z,m.x,m.y+.3,m.z))continue;r.kA=Math.min(1,(r.kA??.2)+(.15+(t.trupp&&t.trupp.chef==t?.1:0)+(t.brennt>0?.08:0))*(1.35-r.mut));if(Math.random()<.35)W.spaeter.push({t:W.zeit+zufall(.2,.7),f:()=>!r.tot&&r.zustand=='sturm'&&kruf(r,'fall',t.name)})}}
// Kugeln fliegen knapp vorbei: Kopf runter
export function knapp(o,d,max){for(const r of W.rote){if(r.tot||r.raus)continue;const m=r.mitte.sub(o),t=m.dot(d);if(t<0||t>max+1)continue;const q=m.lengthSq()-t*t;if(q>1.1)continue;if(r.zustand=='sturm'){r.kA=Math.min(1,(r.kA??.2)+.03*(1.3-r.mut));r.gepresst=W.zeit+zufall(.5,1.1)}else r.angst=Math.min(1,(r.angst??.4)+.18)}}
// Ein Gefangener wurde getoetet: die anderen sehen das
export function angstZeuge(t){leumund();W.leumund.tot++;for(const r of W.rote){if(r==t||r.tot||r.raus||!['gefesselt','ergeben'].includes(r.zustand)||r.p.distanceTo(t.p)>16)continue;const a=r.auge,m=t.mitte;const s=Fest.sicht(a.x,a.y,a.z,m.x,m.y+.4,m.z);r.angst=Math.min(1,(r.angst??.4)+(s?.65:.3));r.vertrauen=Math.max(0,(r.vertrauen??.25)-.35);if(!s)continue;W.spaeter.push({t:W.zeit+zufall(.3,1.4),f:()=>sag(r,'zeuge',2)});}
}

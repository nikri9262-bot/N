// Werkzeugkasten: glatte Formen, Oberflaechen und Materialien. Alles wird hier gerechnet, es gibt keine Bilddateien
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
export const klemm=(v,a,b)=>v<a?a:v>b?b:v,misch=(a,b,t)=>a+(b-a)*t,weich=(t)=>t*t*(3-2*t),zufall=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),eins=L=>L[Math.floor(Math.random()*L.length)],nach=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const winkel=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a};
// ---- Rauschen, das sich nahtlos wiederholt
function saat(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gitter(n,s){const r=saat(s),g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=r();return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),w=(i,j)=>g[((j%n+n)%n)*n+((i%n+n)%n)];return misch(misch(w(X,Y),w(X+1,Y),a),misch(w(X,Y+1),w(X+1,Y+1),a),b)}}
export function rauschen(s,felder=8,lagen=5){const L=[];for(let i=0;i<lagen;i++)L.push(gitter(felder<<i,s+i*17));return(u,v)=>{let o=0,a=.5,q=0;for(let i=0;i<lagen;i++){const f=felder<<i;o+=L[i](u*f,v*f)*a;q+=a;a*=.5}return o/q}}
// Eine Oberflaeche: fn(u,v) gibt [r,g,b (0..1), hoehe, rauheit]. Daraus werden Farbe, Relief und Glanz
export function flaeche(n,fn,{relief=1,meter=2}={}){const F=new Uint8Array(n*n*4),N=new Uint8Array(n*n*4),R=new Uint8Array(n*n*4),H=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=fn(x/n,y/n),i=y*n+x;for(let k=0;k<3;k++)F[i*4+k]=klemm(p[k],0,1)*255;F[i*4+3]=255;H[i]=p[3];R[i*4]=255;R[i*4+1]=klemm(p[4]??.8,0,1)*255;R[i*4+2]=0;R[i*4+3]=255}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const w=(a,b)=>H[((b+n)%n)*n+(a+n)%n],i=(y*n+x)*4,dx=(w(x-1,y)-w(x+1,y))*relief*n/256,dy=(w(x,y-1)-w(x,y+1))*relief*n/256,l=Math.hypot(dx,dy,1);N[i]=(dx/l*.5+.5)*255;N[i+1]=(-dy/l*.5+.5)*255;N[i+2]=(1/l*.5+.5)*255;N[i+3]=255}
 const t=(d,s)=>{const q=new THREE.DataTexture(d,n,n);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.generateMipmaps=true;q.minFilter=THREE.LinearMipmapLinearFilter;q.magFilter=THREE.LinearFilter;q.anisotropy=8;if(s)q.colorSpace=THREE.SRGBColorSpace;q.repeat.set(1/meter,1/meter);q.needsUpdate=true;return q};
 return{map:t(F,1),normalMap:t(N),roughnessMap:t(R)}}
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const mal=(c,f)=>c.map(v=>v*f);
export const M={};
export function materialien(){const std=o=>new THREE.MeshStandardMaterial({roughness:1,...o}),k=(o,x={})=>std({...o,...x});
 {const a=rauschen(3,4,6),b=rauschen(9,64,3),c=rauschen(21,2,4);M.beton=k(flaeche(1024,(u,v)=>{const g=a(u,v),f=b(u,v),w=c(u,v),fx=Math.min(u%.5,.5-u%.5),fy=Math.min(v%.5,.5-v%.5),fuge=Math.min(fx,fy)<.0022?1:0,q=.50+(g-.5)*.15+(f-.5)*.10+(w-.5)*.10-(fuge?.22:0);return[q*1.02,q,q*.965,f*.35+g*.4-(fuge?.9:0),.86-(g-.5)*.25]},{relief:1.5,meter:8}))}
 {const a=rauschen(5,32,4),b=rauschen(6,3,4);M.putz=k(flaeche(512,(u,v)=>{const h=a(u,v),g=b(u,v),q=.93+(g-.5)*.05+(h-.5)*.05;return[q,q*.975,q*.93,h,.92]},{relief:1.6,meter:2.4}));M.putz.color.set(0xfff8ec)}
 {const a=rauschen(15,48,3);M.wand=c=>k(M.wand.t,{color:c});M.wand.t=flaeche(512,(u,v)=>{const h=a(u,v),q=.95+(h-.5)*.04;return[q,q,q,h*.5,.9]},{relief:.7,meter:1.6})}
 const holz=(s,f1,f2,bretter,meter,glanz,fugeT=.55)=>{const a=rauschen(s,4,5),b=rauschen(s+5,16,3),r=saat(s),V=[...Array(bretter*4)].map(()=>r());const A=rgb(f1),B=rgb(f2);return flaeche(1024,(u,v)=>{const i=Math.floor(v*bretter),fv=v*bretter-i,o=V[i],su=(u+o)%1,l=Math.floor(su*2),fu=su*2-l,d=V[i*2+l+bretter]||.5,y=a(u*.5+o,v*3+o*7%1),z=b(u,(v*8)%1),ring=.5+.5*Math.sin((y*9+fv*2+d*6)*6.28),t=klemm(ring*.4+z*.35+d*.35-.1,0,1),fuge=Math.min(fv,1-fv)<.018||Math.min(fu,1-fu)<.0022,q=fuge?fugeT:1;return[misch(A[0],B[0],t)*q,misch(A[1],B[1],t)*q,misch(A[2],B[2],t)*q,(fuge?0:.8)+ring*.06+z*.08,glanz+ring*.08+(fuge?.3:0)]},{relief:1.1,meter})};
 M.parkett=k(holz(31,0xb98554,0x8a5a33,8,1.6,.42));M.dielen=k(holz(41,0xc9a06d,0xa57a4a,6,1.5,.6));M.holz=k(holz(51,0x9b6b41,0x6d4524,3,1.2,.5,.8));M.holzHell=k(holz(61,0xe2c79d,0xc9a877,3,1.2,.55,.9));M.tuer=k(holz(71,0x5c3a22,0x3d2413,3,1,.45,.7));
 {const a=rauschen(81,16,4),r=saat(5),V=[...Array(400)].map(()=>r());M.dach=k(flaeche(1024,(u,v)=>{const Z=10,S=8,y=v*Z,j=Math.floor(y),fy=y-j,x=u*S+(j%2)*.5,i=Math.floor(x),fx=x-i,d=V[(j*S+((i%S)+S)%S)%400],rund=Math.sin(fx*Math.PI),h=rund*.55+(1-fy)*.6,s=(fy<.07?.45:1)*(fx<.04||fx>.96?.6:1),n=a(u,v),q=(.27+d*.07+(n-.5)*.10+rund*.05)*s;return[q*1.02,q*1.0,q*1.06,h,.72]},{relief:2.6,meter:2.4}))}
 {const a=rauschen(91,16,4),r=saat(8),V=[...Array(400)].map(()=>r());M.klinker=k(flaeche(1024,(u,v)=>{const Z=16,S=5,y=v*Z,j=Math.floor(y),fy=y-j,x=u*S+(j%2)*.5,i=Math.floor(x),fx=x-i,d=V[(j*S+((i%S)+S)%S)%400],n=a(u,v),fu=fy<.13||fx<.045;if(fu){const q=.68+(n-.5)*.15;return[q,q*.97,q*.92,0,.95]}const q=.78+d*.30+(n-.5)*.35;return[.55*q,.30*q,.23*q,.8+(n-.5)*.5,.8]},{relief:2.2,meter:1.25}))}
 const kachel=(f,n,meter,glanz,s)=>{const C=rgb(f),a=rauschen(s,8,3);return flaeche(512,(u,v)=>{const x=u*n%1,y=v*n%1,fu=Math.min(x,1-x,y,1-y)<.02,g=a(u,v);if(fu)return[.62,.62,.6,0,.9];const q=.97+(g-.5)*.08;return[C[0]*q,C[1]*q,C[2]*q,1,glanz]},{relief:1.6,meter})};
 M.kachelBad=k(kachel(0xe6f1f4,4,1.2,.16,101));M.kachelKueche=k(kachel(0xd9d4c8,2,1.2,.28,102));M.kachelBlau=k(kachel(0x4f9fc4,8,1.2,.14,103));
 {const a=rauschen(111,64,3),b=rauschen(112,8,4);const st=flaeche(512,(u,v)=>{const w=(Math.sin(u*512*.8)*.5+.5)*(Math.sin(v*512*.8)*.5+.5),q=.86+(a(u,v)-.5)*.2+w*.1+(b(u,v)-.5)*.08;return[q,q,q,w*.7+a(u,v)*.4,.95]},{relief:1.2,meter:.9});M.stoff=c=>k(st,{color:c})}
 {const a=rauschen(121,24,4);const T=(c1,c2)=>{const A=rgb(c1),B=rgb(c2);return flaeche(512,(u,v)=>{const m=Math.min(u,1-u,v,1-v),r=m<.07&&m>.035,d=Math.abs(((u*4)%1)-.5)+Math.abs(((v*4)%1)-.5)<.32&&m>.1,C=r||d?B:A,n=a(u,v),q=.85+n*.25;return[C[0]*q,C[1]*q,C[2]*q,n,1]},{relief:1.2,meter:1})};M.teppich=k(T(0x5a6f86,0xe6d9bf));M.teppich2=k(T(0x4a4a50,0x86a89c))}
 M.farbe=(c,r=.5,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 M.weiss=M.farbe(0xf4f4f0,.45);M.rahmen=M.farbe(0x3c4148,.4,.2);M.schwarz=M.farbe(0x16181b,.45);M.chrom=M.farbe(0xd7dde2,.16,1);M.stahl=M.farbe(0x9aa1a8,.32,1);M.gruen=M.farbe(0x3f7d3a,.85);M.gelb=M.farbe(0xf2b51d,.5);
 M.glas=new THREE.MeshStandardMaterial({color:0xbfe2f2,roughness:.05,metalness:.1,transparent:true,opacity:.22,depthWrite:false});M.schirm=new THREE.MeshStandardMaterial({color:0x08111c,roughness:.12,metalness:.3});M.lampe=new THREE.MeshStandardMaterial({color:0xfff1cf,emissive:0xffdf9e,emissiveIntensity:1.3,roughness:.6});
 M.blau=new THREE.MeshPhysicalMaterial({color:0x1f6dff,roughness:.42,clearcoat:.5,clearcoatRoughness:.35});return M}
// ---- Formen. Alles landet in Eimern pro Material und wird zu wenigen grossen Netzen zusammengefasst, damit es fluessig laeuft
const ohne=g=>{const q=g.index?g.toNonIndexed():g;for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);return q};
export function meterUV(g){/* Bild liegt immer im echten Massstab, egal wie gross das Teil ist */g=ohne(g);const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));if(b>=a&&b>=c){uv[i*2]=p.getX(i);uv[i*2+1]=p.getZ(i)}else if(a>=c){uv[i*2]=p.getZ(i);uv[i*2+1]=p.getY(i)}else{uv[i*2]=p.getX(i);uv[i*2+1]=p.getY(i)}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
export class Bau{constructor(){this.e=new Map()}
 dazu(g,mat,m){g=ohne(g);if(m)g.applyMatrix4(m);if(!this.e.has(mat))this.e.set(mat,[]);this.e.get(mat).push(g);return g}
 // Kasten ueber Ecken. seiten: eigenes Material je Richtung (+x,-x,+y,-y,+z,-z)
 kasten(x0,y0,z0,x1,y1,z1,mat,seiten){const g=ohne(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));if(!seiten)return this.dazu(meterUV(g),mat);const R=['x','-x','y','-y','z','-z'];for(let s=0;s<6;s++){const m=seiten[R[s]]===undefined?mat:seiten[R[s]];if(!m)continue;const q=new THREE.BufferGeometry();for(const n of['position','normal','uv']){const a=g.attributes[n],w=a.itemSize;q.setAttribute(n,new THREE.BufferAttribute(a.array.slice(s*6*w,(s+1)*6*w),w))}this.dazu(meterUV(q),m)}}
 rund(w,h,d,x,y,z,mat,r=.02,dreh){const g=new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));if(dreh)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...dreh)));g.translate(x,y,z);return this.dazu(meterUV(g),mat)}
 rohr(r0,r1,h,x,y,z,mat,dreh,n=20){const g=new THREE.CylinderGeometry(r1,r0,h,n);if(dreh)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...dreh)));g.translate(x,y,z);return this.dazu(g,mat)}
 fertig(ziel,{schatten=true,empfang=true}={}){const o=[];for(const [m,L] of this.e){const n=new THREE.Mesh(mergeGeometries(L),m);n.castShadow=schatten&&!m.transparent;n.receiveShadow=empfang;n.matrixAutoUpdate=false;ziel.add(n);o.push(n)}this.e.clear();return o}}
// Seitenansicht zu einem Koerper: Punkte [vorn, hoch], b = Breite. So entstehen die Waffen
export function profil(P,b,{fase=.0015,loch,kurve}={}){const s=new THREE.Shape();if(kurve)s.setFromPoints(new THREE.SplineCurve(P.map(p=>new THREE.Vector2(...p))).getPoints(40));else s.setFromPoints(P.map(p=>new THREE.Vector2(...p)));for(const L of loch||[]){const h=new THREE.Path();h.setFromPoints(L.map(p=>new THREE.Vector2(...p)));s.holes.push(h)}
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,b-fase*2),bevelEnabled:fase>0,bevelThickness:fase,bevelSize:fase,bevelOffset:-fase,bevelSegments:2,steps:1});g.translate(0,0,-(b-fase*2)/2);g.rotateY(Math.PI/2);return ohne(g)}
export const block=(w,h,l,r=.003)=>ohne(new RoundedBoxGeometry(w,h,l,2,Math.min(r,w/2.01,h/2.01,l/2.01)));
// Rohr nach vorn von f0 bis f1
export const lauf=(r0,r1,f0,f1,x=0,y=0,n=24)=>{const g=new THREE.CylinderGeometry(r1,r0,f1-f0,n);g.rotateX(-Math.PI/2);g.translate(x,y,-(f0+f1)/2);return ohne(g)};

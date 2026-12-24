#!/usr/bin/env node
/* Build 325: turns the delivered P-38L "Night Jackal" (supplied by the project owner) into a rig-contract aircraft.
 *
 * The delivery is a static model: gear down, no hinged control surfaces, 103 meshes. This script changes no shape. It
 *  - cuts flaps (inboard and outboard of the booms), ailerons, the elevator and both rudders out of the delivered skins along straight hinge
 *    lines, interpolating normals and UVs on the cut, and closes the cut with ribs and a round nose (no gap at any deflection);
 *  - separates each landing-gear leg into the part that swings, the two-link drag brace and what stays in the bay;
 *  - rebuilds the six bay doors as curved panels that continue the belly skin (rim points and UVs of the delivered bays), hinged on the rim,
 *    so that a closed bay is flush and an open door hangs at the delivered angle;
 *  - merges everything by material: the 26 untextured materials become one palette material (same colour, metalness, roughness);
 *  - halves the occlusion/roughness/metal maps (base colour and normal maps keep their size) and paints the new hinge gaps on the wing paint;
 *  - puts the red lamp and the upper wing star on the aeroplane's left (they were mirrored: +Z is the nose, so -X is the right-hand side);
 *  - adds muzzles, bombs and drop tanks from the two delivered store files, rig data and provenance.
 *
 * Frame: metres, X span, +Y up, +Z nose. "Left" in the rig names is the -X side, as in every other model of this game.
 * usage: node scripts/prepare-p38.cjs [output.glb]   (default assets/aircraft/p38l-night-jackal.glb; byte-identical on every run) */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),SRC=path.join(root,'assets/aircraft/source/p38l-night-jackal-v4');
const PINNED={'p38l-night-jackal-v4.glb':'021bec4835de070620f7587e7863a9485c9d67ada7e8c18ad659b707f1bf888f',
 'p38l-v3-bomben.glb':'2461017698ac2db03c5b25036787cbe71f9c6efe884f89d2de7601772b011f9d',
 'p38l-v3-zusatztanks.glb':'276eee6645c296aedaea5ab36dca04ddf0cb76ebf2323ae9f943cd929b5cbe86'};

// ---------------------------------------------------------------- reading
function load(name){
 const buf=fs.readFileSync(path.join(SRC,name)),sha=crypto.createHash('sha256').update(buf).digest('hex');
 if(sha!==PINNED[name])throw Error(name+' is not the delivered file ('+sha+')');
 const len=buf.readUInt32LE(12),j=JSON.parse(buf.slice(20,20+len)),bin=buf.slice(28+len);
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],o=(v.byteOffset||0)+(a.byteOffset||0),r=[];
  for(let k=0;k<a.count*n;k++)r.push(a.componentType===5126?bin.readFloatLE(o+k*4):a.componentType===5125?bin.readUInt32LE(o+k*4):bin.readUInt16LE(o+k*2));return r;};
 const parent=[];j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>parent[c]=i));
 const mul=(a,b)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
 const local=n=>n.matrix||[1,0,0,0,0,1,0,0,0,0,1,0,...(n.translation||[0,0,0]),1];
 const world=i=>parent[i]===undefined?local(j.nodes[i]):mul(world(parent[i]),local(j.nodes[i]));
 return {j,bin,acc,world,parent};
}
// A soup is a list of triangles; a triangle is three vertices {p,n,t} plus the material name.
function soup(g,node,rel){
 const {j,acc}=g,m=rel||g.world(node),out=[];
 const det=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]);
 for(const p of j.meshes[j.nodes[node].mesh].primitives){
  const P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),U=p.attributes.TEXCOORD_0!==undefined?acc(p.attributes.TEXCOORD_0):null;
  const I=p.indices!==undefined?acc(p.indices):P.map((_,k)=>k).slice(0,P.length/3),mat=j.materials[p.material].name;
  const vert=k=>{const [x,y,z]=P.slice(k*3,k*3+3),[a,b,c]=N.slice(k*3,k*3+3);
   return {p:[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]],
    n:unit([m[0]*a+m[4]*b+m[8]*c,m[1]*a+m[5]*b+m[9]*c,m[2]*a+m[6]*b+m[10]*c]),t:U?U.slice(k*2,k*2+2):null};};
  for(let k=0;k<I.length;k+=3){const v=[vert(I[k]),vert(I[k+1]),vert(I[k+2])];if(det<0)v.reverse();v.mat=mat;out.push(v);}
 }
 return out;
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return a.map(v=>v/l);},lerp=(a,b,t)=>a+(b-a)*t;
const mixV=(a,b,t)=>({p:a.p.map((v,i)=>lerp(v,b.p[i],t)),n:unit(a.n.map((v,i)=>lerp(v,b.n[i],t))),t:a.t?a.t.map((v,i)=>lerp(v,b.t[i],t)):null});
const area=t=>len(cross(sub(t[1].p,t[0].p),sub(t[2].p,t[0].p)))/2;

// ---------------------------------------------------------------- cutting
// Splits a soup by a plane f(p)=0. Returns [f<0 part, f>=0 part, cut segments].
function split(tris,f){
 const neg=[],pos=[],seg=[];
 for(const t of tris){
  const d=t.map(v=>{const q=f(v.p);return Math.abs(q)<1e-6?0:q;});
  if(d.every(q=>q>=0)){pos.push(t);continue;}if(d.every(q=>q<=0)){neg.push(t);continue;}
  const a=[],b=[],on=[];
  for(let i=0;i<3;i++){const v=t[i],w=t[(i+1)%3],p=d[i],q=d[(i+1)%3];
   if(p<=0)a.push(v);if(p>=0)b.push(v);if(p===0)on.push(v);
   if(p*q<0){const x=mixV(v,w,p/(p-q));a.push(x);b.push(x);on.push(x);}}
  const fan=(poly,out)=>{for(let i=1;i+1<poly.length;i++){const n=[poly[0],poly[i],poly[i+1]];n.mat=t.mat;if(area(n)>1e-9)out.push(n);}};
  fan(a,neg);fan(b,pos);if(on.length===2){on.mat=t.mat;seg.push(on);}
 }
 return [neg,pos,seg];
}
// The cut outline of a closed thin body, as an upper and a lower chain sorted along key(p); `side` tells the two skins apart (by normal).
function chains(seg,key,side){
 const up=[],lo=[];
 for(const s of seg)for(const v of s)(side(v)>0?up:lo).push({k:key(v.p),v,mat:s.mat});
 const tidy=l=>{l.sort((a,b)=>a.k-b.k);return l.filter((q,i)=>!i||q.k-l[i-1].k>1e-5);};
 return [tidy(up),tidy(lo)];
}
function at(chain,k){
 if(k<=chain[0].k)return chain[0].v;const e=chain[chain.length-1];if(k>=e.k)return e.v;
 for(let i=1;i<chain.length;i++)if(k<=chain[i].k)return mixV(chain[i-1].v,chain[i].v,(k-chain[i-1].k)/(chain[i].k-chain[i-1].k));
}
const tri=(a,b,c,mat,want)=>{const n=cross(sub(b.p,a.p),sub(c.p,a.p));const t=dot(n,want)>=0?[a,b,c]:[a,c,b];t.mat=mat;return t;};
// Flat rib between the two chains (end faces of a surface and of the slot it left in the wing).
function rib(seg,key,side,normal,mat){
 const [u,l]=chains(seg,key,side);if(u.length<2||l.length<2)return [];
 const ks=[...new Set([...u,...l].map(q=>q.k))].sort((a,b)=>a-b),out=[],flat=v=>({p:v.p,n:normal,t:v.t});
 for(let i=1;i<ks.length;i++){const a=flat(at(u,ks[i-1])),b=flat(at(u,ks[i])),c=flat(at(l,ks[i])),d=flat(at(l,ks[i-1]));
  for(const t of [tri(a,b,c,mat,normal),tri(a,c,d,mat,normal)])if(area(t)>1e-9)out.push(t);}
 return out;
}
// Half-round nose of a movable surface: a tube round the hinge line with the local half thickness as its radius, in the paint of each skin's edge.
function nose(seg,key,side,forward,steps=6){
 const [u,l]=chains(seg,key,side),ks=[...new Set([...u,...l].map(q=>q.k))].sort((a,b)=>a-b),rows=[],out=[];
 for(const k of ks){const a=at(u,k),b=at(l,k),c=scale(add(a.p,b.p),.5),r=len(sub(a.p,b.p))/2,e=unit(sub(a.p,b.p)),row=[];
  for(let i=0;i<=steps;i++){const w=Math.PI*i/steps,n=add(scale(e,Math.cos(w)),scale(forward,Math.sin(w)));row.push({p:add(c,scale(n,r)),n:unit(n),ta:a.t,tb:b.t});}
  rows.push(row);}
 for(let i=1;i<rows.length;i++)for(let s=0;s<steps;s++){
  const upper=s<steps/2,mat=(upper?u:l)[0].mat,g=v=>({p:v.p,n:v.n,t:upper?v.ta:v.tb}),a=g(rows[i-1][s]),b=g(rows[i][s]),c=g(rows[i][s+1]),d=g(rows[i-1][s+1]),want=add(a.n,c.n);
  for(const t of [tri(a,b,c,mat,want),tri(a,c,d,mat,want)])if(area(t)>1e-10)out.push(t);}
 return out;
}
/* Cuts one surface out of `body` (closed skins). hinge: z of the hinge as a function of the span station; x0..x1 the span (sorted).
 * Returns the surface (with ribs and nose), its hinge line and the remaining body (with the slot's ribs). */
function cutSurface(body,{x0,x1,hinge,ribMat}){
 const side=v=>v.n[1],byX=p=>p[0],byZ=p=>p[2];
 let [a,rest]=split(body,p=>x0-p[0]);           // a: x>x0
 let [b,rest2]=split(a,p=>p[0]-x1);              // b: x<x1
 // only the ribs behind the hinge line are needed
 const [part,front,hs]=split(b,p=>p[2]-hinge(p[0]));
 const [,,e0]=split(split(body,p=>p[2]-hinge(p[0]))[0],p=>p[0]-x0),[,,e1]=split(split(body,p=>p[2]-hinge(p[0]))[0],p=>p[0]-x1);
 const wing=[...rest,...rest2,...front,...rib(e0,byZ,side,[1,0,0],ribMat),...rib(e1,byZ,side,[-1,0,0],ribMat)];
 const surface=[...part,...rib(e0,byZ,side,[-1,0,0],ribMat),...rib(e1,byZ,side,[1,0,0],ribMat),...nose(hs,byX,side,[0,0,1])];
 const [u,l]=chains(hs,byX,side),mid=k=>scale(add(at(u,k).p,at(l,k).p),.5),p0=mid(x0),p1=mid(x1);
 return {surface,wing,p0,p1};
}

// ---------------------------------------------------------------- output scene
const nodes=[],roots={children:[]};
const node=(name,parent,extra={})=>{const n={name,children:[],tris:[],pivot:[0,0,0],...extra};(parent||roots).children.push(n);nodes.push(n);return n;};
const components=tris=>{   // connected parts of a soup (welded at 0.5 mm)
 const key=p=>p.map(v=>Math.round(v*2000)).join(),par=new Map(),find=k=>{while(par.get(k)!==k)k=par.get(k);return k;};
 for(const t of tris)for(const v of t){const k=key(v.p);if(!par.has(k))par.set(k,k);}
 for(const t of tris){const a=find(key(t[0].p));for(const v of t){const b=find(key(v.p));if(b!==a)par.set(b,a);}}
 const m=new Map();for(const t of tris){const k=find(key(t[0].p));if(!m.has(k))m.set(k,[]);m.get(k).push(t);}
 return [...m.values()].map(l=>{const lo=[9,9,9],hi=[-9,-9,-9];for(const t of l)for(const v of t)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v.p[i]);hi[i]=Math.max(hi[i],v.p[i]);}return {tris:l,lo,hi,mid:lo.map((v,i)=>(v+hi[i])/2)};});
};

const g=load('p38l-night-jackal-v4.glb'),J=g.j,S=i=>soup(g,i);
const mirrorU=tris=>{for(const t of tris)for(const v of t)v.t=[1-v.t[0],v.t[1]];return tris;};   // upper star to the aeroplane's left wing, lower star to the right one

const plane=node('P38L_Night_Jackal',null),air=node('Airframe',plane),flightFlaps=node('flightFlaps',plane),gear=node('gear',plane);

// ---- wing, tail, fins
let wing=[...mirrorU(S(40)),...mirrorU(S(41))],tail=S(42),fins=S(43);
const FLAP=-.70,AIL=.35,ELEV=.38,RUD=.38;                                            // radians: flaps 40 deg, ailerons 20, elevator and rudders 22
const wingHinge=x=>{const a=Math.abs(x);return a<2.5?lerp(-.86,-.62,(a-.42)/1.68):lerp(-.60,-.30,(a-2.95)/2.3);};   // about 80 % chord, straight inside and outside the booms
const surfaces=[['FlapInnerLeft',-2.08,-.42,'flapLeft'],['FlapInnerRight',.42,2.08,'flapRight'],['FlapLeft',-4.42,-2.95,'flapLeft'],['FlapRight',2.95,4.42,'flapRight'],['AileronLeft',-7.05,-4.44,'roll'],['AileronRight',4.44,7.05,'roll']];
const hinged=(name,parent,cut,drive,value)=>{
 const axis=unit(sub(cut.p1,cut.p0)),mid=scale(add(cut.p0,cut.p1),.5);
 return node(name,parent,{pivot:mid,tris:cut.surface,rig:Array.isArray(value)?{drive,axis,range:value}:{drive,axis,gain:value}});};
for(const [name,x0,x1,drive] of surfaces){
 const cut=cutSurface(wing,{x0,x1,hinge:wingHinge,ribMat:'wing-bot'});wing=cut.wing;
 hinged(name,drive==='roll'?plane:flightFlaps,cut,drive,drive==='roll'?(x0<0?AIL:-AIL):[0,FLAP]);
}
for(const [name,x0,x1] of [['ElevatorLeft',-2.28,0],['ElevatorRight',0,2.28]]){
 const cut=cutSurface(tail,{x0,x1,hinge:()=>-6.15,ribMat:'tail'});tail=cut.wing;hinged(name,plane,cut,'pitch',ELEV);
}
for(const [name,s] of [['RudderLeft',-1],['RudderRight',1]]){
 const hinge=-6.62,mine=fins.filter(t=>t[0].p[0]*s>0),others=fins.filter(t=>t[0].p[0]*s<=0),[part,front,hs]=split(mine,p=>p[2]-hinge);
 const surface=[...part,...nose(hs,p=>p[1],v=>v.n[0],[0,0,1])];fins=[...others,...front];
 node(name,plane,{pivot:[2.515*s,.7,hinge],tris:surface,rig:{drive:'yaw',axis:[0,1,0],gain:RUD}});
}
air.tris.push(...wing,...tail,...fins);

// ---- everything that never moves
for(const i of [1,2,3,4,5,6,7,8,9,11,12,13,14,15,39,44,45,46,47,48,49,50,52,53,54,55,56,58,59])air.tris.push(...S(i));
for(const [i,mat] of [[37,'Starboard navigation lens'],[38,'Port navigation lens']])air.tris.push(...S(i).map(t=>{t.mat=mat;return t;}));   // red on the left, green on the right

// ---- propellers (counter-rotating: the -X one turns +, the +X one - about the nose axis)
for(const [name,pivot,blades,turn] of [['PropellerLeft',16,[17,20,23],1],['PropellerRight',26,[27,30,33],-1]]){
 const w=g.world(pivot),p=node(name,plane,{pivot:w.slice(12,15),rig:{drive:'prop',axis:[0,0,1],blades:3,turn}});
 for(const b of blades)for(const c of J.nodes[b].children)p.tris.push(...S(c));
}

// ---- landing gear
const R=(p,a)=>[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];   // turn about +X
const ang=v=>Math.atan2(v[1],v[2]);                                                              // direction in the Y/Z plane; a +X turn by a lowers it by a
const KEYS=24,wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const legAmount=a=>smooth((a-.12)/.88),doorAmount=a=>smooth(a/.24);                          // doors first, then the leg; the reverse on the way up
const LEGS=[
 {name:'NoseGear',src:67,wheel:66,pivot:[0,-.40,2.84],up:1.57,A:[.095,-.37,1.52],K:[.05,-.95,2.22],B:[.01,-.97,2.75],
  leg:c=>c.mid[2]>2.5&&c.lo[2]>2.5&&c.mid[1]<-.46||c.lo[1]<-1.05&&c.lo[2]>2.6||c.hi[1]>-.32&&c.lo[1]<-1,upper:c=>c.lo[1]<-.9&&c.lo[2]<1.6,lower:c=>c.lo[1]<-.9&&c.lo[2]>2.1&&c.lo[2]<2.4},
 ...[-1,1].map(s=>({name:s<0?'GearLeft':'GearRight',src:s<0?75:83,wheel:s<0?74:82,pivot:[2.37*s,-.28,.10],up:1.72,A:[2.655*s,-.29,-1.09],K:[2.56*s,-.83,-.53],B:[2.34*s,-1.08,0],
  leg:c=>c.lo[1]<-1.05&&c.lo[2]>-.2||c.hi[1]>-.6&&c.lo[1]<-.5&&c.lo[2]>.1||c.lo[1]<-1&&c.lo[2]>0,upper:c=>c.lo[1]<-.8&&c.lo[2]<-1,lower:c=>c.lo[1]<-1&&c.lo[2]<-.4&&c.lo[2]>-.7}))];
const braces=node('GearBraces',gear);
for(const L of LEGS){
 const leg=node(L.name,gear,{pivot:L.pivot,rig:{drive:'gear',axis:[1,0,0],keys:[]}}),upper=node(L.name+'BraceUpper',braces,{pivot:L.A,rig:{drive:'gear',axis:[1,0,0],keys:[]}}),lower=node(L.name+'BraceLower',leg,{pivot:L.B,rig:{drive:'gear',axis:[1,0,0],keys:[]}});
 const count={leg:0,upper:0,lower:0,fixed:0};
 const byMat={};for(const t of S(L.src))(byMat[t.mat]=byMat[t.mat]||[]).push(t);
 for(const list of Object.values(byMat))for(const c of components(list)){const k=L.upper(c)?'upper':L.lower(c)?'lower':L.leg(c)?'leg':'fixed';count[k]++;({leg,upper,lower,fixed:air})[k].tris.push(...c.tris);}
 const wheel=S(L.wheel);leg.tris.push(...wheel.filter(t=>!/^Tire/.test(t.mat)));
 node(L.name.replace('Gear','')+'Tyre',leg,{tris:wheel.filter(t=>/^Tire/.test(t.mat)),extras:{groundWheel:true}});
 // drag brace: the leg end B swings with the leg, the knee folds up into the bay; both links keep their length at the two ends of the travel
 const L1=len(sub([0,L.K[1],L.K[2]],[0,L.A[1],L.A[2]])),L2=len(sub([0,L.K[1],L.K[2]],[0,L.B[1],L.B[2]]));
 const Bat=a=>add(L.pivot,R(sub(L.B,L.pivot),a));
 const offset=(A,B)=>{const d=len(sub([0,B[1],B[2]],[0,A[1],A[2]])),along=(L1*L1-L2*L2+d*d)/(2*d);return {along:along/d,h:Math.sqrt(Math.max(0,L1*L1-along*along))};};
 const down=offset(L.A,L.B),up=offset(L.A,Bat(L.up)),rest1=ang(sub(L.K,L.A)),rest2=ang(sub(L.K,L.B));
 for(let i=0;i<=KEYS;i++){const a=i/KEYS,t=legAmount(a),legTurn=L.up*(1-t),B=Bat(legTurn),A=L.A,d=sub([0,B[1],B[2]],[0,A[1],A[2]]),l=len(d),e=unit(d),n=[0,e[2],-e[1]];   // n: upwards for a line that runs forward
  const k=add([0,A[1],A[2]],add(scale(d,lerp(up.along,down.along,t)),scale(n,lerp(up.h,-down.h,t))));
  leg.rig.keys.push(legTurn);upper.rig.keys.push(wrap(rest1-ang(sub(k,[0,A[1],A[2]]))));lower.rig.keys.push(wrap(rest2-ang(sub(k,[0,B[1],B[2]])))-legTurn);}
 for(const n of [leg,upper,lower]){let last=0;n.rig.keys=n.rig.keys.reverse().map(v=>{while(v-last>Math.PI)v-=2*Math.PI;while(v-last<-Math.PI)v+=2*Math.PI;last=v;return +v.toFixed(5);}).reverse();}
 if(count.upper!==1||count.lower!==1||count.leg<5)throw Error(L.name+' parts not recognised '+JSON.stringify(count));
 L.count=count;
}

// ---- bay doors: curved panels that continue the skin, half the opening each
const BAYS=[{name:'Nose',cx:0,recess:61,skin:'pod',w:.206,ends:[1.15,3.13],belly:[.055,.055],v:z=>lerp(.548,.206,(z-1.15)/1.98),uw:.077,uEnd:null,open:1.43},
 ...[-1,1].map(s=>({name:s<0?'Left':'Right',cx:2.515*s,recess:s<0?69:77,skin:'boom',w:.274,ends:[-1.40,.51],belly:[.17,.104],v:z=>lerp(.419,.226,(z+1.40)/1.91),open:1.47}))];
const doors=node('GearDoors',plane);
for(const b of BAYS){
 const rim=S(b.recess).filter(t=>/sides/.test(t.mat)).flatMap(t=>t.map(v=>v.p)),top=Math.max(...rim.map(p=>p[1]));
 const edge=rim.filter(p=>p[1]<top-.02).map(p=>[Math.abs(p[0]-b.cx),p[1],p[2]]);
 // opening half width and rim height along Z, from the delivered rim (both sides averaged by the sort)
 const outline=[...edge].filter(p=>p[0]>.1).sort((p,q)=>p[2]-q[2]);
 const track=(z,i)=>{let lo=null,hi=null;for(const p of outline){if(p[2]<=z+1e-4&&(!lo||p[2]>lo[2]||p[2]===lo[2]&&p[0]>lo[0]))lo=p;if(p[2]>=z-1e-4&&(!hi||p[2]<hi[2]||p[2]===hi[2]&&p[0]>hi[0]))hi=p;}
  if(!lo)return hi[i];if(!hi)return lo[i];return hi[2]-lo[2]<1e-6?lo[i]:lerp(lo[i],hi[i],(z-lo[2])/(hi[2]-lo[2]));};
 const full=outline.filter(p=>Math.abs(p[0]-b.w)<.006),rimY=z=>{const q=full;if(z<=q[0][2])return q[0][1]+(z-q[0][2])*(q[2][1]-q[0][1])/((q[2][2]-q[0][2])||1)*0;if(z>=q[q.length-1][2]){const e=q[q.length-1];return e[1];}for(let i=1;i<q.length;i++)if(z<=q[i][2])return q[i][2]-q[i-1][2]<1e-6?q[i][1]:lerp(q[i-1][1],q[i][1],(z-q[i-1][2])/(q[i][2]-q[i-1][2]));};
 const ends=b.ends.map(z=>{const c=edge.filter(p=>Math.abs(p[2]-z)<.004).sort((p,q)=>p[0]-q[0])[0];return c[1];});   // belly line at both ends of the opening
 const skinUV=S(b.skin==='pod'?1:39).filter(t=>t.mat===b.skin);
 const uvAt=(x,z)=>{   // u of the rim, read from the skin vertex next to it
  let best=null,bd=9;for(const t of skinUV)for(const v of t){if(v.n[1]>-.05)continue;const d=Math.hypot(v.p[0]-x,(v.p[2]-z));if(d<bd){bd=d;best=v;}}return best.t;};
 const stations=[...new Set([b.ends[0],...full.map(p=>p[2]),...outline.map(p=>p[2]),b.ends[1]].map(z=>+z.toFixed(3)))].sort((p,q)=>p-q).filter((z,i,l)=>!i||z-l[i-1]>.03||z===b.ends[1]);
 const T=z=>(z-b.ends[0])/(b.ends[1]-b.ends[0]),ACROSS=5;
 const section=(z)=>{const w=Math.max(.02,track(z,0)),r=track(z,1),t=T(z),raw=rimY(z)-lerp(b.belly[0],b.belly[1],t);
  // the belly line: the rim height minus the skin's crown, corrected to hit the delivered skin at both ends of the opening
  const fix=lerp(ends[0]-(rimY(b.ends[0])-b.belly[0]),ends[1]-(rimY(b.ends[1])-b.belly[1]),t),c=raw+fix,crown=r-c;
  return {w,c,y:x=>c+crown*(x/w)*(x/w),slope:x=>2*crown*x/(w*w)};};
 for(const s of [-1,1]){
  const h0=section(stations[2]),h1=section(stations[stations.length-3]),hz0=stations[2],hz1=stations[stations.length-3];
  const P0=[b.cx+s*h0.w,h0.y(h0.w),hz0],P1=[b.cx+s*h1.w,h1.y(h1.w),hz1],axis=unit(sub(P1,P0));   // chord of the straight part of the rim
  const skin=[],liner=[],grid=stations.map(z=>{const q=section(z),uv0=[.5,b.v(z)],uvR=uvAt(b.cx+s*q.w,z);
   return Array.from({length:ACROSS+1},(_,i)=>{const f=i/ACROSS,x=q.w*f,p=[b.cx+s*x,q.y(x),z],n=unit([s*q.slope(x),-1,0]);
    return {skin:{p,n,t:[lerp(uv0[0],uvR[0],f),lerp(uv0[1],uvR[1],f)]},in:{p:add(p,scale(n,-.018)),n:scale(n,-1),t:[.02+.96*f,.02+.86*T(z)]}};});});
  for(let i=1;i<grid.length;i++)for(let k=1;k<=ACROSS;k++){const a=grid[i-1][k-1],e=grid[i-1][k],c=grid[i][k],d=grid[i][k-1];
   for(const [list,key,mat] of [[skin,'skin',b.skin],[liner,'in','Pressed alloy | door liner']]){const want=a[key].n;list.push(tri(a[key],e[key],c[key],mat,want),tri(a[key],c[key],d[key],mat,want));}}
  const rimStrip=(a,c,want)=>{const f=v=>({p:v.p,n:want,t:v.t});const q=[f({...a.skin,t:a.in.t}),f({...c.skin,t:c.in.t}),f(c.in),f(a.in)];for(const t of [tri(q[0],q[1],q[2],'Pressed alloy | door liner',want),tri(q[0],q[2],q[3],'Pressed alloy | door liner',want)])if(area(t)>1e-9)liner.push(t);};
  for(let i=1;i<grid.length;i++)rimStrip(grid[i-1][0],grid[i][0],[-s,0,0]);
  for(let k=1;k<=ACROSS;k++){rimStrip(grid[0][k-1],grid[0][k],[0,0,-1]);rimStrip(grid[grid.length-1][k-1],grid[grid.length-1][k],[0,0,1]);}
  const keys=[];for(let i=0;i<=KEYS;i++)keys.push(+(b.open*doorAmount(i/KEYS)*s).toFixed(5));
  node(b.name+(b.name==='Nose'?'Door'+(s<0?'Left':'Right'):'Door'+(s*b.cx<0?'Inner':'Outer')),doors,{pivot:P0,tris:[...skin,...liner],rig:{drive:'gear',axis,keys}});
 }
 air.tris.push(...S(b.recess));
}

// ---- guns and stores
[52,53,54,55,56].forEach((i,k)=>{const z=Math.max(...S(i).flatMap(t=>t.map(v=>v.p[2]))),p=g.world(i).slice(12,15);node(k<4?'MuzzleMG'+(k+1):'MuzzleCannon',plane,{pivot:[p[0],p[1],z]});});
const stores=node('Stores',plane);
for(const [file,name] of [['p38l-v3-bomben.glb','Bomb'],['p38l-v3-zusatztanks.glb','Tank']]){const f=load(file);
 [1,2].forEach((i,k)=>{const n=node(name+(k?'Right':'Left'),stores,{pivot:f.world(i).slice(12,15)});n.tris=soup(f,i);if(name==='Bomb')f.j.materials.forEach(m=>{});n.src=f;});}

// ---------------------------------------------------------------- materials
const TEXTURED=['pod','black','boom','wing-top','wing-bot','tail','rudder','frame','Oxidized alloy and primer | sides','Shadowed well roof','Pressed alloy | door liner'],GLASS=['Flat windscreen','Slightly smoked cockpit glazing'];
const flat=new Map(),remember=m=>{if(!TEXTURED.includes(m.name)&&!GLASS.includes(m.name)&&!flat.has(m.name))flat.set(m.name,m);};
J.materials.forEach(remember);for(const n of stores.children)n.src.j.materials.forEach(remember);
const CELLS=8,CELL=8,names=[...flat.keys()],cell=new Map(names.map((n,i)=>[n,[(i%CELLS+.5)/CELLS,(Math.floor(i/CELLS)+.5)/CELLS]]));
const srgb=c=>Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055));
function palette(kind){const c=createCanvas(CELLS*CELL,CELLS*CELL),x=c.getContext('2d');x.fillStyle=kind==='color'?'#000':'rgb(255,255,0)';x.fillRect(0,0,c.width,c.height);
 names.forEach((n,i)=>{const p=flat.get(n).pbrMetallicRoughness,q=p.baseColorFactor;
  x.fillStyle=kind==='color'?`rgb(${srgb(q[0])},${srgb(q[1])},${srgb(q[2])})`:`rgb(255,${Math.round((p.roughnessFactor??1)*255)},${Math.round((p.metallicFactor??1)*255)})`;x.fillRect(i%CELLS*CELL,Math.floor(i/CELLS)*CELL,CELL,CELL);});
 return c.toBuffer('image/png');}
for(const n of nodes){const extra=[];
 for(const t of n.tris)if(flat.has(t.mat)){const uv=cell.get(t.mat);if(flat.get(t.mat).doubleSided){const back=[t[2],t[1],t[0]].map(v=>({p:v.p,n:scale(v.n,-1),t:uv}));back.mat='Palette';extra.push(back);}
  for(let i=0;i<3;i++)t[i]={...t[i],t:uv};t.mat='Palette';}
 n.tris.push(...extra);}

async function images(){
 const raw=i=>{const v=J.bufferViews[J.images[i].bufferView];return g.bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
 const list=[],put=(bytes,name)=>{list.push({name,mimeType:bytes[0]===0x89?'image/png':'image/jpeg',bytes});return list.length-1;};
 const half=async i=>{const im=await loadImage(raw(i)),w=im.width,h=im.height,c=createCanvas(w,h),x=c.getContext('2d');x.drawImage(im,0,0);const s=x.getImageData(0,0,w,h).data,o=createCanvas(w/2,h/2),y=o.getContext('2d'),d=y.createImageData(w/2,h/2);
  for(let r=0;r<h/2;r++)for(let q=0;q<w/2;q++)for(let k=0;k<4;k++){const a=(r*2*w+q*2)*4+k;d.data[(r*w/2+q)*4+k]=Math.round((s[a]+s[a+4]+s[a+w*4]+s[a+w*4+4])/4);}
  y.putImageData(d,0,0);return o.toBuffer('image/png');};
 const seams=async i=>{   // the new hinge gaps and rib gaps, drawn like the delivered panel lines (dark groove, light lower edge)
  const im=await loadImage(raw(i)),c=createCanvas(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);
  const U=X=>(1-(.5+X*.0631))*im.width,V=Z=>(1.352-Z)/2.885*im.height;   // the wing's planar mapping (u mirrored above)
  const line=(a,b)=>{for(const [dy,col,w] of [[1.6,'rgba(150,150,120,.35)',1],[0,'rgba(12,13,10,.75)',2.2]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(U(a[0]),V(a[1])+dy);x.lineTo(U(b[0]),V(b[1])+dy);x.stroke();}};
  for(const [,x0,x1] of surfaces){line([x0,wingHinge(x0)],[x1,wingHinge(x1)]);for(const e of [x0,x1])line([e,wingHinge(e)],[e,wingHinge(e)-.6]);}
  return c.toBuffer('image/png');};
 const out={};
 for(const m of J.materials.filter(m=>TEXTURED.includes(m.name))){const p=m.pbrMetallicRoughness,tex=t=>J.textures[t.index].source,e=out[m.name]={def:m};
  const base=tex(p.baseColorTexture);e.base=put(/^wing/.test(m.name)?await seams(base):raw(base),m.name+' base colour');
  if(m.normalTexture)e.normal=put(raw(tex(m.normalTexture)),m.name+' normal');
  const o=tex(p.metallicRoughnessTexture),big=['pod','boom','wing-top','wing-bot','tail','rudder'].includes(m.name);e.orm=put(big?await half(o):raw(o),m.name+' occlusion roughness metal');}
 out.Palette={base:put(palette('color'),'Palette base colour'),orm:put(palette('orm'),'Palette roughness metal'),palette:true};
 return {list,out};
}

// ---------------------------------------------------------------- writing
(async()=>{
 const {list,out:mats}=await images(),bin=[],views=[],accessors=[],meshes=[],materials=[],textures=[],matIndex={};let size=0;
 const view=(buf,target)=>{const pad=(4-size%4)%4;if(pad){bin.push(Buffer.alloc(pad));size+=pad;}bin.push(buf);views.push({buffer:0,byteOffset:size,byteLength:buf.length,...(target?{target}:{})});size+=buf.length;return views.length-1;};
 const imgs=list.map(i=>({name:i.name,mimeType:i.mimeType,bufferView:view(i.bytes)}));
 const tex=(i,sampler)=>{textures.push({source:i,sampler});return textures.length-1;};
 const material=name=>{if(matIndex[name]!==undefined)return matIndex[name];let m;
  if(GLASS.includes(name))m=JSON.parse(JSON.stringify(J.materials.find(q=>q.name===name)));
  else{const e=mats[name],s=e.palette?1:0,o=tex(e.orm,s);m={name:name.replace(/ \| /g,', '),pbrMetallicRoughness:{baseColorTexture:{index:tex(e.base,s)},metallicRoughnessTexture:{index:o},metallicFactor:1,roughnessFactor:1}};
   if(e.normal!==undefined)m.normalTexture={index:tex(e.normal,s),scale:e.def.normalTexture.scale};if(e.def?.occlusionTexture)m.occlusionTexture={index:o,strength:e.def.occlusionTexture.strength};}
  materials.push(m);return matIndex[name]=materials.length-1;};
 const f32=a=>{const b=Buffer.alloc(a.length*4);a.forEach((v,i)=>b.writeFloatLE(v,i*4));return b;};
 const mesh=n=>{   // one primitive per material, vertices welded exactly
  const groups=new Map();for(const t of n.tris){if(!groups.has(t.mat))groups.set(t.mat,[]);groups.get(t.mat).push(t);}
  const primitives=[...groups].map(([mat,tris])=>{const map=new Map(),P=[],N=[],U=[],I=[];
   for(const t of tris)for(const v of t){const p=sub(v.p,n.origin).map(Math.fround),q=unit(v.n).map(Math.fround),u=(v.t||[0,0]).map(Math.fround),k=[...p,...q,...u].map(x=>x.toFixed(6)).join();
    let i=map.get(k);if(i===undefined){i=P.length/3;map.set(k,i);P.push(...p);N.push(...q);U.push(...u);}I.push(i);}
   const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];P.forEach((v,i)=>{lo[i%3]=Math.min(lo[i%3],v);hi[i%3]=Math.max(hi[i%3],v);});
   const a=(buf,type,count,extra={})=>{accessors.push({bufferView:view(buf,34962),componentType:5126,count,type,...extra});return accessors.length-1;};
   const attributes={POSITION:a(f32(P),'VEC3',P.length/3,{min:lo,max:hi}),NORMAL:a(f32(N),'VEC3',N.length/3)};if(!GLASS.includes(mat))attributes.TEXCOORD_0=a(f32(U),'VEC2',U.length/2);
   const wide=P.length/3>65535,ib=Buffer.alloc(I.length*(wide?4:2));I.forEach((v,i)=>wide?ib.writeUInt32LE(v,i*4):ib.writeUInt16LE(v,i*2));
   accessors.push({bufferView:view(ib,34963),componentType:wide?5125:5123,count:I.length,type:'SCALAR'});
   return {attributes,indices:accessors.length-1,material:material(mat)};});
  meshes.push({name:n.name,primitives});return meshes.length-1;};
 const outNodes=[];
 const emit=(n,parentOrigin)=>{n.origin=n.pivot;if(n.pivot.every(v=>v===0))n.origin=[0,0,0];const i=outNodes.length,o={name:n.name};outNodes.push(o);
  const t=sub(n.group?parentOrigin:n.origin,parentOrigin);if(t.some(v=>Math.abs(v)>1e-9))o.translation=t.map(v=>+v.toFixed(6));
  if(n.tris.length)o.mesh=mesh(n);const extras={...(n.extras||{}),...(n.rig?{rig:n.rig}:{})};if(Object.keys(extras).length)o.extras=extras;
  if(n.children.length)o.children=n.children.map(c=>emit(c,n.origin));return i;};
 // a tyre without a pivot of its own sits in its leg's frame; the same for the plain groups
 for(const n of nodes)for(const c of n.children)if(c.pivot.every(v=>v===0)&&c!==air)c.pivot=n.pivot;
 emit(plane,[0,0,0]);
 outNodes[0].extras={rigContract:1,class:'twin-boom-fighter',nativeAircraft:'p38l-night-jackal-v4',kind:'p38',title:'Lockheed P-38L-5-LO Lightning "Night Jackal"',
  author:'Supplied by the project owner; cut and rigged for the game by scripts/prepare-p38.cjs',license:'project-own (commissioned model and paint; fictional markings)',
  source:'assets/aircraft/source/p38l-night-jackal-v4/p38l-night-jackal-v4.glb',provenance:'Delivered by the owner on 2026-12-24 as p38l-night-jackal-v4.zip with its two store files. No third-party model or texture is declared in the delivery.',
  sourceSha256:PINNED['p38l-night-jackal-v4.glb'],
  references:[{title:'P-38L Night Jackal v4 delivery (GLB, store files, import notes, validation report)',file:'p38l-night-jackal-v4.zip',license:'project-own',role:'model, paint and stores'},
   {title:'Lockheed P-38L Lightning, National Museum of the United States Air Force fact sheet',url:'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196280/lockheed-p-38l-lightning/',license:'US government text',role:'span, armament, engines'}],
  dimensions:{span:15.85,length:11.69,height:3.77}};
 const json={asset:{version:'2.0',generator:'scripts/prepare-p38.cjs',extras:{sourceSha256:PINNED['p38l-night-jackal-v4.glb']}},scene:0,scenes:[{name:'P-38L',nodes:[0]}],nodes:outNodes,meshes,materials,textures,images:imgs,
  samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071},{magFilter:9728,minFilter:9728,wrapS:33071,wrapT:33071}],accessors,bufferViews:views,buffers:[{byteLength:size}]};
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,0x20)]);let body=Buffer.concat(bin);body=Buffer.concat([body,Buffer.alloc((4-body.length%4)%4)]);json.buffers[0].byteLength=size;
 const head=Buffer.alloc(20),bh=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(20+text.length+8+body.length,8);head.writeUInt32LE(text.length,12);head.write('JSON',16);bh.writeUInt32LE(body.length,0);bh.write('BIN\0',4);
 const file=process.argv[2]||path.join(root,'assets/aircraft/p38l-night-jackal.glb'),glb=Buffer.concat([head,text,bh,body]);fs.writeFileSync(file,glb);
 console.log(path.basename(file),(glb.length/1048576).toFixed(2)+' MB',crypto.createHash('sha256').update(glb).digest('hex').slice(0,16),'triangles',accessors.filter(a=>a.type==='SCALAR').reduce((s,a)=>s+a.count/3,0),'meshes',meshes.length,'primitives',meshes.reduce((s,m)=>s+m.primitives.length,0),'materials',materials.length,'images',imgs.length,JSON.stringify(LEGS.map(l=>l.count)));
})();

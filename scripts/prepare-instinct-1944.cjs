#!/usr/bin/env node
/* Build 326: turns the four aircraft built by Instinct for the project owner (Aichi D3A2 Val, Nakajima B5N2 Kate, Supermarine Spitfire Mk IXc,
 * Yokosuka Ohka Model 11) into game models. No delivered surface changes its shape. The script
 *  - turns the Kate and the Spitfire round (delivered nose on -Z, the game flies nose +Z);
 *  - names the hinged parts after the rig contract ("Left" is the -X side, as in every model of this game) and stores axis and travel with them;
 *  - gives every tyre its own node, so that the ground contact works on the real wheels;
 *  - merges the rest by material: untextured materials become one palette material (same colour, metalness, roughness);
 *  - halves the 2048 px roughness maps (base colour and normal maps keep their size);
 *  - adds what the deliveries do not have and the game needs: rear guns and arrester hooks (Val: the delivered hook silhouette is hinged), muzzle
 *    markers, the delivered stores as nodes the game shows or hides, and two beer kegs on wing racks for the Spitfire's "Modification XXX" flight.
 * usage: node scripts/prepare-instinct-1944.cjs [output directory]   (default assets/aircraft; byte-identical on every run) */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),SRC=path.join(root,'assets/aircraft/source/instinct-1944');
const PINNED={'B5N2_250kg_Visual.glb':'9a493cc96a33286a061c4a08c52dc2d02e6354686a950836197d2e61ba715e97','B5N2_Kate.glb':'5e6a204b29ba221cab67e08ea0bd0dead2b0376e184168c6aa3d4c4be5da4c65',
 'B5N2_Type91_Visual.glb':'478c7edf33719f3febb6f94a0403dea4959b363610b5118280249bad21e13714','D3A2_Val_250kg_Center.glb':'02efc3db0ac4803544dd8f74cd6d04370b3198b0a1107d5bfcb61550a6058a6c',
 'D3A2_Val_60kg_Port.glb':'4479b44cecacdb9a1bc8b848440fcdb0a760a03bd5e0e667979f58ee46a67a47','D3A2_Val_60kg_Starboard.glb':'1ccfbbb15e9299602674a3990aea3755ce5492040250f13127c1f70df857254d',
 'D3A2_Val_Base.glb':'f3b3efbc7290ef26fc6e6f14cc65702d66ee159ad612cd9037d5ea51103a5543','Spitfire_MkIXc.glb':'b935b67a7c06c25d2d99dfc688d5b33ddb0242e6968dfccd3180c000ea9b9cd7',
 'ohka_model11.glb':'c2d2b969f52679335e73d3831b17fe53f64fcaa9b640cba97660b85de6457e17'};
const RAD=Math.PI/180;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};

// ---------------------------------------------------------------- reading
// The deliveries use translations only; `turn` = 180 degrees about Y (a rotation, so winding and normals stay valid).
function load(name,turn){
 const buf=fs.readFileSync(path.join(SRC,name)),sha=crypto.createHash('sha256').update(buf).digest('hex');
 if(sha!==PINNED[name])throw Error(name+' is not the delivered file ('+sha+')');
 const len=buf.readUInt32LE(12),j=JSON.parse(buf.slice(20,20+len)),bin=buf.slice(28+len),t=v=>turn?[-v[0],v[1],-v[2]]:v.slice();
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],s={5126:4,5125:4,5123:2,5121:1}[a.componentType],st=v.byteStride||n*s,o=(v.byteOffset||0)+(a.byteOffset||0),r=[];
  for(let k=0;k<a.count;k++)for(let c=0;c<n;c++){const p=o+k*st+c*s;r.push(s===1?bin[p]:s===2?bin.readUInt16LE(p):a.componentType===5126?bin.readFloatLE(p):bin.readUInt32LE(p));}return r;};
 const parent=[];j.nodes.forEach((n,i)=>{if(n.rotation||n.scale||n.matrix)throw Error('unexpected transform in '+name);(n.children||[]).forEach(c=>parent[c]=i);});
 const at=i=>{let p=[0,0,0];for(let k=i;k!==undefined;k=parent[k])p=p.map((v,c)=>v+(j.nodes[k].translation||[0,0,0])[c]);return p;};
 const id=n=>{const hits=j.nodes.map((q,i)=>i).filter(i=>j.nodes[i].name===n);if(hits.length<1)throw Error('no node '+n);return hits[0];};
 const under=i=>[i,...(j.nodes[i].children||[]).flatMap(under)];
 // all triangles of a node (and its subtree) in the model frame: three vertices {p,n,t} plus the material name
 const soup=(node,deep=true)=>(deep?under(typeof node==='string'?id(node):node):[id(node)]).flatMap(i=>{const o=at(i),out=[];if(j.nodes[i].mesh===undefined)return out;
  for(const p of j.meshes[j.nodes[i].mesh].primitives){const P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),U=p.attributes.TEXCOORD_0!==undefined?acc(p.attributes.TEXCOORD_0):null,I=p.indices!==undefined?acc(p.indices):Array.from({length:P.length/3},(_,k)=>k);
   const vert=k=>({p:t([P[k*3]+o[0],P[k*3+1]+o[1],P[k*3+2]+o[2]]),n:t(N.slice(k*3,k*3+3)),t:U?U.slice(k*2,k*2+2):null});
   for(let k=0;k<I.length;k+=3){const v=[vert(I[k]),vert(I[k+1]),vert(I[k+2])];v.mat=j.materials[p.material].name;out.push(v);}}
  return out;});
 return {name,j,bin,soup,pivot:n=>t(at(id(n))),axis:n=>{const e=j.nodes[id(n)].extras;return t(e.rotationAxis||e.rotationAxisLocal||e.axis);},has:n=>j.nodes.some(q=>q.name===n)};
}
const centre=t=>[0,1,2].map(k=>(t[0].p[k]+t[1].p[k]+t[2].p[k])/3);

// ---------------------------------------------------------------- simple solids for the added parts (flat-coloured palette materials)
function quad(out,mat,a,b,c,d,want){let n=unit(cross(sub(b,a),sub(c,a)));if(dot(n,want)<0){[b,d]=[d,b];n=scale(n,-1);}
 for(const t of [[a,b,c],[a,c,d]]){const v=t.map(p=>({p,n,t:null}));v.mat=mat;out.push(v);}}
function box(mat,lo,hi){const out=[],c=(x,y,z)=>[x?hi[0]:lo[0],y?hi[1]:lo[1],z?hi[2]:lo[2]];
 quad(out,mat,c(0,0,0),c(0,1,0),c(0,1,1),c(0,0,1),[-1,0,0]);quad(out,mat,c(1,0,0),c(1,1,0),c(1,1,1),c(1,0,1),[1,0,0]);quad(out,mat,c(0,0,0),c(1,0,0),c(1,0,1),c(0,0,1),[0,-1,0]);
 quad(out,mat,c(0,1,0),c(1,1,0),c(1,1,1),c(0,1,1),[0,1,0]);quad(out,mat,c(0,0,0),c(1,0,0),c(1,1,0),c(0,1,0),[0,0,-1]);quad(out,mat,c(0,0,1),c(1,0,1),c(1,1,1),c(0,1,1),[0,0,1]);return out;}
// a body of revolution along Z: profile [[z,r],...] with rising z; mats(z) names the material of a section
function lathe(profile,mats,cx=0,cy=0,seg=14){const out=[],ring=(z,r)=>Array.from({length:seg},(_,i)=>{const a=i/seg*2*Math.PI;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r,z];});
 for(let k=0;k<profile.length-1;k++){const [z0,r0]=profile[k],[z1,r1]=profile[k+1],A=ring(z0,r0),B=ring(z1,r1),l=Math.hypot(z1-z0,r1-r0)||1,nr=(z1-z0)/l,nz=(r0-r1)/l,mat=typeof mats==='string'?mats:mats(k);
  for(let i=0;i<seg;i++){const h=(i+1)%seg,N=q=>{const a=q/seg*2*Math.PI;return [Math.cos(a)*nr,Math.sin(a)*nr,nz];};
   const V=[[A[i],N(i)],[A[h],N(i+1)],[B[h],N(i+1)],[B[i],N(i)]].map(([p,n])=>({p,n,t:null}));
   for(const f of [[0,1,2],[0,2,3]]){const t=f.map(q=>V[q]);if(Math.hypot(...cross(sub(t[1].p,t[0].p),sub(t[2].p,t[0].p)))<1e-12)continue;
    if(dot(cross(sub(t[1].p,t[0].p),sub(t[2].p,t[0].p)),t[0].n)<0)t.reverse();t.mat=mat;out.push(t);}}}
 return out;}
const tilt=(tris,pivot,deg)=>{const c=Math.cos(deg*RAD),s=Math.sin(deg*RAD),r=v=>[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c];return tris.map(t=>{const o=t.map(v=>{const p=r(sub(v.p,pivot));return {p:p.map((x,k)=>x+pivot[k]),n:r(v.n),t:v.t};});o.mat=t.mat;return o;});};
const EXTRA={   // colours of the added parts, linear like glTF factors
 'Gun steel':[[.030,.032,.034],.75,.42],'Hook steel':[[.20,.20,.19],.7,.5],'Beer keg oak':[[.235,.115,.045],0,.72],'Beer keg end':[[.155,.075,.030],0,.8],'Keg hoop':[[.11,.11,.115],.8,.45],'Rack grey':[[.202,.258,.283],.24,.64],'Brake red':[[.46,.045,.03],0,.7]};
// Build 329: the delivered dive-brake slats (.44 m deep) hang behind the wing for a pilot looking from behind. Drawn 1.8 x deeper and 1.2 x wider about their hinge
// (C, a game decision), and the side that lies against the wing until they open is red, as on the Dauntless.
const brakeSlat=(tris,pivot)=>tris.map(t=>{const o=t.map(v=>({p:[pivot[0]+(v.p[0]-pivot[0])*1.2,v.p[1],pivot[2]+(v.p[2]-pivot[2])*1.8],n:v.n,t:v.t}));const up=o[0].n[1]>.8;o.mat=up?'Brake red':t.mat;if(up)o.forEach(v=>v.t=null);return o;});
// a drum-fed 7.7 mm flexible gun on its mount, barrel towards the tail
const rearGun=p=>[...lathe([[p[2]-.84,.012],[p[2]-.80,.018],[p[2]-.30,.018],[p[2]-.30,.030],[p[2]-.02,.030]].sort((a,b)=>a[0]-b[0]),'Gun steel',p[0],p[1],8),...box('Gun steel',[p[0]-.03,p[1]-.05,p[2]-.03],[p[0]+.03,p[1]+.035,p[2]+.30]),
 ...lathe([[0,0],[0,.1],[.05,.1],[.05,0]],'Gun steel',0,0,12).map(t=>{const o=t.map(v=>({p:[p[0]+v.p[0],p[1]+.035+v.p[2],p[2]+.12+v.p[1]],n:[v.n[0],v.n[2],v.n[1]],t:null})).reverse();o.mat=t.mat;return o;})];

// ---------------------------------------------------------------- the four aircraft
function tree(rootName){
 const nodes=[],node=(name,parent,o={})=>{const n={name,parent,pivot:o.pivot||(parent&&o.inherit?parent.pivot:[0,0,0]),tris:o.tris||[],rig:o.rig,extras:o.extras,children:[]};nodes.push(n);if(parent)parent.children.push(n);return n;};
 return {nodes,node,plane:node(rootName)};
}
// axis pointing to +X (elevators, flaps, ailerons): a positive turn lifts the trailing edge. fin: axis up.
const lift=a=>{a=unit(a);return a[0]<0?scale(a,-1):a;};
function surfaces(T,g,map){   // map: delivered name -> [contract name, drive, degrees]
 const flaps=T.node('flightFlaps',T.plane);
 for(const [from,to,drive,deg] of map){const a=drive==='yaw'?(x=>x[1]<0?scale(x,-1):x)(unit(g.axis(from))):lift(g.axis(from)),flap=/^flap/.test(drive);
  T.node(to,flap?flaps:T.plane,{pivot:g.pivot(from),tris:drive==='brake'?brakeSlat(g.soup(from),g.pivot(from)):g.soup(from),rig:flap||drive==='brake'?{drive,axis:a,range:[0,deg*RAD]}:{drive,axis:a,gain:deg*RAD}});}
}
function propeller(T,g,blades){T.node('Propeller',T.plane,{pivot:g.pivot('Propeller'),tris:g.soup('Propeller'),rig:{drive:'prop',axis:[0,0,1],blades}});}
function leg(T,gear,name,tris,pivot,rig,isTyre){const n=T.node(name,gear,{pivot,tris:tris.filter(t=>!isTyre(t)),rig});T.node(name.replace('Gear','')+'Tyre',n,{pivot,tris:tris.filter(isTyre),extras:{groundWheel:true}});return n;}
const FIXED={drive:'gear',axis:[1,0,0],range:[0,0]};

function val(){
 const g=load('D3A2_Val_Base.glb'),T=tree('D3A2_Val_Model22'),{node,plane}=T;
 const moving=['Propeller','Klappe_R','Klappe_L','Querruder_R','Querruder_L','Hoehenruder_R','Hoehenruder_L','Seitenruder','Sturzflugbremse_R','Sturzflugbremse_L','Retracted hook silhouette'];
 const own=(n,out=[])=>{const i=typeof n==='number'?n:g.j.nodes.findIndex(q=>q.name===n);if(moving.includes(g.j.nodes[i].name))return out;out.push(i);(g.j.nodes[i].children||[]).forEach(c=>own(c,out));return out;};
 const only=n=>own(n).flatMap(i=>{const c=g.j.nodes[i].children;g.j.nodes[i].children=[];const s=g.soup(i);if(c)g.j.nodes[i].children=c;else delete g.j.nodes[i].children;return s;});
 node('Airframe',plane,{tris:['Airframe','Crew_Canopy','Sturzflugbremsen','Hardpoint_Visuals'].flatMap(only)});
 propeller(T,g,3);
 const gear=node('gear',plane),wheels=g.soup('Fixed_Landing_Gear'),rubber=t=>t.mat==='Rubber';
 leg(T,gear,'GearLeft',wheels.filter(t=>centre(t)[2]>-2&&centre(t)[0]<0),[-1.8,-.55,1.7],FIXED,rubber);leg(T,gear,'GearRight',wheels.filter(t=>centre(t)[2]>-2&&centre(t)[0]>=0),[1.8,-.55,1.7],FIXED,rubber);
 leg(T,gear,'TailGear',wheels.filter(t=>centre(t)[2]<=-2),[0,0,-5.1],FIXED,rubber);
 // two delivered nodes are called Klappe_R and so on: the outer one carries the hinge
 surfaces(T,g,[['Klappe_R','FlapLeft','flapLeft',-38],['Klappe_L','FlapRight','flapRight',-38],['Querruder_R','AileronLeft','roll',17],['Querruder_L','AileronRight','roll',-17],
  ['Hoehenruder_R','ElevatorLeft','pitch',21],['Hoehenruder_L','ElevatorRight','pitch',21],['Seitenruder','Rudder','yaw',21],['Sturzflugbremse_R','DiveBrakeLeft','brake',-80],['Sturzflugbremse_L','DiveBrakeRight','brake',-80]]);
 node('ArrestorHook',plane,{pivot:[0,-.13,-4.30],tris:g.soup('Retracted hook silhouette'),rig:{drive:'hook',axis:[1,0,0],range:[0,-50*RAD]}});
 const gun=[0,.86,-1.38],rg=node('RearGun',plane,{pivot:gun,tris:tilt(rearGun(gun),gun,-6),rig:{drive:'yaw',axis:[0,1,0],gain:.6}});node('MuzzleRear',rg,{pivot:[0,.95,-2.22]});
 for(const s of [-1,1])node(s<0?'MuzzleLeft':'MuzzleRight',plane,{pivot:[s*.25,.48,3.56]});
 const stores=node('Stores',plane),extra=[];
 for(const [file,name] of [['D3A2_Val_60kg_Starboard.glb','BombLeft'],['D3A2_Val_60kg_Port.glb','BombRight'],['D3A2_Val_250kg_Center.glb','BombCenter']]){const f=load(file);extra.push(f);node(name,stores,{tris:f.j.scenes[0].nodes.flatMap(i=>f.soup(i))});}
 return {file:'d3a2-val.glb',T,g,extra,glass:['Greenhouse glazing'],scene:'D3A2 Val',extras:{class:'carrier-attack',nativeAircraft:'d3a2-val-model22',kind:'val',title:'Aichi D3A2 Model 22 "Val" carrier dive bomber',dimensions:{span:14.37,length:10.20},
  references:[{title:'Technical Air Intelligence Center, Japanese Aircraft Performance and Characteristics, sheet 401A-2 (Val 22), December 1944',url:'https://archive.org/details/japanese-aircraft-performance-characteristics-taic-manual',license:'US government work',role:'shape check named in the delivery'}]}};
}
function kate(){
 const g=load('B5N2_Kate.glb',true),T=tree('B5N2_Kate_Rig'),{node,plane}=T;
 const all=g.soup('Airframe'),tail=t=>{const c=centre(t);return c[2]<-5.2&&c[1]<.012&&['strut','rubber','wheel','steel','hose','charcoal'].includes(t.mat);},rubber=t=>t.mat==='rubber';
 node('Airframe',plane,{tris:all.filter(t=>!tail(t))});propeller(T,g,3);
 const gear=node('gear',plane),turn=n=>({drive:'gear',axis:unit(g.axis(n)),range:[(n==='Fahrwerk_L'?89:-89)*RAD,0]});
 leg(T,gear,'GearLeft',g.soup('Fahrwerk_R'),g.pivot('Fahrwerk_R'),turn('Fahrwerk_R'),rubber);leg(T,gear,'GearRight',g.soup('Fahrwerk_L'),g.pivot('Fahrwerk_L'),turn('Fahrwerk_L'),rubber);
 leg(T,gear,'TailGear',all.filter(tail),[0,-.02,-5.35],FIXED,rubber);
 surfaces(T,g,[['Klappen_R','FlapLeft','flapLeft',-38],['Klappen_L','FlapRight','flapRight',-38],['Querruder_R','AileronLeft','roll',16],['Querruder_L','AileronRight','roll',-16],
  ['Hoehenruder_R','ElevatorLeft','pitch',20],['Hoehenruder_L','ElevatorRight','pitch',20],['Seitenruder','Rudder','yaw',20]]);
 const h=[0,-.20,-3.70];   // the delivery has no hook: a plain bar under the rear fuselage
 node('ArrestorHook',plane,{pivot:h,tris:tilt([...lathe([[h[2]-1.05,.022],[h[2],.026]],'Hook steel',0,h[1],8),...box('Hook steel',[-.045,h[1]-.07,h[2]-1.10],[.045,h[1]+.02,h[2]-1.03])],h,5.5),rig:{drive:'hook',axis:[1,0,0],range:[0,-52*RAD]}});
 const gun=[0,.95,-1.18],rg=node('RearGun',plane,{pivot:gun,tris:tilt(rearGun(gun),gun,-6),rig:{drive:'yaw',axis:[0,1,0],gain:.6}});node('MuzzleRear',rg,{pivot:[0,1.04,-2.02]});
 const stores=node('Stores',plane),extra=[];
 for(const [file,name] of [['B5N2_Type91_Visual.glb','Torpedo'],['B5N2_250kg_Visual.glb','BombCenter']]){const f=load(file,true);extra.push(f);node(name,stores,{tris:f.j.scenes[0].nodes.flatMap(i=>f.soup(i))});}
 return {file:'b5n2-kate.glb',T,g,extra,glass:['glass'],scene:'B5N2 Kate',extras:{class:'carrier-attack',nativeAircraft:'b5n2-kate',kind:'kate',title:'Nakajima B5N2 "Kate" carrier attack aircraft',dimensions:{span:15.52,length:10.30},
  references:[{title:'Technical Air Intelligence Center, Japanese Aircraft Performance and Characteristics, sheet 301A-4 (Kate 12), December 1944',url:'https://archive.org/details/japanese-aircraft-performance-characteristics-taic-manual',license:'US government work',role:'shape check named in the delivery'}]}};
}
function spitfire(){
 const g=load('Spitfire_MkIXc.glb',true),T=tree('Spitfire_MkIXc_Rig'),{node,plane}=T,moving=['Propeller','Fahrwerk_L','Fahrwerk_R','14 • Tailwheel','Querruder_L','Querruder_R','Klappen_L','Klappen_R','Hoehenruder_L','Hoehenruder_R','Seitenruder'];
 const spinner='02 • Spinner',fixed=g.j.nodes.map((n,i)=>i).filter(i=>g.j.nodes[i].mesh!==undefined&&!moving.includes(g.j.nodes[i].name)&&g.j.nodes[i].name!==spinner);
 const body=fixed.flatMap(i=>g.soup(i));node('Airframe',plane,{tris:body});
 node('Propeller',plane,{pivot:g.pivot('Propeller'),tris:[...g.soup('Propeller'),...g.soup(spinner)],rig:{drive:'prop',axis:[0,0,1],blades:4}});
 const gear=node('gear',plane),rubber=t=>t.mat==='Tyre'||t.mat==='Tread',rig=n=>({drive:'gear',axis:unit(g.axis(n)),range:[85.89851802736536*RAD,0]});
 leg(T,gear,'GearLeft',g.soup('Fahrwerk_R'),g.pivot('Fahrwerk_R'),rig('Fahrwerk_R'),rubber);leg(T,gear,'GearRight',g.soup('Fahrwerk_L'),g.pivot('Fahrwerk_L'),rig('Fahrwerk_L'),rubber);
 leg(T,gear,'TailGear',g.soup('14 • Tailwheel'),[0,.08,-5.1],FIXED,rubber);
 surfaces(T,g,[['Klappen_R','FlapLeft','flapLeft',-72],['Klappen_L','FlapRight','flapRight',-72],['Querruder_R','AileronLeft','roll',22],['Querruder_L','AileronRight','roll',-22],
  ['Hoehenruder_R','ElevatorLeft','pitch',26],['Hoehenruder_L','ElevatorRight','pitch',26],['Seitenruder','Rudder','yaw',27]]);
 // two 20 mm in the long fairings, four .303 in the outer wing (the delivered patches and ports)
 for(const s of [-1,1]){const S=s<0?'Left':'Right';node('MuzzleCannon'+S,plane,{pivot:[s*2.05,.05,2.31]});node('MuzzleMG'+S+'1',plane,{pivot:[s*3.05,.15,1.35]});node('MuzzleMG'+S+'2',plane,{pivot:[s*3.76,.22,1.27]});}
 // "Modification XXX": a wooden 18-gallon keg on each wing rack, hoops, a rounded front
 const stores=node('Stores',plane),X=2.52,Z=.05;
 for(const s of [-1,1]){const under=body.filter(t=>t.mat==='Wing lower'&&t.some(v=>Math.abs(v.p[0]-s*X)<.25&&Math.abs(v.p[2]-Z)<.35)).flatMap(t=>t.map(v=>v.p[1])),y=under.length?Math.min(...under):-.12,cy=y-.41;
  const stave=[[-.36,0],[-.36,.215],[-.30,.232],[-.24,.246],[-.17,.258],[-.09,.264],[0,.266],[.09,.264],[.17,.258],[.24,.246],[.30,.232],[.36,.215],[.44,.17],[.50,.10],[.525,0]].map(([z,r])=>[z+Z,r]),hoop=(z,r)=>lathe([[z-.022+Z,r],[z-.022+Z,r+.008],[z+.022+Z,r+.008],[z+.022+Z,r]],'Keg hoop',s*X,cy,18);
  node(s<0?'KegLeft':'KegRight',stores,{tris:[...lathe(stave,k=>k===0?'Beer keg end':k>10?'Rack grey':'Beer keg oak',s*X,cy,18),...[[-.33,.224],[-.2,.254],[.2,.254],[.33,.224]].flatMap(([z,r])=>hoop(z,r)),
   ...box('Rack grey',[s*X-.035,cy+.24,Z-.26],[s*X+.035,y+.03,Z+.26])]});}
 return {file:'spitfire-mk9c.glb',T,g,extra:[],glass:['Acrylic'],scene:'Spitfire Mk IXc',extras:{class:'tailwheel-fighter',nativeAircraft:'spitfire-mk9c',kind:'spitfire',title:'Supermarine Spitfire Mk IXc "Lark"',dimensions:{span:11.23,length:9.47},
  references:[{title:"Pilot's Notes for Spitfire IX, XI & XVI, Air Ministry A.P. 1565J, P & L",url:'https://www.iwm.org.uk/collections/item/object/1500103854',license:'expired Crown copyright',role:'source named in the delivery'}]}};
}
function ohka(){
 const g=load('ohka_model11.glb'),T=tree('Ohka_Model11');T.plane.tris=g.j.scenes[0].nodes.flatMap(i=>g.soup(i));
 return {file:'ohka-model11.glb',T,g,extra:[],glass:[],scene:'Ohka Model 11',extras:{nativeAircraft:'ohka-model11',kind:'ohka',title:'Yokosuka MXY7 Ohka Model 11',dimensions:{span:5.12,length:6.06},
  references:[{title:'Yokosuka MXY-7 Ohka Model 11, Imperial War Museums',url:'https://www.iwm.org.uk/collections/item/object/70000551',license:'page text only',role:'dimensions named in the delivery'}]}};
}

// ---------------------------------------------------------------- materials, textures, writing
const CELLS=8,CELL=8,srgb=c=>Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055));
async function write({file,T,g,extra,glass,scene,extras},dir){
 const J=g.j,defs=new Map();for(const s of [g,...extra])for(const m of s.j.materials)if(!defs.has(m.name))defs.set(m.name,m);
 for(const [n,[c,m,r]] of Object.entries(EXTRA))defs.set(n,{name:n,pbrMetallicRoughness:{baseColorFactor:[...c,1],metallicFactor:m,roughnessFactor:r}});
 const textured=n=>!!defs.get(n).pbrMetallicRoughness.baseColorTexture,used=[...new Set(T.nodes.flatMap(n=>n.tris.map(t=>t.mat)))],flat=used.filter(n=>!textured(n)&&!glass.includes(n));
 if(flat.length>CELLS*CELLS)throw Error('palette too small');
 const cell=new Map(flat.map((n,i)=>[n,[(i%CELLS+.5)/CELLS,(Math.floor(i/CELLS)+.5)/CELLS]]));
 const palette=kind=>{const c=createCanvas(CELLS*CELL,CELLS*CELL),x=c.getContext('2d');x.fillStyle=kind==='color'?'#000':'rgb(255,255,0)';x.fillRect(0,0,c.width,c.height);
  flat.forEach((n,i)=>{const p=defs.get(n).pbrMetallicRoughness,q=p.baseColorFactor;x.fillStyle=kind==='color'?`rgb(${srgb(q[0])},${srgb(q[1])},${srgb(q[2])})`:`rgb(255,${Math.round((p.roughnessFactor??1)*255)},${Math.round((p.metallicFactor??1)*255)})`;x.fillRect(i%CELLS*CELL,Math.floor(i/CELLS)*CELL,CELL,CELL);});
  return c.toBuffer('image/png');};
 for(const n of T.nodes){const back=[];for(const t of n.tris)if(cell.has(t.mat)){const uv=cell.get(t.mat);if(defs.get(t.mat).doubleSided){const b=[t[2],t[1],t[0]].map(v=>({p:v.p,n:scale(v.n,-1),t:uv}));b.mat='Palette';back.push(b);}
   for(let i=0;i<3;i++)t[i]={...t[i],t:uv};t.mat='Palette';}n.tris.push(...back);}
 const bin=[],views=[],accessors=[],meshes=[],materials=[],textures=[],images=[],matIndex=new Map(),imgIndex=new Map();let size=0;
 const view=(buf,target)=>{const pad=(4-size%4)%4;if(pad){bin.push(Buffer.alloc(pad));size+=pad;}bin.push(buf);views.push({buffer:0,byteOffset:size,byteLength:buf.length,...(target?{target}:{})});size+=buf.length;return views.length-1;};
 const image=(key,name,bytes)=>{if(!imgIndex.has(key)){images.push({name,mimeType:bytes[0]===0x89?'image/png':'image/jpeg',bufferView:view(bytes)});imgIndex.set(key,images.length-1);}return imgIndex.get(key);};
 const raw=i=>{const v=J.bufferViews[J.images[i].bufferView];return g.bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
 const half=async i=>{const src=raw(i),im=await loadImage(src),w=im.width,h=im.height;if(w<2048)return src;const c=createCanvas(w,h),x=c.getContext('2d');x.drawImage(im,0,0);const s=x.getImageData(0,0,w,h).data,o=createCanvas(w/2,h/2),y=o.getContext('2d'),d=y.createImageData(w/2,h/2);
  for(let r=0;r<h/2;r++)for(let q=0;q<w/2;q++)for(let k=0;k<4;k++){const a=(r*2*w+q*2)*4+k;d.data[(r*w/2+q)*4+k]=Math.round((s[a]+s[a+4]+s[a+w*4]+s[a+w*4+4])/4);}
  y.putImageData(d,0,0);return src[0]===0x89?o.toBuffer('image/png'):o.toBuffer('image/jpeg',92);};
 const tex=(source,sampler)=>{let i=textures.findIndex(t=>t.source===source&&t.sampler===sampler);if(i<0){textures.push({source,sampler});i=textures.length-1;}return i;};
 const wanted=[...new Set(T.nodes.flatMap(n=>n.tris.map(t=>t.mat)))];
 for(const name of wanted){let m;const clean=name.replace(/ \| /g,', ');
  if(name==='Palette')m={name:'Palette',pbrMetallicRoughness:{baseColorTexture:{index:tex(image('pc','Palette base colour',palette('color')),1)},metallicRoughnessTexture:{index:tex(image('po','Palette roughness metal',palette('orm')),1)},metallicFactor:1,roughnessFactor:1}};
  else if(glass.includes(name))m=JSON.parse(JSON.stringify({...defs.get(name),name:clean}));
  else{const d=defs.get(name),p=d.pbrMetallicRoughness,s=t=>J.textures[t.index].source,b=s(p.baseColorTexture),o=s(p.metallicRoughnessTexture),oi=tex(image('i'+o,clean+' roughness metal',await half(o)),0);
   m={name:clean,pbrMetallicRoughness:{baseColorTexture:{index:tex(image('i'+b,clean+' base colour',raw(b)),0)},metallicRoughnessTexture:{index:oi},metallicFactor:1,roughnessFactor:1}};
   if(d.normalTexture){const n=s(d.normalTexture);m.normalTexture={index:tex(image('i'+n,clean+' normal',raw(n)),0),scale:d.normalTexture.scale??1};}
   if(d.occlusionTexture)m.occlusionTexture={index:oi,strength:d.occlusionTexture.strength??1};}
  materials.push(m);matIndex.set(name,materials.length-1);}
 const f32=a=>{const b=Buffer.alloc(a.length*4);a.forEach((v,i)=>b.writeFloatLE(v,i*4));return b;};
 const mesh=n=>{const groups=new Map();for(const t of n.tris){if(!groups.has(t.mat))groups.set(t.mat,[]);groups.get(t.mat).push(t);}
  const primitives=[...groups].map(([mat,tris])=>{const map=new Map(),P=[],N=[],U=[],I=[];
   for(const t of tris)for(const v of t){const p=sub(v.p,n.pivot).map(Math.fround),q=unit(v.n).map(Math.fround),u=(v.t||[0,0]).map(Math.fround),k=[...p,...q,...u].map(x=>x.toFixed(6)).join();let i=map.get(k);if(i===undefined){i=P.length/3;map.set(k,i);P.push(...p);N.push(...q);U.push(...u);}I.push(i);}
   const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];P.forEach((v,i)=>{lo[i%3]=Math.min(lo[i%3],v);hi[i%3]=Math.max(hi[i%3],v);});
   const a=(buf,type,count,more={})=>{accessors.push({bufferView:view(buf,34962),componentType:5126,count,type,...more});return accessors.length-1;};
   const attributes={POSITION:a(f32(P),'VEC3',P.length/3,{min:lo,max:hi}),NORMAL:a(f32(N),'VEC3',N.length/3)};if(!glass.includes(mat))attributes.TEXCOORD_0=a(f32(U),'VEC2',U.length/2);
   const wide=P.length/3>65535,ib=Buffer.alloc(I.length*(wide?4:2));I.forEach((v,i)=>wide?ib.writeUInt32LE(v,i*4):ib.writeUInt16LE(v,i*2));accessors.push({bufferView:view(ib,34963),componentType:wide?5125:5123,count:I.length,type:'SCALAR'});
   return {attributes,indices:accessors.length-1,material:matIndex.get(mat)};});
  meshes.push({name:n.name,primitives});return meshes.length-1;};
 const out=[],emit=(n,from)=>{const i=out.length,o={name:n.name};out.push(o);const t=sub(n.pivot,from);if(t.some(v=>Math.abs(v)>1e-9))o.translation=t.map(v=>+v.toFixed(6));if(n.tris.length)o.mesh=mesh(n);
  const e={...(n.extras||{}),...(n.rig?{rig:n.rig}:{})};if(Object.keys(e).length)o.extras=e;if(n.children.length)o.children=n.children.map(c=>emit(c,n.pivot));return i;};
 emit(T.plane,[0,0,0]);
 const {class:cls,references,...rest}=extras,sha=PINNED[g.name];
 out[0].extras={...(cls?{rigContract:1,class:cls}:{}),...rest,author:'Built for the project owner by Instinct; prepared for the game by scripts/prepare-instinct-1944.cjs',license:'project-own (commissioned model and paint)',
  source:'assets/aircraft/source/instinct-1944/'+g.name,provenance:'Delivered by the owner on 2026-12-24. The delivery notes declare no third-party model or texture.',sourceSha256:sha,
  references:[{title:'Instinct delivery of 2026-12-24 (GLB, import notes, validation report)',file:g.name,license:'project-own',role:'model and paint'},...references]};
 const json={asset:{version:'2.0',generator:'scripts/prepare-instinct-1944.cjs',extras:{sourceSha256:sha}},scene:0,scenes:[{name:scene,nodes:[0]}],nodes:out,meshes,materials,textures,images,
  samplers:[J.samplers[0],{magFilter:9728,minFilter:9728,wrapS:33071,wrapT:33071}],accessors,bufferViews:views,buffers:[{byteLength:size}]};
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,0x20)]);let body=Buffer.concat(bin);body=Buffer.concat([body,Buffer.alloc((4-body.length%4)%4)]);
 const head=Buffer.alloc(20),bh=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(20+text.length+8+body.length,8);head.writeUInt32LE(text.length,12);head.write('JSON',16);bh.writeUInt32LE(body.length,0);bh.write('BIN\0',4);
 const glb=Buffer.concat([head,text,bh,body]);fs.writeFileSync(path.join(dir,file),glb);
 console.log(file,(glb.length/1048576).toFixed(2)+' MB',crypto.createHash('sha256').update(glb).digest('hex').slice(0,16),'triangles',accessors.filter(a=>a.type==='SCALAR').reduce((s,a)=>s+a.count/3,0),'meshes',meshes.length,'primitives',meshes.reduce((s,m)=>s+m.primitives.length,0),'materials',materials.length,'images',images.length);
}
(async()=>{const dir=process.argv[2]||path.join(root,'assets/aircraft');for(const make of [val,kate,spitfire,ohka])await write(make(),dir);})();

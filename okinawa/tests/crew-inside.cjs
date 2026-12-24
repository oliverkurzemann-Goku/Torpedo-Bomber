'use strict';
/* Every seated figure stays inside its aeroplane, sideways and under the canopy roof. The Spitfire pilot's left hand lay on the outside of the cockpit rim (seen by the owner, Build 326);
 * the same seat pose had put hands and elbows through the skin of older types too (Bf 109 by 7 cm).
 * For each crew vertex the real skin of the shipped GLB is cut at the same height and station: the vertex must not lie further out than the outermost skin there.
 * CREW_KINDS=a,b limits the run, CREW_REPORT=1 prints the worst points. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.listeners={};this.width=this.height=1;}addEventListener(t,f){this.listeners[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.listeners.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
for(const m of ['crew-visuals','crew-figures','cockpit-crew','zero-canopy'])require('../../'+m+'.js');
const FILES={spitfire:'spitfire-mk9c',val:'d3a2-val',kate:'b5n2-kate',p47:'p47-independent',p38:'p38l-night-jackal',bf109:'bf109f2-own',fw190:'fw190a8-own',me262:'me262-noel',me163:'me163b-own',ju87:'ju87b2-own',ar234:'ar234b2-own',fi156:'fi156c2-player',pby:'pby5a-own',avenger:'avenger-v5',sbd:'sbd-dauntless',corsair:'corsair-f4u1d-own',zero:'../../zero'};
const LIMIT=.003;
// Shapes only: textures and materials are dropped first (Node decodes no WebP).
const bare=b=>{const n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));for(const k of ['images','textures','samplers','materials','animations','extensionsRequired'])delete j[k];for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const out=Buffer.concat([b.slice(0,20),t,b.slice(20+n)]);out.writeUInt32LE(out.length,8);out.writeUInt32LE(t.length,12);return out;};
const OPEN_REAR=['ju87','sbd'];   // the rear gunner reaches out over the tail to his gun
const load=f=>{const raw=fs.readFileSync(path.join(root,'assets/aircraft',f+'.glb')),b=/zero/.test(f)?raw:bare(raw);return new Promise((y,n)=>new THREE.GLTFLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',y,n));};
(async()=>{
 const kinds=(process.env.CREW_KINDS||Object.keys(FILES).join()).split(','),report={},bad=[];
 for(const kind of kinds){
  const scene=(await load(FILES[kind])).scene,frame=new THREE.Group();frame.add(scene);const crew=kind==='zero'?(ZeroCanopy.apply(scene),scene.getObjectByName('zeroSeatedPilot')):CockpitCrew.install(frame,kind,scene);assert(crew,kind+' has a crew');
  frame.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(crew),crewTop=bounds.max.y,box=bounds.clone().expandByScalar(.12);box.max.y+=.7;const v=new THREE.Vector3();
  const cell=.05,grid=new Map(),key=(y,z)=>Math.floor(y/cell)+':'+Math.floor(z/cell);let used=0;
  const isCrew=o=>{for(;o;o=o.parent)if(/^cockpitCrew|^zeroSeatedPilot/.test(o.name))return true;return false;};
  frame.traverse(o=>{if(!o.isMesh||isCrew(o))return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,q=P.normalized?1/(P.array instanceof Int16Array?32767:P.array instanceof Int8Array?127:P.array instanceof Uint16Array?65535:255):1;
   const W=new Float64Array(P.count*3);for(let i=0;i<P.count;i++){v.set(P.getX(i)*q,P.getY(i)*q,P.getZ(i)*q).applyMatrix4(o.matrixWorld);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z;}
   for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>{const j=(I?I.getX(i+k):i+k)*3;return [W[j],W[j+1],W[j+2]];}),lo=[1,2].map(a=>Math.min(t[0][a],t[1][a],t[2][a])),hi=[1,2].map(a=>Math.max(t[0][a],t[1][a],t[2][a]));
    if(hi[0]<box.min.y||lo[0]>box.max.y||hi[1]<box.min.z||lo[1]>box.max.z||Math.min(...t.map(p=>Math.abs(p[0])))>1.1)continue;used++;
    for(let y=Math.floor(Math.max(lo[0],box.min.y)/cell);y<=Math.floor(Math.min(hi[0],box.max.y)/cell);y++)for(let z=Math.floor(Math.max(lo[1],box.min.z)/cell);z<=Math.floor(Math.min(hi[1],box.max.z)/cell);z++){const k=y+':'+z;(grid.get(k)||grid.set(k,[]).get(k)).push(t);}}});
  // outermost skin on one side at a height and station (null: nothing there, e.g. an open cockpit)
  const outer=(side,y,z)=>{let best=null;for(const [a,b,c] of grid.get(key(y,z))||[]){const d=(b[1]-a[1])*(c[2]-a[2])-(c[1]-a[1])*(b[2]-a[2]);if(Math.abs(d)<1e-12)continue;const s=((y-a[1])*(c[2]-a[2])-(c[1]-a[1])*(z-a[2]))/d,t=((b[1]-a[1])*(z-a[2])-(y-a[1])*(b[2]-a[2]))/d;if(s<-1e-6||t<-1e-6||s+t>1+1e-6)continue;const x=(a[0]+s*(b[0]-a[0])+t*(c[0]-a[0]))*side;if(x>0&&(best===null||x>best))best=x;}return best;};
  const spec=kind==='zero'?{crew:[{x:0,z:.84}]}:CockpitCrew.SEATS[kind],seats=(kind==='avenger'?spec.native:spec).crew,reaching=()=>OPEN_REAR.includes(kind)&&v.z<seats[1].z-.2,seated=()=>seats.some(q=>Math.hypot(q.x-v.x,q.z-v.z)<.2);
  const pts=[];let count=0;crew.parent.traverse(o=>{if(!o.isMesh||!isCrew(o))return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(Math.abs(v.x)<.1||reaching())continue;count++;const s=Math.sign(v.x);let skin=outer(s,v.y,v.z),near=0;for(const ds of [[0,-.02,.02],[-.045,.045],[-.08,-.12]]){for(const d of ds)near=Math.max(near,outer(s,v.y+d,v.z)||0);if(near)break;}if(!near)continue;if(skin===null||skin<near*.6)skin=near;   // over an open cockpit the rim just below counts, not a seat or a gun inside it
  const out=Math.abs(v.x)-skin;if(out>LIMIT)pts.push([out,v.x,v.y,v.z].map(n=>+n.toFixed(3)));}});
  // helmets under the glass: the highest skin over a head point, if there is a roof at all (an open cockpit has only the floor far below)
  const roof=new Map();for(const list of grid.values())for(const t of list)for(let x=Math.floor(Math.min(t[0][0],t[1][0],t[2][0])/cell);x<=Math.floor(Math.max(t[0][0],t[1][0],t[2][0])/cell);x++)for(let z=Math.floor(Math.min(t[0][2],t[1][2],t[2][2])/cell);z<=Math.floor(Math.max(t[0][2],t[1][2],t[2][2])/cell);z++){if(Math.abs(x)*cell>.6)continue;const k=x+':'+z;(roof.get(k)||roof.set(k,new Set()).get(k)).add(t);}
  const above=(x,z)=>{let best=null;for(const [a,b,c] of roof.get(key(x,z))||[]){const d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);if(Math.abs(d)<1e-12)continue;const s=((x-a[0])*(c[2]-a[2])-(c[0]-a[0])*(z-a[2]))/d,t=((b[0]-a[0])*(z-a[2])-(x-a[0])*(b[2]-a[2]))/d;if(s<-1e-6||t<-1e-6||s+t>1+1e-6)continue;const y=a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]);if(best===null||y>best)best=y;}return best;};
  const roofed=[];crew.parent.traverse(o=>{if(!o.isMesh||!isCrew(o))return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.y<crewTop-.6||!seated())continue;const y=above(v.x,v.z);if(y!==null&&v.y-y>LIMIT&&v.y-y<.15)roofed.push([v.y-y,v.x,v.y,v.z,'up'].map(n=>typeof n==='number'?+n.toFixed(3):n));}});pts.push(...roofed);
  pts.sort((a,b)=>b[0]-a[0]);report[kind]={points:count,triangles:used,outside:pts.length,worst:pts[0]?.[0]||0};if(pts.length)bad.push(kind+' '+pts.length+' points, worst '+pts[0]);if(process.env.CREW_REPORT)console.log(kind,JSON.stringify(report[kind]),JSON.stringify(pts.filter((_,i)=>i%Math.ceil(pts.length/8)===0)));
 }
 if(!process.env.CREW_REPORT){assert.deepEqual(bad,[],'nobody reaches through the skin');console.log(JSON.stringify(report));}
})().catch(e=>{console.error(e);process.exit(1);});

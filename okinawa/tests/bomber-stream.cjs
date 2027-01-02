'use strict';
// Build 339: the bomber stream without a GPU: the pack is what its script builds, the formation keeps its spacing on straight and curved
// courses, aircraft and trails share one path, and the rules of the escort sortie.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),THREE=require('three');
const B=require('../../bomber-stream.js'),S=require('../../bomber-sorties.js');
const raw=fs.readFileSync(path.join(root,'assets/aircraft/b17-stream.bin')),pack=B.read(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
assert.equal(pack.engines.length,4);assert.equal(pack.forms.length,2);
const size=f=>{const b=new THREE.Box3();for(let i=0;i<f.p.length;i+=3)b.expandByPoint(new THREE.Vector3(f.p[i]*f.scale,f.p[i+1]*f.scale,f.p[i+2]*f.scale));return b.getSize(new THREE.Vector3());};
for(const f of pack.forms){const s=size(f);assert(Math.abs(s.x-31.6)<1.2&&s.z>20&&s.z<24,'a B-17 is 31.6 x 22.7 m: '+s.toArray());assert(f.i.length/3<1000);}
const scene=new THREE.Scene(),cam=new THREE.Vector3(0,0,0);
for(const radius of [0,8000,9000]){
 const s=B.create(THREE,scene,{pack,count:36,x:1000,y:5000,z:2000,heading:1.1,speed:72,radius});let least=1e9;
 for(let k=0;k<200;k++){s.update(1,cam);if(k%20)continue;const at=[...Array(36).keys()].map(i=>({...s.pose(i)}));
  for(let i=0;i<36;i++)for(let j=0;j<i;j++)least=Math.min(least,Math.hypot(at[i].x-at[j].x,at[i].y-at[j].y,at[i].z-at[j].z));}
 assert(least>33,'two Fortresses touch: '+least);   // span 31.6 m
 const n=s.bodies[0].count+s.bodies[1].count;assert.equal(n,36);s.lose(4);s.update(0,cam);assert.equal(s.bodies[0].count+s.bodies[1].count,35);assert.equal(s.trails.geometry.attributes.engine.getW(16),0);
 const before=scene.children.length;s.dispose();assert.equal(scene.children.length,before-1);
}
// a right-hand circle: the heading falls, the leader banks to the right, and the speed over the ground is the same at every frame rate
const ends=[20,60,120].map(f=>{const s=B.create(THREE,scene,{pack,count:6,x:0,y:5000,z:0,heading:0,speed:72,radius:8000});for(let i=0;i<60*f;i++)s.update(1/f,cam);const l={...s.lead};s.dispose();return l;});
assert(ends[0].heading<0);for(const e of ends)assert(Math.hypot(e.x-ends[2].x,e.z-ends[2].z)<3,'frame rate moves the stream');
// rules
assert(S.ambient({},'clear')&&!S.ambient({},'rain')&&!S.ambient({night:true},'clear')&&!S.ambient({little:true},'clear')&&!S.ambient({duel:true},'clear'));
for(const h of [0,1,2,-2]){const p=S.onCircle(h,8000);assert(Math.abs(Math.hypot(p.x-S.CENTRE.x,p.z-S.CENTRE.z)-8000)<1e-6);assert(p.x>5000&&p.x<23000&&p.z>5000&&p.z<27000,'inside the map');}
assert.equal(S.verdict(3).ok,false);assert.equal(S.verdict(4).ok,true);assert(S.verdict(6).bonus>S.verdict(5).bonus+250);
for(const d of ['rookie','vet','ace'])assert.equal(S.waves(d).length,3);const num=d=>S.waves(d).flat().length;assert(num('rookie')<num('vet')&&num('vet')<num('ace'));
console.log('bomber stream: formation, circle and escort rules passed; waves',num('rookie'),num('vet'),num('ace'));

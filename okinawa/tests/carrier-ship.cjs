'use strict';
/* Build 333/334: the USS Enterprise and the Kaga (delivered by Instinct to MODELL-VORGABEN-TRAEGER.md) and carrier-ship.js.
 *   * the shipped Enterprise is what scripts/prepare-carrier-v2.cjs makes of the untouched delivery, byte for byte, the Kaga is the delivery itself;
 *     validator 0/0; triangles and textures inside the brief;
 *   * the deck is level (16.85 / 21.2 m) and the aircraft lane |X| < 11 is free; the shafts are empty; the figures read the right way round;
 *   * only the closed form is solid; near/far form, radar, elevators (20/60/120 FPS, always flush when an aircraft needs the deck) and gun muzzles. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),validator=require('gltf-validator');
const root=path.resolve(__dirname,'../..');global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.listeners={};this.width=this.height=1;}addEventListener(t,f){this.listeners[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.listeners.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
const CarrierShip=require('../../carrier-ship.js'),{prepare,readPng,SOURCE,TARGET,SIXES}=require('../../scripts/prepare-carrier-v2.cjs');
const outfitting=require('../../carrier-outfitting.js').create(THREE,{load:async file=>{const b=fs.readFileSync(path.join(root,file.split('?')[0]));return new Promise((y,n)=>new THREE.GLTFLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',g=>y(g.scene),n));}});
const image=bytes=>{const n=bytes.readUInt32LE(12),j=JSON.parse(bytes.subarray(20,20+n)),v=j.bufferViews[j.images.find(i=>i.name==='marks.png').bufferView];return readPng(bytes.subarray(28+n+v.byteOffset,28+n+v.byteOffset+v.byteLength));};
const SHIPS={
 enterprise:{deck:16.85,outlets:2,radar:true,floor:10.2,steel:'Steel',low:8,high:40},
 kaga:{deck:21.2,outlets:1,radar:false,floor:14.4,steel:'Near_Steel',low:14,high:19,sha:'c6ae2e3495bc7d923407e0742b5a280ec28cb262913719d10d55db37b099a0d8',source:'assets/ships/kaga-v2.glb'}
};
function enterpriseFile(bytes){
 const source=fs.readFileSync(SOURCE),made=prepare(source);
 assert(made.bytes.equals(bytes),'the script reproduces the shipped carrier');assert.equal(made.removed,34,'bulkhead pieces in shaft 1');
 // Figures: a six turned over where it stands, nothing else of the big marking changed.
 const before=image(source),after=image(bytes),at=(im,x,y)=>im.px[(y*im.width+x)*4+3];
 SIXES.forEach(([x0,x1,y0,y1],end)=>{let same=0,painted=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){assert.equal(at(after,x,y),end?at(before,x,y0+y1-1-y):at(before,x0+x1-1-x,y));if(at(after,x,y)>128)painted++;if(at(after,x,y)===at(before,x,y))same++;}
  assert(painted>500&&same<(x1-x0)*(y1-y0),'a painted figure was turned');});
}
async function check(kind){
 const S=SHIPS[kind],D=S.deck,bytes=fs.readFileSync(S.source?path.join(root,S.source):TARGET);
 if(S.sha)assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),S.sha,'the delivered file, unchanged');else enterpriseFile(bytes);
 const checked=await validator.validateBytes(new Uint8Array(bytes));assert.equal(checked.issues.numErrors+checked.issues.numWarnings,0,'glTF validator');
 assert(checked.info.totalTriangleCount<120000);assert(checked.info.resources.filter(r=>r.image).every(r=>Math.max(r.image.width,r.image.height)<=2048));

 const {scene}=await new Promise((y,n)=>new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'',y,n));
 assert.equal(CarrierShip.finish(scene),scene);const ship=new THREE.Group(),model=scene.clone(true);ship.add(model);ship.updateMatrixWorld(true);
 const part=n=>{let hit=null;ship.traverse(o=>{if(!hit&&o.name===n)hit=o;});assert(hit,n);return hit;};
 const solid=[],drawn=[];ship.traverse(o=>{if(o.isMesh){if(!o.userData.shipVisualOnly)solid.push(o);if(!o.userData.shipProxy)drawn.push(o);}});
 assert(solid.length>0&&solid.every(o=>{let p=o;while(p&&p.userData.carrierPart!=='Collision')p=p.parent;return !!p;}),'only the closed form is solid');
 assert(part('Near').visible&&!part('Far').visible&&!part('Collision').visible);
 let outlets=0;ship.traverse(o=>{if(o.userData.shipExhaust)outlets++;});assert.equal(outlets,S.outlets,'smoke outlets');
 for(const o of solid)o.material.side=THREE.DoubleSide;
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),hit=(list,x,y,z)=>{ray.set(new THREE.Vector3(x,y,z),down);return ray.intersectObjects(list,false)[0]?.point.y;};
 let probes=0;for(let z=-115;z<=112;z+=8.5)for(const x of [-10.9,-6,0,6,10.9]){
  const s=hit(solid,x,70,z),v=hit(drawn,x,70,z);probes++;
  assert(Math.abs(s-D)<.002,kind+' solid deck at '+x+','+z+': '+s);assert(v>D-.01&&v<D+.06,kind+' drawn deck at '+x+','+z+': '+v);}
 const near=new THREE.Box3().setFromObject(part('Near')),far=new THREE.Box3().setFromObject(part('Far'));
 assert(Math.abs(near.max.z-near.min.z-(far.max.z-far.min.z))<1.5&&Math.abs(near.max.y-far.max.y)<4,'same outline far away');

 // Deck equipment and flags on the new ship (places and clearances: deck-park.cjs)
 await outfitting.ready();
 outfitting.install(ship,model,kind);outfitting.update(ship,new THREE.Vector3(),.3,{x:1,z:-10,heading:Math.PI/2});
 const kit=ship.getObjectByName('carrier-deck-equipment-0');assert(kit&&ship.getObjectByName('carrier-service-cart').visible);kit.parent.traverse(o=>{if(o.isMesh)assert(o.userData.shipVisualOnly,o.name+' cannot change the deck');});
 const flag=ship.getObjectByName('carrier-signal-flags').geometry.attributes.position,was=flag.array.slice();outfitting.update(ship,new THREE.Vector3(),.9);assert(flag.array.some((y,i)=>y!==was[i]),'the flags wave');
 // They hang from a yard: something of the ship is just above the halyard's top.
 const top=new THREE.Box3().setFromObject(ship.getObjectByName('carrier-flag-halyard'));{let d=9;for(const o of drawn){if(o.name.startsWith('carrier-'))continue;const p=o.geometry.attributes.position,w=new THREE.Vector3();for(let i=0;i<p.count;i++){w.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);d=Math.min(d,Math.hypot(w.x-top.max.x,w.y-top.max.y,w.z-(top.max.z+top.min.z)/2));}}assert(d<2,kind+' halyard hangs from the rigging: '+d);}

 // near / far with a band in between, so it does not flicker
 const eye=x=>new THREE.Vector3(x,40,0),form=()=>part('Far').visible?'far':'near';
 CarrierShip.update(ship,eye(1250),.016);assert.equal(form(),'near');CarrierShip.update(ship,eye(1320),.016);assert.equal(form(),'far');
 CarrierShip.update(ship,eye(1250),.016);assert.equal(form(),'far');CarrierShip.update(ship,eye(1100),.016);assert.equal(form(),'near');assert(!part('Collision').visible);

 const lifts=[1,2,3].map(i=>part('Elevator_'+i)),tops=lifts.map(e=>e.position.y),runs={};
 for(const fps of [20,60,120]){
  const s=new THREE.Group();s.add(scene.clone(true));const L=[1,2,3].map(i=>{let h;s.traverse(o=>{if(o.name==='Elevator_'+i)h=o;});return h;}),low=[0,0,0];
  const step=(sec,mode)=>{for(let i=0;i<sec*fps;i++){CarrierShip.update(s,eye(100),1/fps,{elevators:mode});L.forEach((e,k)=>{low[k]=Math.min(low[k],e.position.y-tops[k]);});}};
  step(60,'up');assert.deepEqual(low,[0,0,0],'flush while an aircraft needs the deck');
  step(58,'forward');assert(low[0]<-6.89&&low[0]>=-CarrierShip.TRAVEL-1e-9&&low[1]===0&&low[2]===0,'only platform 1 works during service '+low);
  step(58,'all');assert(low.every(y=>y<-6.89),'all three work when the deck is clear '+low);
  while(L[0].position.y-tops[0]>-6.8)step(.5,'all');step(4.6,'up');assert(L.every((e,k)=>Math.abs(e.position.y-tops[k])<1e-6),'called up in under five seconds at '+fps);
  if(S.radar){const radar=(()=>{let h;s.traverse(o=>{if(o.name==='Radar_1')h=o;});return h;})(),a=radar.rotation.y;step(2,'up');runs[fps]=(radar.rotation.y-a+Math.PI*2)%(Math.PI*2);assert(Math.abs(runs[fps]-1)<.03,'radar turns once in 12.6 s: '+runs[fps]);}
 }
 // the shafts are open down to the hangar floor
 const steel=part(S.steel);let blocked=0;for(const lift of lifts){const box=new THREE.Box3().setFromObject(lift);for(let x=box.min.x+.8;x<box.max.x-.8;x+=1.1)for(let z=box.min.z+.8;z<box.max.z-.8;z+=1.1){const y=hit([steel],x,D-.6,z);if(!(y<S.floor))blocked++;}}assert.equal(blocked,0,kind+': nothing in the shafts');

 // guns bear on the side the target is on
 for(const side of [-1,1])for(const r of [0,.3,.6,.999]){const m=CarrierShip.muzzle(THREE,ship,new THREE.Vector3(side*900,120,0),()=>r);assert(m&&m.x*side>-2,'a gun on the engaged side fires '+m?.x);assert(m.y>S.low&&m.y<S.high,kind+' muzzle at '+m.y);}
 assert.equal(CarrierShip.muzzle(THREE,new THREE.Group(),new THREE.Vector3()),null);
 return {ship:kind,bytes:bytes.length,triangles:checked.info.totalTriangleCount,drawCalls:checked.info.drawCallCount,deckProbes:probes,radarIn2s:runs};
}
(async()=>{for(const kind of Object.keys(SHIPS))console.log(JSON.stringify(await check(kind)));})().catch(e=>{console.error(e);process.exitCode=1;});

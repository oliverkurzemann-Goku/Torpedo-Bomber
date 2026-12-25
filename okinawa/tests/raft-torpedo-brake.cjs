'use strict';
/* Build 329, what was reported from the iPad:
 *   * the dinghy has a floor above the water and its pilot sits on it (it was an empty ring under a floating man);
 *   * torpedoes look like torpedoes, not like bombs: long, blunt nose, screws; the Type 91 is dark in both campaigns' colour handling and loses its wooden plates in the water;
 *   * what hangs under the Kate is what falls: same shape, same place;
 *   * the Val's open dive brakes reach below the line of sight of the chase camera over the trailing edge, and close flat under the wing;
 *   * Val and Kate turn and roll like the Dauntless and the Avenger, not like the Zero. The Spitfire keeps its small edge over the Bf 109. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'../..');
global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.listeners={};this.width=this.height=1;}addEventListener(t,f){this.listeners[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.listeners.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
for(const m of ['ordnance','crew-figures','pilot-bailout','aircraft-contract','aircraft-articulation','flight-envelope','flight-core'])require('../../'+m+'.js');
const V=THREE.Vector3,box=o=>{o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o);},size=o=>box(o).getSize(new V());
const load=f=>new Promise((y,n)=>{const b=fs.readFileSync(path.join(root,'assets/aircraft',f));new THREE.GLTFLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',y,n);});
(async()=>{
 // 1. dinghy
 for(const service of ['ijn','usnavy']){
  const scene=new THREE.Scene(),c=PilotBailout.create(THREE,scene,new V(0,.9,0),0,0,()=>0,{landed:true,service});c.settle(true);c.group.updateMatrixWorld(true);
  const floor=box(c.group.getObjectByName('dinghyFloor')),tube=box(c.group.getObjectByName('dinghyTube')),man=box(c.group.getObjectByName('pilot'));
  assert(floor.min.y>.15,'floor clear of the drawn sea '+floor.min.y);assert(floor.max.y<tube.max.y-.1,'the tube stands above the floor');
  assert(floor.max.x-floor.min.x>1&&floor.max.z-floor.min.z>1.8,'the floor fills the dinghy');
  assert(Math.abs(man.min.y-floor.min.y)<.04,'the man sits on the floor: '+man.min.y+' / '+floor.min.y);
  assert(man.min.z>tube.min.z&&man.max.z<tube.max.z&&man.min.x>tube.min.x&&man.max.x<tube.max.x,'inside the tube');
  const ray=new THREE.Raycaster(new V(.15,3,.35),new V(0,-1,0));assert(ray.intersectObject(c.group.getObjectByName('dinghyFloor')).length,'closed floor between the legs');c.dispose();
 }
 // 2. torpedoes
 for(const [srgb,limit] of [[false,.20],[true,.20]]){Ordnance.configure({srgb});
  const bomb=size(Ordnance.create('bomb'));
  for(const k of ['torpedo','type91']){const f=Ordnance.create(k),b=size(f.getObjectByName('ogiveBody')),n=size(f.getObjectByName('warhead')),s=size(f);
   assert(s.z/b.x>6.5,k+' slim: '+(s.z/b.x));assert(s.z/b.x>1.8*bomb.z/size(Ordnance.create('bomb').getObjectByName('ogiveBody')).x,k+' is not a bomb');
   assert(f.getObjectByName('torpedoScrews'),k+' screws');assert(Math.abs(n.x-b.x)<.02,k+' the head keeps the full width');}
  const fish=Ordnance.create('type91'),shown=c=>srgb?c.clone().convertLinearToSRGB():c;assert(shown(fish.getObjectByName('ogiveBody').material.color).r<.45,'dark steel, also after the drop');
  const wood=[];fish.traverse(o=>{if(o.name==='kyoban')wood.push(o);});assert(wood.length===4&&wood.every(o=>o.visible));Ordnance.enterWater(fish);assert(wood.every(o=>!o.visible),'the plates stay behind in the water');}
 // 3. Kate
 const kate=(await load('b5n2-kate.glb')).scene,holder=new THREE.Group();holder.add(kate);AircraftArticulation.install(holder,'kate');
 const node=holder.getObjectByName('Torpedo'),was=box(node);Ordnance.replace(node,'type91');holder.position.set(40,60,-8);holder.rotation.y=1;holder.updateMatrixWorld(true);
 const at=holder.worldToLocal(Ordnance.hungAt(node));assert(at.distanceTo(was.getCenter(new V()))<.45,'the hung torpedo keeps its place');
 assert.equal(node.getObjectByName('hungOrdnance').getObjectByName('ogiveBody').geometry,Ordnance.create('type91').getObjectByName('ogiveBody').geometry,'one shape hanging and falling');
 // 4. Val
 const val=(await load('d3a2-val.glb')).scene,v=new THREE.Group();v.add(val);AircraftArticulation.install(v,'val');const flaps={left:0,right:0};
 const low=b=>{AircraftContract.pose(v,0,flaps,{brake:b});return ['DiveBrakeLeft','DiveBrakeRight'].map(n=>box(v.getObjectByName(n)).min.y);},closed=low(0),open=low(1);
 const edge=box(v.getObjectByName('FlapLeft')),sight=(edge.min.y+edge.max.y)/2-(1.43-edge.min.z)*Math.tan(14*Math.PI/180);   // chase camera 24 m behind and 6 m above
 for(let i=0;i<2;i++){assert(open[i]<sight-.2,'visible from behind: '+open[i].toFixed(2)+' below '+sight.toFixed(2));assert(closed[i]>-.80,'flat under the wing '+closed[i]);}
 // 5. agility
 const E=FlightEnvelope,circle=(k,s)=>2*Math.PI/E.turn(k,1.3,s).rate,roll=k=>FlightCore.SOURCES?.[k]?.roll?.peak;
 for(const [k,ref] of [['val','sbd'],['kate','avenger']])for(const s of [70,95]){const q=circle(k,s)/circle(ref,s);assert(q>.92&&q<1.25,k+' turns like the '+ref+' at '+s+': '+q.toFixed(2));assert(circle(k,s)>circle('zero',s)*1.15,k+' does not turn with the Zero at '+s);}
 for(const s of [90,120,150]){const q=circle('spitfire',s)/circle('bf109',s);assert(q>.75&&q<1,'Spitfire a little tighter than the Bf 109 at '+s+': '+q.toFixed(2));}
 if(roll('val'))assert(roll('val')<=roll('sbd')&&roll('kate')<=roll('avenger')*1.1);
 console.log('Dinghy floor and seat, torpedo shapes and colours, Kate drop, Val brakes '+open[0].toFixed(2)+' m (line of sight '+sight.toFixed(2)+'), Val/Kate agility '+['val','sbd','kate','avenger','zero'].map(k=>k+' '+circle(k,70).toFixed(1)+' s').join(', '));
})().catch(e=>{console.error(e);process.exit(1);});

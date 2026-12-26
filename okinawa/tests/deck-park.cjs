'use strict';
/* Build 335: the parked aircraft and Instinct's deck equipment on both carriers.
 *   * both packs are what their scripts make of the files in the repository, byte for byte; the 20 deliveries are unchanged; validator 0/0; one picture each;
 *   * every item and every aircraft stands on the real deck, outside the aircraft lane, and touches neither the ship, nor its neighbour, nor a deck hand's path;
 *   * near and simple forms: every aircraft drawn exactly once at any distance; nothing is solid or a skin for damage marks. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),validator=require('gltf-validator');
const root=path.resolve(__dirname,'../..'),aircraftPack=require('../../scripts/build-deck-aircraft.cjs'),equipmentPack=require('../../scripts/prepare-deck-equipment.cjs');
global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.l={};this.width=this.height=1;}addEventListener(t,f){this.l[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.l.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
const Outfitting=require('../../carrier-outfitting.js'),CarrierShip=require('../../carrier-ship.js'),DeckActivity=require('../../deck-activity.js');
const parse=b=>new Promise((y,n)=>new THREE.GLTFLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',g=>y(g.scene),n));
async function packs(){
 const scenes=[];
 for(const [name,P,limit] of [['equipment',equipmentPack,5.5e6],['aircraft',aircraftPack,1.6e6]]){
  const bytes=fs.readFileSync(P.TARGET),{bytes:made}=await P.pack();assert(made.equals(bytes),name+': the script reproduces the shipped file');assert(bytes.length<limit,name+' '+bytes.length);
  const r=await validator.validateBytes(new Uint8Array(bytes));assert.equal(r.issues.numErrors+r.issues.numWarnings,0,name+' '+JSON.stringify(r.issues.messages.slice(0,3)));
  assert.equal(r.info.resources.filter(x=>x.image).length,1,'one picture');scenes.push(await parse(bytes));
  if(name==='equipment'){const list=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))).asset.extras.sourceSha256;assert.equal(Object.keys(list).length,20);
   for(const [f,sha] of Object.entries(list))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(P.dir,f))).digest('hex'),sha,f+' is the delivered file');}
 }
 return scenes;
}
const CELL=.1,key=(x,y,z)=>Math.round(x/CELL)+','+Math.round(y/CELL)+','+Math.round(z/CELL);
/* The surface of a list of world triangles as 10 cm cells between two heights. */
function cells(triangles,low,high,outside=0){
 const out=new Set(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),p=new THREE.Vector3();
 for(let i=0;i<triangles.length;i+=9){
  a.fromArray(triangles,i);b.fromArray(triangles,i+3);c.fromArray(triangles,i+6);
  if(Math.max(a.y,b.y,c.y)<low||Math.min(a.y,b.y,c.y)>high||Math.max(Math.abs(a.x),Math.abs(b.x),Math.abs(c.x))<outside)continue;
  const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.08));
  for(let u=0;u<=n;u++)for(let v=0;u+v<=n;v++){p.set(0,0,0).addScaledVector(a,u/n).addScaledVector(b,v/n).addScaledVector(c,1-(u+v)/n);if(p.y>=low&&p.y<=high)out.add(key(p.x,p.y,p.z));}
 }
 return out;
}
function world(mesh,matrix){
 const a=mesh.geometry.attributes.position,index=mesh.geometry.index,k=a.normalized?({Int16Array:32767,Int8Array:127})[(a.data||a).array.constructor.name]:1,out=[],v=new THREE.Vector3();
 for(let i=0;i<(index?index.count:a.count);i++){const j=index?index.getX(i):i;v.set(a.getX(j)/k,a.getY(j)/k,a.getZ(j)/k).applyMatrix4(matrix);out.push(v.x,v.y,v.z);}return out;
}
const bounds=t=>{const b=new THREE.Box3(),v=new THREE.Vector3();for(let i=0;i<t.length;i+=3)b.expandByPoint(v.fromArray(t,i));return b;};
async function deck(kind,file,scenes){
 const S=Outfitting.LAYOUT[kind],D=S.deck,lane=kind==='kaga'?11:9.2,wings=kind==='kaga'?7.7:8,model=CarrierShip.finish(await parse(fs.readFileSync(path.join(root,'assets/ships',file))));
 const ship=new THREE.Group();ship.add(model);const kit=Outfitting.create(THREE,{load:()=>new Promise(()=>{})}),{equipment,aircraft}=kit.use(scenes);
 ship.updateMatrixWorld(true);
 const hull=[],solid=[];ship.traverse(o=>{if(!o.isMesh)return;let p=o,part='';while(p){part=p.userData.carrierPart||(['Near','Far','Collision'].includes(p.name)?p.name:part);if(part)break;p=p.parent;}
  if(!o.userData.shipVisualOnly){o.material.side=THREE.DoubleSide;solid.push(o);}else if(!o.userData.shipProxy)for(const n of world(o,o.matrixWorld))hull.push(n);});
 assert(hull.length>90000&&solid.length);
 const ray=new THREE.Raycaster(),floor=(x,z)=>{ray.set(new THREE.Vector3(x,D+3,z),new THREE.Vector3(0,-1,0));return ray.intersectObjects(solid,false)[0]?.point.y;};
 const things=[];
 for(const area of S.areas)for(const [name,x,z,deg] of area){
  assert(equipment[name],'delivered: '+name);const t=world(equipment[name].mesh,new THREE.Matrix4().makeRotationY(deg*Math.PI/180).setPosition(x,D,z)),b=bounds(t);
  assert(Math.abs(b.min.y-D)<.035,kind+' '+name+' stands on the deck '+(b.min.y-D));assert(Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<S.edge,kind+' '+name+' inside the edge '+b.max.x);
  assert(Math.min(Math.abs(b.min.x),Math.abs(b.max.x))>lane,kind+' '+name+' clear of the lane '+b.min.x);
  for(const px of [b.min.x,b.max.x])for(const pz of [b.min.z,b.max.z])assert(Math.abs(floor(px,pz)-D)<.01,kind+' '+name+' has deck below it at '+px+','+pz);
  things.push({name:name+'@'+z,cells:cells(t,D+.12,D+3)});
 }
 const spots=Outfitting.parking(kind,aircraft),landing=kind==='kaga'?-31:-17;const over=[];assert(spots.length>=(kind==='kaga'?20:16),'a working carrier');
 for(const s of spots){
  const t=world(aircraft[s.type].mesh,new THREE.Matrix4().makeRotationY(s.turn).setPosition(s.x,D,s.z)),b=bounds(t),label=kind+' '+s.type+'@'+s.z,out=Math.max(Math.abs(b.min.x),Math.abs(b.max.x))-S.edge;
  assert(Math.abs(b.min.y-D)<.04,label+' on its wheels '+(b.min.y-D));assert(Math.min(Math.abs(b.min.x),Math.abs(b.max.x))>wings,label+' clear of the wing tips of an aircraft taking off '+b.min.x+' '+b.max.x);assert(b.min.z>landing,label+' ahead of the wires');
  // All three wheels on the solid deck and nothing but a folded wing or the tail end past the edge.
  for(const [x,z] of [[-s.track,0],[s.track,0],[0,s.tail]]){const px=s.x+x*Math.cos(s.turn)+z*Math.sin(s.turn),pz=s.z-x*Math.sin(s.turn)+z*Math.cos(s.turn);assert(Math.abs(px)<S.edge-.1&&Math.abs(floor(px,pz)-D)<.01,label+': wheel on the deck at '+px+','+pz);
   let wheel=0;for(let i=0;i<t.length;i+=3)if(t[i+1]<D+.25&&Math.hypot(t[i]-px,t[i+2]-pz)<.35)wheel++;assert(wheel>3,label+' has a wheel there');}
  assert(out<1.5,label+' reaches over the edge by '+out);over.push(+out.toFixed(2));
  things.push({name:label,cells:cells(t,D+.12,D+5)});
 }
 // the deck hands' paths, two and a half minutes of them, with the cart the first one pushes
 const hands=DeckActivity.create(THREE,new THREE.Group(),{service:kind==='kaga'?'ijn':'usnavy',deckY:D,deckHalfWidth:S.edge-(kind==='kaga'?.6:0)}),paths=hands.crew.map((c,i)=>({name:'deck hand '+i,cells:new Set()}));
 for(let i=0;i<1500;i++){hands.update(.1);hands.crew.forEach((c,k)=>{const {x,z,heading}=c.pose;for(let a=0;a<8;a++)for(const r of [.15,.28])for(let y=.2;y<1.8;y+=.1)paths[k].cells.add(key(-z+Math.cos(a*.785)*r,D+y,x+Math.sin(a*.785)*r));
  if(!k){const cx=-z,cz=x+Math.sin(heading)*1.5;for(let u=-.45;u<=.45;u+=.1)for(let v=-1;v<=1;v+=.1)for(const y of [.3,.6])paths[0].cells.add(key(cx+u,D+y,cz+v));}});}
 const free=(list,other)=>{const owner=new Map();for(const t of list)for(const k of t.cells){const o=owner.get(k);assert(!o||o===t.name,kind+': '+o+' touches '+t.name+' at '+k);owner.set(k,t.name);}for(const t of other)for(const k of t.cells){const o=owner.get(k);assert(!o,kind+': '+t.name+' runs into '+o+' at '+k);}return owner.size;};
 const occupied=free(things,[...paths,{name:'the ship',cells:cells(hull,D+.12,D+5,8.5)}]);

 // in the scene: near and simple form
 kit.install(ship,model,kind);const at=new THREE.Vector3(),count=()=>{let near=0,far=0;ship.traverse(o=>{if(o.isInstancedMesh&&o.visible)o.name.endsWith('-far')?far+=o.count:near+=o.count;});return [near,far];};
 ship.position.set(500,0,-300);ship.rotation.y=Math.PI/2;ship.updateMatrixWorld(true);const eye=(x,y,z)=>ship.localToWorld(at.set(x,y,z)).clone(),seen={};
 for(const [n,p] of [['beside',eye(0,D+3,70)],['astern',eye(0,D+20,-230)],['far',eye(900,200,0)]]){kit.update(ship,p,1);const [a,b]=count();seen[n]=[a,b];assert.equal(a+b,spots.length,'each aircraft once');}
 assert(seen.beside[0]>=14&&seen.astern[0]===0&&seen.far[0]===0,JSON.stringify(seen));
 let triangles=0;kit.update(ship,eye(0,D+3,70),1);ship.traverse(o=>{if(!o.isMesh||!o.name.startsWith('carrier-'))return;assert(o.userData.shipVisualOnly&&o.userData.shipLoose&&!o.userData.shipProxy,o.name+' is for the eye only');if(o.visible)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);});
 assert(triangles<290000,'triangles beside the aircraft '+triangles);
 const kinds={};for(const s of spots)kinds[s.type]=(kinds[s.type]||0)+1;return {ship:kind,parked:kinds,items:S.areas.flat().length,overEdge:Math.max(...over),triangles,seen};
}
(async()=>{const scenes=await packs();for(const [kind,file] of [['enterprise','enterprise-cv6-v2.glb'],['kaga','kaga-v2.glb']])console.log(JSON.stringify(await deck(kind,file,scenes)));})().catch(e=>{console.error(e);process.exitCode=1;});

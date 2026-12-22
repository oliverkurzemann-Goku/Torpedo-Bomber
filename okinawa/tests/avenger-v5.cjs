/* Build 319/320: the Avenger (V4, since Build 320 V5: assets/aircraft/avenger-v5.glb) on the real r128 GLTFLoader.
 * The rig's hinge table must match the GLB's own clips; gear, morphs, ground tyres, clones,
 * the closed bay with its torpedo and the three crew under the glass are checked on the file. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
global.THREE=require(path.join(root,'node_modules/three/build/three.js'));global.self=global;global.window=global;
global.document={createElementNS:()=>({style:{}}),createElement:()=>({style:{},getContext:()=>null})};
require(path.join(root,'node_modules/three/examples/js/loaders/GLTFLoader.js'));
THREE.ImageLoader.prototype.load=function(u,ok){const im={width:1,height:1};setTimeout(()=>ok&&ok(im));return im;};
for(const f of ['ordnance.js','crew-figures.js','cockpit-crew.js','avenger-native.js','avenger-bay.js','aircraft-articulation.js'])require(path.join(root,f));
const Rig=global.AvengerRig;
const buf=fs.readFileSync(path.join(root,'assets/aircraft/avenger-v5.glb'));
new THREE.GLTFLoader().parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'',gltf=>{
 try{
  const scene=gltf.scene;scene.updateMatrixWorld(true);
  assert(Rig.isNative(scene),'V4 recognised');
  // 1. Hinge table = clips (one local axis, identity rest, linear).
  const clip=name=>gltf.animations.find(a=>a.name===name);
  const tracks={};for(const a of ['Gear_Retract','Flaps_Down','BombBay_Open','Hook_Down'])for(const t of clip(a).tracks)tracks[t.name]=t;
  for(const [node,[axis,angle]] of Object.entries(Rig.HINGE)){
   const t=tracks[node+'.quaternion'];assert(t,'clip track for '+node);
   const q=new THREE.Quaternion().fromArray(t.values,t.values.length-4),e=new THREE.Euler().setFromQuaternion(q);
   assert(Math.abs(e[axis]-angle)<.002,node+' end angle '+e[axis]+' vs '+angle);
   for(const other of ['x','y','z'])if(other!==axis)assert(Math.abs(e[other])<.002,node+' single axis');
   assert.deepEqual(Array.from(t.values.slice(0,4)).map(v=>+v.toFixed(6)),[0,0,0,1],node+' identity rest');
  }
  const w=tracks['Main_tyre_L.morphTargetInfluences'],n=w.times.length,first=Array.from(w.values).findIndex(v=>v>0);
  assert(Math.abs((first-1)/(n-1)-Rig.MORPH_FROM)<.02,'gear morph starts at '+((first-1)/(n-1)));
  // 2. Install: tyres tagged, gear down, three crew.
  // Build 323: meshes of one rigid body are merged per material (draw budget, 71 mergeable primitives -> 38). Same world-space vertices before and after,
  // every moving part still a separate node.
  scene.updateMatrixWorld(true);
  const worldBox=()=>{const b=new THREE.Box3();scene.traverse(o=>{if(o.isMesh)b.expandByObject(o);});return b;};
  let vertsBefore=0;scene.traverse(o=>{if(o.isMesh)vertsBefore+=o.geometry.attributes.position.count;});const boxBefore=worldBox();
  assert(AircraftArticulation.install(scene,'avenger'),'articulation install');
  const merged=scene.getObjectByName(Rig.ROOT).userData.avengerMergedDraws;
  assert(merged&&merged.before===71&&merged.after<=38,'static draws merged: '+JSON.stringify(merged));
  let vertsAfter=0;scene.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(/^cockpitCrew/.test(p.name))return;vertsAfter+=o.geometry.attributes.position.count;});
  assert.equal(vertsAfter,vertsBefore,'merge keeps every vertex');
  for(const name of Object.keys(Rig.HINGE).concat(['Aileron_L','Elevator_R','Rudder','Propeller','Turret_Yaw','Measured_Hamilton_blade_0']))assert(scene.getObjectByName(name),'moving part kept: '+name);
  const boxAfter=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(/^cockpitCrew/.test(p.name))return;boxAfter.expandByObject(o);});
  assert(boxAfter.min.distanceTo(boxBefore.min)<1e-4&&boxAfter.max.distanceTo(boxBefore.max)<1e-4,'merged skin sits where it was');
  assert(scene.userData.articulation.nativeAvenger);
  const tyres=[];scene.traverse(o=>{if(o.userData.groundWheel)tyres.push(o.name);});
  assert.deepEqual(tyres.sort(),['Main_tyre_L','Main_tyre_R','Tail_tyre']);
  const crew=scene.getObjectByName('cockpitCrew');assert(crew&&crew.children.length>=1,'crew installed');
  // Helmets stay under the glass: greenhouse top 1.15 m, turret dome (z < 0.12) top 0.96 m.
  // Build 321: the turret gunner is merged into his own group on Turret_Yaw, so he turns with the turret.
  const gunner=scene.getObjectByName('cockpitCrewTurret');
  assert(gunner&&gunner.parent&&gunner.parent.name==='Turret_Yaw'&&gunner.children.length>=1,'turret gunner rides on Turret_Yaw');
  scene.updateMatrixWorld(true);let pilotTop=-9,turretTop=-9;const v=new THREE.Vector3();
  for(const g of [crew,gunner])g.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.z<.12)turretTop=Math.max(turretTop,v.y);else pilotTop=Math.max(pilotTop,v.y);}});
  assert(turretTop>.5,'gunner measured under the dome');
  const gunnerAt=()=>{scene.updateMatrixWorld(true);const b=new THREE.Box3(),q=new THREE.Vector3();gunner.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)b.expandByPoint(q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld));});return b;};
  const gunner0=gunnerAt();
  assert(pilotTop<1.12&&turretTop<.93,'helmets under the glass '+pilotTop.toFixed(3)+' / '+turretTop.toFixed(3));
  // 3. Gear: down = identity and no morph; up = clip end and morph 1; ground supports invalidated.
  const L=scene.getObjectByName('MainGear_L'),tyre=scene.getObjectByName('Main_tyre_L');
  assert(Math.abs(L.rotation.z)<1e-12&&tyre.morphTargetInfluences[0]===0,'gear down at rest');
  scene.userData.groundSupports=[1];AircraftArticulation.pose(scene,0,{left:1,right:.5});
  assert(Math.abs(L.rotation.z+Math.PI/2)<1e-9&&tyre.morphTargetInfluences[0]===1&&!scene.userData.groundSupports,'gear up');
  assert(Math.abs(scene.getObjectByName('Flap_L').rotation.x+38*Math.PI/180)<1e-9&&Math.abs(scene.getObjectByName('Flap_R').rotation.x+19*Math.PI/180)<1e-9,'split flaps');
  AircraftArticulation.pose(scene,.5,{left:0,right:0});assert.equal(tyre.morphTargetInfluences[0],0,'morph waits for the late stow');
  AircraftArticulation.controls(scene,1,0);assert(scene.getObjectByName('Aileron_L').rotation.x>0&&scene.getObjectByName('Aileron_R').rotation.x<0,'ailerons oppose');
  // 4. Clones are independent.
  AircraftArticulation.pose(scene,1);const clone=scene.clone(true);AircraftArticulation.pose(clone,0);
  assert(Math.abs(scene.getObjectByName('MainGear_L').rotation.z)<1e-12,'original untouched by its clone');
  assert(Math.abs(clone.getObjectByName('MainGear_L').rotation.z+Math.PI/2)<1e-9);
  assert.notEqual(clone.getObjectByName('Main_tyre_L').morphTargetInfluences,tyre.morphTargetInfluences);
  // 5. Bay: closed interior, torpedo inside the closed doors, doors open to the clip angle.
  const holder=new THREE.Group();holder.add(scene);AvengerBay.install(holder,holder);
  // Build 320: the V5 brings its own closed bay liner; the game adds only the torpedo (no doubled walls).
  assert(holder.getObjectByName('avengerInternalTorpedo'),'torpedo stowed');
  for(const name of ['avengerBayCeiling','avengerBayWall','avengerBayBulkhead'])assert(!holder.getObjectByName(name),'no extra '+name+' inside the V5 liner');
  holder.updateMatrixWorld(true);
  const liner=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh||o.name.startsWith('Measured_bay_door'))return;if(![].concat(o.material).some(m=>/interior green/i.test(m.name)))return;
   const a=o.geometry.attributes.position,q=new THREE.Vector3();for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(q.y<-.3&&q.z>-1&&q.z<4.4&&Math.abs(q.x)<.8)liner.expandByPoint(q);}});
  const nb=AvengerBay.nativeBay;
  assert(!liner.isEmpty()&&Math.abs(liner.max.y-nb.top)<.04&&Math.abs(liner.min.z-nb.rear)<.05&&Math.abs(liner.max.z-nb.front)<.05&&Math.abs(liner.max.x-nb.halfWidth)<.05,'own bay liner as recorded '+JSON.stringify([liner.min,liner.max]));
  const exact=o=>{const b=new THREE.Box3(),q=new THREE.Vector3();o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||!m.visible)return;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)b.expandByPoint(q.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld));});return b;};
  const tb=exact(holder.getObjectByName('avengerInternalTorpedo')),db=exact(scene.getObjectByName('BombBayDoor_L')).union(exact(scene.getObjectByName('BombBayDoor_R')));
  assert(tb.max.y<liner.max.y&&tb.min.y>db.min.y-.01&&tb.max.z<db.max.z&&tb.min.z>db.min.z&&tb.max.x<db.max.x&&tb.min.x>db.min.x,'torpedo stowed inside the closed doors '+JSON.stringify([tb.min,tb.max,db.min,db.max].map(v=>v.toArray().map(n=>+n.toFixed(3)))));
  assert(!AvengerBay.isOpen(holder));AvengerBay.pose(holder,1,1);assert(AvengerBay.isOpen(holder));
  assert(Math.abs(scene.getObjectByName('BombBayDoor_L').rotation.z+82*Math.PI/180)<1e-9,'door opens 82 degrees');
  assert(AvengerBay.releasePoint(holder),'release point');AvengerBay.pose(holder,0,0);assert(!holder.getObjectByName('avengerInternalTorpedo').visible);
  // 6. Dorsal turret follows a target aft, left and above; the muzzle ends up on that line.
  const want=new THREE.Vector3(-.5,.45,-1).normalize();for(let i=0;i<240;i++)Rig.aimRear(scene,want,1/60);
  const rear=Rig.rear(scene);scene.updateMatrixWorld(true);
  const gunBase=rear.pivot.getWorldPosition(new THREE.Vector3()),muzzle=rear.pivot.localToWorld(rear.ports[0].clone());
  assert(muzzle.sub(gunBase).normalize().dot(want)>.995,'turret gun points at the target');
  // The gunner turned with the turret: his mesh frame carries exactly the turret's yaw, and his figure is the rest figure rotated about the turret axis.
  const ty=scene.getObjectByName('Turret_Yaw'),yaw=ty.rotation.y,pivot=ty.getWorldPosition(new THREE.Vector3());
  const fwd=new THREE.Vector3(0,0,1).applyQuaternion(gunner.children[0].getWorldQuaternion(new THREE.Quaternion()));
  assert(Math.abs(yaw)>.3&&Math.abs(Math.atan2(fwd.x,fwd.z)-yaw)<1e-6,'gunner frame yaw '+Math.atan2(fwd.x,fwd.z).toFixed(3)+' = turret '+yaw.toFixed(3));
  const c0=gunner0.getCenter(new THREE.Vector3()).sub(pivot).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(pivot),c1=gunnerAt().getCenter(new THREE.Vector3());
  assert(c0.distanceTo(c1)<.05,'gunner turns with the turret ('+c0.distanceTo(c1).toFixed(3)+' m)');
  const cl=scene.clone(true);assert.equal(cl.getObjectByName('cockpitCrewTurret').parent.name,'Turret_Yaw','clones keep the gunner on their own turret');
  Rig.reset(scene);assert.equal(scene.getObjectByName('Turret_Yaw').rotation.y,0);
  // 7. Wing guns and propeller.
  assert.equal(Rig.frontMuzzles(scene,scene).length,2);assert.equal(Rig.propeller(clone).name,'Propeller');
  console.log('Avenger V5: hinge table = GLB clips, gear morph from '+Rig.MORPH_FROM+', three tagged tyres, independent clones, closed bay with torpedo, crew under glass ('+pilotTop.toFixed(2)+' / '+turretTop.toFixed(2)+' m).');
 }catch(e){console.error(e);process.exitCode=1;}
},e=>{console.error(e);process.exitCode=1;});

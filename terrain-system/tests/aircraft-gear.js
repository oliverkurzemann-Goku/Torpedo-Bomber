// Regression for the welded wheels in the real Fw 190 and Bf 109 GLBs.
// The former wheel cut removed thousands of wing faces and left visible holes.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=require('three');global.THREE=THREE;require('../../aircraft-rotors.js');global.self=global;global.window=global;
class ImageStub{
 constructor(){this.listeners={};this.width=2;this.height=2;}
 addEventListener(type,fn){this.listeners[type]=fn;}
 removeEventListener(){}
 set src(_){queueMicrotask(()=>this.listeners.load?.());}
}
global.document={createElementNS(){return new ImageStub();},createElement(type){return type==='canvas'?{getContext(){return {drawImage(){},getImageData(){return {data:[60,60,60,255]};}}}}:new ImageStub();}};
vm.runInThisContext(fs.readFileSync(process.env.GLTF_LOADER_R128,'utf8'));
const root=path.resolve(__dirname,'../..'),html=fs.readFileSync(path.join(root,'remagen-mission.html'),'utf8');
vm.runInThisContext(html.slice(html.indexOf('function samplePoints('),html.indexOf('// Find the propeller BY GEOMETRY')));
vm.runInThisContext("const JET_KINDS=['me262','me163'],NO_PROP_KINDS=['b24'],MULTI_ENGINE_KINDS=['b17'],TRICYCLE_KINDS=['me262'];\n"+
 html.slice(html.indexOf('function readVert('),html.indexOf('function loadModels(){')));
const loader=new THREE.GLTFLoader();
async function load(file){const b=fs.readFileSync(path.join(root,file));return new Promise((resolve,reject)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',resolve,reject));}
function faceCount(group,minimumY){let total=0;group.updateMatrixWorld(true);group.traverse(o=>{
 if(!o.isMesh||!o.geometry?.index)return;
 const {position}=o.geometry.attributes,index=o.geometry.index.array,p=new THREE.Vector3();
 for(let i=0;i<index.length;i+=3){if(index[i]===index[i+1]&&index[i]===index[i+2])continue;
  for(let k=0;k<3;k++){readVert(position,index[i+k],p);o.localToWorld(p);if(p.y>=minimumY){total++;break;}}
 }
});return total;}
(async()=>{
 const {scene:p47}=await load('p47new.glb'),p47Root=new THREE.Group();p47Root.add(p47);
 const p47Size=new THREE.Box3().setFromObject(p47Root).getSize(new THREE.Vector3());
 p47.scale.setScalar(12.42/p47Size.x);p47Root.updateMatrixWorld(true);
 p47.position.copy(new THREE.Box3().setFromObject(p47Root).getCenter(new THREE.Vector3())).negate();
 p47Root.updateMatrixWorld(true);
 const wing=p47.getObjectByName('Object_3'),nose=p47.getObjectByName('Object_4');
 const originalWing=wing.geometry.index.array.slice(),originalNose=nose.geometry.index.array.slice();
 const p47Rig=rigModel(p47Root,'p47');
 const p47Main=p47Root.getObjectByName('gear').children.slice(0,2);
 assert(p47Main.every(g=>g.position.z>1.7&&g.position.z<2.4),'P-47 main wheels belong under the forward wing, ahead of the cockpit');
 const tyres=[];p47Root.getObjectByName('gear').traverse(o=>{if(o.userData.groundWheel)tyres.push(o);});
 assert.equal(tyres.length,3);assert(tyres.slice(0,2).every(t=>t.geometry.type==='TorusGeometry'));
 assert(Math.abs(p47Main[0].position.x-p47Main[1].position.x)>4.7,'P-47 gear spans the forward wing, not fuselage');
 for(const tire of tyres.slice(0,2)){const size=new THREE.Box3().setFromObject(tire).getSize(new THREE.Vector3());assert(size.y>.85&&size.z>.85&&size.x<.28,'readable round tyres, correct lateral axle');}
 const beforeGear=p47Main.map(g=>g.rotation.z);poseP47Gear(p47Root,.5);assert(p47Main.every((g,i)=>Math.abs(g.rotation.z-beforeGear[i])>.6),'P-47 folds into the wings');poseP47Gear(p47Root,1);
 assert.match(p47Rig,/original P-47 four-blade propeller/);
 const rotor=p47Root.getObjectByName('prop'),originalPart=rotor.getObjectByName('original P-47 propeller');
 assert(originalPart?.geometry?.index.count>=4500,'the GLB blades, roots and spinner rotate together');
 assert.strictEqual(originalPart.material,nose.material,'the original propeller texture is retained');
 assert.ok(rotor.position.z>4.9,'the propeller pivots at the original front shaft, not behind the cowl');
 const pv=new THREE.Vector3(),pi=wing.geometry.index.array,pp=wing.geometry.attributes.position;
 for(let i=0;i<pi.length;i+=3){
  readVert(pp,originalWing[i],pv);wing.localToWorld(pv);
  if(Math.abs(pv.x)>1.8)assert.equal(pi[i+1],originalWing[i+1],
    'the P-47 wing skin and its gun mounts must remain intact');
 }
 const newNose=nose.geometry.index.array;
 assert(originalNose.some((n,i)=>n!==newNose[i]),'only the extracted original rotor is hidden in the fixed mesh');
 console.log('p47',JSON.stringify({rig:p47Rig,propellerZ:rotor.position.z,rotatingFaces:originalPart.geometry.index.count/3}));
 for(const [kind,file,yaw,span] of [['fw190','fw190.glb',0,10.51],['bf109','bf109new.glb',0,9.92]]){
  const {scene:src}=await load(file),model=new THREE.Group();model.add(src);src.rotation.y=yaw;src.updateMatrixWorld(true);
  const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());src.scale.setScalar(span/size.x);
  model.updateMatrixWorld(true);src.position.copy(new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())).negate();model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(model),s=box.getSize(new THREE.Vector3()),floor=box.min.y+s.y*.30;
  const originalWheels=kind==='bf109'?findGearClusters(model,box,s,kind).clusters:null;
  const upperBefore=faceCount(model,floor-.36),rig=rigModel(model,kind),upperAfter=faceCount(src,floor-.36);
  // The propeller is intentionally cut from the welded mesh too; even if all
  // its faces sit above this plane, the wing cut may remove none beyond them.
  let removed=0;
  if(kind==='fw190'){
    assert.match(rig,/original FW 190 three-blade propeller/);
    assert.match(rig,/original wings retained/);
    const rotor=model.getObjectByName('prop');assert(rotor.position.z>4.0,'FW rotor sits ahead of the original cowling');
    assert.equal(rotor.userData.originalRotorFaces,2251,'all original blades, roots and spinner rotate together');
    assert(upperBefore-upperAfter<=2251,'FW airframe loses only the extracted original propeller');
  }else{
    const propFaces=Number(rig.match(/cut (\d+) moulded blade triangles/)[1]);
    assert.ok(upperBefore-upperAfter<=propFaces,kind+' wing skin was removed');
    assert.match(rig,/cut \d+ welded gear triangles, built gear/);
    removed=Number(rig.match(/cut (\d+) welded gear triangles/)[1]);
    assert.ok(removed>0&&removed<100,kind+' wheel cut must stay local');
  }
  const gear=model.getObjectByName('gear');assert.equal(gear.children.length,3);
  if(kind==='bf109'){
   const station=originalWheels.reduce((n,w)=>n+w.cz,0)/originalWheels.length;
   assert(gear.children.slice(0,2).every(g=>Math.abs(g.position.z-station)<.1),'Bf 109 replacement axles match the real GLB wheel station');
  }
  const wheels=gear.children.slice(0,2).map(g=>new THREE.Box3().setFromObject(g));
  assert.ok(wheels.every(b=>b.min.y<box.min.y-.55),kind+' main gear is hidden inside wing');
  if(kind==='bf109')assert.ok(wheels.every(b=>b.min.y>box.min.y-1.05),
    'Bf 109 wheels must not hang on long stilts');
  assert.ok(Math.abs(wheels[0].min.y-wheels[1].min.y)<.05,kind+' wheel axles differ in height');
  if(kind==='fw190'){
    brightenFighterSkin(src,kind);
    const painted=[];src.traverse(o=>{if(o.isMesh)painted.push(...[].concat(o.material).filter(m=>m?.emissiveIntensity>.1));});
    assert.ok(painted.length>0&&painted.every(m=>m.emissiveMap===null),'FW ambient fill remains intact');
  }
  // Bf109/Me262 finish needs a real PMREM/WebGL renderer: deck-night-browser.cjs.
  console.log(kind,JSON.stringify({removedWheelFaces:removed,upperWingFaces:upperAfter,wheelBottom:wheels[0].min.y}));
 }
 const jet=(await load('me262.glb')).scene;
 const jetRoot=new THREE.Group();jetRoot.add(jet);
 const original=new Map();jet.traverse(o=>{if(o.isMesh&&o.geometry?.index)original.set(o,o.geometry.index.array.slice());});
 assert(original.size>0,'shipped Me 262 has indexed wing meshes');
 const jetRig=rigModel(jetRoot,'me262');
 assert.match(jetRig,/without cutting wing geometry/);
 for(const [mesh,indices] of original)
  assert.deepEqual(mesh.geometry.index.array,indices,'Me 262 wing and nacelle faces must stay intact');
 assert.equal(jetRoot.getObjectByName('gear').children.length,3,'jet retains its tricycle gear');
 assert.equal(jetRoot.children.filter(o=>o.geometry?.type==='CircleGeometry').length,0,'no grey wheel-cut disks on wings');
 const rocket=(await load('me163.glb')).scene,rocketRoot=new THREE.Group();rocketRoot.add(rocket);
 const points=samplePoints(rocket,3000),yaw=detectYaw(rocket);
 assert.equal(yaw.yaw,Math.PI,'the symmetry heuristic gives the wrong nose for the tailless Me 163');
 // Since Build 209/210 the game loads only the own Komet; its MODEL_FIX entry pins the nose forward.
 assert.match(html,/'assets\/aircraft\/me163b-own\.glb':\s*\{yaw:0\b/,'the shipped Komet has a fixed forward-facing orientation');
 assert(points.length>3000&&yaw.conf>.95,'real Me 163 model symmetry verified');
 const rocketRig=rigModel(rocketRoot,'me163');
 assert.match(rocketRig,/take-off trolley removed; retractable skid added/);
 for(const name of ['Object_9','Object_10'])
  assert.equal(rocketRoot.getObjectByName(name)?.visible,false,'Me 163 take-off trolley '+name+' is jettisoned');
 const skid=rocketRoot.getObjectByName('gear');
 assert(skid&&skid.children.length===2,'Me 163 has a retractable runner, not fixed wheels');
 assert.equal(rocketRoot.getObjectByName('prop')?.children.length,0,'Me 163 must not get a propeller');
 assert(html.includes("M().id==='fighter'&&i===0?'me163'"),'Komet remains a Valley Patrol opponent');
 assert(html.includes("id:'komet'"),'Komet is now available as a player interception sortie');
})().catch(e=>{console.error(e);process.exitCode=1;});

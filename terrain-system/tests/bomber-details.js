// Real bomber assets: each shaft spins and MG rounds leave the turret, not the fuselage centre.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=require('three');global.THREE=THREE;require('../../aircraft-rotors.js');global.self=global;global.window=global;
require('../../game-runtime.js');require('../../b17-native.js');require('../../aircraft-articulation.js');const {GameRuntime}=global;
class ImageStub{
  constructor(){this.listeners={};this.width=2;this.height=2;}
  addEventListener(type,fn){this.listeners[type]=fn;}
  removeEventListener(){}
  set src(_){queueMicrotask(()=>this.listeners.load?.());}
}
global.document={createElementNS(){return new ImageStub();},createElement(type){return type==='canvas'
  ? {getContext(){return {drawImage(){},getImageData(){return {data:[60,60,60,255]};}};}}
  : new ImageStub();}};
vm.runInThisContext(fs.readFileSync(process.env.GLTF_LOADER_R128,'utf8'));
const root=path.resolve(__dirname,'../..'),html=fs.readFileSync(path.join(root,'remagen-mission.html'),'utf8');
vm.runInThisContext(html.slice(html.indexOf('function samplePoints('),html.indexOf('// Find the propeller BY GEOMETRY')));
vm.runInThisContext("const JET_KINDS=['me262','me163'],NO_PROP_KINDS=['b24'],MULTI_ENGINE_KINDS=['b17'],TRICYCLE_KINDS=['me262'];\n"+
  html.slice(html.indexOf('function readVert('),html.indexOf('function loadModels(){')));
vm.runInThisContext(html.slice(html.indexOf('function bomberRotors('),html.indexOf('function spawnBombers(')));
const loader=new THREE.GLTFLoader();
async function load(file){
  const b=fs.readFileSync(path.join(root,file));
  return new Promise((resolve,reject)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',resolve,reject));
}
(async()=>{
  for(const [file,span,kind,axis] of [['assets/aircraft/b17-helijah.glb',31.62,'b17','z']]){   // Build 324: the only bomber the game ships
    const gltf=await load(file),group=new THREE.Group(),src=gltf.scene;
    group.add(src);src.updateMatrixWorld(true);
    const width=new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).x;
    src.scale.setScalar(span/width);group.updateMatrixWorld(true);
    src.position.copy(new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3())).negate();
    group.updateMatrixWorld(true);
    const rig=rigModel(group,kind);
    assert.match(rig,/native helijah B-17: original propellers across 4 engines/);
    const aircraft=group.clone(true),rotors=bomberRotors(aircraft),stations=bomberGunStations(aircraft);
    assert.equal(rotors.length,4,kind+' must spin four independent shafts even on a cloned enemy');
    assert(rotors.every(r=>r.userData.spinAxis===axis),kind+' must rotate around each shaft axis');
    assert.equal(new Set(rotors.map(r=>Math.round(r.getWorldPosition(new THREE.Vector3()).x*10))).size,4,
      kind+' rotors must sit at four separate wing engines');
    assert(rotors.every(r=>{
      const s=new THREE.Box3().setFromObject(r).getSize(new THREE.Vector3());
      return s.x>2.3&&s.y>2.0;
    }),'B-17 rotating blades must be large enough to read in flight');
    const e={group:aircraft,rotors,gunStations:stations,kind,bomber:true,alive:true,
      pos:new THREE.Vector3(20000,1000,20000),vel:new THREE.Vector3(0,0,72),heading:0,pitch:0,roll:0,
      hp:30,maxhp:30,cool:0};
    const P={pos:new THREE.Vector3(20000,1300,20000),spd:120,alive:true};
    const tracers=[],scene=new THREE.Scene();scene.add(aircraft);
    const code=html.slice(html.indexOf('const bomberRoundGeo='),html.indexOf('function damagePlayer(',html.indexOf('const bomberRoundGeo=')));
    // Build 220: the bomber flies the computed core as its own type.
    const FlightCore=require('../../flight-core.js'),FlightControl=require('../../flight-control.js');
    const ctx=vm.createContext({GameRuntime,THREE,P,scene,tracers,groundY:()=>0,RTILE:10000,RGRID_W:4,RGRID_H:4,FlightCore,FlightControl,coreOn:k=>FlightCore.has(k),
      D:()=>({id:'rookie',aim:1,dmg:.5}),noseDir:()=>new THREE.Vector3(0,0,1),spawnSmoke(){}});
    vm.runInContext(html.slice(html.indexOf('function flightAltitudeLimit('),html.indexOf('function spawnEnemyAir('))+code,ctx);
    const spin=rotors[0].rotation[axis];
    ctx.updateBomber(e,.05,P.pos.clone().sub(e.pos),300);
    const step=Math.abs(rotors[0].rotation[axis]-spin);
    assert(step>.5&&step<Math.PI/3,kind+' propeller advances without low-FPS blade aliasing');
    assert.equal(tracers.length,2,kind+' single rookie gunner fires two small rounds');
    const dorsal=aircraft.localToWorld(stations[0].pos.clone());
    assert(tracers.every(t=>t.mesh.position.distanceTo(dorsal)<10),kind+' bullets must originate at dorsal turret');
    assert(tracers.every(t=>t.mesh.geometry.parameters.depth<1.5&&t.damage===2.25),
      kind+' rounds are smaller without doubling hit damage');
    for(const [z,stationId] of [[300,2],[-300,3]]){
      P.pos.set(20000,1000,20000+z);e.cool=0;
      const before=tracers.length;
      ctx.updateBomber(e,.05,P.pos.clone().sub(e.pos),P.pos.distanceTo(e.pos));
      assert(tracers.length>before,kind+' nose/tail volley really fires');
      const muzzle=aircraft.localToWorld(stations[stationId].pos.clone());
      assert(tracers.slice(before).every(t=>t.mesh.position.distanceTo(muzzle)<10),
        kind+' nose/tail fire must start at the turret facing the player');
    }
    assert(new Set(tracers.map(t=>t.mesh.material.color.getHex())).size===2,
      kind+' burst must mix dark rounds with faint bright tracers');
    console.log(kind,'four rotating engines; turret-origin, short mixed rounds');
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

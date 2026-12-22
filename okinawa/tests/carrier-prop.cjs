/* Real GLB and r128 GLTFLoader regression: every Avenger escort and raider
   turns its own propeller, and the Zero's gear sits on its wing. Run with NODE_PATH set
   to the project's test dependencies. */
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const THREE=require('three');global.THREE=THREE;global.self=global;global.window=global;
class ImageStub{
 constructor(){this.listeners={};this.width=2;this.height=2;}
 addEventListener(event,fn){this.listeners[event]=fn;}
 removeEventListener(){}
 set src(_){queueMicrotask(()=>this.listeners.load?.());}
}
global.document={createElementNS(){return new ImageStub();}};
vm.runInThisContext(fs.readFileSync(require.resolve('three/examples/js/loaders/GLTFLoader.js'),'utf8'));
for(const f of ['flight-support','game-runtime','ordnance','crew-figures','cockpit-crew','avenger-native','aircraft-articulation'])require('../../'+f+'.js');
const root=path.resolve(__dirname,'../..'), html=fs.readFileSync(path.join(root,'torpedo-carrier.html'),'utf8');
vm.runInThisContext(html.slice(html.indexOf('function makeZeroGear('),html.indexOf('function buildZeroMesh(){')));
function glb(file){return new Promise((resolve,reject)=>{const raw=fs.readFileSync(path.join(root,file));
 new THREE.GLTFLoader().parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'',v=>resolve(v.scene),reject);
});}
(async()=>{
 // Build 324: the retired third-party Avenger and Dauntless are gone from the repository. Their
 // successors carry a named propeller, so the check is what the game does with them: each wingman and
 // raider turns its own propeller, flies wheels-up, and leaves the player's model alone.
 const model=await glb('assets/aircraft/avenger-v5.glb'),avenger=new THREE.Group();
 model.position.sub(new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3()));
 avenger.userData.nativeAvenger=true;avenger.add(model);avenger.rotation.y=Math.PI;AircraftArticulation.install(model,'avenger');
 AircraftArticulation.pose(model,1,{left:0,right:0});
 const playerProp=AvengerRig.propeller(model),leg=o=>o.getObjectByName(GEAR).quaternion.clone();
 const GEAR=[...['MainGear_L','MainGear_R','Gear_L','Gear_R']].find(n=>model.getObjectByName(n));assert(GEAR,'named main gear');
 const down=leg(model),common={THREE,AvengerRig,AircraftArticulation,gltfRoot:avenger,sbdTemplate:null,propPivot:playerProp,gearMesh:[],planeBody:null,
  nativeAvenger:()=>true,cowlCentre:()=>null,fitPropeller:()=>{throw Error('a native Avenger must turn its own propeller');},rigOwnProp:()=>null,makePropBlades:()=>{throw Error('no built-up blades on a native Avenger');}};
 const escortContext=vm.createContext({...common,P:{pos:new THREE.Vector3(0,180,0),heading:0,pitch:0,spd:80},
   APP_SPD:65,STALL_SPD:31,wingmen:[],scene:new THREE.Scene(),isSBD:()=>false,isCorsair:()=>false});
 vm.runInContext(html.slice(html.indexOf('function makeWingmanModel('),html.indexOf('function updateWingmen(dt){'))+
   '\n'+html.slice(html.indexOf('function playerLateral(){'),html.indexOf('function makeWingmanModel('))+
   '\n'+html.slice(html.indexOf('function noseDir(){'),html.indexOf('function setupNativeAvenger(')).replace('function nativeAvenger()','function ignoredNativeAvenger()'),escortContext);
 escortContext.spawnWingman(0);escortContext.spawnWingman(1);
 assert.equal(escortContext.wingmen.length,2,'six-second join-up spawns two escorts without a frame error');
 const raiderContext=vm.createContext({...common,scene:new THREE.Scene(),raiders:[],carrierX:0,pacificOps:null});
 vm.runInContext(html.slice(html.indexOf('function makeWingmanModel('),html.indexOf('function spawnWingman('))+
  '\n'+html.slice(html.indexOf('function spawnRaider(i,n){'),html.indexOf('function killRaider(r,')),raiderContext);
 for(let i=0;i<3;i++)raiderContext.spawnRaider(i,3);
 assert.equal(raiderContext.raiders.length,3,'Zero defence launches three live attackers');
 const discs=new Set([playerProp]);
 for(const a of [...escortContext.wingmen,...raiderContext.raiders]){
  assert(a.disc&&!discs.has(a.disc),'every aircraft has its own propeller');discs.add(a.disc);
  assert.equal(AvengerRig.propeller(a.mesh),a.disc,'and it is the one in its own nose');
  a.disc.rotation.z+=.3;assert.notEqual(a.disc.rotation.z,playerProp.rotation.z,'rotor transforms are independent');
  assert(leg(a.mesh).angleTo(down)>1,'clones fly wheels-up');let faces=0;
  a.mesh.traverse(o=>{if(o.isMesh)faces+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
  assert(faces<100000,'escort stays affordable (V5 with its three crew is about 95 000 triangles): '+faces);
 }
 assert(leg(model).angleTo(down)<1e-9,'the player keeps the gear down');
 const zero=await glb('zero.glb'),zeroBox=new THREE.Box3().setFromObject(zero);
 const zeroSize=zeroBox.getSize(new THREE.Vector3());
 zero.position.sub(zeroBox.getCenter(new THREE.Vector3()));
 zero.scale.setScalar(11/Math.max(zeroSize.x,zeroSize.y,zeroSize.z));
 const zeroHolder=new THREE.Group();zeroHolder.add(zero);
 zero.traverse(o=>{if(o.isMesh)o.material.side=THREE.DoubleSide;});
 zeroHolder.updateMatrixWorld(true);
 zeroHolder.add(makeZeroGear());
 for(const player of [true,false]){
   const copy=zeroHolder.clone(true);
   if(player)copy.rotation.y=Math.PI; // Actual player-facing template orientation.
   setZeroGearVisible(copy,player);
   assert.equal(copy.getObjectByName('zeroGear').visible,player,'Zero landing gear follows player lever; enemy gear stays up');
   if(player){
     copy.updateMatrixWorld(true);
     const gear=copy.getObjectByName('zeroGear'),ray=new THREE.Raycaster();
     const body=copy.children[0];
     for(const label of ['L','R']){
       const leg=gear.getObjectByName('zeroMainLeg'+label),wheel=gear.getObjectByName('zeroMainWheel'+label);
       const length=leg.geometry.parameters.height;
       const root=leg.localToWorld(new THREE.Vector3(0,-length/2,0));
       const axle=leg.localToWorld(new THREE.Vector3(0,length/2,0));
       ray.set(new THREE.Vector3(root.x,-5,root.z),new THREE.Vector3(0,1,0));
       const surface=ray.intersectObject(body,true)[0];
       assert(surface&&Math.abs(surface.point.y-root.y)<.04,'Zero main leg attaches to the actual wing underside, not empty space');
       assert(length>.5&&length<.62,'Zero main strut is compact');
       assert(axle.distanceTo(wheel.getWorldPosition(new THREE.Vector3()))<1e-6,'Zero strut reaches its wheel axle');
       const bottom=new THREE.Box3().setFromObject(wheel).min.y;
       assert(root.y-bottom>.75&&root.y-bottom<.85,'wheel-to-wing clearance stays compact');
     }
     const tail=gear.getObjectByName('zeroTailLeg'),length=tail.geometry.parameters.height;
     const root=tail.localToWorld(new THREE.Vector3(0,-length/2,0));
     ray.set(new THREE.Vector3(root.x,-5,root.z),new THREE.Vector3(0,1,0));
     const surface=ray.intersectObject(body,true)[0];
     assert(surface&&Math.abs(surface.point.y-root.y)<.04,'spornrad leg attaches to the actual tail belly');
     assert(length<.32,'Zero tail strut is short');
   }
 }
 console.log('Avenger V5: two escorts and three raiders each turn their own propeller, wheels up; Zero landing gear on the real wing');
})().catch(e=>{console.error(e);process.exitCode=1;});

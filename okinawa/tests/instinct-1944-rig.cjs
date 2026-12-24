'use strict';
/* Build 326: the D3A2 Val, the B5N2 Kate, the Spitfire Mk IXc and the Ohka, made from the owner's deliveries by scripts/prepare-instinct-1944.cjs, and the pure rules of the two Spitfire sorties.
 *   * the four shipped GLBs are what the script makes of the delivered files, byte for byte; the three aircraft pass the rig contract, the Ohka the glTF validator;
 *   * tyres on one ground line, gear folds (the Val's spatted legs stay), clones pose on their own, flaps, brakes, hook and controls move;
 *   * stores follow the load, the rear guns aim inside their cone, muzzles sit on the model;
 *   * flying bombs, wing-tipping and the beer behave the same at 20, 60 and 120 FPS. */
const fs=require('node:fs'),os=require('node:os'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const validator=require('gltf-validator');   // before the browser stand-ins below
const root=path.resolve(__dirname,'../..');global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.listeners={};this.width=this.height=1;}addEventListener(t,f){this.listeners[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.listeners.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
for(const m of ['aircraft-contract','aircraft-articulation','spitfire-sorties'])require('../../'+m+'.js');
const box=o=>{o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o);},FILES={val:'d3a2-val.glb',kate:'b5n2-kate.glb',spitfire:'spitfire-mk9c.glb',ohka:'ohka-model11.glb'};
const load=bytes=>new Promise((y,n)=>new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'',y,n));
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'instinct-')),read=f=>fs.readFileSync(path.join(root,'assets/aircraft',f)),report={};
 try{execFileSync(process.execPath,[path.join(root,'scripts/prepare-instinct-1944.cjs'),tmp]);for(const f of Object.values(FILES))assert(fs.readFileSync(path.join(tmp,f)).equals(read(f)),'the script reproduces '+f);}finally{fs.rmSync(tmp,{recursive:true,force:true});}
 const {checkContract}=await import(path.join(root,'scripts/check-rig-contract.mjs'));
 const SPAN={val:14.37,kate:15.52,spitfire:11.23};
 for(const kind of ['val','kate','spitfire']){
  const bytes=read(FILES[kind]),r=checkContract(bytes);assert.deepEqual(r.errors,[],kind+' contract: '+r.errors.join('; '));
  const frame=new THREE.Group();frame.add((await load(bytes)).scene);AircraftArticulation.install(frame,kind);assert(frame.userData.articulation?.nativeContract,kind);
  const part=n=>{const o=frame.getObjectByName(n);assert(o,kind+' part '+n);return o;},flaps={left:0,right:0};
  AircraftContract.pose(frame,1,flaps);const whole=box(frame),size=whole.getSize(new THREE.Vector3());assert(Math.abs(size.x-SPAN[kind])<.12,kind+' span '+size.x);
  const tyres=[];frame.traverse(o=>{if(o.userData.groundWheel)tyres.push(o);});assert.equal(tyres.length,3,kind+' three tyres');
  const main=tyres.filter(t=>Math.abs(box(t).getCenter(new THREE.Vector3()).x)>.6);assert.equal(main.length,2);const low=main.map(t=>box(t).min.y);assert(Math.abs(low[0]-low[1])<.02,kind+' main wheels level '+low);
  assert(main.every(t=>box(t).getCenter(new THREE.Vector3()).z>box(tyres.find(q=>!main.includes(q))).getCenter(new THREE.Vector3()).z+3),kind+': the tail wheel is at the tail (nose +Z)');
  const legs=()=>['GearLeft','GearRight'].map(n=>box(part(n)).min.y),down=legs(),copy=frame.clone(true);AircraftContract.pose(frame,0,flaps);const up=legs();
  if(kind==='val')assert(up.every((y,i)=>Math.abs(y-down[i])<1e-6),'the spatted legs are fixed');else assert(up.every((y,i)=>y>down[i]+.6),kind+' legs fold '+down+' -> '+up);
  AircraftContract.pose(copy,1,flaps);assert(Math.abs(box(copy.getObjectByName('GearLeft')).min.y-down[0])<.01,kind+' clone has its wheels down');
  const angle=(n,f)=>{const o=part(n),q=o.quaternion.clone();f();return o.quaternion.angleTo(q);};
  for(const n of ['FlapLeft','FlapRight']){AircraftContract.pose(frame,0,flaps);assert(angle(n,()=>AircraftContract.pose(frame,0,{left:1,right:1}))>.4,kind+' '+n);}AircraftContract.pose(frame,0,flaps);
  AircraftContract.controls(frame,0,0);for(const [n,a] of [['AileronLeft',[1,0]],['AileronRight',[1,0]],['ElevatorLeft',[0,1]]]){assert(angle(n,()=>AircraftContract.controls(frame,...a))>.12,kind+' '+n);AircraftContract.controls(frame,0,0);}
  const shown=ns=>ns.map(n=>part(n).visible?1:0).join('');
  if(kind==='spitfire'){AircraftContract.stores(frame,{});assert.equal(shown(['KegLeft','KegRight']),'00','no beer on a war load');AircraftContract.stores(frame,{kegs:2});assert.equal(shown(['KegLeft','KegRight']),'11');AircraftContract.stores(frame,{kegs:1});assert.equal(shown(['KegLeft','KegRight']),'10');
   const m=AircraftContract.muzzles(frame);assert.equal(m.length,6,'two cannon and four .303');assert(m.every(p=>Math.abs(p.x)>1.5),'all in the wings');assert(Math.abs(m.reduce((s,p)=>s+p.x,0))<.05,'three a side');}
  else{const bombs=kind==='val'?['BombLeft','BombRight','BombCenter']:[];
   if(kind==='val'){AircraftContract.stores(frame,{bombs:3});assert.equal(shown(bombs),'111');AircraftContract.stores(frame,{bombs:2});assert.equal(shown(bombs),'110','the heavy bomb goes first');}else{AircraftContract.stores(frame,{torpedo:true});assert.equal(shown(['Torpedo']),'1');}
   AircraftContract.stores(frame,{});assert.equal(shown(kind==='val'?bombs:['Torpedo']),kind==='val'?'000':'0');
   assert.equal(AircraftContract.muzzles(frame).length,kind==='val'?2:0,kind+' forward guns');const rear=AircraftContract.muzzles(frame,null,true);assert.equal(rear.length,1,'one gun aft');
   const dir=new THREE.Vector3(.4,.5,-1).normalize();assert(AircraftContract.aimRear(frame,dir));const g=part('RearGun');frame.updateMatrixWorld(true);
   const rest=new THREE.Quaternion().fromArray(g.userData.rigRest).invert(),d=new THREE.Vector3(0,0,-1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).multiply(rest));assert(d.angleTo(dir)<1e-4,'the barrel points at the target');assert.equal(AircraftContract.aimRear(frame,new THREE.Vector3(0,0,1)),false,'never forward through her own tail');
   assert(angle('ArrestorHook',()=>AircraftContract.pose(frame,0,flaps,{hook:1}))>.3,kind+' hook');if(kind==='val')assert(angle('DiveBrakeLeft',()=>AircraftContract.pose(frame,0,flaps,{brake:1}))>.6,'dive brakes');}
  report[kind]={triangles:r.triangles??r.stats?.triangles,mb:+(bytes.length/1048576).toFixed(2)};}
 {const bytes=read(FILES.ohka),v=await validator.validateBytes(new Uint8Array(bytes));assert.equal(v.issues.numErrors,0);const s=box((await load(bytes)).scene).getSize(new THREE.Vector3());assert(Math.abs(s.x-5.12)<.1&&Math.abs(s.z-6.07)<.15,'Ohka 5.12 x 6.07 m: '+s.x+' x '+s.z);}

 // ---- the pure rules at three frame rates ----
 const S=SpitfireSorties,D=S.DIVER;
 {let k=7;const rnd=()=>((k=(k*1103515245+12345)%2147483648)/2147483648),ground=(x,z)=>200+90*Math.sin(x/2300)*Math.cos(z/1900);
  for(let i=0;i<60;i++){const v=S.diverStart(i,{minX:1500,maxX:26500,midZ:15800,ground},rnd);assert.equal(v.x,26500);let clear=1e9;for(let s=0;s<=v.len;s+=100)clear=Math.min(clear,v.y-ground(v.x+Math.sin(v.heading)*s,v.z+Math.cos(v.heading)*s));assert(clear>D.agl[0]-40,'the lane clears every hill '+clear);assert(Math.sin(v.heading)<-.8,'westward');}}
 assert(S.blast(D.blast+1)===0||!S.blast(D.blast+1),'outside the blast nothing happens');assert(S.blast(20)>S.blast(100),'closer is worse');assert(D.far>D.blast,'the safe range pays');
 for(const fps of [20,60,120]){const dt=1/fps,t={t:0,side:0};let time=0,done=false;while(!done&&time<5){const r=S.tipStep(t,dt,{long:1,side:8,up:-.5,dist:8},3);time+=dt;done=r===true||r?.done||r?.tipped;}assert(done&&Math.abs(time-D.tip.hold)<.12,'tipped after '+time+' s at '+fps);
  const q={t:0,side:0};for(let i=0;i<fps*5;i++){const r=S.tipStep(q,dt,{long:1,side:8,up:-.5,dist:8},40);assert(!(r===true||r?.done||r?.tipped),'not in passing');}}
 const cool={};for(const fps of [20,60,120]){const dt=1/fps,k=S.kegStart();let t=0;while(!k.cold&&t<400){S.kegStep(k,dt,{alt:2900,load:1});t+=dt;}cool[fps]=t;assert(k.cold&&k.n===2,'cold at '+fps);}
 assert(Math.max(...Object.values(cool))-Math.min(...Object.values(cool))<.5,'the same at every frame rate '+JSON.stringify(cool));
 {const k=S.kegStart();for(let i=0;i<60*300;i++)S.kegStep(k,1/60,{alt:300,load:1});assert(!k.cold,'low flying never cools the beer');assert.equal(S.kegVerdict(k).ok,false,'warm beer is no delivery');}
 {const k=S.kegStart();let t=0,burst=null;while(!burst&&t<20){burst=S.kegStep(k,1/60,{alt:2000,load:5});t+=1/60;}assert.equal(burst,'burst');assert.equal(k.n,1);assert(t>1&&t<8,'a hard pull bursts a keg after '+t);k.temp=8;k.foam=0;assert.equal(S.kegVerdict(k).grade,'half');assert.equal(S.kegTouch(k,1),null);assert.equal(k.foam,0,'a gentle touchdown shakes nothing');S.kegTouch(k,4);assert(k.foam>20);k.n=0;assert.equal(S.kegVerdict(k).ok,false);}
 report.coolS=+cool[60].toFixed(1);console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exit(1);});

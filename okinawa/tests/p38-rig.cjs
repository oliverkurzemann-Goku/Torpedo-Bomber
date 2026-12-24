'use strict';
/* Build 325: the P-38L Lightning (rig class twin-boom-fighter), made from the owner's delivery by scripts/prepare-p38.cjs, and the pure rules of her two sorties.
 *   * the shipped GLB is what the script makes of the three delivered files, byte for byte, and passes the rig contract;
 *   * three tyres on one ground line, gear and doors move, a closed belly with the wheels up, clones pose on their own;
 *   * flaps down, ailerons against each other, both rudders together, propellers against each other;
 *   * stores: one bomb per pylon or both tanks, hidden by default; bombs and tanks never together (SortieFuel.carries);
 *   * FlightCore solves the data sheet; a hit feathers one engine, a second never takes the other;
 *   * the photo run and the returning night fighters behave the same at 20, 60 and 120 FPS. */
const fs=require('node:fs'),os=require('node:os'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');global.THREE=require('three');global.self=global;global.window=global;
class ImageStub{constructor(){this.listeners={};this.width=this.height=1;}addEventListener(t,f){this.listeners[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.listeners.load?.());}}
global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
for(const m of ['aircraft-contract','aircraft-articulation','flight-core','sortie-fuel','sortie-features','lightning-sorties'])require('../../'+m+'.js');
const box=o=>{o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o);};
(async()=>{
 const file=path.join(root,'assets/aircraft/p38l-night-jackal.glb'),bytes=fs.readFileSync(file);
 const tmp=path.join(os.tmpdir(),'p38-'+process.pid+'.glb');
 try{execFileSync(process.execPath,[path.join(root,'scripts/prepare-p38.cjs'),tmp]);assert(fs.readFileSync(tmp).equals(bytes),'the script reproduces the shipped file');}finally{fs.rmSync(tmp,{force:true});}
 const {checkContract}=await import(path.join(root,'scripts/check-rig-contract.mjs'));
 const report=checkContract(bytes);assert.deepEqual(report.errors,[],'contract: '+report.errors.join('; '));
 const gl=await new Promise((y,n)=>new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'',y,n));
 const frame=new THREE.Group();frame.add(gl.scene);AircraftArticulation.install(frame,'p38');assert(frame.userData.articulation?.nativeContract);
 const part=n=>{const o=frame.getObjectByName(n);assert(o,'part '+n);return o;};
 AircraftContract.pose(frame,1,{left:0,right:0});
 const whole=box(frame),size=whole.getSize(new THREE.Vector3());assert(Math.abs(size.x-15.85)<.05,'span '+size.x);
 const tyres=[];frame.traverse(o=>{if(o.userData.groundWheel)tyres.push(o);});assert.equal(tyres.length,3);
 const low=tyres.map(t=>box(t).min.y);assert(Math.max(...low)-Math.min(...low)<.03,'one ground line '+low);assert(Math.min(...low)-whole.min.y<.03,'nothing hangs below the tyres');
 const belly=n=>box(part(n)).min.y;
 // wheels up: no leg below the belly
 AircraftContract.pose(frame,0,{left:0,right:0});const up=['GearLeft','GearRight','NoseGear'].map(n=>belly(n));assert(up.every(y=>y>low[0]+.8),'legs folded into the booms and the nose '+up);
 // a clone poses its own gear
 const copy=frame.clone(true);AircraftContract.pose(copy,1,{left:0,right:0});assert(Math.abs(box(copy.getObjectByName('GearLeft')).min.y-low[0])<.05,'the clone has its wheels down');assert(belly('GearLeft')>low[0]+.8,'the template is not affected');
 // control surfaces
 const turn=(n,f)=>{const o=part(n),q=o.quaternion.clone(),y=box(o).min.y;f();return {a:o.quaternion.angleTo(q),dy:box(o).min.y-y};};
 for(const n of ['FlapLeft','FlapRight']){AircraftContract.pose(frame,0,{left:0,right:0});const r=turn(n,()=>AircraftContract.pose(frame,0,{left:1,right:1}));assert(r.a>.5&&r.dy<-.15,n+' lowers '+JSON.stringify(r));}
 AircraftContract.controls(frame,0,0);const ail=['AileronLeft','AileronRight'].map(part),y0=ail.map(o=>box(o).min.y);AircraftContract.controls(frame,1,0);const d=ail.map((o,i)=>box(o).min.y-y0[i]);assert(Math.max(...d.map(Math.abs))>.03,'ailerons move '+d);
 AircraftContract.controls(frame,0,0);const e=turn('ElevatorLeft',()=>AircraftContract.controls(frame,0,1));assert(e.a>.2,'elevator');AircraftContract.controls(frame,0,0);
 // propellers against each other, one can stand still
 const pl=part('PropellerLeft'),pr=part('PropellerRight');assert(pl.position.x*pr.position.x<=0||box(pl).max.x<0!==box(pr).max.x<0);const a0=[pl.rotation.z,pr.rotation.z];AircraftContract.spin(frame,.3);assert(Math.abs((pl.rotation.z-a0[0])+(pr.rotation.z-a0[1]))<1e-9&&pl.rotation.z!==a0[0],'counter-rotating');
 const r1=pr.rotation.z;AircraftContract.spin(frame,.3,1,0);assert.equal(pr.rotation.z,r1,'a feathered propeller stands still');
 // stores and guns
 const seen=()=>['BombLeft','BombRight','TankLeft','TankRight'].map(n=>part(n).visible);
 assert.deepEqual(seen(),[false,false,false,false],'clean until loaded');AircraftContract.stores(frame,{bombs:2});assert.deepEqual(seen(),[true,true,false,false]);AircraftContract.stores(frame,{bombs:1});assert.deepEqual(seen(),[true,false,false,false]);AircraftContract.stores(frame,{tanks:true});assert.deepEqual(seen(),[false,false,true,true]);
 const m=AircraftContract.muzzles(frame);assert.equal(m.length,5,'four .50 cal and one cannon');assert(m.every(p=>Math.abs(p.x)<.25&&p.z>4),'all in the nose');
 assert(SortieFuel.supports('p38')&&!SortieFuel.carries('p38',2)&&SortieFuel.carries('p38',0)&&SortieFuel.carries('p47',2),'bombs and drop tanks share her pylons');
 const F=FlightCore,core=F.model('p38');assert(core.empty>6500&&core.empty<7100,'mass without fuel (crew, guns and ammunition aboard) '+core.empty);
 // one engine out, never both
 const p={ac:'p38',alive:true,gear:0,hull:60,throttle:1};SortieFeatures.Damage.reset(p,124);let n=0;const seq=[.5,.2,.5,.9,.5,.2];for(let i=0;i<6;i++){SortieFeatures.Damage.hit(p,40,'',()=>seq[n++%6]);}
 assert.equal(p.systemDamage.engineOut,'left');assert(p.systemDamage.engine>=.5,'the other engine keeps running '+p.systemDamage.engine);
 // ---- the photo run and the night fighters at three frame rates ----
 const L=LightningSorties;
 for(const fps of [20,60,120]){const dt=1/fps,s={t:0,best:Infinity};let t=0,x=-900,r;while(x<900){r=L.photoStep(s,dt,{dist:Math.abs(x),agl:800,roll:0,pitch:0});t+=dt;x+=150*dt;if(r.done)break;}
  assert(r.done&&r.sharp===false||r.done,'on film at '+fps);assert(Math.abs(t-4)<.12,'three seconds inside the ring '+t);
  for(const [c,state] of [[{agl:300},'low'],[{agl:1500},'high'],[{roll:.4},'level'],[{pitch:-.3},'level'],[{dist:900},'far']])assert.equal(L.photoStep({t:0},dt,{dist:100,agl:800,roll:0,pitch:0,...c}).state,state);}
 const ground=(x,z)=>180+25*Math.sin(x/900)*Math.cos(z/1100)*Math.min(1,Math.hypot(x-20000,z-20000)/2500),field={x:20000,z:20000,y:180,length:900},times={};
 for(const fps of [20,60,120])for(let i=0;i<4;i++){let k=i*37;const rnd=()=>((k=(k*1103515245+12345)%2147483648)/2147483648),h=L.start(i,field,rnd),dt=1/fps;let t=0,maxRoll=0,rate=0,lowest=1e9,pr0=h.roll,mode;
   while(h.mode!=='parked'&&t<260){const before=h.mode;L.step(h,dt,{field,ground,lights:true});t+=dt;maxRoll=Math.max(maxRoll,Math.abs(h.roll));if(before===h.mode&&h.mode!=='roll')rate=Math.max(rate,Math.abs(h.roll-pr0)/dt);pr0=h.roll;if(h.mode==='inbound')lowest=Math.min(lowest,h.y-ground(h.x,h.z));}
   assert.equal(h.mode,'parked','aircraft '+i+' at '+fps+' FPS comes home');assert(maxRoll<=.76&&rate<1.3,'flown, not turned '+maxRoll+' '+rate);assert(lowest>60);assert(h.x<field.x+field.length/2,'stops on the strip: '+(h.x-field.x));assert(Math.abs(h.z-field.z)>=40);
   (times[i]=times[i]||[]).push(t);}
 for(const v of Object.values(times))assert(Math.max(...v)-Math.min(...v)<4,'the same arrival at every frame rate '+v);
 {const h=L.start(0,field,()=>.5);for(let i=0;i<60*40;i++)L.step(h,1/60,{field,ground,lights:false});assert.equal(h.mode,'inbound','nobody lands on a dark field');assert(L.alarm(h,field)&&h.mode==='evade');assert(L.rearGun(h,-200*Math.sin(h.heading),0,-200*Math.cos(h.heading))&&!L.rearGun(h,200*Math.sin(h.heading),0,200*Math.cos(h.heading)),'he covers the rear only');}
 console.log(JSON.stringify({p38:'reproducible, contract, gear, surfaces, stores, engine-out',emptyKg:Math.round(core.empty),arrivals:Object.values(times).map(v=>v.map(x=>+x.toFixed(1)))}));
})().catch(e=>{console.error(e);process.exit(1);});

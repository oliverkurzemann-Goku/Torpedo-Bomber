/* Build 325: the P-38L Lightning in the real Rhine game (SwiftShader). 1 take-off, wheels, crew, both rotors; 2 the five nose guns, the two bombs off their pylons, drop tanks;
 * 3 engine-out; 4 "Bonus Photo Run" to the end; 5 "Bonus Night Jackal" to the end. Partial runs: P38_PART=1..5. Pictures: test-visuals/build325-*.png. Writes app/release/p38-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('P-38 WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});

const PART=process.env.P38_PART||'',want=n=>!PART||PART.split(',').includes(String(n));
const shots=path.join(root,'test-visuals');fs.mkdirSync(shots,{recursive:true});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu']});
 const report={};
 try{
  const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[],missing=[];
  page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));page.on('response',r=>{if(r.status()===404)missing.push(r.url());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('graphicsQuality','low');}catch{}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=330&surprises=off');
  await page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:200});
  await page.evaluate(async()=>{await Promise.all(['p38','bf109','me262'].map(ensureModel));await loadMissionSites({jackal:true,radar:true});
   renderer.setPixelRatio(.5);if(typeof flightQuality!=='undefined')flightQuality.enabled=false;
   window.said=[];const say=radioSay;radioSay=t=>{said.push(t);say(t);};
   window.begin=(id,diff=1)=>{diffIdx=diff;const i=MISSIONS.findIndex(m=>m.id===id);selectedMission=i;briefPlan=chooseEuropePlan(i);briefPlan.wind=0;startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);said.length=0;return i;};
   // the parts of animate() a sortie needs, at a fixed step and without drawing
   window.tick=dt=>{wxTime+=dt;SortieFeatures.Damage.tick(P,dt);if(P.alive&&state===ST.FLIGHT){updateFlight(dt);updateEuropeOperation(dt);if(firing)fireGuns(dt);updateFlak(dt);updateSurprises(dt);updateSites(dt);updateSquad(dt);}
     updateTargets(dt);updateEnemyAir(dt);updateBullets(dt);updateTracers(dt);updateOrdnance(dt);updateDropTank(dt);updateRadio(dt);posePlayerAircraft(dt);};
   window.setAir=(x,z,agl,heading,spd)=>{state=ST.FLIGHT;P.alive=true;P.onGround=false;P.landingRoll=null;P.pos.set(x,groundY(x,z)+agl,z);P.heading=heading;P.pitch=0;P.roll=0;P.spd=spd;P.vSpeed=0;P.gear=P.gearTgt=0;P.flap=P.flapTgt=0;P.throttle=.8;setThrottleUI(.8);P.departureAge=99;};
   // a pilot for the tests: steers at a point and a height with the stick, through the real flight model
   window.fly=(tx,tz,alt,dt,maxBank=.8)=>{const w=Math.atan2(tx-P.pos.x,tz-P.pos.z);let e=w-P.heading;e=Math.atan2(Math.sin(e),Math.cos(e));
     const gamma=Math.max(-.22,Math.min(.22,(alt-P.pos.y)/420)),bank=Math.max(-maxBank,Math.min(maxBank,e*2.2));window.__e=e;
     inputRoll=Math.max(-1,Math.min(1,(bank-P.roll)*1.6));inputPitch=Math.max(-1,Math.min(1,(gamma-P.pitch)*3+Math.abs(P.roll)*.12));};
   window.look=(dx,dy,dz,night)=>{posePlayerAircraft(0);planeGroup.updateMatrixWorld(true);const c=planeGroup.localToWorld(new THREE.Vector3(dx,dy,dz));camera.position.copy(c);camera.up.set(0,1,0);camera.lookAt(planeGroup.position);camera.updateMatrixWorld(true);if(typeof skyDome!=='undefined'&&skyDome)skyDome.position.copy(camera.position);renderGraphics();};
  });
  const shot=async name=>{await page.screenshot({path:path.join(shots,'build325-'+name+'.png')});};

  if(want(1)){
   // ---- 1. a real take-off with bombs from the strip ----
   const A=await page.evaluate(()=>{begin('depot');state=ST.FLIGHT;P.throttle=1;setThrottleUI(1);inputRoll=inputPitch=0;
    const g=playerModel,d={kind:P.ac,name:AC.p38.name,bombs:P.bombs,tank:P.tankAttached,tanksShown:g.getObjectByName('TankLeft').visible,bombsShown:['BombLeft','BombRight'].map(n=>g.getObjectByName(n).visible),
     crew:!!g.getObjectByName('cockpitCrew')};
    const L=g.getObjectByName('PropellerLeft'),R=g.getObjectByName('PropellerRight'),r0=[L.rotation.z,R.rotation.z];tick(1/60);d.spin=[L.rotation.z-r0[0],R.rotation.z-r0[1]];
    // tyres on the ground
    g.updateMatrixWorld(true);planeGroup.updateMatrixWorld(true);d.tyre=[];g.traverse(o=>{if(o.userData.groundWheel){const b=new THREE.Box3().setFromObject(o);d.tyre.push(b.min.y-AircraftGround.height(terrain,(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2));}});
    return d;});
   await page.evaluate(()=>look(11,3.2,15));await shot('p38-strip');
   const B=await page.evaluate(()=>{let t=0;const x0=P.pos.x;while(t<45&&P.onGround){inputPitch=P.spd>48?.5:0;inputRoll=0;tick(1/60);t+=1/60;}const d={t,run:P.pos.x-x0,v:P.spd,alive:P.alive};
    for(let i=0;i<60*4;i++){inputPitch=.35;tick(1/60);}P.gearTgt=0;P.flapTgt=0;for(let i=0;i<60*14;i++){fly(P.pos.x+3000,P.pos.z,P.pos.y+300,1/60);tick(1/60);}
    d.gear=P.gear;d.agl=P.pos.y-groundY(P.pos.x,P.pos.z);d.v2=P.spd;d.gearShown=playerModel.getObjectByName('gear').visible;d.alive=P.alive;return d;});
   report.takeoff={...A,...B};
   await page.evaluate(()=>look(9,2.6,13));await shot('p38-air');await page.evaluate(()=>look(3.2,1.7,5.6));await shot('p38-cockpit');await page.evaluate(()=>look(5,-6,9));await shot('p38-belly');
   assert.equal(A.kind,'p38');assert.equal(A.bombs,2);assert(!A.tank&&!A.tanksShown,'bombs and tanks share the pylons');assert.deepEqual(A.bombsShown,[true,true]);assert(A.crew,'a pilot sits in it');
   assert(A.spin[0]*A.spin[1]<0,'counter-rotating: '+A.spin);assert.equal(A.tyre.length,3);assert(A.tyre.every(v=>Math.abs(v)<.06),'three tyres on the ground: '+A.tyre);
   assert(B.alive&&B.run>200&&B.run<760,'off the 900 m strip: '+JSON.stringify(B));assert(B.gear<.01&&!B.gearShown);assert(B.agl>60);
  }
  if(want(2)){
   // ---- 2. guns, bombs, tanks ----
   const C=await page.evaluate(()=>{begin('patrol');setAir(ALLIED_AF_X+4000,ALLIED_AF_Z,900,Math.PI/2,150);const d={ammo:P.ammo,ui:document.getElementById('hAmmo').textContent};inputPitch=inputRoll=0;posePlayerAircraft(0);planeGroup.updateMatrixWorld(true);
     const m=gunMuzzles().map(v=>v.toArray());d.muzzles=m;const n0=bullets.length;fireGuns(1/60);d.first=bullets.length-n0;
     d.off=bullets.slice(n0).map(b=>{const p=planeGroup.worldToLocal(b.mesh.position.clone());return Math.min(...m.map(q=>Math.hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z)));});
     let t=0;while(P.ammo>0&&t<60){fireGuns(1/60);t+=1/60;}d.empty=t;d.left=P.gunAmmo.slice();
     const b0=[...bombs];P.bombs=2;P.dropT=0;dropBomb();const p1=planeGroup.worldToLocal(bombs.at(-1).mesh.position.clone()),v1=['BombLeft','BombRight'].map(n=>playerModel.getObjectByName(n).visible);dropBomb();const p2=planeGroup.worldToLocal(bombs.at(-1).mesh.position.clone()),v2=['BombLeft','BombRight'].map(n=>playerModel.getObjectByName(n).visible);
     Object.assign(d,{p1:p1.toArray(),p2:p2.toArray(),v1,v2,heavy:bombs.at(-1).heavy});
     begin('fighter');setAir(ALLIED_AF_X+4000,ALLIED_AF_Z,900,Math.PI/2,150);tick(1/60);d.tank=P.tankAttached;d.tankFuel=P.tankFuel;d.tankShown=playerModel.getObjectByName('TankLeft').visible;d.squad=squad.map(w=>w.kind);d.enemy=enemyAir.map(e=>e.kind);
     jettisonDropTank();d.falling=fallingTank?.mesh.children.length;d.tankAfter=playerModel.getObjectByName('TankLeft').visible;const y0=fallingTank.mesh.position.y;for(let i=0;i<60;i++)updateDropTank(1/60);d.fell=y0-(fallingTank?.mesh.position.y??0);return d;});
   report.weapons=C;
   assert.equal(C.ammo,2150);assert.equal(C.ui,'2000/150');assert.equal(C.first,5,'all five guns fire');assert(C.off.every(v=>v<.35),'at the nose muzzles '+C.off);assert(C.muzzles.every(p=>Math.abs(p[0])<.25&&p[2]>3.8));
   assert(C.empty>33&&C.empty<38,'.50 cal: 500 rounds at 850/min '+C.empty);
   assert(C.p1[0]>1&&C.p2[0]<-1,'one bomb off each pylon');assert.deepEqual(C.v1,[true,false]);assert.deepEqual(C.v2,[false,false]);assert(C.heavy);
   assert(C.tank&&C.tankFuel>79.9&&C.tankFuel<=80&&C.tankShown);assert.deepEqual(C.squad,['p38']);assert(C.enemy.includes('bf109')&&C.enemy.includes('me163'));assert(C.falling>=2&&!C.tankAfter&&C.fell>2);
  }
  if(want(3)){
   // ---- 3. one engine: a hit feathers one propeller, she flies on level and still climbs ----
   const E=await page.evaluate(()=>{const out={};for(const mode of ['arcade','realistic']){begin('fighter');enemyAir.forEach(e=>e.alive=false);setAir(8000,16000,900,Math.PI/2,130);if(mode==='realistic')toggleAero();
      const q=Math.random;let n=0;Math.random=()=>[.5,.2][n++%2];P.hull=60;const msg=SortieFeatures.Damage.hit(P,40);Math.random=q;const L=playerModel.getObjectByName('PropellerLeft'),R=playerModel.getObjectByName('PropellerRight');P.throttle=1;setThrottleUI(1);
      const a=[L.rotation.z,R.rotation.z];inputRoll=inputPitch=0;tick(1/60);const spin=[L.rotation.z!==a[0],R.rotation.z!==a[1]];let drift=0;for(let i=0;i<90;i++){inputRoll=inputPitch=0;tick(1/60);}drift=P.roll;
      const y0=P.pos.y;for(let i=0;i<60*30;i++){fly(P.pos.x+3000,P.pos.z,P.pos.y+120,1/60);tick(1/60);enemyAir.forEach(e=>e.alive=false);}
      out[mode]={msg,spin,drift,power:SortieFeatures.Damage.power(P),climb:P.pos.y-y0,v:P.spd,alive:P.alive,status:SortieFeatures.Damage.status(P),aero:aeroMode};}
     return out;});
   report.engineOut=E;await page.evaluate(()=>look(9,2.6,13));await shot('p38-engine-out');
   for(const e of Object.values(E)){assert(/LEFT ENGINE HIT/.test(e.msg),e.msg);assert.deepEqual(e.spin,[true,false],"the pilot's left propeller (+X, node Right) stands still");assert(e.drift>.01,'pulls to the dead side '+e.drift);assert(e.alive&&e.climb>60&&e.v>60,JSON.stringify(e));assert(/LEFT ENGINE OUT/.test(e.status));}
  }
  if(want(4)){
   // ---- 4. the photo run, flown over the four points by the test pilot ----
   const F=await page.evaluate(()=>{begin('photo');setAir(ALLIED_AF_X+1500,ALLIED_AF_Z,800,Math.PI/2,150);D().__dmg=0;const d={points:photoRun.points.map(p=>p.name),ammoLbl:document.getElementById('hAmmoLbl').textContent,ammo:document.getElementById('hAmmo').textContent,fireBtn:document.getElementById('fireBtn').style.display,tank:P.tankAttached,bombs:P.bombs,chase:[],texts:{}};
     firing=true;const b0=bullets.length;fireGuns(.2);firing=false;d.shots=bullets.length-b0;
     // too low, banking: nothing on film
     const q0=photoRun.points[0];setAir(q0.x-600,q0.z,200,Math.PI/2,150);for(let i=0;i<60*4;i++){P.pos.set(q0.x-600+i*2.5,groundY(q0.x-600+i*2.5,q0.z)+200,q0.z);P.roll=0;P.pitch=0;updatePhotoRun(1/60);}d.low=sortieKills.photo||0;d.texts.low=objectiveText();
     for(let i=0;i<60*4;i++){P.pos.set(q0.x-600+i*2.5,groundY(q0.x,q0.z)+800,q0.z);P.roll=.5;updatePhotoRun(1/60);}d.bank=sortieKills.photo||0;P.roll=0;
     photoRun.points.forEach(p=>{p.s={t:0,best:Infinity};});setAir(ALLIED_AF_X+1500,ALLIED_AF_Z,800,Math.PI/2,150);
     let t=0,cur=null,seen=0;while(t<700&&(sortieKills.photo||0)<4){const left=photoRun.points.filter(p=>!p.done).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z));
       if(!cur||cur.done||(cur.pass&&Math.hypot(cur.x-P.pos.x,cur.z-P.pos.z)>3500)){cur=left[0];cur.pass=false;}
       const dist=Math.hypot(cur.x-P.pos.x,cur.z-P.pos.z);if(dist<250)cur.pass=true;
       if(cur.pass&&dist<3500){inputRoll=-P.roll;inputPitch=Math.max(-1,Math.min(1,(0-P.pitch)*3));}else fly(cur.x,cur.z,groundY(cur.x,cur.z)+800,1/30,dist<1400?.12:.8);
       P.hull=AC.p38.hull;P.alive=true;tick(1/30);t+=1/30;if((sortieKills.photo||0)>seen){seen=sortieKills.photo;d.chase.push({n:seen,t:Math.round(t),kinds:enemyAir.filter(e=>e.alive).map(e=>e.kind),text:objectiveText()});}}
     for(let i=0;i<90;i++)tick(1/30);d.t=t;d.photos=sortieKills.photo;d.sharp=photoRun.sharp;d.rtb=P.rtb;d.blocking=blockingEnemyAir().length;d.said=said.slice();d.v=P.spd;return d;});
   report.photo=F;if(PART)console.log(JSON.stringify(F));await page.evaluate(()=>{updateHUD();drawMinimap();look(9,3,-16);});await shot('p38-photo');
   assert.equal(F.points.length,4);assert.equal(F.ammoLbl,'PHOTOS');assert.equal(F.ammo,'0/4');assert.equal(F.fireBtn,'none');assert.equal(F.shots,0);assert(F.tank&&F.bombs===0);assert.equal(F.low,0);assert(/TOO LOW/.test(F.texts.low),F.texts.low);assert.equal(F.bank,0);
   assert.equal(F.photos,4,'all four on film in '+F.t);assert(F.chase[1].kinds.filter(k=>k!=='me262').length>=2);assert(F.chase[2].kinds.includes('me262'));assert(F.rtb,'home with the film');assert.equal(F.blocking,0);
   const G=await page.evaluate(()=>{landed(true);return {title:document.getElementById('rsTitle').textContent,text:document.getElementById('rsText').textContent.slice(0,160)};});report.photo.result=G;assert.equal(G.title,'MISSION ACCOMPLISHED',G.text);
  }
  if(want(5)){
   // ---- 5. Night Jackal: they land by themselves; one shot on final, one on the strip, one inbound ----
   const H=await page.evaluate(()=>{begin('jackal');const f=jackal.field,d={lights:enemyLights.group.visible,events:[],searchlights:siteRecs.filter(t=>t.kind==='searchlight').length,guards:ambushes.length,text0:objectiveText()};
     let minA=1e9,maxRate=0;const hang=()=>{state=ST.FLIGHT;P.alive=true;P.onGround=false;P.hull=AC.p38.hull;P.pos.set(f.x-3200,f.y+500,f.z+3000);P.heading=Math.PI/2;P.pitch=P.roll=0;P.spd=80;P.fuel=100;};
     let t=0,last={};while(t<260&&!jackal.hunters.some(h=>h.path.mode==='parked')){hang();updateSites(.05);t+=.05;for(const h of jackal.hunters){const p=h.path,g=p.y-groundY(p.x,p.z);if(p.mode==='inbound')minA=Math.min(minA,g);
        const l=last[h.t.group.id];if(l&&p.mode===l.mode)maxRate=Math.max(maxRate,Math.abs(p.roll-l.roll)/.05);last[h.t.group.id]={roll:p.roll,mode:p.mode};
        if(!h.__m||h.__m!==p.mode){h.__m=p.mode;d.events.push(Math.round(t)+':'+p.mode+':x'+Math.round(p.x-f.x)+':z'+Math.round(p.z-f.z)+':agl'+Math.round(g));}}}
     d.minA=minA;d.maxRate=maxRate;d.t=t;d.models=jackal.hunters.every(h=>!h.t.usedFallback);const parked=jackal.hunters.find(h=>h.path.mode==='parked');d.parkedY=parked?parked.t.group.position.y-groundY(parked.path.x,parked.path.z):null;d.parkedPos=parked&&[parked.path.x-f.x,parked.path.z-f.z];
     window.__parked=parked;window.__hang=hang;d.navOnParked=parked&&parked.nav.some(s=>s.visible);d.said=said.slice();return d;});
   report.jackal=H;
   await page.evaluate(()=>{const f=jackal.field;let k=0;while(k<4000&&!jackal.hunters.some(h=>h.path.mode==='final'&&f.x-h.path.x<2300&&h.path.x<f.x-700)){__hang();updateSites(.05);k++;}
     const h=jackal.hunters.find(h=>h.path.mode==='final');window.__final=h;P.pos.set(h.path.x-190,h.path.y+14,h.path.z+6);P.heading=Math.PI/2;posePlayerAircraft(0);updateCamera(1);for(let i=0;i<40;i++)updateCamera(.1);updateSites(.0001);updateHUD();drawMinimap();enemyLights.update(camera);renderGraphics();});
   await shot('jackal-final');
   const J=await page.evaluate(()=>{const f=jackal.field,d={};const h=__final,shoot=(t,dmg)=>{damageTarget(t,dmg,true);};d.nav=h.nav.every(s=>s.visible);
     // the rear gunner fires while the player sits behind him
     const n0=tracers.length;for(let i=0;i<60;i++){P.pos.set(h.path.x-160,h.path.y+4,h.path.z);P.heading=Math.PI/2;P.alive=true;P.hull=120;updateSites(.05);if(h.path.mode!=='final')break;}d.rear=tracers.length-n0;
     shoot(h.t,9);d.k1=sortieKills.nightfighter;d.dark=jackal.dark;updateSites(.05);d.lightsOff=!enemyLights.group.visible;d.text1=objectiveText();
     shoot(__parked.t,9);d.k2=sortieKills.nightfighter;d.wreck=__parked.t.group.getObjectByName('Wreck')?.visible;
     let s=0;while(s<60&&jackal.dark>0){__hang();updateSites(.05);s+=.05;}d.relit=s;updateSites(.05);d.lightsOn=enemyLights.group.visible;
     let k=0;while(k<8000&&!jackal.hunters.some(q=>q.t.alive&&!q.falling&&q.path.mode==='inbound')){__hang();updateSites(.05);k++;}const third=jackal.hunters.find(q=>q.t.alive&&!q.falling&&q.path.mode==='inbound');
     shoot(third.t,1);updateSites(.05);d.evade=third.path.mode;shoot(third.t,9);d.k3=sortieKills.nightfighter;let c=0;while(third.falling&&c<2000){__hang();updateSites(.05);c++;}d.crashed=!third.falling;
     P.onGround=false;for(let i=0;i<60;i++)updateEuropeOperation(.05);d.rtb=P.rtb;d.blocking=blockingEnemyAir().length;landed(true);d.title=document.getElementById('rsTitle').textContent;d.said=said.slice(-14);
     begin('train');d.cleared=jackal===null&&!enemyLights.group.visible&&!document.querySelector('.nhMark');d.trainBombs=P.bombs;return d;});
   report.jackal.kills=J;if(PART)console.log(JSON.stringify(report.jackal));
   assert(H.lights&&H.searchlights===2&&H.guards===2,JSON.stringify(H));assert(H.models,'the real Bf 110');assert(H.minA>20,'clear of the ground '+H.minA);assert(H.maxRate<1.2,'no snap rolls '+H.maxRate);assert(H.t<200&&Math.abs(H.parkedY)<.2,'down on the strip '+H.t+' '+H.parkedY);
   assert(J.nav,'navigation lights on final');assert(J.rear>0,'the rear gunner fires');assert.equal(J.k1,1);assert(J.dark>20&&J.lightsOff);assert(/FIELD DARK/.test(J.text1),J.text1);assert.equal(J.k2,2);assert(J.relit>18&&J.relit<24&&J.lightsOn);assert.equal(J.evade,'evade');assert.equal(J.k3,3);assert(J.crashed&&J.rtb);assert.equal(J.title,'MISSION ACCOMPLISHED');assert(J.cleared);assert.equal(J.trainBombs,2);
  }
  assert.deepEqual(errors,[]);assert(!missing.some(u=>/p38|bf110|searchlight/.test(u)),missing.join());
  if(!PART)fs.writeFileSync(path.join(root,'app/release/p38-browser.json'),JSON.stringify(report,null,1)+'\n');
  console.log('P-38 in the real game: '+JSON.stringify(report).slice(0,PART?6000:900));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

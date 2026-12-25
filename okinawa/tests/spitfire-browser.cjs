/* Build 326: the Spitfire Mk IXc in the real Rhine game (SwiftShader). 1 strip, wheels, crew, take-off, the six guns, duel type; 2 "Bonus Diver": shot down from afar, the blast close by, tipped over
 * by the wing, one that gets through, debrief; 3 "Bonus Beer Run": air start, cooling at height, foam, a burst keg, a gentle landing. Partial runs: SPIT_PART=1..3. Pictures: test-visuals/build326-*.png.
 * Writes app/release/spitfire-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Spitfire WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});

const PART=process.env.SPIT_PART||'',want=n=>!PART||PART.split(',').includes(String(n));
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
  await page.evaluate(async()=>{await Promise.all(['spitfire','bf109','fw190'].map(ensureModel));await loadMissionSites({diver:true});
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
  const shot=async name=>{await page.screenshot({path:path.join(shots,'build326-'+name+'.png')});};

  if(want(1)){
   const A=await page.evaluate(()=>{begin('diver');state=ST.FLIGHT;P.throttle=1;setThrottleUI(1);inputRoll=inputPitch=0;const g=playerModel,d={kind:P.ac,name:AC.spitfire.name,bombs:P.bombs,tank:P.tankAttached,ammo:P.ammo,kegs:['KegLeft','KegRight'].map(n=>g.getObjectByName(n).visible),crew:!!g.getObjectByName('cockpitCrew')};
    const pr=g.getObjectByName('prop'),z=pr.rotation.z;tick(1/60);d.spin=pr.rotation.z-z;
    g.updateMatrixWorld(true);planeGroup.updateMatrixWorld(true);d.tyre=[];g.traverse(o=>{if(o.userData.groundWheel){const b=new THREE.Box3().setFromObject(o);d.tyre.push(b.min.y-AircraftGround.height(terrain,(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2));}});return d;});
   await page.evaluate(()=>look(7,2.6,9));await shot('spitfire-strip');
   const B=await page.evaluate(()=>{let t=0;const x0=P.pos.x;while(t<45&&P.onGround){inputPitch=P.spd>42?.5:0;inputRoll=0;tick(1/60);t+=1/60;}const d={t,run:P.pos.x-x0,v:P.spd,alive:P.alive};
    for(let i=0;i<60*4;i++){inputPitch=.35;tick(1/60);}P.gearTgt=0;P.flapTgt=0;const y0=P.pos.y;for(let i=0;i<60*20;i++){fly(P.pos.x+3000,P.pos.z,P.pos.y+300,1/60);tick(1/60);}
    d.climb=(P.pos.y-y0)/20;d.gear=P.gear;d.gearShown=playerModel.getObjectByName('gear').visible;d.v2=P.spd;d.alive=P.alive;
    for(let i=0;i<60*60;i++){fly(P.pos.x+3000,P.pos.z,P.pos.y,1/60);tick(1/60);if(P.pos.x>22000)break;}d.level=P.spd;return d;});
   report.takeoff={...A,...B};await page.evaluate(()=>look(7,2.2,10));await shot('spitfire-air');await page.evaluate(()=>look(2.6,1.7,3.2));await shot('spitfire-cockpit');await page.evaluate(()=>look(4,-5,7));await shot('spitfire-belly');
   const C=await page.evaluate(()=>{setAir(10000,16000,900,Math.PI/2,140);inputPitch=inputRoll=0;armGuns();updateGunUI();const d={ui:document.getElementById('hAmmo').textContent};posePlayerAircraft(0);planeGroup.updateMatrixWorld(true);
     const m=gunMuzzles().map(v=>v.toArray());d.muzzles=m;const n0=bullets.length;P.gunT=null;fireGuns(1/60);d.first=bullets.length-n0;d.off=bullets.slice(n0).map(b=>{const p=planeGroup.worldToLocal(b.mesh.position.clone());return Math.min(...m.map(q=>Math.hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z)));});
     let t=0;while(P.ammo>0&&t<60){fireGuns(1/60);t+=1/60;}d.empty=t;d.left=P.gunAmmo.slice();d.duel=DUEL_ACS.includes('spitfire');d.enemy=initialMissionModelKinds(M());return d;}).catch(e=>({error:e.message}));
   report.weapons=C;if(PART)console.log(JSON.stringify(report));
  }
  if(want(2)){
   const D=await page.evaluate(()=>{begin('diver');const d={brief:europeBriefTargets(M()).length,kinds:initialMissionModelKinds(M())};setAir(9000,DIVER_BRIEF.z,1500,Math.PI/2,140);
     // she waits, the first bomb comes: height, straight lane, terrain clearance
     let t=0;while(!diverRun.bombs.length&&t<60){fly(14000,DIVER_BRIEF.z,1800,1/30);tick(1/30);t+=1/30;}d.first=t;const v=diverRun.bombs[0];d.y=v.pos.y;d.text=objectiveText();d.model=!!v.prop||v.group.children.length;d.contact=europeContacts()[0].label;
     let clear=1e9;const y=v.pos.y;for(let s=0;s<v.len;s+=100)clear=Math.min(clear,y-groundY(v.from.x+Math.sin(v.heading)*s,v.from.z+Math.cos(v.heading)*s));d.clear=clear;
     // meet her: fly alongside from behind and above through the real flight model
     return d;});
   const E=await page.evaluate(()=>{const d={};const v=diverRun.bombs[0];const beside=(v,long,side,up)=>{P.pos.set(v.pos.x+Math.sin(v.heading)*long-Math.cos(v.heading)*side,v.pos.y+up,v.pos.z+Math.cos(v.heading)*long+Math.sin(v.heading)*side);P.heading=v.heading;P.pitch=P.roll=0;P.spd=170;P.vSpeed=0;};
     // shot from 300 m behind with the real guns
     beside(v,-300,0,0);P.hull=AC.spitfire.hull;const s0=score;let t=0;while(v.alive&&t<20){const e=Math.atan2(v.pos.x-P.pos.x,v.pos.z-P.pos.z);P.heading=e;P.pitch=Math.asin((v.pos.y-P.pos.y)/v.pos.distanceTo(P.pos));P.spd=168;firing=true;inputPitch=inputRoll=0;tick(1/60);t+=1/60;}firing=false;
     d.far={t,dist:v.pos.distanceTo(P.pos),hull:P.hull,score:score-s0,v1:sortieKills.v1,rounds:P.gunAmmo.slice()};
     // the next one: from 40 m, caught in the blast
     while(!diverRun.bombs.length){P.pos.y=groundY(P.pos.x,P.pos.z)+1500;P.pitch=P.roll=0;P.spd=140;P.fuel=100;if(Math.abs(P.pos.x-14000)>6000){P.pos.x=14000;}tick(1/30);}
     const w=diverRun.bombs[0];beside(w,-40,0,0);const h0=P.hull;damageBuzz(w,99);d.near={hull:h0-P.hull,v1:sortieKills.v1,alive:P.alive};SortieFeatures.Damage.reset(P,AC.spitfire.hull);P.hull=AC.spitfire.hull;P.rollBias=0;d.escort=enemyAir.map(e=>e.kind+(e.escapeThreat?'*':''));enemyAir.forEach(e=>e.alive=false);
     // the third: the wing under hers, flown by the test pilot through the real flight model
     while(!diverRun.bombs.length){P.pos.y=groundY(P.pos.x,P.pos.z)+1500;P.pitch=P.roll=0;P.spd=140;if(Math.abs(P.pos.x-14000)>6000)P.pos.x=14000;tick(1/30);}
     const u=diverRun.bombs[0];beside(u,-60,8,0);P.spd=176;P.throttle=1;setThrottleUI(1);t=0;const hints=new Set();let wob=0;
     while(u.alive&&t<40&&P.alive){const r=SpitfireSorties.relative({x:u.pos.x,y:u.pos.y,z:u.pos.z,heading:u.heading},P.pos);const ds=window.__s===undefined?0:(r.side-window.__s)*60;window.__s=r.side;const want=u.heading+Math.max(-.08,Math.min(.08,(r.side-8)*.007+ds*.006));let e=want-P.heading;e=Math.atan2(Math.sin(e),Math.cos(e));
       const bank=Math.max(-.35,Math.min(.35,e*2.5));inputRoll=Math.max(-1,Math.min(1,(bank-P.roll)*1.6));const g=Math.max(-.12,Math.min(.12,(-r.up)*.02));inputPitch=Math.max(-1,Math.min(1,(g-P.pitch)*3));
       P.throttle=Math.max(0,Math.min(1,.9-(r.long)*.05-(P.spd-168)*.08));tick(1/60);t+=1/60;if(Math.round(t*60)%60===0)(d.track=d.track||[]).push([r.long,r.side,r.up,P.spd].map(v=>+v.toFixed(1)));if(diverRun.tipHint)hints.add(diverRun.tipHint.split('  ')[0]);wob=Math.max(wob,u.tip.t);}
     d.tip={t,hints:[...hints],tipped:diverRun.tipped,v1:sortieKills.v1,hull:P.hull,falling:diverRun.falling.length,wob};window.__tipped=u;return d;});
   report.diver={...D,...E};if(PART)console.log(JSON.stringify(report));
   await page.evaluate(()=>{for(let i=0;i<14;i++)updateDiver(1/30);const u=__tipped;camera.position.set(u.pos.x-Math.sin(u.heading)*16-Math.cos(u.heading)*9,u.pos.y+5,u.pos.z-Math.cos(u.heading)*16+Math.sin(u.heading)*9);camera.lookAt(u.pos);camera.updateMatrixWorld(true);if(typeof skyDome!=='undefined'&&skyDome)skyDome.position.copy(camera.position);renderGraphics();});await shot('diver-tipped');
   const G=await page.evaluate(()=>{const d={};let n=0;while(diverRun.falling.length&&n++<900)updateDiver(1/30);d.crashed=!diverRun.falling.length;d.crashT=n/30;
     while(!diverRun.bombs.length){P.pos.set(14000,1500,8000);P.pitch=P.roll=0;P.spd=140;tick(1/30);}const v=diverRun.bombs[0];const s0=score;while(v.alive){P.pos.set(14000,2500,3000);P.pitch=P.roll=0;P.spd=140;P.fuel=100;enemyAir.forEach(e=>e.alive=false);tick(1/20);}d.through=diverRun.through;d.cost=score-s0;d.text=objectiveText();
     return d;});
   const V=await page.evaluate(()=>{while(!diverRun.bombs.length){P.pos.set(14000,2500,3000);P.pitch=P.roll=0;P.spd=140;P.fuel=100;tick(1/30);}const v=diverRun.bombs[0];while(v.t<30){P.pos.set(14000,2500,3000);P.pitch=P.roll=0;P.spd=140;tick(1/30);}
     P.pos.set(v.pos.x-Math.sin(v.heading)*70-Math.cos(v.heading)*12,v.pos.y+6,v.pos.z-Math.cos(v.heading)*70+Math.sin(v.heading)*12);P.heading=v.heading;P.pitch=P.roll=0;P.spd=160;for(let i=0;i<30;i++){inputPitch=inputRoll=0;updateCamera(1/60);updateDiver(1/60);posePlayerAircraft(0);}updateHUD();drawMinimap();if(typeof skyDome!=='undefined'&&skyDome)skyDome.position.copy(camera.position);renderGraphics();return objectiveText();});await shot('diver-chase');
   const R=await page.evaluate(()=>{const d={};const v=diverRun.bombs[0];P.pos.set(v.pos.x-400,v.pos.y,v.pos.z);damageBuzz(v,99);for(let i=0;i<40;i++)updateEuropeOperation(.05);d.rtb=P.rtb;d.v1=sortieKills.v1;for(let i=0;i<60*20;i++){P.pos.set(14000,2500,3000);tick(1/20);}d.more=diverRun.bombs.length;landed(true);d.title=document.getElementById('rsTitle').textContent;d.html=document.getElementById('rsText').innerHTML.slice(0,160);d.said=said.slice();begin('convoy');d.cleared=diverRun===null&&!document.querySelector('.nhMark')&&!buzzBombs.length;return d;});
   Object.assign(report.diver,G,{chase:V},{end:R});if(PART)console.log(JSON.stringify(report));
  }
  if(want(3)){
   const K=await page.evaluate(()=>{begin('kegs');const d={x:P.pos.x,z:P.pos.z,agl:P.pos.y-groundY(P.pos.x,P.pos.z),range:Math.hypot(AF_X-P.pos.x,AF_Z-P.pos.z),kegs:['KegLeft','KegRight'].map(n=>playerModel.getObjectByName(n).visible),bombs:P.bombs,tank:P.tankAttached,text:objectiveText(),gear:P.gear,drop:document.getElementById('dropBtn').style.display};
     return d;});
   await page.evaluate(()=>look(5,-2.2,7));await shot('kegs-air');
   const L=await page.evaluate(()=>{const d={log:[]};let t=0;P.throttle=1;setThrottleUI(1);const top=2900;
     while(!kegRun.k.cold&&t<400&&P.alive&&kegRun.k.n){const R=2600,a=t*.045;fly(AF_X+3500+Math.cos(a)*R,AF_Z+Math.sin(a)*R,top,1/30,.6);tick(1/30);t+=1/30;if(Math.round(t*30)%600===0)d.log.push([Math.round(t),Math.round(P.pos.y),+kegRun.k.temp.toFixed(1),Math.round(kegRun.k.foam)]);enemyAir.forEach(e=>{if(t>120)e.alive=false;});}
     d.t=t;d.cold=kegRun.k.cold;d.temp=kegRun.k.temp;d.foam=kegRun.k.peak;d.enemy=enemyAir.map(e=>e.kind);d.text=objectiveText();for(let i=0;i<30;i++)updateEuropeOperation(.05);d.rtb=P.rtb;d.beer=sortieKills.beer;
     // hard flying: the foam rises, a keg bursts; one is left
     const save=JSON.stringify(kegRun.k);let u=0;while(kegRun.k.n===2&&u<30){P.pos.y=Math.max(P.pos.y,1500);P.spd=140;inputRoll=P.roll<1.2?1:0;inputPitch=1;tick(1/30);u+=1/30;}d.hard=u;d.kegsLeft=kegRun.k.n;d.shown=['KegLeft','KegRight'].map(n=>playerModel.getObjectByName(n).visible);kegRun.k=JSON.parse(save);syncStoreVisual();P.hull=AC.spitfire.hull;P.alive=true;
     // the approach and the landing, through the real flight model
     setAir(AF_X-RWY_LEN/2-2600,AF_Z,170,Math.PI/2,62);P.gear=P.gearTgt=1;P.flap=P.flapTgt=1;let w=0,sink=0;const touch={};
     while(P.onGround===false&&w<120&&P.alive){const agl=P.pos.y-groundY(P.pos.x,P.pos.z)-1.6,left=(AF_X-RWY_LEN/2+90)-P.pos.x;const wantY=agl<9?-.6-agl*.14:-(P.pos.y-groundY(AF_X-RWY_LEN/2+90,AF_Z)-2)/Math.max(200,left)*P.spd;
       const vWant=agl<9?41:47;P.throttle=Math.max(0,Math.min(1,.35+(vWant-P.spd)*.07));let e=Math.atan2(AF_X+3000-P.pos.x,(AF_Z-P.pos.z)*3)-P.heading;inputRoll=Math.max(-1,Math.min(1,(Math.max(-.2,Math.min(.2,e*2))-P.roll)*1.6));
       inputPitch=Math.max(-.6,Math.min(.8,(wantY-P.vSpeed)*.12+(window.__pi=Math.max(-.5,Math.min(.6,(window.__pi||0)+(wantY-P.vSpeed)*.002)))));sink=-P.vSpeed;tick(1/60);w+=1/60;}
     d.land={w,sink,x:P.pos.x-AF_X,v:P.spd,foam:kegRun.k.foam,alive:P.alive,why:document.getElementById('rsTitle').textContent};P.throttle=0;let q=0;while(!missionOver&&q<60&&P.alive){inputRoll=inputPitch=0;tick(1/60);q+=1/60;}
     d.title=document.getElementById('rsTitle').textContent;d.html=document.getElementById('rsText').innerHTML.slice(0,140);d.score=score;d.said=said.slice();
     // warm beer and no beer at all
     begin('kegs');landed(true);d.warm=[document.getElementById('rsTitle').textContent,document.getElementById('rsText').innerHTML.slice(0,90)];begin('kegs');kegRun.k.n=1;kegRun.k.foam=95;kegHit();d.none=[kegRun.k.n,P.rtb,objectiveText()];landed(true);d.noneTitle=document.getElementById('rsText').innerHTML.slice(0,90);
     begin('convoy');d.cleared=kegRun===null&&P.bombs===2;return d;});
   report.kegs={...K,...L};if(PART)console.log(JSON.stringify(report));
  }
  const T=report.takeoff,W=report.weapons,D=report.diver,K=report.kegs;
  if(T){assert.equal(T.kind,'spitfire');assert(T.crew,'a pilot sits in her');assert(T.spin!==0,'propeller turns');assert.equal(T.tyre.length,3,'three wheels');for(const v of T.tyre)assert(Math.abs(v)<.09,'tyre off the grass by '+v);
   assert.deepEqual(T.kegs,[false,false],'no beer on a fighter sortie');assert(T.t<16&&T.run<420,'take-off '+T.t+' s / '+T.run+' m');assert(T.climb>12&&T.climb<26,'climb '+T.climb);assert(!T.gearShown&&T.gear<.05,'wheels up');assert(T.level>155&&T.level<182,'level speed '+T.level);assert(T.alive);
   assert.equal(W.error,undefined);assert.equal(W.muzzles.length,6);for(const o of W.off)assert(o<.05,'round starts off the muzzle by '+o);assert.match(W.ui,/1400\/240/);assert(W.empty>12&&W.empty<25,'guns empty after '+W.empty);assert(W.duel,'flyable in the duel');}
  if(D){assert(D.first>15&&D.first<35);assert(D.clear>200,'lane clears the hills by '+D.clear);assert.match(D.contact,/FLYING BOMB/);
   assert.equal(D.far.v1,1);assert.equal(D.far.hull,90,'no blast damage from 300 m');assert(D.far.score>=450);assert(D.near.hull>15&&D.near.hull<60&&D.near.alive,'blast at 40 m costs '+D.near.hull);assert(D.escort.some(e=>/fw190\*/.test(e)),'an escort comes down');
   assert.equal(D.tip.tipped,1,'wing-tipped by the test pilot');assert(D.tip.t>2);assert.equal(D.tip.hull,90,'tipping costs nothing');assert(D.crashed,'the tipped one hits the ground');assert.equal(D.through,1);assert.equal(D.cost,-100);
   assert.equal(D.end.v1,4);assert(D.end.rtb);assert.equal(D.end.more,0,'no more bombs after the fourth');assert.equal(D.end.title,'MISSION ACCOMPLISHED');assert.match(D.end.html,/1 tipped over/);assert(D.end.cleared);}
  if(K){assert.deepEqual(K.kegs,[true,true]);assert.equal(K.bombs,0);assert(!K.tank);assert(K.agl>600&&K.range>9000);assert(K.cold&&K.temp<=8.01,'beer cold: '+K.temp);assert(K.t>50&&K.t<200,'cold after '+K.t);assert(K.enemy.includes('bf109'),'the ambush');assert(K.rtb&&K.beer===1);
   assert(K.hard<8&&K.kegsLeft===1,'hard flying bursts one keg');assert.equal(K.shown.filter(Boolean).length,1);assert(K.land.alive&&K.land.sink<2,'landing sink '+K.land.sink);assert.equal(K.title,'MISSION ACCOMPLISHED');assert.match(K.html,/cold beer/);
   assert.match(K.warm[0],/INCOMPLETE/);assert.equal(K.none[0],0);assert(K.none[1],'nothing left to deliver: come home');assert(K.cleared);}
  assert.deepEqual(errors,[]);assert(!missing.some(u=>/spitfire|v1/.test(u)),missing.join());
  if(!PART)fs.writeFileSync(path.join(root,'app/release/spitfire-browser.json'),JSON.stringify(report,null,1)+'\n');
  console.log('Spitfire in the real game: '+JSON.stringify(report).slice(0,PART?200:900));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

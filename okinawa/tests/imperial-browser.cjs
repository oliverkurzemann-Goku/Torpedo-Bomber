/* Build 326: the sorties from the Japanese side and the Ohka in the real Pacific game (SwiftShader, the real frame loop at a fixed step, drawing off except for the pictures).
 * 1 Val: deck run on fixed wheels, dive with brakes, the bomb hits the Enterprise; 2 Kate: torpedo dropped by the player hits, no forward guns; 3 Zero escort: the strike group
 * flies its own attack and sinks the carrier; 4 Ohka: ignored, it strikes the deck; its Betty shot down early, nothing comes; 5 cold reload in the middle of the escort and the Ohka sortie.
 * Partial runs: IMP_PART=1..5. Pictures test-visuals/build326-{val,kate,escort,ohka}.png. Writes app/release/imperial-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Imperial Navy WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});


const PART=process.env.IMP_PART||'',want=n=>!PART||PART.split(',').includes(String(n));
const shots=path.join(root,'test-visuals');fs.mkdirSync(shots,{recursive:true});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu']});
 const report={};
 try{
  const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[],missing=[];
  page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));page.on('response',r=>{if(r.status()===404)missing.push(r.url());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('graphicsQuality','low');}catch{}});
  const ready=async()=>{await page.waitForFunction(()=>state===ST.MENU&&(!window.sortieCheckpoint||window.sortieCheckpoint.ready),null,{polling:100});
   await page.evaluate(()=>{renderer.setPixelRatio(.5);window.said=[];const say=radioSay;radioSay=(t,...a)=>{said.push(t);return say(t,...a);};
    const real=renderer.render.bind(renderer);window.draw=false;renderer.render=(...a)=>{if(window.draw)return real(...a);};window.simT=0;clock.getDelta=()=>window.simDt||1/30;graphicsQuality.frameDue=()=>true;
    window.frames=(n,dt=1/30)=>{window.simDt=dt;for(let i=0;i<n;i++){simT+=dt;animateFrame();}};
    window.begin=async title=>{const i=MISSIONS.findIndex(m=>m.title===title);if(!okinawaWorld)await prepareOkinawa();DIFF='veteran';await preparePacificModels(MISSIONS[i]);startMission(i);hideOverlays();launch();finishCarrierIntro();simT=0;said.length=0;P.throttle=1;setThrottleUI(1);};
    window.airborne=()=>{let n=0;while(state===ST.LAUNCH&&n++<900)frames(1);P.gearTgt=0;P.flapTgt=0;return n/30;};
    // holds a course and a height through the stick
    window.fly=(hx,hz,alt,thr=1,lim=1)=>{const want=Math.atan2(hz-P.pos.z,hx-P.pos.x);const e=Math.atan2(Math.sin(want-P.heading),Math.cos(want-P.heading));
     inputRoll=Math.abs(e)<.02?0:Math.max(-lim,Math.min(lim,-e*1.6));const c=Math.max(-14,Math.min(9,(alt-P.pos.y)*.12));inputPitch=Math.max(-.7,Math.min(.6,(c-P.vSpeed)*.05+Math.abs(P.roll)*.12));P.throttle=thr;setThrottleUI(thr);};
    window.fault=()=>runtimeFault?runtimeFault.message+' '+runtimeFault.stack.slice(0,300):null;});};
  const shot=async name=>{await page.evaluate(()=>{window.draw=true;simDt=1e-4;animateFrame();});await page.screenshot({path:path.join(shots,'build326-'+name+'.png')});await page.evaluate(()=>{window.draw=false;});};
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=331&surprises=off');await ready();

  if(want(1)){
   const A=await page.evaluate(async()=>{await begin('Sortie 28');const g=playerSBD,d={kind:pacificKind(),ijn:isIJN(),contract:AircraftContract.isContract(g)||!!g.getObjectByName('ArrestorHook'),gearBtn:getComputedStyle(document.getElementById('gearBtn')).display,hull:P.hull,torps:P.torps,foes:zeros.map(z=>z.kind||z.type||'')};
     d.deck=airborne();d.state=state===ST.FLIGHT;const legs=()=>new THREE.Box3().setFromObject(g.getObjectByName('GearLeft')).getSize(new THREE.Vector3()).y;d.leg=legs();frames(90);d.leg2=legs();d.crew=!!g.getObjectByName('cockpitCrew');return d;});
   const B=await page.evaluate(()=>{const s0=ships[0],s=s0.group.position,d={hp:s0.hp},bombs=()=>['BombLeft','BombRight','BombCenter'].map(k=>playerSBD.getObjectByName(k).visible?1:0).join('');
     P.pos.set(s.x-1500,1500,s.z);P.heading=0;P.pitch=P.roll=0;P.spd=85;let phase='in',low=1e9;d.before=bombs();
     for(let i=0;i<20*90;i++){const r=Math.hypot(s.x-P.pos.x,s.z-P.pos.z);
      if(phase==='in'){fly(s.x,s.z,1500,.8);if(r<650){phase='dive';document.getElementById('diveBtn').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}}
      else if(phase==='dive'){// aim at the predicted impact: the real bomb keeps the speed of the aircraft
       const f=TorpedoAttack.forward(s0),v=s0.speed*(s0.driveMultiplier??1),t=3.2,tx=s.x+f.x*v*t,tz=s.z+f.z*v*t,q=Math.hypot(tx-P.pos.x,tz-P.pos.z);const e=Math.atan2(Math.sin(Math.atan2(tz-P.pos.z,tx-P.pos.x)-P.heading),Math.cos(Math.atan2(tz-P.pos.z,tx-P.pos.x)-P.heading));
       inputRoll=Math.max(-.5,Math.min(.5,-e*1.6-P.roll*.4));P.throttle=.2;const want=-Math.atan2(P.pos.y-8,Math.max(30,q));inputPitch=Math.max(-1,Math.min(1,(want-P.pitch)*3));
       if(P.pos.y<480&&!d.dive)d.dive={deg:P.pitch*57.3,spd:P.spd,brake:P.diveBrake};
       const cue=bombImpactPrediction();if(P.pos.y<330||P.pos.y<620&&cue&&cue.onTarget){d.cue=!!cue?.onTarget;d.release={y:P.pos.y,r:q};releaseBomb();d.after=bombs();releaseBomb();d.empty=P.torps;phase='pull';document.getElementById('diveBtn').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}}
      else {P.throttle=1;if(P.vSpeed<4&&!d.up){inputPitch=1;inputRoll=0;}else{d.up=1;fly(P.pos.x+3000,P.pos.z,500,1);}}
      low=Math.min(low,P.pos.y);P.hull=Math.max(P.hull,60);frames(1,.05);if(phase==='pull'&&(s0.hp<d.hp||i>1700))break;if(fault()||state!==ST.FLIGHT)break;}
     d.low=low;d.hpAfter=s0.hp;d.fault=fault();d.alive=P.alive;return d;});
   report.val={...A,...B};await shot('val');if(PART)console.log(JSON.stringify(report));
  }
  if(want(2)){
   report.kate=await page.evaluate(async()=>{await begin('Sortie 29');const d={kind:pacificKind(),torps:P.torps,guns:hasForwardGuns(),wing:wingmen.map(w=>w.kind)};airborne();const ammo=P.ammo;firing=true;frames(10);firing=false;d.fired=ammo-P.ammo;d.shots=bullets.length;
     const s0=ships[0],s=s0.group.position,shown=()=>playerSBD.getObjectByName('Torpedo').visible;d.torpedo=[shown()];d.hp=s0.hp;for(const w of wingmen)w.torpedoes=0;   // this one is the player's alone
     const f=TorpedoAttack.forward(s0),q={x:-f.z,z:f.x};P.pos.set(s.x+q.x*2400+f.x*250,60,s.z+q.z*2400+f.z*250);P.heading=Math.atan2(-q.z,-q.x);P.pitch=P.roll=0;P.spd=72;let dropped=0;
     for(let i=0;i<20*110;i++){const r=Math.hypot(s.x-P.pos.x,s.z-P.pos.z),g=TorpedoAttack.forward(s0);
      if(!dropped){const lead=(r/23)*(s0.speed*(s0.driveMultiplier??1));fly(s.x+g.x*lead,s.z+g.z*lead,42,.35);if(r<760){dropTorpedo();dropped=simT;d.drop={r,y:P.pos.y,spd:P.spd,fish:torpedoes.length};frames(1);d.torpedo.push(shown());}}
      else fly(P.pos.x-500,P.pos.z+500,150,1);P.hull=Math.max(P.hull,60);frames(1,.05);if(s0.hp<d.hp||fault()||state!==ST.FLIGHT||dropped&&simT-dropped>80)break;}
     d.hpAfter=s0.hp;d.report=torpedoReport;d.fault=fault();d.said=said.slice(-6);
     startMission(MISSIONS.findIndex(m=>m.title==='Sortie 5'));d.five=[pacificKind(),P.torps,MISSIONS[mission].time];return d;});
   await shot('kate');if(PART)console.log(JSON.stringify(report));
  }
  if(want(3)){
   report.escort=await page.evaluate(async()=>{await begin('Sortie 30');airborne();const d={kind:pacificKind(),group:wingmen.map(w=>w.kind).sort(),lead:!!strikeLead,foes:zeros.length,drop:getComputedStyle(document.getElementById('dropBtn')).display,hp:ships[0].hp};
     for(let i=0;i<20*300;i++){if(!strikeLead)fly(P.pos.x+500,P.pos.z,300);else{const l=strikeLead.pos;fly(l.x-60,l.z,l.y+80,P.pos.distanceTo(l)>500?1:.6);}
      P.hull=Math.max(P.hull,50);frames(1,.05);for(const z of zeros)if(z.alive&&simT>95&&!d.cleared){z.hp=.5;}if(simT>95)d.cleared=true;if(simT>60&&simT<60.06)d.at60=Math.round(Math.hypot(strikeLead.pos.x-ships[0].group.position.x,strikeLead.pos.z-ships[0].group.position.z));if(P.rtb||fault()||state!==ST.FLIGHT)break;}
     d.t=simT;d.hpAfter=ships[0].hp;d.sunk=!ships[0].alive;d.rtb=P.rtb;d.left=wingmen.filter(w=>w.alive).length;d.fault=fault();d.said=said.slice(-6);return d;});
   if(PART)console.log(JSON.stringify(report));await shot('escort');
  }
  if(want(4)){
   const run=kill=>page.evaluate(async kill=>{await begin('Sortie 31');airborne();const d={kind:pacificKind(),hp:carrierHP,ohka:0};let t0=null;
     for(let i=0;i<30*165;i++){fly(carrierX-1500,-2500+Math.sin(simT/20)*400,900,.8);P.pos.y=900;P.hull=100;frames(1);const load=raiders.filter(r=>r.ohkaLoad&&r.alive&&!r.dropped);d.loads=Math.max(d.loads||0,load.length);
      if(kill&&simT>60&&simT<61)for(const r of load){r.hp=0;killRaider(r);}
      const o=raiders.filter(r=>r.ohka);d.ohka=Math.max(d.ohka,o.length);if(o.length&&t0===null){t0=simT;d.release=Math.round(Math.hypot(o[0].pos.x-carrierX,o[0].pos.z));}for(const r of o)d.top=Math.max(d.top||0,r.spd);
      if(carrierHP<d.hp){d.hit=simT-t0;break;}if(fault()||state!==ST.FLIGHT||kill&&simT>140)break;if(!kill&&o[0]&&simT-t0>9&&!window.__pic){window.__pic=1;const r=o[0];window.__cam=r.pos.toArray();}}
     d.hpAfter=carrierHP;d.fault=fault();d.said=said.filter(s=>/OHKA/.test(s)).slice(0,4);return d;},kill);
   report.ohka={ignored:await run(false),early:await run(true)};if(PART)console.log(JSON.stringify(report));
   await page.evaluate(async()=>{await begin('Sortie 31');airborne();frames(5);spawnOhka(new THREE.Vector3(P.pos.x+90,P.pos.y+8,P.pos.z+14),new THREE.Vector3(200,0,0),0);const r=raiders.at(-1);for(let i=0;i<4;i++)updateOhka(r,1/60);P.pos.set(r.pos.x-60,r.pos.y-4,r.pos.z-8);P.heading=0;P.pitch=P.roll=0;updatePlaneMesh(1/60);for(let i=0;i<60;i++)updateCamera(1/30);});await shot('ohka');
  }
  if(want(5)){
   report.checkpoint={};
   for(const title of ['Sortie 30','Sortie 31']){
    const save=await page.evaluate(async title=>{await begin(title);airborne();P.pos.y=700;frames(30*8);if(MISSIONS[mission].ohka){const r=raiders.find(r=>r.ohkaLoad);spawnOhka(r.pos.clone(),r.vel.clone(),r.heading);frames(5);}
      const ok=sortieCheckpoint.save();window.sum=()=>({title:MISSIONS[mission].title,kind:pacificKind(),pos:P.pos.toArray(),wing:wingmen.map(w=>[w.kind,w.alive,w.torpedoes,w.bombs??null]),lead:strikeLead&&strikeLead.pos.toArray(),raiders:raiders.map(r=>[!!r.ohka,!!r.betty,!!r.ohkaLoad,!!r.visual?.ohka?.visible,r.alive,r.dropped,r.pos.toArray().map(v=>Math.round(v))]),ships:ships.map(s=>[s.hp,s.alive])});return {ok:ok.ok,sum:sum()};},title);
    await page.reload();await ready();await page.locator('#continueFlight').click();await page.waitForFunction(()=>state===ST.PAUSED&&!sortieCheckpoint.restoring,null,{polling:200});
    const after=await page.evaluate(()=>{const s={title:MISSIONS[mission].title,kind:pacificKind(),pos:P.pos.toArray(),wing:wingmen.map(w=>[w.kind,w.alive,w.torpedoes,w.bombs??null]),lead:strikeLead&&strikeLead.pos.toArray(),raiders:raiders.map(r=>[!!r.ohka,!!r.betty,!!r.ohkaLoad,!!r.visual?.ohka?.visible,r.alive,r.dropped,r.pos.toArray().map(v=>Math.round(v))]),ships:ships.map(s=>[s.hp,s.alive])};resumeGame();for(let i=0;i<60;i++){fly(P.pos.x+800,P.pos.z,P.pos.y);frames(1);}return {s,fault:fault(),flying:state===ST.FLIGHT&&P.alive};});
    report.checkpoint[title]={save,after};}
   if(PART)console.log(JSON.stringify(report));
  }
  const V=report.val,K=report.kate,E=report.escort,O=report.ohka,C=report.checkpoint;
  if(V){assert.equal(V.kind,'val');assert(V.ijn&&V.crew&&V.state);assert.equal(V.torps,3);assert.deepEqual(V.foes,['corsair','corsair'],'Corsairs defend the Enterprise');assert(V.deck<14);assert(Math.abs(V.leg-V.leg2)<1e-6,'the spatted legs stay where they are');
   assert(V.dive.brake&&V.dive.deg<-28,'a braked dive '+V.dive.deg);assert.equal(V.before,'111');assert.equal(V.after,'110','the 250 kg bomb leaves first');assert.equal(V.hpAfter,V.hp-1,'the bomb hits');assert(V.alive&&V.low>5);assert.equal(V.fault,null);}
  if(K){assert.equal(K.kind,'kate');assert(!K.guns&&K.fired===0&&K.shots===0,'no forward guns');assert.deepEqual(K.torpedo,[true,false],'the torpedo leaves the belly');assert(K.drop.y<86&&K.drop.spd<80);assert.equal(K.hpAfter,2,'the torpedo hits');assert.equal(K.report.at(-1).result,'hit');assert.equal(K.fault,null);assert.deepEqual(K.five,['kate',1,'night'],'Sortie 5 is the night attack');}
  if(E){assert.equal(E.kind,'zero');assert.equal(E.foes,3);assert.equal(E.drop,'none','no bombs, no button');assert(E.at60<6000);assert(E.sunk&&E.rtb,'the strike group sinks her once the Corsairs are gone');assert(E.t>100&&E.t<280);assert.equal(E.fault,null);}
  if(O){const i=O.ignored,e=O.early;assert.equal(i.kind,'corsair');assert.equal(i.loads,2);assert(i.release>4000&&i.release<5300);assert(i.top>200,'faster than anything '+i.top);assert(i.hpAfter<=50&&i.hit<35,'an ignored Ohka strikes the deck');assert.equal(i.fault,null);
   assert.equal(e.ohka,0,'a Betty shot down early takes hers along');assert.equal(e.hpAfter,100);assert.equal(e.fault,null);}
  if(C)for(const [t,{save,after}] of Object.entries(C)){assert(save.ok);assert.deepEqual(after.s,save.sum,t+' after a cold reload');assert(after.flying&&!after.fault);if(t==='Sortie 30')assert.equal(after.s.wing.length,5);else assert(after.s.raiders.some(r=>r[0])&&after.s.raiders.some(r=>r[2]&&r[3]));}
  assert.deepEqual(errors,[]);assert(!missing.some(u=>/val|kate|ohka/.test(u)),missing.join());
  if(!PART)fs.writeFileSync(path.join(root,'app/release/imperial-browser.json'),JSON.stringify(report,null,1)+'\n');
  console.log('Imperial Navy sorties in the real game: OK '+(PART||'1-5'));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

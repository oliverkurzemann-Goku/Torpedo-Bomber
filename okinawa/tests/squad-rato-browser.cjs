/* Build 300, real Rhine game: the wingman's take-off rockets are seen like the player's (they used to give thrust only).
 * Me 262 "Jet Interceptor" with one wingman: on the grid he carries two RI 502 tubes, they light on his take-off run (flash,
 * flames, smoke), burn out in the air, the empty tubes stay on. Writes test-visuals/build300-wingman-rato.png. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Wingman RATO WebGL: skipped locally (no Chrome).');process.exit(0);}
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.wav':'audio/wav'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:900,height:560},hasTouch:true}),errors=[];
  page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=300&surprises=off');
  await page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:250});
  const r=await page.evaluate(async()=>{
   renderer.setPixelRatio(.5);renderer.shadowMap.enabled=false;
   const i=MISSIONS.findIndex(m=>m.id==='jetstrike');await ensureModel('me262');startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);
   state=ST.FLIGHT;for(const e of enemyAir)e.alive=false;aeroMode=false;posePlayerAircraft(0);
   const w=squad[0],dt=1/60,out={n:squad.length,kind:w?.kind,states:[],maxFlames:0,fired:null,liftoff:null,shot:null};
   updateSquad(dt);out.podsOnGrid=w.group.getObjectByName('ratoPods')?.children.length||0;
   P.throttle=1;inputRoll=0;inputPitch=0;
   for(let t=0;t<60&&P.alive&&w.alive;t+=dt){
    const vr=SortieFeatures.Handling.speeds(P,acDef().stall,acDef().app).stall*1.1;
    if(P.onGround&&P.spd>.95*vr)inputPitch=.5;else if(!P.onGround)inputPitch=P.pos.y-groundY(P.pos.x,P.pos.z)<160?.35:0;
    updateFlight(dt);posePlayerAircraft(dt);updateSquad(dt);combatFX.update?.(dt);
    const pods=w.group.getObjectByName('ratoPods'),flames=(pods?.children||[]).filter(p=>p.getObjectByName('ratoFlame')?.visible).length;
    out.maxFlames=Math.max(out.maxFlames,flames);if(out.states.at(-1)!==w.ratoPods)out.states.push(w.ratoPods);
    if(out.fired==null&&w.ratoPods==='burning')out.fired={t:+t.toFixed(2),spd:+w.spd.toFixed(1),phase:w.phase};
    if(!out.liftoff&&w.phase==='climb')out.liftoff={t:+t.toFixed(1),burning:w.ratoPods==='burning'};
    if(!out.shot&&w.ratoPods==='burning'&&w.rato>2){
     w.group.updateMatrixWorld(true);const c=w.pos.clone();
     camera.position.copy(c).add(new THREE.Vector3(-Math.sin(w.heading)*22+Math.cos(w.heading)*9,5,-Math.cos(w.heading)*22-Math.sin(w.heading)*9));camera.lookAt(c);
     renderer.render(scene,camera);out.shot=renderer.domElement.toDataURL('image/png');
    }
   }
   out.end={state:w.ratoPods,pods:w.group.getObjectByName('ratoPods')?.children.length||0,phase:w.phase,agl:Math.round(w.pos.y-groundY(w.pos.x,w.pos.z)),rato:+w.rato.toFixed(1)};
   return out;
  });
  const shot=r.shot;delete r.shot;console.log(JSON.stringify(r));
  if(shot){fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals','build300-wingman-rato.png'),Buffer.from(shot.split(',')[1],'base64'));}
  assert.ok(r.n>=1&&r.kind==='me262','the sortie has a Me 262 wingman '+JSON.stringify(r));
  assert.equal(r.podsOnGrid,2,'two tubes on the grid');
  assert.ok(r.fired&&r.fired.phase==='roll','the rockets light on his take-off run '+JSON.stringify(r.fired));
  assert.equal(r.maxFlames,2,'two flames while they burn');
  assert.ok(r.liftoff,'he lifts off '+JSON.stringify(r));
  assert.ok(r.end.state==='spent'&&r.end.pods===2&&r.end.phase!=='roll','burnt out in the air, tubes stay '+JSON.stringify(r.end));
  assert.ok(shot,'the burning rockets were rendered');
  assert.deepEqual(errors,[]);console.log('Wingman RATO WebGL: passed');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

/* Build 340, real Rhine game: "Bonus Air Gunner". All six stations see out of the aircraft and not into it, the stick moves the guns inside
 * their field, the lead mark tells the truth (rounds fired at it hit), long bursts jam, a test gunner brings the Fortress home, and a
 * Fortress without a gunner is in trouble and ends in a parachute. GUN_PART=1 (stations), 2 (sorties); GAME_TEST_CHROME selects Chrome. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('gunner WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const name=url.pathname.split('/').pop(),file=cdn[name];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 if(url.pathname==='/torpedo-carrier.html'||url.pathname==='/remagen-mission.html'){const html=fs.readFileSync(path.join(root,url.pathname.slice(1)),'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1');res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.stat(file,(error,stat)=>{if(error||!stat.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.bin':'application/octet-stream','.webp':'image/webp','.png':'image/png'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});




(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report={},part=process.env.GUN_PART;
 const open=async()=>{
  const page=await browser.newPage({viewport:{width:800,height:500},hasTouch:true}),errors=[];page.setDefaultTimeout(300000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?surprises=off&scenery=ultra&graphics=high&season=summer');
  await page.waitForFunction(()=>state===ST.MENU&&realWorldReady&&streamPack,null,{polling:100});return {page,errors};
 };

 const begin=(page,diff)=>page.evaluate(async diff=>{
  const i=MISSIONS.findIndex(m=>m.gunner);diffIdx=['rookie','vet','ace'].indexOf(diff);renderer.setPixelRatio(1);await waitForMissionModels(MISSIONS[i],120000);show('menu',false);clock.getDelta=()=>1/60;
  briefPlan=null;startMission(i);
  window.tick=(dt,cam)=>{gunnerTick(dt);if(gunnerRun&&gunnerRun.b.hp<=0)gunnerDown();updateEnemyAir(dt);updateStream(dt);updateBullets(dt);updateTracers(dt);updateExplosions(dt);updateSmoke(dt);updateDebris(dt);updateRadio(dt);if(cam&&gunnerRun)gunnerCamera(dt);};
  return {i,on:gunnerOn(),friends:streamAlive().length,text:objectiveText(),ui:getComputedStyle(document.getElementById('gunnerBar')).display,thr:getComputedStyle(document.getElementById('throttle')).display};},diff);
 const stations=async()=>{
  const {page,errors}=await open(),B=await begin(page,'vet');
  const R=await page.evaluate(()=>{
   const out={see:[],limits:[]};
   for(let i=0;i<5;i++)animate();
   // look straight out of every position: the own aircraft must not fill the middle of the view
   const ray=new THREE.Raycaster();
   GunnerRules.STATIONS.forEach((s,k)=>{gunnerStation(k);gunnerRun.yaw=s.yaw0;gunnerCamera(0);gunnerRun.b.group.updateMatrixWorld(true);let hit=0;
    for(const [x,y] of [[0,0],[.18,0],[-.18,0],[0,.2],[0,-.12]]){ray.setFromCamera({x,y},camera);ray.far=14;if(ray.intersectObject(gunnerRun.b.group,true).length)hit++;}out.see.push(hit);});
   // hold the stick over: the guns stop at the edge of the field; the turrets go all the way round
   for(const [k,roll] of [[0,1],[1,-1],[3,1]]){gunnerStation(k);const a=gunnerRun.yaw;let turned=0,last=a;inputRoll=roll;for(let i=0;i<400;i++){tick(1/60);turned+=Math.abs(GunnerRules.wrap(gunnerRun.yaw-last));last=gunnerRun.yaw;}inputRoll=0;out.limits.push(+turned.toFixed(2));}
   inputRoll=0;inputPitch=0;
   // right stick = guns to the right (clockwise seen from above)
   gunnerStation(3);for(let i=0;i<30;i++)tick(1/60);const y0=gunnerRun.yaw;inputRoll=1;for(let i=0;i<20;i++)tick(1/60);inputRoll=0;out.right=GunnerRules.wrap(gunnerRun.yaw-y0);
   const p0=gunnerRun.pitch;inputPitch=invertPitch?-1:1;for(let i=0;i<20;i++)tick(1/60);inputPitch=0;out.up=gunnerRun.pitch-p0;
   // the lead mark: fire at it, count hits on a fighter crossing 420 m away
   gunnerStation(0);for(let i=0;i<60;i++)tick(1/60);streamWave(['bf109'],3000,Math.PI);const e=streamFighters()[0];e.hp=e.maxhp=1e6;const f=updateEnemyAir;let shots=0;
   const b=gunnerRun.b;let t=0;const fly=dt=>{t+=dt;const s=Math.sin(b.heading),c=Math.cos(b.heading),x=-180+t*55;e.vel.set(b.vel.x-c*55,0,b.vel.z+s*55);e.pos.set(b.pos.x-s*420-c*x,b.pos.y+30,b.pos.z-c*420+s*x);};
   updateEnemyAir=()=>{};firing=false;for(let i=0;i<40;i++){fly(1/60);tick(1/60);}
   firing=true;const s0=gunnerRun.shots;for(let i=0;i<200;i++){fly(1/60);const L=gunnerRun.lead;if(L){const a=gunnerBearing(L.p,gunnerEye());Object.assign(gunnerRun,GunnerRules.clampAim(GunnerRules.STATIONS[0],a.yaw,a.pitch));}gunnerRun.heat=0;tick(1/60);}
   firing=false;for(let i=0;i<60;i++){fly(1/60);tick(1/60);}updateEnemyAir=f;out.fired=gunnerRun.shots-s0;out.hits=Math.round((1e6-e.hp)/GunnerRules.GUN.dmg);e.hp=1;damageEnemyAir(e,9);
   gunnerRun.heat=0;firing=true;let n=0;while(gunnerRun.jam<=0&&n<900){tick(1/60);n++;}out.jamAfter=+(n/60).toFixed(1);firing=false;n=0;while(gunnerRun.jam>0&&n<900){tick(1/60);n++;}out.jamFor=+(n/60).toFixed(1);
   clearStream();out.clean=!gunnerRun&&!document.body.classList.contains('gunner')&&camera.near===2.5&&planeGroup.visible;
   return out;});
  report.stations={...B,...R};console.log('stations',JSON.stringify(report.stations));assert.deepEqual(errors,[]);
  assert.equal(B.i,42);assert(B.on&&B.friends===6&&B.ui==='flex'&&B.thr==='none');assert(R.see.every(n=>n===0),'a station looks into the aircraft: '+R.see);
  assert(R.limits[0]<1.3&&R.limits[1]<1.3&&R.limits[2]>7,'fields of fire '+R.limits);assert(R.right<-.05&&R.up>.05,'the stick is the wrong way round');
  assert(R.hits>R.fired*.5,`the lead mark misses: ${R.hits} of ${R.fired}`);assert(R.jamAfter>5&&R.jamAfter<9&&R.jamFor<3);assert(R.clean,'something of the gunner stays behind');await page.close();
 };
 const sortie=async(diff,skill)=>{
  const {page,errors}=await open();await begin(page,diff);
  const R=await page.evaluate(skill=>{
   const out={},dt=1/30;let t=0,switches=0,reach=0;const run=gunnerRun;let ex=0,ey=0;
   while(t<600&&gunnerRun){t+=dt;
    if(skill&&gunnerRun){ // a gunner with slow hands: takes the station that bears after a second, follows the lead mark with an error
     let n=null,nd=1300;for(const e of streamFighters()){const a=gunnerBearing(e.pos);if(a.dist<nd){nd=a.dist;n=a;}}
     const st=GunnerRules.STATIONS[gunnerRun.station];reach-=dt;
     if(n&&!GunnerRules.covers(st,n.yaw,n.pitch)&&reach<=0){const s=GunnerRules.bestStation(n.yaw,n.pitch);if(s){gunnerStation(GunnerRules.STATIONS.indexOf(s));switches++;reach=1.2;}}
     if(Math.random()<dt*2){ex=(Math.random()-.5)*2*skill;ey=(Math.random()-.5)*2*skill;}
     const L=gunnerRun.lead;let a=L?gunnerBearing(L.p,gunnerEye()):n;
     if(a){const q=v=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)*6),1/1.5);inputRoll=-q(GunnerRules.wrap(a.yaw+ex-gunnerRun.yaw));inputPitch=q(a.pitch+ey-gunnerRun.pitch)*(invertPitch?-1:1);}else inputRoll=inputPitch=0;
     firing=!!L&&L.d<750&&L.off<.045&&gunnerRun.heat<.8;
    }
    tick(dt);}
   Object.assign(out,{t:Math.round(t),hull:+(run.b.hp/run.b.maxhp).toFixed(2),alive:streamRun?streamAlive().length:0,kills:sortieKills.air,shots:run.shots,switches,waves:run.wave,bombs:run.bombs,tour:sortieKills.tour||0,score,state,bail:!!bailout,agl:Math.round(P.pos.y-groundY(P.pos.x,P.pos.z)),
    title:document.getElementById('result').classList.contains('hidden')?'':document.getElementById('rsTitle').textContent});
   inputRoll=inputPitch=0;firing=false;
   if(bailout){for(let i=0;i<3000&&document.getElementById('result').classList.contains('hidden');i++)advanceBailout(1/20);out.title=document.getElementById('rsTitle').textContent;}
   return out;},skill);
  report[diff+'-'+(skill||'nobody')]=R;console.log(diff,skill||'nobody',JSON.stringify(R));assert.deepEqual(errors,[]);await page.close();return R;
 };
 try{
  const jobs=[];if(!part||part==='1')jobs.push(stations());
  if(!part||part==='2')jobs.push((async()=>{const [a,b]=await Promise.all([sortie('vet',.03),sortie('vet',0)]);
   assert(a.tour===1&&a.hull>0&&a.kills>=2&&a.bombs===2&&/ACCOMPLISHED/.test(a.title),'the test gunner does not get home');assert(b.hull<.65,'nobody would miss the gunner: '+b.hull);assert(b.title,'a lost Fortress ends nowhere');})());
  await Promise.all(jobs);
  if(!part)fs.writeFileSync(path.join(root,'app/release/gunner-browser.json'),JSON.stringify(report,null,1)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

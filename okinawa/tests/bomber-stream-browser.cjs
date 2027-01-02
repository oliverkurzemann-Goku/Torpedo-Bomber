/* Build 339, real Rhine game: the bomber stream overhead (three draws, moves with its trails, only in fair weather by day) and the sortie
 * "Bonus Little Friends": attackers go for the Fortresses, an unprotected squadron is lost after a while, a protected one gets through and
 * the sortie ends with the landing. STREAM_PART=1 (sky), 2 (escort); GAME_TEST_CHROME selects Chrome. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('bomber stream WebGL: skipped locally (no Chrome).');process.exit(0);}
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
 const report={},part=process.env.STREAM_PART;
 const open=async()=>{
  const page=await browser.newPage({viewport:{width:800,height:500},hasTouch:true}),errors=[];page.setDefaultTimeout(300000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?surprises=off&scenery=ultra&graphics=high&season=summer');
  await page.waitForFunction(()=>state===ST.MENU&&realWorldReady&&streamPack,null,{polling:100});return {page,errors};
 };
 const sky=async()=>{
  const {page,errors}=await open();
  const R=await page.evaluate(async()=>{
   const out={};await ensureModel('p47');renderer.setPixelRatio(1);clock.getDelta=()=>1/60;show('menu',false);
   const go=wx=>{briefPlan=chooseEuropePlan(0);briefPlan.weather=wx;startMission(0);finishLaunchIntro(false);};
   go('haze');out.haze=!!streamRun;go('clear');out.clear=!!streamRun;
   const s=streamRun.stream;
   for(let i=0;i<30;i++)animate();
   const a={...s.lead};for(let i=0;i<60;i++)updateStream(1/60);out.moved=Math.hypot(s.lead.x-a.x,s.lead.z-a.z);
   // the whole minute: the leader stays on his circle and the aircraft keep their places
   const C=StreamSorties.CENTRE,R0=StreamSorties.HIGH.radius;let off=0;for(let i=0;i<3600;i++){s.update(1/30,camera.position);off=Math.max(off,Math.abs(Math.hypot(s.lead.x-C.x,s.lead.z-C.z)-R0));}out.off=off;
   const p0=s.pose(0),p1=s.pose(35);out.spread=Math.hypot(p0.x-p1.x,p0.z-p1.z);
   out.meshes=[...s.bodies,s.trails].filter(m=>m.visible).length;
   // the trails end at the engines: the trail of aircraft 7 starts where the aircraft is
   const P7=s.pose(7),u=s.uniforms,en=s.trails.geometry.attributes.engine,turn=u.turn.value,f=u.course.value,r={x:-f.y,y:f.x};let x=0,z=0;
   for(let k=0;k<4;k++){const ex=en.getX(28+k),ez=en.getZ(28+k),a=ez*turn,R=1/turn,side=ex*Math.cos(a)+R*(1-Math.cos(a)),ahead=(R-ex)*Math.sin(a);x+=(u.lead.value.x+r.x*side+f.x*ahead)/4;z+=(u.lead.value.z+r.y*side+f.y*ahead)/4;}
   out.trailOff=Math.hypot(x-P7.x,z-P7.z);
   // seen from the strip, looking up at it
   const grab=()=>{const c=renderer.domElement,t=document.createElement('canvas');t.width=c.width;t.height=c.height;renderGraphics();const g=t.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,t.width,t.height).data;};
   camera.position.set(s.lead.x,500,s.lead.z-5000);camera.up.set(0,1,0);camera.lookAt(s.lead.x,s.lead.y,s.lead.z);camera.updateMatrixWorld();s.update(0,camera.position);
   const A=grab();s.group.visible=false;const B=grab();s.group.visible=true;let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>20)n++;out.pixels=n;
   const before=scene.children.length;clearStream();out.cleared=!streamRun&&scene.children.length===before-1;
   const night=MISSIONS.findIndex(m=>m.id==='jackal');out.night=StreamSorties.ambient(MISSIONS[night],'clear');
   return out;});
  report.sky=R;console.log('sky',JSON.stringify(R));assert.deepEqual(errors,[]);
  assert(!R.haze&&R.clear&&!R.night,'the stream belongs to a clear day');assert(Math.abs(R.moved-72)<1);assert(R.off<15,'the stream leaves its circle '+R.off);assert(R.meshes<=3);
  assert(R.trailOff<6,'the trails do not start at the aircraft: '+R.trailOff);assert(R.pixels>300,'nothing to be seen from the ground');assert(R.cleared);await page.close();
 };
 const escort=async(diff,help)=>{
  const {page,errors}=await open();
  const R=await page.evaluate(async([diff,help])=>{
   const out={},i=MISSIONS.findIndex(m=>m.little);out.index=i;diffIdx=['rookie','vet','ace'].indexOf(diff);await waitForMissionModels(MISSIONS[i],120000);show('menu',false);
   briefPlan=null;startMission(i);out.air=!P.onGround&&state===ST.FLIGHT;out.friends=streamAlive().length;out.text=objectiveText();
   out.beside=Math.round(P.pos.distanceTo(streamRun.friends[0].pos));
   const dt=1/30;let t=0,hp=0,player=0,near=1e9;const lost=[],waves=[];
   const fly=()=>{const l=streamRun.stream.pose(0),c=Math.cos(l.heading),s=Math.sin(l.heading);P.pos.set(l.x+c*900-s*900,l.y+700,l.z-s*900-c*900);P.heading=l.heading;P.pitch=P.roll=0;P.spd=72;P.hull=130;P.fuel=100;};
   while(t<420&&!streamRun.escort.done){t+=dt;fly();const n=streamAlive().length,w=streamRun.escort.wave;
    updateEuropeOperation(dt);updateEnemyAir(dt);updateStream(dt);updateBullets(dt);updateTracers(dt);updateExplosions(dt);updateSmoke(dt);updateDebris(dt);updateRadio(dt);
    if(streamRun.escort.wave>w)waves.push(Math.round(t));if(streamAlive().length<n)lost.push(Math.round(t));
    for(const e of streamFighters()){e.seen=(e.seen||0)+dt;player=Math.max(player,e.tgt==='player'?1:0);for(const b of streamAlive())near=Math.min(near,e.pos.distanceTo(b.pos));if(help&&e.seen>help){damageEnemyAir(e,999);}}
   }
   Object.assign(out,{t:Math.round(t),lost,waves,alive:streamAlive().length,hp:streamRun.friends.map(b=>Math.round(b.hp)),near:Math.round(near),gunners:streamRun.escort.gunners,done:streamRun.escort.done,rtb:P.rtb,failed:!!europeOps.failed,kills:{...sortieKills},score,low:Math.min(...streamRun.friends.map(b=>b.pos.y))});
   landed(true);out.after={over:missionOver,title:document.getElementById('resTitle')?.textContent||document.getElementById('result').innerText.slice(0,160)};
   return out;},[diff,help]);
  report[diff+(help?'-help':'')]=R;console.log(diff,help||'alone',JSON.stringify(R));assert.deepEqual(errors,[]);
  assert.equal(R.index,41,'appended, old sorties keep their number');assert(R.air&&R.friends===6&&R.beside<900);assert(R.near<700,'the fighters never came near the bombers');
  if(help){assert(!R.failed&&R.alive>=4&&R.kills.escort===1&&R.rtb,'a protected squadron gets through');assert(/ACCOMPLISHED/.test(R.after.title),R.after.title);}
  else{assert(R.lost.length>=1,'nobody was in danger');assert(R.lost[0]>40,'the first Fortress falls too soon');}
  await page.close();
 };
 try{
  const jobs=[];if(!part||part==='1')jobs.push(sky());if(!part||part==='2')jobs.push(escort('vet',0),escort('vet',16));await Promise.all(jobs);
  if(!part)fs.writeFileSync(path.join(root,'app/release/bomber-stream-browser.json'),JSON.stringify(report,null,1)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

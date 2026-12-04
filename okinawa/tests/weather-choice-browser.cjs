/* Build 303, real games (user: "I chose thunderstorm - the mission had scattered showers; I chose heavy rain and it was suddenly haze"):
 * the weather menu holds for every sortie (Pacific and Rhine), no front or plan event changes a chosen weather, and a change of
 * weather in flight blends over about a minute (sky, fog, light, sea, the thunderheads dissolve and build) instead of one frame.
 * GAME_TEST_CHROME selects Chrome. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Weather choice WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const name=url.pathname.split('/').pop(),file=cdn[name];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 if(url.pathname==='/torpedo-carrier.html'||url.pathname==='/remagen-mission.html'){const html=fs.readFileSync(path.join(root,url.pathname.slice(1)),'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1');res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.stat(file,(error,stat)=>{if(error||!stat.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});
const report={};
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true}),errors=[];
  page.setDefaultTimeout(300000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.__wxRoll=true;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=303&scenery=ultra');
  await page.waitForFunction(()=>state===ST.MENU,null,{polling:100});
  const R=await page.evaluate(async()=>{
   renderer.setPixelRatio(1);await prepareOkinawa();window.said=[];const say=radioSay;radioSay=t=>{said.push(t);say(t);};
   const sel=document.getElementById('practiceWx'),out={};
   out.menu={label:sel.closest('label').textContent.startsWith('Weather'),first:sel.options[0].value,value:sel.value};
   const S3=MISSIONS.findIndex(m=>m.title==='Sortie 3');
   const begin=async(i,diff='ace')=>{DIFF=diff;await preparePacificModels(MISSIONS[i]);startMission(i);launch();state=ST.FLIGHT;P.alive=true;said.length=0;};
   const frame=(dt=1/30)=>{updateSea(seaUniforms.uTime.value+dt);updatePlaneMesh(dt);updateCamera(dt);updateClouds();updateRain(dt);updateWeatherBlend(dt);
     FlightOps.visibility(scene,clouds,P.pos,weather,dt,seaUniforms,maritimeWeather.conditions(P.pos),weatherMix());};
   const mean=()=>{renderPacific();const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);let s=0;for(let i=0;i<px.length;i+=16)s+=px[i]+px[i+1]+px[i+2];return s/(px.length/16)/3;};
   // 1) the menu holds for a combat sortie: twelve Ace starts with "Thunderstorm" chosen are all thunderstorms, without fronts
   sel.value='storm';sel.onchange();
   const pinned=[];for(let k=0;k<12;k++){const p=choosePacificPlan(S3);pinned.push(p.weather+(p.pinned?'':'?'));}
   await begin(S3);out.pinned={plans:[...new Set(pinned)],weather,pinned:weatherPinned,front:!!wxFront,stored:localStorage.getItem('tc_weather'),
     brief:/as chosen in the menu/.test(document.getElementById('briefBody').innerHTML),cb:maritimeWeather.report().cb};
   // a plan weather event cannot change it
   pacificOps.config.events=[{at:1,weather:'haze',message:'X'}];pacificOps.elapsed=5;for(let i=0;i<10;i++)updatePacificOperation(.1);out.pinned.afterEvent=weather;
   for(const k of ['rain','squall','typhoon']){sel.value=k;out.pinned[k]=choosePacificPlan(S3).weather;}
   // 2) "Forecast" keeps the rolled, changing weather (the sortie's own list, then the difficulty steps)
   sel.value='auto';sel.onchange();const rolled={};for(let k=0;k<200;k++){const w=choosePacificPlan(S3).weather;rolled[w]=(rolled[w]||0)+1;}
   await begin(S3);out.forecast={rolled,kinds:Object.keys(rolled).length,front:!!wxFront,pinned:weatherPinned};
   // 3) a front passes: storm -> haze blends over ~55 s; the old towers dissolve, the frame never jumps
   sel.value='storm';await begin(S3);sel.value='auto';weatherPinned=false;
   const c=maritimeWeather.cells[0];P.pos.set(c.x-4200,300,c.z+400);P.heading=0;for(let i=0;i<30;i++)frame();
   const before={fog:scene.fog.color.getHexString(),sea:+seaState.toFixed(2),mean:+mean().toFixed(1),cb:maritimeWeather.report().cb};
   changeWeather('haze');
   const steps=[],cellsAt=[];let last=mean(),jump=0,lightning=0;
   for(let t=0;t<62;t+=1/30){frame();lightning=Math.max(lightning,t>20?pacificLightning:0);
     if(Math.round(t*30)%45===0){const m=mean();jump=Math.max(jump,Math.abs(m-last));last=m;steps.push(+m.toFixed(1));
       cellsAt.push({t:+t.toFixed(1),...maritimeWeather.report(),k:+(wxBlend?.k??1).toFixed(2),fog:scene.fog.color.getHexString(),sea:+seaState.toFixed(2)});}}
   const after={fog:scene.fog.color.getHexString(),sea:+seaState.toFixed(2),mean:+mean().toFixed(1),...maritimeWeather.report(),blend:!!wxBlend,curtains:stormFx.report().curtains,spouts:stormFx.report().spouts};
   out.blend={before,after,steps,jump:+jump.toFixed(1),lightningLate:+lightning.toFixed(2),early:cellsAt[1],mid:cellsAt.find(x=>x.t>=27)};
   // the same change as one switch (Build 302): the jump the player saw
   sel.value='storm';await begin(S3);P.pos.set(c.x-4200,300,c.z+400);for(let i=0;i<30;i++)frame();const a=mean();weather='haze';applyWeather();frame();out.blend.oldJump=+Math.abs(mean()-a).toFixed(1);
   // 4) haze -> thunderstorm: the new towers grow, no lightning before they have built, then it storms
   sel.value='haze';await begin(S3);for(let i=0;i<10;i++)frame();changeWeather('storm');let firstBolt=null;const r0=stormFx.report().strikes;
   for(let t=0;t<70;t+=1/30){frame();if(firstBolt==null&&stormFx.report().strikes>r0)firstBolt=+t.toFixed(1);}
   out.build={firstBolt,cb:maritimeWeather.report().cb,leaving:maritimeWeather.report().leaving,sea:+seaState.toFixed(2),fog:scene.fog.color.getHexString(),spouts:stormFx.report().spouts};
   // conditions: the rain of the old weather fades rather than stopping
   sel.value='rain';await begin(S3);const p=P.pos.clone();p.y=100;const wet0=maritimeWeather.conditions(p).rain;changeWeather('broken');
   for(let i=0;i<30*10;i++)frame();const wet10=maritimeWeather.conditions(p).rain;for(let i=0;i<30*60;i++)frame();
   out.rain={start:+wet0.toFixed(2),after10:+wet10.toFixed(2),end:+maritimeWeather.conditions(p).rain.toFixed(2)};
   sel.value='auto';sel.onchange();
   return out;
  });
  Object.assign(report,{pacific:R});
  await page.evaluate(()=>{renderPacific();});
  const url=await page.evaluate(()=>{changeWeather('storm');for(let t=0;t<25;t+=1/30){updateSea(seaUniforms.uTime.value+1/30);updatePlaneMesh(1/30);updateCamera(1/30);updateClouds();updateRain(1/30);updateWeatherBlend(1/30);}renderPacific();return renderer.domElement.toDataURL('image/png');});
  fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals','build303-storm-building.png'),Buffer.from(url.split(',')[1],'base64'));
  // the Rhine: the same menu applies to every sortie
  const rhine=await browser.newPage({viewport:{width:1194,height:834}});rhine.setDefaultTimeout(300000);rhine.on('pageerror',e=>errors.push('rhine: '+e.message));
  await rhine.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await rhine.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=303&season=summer');
  await rhine.waitForFunction(()=>typeof chooseEuropePlan==='function'&&typeof MISSIONS!=='undefined',null,{polling:200});
  report.rhine=await rhine.evaluate(()=>{const sel=document.getElementById('practiceWx'),i=MISSIONS.findIndex(m=>!m.free&&!m.circuits&&!m.duel&&!m.custom);
   const auto=sel.value;sel.value='storm';sel.dispatchEvent(new Event('change'));
   const plans=[...new Set(Array.from({length:8},()=>{const p=chooseEuropePlan(i);return p.weather+(p.pinned?'':'?');}))];
   const stored=GameRuntime.storage.getItem('re_weather');sel.value='auto';sel.dispatchEvent(new Event('change'));
   return {auto,plans,stored,forecast:chooseEuropePlan(i).pinned,label:sel.closest('label').textContent.startsWith('Weather')};});
  report.errors=errors;
  console.log(JSON.stringify(report));
  const P=report.pacific;
  assert.ok(P.menu.label&&P.menu.first==='auto'&&P.menu.value==='auto','the menu reads Weather and starts on Forecast');
  assert.deepEqual(P.pinned.plans,['storm'],'a chosen thunderstorm is a thunderstorm every time');
  assert.ok(P.pinned.weather==='storm'&&P.pinned.pinned&&!P.pinned.front&&P.pinned.stored==='storm'&&P.pinned.brief&&P.pinned.cb===5);
  assert.equal(P.pinned.afterEvent,'storm','a plan event does not change a chosen weather');
  assert.ok(P.pinned.rain==='rain'&&P.pinned.squall==='squall'&&P.pinned.typhoon==='typhoon');
  assert.ok(P.forecast.kinds>=3&&P.forecast.front&&!P.forecast.pinned,'Forecast still rolls and has fronts '+JSON.stringify(P.forecast));
  const B=P.blend;
  assert.ok(B.early.leaving>=4&&B.early.k<.1,'the old towers are still there a second after the front '+JSON.stringify(B.early));
  assert.ok(B.mid.leaving>=1&&B.mid.k>.3&&B.mid.k<.8,'halfway: dissolving '+JSON.stringify(B.mid));
  assert.ok(!B.after.blend&&B.after.leaving===0&&B.after.cb===0,'after a minute the storm has gone');
  assert.ok(B.after.sea<B.before.sea-.3,'the sea calms down '+B.before.sea+' -> '+B.after.sea);
  assert.ok(B.jump<=Math.max(4,B.oldJump*.4),'no jump in the frame: blend '+B.jump+' vs one switch '+B.oldJump);
  assert.ok(B.oldJump>6,'the old switch was a visible jump '+B.oldJump);
  assert.ok(P.build.firstBolt>12&&P.build.cb===5&&P.build.leaving===0&&P.build.sea>2,'a storm builds before the first bolt '+JSON.stringify(P.build));
  assert.ok(P.rain.after10>P.rain.end&&P.rain.after10<P.rain.start+.01,'the rain eases off '+JSON.stringify(P.rain));
  assert.ok(report.rhine.auto==='auto'&&report.rhine.label&&report.rhine.plans.length===1&&report.rhine.plans[0]==='storm'&&report.rhine.stored==='storm'&&!report.rhine.forecast,'Rhine: a chosen weather holds '+JSON.stringify(report.rhine));
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(root,'app/release/weather-choice-browser.json'),JSON.stringify(report,null,1)+'\n');
  console.log('Weather choice WebGL: OK');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

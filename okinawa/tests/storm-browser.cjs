/* Build 302, real Pacific game: dramatic weather - lightning with thunder after the delay of sound, the flash in the frame, rain curtains, waterspouts (danger and radio), a strike on the aircraft in a cell, the typhoon, wind and rain sound, Standard and Ultra shaders. GAME_TEST_CHROME selects Chrome. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Storm WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const name=url.pathname.split('/').pop(),file=cdn[name];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 if(url.pathname==='/torpedo-carrier.html'){const html=fs.readFileSync(path.join(root,'torpedo-carrier.html'),'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1');res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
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
  const missing=[];page.on('response',r=>{if(r.status()===404)missing.push(new URL(r.url()).pathname);});
  page.setDefaultTimeout(300000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=307&scenery=ultra');
  await page.waitForFunction(()=>state===ST.MENU,null,{polling:100});
  await page.evaluate(async()=>{renderer.setPixelRatio(1);await prepareOkinawa();window.said=[];const say=radioSay;radioSay=t=>{said.push(t);say(t);};
   window.begin=async(title,w,diff='veteran')=>{const i=MISSIONS.findIndex(m=>m.title===title);DIFF=diff;await preparePacificModels(MISSIONS[i]);
    const orig=choosePacificPlan;choosePacificPlan=k=>({...orig(k),weather:w});try{startMission(i);}finally{choosePacificPlan=orig;}launch();state=ST.FLIGHT;P.alive=true;said.length=0;return i;};
   window.frame=(dt=1/30)=>{updateSea(seaUniforms.uTime.value+dt);updatePlaneMesh(dt);updateCamera(dt);updateClouds();updateRain(dt);};
   window.mean=()=>{renderPacific();const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);let s=0;for(let i=0;i<px.length;i+=16)s+=px[i]+px[i+1]+px[i+2];return s/(px.length/16)/3;};});
  const shot=async(name)=>{const url=await page.evaluate(()=>{renderPacific();return renderer.domElement.toDataURL('image/png');});
   fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals','build302-'+name+'.png'),Buffer.from(url.split(',')[1],'base64'));};
  const R=await page.evaluate(async()=>{
   const out={};await begin('Sortie 3','storm');initAudio();
   // the briefing and the sky: five thunderheads, waterspouts, rain curtains
   out.brief=/THUNDERSTORMS/.test(document.getElementById('briefBody').innerHTML);frame();
   out.sky={...maritimeWeather.report(),...stormFx.report(),sea:+seaState.toFixed(2),top:skyMat.uniforms.top.value.getHex().toString(16)};
   // a minute of storm: strikes with thunder after the delay of sound
   const thunder=[];const real=sfxThunder;sfxThunder=(level,delay,crack)=>{thunder.push({level:+level.toFixed(2),delay:+delay.toFixed(2),crack});real(level,delay,crack);};
   const c=maritimeWeather.cells[0];P.pos.set(c.x-3200,300,c.z);P.heading=0;let maxFlash=0,events=0;
   for(let t=0;t<60;t+=1/30){frame();maxFlash=Math.max(maxFlash,pacificLightning);}
   sfxThunder=real;out.thunder={count:thunder.length,strikes:stormFx.report().strikes,maxFlash:+maxFlash.toFixed(2),delays:thunder.map(t=>t.delay),ok:thunder.every(t=>t.delay>=0&&t.delay<=14&&t.level>0)};
   // the flash lights the frame
   const b=stormFx.strike([c.x,c.base+60,c.z],[c.x+50,0,c.z]);b.dist=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);
   pacificLightning=0;const dark=mean();b.t=.01;const r=stormFx.update(.001,camera,{cells:maritimeWeather.cells,sunDir:stormSunDir,fog:scene.fog});pacificLightning=r.flash;const lit=mean();
   out.flash={dark:+dark.toFixed(1),lit:+lit.toFixed(1),flash:+r.flash.toFixed(2),tris:stormFx.report().boltTris};
   // a waterspout: radio on sighting, then it throws the aircraft about and hurts it
   const sp=stormFx.spouts[0];P.pos.set(sp.x-3000,120,sp.z);said.length=0;updateStormHazards(.05,maritimeWeather.conditions(P.pos));
   out.spoutCall=said.find(t=>/WATERSPOUT — \d+ O'CLOCK/.test(t))||null;
   P.hull=100;P.rollVel=0;const y0=sp.top*.3;P.pos.set(sp.x,y0,sp.z);said.length=0;let roll=0;
   for(let i=0;i<40;i++){const h=stormFx.hazard(P.pos);P.pos.x=sp.x;P.pos.z=sp.z;P.pos.y=y0;updateStormHazards(.05,{intensity:0});roll=Math.max(roll,Math.abs(P.rollVel));}
   out.spout={hull:+P.hull.toFixed(1),roll:+roll.toFixed(3),said:said.find(t=>/YOU ARE IN IT/.test(t))||null,hazardText:document.getElementById('wxHazard').textContent,
    far:stormFx.hazard({x:sp.x+3000,y:100,z:sp.z}).k};
   // lightning finds the aircraft inside a thunderhead (Math.random forced low)
   P.hull=100;P.pos.set(c.x,900,c.z);said.length=0;const rr=Math.random;Math.random=()=>0;strikeCheckT=0;updateStormHazards(.05,maritimeWeather.conditions(P.pos));Math.random=rr;
   out.struck={hull:P.hull,said:said.find(t=>/LIGHTNING STRIKE/.test(t))||null,bolts:stormFx.report().bolts};
   // outside the cells: no strike
   P.hull=100;P.pos.set(c.x-6000,300,c.z);Math.random=()=>0;strikeCheckT=0;updateStormHazards(.05,maritimeWeather.conditions(P.pos));Math.random=rr;out.notStruck=P.hull;
   // wind and rain sound in heavy weather
   P.hull=100;P.pos.set(c.x,200,c.z);lastLocalRain=1.4;windGust=.5;updateAudio(.1);out.audio={wx:!!eng?.wx,wind:eng?.wx?.wg.gain.value,rain:eng?.wx?.rg.gain.value};
   // the typhoon: briefing warning, a violent sea, seven cells, two waterspouts, in the practice menu
   await begin('Sortie 3','typhoon');
   out.typhoon={brief:/TYPHOON WARNING/.test(document.getElementById('briefBody').innerHTML),sea:+seaState.toFixed(2),cells:maritimeWeather.report().cb,spouts:stormFx.report().spouts,
    menu:[...document.querySelectorAll('#practiceWx option')].some(o=>o.value==='typhoon'),pitch:WX.typhoon.label};
   // fair weather: no lightning, sun beams under the clouds
   await begin('Sortie 3','scattered');P.pos.set(carrierX+1500,400,0);P.heading=Math.atan2(sunOffset.z,sunOffset.x);for(let t=0;t<20;t+=1/30)frame();
   out.fair={...stormFx.report()};
   // Standard scenery compiles the same features
   setPacificScenery('standard');await begin('Sortie 3','storm');for(let t=0;t<2;t+=1/30)frame();mean();setPacificScenery('ultra');
   return out;});
  console.log(JSON.stringify(R));
  assert.ok(R.brief&&R.sky.cb===5&&R.sky.curtains>=20&&R.sky.spouts>=1&&R.sky.sea>2.2,'a storm: thunderheads, curtains, a waterspout, a high sea '+JSON.stringify(R.sky));
  assert.ok(R.thunder.strikes>=9&&R.thunder.count>=9&&R.thunder.ok&&R.thunder.maxFlash>.1&&R.thunder.delays.some(d=>d>2),'strikes with thunder after the delay of sound '+JSON.stringify(R.thunder));
  assert.ok(R.flash.lit>R.flash.dark+3&&R.flash.tris>40,'a strike lights the frame '+JSON.stringify(R.flash));
  assert.ok(R.spoutCall&&R.spout.hull<97&&R.spout.roll>.05&&R.spout.said&&/WATERSPOUT/.test(R.spout.hazardText)&&R.spout.far===0,'a waterspout: called, rough, harmful '+JSON.stringify({c:R.spoutCall,...R.spout}));
  assert.ok(R.struck.hull<100&&R.struck.said&&R.notStruck===100,'lightning strikes the aircraft only inside a cell '+JSON.stringify(R.struck)+' '+R.notStruck);
  assert.ok(R.audio.wx,'wind and rain sound in heavy weather '+JSON.stringify(R.audio));
  assert.ok(R.typhoon.brief&&R.typhoon.sea>3&&R.typhoon.cells===7&&R.typhoon.spouts===2&&R.typhoon.menu,'the typhoon '+JSON.stringify(R.typhoon));
  assert.ok(R.fair.strikes===0&&R.fair.spouts===0&&R.fair.beams>=1,'showers in sunshine: no lightning, sun beams '+JSON.stringify(R.fair));
  // pictures
  await page.evaluate(async()=>{await begin('Sortie 3','storm');const c=maritimeWeather.cells[0];P.pos.set(c.x-3600,260,c.z+400);P.heading=Math.atan2(-400,3600);for(let t=0;t<3;t+=1/30)frame();
   const b=stormFx.strike([c.x,c.base+60,c.z],[c.x+60,0,c.z-40]);b.dist=3600;b.t=.01;pacificLightning=stormFx.update(.001,camera,{cells:maritimeWeather.cells,sunDir:stormSunDir,fog:scene.fog}).flash;});
  await shot('storm-lightning');
  await page.evaluate(()=>{const sp=stormFx.spouts[0];P.pos.set(sp.x-1400,120,sp.z-300);P.heading=Math.atan2(300,1400);for(let t=0;t<3;t+=1/30)frame();pacificLightning=0;});
  await shot('waterspout');
  await page.evaluate(async()=>{await begin('Sortie 3','typhoon');P.pos.set(carrierX-700,45,-160);P.heading=.2;for(let t=0;t<3;t+=1/30)frame();pacificLightning=0;});
  await shot('typhoon');
  assert.deepEqual(missing,[],'no missing files: '+missing.join(', '));assert.deepEqual(errors,[],'page errors: '+errors.slice(0,4).join(' | '));
  fs.mkdirSync(path.join(root,'app/release'),{recursive:true});fs.writeFileSync(path.join(root,'app/release/storm-browser.json'),JSON.stringify(R,null,1));
  console.log('Storm WebGL: lightning and thunder, flash, waterspouts, strike in a cell, typhoon, sound, both sceneries OK');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

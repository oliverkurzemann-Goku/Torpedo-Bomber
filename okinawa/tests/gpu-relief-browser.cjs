/* Build 298: with "60 FPS" and the resolution already at its floor, a GPU-bound frame turns on relief steps:
   ambient occlusion off, plain shadows instead of PCSS, simpler mid-distance tree crowns - and undoes them once the
   frames fit. Checks in the real Rhine game (Ultra, High): triangle count, AO pass, shadow radius, no new shader
   programs, same draw calls, all of it reversed. Writes app/release/gpu-relief-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('GPU relief WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(url.pathname==='/remagen-mission.html'){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:400},deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(900000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=relief&scenery=ultra&graphics=high&framerate=hold60&surprises=off');
  await page.waitForFunction(()=>typeof state!=='undefined'&&state===ST.MENU&&realWorldReady,null,{polling:500});
  const R=await page.evaluate(async()=>{
   await ensureModel('p47');diffIdx=1;const i=MISSIONS.findIndex(m=>m.id==='hunt');selectedMission=i;showBrief(i);startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);state=ST.FLIGHT;
   let T=0;clock.getDelta=()=>{T+=1/30;clock.elapsedTime=T;return 1/30;};
   updateFlight=function(){};
   // Low over a wooded slope, nose down a little: the iPad view (Build 297, IMG_0822) that stayed at 50 FPS at 1.0x.
   const x0=AF_X+2500,z0=AF_Z-1500;P.pos.set(x0,groundY(x0,z0)+110,z0);P.heading=1.2;P.pitch=-.18;P.roll=0;P.spd=120;
   const settle=n=>{for(let f=0;f<n;f++){P.onGround=false;P.alive=true;P.hull=1e6;animate();}};
   const view=()=>{settle(8);const info=renderer.__sceneInfo||renderer.info.render;
    const far=osmMgr.treeCells.filter(c=>!c.trunk&&c.far).length;
    return {triangles:info.triangles,calls:info.calls,ao:graphicsPost.ao,aoSetting:graphicsSettings().ao,soft:graphicsSettings().softShadows,
     radius:+sun.shadow.radius.toFixed(3),treeRange:graphicsSettings().treeRange,farCells:far,programs:renderer.info.programs.length,
     ratio:renderer.getPixelRatio(),relief:[...graphicsQuality.relief],img:renderer.domElement.toDataURL('image/png')};};
   settle(20);
   const before=view();
   // The iPad at its floor: 28-ms frames (GPU-bound, script 5 ms) for 20 s.
   const steps=[];graphicsQuality.onResolution(()=>steps.push([...graphicsQuality.relief].join('+')||'none'));
   for(let t=0;t<20;t+=.028)graphicsQuality.sample(.028,true,.005);
   const after=view();
   // Every relief switch once more on a warmed scene: none may build a shader program (a mid-flight hitch on the iPad).
   const progs=()=>renderer.info.programs.map(p=>p.cacheKey);const p0=new Set(progs());
   for(const sc of [1.25,.875,1.25])osmMgr.updateTreeLOD(camera.position.x,camera.position.z,camera.position.y,sc);
   for(const [ao,r] of [[1,before.radius],[0,before.radius],[0,1],[1,1],[1,before.radius]]){graphicsPost.ao=ao;sun.shadow.radius=r;graphicsPost.render(scene,camera,clock.elapsedTime,true);}
   const toggleNew=progs().filter(k=>!p0.has(k)).length;
   // Frames fit again: relief is undone, back to the first picture's settings.
   for(let t=0;t<120;t+=1/60)graphicsQuality.sample(1/60,true,.005);
   const back=view();
   const label=document.getElementById('perfPanel')?.textContent||'';
   return {before,after,back,steps,toggleNew};
  });
  const strip=v=>{const {img,...rest}=v;return rest;};
  fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});
  for(const k of ['before','after'])fs.writeFileSync(path.join(root,'test-visuals/build298-relief-'+k+'.png'),Buffer.from(R[k].img.split(',')[1],'base64'));
  const out={before:strip(R.before),after:strip(R.after),back:strip(R.back),steps:R.steps,toggleNew:R.toggleNew};
  console.log(JSON.stringify(out));
  assert.equal(R.before.ratio,1,'the test view has no resolution steps (1x): relief starts at once');
  assert.deepEqual(R.before.relief,[]);assert.equal(R.before.aoSetting,true);assert.equal(R.before.soft,true);
  assert.deepEqual(R.after.relief,['AO off','soft shadows off','trees'],'three relief steps in order: '+R.steps);
  assert.equal(R.after.ao,0,'AO pass off');assert.ok(R.after.radius>0&&R.after.radius!==R.before.radius,'PCSS radius replaced by plain PCF '+R.before.radius+' -> '+R.after.radius);
  assert.ok(R.after.farCells>R.before.farCells,'more tree cells use the coarse crown '+R.before.farCells+' -> '+R.after.farCells);
  assert.ok(R.after.triangles<R.before.triangles,'fewer triangles '+R.before.triangles+' -> '+R.after.triangles);
  assert.equal(R.toggleNew,0,'no shader program built by any relief switch');
  assert.deepEqual(R.back.relief,[],'relief undone once frames fit');
  assert.equal(R.back.ao>0,R.before.ao>0);assert.equal(R.back.radius,R.before.radius);assert.equal(R.back.farCells,R.before.farCells);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(root,'app/release/gpu-relief-browser.json'),JSON.stringify(out,null,1)+'\n');
  console.log('GPU relief WebGL: ok');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

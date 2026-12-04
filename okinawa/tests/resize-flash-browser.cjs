/* Build 299: "60 FPS halten" changes the render resolution while flying. The change used to be applied inside
   graphicsQuality.sample(), which the frame loop calls AFTER the frame was drawn: renderer.setSize() resizes the
   canvas, a resized canvas is cleared, and the browser showed that empty (black page background) canvas for one
   frame - the short black flicker on the iPad (Build 298 photos). Drives the real animate() of both games with slow
   frames so the resolution steps down and back up, and reads the canvas right after every frame: no frame may be
   blank. Writes app/release/resize-flash-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Resize flash WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','GLTFLoader.js':'three/examples/js/loaders/GLTFLoader.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(url.pathname.endsWith('.html')){// OLD_HEAD=1 serves the committed pages: the state before a fix, to see the test fail.
  const html=process.env.OLD_HEAD?require('node:child_process').execSync('git show HEAD:'+url.pathname.slice(1),{cwd:root,encoding:'utf8',maxBuffer:1<<26}):fs.readFileSync(file,'utf8');
  res.writeHead(200,{'Content-Type':'text/html'}).end(html.replace(/https:[^" ]+\/(three.min.js|GLTFLoader.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});
// In the page: fly frames through the real animate() and read the canvas right after each one.
function drive(){
 const probe=document.createElement('canvas'),ctx=probe.getContext('2d',{willReadFrequently:true});
 const lit=()=>{const c=renderer.domElement;probe.width=64;probe.height=40;ctx.clearRect(0,0,64,40);ctx.drawImage(c,0,0,64,40);
  const d=ctx.getImageData(0,0,64,40).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>0&&d[i]+d[i+1]+d[i+2]>30)n++;return n/(d.length/4);};
 // SwiftShader's script time is far above an iPad's; report 5 ms so the resolution steps are the GPU case.
 const real=graphicsQuality.sample.bind(graphicsQuality);graphicsQuality.sample=(i,a)=>real(i,a,.005);
 let T=0,step=1/30;clock.getDelta=()=>{T+=step;clock.elapsedTime=T;return step;};
 const frames=[];let ratio=renderer.getPixelRatio();
 const run=(n,interval)=>{step=interval;for(let f=0;f<n;f++){P.alive=true;P.hull=1e6;animate();const r=renderer.getPixelRatio();
  frames.push({ratio:r,changed:Math.abs(r-ratio)>.01,lit:lit()});ratio=r;}};
 run(4,1/60);
 run(120,.03);   // 30 FPS: resolution steps down
 run(500,1/60);  // 60 FPS: it steps back up
 const changes=frames.filter(f=>f.changed);
 return {start:frames[0].ratio,min:Math.min(...frames.map(f=>f.ratio)),end:frames.at(-1).ratio,changes:changes.length,
  blankAtChange:changes.filter(f=>f.lit<.2).length,blank:frames.filter(f=>f.lit<.2).length,minLit:Math.min(...frames.map(f=>f.lit)),frames:frames.length};
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.env.GAME_TEST_SINGLE_PROCESS?['--single-process','--no-zygote']:[])]});
 const out={};
 try{
  for(const game of (process.env.GAMES||'rhine,pacific').split(',')){
   const page=await browser.newPage({viewport:{width:360,height:240},deviceScaleFactor:2}),errors=[];
   page.setDefaultTimeout(900000);page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
   const port=server.address().port;
   if(game==='rhine'){
    await page.goto('http://127.0.0.1:'+port+'/remagen-mission.html?v=flash&scenery=detailed&graphics=high&framerate=hold60&surprises=off');
    await page.waitForFunction(()=>typeof state!=='undefined'&&state===ST.MENU&&realWorldReady,null,{polling:500});
    out.rhine=await page.evaluate(async src=>{
     await ensureModel('p47');const i=MISSIONS.findIndex(m=>m.id==='free');selectedMission=i;showBrief(i);startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);state=ST.FLIGHT;
     updateFlight=function(){};const x0=AF_X+2500,z0=AF_Z-1500;P.pos.set(x0,groundY(x0,z0)+300,z0);P.heading=1.2;P.pitch=-.1;P.roll=0;P.spd=120;P.onGround=false;
     return eval('('+src+')')();
    },drive.toString());
   }else{
    await page.goto('http://127.0.0.1:'+port+'/torpedo-carrier.html?v=flash&graphics=high&framerate=hold60&surprises=off');
    await page.waitForFunction(()=>typeof state!=='undefined'&&state===ST.MENU,null,{polling:500});
    out.pacific=await page.evaluate(async src=>{
     const i=MISSIONS.findIndex(m=>/Sortie 3\b/.test(m.title));
     await prepareOkinawa();await preparePacificModels(MISSIONS[i]);startMission(i);finishCarrierIntro();hideOverlays();
     state=ST.FLIGHT;P.deckRun=null;P.onDeck=false;P.spd=90;P.gear=P.gearTgt=0;P.pos.set(carrierX+800,140,-300);P.heading=Math.PI*.75;P.pitch=0;P.roll=0;
     updateFlight=function(){};
     return eval('('+src+')')();
    },drive.toString());
   }
   console.log(game,JSON.stringify(out[game]));
   const r=out[game];
   assert.ok(r.changes>=2&&r.min<r.start,game+': the resolution stepped down and back ('+r.start+' -> '+r.min+' -> '+r.end+')');
   assert.equal(r.blank,0,game+': '+r.blank+' empty frames (black on the iPad), '+r.blankAtChange+' of them at a resolution step');
   assert.deepEqual(errors,[],game+' page errors');
   await page.close();
  }
   if(!process.env.OLD_HEAD&&!process.env.GAMES)fs.writeFileSync(path.join(root,'app/release/resize-flash-browser.json'),JSON.stringify(out,null,1)+'\n');
  console.log('Resize flash WebGL: ok');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

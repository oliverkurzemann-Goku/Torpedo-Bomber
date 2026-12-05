/* Build 304, real game (user, with a cockpit photo of towering cumulus: "that is not heavy rain ... more dramatic"): heavy showers
 * are lit towers - sunlit tops, a dark base, small cumulus between them - and the rain is visible streaks under a shower.
 * Measures the actual framebuffer with the cloud layer on and off. GAME_TEST_CHROME selects Chrome. */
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

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true}),errors=[];page.setDefaultTimeout(300000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=304&scenery=ultra');
  await page.waitForFunction(()=>state===ST.MENU,null,{polling:100});
  const shots={};
  const R=await page.evaluate(async()=>{
   renderer.setPixelRatio(1);await prepareOkinawa();
   const S=MISSIONS.findIndex(m=>m.title==='Sortie 3'),out={};
   const fly=async(wx,place)=>{document.getElementById('practiceWx').value=wx;await preparePacificModels(MISSIONS[S]);timeMode='day';startMission(S);launch();state=ST.FLIGHT;P.alive=true;
    const c=maritimeWeather.cells[0];place(c);for(let i=0;i<60;i++){const dt=1/30;skyDome.position.copy(camera.position);updateSea(seaUniforms.uTime.value+dt);updatePlaneMesh(dt);updateCamera(dt);updateClouds();updateRain(dt);updateWeatherBlend(dt);
     FlightOps.visibility(scene,clouds,P.pos,weather,dt,seaUniforms,maritimeWeather.conditions(P.pos),weatherMix());}skyDome.position.copy(camera.position);return c;};
   const grab=()=>{renderPacific();const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);return {w,h,px};};
   const lum=(p,i)=>.299*p[i]+.587*p[i+1]+.114*p[i+2];
   // 1) six towers 6.5 km off, sun behind the camera: the cloud pixels span bright tops to dark bases
   const c=await fly('squall',c=>{P.pos.set(c.x-6500,60,c.z+300);P.heading=Math.atan2(-300,6500);});
   out.sky={...maritimeWeather.report(),far:+scene.fog.far.toFixed(0),program:renderer.info.programs.some(p=>p.cacheKey&&/lit-billows-304/.test(p.cacheKey))};
   const on=grab();maritimeWeather.layers.visible=false;const off=grab();maritimeWeather.layers.visible=true;
   const ls=[];for(let i=0;i<on.px.length;i+=4){if(Math.abs(on.px[i]-off.px[i])+Math.abs(on.px[i+1]-off.px[i+1])+Math.abs(on.px[i+2]-off.px[i+2])>24)ls.push(lum(on.px,i));}
   ls.sort((a,b)=>a-b);const q=k=>+ls[Math.floor(ls.length*k)].toFixed(0);
   out.cloud={pixels:ls.length,share:+(ls.length/(on.w*on.h)).toFixed(3),p05:q(.05),p50:q(.5),p95:q(.95)};
   // the billows are drawn far to near
   {const L=maritimeWeather.layers,m=new THREE.Matrix4(),v=new THREE.Vector3(),d=[];for(let i=0;i<L.count;i++){L.getMatrixAt(i,m);d.push(v.setFromMatrixPosition(m).distanceTo(camera.position));}
    out.sorted=d.every((x,i)=>i===0||x<=d[i-1]+40);}
   // 2) under a shower: rain streaks in the picture and the view closes in
   await fly('squall',c=>{P.pos.set(c.x-c.radius*.3,60,c.z+300);P.heading=.5;});
   const wet=maritimeWeather.conditions(P.pos);
   const r1=grab();maritimeWeather.rainMesh.visible=false;const r0=grab();
   let streak=0;for(let i=0;i<r1.px.length;i+=4)if(lum(r1.px,i)-lum(r0.px,i)>18)streak++;
   out.shower={rain:+wet.rain.toFixed(2),far:Math.round(wet.far),drops:maritimeWeather.rainMesh.geometry.drawRange.count,streakPixels:streak};
   return out;});
  const shot=await page.evaluate(async()=>{document.getElementById('practiceWx').value='squall';startMission(MISSIONS.findIndex(m=>m.title==='Sortie 3'));launch();state=ST.FLIGHT;
   const k=maritimeWeather.cells[0];P.pos.set(k.x-6500,60,k.z+300);P.heading=Math.atan2(-300,6500);for(let i=0;i<60;i++){skyDome.position.copy(camera.position);updatePlaneMesh(1/30);updateCamera(1/30);updateClouds();updateRain(1/30);}
   skyDome.position.copy(camera.position);renderPacific();return renderer.domElement.toDataURL('image/png');});
  fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals','build304-heavy-showers.png'),Buffer.from(shot.split(',')[1],'base64'));
  console.log(JSON.stringify(R));if(process.env.PROBE)process.exit(0);
  assert.deepEqual(errors,[]);
  assert.equal(R.sky.cb,6,'heavy showers: six towers');assert(R.sky.small>=10,'small cumulus between them');assert(R.sky.far>=5000,'between the showers the towers are seen far off');
  assert(R.cloud.share>.05,'the towers fill part of the picture: '+R.cloud.share);
  assert(R.cloud.p95>=205,'sunlit tops: '+R.cloud.p95);assert(R.cloud.p05<=145,'dark bases: '+R.cloud.p05);assert(R.cloud.p95-R.cloud.p05>=70,'contrast in the towers');
  assert(R.sorted,'billows far to near');
  assert(R.shower.rain>1&&R.shower.far<1500,'under a shower: heavy rain closes the view in');
  assert(R.shower.drops>=4000&&R.shower.streakPixels>1500,'rain streaks in the picture: '+R.shower.streakPixels);
  fs.mkdirSync(path.join(root,'app/release'),{recursive:true});fs.writeFileSync(path.join(root,'app/release/heavy-showers-browser.json'),JSON.stringify(R,null,1)+'\n');
  console.log('Heavy showers WebGL: lit towers (bright tops, dark bases), small cumulus, sorted billows, rain streaks under a shower OK');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

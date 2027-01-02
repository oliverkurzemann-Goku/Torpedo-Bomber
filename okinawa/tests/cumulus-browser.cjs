/* Build 338, both real games: the cumulus sky is baked, drawn in one call without shader errors, covers part of the sky, follows the
 * weather, leaves the renderer as it found it, and a cloud fades away before the camera is inside it (no flicker, Build 281).
 * GAME_TEST_CHROME selects Chrome; CUM_SHOTS=dir writes pictures with the full atlas. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('cumulus WebGL: skipped locally (no Chrome).');process.exit(0);}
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
 const report={};
 const game=async(name,url)=>{
  const page=await browser.newPage({viewport:{width:800,height:500},hasTouch:true}),errors=[];page.setDefaultTimeout(300000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text())||(m.type()==='error'&&!/404/.test(m.text())))errors.push(m.text());});
  await page.addInitScript(f=>{window.requestAnimationFrame=()=>0;if(f)window.__cumulusFull=true;},!!process.env.CUM_SHOTS);
  await page.goto('http://127.0.0.1:'+server.address().port+url);
  await page.waitForFunction(r=>state===ST.MENU&&(!r||realWorldReady),name==='rhine',{polling:100});
  const R=await page.evaluate(async rhine=>{
   const out={};renderer.setPixelRatio(1);
   if(rhine){await ensureModel('p47');startMission(0);finishLaunchIntro(false);}else{const i=MISSIONS.findIndex(m=>m.title==='Sortie 3');await prepareOkinawa();await preparePacificModels(MISSIONS[i]);timeMode='day';startMission(i);finishCarrierIntro();}
   for(const id of ['menu','brief','briefing'])document.getElementById(id)?.style.setProperty('display','none');
   state=ST.FLIGHT;P.alive=true;P.onGround=false;P.spd=100;clock.getDelta=()=>1/60;
   const gl=renderer.getContext(),hold=(x,y,z,h)=>{for(let k=0;k<25;k++){P.pos.set(x,y,z);P.heading=h;P.pitch=.12;P.roll=0;P.alive=true;state=ST.FLIGHT;animate();}};
   const X=rhine?14000:2000,Z=rhine?15000:0,Y=rhine?groundY(X,Z)+500:500;
   const sky=w=>{weather=w;applyWeather();hold(X,Y,Z,.6);};
   sky('broken');
   while(!cumulus.bake(36));
   out.pool=clouds.length;out.size=cumulus.size;
   // the renderer is left alone by a bake
   renderer.setRenderTarget(null);const auto=renderer.autoClear,vp=renderer.getViewport(new THREE.Vector4()).toArray();cumulus.setLight({sunDir:new THREE.Vector3(.6,.5,-.4)});cumulus.bake(4);
   out.untouched=renderer.getRenderTarget()===null&&renderer.autoClear===auto&&String(renderer.getViewport(new THREE.Vector4()).toArray())===String(vp);
   while(!cumulus.bake(36));sky('broken');while(!cumulus.bake(36));hold(X,Y,Z,.6);
   const grab=()=>{const s=window.renderPacific?renderPacific:null;animate();const c=renderer.domElement,t=document.createElement('canvas');t.width=c.width;t.height=c.height;const g=t.getContext('2d');g.drawImage(c,0,0);return g.getImageData(0,0,t.width,t.height).data;};
   const pixels=()=>{const dt=clock.getDelta;clock.getDelta=()=>0;const a=grab(),n=scene.children.indexOf(cumulus.mesh);cumulus.mesh.material.visible=false;const b=grab();cumulus.mesh.material.visible=true;clock.getDelta=dt;let d=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)d++;return +(400*d/a.length).toFixed(2);};
   out.draws=(()=>{const info=renderer.info;let n=0;const r=cumulus.mesh.onBeforeRender;cumulus.mesh.onBeforeRender=()=>n++;animate();cumulus.mesh.onBeforeRender=r;return n;})();
   out.cover={broken:pixels()};out.shown={broken:cumulus.mesh.geometry.instanceCount};
   sky('clear');while(!cumulus.bake(36));hold(X,Y,Z,.6);out.cover.clear=pixels();out.shown.clear=cumulus.mesh.geometry.instanceCount;
   // fly the camera through the middle of a cloud: its cover falls to nothing in small steps and returns
   sky('broken');const c=clouds.find(o=>o.visible),R=c.userData.wxRadius,covers=[];
   for(let s=-3;s<=3;s+=.02){const cam={x:c.position.x+s*R,y:c.position.y,z:c.position.z};cumulus.update(clouds,cam,{tiles:0});
    const a=cumulus.mesh.geometry.attributes,i=Array.from({length:cumulus.mesh.geometry.instanceCount},(_,k)=>k).find(k=>Math.abs(a.spot.getX(k)-c.position.x)<.5&&Math.abs(a.spot.getZ(k)-c.position.z)<.5);covers.push(i===undefined?0:a.look.getY(i));}
   out.inside=covers[150];out.far=covers[0];out.step=+Math.max(...covers.slice(1).map((v,i)=>Math.abs(v-covers[i]))).toFixed(3);
   return out;
  },name==='rhine');
  if(process.env.CUM_SHOTS)await page.screenshot({path:path.join(process.env.CUM_SHOTS,'cumulus-'+name+'.png')});
  report[name]=R;console.log(name,JSON.stringify(R));
  assert.deepEqual(errors,[],name);assert(R.untouched,'a bake changes the renderer state');assert.equal(R.draws,1,'the whole sky is one draw');
  assert(R.cover.broken>4,name+': no clouds to be seen '+R.cover.broken);assert(R.shown.clear<R.shown.broken*.6);
  assert.equal(R.inside,0,'the camera stands inside a visible cloud');assert(R.far>.5&&R.step<.1,'a cloud pops: '+R.step);
  await page.close();
 };
 try{
  await Promise.all([game('pacific','/torpedo-carrier.html?scenery=ultra&graphics=high'),game('rhine','/remagen-mission.html?surprises=off&scenery=ultra&graphics=high&season=summer')]);
  fs.writeFileSync(path.join(root,'app/release/cumulus-browser.json'),JSON.stringify(report,null,1)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

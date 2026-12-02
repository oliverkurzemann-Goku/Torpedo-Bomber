/* Build 297: the Rhine scene root and the OSM tile contents no longer recompute their matrices every frame
   (scene.matrixAutoUpdate=false, OSM tile nodes frozen at load). Checks in the real game, after a low patrol flight:
   every object's world matrix equals the one computed from scratch (nothing frozen was moved without an update),
   and the rendered picture is bit-identical to the same frame with every matrix forced to update. Writes app/release/static-matrices-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Static matrices WebGL: skipped locally (no Chrome).');process.exit(0);}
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
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=static&scenery=ultra&graphics=high&surprises=off');
  await page.waitForFunction(()=>typeof state!=='undefined'&&state===ST.MENU&&realWorldReady,null,{polling:500});
  const R=await page.evaluate(async()=>{
   await ensureModel('p47');diffIdx=1;const i=MISSIONS.findIndex(m=>m.id==='patrol');selectedMission=i;showBrief(i);startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);state=ST.FLIGHT;
   let T=0;clock.getDelta=()=>{T+=1/30;clock.elapsedTime=T;return 1/30;};
   updateFlight=function(dt){const d=noseDir();d.y=0;d.normalize();P.pos.addScaledVector(d,P.spd*dt);};
   const x0=AF_X+2500,z0=AF_Z-1500;P.pos.set(x0,groundY(x0,z0)+90,z0);P.heading=1.2;
   // Build 297: every patrol contact kind on the map (their targets have no userData.x/z; this made the frame loop throw with NaN)
   for(const k of ['column','tanks','guns'])huntEvent(k);const contacts=hunt.vehicles.length;
   const tiles=[...osmMgr.tiles.values()].filter(Boolean);let osmNodes=0,osmFrozen=0;
   for(const t of tiles)t.group.traverse(o=>{osmNodes++;if(!o.matrixAutoUpdate)osmFrozen++;});
   // The flight only advances the world and the matrices (the same updateMatrixWorld three does in render);
   // drawing 1 800 frames in SwiftShader takes longer than the test limit. The comparison frames below are real.
   const realRender=renderer.render;renderer.render=function(sc){if(sc&&sc.isScene&&sc.autoUpdate!==false)sc.updateMatrixWorld();};
   for(let f=0;f<1800;f++){P.pos.y=groundY(P.pos.x,P.pos.z)+90;P.onGround=false;P.alive=true;P.hull=1e6;P.spd=115;P.pitch=0;P.roll=0;P.throttle=1;animate();}
   renderer.render=realRender;scene.updateMatrixWorld();
   // every world matrix from scratch
   const m=new THREE.Matrix4(),local=new THREE.Matrix4();let checked=0,worst=0,where='';
   scene.traverse(o=>{if(o===scene)return;local.compose(o.position,o.quaternion,o.scale);m.multiplyMatrices(o.parent.matrixWorld,local);
    checked++;for(let k=0;k<16;k++){const d=Math.abs(m.elements[k]-o.matrixWorld.elements[k])/(1+Math.abs(m.elements[k]));if(d>worst){worst=d;where=(o.name||o.type)+' < '+(o.parent.name||o.parent.type);}}});
   // same frame, frozen vs everything forced
   const snap=()=>{renderGraphics();return renderer.domElement.toDataURL('image/png');};
   const frozen=snap();scene.matrixAutoUpdate=true;scene.updateMatrixWorld(true);const forced=snap();scene.matrixAutoUpdate=false;const again=snap();
   return {scene:scene.matrixAutoUpdate,osmNodes,osmFrozen,checked,worst,where,same:frozen===forced,stable:frozen===again,nodes:checked,contacts,pos:[P.pos.x|0,P.pos.z|0]};
  });
  console.log(JSON.stringify(R));
  assert.ok(R.contacts>=4,'patrol contacts spawned for the flight ('+R.contacts+')');
  assert.equal(R.scene,false,'scene root is not recomputed every frame');
  assert.ok(R.osmNodes>4000&&R.osmFrozen===R.osmNodes,'OSM tile contents frozen at load '+R.osmFrozen+'/'+R.osmNodes);
  assert.ok(R.worst<1e-6,'every world matrix matches its object after a 60 s flight (worst '+R.worst+' at '+R.where+')');
  assert.ok(R.stable,'two renders of the same frame are identical');
  assert.ok(R.same,'frozen matrices render the same picture as matrices forced every frame');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(root,'app/release/static-matrices-browser.json'),JSON.stringify(R,null,1)+'\n');
  console.log('Static matrices WebGL: ok');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

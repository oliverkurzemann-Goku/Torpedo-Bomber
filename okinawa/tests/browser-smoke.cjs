/* Real-browser integration. GitHub's runner supplies Chrome; local runs may opt
 * in with GAME_TEST_CHROME=/path/to/chrome. Never substitute a mocked DOM/GPU. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const gameBuild=Number(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/Operations Board · BUILD (\d+)/)[1]);
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium','/opt/google/chrome/chrome'].find(p=>p&&fs.existsSync(p));
if(!executable){
 if(process.env.CI)throw Error('Browser smoke test requires Chrome (set GAME_TEST_CHROME).');
 console.log('Browser smoke: skipped locally (no installed Chrome); required in CI.');process.exit(0);
}
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.glb':'model/gltf-binary','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 // Serve exact installed CDN modules locally, including proxy-restricted QA.
 if(url.pathname.startsWith('/__deps/')){
  const dependency=cdn[url.pathname.split('/').pop()];if(!dependency){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(dependency).pipe(res);return;
 }
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.stat(file,(err,stat)=>{if(err||!stat.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  if(path.extname(file)==='.html'){res.end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
  fs.createReadStream(file).pipe(res);});
});
const deps=path.join(root,'node_modules');
const cdn={
 'three.min.js':path.join(deps,'three/build/three.min.js'),
 'FBXLoader.js':path.join(deps,'three/examples/js/loaders/FBXLoader.js'),
 'SkeletonUtils.js':path.join(deps,'three/examples/js/utils/SkeletonUtils.js'),
 'index.js':path.join(deps,'fflate/umd/index.js')
};
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const launch=()=>chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.env.GAME_TEST_SINGLE_PROCESS?['--single-process','--no-zygote','--in-process-gpu']:[])]});
 let browser=await launch(),used=false;
 try{
  for(const scenario of [
   {campaign:'remagen-mission.html'},
   {campaign:'torpedo-carrier.html',kind:'avenger',ordinal:0},
   {campaign:'torpedo-carrier.html',kind:'defend',ordinal:0},
   {campaign:'torpedo-carrier.html',kind:'sbd',ordinal:0},
   {campaign:'torpedo-carrier.html',kind:'sbd',ordinal:1},
   {campaign:'torpedo-carrier.html',kind:'defend',ordinal:1}
  ]){
   const {campaign}=scenario;
   // Single-process Chrome cannot safely reuse a closed isolated context.
   if(used&&process.env.GAME_TEST_SINGLE_PROCESS){await browser.close();browser=await launch();}used=true;
   console.log('Browser smoke: loading '+campaign+' '+(scenario.kind||'p47')+' '+(scenario.ordinal||0));
   const eu=campaign.startsWith('remagen'),context=await browser.newContext({viewport:{width:1024,height:768},deviceScaleFactor:1,hasTouch:true});
   await context.addInitScript(()=>{
    try{localStorage.setItem('spokenRadio','1');}catch(e){}
    // Let native assets and the menu initialize before the first expensive
    // scenery frame. Gameplay still runs the real animation loop below.
    const nativeRAF=requestAnimationFrame.bind(window),pending=[];let running=false;
    const schedule=callback=>nativeRAF(time=>{if(running)callback(time);else pending.push(callback);});
    window.requestAnimationFrame=callback=>running?schedule(callback):(pending.push(callback),-pending.length);
    window.__holdSmokeFrames=()=>{running=false;};
    window.__startSmokeFrames=()=>{if(running)return;running=true;for(const callback of pending.splice(0))schedule(callback);};
   });
   await context.route('https://**',async route=>{
    const file=cdn[new URL(route.request().url()).pathname.split('/').pop()];
    if(file)await route.fulfill({path:file,contentType:'application/javascript'});else await route.abort();
   });
   const page=await context.newPage(),errors=[],shaderErrors=[],modelRequests=[];
   // A continuously rendering software GPU can starve screenshot composition.
   // Hold simulation for the capture and resume the same state immediately after.
   const screenshot=page.screenshot.bind(page);
   page.screenshot=async options=>{
    const held=await page.evaluate(()=>{window.__holdSmokeFrames?.();if(typeof state==='undefined')return null;const previous=state;state=ST.PAUSED;return previous;});
    try{return await screenshot(options);}finally{await page.evaluate(previous=>{if(previous!==null)state=previous;window.__startSmokeFrames?.();},held);}
   };
   page.on('request',r=>{if(new URL(r.url()).pathname.endsWith('.glb'))modelRequests.push(decodeURIComponent(new URL(r.url()).pathname));});
   page.on('pageerror',e=>{errors.push(e.message);console.error('Browser error '+campaign+': '+e.stack);});page.setDefaultTimeout(120000);
   page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled/i.test(m.text()))shaderErrors.push(m.text());if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.error('Browser console '+campaign+': '+m.text());});
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+campaign,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof state!=='undefined'&&state===ST.MENU&&document.querySelector('#menu:not(.hidden)'),null,{polling:100});
   // Keep native WebGL and the full CSS viewport; lower CPU-only GPU fill cost
   // before its first frame, rather than after menu screenshot composition.
   async function reduceSceneryCost(){await page.evaluate(()=>{
    renderer.setPixelRatio(.25);renderer.shadowMap.enabled=false;
    // Static instancing has separate geometry and visual regressions.
    scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false;});
    if(!renderer.__smokeReduced){
     const nativeRender=renderer.render.bind(renderer);renderer.__smokeReduced=true;
     renderer.render=(world,view)=>{
      // The normal scenery LOD update can restore visibility each frame.
      // Studio proof scenes and explicitly paused native captures retain it.
      if(world===scene&&state!==ST.PAUSED)world.traverse(o=>{if(o.isInstancedMesh)o.visible=false;});
      return nativeRender(world,view);
     };
    }
   });}
   await reduceSceneryCost();await page.evaluate(()=>window.__startSmokeFrames());
   assert.equal(await page.locator('#spokenRadio').isChecked(),false,'spoken radio stays muted after upgrading a legacy preference');
   if(eu||scenario.kind==='defend'&&scenario.ordinal===0){
    // Real CSS geometry, including a reduced landscape content area.
    // Chrome tablet viewports are not physical iPad/Safari hardware.
    const out=path.join(root,'test-visuals');fs.mkdirSync(out,{recursive:true});
    for(const size of [{width:1024,height:600},{width:1180,height:680},{width:1366,height:768}]){
     await page.setViewportSize(size);
     const layout=await page.evaluate(()=>{
      const menu=document.getElementById('menu');menu.scrollTop=0;
      const buttons=[...document.querySelectorAll('#missionSel .chip,#startBtn,#selBtn,.difficulty .chip,#flightHints')];
      return {count:document.querySelectorAll('#missionSel .chip').length,expected:MISSIONS.length,
        overflow:menu.scrollHeight-menu.clientHeight,rects:buttons.map(b=>{const r=b.getBoundingClientRect();return {id:b.id||b.textContent,x:r.x,y:r.y,w:r.width,h:r.height}})};
     });
     if(size.height===600)await page.screenshot({path:path.join(out,(eu?'europe':'pacific')+'-menu-landscape.png')});
     assert.equal(layout.count,layout.expected,'every mission appears on the board');
     assert(layout.overflow<=1,campaign+' '+JSON.stringify(size)+' default menu overflow '+layout.overflow);
     for(const r of layout.rects)assert(r.x>=0&&r.y>=0&&r.x+r.w<=size.width+1&&r.y+r.h<=size.height+1,JSON.stringify(r)+' fits landscape');
     const change=layout.rects.find(r=>r.id==='selBtn');assert(change.w>=184&&change.h>=50,'Change Game has a large touch target');
     assert(layout.rects.filter(r=>r.id!=='flightHints').every(r=>r.h>=44),'mission and difficulty buttons have touch-sized targets');
    }
    await page.locator('#missionSel .chip').last().focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#missionSel .chip').last().getAttribute('aria-pressed'),'true','keyboard selection announces state');
    assert(await page.evaluate(()=>state===ST.MENU),'Enter on a mission selects it without launching');
    // Build 296: the controls and landing guide moved into the How to Play dialog
    await page.locator('#howToPlayBtn').click();assert(await page.locator('#menuLandingSpeed').isVisible());
    await page.locator('#howToPlay .helpGo').click();
    await page.setViewportSize({width:1024,height:768});
    console.log('Browser '+campaign+': every mission, difficulty, launch and large Change Game fit 1024×600, 1180×680 and 1366×768');
    if(!eu){
     for(const size of [{width:1024,height:600},{width:1180,height:680},{width:1366,height:768},{width:1366,height:900}]){
      await page.setViewportSize(size);
      const boxes=await page.evaluate(()=>{
       document.getElementById('torpRun').classList.add('show');
       const tip=document.getElementById('flash');tip.textContent='FLIGHT TIP: RECOVERY — GEAR AND FLAPS DOWN; FOLLOW THE LANDING SIGNAL.';tip.classList.add('show','tip');
       const radio=document.getElementById('radio');radio.textContent='CONTROL — BOMBERS 1.5 KM · ALT 800 FT MSL · INTERCEPT 304° · DESCEND 200 FT';radio.classList.add('show');
       // Include every flight control, including the Dauntless-only brake.
       const ids=['instLeft','instRight','obj','gearBtn','flapBtn','diveBtn','hookBtn','aeroBtn','stick','throttle','dropBtn','fireBtn','steerBtn','lookUp','lookDn','mmap','pauseBtn','torpRun','flash','radio','bailBtn'];
       return ids.map(id=>{const e=document.getElementById(id),old=e.style.display;
        if(['diveBtn','lookUp','lookDn','bailBtn'].includes(id))e.style.display='flex';
        const r=e.getBoundingClientRect();e.style.display=old;return {id,x:r.x,y:r.y,w:r.width,h:r.height};});
      });
      for(const a of boxes){
       assert(a.w>0&&a.h>0&&a.x>=0&&a.y>=0&&a.x+a.w<=size.width+1&&a.y+a.h<=size.height+1,a.id+' visible inside '+JSON.stringify(size));
       for(const b of boxes)if(a.id<b.id)assert(a.x+a.w<=b.x+1||b.x+b.w<=a.x+1||a.y+a.h<=b.y+1||b.y+b.h<=a.y+1,
        a.id+' overlaps '+b.id+' at '+JSON.stringify(size)+' '+JSON.stringify([a,b]));
      }
     }
     await page.evaluate(()=>{document.getElementById('torpRun').classList.remove('show');document.getElementById('flash').classList.remove('show','tip');document.getElementById('radio').classList.remove('show');});
     await page.setViewportSize({width:1024,height:768});
     console.log('Browser flight HUD: torpedo run, flight controls, recovery tip, radio, bailout, joystick, guns, minimap and status panels do not overlap at four landscape sizes.');
     const board=await context.newPage();await board.setViewportSize({width:1024,height:600});
     await board.goto('http://127.0.0.1:'+server.address().port+'/index.html');
     await board.evaluate(()=>{document.querySelectorAll('.progress').forEach(p=>p.textContent='Campaign complete');});
     const boardState=await board.evaluate(()=>({overflow:document.documentElement.scrollHeight-innerHeight,
       images:[...document.querySelectorAll('.board img')].map(i=>i.complete&&i.naturalWidth>1000),
       bottom:document.querySelector('.board').getBoundingClientRect().bottom}));
     assert(boardState.images.every(Boolean),'both generated campaign assets decode');
     await board.screenshot({path:path.join(out,'campaign-board-landscape.png')});await board.close();
     assert(boardState.overflow<=1&&boardState.bottom<=600,'campaign board fits reduced iPad landscape, even with saved progress: '+JSON.stringify(boardState));
    }
   }
   await reduceSceneryCost();
   await page.locator('#flightHints').uncheck();
   assert.equal(await page.evaluate(()=>GameRuntime.storage.getItem('flightHints')),'0');
   await page.locator('#flightHints').check();
   if(eu){
    await page.locator('#missionSel .chip').nth(2).click();await page.locator('#startBtn').click();await page.locator('#brGo').click();
    await page.waitForFunction(()=>state===ST.FLIGHT&&P.tankAttached&&!!dropTank);
    // Gameplay checks begin after the skippable departure shot. The dedicated
    // departure test covers the complete camera motion and frozen simulation.
    await page.locator('#skipLaunchPreview').click();
    assert(await page.evaluate(()=>!launchIntro),'actual skip button hands over flight controls');
    await page.evaluate(()=>{P.onGround=false;P.pos.y=groundY(P.pos.x,P.pos.z)+500;P.spd=110;planeGroup.position.copy(P.pos);planeGroup.updateMatrixWorld(true);syncTankButton();});
    assert(await page.locator('#tankBtn').isVisible(),'combat tank has a touch control');
    const tankRect=await page.locator('#tankBtn').boundingBox();assert(tankRect.x>=0&&tankRect.y+tankRect.height<=768,'tank lever fits landscape');
    await page.locator('#pauseBtn').click();
    const out=path.join(root,'test-visuals');fs.mkdirSync(out,{recursive:true});
    const tankPng=await page.evaluate(()=>{
     const studio=new THREE.Scene();studio.background=new THREE.Color(0xa4bbcc);studio.add(new THREE.HemisphereLight(0xffffff,0x544532,1.2));
     const sun=new THREE.DirectionalLight(0xffefcf,.9);sun.position.set(4,9,-7);studio.add(sun);
     const frame=planeGroup.clone(true);frame.position.set(0,0,0);studio.add(frame);
     const cam=new THREE.PerspectiveCamera(40,1024/768,.1,100);cam.position.set(12,-3,17);cam.lookAt(0,-.5,0);
     renderer.setPixelRatio(1);renderer.render(studio,cam);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);return png;
    });
    fs.writeFileSync(path.join(out,'p47-external-tank.png'),Buffer.from(tankPng.split(',')[1],'base64'));
    const villagePng=await page.evaluate(()=>{
     const studio=new THREE.Scene();studio.background=new THREE.Color(0xb8c8cf);studio.add(new THREE.HemisphereLight(0xf8f2df,0x5a6043,1.2));
     const sun=new THREE.DirectionalLight(0xffefd2,1);sun.position.set(-50,100,60);studio.add(sun);
     const ground=new THREE.Mesh(new THREE.PlaneGeometry(230,180),new THREE.MeshLambertMaterial({color:0x71815b}));ground.rotation.x=-Math.PI/2;studio.add(ground);
     const mgr=new OSMManager(studio,1000,{getRenderedHeight:()=>0}),g=new THREE.Group();studio.add(g);
     mgr._buildBuildings(g,Array.from({length:16},(_,i)=>({x:(i%4)*25-40,z:Math.floor(i/4)*28-40,w:12+i%3*3,d:10+i%4*2,rotY:(i%3-1)*.12})),0,0);
     for(const [i,geo] of [mgr.coniferGeo,mgr.deciduousGeo,mgr.poplarGeo,mgr.willowGeo].entries()){
      const crown=new THREE.Mesh(geo,[mgr.coniferMat,mgr.deciduousMat,mgr.poplarMat,mgr.willowMat][i]);crown.position.set(-60+i*30,6,64);studio.add(crown);
      const trunk=new THREE.Mesh(mgr.trunkGeo,mgr.trunkMat);trunk.position.set(-60+i*30,2.5,64);studio.add(trunk);
     }
     const cam=new THREE.PerspectiveCamera(45,1024/768,.1,500);cam.position.set(105,55,145);cam.lookAt(0,4,5);
     renderer.setPixelRatio(1);renderer.render(studio,cam);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     const geometries=new Set(),materials=new Set();studio.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
     for(const g of geometries)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}return png;
    });
    fs.writeFileSync(path.join(out,'rhine-village-variants.png'),Buffer.from(villagePng.split(',')[1],'base64'));
    const landscape=await page.evaluate(()=>{
     const studio=new THREE.Scene();studio.background=new THREE.Color(0xb8c8cf);
     for(const light of scene.children.filter(o=>o.isLight))studio.add(light.clone());
     if(scene.fog)studio.fog=scene.fog.clone();
     let patches=0,buckets=0;
     for(const key of ['3,3','3,4']){
      const tile=terrain.tiles.get(key),ground=new THREE.Mesh(tile.mesh.geometry,tile.mesh.material);ground.position.copy(tile.mesh.position);studio.add(ground);
      const content=osmMgr.tiles.get(key);
      for(const source of content.group.children){const mesh=source.clone();mesh.visible=true;studio.add(mesh);}
      for(const source of content.farGroup.children.filter(m=>m.name.startsWith('osmForest'))){
       const mesh=source.clone();mesh.visible=true;mesh.frustumCulled=false;studio.add(mesh);patches+=mesh.count;buckets++;
      }
     }
     const cam=new THREE.PerspectiveCamera(50,1024/768,1,13000),y=groundY(14000,14300);
     renderer.setPixelRatio(1);cam.position.set(13700,y+1350,11200);cam.lookAt(14000,y,14700);
     renderer.render(studio,cam);const overview=renderer.domElement.toDataURL('image/png');
     const content=osmMgr.tiles.get('3,3'),crowns=content.farGroup.children.find(m=>m.name==='osmForestDeciduous');
     const matrix=new THREE.Matrix4(),points=[];for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,matrix);points.push(new THREE.Vector3().setFromMatrixPosition(matrix));}
     let index=0,best=-1;for(let i=0;i<points.length;i+=Math.max(1,Math.floor(points.length/180))){
      const count=points.filter(p=>p.distanceTo(points[i])<100).length;if(count>best){best=count;index=i;}
     }
     const p=points[index];cam.position.copy(p).add(new THREE.Vector3(40,52,-120));cam.lookAt(p.clone().add(new THREE.Vector3(0,12,90)));
     renderer.render(studio,cam);const close=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     return {overview,close,patches,buckets};
    });
    // Since Build 277 the trees are one InstancedMesh per 1-km cell and kind (at most 7 kinds per cell, 16 cells per 4-km tile, two tiles here).
    assert(landscape.patches>100&&landscape.buckets<=2*16*7,'mapped woodland stays in bounded instanced buckets '+landscape.patches+' '+landscape.buckets);
    for(const [name,png] of [['rhine-fields-and-woods',landscape.overview],['rhine-forest-close',landscape.close]])
     fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'));
    const service=await page.evaluate(()=>{
     const activity=alliedActivity;activity.setAircraft(modelTpl.p47,'p47');
     activity.time=15;activity.update(0,ALLIED_AF_X,ALLIED_AF_Z);
     const cartBefore=activity.trolley.position.clone(),payloadBefore=activity.payload.position.clone();
     const before=activity.people.arms.instanceMatrix.array.slice();activity.update(2,ALLIED_AF_X,ALLIED_AF_Z);
     const animated=before.some((v,i)=>v!==activity.people.arms.instanceMatrix.array[i]);
     const studio=new THREE.Scene();studio.background=new THREE.Color(0xb8c8cf);
     for(const light of scene.children.filter(o=>o.isLight))studio.add(light.clone());
     if(scene.fog)studio.fog=scene.fog.clone();
     const terrainTile=terrain.tiles.get('0,4'),ground=new THREE.Mesh(terrainTile.mesh.geometry,terrainTile.mesh.material);
     ground.position.copy(terrainTile.mesh.position);studio.add(ground);
     // Terrain userData contains the owning tile, which references its mesh.
     // Build the visual fixture from live buffers rather than cloning that cycle.
     const field=new THREE.Group();for(const source of airfieldDetails.group.children){
      const mesh=new THREE.Mesh(source.geometry,source.material);mesh.position.copy(source.position);
      mesh.quaternion.copy(source.quaternion);mesh.scale.copy(source.scale);field.add(mesh);
     }
     // Reuse the live activity for each phase, including the shared GLB rig.
     const previousParent=activity.group.parent,crew=activity.group;crew.visible=true;studio.add(field,crew);
     const crewVisibility=[];crew.traverse(o=>{if(o.isInstancedMesh){crewVisibility.push([o,o.visible]);o.visible=true;}});
     const cam=new THREE.PerspectiveCamera(50,1024/768,.5,5500),y=groundY(ALLIED_AF_X-310,ALLIED_AF_Z-70);
     renderer.setPixelRatio(1);
     cam.position.set(ALLIED_AF_X-291,y+9,ALLIED_AF_Z-26);cam.lookAt(ALLIED_AF_X-318,y+2,ALLIED_AF_Z-77);
     renderer.render(studio,cam);const close=renderer.domElement.toDataURL('image/png');
     const cartMoved=activity.trolley.position.distanceTo(cartBefore)>1&&activity.payload.position.distanceTo(payloadBefore)>1;
     activity.time=29;activity.update(0,ALLIED_AF_X,ALLIED_AF_Z);
     cam.position.set(ALLIED_AF_X-299,y+4,ALLIED_AF_Z-63);cam.lookAt(ALLIED_AF_X-315,y+2,ALLIED_AF_Z-82);
     renderer.render(studio,cam);const lifting=renderer.domElement.toDataURL('image/png');
     const liftingActive=activity.loading.progress>.3&&activity.loading.progress<.7;
     activity.time=36;activity.update(0,ALLIED_AF_X,ALLIED_AF_Z);
     renderer.render(studio,cam);const mounted=renderer.domElement.toDataURL('image/png');
     const mountedActive=activity.loading.mounted&&activity.payload.visible;
     cam.position.set(ALLIED_AF_X-212,y+46,ALLIED_AF_Z+45);cam.lookAt(ALLIED_AF_X-295,y+1,ALLIED_AF_Z-90);
     renderer.render(studio,cam);const overview=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     previousParent.add(crew);for(const [mesh,visible] of crewVisibility)mesh.visible=visible;
     return {close,overview,lifting,mounted,cartMoved,liftingActive,mountedActive,animated,crew:activity.crew.length,parked:activity.parked.length,
       originalModel:activity.parked[0].children[0].children.some(o=>o.isMesh||o.children.length),
       hasLandcover:!!terrainTile.landcoverTexture};
    });
    assert(service.cartMoved&&service.liftingActive&&service.mountedActive&&service.animated&&service.crew===12&&service.parked===2&&service.originalModel&&service.hasLandcover,
      'visible field uses moving crew, loaded aircraft and terrain land cover');
    fs.writeFileSync(path.join(out,'airfield-loading-crew.png'),Buffer.from(service.close.split(',')[1],'base64'));
    fs.writeFileSync(path.join(out,'airfield-service-overview.png'),Buffer.from(service.overview.split(',')[1],'base64'));
    fs.writeFileSync(path.join(out,'airfield-bomb-lift.png'),Buffer.from(service.lifting.split(',')[1],'base64'));
    fs.writeFileSync(path.join(out,'airfield-loaded-wing.png'),Buffer.from(service.mounted.split(',')[1],'base64'));
    const street=await page.evaluate(()=>{
     const candidates=livingWorld.entities.filter(e=>e.meta.ambient),entity=candidates[0];
     const point=livingWorld._sampleEntity(entity),y=groundY(point.x,point.z);
     livingWorld.update(0,point.x,point.z);
     const oldVisible=planeGroup.visible;planeGroup.visible=false;
     const visibility=[],tile=osmMgr.tiles.get(Math.floor(point.x/4000)+','+Math.floor(point.z/4000));
     if(tile?.farGroup)tile.farGroup.traverse(o=>{if(o.isInstancedMesh&&o.name.startsWith('osmBuilding')){visibility.push([o,o.visible]);o.visible=true;}});
     const cam=new THREE.PerspectiveCamera(48,1024/768,1,8500);
     cam.position.set(point.x+130,y+100,point.z-210);cam.lookAt(point.x,y,point.z+80);
     renderer.setPixelRatio(1);renderer.render(scene,cam);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     planeGroup.visible=oldVisible;for(const [mesh,visible] of visibility)mesh.visible=visible;
     return {png,count:candidates.length,routes:livingWorld.routes.ambient.length,visible:candidates.filter(e=>e.model.visible).length};
    });
    assert(street.count===24&&street.routes===8&&street.visible>0&&street.visible<=12,'actual mapped road traffic is present within its draw budget');
    fs.writeFileSync(path.join(out,'rhine-road-traffic.png'),Buffer.from(street.png.split(',')[1],'base64'));
    assert.deepEqual(shaderErrors,[],'r128 compiles facade instancing and crown shaders');
    await page.locator('#pmResume').click();
    const internal=await page.evaluate(()=>P.fuel);await page.locator('#tankBtn').click();
    assert(await page.evaluate(()=>!P.tankAttached&&!dropTank&&!!fallingTank&&P.tankFuel===0),'actual touch lever detaches and drops the model');
    assert(Math.abs(await page.evaluate(()=>P.fuel)-internal)<1,'jettison preserves internal fuel');
    await page.keyboard.press('t');assert(await page.evaluate(()=>!P.tankAttached),'repeated jettison does not restore the tank');
    await page.evaluate(()=>{updateDropTank(11);});assert(await page.evaluate(()=>!fallingTank),'falling tank cleanup releases geometry');
    console.log('Browser Thunderbolt: original P-47 tank, touch jettison, preserved internal fuel, disposal and facade/crown WebGL rendering pass');
   }
   else{
    assert.equal(modelRequests.length,0,'menu must not eagerly decode every GLB');
    const selected=await page.evaluate(s=>s.kind==='avenger'?2:MISSIONS.map((m,i)=>m[s.kind]&&!m.ijn?i:-1).filter(i=>i>=0)[s.ordinal],scenario);
    await page.locator('#missionSel .chip').nth(selected).click();await page.locator('#startBtn').click();
    await page.locator('#launchBtn').waitFor({state:'visible'});await reduceSceneryCost();await page.locator('#launchBtn').click();
    await page.locator('#skipCarrierPreview').waitFor({state:'visible'});
    await page.waitForFunction(()=>carrierAircraftReady());await page.locator('#skipCarrierPreview').click();
   }
   if(!eu){
    // Run the longer rolling departure at a fixed simulation rate on software
    // WebGL. The dedicated departure test measures time and all tyre contacts.
    await page.evaluate(()=>{P.throttle=1;setThrottleUI(1);window.__holdSmokeFrames?.();clock.getDelta=()=>.05;const draw=GameRuntime.render;GameRuntime.render=()=>true;
      try{for(let i=0;i<260&&state===ST.LAUNCH&&!runtimeFault;i++)animateFrame();}finally{GameRuntime.render=draw;window.__startSmokeFrames?.();}});
    await page.waitForFunction(()=>state===ST.FLIGHT||state===ST.PAUSED||runtimeFault);
    assert(await page.evaluate(()=>state===ST.FLIGHT&&!runtimeFault),'launch must enter flight before the duration test');
    // Exercise the live update/render path well beyond the reported six-second
    // freeze, including hints, join-up, attack AI, gear and SBD dive brakes.
    // A fixed 20-Hz clock is deliberate on CPU WebGL; this is not an FPS test.
    await page.evaluate(()=>{clock.getDelta=()=>.05;P.pos.y=300;P.spd=80;P.gearTgt=0;});
    const label=await page.evaluate(()=>MISSIONS[mission].sub);
    const ammo=await page.evaluate(()=>P.ammo);
    const fire=await page.locator('#fireBtn').boundingBox();
    await page.mouse.move(fire.x+fire.width/2,fire.y+fire.height/2);await page.mouse.down();
    // Drive the actual frame routine with the held real button. Sample GPU
    // drawing every eighth tick: software Chrome's compositor can take minutes
    // to schedule 300 RAFs. All simulation/cleanup ticks still run in order;
    // this remains a controls/model lifecycle test, never an iPad FPS claim.
    await page.evaluate(()=>{
     const render=GameRuntime.render;let tick=0;
     try{
      GameRuntime.render=(...args)=>(++tick%8===1?render(...args):true);
      for(let i=0;i<340&&pacificOps.elapsed<15&&state===ST.FLIGHT;i++)animateFrame();
     }finally{GameRuntime.render=render;}
    });
    await page.mouse.up();
    assert(await page.evaluate(()=>state===ST.FLIGHT&&P.alive&&!runtimeFault&&pacificOps.elapsed>=15),label+' must keep flying past 15 simulated seconds');
    assert(await page.evaluate(a=>P.ammo<a-100,ammo),'actual fire button must produce sustained gunfire');
    assert(await page.evaluate(()=>isDefend()?!!playerZero?.userData.fromTemplate:isSBD()?!!playerSBD?.userData.fromTemplate:!!gltfRoot?.visible),'selected original aircraft must be attached');
    if(scenario.kind==='sbd'){
     assert.equal(await page.evaluate(()=>wingmen.length),2,'Dauntless join-up completes');
     await page.evaluate(()=>{P.diveBrake=true;});
     await page.waitForFunction(()=>{const b=SBDRig.isNative(playerSBD)?playerSBD.getObjectByName('BrakeUpperLeft'):null;return b?b.visible&&b.quaternion.angleTo(new THREE.Quaternion().fromArray(b.userData.restQuaternion))>.2:sbdDiveFlapL?.visible&&sbdDiveFlapL.getObjectByName('sbdDiveUpper').rotation.x>.2;});
     assert(!modelRequests.some(p=>p.includes('avenger')),'SBD sortie must not load unused Avenger');
    }else if(scenario.kind==='defend'){
     assert(!modelRequests.some(p=>p.includes('dauntless')||p.includes('midway')||p.includes('enterprise')||p.includes('merchant')),'Zero defence loads no unused US deck, SBD or merchant');
    }
    const expectedShips=await page.evaluate(()=>{
     const m=MISSIONS[mission],defs=[...(m.targets||[]),...(m.reinforcement?.targets||[]),...(m.support||[])];
     return [...new Set(defs.filter(d=>d.type!=='cruiser').map(d=>'/assets/ships/'+NavalAssets.specs[NavalAssets.key(d)].file+'.glb'))];
    });
    assert(!modelRequests.some(p=>p.includes('merchant')),'removed merchant placeholder must never load');
    for(const ship of expectedShips)assert.equal(modelRequests.filter(p=>p===ship).length,1,'each selected original ship decodes once: '+ship);
    // Build 240: the two carriers live in assets/ships too; the deck ship of the sortie (Enterprise, or Kaga in the defence sorties) is not a target ship.
    const deckShip=scenario.kind==='defend'?'/assets/ships/kaga-v2.glb':'/assets/ships/enterprise-cv6-v2.glb';
    assert(modelRequests.includes(deckShip),'the sortie loads its own carrier: '+deckShip);
    assert.deepEqual([...new Set(modelRequests.filter(p=>p.startsWith('/assets/ships/')&&!/\/(enterprise-cv6-v2|kaga-v2|deck-aircraft|deck-equipment)\.glb$/.test(p)))].sort(),expectedShips.sort(),'only ships used by the selected mission load');
    if(scenario.ordinal===0){
     const shots=await page.evaluate(()=>{
      if(!isDefend()&&!isSBD()){const oldHull=P.hull,before=tracers.length;for(let i=0;i<600;i++)updateCarrierDefense(1/60);
       if(tracers.length!==before||P.hull!==oldHull)throw Error('Home carrier fired at its Avenger');}
      P.pos.set(carrierX+BOW_X+160,DECK_Y+90,0);P.heading=Math.PI/2;P.pitch=.01;P.roll=0;P.spd=65;
      updatePlaneMesh(0);updateCamera(1);firing=true;gunCool=0;
      for(const b of bullets)GameRuntime.release(b.mesh);bullets=[];
      for(let i=0;i<20;i++){updateGuns(1/60);if(combatFX)combatFX.update(1/60);}firing=false;
      renderer.setPixelRatio(1);CombatFX.updateRounds(bullets,camera,renderer);
      const lit=bullets.filter(b=>b.mesh.userData.litTracer);
      const gl=renderer.getContext(),w=renderer.domElement.width,h=renderer.domElement.height;
      const off=new Uint8Array(w*h*4),on=new Uint8Array(w*h*4);
      for(const b of bullets)b.mesh.visible=false;renderer.render(scene,camera);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,off);
      for(const b of lit)b.mesh.visible=true;renderer.render(scene,camera);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,on);
      let changed=0;for(let i=0;i<on.length;i+=4)if(Math.max(Math.abs(on[i]-off[i]),Math.abs(on[i+1]-off[i+1]),Math.abs(on[i+2]-off[i+2]))>35)changed++;
      const sidePixels=[];
      for(const side of [-1,1]){
       for(const b of bullets)b.mesh.visible=b.mesh.userData.litTracer&&b.mesh.userData.roundSide===side;
       renderer.render(scene,camera);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,on);
       let pixels=0;for(let i=0;i<on.length;i+=4)if(Math.max(Math.abs(on[i]-off[i]),Math.abs(on[i+1]-off[i+1]),Math.abs(on[i+2]-off[i+2]))>35)pixels++;sidePixels.push(pixels);
      }
      for(const b of bullets)b.mesh.visible=true;renderer.render(scene,camera);
      const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
      return {lit:lit.length,changed,sidePixels,png};
     });
     // the SBD's two cowl guns sit centimetres apart: at ~300 m their tracers share pixels (measured 3), each side still shows
     assert(shots.lit>=2&&shots.changed>=(scenario.kind==='sbd'?2:4)&&shots.sidePixels.every(n=>n>=1),'actual '+scenario.kind+' chase-camera tracers must be visible from both muzzles: '+JSON.stringify({lit:shots.lit,changed:shots.changed,sidePixels:shots.sidePixels}));
     fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals',(scenario.kind==='defend'?'zero':scenario.kind==='sbd'?'dauntless':'avenger')+'-chase-gunfire.png'),Buffer.from(shots.png.split(',')[1],'base64'));
     console.log('Browser '+scenario.kind+': real forward gunfire, '+shots.changed+' visible tracer pixels, left/right '+shots.sidePixels.join('/'));
    }
    console.log('Browser Pacific '+label+': 15 simulated seconds with sustained fire, original aircraft and live AI; requests '+modelRequests.join(', '));
    if(scenario.ordinal===0){
     const out=path.join(root,'test-visuals');fs.mkdirSync(out,{recursive:true});
     const png=await page.evaluate(()=>{
      const studio=new THREE.Scene();studio.background=new THREE.Color(0x8faec0);
      studio.add(new THREE.HemisphereLight(0xe8f3ff,0x524b39,1.2));
      const sun=new THREE.DirectionalLight(0xffecd4,.9);sun.position.set(5,12,-10);studio.add(sun);
      const frame=(isDefend()?playerZero:isSBD()?playerSBD:gltfRoot).clone(true);studio.add(frame);frame.rotation.z=.9;
      const fx=CombatFX.create(studio);fx.muzzle(frame,pacificGunMuzzles(),false,new THREE.Vector3(0,0,-1));
      const bomb=Ordnance.create('bomb'),torp=Ordnance.create('torpedo');
      bomb.rotation.y=torp.rotation.y=Math.PI;bomb.position.set(-3,-3,-1);torp.position.set(2,-3,-1);studio.add(bomb,torp);
      const cam=new THREE.PerspectiveCamera(42,1024/768,.1,100);cam.position.set(12,6,-18);cam.lookAt(0,-.5,0);
      renderer.setPixelRatio(1);renderer.render(studio,cam);
      const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);fx.clear();return png;
     });
     fs.writeFileSync(path.join(out,scenario.kind+'-banked-guns-ordnance.png'),Buffer.from(png.split(',')[1],'base64'));
    }
    if(scenario.kind==='defend'&&scenario.ordinal===0){
     // Exercise the actual gear lever, then render the selected GLB in both states.
     await page.evaluate(()=>{P.gear=0;P.gearTgt=0;updatePlaneMesh(0);resetControlUI();});
     const out=path.join(root,'test-visuals');
     for(const down of [true,false]){
      await page.locator('#gearBtn').click();
      await page.waitForFunction(down=>playerZero.getObjectByName('zeroGear').visible===down,down);
      const png=await page.evaluate(()=>{
       const studio=new THREE.Scene();studio.background=new THREE.Color(0x8faec0);
       studio.add(new THREE.HemisphereLight(0xe8f3ff,0x524b39,1.3));
       const sun=new THREE.DirectionalLight(0xffecd4,.9);sun.position.set(5,12,-10);studio.add(sun);
       const frame=playerZero.clone(true);studio.add(frame);
       const cam=new THREE.PerspectiveCamera(38,1024/768,.1,100);cam.position.set(13,-2,-16);cam.lookAt(0,-.3,0);
       renderer.setPixelRatio(1);renderer.render(studio,cam);
       const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);return png;
      });
      fs.writeFileSync(path.join(out,'zero-gear-'+(down?'down':'up')+'.png'),Buffer.from(png.split(',')[1],'base64'));
     }
     console.log('Browser Zero: real gear lever extends and retracts fitted main legs and short tailwheel; down/up GLB renders saved');
    }

   }
   try{await page.waitForFunction(()=>state===ST.FLIGHT||state===ST.PAUSED||state===ST.RESULT);
   assert(await page.evaluate(()=>state===ST.FLIGHT),'launch must enter flight');
   }catch(e){
    console.error('Launch diagnostic '+campaign,await page.evaluate(()=>({state,hidden:document.hidden,graphicsLost:runtimeSession?.graphicsLost,
      reason:document.getElementById('pauseReason').textContent,timer:typeof launchTimer==='undefined'?null:launchTimer,
      frame:renderer.info.render.frame,alive:P.alive,hull:P.hull,model:typeof planeModelLoaded==='undefined'?null:planeModelLoaded})),errors);throw e;
   }
   // Guidance is supplementary: the existing live-target arrow stays untouched.
   const guidance=await page.evaluate(()=>{
    interceptRadio.reset();radioQ=[];radioT=0;
    const oldSpeed=P.spd,oldGround=P.onGround;P.spd=Math.max(140,P.spd);P.onGround=false;
    const before=P.pos.toArray();updateInterceptRadio(8);
    const message=radioQ[0]||null;if(message)updateRadio(.01);P.spd=oldSpeed;P.onGround=oldGround;
    return {message,duration:radioT,before,after:P.pos.toArray()};
   });
   if(!eu&&(scenario.kind==='defend'||guidance.message)){
    assert.match(guidance.message,/CONTROL — (BOMBERS|BANDIT).*ALT \d+ FT MSL.*(INTERCEPT|CONTACT) \d{3}°/);
    assert.equal(guidance.duration,7,'guidance stays readable for seven seconds');
    const radioBox=await page.locator('#radio').boundingBox();
    assert(radioBox.x>=0&&radioBox.x+radioBox.width<=1024&&radioBox.height<90,'radio report fits the iPad layout');
    console.log('Browser radio '+scenario.kind+': '+guidance.message);
   }
   assert.deepEqual(guidance.after,guidance.before,'radio guidance never flies the aircraft');
   // Real pointer events use the same gentle range in both campaigns, with a quiet centre.
   const flightStick=await page.locator('#stick').boundingBox();
   await page.mouse.move(flightStick.x+flightStick.width*.75,flightStick.y+flightStick.height*.5);await page.mouse.down();
   const partial=await page.evaluate(()=>inputRoll);
   assert(partial<-.2&&partial>-.4,'half stick travel must not become full roll');
   await page.mouse.move(flightStick.x+flightStick.width*.52,flightStick.y+flightStick.height*.51);
   assert.equal(await page.evaluate(()=>inputRoll),0,'small touch jitter is neutral');
   await page.mouse.up();assert.equal(await page.evaluate(()=>inputRoll),0,'actual pointer release clears roll');
   // Actual user keyboard events: release must clear a keyboard-owned command.
   await page.keyboard.down('ArrowLeft');await page.waitForTimeout(150);await page.keyboard.up('ArrowLeft');
   await page.waitForFunction(()=>inputRoll===0,{},{timeout:5000});
   assert.equal(await page.evaluate(()=>inputRoll),0,'keyboard release clears roll');
   await page.keyboard.down('ArrowRight');await page.keyboard.down('f');
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   const paused=await page.evaluate(()=>({paused:state===ST.PAUSED,roll:inputRoll,pitch:inputPitch,firing,frame:renderer.info.render.frame,pos:P.pos.toArray()}));
   assert(paused.paused);assert.deepEqual([paused.roll,paused.pitch,paused.firing],[0,0,false]);
   await page.waitForTimeout(250);
   assert.deepEqual(await page.evaluate(()=>P.pos.toArray()),paused.pos,'paused sortie cannot move');
   assert.equal(await page.evaluate(()=>renderer.info.render.frame),paused.frame,'pause does not redraw the GPU');
   assert.match(await page.locator('#pauseReason').innerText(),/inactive/i);
   assert.match(await page.locator('#pauseOrders').innerText(),/FUEL/);
   await page.keyboard.up('ArrowRight');await page.keyboard.up('f');
   await page.locator(eu?'#pmResume':'#resumeBtn').click();
   assert(await page.evaluate(()=>state===ST.FLIGHT));
   // A real context loss, not an imitation event: Three rebuilds its own GPU state.
   const canLose=await page.evaluate(()=>{window.__gpuLoss=renderer.getContext().getExtension('WEBGL_lose_context');if(!window.__gpuLoss)return false;window.__gpuLoss.loseContext();return true;});
   assert(canLose,'Chrome exposes the WebGL context-loss test extension');
   await page.locator('#graphicsRecovery').waitFor({state:'visible'});
   await page.keyboard.press('p');assert(await page.evaluate(()=>state===ST.PAUSED&&runtimeSession.graphicsLost));
   await page.waitForTimeout(300);await page.evaluate(()=>window.__gpuLoss.restoreContext());
   await page.waitForFunction(()=>!runtimeSession.graphicsLost);
   assert(await page.evaluate(()=>state===ST.PAUSED),'restoration does not restart the sortie silently');
   await page.locator(eu?'#pmResume':'#resumeBtn').click();
   // The compact tip really fits the iPad viewport and does not cover input controls.
   await page.evaluate(()=>flash('FLIGHT TIP: RECOVERY — GEAR AND FLAPS DOWN; FOLLOW THE LANDING SIGNAL.',3600));
   const tip=await page.locator('#flash').boundingBox();assert(tip.x>=0&&tip.x+tip.width<=1024&&tip.height<130);
   await page.locator('#pauseBtn').click();
   const memory=await page.evaluate(()=>{
    renderer.render(scene,camera);const before=renderer.info.memory.geometries;
    for(let i=0;i<12;i++){spawnDebris(P.pos.x,P.pos.y+200,P.pos.z,12);renderer.render(scene,camera);updateDebris(10);
      if(typeof updateSplashes==='function')updateSplashes(10);renderer.render(scene,camera);}
    return {before,after:renderer.info.memory.geometries};
   });
   assert(memory.after<=memory.before,'repeated debris does not retain GPU geometry');
   assert.deepEqual(errors,[],campaign+' has no uncaught browser errors');
   console.log('Browser '+campaign+': iPad layout, keyboard release, auto-pause, frozen GPU, real context restoration; geometry '+memory.before+' → '+memory.after);
   if(!eu&&scenario.kind==='sbd'){
    const saved=await page.evaluate(()=>JSON.stringify(loadLog()));
    await page.screenshot({path:path.join(root,'test-visuals','pause-options.png')});
    if(scenario.ordinal===0){
     await page.locator('#menuBtn').click();
     assert(await page.evaluate(()=>state===ST.MENU&&!firing&&inputRoll===0&&inputPitch===0),'Abort stops flight and releases held controls');
     await page.locator('#menu:not(.hidden)').waitFor();
     assert.equal(await page.evaluate(()=>JSON.stringify(loadLog())),saved,'abort retains past flight record without completing the flight');
     // Muting an aborted sortie must not silence a new flight.
     await page.locator('#startBtn').click();await page.locator('#launchBtn').click();
     await page.waitForFunction(()=>(state===ST.LAUNCH||state===ST.FLIGHT)&&eng.master.gain.value>.5);
     await page.locator('#pauseBtn').click();await page.locator('#menuBtn').click();
    }else{
     await page.locator('#pauseMainMenu').click();await page.waitForURL('**/index.html?v='+gameBuild);
     await page.locator('main.board').waitFor();
    }
    console.log('Browser pause: '+(scenario.ordinal===0?'abort, retained record and audible relaunch':'Main Menu returns to campaign board'));
   }
   if(eu||scenario.kind==='defend'&&scenario.ordinal===1){
    await page.locator(eu?'#pmResume':'#resumeBtn').click();
    await page.evaluate(()=>{P.pos.y=(typeof groundY==='function'?groundY(P.pos.x,P.pos.z):shoreHeight(P.pos.x,P.pos.z))+160;P.onGround=false;P.spd=90;});
    await page.locator('#bailBtn').waitFor({state:'visible'});await page.locator('#bailBtn').click();
    await page.evaluate(()=>{for(let i=0;i<10;i++)advanceBailout(.05);});
    assert(await page.evaluate(()=>bailout.deployed&&steeringParachute()),'actual bail button opens a controllable parachute');
    assert.match(await page.locator('#stickHint').innerText(),/CHUTE/);
    const heading=await page.evaluate(()=>bailout.heading);
    await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>inputRoll===-1);
    await page.evaluate(()=>{for(let i=0;i<10;i++)advanceBailout(.05);});await page.keyboard.up('ArrowRight');
    assert(await page.evaluate(h=>bailout.heading>h+.1,heading),'real arrow key turns the pilot, not the abandoned aircraft');
    assert.equal(await page.evaluate(()=>inputRoll),0,'parachute key release clears the command');
    const stick=await page.locator('#stick').boundingBox(),h=await page.evaluate(()=>bailout.heading);
    await page.mouse.move(stick.x+stick.width*.75,stick.y+stick.height*.5);await page.mouse.down();
    await page.evaluate(()=>{for(let i=0;i<10;i++)advanceBailout(.05);});await page.mouse.up();
    assert(await page.evaluate(h=>bailout.heading>h+.1,h),'actual touch stick also turns the parachute');
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert(await page.evaluate(()=>state===ST.PAUSED),'app switch pauses the chute');
    assert.match(await page.locator('#pauseOrders').innerText(),/PARACHUTE/);
    const held=await page.evaluate(()=>bailout.position.toArray());await page.waitForTimeout(200);
    assert.deepEqual(await page.evaluate(()=>bailout.position.toArray()),held,'paused pilot does not move');
    await page.locator(eu?'#pmResume':'#resumeBtn').click();
    assert(await page.evaluate(()=>steeringParachute()),'Resume returns to the chute, not flight');
    await page.evaluate(()=>{
     bailout.position.y=(typeof groundY==='function'?groundY(bailout.position.x,bailout.position.z):shoreHeight(bailout.position.x,bailout.position.z))+6;
     for(let i=0;i<100&&!bailRescue&&!bailDone;i++)advanceBailout(.05);
    });
    assert(await page.evaluate(()=>!!bailRescue&&!bailDone),'safe landing starts pickup, not an immediate result');
    assert.equal(await page.locator('#stickHint').innerText(),'RESCUE INBOUND');
    assert.equal(await page.evaluate(()=>bailRescue.group.name),eu?'rescueParty':'rescueBoat');
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.match(await page.locator('#pauseOrders').innerText(),/RESCUE/);
    const rescueHeld=await page.evaluate(()=>({time:bailRescue.elapsed,pos:bailRescue.group.position.toArray()}));
    await page.waitForTimeout(200);
    assert.deepEqual(await page.evaluate(()=>({time:bailRescue.elapsed,pos:bailRescue.group.position.toArray()})),rescueHeld,'paused rescue freezes too');
    await page.locator(eu?'#pmResume':'#resumeBtn').click();
    // Render the real pickup scene at full resolution for visual review.
    await page.evaluate(()=>advanceBailout(2));
    const out=path.join(root,'test-visuals');fs.mkdirSync(out,{recursive:true});
    const rescuePng=await page.evaluate(()=>{
     const p=bailout.position;camera.up.set(0,1,0);camera.position.copy(p).add(new THREE.Vector3(12,9,19));camera.lookAt(p);
     renderer.setPixelRatio(1);renderer.render(scene,camera);
     const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);return png;
    });
    fs.writeFileSync(path.join(out,(eu?'land':'sea')+'-rescue.png'),Buffer.from(rescuePng.split(',')[1],'base64'));
    await page.evaluate(()=>{for(let i=0;i<180&&!bailDone;i++)advanceBailout(.05);});
    assert(await page.evaluate(()=>bailDone),'steered descent finishes');
    assert.match(await page.locator(eu?'#rsTitle':'#resultTitle').innerText(),/PILOT SAFE/);
    assert.deepEqual(errors,[],campaign+' parachute has no browser errors');
    console.log('Browser '+campaign+': actual bail button, arrow/touch steering, release, auto-pause/resume, safe landing and complete pickup');
   }
   if(eu){
    await page.evaluate(()=>exitToMenuFromPause());
    // Actual damage callback, visible independent faults and real gear-up recovery.
    await page.locator('#missionSel .chip').nth(2).click();await page.locator('#startBtn').click();await page.locator('#brGo').click();
    await page.waitForFunction(()=>state===ST.FLIGHT&&!!playerModel);
    await page.evaluate(()=>document.getElementById('skipLaunchPreview').click());
    await page.locator('#pauseBtn').click();
    assert.match(await page.locator('#pauseOrders').innerText(),/100% HULL/,'intact P-47 strength is displayed as 100%');
    const damage=await page.evaluate(()=>{
     P.gear=P.gearTgt=0;const random=Math.random;
     try{for(const value of [.2,.6,.95]){Math.random=()=>value;damagePlayer(30,'flak');}}finally{Math.random=random;}
     SortieFeatures.Damage.tick(P,.1);updateHUD();
     soundscape.attach(actx,eng.master);const events=soundscape.tick(30,{baseRange:50,combatRange:2500,combat:true});
     return {faults:SortieFeatures.Damage.status(P),leak:P.systemDamage.fuelLeak,power:SortieFeatures.Damage.power(P),lock:P.systemDamage.gearLock,events,sources:soundscape.count};
    });
    assert(damage.leak>0&&damage.power<1&&damage.lock===0,'real hit callback distinguishes tank, engine and gear');
    assert.match(await page.locator('#systemsStatus').getAttribute('aria-label'),/Power reduced.*Fuel leak.*Gear jammed up/);
    assert.deepEqual(await page.locator('.warningLamp').evaluateAll(ls=>ls.map(l=>l.dataset.level)),['1','1','2','1'],'real damage lights engine, leaking tank, jammed gear and hull warnings');
    assert(damage.events.includes('engine')&&damage.events.includes('battle')&&damage.sources>0&&damage.sources<=4,'native WebAudio ambience is connected and bounded');
    await page.evaluate(()=>{togglePause();togglePause();});
    assert.match(await page.locator('#pauseOrders').innerText(),/31% HULL.*FUEL LEAK.*ENGINE.*GEAR JAM UP.*Emergency belly landing/,'actual pause instructions explain damaged recovery');
    await page.screenshot({path:path.join(root,'test-visuals','damage-recovery-orders.png')});
    await page.evaluate(()=>show('pauseMenu',false));
    await page.screenshot({path:path.join(root,'test-visuals','aircraft-system-damage.png')});
    await page.evaluate(()=>show('pauseMenu',true));
    const landed=await page.evaluate(()=>{
     P.pos.set(AF_X,groundY(AF_X,AF_Z)+2,AF_Z);P.spd=50;P.vSpeed=-2;P.roll=P.pitch=0;P.heading=Math.PI/2;
     P.onGround=false;P.touchResolved=false;missionOver=false;resolveGround(.05);
     return {ground:P.onGround,alive:P.alive,title:document.getElementById('rsTitle').textContent};
    });
    assert(landed.ground&&landed.alive&&!/CRASH|WHEELS UP/.test(landed.title),'jammed-up gear can make a gentle real belly landing');
    for(const id of ['jetambush','kometdash']){
     await page.evaluate(()=>exitToMenuFromPause());
     const idx=await page.evaluate(id=>MISSIONS.findIndex(m=>m.id===id),id);
     await page.locator('#missionSel .chip').nth(idx).click();await page.locator('#startBtn').click();
     const route=await page.locator('#opsLegend').innerText();assert.match(route,/APPROACH:/,'selected route is drawn and named in the actual briefing');
     await page.locator('#opsMap').screenshot({path:path.join(root,'test-visuals',id+'-route.png')});
     await page.locator('#brGo').click();await page.waitForFunction(()=>state===ST.FLIGHT&&!!modelTpl[P.ac]&&!!modelTpl[M().bombers.type]);
     await page.evaluate(()=>document.getElementById('skipLaunchPreview').click());
     await page.locator('#pauseBtn').click();
     const sortie=await page.evaluate(()=>({id:M().id,aircraft:P.ac,phases:europeOps.config.phases.map(p=>p.id),optional:targets.some(t=>t.secondary&&!t.primary),fuel:P.fuel}));
     assert.equal(sortie.id,id);assert(sortie.phases.includes('locate'));
     if(id==='jetambush')assert(sortie.optional,'optional real M16 is active but not required for recovery');
     else assert(sortie.phases.includes('glide')&&sortie.fuel<=42,'Komet rocket dash has its own fuel budget and mandatory glide');
     const png=await page.evaluate(()=>{
      const studio=new THREE.Scene();studio.background=new THREE.Color(0x8faec0);studio.add(new THREE.HemisphereLight(0xffffff,0x525448,1.2));
      const sun=new THREE.DirectionalLight(0xffecd4,1);sun.position.set(8,12,16);studio.add(sun);
      const frame=playerModel.clone(true);studio.add(frame);const cam=new THREE.PerspectiveCamera(40,1024/768,.1,100);cam.position.set(11,4,18);cam.lookAt(0,0,0);
      renderer.setPixelRatio(1);renderer.render(studio,cam);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);return png;
     });fs.writeFileSync(path.join(root,'test-visuals',id+'-aircraft.png'),Buffer.from(png.split(',')[1],'base64'));
    }
    assert.deepEqual(errors,[],'new sorties, native audio and damage recovery have no browser errors');
    console.log('Browser upgrades: native ambience, visible independent damage, actual belly recovery, original Me262/Me163 and both special-operation routes.');
   }
   if(!eu&&scenario.kind==='defend'&&scenario.ordinal===0){
    await page.evaluate(()=>{
     document.getElementById('pause').classList.add('hidden');document.getElementById('torpRun').classList.add('show');
     for(const [id,value] of Object.entries({trRange:'642 m',trAlt:'174 ft',trSpd:'128 kt',trWings:'LEVEL',trDrop:'TOO FAST'}))document.getElementById(id).textContent=value;
     renderer.setPixelRatio(1);renderer.render(scene,camera);
    });
    await page.screenshot({path:path.join(root,'test-visuals','torpedo-flight-hud.png')});
    await page.evaluate(()=>{renderer.setPixelRatio(.25);document.getElementById('pause').classList.remove('hidden');document.getElementById('torpRun').classList.remove('show');});
    const defense=await page.evaluate(()=>{
     const r=raiders.find(r=>r.alive);r.hp=100;r.pos.set(carrierX+650,70,1100);r.heading=Math.atan2(carrierX-r.pos.x,-r.pos.z);r.roll=r.pitch=0;r.spd=76;r.runIn=true;r.dropped=false;
     r.vel.set(Math.sin(r.heading)*r.spd,0,Math.cos(r.heading)*r.spd);
     let release=null,egress=null;
     for(let i=0;i<1600;i++){updateRaiders(.05);updateFlak(.05);
      if(r.dropped&&!release)release={time:i*.05,pos:r.pos.clone(),heading:r.heading,dir:r.egressDir.clone()};
      if(release&&!egress&&i*.05-release.time>=10)egress={forward:r.pos.clone().sub(release.pos).dot(release.dir),turn:Math.abs(r.heading-release.heading)};
      if(egress)break;
     }
     const native=renderer.render.bind(renderer);camera.up.set(0,1,0);camera.position.set(carrierX+120,85,145);camera.lookAt(carrierX,DECK_Y,0);
     renderer.setPixelRatio(1);native(scene,camera);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     const fleet=tracers.filter(t=>t.fleet);
     return {egress,shots:fleet.length,aligned:fleet.every(t=>new THREE.Vector3(0,0,1).applyQuaternion(t.mesh.quaternion).dot(t.dir)>.99999),png};
    });
    assert(defense.egress&&defense.egress.forward>650&&defense.egress.turn<.05,'actual loaded Avenger flies forward after release');
    assert(defense.shots>0,'the visible IJN carrier fires its deck-edge batteries');
    assert(defense.aligned,'actual carrier AA geometry points along its flight path');
    fs.writeFileSync(path.join(root,'test-visuals','carrier-active-defense.png'),Buffer.from(defense.png.split(',')[1],'base64'));
    console.log('Browser Pacific: loaded Avenger forward egress and visible IJN carrier batteries verified.');
    const rounds=await page.evaluate(()=>{
     const studio=new THREE.Scene();studio.background=new THREE.Color(0x9fbbc6);
     const colors=new Set(),kinds=['rifle','cannon','aa'];
     for(let row=0;row<kinds.length;row++)for(let col=0;col<4;col++){
      const mesh=CombatFX.round(kinds[row]);mesh.position.set(-6+col*4,4-row*4,0);
      const dir=new THREE.Vector3(1,(col%2?-.35:.2),.1).normalize();mesh.lookAt(mesh.position.clone().add(dir));
      colors.add(mesh.material.color.getHex());studio.add(mesh);
     }
     const cam=new THREE.OrthographicCamera(-10,10,7.5,-7.5,.1,100);cam.position.set(0,0,30);cam.lookAt(0,0,0);
     renderer.setPixelRatio(1);renderer.render(studio,cam);const png=renderer.domElement.toDataURL('image/png');renderer.setPixelRatio(.25);
     return {colors:colors.size,png};
    });
    assert.equal(rounds.colors,2,'real WebGL rounds use mixed dark and lit materials');
    fs.writeFileSync(path.join(root,'test-visuals','projectile-directions.png'),Buffer.from(rounds.png.split(',')[1],'base64'));
    const emergency=await page.evaluate(()=>{
     P.systemDamage.gearLock=0;P.gear=P.gearTgt=0;
     togglePause();togglePause();return document.getElementById('pauseOrders').textContent;
    });
    assert.match(emergency,/GEAR JAM UP.*Emergency belly recovery: flaps and hook down/,'carrier pause gives achievable jammed-gear recovery instructions');
    // A real JS frame failure is visible and remains observable, not hidden.
    await page.evaluate(()=>{animateFrame=()=>{throw Error('TEST FRAME FAULT');};});
    await page.locator('#simulationRecovery').waitFor({state:'visible'});
    assert.match(await page.locator('#simulationRecovery').innerText(),new RegExp('BUILD '+gameBuild+'.*TEST FRAME FAULT'));
    assert.equal(await page.locator('#simulationRecovery button').innerText(),'Reload game');
    assert.deepEqual(errors,['TEST FRAME FAULT'],'unexpected runtime errors cannot be swallowed');
   }
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

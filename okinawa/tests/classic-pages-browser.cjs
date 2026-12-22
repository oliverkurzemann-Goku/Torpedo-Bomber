// Build 324: the two classic pages must run on models that are in the repository.
// No request may miss, and the aircraft on screen must be the native ones.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
const chrome=process.env.GAME_TEST_CHROME||'/usr/bin/google-chrome';
if(!fs.existsSync(chrome)){console.log('SKIP classic pages: no Chrome');process.exit(0);}
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..'),shots=path.join(root,'test-visuals');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const CASES={
 open:{page:'torpedo-carrier-open-sea.html',ready:'!!(gltfRoot&&sbdTemplate)',runs:[
  {name:'avenger',mission:'MISSIONS.findIndex(m=>!m.defend&&!(m.divebomb||m.sbd)&&/Sortie 3/.test(m.title))',look:'planeGroup',check:"AvengerRig.isNative(gltfRoot)&&gltfRoot.visible&&propPivot===AvengerRig.propeller(gltfRoot)&&wingmen.length===2&&wingmen.every(w=>AvengerRig.isNative(w.mesh))"},
  {name:'dauntless',mission:'MISSIONS.findIndex(m=>/Sortie 8/.test(m.title))',look:'planeGroup',check:"!!playerSBD&&SBDRig.isNative(playerSBD)&&sbdRotor.name==='sbdRotorBlade'"}]},
 europe:{page:'thunderbolt-europe.html',ready:"['p47','bf109','fw190','b17','me262'].every(k=>modelTpl[k])",runs:[
  {name:'bf109',mission:"MISSIONS.findIndex(m=>m.id==='libs')",look:'playerModel',check:"P.ac==='bf109'&&!!playerModel&&enemyAir.filter(e=>e.bomber).length===6&&!MISSIONS.some(m=>m.bombers?.type==='b24')"}]}};
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  await Promise.all(Object.entries(CASES).filter(([k])=>!process.env.CLASSIC||process.env.CLASSIC===k).map(async([key,c])=>{
   const page=await browser.newPage({viewport:{width:900,height:600}}),bad=[];
   page.on('pageerror',e=>bad.push('error: '+e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))bad.push(r.status()+' '+r.url());});
   page.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))bad.push('console: '+m.text());});
   await page.route('**/three.min.js',r=>r.fulfill({path:path.join(root,'node_modules/three/build/three.min.js'),contentType:'text/javascript'}));
   await page.route('**/three@0.128.0/**/GLTFLoader.js',r=>r.fulfill({path:path.join(root,'node_modules/three/examples/js/loaders/GLTFLoader.js'),contentType:'text/javascript'}));
   await page.addInitScript(()=>{window.__raf=0;window.requestAnimationFrame=()=>++window.__raf;});   // frames are driven by hand
   await page.goto(base+c.page,{waitUntil:'load',timeout:300000});
   await page.waitForFunction(c.ready,null,{timeout:300000,polling:500});
   for(const run of c.runs){
    const got=await page.evaluate(({run,key})=>{
     const i=eval(run.mission);if(i<0)throw Error('mission not found');
     startMission(i);
     const draw=renderer.render;renderer.render=()=>{};
     if(key==='open'){for(let n=0;n<40;n++)updatePlaneMesh(1/30);if(!wingmen.length)for(const n of [0,1])spawnWingman(n);}
     else for(let n=0;n<3;n++)animate();
     renderer.render=draw;
     const ok=!!eval(run.check),target=eval(run.look),at=target.getWorldPosition(new THREE.Vector3());target.updateMatrixWorld(true);
     const size=new THREE.Box3().setFromObject(key==='open'&&isSBD()?playerSBD:key==='open'?gltfRoot:target).getSize(new THREE.Vector3());
     const fwd=new THREE.Vector3(0,0,key==='open'?-1:1).applyQuaternion(target.getWorldQuaternion(new THREE.Quaternion()));
     const cam=camera.clone();cam.position.copy(at).addScaledVector(fwd,15).add(new THREE.Vector3(fwd.z*9,6,-fwd.x*9));cam.lookAt(at);cam.updateMatrixWorld(true);
     renderer.render(scene,cam);return {ok,mission:MISSIONS[i].title,size:size.toArray().map(v=>+v.toFixed(2)),shot:renderer.domElement.toDataURL('image/png')};
    },{run,key});
    fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,`build324-classic-${run.name}.png`),Buffer.from(got.shot.split(',')[1],'base64'));delete got.shot;
    console.log(run.name,JSON.stringify(got));assert(got.ok,run.name+' flies the native model');assert(got.size.some(v=>v>9&&v<20),run.name+' has its real size');
   }
   assert.deepEqual(bad,[],c.page+' runs without a missing file or an error');
  }));
 }finally{await browser.close();server.close();}
 console.log('Classic pages verified on the repository\'s own models');
})().catch(e=>{console.error(e);process.exit(1);});

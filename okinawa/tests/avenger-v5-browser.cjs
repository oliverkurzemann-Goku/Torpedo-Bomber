/* Build 319 (was the Build 199 livery check): real game, touch device, Avenger V4, since Build 320 V5. The native rig,
 * three crew (since Build 321 the turret gunner turns with the turret) and the closed bay are installed, its paint keeps up to 2048 px on touch while the
 * rest of the Pacific stays capped at 512 px, clones share the decoded textures, and the rendered
 * chase view is blue-gray with no 1941 rudder stripes.
 * Local Chrome can be selected with GAME_TEST_CHROME; required in CI. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Avenger V5 WebGL: skipped locally (no Chrome).');process.exit(0);}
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
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true}),errors=[];
  page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|not compiled|model failed|undefined is not/i.test(m.text()))errors.push(m.text());});
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=330');
  await page.waitForFunction(()=>state===ST.MENU,null,{polling:100});
  const result=await page.evaluate(async()=>{
   renderer.setPixelRatio(1);
   await prepareOkinawa();const i=MISSIONS.findIndex(m=>m.title==='Sortie 1');
   await preparePacificModels(MISSIONS[i]);startMission(i);finishCarrierIntro();hideOverlays();state=ST.FLIGHT;
   const sizes=[],maps=new Set();
   gltfRoot.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){sizes.push(Math.max(m.map.image.width,m.map.image.height));maps.add(m.map);}});
   const clone=await new Promise(r=>PacificAssets.loader().load(PLANE_MODEL_URL,g=>r(g.scene)));
   // level cruise, chase camera from the left rear quarter so the fin and rudder are in view
   P.alive=true;P.onGround=false;P.onDeck=false;P.pos.set(-1800,320,700);P.heading=Math.PI/2;P.pitch=P.roll=0;P.gear=P.gearTgt=0;P.spd=70;
   updatePlaneMesh();planeGroup.updateMatrixWorld(true);
   const nose=noseDir(),side=new THREE.Vector3(-nose.z,0,nose.x);
   camera.position.copy(P.pos).addScaledVector(nose,-13).addScaledVector(side,-8).add(new THREE.Vector3(0,3.2,0));camera.lookAt(P.pos);camera.updateMatrixWorld(true);
   renderer.render(scene,camera);
   const box=new THREE.Box3().setFromCenterAndSize(P.pos.clone(),new THREE.Vector3(17,6,17)),pts=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])pts.push(new THREE.Vector3(x,y,z).project(camera));
   const W=renderer.domElement.width,H=renderer.domElement.height,X=t=>Math.round((t*.5+.5)*W),Y=t=>Math.round((-t*.5+.5)*H);
   const rect=[Math.max(0,Math.min(...pts.map(p=>X(p.x)))),Math.max(0,Math.min(...pts.map(p=>Y(p.y)))),Math.min(W,Math.max(...pts.map(p=>X(p.x)))),Math.min(H,Math.max(...pts.map(p=>Y(p.y))))];
   const gl=renderer.getContext(),px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
   let red=0,plane=0,blueGray=0;
   for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++){const o=((H-1-y)*W+x)*4,r=px[o],g=px[o+1],b=px[o+2];
    if(Math.abs(r-174)+Math.abs(g-207)+Math.abs(b-230)<40)continue;plane++;   // skip the sky
    if(r>130&&g<90&&b<90)red++;
    if(b>r+8&&b<170&&b-r<70)blueGray++;}
   let cloneMaps=0;clone.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map&&maps.has(m.map))cloneMaps++;});
   const frame=gltfRoot.getObjectByName('avengerArticulation')||gltfRoot,crew=gltfRoot.getObjectByName('cockpitCrew');
   // Build 321: the turret gunner rides on Turret_Yaw and turns with the turret when it tracks a target aft-left
   const gunner=gltfRoot.getObjectByName('cockpitCrewTurret'),turret=gltfRoot.getObjectByName('Turret_Yaw');
   const yawOf=o=>{const d=new THREE.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));return Math.atan2(d.x,d.z);};
   planeGroup.updateMatrixWorld(true);const g0=yawOf(gunner.children[0]),t0=yawOf(turret);
   const aim=noseDir().negate().add(new THREE.Vector3(-nose.z,0,nose.x).multiplyScalar(-.7)).add(new THREE.Vector3(0,.4,0)).normalize();
   for(let k=0;k<120;k++)AvengerRig.aimRear(gltfRoot,aim,1/60);planeGroup.updateMatrixWorld(true);
   const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),gunnerTurn=wrap(yawOf(gunner.children[0])-g0),turretTurn=wrap(yawOf(turret)-t0);
   AvengerRig.reset(gltfRoot);
   // underside in a steep bank, chase camera below: the wheel-well areas (Build 321 clean-up)
   P.roll=1.25;updatePlaneMesh();planeGroup.updateMatrixWorld(true);
   const down=new THREE.Vector3(0,-1,0);camera.position.copy(P.pos).addScaledVector(noseDir(),-9).add(new THREE.Vector3(-nose.z,0,nose.x).multiplyScalar(7)).addScaledVector(down,4);
   camera.lookAt(P.pos);camera.updateMatrixWorld(true);renderer.render(scene,camera);const under=renderer.domElement.toDataURL('image/png');P.roll=0;updatePlaneMesh();
   return {native:!!gltfRoot.userData.nativeAvenger,articulation:frame.userData.articulation,crew:crew?crew.children.length:0,
    gunnerOnTurret:gunner?.parent===turret,gunnerTurn,turretTurn,under,bay:!!gltfRoot.getObjectByName('avengerBombBay'),bayOpen:AvengerBay.isOpen(gltfRoot),gearUp:Math.abs(gltfRoot.getObjectByName('MainGear_L').rotation.z+Math.PI/2)<1e-6,
    cap:PacificAssets.maxTextureSize,maxMap:Math.max(...sizes),maps:maps.size,cloneMaps,rect,plane,red,blueGray,canvas:renderer.domElement.toDataURL('image/png')};
  });
  const out=path.join(root,'test-visuals');fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'build321-avenger-v5.png'),Buffer.from(result.canvas.split(',')[1],'base64'));delete result.canvas;
  fs.writeFileSync(path.join(out,'build321-avenger-v5-underside.png'),Buffer.from(result.under.split(',')[1],'base64'));delete result.under;
  assert.deepEqual(errors,[],'no page or shader errors');
  assert(result.native&&result.articulation&&result.articulation.nativeAvenger,'Avenger V5 with its native rig');
  assert(result.crew>=1,'cockpit crew installed');
  assert(result.gunnerOnTurret,'turret gunner rides on Turret_Yaw');
  assert(Math.abs(result.turretTurn)>.3&&Math.abs(result.gunnerTurn-result.turretTurn)<1e-6,'gunner turns with the turret: '+result.gunnerTurn.toFixed(3)+' / '+result.turretTurn.toFixed(3));
  assert(result.bay&&!result.bayOpen,'internal bay installed and closed in cruise');
  assert(result.gearUp,'gear retracted in cruise');
  assert.equal(result.cap,512,'touch device: Pacific textures are capped at 512 px');
  assert(result.maxMap>512&&result.maxMap<=2048,'the V4 paint keeps more than the touch cap, at most 2048 px: '+result.maxMap);
  assert(result.cloneMaps>0,'wingmen and raiders share the decoded V4 textures');
  assert(result.plane>3000,'the Avenger fills the chase view: '+result.plane);
  assert(result.red<result.plane*.002,'no red/white 1941 rudder stripes in the rendered frame: '+result.red);
  assert(result.blueGray>result.plane*.25,'blue-gray paint dominates the airframe: '+result.blueGray+'/'+result.plane);
  console.log('Avenger V5 WebGL: '+JSON.stringify(result));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

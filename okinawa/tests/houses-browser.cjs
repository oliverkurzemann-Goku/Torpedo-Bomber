/* Build 330/331: the modelled houses in both real games (SwiftShader). 1 Rhine: thousands of houses on their plots, foundations in the ground at every corner, each drawn once while the viewer moves, snow on
 * the roofs in winter, lit windows at night, no shader errors; 2 the same start without the file: the previous houses stand; 3 Okinawa: villages, near forms, ground, draw budget; 4 Okinawa without the file;
 * 5 the port: the supply warehouse falls into its ruin. * Partial runs: HOUSE_PART=1..5. Pictures test-visuals/build331-*.png. A full run writes app/release/houses-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('House WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});


const PART=process.env.HOUSE_PART||'',want=n=>!PART||PART.split(',').includes(String(n));
const shots=path.join(root,'test-visuals');fs.mkdirSync(shots,{recursive:true});
// every house of a field: place, form(s) it is drawn in, how far its foundation is off the ground
const PROBE=()=>{window.houseProbe=(field,around,ground)=>{
 const v=new THREE.Vector3(),m=new THREE.Matrix4(),drawn=new Map(),key=e=>Math.round(e[12]*10)+','+Math.round(e[14]*10);
 const add=(mesh)=>{for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);if(m.determinant()===0)continue;const k=key(m.elements);drawn.set(k,(drawn.get(k)||0)+1);}};
 for(const b of field.batches)add(b.mesh);for(const n of Object.values(field.near))if(n.visible)add(n);
 let total=0,probed=0,wrong=0,floating=0,buried=0,worst=0;const near=[];
 for(const b of field.batches){const s=field.pack.kinds[b.kind].size;for(let i=0;i<b.full.length/16;i++){total++;m.fromArray(b.full,i*16);if(drawn.get(key(m.elements))!==1)wrong++;
   if(Math.hypot(m.elements[12]-(around?.x||0),m.elements[14]-(around?.z||0))<(around?.r||1e9)&&++probed)for(const [u,w] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(u*s[0]*.5,0,w*s[2]*.5).applyMatrix4(m);const g=ground(v.x,v.z),top=v.y,sy=Math.hypot(m.elements[4],m.elements[5],m.elements[6]);
     if(top-1.5*sy>g+.05){floating++;}worst=Math.max(worst,g-top);if(g-top>Math.max(1.2,s[1]*sy*.27)&&!/grab/.test(b.kind))buried++;}}}
 return {homes:total-field.batches.reduce((n,b)=>n+(/mauer/.test(b.kind)?b.full.length/16:0),0),kinds:[...new Set(field.batches.map(b=>b.kind))].sort(),total,probed,wrong,floating,buried,worst:+worst.toFixed(2),...field.report()};};
 window.capture=draw=>{const errors=[],ce=console.error;console.error=(...a)=>errors.push(String(a[0]).slice(0,300));renderer.info.autoReset=false;renderer.info.reset();draw();console.error=ce;const i=renderer.info.render,r={draws:i.calls,triangles:i.triangles,errors};renderer.info.autoReset=true;return r;};
 window.pixels=()=>{const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);return px;};};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser=null;
 const report={};
 const open=async(file,store,blocked)=>{
  await browser?.close();   // a new browser per part: the single-process one does not survive a second page
  browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote']});
  const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message));if(blocked)await page.route('**/houses-*.glb*',r=>r.fulfill({status:404,body:''}));
  await page.addInitScript(s=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('graphicsQuality','high');for(const [k,v] of Object.entries(s))localStorage.setItem(k,v);}catch{}},store);
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+file+'?v=houses&surprises=off&scenery=ultra');return {page,errors};};
 const rhine=async blocked=>{const o=await open('remagen-mission.html',{re_rhine_scenery:'ultra'},blocked);
  await o.page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:200});await o.page.evaluate(PROBE);
  await o.page.evaluate(()=>{if(typeof flightQuality!=='undefined')flightQuality.enabled=false;
   window.begin=id=>{diffIdx=1;const i=MISSIONS.findIndex(m=>m.id===id);selectedMission=i;briefPlan=chooseEuropePlan(i);startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);document.getElementById('hud').style.display='none';};
   // the densest village of the real map
   const cells=new Map();for(const [k,d] of osmMgr.sourceTiles){const [tx,tz]=k.split(',').map(Number);for(const b of d.buildings||[]){const x=tx*4000+b.x,z=tz*4000+b.z,c=Math.floor(x/250)+','+Math.floor(z/250),e=cells.get(c)||{n:0,x:0,z:0};e.n++;e.x+=x;e.z+=z;cells.set(c,e);}}
   const top=[...cells.values()].sort((a,b)=>b.n-a.n)[0];window.town=[top.x/top.n,top.z/top.n];
   window.stand=(dx,dz,h)=>{const [x,z]=town;camera.position.set(x+dx,0,z+dz);camera.position.y=Math.max(groundY(x,z),groundY(x+dx,z+dz))+h;P.pos.copy(camera.position);planeGroup.visible=false;camera.up.set(0,1,0);camera.lookAt(x,groundY(x,z)+4,z);camera.updateMatrixWorld(true);
    for(let n=0;n<50;n++){terrain.updateLOD(P.pos.x,P.pos.z,.05);osmMgr.advanceSurfacePreparation?.(40);osmMgr.syncTerrainSurfaces?.();}
    osmMgr.updateTreeLOD(P.pos.x,P.pos.z,P.pos.y,1);osmMgr.houses?.update(P.pos.x,P.pos.y,P.pos.z);updateContentVisibility(P.pos.x,P.pos.z);for(let n=0;n<60;n++)rhineUltra?.update(.05,P.pos.x,P.pos.z,P.pos.y,null);if(typeof skyDome!=='undefined'&&skyDome)skyDome.position.copy(camera.position);};
   window.snap=()=>{const r=capture(()=>renderGraphics());const px=pixels();let lum=0,lit=0;for(let i=0;i<px.length;i+=4){lum+=(px[i]+px[i+1]+px[i+2])/3;if(px[i]>120&&px[i]>px[i+2]*1.7)lit++;}return {...r,lum:lum/(px.length/4),lit};};});
  return o;};
 try{
  if(want(1)){const {page,errors}=await rhine(false);
   const r=await page.evaluate(()=>{begin('free');const out={};stand(80,80,38);out.villages={};for(const c of osmMgr.villages.cells.values())out.villages[c.kind]=(out.villages[c.kind]||0)+1;out.perTile=Math.max(...[...osmMgr.villages.tiles.values()].map(t=>t.length));out.near=houseProbe(osmMgr.houses,{x:P.pos.x,z:P.pos.z,r:700},(x,z)=>terrain.getRenderedHeight(x,z));out.picture=snap();
    stand(-260,120,60);out.moved=houseProbe(osmMgr.houses,{x:P.pos.x,z:P.pos.z,r:700},(x,z)=>terrain.getRenderedHeight(x,z));stand(0,0,1500);out.high=houseProbe(osmMgr.houses,{x:P.pos.x,z:P.pos.z,r:700},(x,z)=>terrain.getRenderedHeight(x,z));stand(80,80,38);snap();return out;});
   await page.screenshot({path:path.join(shots,'build331-rhine-summer.png')});
   const w=await page.evaluate(()=>{applySeason('winter');stand(80,80,38);return {snow:osmMgr.houses.pack.snow.value,...snap()};});await page.screenshot({path:path.join(shots,'build331-rhine-winter.png')});
   const n=await page.evaluate(async()=>{applySeason('summer');await ensureModel('p38');begin('nightworks');stand(80,80,38);snap();const lit=snap();const night=rhineUltra.uniforms.ultraNight.value;rhineUltra.uniforms.ultraNight.value=0;const dark=snap();rhineUltra.uniforms.ultraNight.value=night;return {snow:osmMgr.houses.pack.snow.value,lit:lit.lit,dark:dark.lit,errors:lit.errors};});
   await page.evaluate(()=>{for(let i=0;i<60;i++)rhineUltra.update(.05,P.pos.x,P.pos.z,P.pos.y,null);snap();});await page.screenshot({path:path.join(shots,'build331-rhine-night.png')});
   // the works: a hall with its chimney, a ruin once destroyed, whole again in the next sortie
   const f=await page.evaluate(()=>{begin('factory');const t=targets.find(t=>t.kind==='factory'),u=t.sub.userData,s=()=>({stands:u.forms.stands.visible,lies:u.forms.lies.visible}),out={before:s(),children:t.sub.children.length};
    const b=new THREE.Box3().setFromObject(u.forms.stands);out.top=b.max.y-groundY(u.x,u.z);out.foot=b.min.y-groundY(u.x,u.z);damageTarget(t,9999,false);out.dead=!t.alive;out.after=s();begin('free');out.reset=s();begin('factory');out.again=targets.find(t=>t.kind==='factory').alive;return out;});
   report.rhine={...r,winter:w,night:n,factory:f};console.log('Rhine',JSON.stringify(report.rhine));
   assert.deepEqual([f.before,f.dead,f.after,f.reset,f.again],[{stands:true,lies:false},true,{stands:false,lies:true},{stands:true,lies:false},true],'the works fall and stand again');assert(f.top>30&&f.top<38&&f.foot<0&&f.children===2,'the hall stands on the ground '+JSON.stringify(f));
   assert.equal(r.near.kinds.length,26,'all kinds of the region are in use '+r.near.kinds);assert(r.perTile<=2&&['wine','farm','town','brick'].every(k=>r.villages[k]>10),'four characters of village');
   for(const k of ['near','moved','high']){assert(r[k].total>30000,'most mapped village houses are modelled');assert.equal(r[k].wrong,0,k+': each house drawn exactly once');}
   assert(r.near.near>40&&r.moved.near>10,'near forms around the viewer');assert.equal(r.high.near,0,'none from 1 500 m');
   // on the ground that is drawn around the viewer (finest terrain step)
   for(const k of ['near','moved']){assert(r[k].probed>100);assert.equal(r[k].floating,0,k+': foundations reach the ground');assert.equal(r[k].buried,0,k+': no house sunk into a slope '+JSON.stringify(r[k]));}
   assert.deepEqual([...r.picture.errors,...w.errors,...n.errors],[],'no shader error');assert(r.picture.draws<800&&r.picture.triangles<2.5e6,'budget');
   assert(w.snow>.5&&w.lum>r.picture.lum+8,'winter roofs are white');assert.equal(n.snow,0);assert(n.lit>n.dark+60,'some windows are lit at night '+n.lit+'/'+n.dark);assert.deepEqual(errors,[]);}
  if(want(2)){const {page,errors}=await rhine(true);
   const r=await page.evaluate(()=>{begin('free');stand(80,80,38);let walls=0;osmMgr.root?.traverse?.(()=>{});scene.traverse(o=>{if(o.isInstancedMesh&&/^osmBuilding(?!Houses)/.test(o.name))walls+=o.count;});return {houses:!!osmMgr.houses,walls,...snap()};});
   report.rhineWithout=r;console.log('Rhine without the file',JSON.stringify(r));assert.equal(r.houses,false);assert(r.walls>20000,'previous houses stand');assert.deepEqual(r.errors,[]);assert.deepEqual(errors,[]);}
  const pacific=async blocked=>{const o=await open('torpedo-carrier.html',{tc_pacific_scenery:'ultra'},blocked);await o.page.waitForFunction(()=>state===ST.MENU,null,{polling:200});await o.page.evaluate(PROBE);
   await o.page.evaluate(async()=>{const i=MISSIONS.findIndex(m=>/Sortie 3\b/.test(m.title));renderer.setPixelRatio(1);await prepareOkinawa();await preparePacificModels(MISSIONS[i]);startMission(i);finishCarrierIntro();hideOverlays();state=ST.FLIGHT;document.getElementById('hud').style.display='none';timeMode='day';weather='broken';applyWeather();
    const w=okinawaWorld,c=w.coastalTowns.slice().sort((a,b)=>b.houses.length-a.houses.length)[0];window.town=[c.x,c.z];
    window.stand=(dx,dz,h)=>{const [x,z]=town,X=x+OKINAWA_OFFSET_X;P.pos.set(X+dx,w.getHeight(x,z)+h,z+dz);w.root.visible=true;w.update(1,P.pos.x-OKINAWA_OFFSET_X,P.pos.z,P.pos.y);camera.position.copy(P.pos);camera.up.set(0,1,0);camera.lookAt(X,w.getHeight(x,z)+3,z);camera.updateMatrixWorld(true);planeGroup.visible=false;skyDome.position.copy(camera.position);placePacificShadow(3);};});return o;};
  if(want(3)){const {page,errors}=await pacific(false);
   const r=await page.evaluate(()=>{const g=(x,z)=>okinawaWorld.getSurfaceHeight(x,z),out={},w=okinawaWorld;stand(70,70,28);out.near=houseProbe(w.houseModels,null,g);out.modelled=w.houseSites.filter(p=>p.modelled).length;out.villages={};for(const v of w.villages)out.villages[v.kind]=(out.villages[v.kind]||0)+1;
    const S=w.houseSites.filter(p=>p.place);out.overlap=S.filter(a=>w.houseSites.some(b=>b!==a&&Math.hypot(a.x-b.x,a.z-b.z)<Math.min(a.depth,a.w)/2+3)).length;out.beach=Math.max(...S.filter(p=>p.place==='oki_bootsschuppen').map(p=>w.shoreDistance(p.x,p.z)));
    out.slots=w.nearBuildings.filter(o=>o.visible&&o.userData.site.modelled).length;stand(-200,150,60);out.moved=houseProbe(w.houseModels,null,g);stand(0,0,2000);out.high=houseProbe(w.houseModels,null,g);stand(70,70,28);out.picture=capture(()=>renderPacific());return out;});
   await page.screenshot({path:path.join(shots,'build331-okinawa.png')});report.okinawa=r;console.log('Okinawa',JSON.stringify(r));
   for(const k of ['near','moved','high']){assert.equal(r[k].homes,r.modelled);assert.equal(r[k].wrong,0,k+': each house drawn exactly once');}
   assert(r.modelled>800);assert.equal(r.near.kinds.length,19,'every kind but the harbour shed stands in the villages '+r.near.kinds);assert(['tile','thatch','fish'].every(k=>r.villages[k]>2));assert.equal(r.overlap,0,'no houses inside each other');assert(r.beach<70,'boat sheds by the water');assert(r.near.near>8);assert.equal(r.high.near,0);assert.equal(r.near.floating,0,'foundations reach the ground');assert.equal(r.near.buried,0);assert.equal(r.slots,0,'no drawn detail inside a modelled house');
   assert.deepEqual(r.picture.errors,[]);assert(r.picture.draws<800&&r.picture.triangles<2.5e6,'budget');assert.deepEqual(errors,[]);}
  if(want(4)){const {page,errors}=await pacific(true);
   const r=await page.evaluate(()=>{stand(70,70,28);return {models:!!okinawaWorld.houseModels,houses:okinawaWorld.houses,modelled:okinawaWorld.houseSites.filter(p=>p.modelled).length,...capture(()=>renderPacific())};});
   report.okinawaWithout=r;console.log('Okinawa without the file',JSON.stringify(r));assert.equal(r.models,false);assert.equal(r.modelled,0);assert(r.houses>600);assert.deepEqual(r.errors,[]);assert.deepEqual(errors,[]);}
  if(want(5)){const {page,errors}=await pacific(false);
   const r=await page.evaluate(async()=>{const i=MISSIONS.findIndex(m=>m.theater==='harbor');await preparePacificModels(MISSIONS[i]);startMission(i);finishCarrierIntro();hideOverlays();state=ST.FLIGHT;const t=shoreTargets.find(t=>t.def.kind==='warehouse'),v=()=>t.group.children.map(c=>c.name+' '+c.visible),out={sheds:operationalScenery.sheds.length,before:v()};
    hitShoreTarget(t,99);out.after=v();out.shown=t.group.visible;out.alive=t.alive;P.pos.set(t.group.position.x+70,t.group.position.y+34,t.group.position.z+60);camera.position.copy(P.pos);camera.up.set(0,1,0);camera.lookAt(t.group.position);camera.updateMatrixWorld(true);planeGroup.visible=false;okinawaWorld.update(1,P.pos.x-OKINAWA_OFFSET_X,P.pos.z,P.pos.y);Object.assign(out,capture(()=>renderPacific()));return out;});
   await page.screenshot({path:path.join(shots,'build331-harbour-ruin.png')});report.harbour=r;console.log('Harbour',JSON.stringify(r));assert.equal(r.sheds,20);assert.deepEqual(r.before,['oki_hafenschuppen near true','oki_hafenschuppen wreck false']);assert.deepEqual(r.after,['oki_hafenschuppen near false','oki_hafenschuppen wreck true']);
   assert(r.shown&&!r.alive);assert.deepEqual(r.errors,[]);assert.deepEqual(errors,[]);}
  if(!PART)fs.writeFileSync(path.join(root,'app/release/houses-browser.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Modelled houses in the real games: passed'+(PART?' (part '+PART+')':''));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

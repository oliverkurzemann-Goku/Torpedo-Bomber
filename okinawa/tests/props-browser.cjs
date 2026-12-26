/* Build 332: Instinct's vehicles, props, plants and ground marks in both real games (SwiftShader). 1 Rhine: what stands where (on the ground, off roads, water and houses), near and far forms, craters from real bombs,
 * seasons, traffic, draw cost, no shader errors; 2 Okinawa: the same with villages, harbour, dispersal gun; 3 the year, bomb craters and traffic on the Rhine; 4 and 5: Rhine and Okinawa without the files. Partial runs: PROP_PART=1..5.
 * Pictures test-visuals/build332-*.png. A full run writes app/release/props-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Props WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});


const PART=process.env.PROP_PART||'',want=n=>!PART||PART.split(',').includes(String(n)),only=process.env.PROP_SHOTS?.split(',');
const shots=path.join(root,'test-visuals');fs.mkdirSync(shots,{recursive:true});
const PROBE=()=>{
 window.capture=draw=>{const errors=[],ce=console.error;console.error=(...a)=>errors.push(String(a[0]).slice(0,400));renderer.info.autoReset=false;renderer.info.reset();draw();console.error=ce;const i=renderer.info.render,r={draws:i.calls,triangles:i.triangles,textures:renderer.info.memory.textures,errors};renderer.info.autoReset=true;return r;};
 // every prop: how far it stands off the ground, and whether it is on a road, in the water or in a house
 window.propProbe=(field,ground,bad)=>{const out={count:field.items.length,kinds:{},bad:{},steep:0};for(const it of field.items){out.kinds[it.kind]=(out.kinds[it.kind]||0)+1;const why=bad?.(it);if(why)out.bad[it.kind+' '+why]=(out.bad[it.kind+' '+why]||0)+1;}return out;};
 // the drawn matrices around the viewer stand on the ground
 window.drawnProbe=(field,ground)=>{const m=new THREE.Matrix4(),out={near:0,far:0,off:0,worst:0};for(const mesh of Object.values(field.meshes)){if(!mesh.visible)continue;const [,kind,form]=/^Prop (.*) (near|far)$/.exec(mesh.name);for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);const e=m.elements;out[form]++;const it=field.items.find(t=>t.kind===kind&&Math.abs(t.x-e[12])<.02&&Math.abs(t.z-e[14])<.02);if(it.fixed)continue;const d=Math.abs(e[13]-it.y-ground(e[12],e[14]));if(d>out.worst)out.worst=d;if(d>1.2)out.off++;}}return out;};};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser=null;const report={};
 const open=async(file,store,blocked)=>{
  await browser?.close();
  browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote']});
  const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Props unavailable/.test(m.text())&&!blocked)errors.push(m.text());});if(blocked)await page.route('**/props-*.glb*',r=>r.fulfill({status:404,body:''}));
  await page.addInitScript(s=>{window.requestAnimationFrame=()=>0;addEventListener('DOMContentLoaded',()=>{const c=document.createElement('style');c.textContent='body *{visibility:hidden!important}#app>canvas{visibility:visible!important}';document.head.append(c);});try{localStorage.setItem('graphicsQuality','high');for(const [k,v] of Object.entries(s))localStorage.setItem(k,v);}catch{}},store);
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+file+'?v=props&surprises=off&scenery=ultra');return {page,errors};};
 const shot=async(page,name)=>page.screenshot({path:path.join(shots,'build332-'+name+'.png')});
 const rhine=async blocked=>{const o=await open('remagen-mission.html',{re_rhine_scenery:'ultra'},blocked);
  await o.page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:200});await o.page.evaluate(PROBE);
  await o.page.evaluate(()=>{if(typeof flightQuality!=='undefined')flightQuality.enabled=false;
   window.begin=id=>{diffIdx=1;const i=MISSIONS.findIndex(m=>m.id===id);selectedMission=i;briefPlan=chooseEuropePlan(i);startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);document.getElementById('hud').style.display='none';};
   window.stand=(x,z,dx,dz,h,up=1.5)=>{camera.position.set(x+dx,Math.max(groundY(x,z),groundY(x+dx,z+dz))+h,z+dz);P.pos.copy(camera.position);planeGroup.visible=false;
    for(let n=0;n<50;n++){terrain.updateLOD(P.pos.x,P.pos.z,.05);osmMgr.advanceSurfacePreparation?.(40);osmMgr.syncTerrainSurfaces?.();}
    camera.up.set(0,1,0);camera.lookAt(x,groundY(x,z)+up,z);camera.updateMatrixWorld(true);livingWorld._regroundDetails();livingWorld.update(.016,P.pos.x,P.pos.z,null,null);
    osmMgr.updateTreeLOD(P.pos.x,P.pos.z,P.pos.y,1);osmMgr.houses?.update(P.pos.x,P.pos.y,P.pos.z);updateRhineProps();updateContentVisibility(P.pos.x,P.pos.z);for(let n=0;n<30;n++)rhineUltra?.update(.05,P.pos.x,P.pos.z,P.pos.y,null);if(typeof skyDome!=='undefined'&&skyDome)skyDome.position.copy(camera.position);};
   window.snap=()=>capture(()=>renderGraphics());});
  return o;};
 try{
  const pacific=async blocked=>{const o=await open('torpedo-carrier.html',{tc_pacific_scenery:'ultra'},blocked);await o.page.waitForFunction(()=>state===ST.MENU,null,{polling:200});await o.page.evaluate(PROBE);
   await o.page.evaluate(async()=>{const i=MISSIONS.findIndex(m=>/Sortie 3\b/.test(m.title));renderer.setPixelRatio(1);await prepareOkinawa();await preparePacificModels(MISSIONS[i]);startMission(i);finishCarrierIntro();hideOverlays();state=ST.FLIGHT;document.getElementById('hud').style.display='none';timeMode='day';weather='broken';applyWeather();
    const w=okinawaWorld,c=w.coastalTowns.slice().sort((a,b)=>b.houses.length-a.houses.length)[0];window.town=[c.x,c.z];
    window.stand=(dx,dz,h)=>{const [x,z]=town,X=x+OKINAWA_OFFSET_X;P.pos.set(X+dx,w.getHeight(x,z)+h,z+dz);w.root.visible=true;w.update(1,P.pos.x-OKINAWA_OFFSET_X,P.pos.z,P.pos.y);camera.position.copy(P.pos);camera.up.set(0,1,0);camera.lookAt(X,w.getHeight(x,z)+3,z);camera.updateMatrixWorld(true);planeGroup.visible=false;skyDome.position.copy(camera.position);placePacificShadow(3);};});return o;};
  if(want(1)){const {page,errors}=await rhine(false);
   const r=await page.evaluate(()=>{begin('free');const site=new RhineProps.Site(osmMgr,terrain,[]);site.water=(x,z)=>livingWorld._pointOnWater(x,z);
    const out={counts:rhineProps.counts,marks:rhineMarks.report(),...propProbe(rhineProps,groundY,it=>{if(/lastkahn/.test(it.kind))return livingWorld._pointOnWater(it.x,it.z)?null:'ashore';if(livingWorld._pointOnWater(it.x,it.z))return 'in the water';
     if(/leitungsmast|hecke|eiche$/.test(it.kind))return null;const t=site.tile(it.x,it.z);return site.blocked(it.x,it.z,t)?'on a road or house':null;})};
    window.find=(kind,near)=>{let list=rhineProps.items.filter(i=>i.kind===kind);if(near)list=list.sort((a,b)=>Math.hypot(a.x-near[0],a.z-near[1])-Math.hypot(b.x-near[0],b.z-near[1]));return list[0];};return out;});
   console.log('Rhine',JSON.stringify(r));report.rhine=r;
   const views={market:['requisite_marktstand',null,16,14,9],barrels:['requisite_weinfaesser',null,9,9,5],farm:['zivil_traktor',null,18,14,9],station:['requisite_gepaeckkarren','station',20,16,9],barge:['requisite_lastkahn',null,30,24,16],
     airfield:['us_panzer_kulisse',null,-60,46,20],german:['de_panzer_kulisse',null,-60,46,20],bridge:['verkohlt','bridge',60,50,34],avenue:['pappel',null,60,40,26],poles:['requisite_leitungsmast',null,36,26,14]};
   for(const [name,[kind,near,dx,dz,h]] of Object.entries(views)){if(only&&!only.includes(name))continue;
    const v=await page.evaluate(([kind,near,dx,dz,h])=>{const at=near==='bridge'?[realBridge.userData.x,realBridge.userData.z]:near==='station'?(()=>{const b=osmMgr.houses.batches.find(b=>/bahnhof/.test(b.kind));return b?[b.full[12],b.full[14]]:null;})():null;const it=find(kind,at);if(!it)return null;stand(it.x,it.z,dx,dz,h);snap();return {at:[Math.round(it.x),Math.round(it.z)],...snap(),drawn:drawnProbe(rhineProps,groundY),field:rhineProps.report().draws};},[kind,near,dx,dz,h]);
    console.log(name,JSON.stringify(v));(report.rhine.views??={})[name]=v;await shot(page,'rhine-'+name);assert(v&&!v.errors.length,name+': no shader errors '+v?.errors);assert.equal(v.drawn.off,0,name+': props stand on the ground');}
   assert.deepEqual(r.bad,{},'nothing stands on a road, in a house or in the river');assert.deepEqual(errors,[]);
  }
  if(want(2)){const {page,errors}=await pacific(false);
   const r=await page.evaluate(()=>{const w=okinawaWorld,F=w.props.field,g=(x,z)=>w.getSurfaceHeight(x,z);window.find=(kind,i=0)=>F.items.filter(t=>t.kind===kind)[i];
    window.look=(x,z,dx,dz,h,up=1.5)=>{const wx=x+OKINAWA_OFFSET_X,y=Math.max(0,g(x,z));camera.position.set(wx+dx,Math.max(y,g(x+dx,z+dz))+h,z+dz);P.pos.copy(camera.position);planeGroup.visible=false;camera.up.set(0,1,0);camera.lookAt(wx,y+up,z);camera.updateMatrixWorld(true);
     w.root.visible=true;w.detailTimer=0;w.update(1,x+dx,z+dz,camera.position.y);skyDome.position.copy(camera.position);if(typeof updateSea==='function')updateSea(.016);placePacificShadow(3);};
    return {counts:w.props.count,marks:w.props.marks.report(),...propProbe(F,g,it=>{if(it.fixed)return w.shoreDistance(it.x,it.z)>9?'on land':null;if(w.shoreDistance(it.x,it.z)<1)return 'in the sea';return null;})};});
   console.log('Okinawa',JSON.stringify(r));report.okinawa=r;
   const views={jetty:['steg',34,-26,15],boats:['netzgestell',20,-14,9],yard:['tonkruge',14,12,7],mill:['zuckerrohr',18,14,9],airfield:['jp_panzerkulisse',70,-50,26],beachhead:['us_panzerkulisse',46,40,24],shore:['gras',18,14,7],pines:['windkiefer',40,30,16],palms:['palme',30,24,12],banyan:['banyan',34,26,13]};
   for(const [name,[kind,dx,dz,h]] of Object.entries(views)){if(only&&!only.includes(name))continue;
    const v=await page.evaluate(([kind,dx,dz,h])=>{const it=find(kind);if(!it)return null;look(it.x,it.z,dx,dz,h);capture(()=>renderPacific());return {at:[Math.round(it.x),Math.round(it.z)],...capture(()=>renderPacific()),drawn:drawnProbe(okinawaWorld.props.field,(x,z)=>okinawaWorld.getSurfaceHeight(x,z)),field:okinawaWorld.props.field.report().draws};},[kind,dx,dz,h]);
    console.log(name,JSON.stringify(v));(report.okinawa.views??={})[name]=v;await shot(page,'okinawa-'+name);assert(v&&!v.errors.length,name+': no shader errors '+v?.errors);assert.equal(v.drawn.off,0,name+': props stand on the ground');}
   assert.deepEqual(r.bad,{},'nothing stands in the sea but boats and jetties');assert.deepEqual(errors,[]);
  }
  if(want(3)){const {page,errors}=await rhine(false);
   // the plants through the year; bombs leave modelled craters; the modelled traffic drives
   const out={};for(const season of ['autumn','winter','spring','summer']){const v=await page.evaluate(season=>{if(!window.begun){begin('free');window.begun=1;}applySeason(season);const it=rhineProps.items.find(i=>i.kind==='pappel');stand(it.x,it.z,70,50,24,4);snap();return {...snap(),leaf:propsPack.leaf.value.toArray().map(n=>+n.toFixed(2)),snow:propsPack.snow.value};},season);out[season]=v;await shot(page,'rhine-'+season);assert.deepEqual(v.errors,[]);}
   out.craters=await page.evaluate(()=>{const before=rhineMarks.report(),sum=r=>Object.values(r).reduce((a,b)=>a+(typeof b==='number'?b:0),0);const [x,z]=[ALLIED_AF_X+80,ALLIED_AF_Z+260];for(let i=0;i<9;i++)spawnCrater(x+(i%3)*16,z+(i/3|0)*16);const mid=sum(rhineMarks.report());stand(x+16,z+16,40,30,24);snap();const r={before:sum(before),mid,...snap()};return r;});await shot(page,'rhine-craters');
   out.craters.after=await page.evaluate(()=>{rhineMarks.clear();return Object.values(rhineMarks.report()).reduce((a,b)=>a+(typeof b==='number'?b:0),0);});
   out.traffic=await page.evaluate(()=>{const kinds={};livingWorld.installVehicleModels(worldVehicles.templates);for(const e of livingWorld.entities){const k=e.visual.userData.sourceModel;if(k)kinds[k]=(kinds[k]||0)+1;}return kinds;});
   // a landing meadow and the targets of a sortie are clear of props, poles and barges aside
   out.clear=await page.evaluate(async()=>{const r={};for(const id of ['rescue','courier','depot','buzz','hunt']){const i=MISSIONS.findIndex(m=>m.id===id);if(i<0){r[id]=null;continue;}await loadMissionSites(MISSIONS[i]);begin(id);updateRhineProps();
     const lz=typeof stsPlan==='function'&&stsKind(MISSIONS[i])?stsPlan(MISSIONS[i]).lz:null,near=(p,d)=>rhineProps.items.filter(t=>!t.hidden&&!/mast|kahn/.test(t.kind)&&Math.hypot(t.x-p.x,t.z-p.z)<d).length;
     r[id]={lz:lz?near(lz,60):null,targets:targets.length,inTargets:targets.reduce((n,t)=>n+near(t.group.position,8),0),hidden:rhineProps.items.filter(t=>t.hidden).length};}return r;});
   out.hook=await page.evaluate(()=>{const it=rhineProps.items.filter(i=>i.kind==='pappel')[900];targets.push({kind:'tank',group:{position:{x:it.x+2,z:it.z}}});updateRhineProps();const t=it.hidden;targets.pop();updateRhineProps();const back=it.hidden;stsClearTrees(it.x,it.z,20,20,30);return [t,back||'',it.hidden];});assert.deepEqual(out.hook,['target','','meadow']);
   for(const [id,c] of Object.entries(out.clear))if(c){assert(!c.lz,id+': meadow clear');assert.equal(c.inTargets,0,id+': targets clear');}
   console.log('Rhine year',JSON.stringify(out));report.rhineYear=out;assert(out.winter.snow>.5&&out.summer.snow===0,'snow on the props in winter only');assert(out.autumn.leaf.join()!==out.summer.leaf.join(),'autumn leaves');for(const k of ['limousine','pritsche','traktor'])assert(out.traffic[k]>0,k+' drives');
   assert.equal(out.craters.mid,out.craters.before+9,'nine bombs, nine marks');assert.equal(out.craters.after,out.craters.before,'a new sortie clears the bomb craters, not the old scars');assert.deepEqual(errors,[]);}
  if(want(4)){const {page,errors}=await rhine(true);
   const r=await page.evaluate(()=>{begin('free');const n={};livingWorld.group.traverse(o=>{if(o.isInstancedMesh&&o.visible)n[o.name||'?']=(n[o.name||'?']||0)+o.count;});const e=livingWorld.convoys?.[0]?.vehicles?.[0]?.group?.position;stand(ALLIED_AF_X,ALLIED_AF_Z+200,60,50,30);spawnCrater(ALLIED_AF_X+40,ALLIED_AF_Z+240);return {props:!!rhineProps,craters:craters.length,...snap()};});
   console.log('Rhine without the file',JSON.stringify(r));report.rhineMissing=r;assert.equal(r.props,false);assert.equal(r.craters,1,'the simple crater stands in');assert.deepEqual(r.errors,[]);assert.deepEqual(errors,[]);}
  if(want(5)){const {page,errors}=await pacific(true);
   const r=await page.evaluate(()=>{const w=okinawaWorld,names=[];w.root.traverse(o=>{if(o.isInstancedMesh&&/^Village (water jars|palm)/.test(o.name))names.push([o.name,o.visible,o.count]);});stand(60,60,30);return {props:!!w.props,names,...capture(()=>renderPacific())};});
   console.log('Okinawa without the file',JSON.stringify(r));report.okinawaMissing=r;assert.equal(r.props,false);assert(r.names.length>1&&r.names.every(n=>n[1]&&n[2]>0),'the simple jars and palms stand');assert.deepEqual(r.errors,[]);assert.deepEqual(errors,[]);}
 }finally{await browser?.close();server.close();}
 if(!PART)fs.writeFileSync(path.join(root,'app/release/props-browser.json'),JSON.stringify(report,null,1)+'\n');
 console.log('Props WebGL: passed'+(PART?' (part '+PART+')':'')+'.');
})().catch(e=>{console.error(e);process.exit(1);});

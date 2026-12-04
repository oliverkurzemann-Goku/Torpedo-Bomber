/* Build 301: seasons and ground tracks in the real Rhine game - winter snow on the ground and roofs, bare trees, rain becomes snow, the hidden tanks of the Tank Hunt are reached by tracks that lie on the rendered ground (also after terrain detail changes), a "fresh tracks" call, live tracks behind scattering tanks and moving columns, and summer is unchanged. Writes app/release/season-tracks-browser.json and test-visuals/build301-*.png. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Season WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote']});
 const report={};
 try{
  const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(900000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.__intel=true;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=season&surprises=off');
  await page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:200});
  await page.waitForFunction(()=>['panzer4','jagdpanther','tigerGrey'].every(k=>worldVehicles?.templates?.has(k)),null,{polling:500,timeout:300000}).catch(()=>{});
  await page.evaluate(async()=>{await ensureModel('p47');renderer.setPixelRatio(.5);renderer.shadowMap.enabled=false;if(typeof flightQuality!=='undefined')flightQuality.enabled=false;
   window.said=[];const r=radioSay;radioSay=m=>{said.push(m);r(m);};
   window.begin=(id,diff,seasonName)=>{document.getElementById('seasonMenu').value=seasonName;diffIdx=diff;const i=MISSIONS.findIndex(m=>m.id===id);selectedMission=i;showBrief(i);
    const brief=document.getElementById('brText').innerHTML;startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);state=ST.FLIGHT;said.length=0;return {i,brief};};
   window.hover=(x,z,agl)=>{P.pos.set(x,groundY(x,z)+agl,z);P.onGround=false;P.alive=true;P.hull=1e6;};
   window.trackFit=()=>{let worst=0,n=0;for(const s of groundTracks.segments()){const mx=(s.x0+s.x1)/2,mz=(s.z0+s.z1)/2;worst=Math.max(worst,Math.abs(s.h-terrain.getRenderedHeight(mx,mz)));n++;}return {worst,n};};
   window.shot=(x,z,h,look,hide)=>{camera.position.set(x,groundY(x,z)+h,z);camera.up.set(0,1,0);camera.lookAt(look.x,groundY(look.x,look.z),look.z);camera.updateMatrixWorld(true);
    terrain.updateLOD(x,z,1);for(let k=0;k<40;k++)terrain.updateLOD(x,z,.05);updateContentVisibility(x,z);groundTracks?.update(1e5);
    if(hide)for(const o of hide)o.visible=false;renderer.render(scene,camera);if(hide)for(const o of hide)o.visible=true;
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,hh=gl.drawingBufferHeight,px=new Uint8Array(w*hh*4);gl.readPixels(0,0,w,hh,gl.RGBA,gl.UNSIGNED_BYTE,px);
    let lum=0;for(let i=0;i<px.length;i+=4)lum+=(px[i]+px[i+1]+px[i+2])/3;return {w,h:hh,px:Array.from(px),lum:lum/(w*hh)};};});

  // ---- summer (automation default): nothing changes ----
  const S=await page.evaluate(()=>{document.getElementById('seasonMenu').value='auto';const b=begin('hunt',1,'auto');
   return {season,snow:terrain.season.seasonSnow.value,roofMap:!!osmMgr.roofMat.map,decid:osmMgr.deciduousMat.color.getHex(),decidBase:osmMgr.deciduousMat.userData.seasonBase.color,brief:/SEASON/.test(b.brief),
     trails:hunt.trails.length,laid:groundTracks.counts().laid,opacity:groundTracks.material.opacity};});
  assert.equal(S.season,'summer','automation keeps summer');assert.equal(S.snow,0);assert.ok(S.roofMap,'roof texture kept in summer');
  assert.equal(S.decid,S.decidBase,'summer leaves unchanged');assert.ok(S.trails>=2&&S.laid>40,'summer: the hidden groups still have tracks '+JSON.stringify(S));
  report.summer=S;

  // ---- winter ----
  const W=await page.evaluate(()=>{const b=begin('hunt',1,'winter');const tanks=targets.filter(t=>t.kind==='tank');
   const ends=hunt.trails.map(tr=>{const ks=tanks.filter(t=>t.groupKey===tr.key);return Math.max(...ks.map(t=>Math.min(...tr.points.map(p=>Math.hypot(p[0]-t.group.position.x,p[1]-t.group.position.z)))));});
   const wet=groundTracks.segments().filter(s=>livingWorld._pointOnWater((s.x0+s.x1)/2,(s.z0+s.z1)/2)).length;
   const starts=hunt.trails.map(tr=>Math.min(...tr.points.map(p=>Math.hypot(p[0]-tr.start.x,p[1]-tr.start.z))));
   return {season,snow:terrain.season.seasonSnow.value,roofMap:!!osmMgr.roofMat.map,roof:osmMgr.roofMat.color.getHex(),decid:osmMgr.deciduousMat.color.getHex(),
    road:osmMgr.roadMat.color.getHex(),brief:/SEASON<\/b> Winter/.test(b.brief),status:(hover(AF_X+3000,AF_Z,400),updateEuropeOperation(.01),document.getElementById('opsStatus').textContent),
    trails:hunt.trails.length,groups:hunt.plan.groups.length,laid:groundTracks.counts().laid,ends,starts,wet,fit:trackFit(),opacity:groundTracks.material.opacity,weather,
    rainBecomes:[0,1,2,3,4,5].map(()=>Season.weatherFor('winter','rain'))};});
  assert.equal(W.season,'winter');assert.equal(W.snow,1);assert.equal(W.roofMap,false,'snow roofs lose the tile texture');assert.equal(W.roof,0xc3c8cd);
  assert.equal(W.decid,0x8c8781,'bare broadleaf crowns');assert.ok(W.brief,'briefing names the season');assert.match(W.status,/^WINTER · /);
  assert.equal(W.trails,W.groups,'one track per hidden group');assert.ok(W.laid>60);
  assert.ok(W.ends.every(d=>d<12),'tracks end at the tanks '+W.ends);assert.equal(W.wet,0,'no track on water');
  assert.ok(W.fit.worst<.06,'tracks on the rendered ground '+JSON.stringify(W.fit));assert.ok(W.opacity>.8);
  assert.ok(W.rainBecomes.every(w=>w==='snow'));assert.ok(W.weather!=='rain'&&W.weather!=='squall');
  report.winter=W;

  // ---- tracks stay on the ground through terrain detail changes ----
  const L=await page.evaluate(()=>{const tr=hunt.trails[0],p=tr.points[0];
   for(const f of [[p[0]+9000,p[1]+9000],[p[0],p[1]],[p[0]-7000,p[1]+3000],[p[0],p[1]]]){terrain.updateLOD(f[0],f[1],1);for(let k=0;k<60;k++){terrain.updateLOD(f[0],f[1],.05);groundTracks.update(400);}}
   return trackFit();});
  assert.ok(L.worst<.06,'tracks follow LOD changes '+JSON.stringify(L));report.lod=L;

  // ---- pictures: snow is white, the tracks show dark on it ----
  const P1=await page.evaluate(()=>{const tr=hunt.trails[0],p=tr.points[Math.floor(tr.points.length*.5)],q=tr.points[Math.min(tr.points.length-1,Math.floor(tr.points.length*.5)+6)];
   const look={x:p[0],z:p[1]},cam={x:p[0]-40,z:p[1]-40};
   const a=shot(cam.x,cam.z,140,look),b=shot(cam.x,cam.z,140,look,[groundTracks.mesh]);
   let changed=0,dark=0;for(let i=0;i<a.px.length;i+=4){const d=Math.abs(a.px[i]-b.px[i])+Math.abs(a.px[i+1]-b.px[i+1])+Math.abs(a.px[i+2]-b.px[i+2]);if(d>30){changed++;if(a.px[i]<b.px[i])dark++;}}
   window.__shotW=a;return {changed,dark,lum:a.lum,cam,look};});
  assert.ok(P1.changed>150&&P1.dark>P1.changed*.6,'tracks visible and darker than the snow '+JSON.stringify({c:P1.changed,d:P1.dark}));
  const PS=await page.evaluate(({cam,look})=>{applySeason('summer');const s=shot(cam.x,cam.z,140,look);applySeason('winter');const w=shot(cam.x,cam.z,140,look);window.__shotS=s;window.__shotW=w;return {summer:s.lum,winter:w.lum};},{cam:P1.cam,look:P1.look});
  assert.ok(PS.winter>PS.summer+25,'winter ground much brighter than summer '+JSON.stringify(PS));
  report.pictures={tracks:{changed:P1.changed,dark:P1.dark},lum:PS};
  for(const [name,key] of [['winter','__shotW'],['summer','__shotS']]){
   const img=await page.evaluate(k=>{const s=window[k],c=document.createElement('canvas');c.width=s.w;c.height=s.h;const g=c.getContext('2d'),d=g.createImageData(s.w,s.h);
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const a=((s.h-1-y)*s.w+x)*4,b=(y*s.w+x)*4;for(let k2=0;k2<4;k2++)d.data[b+k2]=s.px[a+k2];}g.putImageData(d,0,0);return c.toDataURL('image/png');},key);
   fs.mkdirSync(path.join(root,'test-visuals'),{recursive:true});fs.writeFileSync(path.join(root,'test-visuals/build301-tracks-'+name+'.png'),Buffer.from(img.split(',')[1],'base64'));
  }

  // ---- the "fresh tracks" call and live tracks ----
  const C=await page.evaluate(()=>{begin('hunt',1,'winter');const tr=hunt.trails[0],p=tr.points[0];
   hover(p[0]+500,p[1],250);updateTrackCalls();const call=said.find(m=>/FRESH TRACKS IN THE SNOW/.test(m));
   const t=targets.find(t=>t.kind==='tank'&&t.groupKey==='tank#1')||targets.find(t=>t.kind==='tank');const before=groundTracks.counts().live;
   huntScatter(t);for(let k=0;k<400;k++)updateHunt(.05);const afterScatter=groundTracks.counts().live;
   const e=livingWorld.entities.find(e=>e.kind==='truck'&&e.alive);const lp=e.last;hover(lp.x+200,lp.z,300);
   for(let k=0;k<300;k++){livingWorld.update(.05,P.pos.x,P.pos.z);P.pos.x=e.last.x+200;P.pos.z=e.last.z;updateGroundTracks(.05);}
   const live=groundTracks.counts().live,fit=trackFit();
   weather='snow';applyWeather();updateSnow(.02);updateSnow(.02);
   return {call,before,afterScatter,column:live-afterScatter,fit,snowMesh:!!snowMesh&&snowMesh.visible,fog:scene.fog.color.getHex(),label:FlightOps.wx('snow').label};});
  assert.ok(C.call,'fresh tracks call '+JSON.stringify(C));assert.ok(C.afterScatter>C.before,'scattering tanks leave tracks');
  assert.ok(C.column>5,'a moving column leaves tracks '+C.column);assert.ok(C.snowMesh,'falling snow');assert.ok(C.fit.worst<.06,'live tracks on the ground (lift kept) '+JSON.stringify(C.fit));
  report.calls=C;

  // ---- autumn and spring colours, back to summer restores everything ----
  const A=await page.evaluate(()=>{const out={};for(const s of ['autumn','spring','summer']){applySeason(s);out[s]={base:osmMgr.deciduousMat.userData.seasonBase.color,hedgeBase:livingWorld.mat.hedge.userData.seasonBase.color,decid:osmMgr.deciduousMat.color.getHex(),roofMap:!!osmMgr.roofMat.map,snow:terrain.season.seasonSnow.value,tint:terrain.season.seasonTint.value.toArray(),hedge:livingWorld.mat.hedge.color.getHex()};}return out;});
  assert.notEqual(A.autumn.decid,A.summer.decid);assert.equal(A.summer.decid,A.summer.base);assert.ok(A.summer.roofMap);assert.deepEqual(A.summer.tint,[1,1,1]);assert.equal(A.summer.hedge,A.summer.hedgeBase);
  assert.notEqual(A.autumn.hedge,A.summer.hedge);report.seasons=A;
  assert.deepEqual(errors,[],'page errors');
  fs.writeFileSync(path.join(root,'app/release/season-tracks-browser.json'),JSON.stringify(report,null,1));
  console.log('Season/tracks browser: OK',JSON.stringify({summer:report.summer.laid,winter:{laid:report.winter.laid,ends:report.winter.ends,fit:report.winter.fit},lod:report.lod,pictures:report.pictures,calls:{call:report.calls.call,live:[report.calls.before,report.calls.afterScatter,report.calls.column]}}));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

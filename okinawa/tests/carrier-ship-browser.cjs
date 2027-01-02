/* Build 333-336: USS Enterprise and Kaga in the real Pacific game (SwiftShader), each as the player's own deck and as the target of a sortie.
 * CARRIER=enterprise or CARRIER=kaga runs one ship only.
 * Her textures arrive full size on a touch device, the frame loop swaps near and far form and turns the radar, the elevators are flush on the
 * approach and work with a clear deck, no shader errors. Build 336: 19 (Enterprise) and 20 (Kaga) aircraft parked on deck, only the starboard row for the wide types. Pictures test-visuals/build336-*.png. Writes app/release/carrier-ship-browser.json. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Carrier WebGL: skipped locally (no Chrome).');process.exit(0);}
const types={'.js':'application/javascript','.css':'text/css','.html':'text/html','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
const SHIPS={
 enterprise:{own:"/Sortie 3\\b/.test(m.title)",hull:'carrierModel',target:"m.ijn==='kate'&&/Hammer/.test(m.title+m.sub)",is:"s.def.model==='enterprise'",exhaust:2,radar:true},
 kaga:{own:'m.defend',hull:'ijnCarrierModel',target:"/Sortie 3\\b/.test(m.title)",is:"s.def.type==='cruiser'&&!s.def.model",exhaust:1,radar:false}
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const shots=path.join(root,'test-visuals');fs.mkdirSync(shots,{recursive:true});
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const check=async kind=>{
   const page=await browser.newPage({viewport:{width:1194,height:660},hasTouch:true,deviceScaleFactor:1}),errors=[],report={};const S=SHIPS[kind];page.setDefaultTimeout(600000);
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|shader|WebGL/i.test(m.text()))errors.push(m.text().slice(0,300));});
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('tc_pacific_scenery','ultra');localStorage.setItem('graphicsQuality','high');});
   await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?v=337&surprises=off');await page.waitForFunction(()=>state===ST.MENU,null,{polling:200});
   await page.evaluate(S=>{window.ownShip=()=>S.hull==='carrierModel'?carrierModel:ijnCarrierModel;window.targetShip=()=>ships.find(new Function('s','return '+S.is));},S);
   const begin=find=>page.evaluate(async f=>{const i=MISSIONS.findIndex(new Function('m','return '+f));renderer.setPixelRatio(1);await prepareOkinawa();await preparePacificModels(MISSIONS[i]);await carrierOutfitting.ready();startMission(i);finishCarrierIntro();hideOverlays();state=ST.FLIGHT;
    for(const e of document.querySelectorAll('body > *'))if(!e.contains(renderer.domElement))e.style.visibility='hidden';frameIntervalForGraphics=1/30;},find);
   // one frame of the game with the camera at an offset from the ship; the aircraft hangs well clear
   const view=(who,at,to,frames=1)=>page.evaluate(([who,at,to,frames])=>{const ship=who==='own'?ownShip():targetShip().group;ship.updateMatrixWorld(true);
    const h=who==='own'?0:ship.rotation.y-Math.PI/2,c=Math.cos(h),s=Math.sin(h),place=v=>new THREE.Vector3(ship.position.x+v[0]*c+v[2]*s,v[1],ship.position.z-v[0]*s+v[2]*c);
    camera.up.set(0,1,0);camera.position.copy(place(at));camera.lookAt(place(to));camera.updateMatrixWorld(true);if(typeof skyDome!=='undefined')skyDome.position.copy(camera.position);
    sea.position.x=camera.position.x;sea.position.z=camera.position.z;seaUltraGrid?.position.copy(sea.position);for(let i=0;i<frames;i++)renderPacific();
    const part=n=>{let hit=null;ship.traverse(o=>{if(!hit&&o.name===n)hit=o;});return hit;};
    return {near:part('Near').visible,far:part('Far').visible,solidDrawn:part('Collision').visible,radar:part('Radar_1')?+part('Radar_1').rotation.y.toFixed(3):null,lifts:[1,2,3].map(k=>+(part('Elevator_'+k).position.y).toFixed(2))};},[who,at,to,frames]);
   const parked=who=>page.evaluate(who=>{const ship=who==='own'?ownShip():targetShip().group,out={near:0,far:0,equipment:0};ship.traverse(o=>{if(!o.visible)return;if(o.isInstancedMesh&&/^carrier-parked/.test(o.name))out[/-far$/.test(o.name)?'far':'near']+=o.count;if(/^carrier-deck-equipment/.test(o.name))out.equipment++;});return out;},who);
   const shot=n=>page.screenshot({path:path.join(shots,'build336-'+kind+'-'+n+'.png')});

   await begin(S.own);
   const loaded=await page.evaluate(()=>{const sizes={};ownShip().traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material))for(const k of ['map','normalMap'])if(m[k]?.image)sizes[m.name+' '+k]=m[k].image.width;});
    return {sizes,exhaust:(()=>{let n=0;ownShip().traverse(o=>{if(o.userData.shipExhaust)n++;});return n;})(),deck:[-100,-40,0,60,100].map(x=>+carrierDeckHeight(carrierX+x,0).toFixed(3))};});
   assert.equal(Math.max(...Object.values(loaded.sizes)),2048,'full textures on a touch device '+JSON.stringify(loaded.sizes));assert.equal(loaded.exhaust,S.exhaust);assert(loaded.deck.every(y=>Math.abs(y-loaded.deck[0])<.01),'level deck '+loaded.deck);report.loaded=loaded;
   // approach with wheels and hook down: flush deck, near form
   await page.evaluate(()=>{P.alive=true;P.onDeck=false;P.deckRun=P.arrestRun=null;P.gear=P.gearTgt=1;P.pos.set(carrierX-420,70,0);planeGroup.visible=false;});
   const a=await view('own',[-165,30,-4],[-60,17,0],25);report.approach=a;await shot('approach');assert(a.near&&!a.far&&!a.solidDrawn);
   const row=await view('own',[-20,33,-34],[45,17,4]);report.parked=await parked('own');const own=await page.evaluate(kind=>{const l=CarrierOutfitting.LAYOUT[kind];return l.starboard.length+(CarrierOutfitting.wide(pacificKind())?0:l.port.length);},kind);await shot('parked');assert(row.near&&report.parked.near+report.parked.far===own&&report.parked.near>=own*.5&&report.parked.equipment>3,'a working deck '+JSON.stringify(report.parked));
   const flush=a.lifts;
   // clear deck: wheels up, far from the ship; 60 s of frames without drawing them all
   await page.evaluate(()=>{P.gear=P.gearTgt=0;P.hook=P.hookTgt=0;P.pos.set(carrierX+2500,400,900);camera.position.set(carrierX+60,40,0);for(let i=0;i<58*20;i++){CarrierShip.update(ownShip(),camera.position,.05,{elevators:carrierElevators()});if(i%10===0){let y;ownShip().traverse(o=>{if(o.name==='Elevator_1')y=o.position.y;});if(y<CarrierShip.parts(ownShip()).elevators[0].top-6.8)break;}}});
   const e=await view('own',[60,34,-22],[80,14,0]);report.elevator=e;await shot('elevator');assert(e.lifts[0]<flush[0]-6.7,'platform 1 went down '+e.lifts);
   await page.evaluate(()=>{P.gear=P.gearTgt=1;P.hook=P.hookTgt=1;P.pos.set(carrierX-900,90,0);for(let i=0;i<92;i++)CarrierShip.update(ownShip(),camera.position,.05,{elevators:carrierElevators()});});
   const back=await view('own',[60,34,-22],[80,14,0]);report.calledUp=back.lifts;assert.deepEqual(back.lifts,flush,'wheels down: flush again');if(S.radar)assert.notEqual(back.radar,e.radar,'the radar turns');
   await view('own',S.radar?[70,44,58]:[92,36,54],S.radar?[20,25,12]:[46,24,13]);await shot('island');
   const f=await view('own',[-1500,120,500],[0,20,0]);report.far=f;assert(f.far&&!f.near,'simple form past 1 300 m');assert.deepEqual(await parked('own'),{near:0,far:own,equipment:0});

   await begin(S.target);
   const target=await page.evaluate(()=>{const s=targetShip();if(!s)return null;const g=s.group;P.alive=true;P.onDeck=false;P.pos.set(g.position.x+600,60,g.position.z+700);const guns=[];for(let i=0;i<40;i++)guns.push(CarrierShip.muzzle(THREE,g,P.pos).toArray());
    return {spread:new Set(guns.map(v=>v.map(n=>n.toFixed(1)).join())).size,low:Math.min(...guns.map(v=>v[1])),high:Math.max(...guns.map(v=>v[1])),scale:g.scale.x};});
   assert(target&&target.spread>6&&target.low>5&&target.high<45,'her guns fire from many places '+JSON.stringify(target));report.target=target;
   const t=await view('target',[150,45,-130],[0,14,0],5);report.targetView=t;await shot('target');{const n=await parked('target');assert.equal(n.near+n.far,kind==='kaga'?20:19,'the target has aircraft on deck too');}assert(t.near&&!t.solidDrawn);
   assert.deepEqual(errors,[]);console.log(kind,JSON.stringify(report));await page.close();return report;
  };
  const all={};for(const kind of (process.env.CARRIER||'enterprise,kaga').split(','))all[kind]=await check(kind);
  if(!process.env.CARRIER)fs.writeFileSync(path.join(root,'app/release/carrier-ship-browser.json'),JSON.stringify(all,null,1)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

/* Build 336: taking off from either carrier no wing tip comes near a parked aircraft, a deck hand, the equipment or the island.
 * The real game, all six types: the outline of the player's aircraft over the whole deck run against everything that stands ahead of the start position.
 * CLEAR_TYPES=avenger,kate runs a part; CLEAR_OLD=1 measures without asserting. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/opt/pw-browsers/chromium','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Deck clearance: skipped locally (no Chrome).');process.exit(0);}
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403).end();return;}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(b);});});
(async()=>{
 await new Promise(y=>server.listen(0,'127.0.0.1',y));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),report={};
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true}),errors=[];page.setDefaultTimeout(240000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto('http://127.0.0.1:'+server.address().port+'/torpedo-carrier.html?campaign=1');await page.waitForFunction(()=>state===ST.MENU,null,{polling:200});
  await page.evaluate(()=>{renderer.setPixelRatio(.25);renderer.shadowMap.enabled=false;
   // every 8 cm of every triangle in ship coordinates (z bow, x port, y above the deck): the deck pitches and rolls
   window.points=(object,use,skip)=>{const ship=isIJN()?ijnCarrierModel:carrierModel,floor=isIJN()?21.2:16.85,inverse=new THREE.Matrix4();ship.updateMatrixWorld(true);inverse.copy(ship.matrixWorld).invert();const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],p=new THREE.Vector3(),m=new THREE.Matrix4(),k={Int16Array:32767,Int8Array:127,Uint16Array:65535,Uint8Array:255};object.updateMatrixWorld(true);
    (function walk(o){if(!o.visible||skip?.(o))return;for(const c of o.children)walk(c);if(!o.isMesh)return;const a=o.geometry.attributes.position,q=a.normalized?k[(a.data||a).array.constructor.name]:1,ix=o.geometry.index,n=ix?ix.count:a.count;
     for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);}else m.copy(o.matrixWorld);m.premultiply(inverse);
      for(let t=0;t<n;t+=3){for(let c=0;c<3;c++){const j=ix?ix.getX(t+c):t+c;v[c].set(a.getX(j)/q,a.getY(j)/q,a.getZ(j)/q).applyMatrix4(m);}
       if(Math.min(v[0].y,v[1].y,v[2].y)>floor+7||Math.max(v[0].y,v[1].y,v[2].y)<floor+.1)continue;
       const s=Math.max(1,Math.min(200,Math.ceil(Math.max(v[0].distanceTo(v[1]),v[1].distanceTo(v[2]),v[2].distanceTo(v[0]))/.08)));
       for(let x=0;x<=s;x++)for(let y=0;x+y<=s;y++){p.set(0,0,0).addScaledVector(v[0],x/s).addScaledVector(v[1],y/s).addScaledVector(v[2],1-(x+y)/s);p.y-=floor;use(p,o);}}}})(object);};
  });
  for(const type of (process.env.CLEAR_TYPES||'avenger,sbd,corsair,zero,val,kate').split(',')){
   const index=await page.evaluate(t=>MISSIONS.findIndex(m=>!m.free&&!m.qual&&!m.pby&&!m.custom&&missionKind(m)===t),type);assert(index>=0,type);
   await page.evaluate(i=>{document.querySelectorAll('#missionSel .chip')[i].click();document.getElementById('startBtn').click();},index);
   await page.locator('#launchBtn').waitFor({state:'visible'});await page.locator('#launchBtn').click();
   await page.evaluate(()=>carrierOutfitting.ready());await page.waitForFunction(()=>{updatePlaneMesh(0);return carrierAircraftReady()&&state===ST.LAUNCH;},null,{polling:200});
   const r=await page.evaluate(()=>{
    clock.getDelta=()=>.05;const draw=GameRuntime.render;finishCarrierIntro();animateFrame();
    const ship=isIJN()?ijnCarrierModel:carrierModel,model=isDefend()?playerZero:isSBD()?playerSBD:planeGroup,start=P.pos.x-carrierX,world=P.pos.z,line=P.deckLine??-world,lateral=()=>ship.worldToLocal(P.pos.clone()).x;
    // Outline of the aircraft in 10 cm steps of height: the outermost point on each side, over the deck run.
    const mine=new Map(),bin=y=>Math.floor(y*10),outline=()=>points(planeGroup,p=>{const b=bin(p.y),e=mine.get(b)||[0,0];e[0]=Math.min(e[0],p.x);e[1]=Math.max(e[1],p.x);mine.set(b,e);},o=>o.name==='shadowBlob');
    outline();
    // Everything ahead of the start position and higher than 50 cm (the wheels run between the markings). Camera beside the deck, so the full forms are drawn.
    const near=[],names={};let parked=0;
    const collect=what=>points(what,(p,o)=>{if(p.z<start-6||p.z>BOW_X||p.y<.5)return;let n=o.name||'';for(let q=o;q&&!n;q=q.parent)n=q.name;(names[n]??=new Map());const side=p.x<line?0:1,b=bin(p.y),k=b*2+side,d=Math.abs(p.x);const old=names[n].get(k);if(old===undefined||d<old)names[n].set(k,d);},
     o=>o.name==='Far'||o.userData.shipProxy||(o.isGroup&&o===planeGroup)||/deckCrew/.test(o.name)&&what===ship);
    carrierOutfitting.update(ship,new THREE.Vector3(carrierX+40,DECK_Y+4,0),1,deckActivity.crew[0].pose,pacificKind());CarrierShip.update(ship,new THREE.Vector3(carrierX,DECK_Y+4,0),0);
    collect(ship);const seen={};ship.traverse(o=>{if(o.isInstancedMesh&&o.visible&&/parked/.test(o.name)){parked+=o.count;seen[o.name]=(seen[o.name]||0)+o.count;}});
    for(let i=0;i<8;i++){deckActivity.update(5,{visible:true,launching:true});collect(deckActivity.group);}
    P.throttle=1;setThrottleUI(1);GameRuntime.render=()=>true;let drift=0;
    try{for(let i=0;i<600&&state===ST.LAUNCH;i++){animateFrame();if(state===ST.LAUNCH){drift=Math.max(drift,Math.abs(lateral()-line));if(i%20===19&&P.pos.x-carrierX<BOW_X-10)outline();}}}finally{GameRuntime.render=draw;}
    // Gap at the same height, 20 cm up and down
    const gaps={};for(const [n,cells] of Object.entries(names))for(const [k,d] of cells){const b=k>>1,side=k&1;for(let j=b-2;j<=b+2;j++){const m=mine.get(j);if(!m)continue;const g=side?d-m[1]:d+m[0];if(gaps[n]===undefined||g<gaps[n])gaps[n]=+g.toFixed(2);}}
    let half=[0,0];for(const m of mine.values()){half[0]=Math.min(half[0],m[0]);half[1]=Math.max(half[1],m[1]);}
    return {line,drift,parked,seen,half:half.map(v=>+v.toFixed(2)),span:+((half[1]-half[0])/2).toFixed(2),table:CarrierOutfitting.HALF?.[pacificKind()],airborne:state===ST.FLIGHT,gaps:Object.fromEntries(Object.entries(gaps).sort((a,b)=>a[1]-b[1]).slice(0,5))};
   });
   report[type]=r;console.log(type,JSON.stringify(r));
   if(!process.env.CLEAR_OLD){
    assert(r.airborne&&r.drift<.12,type+' runs straight down the deck and flies');assert(Math.abs(r.span-r.table)<.25,type+' half span as in the table (the deck rolls a little under her)');
    assert(r.parked>=8,type+': aircraft on deck');assert(Object.keys(r.gaps).length>=3,'things were measured');
    for(const [n,g] of Object.entries(r.gaps))assert(g>(/parked/.test(n)?1.5:.3),type+' clears '+n+' by '+g);
   }
   await page.evaluate(()=>exitToMenu());
  }
  assert.deepEqual(errors,[]);if(!process.env.CLEAR_TYPES&&!process.env.CLEAR_OLD)fs.writeFileSync(path.join(root,'app/release/deck-clearance-browser.json'),JSON.stringify(report,null,1)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

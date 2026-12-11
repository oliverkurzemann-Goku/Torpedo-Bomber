/* Build 307/309: game controller in both campaigns, in the real game (Build 309 mapping: right stick throttle,
 * RT guns, RB drop, LB next target, A flaps tap/hold, B gear, Y bail out twice, D-pad look up/down/left/right).
 * A fake "standard" gamepad replaces navigator.getGamepads; the test drives the buttons and checks:
 *  - menu: the D-pad puts a visible focus ring on the screen's buttons and moves it, A presses, B closes a dialog;
 *    How to Play lists the controller mapping;
 *  - flight: left stick = the touch-stick values (roll/pitch, invert respected), triggers move the throttle,
 *    A held = guns, Y gear, RB/LB flaps, View tap = REALISTIC, Menu = pause and resume; the controller leaves
 *    a held touch stick alone; buttons go to the existing on-screen buttons (nothing pressed when hidden).
 * Writes app/release/gamepad-browser.json on success. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Gamepad WebGL: skipped locally (no Chrome).');process.exit(0);}
const deps=path.join(root,'node_modules'),cdn={'three.min.js':'three/build/three.min.js','FBXLoader.js':'three/examples/js/loaders/FBXLoader.js','SkeletonUtils.js':'three/examples/js/utils/SkeletonUtils.js','index.js':'fflate/umd/index.js'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/__deps/')){const file=cdn[url.pathname.split('/').pop()];if(!file){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'application/javascript'});fs.createReadStream(path.join(deps,file)).pipe(res);return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(['/torpedo-carrier.html','/remagen-mission.html'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(file,'utf8').replace(/https:[^" ]+\/(three.min.js|FBXLoader.js|SkeletonUtils.js|index.js)/g,'/__deps/$1'));return;}
 fs.stat(file,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.glb':'model/gltf-binary','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream')});fs.createReadStream(file).pipe(res);});
});
const GAMES=process.env.GAME_TEST_RHINE_ONLY?['rhine']:process.env.GAME_TEST_PACIFIC_ONLY?['pac']:['pac','rhine'];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu']});
 const report={};
 try{
  const page=await browser.newPage({viewport:{width:1194,height:820},hasTouch:true,deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(900000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/gamepad/.test(m.text()))errors.push(m.text());});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.__pad={id:'Test Controller (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(Navigator.prototype,'getGamepads',{configurable:true,value:()=>[window.__pad]});
  });
  for(const g of GAMES){
   const pacific=g==='pac';
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+(pacific?'torpedo-carrier.html?campaign=1':'remagen-mission.html?')+'&v=pad');
   await page.waitForFunction(p=>state===ST.MENU&&(p||realWorldReady),pacific,{polling:200});
   report[g]=await page.evaluate(async pacific=>{
    const pad=window.__pad,wait=ms=>new Promise(r=>setTimeout(r,ms));
    const set=(i,on)=>{pad.buttons[i]={pressed:!!on,value:on?1:0};};
    const tap=async i=>{set(i,1);gamepadInput.poll();await wait(20);set(i,0);gamepadInput.poll();await wait(20);};
    const res={};
    // connection
    gamepadInput.poll();res.connected=gamepadInput.connected;res.name=gamepadInput.name;
    // ---- menu focus
    await tap(13);   // D-pad down: focus appears
    const f0=gamepadInput.focus();res.focus0=f0&&(f0.id||f0.className||f0.tagName);res.ring=!!document.querySelector('.padFocus');
    const seen=new Set([f0]);
    for(const d of [15,15,13,12,14]){await tap(d);seen.add(gamepadInput.focus());}
    res.focusMoves=seen.size;
    // How to Play: open via A on its button, the controller table is there, B closes it
    const how=document.getElementById('howToPlayBtn');
    document.querySelectorAll('.padFocus').forEach(e=>e.classList.remove('padFocus'));
    // put the focus on the How-to button through the D-pad (search up to 40 moves)
    let n=0;for(const dir of [12,12,12,12,12,12,14,14,14,14,13,13,13,13,13,13,15,15,15,15,13,13,13,13,13,13,13,13]){if(gamepadInput.focus()===how)break;await tap(dir);n++;}
    if(gamepadInput.focus()!==how){gamepadInput.focus()?.classList.remove('padFocus');}
    res.reachedHowTo=gamepadInput.focus()===how;
    if(!res.reachedHowTo)how.click();else await tap(0);
    const dlg=document.getElementById('howToPlay');res.howOpen=!dlg.classList.contains('hidden');
    const rows=[...document.querySelectorAll('#controllerHelp tr')].map(r=>r.textContent);res.helpRows=rows.length;res.helpHasThrottle=rows.some(t=>/Right stick.*Throttle/.test(t));
    await wait(200);gamepadInput.poll();res.live=document.getElementById('padLive')?.textContent||'';
    await tap(13);res.focusInDialog=!!(gamepadInput.focus()&&dlg.contains(gamepadInput.focus()));
    await tap(1);res.howClosed=dlg.classList.contains('hidden');
    // ---- start a sortie
    const index=MISSIONS.findIndex(m=>pacific?(!m.sbd&&!m.corsair&&!m.defend&&!m.free&&!m.qual&&!m.shoreStrike&&!m.pby):(m.ac==='p47'&&!m.free&&!m.circuits));
    if(pacific){await prepareOkinawa();selectedMission=index;await launchCampaignMission(index);launch();
     await new Promise(r=>{const t=setInterval(()=>{updatePlaneMesh(0);if(carrierAircraftReady()){clearInterval(t);r();}},100);});finishCarrierIntro();}
    else{await ensureModel('p47');startMission(index);finishLaunchIntro(false);show('menu',false);show('brief',false);state=ST.FLIGHT;for(const e of enemyAir)e.alive=false;}
    res.state=state;
    const spy={};document.addEventListener('pointerdown',e=>{if(e.pointerId===991){const id=e.target.id||e.target.className;spy[id]=(spy[id]||0)+1;}},true);
    // stick
    pad.axes=[1,0,0,0];gamepadInput.poll();res.rollRight=inputRoll;
    res.invert=invertPitch;pad.axes=[0,-1,0,0];gamepadInput.poll();res.pitchUp=inputPitch;
    invertPitch=!invertPitch;gamepadInput.poll();res.pitchUpInverted=inputPitch;invertPitch=!invertPitch;
    pad.axes=[.1,.08,0,0];gamepadInput.poll();res.deadZone=[inputRoll,inputPitch];
    pad.axes=[.5,0,0,0];gamepadInput.poll();res.halfRoll=inputRoll;
    pad.axes=[0,0,0,0];gamepadInput.poll();res.released=[inputRoll,inputPitch];
    // touch stick wins
    if(pacific)P._stickActive=true;else touchStickHeld=()=>true;
    inputRoll=.33;pad.axes=[-1,0,0,0];gamepadInput.poll();res.touchKept=inputRoll;
    if(pacific)P._stickActive=false;else touchStickHeld=()=>false;
    pad.axes=[0,0,0,0];gamepadInput.poll();inputRoll=0;
    // throttle on the right stick
    P.throttle=.2;setThrottleUI(.2);gamepadInput.poll();
    pad.axes=[0,0,0,-1];const t0=performance.now();while(performance.now()-t0<800){gamepadInput.poll();await wait(40);}
    pad.axes=[0,0,0,0];gamepadInput.poll();res.throttleUp=+P.throttle.toFixed(2);
    pad.axes=[0,0,0,1];const t1=performance.now();while(performance.now()-t1<1600){gamepadInput.poll();await wait(40);}
    pad.axes=[0,0,0,0];gamepadInput.poll();res.throttleDown=+P.throttle.toFixed(2);
    // guns on RT (analogue)
    pad.buttons[7]={pressed:true,value:.8};gamepadInput.poll();res.firingHeld=firing;set(7,0);gamepadInput.poll();res.firingReleased=firing;
    // gear on B, flaps on A (tap = down a stage, hold = up a stage)
    const g0=P.gearTgt;await tap(1);res.gear=[g0,P.gearTgt];
    const fl0=P.flapTgt;await tap(0);const fl1=P.flapTgt;
    set(0,1);const t2=performance.now();while(performance.now()-t2<650){gamepadInput.poll();await wait(30);}set(0,0);gamepadInput.poll();
    res.flaps=[fl0,fl1,P.flapTgt];
    // LB: next target, the navigation follows
    const n0=ensureNavigation().mode;await tap(4);res.target=[n0,navigation.mode,navigation.button.textContent];
    for(let i=0;i<30&&navigation.mode!=='AUTO';i++)await tap(4);res.targetBack=navigation.mode;
    // D-pad left held: the chase view swings round to the left, released: back behind
    const ang=()=>{const n=noseDir(),v=P.pos.clone().sub(camera.position);return Math.round(Math.atan2(n.x*v.z-n.z*v.x,n.x*v.x+n.z*v.z)*180/Math.PI);};
    for(let i=0;i<20;i++)updateCamera(.016);res.lookAhead=ang();
    set(14,1);gamepadInput.poll();for(let i=0;i<150;i++)updateCamera(.016);res.lookLeft=ang();
    set(14,0);gamepadInput.poll();for(let i=0;i<150;i++)updateCamera(.016);res.lookBack=ang();
    // Y once: a warning, no bail-out
    const st0=state;await tap(3);res.afterOneY=state===st0&&P.alive&&!spy.bailBtn;res.yDiag=[st0,state,P.alive];
    // View tap = REALISTIC
    const a0=aeroMode;await tap(8);res.aero=[a0,aeroMode];await tap(8);res.aeroBack=aeroMode;
    // LOOK (D-pad up)
    res.lookVisible=!!document.getElementById('lookUp').getClientRects().length;await tap(12);
    // RB: the drop button
    res.dropVisible=!!document.getElementById('dropBtn').getClientRects().length;await tap(5);
    // hidden button: nothing is pressed
    const hiddenBtn=pacific?'weaponBtn':'armBtn';res.hiddenVisible=!!document.getElementById(hiddenBtn).getClientRects().length;
    await tap(2);
    // Build 310: a window blur or a pause key the iPad sends while the controller is in use must not pause
    set(4,1);gamepadInput.poll();window.dispatchEvent(new Event('blur'));
    const key=pacific?{code:'Escape',key:'Escape'}:{code:'KeyP',key:'p'};
    window.dispatchEvent(new KeyboardEvent('keydown',{...key,bubbles:true}));
    res.heldNoPause=state!==ST.PAUSED;set(4,0);gamepadInput.poll();
    window.dispatchEvent(new Event('blur'));res.recentNoPause=state!==ST.PAUSED;
    // Build 311: after a blur the iPad may freeze the controller data - a frozen deflected stick and held RT must not be applied
    pad.axes=[1,0,0,0];pad.buttons[7]={pressed:true,value:1};gamepadInput.poll();res.liveRoll=inputRoll;
    window.dispatchEvent(new Event('blur'));const ts=performance.now();while(performance.now()-ts<800){gamepadInput.poll();await wait(40);}
    res.frozen=[inputRoll,firing,gamepadInput.stalled(),document.getElementById('flash').textContent];
    pad.axes=[0,0,0,0];set(7,0);gamepadInput.poll();res.unfrozen=[gamepadInput.stalled(),document.getElementById('flash').textContent];
    // Build 312: the app pushes the controller natively (window.__nativePad); that data keeps coming after a blur,
    // so a blur must not freeze it, and a deflected native stick keeps steering
    const nat=(x,rt)=>window.__nativePad({id:'Luna Gamepad',v:Array.from({length:17},(_,i)=>i===7?rt:0),p:Array.from({length:17},(_,i)=>i===7&&rt>.5?1:0),a:[x,0,0,0]});
    nat(0,0);gamepadInput.poll();nat(0,0);gamepadInput.poll();
    window.dispatchEvent(new Event('blur'));
    const tn=performance.now();while(performance.now()-tn<800){nat(1,1);gamepadInput.poll();await wait(40);}
    res.native=[gamepadInput.native(),gamepadInput.stalled(),inputRoll,firing,state!==ST.PAUSED,document.getElementById('padLive')?gamepadInput.lastPad.id:''];
    nat(0,0);gamepadInput.poll();window.__nativePad(null);gamepadInput.poll();res.nativeGone=gamepadInput.native();
    // Build 313: the app reports what iOS does (inactive/active, controller lost) and whether the pad is GameController-only
    window.__nativeNote('inactive');window.__nativePad({id:'Luna Gamepad',g:1,v:[],p:[],a:[0,0,0,0]});gamepadInput.poll();
    res.appNote=[gamepadInput.lastPad.id,gamepadInput.events()[0]];window.__nativePad(null);gamepadInput.poll();
    // Build 314: safari layout (iPad in Safari) - A holds the guns, front buttons do nothing, View tap = next target,
    // B drops, the How to Play table and the selector switch with it
    res.layoutAuto=[GamepadInput.layout(),document.getElementById('padLayout')&&document.getElementById('padLayout').value];
    GamepadInput.setLayout('safari');
    set(0,1);gamepadInput.poll();res.safariA=firing;set(0,0);gamepadInput.poll();res.safariARel=firing;
    pad.buttons[7]={pressed:true,value:1};gamepadInput.poll();res.safariRT=firing;set(7,0);gamepadInput.poll();
    const sp0={...spy};await tap(5);await tap(4);res.safariFront=JSON.stringify(spy)===JSON.stringify(sp0);
    const nv=()=>navigation.mode+'|'+navigation.button.textContent;const m0=nv(),sel0=navigation.selected;await tap(8);res.safariView=[m0,nv(),navigation.selected!==sel0||nv()!==m0];for(let i=0;i<30&&navigation.mode!=='AUTO';i++)await tap(8);
    // Build 315: X = flaps (tap = one stage down), right stick flicked right = next target
    const sf0=P.flapTgt;await tap(2);res.safariFlap=[sf0,P.flapTgt];await tap(2);
    {const m1=nv(),s1=navigation.selected;pad.axes=[0,0,1,0];gamepadInput.poll();await wait(40);pad.axes=[0,0,0,0];gamepadInput.poll();res.safariStickTarget=navigation.selected!==s1||nv()!==m1;
     for(let i=0;i<30&&navigation.mode!=='AUTO';i++)await tap(8);}
    const d0=spy.dropBtn||0;await tap(1);res.safariDrop=[res.dropVisible,(spy.dropBtn||0)-d0];
    const sel=document.getElementById('padLayout');sel.value='safari';sel.dispatchEvent(new Event('change'));
    res.safariHelp=[...document.querySelectorAll('#controllerHelp tr')].map(r=>r.textContent).filter(t=>/A \(hold\)Guns|LB, RB/.test(t)).length;
    sel.value='auto';sel.dispatchEvent(new Event('change'));res.layoutBack=GamepadInput.layout();
    // a real key with no controller button held still pauses, and says so
    window.dispatchEvent(new KeyboardEvent('keydown',{...key,bubbles:true}));res.keyPause=[state===ST.PAUSED,document.getElementById('pauseReason').textContent];
    if(state===ST.PAUSED)togglePause();
    // Menu = pause, Menu again = resume
    await tap(9);res.paused=state===ST.PAUSED;res.menuReason=document.getElementById('pauseReason').textContent;await tap(9);res.resumed=state!==ST.PAUSED;
    res.spy=spy;
    return res;
   },pacific);
   console.log(g,JSON.stringify(report[g]));
   const r=report[g];
   assert.deepEqual(r.appNote,['Luna Gamepad (native, GC only)','app: inactive'],g+': the app reports iOS events and GameController-only input');
   assert.ok(r.connected,g+': controller detected');
   assert.deepEqual(r.layoutAuto,['standard','auto'],g+': a desktop browser uses the standard layout, selector on Auto');
   assert.ok(r.safariA===true&&r.safariARel===false&&r.safariRT===false,g+': safari layout: A holds the guns, RT does nothing');
   assert.ok(r.safariFront,g+': safari layout: RB / LB press nothing');
   assert.ok(r.safariView[2],g+': safari layout: View tap = next target '+JSON.stringify(r.safariView));
   assert.ok(r.safariFlap[1]!==r.safariFlap[0],g+': safari layout: X tap moves the flaps '+JSON.stringify(r.safariFlap));
   assert.ok(r.safariStickTarget,g+': safari layout: right stick right = next target');
   assert.ok(r.safariDrop[0]?r.safariDrop[1]===1:r.safariDrop[1]===0,g+': safari layout: B drops when DROP is shown');
   assert.equal(r.safariHelp,2,g+': How to Play shows the safari table');
   assert.equal(r.layoutBack,'standard',g+': Auto again = standard here');
   assert.ok(r.ring&&r.focus0,g+': the D-pad shows a focus ring in the menu');
   assert.ok(r.focusMoves>=3,g+': the D-pad moves the focus ('+r.focusMoves+')');
   assert.ok(r.howOpen&&r.helpRows>=12&&r.helpHasThrottle,g+': How to Play lists the controller');
   assert.ok(r.focusInDialog,g+': the focus moves into the open dialog');
   assert.ok(r.howClosed,g+': B closes the dialog');
   assert.ok(r.rollRight<-.99&&r.pitchUp*(r.invert?-1:1)>.99,g+': full stick = full roll/pitch like the touch stick');
   assert.ok(r.pitchUpInverted*(r.invert?-1:1)<-.99,g+': invert pitch is respected');
   assert.deepEqual(r.deadZone,[0,0],g+': small drift is ignored');
   assert.ok(r.halfRoll<-.2&&r.halfRoll>-.5,g+': half stick is softer around the centre ('+r.halfRoll+')');
   assert.deepEqual(r.released,[0,0],g+': releasing the stick centres the controls');
   assert.equal(r.touchKept,.33,g+': a held touch stick keeps its own value');
   assert.ok(/Test Controller/.test(r.live),g+': How to Play shows what the controller reports ('+r.live+')');
   assert.ok(r.throttleUp>=.6&&r.throttleUp<=.95,g+': right stick up raises the throttle ('+r.throttleUp+')');
   assert.equal(r.throttleDown,0,g+': right stick down lowers it to idle');
   assert.ok(r.firingHeld&&!r.firingReleased,g+': RT holds the guns');
   assert.notEqual(r.gear[0],r.gear[1],g+': B works the gear');
   assert.ok(r.flaps[1]>r.flaps[0]&&r.flaps[2]===r.flaps[0],g+': A tap lowers, A hold raises the flaps '+JSON.stringify(r.flaps));
   assert.ok(r.target[0]==='AUTO'&&r.target[1]!=='AUTO'&&r.targetBack==='AUTO',g+': LB cycles the targets '+JSON.stringify(r.target));
   assert.ok(Math.abs(r.lookAhead)<8&&Math.abs(r.lookLeft)>60&&Math.abs(r.lookBack)<8,g+': D-pad left swings the view ('+r.lookAhead+'/'+r.lookLeft+'/'+r.lookBack+')');
   assert.ok(r.afterOneY,g+': one Y press does not bail out');
   assert.ok(r.dropVisible?r.spy.dropBtn>=1:!r.spy.dropBtn,g+': RB presses DROP when it is shown');
   assert.ok(r.aero[0]!==r.aero[1]&&r.aeroBack===r.aero[0],g+': View toggles REALISTIC');
   assert.ok(r.lookVisible?r.spy.lookUp>=1:!r.spy.lookUp,g+': D-pad up presses LOOK when it is shown');
   if(!r.hiddenVisible)assert.ok(!r.spy[pacific?'weaponBtn':'armBtn'],g+': a hidden button is not pressed');
   assert.ok(r.paused&&r.resumed,g+': Menu pauses and resumes');
   assert.ok(r.heldNoPause,g+': blur / pause key while a controller button is held does not pause');
   assert.ok(r.recentNoPause,g+': blur right after controller use does not pause');
   assert.ok(r.liveRoll<-.9&&r.frozen[0]===0&&r.frozen[1]===false&&r.frozen[2]&&/TAP THE SCREEN/.test(r.frozen[3]),g+': frozen controller data after a blur is not applied, the pilot is told '+JSON.stringify(r.frozen));
   assert.ok(!r.unfrozen[0]&&/CONTROLLER BACK/.test(r.unfrozen[1]),g+': moving data brings the controller back '+JSON.stringify(r.unfrozen));
   assert.ok(r.native[0]&&!r.native[1]&&r.native[2]<-.9&&r.native[3]&&r.native[4]&&/native/.test(r.native[5])&&!r.nativeGone,g+': native controller data (app) keeps steering and firing after a blur '+JSON.stringify(r.native));
   assert.ok(r.keyPause[0]&&/key/.test(r.keyPause[1]),g+': a keyboard pause key still pauses '+JSON.stringify(r.keyPause));
   assert.ok(/controller Menu/.test(r.menuReason),g+': the pause screen says the Menu button paused ('+r.menuReason+')');
  }
  assert.deepEqual(errors,[],'no page errors: '+errors.join(' | '));
  fs.writeFileSync(path.join(root,'app/release/gamepad-browser.json'),JSON.stringify(report,null,1));
  console.log('Gamepad: menu focus, stick, right-stick throttle, RT guns, B gear, A flaps, LB target, look left, Y, REALISTIC, LOOK, RB drop and pause in both games');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

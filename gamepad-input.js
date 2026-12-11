/* Build 307: game controller support for both campaigns (Xbox, PlayStation, MFi controllers on the iPad,
 * any "standard" gamepad in a desktop browser). Uses the browser's Gamepad API, so it works in Safari and in
 * the WKWebView of the iPad app without native code.
 * Build 309: flight mapping rebuilt after the first test with an Amazon Luna controller on the iPad (user's wish):
 * right stick = throttle, D-pad = view (look up/down, look left/right while held), A flaps, B gear, X arm
 * bombs/rockets, Y bail out (press twice), RT (hold) guns, RB bombs/rockets/torpedo, LB next target.
 *
 * Design: the controller never gets its own copy of the game rules. A button press is sent to the existing
 * on-screen button as a pointerdown (gear, flaps, hook, REALISTIC, pause, ...), so it does exactly what a tap
 * would do now - including the checks, labels and sounds - and nothing when that button is hidden.
 * Only the analogue parts (stick, throttle, holding the guns, looking sideways) talk to the game through hooks.
 *
 * Outside the flight (menu, briefing, pause, result, help dialogs) the D-pad / left stick move a visible focus
 * ring over the buttons of the top-most screen, A presses the focused one, B closes / goes back.
 *
 * Build 314: on an iPad in Safari every front button (LB, RB, LT, RT) takes the page's focus, even a short press, and
 * the browser then stops sending controller data (user test). The app avoids that natively (Build 312/313); Safari cannot.
 * So in Safari on an iPad the game uses the "safari" layout, which never needs a front button:
 * A (hold) guns, B bomb/rockets/torpedo, X flaps (tap down / hold up), Y tap gear / hold 1.5 s bail out,
 * right stick flick left = arm bombs/rockets, flick right = next target (Build 315),
 * L3 dive brakes or flare, R3 hook or drop tank (hold: wingman order / Window), View tap next target / hold REALISTIC.
 * Chosen automatically (iPad/iPhone browser without native data), or by hand in How to Play (stored as padLayout).
 *
 * Standard mapping (W3C): 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View/Select, 9 Menu/Start, 10 L3, 11 R3,
 * 12-15 D-pad up/down/left/right; axes 0/1 left stick, 2/3 right stick. */
(function(global){
 'use strict';
 const B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,SELECT:8,START:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
 const DEAD=.16;              // stick drift of worn controllers stays silent
 const THROTTLE_RATE=.75;      // right stick fully up: idle to full power in ~1.3 s
 const REPEAT=.18,REPEAT_FIRST=.38; // held D-pad / stick in the menus and for LOOK
 const VIEW_HOLD=.8,AERO_TAP=.6;    // View button: tap = REALISTIC, hold = wingman order / Window (Rhine)
 const BAIL_WINDOW=2.5;            // Y: first press warns, a second press within 2.5 s bails out
 const FLAP_HOLD=.45;              // A: tap = flaps one stage down, hold = one stage up (repeats while held)
 const TRIGGER=.3;                 // RT counts as pulled above 30 %
 const BAIL_HOLD=1.5,Y_TAP=.4;        // safari layout: Y tap = gear, Y held 1.5 s = bail out (warns after .4 s)
 const LAYOUTS=['auto','standard','safari'];
 const NAMES=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right','Home'];

 // Same response as the touch stick (GameRuntime.stickInput): radial dead zone, softer around the centre.
 function stick(x,y,invert){
  x=+x||0;y=+y||0;
  const r=Math.hypot(x,y);
  if(r<=DEAD)return {roll:0,pitch:0,active:false};
  const travel=(Math.min(1,r)-DEAD)/(1-DEAD),response=travel*(.7+.3*travel*travel);
  const sx=x/r*response,sy=y/r*response;
  // touch stick: knob up (screen y negative) = pitch +1 unless inverted; knob right = roll -1
  return {roll:sx===0?0:-sx,pitch:sy===0?0:(invert?sy:-sy),active:true};
 }
 function value(b){if(!b)return 0;return typeof b==='object'?(b.value||(b.pressed?1:0)):(b?1:0);}
 function pressed(b){if(!b)return false;return typeof b==='object'?(!!b.pressed||(b.value||0)>.5):!!b;}

 // Build 312: in the iPad app the controller is also read natively (ios/App/App/GamepadBridge.swift, Apple's GameController
 // framework) and pushed in here at up to 60 Hz. WebKit stops sending gamepad data once the page loses the window focus
 // ("CONTROLLER NOT RESPONDING? TAP THE SCREEN" appeared on the iPad, Build 311); the native data does not depend on that
 // focus. While native data is fresh (< .5 s) it replaces navigator.getGamepads(); in Safari nothing calls this.
 let NATIVE=null;
 const perfNow=()=>((global.performance&&performance.now())||Date.now())/1000;
 global.__nativePad=function(s){
  if(!s){NATIVE=null;return;}
  const v=s.v||[],p=s.p||[];
  NATIVE={id:String(s.id||'Controller')+(s.g?' (native, GC only)':' (native)'),index:90,mapping:'standard',connected:true,
   buttons:v.map((x,i)=>({value:+x||0,pressed:!!p[i]})),axes:(s.a||[]).map(x=>+x||0),t:perfNow()};
 };
 const nativeFresh=()=>!!(NATIVE&&perfNow()-NATIVE.t<.5);
 // Build 313: the app reports what iOS does around a freeze (app inactive/active, controller lost/found) into the
 // live line of How to Play ("page events"), so one look at the iPad shows whether the whole app lost the focus.
 // Build 314: which button layout applies. Manual choice (padLayout: standard / safari) wins; 'auto' = safari in a
 // browser on an iPad or iPhone, unless the app's native GameController data is arriving (then the front buttons work).
 function isIOS(){const n=global.navigator;if(!n)return false;
  return /iPad|iPhone|iPod/.test(n.userAgent||'')||(n.platform==='MacIntel'&&(n.maxTouchPoints||0)>1);}
 let chosen=null;
 function choice(){
  if(chosen==null){chosen='auto';
   try{const q=global.location&&new URLSearchParams(global.location.search).get('padlayout');
    const v=q||(global.localStorage&&localStorage.getItem('padLayout'));if(LAYOUTS.includes(v))chosen=v;}catch(_){}}
  return chosen;
 }
 function setLayout(v){chosen=LAYOUTS.includes(v)?v:'auto';try{global.localStorage&&localStorage.setItem('padLayout',chosen);}catch(_){}return chosen;}
 function layout(){const c=choice();if(c!=='auto')return c;return !nativeFresh()&&isIOS()?'safari':'standard';}
 const NOTE_SINKS=[];
 global.__nativeNote=function(text){for(const f of NOTE_SINKS)try{f('app: '+String(text));}catch(_){}};

 function create(opt){
  const doc=opt.document||global.document;
  const now=opt.now||(()=>((global.performance&&performance.now())||Date.now())/1000);
  const getPads=opt.getPads||(()=>{if(nativeFresh())return [NATIVE];try{return Array.from((global.navigator&&navigator.getGamepads&&navigator.getGamepads())||[]);}catch(_){return [];}});
  const prev=[],held={};
  let stall=null,lastUse=-1e9,events=[],last=null,ownStick=false,ownFire=false,ownSide=0,focus=null,selectT=null,viewHeld=false,bailArm=null,flapT=null,flapNext=0,flapHeld=false,yT=null,yWarned=false,r3T=null,viewT=null,flick=0,liveT=0,known=new Set(),idx=-1;
  const api={stick,B,connected:false,name:'',lastPad:null};
  api.layout=()=>opt.layout?(typeof opt.layout==='function'?opt.layout():opt.layout):layout();
  // Build 310: on the iPad every front button of the Luna controller paused the sortie, though only Menu does that here.
  // The pause came from the page (window focus lost, or a key the system sent) - so the game asks these before pausing:
  // was the controller in use just now / is a controller button held right now? note() keeps the last such events for
  // the live line in How to Play, so a device can show what really happened.
  api.recent=(sec=3)=>now()-lastUse<sec;
  api.buttonDown=()=>getPads().some(p=>p&&p.buttons&&p.buttons.some(pressed));
  api.note=text=>{events.unshift(text);events.length=Math.min(events.length,4);};
  NOTE_SINKS.push(api.note);
  api.events=()=>events.slice();
  // Build 311: after a window blur the iPad may stop sending controller data - the last state then stays frozen
  // ("the controls freeze after the 2nd or 3rd burst"). The game calls blurred() instead of pausing; until data moves
  // again (or the window gets its focus back / the screen is tapped) the frozen state is not applied: stick centred,
  // guns released, and after .6 s onStall(true) tells the pilot to tap the screen.
  const print=p=>(p.buttons||[]).map(b=>value(b).toFixed(3)).join(',')+'|'+(p.axes||[]).map(a=>(+a||0).toFixed(3)).join(',');
  api.native=()=>!opt.getPads&&nativeFresh();
  api.blurred=()=>{if(api.native()){api.note('window blur (native controller keeps working)');return;}
   const p=getPads().find(x=>x&&x.index===idx)||getPads().find(Boolean);
   stall={t:now(),print:p?print(p):'',told:false};api.note('window blur');
   try{global.focus&&global.focus();}catch(_){}};
  api.stalled=()=>!!(stall&&stall.told);
  function unstall(why){if(!stall)return;const told=stall.told;stall=null;api.note('controller back ('+why+')');if(told)opt.onStall&&opt.onStall(false);}

  function visible(el){
   if(!el||!el.isConnected&&el.isConnected!==undefined)return false;
   if(el.disabled)return false;
   if(typeof el.getClientRects==='function'&&!el.getClientRects().length)return false;
   try{const cs=global.getComputedStyle&&getComputedStyle(el);if(cs&&(cs.visibility==='hidden'||cs.pointerEvents==='none'))return false;}catch(_){}
   return true;
  }
  // a tap on the existing on-screen button (first visible one of a list)
  function press(ids){
   for(const id of [].concat(ids||[])){
    const el=doc&&doc.getElementById(id);if(!el||!visible(el))continue;
    const Ev=global.PointerEvent||global.Event;
    el.dispatchEvent(new Ev('pointerdown',{bubbles:true,cancelable:true,pointerId:991,pointerType:'pen'}));
    return id;
   }
   return null;
  }
  api.press=press;

  // ---- menu focus ----
  function screenRoot(){
   if(!doc)return null;
   const roots=[...doc.querySelectorAll('.helpDialog:not(.hidden),#simulationRecovery,.overlay:not(.hidden)')].filter(visible);
   if(!roots.length)return null;
   let best=null,bz=-Infinity;
   roots.forEach((r,i)=>{let z=0;try{z=parseInt(getComputedStyle(r).zIndex,10)||0;}catch(_){}
    if(r.classList&&r.classList.contains('helpDialog'))z+=1e6;   // help dialogs always sit on top
    if(r.id==='simulationRecovery')z+=2e6;
    if(z>=bz){bz=z;best=r;}});
   return best;
  }
  function candidates(root){
   if(!root)return [];
   return [...root.querySelectorAll('button,a[href],select,.chip,[onclick],[id$="Toggle"]')].filter(e=>visible(e)&&!e.closest('[aria-hidden="true"]'));
  }
  function setFocus(el){
   if(focus&&focus!==el&&focus.classList)focus.classList.remove('padFocus');
   focus=el;if(!el)return;
   el.classList&&el.classList.add('padFocus');
   try{el.focus&&el.focus({preventScroll:true});}catch(_){}
   try{el.scrollIntoView&&el.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}
  }
  function center(e){const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};}
  function move(dx,dy){
   const list=candidates(screenRoot());if(!list.length){setFocus(null);return null;}
   if(!focus||!list.includes(focus)){
    // start on the primary action of the screen (a .btn that is not ghost), else the first item
    setFocus(list.find(e=>e.matches&&e.matches('.btn:not(.ghost)'))||list[0]);return focus;
   }
   const c=center(focus);let best=null,bs=Infinity;
   for(const e of list){if(e===focus)continue;const p=center(e),vx=p.x-c.x,vy=p.y-c.y;
    const along=vx*dx+vy*dy,across=Math.abs(vx*dy-vy*dx);
    if(along<=4)continue;
    const s=along+across*2.2;if(s<bs){bs=s;best=e;}}
   if(best)setFocus(best);
   return focus;
  }
  function activate(){
   if(!focus||!candidates(screenRoot()).includes(focus)){move(0,1);return;}
   const el=focus;
   if(el.tagName==='SELECT'){const n=el.options.length;if(n){el.selectedIndex=(el.selectedIndex+1)%n;el.dispatchEvent(new Event('change',{bubbles:true}));}return;}
   const Ev=global.PointerEvent||global.Event;
   // most menu items answer to click(); a few answer to pointerdown only - never both for one element
   const pd=el.dataset&&el.dataset.padPointer!==undefined;
   if(pd)el.dispatchEvent(new Ev('pointerdown',{bubbles:true,cancelable:true,pointerId:991}));else el.click();
  }
  function back(){
   const root=screenRoot();if(!root)return;
   const el=root.querySelector('.helpClose,#briefBack,#brBack,[data-pad-back]');
   if(el&&visible(el))el.click();
  }
  api.focus=()=>focus;api.move=move;api.activate=activate;

  // ---- per-frame poll ----
  function repeat(key,on,t,fn,every){
   if(!on){delete held[key];return;}
   const h=held[key];
   if(!h){held[key]={next:t+(every||REPEAT_FIRST)};fn();return;}
   if(t>=h.next){h.next=t+(every||REPEAT);fn();}
  }
  function pickPad(){
   const pads=getPads().filter(p=>p&&p.connected!==false);
   if(!pads.length)return null;
   // prefer the pad that was used last; otherwise the first with a button pressed or the standard mapping
   const keep=pads.find(p=>p.index===idx);
   const busy=pads.find(p=>p.buttons&&p.buttons.some(pressed));
   const pad=busy||keep||pads.find(p=>p.mapping==='standard')||pads[0];
   idx=pad.index;return pad;
  }
  api.poll=function(){
   const t=now(),dt=last==null?0:Math.min(.1,Math.max(0,t-last));last=t;
   const pad=pickPad();
   if(!pad){
    if(api.connected){api.connected=false;releaseFlight();setFocus(null);}
    live(null,t);
    return null;
   }
   api.lastPad=pad;
   if(!known.has(pad.id+'#'+pad.index)){
    known.add(pad.id+'#'+pad.index);api.connected=true;api.name=pad.id||'Controller';
    opt.onConnect&&opt.onConnect(api.name,api.layout());
    // a pad that connects with buttons already down must not fire them as fresh presses
    (pad.buttons||[]).forEach((b,i)=>prev[i]=pressed(b));
    return pad;
   }
   api.connected=true;
   if(stall){
    if(print(pad)!==stall.print)unstall('input');
    else{
     releaseFlight();
     if(t-stall.t>.6&&(!stall.told||t-stall.toldT>6)){if(!stall.told)api.note('controller frozen');stall.told=true;stall.toldT=t;opt.onStall&&opt.onStall(true,api.layout());}
     (pad.buttons||[]).forEach((b,i)=>prev[i]=pressed(b));live(pad,t);return pad;
    }
   }
   if((pad.buttons||[]).some(pressed)||(pad.axes||[]).some(a=>Math.abs(+a||0)>DEAD))lastUse=t;
   const btn=i=>pad.buttons?pad.buttons[i]:null,down=i=>pressed(btn(i)),edge=i=>down(i)&&!prev[i],up=i=>!down(i)&&prev[i];
   const ax=i=>(pad.axes&&+pad.axes[i])||0;
   const flying=!!(opt.flying&&opt.flying()),steering=flying||!!(opt.steering&&opt.steering());
   const paused=!!(opt.paused&&opt.paused());
   const map=opt.map||{};

   // Start / Menu: pause in flight, resume when paused, otherwise "press the focused button"
   if(edge(B.START)){
    if(paused)opt.resume&&opt.resume();
    else if(flying)press(map.pause||'pauseBtn');
    else activate();
   }

   // ---- stick (also steers the parachute) ----
   if(steering&&!(opt.touchStick&&opt.touchStick())){
    const s=stick(ax(0),ax(1),opt.invert&&opt.invert());
    // the D-pad is not a second stick in flight (it has its own jobs), only the left stick flies
    if(s.active){opt.stick(s.roll,s.pitch);ownStick=true;}
    else if(ownStick){opt.stick(0,0);ownStick=false;}
   }else if(ownStick&&!steering){opt.stick(0,0);ownStick=false;}

   if(flying){
    setFocus(null);
    // a menu button the controller focused must not keep the keyboard focus into the flight
    const ae=doc&&doc.activeElement;if(ae&&ae!==doc.body&&ae.blur&&/^(BUTTON|A|SELECT|SUMMARY)$/.test(ae.tagName||''))ae.blur();
    // throttle on the right stick: up = more power, proportional to the deflection and the frame time
    const ry=ax(3),ar=Math.abs(ry);
    if(ar>DEAD&&dt>0&&!(api.layout()==='safari'&&Math.abs(ax(2))>ar)){const k=(Math.min(1,ar)-DEAD)/(1-DEAD);opt.throttle&&opt.throttle(-Math.sign(ry)*k*(.35+.65*k)*THROTTLE_RATE*dt);}
    const safari=api.layout()==='safari';
    if(!safari){
      // guns while RT (right front, lower) is pulled
      const rt=btn(B.RT),gun=pressed(rt)||value(rt)>TRIGGER;
      if(gun&&!ownFire){opt.fire&&opt.fire(true);ownFire=true;}
      if(ownFire&&!gun){opt.fire&&opt.fire(false);ownFire=false;}
      if(edge(B.RB))press(map.drop);          // right front, upper: bomb / rockets / torpedo
      if(edge(B.LB))opt.target&&opt.target(); // left front: next target
      if(edge(B.LT))press(map.lt);
      if(edge(B.X))press(map.weapon);
      if(edge(B.B))press(map.gear);
      if(edge(B.L3))press(map.l3);
      if(edge(B.R3))press(map.r3);
      // A: tap = flaps one stage down, hold = one stage up (and on, while held)
      if(edge(B.A)){flapT=t;flapHeld=false;flapNext=t+FLAP_HOLD;}
      if(flapT!=null&&down(B.A)&&t>=flapNext){press(map.flapUp);flapHeld=true;flapNext=t+FLAP_HOLD;}
      if(flapT!=null&&!down(B.A)){if(!flapHeld)press(map.flapDown);flapT=null;}
      // Y: bail out only on a second press within BAIL_WINDOW seconds (first press warns)
      if(bailArm!=null&&t-bailArm>BAIL_WINDOW)bailArm=null;
      if(edge(B.Y)){
       if(bailArm!=null){bailArm=null;press(map.bail);}
       else if(firstVisible(map.bail)){bailArm=t;opt.warn&&opt.warn('BAIL OUT? PRESS Y AGAIN');}
       else opt.warn&&opt.warn('BAIL OUT NOT POSSIBLE NOW');
      }
    }else{
     // Build 314 safari layout: no front button is needed (each one takes the page's focus on an iPad in Safari)
     const gun=down(B.A);
     if(gun&&!ownFire){opt.fire&&opt.fire(true);ownFire=true;}
     if(ownFire&&!gun){opt.fire&&opt.fire(false);ownFire=false;}
     if(edge(B.B))press(map.drop);
     // Build 315: X = flaps (tap = one stage down, hold = one stage up, repeating while held) - like A in the standard layout
     if(edge(B.X)){flapT=t;flapHeld=false;flapNext=t+FLAP_HOLD;}
     if(flapT!=null&&down(B.X)&&t>=flapNext){press(map.flapUp);flapHeld=true;flapNext=t+FLAP_HOLD;}
     if(flapT!=null&&!down(B.X)){if(!flapHeld)press(map.flapDown);flapT=null;}
     if(edge(B.L3))press([].concat(map.lt||[],map.l3||[]));   // dive brakes, else flare - whichever is on screen
     // Y: tap = gear, held 1.5 s = bail out (warns after .4 s, letting go then cancels)
     if(edge(B.Y)){yT=t;yWarned=false;}
     if(yT!=null&&down(B.Y)){
      if(!yWarned&&t-yT>=Y_TAP){yWarned=true;opt.warn&&opt.warn(firstVisible(map.bail)?'KEEP HOLDING Y TO BAIL OUT':'BAIL OUT NOT POSSIBLE NOW');}
      if(t-yT>=BAIL_HOLD){yT=null;if(firstVisible(map.bail))press(map.bail);}
     }
     if(yT!=null&&!down(B.Y)){if(t-yT<Y_TAP)press(map.gear);yT=null;}
     // Build 315: right stick flicked left = arm / select bombs or rockets, flicked right = next target. One action per
     // flick (back near the centre re-arms it); the throttle only follows a stick pushed more up/down than sideways.
     const rx=ax(2);
     if(flick===0&&Math.abs(rx)>.6&&Math.abs(rx)>ar){flick=rx>0?1:-1;if(flick<0)press(map.weapon);else opt.target&&opt.target();}
     else if(flick!==0&&Math.abs(rx)<.35)flick=0;
     // R3: hook (Pacific) / drop tank (Rhine); where a wingman order / Window button shows, tap = that, hold = order
     if(edge(B.R3)){if(firstVisible(map.viewHold))r3T=t;else press(map.r3);}
     if(r3T!=null&&down(B.R3)&&t-r3T>=VIEW_HOLD){r3T=null;press(map.viewHold);}
     if(r3T!=null&&!down(B.R3)){press(map.r3);r3T=null;}
     // View: tap = next target, hold = REALISTIC
     if(edge(B.SELECT))viewT=t;
     if(viewT!=null&&down(B.SELECT)&&t-viewT>=VIEW_HOLD){viewT=null;press(map.aero);}
     if(viewT!=null&&!down(B.SELECT)){viewT=null;opt.target&&opt.target();}
    }
    // D-pad: LOOK up/down (repeating while held), look left/right while held
    repeat('lookUp',down(B.UP),t,()=>press(map.lookUp));
    repeat('lookDn',down(B.DOWN),t,()=>press(map.lookDn));
    const side=(down(B.LEFT)?1:0)-(down(B.RIGHT)?1:0);
    if(side!==ownSide){ownSide=side;opt.lookSide&&opt.lookSide(side);}
    // View/Select: tap = REALISTIC, hold = wingman order / Window (Rhine) - standard layout only
    if(!safari&&edge(B.SELECT)){selectT=t;viewHeld=false;}
    if(!safari&&selectT!=null&&down(B.SELECT)&&!viewHeld&&t-selectT>=VIEW_HOLD){viewHeld=true;press(map.viewHold);}
    if(!safari&&up(B.SELECT)&&selectT!=null){if(!viewHeld&&t-selectT<=AERO_TAP)press(map.aero);selectT=null;}
   }else{
    releaseFlight();selectT=null;bailArm=null;flapT=null;yT=null;r3T=null;viewT=null;flick=0;
    // menus: D-pad / left stick move the focus, A presses, B goes back
    const lx=ax(0),ly=ax(1);
    repeat('mU',down(B.UP)||ly<-.6,t,()=>move(0,-1));
    repeat('mD',down(B.DOWN)||ly>.6,t,()=>move(0,1));
    repeat('mL',down(B.LEFT)||lx<-.6,t,()=>move(-1,0));
    repeat('mR',down(B.RIGHT)||lx>.6,t,()=>move(1,0));
    if(edge(B.A))activate();
    if(edge(B.B))back();
    if(focus&&!candidates(screenRoot()).includes(focus))setFocus(null);
   }
   (pad.buttons||[]).forEach((b,i)=>prev[i]=pressed(b));
   live(pad,t);
   return pad;
  };
  // Build 309: live readout in How to Play (what the iPad reports), so a controller can be checked button by button
  function live(pad,t){
   if(!doc||t-liveT<.15)return;liveT=t;
   const el=doc.getElementById('padLive');if(!el||!visible(el))return;
   if(!pad){el.textContent='No controller seen yet - press any button on it.'+(events.length?' · page events: '+events.join(' / '):'');return;}
   const on=(pad.buttons||[]).map((b,i)=>{const v=value(b);return pressed(b)||v>.05?(NAMES[i]||'#'+i)+(v>0&&v<.99?' '+v.toFixed(2):''):null;}).filter(Boolean);
   const axes=(pad.axes||[]).map(a=>(+a||0).toFixed(2)).join(' ');
   el.textContent=(pad.id||'Controller')+' · mapping '+(pad.mapping||'none')+' · layout '+api.layout()+' · pressed: '+(on.join(', ')||'-')+' · sticks: '+axes+(events.length?' · page events: '+events.join(' / '):'');
  }
  function firstVisible(ids){for(const id of [].concat(ids||[])){const el=doc&&doc.getElementById(id);if(el&&visible(el))return el;}return null;}
  function releaseFlight(){
   if(ownFire){opt.fire&&opt.fire(false);ownFire=false;}
   if(ownStick){opt.stick&&opt.stick(0,0);ownStick=false;}
   if(ownSide){opt.lookSide&&opt.lookSide(0);ownSide=0;}
   for(const k of ['lookUp','lookDn','flapDn','flapUp'])delete held[k];
  }
  api.release=releaseFlight;

  if(doc&&doc.head&&!doc.getElementById('padFocusStyle')){
   const st=doc.createElement('style');st.id='padFocusStyle';
   st.textContent='.padFocus{outline:3px solid #ffd76a!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(255,215,106,.28)!important;}';
   doc.head.appendChild(st);
  }
  if(global.addEventListener){global.addEventListener('gamepadconnected',()=>api.poll());global.addEventListener('focus',()=>unstall('focus'));}
  if(doc&&doc.addEventListener)doc.addEventListener('pointerdown',e=>{if(e.pointerId!==991)unstall('tap');},true);
  return api;
 }
 // Text for the How to Play dialog.
 const COMMON=[['Left stick','Pitch and roll (also steers the parachute)'],['Right stick up / down','Throttle up / down'],['RT (hold)','Guns'],['RB','Drop bomb / torpedo, fire rockets'],['LB','Next target (navigation arrow)'],['A','Flaps down one stage (hold: up one stage)'],['B','Gear'],['X','Arm / select bombs or rockets'],['Y (twice)','Bail out - the first press warns'],['D-pad up / down','Look up / down'],['D-pad left / right (hold)','Look left / right'],['LT','Dive brakes']];
 const HELP={
  pacific:[...COMMON,['L3','Flare (night)'],['R3','Arrestor hook'],['View (tap)','REALISTIC on / off'],['Menu','Pause / resume'],['In menus','D-pad moves, A selects, B back']],
  europe:[...COMMON,['L3','Flare (night)'],['R3','Drop tank'],['View (tap)','REALISTIC on / off'],['View (hold)','Wingman order / Window'],['Menu','Pause / resume'],['In menus','D-pad moves, A selects, B back']]
 };
 // Build 314: the safari layout (iPad in Safari: the front buttons take the page's focus)
 const SAFARI_COMMON=[['Left stick','Pitch and roll (also steers the parachute)'],['Right stick up / down','Throttle up / down'],['Right stick left','Arm / select bombs or rockets'],['Right stick right','Next target (navigation arrow)'],['A (hold)','Guns'],['B','Drop bomb / torpedo, fire rockets'],['X','Flaps down one stage (hold: up one stage)'],['Y','Gear (hold 1.5 s: bail out)'],['View (tap)','Next target (navigation arrow)'],['View (hold)','REALISTIC on / off'],['D-pad up / down','Look up / down'],['D-pad left / right (hold)','Look left / right'],['L3','Dive brakes, at night flare']];
 const HELP_SAFARI={
  pacific:[...SAFARI_COMMON,['R3','Arrestor hook'],['Menu','Pause / resume'],['LB, RB, LT, RT','Not used - in Safari they freeze the controller'],['In menus','D-pad moves, A selects, B back']],
  europe:[...SAFARI_COMMON,['R3','Drop tank (hold: wingman order / Window)'],['Menu','Pause / resume'],['LB, RB, LT, RT','Not used - in Safari they freeze the controller'],['In menus','D-pad moves, A selects, B back']]
 };
 global.GamepadInput={create,stick,B,HELP,HELP_SAFARI,DEAD,layout,setLayout,choice};
})(typeof window!=='undefined'?window:globalThis);

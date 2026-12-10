/* Build 307: game controller support for both campaigns (Xbox, PlayStation, MFi controllers on the iPad,
 * any "standard" gamepad in a desktop browser). Uses the browser's Gamepad API, so it works in Safari and in
 * the WKWebView of the iPad app without native code.
 *
 * Design: the controller never gets its own copy of the game rules. A button press is sent to the existing
 * on-screen button as a pointerdown (gear, flaps, hook, REALISTIC, pause, ...), so it does exactly what a tap
 * would do now - including the checks, labels and sounds - and nothing when that button is hidden.
 * Only the analogue parts (stick, throttle, holding the guns) talk to the game through small hooks.
 *
 * Outside the flight (menu, briefing, pause, result, help dialogs) the D-pad / left stick move a visible focus
 * ring over the buttons of the top-most screen, A presses the focused one, B closes / goes back.
 *
 * Standard mapping (W3C): 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View/Select, 9 Menu/Start, 10 L3, 11 R3,
 * 12-15 D-pad up/down/left/right; axes 0/1 left stick, 2/3 right stick. */
(function(global){
 'use strict';
 const B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,SELECT:8,START:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
 const DEAD=.16;              // stick drift of worn controllers stays silent
 const THROTTLE_RATE=.75;      // full trigger: idle to full power in ~1.3 s
 const REPEAT=.18,REPEAT_FIRST=.38; // held D-pad / stick in the menus and for LOOK
 const BAIL_HOLD=1.4,AERO_TAP=.6;   // View button: tap = REALISTIC, hold = bail out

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

 function create(opt){
  const doc=opt.document||global.document;
  const now=opt.now||(()=>((global.performance&&performance.now())||Date.now())/1000);
  const getPads=opt.getPads||(()=>{try{return Array.from((global.navigator&&navigator.getGamepads&&navigator.getGamepads())||[]);}catch(_){return [];}});
  const prev=[],held={};
  let last=null,ownStick=false,ownFire=false,focus=null,selectT=null,bailed=false,known=new Set(),idx=-1;
  const api={stick,B,connected:false,name:'',lastPad:null};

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
  function repeat(key,on,t,fn){
   if(!on){delete held[key];return;}
   const h=held[key];
   if(!h){held[key]={next:t+REPEAT_FIRST};fn();return;}
   if(t>=h.next){h.next=t+REPEAT;fn();}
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
    return null;
   }
   api.lastPad=pad;
   if(!known.has(pad.id+'#'+pad.index)){
    known.add(pad.id+'#'+pad.index);api.connected=true;api.name=pad.id||'Controller';
    opt.onConnect&&opt.onConnect(api.name);
    // a pad that connects with buttons already down must not fire them as fresh presses
    (pad.buttons||[]).forEach((b,i)=>prev[i]=pressed(b));
    return pad;
   }
   api.connected=true;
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
    // throttle on the triggers (analogue), proportional
    const d=value(btn(B.RT))-value(btn(B.LT));
    if(Math.abs(d)>.06&&dt>0)opt.throttle&&opt.throttle(d*THROTTLE_RATE*dt);
    // guns while A is held
    if(edge(B.A)){opt.fire&&opt.fire(true);ownFire=true;}
    if(ownFire&&!down(B.A)){opt.fire&&opt.fire(false);ownFire=false;}
    if(edge(B.B))press(map.drop);
    if(edge(B.X))press(map.weapon);
    if(edge(B.Y))press(map.gear);
    if(edge(B.LB))press(map.flapUp);
    if(edge(B.RB))press(map.flapDown);
    if(edge(B.L3))press(map.l3);
    if(edge(B.R3))press(map.r3);
    if(edge(B.LEFT))press(map.left);
    if(edge(B.RIGHT))press(map.right);
    // LOOK: D-pad up/down or the right stick, repeating while held
    const ry=ax(3);
    repeat('lookUp',down(B.UP)||ry<-.55,t,()=>press(map.lookUp));
    repeat('lookDn',down(B.DOWN)||ry>.55,t,()=>press(map.lookDn));
    // View/Select: tap = REALISTIC, hold = bail out
    if(edge(B.SELECT)){selectT=t;bailed=false;}
    if(selectT!=null&&down(B.SELECT)&&!bailed&&t-selectT>=BAIL_HOLD){bailed=true;press(map.bail);}
    if(up(B.SELECT)&&selectT!=null){if(!bailed&&t-selectT<=AERO_TAP)press(map.aero);selectT=null;}
   }else{
    releaseFlight();selectT=null;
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
   return pad;
  };
  function releaseFlight(){
   if(ownFire){opt.fire&&opt.fire(false);ownFire=false;}
   if(ownStick){opt.stick&&opt.stick(0,0);ownStick=false;}
   for(const k of ['lookUp','lookDn'])delete held[k];
  }
  api.release=releaseFlight;

  if(doc&&doc.head&&!doc.getElementById('padFocusStyle')){
   const st=doc.createElement('style');st.id='padFocusStyle';
   st.textContent='.padFocus{outline:3px solid #ffd76a!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(255,215,106,.28)!important;}';
   doc.head.appendChild(st);
  }
  if(global.addEventListener)global.addEventListener('gamepadconnected',()=>api.poll());
  return api;
 }
 // Text for the How to Play dialog.
 const HELP={
  pacific:[['Left stick','Pitch and roll (also steers the parachute)'],['RT / LT','Throttle up / down'],['A (hold)','Guns'],['B','Drop torpedo or bomb'],['X','Bombs / rockets (Corsair)'],['Y','Gear'],['RB / LB','Flaps down / up'],['L3','Dive brakes'],['R3','Arrestor hook'],['D-pad up / down, right stick','Look up / down'],['D-pad left','Flare (night)'],['View (tap)','REALISTIC on / off'],['View (hold)','Bail out'],['Menu','Pause / resume'],['In menus','D-pad moves, A selects, B back']],
  europe:[['Left stick','Pitch and roll (also steers the parachute)'],['RT / LT','Throttle up / down'],['A (hold)','Guns'],['B','Drop bomb'],['X','Bombs / rockets'],['Y','Gear'],['RB / LB','Flaps down / up'],['L3','Dive brakes'],['R3','Drop tank'],['D-pad up / down, right stick','Look up / down'],['D-pad left','Flare (night)'],['D-pad right','Wingman order / Window'],['View (tap)','REALISTIC on / off'],['View (hold)','Bail out'],['Menu','Pause / resume'],['In menus','D-pad moves, A selects, B back']]
 };
 global.GamepadInput={create,stick,B,HELP,DEAD};
})(typeof window!=='undefined'?window:globalThis);

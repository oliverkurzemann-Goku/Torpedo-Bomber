/* Build 307/309: gamepad-input.js without a browser - stick response, button edges, hidden buttons, the Build 309
 * flight mapping (right stick throttle, RT guns, RB drop, LB target, A flaps tap/hold, B gear, X arm, Y bail out twice,
 * D-pad look up/down/left/right, View tap/hold), releasing held guns/stick/look when the flight ends, a pad that
 * connects with buttons already down, and the live readout. */
'use strict';
const assert=require('node:assert/strict');
require('../../gamepad-input.js');
const G=globalThis.GamepadInput;
// stick response
assert.deepEqual(G.stick(.1,.1,false),{roll:0,pitch:0,active:false},'dead zone');
const full=G.stick(1,0,false);assert.ok(Math.abs(full.roll+1)<1e-9&&full.pitch===0,'full right = roll -1');
assert.ok(G.stick(0,-1,false).pitch>.999&&G.stick(0,-1,true).pitch<-.999,'up = pitch +1, inverted -1');
const half=G.stick(.5,0,false).roll;assert.ok(half<-.25&&half>-.45,'softer around the centre '+half);
// a fake page
let t=0;const pressed=[],warned=[];
const el=(id,shown=true)=>({id,shown,textContent:'',dispatchEvent(e){pressed.push(id);},getClientRects(){return this.shown?[1]:[];}});
const els={gearBtn:el('gearBtn'),hidden:el('hidden',false),aeroBtn:el('aeroBtn'),bailBtn:el('bailBtn'),pauseBtn:el('pauseBtn'),a:el('a',false),b:el('b'),
 dropBtn:el('dropBtn'),flapBtn:el('flapBtn'),flapUpBtn:el('flapUpBtn'),diveBtn:el('diveBtn'),lookUp:el('lookUp'),lookDn:el('lookDn'),padLive:el('padLive')};
const doc={getElementById:id=>els[id]||null,querySelectorAll:()=>[],head:null};
const pad={id:'pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
const set=(i,on)=>pad.buttons[i]={pressed:!!on,value:on?1:0};
const step=(n=1,d=.016)=>{for(let i=0;i<n;i++){t+=d;api.poll();}};
const tap=i=>{set(i,1);step();set(i,0);step();};
let flying=true,fire=null,stick=null,thr=0,targets=0,side=0;
set(1,1);   // B already held when the pad shows up
const api=G.create({document:doc,now:()=>t,getPads:()=>[pad],flying:()=>flying,stick:(r,p)=>stick=[r,p],fire:on=>fire=on,throttle:d=>thr+=d,
 target:()=>targets++,warn:w=>warned.push(w),lookSide:s=>side=s,
 map:{gear:'gearBtn',weapon:'hidden',drop:'dropBtn',flapDown:'flapBtn',flapUp:'flapUpBtn',lt:'diveBtn',lookUp:'lookUp',lookDn:'lookDn',
  aero:'aeroBtn',bail:'bailBtn',pause:'pauseBtn',viewHold:['a','b']}});
api.poll();step();
assert.deepEqual(pressed,[],'a button held while connecting is not a press');
set(1,0);step();set(1,1);step();assert.deepEqual(pressed,['gearBtn'],'B presses the gear button once');
step();assert.deepEqual(pressed,['gearBtn'],'holding B does not repeat');set(1,0);step();
tap(2);assert.deepEqual(pressed,['gearBtn'],'X: hidden weapon button, nothing pressed');
pressed.length=0;tap(5);assert.deepEqual(pressed,['dropBtn'],'RB drops / fires');
pressed.length=0;tap(6);assert.deepEqual(pressed,['diveBtn'],'LT dive brakes');
tap(4);tap(4);assert.equal(targets,2,'LB = next target');
// A: tap = flaps down one stage, hold = up one stage per 0.45 s, no down on release after a hold
pressed.length=0;tap(0);assert.deepEqual(pressed,['flapBtn'],'A tap = flaps down');
pressed.length=0;set(0,1);step(60,.02);set(0,0);step();assert.deepEqual(pressed,['flapUpBtn','flapUpBtn'],'A hold 1.2 s = flaps up twice, no down');
// Y: first press warns, second press within 2.5 s bails out; a lone press expires
pressed.length=0;warned.length=0;tap(3);assert.deepEqual(pressed,[],'first Y does not bail out');assert.match(warned[0],/AGAIN/);
step(10,.1);tap(3);assert.deepEqual(pressed,['bailBtn'],'second Y bails out');
pressed.length=0;tap(3);step(30,.1);tap(3);assert.deepEqual(pressed,[],'presses 3 s apart only warn again');
els.bailBtn.shown=false;step(30,.1);warned.length=0;tap(3);tap(3);assert.deepEqual(pressed,[],'hidden bail button: never pressed');assert.match(warned.at(-1),/NOT POSSIBLE/);els.bailBtn.shown=true;step(30,.1);
// D-pad: look up/down repeats, left/right held = look sideways
pressed.length=0;set(12,1);step(40,.02);set(12,0);step();assert.ok(pressed.filter(p=>p==='lookUp').length>=3,'D-pad up repeats LOOK');
set(14,1);step();assert.equal(side,1,'D-pad left = look left');set(14,0);set(15,1);step();assert.equal(side,-1,'D-pad right = look right');set(15,0);step();assert.equal(side,0,'released = straight back');
// View tap = REALISTIC, hold = wingman order (first visible of a list), never both
pressed.length=0;set(8,1);step();t+=.2;set(8,0);step();assert.deepEqual(pressed,['aeroBtn'],'View tap');
pressed.length=0;set(8,1);step(60,.02);set(8,0);step();assert.deepEqual(pressed,['b'],'View hold = wingman order once, no REALISTIC');
// throttle on the right stick, proportional to deflection and frame time; up = more
thr=0;pad.axes=[0,0,0,-1];step(50,.02);pad.axes=[0,0,0,0];step();
assert.ok(Math.abs(thr-.75)<.03,'right stick full up for 1 s = +0.75 throttle ('+thr.toFixed(3)+')');
thr=0;pad.axes=[0,0,0,.6];step(50,.02);pad.axes=[0,0,0,0];step();assert.ok(thr<-.15&&thr>-.4,'right stick part down lowers it ('+thr.toFixed(3)+')');
thr=0;pad.axes=[0,0,0,.1];step(50,.02);assert.equal(thr,0,'right-stick drift is ignored');pad.axes=[0,0,0,0];
// RT (analogue) = guns while pulled
pad.buttons[7]={pressed:false,value:.6};step();assert.equal(fire,true,'RT pulled = guns');
pad.buttons[7]={pressed:false,value:.1};step();assert.equal(fire,false,'RT released = guns stop');
// guns, stick and look are released when the flight ends
pad.buttons[7]={pressed:true,value:1};step();set(14,1);pad.axes=[1,0,0,0];step();assert.ok(stick[0]<-.99&&side===1);
flying=false;step();assert.equal(fire,false,'guns stop when the flight ends');assert.deepEqual(stick,[0,0],'stick centres');assert.equal(side,0,'view swings back');
set(14,0);pad.buttons[7]={pressed:false,value:0};pad.axes=[0,0,0,0];
// live readout
set(0,1);pad.buttons[7]={pressed:false,value:.5};step(20,.02);assert.match(els.padLive.textContent,/A, RT 0\.50/,'live line: '+els.padLive.textContent);set(0,0);pad.buttons[7]={pressed:false,value:0};
// controller unplugged
flying=true;pad.buttons[7]={pressed:true,value:1};step();
pad.connected=false;api.poll();assert.equal(api.connected,false);assert.equal(fire,false,'unplugging stops the guns');
assert.ok(G.HELP.pacific.some(r=>/Right stick/.test(r[0]))&&G.HELP.europe.some(r=>/Y \(twice\)/.test(r[0])),'help lists the new mapping');
// Build 314: safari layout (iPad in Safari) - no front button is used
{
 let lay='safari';const p2=JSON.parse(JSON.stringify(pad));p2.connected=true;p2.axes=[0,0,0,0];p2.buttons.forEach((b,i)=>p2.buttons[i]={pressed:false,value:0});
 const s2=(i,on)=>p2.buttons[i]={pressed:!!on,value:on?1:0};
 let f2=null,tg=0,th=0;const st=(n=1,d=.016)=>{for(let i=0;i<n;i++){t+=d;a2.poll();}};const tp=i=>{s2(i,1);st();s2(i,0);st();};
 els.flareBtn=el('flareBtn',false);els.tankBtn=el('tankBtn');els.wingBtn=el('wingBtn',false);
 const a2=G.create({document:doc,now:()=>t,getPads:()=>[p2],flying:()=>true,layout:()=>lay,stick:()=>{},fire:on=>f2=on,throttle:d=>th+=d,
  target:()=>tg++,warn:w=>warned.push(w),lookSide:()=>{},
  map:{gear:'gearBtn',weapon:'armBtn',drop:'dropBtn',flapDown:'flapBtn',flapUp:'flapUpBtn',lt:'diveBtn',l3:'flareBtn',r3:'tankBtn',lookUp:'lookUp',lookDn:'lookDn',
   aero:'aeroBtn',bail:'bailBtn',pause:'pauseBtn',viewHold:'wingBtn'}});
 els.armBtn=el('armBtn');a2.poll();st();
 assert.equal(a2.layout(),'safari');
 // front buttons do nothing
 pressed.length=0;tg=0;p2.buttons[7]={pressed:true,value:1};st();assert.notEqual(f2,true,'RT does not fire');p2.buttons[7]={pressed:false,value:0};st();
 tp(4);tp(5);tp(6);assert.deepEqual(pressed,[],'LB/RB/LT press nothing');assert.equal(tg,0,'LB is not the target any more');
 // A held = guns
 s2(0,1);st();assert.equal(f2,true,'A held = guns');s2(0,0);st();assert.equal(f2,false,'A released = guns stop');
 pressed.length=0;tp(1);assert.deepEqual(pressed,['dropBtn'],'B = drop');
 pressed.length=0;tp(10);assert.deepEqual(pressed,['diveBtn'],'L3 = dive brakes (flare hidden)');
 els.diveBtn.shown=false;els.flareBtn.shown=true;pressed.length=0;tp(10);assert.deepEqual(pressed,['flareBtn'],'L3 = flare when no dive brakes');els.diveBtn.shown=true;els.flareBtn.shown=false;
 // Y tap = gear, hold 1.5 s = bail out (warning first), hold .8 s and let go = nothing
 pressed.length=0;tp(3);assert.deepEqual(pressed,['gearBtn'],'Y tap = gear');
 pressed.length=0;warned.length=0;s2(3,1);st(40,.02);s2(3,0);st();assert.deepEqual(pressed,[],'Y .8 s then released: no gear, no bail');assert.match(warned[0],/KEEP HOLDING/);
 s2(3,1);st(80,.02);s2(3,0);st();assert.deepEqual(pressed,['bailBtn'],'Y held 1.6 s = bail out once');
 // Build 315: X = flaps (tap down, hold up repeating)
 pressed.length=0;tp(2);assert.deepEqual(pressed,['flapBtn'],'X tap = flaps down');
 pressed.length=0;s2(2,1);st(50,.02);s2(2,0);st();assert.deepEqual(pressed,['flapUpBtn','flapUpBtn'],'X held 1 s = flaps up, one stage per .45 s');
 // Build 315: right stick flick left = arm bombs, right = next target; one action per flick, throttle unchanged
 pressed.length=0;th=0;tg=0;p2.axes=[0,0,-1,.3];st(50,.02);p2.axes=[0,0,0,0];st();assert.deepEqual(pressed,['armBtn'],'right stick left (held 1 s) = arm once');assert.equal(th,0,'a sideways flick leaves the throttle');assert.equal(tg,0);
 p2.axes=[0,0,1,0];st(50,.02);p2.axes=[0,0,0,0];st();p2.axes=[0,0,.9,0];st();p2.axes=[0,0,0,0];st();assert.equal(tg,2,'right stick right = next target, once per flick');assert.deepEqual(pressed,['armBtn']);
 th=0;p2.axes=[0,0,.2,-1];st(50,.02);p2.axes=[0,0,0,0];st();assert.ok(th>.6,'right stick up still = throttle ('+th.toFixed(2)+')');
 // View tap = target, hold = REALISTIC
 pressed.length=0;tg=0;tp(8);assert.equal(tg,1,'View tap = next target');assert.deepEqual(pressed,[]);
 s2(8,1);st(50,.02);s2(8,0);st();assert.deepEqual(pressed,['aeroBtn'],'View hold = REALISTIC');assert.equal(tg,1);
 // R3: drop tank; with a wingman button showing tap = tank, hold = order
 pressed.length=0;tp(11);assert.deepEqual(pressed,['tankBtn'],'R3 = drop tank');
 els.wingBtn.shown=true;pressed.length=0;tp(11);s2(11,1);st(50,.02);s2(11,0);st();assert.deepEqual(pressed,['tankBtn','wingBtn'],'R3 tap = tank, hold = wingman order');
 // live line and switching back
 els.padLive.textContent='';st(20,.02);assert.match(els.padLive.textContent,/layout safari/);
 lay='standard';pressed.length=0;tp(5);assert.deepEqual(pressed,['dropBtn'],'standard layout: RB drops again');
 assert.ok(G.HELP_SAFARI.europe.some(r=>/A \(hold\)/.test(r[0]))&&G.HELP_SAFARI.pacific.some(r=>/LB, RB/.test(r[0])),'safari help table');
}
// auto layout: an iPad browser picks safari, a desktop browser standard
{
 const nav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari',platform:'MacIntel',maxTouchPoints:5},configurable:true});
 assert.equal(G.layout(),'safari','iPadOS Safari (desktop user agent, touch) = safari');
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Mozilla/5.0 (X11; Linux x86_64) Chrome',platform:'Linux x86_64',maxTouchPoints:0},configurable:true});
 assert.equal(G.layout(),'standard','desktop = standard');
 G.setLayout('safari');assert.equal(G.layout(),'safari','manual choice wins');G.setLayout('auto');
 if(nav)Object.defineProperty(globalThis,'navigator',nav);else delete globalThis.navigator;
}
console.log('gamepad-input: right-stick throttle, RT guns, RB drop, LB target, A flaps, B gear, Y bail twice, D-pad look, View tap/hold, release, live line');

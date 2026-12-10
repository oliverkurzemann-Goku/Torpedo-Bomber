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
console.log('gamepad-input: right-stick throttle, RT guns, RB drop, LB target, A flaps, B gear, Y bail twice, D-pad look, View tap/hold, release, live line');

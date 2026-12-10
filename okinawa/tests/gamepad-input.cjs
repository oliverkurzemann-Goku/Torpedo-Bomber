/* Build 307: gamepad-input.js without a browser - stick response, button edges, hidden buttons, View tap/hold,
 * releasing held guns/stick when the flight ends, a pad connecting with buttons already down. */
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
let t=0;const pressed=[];
const el=(id,shown=true)=>({id,shown,dispatchEvent(e){pressed.push(id);},getClientRects(){return this.shown?[1]:[];}});
const els={gearBtn:el('gearBtn'),hidden:el('hidden',false),aeroBtn:el('aeroBtn'),bailBtn:el('bailBtn'),pauseBtn:el('pauseBtn'),a:el('a',false),b:el('b')};
const doc={getElementById:id=>els[id]||null,querySelectorAll:()=>[],head:null};
const pad={id:'pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
const set=(i,on)=>pad.buttons[i]={pressed:!!on,value:on?1:0};
let flying=true,fire=null,stick=null,thr=0;
set(3,1);   // Y already held when the pad shows up
const api=G.create({document:doc,now:()=>t,getPads:()=>[pad],flying:()=>flying,stick:(r,p)=>stick=[r,p],fire:on=>fire=on,throttle:d=>thr+=d,
 map:{gear:'gearBtn',weapon:'hidden',aero:'aeroBtn',bail:'bailBtn',pause:'pauseBtn',right:['a','b']}});
api.poll();t+=.016;api.poll();
assert.deepEqual(pressed,[],'a button held while connecting is not a press');
set(3,0);api.poll();set(3,1);t+=.016;api.poll();assert.deepEqual(pressed,['gearBtn'],'Y presses the gear button once');
t+=.016;api.poll();assert.deepEqual(pressed,['gearBtn'],'holding Y does not repeat');
set(3,0);api.poll();
set(2,1);api.poll();set(2,0);api.poll();assert.deepEqual(pressed,['gearBtn'],'hidden button: nothing pressed');
set(15,1);api.poll();set(15,0);api.poll();assert.equal(pressed.at(-1),'b','first visible button of a list');
// View tap = REALISTIC, hold = bail out (no REALISTIC then)
pressed.length=0;
set(8,1);api.poll();t+=.2;set(8,0);api.poll();assert.deepEqual(pressed,['aeroBtn'],'View tap');
pressed.length=0;set(8,1);api.poll();for(let i=0;i<100;i++){t+=.02;api.poll();}set(8,0);api.poll();
assert.deepEqual(pressed,['bailBtn'],'View hold = bail out once, no REALISTIC');
// throttle proportional to the trigger and the frame time
thr=0;pad.buttons[7]={pressed:true,value:.5};for(let i=0;i<50;i++){t+=.02;api.poll();}pad.buttons[7]={pressed:false,value:0};
assert.ok(Math.abs(thr-.5*.75*1)<.02,'half trigger for 1 s = 0.375 throttle ('+thr.toFixed(3)+')');
// guns and stick are released when the flight ends
set(0,1);api.poll();assert.equal(fire,true);pad.axes=[1,0,0,0];api.poll();assert.ok(stick[0]<-.99);
flying=false;t+=.02;api.poll();assert.equal(fire,false,'guns stop when the flight ends');assert.deepEqual(stick,[0,0],'stick centres when the flight ends');
// controller unplugged
flying=true;set(0,1);t+=.02;api.poll();
pad.connected=false;api.poll();assert.equal(api.connected,false);assert.equal(fire,false,'unplugging stops the guns');
console.log('gamepad-input: stick, edges, hidden buttons, View tap/hold, throttle, release on leaving the flight');

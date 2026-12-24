// Exercise the actual attitude controllers from both current campaigns.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
require('../../sortie-features.js');const {SortieFeatures}=global;require('../../p47-performance');require('../../me262-performance');
require('../../flight-envelope');const {FlightEnvelope}=global;const FlightDynamics=require('../../flight-dynamics');
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function controller(file,start){
  const html=fs.readFileSync(path.join(root,file),'utf8');
  const a=html.indexOf(start,html.indexOf('function updateFlight(dt)'));
  const b=html.indexOf('  // bank-to-turn:',a);
  assert(a>0&&b>a,file+' attitude controller not found');
  const handling=Object.fromEntries(['zero','corsair','sbd','avenger'].map(kind=>{const h=FlightEnvelope.handling(kind,{rollLim:kind==='zero'?1.52:1.42});return [kind,{roll:h.rollAuth,pitch:h.pitchAuth,name:kind}];}));
  return vm.runInNewContext('(function(P,inputRoll,inputPitch,aeroMode,dt,d,stallSpd,steerSign){'+
    'const load=SortieFeatures.Handling.sample(P),controls=SortieFeatures.Damage.controls(P),configuration=SortieFeatures.Handling.configuration(P,stallSpd),departure=SortieFeatures.Handling.departure(P,dt,stallSpd);'+html.slice(a,b)+'})',{SortieFeatures,FlightDynamics,FlightEnvelope,PAC_HANDLING:handling,MISSIONS:[{}],mission:0,P47Performance:require('../../p47-performance'),STALL_SPD:40,isDefend:()=>true,isSBD:()=>false,pacificKind:()=>'zero'});
}
function turnController(file,kind){
  const html=fs.readFileSync(path.join(root,file),'utf8');
  const a=html.indexOf('  // bank-to-turn:',html.indexOf('function updateFlight(dt)'));
  const b=html.indexOf(file==='remagen-mission.html'?'  // vertical speed:':'  // speed toward throttle target',a);
  assert(a>0&&b>a,file+' turn controller not found');
  return vm.runInNewContext('(function(P,aeroMode,dt,d,stallSpd){const load=SortieFeatures.Handling.sample(P),controls=SortieFeatures.Damage.controls(P),configuration=SortieFeatures.Handling.configuration(P,stallSpd),feel=FlightDynamics.authority(P.ac,P.spd,stallSpd),'+
    'liftCtx={loadSpeed:load.speed,stallPenalty:controls.stallPenalty,gFactor:configuration.gFactor,flaps:controls.flaps.mean};'+html.slice(a,b)+'})',
    {SortieFeatures,FlightDynamics,FlightEnvelope,windZ:0,AC:{name:kind,turn:1.3,gLim:7}});
}
for(const [file,start,kind] of [
  ['remagen-mission.html','  const dmgF = (P.hull < d.hull','p47'],
  ['torpedo-carrier.html','  const dmgF = P.hull<60','zero']
]){
  const fly=controller(file,start),turn=turnController(file,kind),p={roll:0,pitch:0,spd:kind==='zero'?105:150,ac:kind,
    hull:130,gear:0,rollBias:0,pitchVel:0,rollVel:0};
  const d={rollLim:1.56,pitchLim:1.15,pitchAuth:.85,rollAuth:.9,gLim:6,hull:130,stall:40};
  // The Zero/Thunderbolt normal mode now permits steep banking yet still
  // self-centres when the touch stick is released.
  for(let i=0;i<90;i++)fly(p,1,0,false,.04,d,40,1);
  assert(p.roll>1.05&&p.roll<1.57,file+' full stick must reach a steep bank');
  const bankAtRelease=p.roll;
  fly(p,0,0,false,.04,d,40,1);
  assert(p.roll>bankAtRelease*.95,file+' normal neutral must level smoothly, not snap in one frame');
  for(let i=0;i<14;i++)fly(p,0,0,false,.04,d,40,1);
  assert(p.roll>bankAtRelease*.12&&p.roll<bankAtRelease*.8,file+' normal neutral should unwind the bank in 0.6 seconds');
  for(let i=0;i<60;i++)fly(p,0,0,false,.04,d,40,1);
  assert(Math.abs(p.roll)<.002,file+' normal mode must settle level within three seconds');
  p.roll=Math.PI/2;p.pitch=0;p.heading=0;
  for(let i=0;i<35;i++){fly(p,0,0,true,.04,d,40,1);turn(p,true,.04,d,40);}
  const bankOnly=Math.abs(p.heading);
  assert(bankOnly>.05,file+' a bank must turn briefly as AERO levels neutral controls');
  p.roll=Math.PI/2;p.pitch=0;p.heading=0;
  for(let i=0;i<35;i++){fly(p,0,1,true,.04,d,40,1);turn(p,true,.04,d,40);}
  assert(Math.abs(p.pitch)<.02,file+' knife-edge pull should turn rather than loop');
  assert(Math.abs(p.heading)>bankOnly*1.5,file+' pulling must tighten the banked turn');
  p.roll=70*Math.PI/180;p.pitch=0;p.heading=0;
  for(let i=0;i<35;i++){fly(p,0,1,true,.04,d,40,1);turn(p,true,.04,d,40);}
  assert(p.pitch>.15&&Math.abs(p.heading)>.3,file+' 70° pull must climb and turn');
  p.roll=0;p.pitch=0;
  let travelled=0,old=p.roll,upsideDown=false;
  for(let i=0;i<250&&travelled<Math.PI*2;i++){
    fly(p,1,0,true,.04,d,40,1);
    travelled+=Math.abs(angleDelta(p.roll,old));old=p.roll;
    if(Math.abs(p.roll)>2.9)upsideDown=true;
  }
  assert(upsideDown&&travelled>=Math.PI*2,file+' must rotate through a full 360° roll');
  p.roll=0;p.pitch=0;travelled=0;old=0;upsideDown=false;
  for(let i=0;i<400&&travelled<Math.PI*2;i++){
    fly(p,0,1,true,.04,d,40,1);
    travelled+=Math.abs(angleDelta(p.pitch,old));old=p.pitch;
    if(Math.abs(p.pitch)>2.9)upsideDown=true;
  }
  assert(upsideDown&&travelled>=Math.PI*2,file+' must rotate through a full 360° loop');
  p.roll=1.32;p.rollVel=0;p.pitch=0;
  for(let i=0;i<55;i++)fly(p,0,0,true,.04,d,40,1);
  assert(p.roll>.08&&p.roll<.7,file+' AERO bank should unwind gradually');
  for(let i=0;i<100;i++)fly(p,0,0,true,.04,d,40,1);
  assert(Math.abs(p.roll)<.04,file+' AERO neutral stick eventually levels the wings');
  p.roll=Math.PI/2;p.pitch=0;
  for(let i=0;i<25;i++)fly(p,0,1,true,.04,d,40,1);
  assert(Math.abs(p.roll-Math.PI/2)<.04,file+' holding back-stick preserves knife-edge pull');
  console.log(file,kind,'coupled bank/pull, full roll and loop');
}
const rhine=fs.readFileSync(path.join(root,'remagen-mission.html'),'utf8');
const a=rhine.indexOf('const AC={'),b=rhine.indexOf('\n};',a);
assert(a>0&&b>a,'Rhine aircraft definitions not found');
const AC=vm.runInNewContext(rhine.slice(a,b+3)+'\nAC');
const headingAfterTurn=(kind,speed)=>{
  // Compare a normal bank at a speed where the wing, not the structure, limits the pull.
  const turn=turnController('remagen-mission.html',kind),p={ac:kind,roll:.7,spd:speed,heading:0};
  for(let i=0;i<35;i++)turn(p,true,.04,AC[kind],AC[kind].stall);
  return p.heading;
};
assert(headingAfterTurn('bf109',80)>headingAfterTurn('p47',80)*1.15,
  'Fleet balance: the light Bf 109 turns tighter than the heavy P-47 at equal speed and bank (below corner speed)');
assert(headingAfterTurn('p47',150)>headingAfterTurn('bf109',150)*.95,
  'Fleet balance: above corner speed the structure limits both fighters, so the Jug holds its own');
assert(AC.bf109.rollAuth<AC.fw190.rollAuth,'Bf 109 roll response must be gentler than Fw 190');

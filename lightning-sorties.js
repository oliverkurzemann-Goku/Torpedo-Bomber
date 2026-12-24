/* Build 325: the two sorties made for the P-38L Lightning. Pure rules and flight paths, no THREE/DOM; the game glue is the "LIGHTNING SORTIES" block of
 * remagen-mission.html. All values are game decisions (category C).
 *  photo  - an unarmed F-5 run: hold a height band, wings level, over each point until the cameras have their strip.
 *  jackal - night intruder: Bf 110s come home to the German strip one after the other, with the lights on; the player waits for them. */
(function(root){
'use strict';
const G=9.81,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---- the photo run ----------------------------------------------------------------------------------------
const PHOTO={r:750,min:450,max:1250,bank:.17,pitch:.17,hold:3,sharp:230,points:4};
// s = {t,best}; c = {dist,agl,roll,pitch}. 'done' once the strip is on film; a disturbed run rewinds at twice the speed it was gained.
function photoStep(s,dt,c){
 const inside=c.dist<PHOTO.r;
 let state='far';
 if(inside)state=c.agl<PHOTO.min?'low':c.agl>PHOTO.max?'high':Math.abs(c.roll)>PHOTO.bank||Math.abs(c.pitch)>PHOTO.pitch?'level':'run';
 if(state==='run'){s.t+=dt;s.best=Math.min(s.best??Infinity,c.dist);}else s.t=Math.max(0,s.t-2*dt);
 if(!inside&&s.t===0)s.best=Infinity;
 return {state,progress:clamp(s.t/PHOTO.hold,0,1),done:s.t>=PHOTO.hold-1e-9,sharp:(s.best??Infinity)<PHOTO.sharp};
}
const PHOTO_HINT={low:'TOO LOW — CLIMB ABOVE 1,500 FT',high:'TOO HIGH — BELOW 4,100 FT',level:'WINGS LEVEL — THE CAMERAS NEED A STEADY AEROPLANE'};

// ---- the returning night fighters -------------------------------------------------------------------------
const JACKAL={need:3,maxAir:2,gap:{rookie:26,vet:34,ace:42},first:4,guards:{rookie:1,vet:2,ace:3},lightsOut:22,
 gate:5200,down:7000,side:1700,alt:430,cruise:100,evadeSpd:128,evade:9,finalSpd:62,glide:.07,bank:.75,floor:75,
 decel:3.1,taxi:8,parkZ:46,rearRange:430,rearCone:-.55,rearGap:.42,parkedMax:4};
// f = {x,z,y,length}: the strip, landings toward +x. Every aircraft starts on its own side of the field, high and to the west.
function start(i,f,rand=Math.random){
 const side=i%2?1:-1;
 return {mode:'inbound',leg:0,side,x:f.x-JACKAL.down-1500-rand()*900,z:f.z+side*(2700+rand()*1500),y:f.y+JACKAL.alt+260,
  heading:Math.PI/2*(side>0?1.55:.45),pitch:0,roll:0,spd:JACKAL.cruise,slot:i%JACKAL.parkedMax,t:0,evadeT:0,wave:rand()*6.28};
}
// flown with a bank limit (the heading follows the roll), a rate-limited roll and pitch, and a floor that looks ahead
function fly(h,dt,tx,ty,tz,spd,ground,bank=JACKAL.bank,floor=JACKAL.floor){
 const v=Math.max(40,h.spd),want=Math.atan2(tx-h.x,tz-h.z),e=wrap(want-h.heading);
 const rollWant=Math.atan(clamp(e/1.3,-.9,.9)*v/G),r=clamp(rollWant,-bank,bank);
 h.roll+=clamp((r-h.roll)*3,-.9,.9)*dt;h.heading=wrap(h.heading+G*Math.tan(h.roll)/v*dt);
 const ax=h.x+Math.sin(h.heading)*v*4,az=h.z+Math.cos(h.heading)*v*4,low=Math.max(ground(h.x,h.z),ground(ax,az))+floor;
 const climb=clamp((Math.max(ty,low)-h.y)*.35,-11,9),p=Math.asin(clamp(climb/v,-.3,.3));
 h.pitch+=clamp((p-h.pitch)*1.6,-.3,.3)*dt;h.spd+=clamp(spd-h.spd,-5*dt,4*dt);
 h.x+=Math.sin(h.heading)*Math.cos(h.pitch)*h.spd*dt;h.z+=Math.cos(h.heading)*Math.cos(h.pitch)*h.spd*dt;
 h.y=Math.max(h.y+Math.sin(h.pitch)*h.spd*dt,ground(h.x,h.z)+Math.min(floor,25));
}
// one step of one aircraft. o = {field, ground(x,z), lights}; returns an event name or null.
function step(h,dt,o){
 const f=o.field,J=JACKAL;h.t+=dt;
 if(h.mode==='inbound'){
  // two way-points (west of the field, then the gate on the centre line); with the field dark he flies the first one again
  const wp=h.leg===0||!o.lights?{x:f.x-J.down,z:f.z+h.side*J.side}:{x:f.x-J.gate,z:f.z};
  if(!o.lights&&Math.hypot(wp.x-h.x,wp.z-h.z)<900){wp.x-=1500*Math.cos(h.t*.12);wp.z+=h.side*1500*Math.sin(h.t*.12);}
  fly(h,dt,wp.x,f.y+J.alt,wp.z,J.cruise,o.ground);
  if(h.leg===0&&Math.hypot(wp.x-h.x,wp.z-h.z)<800&&o.lights)h.leg=1;
  const toRun=Math.abs(wrap(h.heading-Math.PI/2));
  if(h.leg===1&&o.lights&&toRun<1.1&&h.x>f.x-J.gate-900&&h.x<f.x-3000){h.mode='final';return 'final';}
  if(h.leg===1&&h.x>f.x-2600)h.leg=0;   // came in crooked: round again
  return null;
 }
 if(h.mode==='final'){
  const touch=f.x-f.length/2+150,left=touch-h.x;
  if(!o.lights&&left>1300){h.mode='inbound';h.leg=0;return 'waveoff';}
  const line=f.y+Math.max(0,left)*J.glide,slow=clamp(left/3200,0,1);
  const lead=Math.max(260,Math.min(900,left*.5));
  fly(h,dt,h.x+lead,Math.max(line,left>350?o.ground(h.x,h.z)+22:0),f.z,J.finalSpd+slow*30,o.ground,.5,left>350?16:-2);
  const gy=o.ground(h.x,h.z);
  if(left<=260){h.y=Math.max(gy,Math.min(h.y,gy+Math.max(0,left+60)*.05));h.roll*=Math.max(0,1-3*dt);}
  if(left<-40||(left<=200&&h.y<=gy+.4)){h.mode='roll';h.y=gy;h.roll=0;h.pitch=0;return 'down';}
  return null;
 }
 if(h.mode==='roll'){
  h.spd=Math.max(J.taxi,h.spd-J.decel*dt);h.pitch=0;h.roll=0;
  const off=h.spd<=J.taxi+.01,want=off?(h.side>0?0:Math.PI):Math.PI/2+clamp((f.z-h.z)*-.01,-.1,.1)*-1;
  h.heading+=clamp(wrap(want-h.heading),-.45*dt,.45*dt);
  h.x+=Math.sin(h.heading)*h.spd*dt;h.z+=Math.cos(h.heading)*h.spd*dt;h.y=o.ground(h.x,h.z);
  if(off&&Math.abs(h.z-f.z)>J.parkZ+h.slot*24){h.mode='parked';h.spd=0;return 'parked';}
  return null;
 }
 if(h.mode==='evade'){
  h.evadeT-=dt;const a=h.breakHd+Math.sin(h.t*1.1+h.wave)*.7;
  fly(h,dt,h.x+Math.sin(a)*900,Math.max(h.y+20,f.y+260),h.z+Math.cos(a)*900,J.evadeSpd,o.ground,1.0);
  if(h.evadeT<=0){h.mode='inbound';h.leg=0;}
 }
 return null;
}
// shot at: he breaks off, unless he is already over the threshold or on the ground
function alarm(h,f){
 if(h.mode==='roll'||h.mode==='parked'||h.mode==='evade'||(h.mode==='final'&&f.x-f.length/2-h.x<700))return false;
 h.mode='evade';h.evadeT=JACKAL.evade;h.breakHd=h.heading+(h.side>0?-1:1)*1.2;return true;
}
// the rear gunner fires at what sits behind him
function rearGun(h,dx,dy,dz){
 const d=Math.hypot(dx,dy,dz);if(d>JACKAL.rearRange||d<30||h.mode==='roll'||h.mode==='parked')return false;
 return (dx*Math.sin(h.heading)+dz*Math.cos(h.heading))/d<JACKAL.rearCone;
}
const api={PHOTO,PHOTO_HINT,photoStep,JACKAL,start,step,alarm,rearGun};
root.LightningSorties=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

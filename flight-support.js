/* Shared swept surface tests, local vegetation collisions and selectable navigation. */
(function(root){
'use strict';
function surfaceHit(a,b,heightAt,clearance=.15){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/8));
 let previous=0;
 for(let i=0;i<=n;i++){
  const t=i/n,x=a.x+dx*t,z=a.z+dz*t;
  if(a.y+dy*t<=heightAt(x,z)+clearance){
   let lo=previous,hi=t;
   for(let j=0;j<10;j++){const m=(lo+hi)/2;if(a.y+dy*m>heightAt(a.x+dx*m,a.z+dz*m)+clearance)lo=m;else hi=m;}
   const x=a.x+dx*hi,z=a.z+dz*hi;return new THREE.Vector3(x,heightAt(x,z)+clearance,z);
  }
  previous=t;
 }
 return null;
}
function skinHeight(model,parent,x,z){
 // r128 CPU raycasts do not decode the SBD's normalized Int16 positions.
 parent.updateWorldMatrix(true,true);const inverse=parent.matrixWorld.clone().invert(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let top=-Infinity;
 model.traverse(o=>{
  if(!o.isMesh||!o.geometry)return;
  for(let node=o;node&&node!==parent;node=node.parent)if(!node.visible)return;
  const p=o.geometry.attributes.position,idx=o.geometry.index,m=new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
  const divisor=p.array instanceof Int16Array?32767:p.array instanceof Uint16Array?65535:p.array instanceof Int8Array?127:255;
  const read=(i,v)=>{v.fromBufferAttribute(p,i);if(p.normalized)v.set(Math.max(-1,v.x/divisor),Math.max(-1,v.y/divisor),Math.max(-1,v.z/divisor));return v.applyMatrix4(m);};
  for(let i=0;i<(idx?idx.count:p.count);i+=3){
   read(idx?idx.getX(i):i,a);read(idx?idx.getX(i+1):i+1,b);read(idx?idx.getX(i+2):i+2,c);
   if(x<Math.min(a.x,b.x,c.x)||x>Math.max(a.x,b.x,c.x)||z<Math.min(a.z,b.z,c.z)||z>Math.max(a.z,b.z,c.z))continue;
   const det=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);if(Math.abs(det)<1e-10)continue;
   const u=((x-a.x)*(c.z-a.z)-(z-a.z)*(c.x-a.x))/det,v=((b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x))/det;
   if(u<-.000001||v<-.000001||u+v>1.000001)continue;
   const y=a.y+u*(b.y-a.y)+v*(c.y-a.y);if(Math.abs(y)<3)top=Math.max(top,y);
  }
 });return Number.isFinite(top)?top:null;
}
function canDitch(p,stall,approach){
 // Judge the actual impact, including the flap-adjusted stall speed. A hook
 // left down, or power needed by a damaged engine, cannot turn a gentle
 // wheels-up water landing into a bounce. Low power is still good guidance.
 return p.alive&&p.hull>0&&p.gear<.25&&
  p.spd>=stall*.8&&p.spd<=approach+14&&p.vSpeed>=-3.5&&p.vSpeed<=1.5&&
  p.pitch>=-.06&&p.pitch<=.20&&Math.abs(p.roll)<=.18;
}
function centerChase(camera,position,track){
 // World-space follow easing lags behind crosswind as well as forward motion.
 // Remove only its sideways component in the current heading frame, retaining
 // the existing distance/height easing and the intentional bank/impact shake.
 const length=Math.hypot(track.x,track.z);
 if(length<1e-6)return;
 const x=-track.z/length,z=track.x/length;
 const side=(camera.position.x-position.x)*x+(camera.position.z-position.z)*z;
 camera.position.x-=x*side;camera.position.z-=z*side;
}
// Build 229: the REALISTIC chase camera. Its target (want) already carries the bank-dependent offset along the
// aircraft's own up axis, so only the SIDEWAYS LAG of the position easing is removed here, weighted by how well the
// heading frame is defined: gone below 0.3 of the nose's horizontal part (nearly vertical), full above 0.7, smooth
// in between. The old rule (centerChase on position - aircraft, switched at a horizontal part of 0.6) removed the
// whole bank offset on one side of that line and none on the other: a sideways pop of the picture, metres wide,
// every time a banked pull or push crossed ~53 degrees of pitch - worst in the fastest-turning type, the Zero.
function centerChaseLag(camera,want,track){
 const length=Math.hypot(track.x,track.z);
 const t=Math.max(0,Math.min(1,(length-.3)/.4)),w=t*t*(3-2*t);
 if(w<=0)return;
 const x=-track.z/length,z=track.x/length;
 const side=(camera.position.x-want.x)*x+(camera.position.z-want.z)*z;
 camera.position.x-=x*side*w;camera.position.z-=z*side*w;
}
function createAeroRig(){return {dir:null,up:null};}
// Build 215: chase direction and up-vector for AERO manoeuvres. The camera follows the aircraft's own
// nose and wing axis (exponentially smoothed) instead of its heading, so over the top of a loop it
// stays BEHIND the aircraft rather than ending up in front of the nose. Works on vector objects with
// clone/lerp/normalize/dot/addScaledVector (THREE.Vector3); returns the same rig.
function aeroChase(rig,nose,up,dt,rate=6){
 // A smoothed follower lags a real manoeuvre by at most rate-limit/rate (about 25 degrees at 150 deg/s), so a
 // larger gap means the aircraft was repositioned (mission start, respawn): snap instead of swinging round.
 if(!rig.dir||rig.dir.dot(nose)<.5){rig.dir=nose.clone();rig.up=up.clone();}
 const k=1-Math.exp(-Math.max(0,dt)*rate);
 rig.dir.lerp(nose,k).normalize();
 rig.up.lerp(up,k);
 rig.up.addScaledVector(rig.dir,-rig.up.dot(rig.dir));
 if(rig.up.lengthSq()<1e-8)rig.up.copy(up).addScaledVector(rig.dir,-up.dot(rig.dir));
 rig.up.normalize();
 return rig;
}
// Critically damped follower (natural frequency wn, rad/s): the wingman's hands do not follow the leader's
// every twitch. Stepped in sub-steps of at most 1/60 s so the result does not depend on the frame rate.
function follow(w,key,target,dt,wn){
 let st=w[key];if(!st)st=w[key]={x:target.x,y:target.y,z:target.z,vx:0,vy:0,vz:0};
 const n=Math.max(1,Math.ceil(dt*60-1e-9)),h=dt/n;
 for(let i=0;i<n;i++){
  st.vx+=(wn*wn*(target.x-st.x)-2*wn*st.vx)*h;st.vy+=(wn*wn*(target.y-st.y)-2*wn*st.vy)*h;st.vz+=(wn*wn*(target.z-st.z)-2*wn*st.vz)*h;
  st.x+=st.vx*h;st.y+=st.vy*h;st.z+=st.vz*h;
 }
 return st;
}
function guideWingman(w,desiredVelocity,dt,forming,wind=null){
 // Computed core: the wingman is the player's own type flown through the same forces (FlightControl.ai).
 // The calm-formation limits below (bank, yaw rate, pitch rate, roll rate) stay as the pilot's choices.
 // desiredVelocity is over the ground; the aircraft flies through the air and drifts with the wind.
 if(root.FlightCoreEnabled&&root.FlightControl&&w.kind&&root.FlightCore?.has(w.kind)&&dt>0){
  const wx=wind?.x||0,wz=wind?.z||0,air={x:desiredVelocity.x-wx,y:desiredVelocity.y,z:desiredVelocity.z-wz};
  w.spd=w.spd??w.vel.length();
  // Build 224: smooth hands. The wanted velocity passes a critically damped follower (the pilot reads the
  // leader with a lag of about half a second) and the stick/throttle may only change at human rates:
  // roll acceleration, pull rate and throttle rate are limited, so there is no bang-bang roll and no surging.
  const wn=forming?4.5:5.5,f=follow(w,'fv',air,dt,wn);
  const aim={x:f.x,y:f.y,z:f.z},want=Math.hypot(f.x,f.y,f.z);
  // Bank: what the yaw-rate limit needs at the formation's slow speeds (with the manoeuvre gain), no more.
  root.FlightControl.ai(w,dt,aim,want,{maxBank:forming?.8:.9,maxYaw:Math.min(.24,24/Math.max(28,w.spd)),
   // Station keeping needs a tighter throttle than free flight: the slot correction asks for speed changes
   // faster than the default pilot's loose speed hold follows, which left the escort surging in and out.
   // Rates commanded a few per cent inside the calm-formation limits (pitch .14/.22, roll .32 rad/s): the
   // core's attitude integration adds a little coupling on top of the commanded rate.
   maxPitchRate:forming?.135:.21,maxRollRate:forming?.45:.5,turnGain:1.5,kp:forming?.5:.09,ki:forming?.03:.05,
   rollAccel:forming?1.5:1.8,bankTau:forming?.25:.2,loadRate:forming?1.2:1.6,powerRate:forming?.5:.7,assist:w.assist||0});
  w.vel.x+=wx;w.vel.z+=wz;w.pos.x+=wx*dt;w.pos.z+=wz*dt;
  return;
 }
 // Steer the flight path itself, then render the same attitude. Previously
 // velocity turned independently of the rate-limited mesh, so close escorts
 // slid sideways even when their displayed bank/yaw looked smooth.
 const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
 const approach=(v,target,step)=>v+clamp(target-v,step);
 const horizontal=Math.hypot(desiredVelocity.x,desiredVelocity.z);
 const heading=Math.atan2(desiredVelocity.x,desiredVelocity.z);
 const pitch=clamp(Math.atan2(desiredVelocity.y,Math.max(1,horizontal)),.5);
 const speed=desiredVelocity.length(),steps=Math.max(1,Math.ceil(dt*60)),h=dt/steps;
 w.spd=w.spd??w.vel.length();
 for(let i=0;i<steps;i++){
  const error=Math.atan2(Math.sin(heading-w.heading),Math.cos(heading-w.heading));
  const maxYaw=Math.min(.25,25/Math.max(28,w.spd));
  const yaw=w.yawRate||0;
  w.yawRate=approach(yaw,clamp(error*1.5,maxYaw),(forming?.12:.18)*h);
  w.heading+=(yaw+w.yawRate)*.5*h;
  const pitchRate=w.pitchRate||0;
  w.pitchRate=approach(pitchRate,clamp((pitch-w.pitch)*1.8,forming?.14:.22),(forming?.24:.36)*h);
  w.pitch+=(pitchRate+w.pitchRate)*.5*h;
  const acceleration=w.acceleration||0;
  w.acceleration=approach(acceleration,clamp((speed-w.spd)*.8,forming?3:5),(forming?1.8:3)*h);
  w.spd=Math.max(1,w.spd+(acceleration+w.acceleration)*.5*h);
  const bank=clamp(Math.atan2(w.spd*Math.cos(w.pitch)*w.yawRate,9.81),forming?.55:.65);
  const rollRate=w.rollRate||0;
  w.rollRate=approach(rollRate,clamp((bank-w.roll)*2,forming?.32:.5),(forming?.7:1)*h);
  w.roll+=(rollRate+w.rollRate)*.5*h;
  const cp=Math.cos(w.pitch);
  w.vel.set(Math.sin(w.heading)*cp*w.spd,Math.sin(w.pitch)*w.spd,Math.cos(w.heading)*cp*w.spd);
  w.pos.addScaledVector(w.vel,h);
 }
}
class TreeIndex{
 constructor(groundAt=null){this.cells=new Map();this.size=64;this.count=0;this.groundAt=groundAt;}
 add(x,z,y,height,radius,trunk=.2){
  const item={x,z,y,height,radius,trunk,foundationOffset:this.groundAt?y-this.groundAt(x,z):0};this.count++;
  for(let ix=Math.floor((x-radius)/64);ix<=Math.floor((x+radius)/64);ix++)for(let iz=Math.floor((z-radius)/64);iz<=Math.floor((z+radius)/64);iz++){
   const key=ix+','+iz;if(!this.cells.has(key))this.cells.set(key,[]);this.cells.get(key).push(item);
  }
 }
 hit(a,b,padding=.65){
  const visited=new Set();
  for(let ix=Math.floor((Math.min(a.x,b.x)-padding)/64);ix<=Math.floor((Math.max(a.x,b.x)+padding)/64);ix++)for(let iz=Math.floor((Math.min(a.z,b.z)-padding)/64);iz<=Math.floor((Math.max(a.z,b.z)+padding)/64);iz++){
   for(const t of this.cells.get(ix+','+iz)||[]){
    if(visited.has(t))continue;visited.add(t);
    if(this.groundAt)t.y=this.groundAt(t.x,t.z)+t.foundationOffset;
    if(Math.min(a.y,b.y)>t.y+t.height+padding||Math.max(a.y,b.y)<t.y-padding)continue;
    const ellipsoid=(cy,ry,r)=>{
     const ax=(a.x-t.x)/r,ay=(a.y-cy)/ry,az=(a.z-t.z)/r,dx=(b.x-a.x)/r,dy=(b.y-a.y)/ry,dz=(b.z-a.z)/r;
     const l=dx*dx+dy*dy+dz*dz,f=Math.max(0,Math.min(1,l?-(ax*dx+ay*dy+az*dz)/l:0));
     return (ax+dx*f)**2+(ay+dy*f)**2+(az+dz*f)**2<=1;
    };
    if(ellipsoid(t.y+t.height*.72,t.height*.3+padding,t.radius+padding)||ellipsoid(t.y+t.height*.35,t.height*.4+padding,t.trunk+padding))return t;
   }
  }
  return null;
 }
}
function treeStrike(index,from,to,right,span=5){
 if(!index)return null;
 for(const offset of [0,-span,span]){
  const a=from.clone().addScaledVector(right,offset),b=to.clone().addScaledVector(right,offset);
  const hit=index.hit(a,b);if(hit)return hit;
 }
 // The leading edge itself can hit a trunk between the three swept samples.
 return index.hit(to.clone().addScaledVector(right,-span),to.clone().addScaledVector(right,span),.35);
}
class Navigation{
 constructor(canvas,contacts,changed){
  this.canvas=canvas;this.contacts=contacts;this.changed=changed;this.selected=null;this.mode='AUTO';this.markers=[];
  const button=document.createElement('button');button.className='navSelect';button.textContent='TARGET / RTB';button.type='button';button.title='Choose a radar contact or return to base';
  const panel=document.createElement('div');panel.className='navChoices';panel.hidden=true;
  canvas.after(button,panel);this.button=button;this.panel=panel;
  button.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.open();});
  canvas.style.touchAction='none';canvas.title='Tap a contact to select it';
  canvas.addEventListener('pointerdown',e=>{
   e.preventDefault();e.stopPropagation();const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)*canvas.width/box.width,y=(e.clientY-box.top)*canvas.height/box.height;
   const near=this.markers.filter(m=>Math.hypot(m.x-x,m.y-y)<12).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
   if(near.length===1)this.choose(near[0].contact);else this.open(near.length?near.map(m=>m.contact):null);
  });
 }
 reset(){this.selected=null;this.mode='AUTO';this.panel.hidden=true;this.button.textContent='TARGET / RTB';this.button.title='Choose a radar contact or return to base';}
 choose(c){this.selected=c?.ref||null;this.mode=c?.kind==='BASE'?'BASE':c?'SELECT':'AUTO';this.button.textContent=c?.kind==='BASE'?'RTB':c?c.kind+' SELECTED':'TARGET / RTB';this.button.title=c?.label||'Choose a radar contact or return to base';this.panel.hidden=true;this.changed();}
 // Build 309: next contact in turn (game controller LB): AUTO -> each radar contact -> AUTO. Returns the chosen contact or null (AUTO).
 cycle(dir=1){
  const list=[null,...this.contacts()];
  const cur=this.mode==='AUTO'?0:list.findIndex(c=>c&&(this.mode==='BASE'?c.kind==='BASE':c.ref===this.selected));
  const next=list[((cur<0?0:cur)+dir+list.length)%list.length];
  this.choose(next);return next;
 }
 open(choices=null){
  this.panel.replaceChildren();
  const items=[{label:'AUTO — MISSION',auto:true},...choices||this.contacts()];
  for(const c of items){const b=document.createElement('button');b.type='button';b.textContent=c.label+(c.range?' · '+c.range:'');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.choose(c.auto?null:c);});this.panel.append(b);}
  this.panel.hidden=!this.panel.hidden;
 }
 resolve(fallback){
  const all=this.contacts();
  if(this.mode==='BASE')return all.find(c=>c.kind==='BASE')||fallback;
  if(this.mode==='SELECT'){
   const c=all.find(c=>c.ref===this.selected);if(c)return c;
   this.reset();
  }
  return fallback;
 }
 paint(ctx,put,center,radius){
  this.markers=[];
  for(const contact of this.contacts()){
   const p=put(contact.pos.x,contact.pos.z),dx=p[0]-center,dy=p[1]-center,l=Math.hypot(dx,dy),f=l>radius?radius/l:1,x=center+dx*f,y=center+dy*f;
   ctx.fillStyle=contact.kind==='BASE'?'#8ed77e':contact.kind==='RECON'?'#80d5ee':contact.kind==='BANDIT'||contact.kind==='BOMBER'?'#ff694e':'#ebbf5b';
   ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();
   if(contact.ref===this.selected||this.mode==='BASE'&&contact.kind==='BASE'){ctx.strokeStyle='#fff4c5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.stroke();}
   this.markers.push({x,y,contact});
  }
 }
}
root.FlightSupport={surfaceHit,skinHeight,canDitch,centerChase,centerChaseLag,createAeroRig,aeroChase,guideWingman,TreeIndex,treeStrike,Navigation};
})(typeof window==='undefined'?globalThis:window);

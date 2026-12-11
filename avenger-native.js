/* Build 319: native rig for assets/aircraft/avenger-v5.glb ("Avenger V5" since Build 320, same node names as V4; contour rebuild after helijah's
 * Grumman TBM Avenger, CC BY 4.0, built for this game with ChatGPT). Frame: the glTF scene node, span X,
 * up Y, nose +Z, metres - the same frame every other native rig uses. Every moving part is a named node with
 * its pivot at the hinge and an identity rest pose; the clips in the GLB rotate one local axis each, linearly.
 * The table below is those clips (a test reads the GLB and checks it), so clones need no animation mixer.
 * Gear stow: rotation plus one morph target per gear mesh, which runs over the last 32 % of the retraction. */
(function(global){
 'use strict';
 const T=global.THREE,cache=new WeakMap(),clamp=n=>Math.max(0,Math.min(1,Number(n)||0)),D=Math.PI/180;
 const ROOT='Avenger_Contour_Rebuild';
 // node: [axis, full angle] - from the GLB clips Gear_Retract, Flaps_Down, BombBay_Open, Hook_Down
 const HINGE={MainGear_L:['z',-90*D],MainGear_R:['z',90*D],TailGear:['x',-100*D],Flap_L:['x',-38*D],Flap_R:['x',-38*D],
  BombBayDoor_L:['z',-82*D],BombBayDoor_R:['z',82*D],ArrestorHook:['x',-49*D]};
 const MORPH_FROM=.683,TYRES=['Main_tyre_L','Main_tyre_R','Tail_tyre'];
 const PARTS=[...Object.keys(HINGE),'Aileron_L','Aileron_R','Elevator_L','Elevator_R','Rudder','Propeller','Turret_Yaw','TurretGun_Pitch',
  'Muzzle_Forward_L','Muzzle_Forward_R','Muzzle_Turret','Payload_Internal',...TYRES];
 function source(o){return o?.getObjectByName?.(ROOT)||null;}
 function isNative(o){return !!source(o)?.getObjectByName('Measured_Hamilton_blade_0');}
 function frameOf(o){return source(o)?.parent||null;}
 function data(o){
  const frame=frameOf(o);if(!frame||!isNative(o))return null;if(cache.has(frame))return cache.get(frame);
  const parts={};for(const name of PARTS){parts[name]=frame.getObjectByName(name);if(!parts[name])throw Error('Incomplete Avenger model: '+name);}
  const morphs=[];for(const side of ['MainGear_L','MainGear_R'])parts[side].traverse(m=>{if(m.isMesh&&m.morphTargetInfluences?.length)morphs.push(m);});
  const d={frame,parts,morphs,gear:-1,flaps:'',bay:-1};cache.set(frame,d);return d;
 }
 function turn(part,[axis,angle],f){part.rotation.set(0,0,0);part.rotation[axis]=angle*f;}
 function install(frame){
  if(!isNative(frame))return false;const root=source(frame);if(root.userData.nativeAvenger)return true;
  frame=root.parent;
  // Ground contact on the real tyres (AircraftGround orders the three tagged meshes itself).
  for(const name of TYRES)frame.getObjectByName(name).userData.groundWheel=true;
  // The prop turns in game code; the GLB's own spin clip is not used.
  frame.getObjectByName('Propeller').userData.spinAxis='z';
  root.userData.nativeAvenger=true;frame.userData.nativeAvenger=true;pose(frame,1,{left:0,right:0});return true;
 }
 function pose(o,gear,flaps={left:0,right:0}){
  const d=data(o);if(!d)return;const g=clamp(gear),up=1-g;
  if(d.gear!==g){
   for(const n of ['MainGear_L','MainGear_R','TailGear'])turn(d.parts[n],HINGE[n],up);
   const w=Math.max(0,Math.min(1,(up-MORPH_FROM)/(1-MORPH_FROM))),s=w*w*(3-2*w);
   for(const m of d.morphs)m.morphTargetInfluences[0]=s;
   d.gear=g;for(let p=d.frame;p;p=p.parent)delete p.userData.groundSupports;
  }
  turn(d.parts.Flap_L,HINGE.Flap_L,clamp(flaps.left));turn(d.parts.Flap_R,HINGE.Flap_R,clamp(flaps.right));
 }
 // Same signs as the other carrier rigs (SBDRig): roll right = right aileron (-X) trailing edge up.
 function controls(o,roll,pitch){
  const d=data(o);if(!d)return;const r=Math.max(-1,Math.min(1,roll||0)),p=Math.max(-1,Math.min(1,pitch||0));
  d.parts.Aileron_L.rotation.x=.22*r;d.parts.Aileron_R.rotation.x=-.22*r;
  d.parts.Elevator_L.rotation.x=-.25*p;d.parts.Elevator_R.rotation.x=-.25*p;d.parts.Rudder.rotation.y=-.20*r;
 }
 function bay(o,open){const d=data(o);if(!d)return;const a=clamp(open);if(d.bay===a)return;turn(d.parts.BombBayDoor_L,HINGE.BombBayDoor_L,a);turn(d.parts.BombBayDoor_R,HINGE.BombBayDoor_R,a);d.bay=a;}
 function hook(o,down){const d=data(o);if(d)turn(d.parts.ArrestorHook,HINGE.ArrestorHook,clamp(down));}
 function update(o,{gear=1,flaps={left:0,right:0},hook:h=0,roll=0,pitch=0}={}){pose(o,gear,flaps);controls(o,roll,pitch);hook(o,h);}
 // Dorsal turret: Turret_Yaw turns about y, TurretGun_Pitch about x; at rest the gun points aft (-Z).
 function rear(o){const d=data(o);if(!d)return null;const m=d.parts.TurretGun_Pitch.getObjectByName('Muzzle_Turret');return {pivot:d.parts.TurretGun_Pitch,ports:[m?m.position.clone():new T.Vector3(0,.01,-1.17)]};}
 function aimRear(o,worldDirection,dt=1/60){
  const d=data(o);if(!d)return;const yawPart=d.parts.Turret_Yaw,pitchPart=d.parts.TurretGun_Pitch;
  yawPart.parent.updateWorldMatrix(true,false);
  const q=yawPart.parent.getWorldQuaternion(new T.Quaternion()).invert(),v=worldDirection.clone().applyQuaternion(q).normalize();
  const yaw=Math.atan2(-v.x,-v.z),pitch=Math.max(-.12,Math.min(1.15,Math.atan2(v.y,Math.hypot(v.x,v.z)))),step=4*dt;
  let dy=yaw-yawPart.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
  yawPart.rotation.set(0,yawPart.rotation.y+Math.max(-step,Math.min(step,dy)),0);
  pitchPart.rotation.set(pitchPart.rotation.x+Math.max(-step,Math.min(step,pitch-pitchPart.rotation.x)),0,0);
 }
 function reset(o){const d=data(o);if(!d)return;d.parts.Turret_Yaw.rotation.set(0,0,0);d.parts.TurretGun_Pitch.rotation.set(0,0,0);}
 function propeller(o){return data(o)?.parts.Propeller||null;}
 function point(o,name,space){const d=data(o);if(!d)return null;const p=d.parts[name];p.updateWorldMatrix(true,false);const v=p.getWorldPosition(new T.Vector3());return space?space.worldToLocal(v):v;}
 function frontMuzzles(o,space){return data(o)?['Muzzle_Forward_L','Muzzle_Forward_R'].map(n=>point(o,n,space)):null;}
 global.AvengerRig={ROOT,HINGE,MORPH_FROM,isNative,install,pose,controls,bay,hook,update,propeller,point,frontMuzzles,rear,aimRear,reset};
 if(typeof module==='object'&&module.exports)module.exports=global.AvengerRig;
})(typeof window==='undefined'?globalThis:window);

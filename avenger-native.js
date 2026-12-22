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
 // Build 323: the V5 has 83 primitives, and each costs one draw in the main pass and one in the shadow pass, for every
 // Avenger in view; over Okinawa that pushed the Pacific past the 800-draw budget (1016). Meshes that move together
 // (the same rigid body: the airframe, or one hinged part such as the propeller, turret or a bay door) and share a
 // material are baked into one mesh under that body, in its own frame. 37 static primitives become 12, the propeller's
 // 7 become 3. Morph meshes (the gear legs) and anything not plain float data stay as they are. Same vertices, same
 // materials: the picture does not change. The merged mesh keeps the first part's name (tests find doors by prefix);
 // emptied nodes stay, so every named node (Measured_Hamilton_blade_0, the hinges) is still there. Runs once on the
 // loaded model; clones share the merged geometry.
 const MOVING=new Set(PARTS);
 function mergeStatic(root){
  root.updateMatrixWorld(true);const groups=new Map(),ids=new Map(),id=o=>{if(!ids.has(o))ids.set(o,ids.size);return ids.get(o);};   // identity, not uuid: uuids collide when Math.random is fixed
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||Array.isArray(o.material)||o.morphTargetInfluences?.length)return;
   let body=root;for(let p=o;p&&p!==root;p=p.parent)if(MOVING.has(p.name)){body=p;break;}
   const g=o.geometry,names=Object.keys(g.attributes).sort();
   if(names.some(n=>!(g.attributes[n].array instanceof Float32Array)||g.attributes[n].normalized||g.attributes[n].isInterleavedBufferAttribute)||!g.attributes.position||Object.keys(g.morphAttributes||{}).length)return;
   const key=[id(body),id(o.material),names.map(n=>n+g.attributes[n].itemSize).join(','),o.castShadow,o.receiveShadow,o.renderOrder,o.visible,o.frustumCulled].join('|');
   if(!groups.has(key))groups.set(key,{body,list:[]});groups.get(key).list.push(o);
  });
  let before=0,after=0;
  for(const {body,list} of groups.values()){
   before+=list.length;after++;if(list.length<2)continue;
   const inv=new T.Matrix4().copy(body.matrixWorld).invert();
   const names=Object.keys(list[0].geometry.attributes),out={},index=[];let total=0;
   for(const m of list)total+=m.geometry.attributes.position.count;
   for(const n of names)out[n]=new Float32Array(total*list[0].geometry.attributes[n].itemSize);
   let base=0;const v=new T.Vector3(),rel=new T.Matrix4(),nm=new T.Matrix3();
   for(const m of list){
    const g=m.geometry,count=g.attributes.position.count;rel.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(rel);
    for(const n of names){
     const a=g.attributes[n],s=a.itemSize,dst=out[n];
     for(let i=0;i<count;i++){
      if(n==='position'){v.fromBufferAttribute(a,i).applyMatrix4(rel);dst[(base+i)*3]=v.x;dst[(base+i)*3+1]=v.y;dst[(base+i)*3+2]=v.z;}
      else if(n==='normal'){v.fromBufferAttribute(a,i).applyMatrix3(nm).normalize();dst[(base+i)*3]=v.x;dst[(base+i)*3+1]=v.y;dst[(base+i)*3+2]=v.z;}
      else for(let k=0;k<s;k++)dst[(base+i)*s+k]=a.array[i*s+k];
     }
    }
    const flip=rel.determinant()<0,tri=g.index?g.index.array:null,n=tri?tri.length:count;
    for(let i=0;i<n;i+=3){const a=tri?tri[i]:i,b=tri?tri[i+1]:i+1,c=tri?tri[i+2]:i+2;index.push(base+a,base+(flip?c:b),base+(flip?b:c));}
    base+=count;
   }
   const geo=new T.BufferGeometry();for(const n of names)geo.setAttribute(n,new T.BufferAttribute(out[n],list[0].geometry.attributes[n].itemSize));
   geo.setIndex(total>65535?new T.Uint32BufferAttribute(index,1):new T.Uint16BufferAttribute(index,1));geo.computeBoundingBox();geo.computeBoundingSphere();
   const first=list[0],mesh=new T.Mesh(geo,first.material);mesh.name=first.name;
   for(const k of ['castShadow','receiveShadow','renderOrder','visible','frustumCulled'])mesh[k]=first[k];
   mesh.userData.avengerMerged=list.map(m=>m.name);body.add(mesh);
   for(const m of list)m.parent.remove(m);
  }
  // The game turns frustum culling off for the whole model (setupNativeAvenger); with it off every Avenger is drawn
  // twice a frame (view and shadow map) even far outside the picture and the shadow box. Plain meshes have exact
  // bounding spheres, so culling them hides nothing visible. Morph meshes (the gear legs) keep it off: their
  // sphere does not cover the folded shape.
  root.traverse(o=>{if(o.isMesh&&!o.morphTargetInfluences?.length&&!o.isSkinnedMesh){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.frustumCulled=true;}});
  root.userData.avengerMergedDraws={before,after};return {before,after};
 }
 function install(frame){
  if(!isNative(frame))return false;const root=source(frame);if(root.userData.nativeAvenger)return true;
  mergeStatic(root);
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
 global.AvengerRig={ROOT,HINGE,MORPH_FROM,isNative,install,mergeStatic,pose,controls,bay,hook,update,propeller,point,frontMuzzles,rear,aimRear,reset};
 if(typeof module==='object'&&module.exports)module.exports=global.AvengerRig;
})(typeof window==='undefined'?globalThis:window);

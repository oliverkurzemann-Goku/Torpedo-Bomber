/* Rig contract v1 for replacement aircraft. The model names and hinges its own moving parts,
 * so the game runs no propeller, gear or flap search on it and never cuts its geometry.
 * Frame: metres, X span, +Y up, +Z nose. Specification: app/model-candidates/RIG-CONTRACT.md.
 * Shared by the game (window.AircraftContract) and scripts/check-rig-contract.mjs. */
(function(global){
 'use strict';
 const VERSION=1;
 // 0..1 drives use rig.range [angle at 0, angle at 1]; -1..1 drives use rig.gain (angle at +1).
 const RANGE_DRIVES=['gear','flapLeft','flapRight','canopy','radiator','floatLeft','floatRight','hook','brake'],GAIN_DRIVES=['roll','pitch','yaw'];
 const CLASSES={
  'tailwheel-fighter':{
   parts:{
    Propeller:{drive:'prop'},
    gear:{group:true},
    GearLeft:{drive:'gear',parent:'gear'},GearRight:{drive:'gear',parent:'gear'},TailGear:{drive:'gear',parent:'gear'},
    flightFlaps:{group:true},
    FlapLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapRight:{drive:'flapRight',parent:'flightFlaps'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},Rudder:{drive:'yaw'}
   },
   optional:{Canopy:'canopy',GearDoorLeft:'gear',GearDoorRight:'gear',RadiatorFlapLeft:'radiator',RadiatorFlapRight:'radiator'},
   tyres:{GearLeft:1,GearRight:1,TailGear:1},
   muzzles:1,
   budget:{triangles:75000,meshes:48,materials:16,images:24,imageSize:2048,bytes:12*1024*1024}
  },
  // Build 249: light liaison aircraft (Fieseler Fi 156 Storch). Same hinged parts as the fighter class, but the legs are fixed
  // (their gear range is [0,0]), and the model may carry a flexible rear gun that the game aims (an optional yaw drive).
  'tailwheel-light':{
   parts:{
    Propeller:{drive:'prop'},
    gear:{group:true},
    GearLeft:{drive:'gear',parent:'gear'},GearRight:{drive:'gear',parent:'gear'},TailGear:{drive:'gear',parent:'gear'},
    flightFlaps:{group:true},
    FlapLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapRight:{drive:'flapRight',parent:'flightFlaps'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},Rudder:{drive:'yaw'}
   },
   optional:{Canopy:'canopy',RearGun:'yaw'},
   // Build 259: the Storch's two wing halves end at the cabin (x = +-0.54), the roof between them is the fuselage's own: from above the wing looked cut in two.
   // The game closes the gap with a strip lofted between the two root sections of the wing mesh itself (same airfoil, same paint, nothing of the model is changed).
   centerSection:{wing:'Wings'},
   tyres:{GearLeft:1,GearRight:1,TailGear:1},
   muzzles:0,   // unarmed airframe: the game places the rear gunner's muzzle itself (storchGunnerPoint)
   budget:{triangles:25000,meshes:40,materials:10,images:4,imageSize:2048,bytes:5*1024*1024}
  },
  // Build 251: twin-engined amphibian flying boat (Consolidated PBY-5A Catalina). Two rotors (PropellerLeft/Right, each unrotated with its shaft on local Z),
  // retractable main legs and nose wheel, wing-tip floats that fold up, blister hatches that open outwards. The gear and float rigs are stored
  // "extended" at 0 (range [0, fold angle]): the game's amounts (1 = down/out) are inverted for the drives in `inverse`.
  'amphibian-twin':{
   parts:{
    PropellerLeft:{drive:'prop'},PropellerRight:{drive:'prop'},
    gear:{group:true},
    GearLeft:{drive:'gear',parent:'gear'},GearRight:{drive:'gear',parent:'gear'},NoseGear:{drive:'gear',parent:'gear'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},Rudder:{drive:'yaw'},
    FloatLeft:{drive:'floatLeft'},FloatRight:{drive:'floatRight'}
   },
   optional:{BlisterHatchLeft:'canopy',BlisterHatchRight:'canopy'},
   tyres:{GearLeft:1,GearRight:1,NoseGear:1},
   inverse:['gear','floatLeft','floatRight'],
   // Build 259: the GLB carries no flap parts (the real PBY-5A had none; the game's lever is a decision, Build 257). The game builds two hinged split-flap panels per wing
   // under the trailing edge from these figures, measured on assets/aircraft/pby5a-own.glb (scene frame, water line y=0; both paints share the geometry): the wing is
   // 4.57 m deep (z -1.74..2.83) up to the ailerons at |x| 9.75, its trailing edge runs straight to |x| 6.4 and then sweeps forward to z -1.40; the lower skin is at
   // y 2.90 (z -0.95, |x| <= 6.4) rising to 3.02 at the aileron; its paint is mapped planar (u .410 + .0252 |x|, v .486 + .0262 (-.45 - z); the upper skin uses the same u and v - .125, a blue-grey top over the light-grey underside). Panel hinge z -0.95, the
   // trailing edge of the panel is the wing's. `rest` = the panel's own slope when stowed (hinge to trailing edge along the lower skin), `angle` = deflection at 1.
   flapPanels:{wing:'ParasolWing',hingeZ:-.95,rest:.165,angle:.70,thickness:.035,lift:.02,uv:{u0:.410,du:.0252,v0:.486,dv:.0262,z0:-.45,top:-.125},
    segments:[{x0:2.6,x1:6.4,y0:2.900,y1:2.908,te:[-1.74,-1.74]},{x0:6.4,x1:9.55,y0:2.908,y1:3.013,te:[-1.74,-1.42]}]},
   muzzles:1,
   budget:{triangles:30000,meshes:48,materials:8,images:4,imageSize:2048,bytes:6*1024*1024}
  },
  // Build 294: twin-jet bomber (Arado Ar 234 B-2). The GLB is delivered in flying trim: flaps, ailerons, elevators and rudder are hinged, but it has
  // no landing gear (only the fuselage bulges the B-2's main wheels retracted into, 'RetractedSkidFairings'). The class builds a tricycle gear
  // from these figures, measured on assets/aircraft/ar234b2-own.glb (root frame, fuselage axis y=0): underside -0.80 under the centre line, -0.67 at
  // |x| .5, -0.47 at |x| .7 (z 0..1.5); nose underside about -0.64 at z 4; wing root z -0.48..1.99, so the centre of gravity (25 % chord) sits near
  // z 1.4, ahead of the mains (z .85). Ground line -1.30: the published height of 4.3 m reaches the fin tip (+3.02). The main legs retract forward into
  // the bulges, the nose leg backward under the cockpit; the generated legs are hidden once they are up (the bulges show where they went).
  'jet-bomber-twin':{
   parts:{
    flightFlaps:{group:true},
    FlapLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapRight:{drive:'flapRight',parent:'flightFlaps'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},Rudder:{drive:'yaw'}
   },
   optional:{gear:'gear',GearLeft:'gear',GearRight:'gear',NoseGear:'gear'},
   gearBuild:{ground:-1.30,
    main:{x:.45,y:-.66,z:.85,wheelX:.17,radius:.44,width:.22,up:-1.48},
    nose:{y:-.62,z:4.05,radius:.30,width:.16,up:1.42}},
   tyres:{GearLeft:1,GearRight:1,NoseGear:1},
   muzzles:2,   // two rear-firing MG 151/20 (MuzzleRear1/2): the game's gunner fires them at pursuers
   budget:{triangles:25000,meshes:40,materials:10,images:4,imageSize:2048,bytes:4*1024*1024}
  },
  // Build 325: twin-boom fighter (Lockheed P-38L). Two counter-rotating propellers (rig.turn +1 / -1), a tricycle gear with folding drag braces and
  // bay doors, flaps inboard and outboard of the booms, one elevator between the fins and two rudders. Legs, braces and doors carry `rig.keys`
  // (angles at evenly spaced gear amounts, 0 = up) because the doors open before the legs move. Bombs and drop tanks are nodes the game shows or hides.
  'twin-boom-fighter':{
   parts:{
    PropellerLeft:{drive:'prop'},PropellerRight:{drive:'prop'},
    gear:{group:true},GearDoors:{group:true},Stores:{group:true},
    GearLeft:{drive:'gear',parent:'gear'},GearRight:{drive:'gear',parent:'gear'},NoseGear:{drive:'gear',parent:'gear'},
    flightFlaps:{group:true},
    FlapLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapRight:{drive:'flapRight',parent:'flightFlaps'},
    FlapInnerLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapInnerRight:{drive:'flapRight',parent:'flightFlaps'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},RudderLeft:{drive:'yaw'},RudderRight:{drive:'yaw'}
   },
   optional:{NoseGearBraceUpper:'gear',NoseGearBraceLower:'gear',GearLeftBraceUpper:'gear',GearLeftBraceLower:'gear',GearRightBraceUpper:'gear',GearRightBraceLower:'gear',
    NoseDoorLeft:'gear',NoseDoorRight:'gear',LeftDoorInner:'gear',LeftDoorOuter:'gear',RightDoorInner:'gear',RightDoorOuter:'gear'},
   stores:{bombs:['BombLeft','BombRight'],tanks:['TankLeft','TankRight']},
   tyres:{GearLeft:1,GearRight:1,NoseGear:1},
   muzzles:5,   // four .50 in and one 20 mm, all in the nose
   budget:{triangles:30000,meshes:40,materials:16,images:34,imageSize:2048,bytes:14*1024*1024}
  },
  // Build 326: Japanese carrier attack aircraft (Aichi D3A2, Nakajima B5N2). The hinged parts of the fighter class plus an arrester hook, dive brakes (Val),
  // a rear gun the game aims (aimRear) and delivered stores. Fixed legs (Val) carry the gear range [0,0]. Bombs: the last of the list is dropped first.
  'carrier-attack':{
   parts:{
    Propeller:{drive:'prop'},
    gear:{group:true},Stores:{group:true},
    GearLeft:{drive:'gear',parent:'gear'},GearRight:{drive:'gear',parent:'gear'},TailGear:{drive:'gear',parent:'gear'},
    flightFlaps:{group:true},
    FlapLeft:{drive:'flapLeft',parent:'flightFlaps'},FlapRight:{drive:'flapRight',parent:'flightFlaps'},
    AileronLeft:{drive:'roll'},AileronRight:{drive:'roll'},
    ElevatorLeft:{drive:'pitch'},ElevatorRight:{drive:'pitch'},Rudder:{drive:'yaw'},
    ArrestorHook:{drive:'hook'},RearGun:{drive:'yaw'}
   },
   optional:{DiveBrakeLeft:'brake',DiveBrakeRight:'brake'},
   stores:{bombs:['BombLeft','BombRight','BombCenter'],tanks:[],torpedo:'Torpedo'},
   tyres:{GearLeft:1,GearRight:1,TailGear:1},
   muzzles:1,   // MuzzleRear; the Val's two cowl guns come on top, the Kate has no fixed gun
   budget:{triangles:30000,meshes:32,materials:12,images:28,imageSize:2048,bytes:8*1024*1024}
  }
 };
 const MOVING=['GearLeft','GearRight','TailGear','NoseGear','FlapLeft','FlapRight','AileronLeft','AileronRight','ElevatorLeft','ElevatorRight','Rudder','Canopy','GearDoorLeft','GearDoorRight','RadiatorFlapLeft','RadiatorFlapRight','FloatLeft','FloatRight','BlisterHatchLeft','BlisterHatchRight',
  'FlapInnerLeft','FlapInnerRight','RudderLeft','RudderRight','NoseGearBraceUpper','NoseGearBraceLower','GearLeftBraceUpper','GearLeftBraceLower','GearRightBraceUpper','GearRightBraceLower',
  'NoseDoorLeft','NoseDoorRight','LeftDoorInner','LeftDoorOuter','RightDoorInner','RightDoorOuter','ArrestorHook','DiveBrakeLeft','DiveBrakeRight'];
 const T=()=>global.THREE,cache=new WeakMap(),roots=new WeakMap(),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,Number(n)||0));
 function source(o){
  if(!o?.traverse)return null;if(roots.has(o))return roots.get(o);
  let found=null;o.traverse(n=>{if(!found&&n.userData?.rigContract===VERSION)found=n;});if(found)roots.set(o,found);return found;
 }
 function isContract(o){return !!source(o);}
 function data(o){
  const src=source(o);if(!src)return null;if(cache.has(src))return cache.get(src);
  const spec=CLASSES[src.userData.class];if(!spec)throw Error('Unknown rig class '+src.userData.class);
  const parts={},axis=new (T().Vector3)();
  for(const name of [...Object.keys(spec.parts),...Object.keys(spec.optional)]){
   // install() renames the rotor to the game's 'prop'; clones of an installed template keep that name.
   let node=src.getObjectByName(name);if(!node&&name==='Propeller')src.traverse(n=>{if(!node&&n.userData.rig?.drive==='prop')node=n;});
   if(!node){if(spec.parts[name])throw Error('Contract aircraft lacks '+name);continue;}
   parts[name]=node;
   if(node.userData.rig&&!node.userData.rigRest)node.userData.rigRest=node.quaternion.toArray();
  }
  const muzzles=[];src.traverse(n=>{if(/^Muzzle/.test(n.name))muzzles.push(n);});
  const d={src,spec,parts,muzzles,flaps:[],q:new (T().Quaternion)(),r:new (T().Quaternion)(),axis};collectFlaps(d);cache.set(src,d);return d;
 }
 // Build 259: generated flap panels (see the class spec). Every hinge carries its own numbers in userData, so clones of an installed template need no second install.
 function collectFlaps(d){d.flaps=[];d.src.traverse(n=>{if(n.userData?.flapHinge)d.flaps.push(n);});}
 function panelGeometry(side,len,c0,c1,thick,uvOf){
  const V=T().Vector3,x=side*len,A=[new V(0,0,0),new V(x,0,0),new V(x,0,-c1),new V(0,0,-c0)],B=A.map(a=>new V(a.x,-thick,a.z)),centre=new V();
  for(const p of [...A,...B])centre.add(p);centre.multiplyScalar(1/8);
  const pos=[],nor=[],uv=[];
  const quad=(a,b,c,d,upper)=>{   // outward normal: flip the order when it points to the middle of the slab
   const n=new V().crossVectors(new V().subVectors(b,a),new V().subVectors(c,a)).normalize();
   if(n.dot(new V().add(a).add(b).add(c).add(d).multiplyScalar(.25).sub(centre))<0){[b,d]=[d,b];n.negate();}
   for(const p of [a,b,c,a,c,d]){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);const t=uvOf(p,upper);uv.push(t[0],t[1]);}
  };
  quad(A[0],A[1],A[2],A[3],true);quad(B[0],B[1],B[2],B[3]);quad(A[0],A[1],B[1],B[0]);quad(A[3],A[2],B[2],B[3]);quad(A[0],A[3],B[3],B[0]);quad(A[1],A[2],B[2],B[1]);
  const g=new (T().BufferGeometry)();g.setAttribute('position',new (T().Float32BufferAttribute)(pos,3));g.setAttribute('normal',new (T().Float32BufferAttribute)(nor,3));g.setAttribute('uv',new (T().Float32BufferAttribute)(uv,2));return g;
 }
 // Build 259: bridge the gap between the two root sections of a wing mesh. The root section = the vertices at the smallest |x|; the strip joins that airfoil ring to
 // its mirror image, so the profile and the paint of the wing continue across the cabin without a seam. The ring is rebuilt from the positions (the vertices at the
 // leading and trailing edge are duplicated with the normals and UVs of both skins, so the skin of a point is chosen by its normal, not by its place in the list).
 function buildCenterSection(d){
  const spec=d.spec.centerSection;if(!spec||d.src.getObjectByName('wingCenterSection'))return false;
  const wing=d.src.getObjectByName(spec.wing),geo=wing?.geometry,pos=geo?.attributes.position,nor=geo?.attributes.normal,uv=geo?.attributes.uv;if(!pos||!nor||!uv)return false;
  const Tj=T(),v=new Tj.Vector3();wing.updateWorldMatrix(true,false);d.src.updateWorldMatrix(true,false);
  const local=new Tj.Matrix4().multiplyMatrices(new Tj.Matrix4().copy(d.src.matrixWorld).invert(),wing.matrixWorld);
  let root=Infinity;for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(local);if(v.x>0&&v.x<root)root=v.x;}
  if(!(root<2))return false;   // no gap to close
  const points=[];
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(local);if(Math.abs(v.x-root)>.004)continue;
   let p=points.find(q=>Math.abs(q.z-v.z)<.004&&Math.abs(q.y-v.y)<.004);if(!p)points.push(p={z:v.z,y:v.y,recs:[]});p.recs.push({u:uv.getX(i),v:uv.getY(i),ny:nor.getY(i)});}
  if(points.length<8)return false;
  const LE=points.reduce((a,b)=>b.z>a.z?b:a),TE=points.reduce((a,b)=>b.z<a.z?b:a),line=z=>TE.y+(LE.y-TE.y)*(z-TE.z)/(LE.z-TE.z||1);
  const upper=points.filter(p=>p!==LE&&p!==TE&&p.y>line(p.z)).sort((a,b)=>b.z-a.z),lower=points.filter(p=>p!==LE&&p!==TE&&p.y<=line(p.z)).sort((a,b)=>a.z-b.z);
  if(upper.length<3||lower.length<3)return false;
  const loop=[LE,...upper,TE,...lower],n=loop.length,centre={z:loop.reduce((s,p)=>s+p.z,0)/n,y:loop.reduce((s,p)=>s+p.y,0)/n};
  // outward normal of every segment (in the z/y plane, away from the middle of the section) and smooth normals at the ring points
  const seg=[];for(let i=0;i<n;i++){const a=loop[i],b=loop[(i+1)%n];let nz=-(b.y-a.y),ny=b.z-a.z;const len=Math.hypot(nz,ny)||1;nz/=len;ny/=len;
   if(nz*((a.z+b.z)/2-centre.z)+ny*((a.y+b.y)/2-centre.y)<0){nz=-nz;ny=-ny;}seg.push({nz,ny,up:i<=upper.length});}
  const vn=loop.map((p,i)=>{const a=seg[(i+n-1)%n],b=seg[i];let nz=a.nz+b.nz,ny=a.ny+b.ny;const len=Math.hypot(nz,ny)||1;return {nz:nz/len,ny:ny/len};});
  const pick=(p,up)=>p.recs.find(r=>up?r.ny>=0:r.ny<0)||p.recs[0];
  const pos2=[],nor2=[],uv2=[],A=new Tj.Vector3(),B=new Tj.Vector3(),C=new Tj.Vector3();
  const tri=(c,want)=>{   // c = [[x,index,up],...]; wound so that the face normal points out of the section (want = the segment's normal)
   A.set(c[0][0],loop[c[0][1]].y,loop[c[0][1]].z);B.set(c[1][0],loop[c[1][1]].y,loop[c[1][1]].z);C.set(c[2][0],loop[c[2][1]].y,loop[c[2][1]].z);
   const f=new Tj.Vector3().crossVectors(B.clone().sub(A),C.clone().sub(A)),list=f.dot(want)>=0?c:[c[0],c[2],c[1]];
   for(const [x,k,up] of list){const p=loop[k],r=pick(p,up);pos2.push(x,p.y,p.z);nor2.push(0,vn[k].ny,vn[k].nz);uv2.push(r.u,r.v);}
  };
  for(let i=0;i<n;i++){const j=(i+1)%n,up=seg[i].up,want=new Tj.Vector3(0,seg[i].ny,seg[i].nz);
   tri([[-root,i,up],[root,i,up],[root,j,up]],want);tri([[-root,i,up],[root,j,up],[-root,j,up]],want);}
  const g=new Tj.BufferGeometry();g.setAttribute('position',new Tj.Float32BufferAttribute(pos2,3));g.setAttribute('normal',new Tj.Float32BufferAttribute(nor2,3));g.setAttribute('uv',new Tj.Float32BufferAttribute(uv2,2));
  const material=wing.material.clone();material.name='Wing centre section (wing paint)';material.polygonOffset=true;material.polygonOffsetFactor=-2;material.polygonOffsetUnits=-2;
  const mesh=new Tj.Mesh(g,material);mesh.name='wingCenterSection';mesh.castShadow=true;mesh.receiveShadow=true;
  d.src.add(mesh);return true;
 }
 function buildFlaps(d){
  const spec=d.spec.flapPanels;if(!spec||d.parts.FlapLeft||d.src.getObjectByName('flightFlaps'))return false;
  const wing=d.src.getObjectByName(spec.wing),base=wing?.material;if(!base)return false;
  const Tj=T(),group=new Tj.Group(),lift=-d.src.position.y,u=spec.uv;group.name='flightFlaps';group.userData.articulationPart=true;
  const material=base.clone();material.name='Flap panel (wing paint)';
  for(const side of [-1,1])for(const seg of spec.segments){
   const len=seg.x1-seg.x0,c0=spec.hingeZ-seg.te[0],c1=spec.hingeZ-seg.te[1],tilt=Math.atan2(seg.y1-seg.y0,len);
   const tiltGroup=new Tj.Group(),hinge=new Tj.Group();tiltGroup.position.set(side*seg.x0,seg.y0-spec.lift+lift,spec.hingeZ);tiltGroup.rotation.z=side*tilt;
   hinge.userData={flapHinge:true,flapSide:side,flapRest:spec.rest,flapAngle:spec.angle};hinge.rotation.x=spec.rest;hinge.visible=false;
   // paint: the wing's own planar mapping continued over the panel (scene x/z of every corner): the top face takes the upper skin's paint, the rest the underside's
   const mesh=new Tj.Mesh(panelGeometry(side,len,c0,c1,spec.thickness,(p,upper)=>[u.u0+u.du*(seg.x0+Math.abs(p.x)),u.v0+u.dv*(u.z0-(spec.hingeZ+p.z))+(upper?u.top:0)]),material);
   mesh.name='flapPanel'+(side<0?'Left':'Right');mesh.castShadow=true;mesh.userData.articulationPart=true;
   hinge.add(mesh);tiltGroup.add(hinge);group.add(tiltGroup);
  }
  d.src.add(group);collectFlaps(d);return true;
 }
 // Build 294: generated tricycle gear (class spec gearBuild). Each leg is a hinge node with its own rig (drive 'gear', range [up angle, 0]),
 // named like a delivered leg, so pose() and clones treat it as the model's own; the tyres carry userData.groundWheel for AircraftGround.
 function buildGear(d){
  const spec=d.spec.gearBuild;if(!spec||d.src.getObjectByName('gear'))return false;
  const Tj=T(),V=Tj.Vector3,group=new Tj.Group();group.name='gear';
  const metal=new Tj.MeshStandardMaterial({color:0x5d655f,roughness:.5,metalness:.45}),piston=new Tj.MeshStandardMaterial({color:0xbcc2c4,roughness:.25,metalness:.7}),
   tyre=new Tj.MeshLambertMaterial({color:0x161816});
  const strut=(a,b,r,m)=>{const v=new V().subVectors(b,a),mesh=new Tj.Mesh(new Tj.CylinderGeometry(r,r*1.05,v.length(),10),m);
   mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());mesh.castShadow=true;return mesh;};
  const wheel=(radius,width)=>{const g=new Tj.Group();g.userData.wheelRadius=radius;
   const t=new Tj.Mesh(new Tj.TorusGeometry(radius-width*.4,width*.4,10,28),tyre);t.rotation.y=Math.PI/2;t.userData.groundWheel=true;t.name='tyre';t.castShadow=true;g.add(t);
   const hub=new Tj.Mesh(new Tj.CylinderGeometry(radius*.5,radius*.5,width*.92,16),metal);hub.rotation.z=Math.PI/2;g.add(hub);return g;};
  const leg=(name,pos,axleLocal,radius,width,up)=>{
   const hinge=new Tj.Group();hinge.name=name;hinge.position.copy(pos);
   hinge.userData.rig={drive:'gear',axis:[1,0,0],range:[up,0]};hinge.userData.rigRest=[0,0,0,1];
   const top=new V(0,.04,0),knee=new V(axleLocal.x*.4,axleLocal.y*.55,0);
   hinge.add(strut(top,knee,.075,metal),strut(knee,new V(axleLocal.x*(axleLocal.x?.75:0),axleLocal.y,0),.05,piston));
   if(axleLocal.x)hinge.add(strut(new V(axleLocal.x*.75,axleLocal.y,0),axleLocal,.04,metal));   // the stub axle out to the wheel
   const w=wheel(radius,width);w.position.copy(axleLocal);hinge.add(w);group.add(hinge);d.parts[name]=hinge;return hinge;};
  const m=spec.main,axleY=spec.ground+m.radius-m.y;
  for(const side of [-1,1])leg(side<0?'GearLeft':'GearRight',new V(side*m.x,m.y,m.z),new V(side*m.wheelX,axleY,0),m.radius,m.width,m.up);
  const n=spec.nose;leg('NoseGear',new V(0,n.y,n.z),new V(0,spec.ground+n.radius-n.y,0),n.radius,n.width,n.up);
  d.src.add(group);d.parts.gear=group;return true;
 }
 function keyed(keys,amount){const f=clamp(amount)*(keys.length-1),i=Math.min(keys.length-2,Math.floor(f));return keys[i]+(keys[i+1]-keys[i])*(f-i);}
 function turn(d,node,amount){
  const rig=node.userData.rig;if(!rig)return;
  const angle=rig.keys?keyed(rig.keys,amount):GAIN_DRIVES.includes(rig.drive)?rig.gain*clamp(amount,-1,1):rig.range[0]+(rig.range[1]-rig.range[0])*clamp(amount);
  d.axis.fromArray(rig.axis).normalize();node.quaternion.fromArray(node.userData.rigRest).multiply(d.q.setFromAxisAngle(d.axis,angle));
 }
 function install(frame){
  const d=data(frame);if(!d)return false;
  // The game spins its rotor with prop.rotation.z; the contract requires the rotor node to be
  // unrotated with its axis on local Z, so that Euler channel is exactly the shaft.
  if(d.parts.Propeller){d.parts.Propeller.name='prop';d.parts.Propeller.userData.articulationPart=true;}
  else for(const k of ['PropellerLeft','PropellerRight'])if(d.parts[k])d.parts[k].userData.articulationPart=true;   // the twin keeps its two named rotors
  buildGear(d);   // Build 294: the jet bomber's GLB has no gear; its class spec generates the tricycle legs
  if(d.parts.gear)d.parts.gear.userData.articulationPart=true;if(d.parts.flightFlaps)d.parts.flightFlaps.userData.articulationPart=true;
  buildFlaps(d);   // Build 259: the amphibian's GLB has no flaps; its class spec generates the hinged panels
  buildCenterSection(d);   // Build 259: the Storch's wing centre section
  stores(frame,{});   // Build 325: delivered bombs and tanks stay hidden until the game loads them
  frame.userData.nativeContract=true;pose(frame,1,{left:0,right:0});return true;
 }
 function pose(o,gear,flaps={left:0,right:0},extra={}){
  const d=data(o);if(!d)return;const g=clamp(gear);
  for(const name of MOVING){
   const node=d.parts[name],drive=node?.userData.rig?.drive;if(!node||GAIN_DRIVES.includes(drive))continue;
   // extra: floatLeft / floatRight / hatchLeft / hatchRight (or canopy) as 0..1 "out/open" amounts; the drives in spec.inverse are stored extended at 0
   const amount=drive==='gear'?g:drive==='flapLeft'?flaps.left:drive==='flapRight'?flaps.right:name==='BlisterHatchLeft'?(extra.hatchLeft??extra[drive]):name==='BlisterHatchRight'?(extra.hatchRight??extra[drive]):extra[drive];
   turn(d,node,(d.spec.inverse||[]).includes(drive)?1-clamp(amount??1):clamp(amount||0));
  }
  for(const h of d.flaps){   // generated flap panels: hidden until the lever moves, then rest slope - angle x amount (positive x turn lifts the trailing edge: nose is +Z)
   const amount=clamp(h.userData.flapSide<0?flaps.left:flaps.right);h.rotation.x=h.userData.flapRest-h.userData.flapAngle*amount;h.visible=amount>.012;
  }
  if(d.parts.gear)d.parts.gear.visible=!d.spec.gearBuild||g>.02;   // generated legs vanish into the bulges once they are up
  if(d.src.userData.contractGear!==g){for(let p=d.src;p;p=p.parent)delete p.userData.groundSupports;d.src.userData.contractGear=g;}
 }
 function controls(o,roll,pitch){
  const d=data(o);if(!d)return;
  // No rudder pedals in these games: the rudder follows the stick's roll axis, as in the native rigs.
  for(const name of ['AileronLeft','AileronRight','ElevatorLeft','ElevatorRight','Rudder','RudderLeft','RudderRight']){
   const node=d.parts[name];if(node)turn(d,node,node.userData.rig.drive==='pitch'?pitch:roll);
  }
 }
 // Build 325: show the stores a model brings along. bombs = how many are left (the last one hangs on the left), tanks = still attached.
 // Build 326: only the stores the model really has count; a class without a list may still carry a Stores group (the Spitfire's beer kegs), hidden unless `kegs`.
 function stores(o,{bombs=0,tanks=false,torpedo=false,kegs=0}={}){
  const d=data(o),spec=d?.spec.stores;if(!d)return false;
  ['KegLeft','KegRight'].forEach((n,i)=>{const m=d.src.getObjectByName(n);if(m)m.visible=i<kegs;});if(!spec)return false;
  spec.bombs.map(n=>d.src.getObjectByName(n)).filter(Boolean).forEach((m,i)=>{m.visible=i<bombs;});
  if(spec.torpedo){const m=d.src.getObjectByName(spec.torpedo);if(m)m.visible=!!torpedo;}spec.tanks.forEach(n=>{const m=d.src.getObjectByName(n);if(m)m.visible=!!tanks;});return true;
 }
 // Spins the named rotors of a twin; `step` is the angle of this frame, `left`/`right` scale it (a stopped engine: 0). Counter-rotating rotors carry rig.turn.
 function spin(o,step,left=1,right=1){
  const d=data(o);if(!d?.parts.PropellerLeft)return false;
  for(const [n,k] of [['PropellerLeft',left],['PropellerRight',right]]){const p=d.parts[n];p.rotation.z+=step*k*(p.userData.rig.turn??-1);}return true;
 }
 // Build 326: swings the flexible rear gun so that its barrel (local -Z) points along a world direction, inside a cone about dead astern; without a direction it rests.
 function aimRear(o,dir,limit=1.05){
  const d=data(o),gun=d?.parts.RearGun;if(!gun)return false;const V=T().Vector3;
  if(!dir){gun.quaternion.fromArray(gun.userData.rigRest);return true;}
  gun.parent.updateWorldMatrix(true,false);const local=new V().copy(dir).transformDirection(new (T().Matrix4)().copy(gun.parent.matrixWorld).invert()),rest=new V(0,0,-1),a=rest.angleTo(local);
  d.q.setFromUnitVectors(rest,local);gun.quaternion.identity().slerp(d.q,a>limit?limit/a:1).multiply(d.r.fromArray(gun.userData.rigRest));return a<=limit;
 }
 function muzzles(o,space,rear=false){   // forward guns; rear=true: the flexible gun of a carrier-attack aircraft
  const d=data(o);if(!d)return null;const V=T().Vector3,flexible=d.spec===CLASSES['carrier-attack'];
  return d.muzzles.filter(n=>!flexible||(n.name==='MuzzleRear')===rear).map(n=>{n.updateWorldMatrix(true,false);const p=n.getWorldPosition(new V());if(space)space.worldToLocal(p);p.name=n.name;return p;});
 }
 global.AircraftContract={VERSION,CLASSES,RANGE_DRIVES,GAIN_DRIVES,MOVING,isContract,source,install,pose,controls,stores,spin,muzzles,aimRear};
 if(typeof module==='object'&&module.exports)module.exports=global.AircraftContract;
})(typeof window==='undefined'?globalThis:window);

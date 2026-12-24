/* Build 316: seated aircrew (crew-figures.js aviators: flying helmet, goggles, oxygen mask, scarf) in every
 * player aircraft. Models with an empty cockpit get crew; the crude placeholder dolls shipped inside some
 * models (Bf 109 box, Fw 190 / Me 163 / Ju 87 / SBD mannequins) are hidden and replaced.
 * Seats were measured on centreline cut-aways of each shipped GLB (seat cushion, floor, canopy roof).
 * Coordinates are in the glTF scene frame, i.e. the parent of the named root node, so the game's own
 * scaling/rotation wrappers carry the crew along. y is the hip pivot (~.11 m above the cushion); where a
 * model's canopy is low the figure sits deeper so its helmet stays ~6 cm under the glass.
 * `slim` narrows a figure for a tight German canopy; okinawa/tests/crew-inside.cjs checks every seat against the real skin.
 * All crew of one aircraft are merged into at most three meshes (matte, satin leather/rubber, glass). */
(function(root){
 'use strict';
 const H=-Math.PI/2,AFT=Math.PI;   // Avenger GLB: nose along -X; AFT: gunner faces the tail
 const SEATS={
  p47:{anchor:'P47D_Independent_v2',service:'usaaf',crew:[{x:0,y:-.42,z:.42}]},
  p38:{anchor:'P38L_Night_Jackal',service:'usaaf',crew:[{x:0,y:.15,z:.92,scale:.8,slim:.94}]},
  // Build 326 (Instinct's models): the canopies are low, so the figures sit deep in the closed fuselage and only heads and shoulders show
  spitfire:{anchor:'Spitfire_MkIXc_Rig',service:'raf',crew:[{x:0,y:.47,z:-.98,scale:.62}]},
  val:{anchor:'D3A2_Val_Model22',service:'ijn',crew:[{x:0,y:.36,z:.45,scale:.8},{x:0,y:.36,z:-.78,scale:.8,slim:.9,yaw:AFT,pose:'seatGun'}]},
  kate:{anchor:'B5N2_Kate_Rig',service:'ijn',crew:[{x:0,y:.40,z:1.22,scale:.9},{x:0,y:.36,z:.25,scale:.88},{x:0,y:.30,z:-.62,scale:.85,yaw:AFT,pose:'seatGun'}]},
  me262:{anchor:'Me262_Noel',service:'luftwaffe',crew:[{x:0,y:1.81,z:.50}]},
  bf109:{anchor:'Bf109F2_Own',service:'luftwaffe',hide:['Pilot'],crew:[{x:0,y:.195,z:.70,scale:.8,slim:.89}]},
  fw190:{anchor:'Fw190A8_Original',service:'luftwaffe',hide:['PilotBody','PilotHead','PilotFace'],crew:[{x:0,y:.27,z:.08,scale:.78,slim:.88}]},
  me163:{anchor:'Me163B_Original',service:'luftwaffe',hide:['PilotBody','PilotHead','PilotFace'],crew:[{x:0,y:0,z:1.03,scale:.9}]},
  ju87:{anchor:'Ju87B2_Original',service:'luftwaffe',hide:['CrewBody1.45','CrewHead1.45','CrewBody0.12','CrewHead0.12','CrewSeat0.12'],
   crew:[{x:0,y:.32,z:1.42,scale:.9},{x:0,y:.32,z:.12,scale:.9,yaw:AFT,pose:'seatGun'}]},
  sbd:{anchor:'SBD_HappySunpore_v1',service:'usnavy',hide:['Pilot','Gunner'],
   crew:[{x:0,y:.075,z:1.70,scale:.9},{x:0,y:.11,z:.32,scale:.9,yaw:AFT,pose:'seatGun'}]},
  corsair:{anchor:'CorsairF4U1D_Original',service:'usnavy',crew:[{x:0,y:.39,z:-.80}]},
  avenger:{anchor:'Sketchfab_model',service:'usnavy',crew:[
   {x:-2.42,y:.42,z:0,yaw:H},                                   // pilot under the forward canopy
   {x:-1.20,y:.24,z:0,yaw:H,scale:.95,pose:'seatGun'},          // radio-gunner on the mid seat
   {x:.50,y:.16,z:0,yaw:H,scale:.9,pose:'seatGun'}],             // turret gunner in the ball turret
   // Build 319, Avenger V4 (glTF scene frame, nose +Z). The canopy is low over the seats (greenhouse top 1.15 m,
   // turret dome 0.96 m): figures sit deep enough that every helmet stays under the glass; legs go below the floor plate.
   native:{anchor:'Avenger_Contour_Rebuild',crew:[
    {x:0,y:.36,z:2.18,scale:.9},                                 // pilot on the measured seat (cushion z 2.0-2.4)
    {x:0,y:.36,z:.95,scale:.9,yaw:AFT,pose:'seatGun'},           // radioman in the middle canopy, facing aft
    {x:0,y:.18,z:-.56,scale:.9,yaw:AFT,pose:'seatGun',mount:'Turret_Yaw'}]}},  // turret gunner on the turret's own seat: turns with the turret
  ar234:{anchor:'ar234b2-own',service:'luftwaffe',crew:[{x:0,y:.065,z:3.55,scale:.92}]},
  // Storch: low and slow, no oxygen - goggles pushed up, faces visible
  fi156:{anchor:'Storch',service:'luftwaffe',crew:[{x:0,y:.32,z:.60,scale:.8,open:true},{x:0,y:.32,z:-.08,scale:.8,open:true}]},
  pby:{anchor:'pby5a-own',service:'usnavy',crew:[{x:-.41,y:1.23,z:5.62},{x:.41,y:1.23,z:5.62,open:true},
   {x:0,y:.79,z:8.60,scale:.93,pose:'turret'}]}   // bow gunner kneels: head and shoulders in the small dome, feet trail aft inside the hull
 };
 SEATS.pbyn=SEATS.pby;
 const shared=new Map();
 function materialsFor(T,srgb){
  if(!shared.has(srgb))shared.set(srgb,{
   matte:new T.MeshStandardMaterial({vertexColors:true,roughness:.88,name:'cockpitCrew matte'}),
   satin:new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.05,side:T.DoubleSide,name:'cockpitCrew satin'}),
   glass:new T.MeshStandardMaterial({vertexColors:true,roughness:.07,metalness:.72,name:'cockpitCrew glass'})});
  return shared.get(srgb);
 }
 // Merge every crew mesh into one geometry per material finish, in the frame of `group`.
 function merge(T,group,mats){
  group.updateMatrixWorld(true);
  const inverse=new T.Matrix4().copy(group.matrixWorld).invert(),m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();
  const out={},finishOf=mat=>mat.roughness<.2?'glass':mat.roughness<.7?'satin':'matte',olds=[];
  group.traverse(o=>{
   if(!o.isMesh)return;olds.push(o);
   const f=finishOf(o.material),d=out[f]||(out[f]={p:[],n:[],c:[],i:[]}),g=o.geometry,base=d.p.length/3;
   m.multiplyMatrices(inverse,o.matrixWorld);nm.getNormalMatrix(m);
   const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;
   for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);d.p.push(v.x,v.y,v.z);
    v.fromBufferAttribute(N,k).applyNormalMatrix(nm);d.n.push(v.x,v.y,v.z);d.c.push(C.getX(k),C.getY(k),C.getZ(k));}
   for(const k of g.index.array)d.i.push(base+k);
  });
  for(const o of olds){o.geometry.dispose();o.material.dispose();}
  group.clear();
  for(const [f,d] of Object.entries(out)){
   const g=new T.BufferGeometry();g.setIndex(d.i);
   g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));
   g.setAttribute('color',new T.Float32BufferAttribute(d.c,3));g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mats[f]);mesh.name='cockpitCrew_'+f;mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);
  }
 }
 const api={SEATS,srgbOutput:false,
  install(frame,kind,skin){
   let spec=SEATS[kind];if(!spec||!frame||!root.CrewFigures||!root.THREE)return null;
   if(spec.native&&(frame.getObjectByName(spec.native.anchor)||skin?.getObjectByName?.(spec.native.anchor)))spec={...spec,...spec.native};
   const anchor=frame.getObjectByName(spec.anchor)||(skin&&skin.getObjectByName?.(spec.anchor));
   const host=anchor&&anchor.parent;if(!host)return null;
   const existing=host.getObjectByName('cockpitCrew');if(existing)return existing;
   const T=root.THREE,group=new T.Group();group.name='cockpitCrew';
   // The placeholder dolls are taken out of the model, not just hidden: several loaders switch every
   // node of a clone back on (Pacific mission start, wingman/raider clones), which brought them back.
   for(const name of spec.hide||[]){const node=host.getObjectByName(name)||host.getObjectByName(name.replace(/\./g,''));if(node&&node.parent){node.visible=false;node.parent.remove(node);}}
   // Build 321: a seat with `mount` (the Avenger turret gunner) sits on a moving node of the model and is merged
   // into its own group under that node, so the figure turns with the turret instead of staying fixed in the hull.
   const mounted=new Map();
   spec.crew.forEach((seat,i)=>{
    const s=seat.scale||1;
    const figure=root.CrewFigures.create(T,{service:spec.service,role:'pilot',variant:i+(kind.length%3),srgbOutput:api.srgbOutput,cockpit:!seat.open});
    root.CrewFigures.pose(figure,seat.pose||'seat');
    figure.scale.multiplyScalar(s);figure.scale.x*=seat.slim||1;figure.position.set(seat.x,seat.y-.87*s,seat.z);figure.rotation.y=seat.yaw||0;
    const mount=seat.mount&&host.getObjectByName(seat.mount);
    if(mount){if(!mounted.has(mount)){const g=new T.Group();g.name='cockpitCrewTurret';mounted.set(mount,g);}mounted.get(mount).add(figure);}
    else group.add(figure);
   });
   const mats=materialsFor(T,api.srgbOutput);
   merge(T,group,mats);
   host.add(group);
   for(const [mount,g] of mounted){merge(T,g,mats);host.add(g);host.updateMatrixWorld(true);mount.attach(g);}
   return group;
  }
 };
 // Build 323: zero-canopy.js seats its pilot itself; it merges him the same way (one draw per finish, not ~22).
 api.mergeFigure=(T,group,srgb)=>merge(T,group,materialsFor(T,srgb===undefined?api.srgbOutput:srgb));
 root.CockpitCrew=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

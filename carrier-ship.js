/* Build 333/334: the delivered carrier models (enterprise-cv6-v2.glb, kaga-v2.glb, built to MODELL-VORGABEN-TRAEGER.md).
 * One file holds Near (full form), Far (same outline, 4k triangles) and Collision (closed, never drawn), moving elevator
 * platforms, a radar aerial (Enterprise) and empty anchors for guns, smoke and screws.
 *  - finish(root)  runs once on the decoded source (PacificAssets.configure): what is solid, what is drawn, smoke outlets.
 *  - update(ship)  once a frame per ship: near/far form, radar, elevators.
 *  - muzzle(ship)  a gun position that bears on a target. */
(function(root){
 'use strict';
 const FAR=1300,BACK=1180;            // metres from the camera: past FAR the simple form, inside BACK the full one again
 const TRAVEL=6.9,LIFT=9,HURRY=4.5;   // elevator: metres down to the hangar floor, seconds per trip, seconds when called up
 const CYCLE=58,DOWN=17;              // seconds between two trips of one platform, seconds it waits below
 const RADAR=.5;                      // rad/s, about five turns a minute
 const DECK=[1.5,1.36,1.16];          // the stained planks came out almost black-blue under the game's tone curve: worn, greyer
 const KAGA_FAR=.83;                  // her plain far hull was lighter than the weathered one: no jump at the change of form
 const near=new WeakMap();
 const named=(node,name)=>node.children.find(c=>c.name===name);
 function section(ship,name){let hit=null;ship.traverse(o=>{if(!hit&&o.name===name&&o.userData.carrierPart)hit=o;});return hit;}

 function finish(source){
  for(const name of ['Near','Far','Collision']){
   const part=source.getObjectByName(name);if(!part)throw Error('Carrier model has no '+name);
   part.userData.carrierPart=name;part.visible=name==='Near';
   part.traverse(o=>{
    if(!o.isMesh)return;
    if(name!=='Collision')o.userData.shipVisualOnly=true;   // only the closed form is solid (ship-contact.js)
    if(name!=='Near')o.userData.shipProxy=true;             // not a visible skin for damage marks (ship-damage.js)
    for(const m of [].concat(o.material)){
     if(/^(Flugdeck Holz|Fernform Flugdeck)$/.test(m.name)&&!m.userData.deckTone){m.userData.deckTone=true;m.color.setRGB(...DECK);}
     if(m.name==='Far • naval grey'&&!m.userData.deckTone){m.userData.deckTone=true;m.color.multiplyScalar(KAGA_FAR);}
     // The markings lie 4 cm above the planks: too little for the depth buffer beyond a few hundred metres.
     if(m.transparent&&!m.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6;m.depthWrite=false;}
    }
   });
  }
  source.traverse(o=>{if(/^Exhaust_\d+$/.test(o.name))o.userData.shipExhaust={radius:1.75,direction:[0,0,1]};});
  return source;
 }

 function parts(ship){
  let data=near.get(ship);if(data)return data;
  const full=section(ship,'Near');if(!full)return null;
  data={full,far:section(ship,'Far'),radar:named(full,'Radar_1'),elevators:[],guns:[],hold:1};
  for(const o of full.children){
   if(/^Elevator_\d+$/.test(o.name))data.elevators.push({node:o,top:o.position.y,down:0,clock:data.elevators.length*21});
   if(/^Gun_(?!200_)/.test(o.name))data.guns.push(o);   // the 200 mm casemate guns of the Kaga are no use against aircraft
  }
  // Whoever placed the ship switched shadows on for every mesh. Paint and nets must not throw one.
  ship.traverse(o=>{if(o.isMesh&&(o.userData.shipProxy||[].concat(o.material).some(m=>m.transparent||m.alphaTest>0)))o.castShadow=false;});
  near.set(ship,data);return data;
 }
 const smooth=t=>t*t*(3-2*t);

 /* elevators: 'up' = everything flush (aircraft on deck or on the approach), 'forward' = only platform 1 works
  * (aircraft being serviced aft), 'all' = flight deck clear. */
 function update(ship,camera,dt,{elevators='up'}={}){
  if(!ship?.visible)return;
  const data=parts(ship);if(!data)return;
  const p=ship.position,d=Math.hypot(camera.x-p.x,camera.y-p.y,camera.z-p.z);
  if(data.far){
   const far=data.far.visible?d>BACK:d>FAR;
   if(data.far.visible!==far){data.far.visible=far;data.full.visible=!far;}
  }
  if(!(dt>0))return;
  if(data.radar)data.radar.rotation.y=(data.radar.rotation.y+RADAR*dt)%(Math.PI*2);
  data.elevators.forEach((e,i)=>{
   const works=elevators==='all'||elevators==='forward'&&i===0;
   if(works)e.clock=(e.clock+dt)%CYCLE;
   const below=works&&e.clock>CYCLE-DOWN-LIFT;
   const step=dt/(works?LIFT:HURRY);
   e.down=Math.max(0,Math.min(1,e.down+(below?step:-step)));
   if(!works&&e.down===0)e.clock=e.clock>CYCLE-DOWN-LIFT?0:e.clock;
   e.node.position.y=e.top-TRAVEL*smooth(e.down);
  });
 }

 // World position of a gun whose field of fire (forward half) covers the target, or null.
 function muzzle(THREE,ship,target,random=Math.random){
  const data=parts(ship);if(!data?.guns.length)return null;
  const at=new THREE.Vector3(),out=new THREE.Vector3(),bearing=[];
  for(const g of data.guns){
   g.updateWorldMatrix(true,false);at.setFromMatrixPosition(g.matrixWorld);out.set(0,0,1).transformDirection(g.matrixWorld);
   if((target.x-at.x)*out.x+(target.z-at.z)*out.z>0)bearing.push(g);
  }
  if(!bearing.length)return null;
  return bearing[Math.floor(random()*bearing.length)].getWorldPosition(new THREE.Vector3());
 }
 const api={finish,update,muzzle,parts,FAR,BACK,TRAVEL,CYCLE,LIFT};
 root.CarrierShip=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

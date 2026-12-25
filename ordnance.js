/* Low-poly, shared ordnance. Local +Z is the nose; lookAt follows velocity. */
(function(root){
 'use strict';
 let templates={},srgb=false;
 // The Pacific and the hangar show sRGB output: a hex colour has to be handed over in linear light there, or the dark steel of a torpedo comes out
 // almost white (reported in Build 328). The Rhine writes the colours as they are.
 function configure(o){if(!!o.srgb!==srgb){srgb=!!o.srgb;templates={};}}
 const paint=(hex,o)=>{const m=new THREE.MeshStandardMaterial({color:hex,...o});if(srgb)m.color.convertSRGBToLinear();return m;};
 const lathe=(profile,seg=16)=>{const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.rotateX(Math.PI/2);return g;};   // axis Y -> +Z
 function plate(points){const s=new THREE.Shape();points.forEach(([r,z],i)=>i?s.lineTo(r,-z):s.moveTo(r,-z));s.closePath();const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g;}   // [radius, z] in the XZ plane
 // Build 329: torpedoes are long, slender, blunt-nosed machines with a propulsion tail, not big bombs.
 //  torpedo = US Mark 13: 13 ft 5 in x 22.5 in (4.09 x 0.57 m), shroud ring round the fins, two contra-rotating screws
 //  type91  = Japanese Type 91: 5.27 x 0.45 m, narrow, hemispherical nose; the wooden tail plates (kyoban) steady it in the air and break off in the water
 const FISH={
  torpedo:{L:4.09,r:.285,head:.98,tail:1.02,cone:.075,fin:.285,skin:0x7d868b,warhead:0x3f474b,ring:true},
  type91:{L:5.27,r:.225,head:1.12,tail:.95,cone:.065,fin:.235,skin:0x59636a,warhead:0x262c30,band:0x9b3a2a,plates:true}
 };
 function fishTemplate(kind){
  const f=FISH[kind],{L,r}=f,front=L/2,aft=-L/2,shoulder=front-f.head;
  const nose=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;nose.push([r*Math.cos(a),front-r*.95+r*.95*Math.sin(a)]);}
  const t={fish:f,L,r,body:lathe([[f.cone,aft+.12],[r*.52,aft+.42],[r*.83,aft+f.tail*.72],[r*.97,aft+f.tail],[r,aft+f.tail+.22],[r,shoulder]]),skin:paint(f.skin,{roughness:.42,metalness:.45}),
   head:lathe([[r,shoulder],...nose]),headMat:paint(f.warhead,{roughness:.55,metalness:.25}),
   fin:plate([[f.cone*.8,aft+.52],[f.fin,aft+.36],[f.fin,aft+.16],[f.cone*.8,aft+.13]]),fins:paint(0x6b7072,{roughness:.6,metalness:.3,side:THREE.DoubleSide}),
   band:lathe([[r*1.006,shoulder-.035],[r*1.006,shoulder+.035]]),bandMat:paint(f.band||0x2b2f31,{roughness:.7}),
   brass:paint(0xa8803a,{roughness:.35,metalness:.65,side:THREE.DoubleSide})};
  // both screws in one mesh: two rows of four broad blades on the shaft
  const pos=[],R=f.ring?.22:.19;
  for(const [z,turn,twist] of [[aft+.09,0,1],[aft+.02,Math.PI/4,-1]])for(let i=0;i<4;i++){const a=turn+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
   const at=(u,v,w)=>[c*u-s*v,s*u+c*v,z+w];const A=at(.03,-.03,.03*twist),B=at(.03,.03,-.03*twist),C=at(R,.075,-.035*twist),D=at(R*.9,-.075,.035*twist);
   for(const q of [A,B,C,A,C,D])pos.push(...q);}
  t.screws=new THREE.BufferGeometry();t.screws.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));t.screws.computeVertexNormals();
  if(f.ring)t.ring=lathe([[f.fin+.012,aft+.15],[f.fin+.016,aft+.36]],18);
  if(f.plates){t.kyoban=plate([[.05,aft+.62],[.33,aft+.42],[.33,aft-.34],[.05,aft-.34]]);t.wood=paint(0x9c7a4a,{roughness:.9,side:THREE.DoubleSide});}
  return t;
 }
 function template(kind){
  if(templates[kind])return templates[kind];
  if(FISH[kind])return templates[kind]=fishTemplate(kind);
  const rocket=kind==='rocket',r=rocket?.064:.40,L=rocket?1.70:2.6;
  // Closed ogive nose, cylindrical middle, tapered tail.
  const profile=rocket?[[0,-.5],[r,-.44],[r,.32],[.035,.44],[0,.5]]:
   [[0,-.50],[.10,-.47],[.20,-.39],[.30,-.31],[.39,-.14],[.40,.17],[.34,.32],[.24,.42],[.12,.48],[0,.50]];
  const body=lathe(profile.map(p=>[p[0],p[1]*L]));
  // Build 329: lighter paint; from the chase camera a dark green bomb over a dark sea could not be seen at all.
  const skin=paint(srgb?0x788268:0x3b4430,{roughness:.70,metalness:.05});
  // Four swept fins, distinct from the body even in a small chase-camera view.
  const finShape=new THREE.Shape();
  finShape.moveTo(r*.45,-L*.22);finShape.lineTo(r*1.75,-L*.33);
  finShape.lineTo(r*1.75,-L*.49);finShape.lineTo(r*.35,-L*.47);finShape.closePath();
  const fin=new THREE.ShapeGeometry(finShape);fin.rotateX(Math.PI/2);
  const fins=paint(srgb?0x5d654f:0x293223,{roughness:.82,side:THREE.DoubleSide});
  const band=new THREE.CylinderGeometry(r*1.008,r*1.008,L*.025,16,1,true);band.rotateX(Math.PI/2);
  const bandMat=paint(srgb?0xe0c25a:0xb4a25b,{roughness:.85});
  const t={body,skin,fin,fins,band,bandMat,L,r};
  if(rocket){
   // Build 235: a 1.7 m x 13 cm rocket at 350 m/s is far below one pixel from the chase camera. The visible part of a
   // rocket is its motor: two additive flame cones (shared geometry, no allocation per shot) and a soft glow that
   // stays readable seen straight from behind. Display only; the projectile itself is unchanged.
   t.flameGeo=new THREE.ConeGeometry(1,1,10);t.flameGeo.translate(0,.5,0);t.flameGeo.rotateX(-Math.PI/2);   // base at the origin, apex toward -Z
   const flameMat=color=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
   t.flameOuterMat=flameMat(0xff8426);t.flameCoreMat=flameMat(0xfff1cf);
   const size=48,data=new Uint8Array(size*size*4);
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){const d=Math.min(1,Math.hypot(x-size/2+.5,y-size/2+.5)/(size/2)),a=Math.pow(1-d,2.2),i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*a);}
   const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
   t.glowMat=new THREE.SpriteMaterial({map,color:0xffa24a,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  }
  return templates[kind]=t;
 }
 function create(kind){
  const t=template(kind),g=new THREE.Group();g.name=kind;g.userData.ordnance=kind;
  if(t.fish){
   const add=(geo,mat,name)=>{const m=new THREE.Mesh(geo,mat);m.name=name;g.add(m);return m;};
   add(t.body,t.skin,'ogiveBody');add(t.head,t.headMat,'warhead');add(t.band,t.bandMat,'warheadBand');add(t.screws,t.brass,'torpedoScrews');
   for(let i=0;i<4;i++)add(t.fin,t.fins,'tailFin').rotation.z=i*Math.PI/2;
   if(t.ring)add(t.ring,t.fins,'shroudRing');
   if(t.kyoban)for(let i=0;i<4;i++)add(t.kyoban,t.wood,'kyoban').rotation.z=i*Math.PI/2+Math.PI/4;
   return g;
  }
  const body=new THREE.Mesh(t.body,t.skin);body.name='ogiveBody';g.add(body);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(t.fin,t.fins);f.name='tailFin';f.rotation.z=i*Math.PI/2;g.add(f);}
  const band=new THREE.Mesh(t.band,t.bandMat);band.position.z=t.L*.20;g.add(band);
  if(kind==='rocket'){
   const flame=new THREE.Group();flame.name='rocketFlame';flame.position.z=-t.L*.5+.05;
   const outer=new THREE.Mesh(t.flameGeo,t.flameOuterMat);outer.scale.set(.34,.34,7.5);outer.name='flameOuter';
   const core=new THREE.Mesh(t.flameGeo,t.flameCoreMat);core.scale.set(.15,.15,4.4);core.name='flameCore';
   const glow=new THREE.Sprite(t.glowMat);glow.scale.set(5.2,5.2,1);glow.position.z=-1.4;glow.name='flameGlow';
   flame.add(outer,core,glow);g.add(flame);g.userData.flame=flame;
  }
  // Resources belong to the shared template, never to one dropped weapon.
  return g;
 }
 // The wooden tail plates of the Type 91 stay behind when it goes into the water.
 function enterWater(o){o?.traverse(n=>{if(n.name==='kyoban')n.visible=false;});}
 // Hang a weapon in the place of a delivered one: the node keeps its name and its visibility switch, so what hangs under the aircraft is what falls.
 function replace(node,kind){
  if(!node||node.userData.ordnanceReplaced)return node;
  const box=new THREE.Box3(),v=new THREE.Vector3();node.updateWorldMatrix(true,true);const inverse=node.matrixWorld.clone().invert();
  node.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,m=new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld);for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m));});
  const weapon=create(kind),c=box.getCenter(new THREE.Vector3());weapon.name='hungOrdnance';weapon.position.set(c.x,box.max.y-FISH[kind].r-.05,c.z);
  if(node.isMesh)node.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([],3));
  for(const child of [...node.children])node.remove(child);
  node.add(weapon);node.userData.ordnanceReplaced=kind;return node;
 }
 // Middle of the weapon hanging on a node (delivered stores have their origin in the middle of the aircraft).
 function hungAt(node){node.updateWorldMatrix(true,true);const h=node.getObjectByName('hungOrdnance');return h?h.getWorldPosition(new THREE.Vector3()):new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());}
 // A falling bomb is under two metres long: beyond ~45 m it is drawn larger (at most 3.2x), so it can be followed to the target. Display only.
 function follow(mesh,camera){const s=mesh.userData.baseScale??(mesh.userData.baseScale=mesh.scale.x),d=mesh.position.distanceTo(camera.position);mesh.scale.setScalar(s*Math.max(1,Math.min(3.2,d/45)));}

 root.Ordnance={create,configure,enterWater,replace,hungAt,follow,FISH};
})(typeof window==='undefined'?globalThis:window);

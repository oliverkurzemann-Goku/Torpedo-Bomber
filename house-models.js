/* Build 330/331: the modelled houses (built by Instinct, packed by scripts/prepare-instinct-houses.cjs) for both games.
 * One region = one GLB with up to three atlases = as many materials. A HouseField draws them: every village cell/tile holds one instanced
 * batch of the Far form per house type (36-40 triangles), and the nearest houses are taken out of their batch and drawn
 * in the Near form (400-500 triangles) by one more instanced mesh per type. A house is always in exactly one of the two.
 * Per instance: matrix, a tint for walls and one for the roof (the roof is told apart by its place in the atlas), so a few
 * models give streets that do not repeat. Snow lies on everything that faces up (Rhine winter). */
(function(root){
 'use strict';
 const FILES={rhine:'assets/buildings/houses-rhine.glb',okinawa:'assets/buildings/houses-okinawa.glb'},VERSION='331',cache=new Map();
 // Facades with rooms behind their windows, per atlas (named by one of its houses): atlas field "column,row from the top" ->
 // rooms side by side * 10 + floors. The Rhine's lit windows (RhineUltra) read it; church, glass roof and slate stay dark.
 const LIT={rhine_fachwerk_a:{'0,0':42,'1,0':42,'2,0':42,'0,2':32,'1,2':32,'2,2':32},
  rhine_fachwerk_b:{'1,0':32,'2,0':32,'3,0':32,'2,1':32,'0,2':32,'1,2':32},
  rhine_stadthaus_a:{'1,0':33,'2,0':33,'3,0':34,'2,1':32,'3,1':32,'0,2':63,'2,2':32}};
 // three r128, both games: Standard material, fog, instancing. Later patches (distance fade, Ultra) hook on top of this one.
 function dress(material,snow,lit){
  material.onBeforeCompile=shader=>{
   shader.uniforms.houseSnow=snow;shader.uniforms.houseLit={value:lit};
   shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 houseField;
attribute vec3 houseWall;
attribute vec3 houseRoof;
varying vec3 vHouseTint;
varying float vHouseTop;
varying float vHouseSeed;
varying float vHouseLit;
uniform float houseLit[16];`).replace('#include <begin_vertex>',`#include <begin_vertex>
vec2 houseCell=floor(houseField*4.0);
vHouseLit=houseLit[int(houseCell.x+houseCell.y*4.0+.5)];
float houseTiles=step(houseCell.x,.5)*step(.5,mod(houseCell.y,2.0));
vHouseTint=mix(houseWall,houseRoof,houseTiles);
vHouseTop=smoothstep(.30,.55,normal.y);
vHouseSeed=0.0;
#ifdef USE_INSTANCING
vHouseSeed=fract(sin(dot(floor(instanceMatrix[3].xz*2.0),vec2(.0491,.1373)))*43758.54);
#endif`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float houseSnow;
varying float vHouseLit;
varying vec3 vHouseTint;
varying float vHouseTop;
varying float vHouseSeed;`).replace('#include <map_fragment>',`#include <map_fragment>
vec3 houseTexel=diffuseColor.rgb;
diffuseColor.rgb*=vHouseTint;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.79,.82)+houseTexel*.12,vHouseTop*houseSnow);`);
  };
  material.customProgramCacheKey=()=>'instinct-houses-331';
 }
 // The atlas field of each face, as the middle of its three texture coordinates: a corner on the edge between two fields
 // would otherwise be told apart by rounding.
 function field(THREE,geometry){
  const g=geometry,uv=g.attributes.uv,at=new Float32Array(uv.count*2),index=g.index;
  for(let t=0;t<index.count;t+=3){let u=0,v=0;for(let k=0;k<3;k++){u+=uv.getX(index.getX(t+k))/3;v+=uv.getY(index.getX(t+k))/3;}
   for(let k=0;k<3;k++){const i=index.getX(t+k);at[i*2]=u;at[i*2+1]=v;}}
  g.setAttribute('houseField',new THREE.BufferAttribute(at,2));return g;
 }
 function load(THREE,region,{srgb=true}={}){
  if(cache.has(region))return cache.get(region);
  const job=new Promise((yes,no)=>new THREE.GLTFLoader().load(FILES[region]+'?v='+VERSION,yes,undefined,no)).then(gltf=>{
   const kinds={},materials=[],snow={value:0};
   gltf.scene.traverse(o=>{if(!o.isMesh)return;const m=/^(.*)_(Near|Far|Wreck)$/.exec(o.name);if(!m)return;
    if(!materials.includes(o.material))materials.push(o.material);const k=kinds[m[1]]??={};k.material=o.material;k[m[2].toLowerCase()]=field(THREE,o.geometry);});
   for(const [name,k] of Object.entries(kinds)){
    if(!k.near||!k.far)throw Error(name+' lacks a Near or Far form');
    k.far.computeBoundingBox();const b=k.far.boundingBox;k.size=[b.max.x-b.min.x,b.max.y,b.max.z-b.min.z];k.name=name;
   }
   if(!materials.length)throw Error('no houses in '+FILES[region]);
   // The Rhine picture is written without output encoding: its colours must stay as painted (see Build 327).
   for(const material of materials){
    if(material.map){if(!srgb)material.map.encoding=THREE.LinearEncoding;material.map.anisotropy=4;}
    const lit=new Float32Array(16),fields=LIT[Object.keys(LIT).find(kind=>kinds[kind]?.material===material)]||{};
    for(const at in fields){const [x,y]=at.split(',').map(Number);lit[x+y*4]=fields[at];}
    dress(material,snow,lit);
   }
   return {region,kinds,materials,snow};
  });
  cache.set(region,job);job.catch(()=>cache.delete(region));return job;
 }
 class HouseField{
  constructor(THREE,parent,pack,{radius=430,cap=260,name='Houses'}={}){
   this.THREE=THREE;this.pack=pack;this.parent=parent;this.radius=radius;this.cap=cap;this.batches=[];this.near={};this.hidden=[];this.last=null;this.scale=1;
   for(const [kind,k] of Object.entries(pack.kinds)){
    const geometry=k.near.clone();
    for(const key of ['houseWall','houseRoof']){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);a.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute(key,a);}
    const mesh=new THREE.InstancedMesh(geometry,k.material,cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.name=name+' near '+kind;mesh.count=0;mesh.visible=false;
    mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;parent.add(mesh);this.near[kind]=mesh;
   }
  }
  // items: {x,y,z,rot,sx,sy,sz,wall:[r,g,b],roof:[r,g,b]} in the coordinates of the parent
  batch(kind,items,name){
   if(!items.length)return null;
   const THREE=this.THREE,k=this.pack.kinds[kind],n=items.length,geometry=k.far.clone();
   const wall=new Float32Array(n*3),roof=new Float32Array(n*3),m=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
   geometry.setAttribute('houseWall',new THREE.InstancedBufferAttribute(wall,3));geometry.setAttribute('houseRoof',new THREE.InstancedBufferAttribute(roof,3));
   const mesh=new THREE.InstancedMesh(geometry,k.material,n),box=new THREE.Box3();mesh.name=name;
   items.forEach((h,i)=>{q.setFromAxisAngle(up,h.rot);m.compose(p.set(h.x,h.y,h.z),q,s.set(h.sx,h.sy,h.sz));mesh.setMatrixAt(i,m);wall.set(h.wall,i*3);roof.set(h.roof,i*3);box.expandByPoint(p);});
   box.min.y-=3;box.max.y+=k.size[1]*1.5;
   geometry.boundingSphere=box.getBoundingSphere(new THREE.Sphere());geometry.boundingSphere.radius+=Math.hypot(k.size[0],k.size[2]);
   mesh.frustumCulled=true;mesh.receiveShadow=true;
   // The full set, untouched by the near form: size of the house in the matrix' own units, for ground shadows and the like.
   mesh.userData.houses={kind,matrices:mesh.instanceMatrix.array.slice(),size:k.size};
   this.batches.push({kind,mesh,sphere:geometry.boundingSphere,wall,roof,full:mesh.userData.houses.matrices});this.last=null;
   return mesh;
  }
  drop(group){const gone=new Set();group.traverse(o=>gone.add(o));if(this.batches.some(b=>gone.has(b.mesh))){this.restore();this.batches=this.batches.filter(b=>!gone.has(b.mesh));this.last=null;}}
  restore(){for(const [b,i] of this.hidden){b.mesh.instanceMatrix.array.set(b.full.subarray(i*16,i*16+16),i*16);b.mesh.instanceMatrix.needsUpdate=true;}this.hidden=[];}
  // Choose the near houses for a viewer; cheap when it has hardly moved. scale: the graphics level's reach.
  update(x,y,z,scale=1){
   const l=this.last;if(l&&l.scale===scale&&Math.hypot(l.x-x,l.y-y,l.z-z)<12)return;
   this.last={x,y,z,scale};
   const R=this.radius*scale,found=[];
   for(const b of this.batches){
    const c=b.sphere.center;if(Math.hypot(c.x-x,c.y-y,c.z-z)>R+b.sphere.radius)continue;
    for(let i=0;i<b.full.length/16;i++){const o=i*16,d=Math.hypot(b.full[o+12]-x,b.full[o+13]-y,b.full[o+14]-z);if(d<R)found.push([d,b,i]);}
   }
   if(!found.length&&!this.hidden.length)return;
   found.sort((a,b)=>a[0]-b[0]);if(found.length>this.cap)found.length=this.cap;
   this.restore();
   const counts={};
   for(const [,b,i] of found){
    const mesh=this.near[b.kind],n=counts[b.kind]??=0,o=i*16;counts[b.kind]++;
    mesh.instanceMatrix.array.set(b.full.subarray(o,o+16),n*16);
    mesh.geometry.attributes.houseWall.array.set(b.wall.subarray(i*3,i*3+3),n*3);mesh.geometry.attributes.houseRoof.array.set(b.roof.subarray(i*3,i*3+3),n*3);
    // scale 0 hides the far form; the place stays (the distance fade reads it)
    for(const e of [0,1,2,4,5,6,8,9,10])b.mesh.instanceMatrix.array[o+e]=0;
    b.mesh.instanceMatrix.needsUpdate=true;this.hidden.push([b,i]);
   }
   for(const [kind,mesh] of Object.entries(this.near)){mesh.count=counts[kind]||0;mesh.visible=mesh.count>0;
    if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.geometry.attributes.houseWall.needsUpdate=true;mesh.geometry.attributes.houseRoof.needsUpdate=true;}}
  }
  report(){return {houses:this.batches.reduce((n,b)=>n+b.full.length/16,0),batches:this.batches.length,near:this.hidden.length,radius:this.radius*(this.last?.scale||1)};}
 }
 // Fit a house into a plot of w x d metres: stretched a little, never distorted (at most 1.3 between the two axes).
 function fit(size,w,d,{min=.68,max=1.38,skew=1.3}={}){
  const clamp=v=>Math.max(min,Math.min(max,v));let sx=clamp(w/size[0]),sz=clamp(d/size[2]);
  if(sx>sz*skew)sx=sz*skew;if(sz>sx*skew)sz=sx*skew;return [sx,sz];
 }
 // One house as a mesh of its own (targets: Near while it stands, Wreck afterwards).
 function single(THREE,pack,kind,form='near',{wall=[1,1,1],roof=[1,1,1]}={}){
  const k=pack.kinds[kind];if(!k?.[form])throw Error(kind+' has no form '+form);
  const geometry=k[form].clone(),n=geometry.attributes.position.count,fill=c=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);return new THREE.BufferAttribute(a,3);};
  geometry.setAttribute('houseWall',fill(wall));geometry.setAttribute('houseRoof',fill(roof));
  const mesh=new THREE.Mesh(geometry,k.material);mesh.name=kind+' '+form;mesh.castShadow=mesh.receiveShadow=true;return mesh;
 }
 // Several houses of one kind as one draw, outside any field: items {x,y,z,rot,sx,sy,sz,wall,roof}.
 function cluster(THREE,pack,kind,form,items){
  const k=pack.kinds[kind];if(!k?.[form])throw Error(kind+' has no form '+form);
  const geometry=k[form].clone(),n=items.length,mesh=new THREE.InstancedMesh(geometry,k.material,n),o=new THREE.Object3D();
  for(const [key,of] of [['houseWall','wall'],['houseRoof','roof']])geometry.setAttribute(key,new THREE.InstancedBufferAttribute(new Float32Array(items.flatMap(h=>h[of]||[1,1,1])),3));
  items.forEach((h,i)=>{o.position.set(h.x,h.y,h.z);o.rotation.set(0,h.rot||0,0);o.scale.set(h.sx||1,h.sy||1,h.sz||1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
  mesh.name=kind+' '+form;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;return mesh;
 }
 const api={load,Field:HouseField,fit,single,cluster,FILES};
 root.HouseModels=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

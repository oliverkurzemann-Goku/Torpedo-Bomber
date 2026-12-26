/* Build 332: the modelled vehicles and props (built by Instinct, packed by scripts/prepare-instinct-props.cjs) for both games.
 * One region = one GLB with two atlases (vehicles and props; plants). A PropField holds every standing prop of a map and
 * draws only those around the viewer: the Near form up to `near` metres, the Far form (24-374 triangles) up to `far` times
 * the kind's reach, nothing beyond. That is at most two draw calls per kind, however many props a map has. Heights come from
 * `ground` when a prop comes into view, so props follow a terrain whose detail changes; `lean` tilts vehicles with the slope.
 * Props rise out of the ground at the edge of their reach instead of popping up. mesh() gives a single model for traffic.
 * Marks lays craters and burnt patches over the ground, vertex by vertex, so that they neither hover nor sink on a slope. */
(function(root){
 'use strict';
 const FILES={rhine:'assets/props/props-rhine.glb',okinawa:'assets/props/props-okinawa.glb'},VERSION='332',CELL=250,cache=new Map();
 // three r128. Snow lies on everything that faces up (Rhine winter); leaves turn with the season: green pixels go to propLeaf.
 function dress(material,snow,leaf){
  material.onBeforeCompile=shader=>{
   shader.uniforms.propSnow=snow;shader.uniforms.propLeaf=leaf;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float vPropTop;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPropTop=smoothstep(.45,.8,normal.y);');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float propSnow;uniform vec4 propLeaf;\nvarying float vPropTop;')
    .replace('#include <map_fragment>',`#include <map_fragment>
 float propGreen=smoothstep(.0,.06,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)*1.03)*propLeaf.a;
 diffuseColor.rgb=mix(diffuseColor.rgb,propLeaf.rgb*dot(diffuseColor.rgb,vec3(.3,.59,.11)),propGreen);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.79,.82),vPropTop*propSnow*.86);`);
  };
  material.customProgramCacheKey=()=>'instinct-props-332';
 }
 // how far a kind is worth drawing (times `far`): trees and barges longer, grass and jars shorter
 const REACH={eiche:1.5,pappel:1.5,bruchfichte:1.25,verkohlt:1.25,banyan:1.5,windkiefer:1.4,palme:1.4,palme_abgebrochen:1.3,palme_liegend:.9,eiche_liegend:.9,requisite_lastkahn:2,requisite_leitungsmast:1.5,steg:1.3,sabani:1.1,
  gras:.3,tonkruge:.4,netzgestell:.6,requisite_weinfaesser:.45,requisite_gepaeckkarren:.5,strandstrauch:.8,besenginster:.7,hecke:.9,zuckerrohr:.8};
 function load(THREE,region,{srgb=true}={}){
  if(cache.has(region))return cache.get(region);
  const job=new Promise((yes,no)=>new THREE.GLTFLoader().load(FILES[region]+'?v='+VERSION,yes,undefined,no)).then(gltf=>{
   const kinds={},marks={},snow={value:0},leaf={value:new THREE.Vector4(0,0,0,0)},materials=new Set();
   const colours=material=>{if(materials.has(material))return material;materials.add(material);if(material.map){if(!srgb)material.map.encoding=THREE.LinearEncoding;material.map.anisotropy=4;}return material;};   // the Rhine writes its colours as painted (Build 327)
   gltf.scene.traverse(o=>{
    if(!o.isMesh)return;const mark=/^Mark_(.*)$/.exec(o.name),m=/^(.*)_(Near|Far)$/.exec(o.name);
    if(mark){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,m=colours(o.material);m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4;
     const p=o.geometry.attributes.position,uv=o.geometry.attributes.uv,corner=(sx,sz)=>{let best=0,v=-1e9;for(let i=0;i<p.count;i++){const d=p.getX(i)*sx+p.getZ(i)*sz;if(d>v){v=d;best=i;}}return [uv.getX(best),uv.getY(best)];};
     marks[mark[1]]={size:[b.max.x-b.min.x,b.max.z-b.min.z],material:m,uv:[corner(-1,-1),corner(1,-1),corner(-1,1),corner(1,1)]};return;}
    if(!m)return;const fresh=!materials.has(o.material);colours(o.material);if(fresh)dress(o.material,snow,/plants/.test(o.material.name)?leaf:{value:new THREE.Vector4(0,0,0,0)});
    const k=kinds[m[1]]??={name:m[1],material:o.material,reach:REACH[m[1]]||1};k[m[2].toLowerCase()]=o.geometry;});
   for(const [name,k] of Object.entries(kinds)){
    if(!k.near||!k.far)throw Error(name+' lacks a Near or Far form');
    k.near.computeBoundingBox();const b=k.near.boundingBox;k.size=[b.max.x-b.min.x,b.max.y,b.max.z-b.min.z];
   }
   if(!materials.size)throw Error('no props in '+FILES[region]);
   return {region,kinds,marks,snow,leaf};
  });
  cache.set(region,job);job.catch(()=>cache.delete(region));return job;
 }
 // One model as a mesh of its own (traffic, moored boats). The geometry is shared: never dispose it.
 function mesh(THREE,pack,kind,form='near'){
  const k=pack.kinds[kind];if(!k)throw Error('no prop '+kind);
  const m=new THREE.Mesh(k[form],k.material);m.name='prop '+kind;m.castShadow=m.receiveShadow=true;m.userData.sharedGeometry=true;return m;
 }
 class PropField{
  constructor(THREE,parent,pack,{near=170,far=1100,ground=null,cap=64,farCap=260,name='Props'}={}){
   this.THREE=THREE;this.pack=pack;this.near=near;this.far=far;this.ground=ground;this.cells=new Map();this.items=[];this.last=null;this.group=new THREE.Group();this.group.name=name;
   this.group.matrixAutoUpdate=false;parent.add(this.group);this.meshes={};this.cap={near:cap,far:farCap};
  }
  // {x,z,rot,s,y (offset above the ground, or the height itself when `fixed`),lean}
  add(kind,item){
   if(!this.pack.kinds[kind])return null;
   const it={y:0,rot:0,s:1,...item,kind},key=Math.floor(it.x/CELL)+','+Math.floor(it.z/CELL);
   if(!this.cells.has(key))this.cells.set(key,[]);this.cells.get(key).push(it);this.items.push(it);this.last=this.reach=null;return it;
  }
  slot(kind,form){
   const key=kind+' '+form;if(this.meshes[key])return this.meshes[key];
   const THREE=this.THREE,m=new THREE.InstancedMesh(this.pack.kinds[kind][form],this.pack.kinds[kind].material,this.cap[form]);
   m.name='Prop '+key;m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=form==='near';
   m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.group.add(m);return this.meshes[key]=m;
  }
  // create every mesh now, so that no shader or buffer is built in flight
  prepare(){for(const kind of new Set(this.items.map(i=>i.kind)))for(const form of ['near','far'])this.slot(kind,form);}
  height(x,z){return this.ground?this.ground(x,z):0;}
  pose(it,grow,m,q,p,s,e){
   let y=it.y,pitch=0,roll=0;
   if(!it.fixed){
    if(it.lean){
     const [w,,l]=this.pack.kinds[it.kind].size,fx=Math.sin(it.rot),fz=Math.cos(it.rot),a=l*.36*it.s,b=w*.42*it.s;
     const f=this.height(it.x+fx*a,it.z+fz*a),r=this.height(it.x-fx*a,it.z-fz*a),t=this.height(it.x+fz*b,it.z-fx*b),n=this.height(it.x-fz*b,it.z+fx*b);
     y+=(f+r+t+n)/4;pitch=-Math.atan((f-r)/(2*a));roll=Math.atan((t-n)/(2*b));
    }else y+=this.height(it.x,it.z);
   }
   e.set(pitch,it.rot,roll,'YXZ');q.setFromEuler(e);return m.compose(p.set(it.x,y,it.z),q,s.setScalar(it.s*grow));
  }
  // Choose what is drawn for a viewer; cheap when it has hardly moved. scale: the graphics level's reach.
  update(x,y,z,scale=1,force=false){
   const l=this.last;if(!force&&l&&l.scale===scale&&Math.hypot(l.x-x,l.y-y,l.z-z)<12)return;
   this.last={x,y,z,scale};
   const THREE=this.THREE,near=this.near*scale,lists={},t=this._tmp??=[new THREE.Matrix4(),new THREE.Quaternion(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Euler()];
   const reach=this.reach??=Math.max(...[...new Set(this.items.map(i=>i.kind))].map(k=>this.pack.kinds[k].reach),0),far=this.far*scale*reach,dy=y-this.height(x,z);
   if(dy<far)for(let i=Math.floor((x-far)/CELL);i<=Math.floor((x+far)/CELL);i++)for(let j=Math.floor((z-far)/CELL);j<=Math.floor((z+far)/CELL);j++)
    for(const it of this.cells.get(i+','+j)||[]){if(it.hidden)continue;const d=Math.hypot(it.x-x,dy,it.z-z);if(d<this.far*scale*this.pack.kinds[it.kind].reach)(lists[it.kind+(d<near?' near':' far')]??=[]).push([d,it]);}
   for(const m of Object.values(this.meshes)){m.count=0;m.visible=false;}
   for(const key in lists){
    const at=key.lastIndexOf(' '),form=key.slice(at+1),kind=key.slice(0,at),mesh=this.slot(kind,form),list=lists[key].sort((a,b)=>a[0]-b[0]);
    const n=Math.min(list.length,this.cap[form]),edge=n<list.length?list[n][0]:this.far*scale*this.pack.kinds[kind].reach;
    for(let i=0;i<n;i++){const [d,it]=list[i];mesh.setMatrixAt(i,this.pose(it,form==='far'?Math.max(.02,Math.min(1,(edge-d)/(edge*.1))):1,...t));}
    mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true;
   }
  }
  // Take what stands within r metres of (x,z), or in a box, off the map: a landing meadow, a target. why: a name to bring it back with show().
  hide(x,z,{r=0,halfX=0,halfZ=0,why='cleared',except=null}={}){
   const a=Math.max(r,halfX),b=Math.max(r,halfZ);let n=0;
   for(let i=Math.floor((x-a)/CELL);i<=Math.floor((x+a)/CELL);i++)for(let j=Math.floor((z-b)/CELL);j<=Math.floor((z+b)/CELL);j++)for(const it of this.cells.get(i+','+j)||[]){
    if(it.hidden||except?.test(it.kind)||!(Math.hypot(it.x-x,it.z-z)<r||Math.abs(it.x-x)<halfX&&Math.abs(it.z-z)<halfZ))continue;it.hidden=why;(this.away??=[]).push(it);n++;}
   if(n)this.last=null;return n;
  }
  show(why){if(!this.away?.length)return;this.away=this.away.filter(it=>{if(it.hidden!==why)return true;it.hidden=false;return false;});this.last=null;}
  report(){const kinds={};for(const it of this.items)kinds[it.kind]=(kinds[it.kind]||0)+1;const on=Object.values(this.meshes).filter(m=>m.visible);
   return {props:this.items.length,kinds,draws:on.length,drawn:on.reduce((n,m)=>n+m.count,0)};}
  dispose(){for(const m of Object.values(this.meshes))m.dispose();this.group.parent?.remove(this.group);}
 }
 // Craters and burnt patches: a fixed number of draped patches per kind, one draw call per kind. The oldest gives way.
 class Marks{
  constructor(THREE,parent,pack,{ground,cap=160,lift=.14,cells=6}={}){
   this.THREE=THREE;this.ground=ground;this.lift=lift;this.n=cells+1;this.cap=cap;this.list={};this.group=new THREE.Group();this.group.name='GroundMarks';parent.add(this.group);
   for(const [kind,k] of Object.entries(pack.marks)){
    const n=this.n,g=new THREE.BufferGeometry(),pos=new Float32Array(cap*n*n*3),nor=new Float32Array(cap*n*n*3),uv=new Float32Array(cap*n*n*2),index=[];
    for(let q=0;q<cap;q++)for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){const a=(q*n+j)*n+i;index.push(a,a+n,a+1,a+1,a+n,a+n+1);}
    for(let i=1;i<nor.length;i+=3)nor[i]=1;
    for(let q=0;q<cap;q++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/cells,v=j/cells,o=((q*n+j)*n+i)*2,[a,b,c,d]=k.uv;for(const w of [0,1])uv[o+w]=(a[w]*(1-u)+b[w]*u)*(1-v)+(c[w]*(1-u)+d[w]*u)*v;}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(index);g.setDrawRange(0,0);
    const m=new THREE.Mesh(g,k.material);m.name='Mark '+kind;m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=-1;m.visible=false;this.group.add(m);
    this.list[kind]={size:k.size,mesh:m,items:[],next:0,fixed:0};
   }
  }
  // keep: part of the map, never replaced by a later one
  add(kind,{x,z,rot=0,s=1,keep=false}){
   const l=this.list[kind];if(!l)return null;let i=l.items.length;
   if(i>=this.cap){if(keep||l.fixed>=this.cap)return null;do{i=l.next=(l.next+1)%this.cap;}while(l.items[i].keep);}
   if(keep)l.fixed++;const it=l.items[i]={x,z,rot,s,keep};this.drape(l,i);l.mesh.geometry.attributes.position.needsUpdate=true;
   l.mesh.geometry.setDrawRange(0,l.items.length*(this.n-1)**2*6);l.mesh.visible=true;return it;
  }
  drape(l,q){
   const it=l.items[q],n=this.n,p=l.mesh.geometry.attributes.position.array,c=Math.cos(it.rot),s=Math.sin(it.rot);
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*l.size[0]*it.s,v=(j/(n-1)-.5)*l.size[1]*it.s,x=it.x+u*c+v*s,z=it.z-u*s+v*c,o=((q*n+j)*n+i)*3;p[o]=x;p[o+1]=this.ground(x,z)+this.lift;p[o+2]=z;}
  }
  // the ground under them changed (terrain detail): lay those within r metres of a viewer again
  refresh(cx=0,cz=0,r=1e9){for(const l of Object.values(this.list)){let any=false;for(let i=0;i<l.items.length;i++)if(Math.hypot(l.items[i].x-cx,l.items[i].z-cz)<r){this.drape(l,i);any=true;}if(any)l.mesh.geometry.attributes.position.needsUpdate=true;}}
  // a new sortie: only the map's own marks stay
  clear(){for(const l of Object.values(this.list)){l.items=l.items.filter(i=>i.keep);l.next=0;for(let i=0;i<l.items.length;i++)this.drape(l,i);l.mesh.geometry.attributes.position.needsUpdate=true;l.mesh.geometry.setDrawRange(0,l.items.length*(this.n-1)**2*6);l.mesh.visible=l.items.length>0;}}
  report(){return Object.fromEntries(Object.entries(this.list).map(([k,l])=>[k,l.items.length]));}
  dispose(){for(const l of Object.values(this.list))l.mesh.geometry.dispose();this.group.parent?.remove(this.group);}
 }
 const api={load,mesh,Field:PropField,Marks,FILES};
 root.Props=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

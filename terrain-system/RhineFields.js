/* Build 337: the open country of the Rhine map as a patchwork of small fields and meadows with hedgerows between them.
 * The map data only knows large farmland areas; everything between them was one even green. `parcels` cuts all open ground
 * into bent strips (position hashes only, the same every time). The ground texture, the Ultra ground mask and the 3-D
 * hedges all use it, so they agree. Course, size and crop of the parcels are invented, not surveyed. */
(function(root){
 'use strict';
 const hash=(x,z,salt)=>{const s=Math.sin(x*12.9898+z*78.233+salt*37.719)*43758.5453;return s-Math.floor(s);};
 const A=.37,CA=Math.cos(A),SA=Math.sin(A),ROW=172,LEN=236,REACH=190;
 // strip coordinates (u along, v across) -> map metres; the slow waves bend the strips, so no line runs straight for long
 const place=(u,v)=>{const x=u*CA-v*SA,z=u*SA+v*CA;return [x+58*Math.sin(z/613+1.3)+34*Math.sin((x+z)/287)+70*Math.sin(x/1490),z+62*Math.sin(x/541+.4)+30*Math.sin((x-z)/319+2)+64*Math.sin(z/1730)];};
 const row=j=>(j+(hash(j,3,501)-.5)*.52)*ROW;
 const cut=(j,i)=>(i+hash(j,7,502)+(hash(j,i,503)-.5)*.62)*LEN;
 const line=(u0,v0,u1,v1,n=4)=>{const out=[];for(let k=0;k<=n;k++)out.push(place(u0+(u1-u0)*k/n,v0+(v1-v0)*k/n));return out;};
 /* kinds: what grows there. rgb = tone in the ground texture, surface = its grain (TerrainManager atlas). */
 const KINDS=[
  {id:'meadow',share:.36,rgb:[90,104,70],surface:0},{id:'pasture',share:.14,rgb:[112,114,78],surface:6},{id:'clover',share:.12,rgb:[68,86,52],surface:0},
  {id:'crop',share:.13,rgb:[106,112,66],surface:2,rows:true},{id:'stubble',share:.12,rgb:[156,132,92],surface:3,rows:true},{id:'soil',share:.08,rgb:[120,94,72],surface:1,rows:true},{id:'hay',share:.05,rgb:[140,130,88],surface:6}];
 const kindOf=r=>{for(const k of KINDS)if((r-=k.share)<0)return k;return KINDS[0];};
 /* All parcels touching the box. Each: {ring (map metres), kind, tone 0..1, bearing, hedges:[polyline,...]}. A parcel owns its
  * first long and first short side, so every boundary is listed once. */
 function parcels(x0,z0,x1,z1){
  const out=[],cs=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z])=>[x*CA+z*SA,-x*SA+z*CA]);
  const u0=Math.min(...cs.map(c=>c[0]))-REACH,u1=Math.max(...cs.map(c=>c[0]))+REACH,v0=Math.min(...cs.map(c=>c[1]))-REACH,v1=Math.max(...cs.map(c=>c[1]))+REACH;
  for(let j=Math.floor(v0/ROW)-1;j<=v1/ROW+1;j++){
   const a=row(j),b=row(j+1);
   for(let i=Math.floor(u0/LEN)-2;i<=u1/LEN+1;i++){
    const l=cut(j,i),r=cut(j,i+1),h=hash(i,j,504),halves=h>.56?[[a,a+(b-a)*(.36+h*.2)],[a+(b-a)*(.36+h*.2),b]]:[[a,b]];
    halves.forEach(([p,q],k)=>{
     const low=line(l,p,r,p),side=line(l,p,l,q,2),ring=[...low,...line(r,p,r,q,2).slice(1),...line(r,q,l,q).slice(1),...side.slice(1,-1).reverse()];
     let ax=1e9,az=1e9,bx=-1e9,bz=-1e9;for(const [x,z] of ring){ax=Math.min(ax,x);az=Math.min(az,z);bx=Math.max(bx,x);bz=Math.max(bz,z);}
     if(bx<x0||ax>x1||bz<z0||az>z1)return;
     const s=i*2+k,kind=kindOf(hash(s,j,505)),hedges=[];
     if(hash(s,j,506)<(k?.34:.62))hedges.push(low);if(hash(s,j,507)<.44)hedges.push(side);
     out.push({ring,kind,tone:hash(s,j,508),bearing:Math.atan2(ring[4][1]-ring[0][1],ring[4][0]-ring[0][0]),hedges,key:s+','+j});
    });
   }
  }
  return out;
 }
 // ---- ground texture: paint one tile (canvas context scaled to texels), before the mapped fields and woods go over it
 function paint(ctx,kinds,tx,tz,size,n){
  const k=n/size,ox=tx*size,oz=tz*size,trace=(c,pts)=>{c.beginPath();pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x-ox)*k,(z-oz)*k));};
  const list=parcels(ox,oz,ox+size,oz+size);
  for(const p of list){
   const t=(p.tone-.5)*34,[r,g,b]=p.kind.rgb;
   ctx.fillStyle='rgba('+Math.round(r+t)+','+Math.round(g+t)+','+Math.round(b+t*.7)+',.86)';trace(ctx,p.ring);ctx.closePath();ctx.fill();
   kinds.fillStyle='rgb('+Math.round((p.kind.surface+1)/9*255)+',0,0)';trace(kinds,p.ring);kinds.closePath();kinds.fill();
  }
  ctx.strokeStyle='rgba(58,70,40,.9)';ctx.lineWidth=Math.max(.55,8.5*k);ctx.lineJoin='round';
  for(const p of list)for(const h of p.hedges){trace(ctx,h);ctx.stroke();}
  return list.length;
 }
 // ---- plain numbers for the Ultra mask (drawn in a worker): red = direction of the rows, blue = tone, hedges as dark green lines
 function maskJob(tx,tz,size){
  const ox=tx*size,oz=tz*size,fills=[],lines=[],flat=pts=>{const a=new Float32Array(pts.length*2);pts.forEach(([x,z],i)=>{a[i*2]=x-ox;a[i*2+1]=z-oz;});return a;};
  for(const p of parcels(ox,oz,ox+size,oz+size)){
   const heading=((p.bearing/Math.PI)%1+1)%1;
   fills.push({ring:flat(p.ring),r:p.kind.rows?Math.round(57+186*heading):0,b:p.kind.rows?Math.round(18+110*p.tone):Math.round(14+96*p.tone)});
   for(const h of p.hedges)lines.push(flat(h));
  }
  return {fills,lines};
 }

 // ---- hedgerows in 3-D around the player: one instanced mesh of 11-m lengths, every sixth with a tree in it
 const STEP=11,CELL=500;
 class Hedges{
  constructor(THREE,scene,{material,height,clear,cap=2600}){
   Object.assign(this,{THREE,scene,height,clear,cap});this.cells=new Map();this.at=null;this.meshes=[this.shape(false),this.shape(true)].map((g,i)=>{
    const m=new THREE.InstancedMesh(g,material,i?Math.ceil(cap/4):cap);m.name=i?'hedgerowTrees':'hedgerows';m.count=0;m.frustumCulled=false;m.castShadow=!!i;scene.add(m);return m;});
  }
  shape(tree){
   const T=this.THREE,pos=[],nor=[],blob=(x,y,z,rx,ry,rz,detail=0)=>{let g=new T.IcosahedronGeometry(1,detail);if(g.index)g=g.toNonIndexed();const p=g.attributes.position;
    for(let i=0;i<p.count;i++){let px=p.getX(i),py=p.getY(i),pz=p.getZ(i);const w=1+.2*Math.sin(px*5.1+x*3+pz*4)*Math.cos(py*4.3+x);pos.push(x+px*rx*w,y+py*ry*w,z+pz*rz*w);const l=Math.hypot(px/rx,py/ry,pz/rz);nor.push(px/rx/l,py/ry/l,pz/rz/l);}g.dispose();};
   for(let k=0;k<5;k++)blob(-4.6+k*2.3,.7+.28*Math.sin(k*2.4),.3*Math.sin(k*1.9),1.75,1.25+.3*Math.sin(k*3.1),1.15+.2*Math.cos(k*2));
   if(tree){blob(.4,2.4,0,.34,2.6,.34);blob(0,6,0,3.1,2.5,2.9,1);blob(1.7,7.7,.7,2.2,1.9,2.1);blob(-1.6,7.2,-.8,2.1,1.8,2.2);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return g;
  }
  // hedge lengths of one 500-m square, kept once worked out: nothing in woods, on roads, in water, by houses or on mapped fields
  cell(cx,cz){
   const key=cx+','+cz;if(this.cells.has(key))return this.cells.get(key);
   const list=[],x0=cx*CELL,z0=cz*CELL;
   for(const p of parcels(x0,z0,x0+CELL,z0+CELL))for(const h of p.hedges)for(let i=1;i<h.length;i++){
    const [ax,az]=h[i-1],[bx,bz]=h[i],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/STEP)),rot=Math.atan2(-(bz-az),bx-ax);
    for(let k=0;k<n;k++){const x=ax+(bx-ax)*(k+.5)/n,z=az+(bz-az)*(k+.5)/n;
     if(x<x0||x>=x0+CELL||z<z0||z>=z0+CELL||hash(Math.round(x),Math.round(z),511)<.07||!this.clear(x,z))continue;
     list.push({x,z,rot,s:L/n/STEP,h:.8+hash(Math.round(x),Math.round(z),512)*.55,tree:hash(Math.round(x),Math.round(z),513)<.15});}
   }
   this.cells.set(key,list);return list;
  }
  /* Squares are worked out nearest first for about 2 ms per call, so a turn never costs a long frame. range <= 0 hides everything. */
  update(x,z,range=1100){
   if(range<=0){this.meshes.forEach(m=>m.visible=false);this.at=null;return;}
   let missing=0;const want=[];
   for(let cz=Math.floor((z-range)/CELL);cz<=Math.floor((z+range)/CELL);cz++)for(let cx=Math.floor((x-range)/CELL);cx<=Math.floor((x+range)/CELL);cx++){
    const dx=Math.max(0,Math.abs((cx+.5)*CELL-x)-CELL/2),dz=Math.max(0,Math.abs((cz+.5)*CELL-z)-CELL/2);if(Math.hypot(dx,dz)>range)continue;
    want.push([cx,cz,Math.hypot((cx+.5)*CELL-x,(cz+.5)*CELL-z)]);}
   want.sort((a,b)=>a[2]-b[2]);
   const clock=typeof performance!=='undefined'?performance:Date,t0=clock.now();
   for(const [cx,cz] of want)if(!this.cells.has(cx+','+cz)){missing++;this.cell(cx,cz);if(clock.now()-t0>2)break;}
   if(!missing&&this.at&&this.at.range===range&&Math.hypot(this.at.x-x,this.at.z-z)<140&&this.at.age++<45)return;
   this.at={x,z,range,age:0};
   const T=this.THREE,m=this.m||=new T.Matrix4(),q=this.q||=new T.Quaternion(),p=this.p||=new T.Vector3(),s=this.sv||=new T.Vector3(),up=this.up||=new T.Vector3(0,1,0),n=[0,0];
   for(const [cx,cz] of want)for(const it of this.cells.get(cx+','+cz)||[]){
    const i=it.tree?1:0,mesh=this.meshes[i],cap=mesh.instanceMatrix.count;if(n[i]>=cap||Math.hypot(it.x-x,it.z-z)>range)continue;
    p.set(it.x,this.height(it.x,it.z)-.25,it.z);q.setFromAxisAngle(up,it.rot);s.set(it.s*1.04,it.h*(i?1.05:1),i?1:it.h);mesh.setMatrixAt(n[i]++,m.compose(p,q,s));}
   this.meshes.forEach((mesh,i)=>{mesh.count=n[i];mesh.visible=n[i]>0;mesh.instanceMatrix.needsUpdate=true;});
  }
  // trees cleared for a landing ground, a changed map
  reset(){this.cells.clear();this.at=null;}
  dispose(){for(const m of this.meshes){this.scene.remove(m);m.geometry.dispose();m.dispose?.();}this.cells.clear();}
 }
 const api={parcels,paint,maskJob,Hedges,KINDS,hash,place};root.RhineFields=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* Build 301: tank and wheel tracks on the ground. One instanced mesh of short flat strips (two tread lanes
 * per strip), laid on the rendered terrain and leaned with its slope. Two pools: `laid` strips (old tracks
 * planned with a mission, kept for the sortie) and a ring of `live` strips that moving vehicles leave
 * behind. Heights follow terrain detail changes (a few strips per frame are re-checked). No DOM besides an
 * optional canvas for the tread texture. */
(function(root){
 'use strict';
 const SEG=6;   // metres of track per strip
 function treadTexture(THREE){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');
  g.clearRect(0,0,64,128);
  // two churned tread lanes with soft, uneven edges (regular cross bars read as a railway from the air), a
  // lighter pressed strip between them where the hull passed
  for(const x0 of [2,40]){
   for(let y=0;y<128;y++){
    const wob=Math.sin(y*.21+x0)*.8+Math.sin(y*.53)*.5;
    for(let x=0;x<22;x++){const edge=Math.min(x+1.5+wob,21-x-wob)/3.5,churn=.82+.18*Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453%1);
     const a=Math.max(0,Math.min(1,edge))*churn*.95;
     g.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';g.fillRect(x0+x,y,1,1);}
   }
  }
  for(let y=0;y<128;y++){const a=.42+.12*Math.sin(y*.37);g.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';g.fillRect(24,y,16,1);}   // churned middle: one dark band, not two rails
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;
  return t;
 }
 function create(THREE,scene,opts={}){
  const heightAt=opts.heightAt||(()=>0),laidMax=opts.laid||1800,liveMax=opts.live||1600,cap=laidMax+liveMax;
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);   // flat, +Y up, length along Z
  const material=new THREE.MeshLambertMaterial({color:0x3b3a2c,map:treadTexture(THREE),transparent:true,opacity:.42,
   depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const mesh=new THREE.InstancedMesh(geo,material,cap);mesh.name='groundTracks';mesh.frustumCulled=false;mesh.count=0;
  mesh.renderOrder=1;mesh.instanceMatrix.setUsage&&mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const segs=new Array(cap),hidden=new THREE.Matrix4().makeScale(0,0,0);
  for(let i=0;i<cap;i++)mesh.setMatrixAt(i,hidden);
  let laidN=0,liveN=0,liveNext=0,cursor=0;const trails=new Map();
  const m=new THREE.Matrix4(),S=new THREE.Vector3(),N=new THREE.Vector3(),F=new THREE.Vector3(),P=new THREE.Vector3();
  function compose(i){
   const s=segs[i];if(!s){mesh.setMatrixAt(i,hidden);return;}
   const mx=(s.x0+s.x1)/2,mz=(s.z0+s.z1)/2,dx=s.x1-s.x0,dz=s.z1-s.z0,len=Math.hypot(dx,dz)||1;
   const h=heightAt(mx,mz),hx=(heightAt(mx+1.5,mz)-heightAt(mx-1.5,mz))/3,hz=(heightAt(mx,mz+1.5)-heightAt(mx,mz-1.5))/3;
   N.set(-hx,1,-hz).normalize();F.set(dx/len,hx*dx/len+hz*dz/len,dz/len);F.addScaledVector(N,-F.dot(N)).normalize();
   S.crossVectors(N,F).normalize();
   s.h=h;P.set(mx,h+s.lift,mz);
   m.makeBasis(S.multiplyScalar(s.w),N,F.multiplyScalar(len+.05));   // no visible overlap: two transparent strips on top of each other made a dark bar every 6 m (it read as a railway)
   m.setPosition(P);
   mesh.setMatrixAt(i,m);
  }
  function put(i,x0,z0,x1,z1,w,lift){
   segs[i]={x0,z0,x1,z1,w,lift:Math.max(.08,Math.min(3,lift)),h:0};compose(i);
   mesh.count=Math.max(mesh.count,i+1);mesh.instanceMatrix.needsUpdate=true;
  }
  // a planned track: a polyline of [x,z] points (old ruts that were there before the sortie)
  function lay(points,w=3.3,lift=.16,dryAt=null){
   for(let i=1;i<points.length&&laidN<laidMax;i++){
    const a=points[i-1],b=points[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/SEG));
    for(let k=0;k<n&&laidN<laidMax;k++){
     const f0=k/n,f1=(k+1)/n;
     if(dryAt&&!dryAt(a[0]+(b[0]-a[0])*(f0+f1)/2,a[1]+(b[1]-a[1])*(f0+f1)/2))continue;   // a brook between two dry points
     put(laidN++,a[0]+(b[0]-a[0])*f0,a[1]+(b[1]-a[1])*f0,a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1,w,lift);
    }
   }
   return laidN;
  }
  // a moving vehicle: call every frame with its position; a strip is left every SEG metres. `y` is the
  // height the vehicle stands at (a road ribbon lies above the terrain mesh), so the rut stays on it.
  function trail(key,x,z,w=3.3,y=null){
   const last=trails.get(key);
   if(!last||Math.hypot(x-last.x,z-last.z)>80){trails.set(key,{x,z});return false;}   // first sight or a jump (respawn)
   if(Math.hypot(x-last.x,z-last.z)<SEG)return false;
   const base=heightAt((x+last.x)/2,(z+last.z)/2),lift=y==null?.14:y-base+.1;
   put(laidMax+liveNext,last.x,last.z,x,z,w,lift);liveNext=(liveNext+1)%liveMax;liveN=Math.min(liveMax,liveN+1);
   trails.set(key,{x,z});return true;
  }
  // terrain detail changes under the strips (LOD morphs): re-check a few each frame, near ones first in turn
  function update(budget=180){
   const total=laidMax+liveMax;let moved=false;
   for(let n=0;n<budget;n++){
    const i=cursor;cursor=(cursor+1)%total;const s=segs[i];if(!s)continue;
    const h=heightAt((s.x0+s.x1)/2,(s.z0+s.z1)/2);
    if(Math.abs(h-s.h)>.05){compose(i);moved=true;}
   }
   if(moved)mesh.instanceMatrix.needsUpdate=true;
  }
  function style(s){if(!s)return;material.color.setHex(s.color);material.opacity=s.opacity;}
  function clear(){for(let i=0;i<cap;i++){segs[i]=null;mesh.setMatrixAt(i,hidden);}
   laidN=liveN=liveNext=cursor=0;mesh.count=0;trails.clear();mesh.instanceMatrix.needsUpdate=true;}
  // nearest strip to a point (for "tracks ahead" calls and tests); returns {d,seg} or null
  function nearest(x,z,max=Infinity,filter=null){
   let best=null;
   for(let i=0;i<cap;i++){const s=segs[i];if(!s||(filter&&!filter(s,i)))continue;
    const d=Math.hypot((s.x0+s.x1)/2-x,(s.z0+s.z1)/2-z);if(d<max&&(!best||d<best.d))best={d,seg:s,index:i};}
   return best;
  }
  function dispose(){scene.remove(mesh);geo.dispose();material.map?.dispose();material.dispose();}
  return {mesh,material,lay,trail,update,style,clear,nearest,dispose,segments:()=>segs.filter(Boolean),
   counts:()=>({laid:laidN,live:liveN}),SEG,laidMax,liveMax};
 }
 // a planned track from a road (or open ground) to a hiding place: gentle curves, never through water
 function plan(from,to,rand=Math.random,dryAt=null){
  const dx=to.x-from.x,dz=to.z-from.z,L=Math.hypot(dx,dz)||1,n=Math.max(2,Math.round(L/18)),px=-dz/L,pz=dx/L;
  const a1=(rand()-.5)*.16*L,a2=(rand()-.5)*.08*L,ph=rand()*6.28,pts=[];
  for(let i=0;i<=n;i++){
   const f=i/n,bend=Math.sin(f*Math.PI)*a1+Math.sin(f*Math.PI*3+ph)*a2*Math.sin(f*Math.PI);
   const x=from.x+dx*f+px*bend,z=from.z+dz*f+pz*bend;
   if(dryAt&&!dryAt(x,z)){if(pts.length>1)break;pts.length=0;continue;}   // water: stop there, or start again past it
   pts.push([x,z]);
  }
  return pts;
 }
 const api={create,plan,SEG};
 root.GroundTracks=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

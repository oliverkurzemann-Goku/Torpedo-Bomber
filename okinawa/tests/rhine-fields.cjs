/* Build 337: the field patchwork (RhineFields) and the wood edges on the map tile borders. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),THREE=require('three'),root=path.resolve(__dirname,'../..');
const F=require('../../terrain-system/RhineFields.js');
const inside=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,f]=r[j];if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c;}return c;};
// 1) the parcels cover open ground without gaps, and the same point gets the same parcel whichever box asks
{
 const a=F.parcels(8000,12000,9000,13000),b=F.parcels(8400,12300,8600,12500);let hit=0,same=0,two=0;
 for(let i=0;i<400;i++){const x=8405+190*((i*.618)%1),z=12305+190*((i*.381)%1),p=a.filter(q=>inside(q.ring,x,z)),q=b.filter(k=>inside(k.ring,x,z));
  if(p.length)hit++;if(p.length>1)two++;if(p[0]?.key===q[0]?.key)same++;}
 assert(hit>=398,'no gaps between parcels: '+hit);assert(two<=3,'no overlaps: '+two);assert.equal(same,400,'the same map from every side');
 const areas=a.map(p=>Math.abs(p.ring.reduce((s,[x,z],i)=>{const [u,v]=p.ring[(i+1)%p.ring.length];return s+x*v-u*z;},0)/2));
 assert(areas.every(v=>v>1500&&v<110000),'believable sizes: '+Math.min(...areas)+'..'+Math.max(...areas));
 assert(new Set(a.map(p=>p.kind.id)).size>=6,'many crops');assert(a.some(p=>p.hedges.length)&&a.some(p=>!p.hedges.length));
}
// 2) the mask job is plain data for the worker, rows only where something is sown
{const j=F.maskJob(3,3,4000);structuredClone(j);assert(j.fills.length>300&&j.lines.length>150);assert(j.fills.every(f=>f.b<146&&(f.r===0||f.r>=57)),'stays below the value that means wood');}
// 3) hedges: on the ground, only where allowed, within the cap, hidden at range 0, built a little at a time
{
 const scene=new THREE.Scene(),h=new F.Hedges(THREE,scene,{material:new THREE.MeshStandardMaterial(),height:(x,z)=>x*.01,clear:(x)=>x<9300});
 for(let i=0;i<200;i++)h.update(9000,13000,1100);
 const [low,tree]=h.meshes,m=new THREE.Matrix4(),p=new THREE.Vector3();assert(low.count>300&&tree.count>20,'hedges and trees: '+low.count+' '+tree.count);
 for(const mesh of h.meshes)for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);p.setFromMatrixPosition(m);assert(p.x<9300&&Math.abs(p.y-p.x*.01+.25)<1e-3);assert(Math.hypot(p.x-9000,p.z-13000)<=1100);}
 const before=low.count;h.update(9000,13000,0);assert(!low.visible);h.update(9000,13000,1100);assert.equal(low.count,before);h.dispose();assert.equal(scene.children.length,0);
}
// 4) woods no longer stop dead on a tile border of either map (before Build 337: 123 km and 26 km)
{
 const S=4000,tiles=new Map(),dir=path.join(root,'terrain-system/real/data/osm');
 for(const f of fs.readdirSync(dir)){const m=f.match(/^(\d+)_(\d+)\.json$/);if(m)tiles.set(m[1]+','+m[2],JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')).forests||[]);}
 const oki=new Map();{const window={};new Function('window',fs.readFileSync(path.join(root,'okinawa/data.js'),'utf8'))(window);for(const t of window.OKINAWA_DATA.tiles)oki.set(t.x+','+t.z,t.forest);}
 const straight=map=>{let sum=0;const has=(r,x,z)=>r.some(q=>inside(q,x,z));
  for(const [k,own] of map){const [x,z]=k.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1]]){const other=map.get((x+dx)+','+(z+dz));if(!other)continue;
   for(let s=10;s<S;s+=20){const a=dx?has(own,S-1.5,s):has(own,s,S-1.5),b=dx?has(other,1.5,s):has(other,s,1.5);if(a!==b)sum+=20;}}}
  return sum/1000;};
 const r=straight(tiles),o=straight(oki);console.log('straight wood edges: Rhine '+r.toFixed(1)+' km, Okinawa '+o.toFixed(1)+' km');assert(r<12&&o<2);
}
console.log('Rhine fields OK');

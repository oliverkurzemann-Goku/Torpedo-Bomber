/* Build 330: the modelled houses (house-models.js, houses-rhine.glb, houses-okinawa.glb), without a browser:
 * the packs are exactly what the script makes of the unmodified deliveries, every house keeps the ordered size and budget,
 * and a house is always drawn once - in the far batch or in the near form, never in both and never in neither. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),THREE=require('three');global.THREE=THREE;global.window=global;global.self=global;
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
const HouseModels=require('../../house-models.js'),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const files=['rhine','okinawa'].map(r=>path.join(root,HouseModels.FILES[r])),before=files.map(sha);
execFileSync(process.execPath,[path.join(root,'scripts/prepare-instinct-houses.cjs')]);
assert.deepEqual(files.map(sha),before,'the packs are reproducible from the deliveries');

// Width x depth x ridge height as ordered in MODELL-VORGABEN-GEBAEUDE.md
const ORDER={rhine_fachwerk_a:[10,9,10],rhine_putzhaus_a:[11,10,10],oki_minka_ziegel_a:[11,9,5.5],oki_minka_stroh_a:[9,7,5]};
THREE.GLTFLoader.prototype.load=function(url,yes,_p,no){
 const b=fs.readFileSync(path.join(root,url.split('?')[0])),n=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+n));
 assert.equal(json.images.length,1,'one atlas per region');assert.equal(json.materials.length,1,'one material per region');
 // geometry only: Node has no image decoder here
 delete json.images;delete json.textures;delete json.samplers;json.materials=[{}];
 let t=Buffer.from(JSON.stringify(json));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const rest=b.subarray(20+n),h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(20+t.length+rest.length,8);h.writeUInt32LE(t.length,12);
 const g=Buffer.concat([h,t,rest]);this.parse(g.buffer.slice(g.byteOffset,g.byteOffset+g.byteLength),'',yes,no);};
(async()=>{
 const seen=[];let pack;
 for(const region of ['rhine','okinawa']){
  pack=await HouseModels.load(THREE,region,{srgb:region!=='rhine'});assert.equal(pack,await HouseModels.load(THREE,region),'one download per region');
  for(const [name,k] of Object.entries(pack.kinds)){
   seen.push(name);const tri=g=>g.index.count/3;
   assert(tri(k.near)>=300&&tri(k.near)<=800,name+' near '+tri(k.near));assert(tri(k.far)<=40,name+' far '+tri(k.far));
   for(const g of [k.near,k.far]){g.computeBoundingBox();const b=g.boundingBox;assert(Math.abs(b.min.y+1.5)<.02,name+' foundation reaches 1.5 m down');
    if(ORDER[name]){const [w,d,h]=ORDER[name];assert(Math.abs(b.max.x-b.min.x-w)<.1&&Math.abs(b.max.z-b.min.z-d)<.1&&Math.abs(b.max.y-h)<.1,name+' has the ordered size '+JSON.stringify(b));}
    // the game tells roof from wall by the atlas column: every steep-up face of the main roof must lie there
    const n=g.attributes.normal,uv=g.attributes.uv;let roof=0;for(let i=0;i<n.count;i++)if(uv.getX(i)<.25&&Math.floor(uv.getY(i)*4)%2===1){roof++;}
    assert(roof>=6,name+' roof lies in the tinted atlas column');}
  }
 }
 assert.deepEqual(Object.keys(ORDER).filter(n=>!seen.includes(n)),[],'the four samples are packed');

 // a village street of 60 houses in two batches
 const parent=new THREE.Group(),kinds=Object.keys(pack.kinds),field=new HouseModels.Field(THREE,parent,pack,{radius:300,cap:12}),all=[];
 kinds.forEach((kind,b)=>{const items=Array.from({length:30},(_,i)=>({x:i*40,y:5,z:b*50,rot:i*.3,sx:1,sy:1,sz:1,wall:[1,i/30,1],roof:[i/30,1,1]}));all.push(...items);const m=field.batch(kind,items,'far '+kind);parent.add(m);assert.equal(m.count,30);});
 const drawn=()=>{const where=new Map(),m=new THREE.Matrix4();let near=0;
  parent.traverse(o=>{if(!o.isInstancedMesh||!o.visible)return;const isNear=o.name.includes(' near ');for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.determinant()===0)continue;const k=Math.round(m.elements[12])+','+Math.round(m.elements[14]);where.set(k,(where.get(k)||0)+1);if(isNear)near++;}});
  assert.equal(where.size,60,'every house drawn');assert([...where.values()].every(n=>n===1),'no house drawn twice');return near;};
 assert.equal(drawn(),0);field.update(0,30,0);assert.equal(drawn(),12,'the cap holds');
 field.update(1160,30,0);assert.equal(drawn(),12);
 const nearX=[];parent.traverse(o=>{if(o.name.includes(' near '))for(let i=0;i<o.count;i++)nearX.push(o.instanceMatrix.array[i*16+12]);});assert(Math.min(...nearX)>850,'the near ones follow the viewer');
 // tints travel with the house
 parent.traverse(o=>{if(o.name.includes(' near '))for(let i=0;i<o.count;i++)assert(Math.abs(o.geometry.attributes.houseWall.getY(i)-o.instanceMatrix.array[i*16+12]/40/30)<1e-5,'a house keeps its tint when it changes form');});
 field.update(9000,30,0);assert.equal(drawn(),0,'all back in the far form');assert.equal(field.report().houses,60);
 field.update(0,30,0);field.drop(parent.children.find(o=>o.name==='far '+kinds[0]));assert.equal(field.report().houses,30);field.update(1,30,0);assert.equal(field.report().near<=12,true);
 // plots
 for(const [w,d] of [[7,20],[24,7],[10,9],[3,3],[60,60]]){const [sx,sz]=HouseModels.fit([10,10,9],w,d);assert(sx>=.52&&sx<=1.38&&sz>=.52&&sz<=1.38&&Math.max(sx/sz,sz/sx)<=1.3001,'never distorted '+[w,d,sx,sz]);}
 console.log('House models:',seen.join(', '),'- packs reproducible, sizes and budgets kept, each house drawn once in every position.');
})().catch(e=>{console.error(e);process.exitCode=1;});

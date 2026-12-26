/* Build 330/331: the modelled houses (house-models.js, houses-rhine.glb, houses-okinawa.glb), without a browser:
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
const ORDER={rhine_fachwerk_a:[10,9,10], rhine_putzhaus_a:[11,10,10], rhine_fachwerk_b:[7,12,11], rhine_fachwerk_c:[12,11,11],
 rhine_winzerhaus_a:[12,9,9], rhine_winzerhaus_b:[9,10,11], rhine_bauernhaus_a:[20,9,9], rhine_bauernhaus_b:[13,10,9],
 rhine_scheune_a:[18,11,11], rhine_scheune_b:[12,8,8], rhine_hof:[36,34,11], rhine_stadthaus_a:[9,12,14],
 rhine_stadthaus_b:[10,12,14], rhine_stadthaus_c:[7,12,16], rhine_gasthof:[18,12,13], rhine_siedlungshaus:[9,8,8],
 rhine_doppelhaus:[14,9,9], rhine_backsteinhaus:[10,10,10], rhine_schuppen:[6,4,3], rhine_kirche_a:[28,12,38],
 rhine_kirche_b:[20,9,24], rhine_villa:[15,14,16], rhine_bahnhof:[34,12,11], rhine_fabrik:[60,30,35],
 rhine_ruine_a:[10,9,9], rhine_ruine_b:[9,12,12], oki_minka_ziegel_a:[11,9,5.5], oki_minka_ziegel_b:[9,7,5],
 oki_minka_ziegel_c:[14,12,6], oki_hof:[24,22,5.5], oki_minka_stroh_a:[9,7,5], oki_minka_stroh_b:[5,4,4],
 oki_minka_stroh_c:[12,6,5], oki_speicher:[4,4,5], oki_fischerhaus_a:[8,6,4], oki_fischerhaus_b:[9,6,4],
 oki_bootsschuppen:[10,6,4], oki_stall:[5,3,2], oki_mauer:[8,.8,1.6], oki_schrein:[6,6,5],
 oki_grab:[12,14,4], oki_schule:[45,9,7], oki_zuckermuehle:[40,18,25], oki_hafenschuppen:[22,10,7],
 oki_ruine_a:[11,9,3], oki_ruine_b:[9,7,3]};
THREE.GLTFLoader.prototype.load=function(url,yes,_p,no){
 const b=fs.readFileSync(path.join(root,url.split('?')[0])),n=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+n));
 assert(json.images.length<=3&&json.materials.length===json.images.length,'at most three atlases per region, one material each');
 // geometry only: Node has no image decoder here
 delete json.images;delete json.textures;delete json.samplers;json.materials=json.materials.map(m=>({name:m.name}));
 let t=Buffer.from(JSON.stringify(json));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const rest=b.subarray(20+n),h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(20+t.length+rest.length,8);h.writeUInt32LE(t.length,12);
 const g=Buffer.concat([h,t,rest]);this.parse(g.buffer.slice(g.byteOffset,g.byteOffset+g.byteLength),'',yes,no);};
(async()=>{
 const seen=[];let pack;
 for(const region of ['rhine','okinawa']){
  pack=await HouseModels.load(THREE,region,{srgb:region!=='rhine'});assert.equal(pack,await HouseModels.load(THREE,region),'one download per region');
  assert.equal(pack.materials.length,3);
  for(const [name,k] of Object.entries(pack.kinds)){
   seen.push(name);assert(pack.materials.includes(k.material));const tri=g=>g.index.count/3;
   assert(tri(k.near)>=300&&tri(k.near)<=1000,name+' near '+tri(k.near));assert(tri(k.far)<=140,name+' far '+tri(k.far));
   if(/fabrik|bahnhof|schule|zucker|hafen/.test(name))assert(k.wreck,name+' has its ruin');
   for(const g of [k.near,k.far,k.wreck].filter(Boolean)){const lies=g===k.wreck;
    // no face reaches from one field of the atlas into the next (the pack script folds the few that did)
    if(g.index){const t=g.attributes.uv,f=g.attributes.houseField;for(let i=0;i<g.index.count;i+=3){const c=g.index.getX(i),cu=Math.floor(f.getX(c)*4),cv=Math.floor(f.getY(c)*4);for(let j=0;j<3;j++){const q=g.index.getX(i+j);assert(Math.abs(t.getX(q)*4-cu-.5)<.52&&Math.abs(t.getY(q)*4-cv-.5)<.52,name+' stays inside its atlas field');}}}
    g.computeBoundingBox();const b=g.boundingBox;assert(Math.abs(b.min.y+1.5)<.02,name+' foundation reaches 1.5 m down');
    if(ORDER[name]&&!lies){const [w,d,h]=ORDER[name];assert(Math.abs(b.max.x-b.min.x-w)<.1&&Math.abs(b.max.z-b.min.z-d)<.1&&Math.abs(b.max.y-h)<.1,name+' has the ordered size '+JSON.stringify(b));}
    // the game tells roof from wall by the atlas column: every steep-up face of the main roof must lie there
    const n=g.attributes.normal,uv=g.attributes.uv;let roof=0;for(let i=0;i<n.count;i++)if(uv.getX(i)<.25&&Math.floor(uv.getY(i)*4)%2===1){roof++;}
    if(!lies&&!/mauer|grab|ruine|fabrik|bootsschuppen|stall/.test(name))assert(roof>=4,name+' roof lies in the tinted atlas column');}
  }
 }
 assert.deepEqual(Object.keys(ORDER).filter(n=>!seen.includes(n)),[],'every ordered house is packed');

 // a village street of 60 houses in two batches
 const parent=new THREE.Group(),kinds=Object.keys(pack.kinds).slice(0,2),field=new HouseModels.Field(THREE,parent,pack,{radius:300,cap:12}),all=[];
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
 // targets: one house as its own mesh, several as one draw
 const wreck=HouseModels.single(THREE,pack,'oki_hafenschuppen','wreck',{wall:[.5,.5,.5]});assert.equal(wreck.geometry.attributes.houseWall.count,wreck.geometry.attributes.position.count);
 const row=HouseModels.cluster(THREE,pack,'oki_hafenschuppen','near',[{x:1,y:2,z:3},{x:4,y:5,z:6,rot:1,sx:2}]);assert.equal(row.count,2);assert.equal(row.instanceMatrix.array[16+12],4);
 // the village rules only name houses that exist, and every house has a use somewhere
 const R=require('../../terrain-system/RhineHouses.js'),O=require('../village-houses.js'),named=new Set([...Object.values(R.VILLAGE).flatMap(v=>Object.keys(v)),...Object.values(O.VILLAGE).flatMap(v=>[...v.homes,...v.small])]);
 for(const n of named)assert(seen.includes(n),n+' of the village rules exists');
 const code=['terrain-system/OSMManager.js','terrain-system/HistoricalObjectManager.js','okinawa/world.js','pacific-theater.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('');
 for(const n of seen)assert(named.has(n)||code.includes(n),n+' is placed by the games');
 const sizesOf=Object.fromEntries(Object.entries(ORDER).map(([k,[w,d,h]])=>[k,{size:[w,h,d]}]));
 for(const [village,plan] of Object.entries(O.VILLAGE)){const used=new Set();for(let i=0;i<300;i++){const k=O.choose(village,i%5,7+i%9,6+i%6,(i*.6180339)%1,sizesOf);assert([...plan.homes,...plan.small].includes(k));used.add(k);}assert(used.size>=5,village+' mixes its houses');}
 for(const character of Object.keys(R.VILLAGE)){const used=new Set();for(let i=0;i<400;i++)used.add(R.choose(character,Object.fromEntries(Object.entries(sizesOf).filter(([k])=>k.startsWith('rhine'))),8+i%14,8+i%7,i*53,i*31));
  assert([...used].every(k=>k in R.VILLAGE[character]));assert(used.size>=4,character+' mixes its houses');}
 console.log('House models:',seen.join(', '),'- packs reproducible, sizes and budgets kept, each house drawn once in every position.');
})().catch(e=>{console.error(e);process.exitCode=1;});

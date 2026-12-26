/* Build 332: vehicles, props, plants and ground marks (props.js, props-rhine.glb, props-okinawa.glb), without a browser: the
 * packs are exactly what the script makes of the unmodified deliveries; a prop is drawn once, near or far, on the ground and
 * leaning with it; craters are draped, bounded in number, and only those of the sortie go when it ends. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),THREE=require('three');global.THREE=THREE;global.window=global;global.self=global;
vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));
const Props=require('../../props.js'),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const files=['rhine','okinawa'].map(r=>path.join(root,Props.FILES[r])),before=files.map(sha);
execFileSync(process.execPath,[path.join(root,'scripts/prepare-instinct-props.cjs')]);
assert.deepEqual(files.map(sha),before,'the packs are reproducible from the deliveries');
THREE.GLTFLoader.prototype.load=function(url,yes,_p,no){
 const b=fs.readFileSync(path.join(root,url.split('?')[0])),n=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+n));
 delete json.images;delete json.textures;delete json.samplers;json.materials=json.materials.map(m=>({name:m.name}));
 let t=Buffer.from(JSON.stringify(json));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const rest=b.subarray(20+n),h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(20+t.length+rest.length,8);h.writeUInt32LE(t.length,12);
 const g=Buffer.concat([h,t,rest]);this.parse(g.buffer.slice(g.byteOffset,g.byteOffset+g.byteLength),'',yes,no);};
(async()=>{
 const packs={};for(const r of ['rhine','okinawa']){
  const pack=packs[r]=await Props.load(THREE,r,{srgb:r!=='rhine'});assert.equal(pack,await Props.load(THREE,r),'one download per region');
  assert.deepEqual(Object.keys(pack.marks).sort(),['brandfleck_kompakt','brandfleck_lang','krater_gross_flach','krater_klein_flach']);
  for(const [name,k] of Object.entries(pack.kinds)){const tri=g=>g.index.count/3;assert(tri(k.far)<tri(k.near),name+' has a lighter far form');assert(tri(k.near)<3200&&tri(k.far)<=420,name+' '+tri(k.near)+'/'+tri(k.far));
   k.near.computeBoundingBox();const y=k.near.boundingBox.min.y;assert(y>-1.6&&y<.12,name+' stands on zero: '+y);}
 }
 assert.equal(Object.keys(packs.rhine.kinds).length,16+7);assert.equal(Object.keys(packs.okinawa.kinds).length,15+7);
 // every kind has its place in a game
 const code=['terrain-system/RhineProps.js','terrain-system/LivingWorld.js','remagen-mission.html','okinawa/props.js','okinawa/island-detail.js','torpedo-carrier.html'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 for(const p of Object.values(packs))for(const k of [...Object.keys(p.kinds),...Object.keys(p.marks)])assert(code.includes("'"+k+"'"),k+' is placed somewhere');

 // a slope of 1 in 5: 90 vans in a row, seen while flying along
 const parent=new THREE.Group(),ground=(x,z)=>40+x*.2,F=new Props.Field(THREE,parent,packs.rhine,{near:100,far:600,ground,cap:16,farCap:40});
 for(let i=0;i<90;i++)F.add('zivil_traktor',{x:i*20,z:0,rot:Math.PI/2,lean:true});assert.equal(F.add('no such thing',{x:0,z:0}),null);F.prepare();const made=Object.keys(F.meshes).length;
 const m=new THREE.Matrix4(),up=new THREE.Vector3();
 for(const x of [0,400,410,1700]){F.update(x,ground(x)+30,0);const seen=new Set();let near=0;
  for(const mesh of Object.values(F.meshes))for(let i=0;mesh.visible&&i<mesh.count;i++){mesh.getMatrixAt(i,m);const e=m.elements,key=Math.round(e[12]);assert(!seen.has(key),'drawn once');seen.add(key);if(/near$/.test(mesh.name)){near++;assert(Math.abs(e[12]-x)<=100);}
   assert(Math.abs(e[13]-ground(e[12]))<.05,'on the ground');up.set(e[4],e[5],e[6]).normalize();assert(Math.abs(Math.atan2(-up.x,up.y)-Math.atan(.2))<.02,'leans with the slope '+up.toArray());}
  assert(near>4&&seen.size<=56,'near '+near+' all '+seen.size);}
 F.update(400,5000,0,1,true);assert.equal(F.report().draws,0,'nothing from five kilometres up');assert.equal(Object.keys(F.meshes).length,made,'no mesh is made in flight');

 F.far=300;const shown=()=>{F.update(400,ground(400)+30,0);return F.report().drawn;},all=shown();assert.equal(F.hide(400,0,{r:45,why:'target'}),5);assert.equal(F.hide(500,0,{halfX:31,halfZ:5,why:'meadow'}),3);
 assert.equal(shown(),all-8,'targets and meadows are clear');F.show('target');assert.equal(shown(),all-3,'the target gave its place back, the meadow stays clear');

 const M=new Props.Marks(THREE,parent,packs.rhine,{ground,cap:10,lift:.1});for(let i=0;i<3;i++)M.add('krater_gross_flach',{x:i*30,z:0,keep:true});
 for(let i=0;i<40;i++)M.add('krater_gross_flach',{x:i*9,z:80,rot:i});assert.equal(M.report().krater_gross_flach,10,'the number of craters is bounded');
 const p=M.list.krater_gross_flach.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++)assert(Math.abs(p.getY(i)-ground(p.getX(i))-.1)<1e-3,'every corner lies on the ground');
 M.clear();assert.equal(M.report().krater_gross_flach,3,'the old scars stay');assert.deepEqual(M.list.krater_gross_flach.items.map(i=>i.x),[0,30,60]);
 console.log('Props: packs reproducible, '+Object.values(packs).map(p=>Object.keys(p.kinds).length).join(' + ')+' models placed, drawn once and on the ground; craters bounded.');
})().catch(e=>{console.error(e);process.exit(1);});

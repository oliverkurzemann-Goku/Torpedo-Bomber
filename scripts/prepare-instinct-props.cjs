/* Build 332: packs Instinct's vehicles and props (assets/props/source/<region>/, unmodified deliveries, not in the app)
 * into one GLB per region: assets/props/props-rhine.glb and props-okinawa.glb. Every delivery carries its own copy of the
 * region's 2048 atlas; the pack keeps it once. Positions, normals, texture coordinates and indices are copied unchanged.
 * Nodes: <name>_Near and <name>_Far, without the region prefix (rhein_, oki_). Two runs give the same bytes.
 * The landscape package (source/landscape/) goes into the same files: the region's plants with their own atlas (grass and
 * palm fronds double-sided, as delivered) and the four flat ground marks as Mark_<name> (the game drapes them itself, so only
 * their picture and size count). Identical vertices are merged. The two crater inserts need a hole in the terrain: left out.
 * Usage: node scripts/prepare-instinct-props.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=path.join(path.resolve(__dirname,'..'),'assets/props'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function read(file){
 const b=fs.readFileSync(file);if(b.toString('latin1',0,4)!=='glTF')throw Error(file+' is not a GLB');
 const length=b.readUInt32LE(12);return {json:JSON.parse(b.toString('utf8',20,20+length)),bin:b.subarray(28+length,28+length+b.readUInt32LE(20+length)),hash:sha(b)};
}
for(const [region,prefix] of [['rhine','rhein_'],['okinawa','oki_']]){
 const dir=path.join(base,'source',region),files=fs.readdirSync(dir).filter(f=>f.endsWith('.glb')).sort();
 const chunks=[],views=[],accessors=[],meshes=[],nodes=[],sources={};let offset=0,atlas=null;
 const push=bytes=>{const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}const at=offset;chunks.push(bytes);offset+=bytes.length;return at;};
 for(const file of files){
  if(!file.startsWith(prefix))throw Error(file+' does not start with '+prefix);
  const {json,bin,hash}=read(path.join(dir,file)),name=file.slice(prefix.length,-4);sources[file]=hash;
  if(json.materials.length!==1||json.images.length!==1)throw Error(name+': one material and one atlas expected');
  const v=json.bufferViews[json.images[0].bufferView],image=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),key=sha(image);
  if(!atlas)atlas={key,image:Buffer.from(image),mimeType:json.images[0].mimeType,sampler:json.samplers?.[0]||{}};
  if(atlas.key!==key)throw Error(name+': a second atlas in '+region);
  for(const level of ['Near','Far']){
   const node=json.nodes.find(n=>n.name===level);if(!node)throw Error(name+': node '+level+' missing');
   if(node.matrix||node.translation||node.rotation||node.scale)throw Error(name+': '+level+' carries a transform');
   const mesh=json.meshes[node.mesh];if(mesh.primitives.length!==1)throw Error(name+': '+level+' must be one primitive');
   const p=mesh.primitives[0],copy=(i,target)=>{
    const a=json.accessors[i],v=json.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3}[a.type]*({5126:4,5125:4,5123:2}[a.componentType]);
    if(v.byteStride&&v.byteStride!==size)throw Error(name+': interleaved data');
    const start=(v.byteOffset||0)+(a.byteOffset||0),bytes=bin.subarray(start,start+a.count*size);
    views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target});
    const {bufferView,byteOffset,...rest}=a;accessors.push({bufferView:views.length-1,...rest});return accessors.length-1;};
   const attributes={};for(const k of ['POSITION','NORMAL','TEXCOORD_0'])attributes[k]=copy(p.attributes[k],34962);
   meshes.push({name:name+'_'+level,primitives:[{attributes,indices:copy(p.indices,34963),material:0,mode:4}]});nodes.push({name:name+'_'+level,mesh:meshes.length-1});
  }
 }
 // Landscape: plants and ground marks
 const materials=[{name:region+'_props',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.95}}],pictures=[atlas],samplers=[atlas.sampler];
 const land=path.join(base,'source/landscape'),own=region==='rhine'?'rhein-':'okinawa-',plants={};
 for(const file of fs.readdirSync(land).filter(f=>f.endsWith('.glb')&&(f.startsWith(own)||f.startsWith('gemeinsam-')&&!/-einsatz/.test(f))).sort()){
  const {json,bin,hash}=read(path.join(land,file)),mark=file.startsWith('gemeinsam-'),name=file.slice(mark?10:own.length,-4).replace(/-/g,'_');sources['../landscape/'+file]=hash;
  const source=json.materials[0],v=json.bufferViews[json.images[0].bufferView],image=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),key=sha(image)+(source.doubleSided?' two-sided':'');
  if(plants[key]===undefined){
   let picture=pictures.findIndex(p=>p.key===sha(image));
   if(picture<0){picture=pictures.length;pictures.push({key:sha(image),image:Buffer.from(image),mimeType:json.images[0].mimeType});samplers.push(json.samplers?.[0]||{});}
   plants[key]=materials.length;materials.push({name:mark?'mark_'+name:region+'_plants'+(source.doubleSided?'_two_sided':''),pbrMetallicRoughness:{baseColorTexture:{index:picture},metallicFactor:0,roughnessFactor:.95},...(source.doubleSided?{doubleSided:true}:{}),...(mark?{alphaMode:'BLEND'}:{})});
  }
  for(const level of mark?['Far']:['Near','Far']){
   const node=json.nodes.find(n=>n.name.startsWith(level));if(!node)throw Error(name+': '+level+' missing');
   if(node.matrix||node.translation||node.rotation||node.scale)throw Error(name+': '+level+' carries a transform');
   const p=json.meshes[node.mesh].primitives[0],cols=['POSITION','NORMAL','TEXCOORD_0'].map(k=>{const a=json.accessors[p.attributes[k]],v=json.bufferViews[a.bufferView],n=k==='TEXCOORD_0'?2:3;
     if(a.componentType!==5126)throw Error(name+': floats expected');return {n,count:a.count,start:(v.byteOffset||0)+(a.byteOffset||0),stride:v.byteStride||n*4,out:[]};});
   const seen=new Map(),index=[];
   for(let i=0;i<cols[0].count;i++){
    const parts=cols.map(c=>bin.subarray(c.start+i*c.stride,c.start+i*c.stride+c.n*4)),id=Buffer.concat(parts).toString('latin1');
    if(!seen.has(id)){seen.set(id,seen.size);parts.forEach((b,j)=>cols[j].out.push(b));}index.push(seen.get(id));
   }
   if(p.indices!==undefined||seen.size>65535)throw Error(name+': plain triangles expected');
   const attributes={};['POSITION','NORMAL','TEXCOORD_0'].forEach((k,j)=>{const bytes=Buffer.concat(cols[j].out),a={type:j===2?'VEC2':'VEC3',componentType:5126,count:seen.size};
    if(!j){a.min=[1e9,1e9,1e9];a.max=[-1e9,-1e9,-1e9];for(let q=0;q<bytes.length;q+=4){const f=bytes.readFloatLE(q),c=q/4%3;a.min[c]=Math.min(a.min[c],f);a.max[c]=Math.max(a.max[c],f);}}
    views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target:34962});accessors.push({bufferView:views.length-1,...a});attributes[k]=accessors.length-1;});
   const bytes=Buffer.alloc(index.length*2);index.forEach((n,i)=>bytes.writeUInt16LE(n,i*2));views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target:34963});
   accessors.push({bufferView:views.length-1,type:'SCALAR',componentType:5123,count:index.length});
   const title=mark?'Mark_'+name:name+'_'+level;meshes.push({name:title,primitives:[{attributes,indices:accessors.length-1,material:plants[key],mode:4}]});nodes.push({name:title,mesh:meshes.length-1});
  }
 }
 const images=pictures.map(p=>{views.push({buffer:0,byteOffset:push(p.image),byteLength:p.image.length});return {mimeType:p.mimeType,bufferView:views.length-1};});
 const json={asset:{version:'2.0',generator:'scripts/prepare-instinct-props.cjs',extras:{author:'Built for Oliver Kurzemann by Instinct',sourceSha256:sources}},
  scene:0,scenes:[{nodes:nodes.map((n,i)=>i)}],nodes,meshes,materials,
  textures:images.map((im,i)=>({source:i,sampler:i})),samplers,images,accessors,bufferViews:views,buffers:[{byteLength:0}]};
 const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}json.buffers[0].byteLength=offset;
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF',0,'latin1');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+offset,8);head.writeUInt32LE(text.length,12);head.write('JSON',16,'latin1');
 mid.writeUInt32LE(offset,0);mid.write('BIN\0',4,'latin1');
 const glb=Buffer.concat([head,text,mid,...chunks]);fs.writeFileSync(path.join(base,'props-'+region+'.glb'),glb);
 console.log('props-'+region+'.glb',meshes.length,'meshes',glb.length,'bytes',sha(glb).slice(0,16));
}

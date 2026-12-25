/* Build 330: packs Instinct's houses (assets/buildings/source/instinct-houses/, unmodified deliveries, not in the app)
 * into one GLB per region: assets/buildings/houses-rhine.glb and houses-okinawa.glb. Every delivery carries its own copy
 * of the region's 2048 atlas; the pack keeps it once, so the game loads one file and one texture per region.
 * Vertex data is copied byte for byte. Nodes: <name>_Near and <name>_Far. More deliveries: drop the GLB into the source
 * folder (rhine_* or oki_*) and run this again. Two runs give the same bytes. Usage: node scripts/prepare-instinct-houses.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=path.join(root,'assets/buildings/source/instinct-houses'),out=path.join(root,'assets/buildings');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function read(file){
 const b=fs.readFileSync(file);if(b.toString('latin1',0,4)!=='glTF')throw Error(file+' is not a GLB');
 const length=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+length));
 return {json,bin:b.subarray(28+length,28+length+b.readUInt32LE(20+length)),hash:sha(b)};
}
for(const [region,prefix] of [['rhine','rhine_'],['okinawa','oki_']]){
 const files=fs.readdirSync(source).filter(f=>f.startsWith(prefix)&&f.endsWith('.glb')).sort(),chunks=[],views=[],accessors=[],meshes=[],nodes=[],sources={};
 let offset=0,atlas=null,material=null;
 const push=bytes=>{const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}const at=offset;chunks.push(bytes);offset+=bytes.length;return at;};
 const view=(json,bin,i)=>{const v=json.bufferViews[i];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
 for(const file of files){
  const {json,bin,hash}=read(path.join(source,file)),name=file.slice(0,-4);sources[file]=hash;
  if(json.materials.length!==1||json.images.length!==1)throw Error(name+': one material and one atlas expected');
  const image=view(json,bin,json.images[0].bufferView),key=sha(image);
  if(!atlas)atlas={image:Buffer.from(image),key,mimeType:json.images[0].mimeType,sampler:json.samplers[0]};
  else if(atlas.key!==key)throw Error(name+': its atlas differs from the other '+region+' houses');
  material??=json.materials[0];
  for(const level of ['Near','Far','Wreck']){
   const node=json.nodes.find(n=>n.name===level);if(!node){if(level==='Wreck')continue;throw Error(name+': node '+level+' missing');}
   if(node.matrix||node.translation||node.rotation||node.scale)throw Error(name+': '+level+' carries a transform');
   const mesh=json.meshes[node.mesh];if(mesh.primitives.length!==1)throw Error(name+': '+level+' must be one primitive');
   const map=new Map(),copy=(i,target)=>{if(map.has(i))return map.get(i);
    const a=json.accessors[i],v=json.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3}[a.type]*({5126:4,5125:4,5123:2}[a.componentType]);
    if(v.byteStride&&v.byteStride!==size)throw Error(name+': interleaved data');
    const start=(v.byteOffset||0)+(a.byteOffset||0),bytes=bin.subarray(start,start+a.count*size);
    views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target});
    const {bufferView,byteOffset,...rest}=a;accessors.push({bufferView:views.length-1,...rest});map.set(i,accessors.length-1);return accessors.length-1;};
   const p=mesh.primitives[0],attributes={};for(const k of ['POSITION','NORMAL','TEXCOORD_0'])attributes[k]=copy(p.attributes[k],34962);
   meshes.push({name:name+'_'+level,primitives:[{attributes,indices:copy(p.indices,34963),material:0,mode:4}]});
   nodes.push({name:name+'_'+level,mesh:meshes.length-1});
  }
 }
 views.push({buffer:0,byteOffset:push(atlas.image),byteLength:atlas.image.length});
 const json={asset:{version:'2.0',generator:'scripts/prepare-instinct-houses.cjs',extras:{author:'Built for Oliver Kurzemann by Instinct',sourceSha256:sources}},
  scene:0,scenes:[{nodes:nodes.map((n,i)=>i)}],nodes,meshes,materials:[{name:region+'_houses',pbrMetallicRoughness:material.pbrMetallicRoughness}],
  textures:[{source:0,sampler:0}],samplers:[atlas.sampler],images:[{mimeType:atlas.mimeType,bufferView:views.length-1}],accessors,bufferViews:views,buffers:[{byteLength:0}]};
 const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}json.buffers[0].byteLength=offset;
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF',0,'latin1');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+offset,8);head.writeUInt32LE(text.length,12);head.write('JSON',16,'latin1');
 mid.writeUInt32LE(offset,0);mid.write('BIN\0',4,'latin1');
 const glb=Buffer.concat([head,text,mid,...chunks]);fs.writeFileSync(path.join(out,'houses-'+region+'.glb'),glb);
 console.log('houses-'+region+'.glb',files.length,'houses',glb.length,'bytes',sha(glb).slice(0,16));
}

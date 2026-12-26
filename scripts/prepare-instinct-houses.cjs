/* Build 330/331: packs Instinct's houses (assets/buildings/source/instinct-houses/, unmodified deliveries, not in the app)
 * into one GLB per region: assets/buildings/houses-rhine.glb and houses-okinawa.glb. Every delivery carries its own copy
 * of one of the region's 2048 atlases (up to three); the pack keeps each once, as one material <region>_houses_<n>.
 * Positions and normals are copied unchanged. Texture coordinates too, except for the faces named in REPAIR: in five
 * deliveries some triangles (a chimney, a church dome, rubble) run across the edges of the atlas fields and would show
 * slices of windows and doors; those are folded into the one field that is meant. Nodes: <name>_Near, _Far, _Wreck.
 * More deliveries: drop the GLB into the source folder (rhine_* or oki_*) and run this again. Two runs give the same
 * bytes. Usage: node scripts/prepare-instinct-houses.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=path.join(root,'assets/buildings/source/instinct-houses'),out=path.join(root,'assets/buildings');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// atlas field [column,row from the top] for triangles that straddle fields: brick, or slate for the chapel's onion dome
const REPAIR={rhine_fabrik:[1,1],rhine_bahnhof:[1,1],rhine_ruine_a:[1,1],rhine_ruine_b:[1,1],rhine_kirche_b:[0,1]};
function floats(json,bin,i){const a=json.accessors[i],v=json.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0),n={SCALAR:1,VEC2:2,VEC3:3}[a.type];
 return Array.from({length:a.count*n},(_,k)=>a.componentType===5126?bin.readFloatLE(o+k*4):a.componentType===5125?bin.readUInt32LE(o+k*4):bin.readUInt16LE(o+k*2));}
// Returns null when nothing has to be touched, else {repaired, attributes, index}: folded triangles get vertices of their own.
function repair(name,json,bin,p){
 const uv=floats(json,bin,p.attributes.TEXCOORD_0),index=floats(json,bin,p.indices),pos=floats(json,bin,p.attributes.POSITION),nor=floats(json,bin,p.attributes.NORMAL);
 let repaired=0;
 for(let t=0;t<index.length;t+=3){
  const c=[0,1,2].map(k=>[uv[index[t+k]*2]*4,uv[index[t+k]*2+1]*4]),lo=[0,1].map(a=>Math.min(...c.map(q=>q[a]))),hi=[0,1].map(a=>Math.max(...c.map(q=>q[a])));
  if([0,1].every(a=>Math.floor(lo[a]+1e-4)>=Math.ceil(hi[a]-1e-4)-1&&lo[a]>-1e-4&&hi[a]<4.0001))continue;
  const cell=REPAIR[name];if(!cell)throw Error(name+': a triangle straddles atlas fields and REPAIR names no field for it');
  repaired++;
  for(let k=0;k<3;k++){
   const v=index[t+k],at=pos.length/3;pos.push(...pos.slice(v*3,v*3+3));nor.push(...nor.slice(v*3,v*3+3));
   uv.push(...[0,1].map(a=>{const span=hi[a]-lo[a],scale=Math.min(1,.94/span),start=Math.min(.97-span*scale,Math.max(.03,lo[a]-Math.floor(lo[a])));return (cell[a]+start+(c[k][a]-lo[a])*scale)/4;}));index[t+k]=at;
  }
 }
 if(!repaired)return null;
 const used=new Map(),keep=[];for(let i=0;i<index.length;i++){const v=index[i];if(!used.has(v)){used.set(v,keep.length);keep.push(v);}index[i]=used.get(v);}
 const pick=(a,n)=>Float32Array.from(keep.flatMap(v=>a.slice(v*n,v*n+n)));
 return {repaired,index:Uint16Array.from(index),POSITION:pick(pos,3),NORMAL:pick(nor,3),TEXCOORD_0:pick(uv,2)};
}
function read(file){
 const b=fs.readFileSync(file);if(b.toString('latin1',0,4)!=='glTF')throw Error(file+' is not a GLB');
 const length=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+length));
 return {json,bin:b.subarray(28+length,28+length+b.readUInt32LE(20+length)),hash:sha(b)};
}
for(const [region,prefix] of [['rhine','rhine_'],['okinawa','oki_']]){
 const files=fs.readdirSync(source).filter(f=>f.startsWith(prefix)&&f.endsWith('.glb')).sort(),chunks=[],views=[],accessors=[],meshes=[],nodes=[],sources={};
 let offset=0;const atlases=[],folded={};
 const push=bytes=>{const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}const at=offset;chunks.push(bytes);offset+=bytes.length;return at;};
 const view=(json,bin,i)=>{const v=json.bufferViews[i];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
 for(const file of files){
  const {json,bin,hash}=read(path.join(source,file)),name=file.slice(0,-4);sources[file]=hash;
  if(json.materials.length!==1||json.images.length!==1)throw Error(name+': one material and one atlas expected');
  const image=view(json,bin,json.images[0].bufferView),key=sha(image);
  let atlas=atlases.findIndex(a=>a.key===key);
  if(atlas<0){atlases.push({image:Buffer.from(image),key,mimeType:json.images[0].mimeType,sampler:json.samplers[0],pbr:json.materials[0].pbrMetallicRoughness});atlas=atlases.length-1;}
  if(atlases.length>3)throw Error(name+': a fourth atlas in '+region);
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
   const p=mesh.primitives[0],attributes={},fixed=repair(name,json,bin,p);
   if(fixed){
    folded[name+'_'+level]=fixed.repaired;
    const add=(array,type,componentType,target,extra)=>{views.push({buffer:0,byteOffset:push(Buffer.from(array.buffer,array.byteOffset,array.byteLength)),byteLength:array.byteLength,target});
     accessors.push({bufferView:views.length-1,componentType,count:array.length/{SCALAR:1,VEC2:2,VEC3:3}[type],type,...extra});return accessors.length-1;};
    const box=json.accessors[p.attributes.POSITION];
    for(const k of ['POSITION','NORMAL','TEXCOORD_0'])attributes[k]=add(fixed[k],k==='TEXCOORD_0'?'VEC2':'VEC3',5126,34962,k==='POSITION'?{min:box.min,max:box.max}:{});
    meshes.push({name:name+'_'+level,primitives:[{attributes,indices:add(fixed.index,'SCALAR',5123,34963),material:atlas,mode:4}]});nodes.push({name:name+'_'+level,mesh:meshes.length-1});continue;
   }
   for(const k of ['POSITION','NORMAL','TEXCOORD_0'])attributes[k]=copy(p.attributes[k],34962);
   meshes.push({name:name+'_'+level,primitives:[{attributes,indices:copy(p.indices,34963),material:atlas,mode:4}]});
   nodes.push({name:name+'_'+level,mesh:meshes.length-1});
  }
 }
 const images=atlases.map(a=>{views.push({buffer:0,byteOffset:push(a.image),byteLength:a.image.length});return {mimeType:a.mimeType,bufferView:views.length-1};});
 const json={asset:{version:'2.0',generator:'scripts/prepare-instinct-houses.cjs',extras:{author:'Built for Oliver Kurzemann by Instinct',sourceSha256:sources}},
  scene:0,scenes:[{nodes:nodes.map((n,i)=>i)}],nodes,meshes,materials:atlases.map((a,i)=>({name:region+'_houses_'+(i+1),pbrMetallicRoughness:{...a.pbr,baseColorTexture:{index:i}}})),
  textures:atlases.map((a,i)=>({source:i,sampler:i})),samplers:atlases.map(a=>a.sampler),images,accessors,bufferViews:views,buffers:[{byteLength:0}]};
 const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}json.buffers[0].byteLength=offset;
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF',0,'latin1');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+offset,8);head.writeUInt32LE(text.length,12);head.write('JSON',16,'latin1');
 mid.writeUInt32LE(offset,0);mid.write('BIN\0',4,'latin1');
 const glb=Buffer.concat([head,text,mid,...chunks]);fs.writeFileSync(path.join(out,'houses-'+region+'.glb'),glb);
 console.log('houses-'+region+'.glb',files.length,'houses',glb.length,'bytes',sha(glb).slice(0,16),atlases.length+' atlases','folded',JSON.stringify(folded));
}

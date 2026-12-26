/* Build 335: packs Instinct's deck equipment (assets/ships/source/deck-equipment/, 20 unmodified deliveries, not in the app) into
 * assets/ships/deck-equipment.glb. Every delivery carries its own copy of the same 256 px texture; the pack keeps it once.
 * Nodes: <name> is the delivered form with identical vertices merged, <name>_Far a simplified one (meshoptimizer) for the distance.
 * Two runs give the same bytes. Usage: node scripts/prepare-deck-equipment.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{writeGlb}=require('./deck-glb.cjs');
const ships=path.join(path.resolve(__dirname,'..'),'assets/ships'),dir=path.join(ships,'source/deck-equipment'),TARGET=path.join(ships,'deck-equipment.glb');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),FAR={ratio:.16,error:.03};   // share of the triangles, error as a share of the size
function read(file){
 const b=fs.readFileSync(file),length=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+length)),bin=b.subarray(28+length,28+length+b.readUInt32LE(20+length));
 if(b.toString('latin1',0,4)!=='glTF'||json.meshes.length!==1||json.nodes.length!==1||json.images.length!==1||json.materials.length!==1)throw Error(file+': one node, mesh, material and picture expected');
 const n=json.nodes[0];if(n.matrix||n.translation||n.rotation||n.scale)throw Error(file+' carries a transform');
 const v=json.bufferViews[json.images[0].bufferView],p=json.meshes[0].primitives[0];if(p.indices!==undefined)throw Error(file+': plain triangles expected');
 const column=(k,size)=>{const a=json.accessors[p.attributes[k]],w=json.bufferViews[a.bufferView],step={5126:4,5121:1,5123:2}[a.componentType],parts={VEC2:2,VEC3:3,VEC4:4}[a.type],stride=w.byteStride||step*parts,at=(w.byteOffset||0)+(a.byteOffset||0),out=new Float32Array(a.count*size);
  for(let i=0;i<a.count;i++)for(let c=0;c<size;c++){const o=at+i*stride+c*step;out[i*size+c]=step===4?bin.readFloatLE(o):step===2?bin.readUInt16LE(o)/65535:bin[o]/255;}return out;};
 return {hash:sha(b),image:Buffer.from(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)),mimeType:json.images[0].mimeType,sampler:json.samplers?.[0]||{},data:{POSITION:column('POSITION',3),NORMAL:column('NORMAL',3),TEXCOORD_0:column('TEXCOORD_0',2),COLOR_0:column('COLOR_0',3)}};
}
const SIZE={POSITION:3,NORMAL:3,TEXCOORD_0:2,COLOR_0:3},KEYS=Object.keys(SIZE);
function weld(data){
 const seen=new Map(),index=[],keep=[],count=data.POSITION.length/3;
 for(let i=0;i<count;i++){const id=KEYS.map(k=>[...data[k].subarray(i*SIZE[k],(i+1)*SIZE[k])].join()).join('|');if(!seen.has(id)){seen.set(id,keep.length);keep.push(i);}index.push(seen.get(id));}
 return {index:new Uint32Array(index),data:pick(data,keep)};
}
function pick(data,keep){const out={};for(const k of KEYS){const s=SIZE[k];out[k]=new Float32Array(keep.length*s);keep.forEach((i,j)=>out[k].set(data[k].subarray(i*s,(i+1)*s),j*s));}return out;}
async function pack(){
 const {MeshoptSimplifier}=await import('meshoptimizer');await MeshoptSimplifier.ready;
 const meshes=[],sources={};let picture=null;
 const mesh=(name,{index,data})=>meshes.push({name,index,data});
 for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.glb')).sort()){
  const name=file.slice(0,-4).replace(/-/g,'_'),source=read(path.join(dir,file));sources[file]=source.hash;
  if(!picture)picture=source;if(!picture.image.equals(source.image))throw Error(name+' has a different picture');
  const full=weld(source.data);mesh(name,full);
  // Colour and normal steer the simplifier: a stripe or an edge survives, a rivet does not.
  const n=full.data.POSITION.length/3,extra=new Float32Array(n*6);for(let i=0;i<n;i++){extra.set(full.data.NORMAL.subarray(i*3,i*3+3),i*6);extra.set(full.data.COLOR_0.subarray(i*3,i*3+3),i*6+3);}
  const target=Math.max(36,Math.floor(full.index.length*FAR.ratio/3)*3);
  let [index]=MeshoptSimplifier.simplifyWithAttributes(full.index,full.data.POSITION,3,extra,6,[.15,.15,.15,.6,.6,.6],null,target,FAR.error,['Prune']);
  if(index.length>target*1.6)[index]=MeshoptSimplifier.simplifySloppy(full.index,full.data.POSITION,3,null,target,.08);
  const used=[...new Set(index)],at=new Map(used.map((i,j)=>[i,j]));mesh(name+'_Far',{index:Uint32Array.from(index,i=>at.get(i)),data:pick(full.data,used)});
 }
 const bytes=writeGlb({generator:'scripts/prepare-deck-equipment.cjs',extras:{author:'Built for Oliver Kurzemann by Instinct',sourceSha256:sources},material:{name:'deck_equipment',roughness:.86},picture,meshes});
 return {bytes,report:meshes.map(m=>[m.name,m.index.length/3])};
}
module.exports={pack,TARGET,dir};
if(require.main===module)pack().then(({bytes,report})=>{fs.writeFileSync(TARGET,bytes);console.log(report.map(r=>r.join(' ')).join('\n'));console.log(bytes.length,'bytes',sha(bytes).slice(0,16));});

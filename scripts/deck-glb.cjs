/* Build 335: small GLB writer shared by prepare-deck-equipment.cjs and build-deck-aircraft.cjs: one material, one picture, many meshes.
 * Positions stay floats; normals are signed bytes, texture coordinates and colours unsigned (KHR_mesh_quantization), 24 instead of 44 bytes a vertex. */
'use strict';
const KINDS={
 POSITION:{size:3,pad:3,type:'VEC3',component:5126,write:a=>Buffer.from(Float32Array.from(a).buffer)},
 NORMAL:{size:3,type:'VEC3',component:5120,write:a=>{const b=Buffer.alloc(a.length/3*4);for(let i=0;i<a.length;i+=3){const l=Math.hypot(a[i],a[i+1],a[i+2]);for(let c=0;c<3;c++)b.writeInt8(l?Math.round(a[i+c]/l*127):c===1?127:0,i/3*4+c);}return b;}},
 TEXCOORD_0:{size:2,type:'VEC2',component:5123,write:a=>{const b=Buffer.alloc(a.length*2);for(let i=0;i<a.length;i++)b.writeUInt16LE(Math.max(0,Math.min(65535,Math.round(a[i]*65535))),i*2);return b;}},
 COLOR_0:{size:3,type:'VEC3',component:5123,write:a=>{const b=Buffer.alloc(a.length/3*8);for(let i=0;i<a.length;i++)b.writeUInt16LE(Math.max(0,Math.min(65535,Math.round(a[i]*65535))),Math.floor(i/3)*8+i%3*2);return b;}}
};
const STRIDE={NORMAL:4,COLOR_0:8};
function writeGlb({generator,extras,material,picture,meshes:list}){
 const chunks=[],views=[],accessors=[],meshes=[],nodes=[];let offset=0;
 const push=bytes=>{const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}const at=offset;chunks.push(bytes);offset+=bytes.length;return at;};
 for(const {name,index,data,extras:own} of list){
  const n=data.POSITION.length/3,attributes={};if(n>65535)throw Error(name+' is too large');
  for(const [k,K] of Object.entries(KINDS)){
   if(!data[k])continue;const bytes=K.write(data[k]);views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target:34962,...(STRIDE[k]?{byteStride:STRIDE[k]}:{})});
   const a={bufferView:views.length-1,componentType:K.component,type:K.type,count:n,...(K.component===5126?{}:{normalized:true})};
   if(k==='POSITION'){a.min=[1e9,1e9,1e9];a.max=[-1e9,-1e9,-1e9];Float32Array.from(data[k]).forEach((f,i)=>{a.min[i%3]=Math.min(a.min[i%3],f);a.max[i%3]=Math.max(a.max[i%3],f);});}
   accessors.push(a);attributes[k]=accessors.length-1;
  }
  const bytes=Buffer.from(Uint16Array.from(index).buffer);views.push({buffer:0,byteOffset:push(bytes),byteLength:bytes.length,target:34963});
  accessors.push({bufferView:views.length-1,componentType:5123,type:'SCALAR',count:index.length});
  meshes.push({name,primitives:[{attributes,indices:accessors.length-1,material:0,mode:4}]});nodes.push({name,mesh:meshes.length-1,...(own?{extras:own}:{})});
 }
 views.push({buffer:0,byteOffset:push(picture.image),byteLength:picture.image.length});
 const json={asset:{version:'2.0',generator,extras},extensionsUsed:['KHR_mesh_quantization'],extensionsRequired:['KHR_mesh_quantization'],scene:0,scenes:[{nodes:nodes.map((n,i)=>i)}],nodes,meshes,
  materials:[{name:material.name,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:material.roughness}}],textures:[{source:0,sampler:0}],samplers:[picture.sampler||{magFilter:9729,minFilter:9987}],images:[{mimeType:picture.mimeType,bufferView:views.length-1}],accessors,bufferViews:views,buffers:[{byteLength:0}]};
 const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}json.buffers[0].byteLength=offset;
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF',0,'latin1');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+offset,8);head.writeUInt32LE(text.length,12);head.write('JSON',16,'latin1');
 mid.writeUInt32LE(offset,0);mid.write('BIN\0',4,'latin1');return Buffer.concat([head,text,mid,...chunks]);
}
module.exports={writeGlb};

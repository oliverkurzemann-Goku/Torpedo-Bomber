/* Build 333: the delivered Enterprise (assets/ships/source/enterprise-cv6-v2/, never edited) -> assets/ships/enterprise-cv6-v2.glb.
 * Two corrections, everything else is copied byte for byte:
 *  1. Deck lettering: the big 6 and the small distance figures were painted the wrong way round (the marking texture runs
 *     mirrored across the ship). Turned: the after 6 reads from astern, the forward 6 from ahead, the distances towards the bow.
 *  2. Two bulkhead pieces at Z 77.2..77.8 cross the shaft of Elevator_1; the platform would sink through them. Removed.
 * Usage: node scripts/prepare-carrier-v2.cjs [output]   Two runs give the same bytes. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'..');
const SOURCE=path.join(root,'assets/ships/source/enterprise-cv6-v2/enterprise-cv6-v2.glb'),TARGET=path.join(root,'assets/ships/enterprise-cv6-v2.glb');

function readPng(buf){
 let at=8,width=0,height=0;const data=[];
 while(at<buf.length){const n=buf.readUInt32BE(at),type=buf.toString('latin1',at+4,at+8),body=buf.subarray(at+8,at+8+n);
  if(type==='IHDR'){width=body.readUInt32BE(0);height=body.readUInt32BE(4);if(body[8]!==8||body[9]!==6||body[12])throw Error('Expected an 8 bit RGBA PNG');}
  if(type==='IDAT')data.push(body);at+=12+n;}
 const raw=zlib.inflateSync(Buffer.concat(data)),row=width*4,px=Buffer.alloc(row*height);
 for(let y=0;y<height;y++){const filter=raw[y*(row+1)];
  for(let x=0;x<row;x++){const a=x>=4?px[y*row+x-4]:0,b=y?px[(y-1)*row+x]:0,c=x>=4&&y?px[(y-1)*row+x-4]:0;let p=0;
   if(filter===1)p=a;else if(filter===2)p=b;else if(filter===3)p=(a+b)>>1;
   else if(filter===4){const e=a+b-c,pa=Math.abs(e-a),pb=Math.abs(e-b),pc=Math.abs(e-c);p=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
   px[y*row+x]=raw[y*(row+1)+1+x]+p;}}
 return {width,height,px};
}
const CRC=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function writePng({width,height,px}){
 const row=width*4,raw=Buffer.alloc((row+1)*height);
 for(let y=0;y<height;y++){raw[y*(row+1)]=2;for(let x=0;x<row;x++)raw[y*(row+1)+1+x]=px[y*row+x]-(y?px[(y-1)*row+x]:0);}
 const chunk=(type,body)=>{const b=Buffer.concat([Buffer.from(type,'latin1'),body]);let c=0xffffffff;for(const v of b)c=CRC[(c^v)&255]^(c>>>8);
  const out=Buffer.alloc(b.length+8);out.writeUInt32BE(body.length,0);b.copy(out,4);out.writeUInt32BE((c^0xffffffff)>>>0,b.length+4);return out;};
 const head=Buffer.alloc(13);head.writeUInt32BE(width,0);head.writeUInt32BE(height,4);head[8]=8;head[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
// x0, x1, y0, y1 in the texture. x runs from the stern to the bow, y from starboard to port.
const SIXES=[[82,137,222,289],[1874,1929,222,289]],FIGURES=[[526,534],[821,829],[1364,1372],[1657,1665]];   // stern, bow; 20, 30, 40, 50
function turnFigures({width,px}){
 const before=Buffer.from(px);
 const across=(x0,x1,y0,y1)=>{for(let y=y0;y<y1;y++)before.copy(px,((y0+y1-1-y)*width+x0)*4,(y*width+x0)*4,(y*width+x1)*4);};
 const along=(x0,x1,y0,y1,to=y0)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)before.copy(px,((y-y0+to)*width+x0+x1-1-x)*4,(y*width+x)*4,(y*width+x+1)*4);};
 along(...SIXES[0]);            // read by a pilot coming in from astern
 across(...SIXES[1]);           // read from ahead
 // The small figures all read towards the bow. On the port side the two digits also change places (20, not 02).
 for(const [x0,x1] of FIGURES){across(x0,x1,39,48);across(x0,x1,56,65);along(x0-1,x1,449,458,464);along(x0-1,x1,464,473,449);}
}
function prepare(bytes){
 const n=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+n)),bin=Buffer.from(bytes.subarray(28+n));
 const views=json.bufferViews.map(v=>bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
 const marks=json.images.find(i=>i.name==='marks.png');
 const image=readPng(views[marks.bufferView]);turnFigures(image);views[marks.bufferView]=writePng(image);
 // elevator shaft 1
 const primitive=json.meshes[json.nodes.find(o=>o.name==='Steel').mesh].primitives[0],P=json.accessors[primitive.attributes.POSITION],I=json.accessors[primitive.indices];
 if(P.componentType!==5126||![5123,5125].includes(I.componentType))throw Error('Unexpected vertex layout');
 const pos=(i,k)=>views[P.bufferView].readFloatLE((P.byteOffset||0)+i*(json.bufferViews[P.bufferView].byteStride||12)+k*4),size=I.componentType===5125?4:2;
 const list=views[I.bufferView],base=I.byteOffset||0,index=i=>size===4?list.readUInt32LE(base+i*4):list.readUInt16LE(base+i*2);
 const kept=[];let removed=0;
 for(let i=0;i<I.count;i+=3){const t=[index(i),index(i+1),index(i+2)];
  const inside=t.every(v=>Math.abs(pos(v,0))>3.1&&Math.abs(pos(v,0))<9.6&&pos(v,1)>9.6&&pos(v,1)<16&&pos(v,2)>77.15&&pos(v,2)<77.85);
  if(inside)removed++;else kept.push(...t);}
 kept.forEach((v,i)=>size===4?list.writeUInt32LE(v,base+i*4):list.writeUInt16LE(v,base+i*2));I.count=kept.length;
 json.asset.extras={...json.asset.extras,preparedBy:'scripts/prepare-carrier-v2.cjs',sourceSha256:require('node:crypto').createHash('sha256').update(bytes).digest('hex')};
 let at=0;const parts=[];views.forEach((v,i)=>{json.bufferViews[i].byteOffset=at;json.bufferViews[i].byteLength=v.length;const pad=(4-v.length%4)%4;parts.push(v,Buffer.alloc(pad));at+=v.length+pad;});
 json.buffers[0].byteLength=at;
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
 const out=Buffer.alloc(20);out.write('glTF',0,'latin1');out.writeUInt32LE(2,4);out.writeUInt32LE(28+text.length+at,8);out.writeUInt32LE(text.length,12);out.write('JSON',16,'latin1');
 const head=Buffer.alloc(8);head.writeUInt32LE(at,0);head.write('BIN\0',4,'latin1');
 return {bytes:Buffer.concat([out,text,head,...parts]),removed};
}
module.exports={prepare,readPng,SOURCE,TARGET,SIXES};
if(require.main===module){const r=prepare(fs.readFileSync(SOURCE)),to=process.argv[2]||TARGET;fs.writeFileSync(to,r.bytes);console.log(path.relative(root,to),r.bytes.length,'bytes, bulkhead triangles removed:',r.removed);}

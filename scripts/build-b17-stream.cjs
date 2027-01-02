/* Build 339: the B-17 as a light body for the bomber stream (up to 54 at once), made from the game's own flying model
 * (assets/aircraft/b17-helijah.glb, helijah, CC BY 4.0, see ASSET-CREDITS.md). Gear up, turning propellers as thin discs, paint as
 * vertex colours (no texture). Two forms: near 3 000, far 420 triangles -> assets/aircraft/b17-stream.bin (Int16 positions, Int8 normals,
 * Uint8 colours; layout in `read` of bomber-stream.js). The same bytes every time. Usage: node scripts/build-b17-stream.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),SOURCE=path.join(root,'assets/aircraft/b17-helijah.glb'),TARGET=path.join(root,'assets/aircraft/b17-stream.bin'),SIZE=512;
function three(){
 if(global.THREE?.GLTFLoader)return global.THREE;
 global.THREE=require('three');global.self=global;global.window=global;
 class ImageStub{constructor(){this.l={};this.width=this.height=1;}addEventListener(t,f){this.l[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.l.load?.());}}
 global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));return global.THREE;
}
async function pack(){
 const THREE=three(),{MeshoptSimplifier:M}=await import('meshoptimizer');await M.ready;
 const bytes=fs.readFileSync(SOURCE),n=bytes.readUInt32LE(12),json=JSON.parse(bytes.toString('utf8',20,20+n)),bin=bytes.subarray(28+n);
 const images=(json.images||[]).map(i=>{const v=json.bufferViews[i.bufferView];return execFileSync('ffmpeg',['-v','error','-i','pipe:0','-vf',`scale=${SIZE}:${SIZE}:flags=area`,'-f','rawvideo','-pix_fmt','rgba','pipe:1'],{input:bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),maxBuffer:1<<28});});
 const {scene}=await new Promise((y,f)=>new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'',y,f));
 scene.updateMatrixWorld(true);
 const P=[],N=[],C=[],hubs=[];
 const read=(a,i,c)=>{const k=a.normalized?{Int16Array:32767,Int8Array:127,Uint16Array:65535,Uint8Array:255}[a.array.constructor.name]||1:1;return [a.getX(i),a.getY(i),c>2?a.getZ(i):0].map(v=>v/k);};
 scene.traverse(o=>{
  if(!o.isMesh)return;let q=o,names='';while(q){names+=q.name+'/';q=q.parent;}names+=o.material.name;
  if(/prop/i.test(names)&&!/govern/i.test(names)){const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());if(s.x>2&&s.y>2)hubs.push([...b.getCenter(new THREE.Vector3()).toArray(),Math.max(s.x,s.y)/2]);return;}
  if(/gear|wheel|tyre|tire|strut/i.test(names))return;
  const m=json.materials.find(m=>m.name===o.material.name)||{},pb=m.pbrMetallicRoughness||{},tex=pb.baseColorTexture?images[json.textures[pb.baseColorTexture.index].source]:null,f=pb.baseColorFactor||[1,1,1,1],glass=/glass|glaz/i.test(m.name||'');
  const g=o.geometry,nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),count=g.index?g.index.count:g.attributes.position.count;
  for(let i=0;i<count;i++){const v=g.index?g.index.getX(i):i,p=new THREE.Vector3(...read(g.attributes.position,v,3)).applyMatrix4(o.matrixWorld),q=new THREE.Vector3(...read(g.attributes.normal,v,3)).applyMatrix3(nm).normalize();
   let c=f.slice(0,3).map(x=>255*Math.pow(x,1/2.2));if(tex&&g.attributes.uv){const [u,w]=read(g.attributes.uv,v,2),x=Math.floor((((u%1)+1)%1)*SIZE)%SIZE,y=Math.floor((((w%1)+1)%1)*SIZE)%SIZE,k=(y*SIZE+x)*4;c=[0,1,2].map(j=>tex[k+j]*f[j]);}
   // at this size the red paint would smear along the wing: bare metal from the brightness of the paint, red only on tips and tail
   {const l=Math.min(200,.3*c[0]+.59*c[1]+.11*c[2]);c=Math.abs(p.x)>14.3||p.y>3.6&&p.z<-8?[150,44,38]:[l*.98,l,l*1.01];}if(glass)c=[46,58,66];P.push(p.x,p.y,p.z);N.push(q.x,q.y,q.z);C.push(...c);}
 });
 // weld by place: smooth skin, mean paint
 const seen=new Map(),idx=[],p2=[],n2=[],c2=[],k2=[];
 for(let i=0;i<P.length;i+=3){const id=[P[i],P[i+1],P[i+2]].map(v=>Math.round(v*200)).join();let j=seen.get(id);
  if(j===undefined){seen.set(id,j=p2.length/3);p2.push(P[i],P[i+1],P[i+2]);n2.push(0,0,0);c2.push(0,0,0);k2.push(0);}
  for(let a=0;a<3;a++){n2[j*3+a]+=N[i+a];c2[j*3+a]+=C[i+a];}k2[j]++;idx.push(j);}
 for(let j=0;j<k2.length;j++){const l=Math.hypot(n2[j*3],n2[j*3+1],n2[j*3+2])||1;for(let a=0;a<3;a++){n2[j*3+a]/=l;c2[j*3+a]/=k2[j];}}
 const pos=new Float32Array(p2),index=new Uint32Array(idx),attr=new Float32Array(k2.length*6);for(let j=0;j<k2.length;j++)for(let a=0;a<3;a++){attr[j*6+a]=n2[j*3+a];attr[j*6+3+a]=c2[j*3+a]/255;}
 const forms=[];
 for(const target of [3000,420]){
  let out=index;for(const e of [.01,.03,.08,.2])if(out.length/3>target)out=M.simplifyWithAttributes(index,pos,3,attr,6,[.15,.15,.15,.25,.25,.25],null,target*3,e,['Prune'])[0];
  if(out.length/3>target*1.5)for(const e of [.02,.05,.1])if(out.length/3>target*1.5)out=M.simplify(index,pos,3,target*3,e,['Prune','Permissive'])[0];
  if(process.env.LOG)console.log(target,out.length/3);
  if(out.length/3>target*1.9)out=M.simplifySloppy(index,pos,3,null,target*3,.3)[0];
  const used=new Map(),v=[],ii=[];for(const i of out){if(!used.has(i)){used.set(i,used.size);v.push(i);}ii.push(used.get(i));}forms.push({v,ii});
 }
 // discs: one per engine, drawn by the game; stored as hub centre + radius
 const engines=hubs.sort((a,b)=>a[0]-b[0]).filter((h,i,l)=>!i||Math.hypot(h[0]-l[i-1][0],h[1]-l[i-1][1])>1);
 const head=Buffer.from(JSON.stringify({engines:engines.map(h=>h.map(v=>+v.toFixed(3))),scale:16/32767,forms:forms.map(f=>({vertices:f.v.length,indices:f.ii.length}))}).padEnd(512,' ')),parts=[head];
 for(const f of forms){const a=new Int16Array(f.v.length*3),b=new Int8Array(f.v.length*4),c=new Uint8Array(f.v.length*4);
  f.v.forEach((j,i)=>{for(let k=0;k<3;k++){a[i*3+k]=Math.round(pos[j*3+k]/16*32767);b[i*4+k]=Math.round(n2[j*3+k]*127);c[i*4+k]=Math.round(c2[j*3+k]);}c[i*4+3]=255;});
  const pad=x=>{const q=Buffer.from(x.buffer,x.byteOffset,x.byteLength);return Buffer.concat([q,Buffer.alloc((4-q.length%4)%4)]);};parts.push(pad(a),pad(b),pad(c),pad(new Uint16Array(f.ii)));}
 return {bytes:Buffer.concat(parts),engines,forms:forms.map(f=>[f.v.length,f.ii.length/3])};
}
module.exports={pack,TARGET};
if(require.main===module)pack().then(r=>{fs.writeFileSync(TARGET,r.bytes);console.log(r.forms,r.engines,r.bytes.length);});

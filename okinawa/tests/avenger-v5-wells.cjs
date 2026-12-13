/* Build 321: the shipped Avenger V5 is scripts/fix-avenger-v5-wells.cjs applied to the delivered file
 * (assets/aircraft/source/avenger-v5/). Checks: the script reproduces the shipped bytes; only the atlas image and the
 * NORMALs of the two fixed wing meshes differ from the delivered file; the flat-painted wheel-well patches with their
 * black lines are gone; the lower-skin normals around the wells now follow the intact skin (the delivered file is
 * 40+ degrees off there, which is what showed as pale outlines). */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'../..'),srcFile=path.join(root,'assets/aircraft/source/avenger-v5/avenger-v5.glb'),shipFile=path.join(root,'assets/aircraft/avenger-v5.glb');
const read=f=>{const b=fs.readFileSync(f),L=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+L)),bin=b.subarray(28+L);return {b,json,bin};};
const view=(g,i)=>{const v=g.json.bufferViews[i];return g.bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
(async()=>{
 const src=read(srcFile),ship=read(shipFile),sha=crypto.createHash('sha256').update(src.b).digest('hex');
 assert(sha.startsWith('33c471a1'),'delivered V5 kept unchanged');
 assert.equal(ship.json.asset.extras.sourceSha256,sha,'shipped file names its source');
 // 1. reproducible
 const tmp=path.join(os.tmpdir(),'avenger-v5-wells-'+process.pid+'.glb');
 try{execFileSync(process.execPath,[path.join(root,'scripts/fix-avenger-v5-wells.cjs'),srcFile,tmp],{stdio:'pipe'});assert(fs.readFileSync(tmp).equals(ship.b),'script reproduces the shipped file');}
 finally{fs.rmSync(tmp,{force:true});}
 // 2. only the atlas and the two wing NORMAL views change
 const wingNormal=new Set(['Wing_L_Fixed','Wing_R_Fixed'].map(n=>{const node=ship.json.nodes.find(x=>x.name===n);return ship.json.accessors[ship.json.meshes[node.mesh].primitives[0].attributes.NORMAL].bufferView;}));
 const image=ship.json.images[0].bufferView;let changed=[];
 assert.equal(ship.json.bufferViews.length,src.json.bufferViews.length);
 for(let i=0;i<src.json.bufferViews.length;i++)if(!view(src,i).equals(view(ship,i)))changed.push(i);
 assert(changed.every(i=>i===image||wingNormal.has(i))&&changed.includes(image)&&[...wingNormal].every(i=>changed.includes(i)),'only atlas and wing normals change: '+changed);
 for(const k of ['nodes','meshes','accessors','animations','materials'])assert.deepEqual(ship.json[k],src.json[k],k+' unchanged');
 // 3. atlas: no flat patch with black stair lines left
 const atlas=async g=>{const im=await loadImage(view(g,g.json.images[0].bufferView)),c=createCanvas(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,im.width,im.height).data;};
 // flat = pixels whose whole 5x5 neighbourhood is the one flat colour (no paint grain at all)
 const isF=(d,x,y)=>{const i=(y*2048+x)*4;return d[i]===206&&d[i+1]===211&&d[i+2]===207;};
 const count=(d,box)=>{let flat=0,dark=0;for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++){const i=(y*2048+x)*4;if(d[i]+d[i+1]+d[i+2]<180)dark++;
  let all=true;for(let dy=-2;dy<=2&&all;dy++)for(let dx=-2;dx<=2;dx++)if(!isF(d,x+dx,y+dy)){all=false;break;}if(all)flat++;}return {flat,dark};};
 const boxes=[[19,1215,196,1509],[512,1215,693,1509]],a0=await atlas(src),a1=await atlas(ship);
 for(const box of boxes){const before=count(a0,box),after=count(a1,box);
  assert(before.flat>40000&&before.dark>500,'delivered atlas has the patch '+JSON.stringify(before));
  const ref=count(a0,[100,1532,227,1659]);   // a clean stretch of the same wing underside, same size class
  assert(after.flat<before.flat*.25&&after.flat/((box[2]-box[0]+1)*(box[3]-box[1]+1))<3*ref.flat/(128*128)+.01&&after.dark===0,'patch repainted '+JSON.stringify({after,ref}));}
 // 4. normals around the wells follow the intact skin at the same chord station
 const skin=(g,name)=>{const node=g.json.nodes.find(n=>n.name===name),pr=g.json.meshes[node.mesh].primitives[0],acc=k=>g.json.accessors[pr.attributes[k]];
  const buf=k=>view(g,acc(k).bufferView),P=buf('POSITION'),N=buf('NORMAL'),out=[];
  for(let i=0;i<acc('POSITION').count;i++){const p=[0,1,2].map(k=>P.readFloatLE(i*12+k*4)),n=[0,1,2].map(k=>N.readFloatLE(i*12+k*4));if(p[1]<=-.2&&n[1]<=-.3)out.push({p,n,well:Math.abs(p[0])>=1&&Math.abs(p[0])<=3.45&&p[2]>=.25&&p[2]<=3.1});}return out;};
 const allPoints=(g,name)=>{const node=g.json.nodes.find(n=>n.name===name),a=g.json.accessors[g.json.meshes[node.mesh].primitives[0].attributes.POSITION],P=view(g,a.bufferView),out=[];
  for(let i=0;i<a.count;i++)out.push([0,1,2].map(k=>P.readFloatLE(i*12+k*4)));return out;};
 for(const name of ['Wing_L_Fixed','Wing_R_Fixed']){
  // reference: the outboard skin at the same distance behind the leading edge of its own spanwise slice
  const worst=g=>{const s=skin(g,name),all=allPoints(g,name),slices=new Map();
   for(const p of all){const ax=Math.abs(p[0]);if(ax<.8||ax>6.5)continue;const k=Math.floor(ax/.3);if(!slices.has(k)||p[2]>slices.get(k)[1])slices.set(k,[ax,p[2]]);}
   const q=[...slices.values()],mx=q.reduce((t,v)=>t+v[0],0)/q.length,mz=q.reduce((t,v)=>t+v[1],0)/q.length,b=q.reduce((t,v)=>t+(v[0]-mx)*(v[1]-mz),0)/q.reduce((t,v)=>t+(v[0]-mx)**2,0),a=mz-b*mx;
   for(const v of s)v.c=a+b*Math.abs(v.p[0])-v.p[2];const ref=s.filter(v=>!v.well&&Math.abs(v.p[0])>3.45&&Math.abs(v.p[0])<5.5);let w=0;
   // the leading-edge strip (first 15 cm) bends too fast for an outboard reference; it is checked in the render test
   for(const v of s.filter(v=>v.well&&v.c>.15)){let best=null,bd=1e9;for(const r of ref){const d=Math.abs(r.c-v.c)+.05*Math.abs(r.p[0]-v.p[0]);if(d<bd){bd=d;best=r;}}
    const c=v.n[0]*best.n[0]+v.n[1]*best.n[1]+v.n[2]*best.n[2],l=Math.hypot(...v.n)*Math.hypot(...best.n);w=Math.max(w,Math.acos(Math.max(-1,Math.min(1,c/l)))*180/Math.PI);}return w;};
  const before=worst(src),after=worst(ship);
  assert(before>40,name+' delivered file has bent normals around the well ('+before.toFixed(1)+' deg)');
  assert(after<20,name+' well normals follow the outboard skin (root profile is thicker than the outboard reference, so up to 20) ('+after.toFixed(1)+' deg)');
  console.log(name+': worst well normal vs outboard skin at the same chord '+before.toFixed(1)+' -> '+after.toFixed(1)+' deg');
 }
 console.log('Avenger V5 wheel wells: script reproduces the shipped file, only atlas + wing normals changed, patches repainted.');
})().catch(e=>{console.error(e);process.exitCode=1;});

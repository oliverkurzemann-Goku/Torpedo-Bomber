#!/usr/bin/env node
/* Build 321: cleans the main-wheel-well areas of the delivered Avenger V5 (ChatGPT; kept unchanged in
 * assets/aircraft/source/avenger-v5/) and writes the shipped assets/aircraft/avenger-v5.glb.
 * Two faults made pale outlines and streaks around the wells under both wings:
 *  1. Shading (the visible part): the lower-skin vertices around the old well cut-outs in Wing_L_Fixed/Wing_R_Fixed
 *     carry normals up to ~65 degrees off the skin around them. They take the normal of the intact skin instead
 *     (fixWellNormals, below).
 *  2. Paint: in the atlas each well is a rectangle painted in one flat colour (206/211/207, no paint grain) with
 *     black stair-step lines and pale arcs. It is refilled from a clean 128 px block of the same wing underside,
 *     mirror-tiled, shifted to the mean of the paint beside it; the two panel lines that cross it are carried
 *     through; the outer 5 px blend into the original.
 * Geometry, UVs, indices, nodes, clips and every other pixel stay as delivered: only the atlas image and the two
 * wing NORMAL views change (the views after the image move, re-aligned to 4 bytes). No random numbers: two runs
 * give the same bytes. Remaining: a few thin dark ticks at the wells are slits in the skin itself (geometry).
 * usage: node scripts/fix-avenger-v5-wells.cjs [input.glb] [output.glb] */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');
const input=process.argv[2]||path.join(root,'assets/aircraft/source/avenger-v5/avenger-v5.glb');
const output=process.argv[3]||path.join(root,'assets/aircraft/avenger-v5.glb');
const SOURCE_SHA='33c471a1';           // first characters of the delivered V5's SHA-256
const FLAT=[206,211,207];              // the flat colour ChatGPT painted over the wells
const MARGIN={top:12,side:4,bottom:4}; // the pale arcs sit just above the patches
const FEATHER=5;

function readGlb(buf){
 if(buf.toString('ascii',0,4)!=='glTF')throw Error('not a GLB');
 let off=12,json=null,bin=null;
 while(off<buf.length){const len=buf.readUInt32LE(off),type=buf.toString('ascii',off+4,off+8),data=buf.subarray(off+8,off+8+len);
  if(type.startsWith('JSON'))json=JSON.parse(data.toString('utf8'));else if(type.startsWith('BIN'))bin=data;off+=8+len;}
 return {json,bin};
}
function writeGlb(json,bin){
 const pad=(b,c)=>{const p=(4-b.length%4)%4;return p?Buffer.concat([b,Buffer.alloc(p,c)]):b;};
 const j=pad(Buffer.from(JSON.stringify(json),'utf8'),0x20),b=pad(bin,0);
 const head=Buffer.alloc(12);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(12+8+j.length+8+b.length,8);
 const ch=(t,d)=>{const h=Buffer.alloc(8);h.writeUInt32LE(d.length,0);h.write(t,4);return Buffer.concat([h,d]);};
 return Buffer.concat([head,ch('JSON',j),ch('BIN\0',b)]);
}

// The pale scallops the eye reads as wheel-well outlines are shading, not paint: in the V5's fixed wing meshes the
// lower-skin vertices around the old well cut-outs carry normals up to ~80 degrees off the surface around them
// (an unlit render shows nothing there, a flat grey material shows the full outline), and underneath them the
// skin still has small steps from the old cut-outs. Rebuilding the normals from those faces would show the steps,
// so each affected vertex takes the normal of the intact skin around it instead: inverse-distance weighted over
// the intact lower-skin vertices (normal matching their own faces) outside the well area within 1.4 m (2.2, 3.4 or 5 m where nothing is that close), a chordwise
// step counting five times a spanwise one: the skin normal changes fast along the chord (leading edge), slowly along
// the span, so the well area takes the normals of the skin outboard of it at the same chord station (measured back
// from the leading edge of each spanwise slice, the wing tapers). The skin then shades like
// the rest of the wing. Positions, UVs and indices stay untouched; only vertices more than 4 degrees off change.
const WINGS=['Wing_L_Fixed','Wing_R_Fixed'];
const WELL={absX:[1.0,3.45],z:[.25,3.1],maxY:-.2,minDeviation:4,radius:1.4,chordWeight:5};
// leading edge of a wing mesh as a straight line z = a + b*|x| through the foremost vertex of each 0.3 m spanwise
// slice (0.8-6.5 m out); returns p -> distance behind it
function leadingEdge(count,P){
 const slices=new Map();for(let i=0;i<count;i++){const p=P(i),ax=Math.abs(p[0]);if(ax<.8||ax>6.5)continue;const k=Math.floor(ax/.3);if(!slices.has(k)||p[2]>slices.get(k)[1])slices.set(k,[ax,p[2]]);}
 const pts=[...slices.values()],n=pts.length,mx=pts.reduce((s,q)=>s+q[0],0)/n,mz=pts.reduce((s,q)=>s+q[1],0)/n;
 const b=pts.reduce((s,q)=>s+(q[0]-mx)*(q[1]-mz),0)/pts.reduce((s,q)=>s+(q[0]-mx)**2,0),a=mz-b*mx;
 return p=>a+b*Math.abs(p[0])-p[2];
}
function fixWellNormals(json,bin,name){
 const node=json.nodes.find(n=>n.name===name);if(!node||node.mesh==null)throw Error('no mesh '+name);
 if(node.translation||node.rotation||node.scale||node.matrix)throw Error(name+' is expected in the model frame');
 const prim=json.meshes[node.mesh].primitives[0],acc=k=>json.accessors[k],view=a=>json.bufferViews[a.bufferView];
 const pa=acc(prim.attributes.POSITION),na=acc(prim.attributes.NORMAL);
 if(pa.componentType!==5126||na.componentType!==5126||view(pa).byteStride||view(na).byteStride)throw Error(name+': float, packed POSITION/NORMAL expected');
 const pOff=(view(pa).byteOffset||0)+(pa.byteOffset||0),nOff=(view(na).byteOffset||0)+(na.byteOffset||0);
 const P=i=>[0,1,2].map(k=>bin.readFloatLE(pOff+i*12+k*4)),Nv=i=>[0,1,2].map(k=>bin.readFloatLE(nOff+i*12+k*4));
 const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const fromLE=leadingEdge(pa.count,P);
 const lower=[];for(let i=0;i<pa.count;i++){const p=P(i),n=Nv(i);if(p[1]<=WELL.maxY&&n[1]<=-.3)lower.push({i,p,n,c:fromLE(p),well:Math.abs(p[0])>=WELL.absX[0]&&Math.abs(p[0])<=WELL.absX[1]&&p[2]>=WELL.z[0]&&p[2]<=WELL.z[1]});}
 // intact = outside the well area and its stored normal agrees (<3 deg) with its own faces (area weighted, faces
 // that share the position within 45 degrees, so real creases count as intact); the wing-root fillet inboard of the well (|x| < 1 m) is no model
 const ia=acc(prim.indices),iOff=(view(ia).byteOffset||0)+(ia.byteOffset||0);
 const idx=t=>ia.componentType===5125?bin.readUInt32LE(iOff+t*4):ia.componentType===5123?bin.readUInt16LE(iOff+t*2):bin.readUInt8(iOff+t);
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],key=i=>P(i).map(v=>v.toFixed(4)).join(',');
 const faces=[],byVertex=new Map(),byPos=new Map();
 for(let t=0;t<ia.count;t+=3){const f=[idx(t),idx(t+1),idx(t+2)],[a,b,c]=f.map(P),n=cross(sub(b,a),sub(c,a));const fi=faces.push({n,u:unit(n)})-1;
  for(const i of f){(byVertex.get(i)||byVertex.set(i,[]).get(i)).push(fi);const k=key(i);(byPos.get(k)||byPos.set(k,[]).get(k)).push(fi);}}
 const geometric=i=>{const own=unit((byVertex.get(i)||[]).reduce((s,fi)=>s.map((v,k)=>v+faces[fi].u[k]),[0,0,0]));
  return unit((byPos.get(key(i))||[]).reduce((s,fi)=>dot(faces[fi].u,own)>Math.cos(Math.PI/4)?s.map((v,k)=>v+faces[fi].n[k]):s,[0,0,0]));};
 // chord station = distance behind the leading edge of the same spanwise slice (the wing tapers, so equal z is not equal chord)
 const good=lower.filter(v=>!v.well&&Math.abs(v.p[0])>=WELL.absX[0]&&Math.acos(Math.max(-1,Math.min(1,dot(unit(v.n),geometric(v.i)))))*180/Math.PI<3);let changed=0,maxBefore=0;
 for(const v of lower.filter(v=>v.well)){
  let sum=[0,0,0],w=0;
  for(const r of [WELL.radius,WELL.radius*1.6,WELL.radius*2.4,WELL.radius*3.6]){sum=[0,0,0];w=0;
   for(const g of good){const d=Math.hypot(g.p[0]-v.p[0],WELL.chordWeight*(g.c-v.c));if(d>r)continue;const k=1/Math.max(d,.05)**2;for(let c=0;c<3;c++)sum[c]+=g.n[c]*k;w+=k;}
   if(w)break;}
  if(!w)throw Error(name+': no intact skin around vertex '+v.i);
  const target=unit(sum),dev=Math.acos(Math.max(-1,Math.min(1,dot(unit(v.n),target))))*180/Math.PI;
  if(dev<WELL.minDeviation)continue;maxBefore=Math.max(maxBefore,dev);changed++;
  for(let c=0;c<3;c++)bin.writeFloatLE(target[c],nOff+v.i*12+c*4);}
 return {mesh:name,normalsRebuilt:changed,worstBefore:+maxBefore.toFixed(1)};
}

async function repaint(png){
 const im=await loadImage(png),W=im.width,H=im.height,cv=createCanvas(W,H),cx=cv.getContext('2d');cx.drawImage(im,0,0);
 const img=cx.getImageData(0,0,W,H),d=img.data,orig=Uint8ClampedArray.from(d),at=(x,y)=>(y*W+x)*4;
 const lum=(a,i)=>(a[i]+a[i+1]+a[i+2])/3,isFlat=i=>orig[i]===FLAT[0]&&orig[i+1]===FLAT[1]&&orig[i+2]===FLAT[2];
 // 1. flat patches = connected pixels whose 3x3 neighbourhood is exactly the flat colour; keep the two big ones
 const flat=new Uint8Array(W*H);
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let ok=true;for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(!isFlat(at(x+dx,y+dy))){ok=false;break;}if(ok)flat[y*W+x]=1;}
 const seen=new Uint8Array(W*H),patches=[];
 for(let p=0;p<W*H;p++)if(flat[p]&&!seen[p]){const st=[p],b=[W,H,-1,-1];let n=0;seen[p]=1;
  while(st.length){const q=st.pop(),x=q%W,y=(q/W)|0;n++;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);
   for(const r of [q+1,q-1,q+W,q-W])if(flat[r]&&!seen[r]){seen[r]=1;st.push(r);}}
  if(n>20000)patches.push({n,box:b});}
 if(patches.length!==2)throw Error('expected the two wheel-well patches, found '+patches.length);
 const inPatch=(x,y)=>patches.some(({box:b})=>x>=b[0]-MARGIN.side-FEATHER&&x<=b[2]+MARGIN.side+FEATHER&&y>=b[1]-MARGIN.top-FEATHER&&y<=b[3]+MARGIN.bottom+FEATHER);
 // grain block: the nearest 128 px square of the wing underside with no panel line, rim or marking in it
 const S=128,quiet=new Uint8Array(W*H);
 for(let i=0,p=0;p<W*H;p++,i+=4){const L=lum(orig,i);quiet[p]=L>=203&&L<=212?1:0;}
 const integral=new Float64Array((W+1)*(H+1));
 for(let y=0;y<H;y++){let row=0;for(let x=0;x<W;x++){row+=quiet[y*W+x];integral[(y+1)*(W+1)+x+1]=integral[y*(W+1)+x+1]+row;}}
 const quietBlock=(x,y)=>x>=0&&y>=0&&x+S<=W&&y+S<=H&&!patches.some(({box:b})=>x<b[2]+20&&x+S>b[0]-20&&y<b[3]+20&&y+S>b[1]-20)
  &&integral[(y+S)*(W+1)+x+S]-integral[y*(W+1)+x+S]-integral[(y+S)*(W+1)+x]+integral[y*(W+1)+x]===S*S;
 const report=[];
 for(const {box:b} of patches){
  const x0=b[0]-MARGIN.side,x1=b[2]+MARGIN.side,y0=b[1]-MARGIN.top,y1=b[3]+MARGIN.bottom,cxp=(x0+x1)/2,cyp=(y0+y1)/2;
  // a faint panel line (1 px row/column a few levels darker) passes the pixel test; reject such blocks
  const lineIn=(bx,by)=>{const rows=[],cols=[];for(let k=0;k<S;k++){let r=0,c=0;for(let q=0;q<S;q++){r+=lum(orig,at(bx+q,by+k));c+=lum(orig,at(bx+k,by+q));}rows.push(r/S);cols.push(c/S);}
   const med=a=>[...a].sort((u,v)=>u-v)[a.length>>1],mr=med(rows),mc=med(cols);return rows.some(v=>Math.abs(v-mr)>1.5)||cols.some(v=>Math.abs(v-mc)>1.5);};
  let best=null;
  for(let y=0;y+S<=H;y+=4)for(let x=0;x+S<=W;x+=4){const dd=Math.hypot(x+S/2-cxp,y+S/2-cyp);if(dd<700&&(!best||dd<best.d)&&quietBlock(x,y)&&!lineIn(x,y))best={x,y,d:dd};}
  if(!best)throw Error('no clean grain block near patch '+b);
  // island pixels only: background outside the flat box stays background, the bright rim along the border keeps its pixels
  const nearBackground=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)if(lum(orig,at(x+dx,y+dy))<30&&!flat[(y+dy)*W+x+dx])return true;return false;};
  const inside=(x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
  const island=(x,y)=>inside(x,y)||(lum(orig,at(x,y))>30&&!nearBackground(x,y));
  // the side of the patch that faces the open wing (the other side is the island rim)
  const side=b[0]<W/2&&b[0]<300?1:-1,colsOut=side>0?[x1+8,x1+28]:[x0-28,x0-8];
  const sampleMean=(ya,yb,xa,xb)=>{let m=[0,0,0],n=0;for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const i=at(x,y);if(lum(orig,i)<30)continue;for(let k=0;k<3;k++)m[k]+=orig[i+k];n++;}return m.map(v=>v/n);};
  const ring=sampleMean(y0,y1,colsOut[0],colsOut[1]);
  // panel lines crossing the patch: 1 px rows that are darker just outside the patch carry on through it
  const rowShift=new Map();
  for(let y=y0;y<=y1;y++){const m=sampleMean(y,y,colsOut[0],colsOut[1]);const dl=(m[0]+m[1]+m[2]-ring[0]-ring[1]-ring[2])/3;if(dl<-3)rowShift.set(y,m.map((v,k)=>v-ring[k]));}
  const tileMean=sampleMean(best.y,best.y+S-1,best.x,best.x+S-1),shift=ring.map((v,k)=>v-tileMean[k]);
  const mirror=(v)=>{const m=((v%(2*S))+2*S)%(2*S);return m<S?m:2*S-1-m;};
  let n=0;
  for(let y=y0-FEATHER;y<=y1+FEATHER;y++)for(let x=x0-FEATHER;x<=x1+FEATHER;x++){
   if(!island(x,y))continue;n++;
   const i=at(best.x+mirror(x-x0),best.y+mirror(y-y0)),t=at(x,y),rs=rowShift.get(y)||[0,0,0];
   const edge=Math.min(x-(x0-FEATHER),(x1+FEATHER)-x,y-(y0-FEATHER),(y1+FEATHER)-y),w=Math.min(1,edge/FEATHER);
   for(let k=0;k<3;k++)d[t+k]=Math.round((orig[i+k]+shift[k]+rs[k])*w+orig[t+k]*(1-w));}
  report.push({box:[x0,y0,x1,y1],pixels:n,grainBlock:[best.x,best.y,S],panelLines:[...rowShift.keys()],shift:shift.map(v=>+v.toFixed(2))});
 }
 cx.putImageData(img,0,0);
 return {png:cv.toBuffer('image/png'),report,W,H};
}

(async()=>{
 const src=fs.readFileSync(input),sha=crypto.createHash('sha256').update(src).digest('hex');
 if(!sha.startsWith(SOURCE_SHA))throw Error('unexpected input '+sha);
 const {json}=readGlb(src),bin=Buffer.from(readGlb(src).bin);
 if(json.images.length!==1)throw Error('expected one atlas image');
 const ivIndex=json.images[0].bufferView,iv=json.bufferViews[ivIndex];
 const {png,report}=await repaint(bin.subarray(iv.byteOffset||0,(iv.byteOffset||0)+iv.byteLength));
 const normals=WINGS.map(name=>fixWellNormals(json,bin,name));
 // rebuild BIN: every view keeps its bytes except the image, offsets re-aligned to 4 bytes
 const parts=[];let len=0;
 const order=json.bufferViews.map((v,i)=>i).sort((a,b)=>(json.bufferViews[a].byteOffset||0)-(json.bufferViews[b].byteOffset||0));
 for(const i of order){const v=json.bufferViews[i],data=i===ivIndex?png:bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  const p=(4-len%4)%4;if(p){parts.push(Buffer.alloc(p));len+=p;}v.byteOffset=len;v.byteLength=data.length;parts.push(data);len+=data.length;}
 json.buffers[0].byteLength=len;
 json.asset.extras=Object.assign({},json.asset.extras,{gameFix:'Build 321: wheel-well patches in the atlas repainted (scripts/fix-avenger-v5-wells.cjs)',sourceSha256:sha});
 const out=writeGlb(json,Buffer.concat(parts));fs.writeFileSync(output,out);
 console.log(JSON.stringify({input:path.relative(root,input),output:path.relative(root,output),sourceSha256:sha,outputSha256:crypto.createHash('sha256').update(out).digest('hex'),bytes:out.length,patches:report,normals}));
})().catch(e=>{console.error(e);process.exit(1);});

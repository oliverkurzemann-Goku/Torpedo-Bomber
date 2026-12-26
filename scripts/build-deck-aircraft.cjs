/* Build 335: light parked aircraft for the carrier decks, made from the game's own flying models (project files, see ASSET-CREDITS.md):
 * Avenger and Corsair (wings folded, all three wheels fit beside the lane) for the Enterprise, Zero and Kate for the Kaga -> assets/ships/deck-aircraft.glb.
 *  - Crew, cockpit interior, bombs and torpedo are left out, the glazing becomes dark and closed.
 *  - Avenger: outer wings turned leading edge down and swung back along the fuselage; Kate: folded up over the canopy; the cut is closed. Corsair: her own Wings_Fold clip.
 *  - Standing on three wheels: Y = 0 is the deck, Z = 0 the main axle, +Z the nose. extras: nose, tail wheel, width and wheel track in metres.
 *  - <name> at most 14 000 triangles, <name>_Far at most 2 700 (meshoptimizer). One shared 2048 px atlas of the original paint.
 * The atlas is built with ffmpeg (--atlas) and kept in assets/ships/source/, the pack itself gives the same bytes every time.
 * Usage: node scripts/build-deck-aircraft.cjs [--atlas] */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process'),{writeGlb}=require('./deck-glb.cjs');
const root=path.resolve(__dirname,'..'),TARGET=path.join(root,'assets/ships/deck-aircraft.glb'),ATLAS=path.join(root,'assets/ships/source/deck-aircraft-atlas.jpg'),SIZE=2048,PAD=4;
const NEAR={skin:4700,glass:1100,detail:2600,prop:500},FAR={skin:850,glass:50,detail:160,prop:90};   // triangles per group: paint, glazing, engine and gear, propeller
// cells: [image name or index, x, y, size]; flat materials get 16 px swatches in the last row
const AIRCRAFT={
 corsair:{file:'assets/aircraft/corsair-f4u1d-own.glb',cells:{fuselage:[0,0,512],wing:[512,0,512],small_surfaces:[0,512,512],insignia:[512,512,256],number:[768,512,128],navy:[896,512,128]},under:[31,55,74],
  skip:/Bomb|Rocket|HVAR|Hook|harness|Seat|instrument|Brake.hose|Original.*Interior|(WheelAxle|TailGear).*black/i,glass:/canopy/i,prop:/Propeller/,main:/Main.wheel.*tyre/,tail:/Tailwheel.tyre/,clip:'Wings_Fold',near:{skin:7600,detail:3400},far:{skin:1900,detail:420}},
 avenger:{file:'assets/aircraft/avenger-v5.glb',cells:{0:[1024,0,1024]},skip:/Worn leather|cockpit interior|Gunner_seat/i,prop:/Propeller|blade/,main:/Main_tyre_L/,tail:/Tail_tyre/,
  fold:{x:2.75,parts:/Wing_|Navigation/,close:true,turn(p,s){const y=p.y+.25,z=p.z-1.9,x=s*p.x-2.75;return p.set(s*(2.88+y),-.25-z,1.9-x);},spin(n,s){return n.set(s*n.y,-n.z,-s*n.x);}}},
 zero:{file:'zero.glb',cells:{0:[0,1024,512]},prop:/Object_6/,scale:true},
 kate:{file:'assets/aircraft/b5n2-kate.glb',cells:{'wingtop base colour':[512,1536,512],'wingbot base colour':[1024,1536,384],'fuselage base colour':[1536,1536,256],'tailtop base colour':[1792,1536,128],'tailbot base colour':[1920,1536,128],'fin base colour':[1792,1664,128],'cow base colour':[1920,1664,128]},skip:/Bomb|Torpedo/,prop:/Propeller/,main:/LeftTyre/,tail:/TailTyre/,
  fold:{x:3.62,parts:/Airframe|Aileron/,...up(3.62,-.1,2.55,.2)}}
};
/* Fold upwards about the line (x,y): `angle` for the left wing, a little less for the right one, so the two lie one above the other. */
function up(x,y,angle,apart=0){
 const at=s=>angle-(s>0?apart:0);
 return {turn(p,s){const a=at(s),dx=s*p.x-x,dy=p.y-y;return p.set(s*(x+dx*Math.cos(a)-dy*Math.sin(a)),y+dx*Math.sin(a)+dy*Math.cos(a),p.z);},
  spin(n,s){const a=at(s),nx=s*n.x;return n.set(s*(nx*Math.cos(a)-n.y*Math.sin(a)),nx*Math.sin(a)+n.y*Math.cos(a),n.z);}};
}
function three(){
 if(global.THREE?.GLTFLoader)return global.THREE;
 global.THREE=require('three');global.self=global;global.window=global;
 class ImageStub{constructor(){this.l={};this.width=this.height=1;}addEventListener(t,f){this.l[t]=f;}removeEventListener(){}set src(_){queueMicrotask(()=>this.l.load?.());}}
 global.Image=ImageStub;global.document={createElementNS:()=>new ImageStub()};vm.runInThisContext(fs.readFileSync(path.join(root,'vendor/GLTFLoader-r128.js'),'utf8'));return global.THREE;
}
function glb(file){const b=fs.readFileSync(path.join(root,file)),n=b.readUInt32LE(12);return {bytes:b,json:JSON.parse(b.toString('utf8',20,20+n)),bin:b.subarray(28+n)};}
const srgb=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));
/* Flat colours of all aircraft in one list: swatch number = position. Glass is a dark blue-grey. */
function swatches(){
 const list=[],index={};
 for(const [kind,A] of Object.entries(AIRCRAFT)){
  const {json,bin}=glb(A.file);
  json.materials.forEach((m,i)=>{const q=m.pbrMetallicRoughness||{};if(q.baseColorTexture&&!/^Palette$/.test(m.name))return;
   if(/^Palette$/.test(m.name)){index[kind+':'+i]='palette';return;}
   const c=(A.glass||/glass|glaz/i).test(m.name)?[.022,.034,.04]:(q.baseColorFactor||[1,1,1]).slice(0,3);index[kind+':'+i]=list.length;list.push(c.map(srgb));});
 }
 for(const c of [[.012,.013,.012],[.36,.35,.32],[.045,.06,.04]]){index['own:'+(list.length)]=list.length;list.push(c.map(srgb));}
 return {list,index,own:list.length-3};
}
const swatchUv=i=>[(1040+(i%60)*16+8)/SIZE,(1952+Math.floor(i/60)*16+8)/SIZE],paletteAt={kate:[1600,1840]};
/* A picture as size x size RGB; `under` is the paint below a transparent marking. */
function decode(bytes,size,under){
 if(under){const px=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-vf',`scale=${size}:${size}:flags=area`,'-f','rawvideo','-pix_fmt','rgba','pipe:1'],{input:bytes,maxBuffer:1<<28}),out=Buffer.alloc(size*size*3);
  for(let i=0;i<size*size;i++)for(let c=0;c<3;c++)out[i*3+c]=Math.round(under[c]+(px[i*4+c]-under[c])*px[i*4+3]/255);return out;}
 return execFileSync('ffmpeg',['-v','error','-i','pipe:0','-vf',`scale=${size}:${size}:flags=${size<=64?'neighbor':'area'}`,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{input:bytes,maxBuffer:1<<28});
}
function buildAtlas(){
 const px=Buffer.alloc(SIZE*SIZE*3,96);
 const paint=(raw,size,x0,y0)=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)raw.copy(px,((y0+y)*SIZE+x0+x)*3,(y*size+x)*3,(y*size+x)*3+3);};
 const picture=({json,bin},i)=>{const v=json.bufferViews[json.images[i].bufferView];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
 for(const [kind,A] of Object.entries(AIRCRAFT)){
  const g=glb(A.file);
  for(const [key,[x,y,size]] of Object.entries(A.cells)){const i=/^\d+$/.test(key)?+key:g.json.images.findIndex(im=>im.name===key);if(i<0)throw Error(kind+': no picture '+key);
   // the picture is painted PAD px inside its cell, with the edge carried outwards, so neighbours do not bleed in
   const inner=size-2*PAD,raw=decode(picture(g,i),inner,A.under),cell=Buffer.alloc(size*size*3);
   for(let yy=0;yy<size;yy++)for(let xx=0;xx<size;xx++){const sx=Math.min(inner-1,Math.max(0,xx-PAD)),sy=Math.min(inner-1,Math.max(0,yy-PAD));raw.copy(cell,(yy*size+xx)*3,(sy*inner+sx)*3,(sy*inner+sx)*3+3);}
   paint(cell,size,x,y);}
  if(paletteAt[kind])paint(decode(picture(g,g.json.images.findIndex(im=>im.name==='Palette base colour')),64),64,...paletteAt[kind]);
 }
 swatches().list.forEach((c,i)=>{const [u,v]=swatchUv(i),x0=u*SIZE-8,y0=v*SIZE-8;for(let y=0;y<16;y++)for(let x=0;x<16;x++)px.set(c,((y0+y)*SIZE+x0+x)*3);});
 const png=execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',SIZE+'x'+SIZE,'-i','pipe:0','-q:v','3','-pix_fmt','yuvj444p','-map_metadata','-1','-fflags','+bitexact','-flags:v','+bitexact','-f','mjpeg','pipe:1'],{input:px,maxBuffer:1<<28});
 fs.writeFileSync(ATLAS,png);console.log('atlas',png.length);
}
/* All triangles of one aircraft as {p,n,uv} corner lists in four groups, folded and standing on its wheels. */
async function collect(kind){
 const THREE=three(),A=AIRCRAFT[kind],{bytes,json}=glb(A.file),sw=swatches();
 const {scene,animations}=await new Promise((y,n)=>new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'',y,n));
 if(A.clip)for(const t of animations.find(c=>c.name===A.clip).tracks){const at=t.name.lastIndexOf('.');scene.getObjectByName(t.name.slice(0,at)).quaternion.fromArray(t.values,t.values.length-4);}
 if(A.scale){const b=new THREE.Box3().setFromObject(scene),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=11/Math.max(s.x,s.y,s.z);scene.position.copy(c).multiplyScalar(-k);scene.scale.setScalar(k);}
 scene.updateMatrixWorld(true);
 const groups={skin:[],glass:[],detail:[],prop:[]},contact={main:[],tail:[]};
 const read=(a,i,size)=>{const k=a.normalized?{Int16Array:32767,Int8Array:127,Uint16Array:65535,Uint8Array:255}[a.array.constructor.name]||1:1;return [a.getX(i)/k,a.getY(i)/k,size>2?a.getZ(i)/k:0];};
 scene.traverse(o=>{
  if(!o.isMesh)return;const title=(o.parent?.name||'')+'/'+o.name+'/'+o.material.name;if(A.skip?.test(title))return;
  const mi=json.materials.findIndex(m=>m.name===o.material.name),m=json.materials[mi],g=o.geometry,nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),flat=sw.index[kind+':'+mi];
  let place;
  if(flat==='palette')place=(u,v)=>[(paletteAt[kind][0]+u*64)/SIZE,(paletteAt[kind][1]+v*64)/SIZE];
  else if(flat!==undefined){const s=swatchUv(flat);place=()=>s;}
  else{const t=json.textures[m.pbrMetallicRoughness.baseColorTexture.index].source,[x,y,size]=A.cells[t]||A.cells[json.images[t].name];place=(u,v)=>[(x+PAD+Math.min(1,Math.max(0,u))*(size-2*PAD))/SIZE,(y+PAD+Math.min(1,Math.max(0,v))*(size-2*PAD))/SIZE];}
  const list=groups[A.prop.test(title)?'prop':(A.glass||/glass|glaz/i).test(o.material.name)?'glass':flat===undefined?'skin':'detail'],count=g.index?g.index.count:g.attributes.position.count,morph=[];
  for(let i=0;i<count;i+=3){
   const tri=[0,1,2].map(k=>{const v=g.index?g.index.getX(i+k):i+k,p=new THREE.Vector3(...read(g.attributes.position,v,3)).applyMatrix4(o.matrixWorld),n=new THREE.Vector3(...read(g.attributes.normal,v,3)).applyMatrix3(nm).normalize(),t=g.attributes.uv?read(g.attributes.uv,v,2):[0,0];return {p,n,uv:place(t[0],t[1])};});
   tri.fold=A.fold?.parts.test(title);list.push(tri);
   for(const [k,re] of [['main',A.main],['tail',A.tail]])if(re?.test(title))for(const c of tri)contact[k].push(c.p.clone());
  }
 });
 if(kind==='zero')zeroGear(THREE,groups.detail,contact,sw.own);
 if(A.fold)for(const k of ['skin','detail'])groups[k]=fold(THREE,groups[k],A.fold,swatchUv(sw.own+2));
 // stand on the wheels
 const low=l=>l.reduce((a,b)=>b.y<a.y?b:a),main=low(contact.main),tail=low(contact.tail),angle=Math.atan2(tail.y-main.y,main.z-tail.z),q=new THREE.Matrix4().makeRotationX(-angle);
 const up=new THREE.Matrix4().makeTranslation(0,-main.y,-main.z),all=Object.values(groups).flat();
 for(const tri of all)for(const c of tri){c.p.applyMatrix4(up).applyMatrix4(q);c.n.transformDirection(q);}
 let ground=9;for(const p of contact.main)ground=Math.min(ground,p.applyMatrix4(up).applyMatrix4(q).y);
 const box=new THREE.Box3();for(const tri of all)for(const c of tri){c.p.y-=ground;box.expandByPoint(c.p);}
 const side=contact.main.map(p=>Math.abs(p.x)),track=(Math.min(...side)+Math.max(...side))/2,wheel=tail.clone().applyMatrix4(up).applyMatrix4(q);
 return {groups,extras:{nose:+box.max.z.toFixed(2),rear:+box.min.z.toFixed(2),half:+box.max.x.toFixed(2),height:+box.max.y.toFixed(2),tail:+wheel.z.toFixed(2),track:+track.toFixed(2)},lowest:box.min.y};
}
/* The Zero has no wheels of its own: the same measures as makeZeroGear in torpedo-carrier.html. */
function zeroGear(THREE,list,contact,own){
 const add=(g,m,s,track)=>{const uv=swatchUv(s);g=g.toNonIndexed().applyMatrix4(m);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i+=3){const tri=[0,1,2].map(k=>({p:new THREE.Vector3().fromBufferAttribute(P,i+k),n:new THREE.Vector3().fromBufferAttribute(N,i+k),uv}));list.push(tri);if(track)tri.forEach(c=>track.push(c.p.clone()));}};
 const strut=(a,b,r)=>{const d=b.clone().sub(a);add(new THREE.CylinderGeometry(r,r,d.length(),8,1),new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)),own+1);};
 const wheel=(x,y,z,r,w,track)=>add(new THREE.CylinderGeometry(r,r,w,18,1),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(x,y,z),own,track);
 for(const s of [-1,1]){strut(new THREE.Vector3(s*1.92,-.41,1.65),new THREE.Vector3(s*2,-.97,1.73),.06);wheel(s*2,-.97,1.73,.24,.15,contact.main);}
 strut(new THREE.Vector3(0,-.34,-3.30),new THREE.Vector3(0,-.6,-3.42),.04);wheel(0,-.62,-3.44,.12,.08,contact.tail);
}
/* Cut at |x| = f.x (interpolated, no jagged edge), turn what lies outside, close both cuts with a fan. */
function fold(THREE,list,f,inside){
 const out=[],rims={};
 const mix=(a,b,t)=>({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),uv:[a.uv[0]+(b.uv[0]-a.uv[0])*t,a.uv[1]+(b.uv[1]-a.uv[1])*t]});
 for(const tri of list){
  if(!tri.fold){out.push(tri);continue;}
  const s=Math.sign(tri[0].p.x+tri[1].p.x+tri[2].p.x)||1,d=tri.map(c=>s*c.p.x-f.x);
  if(d.every(v=>v<=0)){out.push(tri);continue;}
  for(const outer of [false,true]){
   const poly=[],rim=[];
   for(let k=0;k<3;k++){const a=tri[k],b=tri[(k+1)%3],da=outer?d[k]:-d[k],db=outer?d[(k+1)%3]:-d[(k+1)%3];if(da>=0)poly.push(a);if(da>=0!==db>=0){const c=mix(a,b,da/(da-db));poly.push(c);rim.push(c);}}
   if(rim.length===2)(rims[s+(outer?'o':'i')]??=[]).push(rim.map(c=>c.p.clone()));
   for(let k=1;k+1<poly.length;k++){const t=[poly[0],poly[k],poly[k+1]].map(c=>({p:c.p.clone(),n:c.n.clone(),uv:c.uv}));if(outer)for(const c of t){f.turn(c.p,s);f.spin(c.n,s);}out.push(t);}
  }
 }
 for(const [key,segments] of Object.entries(rims)){
  const s=Math.sign(parseInt(key)),outer=key.endsWith('o'),mid=new THREE.Vector3(),n=new THREE.Vector3(outer?-s:s,0,0);for(const [a,b] of segments)mid.add(a).add(b);mid.divideScalar(segments.length*2);
  for(const [a,b] of segments){const flip=new THREE.Vector3().subVectors(a,mid).cross(new THREE.Vector3().subVectors(b,mid)).dot(n)<0,t=(flip?[mid,b,a]:[mid,a,b]).map(p=>({p:p.clone(),n:n.clone(),uv:inside}));if(outer)for(const c of t){f.turn(c.p,s);f.spin(c.n,s);}out.push(t);}
 }
 return out;
}
/* smooth: corners at one place with the same paint become one vertex with the mean normal. Flat-shaded sources could not be simplified otherwise. */
function weld(list,smooth){
 const seen=new Map(),index=[],P=[],N=[],T=[],r=v=>Math.round(v*1e4)/1e4;
 for(const tri of list)for(const c of tri){const p=c.p.toArray().map(r),n=c.n.toArray().map(x=>Math.round(x*100)/100),t=c.uv.map(x=>Math.round(x*1e5)/1e5),id=(smooth?[...p,...t.map(x=>Math.round(x*2e3))]:[...p,...n,...t]).join();
  if(!seen.has(id)){seen.set(id,P.length/3);P.push(...p);N.push(...n);T.push(...t);}else if(smooth)n.forEach((v,i)=>N[seen.get(id)*3+i]+=v);index.push(seen.get(id));}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;for(let c=0;c<3;c++)N[i+c]/=l;}
 return {index:new Uint32Array(index),P:new Float32Array(P),N:new Float32Array(N),T:new Float32Array(T)};
}
async function pack(){
 const {MeshoptSimplifier:M}=await import('meshoptimizer');await M.ready;const meshes=[],report=[];
 for(const kind of Object.keys(AIRCRAFT)){
  const {groups,extras}=await collect(kind),of=smooth=>Object.entries(groups).map(([k,list])=>[k,weld(list,smooth)]);
  for(const [suffix,limits,error,parts] of [['',NEAR,.012,of(false)],['_Far',FAR,.05,of(true)]]){
   const make=(g,target,e,lock,fine)=>{
    if(g.index.length/3<=target)return g;
    const n=g.P.length/3,extra=new Float32Array(n*5);for(let i=0;i<n;i++){extra.set(g.N.subarray(i*3,i*3+3),i*5);extra.set(g.T.subarray(i*2,i*2+2),i*5+3);}
    let index=g.index;for(const k of fine?[1,2,4,10,30]:lock===null?[.4,.8,1.6]:[1,2,4])if(index.length/3>target)index=M.simplifyWithAttributes(g.index,g.P,3,extra,5,fine?[.08,.08,.08,5,5]:[.08,.08,.08,1.2,1.2],null,target*3,e*k,lock&&k<3?['LockBorder']:lock===null?[]:['Prune'])[0];
    if(index.length/3>target*(lock===null?9:1.5)){index=M.simplifySloppy(g.index,g.P,3,null,target*3,.2)[0];}
    return {...g,index};
   };
   const used=new Map(),data={POSITION:[],NORMAL:[],TEXCOORD_0:[]},index=[];
   for(const [k,part] of parts){const g=make(part,AIRCRAFT[kind][suffix?'far':'near']?.[k]||limits[k],error,suffix?k==='skin'?null:false:k!=='detail',!suffix&&k==='skin');   // the full form keeps its outlines: no slits beside the flaps
    const index2=k==='glass'?[...g.index,...[...g.index].reverse()]:g.index;                   // some panes face inwards: glazing is drawn from both sides
    for(const i of index2){const id=k+i;if(!used.has(id)){used.set(id,used.size);data.POSITION.push(...g.P.subarray(i*3,i*3+3));data.NORMAL.push(...g.N.subarray(i*3,i*3+3));data.TEXCOORD_0.push(...g.T.subarray(i*2,i*2+2));}index.push(used.get(id));}}
   meshes.push({name:kind+suffix,index,data,extras:suffix?undefined:extras});report.push([kind+suffix,parts.reduce((n,[,g])=>n+g.index.length/3,0),'->',index.length/3,JSON.stringify(extras)]);
  }
 }
 return {bytes:writeGlb({generator:'scripts/build-deck-aircraft.cjs',extras:{author:'Derived for this game from its own aircraft models, see ASSET-CREDITS.md',sources:Object.values(AIRCRAFT).map(a=>a.file)},material:{name:'deck_aircraft',roughness:.8},picture:{image:fs.readFileSync(ATLAS),mimeType:'image/jpeg'},meshes}),report};
}
module.exports={pack,collect,TARGET,AIRCRAFT,NEAR,FAR};
if(require.main===module)(async()=>{if(process.argv.includes('--atlas'))buildAtlas();const {bytes,report}=await pack();fs.writeFileSync(TARGET,bytes);console.log(report.map(r=>r.join(' ')).join('\n'));console.log(bytes.length,'bytes');})();

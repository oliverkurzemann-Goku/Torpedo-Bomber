/* Build 302: the drama of Pacific weather (user: "the weather in the Pacific is still far too dull, it must become
 * much more dramatic"). Four effects, each one draw call (spouts: one each):
 *  - lightning: jagged cloud-to-sea bolts with branches, camera-facing ribbons, flicker with re-strokes; in-cloud
 *    flashes without a bolt. Returns strike events so the game can light the scene and play thunder after the
 *    delay of sound (distance / 343 m/s).
 *  - rain curtains: dark falling-rain shafts from the base of every thunderhead and shower tower down to the sea.
 *  - waterspouts: twisting funnels from a thunderhead base to the sea, with spray; dangerous to fly through.
 *  - sun beams: shafts of light through the gaps in the cloud (day, dawn, dusk), slanted along the sun.
 * Build 303: everything follows a cell's `fade` (maritime-weather.js) so a change of weather builds or dissolves gradually.
 * Rates, sizes and colours are game decisions. Needs three r128 (ShaderMaterial with instancing). No DOM. */
(function(root){
 'use strict';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
 // seconds between strikes [min,max] by weather; none in fair weather
 const RATE={storm:[2.4,6.5],typhoon:[1.6,4.6],squall:[5,12]};   // Build 305: heavy showers rumble more often
 const SPOUTS={storm:[1,.5],typhoon:[2,0],squall:[1,.4]};   // [sure, chance of one more]
 const BEAMS={scattered:[.5,1],broken:[.38,.85],squall:[.06,.35],haze:[.22,.5],lowcloud:[.12,.45],rain:[.08,.35],storm:[.07,.4]};   // [share of grid cells with a beam, strength]
 const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
 const FOG=`uniform vec3 uFogColor;uniform float uFogNear,uFogFar;
  vec3 fogged(vec3 c,float d,float stretch){float f=smoothstep(uFogNear,max(uFogFar,stretch),d);return mix(c,uFogColor,f);}`;

 // ---- a jagged bolt: midpoint displacement in 3D, plus a few branches ----
 function boltPath(from,to,rand,depth=5,rough=.2){
  let pts=[from.slice(),to.slice()];
  for(let d=0;d<depth;d++){
   const next=[pts[0]];
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),off=L*rough;
    next.push([(a[0]+b[0])/2+(rand()-.5)*2*off,(a[1]+b[1])/2+(rand()-.5)*off*.6,(a[2]+b[2])/2+(rand()-.5)*2*off],b);
   }
   pts=next;
  }
  return pts;
 }
 function bolt(from,to,rand){
  const main=boltPath(from,to,rand,5,.19),lines=[main];
  const n=2+Math.floor(rand()*3);
  for(let k=0;k<n;k++){
   const i=4+Math.floor(rand()*(main.length*.55)),s=main[i],drop=(from[1]-to[1])*(.18+rand()*.22),a=rand()*6.283;
   const e=[s[0]+Math.cos(a)*drop*.7,s[1]-drop,s[2]+Math.sin(a)*drop*.7];
   lines.push(boltPath(s,e,rand,3,.24));
  }
  return lines;
 }

 function create(THREE,scene,opts={}){
  const group=new THREE.Group();group.name='stormFx';scene.add(group);
  const rand=opts.rand||Math.random;
  // ---------- lightning ----------
  const MAXV=1400,bPos=new Float32Array(MAXV*3),bCol=new Float32Array(MAXV*3),bIdx=new Uint16Array(MAXV*3);
  const boltGeo=new THREE.BufferGeometry();
  boltGeo.setAttribute('position',new THREE.BufferAttribute(bPos,3).setUsage(THREE.DynamicDrawUsage));
  boltGeo.setAttribute('color',new THREE.BufferAttribute(bCol,3).setUsage(THREE.DynamicDrawUsage));
  boltGeo.setIndex(new THREE.BufferAttribute(bIdx,1).setUsage(THREE.DynamicDrawUsage));boltGeo.setDrawRange(0,0);
  const boltMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
  const boltMesh=new THREE.Mesh(boltGeo,boltMat);boltMesh.frustumCulled=false;boltMesh.renderOrder=3;boltMesh.name='lightning';group.add(boltMesh);
  let bolts=[],strikeT=4+rand()*4,flash=0,name='clear',strikes=0;
  const v=new THREE.Vector3(),tg=new THREE.Vector3(),toCam=new THREE.Vector3(),side=new THREE.Vector3();
  function pulse(t,b){   // a main stroke and one or two re-strokes
   let k=0;for(const s of b.strokes)if(t>=s)k=Math.max(k,Math.exp(-(t-s)/.045));
   return k*(t<b.life?1:0);
  }
  function writeBolts(camera){
   let nv=0,ni=0;
   for(const b of bolts){
    const k=pulse(b.t,b);if(k<.02)continue;
    const dist=Math.hypot(b.mid[0]-camera.position.x,b.mid[1]-camera.position.y,b.mid[2]-camera.position.z);
    const core=clamp(dist*.0016,1.6,16),fade=Math.exp(-dist/14000);
    for(let li=0;li<b.lines.length;li++){
     const pts=b.lines[li],w0=li?core*.55:core;
     for(const layer of [[w0,1],[w0*7,.3]]){
      if(nv+pts.length*2>MAXV)break;
      const base=nv;
      for(let i=0;i<pts.length;i++){
       const p=pts[i],q=pts[Math.min(pts.length-1,i+1)],r=pts[Math.max(0,i-1)];
       tg.set(q[0]-r[0],q[1]-r[1],q[2]-r[2]).normalize();toCam.set(camera.position.x-p[0],camera.position.y-p[1],camera.position.z-p[2]).normalize();
       side.crossVectors(tg,toCam);if(side.lengthSq()<1e-6)side.set(1,0,0);side.normalize().multiplyScalar(layer[0]/2*(li?1-i/pts.length*.6:1));
       const c=k*fade*layer[1]*(li?.7:1);
       bPos.set([p[0]-side.x,p[1]-side.y,p[2]-side.z,p[0]+side.x,p[1]+side.y,p[2]+side.z],nv*3);
       bCol.set([c*.86,c*.9,c,c*.86,c*.9,c],nv*3);nv+=2;
       if(i>0){const a=base+(i-1)*2;bIdx.set([a,a+1,a+2,a+1,a+3,a+2],ni);ni+=6;}
      }
     }
    }
   }
   boltGeo.setDrawRange(0,ni);boltGeo.attributes.position.needsUpdate=true;boltGeo.attributes.color.needsUpdate=true;boltGeo.index.needsUpdate=true;
   boltMesh.visible=ni>0;
  }
  // a strike from `from` to `to` (world [x,y,z]); `cloudOnly` lights the cloud without a channel
  function strike(from,to,cloudOnly=false){
   const b={t:0,life:.38+rand()*.3,strokes:[0],lines:cloudOnly?[]:bolt(from,to,rand),mid:[(from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2],cloudOnly,from,to};
   if(rand()<.75)b.strokes.push(.08+rand()*.08);if(rand()<.45)b.strokes.push(.2+rand()*.12);
   bolts.push(b);if(bolts.length>3)bolts.shift();strikes++;
   return b;
  }
  // ---------- rain curtains ----------
  const curtainGeo=new THREE.PlaneGeometry(1,1);curtainGeo.translate(0,.5,0);
  const curtainMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
   uniforms:{uTime:{value:0},uOpacity:{value:.6},uLight:{value:1},uFogColor:{value:new THREE.Color(0x777777)},uFogNear:{value:200},uFogFar:{value:2000},uFlash:{value:0}},
   vertexShader:`varying vec2 vUv;varying float vDepth;varying vec3 vTint;
    void main(){vUv=uv;vTint=vec3(1.0);
     #ifdef USE_INSTANCING_COLOR
     vTint=instanceColor;
     #endif
     vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0);vec4 mv=viewMatrix*wp;vDepth=-mv.z;gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float uTime,uOpacity,uLight,uFlash;varying vec2 vUv;varying float vDepth;varying vec3 vTint;${NOISE}${FOG}
    void main(){
     float seed=vTint.b*91.0;
     float wob=vn(vec2(vUv.y*2.5+seed,seed*0.3))-0.5;
     float x=vUv.x+wob*0.12*(1.0-vUv.y);
     float edge=smoothstep(0.0,0.34,x)*smoothstep(1.0,0.66,x);
     float density=0.55+0.45*vn(vec2(x*3.2+seed,vUv.y*0.8+uTime*0.05));
     float fall=0.78+0.22*vn(vec2(x*22.0+seed,vUv.y*2.2+uTime*1.6));
     float top=smoothstep(1.0,0.6+0.12*vn(vec2(x*5.0,seed)),vUv.y),bottom=0.45+0.55*smoothstep(0.0,0.22,vUv.y);
     float a=edge*top*bottom*density*fall*uOpacity*vTint.g;
     if(a<0.01)discard;
     vec3 col=mix(vec3(0.27,0.31,0.34),vec3(0.46,0.5,0.53),vUv.y*0.35+density*0.25)*uLight*vTint.r+vec3(0.55,0.6,0.7)*uFlash*0.5;
     gl_FragColor=vec4(fogged(col,vDepth,7000.0),a*(1.0-smoothstep(9000.0,12000.0,vDepth)));}`});
  const CURTAINS=64,curtains=new THREE.InstancedMesh(curtainGeo,curtainMat,CURTAINS);curtains.count=0;curtains.frustumCulled=false;curtains.renderOrder=2;curtains.name='rainCurtains';   /* Build 306 (user: "the clouds hide the rain"): drawn after the cloud billows, which do not write depth */group.add(curtains);
  curtains.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(CURTAINS*3),3);
  let curtainList=[];const shear=new THREE.Matrix4().set(1,.28,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1);   // rain falls slanted with the wind
  // ---------- waterspouts ----------
  const spoutGeo=new THREE.CylinderGeometry(1,1,1,22,28,true);spoutGeo.translate(0,.5,0);
  const spoutMats=[],spoutMeshes=[],sprays=[];
  for(let i=0;i<2;i++){
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{uFade:{value:1},uTime:{value:0},uSeed:{value:i*13.7},uTop:{value:40},uBottom:{value:6},uBend:{value:20},uLight:{value:1},uFogColor:{value:new THREE.Color(0x777777)},uFogNear:{value:200},uFogFar:{value:2000}},
    vertexShader:`uniform float uTime,uSeed,uTop,uBottom,uBend;varying vec2 vUv;varying float vDepth;varying float vRim;
     void main(){vUv=uv;float y=position.y;float r=mix(uBottom,uTop,pow(y,2.6))*(1.0+0.12*sin(y*23.0-uTime*5.0+uSeed));
      vec3 p=vec3(position.x*r,0.0,position.z*r);
      p.x+=sin(y*2.6+uTime*0.35+uSeed)*uBend*y*(1.0-y)*2.0;p.z+=cos(y*1.9+uTime*0.27+uSeed)*uBend*y*(1.0-y)*1.4;
      vec4 wp=modelMatrix*vec4(p.x,y,p.z,1.0);
      vec4 mv=viewMatrix*wp;vDepth=-mv.z;
      vec3 n=normalize((modelMatrix*vec4(position.x,0.0,position.z,0.0)).xyz);vRim=1.0-abs(dot(n,normalize(cameraPosition-wp.xyz)));
      gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uTime,uSeed,uLight,uFade;varying vec2 vUv;varying float vDepth;varying float vRim;${NOISE}${FOG}
     void main(){
      float swirl=vn(vec2(vUv.x*6.0-uTime*1.6+vUv.y*4.0,vUv.y*9.0-uTime*0.8+uSeed))*0.6+vn(vec2(vUv.x*15.0-uTime*2.4,vUv.y*20.0))*0.4;
      float a=(0.25+0.75*pow(vRim,1.6))*(0.45+0.55*swirl)*smoothstep(0.0,0.05,vUv.y)*smoothstep(1.0,0.82,vUv.y)*0.85*uFade*smoothstep(1.0-uFade*1.25,1.2-uFade*1.25,vUv.y);   // the funnel reaches down from the cloud as it forms
      if(a<0.01)discard;
      vec3 col=mix(vec3(0.42,0.46,0.49),vec3(0.70,0.73,0.75),swirl*0.6+0.2*(1.0-vUv.y))*uLight;
      gl_FragColor=vec4(fogged(col,vDepth,6500.0),a);}`});
   const mesh=new THREE.Mesh(spoutGeo,m);mesh.visible=false;mesh.frustumCulled=false;mesh.name='waterspout';group.add(mesh);spoutMats.push(m);spoutMeshes.push(mesh);
   const spray=[];
   for(let j=0;j<4;j++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:opts.softTex||null,color:0xd8dde0,transparent:true,opacity:.5,depthWrite:false,fog:true}));s.visible=false;group.add(s);spray.push(s);}
   sprays.push(spray);
  }
  let spouts=[];
  // ---------- sun beams ----------
  const beamGeo=new THREE.PlaneGeometry(1,1);beamGeo.translate(0,-.5,0);   // top at the cloud base (y=0), runs down to -1
  const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
   uniforms:{uTime:{value:0},uSunCol:{value:new THREE.Color(0xfff0d2)},uSunDir:{value:new THREE.Vector3(0,1,0)},uStrength:{value:1}},
   vertexShader:`varying vec2 vUv;varying vec3 vWorld;varying float vSeed;
    void main(){vUv=uv;vSeed=0.0;
     #ifdef USE_INSTANCING_COLOR
     vSeed=instanceColor.r;
     #endif
     vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0);vWorld=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
   fragmentShader:`uniform float uTime,uStrength;uniform vec3 uSunCol,uSunDir;varying vec2 vUv;varying vec3 vWorld;varying float vSeed;${NOISE}
    void main(){
     float across=smoothstep(0.0,0.5,vUv.x)*smoothstep(1.0,0.5,vUv.x);
     float rays=0.35+0.65*vn(vec2(vUv.x*9.0+vSeed*40.0,vUv.y*0.6+uTime*0.04+vSeed*9.0));
     float along=smoothstep(0.0,0.35,vUv.y)*smoothstep(1.0,0.75,vUv.y);
     vec3 view=normalize(vWorld-cameraPosition);float d=distance(vWorld,cameraPosition);
     float toward=0.12+1.6*pow(max(dot(view,normalize(uSunDir)),0.0),3.0);
     float a=across*rays*along*toward*uStrength*(0.4+0.6*vSeed)*smoothstep(400.0,1200.0,d)*(1.0-smoothstep(6000.0,8500.0,d))*0.3;
     if(a<0.003)discard;
     gl_FragColor=vec4(uSunCol*a,1.0);}`});
  const BEAMS_MAX=16,beams=new THREE.InstancedMesh(beamGeo,beamMat,BEAMS_MAX);beams.count=0;beams.frustumCulled=false;beams.name='sunBeams';group.add(beams);
  beams.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BEAMS_MAX*3),3);
  let beamList=[];
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),pos=new THREE.Vector3(),axis=new THREE.Vector3(),xAxis=new THREE.Vector3(),zAxis=new THREE.Vector3();
  let time=0,light=1,lastCells=null,beamT=0,lastBeams=null;
  function reset(next,o={}){
   const old=spouts;
   name=next;if(!o.fade){bolts=[];flash=0;}strikes=0;strikeT=3+rand()*4;spouts=[];light=o.timeMode==='night'?.3:o.timeMode==='dawn'||o.timeMode==='dusk'?.72:1;
   boltGeo.setDrawRange(0,0);boltMesh.visible=false;
   // Build 303: o.fade - the sky turns over gradually; a waterspout under a dissolving cell stays until it has gone
   const keep=o.fade?old.filter(s=>s.cell.leaving&&(s.cell.fade??1)>.05):[];
   const sp=SPOUTS[name],cells=(o.cells||[]).filter(c=>c.cb&&!c.front&&!c.leaving);
   if(sp&&cells.length){let n=sp[0]+(rand()<sp[1]?1:0);
    for(let i=0;i<n&&i<2;i++){const c=cells[(i*2+1)%cells.length],a=rand()*6.283;
     spouts.push({cell:c,ox:Math.cos(a)*c.radius*.55,oz:Math.sin(a)*c.radius*.55,wx:(rand()-.5)*3,wz:(rand()-.5)*3,top:c.base+30,seen:false,index:i});}
   }
   for(const s of keep)if(spouts.length<2)spouts.push(s);
   spouts.forEach((s,i)=>s.index=i);
   if(!o.fade)beamMat.uniforms.uStrength.value=BEAMS[name]?.[1]||0;
   lastCells=null;beamT=0;
  }
  function spoutPos(s){return {x:s.cell.x+s.ox,z:s.cell.z+s.oz};}
  // a waterspout drops from a cell once it has built (fade .55-.95) and lifts away as the cell dissolves
  function spoutFade(s){const f=s.cell.fade??1;return s.cell.leaving?clamp(f/.6):clamp((f-.55)/.4);}
  function layoutCurtains(cells){
   curtainList=[];
   for(const c of cells){if(!c.cb&&!c.shower)continue;
    const n=c.cb?(c.front?4:5):3;
    for(let j=0;j<n&&curtainList.length<CURTAINS;j++){const a=j*2.4+c.seed,r=c.radius*(.15+.45*hash(j*5+c.seed));
     curtainList.push({cell:c,ox:Math.cos(a)*r,oz:Math.sin(a)*r,w:c.radius*(.55+.35*hash(j+c.seed*3)),dark:c.cb?(c.top>3600?.72:.86):1,seed:hash(c.seed*7+j)});}
   }
   curtains.count=curtainList.length;
   curtainList.forEach((k,i)=>curtains.instanceColor.setXYZ(i,k.dark,k.cell.fade??1,k.seed));curtains.instanceColor.needsUpdate=true;
  }
  // beams hang under real clouds (`anchors`: the visible cloud groups, {x,y,z,r}); a share of them, by a hash of
  // their position so a cloud keeps its beam, 1.2-7.5 km from the camera
  function placeBeams(camera,sunDir,anchors){
   beamList=[];beams.count=0;const b=BEAMS[name]||(beamMat.uniforms.uStrength.value>.02?lastBeams:null);   // fading out: keep the last share
   if(BEAMS[name])lastBeams=BEAMS[name];
   if(!b||light<.5||sunDir.y<.08)return;
   const dir=axis.copy(sunDir).normalize(),slant=Math.max(.22,dir.y);
   for(const a of anchors){
    if(beamList.length>=BEAMS_MAX)break;
    const d=Math.hypot(a.x-camera.position.x,a.z-camera.position.z),h=hash(Math.round(a.x*.01)*7.3+Math.round(a.z*.01)*3.1);
    if(d<1200||d>7500||h>b[0])continue;
    const top=Math.max(150,a.y-a.r*.15);
    beamList.push({top:[a.x,top,a.z],len:top/slant,w:Math.max(160,a.r*(.5+.5*hash(h*91))),seed:hash(h*17+3)});
   }
   beams.count=beamList.length;
   beamList.forEach((k,i)=>beams.instanceColor.setXYZ(i,k.seed,0,0));
   beams.instanceColor.needsUpdate=true;
  }
  // per frame. ctx: {cells, sunDir (Vector3, toward the sun), sunColor, base (cloud base m), fog (THREE.Fog), seaY(x,z)}
  function update(dt,camera,ctx={}){
   time+=dt;const events=[],cells=ctx.cells||[];
   // lightning: pick a thunderhead, preferably one in sight
   const rate=RATE[name],cb=cells.filter(c=>c.cb&&(c.fade??1)>.6);   // a building thunderhead starts to flash once it has grown
   if(rate&&cb.length){
    strikeT-=dt;
    if(strikeT<=0){
     strikeT=rate[0]+rand()*(rate[1]-rate[0]);
     const near=cb.map(c=>({c,d:Math.hypot(c.x-camera.position.x,c.z-camera.position.z)})).sort((a,b)=>a.d-b.d);
     const pickIndex=Math.min(near.length-1,Math.floor(Math.pow(rand(),1.6)*near.length)),c=near[pickIndex].c;
     const a=rand()*6.283,r=c.radius*rand()*.6,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,cloudOnly=rand()<.3;
     const from=[x,c.base+40+rand()*(cloudOnly?c.top*.4:120),z],to=cloudOnly?[x+(rand()-.5)*c.radius,from[1]+c.radius*.3,z+(rand()-.5)*c.radius]:[x+(rand()-.5)*c.radius*.4,ctx.seaY?ctx.seaY(x,z):0,z+(rand()-.5)*c.radius*.4];
     const b=strike(from,to,cloudOnly),dist=Math.hypot(b.mid[0]-camera.position.x,b.mid[1]-camera.position.y,b.mid[2]-camera.position.z);
     b.dist=dist;events.push({kind:cloudOnly?'cloud':'bolt',x:b.mid[0],y:b.mid[1],z:b.mid[2],dist,cell:c});
    }
   }
   let f=0;
   for(const b of bolts){b.t+=dt;const d=b.dist??Math.hypot(b.mid[0]-camera.position.x,b.mid[2]-camera.position.z);f=Math.max(f,pulse(b.t,b)*clamp(1.35-d/7500,.12,1)*(b.cloudOnly?.6:1));}
   bolts=bolts.filter(b=>b.t<b.life);flash=f;
   writeBolts(camera);
   // rain curtains under the cells (cells may move: front lines)
   if(cells!==lastCells||cells.length!==(lastCells?.length??-1)){layoutCurtains(cells);lastCells=cells;}
   const fog=ctx.fog;
   for(const u of [curtainMat.uniforms,...spoutMats.map(m=>m.uniforms)]){u.uTime.value=time;u.uLight.value=light;if(fog){u.uFogColor.value.copy(fog.color);u.uFogNear.value=fog.near;u.uFogFar.value=fog.far;}}
   curtainMat.uniforms.uFlash.value=flash;
   for(let i=0;i<curtains.count;i++){const k=curtainList[i],x=k.cell.x+k.ox,z=k.cell.z+k.oz,h=k.cell.base+40;
    const yaw=Math.atan2(camera.position.x-x,camera.position.z-z);q.setFromAxisAngle(axis.set(0,1,0),yaw);
    m4.compose(pos.set(x,-2,z),q,sc.set(k.w,h,1));m4.multiply(shear);curtains.setMatrixAt(i,m4);}
   if(curtains.count){curtains.instanceMatrix.needsUpdate=true;
    let faded=false;for(let i=0;i<curtains.count;i++){const f=curtainList[i].cell.fade??1;if(curtains.instanceColor.getY(i)!==f){curtains.instanceColor.setY(i,f);faded=true;}}
    if(faded)curtains.instanceColor.needsUpdate=true;}
   spouts=spouts.filter(s=>!(s.cell.leaving&&(s.cell.fade??1)<=.02));
   // waterspouts drift with their cell and wander a little
   spoutMeshes.forEach((mesh,i)=>{const s=spouts[i];mesh.visible=!!s;sprays[i].forEach(p=>p.visible=!!s);if(!s)return;
    s.ox+=s.wx*dt;s.oz+=s.wz*dt;if(Math.hypot(s.ox,s.oz)>s.cell.radius*.8){s.wx*=-1;s.wz*=-1;}
    const p=spoutPos(s),h=s.cell.base+30;mesh.position.set(p.x,0,p.z);mesh.scale.set(1,h,1);mesh.updateMatrix();
    const u=spoutMats[i].uniforms,sf=spoutFade(s);u.uFade.value=sf;u.uTop.value=48+s.cell.radius*.02;u.uBottom.value=8;u.uBend.value=Math.min(60,h*.05);u.uSeed.value=s.index*13.7;
    sprays[i].forEach((sp,j)=>{const a=j*1.57+time*.7;sp.position.set(p.x+Math.cos(a)*20,12+8*Math.sin(time*1.3+j),p.z+Math.sin(a)*20);const sz=70+20*Math.sin(time*2+j);sp.scale.set(sz,sz*.7,1);sp.material.opacity=.42*light*sf;});
   });
   // sun beams: slanted along the sun, anchored to a world grid around the camera
   {const target=BEAMS[name]?.[1]||0,u=beamMat.uniforms.uStrength;u.value+=(target-u.value)*Math.min(1,dt/9);if(Math.abs(target-u.value)<.002)u.value=target;}   // beams come and go with the cloud
   if(ctx.sunDir){
    beamT-=dt;if(beamT<=0){beamT=1.5;placeBeams(camera,ctx.sunDir,ctx.anchors||[]);}
    if(ctx.sunColor)beamMat.uniforms.uSunCol.value.copy(ctx.sunColor);beamMat.uniforms.uSunDir.value.copy(ctx.sunDir);beamMat.uniforms.uTime.value=time;
    for(let i=0;i<beams.count;i++){const k=beamList[i];
     const dn=axis.copy(ctx.sunDir).normalize().negate();   // beam runs from the cloud base away from the sun
     toCam.set(camera.position.x-k.top[0],camera.position.y-k.top[1],camera.position.z-k.top[2]);
     xAxis.crossVectors(dn,toCam).normalize();zAxis.crossVectors(xAxis,dn).normalize();
     m4.makeBasis(xAxis.multiplyScalar(k.w),dn.clone().negate().multiplyScalar(k.len),zAxis);m4.setPosition(k.top[0],k.top[1],k.top[2]);beams.setMatrixAt(i,m4);}
    if(beams.count)beams.instanceMatrix.needsUpdate=true;
   }
   beams.visible=beams.count>0&&light>.5;
   return {events,flash};
  }
  // waterspout hazard at a point: 1 in the funnel, fading to 0 at 380 m; d = horizontal distance to the nearest funnel
  function hazard(p){
   let k=0,d=Infinity;
   for(const s of spouts){const c=spoutPos(s),h=s.cell.base+30;if(p.y>h+60)continue;
    const y=clamp(p.y/h),bend=Math.min(60,h*.05),ax=c.x+Math.sin(y*2.6+time*.35+s.index*13.7)*bend*y*(1-y)*2,az=c.z+Math.cos(y*1.9+time*.27+s.index*13.7)*bend*y*(1-y)*1.4;
    const dd=Math.hypot(p.x-ax,p.z-az);d=Math.min(d,dd);k=Math.max(k,clamp(1-(dd-25)/355)*spoutFade(s));}
   return {k:k*k,d};
  }
  return {group,reset,update,strike,hazard,boltMesh,curtains,beams,spoutMeshes,
   get flash(){return flash;},get spouts(){return spouts.map(s=>({...spoutPos(s),top:s.cell.base+30,seen:s.seen,ref:s}));},
   report:()=>({name,strikes,bolts:bolts.length,curtains:curtains.count,spouts:spouts.length,beams:beams.count,flash:+flash.toFixed(3),boltTris:boltGeo.drawRange.count/3}),
   dispose(){scene.remove(group);boltGeo.dispose();boltMat.dispose();curtainGeo.dispose();curtainMat.dispose();spoutGeo.dispose();spoutMats.forEach(m=>m.dispose());
    sprays.flat().forEach(s=>s.material.dispose());beamGeo.dispose();beamMat.dispose();}};
 }
 const api={create,bolt,boltPath,RATE,SPOUTS,BEAMS};
 root.StormFX=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

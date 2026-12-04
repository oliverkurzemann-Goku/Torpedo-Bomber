/* Local maritime weather for the Pacific game. Distances/effects are gameplay
 * curves; CB cells are world-anchored and leave a clear carrier recovery zone.
 * Build 302 ("the Pacific weather is far too dull, it must be much more dramatic"): more and taller cells with
 * dark bases and sunlit tops, a typhoon, squall lines that move in across the sea (front cells), and a background
 * turbulence in heavy weather. Cloud parts are stored relative to their cell so a cell can move. */
(function(root){
 'use strict';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const hash=n=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v);};
 const COUNT={storm:5,typhoon:7,squall:3,scattered:4,broken:1};
 function cellsFor(name,home=0,targets=[]){
  const count=COUNT[name]||0;   // Build 301: scattered showers - four shower towers with sun between them
  const goal=targets.find(t=>Math.hypot((t.x??t.pos?.[0]??0)-home,t.z??t.pos?.[2]??0)>3000)||{x:home+6500,z:1700};
  const gx=goal.x??goal.pos[0],gz=goal.z??goal.pos[2];
  const heavy=name==='storm'||name==='typhoon';
  const made=[];
  return Array.from({length:count},(_,i)=>{
   let x,z;
   const radius=name==='broken'?650:name==='scattered'?560+i*90:name==='typhoon'?1050+i*90:name==='storm'?950+i*110:850+i*140;
   if(i<3||!heavy){
    x=home+(gx-home)*(.48+i*.20);z=gz*(.48+i*.20)+(i%2?-1:1)*(450+i*750);
    if(Math.hypot(x-home,z)<3500){x=home+3900+i*1600;z+=650;}
   }else{   // Build 302: the extra storm cells stand around the fleet, 4.6-8.5 km out, so a storm is in view wherever you look; never on top of another cell
    const extra=count-3,seed=name==='typhoon'?5:1;
    for(let k=0;k<24;k++){
     const a=.9+(i-3)*Math.PI*2/extra+hash(i*13+seed+k*7)*.9+k*.37,r=4600+hash(i*3+7+k)*3900;
     x=home+Math.cos(a)*r;z=Math.sin(a)*r;
     if(made.every(c=>Math.hypot(c.x-x,c.z-z)>c.radius+radius+400))break;
    }
   }
   if(name==='scattered'){x+=(hash(i*7+3)-.5)*2600;z+=(hash(i*5+1)-.5)*3200;if(Math.hypot(x-home,z)<3200)x+=2400;}
   const cb=name!=='broken'&&name!=='scattered';
   const cell={x,z,radius,
    base:name==='scattered'?520:name==='typhoon'?260+i*25:420+i*80,
    top:name==='broken'?2400:name==='scattered'?2300+i*260:name==='typhoon'?3800+i*300:name==='storm'?4200+i*420:3200+i*400,
    cb,shower:name==='scattered',seed:i+4,vx:0,vz:0};
   made.push(cell);return cell;
  });
 }
 // Build 303: `mix` {from,k} blends from the previous weather's general rain/base/turbulence while a front passes,
 // and a cell's `fade` (0..1, building or dissolving) scales what it does
 function sample(name,cells,banks,pos,mix=null){
  let intensity=0,fog=0,rain=0,warning='',nearest=Infinity;
  for(const c of cells){
   const fade=c.fade??1;if(fade<.02)continue;
   const d=Math.hypot(pos.x-c.x,pos.z-c.z),vertical=smooth((c.top+300-pos.y)/500);
   const core=smooth(1-d/c.radius)*vertical*fade;
   if(c.cb)intensity=Math.max(intensity,core);
   if(pos.y<c.base+180)rain=Math.max(rain,smooth(1-d/(c.radius*1.6))*(c.cb?1.8:c.shower?1.2:.25)*fade);
   if(c.cb&&fade>.5&&pos.y<c.top+300&&d-c.radius<nearest){nearest=d-c.radius;warning=core>.15?'INSIDE CB — EXIT THE CELL':d<c.radius+1800?(c.front?'SQUALL LINE AHEAD — FLY AROUND OR BELOW':'CB AHEAD — FLY AROUND'):'';}
  }
  for(const b of banks){const d=Math.hypot(pos.x-b.x,pos.z-b.z)/b.radius;
   fog=Math.max(fog,smooth(1-d)*smooth((190-pos.y)/140)*(b.fade??1));
  }
  let w=root.FlightOps?.wx(name)||{rain:0,base:620};
  if(mix&&mix.k<1&&mix.from!==name){const a=root.FlightOps?.wx(mix.from)||{rain:0,base:620},k=smooth(mix.k);
   w={rain:a.rain+(w.rain-a.rain)*k,base:a.base+(w.base-a.base)*k,turb:(a.turb||0)+((w.turb||0)-(a.turb||0))*k};}
  const below=smooth((w.base+180-pos.y)/200);
  const front=.35+.30*(Math.sin(pos.x*.0006+pos.z*.00023)+1)/2;
  rain=Math.max(rain,w.rain*below*front);
  const turb=(w.turb||0)*smooth((w.base+1500-pos.y)/900);   // Build 302: heavy weather is rough below and around the cloud, not only in a cell
  return {intensity,fog,rain,warning,turb,far:intensity>.02?Math.max(140,1800*(1-intensity)):fog>.02?Math.max(250,3000*(1-fog)):Infinity};
 }
 // the cloud parts of one cell, relative to it (a front cell moves; its parts move with it)
 function cellParts(c){
  const out=[],heavy=c.cb&&c.top>3600;
  for(let level=0;level<6;level++)for(let j=0;j<4;j++){
   const a=j*Math.PI/2+level*.47,r=c.radius*(level<2?.48:.30),h=c.base+(c.top-c.base)*level/6;
   // Build 302: a heavy cell is near-black underneath and sunlit on top (the contrast is what reads as a thunderhead)
   const shade=c.cb?(heavy?.3+level*.12:.4+level*.085):(c.shower?.62:.56)+level*.057;
   const wide=c.shower?1.55-level*.11:1.02;   // Build 302: a shower tower is broad at the base and narrows to a cauliflower top (it read as a pillar)
   out.push({cell:c,ox:Math.cos(a)*r,oz:Math.sin(a)*r,y:h,w:c.radius*(wide+hash(level*9+j+c.seed)*.3),h:c.radius*(c.shower?1.05:.78),shade:c.shower?.5+level*.09:shade});
  }
  const spread=heavy?2.2:1.5;   // the anvil spreads wide at the top of a thunderhead
  for(let j=0;j<6;j++)out.push({cell:c,ox:(j-2.5)*c.radius*.52*spread/1.5,oz:(hash(j+44)-.5)*c.radius*(heavy?1.6:1),y:c.top,
   w:c.radius*spread,h:c.radius*.5,shade:heavy?.94:.86});
  out.push({cell:c,ox:0,oz:0,y:c.base-70,w:c.radius*2.5,h:280,shade:c.cb?(heavy?.2:.36):.48});
  if(c.cb)for(let j=0;j<3;j++){const a=j*2.09+c.seed;   // ragged dark scud under the base
   out.push({cell:c,ox:Math.cos(a)*c.radius*.9,oz:Math.sin(a)*c.radius*.9,y:c.base-140-j*30,w:c.radius*1.1,h:200,shade:heavy?.24:.34});}
  return out;
 }
 function create(THREE,scene,texture){
  const group=new THREE.Group();group.name='maritimeWeather';scene.add(group);
  const capacity=520,cloudGeo=new THREE.PlaneGeometry(1,1);   // Build 303: room for the old and the new sky while a front passes (typhoon + squall line ~410)
  const cloudMat=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.72,depthWrite:false,alphaTest:.005,side:THREE.DoubleSide,fog:true});
  // Elevated cloud towers remain visible above the shallow maritime fog layer;
  // sea-level scenery still follows the unchanged short weather visibility.
  cloudMat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float aFade;varying float vFade;varying float vWeatherHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFade=aFade;vWeatherHeight=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).y;');
   shader.fragmentShader='varying float vFade;varying float vWeatherHeight;\n'+shader.fragmentShader.replace('#include <fog_fragment>',
    'gl_FragColor.a*=vFade;\n#ifdef USE_FOG\nfloat weatherFar=mix(fogFar,max(fogFar,8500.0),smoothstep(250.0,1200.0,vWeatherHeight));float weatherFog=smoothstep(fogNear,weatherFar,fogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,weatherFog);\n#endif');
  };
  cloudMat.customProgramCacheKey=()=> 'maritime-height-fog-303';
  const fadeAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity).fill(1),1);fadeAttr.setUsage(THREE.DynamicDrawUsage);cloudGeo.setAttribute('aFade',fadeAttr);
  const layers=new THREE.InstancedMesh(cloudGeo,cloudMat,capacity);layers.frustumCulled=false;layers.count=0;group.add(layers);
  const drops=1000,positions=new Float32Array(drops*3);
  for(let i=0;i<drops;i++){positions[i*3]=(hash(i*3)-.5)*180;positions[i*3+1]=(hash(i*3+1)-.5)*100;positions[i*3+2]=(hash(i*3+2)-.5)*180;}
  const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const uniforms={uRatio:{value:1},uWet:{value:0},uNear:{value:0},uFar:{value:3000},uFog:{value:new THREE.Color(0x9ba7ac)},
   uLean:{value:0},uStreak:{value:0}};
  const rainMat=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:'uniform float uRatio,uStreak;varying float vDepth;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vDepth=-p.z;gl_Position=projectionMatrix*p;gl_PointSize=clamp(28.0/max(1.0,-p.z),0.8,2.0)*uRatio*(1.0+uStreak);}',
   fragmentShader:'uniform float uWet,uNear,uFar,uLean,uStreak;uniform vec3 uFog;varying float vDepth;void main(){vec2 p=gl_PointCoord-0.5;p.x=(p.x-p.y*uLean)*(1.6+3.4*uStreak);float a=(1.0-smoothstep(0.12,0.5,length(p)))*min(0.58,0.20+uWet*0.15);if(a<0.02)discard;float f=smoothstep(uNear,uFar,vDepth);gl_FragColor=vec4(mix(vec3(0.72,0.78,0.81),uFog,f),a*(1.0-f));}'});
  const rainMesh=new THREE.Points(rainGeo,rainMat);rainMesh.name='fineMaritimeRain';rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
  const dummy=new THREE.Object3D(),color=new THREE.Color(),lastCamera=new THREE.Vector3(),drift=new THREE.Vector3();
  let cells=[],banks=[],parts=[],name='clear',time=0,exposure=0,damageTimer=0,lastWet=0,cameraReady=false,mix=null,fadeSecs=0;
  function rebuild(){
   parts=[];
   for(const c of cells)if(!c.leaving)parts.push(...cellParts(c));
   for(const b of banks)for(let j=0;j<14;j++){
    const a=j*2.399,r=Math.sqrt((j+.5)/14)*b.radius;
    parts.push({cell:b,bank:true,ox:Math.cos(a)*r,oz:Math.sin(a)*r,y:35+hash(j+7)*45,w:950,h:150,shade:.82});
   }
   for(const c of cells)if(c.leaving)parts.push(...cellParts(c));   // dissolving cells last: if the pool is full they go first
   layers.count=Math.min(capacity,parts.length);layers.visible=parts.length>0;
   for(let i=0;i<layers.count;i++){const p=parts[i];color.setRGB(p.shade,p.shade*1.015,p.shade*1.03);layers.setColorAt(i,color);}
   if(layers.instanceColor)layers.instanceColor.needsUpdate=true;
  }
  // Build 303 (user: "the mission suddenly turned to haze"): opts.fade (seconds) turns the sky over gradually - the
  // old cells and fog banks dissolve while the new ones build, and the general rain eases from one weather to the next
  function reset(next,home=0,targets=[],opts={}){
   const fronts=opts.keepFronts?cells.filter(c=>c.front&&!c.leaving):[],secs=opts.fade||0,prev=name;
   const old=secs>0?cells.filter(c=>!(c.front&&opts.keepFronts)).concat(banks.map(b=>({...b,bank:true}))).filter(c=>(c.fade??1)>.02):[];
   name=next;exposure=damageTimer=0;cameraReady=false;if(!secs)time=0;
   const fresh=cellsFor(name,home,targets);
   // Build 302: sea fog only in calm grey weather - in a squall, a storm or a typhoon the flat fog banks hid the high sea
   const newBanks=['fog','lowcloud','rain'].includes(name)?[{x:home+3100,z:-1900,radius:1700},{x:home+5800,z:2400,radius:1900}]:[];
   if(secs>0){
    for(const c of old){c.leaving=true;c.fadeRate=-(c.fade??1)/secs;}
    for(const c of fresh)c.fade=0,c.fadeRate=1/secs;
    for(const b of newBanks)b.fade=0,b.fadeRate=1/secs;
    mix={from:mix&&mix.k<1?mix.from:prev,k:0,rate:1/secs};fadeSecs=secs;
   }else{mix=null;fadeSecs=0;}
   cells=fresh.concat(fronts).concat(old.filter(c=>!c.bank));
   banks=newBanks.concat(old.filter(c=>c.bank));
   rebuild();rainMesh.visible=false;
  }
  // Build 302: a squall line - a row of thunderheads that moves in across the sea at `speed` m/s along (dx,dz)
  function addFront({x,z,dx,dz,speed=30,count=4,spacing=1700,radius=1000,top=4600,base=380}){
   const L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,made=[];
   for(let i=0;i<count;i++){const o=(i-(count-1)/2)*spacing+(hash(i*31+x)-.5)*500;
    made.push({x:x-uz*o+ux*(hash(i*17)-.5)*600,z:z+ux*o+uz*(hash(i*19)-.5)*600,radius:radius*(.85+hash(i*7+z)*.35),base,top:top*(.85+hash(i*11)*.3),
     cb:true,shower:false,front:true,seed:40+i,vx:ux*speed,vz:uz*speed});}
   cells=cells.concat(made);rebuild();return made;
  }
  function clearFronts(){if(cells.some(c=>c.front)){cells=cells.filter(c=>!c.front);rebuild();}}
  function conditions(pos){return sample(name,cells,banks,pos,mix);}
  function render(dt,camera,renderer,budget={rain:1},windX=0,windZ=0){
   time+=dt;
   let moved=false;
   for(const c of cells)if(c.vx||c.vz){c.x+=c.vx*dt;c.z+=c.vz*dt;moved=true;}
   if(mix){mix.k=Math.min(1,mix.k+mix.rate*dt);if(mix.k>=1)mix=null;}
   let gone=false;
   for(const c of cells.concat(banks))if(c.fadeRate){c.fade=clamp((c.fade??1)+c.fadeRate*dt);if(c.fade<=0&&c.leaving)gone=true;else if(c.fade>=1&&!c.leaving){c.fade=1;c.fadeRate=0;}}
   if(gone){cells=cells.filter(c=>!(c.leaving&&c.fade<=0));banks=banks.filter(b=>!(b.leaving&&b.fade<=0));rebuild();}
   if(moved){const before=cells.length;cells=cells.filter(c=>!c.front||Math.hypot(c.x-camera.position.x,c.z-camera.position.z)<16000);if(cells.length!==before)rebuild();}
   const s=conditions(camera.position);lastWet=s.rain;
   for(let i=0;i<layers.count;i++){
    const p=parts[i],bx=p.cell?p.cell.x+p.ox:p.ox,bz=p.cell?p.cell.z+p.oz:p.oz,f=smooth(p.cell?.fade??1);
    // a building cell grows upward from its base, a dissolving one thins out and sinks a little
    const rise=p.cell&&!p.bank?(1-f)*(p.cell.leaving?-.12:-.35)*(p.y-p.cell.base):0;
    dummy.position.set(bx+Math.sin(time*.025+i)*12,p.y+rise,bz);
    dummy.quaternion.copy(camera.quaternion);dummy.scale.set(p.w*(.75+.25*f),p.h*(.6+.4*f),1);dummy.updateMatrix();layers.setMatrixAt(i,dummy.matrix);
    fadeAttr.setX(i,f);
   }
   if(layers.count){layers.instanceMatrix.needsUpdate=true;fadeAttr.needsUpdate=true;}
   rainMesh.visible=s.rain>.015;
   if(!rainMesh.visible){lastCamera.copy(camera.position);cameraReady=true;return s;}
   if(cameraReady)drift.subVectors(camera.position,lastCamera);else drift.set(0,0,0);
   lastCamera.copy(camera.position);cameraReady=true;
   // World-relative falling droplets; a large camera cut reseeds the local field.
   if(drift.length()>300)drift.set(0,0,0);
   for(let i=0;i<drops;i++){
    const k=i*3;positions[k]+=windX*dt-drift.x;positions[k+1]-=drift.y+(24+s.rain*10)*dt;positions[k+2]+=windZ*dt-drift.z;
    positions[k]=((positions[k]+90)%180+180)%180-90;positions[k+1]=((positions[k+1]+50)%100+100)%100-50;positions[k+2]=((positions[k+2]+90)%180+180)%180-90;
   }
   rainMesh.position.copy(camera.position);rainGeo.attributes.position.needsUpdate=true;
   rainGeo.setDrawRange(0,Math.ceil(drops*clamp(s.rain*.8,.18,1)*(budget.rain??1)));
   uniforms.uWet.value=s.rain;uniforms.uRatio.value=renderer.getPixelRatio();
   const right=camera.matrixWorld?.elements;
   uniforms.uLean.value=right?clamp((windX*right[0]+windZ*right[2])/18,-.65,.65):0;
   uniforms.uStreak.value=windX||windZ?clamp(.45+s.rain*.42):0;
   if(scene.fog){uniforms.uNear.value=scene.fog.near;uniforms.uFar.value=scene.fog.far;uniforms.uFog.value.copy(scene.fog.color);}
   return s;
  }
  function disturb(p,dt,hit){
   const s=conditions(p.pos);if(!p.alive||p.onDeck||p.onGround)return s;
   const k=s.intensity;
   if(k>.03){
    p.rollVel=(p.rollVel||0)+Math.sin(time*4.1)*k*.35*dt;
    p.pitchVel=(p.pitchVel||0)+Math.cos(time*3.7)*k*.18*dt;
    const vertical=(Math.sin(time*1.9)*7-2.5)*k;p.pos.y+=vertical*dt;p.vSpeed+=vertical;
   }
   const t=s.turb*(1-k);   // Build 302: rough air in heavy weather - small, irregular kicks the pilot has to fly through
   if(t>.01){
    p.rollVel=(p.rollVel||0)+(Math.sin(time*2.3+1.7)*.6+Math.sin(time*5.9)*.4)*t*.3*dt;
    p.pitchVel=(p.pitchVel||0)+(Math.sin(time*3.1)*.5+Math.sin(time*7.3+.4)*.5)*t*.12*dt;
    p.pos.y+=(Math.sin(time*1.3)*2.4+Math.sin(time*4.7+2)*1.2)*t*dt;
   }
   exposure=k>.55?exposure+dt:Math.max(0,exposure-dt*2);damageTimer-=dt;
   if(k>.55&&exposure>4&&damageTimer<=0){damageTimer=2;hit?.(3*k);}
   return s;
  }
  return {reset,render,conditions,disturb,addFront,clearFronts,rainMesh,group,layers,get cells(){return cells;},get banks(){return banks;},get name(){return name;},get blending(){return !!mix||cells.some(c=>c.fadeRate)||banks.some(b=>b.fadeRate);},
   report:()=>({cells:cells.filter(c=>!c.leaving).length,leaving:cells.filter(c=>c.leaving).length,cb:cells.filter(c=>c.cb&&!c.leaving).length,fronts:cells.filter(c=>c.front).length,banks:banks.length,puffs:layers.count,draws:2,rain:lastWet,exposure}),
   dispose(){scene.remove(group,rainMesh);cloudGeo.dispose();cloudMat.dispose();rainGeo.dispose();rainMat.dispose();}};
 }
 root.MaritimeWeather={create,cellsFor,sample,cellParts};if(typeof module==='object'&&module.exports)module.exports=root.MaritimeWeather;
})(typeof window==='undefined'?globalThis:window);

/* Local maritime weather for the Pacific game. Distances/effects are gameplay
 * curves; CB cells are world-anchored and leave a clear carrier recovery zone.
 * Build 302 ("the Pacific weather is far too dull, it must be much more dramatic"): more and taller cells with
 * dark bases and sunlit tops, a typhoon, squall lines that move in across the sea (front cells), and a background
 * turbulence in heavy weather. Cloud parts are stored relative to their cell so a cell can move.
 * Build 304 (user, a cockpit photo of towering cumulus: "that is not heavy rain ... more dramatic"): the parts are lit
 * cauliflower billows (atlas with normals), drawn far to near, the tower lit as one body; small cumulus between the towers;
 * heavy showers are six towers; under a shower the rain closes the view in and falls as visible streaks.
 * Build 305 (user: "wilder, not milder - proper rotten weather"): no fair-weather cumulus in heavy showers, a wall of rain
 * (~400 m) under a tower, denser and more opaque rain streaks. */
(function(root){
 'use strict';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const hash=n=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v);};
 const COUNT={storm:5,typhoon:7,squall:6,scattered:4,broken:1};   // Build 304: heavy showers are six towers, three of them round the fleet
 function cellsFor(name,home=0,targets=[]){
  const count=COUNT[name]||0;   // Build 301: scattered showers - four shower towers with sun between them
  const goal=targets.find(t=>Math.hypot((t.x??t.pos?.[0]??0)-home,t.z??t.pos?.[2]??0)>3000)||{x:home+6500,z:1700};
  const gx=goal.x??goal.pos[0],gz=goal.z??goal.pos[2];
  const heavy=name==='storm'||name==='typhoon',ring=heavy||name==='squall';
  const made=[];
  return Array.from({length:count},(_,i)=>{
   let x,z;
   const radius=name==='broken'?650:name==='scattered'?560+i*90:name==='typhoon'?1150+i*90:name==='storm'?1100+i*110:1050+i*110;
   if(i<3||!ring){
    x=home+(gx-home)*(.48+i*.20);z=gz*(.48+i*.20)+(i%2?-1:1)*(450+i*750);
    if(Math.hypot(x-home,z)<3500){x=home+3900+i*1600;z+=650;}
   }else{   // Build 302: the extra storm cells stand around the fleet, 4.6-8.5 km out, so a storm is in view wherever you look; never on top of another cell
    const extra=count-3,seed=name==='typhoon'?5:name==='squall'?3:1;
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
    top:name==='broken'?2400:name==='scattered'?2300+i*260:name==='typhoon'?3800+i*300:name==='storm'?4200+i*420:3000+i*380,
    cb,shower:name==='scattered',seed:i+4,vx:0,vz:0};
   made.push(cell);return cell;
  });
 }
 // Build 304: small cumulus between the towers (the photo: a sky full of heaped cloud, not grey smudges), anchored like the cells
 const SMALL={squall:0,storm:9,scattered:12,broken:10};   // Build 305: none in a downpour - fair-weather cumulus under a slate overcast looked wrong
 function smallFor(name,home=0){
  return Array.from({length:SMALL[name]||0},(_,i)=>{const a=hash(i*7.3+2)*Math.PI*2,r=2200+hash(i*3.1+5)*9000,R=380+hash(i*5.7)*320;
   return {x:home+Math.cos(a)*r,z:Math.sin(a)*r,radius:R,base:name==='storm'?650:780,top:(name==='storm'?650:780)+R*(1.3+hash(i*9.1)*1.4),cb:false,shower:false,small:true,seed:60+i,vx:0,vz:0};});
 }
 // Build 303: `mix` {from,k} blends from the previous weather's general rain/base/turbulence while a front passes,
 // and a cell's `fade` (0..1, building or dissolving) scales what it does
 function sample(name,cells,banks,pos,mix=null){
  let intensity=0,fog=0,rain=0,warning='',nearest=Infinity,shower=0;
  for(const c of cells){
   const fade=c.fade??1;if(fade<.02||c.small)continue;
   const d=Math.hypot(pos.x-c.x,pos.z-c.z),vertical=smooth((c.top+300-pos.y)/500);
   const core=smooth(1-d/c.radius)*vertical*fade;
   if(c.cb)intensity=Math.max(intensity,core);
   if(pos.y<c.base+180){const r=smooth(1-d/(c.radius*1.6))*(c.cb?1.8:c.shower?1.2:.25)*fade;rain=Math.max(rain,r);shower=Math.max(shower,r);}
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
  // Build 304: under a shower the rain itself closes the view in (between the showers you see the towers far off)
  const wet=shower>.25?Math.max(220,2000-shower*1200):Infinity;   // Build 305/306: a wall of rain under a tower (306: down to 220 m)
  return {intensity,fog,rain,warning,turb,far:Math.min(wet,intensity>.02?Math.max(140,1800*(1-intensity)):fog>.02?Math.max(250,3000*(1-fog)):Infinity)};
 }
 // the cloud parts of one cell, relative to it (a front cell moves; its parts move with it)
 // Build 304 (user, with a photo of towering cumulus from a cockpit: "that is not heavy rain ... more dramatic"): every part is a
 // lit cauliflower billow (see makeBillows); a tower has a flat dark base, a body of billows and a crown of smaller turrets.
 // `shade` is now the albedo of the part (the light does the rest): the underside stays dark, the tops are white.
 function cellParts(c){
  const out=[],heavy=c.cb&&c.top>3600,H=c.top-c.base,R=c.radius,sd=c.seed;
  const N=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};   // the part's place on the tower's surface (lights the tower as one body)
  if(c.small){   // a small heaped cumulus: a few billows and a crown
   for(let j=0;j<6;j++){const a=j*1.05+sd,t=j<3?0:.22;out.push({cell:c,ox:Math.cos(a)*R*(t?.25:.45),oz:Math.sin(a)*R*(t?.25:.45),y:c.base+H*(.28+t),w:R*(t?1:1.2),h:R*(t?.9:.8),shade:.84+.16*(t?1:0),v:(j+sd)%8,n:N(Math.cos(a),t-.15,Math.sin(a))});}
   out.push({cell:c,ox:0,oz:0,y:c.base+H*.62,w:R*.85,h:R*.75,shade:1,v:sd%8,n:[0,1,0]});
   return out;}
  const levels=Math.max(4,Math.min(7,Math.round(H/(R*.6))));
  for(let k=0;k<levels;k++){const t=k/(levels-1),n=5;
   for(let j=0;j<n;j++){const a=j*Math.PI*2/n+k*.83+sd*1.3+hash(k*5+j+sd)*.6,r=R*(.5-.22*t)*(.8+.4*hash(j*3+k+sd));
    const w=R*(c.shower?1.45-.55*t:1.3-.45*t)*(.85+.3*hash(k*9+j+sd));
    // Build 302: a heavy cell is dark underneath and sunlit on top; the albedo rises with height (self-shadow inside the tower)
    const shade=c.cb?(heavy?.42:.48)+.52*t:(c.shower?.6:.56)+.4*t;
    out.push({cell:c,ox:Math.cos(a)*r,oz:Math.sin(a)*r,y:c.base+H*(.06+.74*t+(hash(k*11+j*7+sd)-.5)*.13),w,h:w*.82,shade:Math.min(1,shade),v:(k*5+j+sd)%8,
     n:N(Math.cos(a),(t-.45)*1.3,Math.sin(a))});}
  }
  // bulges on the flanks (a real tower is lumpy, not a column)
  for(let j=0;j<4;j++){const a=j*1.57+sd*2.1+hash(j+sd*7),t=.25+.45*hash(j*13+sd);
   out.push({cell:c,ox:Math.cos(a)*R*.78,oz:Math.sin(a)*R*.78,y:c.base+H*(.08+.74*t),w:R*(.7+.25*hash(j*5+sd)),h:R*.6,shade:.6+.35*t,v:(j+sd*3)%8,n:N(Math.cos(a),t-.4,Math.sin(a))});}
  // the crown: smaller billows bulging out round the top (what makes a tower read as cumulus, not as a pillar)
  const crown=c.cb||c.shower?10:6;
  for(let j=0;j<crown;j++){const a=j*2.399+sd*1.7,r=R*(.18+.3*hash(j*3+sd)),k=hash(j*7+sd*5);
   out.push({cell:c,ox:Math.cos(a)*r,oz:Math.sin(a)*r,y:c.base+H*(.74+.26*k),w:R*(.45+.35*hash(j+sd*11)),h:R*(.42+.3*k),shade:.97,v:(j+3)%8,n:N(Math.cos(a)*.7,.8+k*.4,Math.sin(a)*.7)});}
  if(heavy)for(let j=0;j<9;j++){const a=j*2.399+sd,r=R*(.35+.95*hash(j*17+sd));   // the anvil spreads wide at the top of a thunderhead
   out.push({cell:c,ox:Math.cos(a)*r*1.3,oz:Math.sin(a)*r,y:c.top+R*(.05+.12*hash(j+sd)),w:R*(1.2+.4*hash(j*3+sd)),h:R*.55,shade:.98,v:(j+sd)%8,n:N(Math.cos(a)*.5,1,Math.sin(a)*.5)});}
  for(let j=0;j<4;j++){const a=j*1.57+sd*.7;   // the flat dark base
   out.push({cell:c,ox:Math.cos(a)*R*.4,oz:Math.sin(a)*R*.4,y:c.base+R*.12,w:R*1.15,h:R*.68,shade:c.cb?(heavy?.42:.48):.56,v:(j+6)%8,n:N(Math.cos(a)*.4,-1,Math.sin(a)*.4)});}
  if(c.cb)for(let j=0;j<3;j++){const a=j*2.09+sd;   // ragged dark scud under the base
   out.push({cell:c,ox:Math.cos(a)*R*.7,oz:Math.sin(a)*R*.7,y:c.base-60-j*30,w:R*.75,h:R*.38,shade:heavy?.3:.38,v:(j+5)%8,n:N(Math.cos(a)*.3,-1,Math.sin(a)*.3)});}
  return out;
 }
 // Build 304: a 2x2 atlas of cauliflower billows. RG = the surface normal (x, y), B = thickness, A = density. The colour
 // channels are data for the light in the cloud shader, never shown as colour (no coloured fringe as with the old canvas sprite).
 function makeBillows(THREE){
  const S=128,W=S*2,px=new Uint8Array(W*W*4),h=new Float32Array(S*S);
  const noise=(x,y,s)=>{let v=0,a=.5,f=1;for(let o=0;o<4;o++){const X=x*f+s*7.1,Y=y*f+s*3.3,ix=Math.floor(X),iy=Math.floor(Y),fx=X-ix,fy=Y-iy,
   r=(i,j)=>hash(i*57+j*131+s*17),u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy);
   v+=a*((r(ix,iy)*(1-u)+r(ix+1,iy)*u)*(1-w)+(r(ix,iy+1)*(1-u)+r(ix+1,iy+1)*u)*w);a*=.5;f*=2.03;}return v;};
  for(let cell=0;cell<4;cell++){
   const lobes=[];const n=7+cell;
   for(let i=0;i<n;i++){const t=i/(n-1),a=Math.PI*(.12+.76*t)+(hash(i*3+cell*11)-.5)*.5;   // a dome of lobes over a flatter bottom
    const rr=.13+.08*hash(i*7+cell*5)+(Math.abs(t-.5)<.25?.04:0),d=.14+.05*hash(i+cell*9);
    lobes.push({x:.5+Math.cos(a)*d*1.1,y:.38+Math.sin(a)*d,r:rr});}
   lobes.push({x:.5,y:.4,r:.22},{x:.36,y:.32,r:.16},{x:.64,y:.32,r:.16});
   for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S,v=(y+.5)/S;let m=0;
    for(const L of lobes){const dx=u-L.x,dy=v-L.y,q=L.r*L.r-dx*dx-dy*dy;if(q>0)m=Math.max(m,Math.sqrt(q));}
    const n2=noise(u*7,v*7,cell+1),edge=m-.045*n2;   // fluffy, irregular rims (the noise only eats into a lobe, never adds haze round it)
    const bottom=smooth((v-.04)/.2);   // a soft underside (the tower's own flat base is a separate part)
    h[y*S+x]=Math.max(0,edge)*bottom*(.85+.3*noise(u*16,v*16,cell+9));}
   const ox=(cell%2)*S,oy=(cell>>1)*S;
   for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const at=(X,Y)=>h[Math.max(0,Math.min(S-1,Y))*S+Math.max(0,Math.min(S-1,X))];
    const c=at(x,y),gx=(at(x+1,y)-at(x-1,y))*S*.5,gy=(at(x,y+1)-at(x,y-1))*S*.5;
    let nx=-gx*.55,ny=-gy*.55,nz=1;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;
    const i=((oy+y)*W+ox+x)*4;
    px[i]=Math.round((nx*.5+.5)*255);px[i+1]=Math.round((ny*.5+.5)*255);px[i+2]=Math.round(clamp(c/.25)*255);
    px[i+3]=Math.round(smooth(c/.11)*255);
   }
  }
  const tex=new THREE.DataTexture(px,W,W,THREE.RGBAFormat);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  return tex;
 }
 function create(THREE,scene,texture,{small=true}={}){   // small:false - the fair-weather cumulus come from cumulus.js (Build 338)
  const group=new THREE.Group();group.name='maritimeWeather';scene.add(group);
  const capacity=960,cloudGeo=new THREE.PlaneGeometry(1,1);   // Build 304: ~45 billows a tower; room for the old and the new sky while a front passes
  const billows=makeBillows(THREE);
  // Build 304: the billows are lit - the sun side of every lobe is bright, the side away from it and the underside take the
  // dark ambient of the storm; looking toward the sun the thin rims glow (silver lining). The parts stay upright (world up)
  // so a banking camera does not tilt the towers.
  const light={uSunW:{value:new THREE.Vector3(-.55,.66,.38).normalize()},uSunC:{value:new THREE.Color(1.15,1.1,1)},
   uAmbHi:{value:new THREE.Color(.62,.68,.76)},uAmbLo:{value:new THREE.Color(.24,.27,.31)},uCloudFar:{value:22000}};
  const cloudMat=new THREE.MeshBasicMaterial({map:billows,transparent:true,opacity:.92,depthWrite:false,alphaTest:.01,side:THREE.DoubleSide,fog:true});
  // Elevated cloud towers remain visible above the shallow maritime fog layer;
  // sea-level scenery still follows the unchanged short weather visibility.
  cloudMat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,light);
   shader.vertexShader='attribute float aFade;attribute float aVar;attribute vec3 aBulk;varying float vFade;varying float vWeatherHeight;varying vec2 vAtlas;varying vec3 vBx;varying vec3 vBy;varying vec3 vBz;varying vec3 vBulk;varying vec3 vWorld;varying float vFlip;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvFade=aFade;vec4 wpos=modelMatrix*instanceMatrix*vec4(transformed,1.0);vWeatherHeight=wpos.y;vWorld=wpos.xyz;'+
    'float cellId=mod(aVar,4.0);vFlip=aVar>=4.0?-1.0:1.0;vec2 au=vec2(vFlip>0.0?uv.x:1.0-uv.x,uv.y);vAtlas=(au+vec2(mod(cellId,2.0),floor(cellId/2.0)))*0.5;'+
    'vBx=normalize(instanceMatrix[0].xyz);vBy=normalize(instanceMatrix[1].xyz);vBz=normalize(instanceMatrix[2].xyz);vBulk=aBulk;');
   shader.fragmentShader='uniform vec3 uSunW;uniform vec3 uSunC;uniform vec3 uAmbHi;uniform vec3 uAmbLo;uniform float uCloudFar;varying float vFade;varying float vWeatherHeight;varying vec2 vAtlas;varying vec3 vBx;varying vec3 vBy;varying vec3 vBz;varying vec3 vBulk;varying vec3 vWorld;varying float vFlip;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',
     'vec4 bt=texture2D(map,vAtlas);vec3 bn=vec3((bt.r*2.0-1.0)*vFlip,bt.g*2.0-1.0,0.0);bn.z=sqrt(max(0.06,1.0-dot(bn.xy,bn.xy)));bn=normalize(bn);'+
     'float rim=smoothstep(0.05,0.6,bt.b);vec3 nw=normalize(normalize(vBx*bn.x+vBy*bn.y+vBz*bn.z)*0.5*rim+vBulk);float lam=dot(nw,uSunW);float lit=clamp(lam*0.62+0.38,0.0,1.0);lit*=lit;float ao=0.82+0.18*rim;'+
     'float up=clamp(nw.y*0.55+0.5,0.0,1.0);vec3 cl=(mix(uAmbLo,uAmbHi,up)*(0.55+0.45*lit)+uSunC*lit*1.15*(0.35+0.65*smoothstep(-0.2,0.5,uSunW.y)))*ao;'+
     'float ph=pow(max(0.0,dot(normalize(vWorld-cameraPosition),uSunW)),12.0);cl+=uSunC*ph*((1.0-smoothstep(0.0,0.35,bt.b))*1.1+0.25);'+
     'diffuseColor.rgb*=cl;diffuseColor.a*=bt.a;')
    .replace('#include <fog_fragment>',
    'gl_FragColor.a*=vFade;\n#ifdef USE_FOG\nfloat weatherFar=mix(fogFar*1.5,max(fogFar,uCloudFar),smoothstep(150.0,1200.0,vWeatherHeight));float weatherFog=smoothstep(fogNear,weatherFar,fogDepth)*mix(1.0,0.75,smoothstep(150.0,1200.0,vWeatherHeight));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,weatherFog);\n#endif');
  };
  cloudMat.customProgramCacheKey=()=> 'maritime-lit-billows-304';
  const fadeAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity).fill(1),1);fadeAttr.setUsage(THREE.DynamicDrawUsage);cloudGeo.setAttribute('aFade',fadeAttr);
  const varAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1);cloudGeo.setAttribute('aVar',varAttr);
  const bulkAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3).fill(0),3);cloudGeo.setAttribute('aBulk',bulkAttr);
  const layers=new THREE.InstancedMesh(cloudGeo,cloudMat,capacity);layers.frustumCulled=false;layers.count=0;layers.renderOrder=1;group.add(layers);   // Build 306: clouds first, then the rain shafts under them (storm-fx renderOrder 2), then the rain round the camera
  const drops=8000,positions=new Float32Array(drops*3);
  const BX=90,BY=60;   // Build 304: a denser box of drops round the camera (heavy rain read as a few specks)
  for(let i=0;i<drops;i++){positions[i*3]=(hash(i*3)-.5)*BX;positions[i*3+1]=(hash(i*3+1)-.5)*BY;positions[i*3+2]=(hash(i*3+2)-.5)*BX;}
  const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const uniforms={uRatio:{value:1},uWet:{value:0},uNear:{value:0},uFar:{value:3000},uFog:{value:new THREE.Color(0x9ba7ac)},
   uLean:{value:0},uStreak:{value:0}};
  const rainMat=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:'uniform float uRatio,uStreak;varying float vDepth;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vDepth=-p.z;gl_Position=projectionMatrix*p;gl_PointSize=clamp(230.0/max(1.0,-p.z),2.0,26.0)*uRatio*(1.0+uStreak*0.8);}',
   fragmentShader:'uniform float uWet,uNear,uFar,uLean,uStreak;uniform vec3 uFog;varying float vDepth;void main(){vec2 p=gl_PointCoord-0.5;p.x=(p.x-p.y*uLean)*(1.6+3.4*uStreak);float a=(1.0-smoothstep(0.12,0.5,length(p)))*min(0.85,0.32+uWet*0.3);if(a<0.02)discard;float f=smoothstep(uNear,uFar,vDepth);gl_FragColor=vec4(mix(vec3(0.8,0.85,0.88),uFog,f),a*(1.0-f));}'});
  const rainMesh=new THREE.Points(rainGeo,rainMat);rainMesh.name='fineMaritimeRain';rainMesh.frustumCulled=false;rainMesh.renderOrder=4;rainMesh.visible=false;scene.add(rainMesh);
  const order=[],NUP=[0,.3,0],dummy=new THREE.Object3D(),color=new THREE.Color(),lastCamera=new THREE.Vector3(),drift=new THREE.Vector3();
  let cells=[],banks=[],parts=[],name='clear',time=0,exposure=0,damageTimer=0,lastWet=0,cameraReady=false,mix=null,fadeSecs=0;
  function rebuild(){
   parts=[];
   for(const c of cells)if(!c.leaving)parts.push(...cellParts(c));
   for(const b of banks)for(let j=0;j<14;j++){
    const a=j*2.399,r=Math.sqrt((j+.5)/14)*b.radius;
    parts.push({cell:b,bank:true,ox:Math.cos(a)*r,oz:Math.sin(a)*r,y:35+hash(j+7)*45,w:950,h:150,shade:.82,v:j%8,n:[0,.5,0]});
   }
   for(const c of cells)if(c.leaving)parts.push(...cellParts(c));   // dissolving cells last: if the pool is full they go first
   layers.count=Math.min(capacity,parts.length);layers.visible=parts.length>0;
   for(let i=0;i<layers.count;i++){const p=parts[i];color.setRGB(p.shade,p.shade*1.015,p.shade*1.03);layers.setColorAt(i,color);varAttr.setX(i,p.v??(i%8));const n=p.n||[0,.3,0];bulkAttr.setXYZ(i,n[0],n[1],n[2]);}
   if(layers.instanceColor)layers.instanceColor.needsUpdate=true;varAttr.needsUpdate=true;bulkAttr.needsUpdate=true;
  }
  // Build 303 (user: "the mission suddenly turned to haze"): opts.fade (seconds) turns the sky over gradually - the
  // old cells and fog banks dissolve while the new ones build, and the general rain eases from one weather to the next
  function reset(next,home=0,targets=[],opts={}){
   const fronts=opts.keepFronts?cells.filter(c=>c.front&&!c.leaving):[],secs=opts.fade||0,prev=name;
   const old=secs>0?cells.filter(c=>!(c.front&&opts.keepFronts)).concat(banks.map(b=>({...b,bank:true}))).filter(c=>(c.fade??1)>.02):[];
   name=next;exposure=damageTimer=0;cameraReady=false;if(!secs)time=0;
   const fresh=cellsFor(name,home,targets).concat(small?smallFor(name,home):[]);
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
   // Build 304: the parts are drawn far to near (an instanced mesh is not sorted), so a near billow always covers the far one
   const cp=camera.position,n=layers.count;
   for(let i=0;i<n;i++){const p=parts[i],f=smooth(p.cell?.fade??1);p.f=f;
    p.wx=(p.cell?p.cell.x+p.ox:p.ox)+Math.sin(time*.025+i)*12;p.wz=p.cell?p.cell.z+p.oz:p.oz;
    p.wy=p.y+(p.cell&&!p.bank?(1-f)*(p.cell.leaving?-.12:-.35)*(p.y-p.cell.base):0);   // a building cell grows upward from its base, a dissolving one sinks a little
    p.d=(p.wx-cp.x)**2+(p.wy-cp.y)**2+(p.wz-cp.z)**2;order[i]=i;}
   order.length=n;order.sort((a,b)=>parts[b].d-parts[a].d);
   for(let i=0;i<n;i++){const p=parts[order[i]];
    dummy.position.set(p.wx,p.wy,p.wz);dummy.lookAt(cp);dummy.scale.set(p.w*(1+.32*p.f),p.h*(.78+.52*p.f),1);/* the billow fills ~70 % of its quad */dummy.updateMatrix();layers.setMatrixAt(i,dummy.matrix);
    fadeAttr.setX(i,p.f);const a=p.shade*p.shade;color.setRGB(a,a*1.015,a*1.03);layers.setColorAt(i,color);varAttr.setX(i,p.v??(i%8));const b=p.n||NUP;bulkAttr.setXYZ(i,b[0],b[1],b[2]);
   }
   if(n){layers.instanceMatrix.needsUpdate=true;fadeAttr.needsUpdate=true;varAttr.needsUpdate=true;bulkAttr.needsUpdate=true;if(layers.instanceColor)layers.instanceColor.needsUpdate=true;}
   rainMesh.visible=s.rain>.015;
   if(!rainMesh.visible){lastCamera.copy(camera.position);cameraReady=true;return s;}
   if(cameraReady)drift.subVectors(camera.position,lastCamera);else drift.set(0,0,0);
   lastCamera.copy(camera.position);cameraReady=true;
   // World-relative falling droplets; a large camera cut reseeds the local field.
   if(drift.length()>300)drift.set(0,0,0);
   for(let i=0;i<drops;i++){
    const k=i*3;positions[k]+=windX*dt-drift.x;positions[k+1]-=drift.y+(26+s.rain*12)*dt;positions[k+2]+=windZ*dt-drift.z;
    positions[k]=((positions[k]+BX/2)%BX+BX)%BX-BX/2;positions[k+1]=((positions[k+1]+BY/2)%BY+BY)%BY-BY/2;positions[k+2]=((positions[k+2]+BX/2)%BX+BX)%BX-BX/2;
   }
   rainMesh.position.copy(camera.position);rainGeo.attributes.position.needsUpdate=true;
   rainGeo.setDrawRange(0,Math.ceil(drops*clamp(s.rain*.8,.18,1)*(budget.rain??1)));
   uniforms.uWet.value=s.rain;uniforms.uRatio.value=renderer.getPixelRatio();
   const right=camera.matrixWorld?.elements;
   uniforms.uLean.value=right?clamp((windX*right[0]+windZ*right[2])/18,-.65,.65):0;
   uniforms.uStreak.value=clamp(.5+s.rain*.4);   // Build 304: falling rain always streaks (seen from a moving aircraft)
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
  // Build 304: the light on the billows (world sun direction, sun colour, ambient of the sky above and of the dark below)
  function setLight(o={}){if(o.sunDir)light.uSunW.value.copy(o.sunDir).normalize();if(o.sunColor)light.uSunC.value.copy(o.sunColor);
   if(o.ambHi)light.uAmbHi.value.copy(o.ambHi);if(o.ambLo)light.uAmbLo.value.copy(o.ambLo);if(o.cloudFar)light.uCloudFar.value=o.cloudFar;}
  return {reset,render,conditions,disturb,addFront,clearFronts,setLight,light,rainMesh,group,layers,get cells(){return cells;},get banks(){return banks;},get name(){return name;},get blending(){return !!mix||cells.some(c=>c.fadeRate)||banks.some(b=>b.fadeRate);},
   report:()=>({cells:cells.filter(c=>!c.leaving&&!c.small).length,small:cells.filter(c=>c.small&&!c.leaving).length,leaving:cells.filter(c=>c.leaving).length,cb:cells.filter(c=>c.cb&&!c.leaving).length,fronts:cells.filter(c=>c.front).length,banks:banks.length,puffs:layers.count,draws:2,rain:lastWet,exposure}),
   dispose(){scene.remove(group,rainMesh);cloudGeo.dispose();billows.dispose();cloudMat.dispose();rainGeo.dispose();rainMat.dispose();}};
 }
 root.MaritimeWeather={create,cellsFor,smallFor,sample,cellParts,makeBillows};if(typeof module==='object'&&module.exports)module.exports=root.MaritimeWeather;
})(typeof window==='undefined'?globalThis:window);

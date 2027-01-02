/* Build 338: fair-weather cumulus in both games. A few clouds are ray-marched once as real volumes (flat dark base, cauliflower
 * tops, self-shadow, silver lining) from 12 directions and 3 heights into one atlas; in flight every cloud is a single quad that
 * shows the two nearest directions, shifted by the baked depth so they meet. One draw call for the whole sky.
 * The atlas holds light amounts, not colours (R sun, G sky, B depth, A cover), so time of day and weather only change uniforms;
 * it is baked again only when the sun stands elsewhere. Needs WebGL 2 (3-D textures); without it the old soft sprites stay.
 * Where a cloud is (and the view inside it) still comes from the game's cloud pool. */
(function(root){
 'use strict';
 const AZ=12,ELEV=[-.42,.12,.80],KINDS=3,COLS=12,ROWS=ELEV.length*KINDS,HALF=[1.22,.86];
 const hash=n=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v);};
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 // the bodies: [x,y,z,r] spheres in cloud units (half width 1, base at y=-.42). 0 broad, 1 heaped with one high turret, 2 small ragged
 function lobes(kind){
  const out=[],R=(i,s)=>hash(i*7.31+kind*41+s);
  if(kind===0){for(let i=0;i<8;i++){const a=i*2.399+.4,d=.2+.44*Math.sqrt((i+.5)/8);out.push([Math.cos(a)*d*1.05,-.22+.1*R(i,1),Math.sin(a)*d*.8,.27+.1*R(i,2)]);}
   for(let i=0;i<6;i++){const a=i*2.1+1;out.push([Math.cos(a)*.3,.05+.2*R(i,3),Math.sin(a)*.24,.19+.1*R(i,4)]);}}
  else if(kind===1){for(let i=0;i<7;i++){const a=i*2.399+1.1,d=.18+.34*Math.sqrt((i+.5)/7);out.push([Math.cos(a)*d-.1,-.2+.08*R(i,1),Math.sin(a)*d,.25+.1*R(i,2)]);}
   for(let i=0;i<7;i++){const t=i/6,a=i*2.6;out.push([.16+Math.cos(a)*.17*(1-t*.5),-.02+.52*t,Math.sin(a)*.17*(1-t*.5),.27-.09*t]);}}
  else for(let i=0;i<14;i++){const a=i*2.399+2,d=.72*Math.sqrt((i+.5)/14);out.push([Math.cos(a)*d*1.15,-.28+.14*R(i,1)+.16*(1-d)*R(i,5),Math.sin(a)*d*.62,.18+.13*R(i,2)*(1.25-d)]);}
  return out;
 }
 // tiling 3-D noise: R = inverted cellular (cauliflower bumps), G = finer cellular
 function noiseData(N){
  const px=new Uint8Array(N*N*N*2),cells=(G,salt)=>{const p=new Float32Array(G*G*G*3);for(let i=0;i<p.length;i++)p[i]=hash(i*1.37+salt);return p;};
  const worley=(x,y,z,G,pts)=>{x*=G;y*=G;z*=G;const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let best=9;
   for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=(ix+i+G)%G,b=(iy+j+G)%G,c=(iz+k+G)%G,o=(a+b*G+c*G*G)*3,dx=ix+i+pts[o]-x,dy=iy+j+pts[o+1]-y,dz=iz+k+pts[o+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<best)best=d;}
   return Math.max(0,1-Math.sqrt(best));};
  const A=cells(4,1),B=cells(8,2),C=cells(13,3);
  for(let z=0,o=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N,v=(y+.5)/N,w=(z+.5)/N;
   const a=worley(u,v,w,4,A),b=worley(u,v,w,8,B),c=worley(u,v,w,13,C);px[o++]=Math.round(255*(a*.62+b*.38));px[o++]=Math.round(255*(b*.45+c*.55));}
  return px;
 }
 const BAKE_VERTEX='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const BAKE=`precision highp float;precision highp sampler3D;
  uniform sampler3D noise;uniform vec4 lobe[14];uniform vec3 right,up,view,sun;uniform vec2 halfSize;uniform int steps;uniform float salt;
  varying vec2 vUv;
  float body(vec3 p){float d=9.;for(int i=0;i<14;i++){float s=length((p-lobe[i].xyz)*vec3(1.,1.08,1.))-lobe[i].w;float h=clamp(.5+.5*(d-s)/.07,0.,1.);d=mix(d,s,h)-.07*h*(1.-h);}return d;}
  float density(vec3 p,bool fine){
   float d=body(p);if(d>.1)return 0.;
   vec3 q=p*.62+salt;float n=texture(noise,q).r,tall=smoothstep(-.42,.05,p.y);
   d+=(1.-n)*.17*(.45+.55*tall)-.045;
   if(fine)d+=(1.-texture(noise,p*1.75+salt*2.).g)*.075-.025;
   d=max(d,-(p.y+.40+.035*sin(p.x*7.+salt*9.)*cos(p.z*6.)));   // the flat base, where the rising air condenses
   return clamp(-d*17.,0.,1.);}
  void main(){
   vec2 s=(vUv*2.-1.)*halfSize;vec3 o=right*s.x+up*s.y-view*1.5;
   float ds=3./float(steps),T=1.,lit=0.,sky=0.,depth=0.,sum=0.;
   float mu=dot(view,sun),phase=.72+.55*pow(max(0.,mu),6.)+.9*pow(max(0.,mu),26.);
   float t=ds*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
   for(int i=0;i<96;i++){
    if(i>=steps||T<.02)break;
    vec3 p=o+view*t;float a=density(p,true);
    if(a>.003){
     float tau=0.,l=.035;vec3 q=p;for(int k=0;k<6;k++){q+=sun*l;tau+=density(q,k<2)*l;l*=1.55;}
     float shade=max(exp(-tau*19.),.34*exp(-tau*4.6))*mix(.58,1.,exp(-tau*9.)+.25);
     float w=T*(1.-exp(-a*ds*34.)),h=smoothstep(-.45,.5,p.y);
     lit+=w*shade*phase;sky+=w*(.16+.84*h)*(.6+.4*(1.-a));depth+=w*(t-1.5);sum+=w;T*=exp(-a*ds*34.);
    }
    t+=ds;
   }
   float A=clamp((1.-T)*1.03,0.,1.);sum=max(sum,1e-4);
   gl_FragColor=vec4(clamp(lit/sum/1.6,0.,1.),clamp(sky/sum,0.,1.),clamp(depth/sum/2.4+.5,0.,1.),A);
  }`;
 const VERTEX=`attribute vec4 spot;attribute vec4 look;   // centre, half width; kind, cover, height stretch, spare
  uniform vec2 halfSize;varying vec2 vQ;varying vec3 vPick;varying float vCover,vDist,vKind,vTurn,vRise;varying vec3 vAt;
  void main(){
   vec3 d=spot.xyz-cameraPosition;float flat_=max(length(d.xz),1.);vec3 v=normalize(d);
   float az=atan(d.x,d.z)/6.28318530718*${AZ}.;az=mod(az+${AZ}.,${AZ}.);
   float el=atan(-d.y,flat_);
   vec3 r=normalize(vec3(d.z,0.,-d.x)),u=normalize(cross(v,r));if(u.y<0.)u=-u;
   vQ=position.xy*2.;vec2 s=vQ*halfSize*spot.w*vec2(1.,look.z);
   vec3 at=spot.xyz+r*s.x+u*s.y;vAt=at;vDist=length(d);vKind=look.x;vCover=look.y;vTurn=az;vRise=el;
   vec4 mv=viewMatrix*vec4(at,1.);gl_Position=projectionMatrix*mv;
  }`;
 const FRAGMENT=`precision highp float;uniform sampler2D atlas;uniform vec3 uSunC,uHi,uLo,uFog;uniform vec2 halfSize;uniform float uNear,uFar,uEdge,uHaze;
  varying vec2 vQ;varying float vCover,vDist,vKind,vTurn,vRise;
  const vec2 GRID=vec2(${COLS}.,${ROWS}.);
  vec4 tile(vec2 q,float az,float row){vec2 inside=clamp(q*.5+.5,vec2(.012),vec2(.988));return texture2D(atlas,(vec2(az,row)+inside)/GRID);}
  vec4 dir(float row){
   float a=floor(vTurn),f=vTurn-a,b=mod(a+1.,${AZ}.),step_=${(Math.PI*2/AZ).toFixed(7)};a=mod(a,${AZ}.);
   float da=(tile(vQ,a,row).b-.5)*2.4,db=(tile(vQ,b,row).b-.5)*2.4;
   vec4 A=tile(vQ+vec2(-da*sin(f*step_)/halfSize.x,0.),a,row),B=tile(vQ+vec2(db*sin((1.-f)*step_)/halfSize.x,0.),b,row);
   float w=smoothstep(.25,.75,f);
   vec4 c=vec4(A.rgb*A.a,A.a)*(1.-w)+vec4(B.rgb*B.a,B.a)*w;return c;}
  void main(){
   float base=vKind*${ELEV.length}.;vec4 c;
   if(vRise<${ELEV[1]}){float k=smoothstep(.2,.8,(vRise-(${ELEV[0]}))/(${ELEV[1]-ELEV[0]}));c=dir(base)*(1.-k)+dir(base+1.)*k;}
   else{float k=smoothstep(.2,.8,(vRise-${ELEV[1]})/(${ELEV[2]-ELEV[1]}));c=dir(base+1.)*(1.-k)+dir(base+2.)*k;}
   if(c.a<.004)discard;vec3 m=c.rgb/c.a;
   float cover=smoothstep(.0,.9,c.a)*vCover;
   vec3 col=uSunC*m.r*1.6+mix(uLo,uHi,m.g);
   float far=smoothstep(uNear,uFar,vDist)*uHaze;col=mix(col,uFog,far);
   gl_FragColor=vec4(col,cover*(1.-smoothstep(uEdge*.72,uEdge,vDist)));
   if(gl_FragColor.a<.004)discard;
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`;
 function supported(THREE,renderer){return !!(renderer?.capabilities?.isWebGL2&&THREE.DataTexture3D);}
 /* options: count (most clouds drawn), size (tile width in texels), edge (m, where the field ends) */
 function create(THREE,renderer,scene,options={}){
  if(!supported(THREE,renderer))return null;
  const count=options.count||140,edge=options.edge||12500,size=options.size||224,N=options.noise||48,steps=options.steps||56;
  const tw=size,th=Math.round(size*HALF[1]/HALF[0]);
  const atlas=new THREE.WebGLRenderTarget(tw*COLS,th*ROWS,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false});
  atlas.texture.generateMipmaps=false;
  const noise=new THREE.DataTexture3D(noiseData(N),N,N,N);noise.format=THREE.RGFormat;noise.type=THREE.UnsignedByteType;noise.internalFormat='RG8';noise.minFilter=noise.magFilter=THREE.LinearFilter;
  noise.wrapS=noise.wrapT=noise.wrapR=THREE.RepeatWrapping;noise.unpackAlignment=1;noise.needsUpdate=true;
  const V=()=>new THREE.Vector3(),half=new THREE.Vector2(...HALF);
  const bakeMat=new THREE.ShaderMaterial({vertexShader:BAKE_VERTEX,fragmentShader:BAKE,depthTest:false,depthWrite:false,toneMapped:false,
   uniforms:{noise:{value:noise},lobe:{value:Array.from({length:14},()=>new THREE.Vector4())},right:{value:V()},up:{value:V()},view:{value:V()},sun:{value:V()},halfSize:{value:half},steps:{value:steps},salt:{value:0}}});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bakeMat),bakeScene=new THREE.Scene(),bakeCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;bakeScene.add(quad);
  const geometry=new THREE.InstancedBufferGeometry(),plane=new THREE.PlaneGeometry(1,1);geometry.index=plane.index;geometry.setAttribute('position',plane.attributes.position);
  const spot=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4),look=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4);
  spot.setUsage(THREE.DynamicDrawUsage);look.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('spot',spot);geometry.setAttribute('look',look);geometry.instanceCount=0;
  const uniforms={atlas:{value:atlas.texture},uSunC:{value:new THREE.Color(1,.97,.9)},uHi:{value:new THREE.Color(.6,.68,.78)},uLo:{value:new THREE.Color(.3,.34,.4)},uFog:{value:new THREE.Color(.7,.75,.8)},
   halfSize:{value:half},uNear:{value:2500},uFar:{value:15000},uEdge:{value:edge},uHaze:{value:.8}};
  const material=new THREE.ShaderMaterial({uniforms,vertexShader:VERTEX,fragmentShader:FRAGMENT,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geometry,material);mesh.name='cumulus';mesh.frustumCulled=false;mesh.renderOrder=.9;mesh.visible=false;scene.add(mesh);
  const sun=new THREE.Vector3(-.5,.7,.35).normalize(),baked=new THREE.Vector3(),order=[],bodies=[0,1,2].map(lobes);
  let next=0,ready=false;
  function direction(az,el,u){   // the view direction of a tile: from the camera to the cloud
   const a=az/AZ*Math.PI*2,c=Math.cos(el);u.view.value.set(Math.sin(a)*c,-Math.sin(el),Math.cos(a)*c);
   u.right.value.set(Math.cos(a),0,-Math.sin(a));u.up.value.crossVectors(u.view.value,u.right.value).normalize();if(u.up.value.y<0)u.up.value.negate();}
  // `tiles` of the 108 pictures per call; a new sun direction starts over (the old pictures stay in use until each is replaced)
  function bake(tiles=6){
   if(next>=COLS*ROWS){if(baked.distanceToSquared(sun)<.0016)return true;next=0;}
   if(next===0)baked.copy(sun);
   const u=bakeMat.uniforms,target=renderer.getRenderTarget(),auto=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate,xr=renderer.xr?.enabled;
   renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;u.sun.value.copy(baked);renderer.setRenderTarget(atlas);atlas.scissorTest=true;
   for(let n=0;n<tiles&&next<COLS*ROWS;n++,next++){
    const az=next%COLS,row=Math.floor(next/COLS),kind=Math.floor(row/ELEV.length);
    bodies[kind].forEach((l,i)=>u.lobe.value[i].set(...l));u.salt.value=.17+kind*.31;direction(az,ELEV[row%ELEV.length],u);
    atlas.viewport.set(az*tw,row*th,tw,th);atlas.scissor.set(az*tw,row*th,tw,th);renderer.setRenderTarget(atlas);renderer.render(bakeScene,bakeCamera);
   }
   atlas.scissorTest=false;atlas.viewport.set(0,0,tw*COLS,th*ROWS);renderer.setRenderTarget(target);renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;if(renderer.xr)renderer.xr.enabled=xr;
   if(next>=COLS*ROWS)ready=true;return ready;
  }
  /* light: {sunDir, sun, hi, lo, fog} (Color), near/far (m) of the haze, haze 0..1 how far the distance swallows them */
  function setLight(o){if(o.sunDir)sun.copy(o.sunDir).normalize();if(o.sun)uniforms.uSunC.value.copy(o.sun);if(o.hi)uniforms.uHi.value.copy(o.hi);if(o.lo)uniforms.uLo.value.copy(o.lo);
   if(o.near)uniforms.uNear.value=o.near;if(o.far)uniforms.uFar.value=o.far;if(o.haze!==undefined)uniforms.uHaze.value=o.haze;}
  /* pool: the game's clouds (Group with position, visible, userData.wxRadius). fade: how much the whole sky shows (weather change) */
  function update(pool,camera,{tiles=6,fog=null}={}){
   bake(tiles);if(fog)uniforms.uFog.value.copy(fog);
   if(!ready){mesh.visible=false;return 0;}
   const cx=camera.x,cy=camera.y,cz=camera.z;let n=0;
   for(let i=0;i<pool.length;i++){const c=pool[i],show=c.userData.show??(c.visible?1:0);if(show<=.01)continue;
    const dx=c.position.x-cx,dy=c.position.y-cy,dz=c.position.z-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>edge)continue;
    const R=(c.userData.wxRadius||700)*1.12,it=order[n]||={};it.c=c;it.d=d;it.R=R;it.a=show*smooth((d-R*.55)/(R*.75));if(it.a<=.01)continue;it.i=i;n++;}
   const list=order.slice(0,n).sort((a,b)=>b.d-a.d),m=Math.min(count,n),skip=n-m;
   for(let k=0;k<m;k++){const it=list[k+skip],j=it.i,big=it.c.userData.wxRadius||700;
    spot.setXYZW(k,it.c.position.x,it.c.position.y,it.c.position.z,it.R);look.setXYZW(k,it.c.userData.kind??(big<520?2:j%3),it.a*(it.c.userData.thick??1),.82+.4*hash(j*3.7),0);}
   spot.needsUpdate=look.needsUpdate=true;geometry.instanceCount=m;mesh.visible=m>0;return m;
  }
  return {mesh,atlas,uniforms,bake,setLight,update,get ready(){return ready;},get progress(){return next/(COLS*ROWS);},size:[tw*COLS,th*ROWS],
   dispose(){scene.remove(mesh);geometry.dispose();material.dispose();bakeMat.dispose();noise.dispose();atlas.dispose();}};
 }
 /* How many clouds of what size a weather shows. cover = share of the pool, size = half width in m, low/high = base..top layer above `base`. */
 const SKY={clear:{cover:.26,size:[330,620]},broken:{cover:1,size:[480,1050]},haze:{cover:.45,size:[380,760],thick:.8},scattered:{cover:.72,size:[420,900]},lowcloud:{cover:1,size:[800,1350]},
  fog:{cover:.5,size:[600,900]},rain:{cover:1,size:[800,1300]},squall:{cover:.5,size:[700,1200]},storm:{cover:.5,size:[700,1200]},typhoon:{cover:.5,size:[800,1200]},snow:{cover:1,size:[800,1250]}};
 function lay(pool,name,w){
  const s=SKY[name]||SKY.clear;
  pool.forEach((c,i)=>{const r=hash(i*5.13+2),big=Math.pow(hash(i*9.7+4),1.7);
   c.visible=r<s.cover;c.userData.wxRadius=s.size[0]+(s.size[1]-s.size[0])*big;c.userData.wxDepth=c.userData.wxRadius*.42;c.userData.thick=s.thick??1;
   c.position.y=w.base+c.userData.wxRadius*.45+((i*.61803398875)%1)*w.depth*.55;});
 }
 const SPAN=25000,COUNT=150;
 /* The game's cloud pool for this sky: bare positions (not part of the scene: nothing of them is drawn), world-anchored, repeating every 25 km around the player. */
 function pool(THREE,n=COUNT){const out=[];for(let i=0;i<n;i++){const g=new THREE.Group();g.position.set((hash(i*3.3+1)-.5)*SPAN,1200,(hash(i*7.9+5)-.5)*SPAN);out.push(g);}out.cumulus=true;return out;}
 function wrap(list,p){const h=SPAN/2;for(const c of list){const dx=c.position.x-p.x,dz=c.position.z-p.z;if(dx>h)c.position.x-=SPAN;else if(dx<-h)c.position.x+=SPAN;if(dz>h)c.position.z-=SPAN;else if(dz<-h)c.position.z+=SPAN;}}
 const api={create,supported,lay,pool,wrap,SPAN,lobes,SKY,AZ,ELEV,KINDS};root.Cumulus=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

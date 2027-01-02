/* Build 339: a stream of Fortresses at altitude with their contrails. Up to 54 aircraft in two draws (near and far form, instanced)
 * and all trails in one. The stream flies a straight line or a very wide circle; every trail is the path its engine took, worked out in
 * the vertex shader from the circle (nothing is recorded), with its drift and thickness fixed to the air, so it stands still while the
 * aircraft move on. Some places can be left open for real aircraft (`skip`), which then only get their trails from here.
 * Visual only: no hits, no collision. */
(function(root){
 'use strict';
 const hash=n=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v);};
 /* A combat box: squadrons of six (lead, high, low), each two vees of three. Offsets in metres: right, up, ahead of the stream's leader. */
 const SIX=[[0,0,0],[-38,6,-34],[38,-5,-34],[0,-16,-74],[-38,-10,-108],[38,-21,-108]];
 function places(n){
  const out=[],squads=[[0,0,0],[150,95,-95],[-150,-95,-95]];
  for(let i=0;out.length<n;i++){const box=Math.floor(i/18),sq=squads[Math.floor((i%18)/6)],p=SIX[i%6];
   out.push([sq[0]+p[0]+(box%2?90:0)*(box?1:0),sq[1]+p[1]+box*26,sq[2]+p[2]-box*720]);}
  return out;
 }
 function read(buffer){
  const h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,0,512))),up=n=>(n+3)&~3;let o=512;
  return {engines:h.engines,forms:h.forms.map(f=>{const r={p:new Int16Array(buffer,o,f.vertices*3)};o+=up(f.vertices*6);r.n=new Int8Array(buffer,o,f.vertices*4);o+=f.vertices*4;r.c=new Uint8Array(buffer,o,f.vertices*4);o+=f.vertices*4;
   r.i=new Uint16Array(buffer,o,f.indices);o+=up(f.indices*2);r.scale=h.scale;return r;})};
 }
 let data=null;
 const load=url=>data||=fetch(url).then(r=>{if(!r.ok)throw Error('stream '+r.status);return r.arrayBuffer();}).then(read).catch(e=>{data=null;throw e;});
 const TRAIL_VERTEX=`attribute vec4 engine;attribute float seed;   // right, up, ahead (m) of the leader's centre; cover of this trail
  uniform vec3 lead;uniform vec2 course;uniform float turn,reach,flown;varying float vAge,vSide,vSeed,vCover,vFog,vAir;
  #include <fog_pars_vertex>
  vec2 path(float s,float x){   // a point s metres along the path from the leader, x metres to the right
   if(abs(turn)<1e-6)return course*s+vec2(-course.y,course.x)*x;
   float a=s*turn,R=1./turn;vec2 f=course,r=vec2(-course.y,course.x);
   return r*(x*cos(a)+R*(1.-cos(a)))+f*((R-x)*sin(a));}
  void main(){
   float s=position.x*reach,age=position.x;vec2 at=path(engine.z-s,engine.x),next=path(engine.z-s-20.,engine.x);
   vec3 p=vec3(lead.x+at.x,lead.y+engine.y,lead.z+at.y),q=vec3(lead.x+next.x,p.y,lead.z+next.y);
   float air=flown+engine.z-s;   // metres of sky this piece was laid in
   float wave=sin(air*.011+seed*40.)+.6*sin(air*.027+seed*17.);
   p.y+=wave*2.6*smoothstep(.02,.5,age)-7.*age;p.xz+=normalize(vec2(p.z-q.z,q.x-p.x))*wave*2.2*smoothstep(.02,.6,age);
   vec3 along=normalize(p-q),side=normalize(cross(along,normalize(cameraPosition-p)));
   float w=mix(.9,15.,pow(age,.55))+smoothstep(0.,.02,age)*1.2;
   p+=side*position.y*w;vAge=age;vSide=position.y;vSeed=seed;vCover=engine.w;vAir=air;
   vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`;
 const TRAIL_FRAGMENT=`uniform vec3 colour;uniform float strength;varying float vAge,vSide,vSeed,vCover,vAir;
  #include <fog_pars_fragment>
  float h(float n){return fract(sin(n*127.1+311.7)*43758.5453);}float v1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
  void main(){
   float lumps=.62+.38*v1(vAir*.021+vSeed*91.)-.3*vAge*v1(vAir*.006+vSeed*37.);
   float a=smoothstep(.002,.012,vAge)*(1.-smoothstep(.45,1.,vAge))*lumps*pow(max(0.,1.-abs(vSide)),.8)*strength*vCover;
   if(a<.004)discard;gl_FragColor=vec4(colour*(.88+.12*(1.-abs(vSide))),a);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   #include <fog_fragment>
  }`.replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear*2.,fogFar*2.4,fogDepth)*.6);gl_FragColor.a*=1.-.5*smoothstep(fogFar,fogFar*2.6,fogDepth);\n#endif');
 /* options: pack (read), count, skip (places flown by real aircraft), x,y,z and heading of the leader, speed (m/s), radius (0 = straight, + = right turn), trail (m), contrails */
 function create(THREE,scene,o){
  const pack=o.pack,count=o.count||36,skip=new Set(o.skip||[]),at=places(count),speed=o.speed||72,turn=o.radius?1/o.radius:0;
  const group=new THREE.Group();group.name='bomberStream';scene.add(group);
  const material=new THREE.MeshLambertMaterial({vertexColors:true});
  const bodies=pack.forms.map((f,k)=>{
   const g=new THREE.BufferGeometry(),n=f.p.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);
   for(let i=0;i<n;i++)for(let a=0;a<3;a++){pos[i*3+a]=f.p[i*3+a]*f.scale;nor[i*3+a]=f.n[i*4+a]/127;const c=f.c[i*4+a]/255;col[i*3+a]=o.srgb?Math.pow(c,2.2):c;}
   g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(f.i,1));
   const m=new THREE.InstancedMesh(g,material,count);m.frustumCulled=false;m.count=0;m.name=k?'bomberStreamFar':'bomberStreamNear';
   m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3).fill(1),3);group.add(m);return m;});
  // trails: a strip of 34 cross lines, denser near the aircraft
  let trails=null,uniforms=null;
  if(o.contrails!==false){
   const g=new THREE.InstancedBufferGeometry(),v=[],ix=[],S=34;for(let i=0;i<S;i++){const t=Math.pow(i/(S-1),1.7);v.push(t,-1,0,t,1,0);if(i){const a=i*2-2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
   g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);
   const E=pack.engines.length,en=new Float32Array(count*E*4),sd=new Float32Array(count*E);
   at.forEach(([r,u,f],i)=>pack.engines.forEach((e,k)=>{const j=i*E+k;en.set([r-e[0],u+e[1]-.6,f+e[2]-4,1],j*4);sd[j]=hash(j*3.7+1);}));
   g.setAttribute('engine',new THREE.InstancedBufferAttribute(en,4));g.setAttribute('seed',new THREE.InstancedBufferAttribute(sd,1));g.instanceCount=count*E;
   uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{lead:{value:new THREE.Vector3()},course:{value:new THREE.Vector2()},turn:{value:turn},reach:{value:o.trail||5200},flown:{value:0},colour:{value:new THREE.Color(.95,.97,1)},strength:{value:.62}}]);
   trails=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms,vertexShader:TRAIL_VERTEX,fragmentShader:TRAIL_FRAGMENT,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true}));
   trails.frustumCulled=false;trails.renderOrder=1.5;trails.name='bomberStreamTrails';group.add(trails);
  }
  const lead={x:o.x,y:o.y,z:o.z,heading:o.heading||0,flown:0},gone=new Set(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),p=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),tint=new THREE.Color();
  // where aircraft i flies now: {x,y,z,heading,roll}; h = heading of its own spot on the circle
  function pose(i,out={}){
   const [r,u,f]=at[i],s=Math.sin(lead.heading),c=Math.cos(lead.heading),sway=Math.sin(lead.flown*.0021+i*2.1);
   let x,z,h=lead.heading;
   if(!turn){x=lead.x-c*r+s*f;z=lead.z+s*r+c*f;}   // right of a heading (sin,cos) is (-cos,sin): the game's +X wing is the left one
   else{const a=f*turn,R=1/turn,side=r*Math.cos(a)+R*(1-Math.cos(a)),ahead=(R-r)*Math.sin(a);x=lead.x-c*side+s*ahead;z=lead.z+s*side+c*ahead;h-=a;}
   out.x=x;out.z=z;out.y=lead.y+u+sway*1.6;out.heading=h;out.roll=(turn?Math.atan(speed*speed*turn/9.81):0)+.012*Math.sin(lead.flown*.004+i);return out;
  }
  const spot={};
  function update(dt,camera){
   lead.flown+=speed*dt;const s=speed*dt;
   lead.heading-=s*turn;lead.x+=Math.sin(lead.heading)*s;lead.z+=Math.cos(lead.heading)*s;
   const n=[0,0];
   for(let i=0;i<count;i++){if(skip.has(i)||gone.has(i))continue;pose(i,spot);
    const k=camera&&Math.hypot(spot.x-camera.x,spot.y-camera.y,spot.z-camera.z)>1100?1:0,mesh=bodies[k];
    e.set(0,spot.heading,spot.roll);q.setFromEuler(e);mesh.setMatrixAt(n[k],m.compose(p.set(spot.x,spot.y,spot.z),q,one));
    const olive=hash(i*5+3)<.5;tint.setRGB(...(olive?[.50,.50,.37]:[1,1,1]));mesh.setColorAt(n[k]++,tint);}
   bodies.forEach((b,k)=>{b.count=n[k];b.visible=n[k]>0;b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true;});
   if(uniforms){uniforms.lead.value.set(lead.x,lead.y,lead.z);uniforms.course.value.set(Math.sin(lead.heading),Math.cos(lead.heading));uniforms.flown.value=lead.flown;}
  }
  // an aircraft left the formation: its trail ends with it
  function lose(i){gone.add(i);if(!trails)return;const a=trails.geometry.attributes.engine,E=pack.engines.length;for(let k=0;k<E;k++)a.setW(i*E+k,0);a.needsUpdate=true;}
  return {group,lead,places:at,pose,update,lose,skip,bodies,trails,uniforms,count,speed,turn,
   light(c,s=.62){if(uniforms){uniforms.colour.value.copy(c);uniforms.strength.value=s;}},
   dispose(){scene.remove(group);for(const b of bodies){b.geometry.dispose();b.dispose?.();}material.dispose();if(trails){trails.geometry.dispose();trails.material.dispose();}}};
 }
 const api={create,load,read,places,SIX};root.BomberStream=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* Build 340: "Bonus Waist Gunner" - the player mans the guns of a B-17 in the stream (stream and friendly Fortresses: bomber-sorties.js).
 * Six stations to switch between, fighters in waves, flak and the bomb run. GunnerRules is plain and testable; the rest runs on the page. */
(function(root){
 'use strict';
 // yaw0: where the guns rest, seen from above (0 = ahead, + = to the left); reach: how far they swing; pitch: lowest and highest aim (rad)
 const STATIONS=[
  {id:'tail',label:'TAIL',yaw0:Math.PI,reach:1.15,pitch:[-.85,.85]},
  {id:'left',label:'LEFT',yaw0:Math.PI/2,reach:1.05,pitch:[-.95,.95]},
  {id:'right',label:'RIGHT',yaw0:-Math.PI/2,reach:1.05,pitch:[-.95,.95]},
  {id:'top',label:'TOP',yaw0:Math.PI,reach:Infinity,pitch:[-.06,1.4]},
  {id:'ball',label:'BALL',yaw0:Math.PI,reach:Infinity,pitch:[-1.45,.08]},
  {id:'nose',label:'NOSE',yaw0:0,reach:1.4,pitch:[-.75,.5]}];
 const GUN={rate:13,speed:870,dmg:.45,spread:.0035,life:1.6,heat:7,cool:3.6,jam:2.6,ammo:4200};
 const PLAN={place:3,hp:{rookie:360,vet:225,ace:185},others:150,hit:{rookie:14,vet:24,ace:30},gap:14,press:55,flak:24,home:7,
  waves:{rookie:[[['bf109','bf109'],Math.PI],[['fw190','bf109'],2.1],[['bf109','fw190'],.4],[['me262'],Math.PI]],
   vet:[[['bf109','bf109'],Math.PI],[['fw190','fw190','bf109'],2.1],[['fw190','fw190','bf109'],.4],[['me262','me262'],Math.PI]],
   ace:[[['bf109','bf109','bf109'],Math.PI],[['fw190','fw190','bf109','bf109'],-2.1],[['fw190','fw190','fw190'],.4],[['me262','me262','me262'],Math.PI]]},
  bombRun:2};   // flak and the bomb run come after this many waves
 const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 // keep an aim inside a station's field
 function clampAim(s,yaw,pitch){
  const off=wrap(yaw-s.yaw0);return {yaw:s.reach===Infinity?wrap(yaw):wrap(s.yaw0+Math.max(-s.reach,Math.min(s.reach,off))),pitch:Math.max(s.pitch[0],Math.min(s.pitch[1],pitch))};}
 const covers=(s,yaw,pitch,slack=0)=>(s.reach===Infinity||Math.abs(wrap(yaw-s.yaw0))<=s.reach+slack)&&pitch>=s.pitch[0]-slack&&pitch<=s.pitch[1]+slack;
 // the station that sees a direction best
 function bestStation(yaw,pitch){let b=null,bs=-9;for(const s of STATIONS)if(covers(s,yaw,pitch)){const mid=(s.pitch[0]+s.pitch[1])/2,v=-(s.reach===Infinity?.9:Math.abs(wrap(yaw-s.yaw0))/s.reach)-Math.abs(pitch-mid)*.6;if(v>bs){bs=v;b=s;}}return b;}
 // the clock as the crew calls it: yaw + = left of the nose
 function clock(yaw){const h=((Math.round(-wrap(yaw)/(Math.PI/6))%12)+12)%12;return h||12;}
 const level=p=>p>.14?'HIGH':p<-.14?'LOW':'LEVEL';
 const medal=(kills,hull)=>kills>=6&&hull>=.5?'gold':kills>=3&&hull>=.25?'silver':'bronze';
 root.GunnerRules={STATIONS,GUN,PLAN,clampAim,covers,bestStation,clock,level,medal,wrap};
 if(typeof module==='object'&&module.exports)module.exports=root.GunnerRules;
})(typeof window!=='undefined'?window:globalThis);

/* ---- page side ---- */
let gunnerRun=null;
const gunnerOn=()=>!!gunnerRun&&state===ST.FLIGHT;
function gunnerStart(){
  const R=GunnerRules,s=streamRun,b=s.friends[R.PLAN.place];
  b.hp=b.maxhp=R.PLAN.hp[D().id]||R.PLAN.hp.vet;
  // eyes outside the skin, next to the real muzzles of each position (the model's "Left" parts sit on -X, the pilot's right)
  const at=k=>b.gunStations.find(g=>g.kind===k)?.pos.clone()||new THREE.Vector3(),V=(v,x,y,z)=>{v.x+=x;v.y+=y;v.z+=z;return v;};
  const eye={tail:V(at('Tail'),0,.55,-.2),left:V(at('WaistR'),.5,.35,0),right:V(at('WaistL'),-.5,.35,0),top:V(at('Dorsal'),0,.75,.9),ball:V(at('Ball'),0,-.9,.2),nose:V(at('Chin'),0,.55,.4)};
  eye.top.x=eye.ball.x=eye.tail.x=eye.nose.x=0;
  const side=side=>({tail:'Tail',left:'WaistR',right:'WaistL',top:'Dorsal',ball:'Ball',nose:'Chin'})[side];
  gunnerRun=s.gunner={b,eye,part:side,station:0,yaw:Math.PI,pitch:0,heat:0,jam:0,shotT:0,shots:0,recoil:0,t:0,wave:0,next:9,since:0,flak:0,bombs:0,falling:[],callT:3,over:0,done:false,kills:0,last:'',cam:{near:camera.near,fov:camera.fov}};
  for(const f of s.friends)if(f!==b)f.hp=f.maxhp=R.PLAN.others;
  P.ammo=R.GUN.ammo;
  gunnerRun.rig=gunnerRig();scene.add(gunnerRun.rig);document.body.classList.add('gunner');gunnerBar();gunnerStation(0);
}
// two Brownings as the gunner sees them over the receivers
function gunnerRig(){
  const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:0x2b2e30,metalness:.6,roughness:.45}),dark=new THREE.MeshStandardMaterial({color:0x17191a,metalness:.4,roughness:.6}),brass=new THREE.MeshStandardMaterial({color:0x6b5426,metalness:.5,roughness:.5});g.name='gunnerGuns';
  for(const x of [-.34,.34]){
    const jacket=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.7,14),steel);jacket.rotation.x=Math.PI/2;jacket.position.set(x,-.60,-2.75);
    const tip=new THREE.Mesh(new THREE.CylinderGeometry(.024,.03,.45,10),dark);tip.rotation.x=Math.PI/2;tip.position.set(x,-.60,-3.8);
    const box=new THREE.Mesh(new THREE.BoxGeometry(.11,.14,.75),steel),lid=new THREE.Mesh(new THREE.BoxGeometry(.085,.03,.62),dark);box.position.set(x,-.62,-1.66);lid.position.set(x,-.54,-1.68);
    const belt=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,.10),brass);belt.position.set(x+(x<0?-.13:.13),-.60,-1.85);belt.rotation.z=x<0?.5:-.5;
    g.add(jacket,tip,box,lid,belt);for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.046,.007,5,14),dark);r.position.set(x,-.60,-2.0-i*.18);g.add(r);}
  }
  const yoke=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.62,8),dark);yoke.rotation.z=Math.PI/2;yoke.position.set(0,-.66,-1.95);g.add(yoke);
  g.traverse(o=>{o.frustumCulled=false;if(o.isMesh)o.renderOrder=2;});return g;
}
function gunnerBar(){
  let bar=document.getElementById('gunnerBar');
  if(!bar){
    bar=document.createElement('div');bar.id='gunnerBar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Gun stations');
    GunnerRules.STATIONS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s.label;b.title='Gun station '+(i+1);
      b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();gunnerStation(i);});bar.appendChild(b);});
    const sight=document.createElement('div');sight.id='gunnerSight';sight.innerHTML='<i></i><b></b>';const lead=document.createElement('div');lead.id='gunnerLead';lead.hidden=true;
    document.body.append(bar,sight,lead);
  }
  return bar;
}
function gunnerStation(i){
  const r=gunnerRun;if(!r)return;const n=GunnerRules.STATIONS.length;i=((i%n)+n)%n;
  const s=GunnerRules.STATIONS[i];r.station=i;r.yaw=s.yaw0;r.pitch=(s.id==='top'?.25:s.id==='ball'?-.3:0);r.slew=null;r.recoil=0;
  // if a fighter is already in this field, the guns swing to it on taking over
  let best=null,bd=1900;for(const e of streamFighters()){const a=gunnerBearing(e.pos);if(GunnerRules.covers(s,a.yaw,a.pitch)&&a.dist<bd){bd=a.dist;best=a;}}
  if(best)Object.assign(r,GunnerRules.clampAim(s,best.yaw,best.pitch-.02));
  [...gunnerBar().children].forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i);});
}
// direction of a point from the Fortress: yaw relative to her nose (+ left), pitch, distance
function gunnerBearing(p,from=gunnerRun.b.pos){
  const dx=p.x-from.x,dy=p.y-from.y,dz=p.z-from.z,h=Math.hypot(dx,dz);return {yaw:GunnerRules.wrap(Math.atan2(dx,dz)-gunnerRun.b.heading),pitch:Math.atan2(dy,h),dist:Math.hypot(h,dy)};
}
function gunnerDir(out=new THREE.Vector3(),yaw=gunnerRun.yaw,pitch=gunnerRun.pitch){const a=gunnerRun.b.heading+yaw,c=Math.cos(pitch);return out.set(Math.sin(a)*c,Math.sin(pitch),Math.cos(a)*c);}
function gunnerEye(out=new THREE.Vector3()){const r=gunnerRun;return r.b.group.localToWorld(out.copy(r.eye[GunnerRules.STATIONS[r.station].id]));}
function gunnerTick(dt){
  const r=gunnerRun,R=GunnerRules,S=R.STATIONS[r.station],b=r.b;if(!r||launchIntro)return;r.t+=dt;
  // --- aim: the stick turns the guns, slower while a fighter is near the sight
  const eye=gunnerEye(),dir=gunnerDir();let lead=null,ld=.10;
  for(const e of streamFighters()){const d=e.pos.distanceTo(eye);if(d>1100||d<40)continue;
    const p=e.pos.clone().addScaledVector(e.vel.clone().sub(b.vel),d/R.GUN.speed),v=p.clone().sub(eye).normalize(),off=Math.acos(Math.max(-1,Math.min(1,v.dot(dir))));
    if(off<Math.max(ld,.0)||!lead&&off<.5){if(off<ld)ld=off;lead={e,p,off,d};}}
  r.lead=lead;
  const up=inputPitch*(invertPitch?-1:1),curve=v=>Math.sign(v)*Math.pow(Math.abs(v),1.5),slow=lead&&lead.off<.09?(D().id==='rookie'?.38:.5):1,k=Math.min(1,dt*9);
  r.vy=(r.vy||0)+(-curve(inputRoll)*1.75*slow-(r.vy||0))*k;r.vp=(r.vp||0)+(curve(up)*1.25*slow-(r.vp||0))*k;
  Object.assign(r,R.clampAim(S,r.yaw+r.vy*dt,r.pitch+r.vp*dt));
  // --- the Fortress carries the gunner; the numbers on the panel are hers, the compass is the gun's
  P.pos.copy(eye);P.heading=b.heading+r.yaw;P.pitch=r.pitch;P.roll=0;P.spd=b.spd;P.vSpeed=0;P.fuel=100;P.hull=b.hp/b.maxhp*(P.systemDamage?.maxHull||130);P.onGround=false;P.throttle=.8;
  gunnerFire(dt,eye);gunnerPlan(dt);if(!gunnerRun)return;gunnerCalls(dt);gunnerBombs(dt);
}
function gunnerFire(dt,eye){
  const r=gunnerRun,G=GunnerRules.GUN;r.recoil=Math.max(0,r.recoil-dt*9);
  if(r.jam>0){r.jam-=dt;if(r.jam<=0){r.heat=.25;radioSay('GUNS CLEAR');}return;}
  if(!firing||P.ammo<=0){r.heat=Math.max(0,r.heat-dt/G.cool);r.shotT=0;return;}
  r.heat+=dt/G.heat;if(r.heat>=1){r.jam=G.jam;flash('GUNS JAMMED — SHORT BURSTS',1400);return;}
  r.shotT-=dt;
  while(r.shotT<=0){
    r.shotT+=1/G.rate;P.ammo--;r.shots++;r.recoil=1;
    const d=gunnerDir(),right=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,1,0)).normalize(),up=new THREE.Vector3().crossVectors(right,d),sd=r.shots%2?.34:-.34;
    const from=eye.clone().addScaledVector(d,4.05).addScaledVector(right,sd).addScaledVector(up,-.60),to=eye.clone().addScaledVector(d,520);
    const v=to.sub(from).normalize();v.x+=(Math.random()-.5)*2*G.spread;v.y+=(Math.random()-.5)*2*G.spread;v.z+=(Math.random()-.5)*2*G.spread;
    v.normalize().multiplyScalar(G.speed).add(r.b.vel);const speed=v.length();v.multiplyScalar(1/speed);
    const m=CombatFX.round('rifle',r.shots%3?1:0);m.position.copy(from);m.lookAt(from.clone().add(v));scene.add(m);bullets.push({mesh:m,dir:v,speed,life:G.life,dmg:G.dmg});
    if(r.shots%2)sfxGun();if(combatFX&&r.shots%2&&r.rig){r.rig.updateMatrixWorld(true);combatFX.muzzle(r.rig,[new THREE.Vector3(sd,-.60,-4.05)],false);}
  }
}
// ---- what happens: waves from different quarters, flak and the bomb run in the middle, then home
function gunnerPlan(dt){
  const r=gunnerRun,Pn=GunnerRules.PLAN,W=Pn.waves[D().id]||Pn.waves.vet,foes=streamFighters(),s=streamRun.stream;if(r.done)return;
  r.since+=dt;
  if(r.flak>0){gunnerFlak(dt);return;}
  if(r.wave===Pn.bombRun&&!r.bombs){if(!foes.length||r.since>Pn.press+15){for(const e of foes)e.escapeThreat=true;r.flak=Pn.flak;r.flakT=1.5;radioSay('PILOT TO CREW — I.P. AHEAD. HERE COMES THE FLAK, SIT TIGHT');}return;}
  if(r.wave<W.length){if(!foes.length)r.next-=dt;if(r.next<=0||r.wave&&r.since>Pn.press){const [kinds,bearing]=W[r.wave++];streamWave(kinds,kinds.includes('me262')?5200:3600,bearing+(Math.random()-.5)*.5);r.next=Pn.gap;r.since=0;}return;}
  const gone=!foes.some(e=>!e.escapeThreat);
  if(!gone&&r.since>110)for(const e of foes)e.escapeThreat=true;
  if(gone){r.over+=dt;if(r.over>Pn.home)gunnerHome();else if(!r.calledHome){r.calledHome=true;radioSay('PILOT TO CREW — THE COAST IS IN SIGHT. WELL DONE, ALL OF YOU');}}
}
function gunnerFlak(dt){
  const r=gunnerRun,b=r.b;r.flak-=dt;r.flakT-=dt;
  while(r.flakT<=0){
    r.flakT+=.16+Math.random()*.3;const a=Math.random()*Math.PI*2,d=45+Math.random()*420,o=new THREE.Vector3(b.pos.x+Math.cos(a)*d,b.pos.y+(Math.random()-.5)*190,b.pos.z+Math.sin(a)*d).addScaledVector(b.vel,.4);
    spawnExplosion(o.x,o.y,o.z,.55);for(let i=0;i<3;i++)spawnSmoke(o.x+(Math.random()-.5)*9,o.y+(Math.random()-.5)*8,o.z+(Math.random()-.5)*9,0x1b1b1a,2.4);
    if(d<95){shake(1.1);sfxBoom(.5);}
  }
  r.hitT=(r.hitT??5)-dt;if(r.hitT<=0){r.hitT=6+Math.random()*4;const pool=streamAlive(),v=Math.random()<.45?b:pool[Math.floor(Math.random()*pool.length)];streamHit(v,(D().id==='rookie'?14:24),v.pos.clone());if(v===b){shake(1.6);radioSay('THAT WAS CLOSE — HOLES IN THE WING, SHE STILL FLIES');}}
  if(!r.bombs&&r.flak<9){r.bombs=1;r.dropT=0;r.dropN=0;radioSay('BOMBS AWAY — LET US GO HOME');addScore(400);}
  if(r.flak<=0){r.bombs=2;r.next=10;r.since=0;}
}
function gunnerBombs(dt){
  const r=gunnerRun;
  if(r.bombs&&r.dropN<8){r.dropT-=dt;if(r.dropT<=0){r.dropT=.32;r.dropN++;for(const f of streamAlive()){const m=Ordnance.create('bomb');m.position.copy(f.pos).add(new THREE.Vector3(0,-1.6,0));scene.add(m);r.falling.push({m,v:f.vel.clone(),t:0});}}}
  for(let i=r.falling.length-1;i>=0;i--){const q=r.falling[i];q.t+=dt;q.v.y-=9.8*dt;q.m.position.addScaledVector(q.v,dt);q.m.lookAt(q.m.position.clone().add(q.v));if(q.t>17){scene.remove(q.m);r.falling.splice(i,1);}}
}
// the crew call what they see; the buttons of the stations that can bear light up
function gunnerCalls(dt){
  const r=gunnerRun,R=GunnerRules,bar=gunnerBar().children;r.callT-=dt;let near=null,nd=2100;const hot=new Set();
  for(const e of streamFighters()){const a=gunnerBearing(e.pos);if(a.dist>2100)continue;const closing=e.vel.clone().sub(r.b.vel).dot(r.b.pos.clone().sub(e.pos))>0;
    for(let i=0;i<R.STATIONS.length;i++)if(a.dist<1500&&R.covers(R.STATIONS[i],a.yaw,a.pitch))hot.add(i);
    if(closing&&a.dist<nd){nd=a.dist;near=a;}}
  for(let i=0;i<bar.length;i++)bar[i].classList.toggle('hot',hot.has(i));
  if(near&&r.callT<=0&&radioT<=0){const text='FIGHTER '+R.clock(near.yaw)+" O'CLOCK "+R.level(near.pitch),s=R.bestStation(near.yaw,near.pitch);
    if(text!==r.last||r.callT<-5){r.last=text;r.callT=5;radioSay(text+(s?' — '+s.label+' GUNS':''));}}
}
function gunnerCamera(dt){
  const r=gunnerRun,eye=gunnerEye(),d=gunnerDir();camera.up.set(0,1,0);
  if(Math.abs(r.pitch)>1.3)camera.up.copy(gunnerDir(new THREE.Vector3(),r.yaw,r.pitch>0?r.pitch-1.2:r.pitch+1.2).multiplyScalar(r.pitch>0?-1:1)).add(new THREE.Vector3(0,.2,0)).normalize();
  if(camera.near!==1||camera.fov!==52){camera.near=1;camera.fov=52;camera.updateProjectionMatrix();}
  const jolt=r.recoil*.004+shakeT*.02;camera.position.copy(eye);camera.lookAt(eye.clone().add(d));if(jolt){camera.rotateX((Math.random()-.5)*jolt);camera.rotateY((Math.random()-.5)*jolt);}
  camera.updateMatrixWorld();r.rig.position.copy(camera.position);r.rig.quaternion.copy(camera.quaternion);r.rig.translateZ(r.recoil*.07);r.rig.visible=true;
  // lead mark: fire when the sight covers it
  const el=document.getElementById('gunnerLead'),L=r.lead,sight=document.getElementById('gunnerSight');
  if(L&&L.e.alive&&D().id!=='ace'){const q=L.p.clone().project(camera);el.hidden=q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1;el.style.transform='translate('+((q.x*.5+.5)*innerWidth)+'px,'+((.5-q.y*.5)*innerHeight)+'px)';el.classList.toggle('good',L.off<.016);}else el.hidden=true;
  sight.style.setProperty('--heat',Math.min(1,r.heat).toFixed(2));sight.classList.toggle('jam',r.jam>0);
}
function gunnerObjectiveText(){
  const r=gunnerRun;if(!r)return null;const n=streamFighters().length,hull=Math.max(0,Math.round(r.b.hp/r.b.maxhp*100));
  return 'FORTRESS '+hull+'%   KILLS '+(sortieKills.air||0)+(r.jam>0?'   JAMMED':r.flak>0?'   FLAK':n?'   BANDITS '+n:r.calledHome?'   HOMEWARD':'   WATCH THE SKY');
}
function gunnerEnd(){
  const r=gunnerRun;if(!r)return;gunnerRun=null;scene.remove(r.rig);r.rig.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});for(const q of r.falling)scene.remove(q.m);
  camera.near=r.cam.near;camera.fov=r.cam.fov;camera.updateProjectionMatrix();document.body.classList.remove('gunner');const l=document.getElementById('gunnerLead');if(l)l.hidden=true;planeGroup.visible=true;
}
// the player's Fortress is finished: the crew jumps. The long free fall from 17,000 ft is skipped.
function gunnerDown(){
  const r=gunnerRun,b=r.b;r.done=true;streamDown(b);P.pos.copy(b.pos);P.pos.y=Math.min(P.pos.y,groundY(P.pos.x,P.pos.z)+1300);P.heading=b.heading;P.pitch=0;P.spd=55;
  gunnerEnd();planeGroup.visible=false;radioSay('BAIL OUT, BAIL OUT — THE BELL IS RINGING');beginBailout();bailPlaneCrashed=true;
}
function gunnerHome(){
  const r=gunnerRun;if(!r||r.done)return;r.done=true;globalThis.sortieCheckpoint?.clear();missionOver=true;releaseHeldControls();firing=false;
  const hull=r.b.hp/r.b.maxhp,kills=sortieKills.air||0,others=streamAlive().length,medal=GunnerRules.medal(kills,hull);
  sortieKills.tour=1;addScore(800+others*100);saveBest(score);if(window.SquadronCampaign)SquadronCampaign.record('europeRhine',mission);
  const l=logSortie({medal}),icon={gold:'🥇 GOLD',silver:'🥈 SILVER',bronze:'🥉 BRONZE'}[medal];
  state=ST.DEAD;P.alive=false;gunnerEnd();planeGroup.visible=false;
  showResult(true,'MISSION ACCOMPLISHED',rankName(l.landings||0)+' '+pilotName()+' &middot; back over the Channel &middot; '+icon,
    'Your Fortress came home with '+Math.round(hull*100)+'% of her structure, and '+others+' of '+StreamSorties.ESCORT.real+' of the squadron with her.<br><br>'+kills+' fighters claimed &middot; '+(GunnerRules.GUN.ammo-P.ammo)+' rounds fired<br>SCORE '+score+' &middot; BEST '+Math.max(bestScore(),score),'Next Sortie');
}
function gunnerLaunch(){
  if(!gunnerRun)return false;finishLaunchIntro(false);
  P.gear=P.gearTgt=0;P.flap=P.flapTgt=0;P.departureAge=null;P.touchResolved=false;P.onGround=false;P.onDeck=false;P.landingRoll=null;P.alive=true;P.spd=gunnerRun.b.spd;
  state=ST.FLIGHT;planeGroup.visible=false;gunnerTick(0);gunnerCamera(0);resetCtlUI();updateHUD();
  radioSay('PILOT TO GUNNERS — 17,000 FT, TEST YOUR GUNS AND KEEP YOUR EYES OPEN');return true;
}

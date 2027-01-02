/* Build 339: the bomber stream in the Rhine game - far overhead in fair weather, and "Bonus Little Friends", the escort of its lead
 * squadron. StreamSorties holds the plain rules (testable in Node); the functions below run on the page's own globals. */
(function(root){
 'use strict';
 const CENTRE={x:14000,z:16000};
 const ESCORT={count:36,real:6,y:5200,radius:8000,speed:72,hp:100,hit:{rookie:14,vet:22,ace:28},guns:{rookie:.05,vet:.035,ace:.03},need:4,first:16,gap:22,press:70,limit:330,home:250,all:300,
  waves:{rookie:[['bf109','bf109'],['fw190'],['bf109','fw190']],vet:[['bf109','bf109'],['fw190','fw190','bf109'],['me262','bf109']],ace:[['bf109','bf109','bf109'],['fw190','fw190','bf109'],['me262','me262','fw190']]}};
 const HIGH={count:36,y:6600,radius:9000,speed:72,weather:['clear','broken']};
 // does this sortie see the stream pass far overhead?
 function ambient(m,weather){return !!m&&!m.night&&!m.duel&&!m.little&&!m.gunner&&HIGH.weather.includes(weather);}
 // the leader's place on the circle when it flies `heading` (right-hand turn round the map centre)
 function onCircle(heading,radius){return {x:CENTRE.x+radius*Math.cos(heading),z:CENTRE.z-radius*Math.sin(heading),heading};}
 // heading of the spot `ahead` metres before the stream passes nearest to (x,z)
 function before(x,z,radius,ahead){return Math.atan2(-(z-CENTRE.z),x-CENTRE.x)+ahead/radius;}
 const waves=diff=>ESCORT.waves[diff]||ESCORT.waves.vet;
 const verdict=alive=>({ok:alive>=ESCORT.need,bonus:alive*ESCORT.home+(alive===ESCORT.real?ESCORT.all:0)});
 root.StreamSorties={CENTRE,ESCORT,HIGH,ambient,onCircle,before,waves,verdict};
 if(typeof module==='object'&&module.exports)module.exports=root.StreamSorties;
})(typeof window!=='undefined'?window:globalThis);

/* ---- page side ---- */
const STREAM_URL='assets/aircraft/b17-stream.bin?v=339';
let streamPack=null,streamRun=null;   // streamRun: {stream, friends, escort?}
function loadStream(){return typeof BomberStream==='undefined'?Promise.resolve(null):BomberStream.load(STREAM_URL).then(p=>streamPack=p).catch(e=>{console.warn('Bomber stream:',e);return null;});}
function clearStream(){
  if(typeof gunnerEnd==='function')gunnerEnd();   // Build 340
  if(!streamRun)return;
  for(const b of streamRun.friends)if(b.alive)GameRuntime.release(b.group);
  streamRun.stream?.dispose();streamRun=null;
}
function streamLight(){
  const s=streamRun?.stream;if(!s)return;const w=FlightOps.wx(weather);
  s.light(new THREE.Color(.86,.89,.94).multiplyScalar(.55+.45*w.sun),.6);
}
function startStream(m){
  clearStream();if(!streamPack)return;
  const S=StreamSorties;
  if(m.little||m.gunner){
    const E=S.ESCORT,at=S.onCircle(S.before(AF_X,AF_Z,E.radius,9000),E.radius);
    streamRun={stream:BomberStream.create(THREE,scene,{pack:streamPack,count:E.count,skip:[...Array(E.real).keys()],x:at.x,y:E.y,z:at.z,heading:at.heading,speed:E.speed,radius:E.radius}),friends:[],
      escort:m.gunner?null:{t:0,wave:0,next:E.first,calls:0,done:false,gunners:0}};
    for(let i=0;i<E.real;i++)streamRun.friends.push(streamFriend(i,E.hp));
    for(const b of streamRun.friends)streamPlace(b,0);if(m.gunner)gunnerStart();   // Build 340
  }else if(S.ambient(m,weather)){
    const H=S.HIGH,at=S.onCircle(S.before(AF_X,AF_Z,H.radius,7500),H.radius);
    streamRun={stream:BomberStream.create(THREE,scene,{pack:streamPack,count:H.count,x:at.x,y:H.y,z:at.z,heading:at.heading,speed:H.speed,radius:H.radius}),friends:[]};
  }
  if(streamRun){streamLight();streamRun.stream.update(0,camera.position);for(const b of streamRun.friends)streamPlace(b,0);}
}
// a real B-17 flying place i of the formation: same fields as any other friendly aircraft (squad, tracers, smoke, bail-outs)
function streamFriend(i,hp){
  const g=buildAircraft('b17'),gear=g.getObjectByName('gear');if(gear)gear.visible=false;scene.add(g);
  return {i,no:i+1,group:g,rotors:bomberRotors(g),gunStations:bomberGunStations(g),kind:'b17',friendly:true,phase:'fly',alive:true,hp,maxhp:hp,
    pos:new THREE.Vector3(),vel:new THREE.Vector3(),heading:0,pitch:0,roll:0,spd:72,cool:1+i*.3,shotN:0,out:{}};
}
function streamPlace(b,dt){
  const o=streamRun.stream.pose(b.i,b.out);
  b.pos.set(o.x,o.y,o.z);b.heading=o.heading;b.roll=o.roll;b.spd=streamRun.stream.speed;
  b.vel.set(Math.sin(b.heading)*b.spd,0,Math.cos(b.heading)*b.spd);
  b.group.position.copy(b.pos);b.group.rotation.set(0,0,0);b.group.rotateY(b.heading);b.group.rotateZ(-b.roll);b.group.updateWorldMatrix(true,false);
  for(const r of b.rotors)r.rotation[r.userData.spinAxis]-=GameRuntime.rotorStep(dt,29/60,3);
  if(aircraftSmoke)aircraftSmoke.trail(b,b.pos,b.vel.clone().normalize(),b.spd,b.hp<b.maxhp*.55?1-b.hp/b.maxhp:0,dt,new THREE.Vector3(windZ,0,0));
}
const streamAlive=()=>streamRun?streamRun.friends.filter(b=>b.alive):[];
const streamFighters=()=>enemyAir.filter(e=>e.alive&&!e.bomber);
// whom an attacking fighter goes for: mostly a Fortress; you once you are on him or have hit him (called by enemyTargetState)
function streamTarget(e,dt){
  if(!streamRun?.friends.length)return null;const alive=streamAlive();if(!alive.length)return null;
  e.focusT=(e.focusT||0)-dt;if(e.hpSeen===undefined)e.hpSeen=e.hp;
  const hurt=e.hp<e.hpSeen;e.hpSeen=e.hp;
  if(hurt&&!streamRun.gunner&&Math.random()<.5){e.tgt='player';e.focusT=5+Math.random()*4;}
  else if(e.focusT<=0||e.tgt&&e.tgt!=='player'&&!e.tgt.alive||!e.tgt){
    e.focusT=9+Math.random()*6;const dp=e.pos.distanceTo(P.pos);
    if(!streamRun.gunner&&dp<700&&Math.random()<.35)e.tgt='player';
    else if(streamRun.gunner&&Math.random()<.5)e.tgt=streamRun.gunner.b;
    else{let best=alive[0],bd=Infinity;for(const b of alive){const d=b.pos.distanceTo(e.pos)+Math.random()*900;if(d<bd){bd=d;best=b;}}e.tgt=best;}
  }
  if(e.tgt==='player')return {pos:P.pos,vel:noseDir().multiplyScalar(P.spd),spd:P.spd,alive:P.alive,isPlayer:true,ref:null};
  const b=e.tgt;return {pos:b.pos,vel:b.vel,spd:b.spd,alive:b.alive,isPlayer:false,ref:b};
}
// a hostile round on its way from a to b: true if it struck a Fortress (called by updateTracers)
function streamTracer(ax,ay,az,p){
  if(!streamRun?.friends.length)return false;
  for(const b of streamRun.friends)if(b.alive&&segDist(ax,ay,az,p.x,p.y,p.z,b.pos)<13){streamHit(b,(streamRun.gunner?GunnerRules.PLAN:StreamSorties.ESCORT).hit[D().id]||6,p);if(streamRun.gunner?.b===b&&state===ST.FLIGHT){shake(.5);P.dmgT=.3;const v=document.getElementById('dmgVig');if(v)v.style.opacity='.55';}return true;}
  return false;
}
function streamHit(b,amount,at){
  const before=b.hp/b.maxhp;b.hp-=amount;if(at)spawnSparks(at,3);
  if(aircraftDamage)aircraftDamage.damage(b.group,Math.max(0,b.hp/b.maxhp),1,null,1,'b17');
  if(b.hp<=0){streamDown(b);return;}
  const now=b.hp/b.maxhp;if(before>=.55&&now<.55)radioSay('FORTRESS '+b.no+' — ENGINE ON FIRE, FEATHERING. KEEP THEM OFF US');
}
function streamDown(b){
  if(!b.alive)return;if(streamRun.gunner?.b===b&&!streamRun.gunner.done)return;   // the player's own: gunnerDown() decides
  b.alive=false;b.phase='down';streamRun.stream.lose(b.i);
  enemyBailouts?.spawn(b,'b17','usaaf');
  if(aircraftDamage)aircraftDamage.wreck(b.group,b,(x,y,z)=>{spawnExplosion(x,y,z,3);spawnDebris(x,y,z,28);sfxBoom(1);});
  else{spawnExplosion(b.pos.x,b.pos.y,b.pos.z,3.2);GameRuntime.release(b.group);}
  const n=streamAlive().length;flash('FORTRESS '+b.no+' IS GOING DOWN — '+n+' LEFT',2000);radioSay('FORTRESS '+b.no+' GOING DOWN — COUNT THE PARACHUTES');
}
// the crews defend themselves: short visible bursts that now and then tell
function streamGuns(b,dt){
  b.cool-=dt;let foe=null,bd=820;for(const e of streamFighters()){const d=e.pos.distanceTo(b.pos);if(d<bd){bd=d;foe=e;}}
  if(typeof B17Rig!=='undefined'&&b.group.userData.nativeB17){B17Rig.controls(b.group,b.roll,0);if(foe)B17Rig.track(b.group,foe.pos,dt);}
  if(!foe||b.cool>0||b.hp<=0)return;b.cool=.35+Math.random()*.5;
  const local=b.group.worldToLocal(foe.pos.clone());let best=null,bs=.05;
  const mine=streamRun.gunner?.b===b?streamRun.gunner.part(GunnerRules.STATIONS[streamRun.gunner.station].id):null;
  for(const s of b.gunStations){if(s.kind===mine)continue;const v=s.arc.dot(local.clone().sub(s.pos).normalize());if(v>bs){bs=v;best=s;}}if(!best)return;
  const from=(typeof B17Rig!=='undefined'&&B17Rig.muzzle(b.group,best,b.shotN))||b.group.localToWorld(best.pos.clone()),to=foe.pos.clone().addScaledVector(foe.vel,bd/760);
  for(let k=0;k<2;k++){const e=bd*.022,dir=to.clone().add(new THREE.Vector3((Math.random()-.5)*e,(Math.random()-.5)*e,(Math.random()-.5)*e)).sub(from).normalize();
    const m=CombatFX.round('mg',b.shotN++);m.position.copy(from).addScaledVector(dir,2+k*7);m.lookAt(m.position.clone().add(dir));scene.add(m);bullets.push({mesh:m,dir,speed:760,life:1.3,dmg:0,visual:true});}
  if(Math.random()<(StreamSorties.ESCORT.guns[D().id]||.035)*(1-bd/900)){const s=score,a=sortieKills.air||0;damageEnemyAir(foe,2);if(!foe.alive){score=s+150;sortieKills.air=a;if(streamRun.escort)streamRun.escort.gunners++;}}
}
function updateStream(dt){
  if(!streamRun)return;const s=streamRun.stream;s.update(dt,camera.position);
  // from below the clouds lie in front of the trails, from above behind them
  if(s.trails)s.trails.renderOrder=camera.position.y<FlightOps.wx(weather).base+500?.8:1.5;
  for(const b of streamRun.friends)if(b.alive){streamPlace(b,dt);if(dt>0)streamGuns(b,dt);}
  if(streamRun.escort&&state===ST.FLIGHT&&P.alive&&!launchIntro)updateEscort(dt);
}
// ---- Bonus Little Friends ----
function streamWave(kinds,far=4200,bearing=null){
  const s=streamRun.stream,lead=s.pose(0),side=Math.random()<.5?1:-1,a=lead.heading+(bearing??side*(.25+Math.random()*.9)),first=enemyAir.length;
  for(const k of kinds)spawnEnemyAir(1,k);
  enemyAir.slice(first).forEach((e,i)=>{
    const lat=a+Math.PI/2;e.pos.set(lead.x+Math.sin(a)*(far+i*90)+Math.sin(lat)*i*120,lead.y+420+i*70,lead.z+Math.cos(a)*(far+i*90)+Math.cos(lat)*i*120);
    interiorAirPosition(e.pos,ENEMY_EDGE_MARGIN);e.heading=Math.atan2(lead.x-e.pos.x,lead.z-e.pos.z);e.pitch=0;e.roll=0;e.spd=e.kind==='me262'?190:150;
    e.vel.set(Math.sin(e.heading)*e.spd,0,Math.cos(e.heading)*e.spd);e.group.position.copy(e.pos);e.focusT=0;e.tgt=null;e.tac=null;});
  const clock=((Math.round((lead.heading-a)*-180/Math.PI/30)%12)+12)%12||12;
  radioSay((kinds.includes('me262')?'JETS! ':'')+'BANDITS, '+kinds.length+' OF THEM, '+clock+" O'CLOCK HIGH TO THE BOMBERS");
}
function updateEscort(dt){
  const r=streamRun.escort,E=StreamSorties.ESCORT,W=StreamSorties.waves(D().id),alive=streamAlive().length,foes=streamFighters();
  if(r.done)return;r.t+=dt;
  if(alive<E.need){r.done=true;europeOps.failed=true;P.rtb=true;for(const e of foes)e.escapeThreat=true;radioSay('THE SQUADRON IS BROKEN UP — COME HOME');flash('TOO MANY FORTRESSES LOST',2400);return;}
  // the next wave comes soon after the last fighter is gone, and after a while even if some are still there
  r.since=(r.since||0)+dt;
  if(r.wave<W.length&&(!foes.length||r.wave&&r.since>E.press)){if(!foes.length)r.next-=dt;if(r.next<=0||r.wave&&r.since>E.press){streamWave(W[r.wave++]);r.next=E.gap;r.since=0;}}
  if(r.t>E.limit&&foes.length&&r.wave>=W.length){for(const e of foes)e.escapeThreat=true;radioSay('THEY ARE LOW ON FUEL — BREAKING OFF');}
  if(r.wave>=W.length&&!streamFighters().some(e=>!e.escapeThreat)){
    r.done=true;const v=StreamSorties.verdict(alive);addScore(v.bonus);sortieKills.escort=1;
    flash(alive+' OF '+E.real+' FORTRESSES ARE THROUGH — +'+v.bonus,2600);radioSay('THANK YOU, LITTLE FRIENDS — WE CAN SEE THE CHANNEL FROM HERE');checkObjective();
  }
}
function escortObjectiveText(){
  const r=streamRun?.escort;if(!r||r.done)return null;const n=streamFighters().length;
  return 'FORTRESSES '+streamAlive().length+'/'+StreamSorties.ESCORT.real+(n?'   BANDITS '+n:r.wave?'   NEXT WAVE EXPECTED':'   KEEP YOUR EYES OPEN');
}
function escortLaunchAir(){
  if(!streamRun?.escort)return false;finishLaunchIntro(false);
  const l=streamRun.stream.pose(0),s=Math.sin(l.heading),c=Math.cos(l.heading),y=l.y+260;
  P.pos.set(l.x-s*520-c*-240,y,l.z-c*520+s*-240);P.heading=l.heading;P.pitch=P.roll=P.pitchVel=P.rollVel=P.vSpeed=0;
  P.spd=coreAirStart(y,125);P.throttle=.75;setThrottleUI(.75);P.gear=P.gearTgt=0;P.flap=P.flapTgt=0;P.departureAge=null;P.groundPower=null;P.touchResolved=false;P.onGround=false;P.onDeck=false;
  P.landingRoll=null;P.pitchRef=null;P.coreStall=0;P.coreDrop=0;P.core=null;P.nLoad=1;P.groundPose=null;P.takeoffRotation=0;
  state=ST.FLIGHT;syncStoreVisual();posePlayerAircraft(0);updateCamera(0);resetCtlUI();updateHUD();
  radioSay('FORTRESS LEADER TO LITTLE FRIENDS — GOOD TO SEE YOU. STAY CLOSE');return true;
}
function escortDebrief(){const r=streamRun?.escort;if(!r)return '';const n=streamAlive().length;return n+' of '+StreamSorties.ESCORT.real+' Fortresses of your squadron went home.'+(r.gunners?' Their gunners claimed '+r.gunners+'.':'');}

/* Build 302: lightning, rain curtains, waterspouts and sun beams (storm-fx.js) with the real three.js r128. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),THREE=require('three');
const root=path.resolve(__dirname,'../..');
require(path.join(root,'sortie-systems.js'));
const Weather=require(path.join(root,'maritime-weather.js')),StormFX=require(path.join(root,'storm-fx.js'));
let seed=7;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
// a bolt: jagged, from the cloud base to the sea, with branches that end above the sea
const lines=StormFX.bolt([0,500,0],[40,0,-30],rand);
assert.ok(lines.length>=3&&lines.length<=5,'a main channel and 2-4 branches');
const main=lines[0];assert.equal(main.length,33);assert.deepEqual(main[0],[0,500,0]);assert.deepEqual(main.at(-1),[40,0,-30]);
assert.ok(main.every(p=>p.every(Number.isFinite)&&p[1]>-80&&p[1]<580),'the channel stays between cloud and sea');
const straight=main.slice(1,-1).reduce((m,p,i)=>Math.max(m,Math.hypot(p[0]-40*(i+1)/32,p[2]+30*(i+1)/32)),0);assert.ok(straight>15,'jagged, not straight: '+straight);
for(const b of lines.slice(1))assert.ok(b.at(-1)[1]>0,'branches end above the sea');

const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x666666,160,1600);
const fx=StormFX.create(THREE,scene,{rand});
const weather=Weather.create(THREE,scene,new THREE.DataTexture(new Uint8Array(16*4).fill(255),4,4,THREE.RGBAFormat));
const camera=new THREE.PerspectiveCamera(60,1.4,1,20000);camera.position.set(0,400,0);camera.lookAt(5000,300,0);camera.updateMatrixWorld();
const sunDir=new THREE.Vector3(-.58,.7,.41).normalize();
function run(name,seconds,timeMode='day',dt=1/60){
 weather.reset(name,0,[{x:8000,z:1000}]);fx.reset(name,{timeMode,cells:weather.cells});
 const events=[];let maxFlash=0,maxTris=0;
 const anchors=[{x:3000,y:900,z:400,r:700},{x:-2600,y:1000,z:2200,r:800},{x:5200,y:950,z:-3000,r:650}];
 for(let t=0;t<seconds;t+=dt){const r=fx.update(dt,camera,{cells:weather.cells,sunDir,sunColor:new THREE.Color(0xfff0d2),fog:scene.fog,anchors,seaY:()=>0});
  events.push(...r.events);maxFlash=Math.max(maxFlash,r.flash);maxTris=Math.max(maxTris,fx.report().boltTris);}
 return {events,maxFlash,maxTris,report:fx.report()};
}
// a thunderstorm strikes every 2.4-6.5 s (some flashes stay in the cloud); fair weather never
const storm=run('storm',60);
assert.ok(storm.events.length>=9&&storm.events.length<=26,'strikes in a minute of storm: '+storm.events.length);
assert.ok(storm.events.some(e=>e.kind==='bolt')&&storm.events.some(e=>e.kind==='cloud'),'bolts and in-cloud flashes');
assert.ok(storm.events.every(e=>e.cell&&e.cell.cb&&Number.isFinite(e.dist)&&e.dist>0),'every strike comes from a thunderhead');
assert.ok(storm.maxFlash>.3&&storm.maxFlash<=1&&storm.maxTris>40,'flash and drawn bolt '+storm.maxFlash+' '+storm.maxTris);
assert.ok(storm.report.curtains>=20&&storm.report.spouts>=1&&storm.report.spouts<=2,'rain curtains and a waterspout '+JSON.stringify(storm.report));
const typhoon=run('typhoon',60);assert.ok(typhoon.events.length>storm.events.length*.9&&typhoon.report.spouts===2,'a typhoon strikes more often, two waterspouts '+typhoon.events.length);
const squall=run('squall',60);assert.ok(squall.events.length>=2&&squall.events.length<=8,'heavy showers: now and then '+squall.events.length);
for(const n of ['clear','broken','scattered','haze','rain']){const r=run(n,30);assert.equal(r.events.length,0,n+' has no lightning');assert.equal(r.report.spouts,0);}
// the flash fades: a minute after the last strike nothing is drawn
fx.reset('clear',{cells:[]});for(let i=0;i<120;i++)fx.update(1/60,camera,{cells:[],sunDir});assert.equal(fx.report().flash,0);assert.equal(fx.boltMesh.visible,false);
// 20/60/120 FPS give about the same number of strikes
const counts=[20,60,120].map(f=>{seed=7;return run('storm',90,'day',1/f).events.length;});
assert.ok(Math.max(...counts)-Math.min(...counts)<=8,'frame-rate independent: '+counts);
// sun beams: under the clouds in broken and scattered daylight, none at night
const sc=run('scattered',3);assert.ok(sc.report.beams>=1,'beams under the clouds in daylight '+sc.report.beams);
const night=run('scattered',3,'night');assert.equal(night.report.beams,0,'no beams at night');
const m=new THREE.Matrix4(),p=new THREE.Vector3();run('scattered',3);fx.beams.getMatrixAt(0,m);p.setFromMatrixPosition(m);assert.ok(p.y>150&&p.y<1000,'a beam starts at a cloud base: '+p.y);
// a waterspout: deadly in the funnel, harmless far away; it reaches from the sea to the cloud base
run('storm',1);const spout=fx.spouts[0];
assert.ok(fx.hazard({x:spout.x,y:40,z:spout.z}).k>.8,'inside the funnel');
assert.equal(fx.hazard({x:spout.x+2000,y:40,z:spout.z}).k,0);
assert.equal(fx.hazard({x:spout.x,y:spout.top+400,z:spout.z}).k,0,'above the cloud base');
assert.ok(spout.top>200&&fx.spoutMeshes[0].visible,'the funnel is drawn');
// a strike can be aimed (lightning finding the aircraft in a cell)
const b=fx.strike([0,900,0],[10,300,5]);assert.ok(b.lines[0].at(-1)[1]===300);
fx.dispose();weather.dispose();assert.equal(scene.children.length,0,'all removed');
console.log('Storm FX: OK',JSON.stringify({storm:storm.events.length,typhoon:typhoon.events.length,squall:squall.events.length,counts,beams:sc.report.beams}));

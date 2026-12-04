/* Build 301: season rules (season.js) and ground tracks (ground-tracks.js) with the real three.js r128. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
global.THREE=require('three');
const root=path.resolve(__dirname,'../..');
const Season=require(path.join(root,'season.js')),GroundTracks=require(path.join(root,'ground-tracks.js'));

// --- seasons ---
assert.deepEqual(Season.SEASONS,['summer','autumn','winter','spring']);
assert.ok(Math.abs(Object.values(Season.ODDS).reduce((a,b)=>a+b,0)-1)<1e-9,'odds sum to one');
let seed=1;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const counts={summer:0,autumn:0,winter:0,spring:0};for(let i=0;i<20000;i++)counts[Season.roll(rand)]++;
for(const s of Season.SEASONS)assert.ok(Math.abs(counts[s]/20000-Season.ODDS[s])<.02,s+' share '+counts[s]);
assert.equal(Season.pick('winter',rand,true),'winter','a named season is kept');
assert.equal(Season.pick('auto',rand,true),'summer','automation keeps summer');
for(const w of ['rain','squall','storm','scattered'])assert.equal(Season.weatherFor('winter',w,rand),'snow',w+' becomes snow in winter');
assert.equal(Season.weatherFor('winter','clear',rand),'clear');assert.equal(Season.weatherFor('winter','fog',rand),'fog');
for(const s of ['summer','autumn','spring'])assert.equal(Season.weatherFor(s,'rain',rand),'rain');
let snowy=0;for(let i=0;i<2000;i++)if(Season.weatherFor('winter','lowcloud',rand)==='snow')snowy++;assert.ok(snowy>560&&snowy<840,'a grey winter sky often snows '+snowy);
assert.equal(Season.GROUND.winter.snow,1);assert.equal(Season.GROUND.summer.snow,0);assert.deepEqual(Season.GROUND.summer.tint,[1,1,1]);
assert.deepEqual(Season.MATERIAL.summer,{},'summer changes nothing');
assert.equal(Season.foliage('winter',0x3a3a3a),0x3a3a3a,'grey material untouched');
const hedge=0x36552d,w=Season.foliage('winter',hedge),a=Season.foliage('autumn',hedge);
assert.ok((w>>8&255)-(w>>16&255)<(hedge>>8&255)-(hedge>>16&255),'winter hedge less green');assert.ok((a>>16&255)>(hedge>>16&255),'autumn hedge redder');
assert.equal(Season.foliage('summer',hedge),hedge);
for(const s of Season.SEASONS){const t=Season.TRACKS[s];assert.ok(t.opacity>0&&t.opacity<=1&&t.sight>0);}
assert.ok(Season.TRACKS.winter.sight>Season.TRACKS.summer.sight*2&&Season.TRACKS.winter.opacity>Season.TRACKS.summer.opacity,'tracks show far better on snow');

// --- tracks on a sloped, changing ground ---
let slope=.05;const height=(x,z)=>x*slope+Math.sin(z*.01)*4;
const scene=new THREE.Scene(),tracks=GroundTracks.create(THREE,scene,{heightAt:height,laid:200,live:50});
assert.equal(tracks.mesh.count,0);
const plan=GroundTracks.plan({x:0,z:0},{x:300,z:120},rand);
assert.ok(plan.length>10);assert.deepEqual(plan[0].map(v=>+v.toFixed(6)),[0,0]);assert.ok(Math.hypot(plan.at(-1)[0]-300,plan.at(-1)[1]-120)<1e-6,'ends at the target');
const wetPlan=GroundTracks.plan({x:0,z:0},{x:300,z:0},rand,(x,z)=>!(x>140&&x<160));
assert.ok(wetPlan.every(p=>!(p[0]>140&&p[0]<160)),'never through water');
const n=tracks.lay(plan,4.2);assert.ok(n>40&&n<=200,'laid '+n);
const L=Math.hypot(300,120);assert.ok(Math.abs(n-L/GroundTracks.SEG)<plan.length,'about one strip per 6 m');
const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
function check(label){
 let worst=0;
 for(let i=0;i<tracks.mesh.count;i++){tracks.mesh.getMatrixAt(i,m);m.decompose(p,q,sc);if(sc.x===0)continue;
  assert.ok([p.x,p.y,p.z].every(Number.isFinite),label+' finite');
  worst=Math.max(worst,Math.abs(p.y-height(p.x,p.z)-.16));
  const up=new THREE.Vector3(0,1,0).applyQuaternion(q);assert.ok(up.y>.99,label+' lies flat-ish on a gentle slope');}
 return worst;
}
assert.ok(check('laid')<.02,'strips on the ground');
// strips stay together (no visible overlap, no gaps): the end of one is the start of the next
const segs=tracks.segments();for(let i=1;i<segs.length;i++)assert.ok(Math.hypot(segs[i].x0-segs[i-1].x1,segs[i].z0-segs[i-1].z1)<1e-6,'strips join end to start');
// the ground changes (terrain detail): update() re-seats every strip
slope=.08;for(let k=0;k<5;k++)tracks.update(100);
assert.ok(check('after change')<.02,'re-seated after the ground changed');
// live trails: one strip per 6 m of driving, a jump starts a new trail, ring buffer wraps
const key={};let made=0;for(let x=0;x<=600;x+=1)if(tracks.trail(key,x,50,3.3))made++;
assert.ok(made>=95&&made<=101,'one strip per 6 m: '+made);assert.equal(tracks.counts().live,50,'live ring is capped');
assert.equal(tracks.trail(key,5000,50),false,'a jump starts a new trail');
const near=tracks.nearest(150,60,400);assert.ok(near&&near.d<20,'nearest strip '+JSON.stringify(near&&near.d));
tracks.style(Season.TRACKS.winter);assert.equal(tracks.material.opacity,Season.TRACKS.winter.opacity);
tracks.clear();assert.equal(tracks.mesh.count,0);assert.deepEqual(tracks.counts(),{laid:0,live:0});
tracks.dispose();assert.equal(scene.children.length,0);
console.log('Season + tracks: OK',JSON.stringify({counts,snowy,laid:n,live:made}));

'use strict';
// Build 338: the cloud pool behind the new cumulus (no GPU): bodies stay inside their tile, every weather shows its share of
// clouds, positions are the same on every start, and a cloud that leaves the field behind the aircraft comes back in front.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),THREE=require('three');
global.window=global;const C=require('../../cumulus.js'),{FlightOps}=(()=>{const vm=require('vm'),ctx={window:{},Math,console};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../../cumulus.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../../sortie-systems.js'),'utf8')+';this.FlightOps=FlightOps;',ctx);return ctx;})();
for(let k=0;k<C.KINDS;k++){const l=C.lobes(k);assert.equal(l.length,14);for(const [x,y,z,r] of l){assert(Math.hypot(x,z)+r<1.3,`body ${k} leaves its tile sideways`);assert(y+r<.9&&y-r>-.75,`body ${k} leaves its tile upwards`);}}
const scene=new THREE.Scene(),pool=C.pool(THREE),again=C.pool(THREE);
assert.deepEqual(pool.map(c=>c.position.toArray()),again.map(c=>c.position.toArray()),'the same sky on every start');
const shown={};
for(const name of Object.keys(C.SKY)){const w=FlightOps.weather[name]||{base:900,depth:600};C.lay(pool,name,w);const v=pool.filter(c=>c.visible);shown[name]=v.length;
 for(const c of v){assert(c.userData.wxRadius>=C.SKY[name].size[0]&&c.userData.wxRadius<=C.SKY[name].size[1]);assert(c.position.y-c.userData.wxRadius*.5>=w.base-120,`${name}: a cloud hangs below its base`);}}
assert(shown.clear>20&&shown.clear<shown.haze&&shown.haze<shown.broken,'clear < haze < broken: '+JSON.stringify(shown));
// flying 90 km: the field always reaches 11 km ahead and behind
const p={x:0,z:0};for(let i=0;i<900;i++){p.x+=100;p.z+=60;C.wrap(pool,p);}
for(const c of pool)assert(Math.abs(c.position.x-p.x)<=C.SPAN/2+110&&Math.abs(c.position.z-p.z)<=C.SPAN/2+110);
// the game's own cloud call lays them out (no soft sprites any more), and a browser without 3-D textures keeps the sprites
FlightOps.clouds(pool,'clear');assert(pool.every(c=>c.children.length===0));
assert.equal(C.create(THREE,{capabilities:{isWebGL2:false}},scene),null);
console.log('cumulus:',JSON.stringify(shown),'of',pool.length,'clouds');

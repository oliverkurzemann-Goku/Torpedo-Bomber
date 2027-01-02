'use strict';
// Build 340: the rules of the air gunner's stations (no GPU, no page).
const assert=require('node:assert/strict'),G=require('../../gunner-sortie.js');
assert.deepEqual(G.STATIONS.map(s=>s.id),['tail','left','right','top','ball','nose']);
// together the six stations leave no blind spot except straight through the own aircraft's steepest angles
let blind=0,n=0;for(let y=-Math.PI;y<Math.PI;y+=.1)for(let p=-1.4;p<=1.35;p+=.1){n++;const s=G.bestStation(y,p);if(!s)blind++;else assert(G.covers(s,y,p));}
assert.equal(blind,0,`${blind} of ${n} directions have no gun`);
for(const s of G.STATIONS)for(const [y,p] of [[3,2],[-9,-3],[.2,.1],[1.6,0]]){const a=G.clampAim(s,y,p);assert(G.covers(s,a.yaw,a.pitch,1e-9),s.id);}
// the clock: + yaw is left of the nose
assert.equal(G.clock(0),12);assert.equal(G.clock(Math.PI/2),9);assert.equal(G.clock(-Math.PI/2),3);assert.equal(G.clock(Math.PI),6);assert.equal(G.clock(-Math.PI),6);
assert.equal(G.bestStation(Math.PI/2,0).id,'left');assert.equal(G.bestStation(-Math.PI/2,0).id,'right');assert.equal(G.bestStation(Math.PI,0).id,'tail');assert.equal(G.bestStation(0,0).id,'nose');assert.equal(G.bestStation(1,1.2).id,'top');assert.equal(G.bestStation(1,-1.2).id,'ball');
const fighters=d=>G.PLAN.waves[d].flatMap(w=>w[0]).length;assert(fighters('rookie')<fighters('vet')&&fighters('vet')<fighters('ace'));
assert(G.PLAN.hp.rookie>G.PLAN.hp.vet&&G.PLAN.hp.vet>G.PLAN.hp.ace);assert.equal(G.PLAN.waves.vet.length,4);
assert.equal(G.medal(7,.8),'gold');assert.equal(G.medal(7,.3),'silver');assert.equal(G.medal(0,1),'bronze');
console.log('air gunner: stations, fields of fire, clock and plan passed; fighters',fighters('rookie'),fighters('vet'),fighters('ace'));

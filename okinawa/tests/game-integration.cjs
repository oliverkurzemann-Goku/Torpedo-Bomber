/* Run with NODE_PATH pointing to three@0.128.0 and @napi-rs/canvas. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const THREE=require('three'),{createCanvas}=require('@napi-rs/canvas');
global.THREE=THREE;global.window=global;global.document={createElement:()=>createCanvas(1,1)};
require('../../game-runtime.js');const {GameRuntime}=global;
const ShipContact=require('../../ship-contact.js');
const root=path.resolve(__dirname,'../..');
vm.runInThisContext(fs.readFileSync(path.join(root,'okinawa/data.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'okinawa/world.js'),'utf8'));
const html=fs.readFileSync(path.join(root,'torpedo-carrier.html'),'utf8');
const pick=(name,next)=>{
 const start=html.indexOf('function '+name+'('),end=html.indexOf('\nfunction '+next+'(',start+1);
 assert.ok(start>0&&end>start,name+' exists');return html.slice(start,end);
};
const crashes=[];
const game=vm.createContext({GameRuntime,ShipContact,THREE,Math,console,MODEL_SCALE:1,MISSIONS:[{okinawa:true},{okinawa:false}],mission:0,
 OKINAWA_OFFSET_X:10000,okinawaWorld:null,pacificLand:null,   // Build 284: Ultra land layer (absent here)
sea:{visible:true},
 seaUniforms:{uCoast:{value:null},uCoastActive:{value:0}},islands:[{group:{visible:true}}],
 P:{pos:{x:0,y:0,z:0},touchResolved:false},overDeck:()=>false,DECK_Y:18,carrierX:0,
 STERN_X:-120,BOW_X:120,crashes,DECK_HALF_W:16,crash(type){crashes.push(type)},
 pacificUltra:false,planeShadow:Object.assign(new THREE.Object3D(),{material:{opacity:1}}),
 scene:new THREE.Scene()});
vm.runInContext(pick('setOkinawaActive','init'),game);
vm.runInContext(pick('updateShadow','updateClouds'),game);
vm.runInContext(pick('resolveGroundAndDeck','trap'),game);
(async()=>{
 const world=await new OkinawaWorld(OKINAWA_DATA,{vegetationDensity:.38}).build();
 game.okinawaWorld=world;world.root.position.x=10000;game.scene.add(world.root);
 game.setOkinawaActive(true);
 assert.equal(world.root.visible,true);assert.equal(game.sea.visible,true);
 assert.equal(world.water.visible,false,'flat test water must not cover reflective ocean');
 assert.equal(game.seaUniforms.uCoast.value,world.coastTexture);
 assert.equal(game.seaUniforms.uCoastActive.value,1);
 assert.equal(game.islands[0].group.visible,false);
 assert.ok(world.objectCount<30000,'Reduced game decoration fits its budget');
 assert.ok(world.shoreDistance(-2495,-2548)>100,'Measured land location');
 const hillX=-2495,hillZ=-2548,surface=world.getSurfaceHeight(hillX,hillZ);
 assert(surface>world.rawHeight(hillX,hillZ)+15,'Existing inland ridge has stronger relief');
 game.P.pos={x:hillX+10000,y:surface+1.9,z:hillZ};game.resolveGroundAndDeck(.016);
 assert.deepEqual(game.crashes,['TERRAIN'],'Player hits the rendered hillside after root translation');
 game.crashes.length=0;game.P.pos={x:hillX+10000,y:surface+2.1,z:hillZ};game.resolveGroundAndDeck(.016);
 assert.deepEqual(game.crashes,[],'Player above hillside remains airborne');
 game.P.pos={x:3000,y:50,z:-2000};game.resolveGroundAndDeck(.016);
 assert.deepEqual(game.crashes,[],'Offshore air has no land collision');
 game.P.pos={x:7505,y:200,z:-2548};game.updateShadow();
 assert.ok(Math.abs(game.planeShadow.position.y-surface-.12)<.001,'Shadow rests on the rendered hillside');
 assert.ok(game.planeShadow.visible,'Shadow remains visible at low altitude above terrain');
 game.P.pos={x:3000,y:200,z:-2000};game.updateShadow();
 assert.equal(game.planeShadow.position.y,.45,'Shadow returns to sea level offshore');
 game.P.pos={x:0,y:50,z:0};game.updateShadow();
 assert.equal(game.planeShadow.position.y,19.05,'Carrier deck shadow is unchanged');
 game.setOkinawaActive(false);
 assert.equal(world.root.visible,false);assert.equal(game.sea.visible,true);
 assert.equal(game.seaUniforms.uCoastActive.value,0);
 assert.equal(game.islands[0].group.visible,true);
 assert.match(world.water.material.vertexShader,/vLocal=position/);
 assert.match(world.water.material.fragmentShader,/p=vLocal\.xz/);
 assert.match(html,/title:"Okinawa", sub:"Okinawa Coast · Free Flight", free:true, okinawa:true/);
 const theater=vm.runInNewContext(fs.readFileSync(path.join(root,'pacific-theater.js'),'utf8')+'\nwindow.PacificTheater',{window:{}});
 const missions=vm.runInNewContext(html.slice(html.indexOf('const MISSIONS = ['),html.indexOf('\n\nasync function prepareOkinawa'))+'; MISSIONS',{PacificTheater:theater,ImperialSorties:require('../../imperial-sorties.js'),PbyPatrol:require('../../pby-patrol.js')});
 assert.equal(missions.at(-1).free,true,'free flight stays outside combat campaign');
 assert.deepEqual(Array.from(missions.slice(-5,-1),m=>m.sub),require('../../imperial-sorties.js').missions.map(m=>m.sub),'Build 326: two strikes, an escort and the Ohka interception close the expanded cruise');
 assert.equal(missions.at(-6).theater,'patrol','the Catalina patrol sorties (Build 258) stand before them; the fuel-reserve return sits before the tanker, Betty and Ten-Go sorties');
 assert.deepEqual(Array.from(missions.slice(-13,-5),m=>m.theater),['reserve','tanker','fleet','tengo','patrol','patrol','patrol','patrol']);
 assert.equal(missions.filter(m=>m.pby).length,4,'Dumbo, submarine hunt, contact report and Black Cat');
 for(const m of missions.filter(m=>m.pby))assert.equal(m.targets.length,0,'a search sortie never carries a target with a known position: '+m.sub);
 assert(missions.some(m=>m.sub==='Okinawa Recon'),'existing reconnaissance sortie remains available');
 assert.equal(missions.filter(m=>m.corsair).length,6,'two strikes plus convoy escort, US fleet defense, the Betty alarm and the Ohka interception (Build 326)');
 assert.equal(missions.find(m=>m.theater==='reserve').sbd,true,'Dauntless flies the focused reserve recovery');
 for(const m of missions.filter(m=>!m.free))for(const t of m.targets){
  const x=t.pos[0]-10000,z=t.pos[2];
  assert.ok(world.shoreDistance(x,z)<-(t.moored?90:300),'Okinawa ship target has offshore or moored draft clearance: '+m.sub+' '+x+','+z);
 }
 assert.match(html,/launchCampaignMission\(mission\+1\)/,'campaign advances through the world preparation path');
 assert.match(html,/const last=mission===MISSIONS\.length-2/);
 assert.match(html,/const last = mission===MISSIONS\.length-2/);
 assert.match(html,/await prepareOkinawa\(\);[\s\S]*?await preparePacificModels\(MISSIONS\[idx\][\s\S]*?startMission\(idx\);/,'all sorties prepare the coastline and models');
 assert.match(html,/if\(shoreMetres>5\.0\)discard/,'reflective sea masks the mapped land');
 assert.match(html,/function exitToMenu\(keepCheckpoint=false\)[\s\S]*?setOkinawaActive\(false\);\s*releaseOkinawa\(\)/);
 const count=world.objectCount;game.releaseOkinawa();
 assert.equal(game.okinawaWorld,null,'Leaving Okinawa releases the cached world');
 assert.equal(world.root.parent,null,'Leaving Okinawa detaches its scene from the renderer');
 game.releaseOkinawa(); // repeated exits must remain safe
 console.log('Okinawa game integration: '+count+' instances; offshore sorties, land/sea/deck shadows, collision, disposal and finale OK');
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict'),THREE=require('three');
require('../../sortie-systems.js');require('../../sortie-features.js');const Recovery=require('../../carrier-recovery.js');
const Weather=require('../../maritime-weather.js');
for(const name of ['clear','haze','fog','lowcloud','rain','squall','storm','typhoon','scattered','broken']){
 const cells=Weather.cellsFor(name,500,[{x:8000,z:1000}]);
 assert(cells.every(c=>Math.hypot(c.x-500,c.z)>3400),'recovery zone clear');
 for(const c of cells){
  const centre=Weather.sample(name,cells,[],{x:c.x,y:900,z:c.z}),outside=Weather.sample(name,cells,[],{x:c.x+c.radius*2,y:900,z:c.z});
  if(c.cb){assert(centre.intensity>.7&&centre.warning.includes('EXIT'));assert(outside.intensity<centre.intensity);assert(centre.far<outside.far);}
  const above=Weather.sample(name,cells,[],{x:c.x,y:c.top+600,z:c.z});assert.equal(above.intensity,0);
 }
}
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x8b989e,160,1600);
const texture=new THREE.DataTexture(new Uint8Array(4*4*4).fill(255),4,4,THREE.RGBAFormat);
const weather=Weather.create(THREE,scene,texture);weather.reset('storm');
// Build 302: five thunderheads (three on the route, two around the fleet), no flat sea fog in a gale
// Build 304: plus small heaped cumulus between them; ~50-60 lit billows a tower (budget: the pool of 960)
assert.equal(weather.cells.filter(c=>!c.small).length,5);assert.equal(weather.report().cells,5);assert(weather.report().small>0);assert.equal(weather.banks.length,0);assert(weather.layers.count<=480,'storm parts '+weather.layers.count);
weather.reset('typhoon');assert.equal(weather.cells.filter(c=>c.cb).length,7);assert(weather.layers.count<=520,'typhoon parts '+weather.layers.count);
weather.reset('squall');assert.equal(weather.report().cb,6,'heavy showers: six towers');
assert.equal(Weather.smallFor('squall',500).length,0,'Build 305: no fair-weather cumulus in a downpour');
{const all=Weather.cellsFor('storm',500,[{x:8000,z:1000}]).concat(Weather.smallFor('storm',500));   // the small cumulus never rain and never hide the towers
 const towers=all.filter(c=>!c.small);assert(all.length>towers.length);for(const c of all.filter(c=>c.small)){const p={x:c.x,y:200,z:c.z},a=Weather.sample('storm',all,[],p),b=Weather.sample('storm',towers,[],p);assert(a.intensity===b.intensity&&a.rain===b.rain&&a.far===b.far);}
 const sq=Weather.cellsFor('squall',500,[{x:8000,z:1000}]),t=sq.find(c=>c.cb),under=Weather.sample('squall',sq,[],{x:t.x,y:100,z:t.z}),clear=Weather.sample('squall',sq,[],{x:t.x+t.radius*3,y:100,z:t.z});
 assert(under.rain>1&&under.far<600&&clear.far>under.far,'under a shower a wall of rain closes the view in: '+under.far);}
weather.reset('rain');assert.equal(weather.banks.length,2);
// a heavy cell is dark underneath and bright on top
{const parts=Weather.cellParts(Weather.cellsFor('storm',0)[0]);const shades=parts.map(p=>p.shade*p.shade);assert(Math.min(...shades)<.12&&Math.max(...shades)>.9,'contrast '+Math.min(...shades)+' '+Math.max(...shades));
 // Build 304: every part knows where it sits on the tower (lights the tower as one body) and which billow of the atlas it shows
 assert(parts.every(p=>p.n&&Math.abs(Math.hypot(...p.n)-1)<1e-6&&p.v>=0&&p.v<8));
 const base=parts.filter(p=>p.n[1]<-.8),crown=parts.filter(p=>p.n[1]>.7);assert(base.length>=4&&crown.length>=8);
 assert(Math.max(...base.map(p=>p.shade))<Math.min(...crown.map(p=>p.shade)),'dark base, white crown');}
// Build 304: the billow atlas - four cauliflower shapes with normals (RG), thickness (B) and density (A); transparent margins
{const tex=Weather.makeBillows(THREE),d=tex.image.data,W=tex.image.width;assert.equal(W,256);
 const at=(x,y,c)=>d[(y*W+x)*4+c];let solid=0;for(let cell=0;cell<4;cell++){const ox=(cell%2)*128,oy=(cell>>1)*128;
  assert.equal(at(ox+1,oy+64,3),0);assert.equal(at(ox+64,oy+126,3),0);assert(at(ox+64,oy+58,3)>200,'a dense middle');
  // the normal leans outward on the left and right flanks and upward on top
  let l=0,r=0;for(let y=40;y<80;y++){for(let x=ox+8;x<ox+60;x++)if(at(x,oy+y,3)>128&&at(x,oy+y,3)<250){l+=at(x,oy+y,0)-128;break;}for(let x=ox+120;x>ox+68;x--)if(at(x,oy+y,3)>128&&at(x,oy+y,3)<250){r+=at(x,oy+y,0)-128;break;}}
  assert(l<0&&r>0,'normals lean out '+l+' '+r);for(let i=0;i<128*128;i++)if(d[(((i>>7)+oy)*W+ox+(i&127))*4+3]>128)solid++;}
 assert(solid>4*128*128*.25&&solid<4*128*128*.75,'billows fill part of the quad: '+solid);tex.dispose();}
// a squall line moves in and is kept through a weather change when asked, dropped otherwise
weather.reset('broken',0);const line=weather.addFront({x:6000,z:0,dx:-1,dz:0,speed:30,count:4});
assert.equal(line.length,4);assert(line.every(c=>c.cb&&c.front&&c.vx===-30));
{const cam=new THREE.PerspectiveCamera();cam.position.set(0,300,0);const x0=line[0].x;for(let i=0;i<20;i++)weather.render(.1,cam,{getPixelRatio:()=>1});assert(Math.abs(line[0].x-(x0-60))<1e-6,'front cells move');
 const mid=Weather.sample('broken',weather.cells,[],{x:line[1].x,y:900,z:line[1].z});assert(mid.intensity>.7&&/SQUALL LINE|EXIT/.test(mid.warning));}
weather.reset('storm',0,[],{keepFronts:true});assert.equal(weather.cells.filter(c=>c.front).length,4);
weather.reset('storm',0);assert.equal(weather.cells.filter(c=>c.front).length,0);
// heavy weather is rough below the cloud even outside a cell
Object.assign(FlightOps.weather.typhoon,{turb:.7});   // the Pacific page sets this
assert(Weather.sample('typhoon',[],[],{x:0,y:200,z:0}).turb>.5&&Weather.sample('clear',[],[],{x:0,y:200,z:0}).turb===0);
weather.reset('storm');
const camera=new THREE.PerspectiveCamera();camera.position.set(weather.cells[0].x,180,weather.cells[0].z);
const renderer={getPixelRatio:()=>1.5};weather.render(.05,camera,renderer,{rain:.4});
assert(weather.rainMesh.isPoints&&!weather.rainMesh.isInstancedMesh,'rain is tiny drops, never long cylinders');
assert(weather.rainMesh.visible&&weather.rainMesh.geometry.drawRange.count<=8000*.4+1,'the rain budget caps the drops');
const before=weather.rainMesh.geometry.attributes.position.array.slice();camera.position.x+=3;weather.render(.05,camera,renderer,{rain:.4});
assert(before.some((v,i)=>v!==weather.rainMesh.geometry.attributes.position.array[i]));
const a=weather.rainMesh.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){assert(Math.abs(a[i])<=45&&Math.abs(a[i+1])<=30&&Math.abs(a[i+2])<=45);}
// Build 304: the billows are drawn far to near (an instanced mesh is not sorted)
{const L=weather.layers,m=new THREE.Matrix4(),v=new THREE.Vector3(),d=[];for(let i=0;i<L.count;i++){L.getMatrixAt(i,m);d.push(v.setFromMatrixPosition(m).distanceTo(camera.position));}
 assert(L.count>100&&d.every((x,i)=>i===0||x<=d[i-1]+40),'sorted far to near');}
const cell=weather.cells[0],p={alive:true,hull:100,pos:new THREE.Vector3(cell.x,900,cell.z),vSpeed:0,rollVel:0,pitchVel:0};let damage=0;
for(let i=0;i<600;i++){weather.render(.02,camera,renderer);weather.disturb(p,.02,n=>damage+=n);}
assert(damage>0&&Math.abs(p.pos.y-900)>1,'sustained CB penetration affects flight');
const damageBeforeExit=damage;p.pos.x=cell.x+cell.radius*3;for(let i=0;i<50;i++)weather.disturb(p,.05,n=>damage+=n);assert.equal(damage,damageBeforeExit,'no damage callbacks after leaving the cell');
p.onDeck=true;const height=p.pos.y;weather.disturb(p,1,n=>damage+=n);assert.equal(p.pos.y,height,'grounded aircraft not thrown around');
const sea={uFogNear:{value:0},uFogFar:{value:0}};for(let i=0;i<120;i++)FlightOps.visibility(scene,[],p.pos,'storm',.05,sea,{far:250});
assert(scene.fog.far<255&&sea.uFogFar.value===scene.fog.far);
weather.reset('clear');assert.equal(weather.layers.count,0);assert.equal(weather.report().exposure,0);
weather.render(0,camera,renderer);assert.equal(weather.rainMesh.visible,false);weather.dispose();assert.equal(scene.children.length,0);
const pilot={spd:35,fuel:100,flap:1,gear:1,torps:1};SortieFeatures.Handling.configure(pilot,'avenger','torpedo','pacific');
const band=Recovery.approach(pilot);assert(band.tooSlow&&band.lowLimit>band.warning&&band.highLimit>band.reference);
pilot.spd=band.reference;assert(!Recovery.approach(pilot).tooSlow&&!Recovery.approach(pilot).tooFast);
console.log('Local CB/sea-fog/rain, clear recovery zone, bounded instanced clouds/point rain, hazardous penetration and dynamic approach band passed.');

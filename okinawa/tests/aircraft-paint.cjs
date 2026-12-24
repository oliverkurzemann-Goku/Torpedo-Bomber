/* Build 327/328: the P-38, the Spitfire and the Ju 87 were nearly black in the Rhine game (no display gamma there). 1) the page paints exactly these three, 2) AircraftFinish.paint shows the
 * base colour as painted: the texture is switched, not copied; glass, plain colours and roughness stay; the measured brightness in the real game is checked by aircraft-brightness-browser.cjs. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),THREE=require('three'),root=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(root,'remagen-mission.html'),'utf8');
assert.ok(/k==='p38'\|\|k==='spitfire'\|\|k==='ju87'\)[^\n]*aircraftFinish\.paint\(src\)/.test(html),'the model loader paints the P-38, the Spitfire and the Ju 87');
const finish=require('../../aircraft-finish.js').create(THREE,null),t=new THREE.Texture(),rough=new THREE.Texture();t.encoding=THREE.sRGBEncoding;
const a=new THREE.MeshStandardMaterial({map:t,metalnessMap:rough,roughness:.7}),b=new THREE.MeshStandardMaterial({map:t}),glass=new THREE.MeshStandardMaterial({color:0x304050,transparent:true,opacity:.4});
const g=new THREE.Group(),box=new THREE.BoxGeometry();for(const m of [a,[b,glass]])g.add(new THREE.Mesh(box,m));
finish.paint(g);const v=t.version;finish.paint(g);
assert.equal(t.encoding,THREE.LinearEncoding);assert.equal(t.version,v,'a second call uploads nothing');assert.ok(a.map===t&&b.map===t,'the texture is shared, not copied');
assert.equal(rough.encoding,THREE.LinearEncoding);assert.equal(a.roughness,.7);assert.equal(glass.color.getHex(),0x304050);
console.log('PASS aircraft-paint: dark camouflage is shown as painted');

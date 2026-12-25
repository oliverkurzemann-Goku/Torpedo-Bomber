/* Build 327/328: how bright the P-38, the Spitfire and the Ju 87 are drawn in the real Rhine game by day (reported: "viel zu dunkel"). Median luminance (0-255) of the pixels an aircraft covers,
 * from behind and from the side, plus a night check that nothing glows. Build 326 measured 24/15 (P-38) and 35/24 (Spitfire), Build 327 27/18 (Ju 87); the Bf 109 73/86. Pictures: test-visuals/build328-*.png. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..'),shots=path.join(root,'test-visuals');
const executable=[process.env.GAME_TEST_CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!executable){if(process.env.CI)throw Error('Chrome required');console.log('Aircraft brightness: skipped locally (no Chrome).');process.exit(0);}
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404).end();return;}
 r.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'})[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync(shots,{recursive:true});
 const browser=await chromium.launch({executablePath:executable,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),report={};
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('graphicsQuality','low');}catch{}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/remagen-mission.html?v=330&surprises=off');await page.waitForFunction(()=>state===ST.MENU&&realWorldReady,null,{polling:200});
  await page.evaluate(()=>{window.sortie=id=>{const i=MISSIONS.findIndex(m=>m.id===id);selectedMission=i;briefPlan=chooseEuropePlan(i);briefPlan.weather='clear';startMission(i);finishLaunchIntro(false);show('menu',false);show('brief',false);
     document.querySelectorAll('body>*').forEach(e=>{if(!e.querySelector('canvas')&&e.tagName!=='CANVAS')e.style.visibility='hidden';});planeGroup.visible=false;};
   window.measure=async(kind,d)=>{await ensureModel(kind);const x=10000,z=16000,y=groundY(x,z)+400;if(window.__a)scene.remove(__a);const a=window.__a=buildAircraft(kind);a.position.set(x,y,z);scene.add(a);
    camera.position.set(x+d[0],y+d[1],z+d[2]);camera.up.set(0,1,0);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);
    const grab=()=>{renderGraphics();const c=document.createElement('canvas');c.width=960;c.height=600;const g=c.getContext('2d');g.drawImage(renderer.domElement,0,0,960,600);return g.getImageData(0,0,960,600).data;};
    a.visible=false;const p=grab();a.visible=true;const q=grab(),L=[];for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>12)L.push(.2126*q[i]+.7152*q[i+1]+.0722*q[i+2]);
    L.sort((m,n)=>m-n);return Math.round(L[L.length>>1]);};});
  await page.evaluate(()=>sortie('free'));
  for(const kind of ['bf109','p38','spitfire','ju87']){report[kind]={chase:await page.evaluate(k=>measure(k,[0,5,-24]),kind),side:await page.evaluate(k=>measure(k,[14,3,4]),kind)};if(kind!=='bf109')await page.screenshot({path:path.join(shots,`build328-${kind}-day.png`)});}
  await page.evaluate(()=>sortie('jackal'));report.p38.night=await page.evaluate(()=>measure('p38',[14,3,4]));
  console.log(JSON.stringify(report));fs.writeFileSync(path.join(root,'app/release/aircraft-brightness-browser.json'),JSON.stringify(report,null,1)+'\n');
  for(const kind of ['p38','spitfire','ju87']){const r=report[kind];assert.ok(r.chase>=60&&r.chase<=160,kind+' from behind '+r.chase);assert.ok(r.side>=45,kind+' from the side '+r.side);}
  assert.ok(report.p38.night<=45,'the night fighter stays dark at night '+report.p38.night);assert.deepEqual(errors,[]);console.log('PASS aircraft-brightness-browser');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

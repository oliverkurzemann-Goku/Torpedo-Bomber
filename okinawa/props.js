/* Build 332: Instinct's vehicles, village props, coastal plants and ground marks on Okinawa: which stands where. Rules only;
 * props.js draws. Runs last, on the finished island, with a random sequence of its own, so nothing else moves. Local metres.
 * None of it is a target; the dispersal gun of the coastal strike is placed by the game. Positions are illustrative. */
(function(root){
 'use strict';
 const mulberry=seed=>()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 function build(world,pack,{airfield,density=1}={}){
  const THREE=root.THREE,P=root.Props,ground=(x,z)=>world.getSurfaceHeight(x,z),shore=(x,z)=>world.shoreDistance(x,z),rand=mulberry(76021);
  const field=new P.Field(THREE,world.root,pack,{near:150,far:1100,ground,cap:64,farCap:240,name:'IslandProps'}),marks=new P.Marks(THREE,world.root,pack,{ground,cap:120,lift:.10});
  const count={},cells=new Map(),C=8;
  const free=(x,z,r)=>{for(let i=Math.floor((x-r-9)/C);i<=Math.floor((x+r+9)/C);i++)for(let j=Math.floor((z-r-9)/C);j<=Math.floor((z+r+9)/C);j++)for(const p of cells.get(i+','+j)||[])if(Math.hypot(p[0]-x,p[1]-z)<p[2]+r)return false;return true;};
  const level=(x,z,r)=>{const h=[[-r,0],[r,0],[0,-r],[0,r]].map(([a,b])=>ground(x+a,z+b));return Math.max(...h)-Math.min(...h);};
  const inHouse=(x,z,m=.4)=>(near.get(Math.floor(x/64)+','+Math.floor(z/64))||[]).some(h=>{const dx=x-h.x,dz=z-h.z,c=Math.cos(h.rot),s=Math.sin(h.rot);return Math.abs(dx*c-dz*s)<h.w/2+m&&Math.abs(dx*s+dz*c)<h.depth/2+m;});
  const near=new Map();for(const h of world.houseSites||[])for(const a of [-1,0,1])for(const b of [-1,0,1]){const k=(Math.floor(h.x/64)+a)+','+(Math.floor(h.z/64)+b);if(!near.has(k))near.set(k,[]);near.get(k).push(h);}
  const put=(what,kind,x,z,rot,r,extra={},{dry=6,slope=r*.5,road=true}={})=>{
   if(Math.max(Math.abs(x),Math.abs(z))>7850||shore(x,z)<dry||!free(x,z,r)||road&&world.nearRoad(x,z)||[[0,0],[-r,0],[r,0],[0,-r],[0,r]].some(([a,b])=>inHouse(x+a,z+b))||level(x,z,r)>slope)return null;
   const k=Math.floor(x/C)+','+Math.floor(z/C);if(!cells.has(k))cells.set(k,[]);cells.get(k).push([x,z,r]);count[what]=(count[what]||0)+1;return field.add(kind,{x,z,rot,...extra});};
  const seaward=(x,z)=>{const e=9;return Math.atan2(shore(x-e,z)-shore(x+e,z),shore(x,z-e)-shore(x,z+e));};

  // ---- fishing villages: boats on the beach before every shed, nets, a jetty of three pieces with boats beside it
  const sheds=(world.houseSites||[]).filter(h=>h.place==='oki_bootsschuppen'),piers=[];
  for(const h of sheds){
   const dir=seaward(h.x,h.z),sx=Math.sin(dir),sz=Math.cos(dir);let d=0;while(d<90&&shore(h.x+sx*d,h.z+sz*d)>7)d+=2;
   for(let k=0;k<3;k++){const u=(k-1)*3.4+(rand()-.5),b=d-1-rand()*3;put('boats ashore','sabani',h.x+sx*b+sz*u,h.z+sz*b-sx*u,dir+(rand()-.5)*.5,1.6,{lean:true,y:.05},{dry:2,slope:2.4,road:false});}
   put('nets','netzgestell',h.x+sx*(h.depth/2+5)+sz*6,h.z+sz*(h.depth/2+5)-sx*6,dir+(rand()-.5)*.6,1.6,{},{dry:4,road:false});
   if(piers.some(p=>Math.hypot(p[0]-h.x,p[1]-h.z)<260))continue;
   const at=[h.x+sz*17,h.z-sx*17],out=seaward(...at),ox=Math.sin(out),oz=Math.cos(out);let s=0;while(s<120&&shore(at[0]+ox*s,at[1]+oz*s)>0)s+=1;
   if(s>=120||shore(at[0]+ox*(s+16),at[1]+oz*(s+16))>-8)continue;piers.push([h.x,h.z]);
   for(let k=0;k<4;k++){const b=s-2+k*4.8;field.add('steg',{x:at[0]+ox*b,z:at[1]+oz*b,rot:out,y:.42,fixed:true});}
   for(const [b,side] of [[11,1],[6,-1],[16,-1]])field.add('sabani',{x:at[0]+ox*(s+b)+oz*side*2.2,z:at[1]+oz*(s+b)-ox*side*2.2,rot:out+(side>0?0:Math.PI)+(rand()-.5)*.12,y:.16,fixed:true});
   count.jetties=(count.jetties||0)+1;
  }

  // ---- the yards: jars take the place of the plain cylinders, carts, crates, cane at the mills and farmsteads
  world.root.traverse(o=>{if(o.isInstancedMesh&&o.name==='Village water jars'){const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const e=m.elements;if(e[13]>-50&&put('jars','tonkruge',e[12],e[14],i*1.3,.9,{},{road:false,slope:1}))continue;}o.visible=false;}});
  for(const h of world.houseSites||[]){
   if(h.damaged)continue;const a=rand(),b=rand(),side=rand()<.5?-1:1,c=Math.cos(h.rot),s=Math.sin(h.rot),at=(u,v)=>[h.x+u*c+v*s,h.z-u*s+v*c],beside=(g=1.6)=>at(side*(h.w/2+g),(b-.5)*h.depth*.8);
   if(!h.place){if(a<.34)put('jars','tonkruge',...beside(1.3),a*30,.8,{},{road:false});else if(a<.42)put('carts','karren',...beside(2.2),h.rot+(b-.5),1.3,{lean:true});else if(a<.45)put('cane','zuckerrohr',...beside(2),h.rot,1.2);}
   else if(h.place==='oki_zuckermuehle'){for(let k=0;k<6;k++)put('cane','zuckerrohr',...at(side*(h.w/2+2.2+(k%2)*2.2),(k-2.5)*2.3),h.rot+1.57+(rand()-.5)*.4,1);put('carts','karren',...at(-side*(h.w/2+3),2),h.rot,1.4,{lean:true});}
   else if(h.place==='oki_hof'){put('cane','zuckerrohr',...at(side*(h.w/2+2.4),0),h.rot,1.2);put('carts','karren',...at(-side*(h.w/2+2.6),b*4),h.rot+.4,1.4,{lean:true});}
  }
  // modelled palms in the village yards; the simple ones step back
  world.root.traverse(o=>{if(!o.isInstancedMesh||!/^Village palm/.test(o.name))return;if(/trunks/.test(o.name)){const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const e=m.elements,k=Math.hypot(e[0],e[2]);if(k<.05)continue;field.add('palme',{x:e[12],z:e[14],rot:i*2.4,s:1.15*k+.1});count['yard palms']=(count['yard palms']||0)+1;}}o.visible=false;});
  // the banyans on the village squares and at the hamlets, at the height (and so the collision crown) of the simple ones
  world.root.traverse(o=>{if(!o.isInstancedMesh||!/^Okinawa banyan/.test(o.name))return;const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const e=m.elements;field.add('banyan',{x:e[12],z:e[14],rot:i*2.4+1,s:Math.hypot(e[4],e[5],e[6])/6.85,y:-.1});count.banyans=(count.banyans||0)+1;}o.count=0;o.visible=false;});
  const squares=field.items.filter(i=>i.kind==='banyan').map(i=>[i.x,i.z]);
  for(const v of world.villages||[]){if(v.kind==='fish'||squares.some(p=>Math.hypot(p[0]-v.x,p[1]-v.z)<150))continue;
   for(let k=0;k<40;k++){const a=k*2.4,r=13+k*.9,x=v.x+Math.cos(a)*r,z=v.z+Math.sin(a)*r,h=11+rand()*3;if(inHouse(x,z,3)||(world.villageLanes||[]).length&&world.nearRoad(x,z)||!put('banyans','banyan',x,z,k*1.7,3,{s:h/6.85,y:-.1},{dry:20,slope:2}))continue;
    world.treeIndex?.add(x,z,ground(x,z),h,h*.6,h*.12);squares.push([x,z]);break;}}

  // ---- the airfield: vehicles by the pads, guns around it, traces of earlier raids beside the strip
  if(airfield){
   const {x,z}=airfield,camp=[['jp_planenlaster',-120,-96,1.57],['jp_planenlaster',-108,-104,1.57],['jp_planenlaster',215,-104,0],['jp_kurierwagen',-300,-92,.4],['jp_kurierwagen',60,-100,1.5],['kistenstapel',-96,-92,.3],['kistenstapel',-90,-95,1.9],['kistenstapel',120,-110,.2],
    ['jp_panzerkulisse',-345,-150,.8],['jp_panzerkulisse',-332,-158,.8],['jp_flakkulisse',-430,70,2.4],['jp_flakkulisse',-60,-190,.2],['jp_flakkulisse',330,-165,-.4]];
   for(const [kind,dx,dz,rot] of camp)for(const [ax,az] of [[0,0],[0,-16],[18,0],[-18,-12],[18,-20]]){const px=x+dx+ax,pz=z+dz+az;
    if(shore(px,pz)<14||!free(px,pz,2.4)||world.nearRoad(px,pz)||inHouse(px,pz,2)||level(px,pz,3)>2)continue;put('airfield',kind,px,pz,rot,2,{lean:true},{road:false,slope:2.4});break;}
   for(let k=0,n=0;k<160&&n<34;k++){const px=x+(rand()-.5)*1100,pz=z+(rand()<.5?-1:1)*(62+rand()*330);if(shore(px,pz)<20||world.nearRoad(px,pz)||inHouse(px,pz,6)||!free(px,pz,3)||level(px,pz,5)>3)continue;
    const r=rand();if(r<.8)marks.add(r<.45?'krater_gross_flach':r<.7?'krater_klein_flach':'brandfleck_kompakt',{x:px,z:pz,rot:r*40,s:1+rand()*.6,keep:true});else put('shattered',rand()<.5?'palme_abgebrochen':'palme_liegend',px,pz,rand()*6.28,2,{s:1.1});n++;count.scars=(count.scars||0)+1;}
  }

  // ---- an American beachhead on the flat northern beach, far from the Japanese airfield
  let best=null;for(let k=0;k<5000;k++){const x=-7000+rand()*4500,z=-7000+rand()*3600,d=shore(x,z);if(d<34||d>70||airfield&&Math.hypot(x-airfield.x,z-airfield.z)<2600||world.nearHouse(x,z)||world.nearRoad(x,z))continue;const l=level(x,z,34);if(!best||l<best.l)best={x,z,l};}
  if(best&&best.l<7){
   const dir=seaward(best.x,best.z)+Math.PI,c=Math.cos(dir),s=Math.sin(dir),at=(u,v)=>[best.x+u*c+v*s,best.z-u*s+v*c];
   for(const [kind,u,v,rot,r] of [['us_panzerkulisse',-22,22,.1,2.6],['us_panzerkulisse',-8,30,-.1,2.6],['us_panzerkulisse',9,27,.2,2.6],['us_planenlaster',-16,-2,1.5,2.4],['us_planenlaster',-5,-3,1.6,2.4],['us_planenlaster',20,3,.2,2.4],['us_gelaendewagen',4,8,.7,1.7],['us_gelaendewagen',28,16,-.6,1.7],
     ['kistenstapel',-26,-10,.2,1.2],['kistenstapel',-22,-12,1.1,1.2],['kistenstapel',-18,-10,.5,1.2],['kistenstapel',12,-9,.9,1.2],['kistenstapel',16,-11,0,1.2],['us_flakkulisse',36,-2,.5,2.2],['us_flakkulisse',-40,4,-.4,2.2]]){const [x,z]=at(u,v);put('beachhead',kind,x,z,dir+rot,r,{lean:true},{slope:4,road:false});}
   for(let k=0;k<26;k++){const [x,z]=at((rand()-.5)*190,20+rand()*150);if(shore(x,z)<8||!free(x,z,3)||world.nearRoad(x,z)||inHouse(x,z,5))continue;const r=rand();if(r<.62)marks.add(r<.35?'krater_gross_flach':'krater_klein_flach',{x,z,rot:r*50,s:1+rand()*.6,keep:true});else if(r<.72)marks.add('brandfleck_lang',{x,z,rot:r*50,s:1.2,keep:true});else put('shattered',r<.86?'palme_abgebrochen':'palme_liegend',x,z,rand()*6.28,2,{s:1.1});}
   count.beach=[Math.round(best.x),Math.round(best.z)];
  }

  // ---- the shore: grass and shrubs behind the beach, palms, wind-bent pines on the cliffs
  const want={gras:2600*density,strandstrauch:1700*density,palme:420*density,windkiefer:420*density},got={gras:0,strandstrauch:0,palme:0,windkiefer:0};
  for(let k=0;k<90000;k++){
   const x=(rand()-.5)*15600,z=(rand()-.5)*15600,d=shore(x,z);if(d<5||d>90)continue;const h=ground(x,z),steep=level(x,z,4),n=rand();
   const go=(kind,what,r,extra,rules)=>{if(got[kind]<want[kind]&&put(what,kind,x,z,rand()*6.28,r,extra,rules))got[kind]++;};
   if(d<30&&steep<3){if(n<.5){for(let i=0;i<4;i++)if(got.gras<want.gras&&put('grass','gras',x+(rand()-.5)*9,z+(rand()-.5)*9,rand()*6.28,.7,{s:.9+rand()*.7},{dry:5,slope:1.5}))got.gras++;}
    else if(n<.8)go('strandstrauch','shrubs',1.3,{s:.9+rand()*.9,y:-.05},{dry:9});else go('palme','palms',1.4,{s:1.0+rand()*.5},{dry:12});}
   else if(h>7&&steep<6){if(n<.55)go('windkiefer','pines',1.8,{s:.9+rand()*.7,y:-.1},{dry:10,slope:4});else go('strandstrauch','shrubs',1.3,{s:.9+rand()*.9,y:-.08},{dry:9,slope:2.4});}
  }
  pack.leaf.value.set(.26,.40,.15,.7);   // the plants arrive a shade too mint beside the island's woods
  field.prepare();
  return {field,marks,count,update(x,y,z,scale){field.update(x,y,z,scale);},dispose(){marks.dispose();field.dispose();}};
 }
 root.OkinawaProps={build};if(typeof module==='object'&&module.exports)module.exports=root.OkinawaProps;
})(typeof window!=='undefined'?window:globalThis);

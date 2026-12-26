/* Build 332: what stands where on the Rhine map: vehicles, carts, barrels, market stalls, barges, single trees, hedges and the
 * traces of the fighting around the bridge. Rules only; props.js draws. Everything is decided by position hashes, so the same
 * map comes out every time. Nothing here is a target: tanks and guns stand only on the friendly side's own airfield.
 * Positions are plausible guesses, not historical records. */
(function(root){
 'use strict';
 const hash=(x,z,salt)=>{const s=Math.sin(x*12.9898+z*78.233+salt*37.719)*43758.5453;return s-Math.floor(s);};
 const inside=(x,z,ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [ax,az]=ring[i],[bx,bz]=ring[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit;}return hit;};
 // Ground tests against the real map data: roads (their ribbons float above the terrain), rails, water, buildings, woods, airfields.
 class Site{
  constructor(osm,terrain,fields){this.osm=osm;this.terrain=terrain;this.fields=fields;this.index=new Map();}
  tile(x,z){const S=this.osm.tileSize,key=Math.floor(x/S)+','+Math.floor(z/S);
   if(!this.index.has(key)){const data=this.osm.sourceTiles.get(key),[tx,tz]=key.split(',').map(Number);this.index.set(key,data?{data,ox:tx*S,oz:tz*S,index:this.osm._buildForestExclusion(data,tx*S,tz*S)}:null);}
   return this.index.get(key);}
  // Is this point on a road (ribbon 6 m wide, and it floats 1.4 m above the ground), a railway, a building or water? The
  // index is the one the woods use, with its margins for tree crowns taken off again.
  blocked(x,z,t){
   for(const f of t.index.cells.get(Math.floor(x/t.index.cellSize)+','+Math.floor(z/t.index.cellSize))||[]){
    if(f.kind==='segment'){const dx=f.bx-f.ax,dz=f.bz-f.az,k=Math.max(0,Math.min(1,((x-f.ax)*dx+(z-f.az)*dz)/(dx*dx+dz*dz||1))),d2=(x-f.ax-k*dx)**2+(z-f.az-k*dz)**2,w=f.source==='road'?3.6:f.source==='rail'?3.2:Math.sqrt(f.r2)-3;if(d2<w*w)return true;}
    else if(f.kind==='polygon'){if(inside(x,z,f.ring))return true;}
    else{const dx=x-f.x,dz=z-f.z,lx=dx*f.c-dz*f.s,lz=dx*f.s+dz*f.c;if(Math.abs(lx)<f.hw-6.6&&Math.abs(lz)<f.hd-6.6)return true;}
   }
   return false;
  }
  height(x,z){return this.terrain.getRenderedHeight(x,z);}
  // free ground of radius r, not steeper than `slope` metres across it
  clear(x,z,r,slope=1.2,{woods=false,field=true}={}){
   const at=[[0,0],[-r,0],[r,0],[0,-r],[0,r]];
   if(field&&this.fields.some(f=>Math.abs(x-f[0])<560&&Math.abs(z-f[1])<330))return false;
   for(const [dx,dz] of at){const t=this.tile(x+dx,z+dz);if(!t||this.blocked(x+dx,z+dz,t)||this.water?.(x+dx,z+dz))return false;
    if(!woods&&(t.data.forests||[]).some(ring=>inside(x+dx-t.ox,z+dz-t.oz,ring)))return false;}
   const h=at.map(([dx,dz])=>this.height(x+dx,z+dz));return Math.max(...h)-Math.min(...h)<=slope;
  }
 }
 /* options: field (Props.Field), marks (Props.Marks), osm, terrain, fields [[x,z] allied, [x,z] german], length (runway),
  * river {points}, water(x,z), bridge {x,z,dx,dz}, factory [x,z] */
 function build({field,marks,osm,terrain,fields,river,water,bridge,factory,scenes=true}){
  const site=new Site(osm,terrain,fields);site.water=water;const taken=new Map(),cell=6;
  const free=(x,z,r)=>{for(let i=Math.floor((x-r-9)/cell);i<=Math.floor((x+r+9)/cell);i++)for(let j=Math.floor((z-r-9)/cell);j<=Math.floor((z+r+9)/cell);j++)for(const p of taken.get(i+','+j)||[])if(Math.hypot(p[0]-x,p[1]-z)<p[2]+r)return false;return true;};
  const put=(kind,x,z,rot,r,extra={},rules={})=>{
   if(x<40||z<40||x>27960||z>31960||!free(x,z,r)||!site.clear(x,z,r,rules.slope??r*.42,rules))return null;
   const key=Math.floor(x/cell)+','+Math.floor(z/cell);if(!taken.has(key))taken.set(key,[]);taken.get(key).push([x,z,r]);
   return field.add(kind,{x,z,rot,...extra});};
  const count={},tally=(what,it)=>{if(it)count[what]=(count[what]||0)+1;return it;};

  // ---- beside the modelled houses: the house's front is its local +Z, metres in the matrix' own scale
  for(const b of osm.houses?.batches||[]){
   const h=b.mesh.userData.houses,m=h.matrices,[W,,D]=h.size,name=h.kind;
   for(let i=0;i<m.length/16;i++){
    const o=i*16,x=m[o+12],z=m[o+14],sx=Math.hypot(m[o],m[o+2]),sz=Math.hypot(m[o+8],m[o+10]),rot=Math.atan2(m[o+8],m[o+10]),c=Math.cos(rot),s=Math.sin(rot),a=hash(x,z,410),side=hash(x,z,411)>.5?1:-1;
    const near=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c],hw=W*sx/2,hd=D*sz/2;
    const beside=(kind,gap,turn,r,what,extra,rules)=>{const [px,pz]=near(side*(hw+gap),hd*(hash(x,z,412)-.5));return tally(what,put(kind,px,pz,rot+turn,r,extra,rules));};
    const ahead=(kind,lx,gap,turn,r,what,extra)=>{const [px,pz]=near(lx,hd+gap);return tally(what,put(kind,px,pz,rot+turn,r,extra));};
    if(/fachwerk|winzer/.test(name)){
     if(a<.10)beside('requisite_weinfaesser',2.2,side*1.57,1.3,'barrels');else if(a<.145)beside('requisite_weinwagen',2.6,(hash(x,z,413)-.5)*.6,2,'wagons',{lean:true});
     else if(a<.16)ahead('zivil_limousine',0,3,1.57,2.3,'cars',{lean:true});
    }else if(/bauernhaus|scheune|hof$/.test(name)){
     if(a<.10)beside('zivil_traktor',3,(hash(x,z,414)-.5)*1.4,2,'tractors',{lean:true});else if(a<.19)beside('requisite_weinwagen',3,(hash(x,z,415)-.5)*1.2,2.2,'wagons',{lean:true});
     else if(a<.33){const [px,pz]=near(side*(hw+8),-hd*.6);tally('oaks',put('eiche',px,pz,a*60,3,{s:1.15+hash(x,z,416)*.55,y:-.05}));}
     else if(a<.42){const [px,pz]=near(-side*(hw+9),0),n=4+Math.floor(hash(x,z,417)*4);for(let k=0;k<n;k++){const [qx,qz]=[px+(k-n/2)*6.2*s,pz+(k-n/2)*6.2*c];tally('poplars',put('pappel',qx,qz,k*2.1,1.3,{s:1.15+hash(qx,qz,418)*.4,y:-.05}));}}
    }else if(/stadthaus|putzhaus|gasthof|doppelhaus|siedlung|backstein/.test(name)){
     if(a<.05)beside('zivil_limousine',2.4,hash(x,z,419)>.5?0:3.14,2.3,'cars',{lean:true});else if(a<.075)beside('requisite_gepaeckkarren',1.6,a*40,.9,'handcarts');else if(a<.083)beside('de_sanitaetswagen',3,0,2.8,'ambulances',{lean:true});
     else if(/gasthof/.test(name)&&a<.4)ahead('requisite_weinfaesser',side*hw*.6,2,1.57,1.2,'barrels');
    }else if(/bahnhof/.test(name)){
     for(const [kind,lx,gap,turn,r] of [['requisite_gepaeckkarren',-3,2.2,.4,.9],['requisite_gepaeckkarren',4,2.4,1.9,.9],['de_pritschenlaster',-hw*.5,8,1.57,3],['zivil_limousine',hw*.5,7.5,1.57,2.3]])ahead(kind,lx,gap,turn,r,'station',/laster|limousine/.test(kind)?{lean:true}:{});
    }else if(/fabrik|werk/.test(name))for(const k of [-1,1])ahead('de_pritschenlaster',k*hw*.4,10,k*1.57,3,'works',{lean:true});
    // garden hedges and gorse on the side away from the road, thinly
    if(hash(x,z,420)<.05){const [px,pz]=near(0,-hd-6),n=3+Math.floor(hash(x,z,421)*4);for(let k=0;k<n;k++){const e=(k-n/2+.5)*2.6;tally('hedges',put('hecke',px+e*c,pz-e*s,rot+(k%2)*3.14,1.2,{s:1+hash(px+e,pz,422)*.35,y:-.05}));}}
   }
  }

  // ---- markets: six stalls in two rows on open ground in the middle of a town
  const towns=[...osm.villages?.cells||[]].filter(([,c])=>c.kind==='town'||c.kind==='wine'&&c.n>=60).sort((a,b)=>b[1].n-a[1].n),markets=[];
  for(const [,c] of towns){
   if(markets.length>=14)break;if(markets.some(m=>Math.hypot(m[0]-c.x,m[1]-c.z)<1500))continue;
   search:for(let ring=0;ring<9;ring++)for(let k=0;k<8;k++){
    const an=k*.785+ring*.3,x=c.x+Math.cos(an)*ring*22,z=c.z+Math.sin(an)*ring*22,rot=hash(x,z,430)*3.14;if(!free(x,z,12)||!site.clear(x,z,12,1.8))continue;
    for(let r=0;r<2;r++)for(let q=0;q<4;q++){const lx=(q-1.5)*3.9,lz=(r-.5)*7,px=x+lx*Math.cos(rot)+lz*Math.sin(rot),pz=z-lx*Math.sin(rot)+lz*Math.cos(rot);tally('stalls',put('requisite_marktstand',px,pz,rot+(r?3.14:0),1.8,{},{slope:1}));}
    tally('handcarts',put('requisite_gepaeckkarren',x,z,rot+.7,.9));markets.push([x,z]);break search;
   }
  }

  // ---- the open country: oaks, poplars, gorse on the edges of the fields, never in a wood, on a road or by a house
  if(scenes)for(const [key,data] of osm.sourceTiles){
   const [tx,tz]=key.split(',').map(Number),S=osm.tileSize,ox=tx*S,oz=tz*S;let trees=0,bushes=0;
   for(const ring of data.farmland||[])for(let i=1;i<ring.length&&(trees<60||bushes<70);i++){
    const [ax,az]=ring[i-1],[bx,bz]=ring[i],L=Math.hypot(bx-ax,bz-az);if(L<24)continue;
    const r=hash(ox+ax,oz+az,440),ux=(bx-ax)/L,uz=(bz-az)/L,rot=Math.atan2(ux,uz);
    if(r<.10&&trees<60){const n=Math.min(9,Math.floor(L/9));for(let k=0;k<n;k++){const x=ox+ax+ux*(k+.5)*9,z=oz+az+uz*(k+.5)*9;if(tally('poplars',put('pappel',x,z,k*1.7,1.4,{s:1.1+hash(x,z,441)*.5,y:-.05})))trees++;}}
    else if(r<.26&&trees<60){const x=ox+ax+ux*L*.4,z=oz+az+uz*L*.4;if(tally('oaks',put('eiche',x,z,r*50,3,{s:1.1+hash(x,z,442)*.7,y:-.05})))trees++;}
    else if(r<.48&&bushes<70){const n=Math.min(7,Math.floor(L/3));for(let k=0;k<n;k++){const x=ox+ax+ux*(k+.5)*2.8,z=oz+az+uz*(k+.5)*2.8;if(tally('hedges',put('hecke',x,z,rot+1.57+(k%2)*3.14,1.2,{s:1.05+hash(x,z,443)*.5,y:-.05})))bushes++;}}
    else if(r<.62&&bushes<70)for(let k=0;k<3;k++){const x=ox+ax+ux*L*.5+(hash(k,ax,444)-.5)*12,z=oz+az+uz*L*.5+(hash(az,k,445)-.5)*12;if(tally('gorse',put('besenginster',x,z,k*2,1,{s:.9+hash(x,z,446)*.6,y:-.05})))bushes++;}
   }
  }

  // ---- barges moored along the banks of the Rhine, bow upstream or down, their water line on the river
  if(river&&water){
   const p=river.points;let side=1;
   for(let i=2;i<p.length-2;i+=3){
    const [x,z]=p[i],dx=p[i+1][0]-p[i-1][0],dz=p[i+1][1]-p[i-1][1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L;side=-side;
    if(bridge&&Math.hypot(x-bridge.x,z-bridge.z)<330)continue;
    let d=0;while(d<260&&water(x+nx*side*(d+4),z+nz*side*(d+4)))d+=4;if(d<30||d>=260)continue;
    const off=d-7.5,bx=x+nx*side*off,bz=z+nz*side*off,hull=[[-3,-9],[3,-9],[-3,9],[3,9]].every(([a,b])=>water(bx+nx*a+dx/L*b,bz+nz*a+dz/L*b));if(!hull)continue;
    tally('barges',field.add('requisite_lastkahn',{x:bx,z:bz,rot:Math.atan2(dx,dz)+(hash(bx,bz,450)>.5?Math.PI:0),y:.92}));
   }
  }

  // ---- the fighting around the bridge: craters, burnt patches, charred and fallen trees on both banks
  if(bridge&&scenes){
   const mark=(kind,x,z,s=1)=>{if(site.clear(x,z,4,9,{woods:true}))tally(kind,marks?.add(kind,{x,z,rot:hash(x,z,460)*6.28,s,keep:true}));};
   for(let k=0;k<150;k++){
    const an=hash(k,7,461)*6.283,d=50+520*Math.pow(hash(k,3,462),.8),x=bridge.x+Math.cos(an)*d,z=bridge.z+Math.sin(an)*d;if(water?.(x,z))continue;
    const r=hash(k,5,463);if(r<.34)mark('krater_gross_flach',x,z,1+hash(k,1,464)*.7);else if(r<.62)mark('krater_klein_flach',x,z,1+hash(k,2,464)*.6);else if(r<.72)mark('brandfleck_lang',x,z,1.2);
    else{const kind=r<.84?'verkohlt':r<.92?'bruchfichte':'eiche_liegend';tally('shattered',put(kind,x,z,hash(k,9,465)*6.28,kind==='eiche_liegend'?3.5:1.6,{s:1.1+hash(k,8,466)*.5,y:-.1},{slope:1.5,woods:true}));}
   }
  }
  // bombs meant for the works fell short
  if(factory&&scenes)for(let k=0;k<26;k++){const an=hash(k,11,470)*6.283,d=70+210*hash(k,12,471),x=factory[0]+Math.cos(an)*d,z=factory[1]+Math.sin(an)*d;if(site.clear(x,z,4,3))tally('works craters',marks?.add(k%3?'krater_gross_flach':'brandfleck_kompakt',{x,z,rot:an*3,s:1.2+hash(k,13,472)*.6,keep:true}));}

  // ---- the two airfields. Layout in metres from the centre of the strip, clear of runway, taxi tracks, aprons and huts.
  // The German field lies in a mapped wood; the game has cleared its trees (AF_CLEAR), so woods do not count here.
  const camp=([x,z],list)=>{for(const [kind,dx,dz,rot] of list)for(const [sx,sz] of [[0,0],[0,-14],[16,0],[16,-14],[-16,-14],[0,-30]]){
   if(Math.abs(dz+sz)<60||!site.clear(x+dx+sx,z+dz+sz,3,2.6,{field:false,woods:true}))continue;tally('airfield',field.add(kind,{x:x+dx+sx,z:z+dz+sz,rot,lean:true}));break;}};
  camp(fields[0],[['us_gelaendewagen',-352,-140,1.6],['us_gelaendewagen',-226,-146,.3],['us_gelaendewagen',78,-140,1.4],['us_planenlaster',-90,-138,1.57],['us_planenlaster',-78,-146,1.57],['us_planenlaster',-66,-138,1.57],['us_planenlaster',238,-120,0],
   ['us_panzer_kulisse',120,-168,.5],['us_panzer_kulisse',134,-172,.5],['us_panzer_kulisse',148,-176,.5],['us_flak_kulisse',-442,78,2.4],['us_flak_kulisse',430,74,-2.2],['us_flak_kulisse',20,-205,.2]]);
  camp(fields[1],[['de_pritschenlaster',-90,-138,1.57],['de_pritschenlaster',-78,-146,1.57],['de_pritschenlaster',238,-120,0],['de_sanitaetswagen',-352,-140,1.6],['de_sanitaetswagen',80,-138,1.4],['zivil_limousine',-228,-146,.3],
   ['de_panzer_kulisse',120,-168,.5],['de_panzer_kulisse',136,-173,.5],['de_flak_kulisse',-442,78,2.4],['de_flak_kulisse',430,74,-2.2],['de_flak_kulisse',20,-205,.2]]);
  return count;
 }
 const api={build,Site,hash};root.RhineProps=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

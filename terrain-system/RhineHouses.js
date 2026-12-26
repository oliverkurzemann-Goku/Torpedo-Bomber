/* Build 331: which modelled house stands on which plot of the Rhine map. Pure rules, no THREE, no drawing.
 * Every place gets a character - wine village by the river, farming village on the heights, small town, brick settlement
 * by the railway - and draws its houses from that character's four or five kinds. A map tile keeps at most two
 * characters: each kind costs one draw call per tile. The map (Overture, today's buildings) knows neither use nor age,
 * so character, churches, stations and ruins are plausible guesses, not historical identifications. */
(function(root){
 'use strict';
 const CELL=700,VILLAGE={
  wine:{rhine_fachwerk_a:1,rhine_fachwerk_b:1.05,rhine_fachwerk_c:.6,rhine_winzerhaus_a:.85,rhine_winzerhaus_b:.85},
  farm:{rhine_bauernhaus_a:.9,rhine_bauernhaus_b:1.1,rhine_scheune_a:.35,rhine_scheune_b:.5,rhine_hof:1.6},
  town:{rhine_putzhaus_a:1,rhine_stadthaus_a:.9,rhine_stadthaus_b:.8,rhine_stadthaus_c:.55,rhine_gasthof:.4},
  brick:{rhine_siedlungshaus:.9,rhine_doppelhaus:.8,rhine_backsteinhaus:.8,rhine_putzhaus_a:.75,rhine_schuppen:.35}};
 const hash=(x,z,salt)=>{const s=Math.sin(x*12.9898+z*78.233+salt*37.719)*43758.5453;return s-Math.floor(s);};
 function noise(x,z,salt){const ix=Math.floor(x),iz=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-ix),v=f(z-iz),h=(a,b)=>hash(ix+a,iz+b,salt);
  return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v;}
 const ringArea=r=>{let a=0;for(let i=0;i<r.length;i++){const n=r[(i+1)%r.length];a+=r[i][0]*n[1]-n[0]*r[i][1];}return Math.abs(a/2);};

 // The character of every place in the region, from the density of its buildings, the river and the railway.
 class Villages{
  constructor(records,tileSize){
   this.size=tileSize;this.cells=new Map();this.tiles=new Map();this.river=[];this.stations=new Set();
   const rails=[],plots=[];
   for(const {tx,tz,data} of records){
    const ox=tx*tileSize,oz=tz*tileSize;
    for(const ring of data.lakes||[])if(ringArea(ring)>150000)for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/250));
     for(let k=0;k<n;k++)this.river.push([ox+a[0]+(b[0]-a[0])*k/n,oz+a[1]+(b[1]-a[1])*k/n]);}
    for(const line of data.rails||[])for(let i=1;i<line.length;i++)rails.push([ox+line[i-1][0],oz+line[i-1][1],ox+line[i][0],oz+line[i][1]]);
    for(const b of data.buildings||[])plots.push({b,x:ox+b.x,z:oz+b.z,tile:tx+','+tz});
   }
   const railNear=(x,z,reach)=>{let d=reach;for(const [ax,az,bx,bz] of rails){if(Math.min(ax,bx)>x+d||Math.max(ax,bx)<x-d||Math.min(az,bz)>z+d||Math.max(az,bz)<z-d)continue;
    const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(x-ax-dx*t,z-az-dz*t));}return d;};
   for(const p of plots){p.key=this.cellOf(p.x,p.z);const c=this.cells.get(p.key)||{n:0,x:0,z:0};c.n++;c.x+=p.x;c.z+=p.z;this.cells.set(p.key,c);}
   for(const [key,c] of this.cells){c.x/=c.n;c.z/=c.n;const [i,j]=key.split(',').map(Number),r=hash(i,j,331);
    c.river=this.riverDistance(c.x,c.z);c.rail=railNear(c.x,c.z,900);
    c.kind=c.river<1500?(c.n>=48&&r<.6?'town':c.rail<350&&r>.82?'brick':'wine'):c.rail<800&&r<.30?'brick':c.n>=42?(r<.46?'town':r<.60?'brick':'wine'):c.n>=26&&r>.8?'town':'farm';}
   const count=new Map();
   for(const p of plots){const t=count.get(p.tile)||{};const k=this.cells.get(p.key).kind;t[k]=(t[k]||0)+1;count.set(p.tile,t);}
   for(const [tile,t] of count){const rank=Object.keys(t).sort((a,b)=>t[b]-t[a]||(a<b?-1:1)).slice(0,2);this.tiles.set(tile,rank);}
   // One station building per few kilometres of line: a long, narrow plot right beside the track.
   const beside=plots.filter(p=>{const long=Math.max(p.b.w,p.b.d),short=Math.min(p.b.w,p.b.d);return long>24&&long<58&&short>8.5&&short<20;})
    .map(p=>({p,d:railNear(p.x,p.z,60)})).filter(o=>o.d>Math.min(o.p.b.w,o.p.b.d)*.5+4&&o.d<45).sort((a,b)=>a.d-b.d||a.p.x-b.p.x),taken=[];
   for(const {p} of beside)if(taken.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>3500)){taken.push(p);this.stations.add(this.key(p.x,p.z));}
  }
  key(x,z){return Math.round(x*10)+','+Math.round(z*10);}
  // Cells with a wavy edge, so that a village does not change its style along a straight line.
  cellOf(x,z){return Math.floor((x+(noise(x/240,z/240,341)-.5)*320)/CELL)+','+Math.floor((z+(noise(x/240,z/240,342)-.5)*320)/CELL);}
  riverDistance(x,z){let d=1e9;for(const p of this.river){const e=(p[0]-x)**2+(p[1]-z)**2;if(e<d)d=e;}return Math.sqrt(d);}
  at(x,z){
   const tile=this.tiles.get(Math.floor(x/this.size)+','+Math.floor(z/this.size))||['farm'],kind=this.cells.get(this.cellOf(x,z))?.kind;
   return tile.includes(kind)?kind:tile[0];
  }
 }

 const fits=(size,w,d)=>{const a=Math.log(w/size[0]),b=Math.log(d/size[2]);return Math.exp(-(a*a*(a<0?9:2.5)+b*b*(b<0?9:2.5)));};
 // The kind for a plot of w (along the street) x d metres. A street leans towards one kind; no plot is squeezed into a model.
 function choose(character,sizes,w,d,x,z,{extra=null,row=false}={}){
  const weights={...VILLAGE[character],...extra},list=[];let sum=0;
  for(const kind in weights){if(!sizes[kind]||row&&/hof$|gasthof|scheune/.test(kind))continue;
   const lean=.35+1.5*noise(x/190,z/190,350+list.length),v=weights[kind]*lean*fits(sizes[kind].size||sizes[kind],w,d);list.push([kind,v]);sum+=v;}
  if(!(sum>1e-9))return list.length?list.sort((a,b)=>b[1]-a[1])[0][0]:null;
  let r=hash(x,z,332)*sum;for(const [kind,v] of list)if((r-=v)<=0)return kind;return list[list.length-1][0];
 }
 // Wall and roof tones: regional colours, weathered differently from house to house; multiplied onto the painted atlas.
 const WALLS={timber:[[1.16,1.16,1.18],[1.05,1.07,1.12],[1.18,1.08,.94],[1.02,.98,.90],[1.10,1.14,1.06]],
  plaster:[[1.18,1.15,1.08],[1.02,1.03,1.05],[1.20,1.05,.80],[1.12,.98,.86],[1.04,1.08,.98],[1.14,1.12,1.10]],
  brick:[[1,1,1],[.80,.86,.92],[1.06,1.10,1.04],[.72,.70,.70],[1.02,1.24,1.30],[.88,.80,.72]],
  stone:[[1.08,1.06,1.0],[.95,.96,.98],[1.14,1.08,.96]],wood:[[1.0,1.0,1.0],[.82,.84,.86],[1.16,1.08,.98]]};
 const ROOFS={rhine_fachwerk_a:[[.80,.74,.70],[.66,.68,.70],[.90,.88,.80],[.46,.66,.74],[.56,.68,.68]],
  rhine_putzhaus_a:[[.98,.88,.78],[1.14,1.02,.90],[.82,.74,.66],[1.62,.96,.70],[1.42,.98,.74]],
  // painted red tiles: sooty brown and grey as well as red; slate: neutral grey instead of the atlas' blue
  tiles:[[.92,.92,.92],[.62,.72,.80],[.50,.66,.74],[.74,.80,.82],[1.10,1.16,1.10],[.42,.60,.70]],
  slate:[[1.16,1.0,.88],[1.0,.88,.78],[1.30,1.10,.96],[.88,.78,.70],[1.22,1.0,.84]]};
 const surface=k=>/fachwerk|winzerhaus_b/.test(k)?'timber':/winzerhaus|schloss/.test(k)?'stone':/siedlung|doppel|backstein|stadthaus_c|fabrik|bahnhof|ruine/.test(k)?'brick':/scheune|schuppen/.test(k)?'wood':'plaster';
 function tints(kind,x,z){
  const pick=(list,salt)=>list[Math.min(list.length-1,Math.floor(hash(x,z,salt)*list.length))];
  const wall=pick(WALLS[surface(kind)],335),roof=pick(ROOFS[kind]||(/siedlung|doppel|backstein|bauernhaus|scheune|schuppen|_hof$/.test(kind)?ROOFS.tiles:ROOFS.slate),336),light=.90+hash(x,z,337)*.20,age=.88+hash(x,z,338)*.24;
  return {wall:wall.map(v=>v*light),roof:roof.map(v=>v*age)};
 }
 const api={Villages,VILLAGE,choose,tints,hash,noise};
 root.RhineHouses=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

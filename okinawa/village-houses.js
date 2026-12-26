/* Build 331: which modelled house (house-models.js, pack "okinawa") stands where on the island. Villages differ: tiled
 * villages with walled farmsteads, poorer thatched villages with raised granaries, fishing villages with sheds on the beach.
 * Every village gets its shrine, sheds, coral walls and tombs in the slope behind it; the island has two schools and two
 * sugar mills. Plain numbers and rules only: no drawing, no THREE. Positions are illustrative, not a historical survey. */
(function(root){
 'use strict';
 // Dwellings of a village (repeated = more frequent) and what takes the place of its small buildings.
 const VILLAGE={
  tile:{homes:['oki_minka_ziegel_a','oki_minka_ziegel_a','oki_minka_ziegel_b','oki_minka_ziegel_c','oki_minka_stroh_a'],small:['oki_speicher','oki_stall','oki_minka_stroh_b'],walls:.62},
  thatch:{homes:['oki_minka_stroh_a','oki_minka_stroh_a','oki_minka_stroh_c','oki_minka_stroh_c','oki_minka_ziegel_b'],small:['oki_speicher','oki_minka_stroh_b','oki_stall'],walls:.30},
  fish:{homes:['oki_fischerhaus_a','oki_fischerhaus_b','oki_fischerhaus_a','oki_fischerhaus_b','oki_minka_ziegel_b'],small:['oki_stall','oki_minka_stroh_b'],walls:.22}
 };
 const SHORE=330;                     // a village this close to the beach lives from fishing
 const THATCH=/stroh|speicher/,PLASTER=/schule|zucker|hafen/,BARE=/mauer|grab|ruine/;
 const pick=(list,v)=>list[Math.min(list.length-1,Math.floor(v*list.length))];
 function character(shore,v){return shore<SHORE?'fish':v<.54?'tile':'thatch';}
 // style: the previous plan's five building uses (0 home, 1 workshop, 2 storehouse, 3 plain home, 4 hall)
 function choose(village,style,w,d,v,kinds){
  const plan=VILLAGE[village]||VILLAGE.tile,list=(style===2||Math.min(w,d)<4.6?plan.small:plan.homes).filter(k=>kinds[k]);
  if(!list.length)return null;
  if(style===2)return pick(list,v);
  // of two candidates the one that needs the least stretching
  let best=null,cost=Infinity;
  for(let i=0;i<2;i++){const k=list[Math.floor(v*997+i*2)%list.length],s=kinds[k].size,c=Math.abs(Math.log(w/s[0]))+Math.abs(Math.log(d/s[2]));if(c<cost){cost=c;best=k;}}
  return best;
 }
 // Sun-bleached, mossy, patched or fresh tiles; thatch from straw yellow to grey; coral plaster and weathered boards.
 const TILES=[[1,1,1],[.84,.84,.86],[1.10,1.04,.96],[.80,.92,.82],[.92,.80,.76],[1.02,1.06,1.06]],
  STRAW=[[1,1,1],[.86,.88,.92],[1.16,1.08,.92],[.76,.78,.80]];
 function tints(kind,a,b,c){
  const light=(BARE.test(kind)?1.0:PLASTER.test(kind)?1.05:1.12)+a*.40,age=1.20+b*.32,tone=pick(THATCH.test(kind)?STRAW:TILES,c);
  return {wall:[light*(1.02+c*.08),light,light*(.98-c*.06)],roof:tone.map(v=>v*age)};
 }
 root.OkinawaHouses={VILLAGE,SHORE,character,choose,tints};if(typeof module==='object'&&module.exports)module.exports=root.OkinawaHouses;
})(typeof window!=='undefined'?window:globalThis);

/* Build 301: seasons for the Rhine game (summer, autumn, winter, spring). Pure data and rules, no THREE/DOM:
 * which season a sortie gets, how the weather of its plan reads in that season, and the colours of the
 * ground, trees, roofs and roads. The game applies them (remagen-mission.html applySeason). Colours and
 * odds are game decisions, not survey data. */
(function(root){
 'use strict';
 const SEASONS=['summer','autumn','winter','spring'];
 const LABEL={summer:'Summer',autumn:'Autumn',winter:'Winter',spring:'Spring'};
 // chance of each season when the menu says Auto (the campaign is spread over the year, winter is the most different)
 const ODDS={summer:.32,autumn:.24,winter:.28,spring:.16};
 function roll(rand=Math.random){
  let r=rand();
  for(const s of SEASONS){if(r<ODDS[s])return s;r-=ODDS[s];}
  return 'summer';
 }
 // the plan's weather in this season: rain becomes snow in winter, and a grey winter sky often snows anyway
 function weatherFor(season,name,rand=Math.random){
  if(season!=='winter')return name;
  if(name==='rain'||name==='squall'||name==='storm'||name==='scattered')return 'snow';
  if((name==='lowcloud'||name==='haze'||name==='broken')&&rand()<.35)return 'snow';
  return name;
 }
 // ground: snow cover (0-1) and a tint for the bare land (applied before the snow)
 const GROUND={
  summer:{snow:0,tint:[1,1,1],fog:null},
  autumn:{snow:0,tint:[1.07,.95,.76],fog:null},
  winter:{snow:1,tint:[.93,.94,.95],fog:0xc9d2da},
  spring:{snow:0,tint:[.95,1.06,.9],fog:null}
 };
 // the shared scenery materials (OSMManager property names). Winter: bare broadleaf crowns, snow on roofs,
 // packed snow on the roads (so wheel and track ruts show dark on them), a light forest floor.
 const MATERIAL={
  summer:{},
  autumn:{deciduousMat:0x9a6328,poplarMat:0xb38d2f,willowMat:0x8f8840,shrubMat:0x84602e,coniferMat:0x3b4a33,
   forestFloorMat:0x5c4a2a,farmMat:0x8d6a40},
  winter:{deciduousMat:0x8c8781,poplarMat:0x948e83,willowMat:0x908c85,lakeMat:0xa9bac2,shrubMat:0x9a9c98,coniferMat:0x56665c,trunkMat:0x4a4038,
   forestFloorMat:0xaeb6bb,farmMat:0xdde2e6,roofMat:0xc3c8cd,roofSlateMat:0xbcc2c8,roofBrownMat:0xc0c4c8,flatRoofMat:0xb6bcc1,
   chimneyMat:0x5a4c44,roadMat:0xaab0b5,railMat:0x6b6560},
  spring:{deciduousMat:0x6f9446,poplarMat:0x7a9a4c,willowMat:0x8eaa62,shrubMat:0x6f9540,farmMat:0x7e9c50}
 };
 // in winter these lose their texture so the snow reads white instead of tinted tiles
 const PLAIN={winter:['roofMat','roofSlateMat','roofBrownMat','flatRoofMat','farmMat','forestFloorMat']};
 const OPACITY={winter:{farmMat:.55,forestFloorMat:.5},autumn:{farmMat:.32},spring:{}};
 // any other scenery material that reads as foliage (hedges, orchard leaves): shift it by season
 function foliage(season,hex){
  const r=(hex>>16&255)/255,g=(hex>>8&255)/255,b=(hex&255)/255;
  if(!(g>r*1.02&&g>b*1.05))return hex;   // not green: leave it
  let o;
  if(season==='autumn')o=[r*.55+.62*.45,g*.55+.40*.45,b*.55+.18*.45];
  else if(season==='winter')o=[r*.45+.58*.55,g*.45+.58*.55,b*.45+.56*.55];
  else if(season==='spring')o=[r*.92,Math.min(1,g*1.1),b*.86];
  else return hex;
  return o.reduce((a,v)=>a*256+Math.max(0,Math.min(255,Math.round(v*255))),0);
 }
 // the ground tracks: colour and opacity (dark ruts in snow, crushed grass in summer, mud in spring and autumn)
 const TRACKS={summer:{color:0x3b3a2c,opacity:.42,sight:650},autumn:{color:0x3a2d20,opacity:.62,sight:900},
  winter:{color:0x55524e,opacity:.86,sight:1700},spring:{color:0x3a2e22,opacity:.6,sight:900}};
 function pick(menu,rand=Math.random,automation=false){
  if(SEASONS.includes(menu))return menu;
  return automation?'summer':roll(rand);   // automated test browsers keep summer unless the menu (or ?season=) names one
 }
 const api={SEASONS,LABEL,ODDS,GROUND,MATERIAL,PLAIN,OPACITY,TRACKS,roll,pick,weatherFor,foliage};
 root.Season=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

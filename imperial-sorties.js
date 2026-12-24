/* Build 326: more sorties from the Japanese side, and the Corsair against the Ohka.
 * Pure mission data (metres, +Z ship bow); the weapons, the strike group and the Ohka itself live in torpedo-carrier.html.
 * All of it is fictional; ship names and aircraft types are real, the engagements are not. */
(function(g){
'use strict';
const missions=[
 {title:'Sortie 28',sub:'Val · Enterprise',theater:'navy',sbd:true,ijn:'val',tactics:true,loadout:'divebomb',weather:'broken',torps:3,fuel:100,zeros:2,
  body:'<b>Aichi D3A2 "Val" — dive bomber of the Imperial Navy.</b> <b>USS Enterprise</b> steams under two Fletchers, two <b>Corsairs</b> fly cover. She needs <b>three hits</b>. You carry a <b>250 kg bomb under the belly and two of 60 kg</b> under the wings; the fall is the same, one hit each. Climb early, roll in from above 6,000 ft with the <b>dive brakes</b> out, release low and go home at wave height. The wheels are <b>fixed</b>, there is nothing to raise or lower. Your rear gunner covers the tail. Two more Vals follow you.',
  targets:[{type:'cruiser',model:'enterprise',points:1500,pos:[60,0,4300],hp:3,speed:5.5,heading:.1,flak:true},
   {type:'destroyer',model:'fletcher',pos:[-560,0,3750],hp:1,flak:true,speed:5.5,heading:.1,optional:true},
   {type:'destroyer',model:'fletcher',pos:[640,0,3950],hp:1,flak:true,speed:5.5,heading:.1,optional:true}],
  operation:{weather:['broken','clear'],deadline:780,notes:'One required target: USS Enterprise, three hits. The Fletchers are optional. Three bombs; recover aboard to rearm. The wheels of the Val are fixed: hook and flaps are all you set for the landing.',events:[{at:150,fighters:1,message:'ANOTHER CORSAIR CLIMBING FROM THE CARRIER'}]}},
 {title:'Sortie 29',sub:'Kate · Hammer and Anvil',theater:'navy',sbd:true,ijn:'kate',tactics:true,loadout:'torpedo',weather:'broken',torps:1,fuel:100,zeros:1,
  body:'<b>Nakajima B5N2 "Kate" — torpedo bomber.</b> The hammer and anvil: <b>two Kates attack one bow of the Enterprise while you take the other</b>. She turns away from the first torpedoes she sees and shows her side to yours. So <b>let your wingmen go first</b>, cross ahead of her and drop on the open side, <b>600 to 1,000 m out, low and level</b>. The Type 91 torpedo takes a drop of up to <b>155 kt and 280 ft</b>. <b>Three hits</b> sink her: your wingmen alone cannot do it. The Kate has <b>no forward guns</b>, only the gunner in the rear seat. One torpedo per sortie; recover aboard to rearm.',
  targets:[{type:'cruiser',model:'enterprise',points:1500,pos:[0,0,4200],hp:3,speed:5.5,heading:.1,flak:true},
   {type:'destroyer',model:'fletcher',pos:[-620,0,3600],hp:1,flak:true,speed:5.5,heading:.1,optional:true},
   {type:'destroyer',model:'fletcher',pos:[700,0,4650],hp:1,flak:true,speed:5.5,heading:.1,optional:true}],
  operation:{weather:['broken','haze'],deadline:780,notes:'One required target: USS Enterprise, three torpedo hits. The Fletchers are optional. Attack after your wingmen, from the other bow. One torpedo per sortie: recover aboard to rearm.',events:[{at:140,fighters:1,message:'A SECOND CORSAIR OVER THE CARRIER — STAY LOW'}]}},
 {title:'Sortie 30',sub:'Zero · Strike Escort',theater:'navy',zero:true,strikeGroup:['kate','val','val','kate','val'],tactics:true,weather:'broken',torps:0,fuel:100,zeros:3,
  body:'<b>A6M Zero — escort.</b> <b>Two Kates and three Vals</b> are on their way to the Enterprise and fly their own attack. You carry <b>guns only</b>: three <b>Corsairs</b> wait over the target and go for the bombers. Catch up after take-off, stay above the group and <b>break up every attack on it</b>. The Corsair is faster and dives away; the Zero turns inside it. The carrier needs <b>three hits</b>. If the group runs out of bombs and torpedoes, or if it is shot down, recover aboard: a <b>second wave</b> takes off with you.',
  targets:[{type:'cruiser',model:'enterprise',points:1500,pos:[0,0,4300],hp:3,speed:5,heading:.1,flak:true},
   {type:'destroyer',model:'fletcher',pos:[-650,0,3700],hp:1,flak:true,speed:5,heading:.1,optional:true}],
  operation:{weather:['broken','clear'],deadline:900,notes:'The strike group sinks the carrier, you keep it alive. Guns only. If it has no weapons left and she still floats, land aboard: the next wave starts with you.',events:[{at:170,fighters:1,message:'ONE MORE CORSAIR FROM THE CARRIER — IT GOES FOR THE BOMBERS'}]}},
 {title:'Sortie 31',sub:'Corsair · Ohka',theater:'fleet',betty:true,ohka:true,sbd:true,corsair:true,loadout:'divebomb',torps:0,fuel:100,zeros:0,raiders:2,targets:[],
  body:'<b>Okinawa, April 1945: Corsair against the Ohka.</b> <b>Bettys</b> approach at 2,500 ft, each with a piloted <b>Ohka</b> rocket bomb under the belly. They let go <b>about 2.5 nautical miles out</b>; after that the rocket does more than 400 knots and <b>nothing you have can catch it</b>. Loaded, the Betty is slow and heavy. So <b>shoot the Bettys down before they release</b>. A Betty that is hit hard lets go too early and the Ohka falls short. If one is already on its way, you have a single chance: head-on, or crossing its path. <b>One hit costs the ship half her strength, two sink her.</b> Zeros fly with the Bettys.',
  operation:{weather:['broken','clear'],notes:'Two Bettys with Ohkas, then two more from the opposite bearing. Reach them more than 2.5 nautical miles from the ship. Clear every Betty and every Ohka before recovery; a Betty that has released withdraws.',events:[{at:20,fighters:2,message:'TWO ZEROS WITH THE BETTYS'},{at:150,raiders:2,betty:true,required:true,message:'SECOND FLIGHT — TWO MORE BETTYS WITH OHKAS, OPPOSITE BEARING'}]}}
];
g.ImperialSorties={missions};
if(typeof module!=='undefined'&&module.exports)module.exports=g.ImperialSorties;
})(typeof window!=='undefined'?window:globalThis);

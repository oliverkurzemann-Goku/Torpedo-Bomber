/* Gameplay endurance; fuel units are percentages of the internal tank. */
(function(g){
 const supports=ac=>['p47','bf109','fw190','p38','spitfire'].includes(ac);
 // Drop-tank contents in internal-tank percent. Bf 109: 300 l tank on a 400 l internal tank
 // (reference PDF: 400 l internal for every E/F/G, 300-l-Zusatztank) = 75. P-38L: two 165 gal tanks on 410 gal = 80. Spitfire IX: 45 gal slipper tank on 85 gal = 53. Others keep 60.
 const external=ac=>ac==='bf109'?75:ac==='p38'?80:ac==='spitfire'?53:60;
 g.SortieFuel={
  supports,external,
  // Build 325: bombs and drop tanks share the P-38's two inner pylons, so a bomb load flies on internal fuel (410 gal with the leading-edge tanks)
  carries:(ac,bombs=0)=>supports(ac)&&!(ac==='p38'&&bombs>0),
  reset(p,fuel=100,combat=true){p.fuel=fuel;p.tankAttached=combat&&supports(p.ac);p.tankCapacity=external(p.ac);p.tankFuel=p.tankAttached?p.tankCapacity:0;p.tankEmptyWarned=false;},
  // Build 249: the Storch burns about a third of a fighter (150 l, 240 PS): 28 min at full throttle
  rate(p){const t=Math.max(0,Math.min(1,p.throttle));return p.ac==='me163'?t*.46:p.ac==='me262'?.05+t*.025:p.ac==='ar234'?.025+t*.015:p.ac==='ju87'?.045+t*.035:p.ac==='fi156'?.03+t*.03:p.ac==='pby'?.018+t*.022:p.ac==='p38'?.035+t*.033:p.ac==='spitfire'?.05+t*.045:.06+t*.05;},
  total(p){return p.fuel+(p.tankAttached?p.tankFuel:0);},
  consume(p,dt,difficulty=1){
   let used=this.rate(p)*Math.max(0,dt)*difficulty;
   if(p.tankAttached){const ext=Math.min(p.tankFuel,used);p.tankFuel-=ext;used-=ext;}
   p.fuel=Math.max(0,p.fuel-used);
  },
  jettison(p){if(!p.tankAttached)return 0;const fuel=p.tankFuel;p.tankFuel=0;p.tankAttached=false;return fuel;}
 };
})(typeof globalThis!=='undefined'?globalThis:window);

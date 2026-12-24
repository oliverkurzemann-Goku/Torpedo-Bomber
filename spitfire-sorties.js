/* Build 326: the two sorties made for the Spitfire Mk IXc. Pure rules and flight paths, no THREE/DOM; the game glue is the "SPITFIRE SORTIES" block of
 * remagen-mission.html. All values are game decisions (category C).
 *  diver - V-1 flying bombs cross the area from the east, faster than the Spitfire in level flight: dive on them, fire from outside the blast,
 *          or fly alongside and tip them over with the wing.
 *  kegs  - "Modification XXX": two beer kegs under the wings. Thin cold air cools the beer, hard flying makes it foam. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---- Diver ------------------------------------------------------------------------------------------------
const DIVER={need:4,speed:168,hp:14,live:2,first:22,gap:{rookie:44,vet:36,ace:28},agl:[360,560],lane:5200,blast:150,blastDmg:42,far:240,
 pts:300,farBonus:150,tipBonus:500,through:100,fall:9.5,glow:6500,buzz:1600,
 tip:{inner:3.2,outer:13,long:9,vert:5,hold:1.1,spd:24}};
// b = {minX,maxX,midZ,ground(x,z)}: the bombs cross from the east edge to the west edge on a straight, level lane
function diverStart(i,b,rand=Math.random){
 const side=i%2?1:-1,x=b.maxX,z=b.midZ+side*rand()*DIVER.lane,toZ=b.midZ+side*(rand()-.25)*DIVER.lane,heading=Math.atan2(b.minX-x,toZ-z);
 const len=Math.hypot(b.minX-x,toZ-z);let top=-Infinity;
 for(let s=0;s<=len;s+=250)top=Math.max(top,b.ground(x+Math.sin(heading)*s,z+Math.cos(heading)*s));
 return {x,z,heading,y:top+DIVER.agl[0]+rand()*(DIVER.agl[1]-DIVER.agl[0]),len};
}
// where the player sits in the bomb's own axes: long = ahead of it, side = to its right, up
function relative(v,p){
 const dx=p.x-v.x,dz=p.z-v.z,s=Math.sin(v.heading),c=Math.cos(v.heading);
 return {long:dx*s+dz*c,side:-dx*c+dz*s,up:p.y-v.y,dist:Math.hypot(dx,dz,p.y-v.y)};
}
// wing under wing: beside it, level with it, at its speed. t.side is the side the lift came from.
function tipStep(t,dt,r,dv){
 const T=DIVER.tip,lat=Math.abs(r.side),near=Math.abs(r.long)<T.long*2.2&&lat<T.outer*2&&Math.abs(r.up)<T.vert*3&&dv<T.spd;
 const on=Math.abs(r.long)<T.long&&lat>T.inner&&lat<T.outer&&Math.abs(r.up)<T.vert&&dv<T.spd;
 if(on)t.t+=dt;else t.t=Math.max(0,t.t-.4*dt);
 t.side=Math.sign(r.side)||1;
 return {near,on,progress:clamp(t.t/T.hold,0,1),done:t.t>=T.hold-1e-9,
  hint:on?'WING UNDER HERS — HOLD IT':!near?'':r.up>T.vert?'A LITTLE LOWER':r.up<-T.vert?'A LITTLE HIGHER':lat>=T.outer?'CLOSER':lat<=T.inner?'TOO CLOSE':r.long<0?'FORWARD':'BACK'};
}
// damage of a bomb that goes up d metres from the aeroplane
function blast(d){return d>=DIVER.blast?0:DIVER.blastDmg*Math.pow(1-d/DIVER.blast,.8);}

// ---- Modification XXX -------------------------------------------------------------------------------------
const KEGS={n:2,warm:15,target:8,serve:10.5,tau:135,warmTau:230,lapse:.0065,ground:15,limitUp:2.3,limitDown:.35,gain:17,hit:9,settle:1.5,burst:100,after:48,perfect:35,
 start:{agl:900,spd:112},ambush:{rookie:75,vet:55,ace:42}};
function airTemp(alt){return KEGS.ground-KEGS.lapse*Math.max(0,alt);}
function kegStart(){return {n:KEGS.n,temp:KEGS.warm,foam:0,cold:false,coldest:KEGS.warm,peak:0};}
// c = {alt, load}. Returns 'cold' once, 'burst' when a keg gives way, otherwise null.
function kegStep(k,dt,c){
 if(k.n<=0)return null;
 const air=airTemp(c.alt);k.temp+=(air-k.temp)*(1-Math.exp(-dt/(air<k.temp?KEGS.tau:KEGS.warmTau)));k.coldest=Math.min(k.coldest,k.temp);
 const over=Math.max(0,c.load-KEGS.limitUp,KEGS.limitDown-c.load);
 k.foam=clamp(k.foam+(over>0?Math.min(2.5,over)*KEGS.gain:-KEGS.settle)*dt,0,KEGS.burst);k.peak=Math.max(k.peak,k.foam);
 if(k.foam>=KEGS.burst)return kegBurst(k);
 if(!k.cold&&k.temp<=KEGS.target){k.cold=true;return 'cold';}
 return null;
}
function kegBurst(k){k.n--;k.foam=KEGS.after;return 'burst';}
function kegShake(k,amount){if(k.n<=0)return null;k.foam=Math.min(KEGS.burst,k.foam+amount);k.peak=Math.max(k.peak,k.foam);return k.foam>=KEGS.burst?kegBurst(k):null;}
// a firm touchdown shakes them up: nothing below 1.5 m/s
function kegTouch(k,sink){return kegShake(k,Math.max(0,sink-1.5)*11);}
function kegVerdict(k){
 if(k.n<=0)return {ok:false,grade:'none',text:'Both kegs burst on the way. The mess has asked for the pilot by name. '};
 if(k.temp>KEGS.serve)return {ok:false,grade:'warm',text:'The beer arrived warm ('+Math.round(k.temp)+' °C). Nobody said anything, which was worse. '};
 const kegs=k.n===2?'Two kegs':'One keg',c=Math.round(k.temp)+' °C';
 return k.n===2&&k.foam<=KEGS.perfect?{ok:true,grade:'perfect',bonus:600,text:kegs+' of cold beer, '+c+', and hardly any foam. '}
  :{ok:true,grade:k.n===2?'good':'half',bonus:k.n===2?300:100,text:kegs+' of cold beer, '+c+(k.foam>KEGS.perfect?', mostly foam at first. ':'. ')};
}
const api={DIVER,diverStart,relative,tipStep,blast,KEGS,airTemp,kegStart,kegStep,kegShake,kegTouch,kegVerdict};
root.SpitfireSorties=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

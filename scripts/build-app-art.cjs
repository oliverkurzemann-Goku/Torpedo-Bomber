#!/usr/bin/env node
// Builds the iPad app icon and launch image from vector art drawn here.
// No photos, no third-party artwork: a generic plan-view WWII fighter silhouette
// (no specific type, no national insignia) over sunlit sea.
//
//   node scripts/build-app-art.cjs
//
// Needs Playwright's Chromium (renders the SVG) and ffmpeg (writes the PNGs as
// opaque RGB: App Store icons must not carry an alpha channel).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');

const ROOT=path.resolve(__dirname,'..');
const XC=path.join(ROOT,'ios/App/App/Assets.xcassets');

// One half of the aircraft (x>=0), nose up, centred on x=0, in a 1024 box.
const HALF_WING='M36 372 Q210 384 378 414 Q410 422 412 450 Q410 478 378 484 Q210 506 36 534 Z';
const HALF_TAIL='M16 716 Q86 722 140 734 Q164 742 164 756 Q164 770 140 774 Q86 782 16 792 Z';
const FUSELAGE='M0 196 C46 196 56 232 56 300 C56 420 46 560 26 700 C20 750 14 790 8 806 L-8 806 C-14 790 -20 750 -26 700 C-46 560 -56 420 -56 300 C-56 232 -46 196 0 196 Z';

function plane(fill,{rim='none',canopy=true,prop=true}={}){
  const halves=`<path d="${HALF_WING}"/><path d="${HALF_TAIL}"/>`;
  return `<g fill="${fill}" stroke="${rim}" stroke-width="3" stroke-linejoin="round">
    <g>${halves}</g><g transform="scale(-1,1)">${halves}</g><path d="${FUSELAGE}"/></g>
    ${canopy?'<ellipse cx="0" cy="446" rx="17" ry="40" fill="#6f8796" opacity=".75"/><ellipse cx="-6" cy="432" rx="5" ry="15" fill="#e8f2f6" opacity=".6"/>':''}
    ${prop?'<ellipse cx="0" cy="190" rx="118" ry="10" fill="#f2e6c8" opacity=".3"/><ellipse cx="0" cy="190" rx="16" ry="16" fill="'+fill+'"/>':''}`;
}

function iconSVG(){
  // Sea from above with a sun glint, the aircraft and its shadow on the water.
  let waves='';
  for(let i=0;i<46;i++){
    const y=20+i*22, o=(i*37)%90;
    waves+=`<path d="M${-60+o} ${y} q40 -6 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#ffffff" stroke-width="2" opacity=".07"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="sea" cx="66%" cy="30%" r="85%">
      <stop offset="0" stop-color="#f6d48e"/>
      <stop offset=".16" stop-color="#d69a4c"/>
      <stop offset=".42" stop-color="#3a5d6c"/>
      <stop offset=".75" stop-color="#16303d"/>
      <stop offset="1" stop-color="#0b1a23"/>
    </radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="14"/></filter>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a3338"/><stop offset="1" stop-color="#0e1316"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#sea)"/>
  ${waves}
  <g transform="translate(560 590) rotate(-32) scale(.86) translate(0 -494)" opacity=".38" filter="url(#blur)">${plane('#04101a',{canopy:false,prop:false})}</g>
  <g transform="translate(500 520) rotate(-32) scale(.9) translate(0 -494)">${plane('url(#body)',{rim:'#f0c27a'})}</g>
</svg>`;
}

function splashSVG(){
  // Dark field matching the app's background colour (#101510); the content sits
  // inside the centre ~40 % so aspect-fill on any iPad keeps it whole.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <defs>
    <radialGradient id="g" cx="50%" cy="46%" r="40%">
      <stop offset="0" stop-color="#2b2a1f"/><stop offset="1" stop-color="#101510"/>
    </radialGradient>
  </defs>
  <rect width="2732" height="2732" fill="url(#g)"/>
  <g transform="translate(1366 1180) scale(.62) translate(0 -494)">${plane('#d8c69e',{canopy:false,prop:true})}</g>
  <text x="1366" y="1610" text-anchor="middle" fill="#e6d7b2" font-family="Georgia, 'DejaVu Serif', serif" font-size="150" letter-spacing="38" font-weight="700">SQUADRON</text>
  <rect x="1046" y="1660" width="640" height="4" fill="#b08a4a"/>
  <text x="1366" y="1760" text-anchor="middle" fill="#a99a78" font-family="'Helvetica Neue', 'DejaVu Sans', sans-serif" font-size="58" letter-spacing="14">PACIFIC 1945 · RHINE 1945</text>
</svg>`;
}

async function render(svg,size,out,browser){
  const page=await browser.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#000">${svg}</body></html>`);
  const tmp=path.join(os.tmpdir(),'app-art-'+process.pid+'-'+path.basename(out));
  await page.screenshot({path:tmp,clip:{x:0,y:0,width:size,height:size}});
  await page.close();
  // Opaque RGB, metadata stripped, so the bytes only depend on the drawing.
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',tmp,'-pix_fmt','rgb24','-map_metadata','-1',out]);
  fs.unlinkSync(tmp);
  console.log('wrote',path.relative(ROOT,out));
}

(async()=>{
  const browser=await chromium.launch();
  try{
    await render(iconSVG(),1024,path.join(XC,'AppIcon.appiconset/AppIcon-512@2x.png'),browser);
    // Home-screen icon for Safari ("Add to Home Screen"), 180 px as iOS asks for.
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',path.join(XC,'AppIcon.appiconset/AppIcon-512@2x.png'),
      '-vf','scale=180:180:flags=lanczos','-pix_fmt','rgb24','-map_metadata','-1',path.join(ROOT,'assets/app-icon-180.png')]);
    console.log('wrote assets/app-icon-180.png');
    const s0=path.join(XC,'Splash.imageset/splash-2732x2732.png');
    await render(splashSVG(),2732,s0,browser);
    for(const n of ['splash-2732x2732-1.png','splash-2732x2732-2.png'])
      fs.copyFileSync(s0,path.join(XC,'Splash.imageset',n));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

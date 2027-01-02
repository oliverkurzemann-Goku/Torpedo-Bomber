/* Build 337: sets the build number everywhere it is shown or used as a cache key.
 *   node scripts/bump-build.cjs 338 [git ref to compare with, default origin/main]
 * Scripts and styles that differ from the ref get the new ?v= in every page that loads them; the others keep theirs, so an
 * iPad only downloads what changed. Afterwards: npm run app:assets, npm run build:pwa. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),root=path.resolve(__dirname,'..');
const next=Number(process.argv[2]),ref=process.argv[3]||'origin/main';if(!Number.isInteger(next))throw Error('usage: bump-build.cjs NUMBER [ref]');
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:1<<28}).split('\n').filter(Boolean);
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),old=Number(read('index.html').match(/BUILD (\d+)/)[1]);
const files=git('ls-files','*.html','scripts/build-app.mjs','okinawa/tests/*.cjs','ios/App/App.xcodeproj/project.pbxproj','app/release/IPAD-INSTALLATION-DE.md').filter(f=>!/^(torpedo-carrier-open-sea|thunderbolt-europe|corsair-preview|terrain-system\/demo)/.test(f));
const rules=[[new RegExp('BUILD '+old+'\\b(?! the| to)','g'),'BUILD '+next],[new RegExp('((?:html|menu-layout\\.css|duel\\.css)\\?(?:[a-z=]+&(?:amp;)?|campaign=1&(?:amp;)?)*v=)'+old+'\\b','g'),'$1'+next],[new RegExp('(build:)'+old+'\\b','g'),'$1'+next],
 [new RegExp('(CURRENT_PROJECT_VERSION = )'+old+'\\b','g'),'$1'+next],[new RegExp('(Spiel Build )'+old+'\\b','g'),'$1'+next],[new RegExp("(build=|v=)"+old+"(?=['\"&])",'g'),'$1'+next]];
let n=0;
const changed=new Set([...git('diff','--name-only',ref),...git('ls-files','--others','--exclude-standard')].filter(f=>/\.(js|css)$/.test(f)));
for(const f of files){
 let s=read(f);const before=s;
 if(old!==next)for(const [a,b] of rules)s=s.replace(a,b);
 if(/\.html$/.test(f))s=s.replace(/((?:src|href)=")([^"?]+\.(?:js|css))\?v=[\d.]+/g,(m,a,file)=>changed.has(path.posix.normalize(path.posix.join(path.posix.dirname(f),file)))?a+file+'?v='+next:m);
 if(s!==before){fs.writeFileSync(path.join(root,f),s);n++;}
}
console.log('Build '+old+' -> '+next+': '+n+' files; new cache keys for '+[...changed].filter(f=>!/tests|scripts/.test(f)).join(', '));

// Build 324: files of other games and unverifiable origin left the repository. This keeps them out,
// and makes sure that no page asks for a model that is no longer there.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'../..'),files=execFileSync('git',['ls-files','-z','-co','--exclude-standard'],{cwd:root,encoding:'utf8',maxBuffer:1<<26}).split('\0').filter(f=>f&&fs.existsSync(path.join(root,f)));
const FOREIGN=/war ?thunder|gaijin|call of duty|activision|world of warships|wargaming|\barma ?[23]?\b|by-nc|noncommercial/i;
let models=0;
for(const f of files.filter(f=>/\.glb$/i.test(f))){
 const b=fs.readFileSync(path.join(root,f));assert.equal(b.toString('latin1',0,4),'glTF',f);
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString()),meta=(JSON.stringify(j.asset)+JSON.stringify((j.scenes||[]).map(s=>s.name))+JSON.stringify((j.nodes||[]).map(n=>n.name))).replace(/https?:\/\/[^"\s]+/g,'');   // a link to a source of dimensions is not a foreign file
 assert(!FOREIGN.test(meta),f+' names a third-party game or a non-commercial licence: '+meta.match(FOREIGN)?.[0]);models++;
}
let references=0;
for(const f of files.filter(f=>/^[^/]+\.(html|js)$/.test(f)||/^(terrain-system|okinawa|audio)\/[^/]+\.js$/.test(f))){
 const text=fs.readFileSync(path.join(root,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
 for(const m of text.matchAll(/(['"`])([\w\-./% ]+\.(?:glb|fbx|mp3|wav|png|webp|jpg))(?:\?[^'"`]*)?\1/gi)){
  if(/download\s*[=,(]\s*$/.test(text.slice(Math.max(0,m.index-20),m.index)))continue;   // name of an export, not a file
  const name=decodeURIComponent(m[2]);if(/^https?:/.test(name)||!/^[\w.]/.test(name))continue;
  const found=files.some(x=>x===name||x===path.posix.join(path.posix.dirname(f),name)||x.endsWith('/'+name));
  if(!found&&!/^DefaultWhite_/.test(name)&&!(f==='remagen-mission.html'&&name==='me163.glb')&&!(m.index&&/removeItem\(fixKey\($/.test(text.slice(0,m.index))))assert.fail(f+' refers to a missing file: '+name);
  references++;
 }
}
console.log(`Repository models clean: ${models} GLB, ${references} asset references resolve`);

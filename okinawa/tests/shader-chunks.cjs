/* Build 331: every shader chunk the game code hooks on or includes exists in three r128. A replace() on a chunk that is not there does nothing and says nothing:
 * that is how lit windows, wall weathering, cloud shadows on buildings and the leaf structure of the trees stayed invisible for months (they waited for output_fragment). */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),THREE=require('three'),shaders=Object.values(THREE.ShaderLib).flatMap(s=>[s.vertexShader,s.fragmentShader]).join('\n');
const files=execFileSync('git',['ls-files','-co','--exclude-standard','*.js','*.html'],{cwd:root}).toString().trim().split('\n').filter(f=>!/^(vendor|node_modules|dist)/.test(f)&&fs.existsSync(path.join(root,f)));
let hooks=0;
for(const f of files){const text=fs.readFileSync(path.join(root,f),'utf8').replace(/^\s*\/\/.*$/gm,'');
 for(const m of text.matchAll(/#include <(\w+)>/g)){hooks++;assert(THREE.ShaderChunk[m[1]],f+' names the chunk '+m[1]+', which three r128 does not have');}
 // the last line of the lit shaders, spelled out in r128
 for(const m of text.matchAll(/'(gl_FragColor = vec4\( ?outgoingLight[^']*)'/g)){hooks++;assert(shaders.includes(m[1]),f+': '+m[1]);}}
assert(hooks>40);console.log('Shader hooks:',hooks,'in',files.length,'files, all present in three r128.');

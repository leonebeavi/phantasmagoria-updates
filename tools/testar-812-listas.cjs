'use strict'
// node tools/testar-812-listas.cjs main.js
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',src.replace('return {Sync800,GitHub800','return {tagDrillIndex812,semanticMap810,Sync800,GitHub800'))(require,host)
const {api}=host.exports.harness()
const reg={a:{name:'Céu'},b:{name:'Terra'},c:{name:'Mar'},old:{name:'Oceano',mergedInto:'c'}}
const groups=[],works=[]
function entry(name,m={}){
 const x={f:{path:name+'.md'},m:{type:'work',title:name,format:'Mangá',...m}}
 ;(m.type==='collection'?groups:works).push(x)
 return x
}
function sequence(name,tags,m={}){
 const group=entry(name,{type:'collection',collectionMode:'serial',semanticMode:'individual',...m})
 const volumes=tags.map((semanticIds,i)=>entry(name+' '+(i+1),{collection:group.f.path,volume:i+1,semanticIds}))
 return {group,volumes}
}
const inherited=sequence('Primeira',Array.from({length:11},()=>[]),{semanticMode:'shared',semanticIds:['a','b']})
const explicit=sequence('Segunda',[['a','b'],['a'],['a','b']],{semanticIds:['a']})
const loose=Array.from({length:5},(_,i)=>entry('Avulso '+i,{semanticIds:['a']}))
const partial=sequence('Terceira',[['c'],[],['c']],{collectionMode:'independent'})
const editorial=sequence('Quarta',[['c'],['c']],{collectionMode:'independent'})
const merged=sequence('Quinta',[['c'],['old']],{semanticIds:['old']})
const missing=entry('Desvinculada',{collection:'Ausente.md',semanticIds:['c']})
const snapshot=JSON.stringify({works,groups,reg})
const mapped=api.semanticMap810(works,groups,reg)
const group=api.tagDrillIndex812(works,groups,reg)
function lookup(...ids){
 const rows=works.filter(x=>ids.every(id=>mapped.get(x.f.path)?.includes(id)))
 return group(rows,ids)
}
assert.equal(works.filter(x=>mapped.get(x.f.path).includes('a')).length,19)
assert.deepEqual(lookup('a'),[inherited.group,explicit.group,...loose])
assert.deepEqual(lookup('a','b'),[inherited.group])
assert.deepEqual(lookup('c'),[partial.volumes[0],partial.volumes[2],...editorial.volumes,merged.group,missing])
// Período com apenas um volume consumido. A elegibilidade usa a série inteira.
assert.deepEqual(group([inherited.volumes[8]],['a']),[inherited.group])
assert.deepEqual(group([partial.volumes[2]],['c']),[partial.volumes[2]])
assert.deepEqual(mapped.get(explicit.volumes[2].f.path),['a'])
assert.deepEqual(group([explicit.volumes[2]],['a']),[explicit.group])
assert.deepEqual(group([...loose,...loose],['a']),loose)
assert.deepEqual(group([],['b']),[])
assert.equal(JSON.stringify({works,groups,reg}),snapshot)
console.log('8.1.2 · Listas por tag, herança, interseção, séries completas e parciais, coleções independentes e fusões OK')

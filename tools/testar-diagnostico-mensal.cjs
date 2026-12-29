'use strict'
// Núcleo instalado e duas filas sintéticas. Sem rede ou dados do acervo.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},
  parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api=Function('require','module',source+'\nreturn {coverage910,summarizeQueue9111,validateRarity904,rarityContext904,curationContext900}')(
  name=>name==='obsidian'?obs:require(name),{exports:{}})
const now=Date.UTC(2027,0,2,11),day=86400000,expiry=now+1800000
const stamp=t=>new Date(t).toISOString(),at=stamp(now),sourceRevision='a'.repeat(40)
const badge=(id,time=now)=>({id,reason:'outOfPrint',sources:['https://pipocaenanquim.com.br/exemplo.html'],checkedAt:stamp(time)})
const doc=api.validateRarity904({
  schema:'phantasmagoria/rarity/1',sourceRevision,generatedAt:at,profiles:{
    me:{eligible:5,checked:3,complete:false,rows:[badge('a'),badge('b',expiry-45*day),badge('c',now-45*day)]},
    partner:{eligible:2,checked:2,complete:true,rows:[badge('d')]}
  }
},now)
const verified=result=>({status:'verified',result,at})
const queue={schema:'phantasmagoria/queue/1',kind:'rarity',sourceRevision,
  profiles:{me:{eligible:5,checked:3,closed:1},partner:{eligible:2,checked:2,closed:0}},
  entries:{'me/a':verified('rare'),'me/b':{status:'notFound',closed:true,outcome:'conflictingEvidence'},
    'me/c':{status:'blocked'},'me/d':verified('common'),'me/e':{status:'pending'},
    'partner/a':verified('common'),'partner/d':verified('rare')}}
const summarize=q=>api.summarizeQueue9111(q,doc,'rarity','b'.repeat(40))
const saved=summarize(queue)
const sync800={rarity904:doc,rarityBreakdown9111:saved}
const rows=['a','b','c','d'].map(id=>({f:{path:id+'.md'},m:{type:'work',format:'Livro',wishlist:true,title:id}}))
const core={sync800,settings:{curation900:false,syncIds800:{'a.md':'a','b.md':'b','c.md':'c','d.md':'d'}}}
const scope={include:true,full:new Set(['d.md']),rows}
const result=(time=now)=>api.coverage910(core,time)[0]
assert.equal(result().percent,57.1)
assert.deepEqual(result().segments.map(s=>s.count),[4,2,1])
assert.equal(result().segments[0].title,'Classificados · 4 de 7')
assert.deepEqual(result().segments[0].lines,[
  'Fila · 5 de 7 concluídos','2 raros · 2 comuns','1 sem veredito · 2 pendentes','Selos ativos · 3 (1 anterior)'
])
assert.equal(result(expiry).segments[0].lines.length,3)
assert.equal(result(now+45*day).segments[0].lines.at(-1),'Selos ativos · 0')
assert.equal(result(expiry).percent,57.1)
const active=t=>api.rarityContext904(core,scope,rows,t)
assert.equal(active(now).expires,expiry)
assert.deepEqual([...active(expiry-1).map.keys()],['a.md','b.md','d.md'])
assert.deepEqual([...active(expiry).map.keys()],['a.md','d.md'])
assert.equal(active(now+45*day).map.size,0)
assert.equal(api.rarityContext904(core,{...scope,include:false},rows,now).map.has('d.md'),false)
// O cache legado preserva a cobertura existente sem inferir vereditos.
const old=structuredClone(saved)
delete old.monthly936
sync800.rarityBreakdown9111=old
assert.equal(result().percent,57.1)
assert.equal(result().segments[0].lines,undefined)
const mismatch=structuredClone(queue)
mismatch.entries['me/a'].result='common'
assert.equal(summarize(mismatch).monthly936,null)
sync800.rarityBreakdown9111={...saved,revision:'c'.repeat(40)}
assert.equal(result().segments[0].title,'Concluídos · 5 de 7')
assert.equal(result().segments[0].lines,undefined)
// Uma oferta mais duradoura deve perder o benefício da raridade assim que expirar o selo.
const url='https://www.estantevirtual.com.br/livro-exemplo'
const offer={url,store:'Estante Virtual',checkedAt:at,price:500,condition:'new',referenceKind:'verifiedComparison',referencePrice:1200}
const empty={eligible:0,checked:0,complete:true,rows:[]}
sync800.curation900={schema:'phantasmagoria/curation/1',sourceRevision,generatedAt:at,
  profiles:{me:{eligible:1,checked:1,complete:true,rows:[{id:'b',reason:'deal',opportunity:70,exceptional:false,offers:[offer]}]},partner:empty}}
sync800.links917={schema:'phantasmagoria/links/1',generatedAt:at,profiles:{me:{b:[url]},partner:{}}}
core.settings.curation900=true
const home=t=>api.curationContext900(core,scope,rows,t)
assert.equal(home(now).expires,expiry)
assert.equal(home(expiry-1).map.get('b.md').rare915,true)
assert.equal(home(expiry).map.get('b.md').rare915,false)
console.log('OK · Fila, vereditos, perfis, selos anteriores, cache legado e expiração individual')

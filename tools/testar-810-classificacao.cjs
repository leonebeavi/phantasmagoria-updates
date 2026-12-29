'use strict'
// node tools/testar-810-classificacao.cjs main.js
// Exercita a proposta desde a leitura local, sem configuração de conta.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',src.replace('return {Sync800,GitHub800','return {planSemantic810,commitSemantic810,saveConcept810,mergedRegistry810,semanticMap810,semanticExport810,compact500,Sync800,GitHub800'))(require,host)
const {api,vault,server}=host.exports.harness()
const reg={
 tA:{name:'Primeira',aliases:['Um'],definition:'Conceito A.'},
 tB:{name:'Segunda',definition:'Conceito B.',parents:{tA:'Relação mais específica.'}},
 tC:{name:'Terceira',definition:'Conceito C.',related:{tB:'Aproximação parcial.'}}
}
const pack=(rows,concepts=reg)=>JSON.stringify({schema:'phantasmagoria/2',op:'semantic',concepts,rows})
const a=vault(),p='Obras/Livro.md',g='Coleções/Arco.md',q='Obras/Outro.md'
const item=(title,extra)=>({title,format:'Livro',type:'work',...extra})
const put=(f,m)=>a.put(f,api.writeDoc(m,'Notas privadas.'))
put(p,item('Livro',{collection:g,volume:'1',review:'PRIVATE',cover:'PRIVATE.png'}))
put(q,item('Outro',{partner240:true}))
put(g,item('Arco',{type:'collection',collectionMode:'serial'}))
async function run(){
 const s=await a.start(),before=new Map(a.files)
 const {rows}=await s.scan(),id=f=>rows.find(x=>x.f.path===f).id
 const plan=(batch,vocab=reg)=>api.planSemantic810(pack(batch,vocab),rows,a.core.settings)
 const r={id:id(g),semanticIds:['tB'],semanticMode:'shared'}
 const optional={id:id(q),semanticIds:['tA'],review:true}
 const first=plan([r,optional,{id:'wOld',semanticIds:['tC']}])
 assert.equal(first.items[0].linked.length,1)
 assert(plan([{...r,semanticMode:'individual'}]).items[0].locked)
 assert(plan([{id:id(p),semanticIds:['tA'],replace:true}]).items[0].locked)
 assert.equal(first.items[1].review,true)
 assert(first.items[2].locked)
 assert(!plan([{...r,title:'Outro título'}]).items[0].edit)
 for(const candidate of [[r,r],[{...r,semanticIds:['tD']}],[{...r,semanticIds:['tB','tB']}],[{...r,review:1}],[{...r,cover:'x'}],[{...r,semanticParts:{s1:[]}}]]){
  assert.throws(()=>plan(candidate))
 }
 assert.throws(()=>plan([r],{...reg,tA:{...reg.tA,comments:'PRIVATE'}}))
 assert.throws(()=>plan([r],{...reg,tC:{...reg.tC,name:'Prévia',aliases:['Úm']}}))
 assert.deepEqual(a.files,before)
 assert(!a.core.settings.semantic810&&!s.canUndo)
 const apply=()=>api.commitSemantic810(a.core,first.registry,[first.items[0].edit],first.expected)
 assert(await apply())
 assert.equal(a.files.get(q),before.get(q))
 assert.equal(a.files.get(p),before.get(p))
 assert.equal(server.calls.length,0)
 let actual=(await s.scan()).rows
 const members=actual.filter(x=>x.table==='works'),groups=actual.filter(x=>x.table==='collections')
 const map=api.semanticMap810(members,groups,reg)
 assert.deepEqual(map.get(p),['tB']);assert.deepEqual(map.get(q),[])
 const out=JSON.parse(api.compact500(actual,a.core.settings))
 assert.deepEqual(out.semantic.concepts,reg)
 assert.equal(out.semantic.rows.length,1)
 assert(!JSON.stringify(out.semantic).includes('PRIVATE'))
 assert(!api.planSemantic810(pack([r]),actual,a.core.settings).items[0].edit)
 const settled=actual.map(x=>x.f.path!==q?x:{...x,m:{...x.m,format:'Série',semanticMode:'individual',semanticParts:{s1:['tB'],s2:['tC']}}})
 const previous=api.planSemantic810(pack([optional]),settled,a.core.settings).items[0]
 assert(previous.locked&&!previous.edit,'A proposta antiga não deve reabrir a classificação recebida por temporada')
 assert(api.planSemantic810(pack([{...optional,replace:true}]),settled,a.core.settings).items[0].edit)
 const other={...r,semanticIds:['tC']}
 assert(api.planSemantic810(pack([other]),actual,a.core.settings).items[0].locked)
 assert(api.planSemantic810(pack([{...other,replace:true}]),actual,a.core.settings).items[0].review)
 await assert.rejects(apply)
 await s.undo()
 assert.deepEqual(a.files,before)
 const redirect=api.mergedRegistry810(reg,'tB','tA')
 assert.equal(redirect.tB.mergedInto,'tA')
 assert.deepEqual(redirect.tC.related,{tA:reg.tC.related.tB})
 assert(!redirect.tA.parents&&!redirect.tB.parents)
 assert.deepEqual(redirect.tA.aliases,['Um','Segunda'])
 const example=(name,props)=>({f:{path:name},m:item(name,props)})
 const root=example('principal',{work700:'id',hub700:['a','b'],semanticIds:['tA','tB']})
 const second=example('secundária',{work700:'id',semanticIds:['tC']})
 const series=example('série',{format:'Série',semanticIds:['tC'],semanticMode:'individual',semanticParts:{s1:['tB'],s1e1:['tA']}})
 const saga=example('Saga',{type:'collection',format:'Mangá',collectionMode:'serial',semanticMode:'individual',themeMode:'individual',semanticIds:['tA']})
 const volumes=[example('vol1',{collection:'Saga',semanticIds:['tB']}),example('vol2',{collection:'Saga',semanticIds:['tC']})]
 const episode={...series,m:{...series.m,collection:'Saga'}}
 for(const mode of ['individual','shared',undefined]){
  const group={...saga,m:{...saga.m,semanticMode:mode}}
  const map=api.semanticMap810([...volumes,episode],[group],reg)
  for(const row of [...volumes,episode])assert.deepEqual(map.get(row.f.path),['tA'])
 }
 assert.deepEqual(episode.m.semanticParts.s1,['tB'])
 const separate=api.semanticMap810(volumes,[{...saga,m:{...saga.m,collectionMode:'independent'}}],reg)
 assert.deepEqual(separate.get('vol1'),['tB'])
 assert.deepEqual(separate.get('vol2'),['tC'])
 const keys=api.semanticMap810([second,root,series],[],redirect)
 assert.deepEqual(keys.get('secundária'),['tA']);assert.deepEqual(keys.get('série'),['tC','tA'])
 series.m.semanticMode='shared'
 assert.deepEqual(api.semanticMap810([series],[],redirect).get('série'),['tC'])
 a.core.settings.semantic810=reg
 await api.saveConcept810(a.core,'tA',{...reg.tA,name:'Novo nome'})
 assert.deepEqual(a.core.settings.semantic810.tA.aliases,['Um','Primeira'])
 a.core.settings.semantic810={...reg,tB:{...reg.tB,name:'Primeira'}}
 await api.saveConcept810(a.core,'tB',reg.tB)
 assert.deepEqual(a.core.settings.semantic810,reg)
 console.log('8.1 · Prévia sem gravação, seleção, idempotência, fusão, herança, referências, edição e exportação OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

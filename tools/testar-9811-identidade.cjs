'use strict'
// node tools/testar-9811-identidade.cjs core/main.js
// Fichas sintéticas, referências públicas do catálogo e armazenamento em memória.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {hints9811,validatePlans9810,candidates987,identityGuard9811,queueRead987,queueWrite987,cycle987,proposals988,newFields9810,Sync800,GitHub800'))(require,host)
const {api}=host.exports.harness()
const rows=(...entries)=>entries.map((m,i)=>({m,f:{path:'Obras/Exemplo-'+i+'.md'}}))
const manga={type:'work',format:'Mangá',title:'Gleipnir Vol. 1',volume:1,creator:'Sun Takeda',publisher:'Kodansha Comics',language:'en',release:'2019'}
const made={...manga,title:'Made in Abyss Vol. 1',creator:'Akihito Tsukushi',publisher:'NewPOP',language:'pt',release:'2018-07-06'}
const novel={type:'work',format:'Livro',title:'Casas estranhas',creator:'Uketsu',publisher:'Intrínseca',total:176}
const movie={type:'work',format:'Filme',title:'Parasita',original:'Parasite',creator:'Bong Joon-ho',release:'2019'}
const future={releaseStatus:'announced',release:'2095-01-01'}
const lego={type:'work',format:'LEGO',title:'Orquídea',creator:'LEGO',shopLinks639:['https://www.lego.com/pt-br/product/orchid-10311'],...future}
const figure={type:'work',format:'Figures',title:'Miniatura (MPN: PKW-1234)',creator:'Fabricante',...future}
const cases=[[manga,'isbn','9781632367631'],[made,'isbn','9788583622246'],[novel,'isbn','9788551013137'],
 [movie,'imdb22','tt6751668'],[lego,'productCode','10311'],[figure,'productCode','PKW-1234']]
const local=items=>[...api.candidates987({rows:()=>items,app:{vault:{getMarkdownFiles:()=>[]}}}).values()].filter(j=>j.identity9811)
function conflicts(){
 for(const [m,k,v] of cases){
  assert.deepEqual(api.hints9811(m),{[k]:v})
  for(const bad of [{demo:true},{phExample161:true},{kind:'collection'},{work700:'hub'},{creator:''},{[k]:v}])
   assert.deepEqual(api.hints9811({...m,...bad}),{})
  for(const other of [{...m},{...m,[k]:v}]){
   const both=rows(m,other),guard=api.identityGuard9811(both)
   for(const row of both)assert(!guard(row.f.path,row.m,k,v))
   assert.equal(local(both).length,0)
   for(const inherited of [false,true]){
    const otherOwner=rows(m,{...other,...(inherited?{collection:'Coleções/Grupo.md'}:{partner240:true})})
    if(inherited)otherOwner.push({m:{type:'collection',partner240:true},f:{path:'Coleções/Grupo.md'}})
    const allow=api.identityGuard9811(otherOwner)
    assert(allow(otherOwner[0].f.path,m,k,v))
    assert(allow(otherOwner[1].f.path,otherOwner[1].m,k,v))
    assert(!allow(otherOwner[1].f.path,m,k,v))
    assert(local(otherOwner).length>=1)
   }
  }
 }
 for(const [m,bad] of [
  [manga,[{isbnUnavailable:true},{isbn10:'1234567890'},{edition:'outra'},{creator:'Outra'},{volume:2},{publisher:'NewPOP'},
          {title:'Gleipnir (edição especial)'},{total:193},{position:300},{language:'pt'},{release:'2020'}]],
  [made,[{languageAmbiguous222:true},{volume:2},{author:'Outra'},{release:'2018-07-07'}]],
  [novel,[{volume:2},{issn:'0000-0000'},{total:177},{publisher:''}]],
  [movie,[{format:'Série'},{original:'Outra obra'},{creator:'Outro Diretor'},{year:'2018'},{release:''},{tmdbId:42},{release:'2019-13-45'}]],
  [lego,[{creator:'Outro'},{shopLinks639:['https://www.lego.com.exemplo.org/product/orchid-10311']},
         {shopLinks639:[...lego.shopLinks639,'https://lego.com/en-us/product/example-10309']},{title:'Orquídea (MPN: 10309)'}]],
  [figure,['Teste #450','Escala 1/24','SKU: 12345','MPN: B012345678','MPN: 1234567890123','MPN: ABC123 (MPN: ABC124)'].map(title=>({title}))]
 ])for(const patch of bad)assert.deepEqual(api.hints9811({...m,...patch}),{},JSON.stringify(patch))
 assert.deepEqual(api.hints9811({...figure,title:'Item [Código do Fabricante: A36]'}),{productCode:'A36'})
 assert.deepEqual(api.hints9811({...lego,shopLinks639:['https://lego.com/en-us/service/buildinginstructions/10311']}),{productCode:'10311'})
}
async function preview(){
 const items=rows(...cases.map(([m],i)=>({...m,rating:3,partner240:i%2===1,summary:'CONTEÚDO PRIVADO',status:'Pendente'})))
 const before=JSON.stringify(items),storage=new Map()
 let requests=0,writes=0
 const core={rows:()=>items,settings:{},app:{loadLocalStorage:k=>storage.get(k),saveLocalStorage:(k,v)=>storage.set(k,v),
  vault:{getMarkdownFiles:()=>[],process:async()=>writes++,modify:async()=>writes++,create:async()=>writes++}}}
 const jobs=local(items)
 assert.equal(jobs.length,cases.length)
 api.queueWrite987(core,{...api.queueRead987(core),enabled:true})
 await api.cycle987(core,async()=>{requests++;throw Error('Sem rede')})
 assert.equal(JSON.stringify(items),before)
 const q=api.queueRead987(core)
 for(const [i,[,key,value]] of cases.entries()){
  const {m}=items[i],raw=api.writeDoc({...m},'## Histórico\nRegistro preservado')
  const job=jobs.find(j=>j.m===m)
  assert.equal(job.source.property,'local')
  assert.equal(q.jobs[job.id].state,'review')
  assert.deepEqual(q.jobs[job.id].fields,{[key]:value})
  const plans=api.proposals988(raw,m,q)
  assert.equal(plans.length,1)
  const [plan]=plans
  assert.equal(plan.key,key)
  assert.equal(plan.meta988.value,value)
  assert(!plan.meta988.verified9810)
  assert.equal(plan.meta988.provider,key!=='productCode'?'Catálogo local':m.format==='LEGO'?'Link da LEGO':'Título da ficha')
  const doc=api.splitDoc(plan.after)
  assert.deepEqual(doc.m,{...api.splitDoc(raw).m,[key]:value})
  assert.equal(doc.body,api.splitDoc(raw).body)
  const copy={...m}
  assert.deepEqual(api.newFields9810(copy),[])
  assert.deepEqual(copy,m)
  // Uma sincronização pode ter criado a duplicata após a preparação da prévia.
  const change={...plan,path:items[i].f.path}
  api.validatePlans9810(core,[change])
  const clone={m:{...m,[key]:value},f:{path:'Obras/Duplicata.md'}}
  const changed={...core,rows:()=>[...items,clone]}
  assert.throws(()=>api.validatePlans9810(changed,[change]),/conflito/i)
  clone.m.partner240=!m.partner240
  api.validatePlans9810(changed,[change])
  for(const alteration of [{due:1},{fields:{[key]:'1234567'}}]){
   const entry={...q.jobs[job.id],...alteration}
   assert.deepEqual(api.proposals988(raw,m,{jobs:{[job.id]:entry}}),[])
  }
 }
 assert.equal(requests,0)
 assert.equal(writes,0)
 assert.equal(JSON.stringify(items),before)
 assert.doesNotMatch(JSON.stringify(q),/CONTEÚDO PRIVADO|shopLinks639|https:|partner240|Orquídea|Exemplo-/)
}
;(async()=>{conflicts();await preview();console.log('9.8.11 · Identidade local, anúncios, perfis, conflitos e prévia sem gravação OK')})().catch(e=>{console.error(e);process.exitCode=1})

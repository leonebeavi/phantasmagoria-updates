'use strict'
// Metadados públicos de edições e fichas sintéticas. Nada sai da máquina.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {newFields9810,verified9810,createdFields9810,read989,commit150,candidate988,proposals988,metadataResult988,validatePlans9810,Sync800,GitHub800'))(require,host)
const {api,vault}=host.exports.harness()
const book={type:'work',format:'Mangá',title:'Gleipnir Vol. 1',volume:1,isbn:'9781632367631',creator:'Sun Takeda'}
const game={type:'work',format:'Jogo',title:'Exemplo',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/987654/Exemplo/']}
const stamp=Date.now()
function proposals(m,amend={}){
 const job=api.candidate988(m)
 if(!job)return []
 const e=api.metadataResult988(job,null,stamp)
 return api.proposals988(api.writeDoc(m,''),m,{jobs:{[job.id]:{...e,...amend}}})
}
function check(){
 const candidate={...book,partner240:true,status:'Pendente',tags:['teste']}
 const keys=api.newFields9810(candidate)
 assert.deepEqual(keys.sort(),['language','publisher','total'])
 assert.deepEqual(candidate,{...book,partner240:true,status:'Pendente',tags:['teste'],publisher:'Kodansha',language:'en',languageAuto222:'en',total:192})
 assert.deepEqual(api.newFields9810(candidate),[])
 const third={...book,volume:3,title:'Gleipnir Vol. 3',isbn:'9781632367914'}
 assert.deepEqual(api.newFields9810(third).sort(),['language','publisher'])
 assert.equal(third.total,undefined)
 for(const patch of [{volume:2},{title:'Outro'},{creator:''},{creator:'Outra Pessoa'},{author:'Outra Pessoa'},
   {language:'pt'},{publisher:'Outra'},{demo:true},{work700:'ficha'},{hub700:true},{kind:'collection'},
   {languageAmbiguous222:true},{phExample161:true},{isbnUnavailable:true},{isbn:'9788583622246'},
   {releaseStatus:'announced'},{total:400},{position:300},{issn:'0000-0000'}]){
  const test={...book,...patch},before=JSON.stringify(test)
  assert.deepEqual(api.newFields9810(test),[],JSON.stringify(patch))
  assert.equal(JSON.stringify(test),before)
 }
 assert(!api.newFields9810({...book,position:25}).includes('total'))
 assert.equal(proposals(book).filter(p=>p.meta988.verified9810).length,3)
 for(const due of [undefined,null,'amanhã',NaN,stamp-1,stamp+31*86400000])assert.equal(proposals(book,{due}).length,0)
 assert.equal(proposals(book,{fields:{total:999}}).length,0)
 assert.equal(proposals(game).filter(p=>p.meta988.verified9810).length,1)
 for(const patch of [{title:'Incompatível'},{title:'Exemplo Demo',shopLinks639:['https://store.steampowered.com/app/987654/Exemplo_Demo/']},
  {shopLinks639:['https://store.steampowered.com/app/987654/']},{shopLinks639:[...game.shopLinks639,'https://store.steampowered.com/app/321/Exemplo/']},
  {shopLinks639:['https://store.steampowered.com/app/987654/Outro/']},{platform:'PC'},{steamAppId:'42'}])
  assert(!proposals({...game,...patch}).some(p=>p.meta988.verified9810))
 assert.deepEqual(api.newFields9810({...game}),[])
}
async function create(){
 const {core,files}=vault()
 core.refresh=()=>{}
 core.rows=()=>[]
 const storage=new Map()
 core.app.loadLocalStorage=k=>storage.get(k)
 core.app.saveLocalStorage=(k,v)=>storage.set(k,v)
 const row={title:'Casas estranhas',author:'Uketsu',format:'Livro',isbn:'9788551013137',quickDay677:'2025-11-01',release:'2025'}
 await api.commit150(core,[row],false,()=>{})
 const raw=[...files.entries()].find(([p])=>p.startsWith('Obras/'))?.[1]
 assert(raw)
 const {m}=api.splitDoc(raw)
 assert.equal(m.publisher,'Intrínseca')
 assert.equal(m.language,'pt')
 assert.equal(m.release,'2025')
 const data=api.read989(core)
 assert.equal(data.counts['Catálogo local/publisher'].created,1)
 assert.equal(data.counts['Catálogo local/publisher'].applied,0)
 assert(!JSON.stringify(data).includes('Casas'))
}
;(async()=>{check();await create();console.log('9.8.10 · Cadastro, edição exata, conflitos, cache e procedência OK')})().catch(e=>{console.error(e);process.exitCode=1})

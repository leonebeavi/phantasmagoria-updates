'use strict'
// node tools/testar-9811-anuncios.cjs core/main.js
// Cofre e respostas sintéticos. Falha se uma consulta tentar usar título ou outro destino.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {mock9811(fn,stop){fetchCoverURL=fn;catalog=stop},candidates987,lookup987,cycle987,queueRead987,key550,plan550,releaseWindow261,Sync800,GitHub800'))(require,host)
const {api,vault}=host.exports.harness()
const now=Date.now(),year=String(new Date(now).getUTCFullYear()+3),day=year+'-06-23'
const title='Projeto Revolução Sintética',id='901234567',uri='https://store.steampowered.com/app/'+id+'/'
const game={type:'work',format:'Jogo',platform:'PC',steamAppId:id,title,publisher:'Estúdio Sintético',releaseStatus:'announced',release:year}
const good={type:'game',name:title,steam_appid:+id,release_date:{date:'Jun 23, '+year,coming_soon:true}}
let response=good,called=[],titles=0
api.mock9811(async url=>{
 called.push(url)
 assert.equal(url,'https://store.steampowered.com/api/appdetails?appids='+id+'&l=english&cc=BR')
 return {[id]:{success:true,data:response}}
},()=>{titles++;throw Error('Busca por nome indevida')})
function fixture(...items){
 const {core,storage}=vault()
 const queue='phantasmagoria.queue.987'
 storage.set(queue,JSON.stringify({version:1,enabled:true,jobs:{}}))
 core.app.loadLocalStorage=k=>storage.get(k)
 core.app.saveLocalStorage=(k,v)=>storage.set(k,v)
 core.save=async()=>true
 core.rows=()=>items.map((m,i)=>({m,f:{path:'Obras/Fictício'+i+'.md'}}))
 return core
}
const jobs=core=>[...api.candidates987(core).values()].filter(j=>j.kind==='steam')
async function run(){
 for(const patch of [{steamAppId:null},{steamAppId:'1abc'},{steamAppId:'00001'},{steamAppId:'4294967296'},
   {platform:'Nintendo Switch'},{format:'Livro'},{demo:true},{release:'2001-03-12'},{phExample161:true},{isbn:'9781632367631'}]){
  const core=fixture({...game,...patch})
  assert.equal(jobs(core).length,0,JSON.stringify(patch))
 }
 const core=fixture({...game},{...game,partner240:true})
 const found=jobs(core)
 assert.equal(found.length,1)
 const job=found[0]
 assert.equal(job.key,api.key550(game))
 assert.equal(jobs(fixture({...game,release:''})).length,1)
 assert.equal(jobs(fixture({...game,releaseStatus:undefined})).length,1)
 assert.equal(api.releaseWindow261({release:year},year+'-06-02'),'period')
 assert.equal(api.releaseWindow261({release:day},day),'out')
 await api.lookup987(job,()=>false)
 assert.equal(called.length,0)
 const before=JSON.stringify(core.rows())
 await api.cycle987(core,api.lookup987,()=>now)
 assert.equal(called.length,1)
 const item=core.settings.dates550?.[job.key]
 assert.equal(item?.id,uri)
 assert.equal(item.evidence987.source,'Steam')
 assert.deepEqual(item.changes,[{s:0,e:0,old:year,d:day}])
 assert.equal(item.evidence987.fields['release/0/0'],'identified')
 const q=api.queueRead987(core)
 assert.equal(q.jobs[job.id].state,'review')
 assert.deepEqual(q.coverage989['Steam/release'],{eligible:1,checked:1,proposed:1})
 assert(!JSON.stringify(q).includes(title))
 await api.cycle987(core,api.lookup987,()=>now+60000)
 assert.equal(called.length,1,'O cache deve evitar uma segunda consulta')
 assert.equal(JSON.stringify(core.rows()),before)
 const raw=api.writeDoc({...game,owned:true,wishlist:false},'Texto privado sintético')
 const plan=api.plan550(raw,item)
 assert.equal(plan?.manual,false)
 assert.equal(plan.trace989[0].source,'Steam')
 const initial=api.splitDoc(raw),after=api.splitDoc(plan.after)
 assert.deepEqual(after.m,{...initial.m,release:day})
 assert.equal(after.body,initial.body)
 for(const patch of [{name:'Outro Jogo'},{steam_appid:123},{type:'dlc'},
   {release_date:{date:'Oct 1, 2001',coming_soon:true}},
   {release_date:{date:'Jun 23, '+year,coming_soon:false}},
   {release_date:{date:'TBA',coming_soon:true}}]){
  response={...good,...patch}
  const result=await api.lookup987(job,()=>true)
  assert(!result?.changes?.length||result.review,JSON.stringify(patch))
 }
 const undated=jobs(fixture({...game,release:''}))[0]
 response={...good,release_date:{date:'Oct '+year,coming_soon:true}}
 const partial=await api.lookup987(undated,()=>true)
 assert.equal(partial.changes[0]?.d,year+'-10','Mês incompleto não pode inventar um dia')
 const late={...game},stale=fixture(late)
 response=good
 await api.cycle987(stale,async(j,active)=>{
  const data=await api.lookup987(j,active)
  late.steamAppId='3333'
  return data
 },()=>now)
 assert(!stale.settings.dates550?.[job.key],'Resposta tardia deve ser descartada')
 assert.equal(titles,0)
 console.log('9.8.11 · Anúncios de jogos, ID Steam, validade, procedência e preservação da ficha OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-9910-episodios.cjs core/main.js · fichas sintéticas, sem rede
const assert=require('node:assert/strict'),fs=require('node:fs')
const mock={exports:{}}
const harness=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
new Function('module','require',harness.replace('return {Sync800,',
 'return {set9910(get){fetchCoverURL=get;catalog=()=>{throw Error("Busca genérica indevida")}},broadcastSnapshot9910,broadcast9910,key550,plan550,compare550,lookup550,consult550,progress541,Sync800,'))(mock,require)
async function main(){
 if(!globalThis.navigator)globalThis.navigator={onLine:true}
 const {api,vault}=mock.exports.harness()
 const mk=(title,mal174,n,release)=>({type:'work',title,format:'Anime',mal174,release,episodePublication:'ended',
  seasonReleases320:{1:release},seasonReleaseLocks320:{1:true},seasons:{1:n},knownEpisodes320:{1:n}})
 const samples=[mk('Texhnolyze',26,22,'2003-04-17'),mk('Kemonozume',1454,13,'2006-08-05')]
 let requests=0
 api.set9910(()=>{requests++;throw Error('Acesso externo indevido')})
 const {core}=vault()
 core.save=async()=>true
 const keys=samples.map(api.key550)
 const clock=Date.now()
 const isolated={settings:{dates550:{existing:{at:clock}}}}
 const local=api.broadcastSnapshot9910(isolated,samples.map(m=>({m})))
 assert.equal(local[keys[0]].changes.length,20)
 assert.equal(local[keys[1]].changes.length,13)
 assert.deepEqual(local.existing,{at:clock})
 assert.equal(api.broadcastSnapshot9910(isolated,samples.map(m=>({m}))),local)
 core.settings.dates550={antiga:{failed541:clock,next999:clock+900000}}
 await api.consult550(core,samples.map(m=>({m})),undefined,undefined,true)
 const cache=core.settings.dates550
 assert.equal(requests,0)
 assert.equal(api.progress541(keys,cache,Date.now()).checked,2)
 for(const [i,m] of samples.entries()){
  const entry=cache[keys[i]],old=api.writeDoc(m,'Anotação de teste')
  const plan=api.plan550(old,entry)
  assert(plan&&!plan.manual,'A proposta de episódios precisa ser revisável')
  assert.equal(plan.details.length,i?13:20)
  assert.equal(plan.before,old)
  const after=api.splitDoc(plan.after).m
  assert.equal(after.release,m.release)
  assert.deepEqual(after.seasonReleases320,m.seasonReleases320)
  assert.deepEqual(after.seasonReleaseLocks320,m.seasonReleaseLocks320)
  assert(plan.after.includes('Anotação de teste'))
  const dates=after.episodeReleases[1]
  if(!i){
   assert.equal(dates[3],'2003-05-01')
   assert.equal(dates[4],dates[3])
   assert(!dates[19]&&!dates[20])
   assert.equal(dates[22],'2003-09-25')
  }else{
   assert.equal(dates[1],'2006-08-06')
   assert.equal(dates[5],'2006-09-10')
   assert.equal(dates[13],'2006-11-05')
  }
  assert.equal(api.compare550(after,await api.lookup550(after)).changes.length,0)
  const sample={...m,episodeReleaseLocks320:{1:{2:true}},episodeReleases:{1:{1:'2001-02-03'}}}
  const delta=api.compare550(sample,await api.lookup550(sample))
  assert(delta.changes.every(x=>x.e>2))
  for(const patch of [{mal174:9999},{title:'Outro título'},{seasons:{1:5}},{episodeLayout345:{1:3}},{phPrivate:true}]){
   assert(!api.broadcast9910({...m,...patch}))
  }
  assert(!api.plan550(old,{...entry,changes:[{...entry.changes[0],d:'2001-03-02'}]}))
 }
 assert.equal(requests,0)
 const test=mk('Desenho Teste',12345,2,'2010-01-01')
 const lookup=()=>api.lookup550(test)
 const identity={mal_id:12345,title:test.title,episodes:2,year:2010,type:'TV'}
 api.set9910(async url=>{
  requests++
  if(url==='https://api.jikan.moe/v4/anime/12345')return {data:identity}
  assert.equal(url,'https://api.jikan.moe/v4/anime/12345/episodes?page=1')
  return {data:[{mal_id:1,aired:'2010-01-02T00:00:00Z'},{mal_id:3,aired:'2010-01-03'}]}
 })
 assert.deepEqual((await lookup()).episodeReleases[1],{1:'2010-01-02'})
 assert.equal(requests,2)
 for(const patch of [{mal_id:3},{episodes:24},{type:'Movie'},{title:'Outra série'}]){
  api.set9910(async()=>({data:{...identity,...patch}}))
  assert.equal(await lookup(),undefined)
 }
 api.set9910(async u=>u.includes('/episodes')?{error:'indisponível'}:{data:identity})
 await assert.rejects(lookup(),e=>e.source999==='Jikan')
 console.log('Episódios · 33 datas públicas, 2 sem exibição, revisão, identificação, bloqueios, cache e falha de resposta.')
}
main().catch(e=>{console.error(e);process.exitCode=1})

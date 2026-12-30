'use strict'
// node tools/testar-9819-precos.cjs core/main.js
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
process.argv[2] ||= path.join(__dirname,'../core/main.js')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {priceSource9819,restorePrices9819,compactPrices9819,regularPrice957,observedPrice960,manualWorkPrice968,Sync800,GitHub800'))(require,host)
const {api,vault}=host.exports.harness()
const sha=c=>c.repeat(40),asin='B012345678',book={format:'Livro',asin}
const url='https://www.amazon.com.br/dp/'+asin,steam='https://store.steampowered.com/app/367520/'
const when=n=>new Date(Date.UTC(2025,1,1,0,n)).toISOString()
const available=(price,n=1)=>({url:url+'?ref=privado',status:'available',price,checkedAt:when(n),condition:'new'})
const held={schema:'phantasmagoria/held-offers/1',generatedAt:new Date().toISOString(),sourceRevision:sha('b'),profiles:{me:[],partner:[]}}
const initial={
 defaultChecks:{me:{first:[available(9400)]},partner:{first:[available(9800)]}},
 adaptive:{items:{'steam:367520':{lastUrl:steam,lastCheckedAt:when(1),lastAvailable:true,lastPrice:3490,lastCondition:'new'}}},
 heldOffers:held,other:'privado'
}
const lookup=(cache,profile='me',m=book)=>api.regularPrice957(cache.index,profile,'first',m)
// Transporte inteiramente sintético, incluindo a conferência dos blobs.
async function readSnapshot(raw,progress,corrupt=false){
 const root=sha('a'),folder=sha('b'),files=new Map()
 function blob(path,data){
  const text=JSON.stringify(data),size=Buffer.byteLength(text)
  const sha=require('node:crypto').createHash('sha1').update('blob '+size+'\0'+text).digest('hex')
  files.set(sha,corrupt&&data===raw?'!'+text.slice(1):text)
  return {sha,path,size,type:'blob',mode:'100644'}
 }
 const empty={eligible:0,checked:0,complete:true,rows:[]}
 const tree=[blob('observations.json',raw),blob('daily.json',{...held,schema:'phantasmagoria/curation/1',profiles:{me:empty,partner:empty}})]
 const request=async({url})=>{
  const sha=url.split('/').pop()
  if(files.has(sha))return {status:200,arrayBuffer:new TextEncoder().encode(files.get(sha)).buffer}
  assert.ok(sha===root||sha===folder)
  return {status:200,json:{sha,truncated:false,tree:sha===folder?tree:[{path:'curation',sha:folder,type:'tree',mode:'040000'}]}}
 }
 const client=new api.GitHub800('synthetic-credential',request)
 const daily=await client.readCuration900(root,'daily',progress)
 assert.equal(daily.schema,'phantasmagoria/curation/1')
}
async function run(){
 const ok={},corrupt={},malformed={}
 await readSnapshot(initial,ok)
 assert.deepEqual(ok.observations.held,held)
 await readSnapshot(initial,corrupt,true)
 assert.equal(corrupt.retryPrices9819,true)
 assert.equal(corrupt.observations,undefined)
 await readSnapshot({...initial,heldOffers:{malformed:true}},malformed)
 assert.equal(malformed.observations.held,null)
 assert.equal(lookup(malformed.observations).price,9400)
 const env=vault({curation900:true})
 let sync=await env.start(),received=0
 const file=sync.path('precos9819')
 const manual=sync.path('referencias968'),budget=JSON.stringify({blob:sha('e'),document:{
  schema:'phantasmagoria/manual-price-references/1',currency:'BRL',unit:'centavos',
  researchDate:'2025-01-15',profiles:{me:{rows:[{id:'first',price:8500,kind:'estimate'}]}}
 }})
 env.storage.set(manual,budget)
 function refresh(tree,raw,fail=false){
  return sync.refreshCuration900({async readCuration900(treeId,kind,progress){
   received++
   assert.equal(kind,'daily')
   assert.equal(treeId,tree)
   if(fail)progress.retryPrices9819=true
   else if(raw)progress.observations=api.priceSource9819(raw,tree)
   return null
  }},tree)
 }
 await refresh(sha('a'),initial)
 assert.equal(received,1)
 const stored=env.storage.get(file)
 assert.ok(stored&&!stored.includes('privado'))
 sync=await env.start()
 const restored=sync.observations957
 assert.deepEqual(restored.held,held)
 assert.equal(lookup(restored).price,9400)
 assert.equal(lookup(restored,'partner').price,9800)
 assert.equal(lookup(restored,'me',{...book,asin:'B112345678'}),null)
 assert.equal(api.regularPrice957(restored.index,'me','second',{format:'Jogo',steamAppId:'367520'}).price,3490)
 const previous={generatedAt:held.generatedAt,sourceRevision:held.sourceRevision}
 sync.curation900=previous
 await refresh(sha('b'),null,true)
 assert.equal(sync.curation900,previous)
 assert.equal(sync.curationError900,true)
 assert.notEqual(sync.curationTree900,sha('b'))
 assert.equal(sync.observations957,restored)
 assert.equal(env.storage.get(file),stored)
 await refresh(sha('b'),{defaultChecks:{me:{first:[{url,status:'unavailable',checkedAt:when(3)}]}},heldOffers:{bad:true}})
 assert.equal(received,3)
 sync=await env.start()
 assert.equal(lookup(sync.observations957),null)
 assert.equal(lookup(sync.observations957,'partner').price,9800)
 assert.equal(sync.observations957.held,null)
 await refresh(sha('c'),initial)
 assert.equal(lookup(sync.observations957),null)
 await refresh(sha('d'),{adaptive:{items:{['asin:'+asin]:{lastUrl:url,lastCheckedAt:when(4),lastAvailable:false}}}})
 sync=await env.start()
 assert.equal(lookup(sync.observations957,'partner'),null)
 assert.equal(api.observedPrice960(sync.observations957.index,'me','first',book).available,false)
 const item={f:{path:'Obras/Exemplo.md'},m:{...book,wishlist:true}}
 env.core.settings.syncIds800={[item.f.path]:'first'}
 assert.equal(env.storage.get(manual),budget)
 assert.equal(api.manualWorkPrice968(env.core,{full:new Set()},item).price,8500)
 assert.equal(api.manualWorkPrice968(env.core,{full:new Set([item.f.path])},item),null)
 const write=sync.ad.write,before=env.storage.get(file)
 let failed=false
 sync.ad.write=async(p,s)=>{
  if(p===file){failed=true;throw Error('Sem espaço')}
  return write(p,s)
 }
 await refresh(sha('e'),{defaultChecks:{me:{first:[available(9000,5)]}}})
 assert.ok(failed)
 assert.equal(lookup(sync.observations957).price,9000)
 assert.equal(env.storage.get(file),before)
 assert.equal(env.storage.get(manual),budget)
 sync.ad.write=write
 const bad=JSON.parse(stored)
 bad.held={schema:'inválido'}
 assert.equal(lookup(api.restorePrices9819(JSON.stringify(bad))).price,9400)
 assert.equal(api.restorePrices9819(JSON.stringify(bad)).held,null)
 bad.rows[0][2]='url:https://invalid.example/'
 assert.equal(api.restorePrices9819(JSON.stringify(bad)),null)
 assert.equal(api.restorePrices9819('{"v":1'),null)
 const many=Object.fromEntries(Array.from({length:11000},(_,i)=>['w'+i,[available(100+i,i)]]))
 const compact=api.compactPrices9819(api.priceSource9819({defaultChecks:{me:many}},sha('a')))
 assert.ok(Buffer.byteLength(compact)<=512*1024)
 const partial=api.restorePrices9819(compact)
 assert.equal(partial.blob,null)
 assert.equal(partial.index.checks.me.get('w10999').price,11099)
 assert.equal(api.restorePrices9819(' '.repeat(512*1024+1)),null)
 console.log('OK · histórico de preços, perfis, retenção, falha parcial e limite local')
}
run().catch(e=>{console.error(e);process.exitCode=1})

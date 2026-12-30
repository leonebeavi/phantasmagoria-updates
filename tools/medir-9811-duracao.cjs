'use strict'
// node tools/medir-9811-duracao.cjs core/main.js
// Valores públicos conferidos em 30/12/2026. P31, P345 e P2047 em registros
// reduzidos. O teste parte de identidades conhecidas, sem consultar a rede.
// A duração do festival/distribuidor pode ser de outra montagem. Uma diferença
// exige revisão e não prova por si só que a fonte esteja incorreta.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const sample=require('./amostra-9811-duracao.json')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {mock9811(q,e){request552=q;items22=e},candidate988,lookup988,metadataResult988,proposals988,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const claim=value=>({rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}})
function mock({qid,title,p31,imdb,minutes}){
 const queries=[]
 api.mock9811(async req=>{
  const url=new URL(req.url)
  assert.equal(url.origin+url.pathname,'https://query.wikidata.org/sparql')
  const query=url.searchParams.get('query')
  assert.match(query,/wdt:P345/)
  assert(query.includes(JSON.stringify(imdb)))
  assert(!query.includes(title))
  queries.push('P345')
  return {text:JSON.stringify({results:{bindings:[{item:{value:'http://www.wikidata.org/entity/'+qid,type:'uri'}}]}})}
 },async ids=>{
  assert.deepEqual(ids,[qid])
  queries.push(qid)
  return {[qid]:{id:qid,type:'item',labels:{en:{value:title}},claims:{
   P31:[claim({id:p31})],P345:[claim(imdb)],
   P2047:[].concat(minutes).map(v=>claim({amount:'+'+v,unit:'http://www.wikidata.org/entity/Q7727'}))
  }}}
 })
 return queries
}
async function measure(row){
 const {title,year,qid,imdb}=row
 assert.match(imdb,/^tt\d{7,10}$/)
 assert.match(qid,/^Q\d+$/)
 assert.equal(row.source,'https://www.wikidata.org/wiki/'+qid+'#P2047')
 assert.match(row.reference,/^https:\/\/(?:www\.festival-cannes\.com|store\.gkids\.com)\//)
 assert([].concat(row.minutes,row.expected).every(v=>Number.isInteger(v)&&v>0))
 const queries=mock(row)
 const m={type:'work',title,format:'Filme',originalRelease:String(year),imdb22:imdb}
 const job=api.candidate988(m)
 assert.equal(job?.source.property,'P345')
 const found=await api.lookup988(job,()=>true)
 assert.deepEqual(queries,['P345',qid])
 assert.equal(found.qid,qid)
 const entry=api.metadataResult988(job,found,Date.now())
 const plans=api.proposals988(api.writeDoc(m,''),m,{jobs:{[job.id]:entry}})
 const plan=plans.find(x=>x.key==='durationMinutes')
 assert(!plan?.meta988.verified9810,'Duração não pode sair da revisão')
 assert.equal(m.durationMinutes,undefined)
 if(Array.isArray(row.minutes)){
  assert(new Set(row.minutes).size>1)
  assert.equal(plan,undefined,'Valores distintos devem bloquear a proposta')
  return 'ambiguos'
 }
 assert.equal(plan?.meta988.value,row.minutes,title)
 return plan.meta988.value===row.expected?'coincidentes':'divergentes'
}
;(async()=>{
 for(const key of ['qid','imdb'])assert.equal(new Set(sample.map(r=>r[key])).size,sample.length)
 const counts={coincidentes:0,divergentes:0,ambiguos:0}
 for(const row of sample)counts[await measure(row)]++
 const proposed=counts.coincidentes+counts.divergentes
 console.log('Duração · '+sample.length+' filmes · '+proposed+' propostas · '+counts.coincidentes+' coincidentes · '+counts.divergentes+' divergentes · '+counts.ambiguos+' com mais de uma duração e sem proposta')
 assert.deepEqual(counts,{coincidentes:6,divergentes:5,ambiguos:1})
})().catch(e=>{console.error(e);process.exitCode=1})

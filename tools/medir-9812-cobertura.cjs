'use strict'
// node tools/medir-9812-cobertura.cjs core/main.js
// Dados públicos de 30/12/2026. Exercita o núcleo sem acessar a rede ou o acervo.
// As identidades são conhecidas. Meça a estreia da temporada separadamente
// da data do primeiro episódio. Não extrapole os resultados para o acervo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {seasons,organizations}=require('./amostra-9812-cobertura.json')
const {shows,companies}=require('./amostra-9817-datas.json')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {lookup987,changes540,mock9812(web,wd){fetchCoverURL=web;items22=wd},Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const results={},pending=[]
function measure(key,id,proposal,reference){
 const row=results[key]??={campos:0,propostas:0,coincidentes:0,parciais:0,divergentes:0,ausentes:0}
 row.campos++
 if(proposal)row.propostas++
 const result=!proposal?'ausentes':proposal===reference?'coincidentes':
  proposal.startsWith(reference+'-')||reference.startsWith(proposal+'-')?'parciais':'divergentes'
 row[result]++
 if(result!=='coincidentes')pending.push({key,id,result})
}
function checkSources(a){
 assert(a.source.startsWith('https://')&&a.reference.startsWith('https://'))
 assert.notEqual(new URL(a.source).hostname,new URL(a.reference).hostname)
}
function itemClaim(value){
 return {rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}}
}
function stamp(iso){
 assert.match(iso,/^\d{4}(?:-\d\d(?:-\d\d)?)?$/)
 const parts=iso.split('-')
 const time='+'+parts.concat(Array(3-parts.length).fill('00')).join('-')+'T00:00:00Z'
 return itemClaim({time,precision:8+parts.length,before:0,after:0,timezone:0,
  calendarmodel:'http://www.wikidata.org/entity/Q1985727'})
}
const reject=()=>{throw Error('Consulta fora da amostra')}
async function company(o){
 checkSources(o)
 assert.equal(o.source,'https://www.wikidata.org/wiki/'+o.qid)
 // P31 Q210167 identifica um desenvolvedor de jogos. Não se simula a
 // descoberta de pessoas ou associações de crédito por título.
 const claims={P31:[itemClaim({id:'Q210167'})],P571:[stamp(o.born)]}
 if(o.nameEvent){
  const {date,text,language}=o.nameEvent
  const label={snaktype:'value',datavalue:{type:'monolingualtext',value:{text,language}}}
  claims.P571.push({...stamp(date),qualifiers:{P5168:[label]}})
 }
 if(o.died)claims.P576=[stamp(o.died)]
 api.mock9812(reject,async(ids,props)=>{
  assert.deepEqual(ids,[o.qid]);assert.equal(props,'claims')
  return {[o.qid]:{id:o.qid,claims}}
 })
 const m=Object.freeze({type:'ph-author',title:o.name,personId202:o.qid,organization:true})
 const item=await api.lookup987({kind:'author',m},()=>true)
 const changes=api.changes540(m,item)
 for(const [field,date] of Object.entries(o.expected)){
  measure(field==='born'?'Fundação':'Encerramento',o.qid,changes.find(c=>c.k===field)?.d,date)
 }
}
async function premiere(s){
 checkSources(s)
 const m=Object.freeze({type:'work',title:s.title,format:'Série',tv174:s.id,season:s.season,
  seasons:{[s.season]:s.episode},knownEpisodes320:{[s.season]:s.episode}})
 const base='https://api.tvmaze.com/shows/'+s.id
 const calls=new Set()
 api.mock9812(async url=>{
  calls.add(url)
  if(url===base)return {id:s.id,name:s.title}
  if(url===base+'/episodes')return [{type:'regular',season:s.season,number:s.episode,airdate:s.airdate}]
  if(url===base+'/seasons')return [{number:s.season}]
  return reject()
 },reject)
 const item=await api.lookup987({kind:'tv',m},()=>true)
 assert.deepEqual(calls,new Set([base,base+'/seasons',base+'/episodes']))
 const proposal=item.changes.find(x=>x.s===s.season&&x.e===s.episode)
 measure('Primeiro episódio',s.id,proposal?.d,s.expected)
 assert(!item.changes.some(x=>x.s&&x.e===0))
}
async function seasonDates(show){
 checkSources(show)
 const {id,title,seasons:rows}=show,base='https://api.tvmaze.com/shows/'+id
 assert.equal(show.source,base+'/seasons')
 const counts=Object.fromEntries(rows.map(x=>[x.number,x.episodeOrder]))
 assert.equal(Object.keys(counts).length,rows.length)
 const m=Object.freeze({type:'work',format:'Série',title,tv174:id,season:rows.length,seasons:counts})
 api.mock9812(async url=>{
  if(url===base)return {id,name:title}
  if(url===base+'/episodes')return []
  if(url===show.source)return rows.map(({number,episodeOrder,premiereDate})=>({number,episodeOrder,premiereDate}))
  return reject()
 },reject)
 const item=await api.lookup987({kind:'tv',m},()=>true)
 assert(item.changes.every(c=>c.s&&c.e===0))
 for(const {number,expected} of rows){
  const match=item.changes.filter(c=>c.s===number)
  assert(match.length<=1)
  measure('Estreia da temporada',id+'/T'+number,match[0]?.d,expected)
 }
}
;(async()=>{
 const studios=[...organizations,...companies]
 assert.equal(new Set(studios.map(o=>o.qid)).size,studios.length)
 assert.equal(new Set(shows.map(s=>s.id)).size,shows.length)
 assert.equal(new Set(seasons.map(s=>s.id)).size,seasons.length)
 for(const s of seasons)await premiere(s)
 for(const show of shows)await seasonDates(show)
 for(const o of studios)await company(o)
 console.table(results)
 if(pending.length)console.table(pending)
 // Os casos de divergência ou de precisão insuficiente ficam visíveis
 // e não contam como validação de uma data exata para uso automático.
 const frozen={'Primeiro episódio':[7,7,7,0,0,0],'Estreia da temporada':[23,23,22,0,1,0],
  Fundação:[8,8,5,2,1,0],Encerramento:[2,2,2,0,0,0]}
 for(const [k,v] of Object.entries(frozen))assert.deepEqual(Object.values(results[k]),v,k)
 for(const row of Object.values(results)){
  assert.equal(row.campos,row.propostas+row.ausentes)
  assert.equal(row.propostas,row.coincidentes+row.parciais+row.divergentes)
 }
})().catch(e=>{console.error(e);process.exitCode=1})

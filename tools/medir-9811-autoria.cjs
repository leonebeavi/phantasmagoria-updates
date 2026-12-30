'use strict'
// node tools/medir-9811-autoria.cjs core/main.js
// Recorte público de 30/12/2026, com QIDs conhecidos, sem consultas ou cofre.
// A amostra intencional de pessoas falecidas com biografias publicadas mede
// a conferência das datas, sem avaliar homônimos nem descoberta de identidade.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const people=require('./amostra-9811-autoria.json'),host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {record540,changes540,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const day='2026-12-30',at=Date.parse(day+'T12:00:00Z')
const claim=value=>({rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}})
function stamp(iso){
 assert.match(iso,/^\d{4}(?:-\d\d-\d\d)?$/)
 const year=iso.length===4
 return claim({time:'+'+iso+(year?'-00-00':'')+'T00:00:00Z',precision:year?9:11,
  before:0,after:0,timezone:0,calendarmodel:'http://www.wikidata.org/entity/Q1985727'})
}
function entity(p){
 const death=stamp(p.died)
 if(p.deathPreferredReason){
  death.rank='preferred'
  death.qualifiers={P7452:[claim({id:p.deathPreferredReason}).mainsnak]}
 }
 return {type:'item',id:p.qid,claims:{
  P31:[claim({id:'Q5'})],P569:[stamp(p.born)],P570:[death,...(p.deathAlso?[stamp(p.deathAlso)]:[])]
 }}
}
const results={born:{propostas:0,confirmadas:0,retidas:0},died:{propostas:0,confirmadas:0,retidas:0}}
assert.equal(new Set(people.map(p=>p.qid)).size,people.length)
for(const p of people){
 assert.match(p.qid,/^Q[1-9]\d*$/)
 assert.equal(p.source,'https://www.wikidata.org/wiki/'+p.qid)
 assert.match(p.reference,/^https:\/\//)
 assert(!new URL(p.reference).hostname.endsWith('wikidata.org'))
 const m=Object.freeze({type:'ph-author',personId202:p.qid,title:p.name})
 const item=api.record540(entity(p),p.qid,at,day)
 const changes=api.changes540(m,item,at)
 assert.equal(item.id,p.qid)
 for(const field of Object.keys(results)){
  const proposal=changes.find(c=>c.k===field),row=results[field]
  if(!proposal){
   row.retidas++
   // Um valor preferido com qualificador fica de fora, mesmo com dia explícito.
   assert(field==='died'&&p.deathPreferredReason,p.name)
   continue
  }
  assert(!proposal.manual)
  row.propostas++
  if(proposal.d===p.expected[field])row.confirmadas++
 }
 assert(!api.changes540({...m,birthUnknown:true},item,at).some(c=>c.k==='born'))
}
console.table(results)
assert.deepEqual(results,{born:{propostas:10,confirmadas:10,retidas:0},died:{propostas:9,confirmadas:9,retidas:1}})

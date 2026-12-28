'use strict'
// Teste sem rede, com IDs e edições sintéticos.
const assert=require('node:assert/strict')
const {makePlan,apply,verifySnapshot,queuePath}=require('./curadoria-910.cjs')
const {inspect}=require('./rodada-910.cjs')
const revision='1'.repeat(40), now='2026-12-28T13:00:00Z', next='2026-12-28T13:20:00Z', later='2026-12-28T21:00:00Z'
const a={id:'wA',identity:'a',profile:'me',defaults:[],priority:10}
const b={...a,id:'wB',identity:'b'}
const c={...a,id:'wC',identity:'c',profile:'partner'}
const items=[a,b,c]
const empty=eligible=>({eligible,checked:0,complete:false,rows:[]})
const doc={schema:'phantasmagoria/rarity/1',generatedAt:now,sourceRevision:revision,profiles:{me:empty(2),partner:empty(1)}}
const meta={schema:'phantasmagoria-audit-checkpoint/1',type:'checkpoint',publishedRarityCommit:revision,verified:{me:0,partner:0},eligible:{me:2,partner:1},rare:{me:0,partner:0}}
const legacy=[meta,...items.map(({id,profile})=>({profile,id,status:'unverified'}))].map(x=>JSON.stringify(x)).join('\n')
const obs={schema:'phantasmagoria/curation-observations/1',coverage:{me:{},partner:{}},rows:[],notified:[]}
const base=({id,identity,profile},status,checkedAt=now)=>({id,identity,profile,status,checkedAt})
const end=(item,outcome='noMatch')=>({...base(item,'notFound',next),closed:true,outcome})
const files={}
for(const kind of ['daily','rarity']){
  const daily=kind==='daily'
  const published=daily?{...doc,schema:'phantasmagoria/curation/1'}:doc
  const input={revision,now,kind,published,items,...(daily?{obs}:{legacy})}
  const p=makePlan(input)
  const url='https://www.amazon.com.br/dp/B000000001', offer={url,price:1000,condition:'used',store:'Amazon',checkedAt:now}
  const verified=daily?{...base(a,'verified'),termsMatched:true,defaultChecks:[],observations:[{...offer,available:true}],
    evidence:[{url,signal:'available',exact:true,sellerVerified:true,goodCondition:true}],
    row:{id:a.id,offers:[offer],reason:'used',opportunity:60,exceptional:false}}
  :{...base(a,'verified'),verdict:'common',evidence:[{url,signal:'normal',exact:true,sellerVerified:true,retailStock:true}]}
  const first=apply(p,[verified,base(b,'notFound'),base(c,'blocked')])
  const output='curation/'+kind+'.json',aux='curation/observations.json'
  const continueAt={...input,state:first[queuePath(kind)],published:first[output],obs:first[aux],now:next}
  const q=makePlan(continueAt)
  assert.deepEqual(makePlan({...continueAt,now:later}).ready.map(t=>t.id).sort(),['wB','wC'])
  assert.throws(()=>apply(q,[{...end(b),status:'blocked'}]))
  assert.throws(()=>apply(q,[{...end(b),verdict:'common'}]))
  assert.throws(()=>apply(q,[{...end(b),observations:[]}]))
  assert.throws(()=>apply(q,[end(b,'accessError')]))
  for(const outcome of ['noMatch','noReliableOffer','notReleased','insufficientEvidence','conflictingEvidence','unavailable']){
    const partial=apply(q,[end(b,outcome)])
    assert.equal(partial[output].profiles.me.complete,true)
    assert.equal(partial[output].profiles.partner.complete,false)
  }
  const final=apply(q,[end(b,'noMatch'),end(c,daily?'noReliableOffer':'insufficientEvidence')])
  const state=final[queuePath(kind)],current=final[output],history=final[aux]
  verifySnapshot(state,current,history)
  assert.equal(current.profiles.me.checked,2)
  assert.equal(state.profiles.me.verified,1)
  assert.equal(state.profiles.me.closed,1)
  assert.equal(state.profiles.partner.verified,0)
  assert.equal(state.profiles.partner.closed,1)
  assert.equal(current.profiles.partner.complete,true)
  assert.equal(current.profiles.partner.rows.length,0)
  assert.deepEqual(current.profiles.me.rows,first[output].profiles.me.rows)
  assert.equal(state.entries['me/wB'].retryAt,undefined)
  assert.equal(state.entries['me/wB'].result,undefined)
  if(daily){
    assert.deepEqual(history.rows,first[aux].rows)
    assert.deepEqual(history.coverage,first[aux].coverage)
    assert.deepEqual(history.attempts.profiles.me.verified,[a.id])
    assert.deepEqual(history.attempts.profiles.me.notFound,[b.id])
    assert.deepEqual(history.attempts.profiles.partner.verified,[])
  }
  const resume={...input,state,published:current,obs:history,now:later}
  assert.deepEqual(makePlan(resume).ready,[])
  assert.throws(()=>apply(makePlan(resume),[{...end(b),checkedAt:later}]))
  assert.deepEqual(makePlan({...resume,items:[a,{...b,identity:'outra'},c]}).ready.map(x=>x.id),['wB'])
  assert.equal(makePlan({...resume,now:daily?'2026-12-29T03:00:00Z':'2027-01-01T03:00:00Z'}).ready.length,3)
  const bad=structuredClone(state)
  bad.entries['me/wB'].retryAt=next
  assert.throws(()=>verifySnapshot(bad,current,history))
  Object.assign(files,final)
}
assert(inspect(path=>files[path],later).every(job=>job.action==='conferir-catalogo'))
console.log('OK · conclusão por ciclo, migração, segurança de evidências, agendamento e preservação das ofertas')

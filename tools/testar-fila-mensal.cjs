'use strict'
const assert=require('node:assert/strict')
const {currentRare,makePlan,apply,verifySnapshot}=require('./curadoria-910.cjs')

const revision='1'.repeat(40), kind='rarity', qp='curation/queue-rarity.json', rp='curation/rarity.json'
const dec='2026-12-01T10:00:00Z', later='2026-12-24T10:00:00Z', jan='2027-01-01T07:00:00Z'
const expires='2027-01-15T10:00:00Z', prior='2027-01-15T09:59:59.999Z'
const first={profile:'me',id:'vol8',identity:'vol8-me',seriesKey:'serie',seriesPriority:0,identifiers:{volume:8},priority:0}
const second={...first,id:'vol1',identity:'vol1-me',seriesPriority:2,identifiers:{volume:1},priority:200}
const unresolved={...first,id:'vol3',identity:'vol3-me',identifiers:{volume:3}}
const regular={...first,id:'vol2',identity:'vol2-me',identifiers:{volume:2},priority:500,seriesPriority:3}
const partner={...first,profile:'partner',identity:'vol8-partner'}
const added={...first,id:'vol5',identity:'vol5-me',identifiers:{volume:5}}
const items=[first,second,unresolved,regular,partner]
const counts={me:4,partner:1},zero={me:0,partner:0}
const empty=eligible=>({eligible,checked:0,complete:false,rows:[]})
const meta={type:'checkpoint',schema:'phantasmagoria-audit-checkpoint/1',publishedRarityCommit:revision,
  eligible:counts,verified:zero,rare:zero}
const legacy=[meta,...items.map(({id,profile})=>({id,profile,status:'unverified'}))].map(x=>JSON.stringify(x)).join('\n')
const blank={schema:'phantasmagoria/rarity/1',generatedAt:dec,sourceRevision:revision,
  profiles:{me:empty(4),partner:empty(1)}}
const base=({id,profile,identity},checkedAt,status='verified')=>({id,profile,identity,checkedAt,status})
const evidence=(i,signal)=>({url:'https://panini.com.br/edicao-'+i.id,exact:true,official:true,signal})
const out=(i,at)=>({...base(i,at),verdict:'rare',evidence:[evidence(i,'outOfPrint')],
  row:{id:i.id,sources:[evidence(i).url],reason:'outOfPrint',checkedAt:at}})
const common=(i,at)=>({...base(i,at),verdict:'common',evidence:[evidence(i,'normal')]})
const closed=(i,at)=>({...base(i,at,'notFound'),closed:true,outcome:'insufficientEvidence'})
function record(plan,decisions,refresh=false){
  const files=apply(plan,decisions,refresh)
  const state=files[qp],published=files[rp]||plan.published
  verifySnapshot(state,published)
  return {kind,revision,items,state,published}
}
assert(currentRare({checkedAt:dec},prior))
assert(!currentRare({checkedAt:dec},expires))
assert(!currentRare({checkedAt:jan},Date.parse(dec)))
assert(!currentRare({checkedAt:'2026-12-32T07:00:00Z'},jan))
assert(!currentRare({checkedAt:'2027-02-29T10:30:00Z'},'2027-03-05T10:30:00Z'))

const start=makePlan({kind,revision,items,now:dec,legacy,published:blank})
const one=record(start,[out(first,dec),common(regular,dec)])
const old=record(makePlan({...one,now:later}),[out(second,later),closed(unresolved,later),common(partner,later)])
assert.deepEqual(makePlan({...old,now:'2027-01-01T02:59:59Z'}).ready,[])
const pending=makePlan({...old,now:jan,items:[...items,added]})
assert.deepEqual(pending.ready.slice(0,2),[first,second])
assert.deepEqual(new Set(pending.ready.slice(2,4)),new Set([unresolved,added]))
assert.deepEqual(new Set(pending.ready),new Set([...items,added]))
assert.throws(()=>apply(pending,[],true),/incompleta/)

const partial=record(pending,[closed(first,jan),common(second,jan),base(unresolved,jan,'blocked')])
assert.deepEqual(partial.published.profiles.me.rows,[out(first,dec).row])
assert.equal(partial.state.profiles.me.checked,2)
assert.equal(partial.state.profiles.me.closed,1)
assert.equal(partial.state.profiles.me.blocked,1)
assert.equal(partial.state.profiles.me.remaining,3)
const retry=makePlan({...partial,items:[...items,added],now:'2027-01-01T08:00:00Z'})
assert.equal(retry.ready.at(-1),unresolved)
assert(!retry.ready.includes(first))
assert(retry.ready.includes(partner))
const final=record(retry,retry.ready.map(i=>common(i,'2027-01-01T08:00:00Z')))
const full=now=>makePlan({...final,items:[...items,added],now})
assert(full(prior).queue.profiles.me.complete)
assert.throws(()=>apply(full(prior),[],true),/Nenhuma mudança/)
const aged=record(full(expires),[],true)
assert.deepEqual(aged.published.profiles.me.rows,[])
assert.equal(aged.published.generatedAt,final.published.generatedAt)
assert.equal(aged.state.profiles.me.closed,1)
assert.throws(()=>apply(makePlan({...aged,now:expires,items:[...items,added]}),[],true),/Nenhuma mudança/)

// Outra edição ou remoção da wishlist elimina o selo mesmo sem um novo veredito.
const replacement={...first,identity:'nova-edicao'}
const changed=makePlan({...old,now:jan,items:[replacement,partner]})
assert.deepEqual(record(changed,[closed(replacement,jan)]).published.profiles.me.rows,[])
const bought=makePlan({...old,now:later,items:[partner]})
assert.deepEqual(record(bought,[],true).published.profiles.me.rows,[])
const failed=apply(pending,[base(first,jan,'blocked')])
assert(!failed[rp])
verifySnapshot(failed[qp],old.published)
console.log('OK · Ciclo mensal, prioridades, perfis, retomada, edição e vencimento individual')

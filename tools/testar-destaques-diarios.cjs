'use strict'
const assert = require('node:assert/strict')
const { makePlan, apply, verifySnapshot } = require('./curadoria-910.cjs')
const { inspect } = require('./rodada-910.cjs')
const { summarize } = require('./resumo-curadoria.cjs')
const { build } = require('./links-wishlist.cjs')

const revision = 'a'.repeat(40)
const first = '2026-12-29T11:05:00.000Z'
const second = '2026-12-30T11:00:00.000Z'
const third = '2026-12-31T11:00:00.000Z'
const end = '2026-12-31T12:00:00.000Z'
const game = (profile, app) => ({
  id: 'game' + app, profile, identity: profile + app, media: 'Jogo',
  identifiers: { steamAppId: app }, defaults: ['https://store.steampowered.com/app/' + app + '/'], priority: 10
})
const a = game('me', 123), b = game('partner', 123), c = game('me', 456)
const empty = () => ({ eligible: 0, checked: 0, complete: true, rows: [] })
const blank = schema => ({schema:'phantasmagoria/'+schema+'/1', generatedAt:first, sourceRevision:revision,
  profiles:{ me:empty(), partner:empty() }})
const daily = {kind:'daily', revision, now:first, published:blank('curation'),
  obs:{schema:'phantasmagoria/curation-observations/1', rows:[], coverage:{me:{},partner:{}},
    notified:[], defaultChecks:{me:{},partner:{}}}}
function decision({id, profile, identity, defaults}, checkedAt, steamEndsAt) {
  const url = defaults[0], store = 'Steam', price = 1499, condition = 'new'
  const listing = {url, price, condition, checkedAt}
  const evidence = {url, signal:'available', exact:true, official:true, standardPrice:2999}
  if (steamEndsAt) Object.assign(evidence,{steamEndConfirmed:true, steamEndsAt})
  return {id,profile,identity,checkedAt,status:'verified',termsMatched:true,evidence:[evidence],
    defaultChecks:[{...listing,status:'available'}], observations:[{...listing,store,available:true}],
    row:{id,reason:'deal',opportunity:70,exceptional:false,
      offers:[{...listing,store,referenceKind:'verifiedComparison',referencePrice:2999}]}}
}
function next(plan, decisions, now, items, refresh = false) {
  const files = apply(plan,decisions,refresh)
  const state = files['curation/queue-daily.json'], published = files['curation/daily.json'] || plan.published
  const obs = files['curation/observations.json'] || plan.obs
  verifySnapshot(state,published,obs)
  return {...daily,state,published,obs,items,now}
}
const initial = makePlan({...daily,items:[a,b,c]})
const day2 = next(initial,[decision(a,first,end),decision(b,first),decision(c,first)],second,[a,b,c])
const plan = makePlan(day2)
assert.deepEqual(plan.ready.map(t=>t.profile+'/'+t.id).sort(),['me/game456','partner/game123'])
assert.throws(()=>apply(plan,[decision(a,second,end)]),/Já concluído/)
const retry = next(plan,[decision(b,second)],second,[a,b,c])
assert.deepEqual(retry.published.profiles.me.rows,day2.published.profiles.me.rows.slice(0,1))
assert.equal(retry.state.profiles.me.retainedSteam,1)
assert.equal(retry.state.profiles.me.checked,1)
assert.equal(retry.state.entries['me/game123'].at,first)
assert.equal(retry.obs.rows.length,4)
assert.deepEqual(retry.obs.attempts.profiles.me.verified,[])
assert.deepEqual(retry.obs.attempts.profiles.me.attempted,[])
assert.equal(retry.obs.coverage.me.game123,first.slice(0,10))
assert.deepEqual(makePlan(retry).ready,[c])
const newcomer = {...game('me',888),priority:500}
assert.deepEqual(makePlan({...retry,items:[newcomer,a,c]}).ready,[c,newcomer])
const revised = decision(a,second)
delete revised.row
const withdrawn = next(plan,[revised],second,[a,b,c])
assert.equal(withdrawn.published.profiles.me.rows.length,0)
assert.equal(withdrawn.state.entries['me/game123'].validUntil,undefined)
assert.deepEqual(makePlan({...retry,items:[{...a,identity:'different'}]}).ready.map(t=>t.id),[a.id])
assert.deepEqual(makePlan({...retry,items:[{...a,defaults:['https://store.steampowered.com/app/100/']}]}).ready.map(t=>t.id),[a.id])
assert.deepEqual(makePlan({...retry,items:[]}).queue.entries,{})
const single = next(makePlan({...daily,items:[a]}),[decision(a,first,end)],second,[a])
const carry = next(makePlan(single),[],third,[a],true)
assert.equal(carry.published.generatedAt,second)
assert.deepEqual(carry.published.profiles.me.rows,single.published.profiles.me.rows)
const last = next(makePlan(carry),[],end,[a],true)
assert.equal(last.obs.rows.length,1)
assert.equal(last.state.entries['me/game123'].at,first)
assert.deepEqual(makePlan({...last,now:'2026-12-31T11:59:59.999Z'}).ready,[])
assert.deepEqual(makePlan(last).ready,[a])
const again = next(makePlan(last),[decision(a,end)],end,[a])
assert.equal(again.state.entries['me/game123'].validUntil,undefined)
assert.equal(again.state.profiles.me.retainedSteam,undefined)
assert.equal(again.published.profiles.me.rows[0].offers[0].validUntil,undefined)
const blocked = next(makePlan(last),[{id:a.id,profile:a.profile,identity:a.identity,status:'blocked',checkedAt:end}],end,[a])
assert.equal(blocked.state.profiles.me.checked,0)
assert.equal(blocked.state.profiles.me.blocked,1)

const previous = {schema:'phantasmagoria/links/1',generatedAt:first,profiles:{me:{[a.id]:a.defaults},partner:{}}}
const options = {previous,previousQueue:single.state,previousDaily:single.published}
assert.deepEqual(build([a],[],carry.published,second,options).profiles,previous.profiles)
assert.throws(()=>build([a],[],carry.published,second,{}))
assert.throws(()=>build([a],[],carry.published,end,options))
assert.throws(()=>build([{...a,identity:'other'}],[],carry.published,second,options))
assert.throws(()=>build([a],[{...a,status:'blocked'}],carry.published,second,options))
const forged = structuredClone(carry.published)
forged.profiles.me.rows[0].offers[0].price++
assert.throws(()=>build([a],[],forged,second,options))
const rare = blank('rarity')
const zero = {me:0,partner:0}
const legacy = JSON.stringify({type:'checkpoint',schema:'phantasmagoria-audit-checkpoint/1',
  publishedRarityCommit:revision,eligible:zero,verified:zero,rare:zero})
const rq = makePlan({kind:'rarity',revision,items:[],published:rare,now:first,legacy}).queue
const docs = {'queue-daily':last.state,daily:last.published,observations:last.obs,'queue-rarity':rq,rarity:rare,links:previous}
const action = now => inspect(f=>docs[f.slice(9,-5)],now).find(j=>j.kind==='daily').action
assert.equal(action(third),'conferir-catalogo')
assert.equal(action(end),'pesquisar')
assert.match(summarize(name=>docs[name]),/Steam vigente sem nova consulta · me 1/)
console.log('OK · Destaques, ciclos, prazo, perfis, retomada, publicação, links e contagem')

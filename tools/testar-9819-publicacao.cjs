'use strict'
// node tools/testar-9819-publicacao.cjs · Somente dados sintéticos, sem rede ou gravação.
const assert = require('node:assert/strict')
const {dailyFingerprint, cycle, verifySnapshot} = require('./curadoria-910.cjs')
const {carryForward, assertContinuity, buildPublications} = require('./curadoria/publish.cjs')
const {emptyState} = require('./curadoria/history.cjs')
const {loadCore} = require('./auditar-sync.cjs')
const api = loadCore()
const checkedAt = '2026-12-26T02:59:00.000Z' // 23h59 em São Paulo
const hour = 3600000, after = ms => new Date(Date.parse(checkedAt)+ms).toISOString()
const revision = 'b'.repeat(40), url = 'https://www.amazon.com.br/dp/B000000123'
const offer = {store:'Amazon', url, price:2200, condition:'new', checkedAt}
const row = {id:'A', reason:'lowPrice', opportunity:35, exceptional:false, offers:[offer]}
const price = {status:'available', url, checkedAt, price:offer.price, condition:'new'}
const item = {profile:'me', id:'A', profileId:'me/A', commerceKey:'book', inDaily:true,
  media:'Livro', defaults:[url], identity:'sintético'}
const fp = dailyFingerprint(item)

function fixture(ms=120000){
  return structuredClone({
    nowIso:after(ms), revision, state:emptyState(),
    prevDaily:{schema:'phantasmagoria/curation/1', generatedAt:checkedAt, sourceRevision:'a'.repeat(40),
      profiles:{me:{rows:[row], eligible:1, checked:1, complete:true},
        partner:{rows:[], eligible:0, checked:0, complete:true}}},
    prevQueueDaily:{entries:{'me/A':{status:'verified', at:checkedAt, fp}}},
    prevObs:{schema:'phantasmagoria/curation-observations/1',
      defaultChecks:{me:{A:[price]}, partner:{}}},
    dailyItems:[item], dailyEntries:{'me/A':{status:'pending', last:checkedAt, fp}},
    dailyRows:{me:new Map(), partner:new Map()}, newFreshResults:new Map(),
    plan:{allItems:[item], groups:[{commerceKey:item.commerceKey, members:[item]}]},
    freshAmazon:new Map(), freshSteam:new Map(), freshPublishers:new Map(),
    previousOosDaysByKey:new Map()
  })
}

function publish(opts){
  const {files} = buildPublications(opts)
  const prevDaily = files['curation/daily.json']
  const prevObs = files['curation/observations.json']
  const prevQueueDaily = files['curation/queue-daily.json']
  verifySnapshot(prevQueueDaily, prevDaily, prevObs)
  return {prevDaily, prevObs, prevQueueDaily, links:files['curation/links.json'].profiles}
}
const next = publish(fixture())
assert.notEqual(cycle('daily',checkedAt), next.prevQueueDaily.cycle)
assert.equal(next.prevQueueDaily.entries['me/A'].status, 'pending')
assert.deepEqual(next.prevDaily.profiles.me, {eligible:1, checked:0, complete:false, rows:[]})
const expected = carryForward(fixture())
assert.deepEqual(next.prevObs.heldOffers, expected.held)
assert.deepEqual(expected.held.profiles, {me:[row], partner:[]})
assert.deepEqual(next.prevObs.defaultChecks.me.A, [price])
assert.ok(api.heldOffers9819(expected.held, Date.parse(after(120000))))
assertContinuity(expected, next.prevObs, next.links)
for(const remove of [
  x=>delete x.prevObs.heldOffers,
  x=>delete x.prevObs.defaultChecks.me.A,
  x=>delete x.links.me.A
]){
  const copy=structuredClone(next)
  remove(copy)
  assert.throws(()=>assertContinuity(expected,copy.prevObs,copy.links))
}

// Em passadas consecutivas, nunca renovar a origem do relógio da oferta.
const late = publish({...fixture(95*hour), ...structuredClone(next)})
assert.deepEqual(late.prevObs.heldOffers.profiles.me, [row])
assert.equal(late.prevDaily.profiles.me.checked, 0)
const limit = publish({...fixture(96*hour-1), ...structuredClone(late)})
assert.equal(limit.prevObs.heldOffers.profiles.me[0].offers[0].checkedAt, checkedAt)
const expired = publish({...fixture(96*hour), ...structuredClone(limit)})
assert.deepEqual(expired.prevObs.heldOffers?.profiles.me || [], [])
assert.equal(expired.prevDaily.profiles.me.checked, 0)

// Uma nova consulta real substitui a anterior mesmo se não houver estoque.
const fresh = fixture()
fresh.freshAmazon.set('book',{status:'unavailable', available:false, checkedAt:fresh.nowIso, url})
const sold = publish(fresh)
assert.equal(sold.prevDaily.profiles.me.checked,1)
assert.equal(sold.prevQueueDaily.entries['me/A'].at,fresh.nowIso)
assert.deepEqual(sold.prevObs.heldOffers?.profiles.me || [], [])
const failure = fixture()
failure.freshAmazon.set('book',{status:'blocked'})
const retry = publish(failure)
assert.equal(retry.prevDaily.profiles.me.checked,0)
assert.deepEqual(retry.prevObs.heldOffers.profiles.me,[row])

// Uma mesma chave de produto não transfere destaques nem preços entre perfis.
const paired = fixture()
paired.dailyItems.push({...item,profile:'partner',profileId:'partner/A'})
paired.prevQueueDaily.entries['partner/A'] = {...paired.prevQueueDaily.entries['me/A']}
paired.dailyEntries['partner/A'] = {...paired.dailyEntries['me/A']}
const isolated = carryForward(paired)
assert.deepEqual(isolated.held.profiles, {me:[row],partner:[]})
assert(!isolated.checks.has('partner/A'))
for (const change of [
  x=>x.dailyEntries['me/A'].fp='0'.repeat(64),
  x=>x.prevQueueDaily.entries['me/A'].suppress=true,
  x=>x.dailyEntries['me/A'].status='verified',
  x=>x.dailyRows.me.set('A',row),
  x=>x.newFreshResults.set('book',{status:'available'}),
  x=>x.state.items.book={lastCheckedAt:x.nowIso,lastAvailable:false},
  x=>x.state.items.book={lastCheckedAt:checkedAt,lastUrl:url,lastAvailable:true,lastPrice:3100},
  x=>x.prevDaily.profiles.me.rows[0].offers[0].validUntil=after(3*hour),
  x=>Object.assign(x.prevDaily.profiles.me.rows[0].offers[0],{store:'Steam',url:'https://store.steampowered.com/app/1/'})
]){
  const x = fixture()
  change(x)
  assert.deepEqual(carryForward(x).held.profiles.me,[])
}
const stale = {...fixture(25*hour), ...structuredClone(next)}
stale.prevObs.heldOffers.sourceRevision='f'.repeat(40)
assert.throws(()=>publish(stale),/outra publicação/)

// O hash deve corresponder inclusive nos casos negativos, para testar também
// a validação de conteúdo feita por verifyHeldOffers em verifySnapshot.
for(const mutate of [
  ({held})=>held.sourceRevision='c'.repeat(40),
  ({held})=>held.generatedAt=checkedAt,
  ({held})=>held.profiles.partner.push(row),
  ({held})=>held.profiles.me.push(row),
  ({published})=>published.profiles.me.rows.push(row),
  ({queue})=>queue.entries['me/A'].suppress=true,
  ({entry})=>entry.store='Steam',
  ({entry})=>entry.validUntil=after(10*hour),
  ({entry})=>entry.url='https://store.steampowered.com/app/123/',
  ({entry})=>entry.checkedAt=after(120001),
  ({entry})=>entry.checkedAt=after(120000-96*hour)
]){
  const {prevQueueDaily:queue,prevDaily:published,prevObs:obs}=structuredClone(next)
  const held=obs.heldOffers
  mutate({held,queue,published,entry:held.profiles.me[0].offers[0]})
  queue.outputHash=require('node:crypto').createHash('sha256').update(JSON.stringify([published,obs])).digest('hex')
  assert.throws(()=>verifySnapshot(queue,published,obs))
}

// Regressão 1: item raro removido/adquirido sai de plan.allItems e não pode sobrar órfão em rarity.json.
{
  const f = fixture()
  f.prevRarity = {
    schema:'phantasmagoria/rarity/1', generatedAt:checkedAt, sourceRevision:'a'.repeat(40),
    profiles:{
      me:{rows:[{id:'ORPHAN', reason:'limitedAvailability', checkedAt}], eligible:2, checked:2, complete:true},
      partner:{rows:[], eligible:0, checked:0, complete:true}
    }
  }
  const built = buildPublications(f)
  assert.deepEqual(built.files['curation/rarity.json'].profiles.me.rows, [])
}

// Regressão 2: promoção Steam verificada hoje cujo validUntil expirou antes da segunda rodada do mesmo dia.
{
  const steamAt = '2026-12-26T11:23:00.000Z'
  const steamExp = '2026-12-26T16:00:00.000Z'
  const laterSameDay = '2026-12-26T18:54:00.000Z'
  const sUrl = 'https://store.steampowered.com/app/570/'
  const sItem = {profile:'me', id:'G1', profileId:'me/G1', commerceKey:'steam:570', inDaily:true,
    media:'Jogo', defaults:[sUrl], identity:'steam-570'}
  const sFp = dailyFingerprint(sItem)
  const f = fixture()
  f.nowIso = laterSameDay
  f.plan = {allItems:[sItem], groups:[{commerceKey:sItem.commerceKey, members:[sItem]}]}
  f.prevDaily = {schema:'phantasmagoria/curation/1', generatedAt:steamAt, sourceRevision:'a'.repeat(40),
    profiles:{me:{rows:[{id:'G1', reason:'discount', opportunity:40, exceptional:false,
      offers:[{store:'Steam', url:sUrl, price:1500, referencePrice:3000, referenceKind:'retail', condition:'new', checkedAt:steamAt, validUntil:steamExp}]}],
      eligible:1, checked:1, complete:true}, partner:{rows:[], eligible:0, checked:0, complete:true}}}
  f.prevQueueDaily = {entries:{'me/G1':{status:'verified', at:steamAt, result:'checked', validUntil:steamExp, fp:sFp}}}
  f.prevObs = {schema:'phantasmagoria/curation-observations/1', defaultChecks:{me:{}, partner:{}}}
  const built = buildPublications(f)
  const entry = built.files['curation/queue-daily.json'].entries['me/G1']
  assert.equal(entry.status, 'verified')
  assert.equal('validUntil' in entry, false)
  assert.deepEqual(built.files['curation/daily.json'].profiles.me.rows, [])
}

// Regressão 3: destaque retido com URL de loja sem caminho de produto válido é descartado sem quebrar assertContinuity.
{
  const x = fixture()
  x.prevDaily.profiles.me.rows[0].offers[0].url = 'https://www.amazon.com.br/s?k=teste'
  assert.deepEqual(carryForward(x).held.profiles.me, [])
}

console.log('OK · Publicação parcial, virada diária, perfis, prazos, continuidade e validação dos destaques')

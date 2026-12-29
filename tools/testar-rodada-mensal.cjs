'use strict'
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { inspect } = require('./rodada-910.cjs')
const { summarizeRarity } = require('./resumo-curadoria.cjs')
const sha = 'b'.repeat(40), at = '2026-12-28T12:00:00.000Z'
const fp = 'c'.repeat(64), previous = '2026-11-30T06:00:00.000Z'
const digest = v => createHash('sha256').update(JSON.stringify(v)).digest('hex')
function fixture(blocked = false) {
  const me = {eligible:3, checked:3, complete:true}, partner = {eligible:1, checked:blocked?0:1, complete:!blocked}
  const rows = [{id:'A',checkedAt:at},{id:'C',checkedAt:previous}]
  const rarity = {schema:'phantasmagoria/rarity/1',generatedAt:at,sourceRevision:sha,
    profiles:{me:{...me,rows},partner:{...partner,rows:[]}}}
  const common = {fp,at,status:'verified',result:'common'}
  const fields = {pending:0,blocked:0,notFound:0,inconclusive:0,remaining:0}
  const queue = {schema:'phantasmagoria/queue/1',kind:'rarity',cycle:'2026-12',updatedAt:at,managed:true,
    outputHash:digest(rarity),sourceRevision:sha,profiles:{
      me:{...me,...fields,verified:2,closed:1,notFound:1},
      partner:{...partner,...fields,...(blocked?{blocked:1,remaining:1}:{})}},
    entries:{'me/A':{...common,result:'rare'},'me/B':common,
      'me/C':{fp,at,status:'notFound',closed:true,outcome:'conflictingEvidence'},
      'partner/A':blocked?{fp,at,status:'blocked',retryAt:'2026-12-28T14:00:00.000Z'}:common}}
  return {'queue-rarity':queue,rarity}
}
function job(data, now) {
  const calls = []
  const [result] = inspect(path=>{
    calls.push(path)
    return data[path.slice(9,-5)]
  },now,'rarity')
  assert.deepEqual(calls.sort(), ['curation/queue-rarity.json','curation/rarity.json'])
  return result
}
const done = fixture(), partial = fixture(true)
const summary = (data,now=at) => summarizeRarity(name=>{
  assert.ok(Object.hasOwn(data,name))
  return data[name]
}, now)
const text = summary(done)
assert.match(text,/total 4\/4 · 1 · 2 · 1 · 0/)
assert.match(text,/total 2 · 1$/)
assert.match(summary(partial),/total 3\/4 · 1 · 1 · 1 · 1/)
assert.match(summary(done, '2027-01-14T06:00:00Z'),/total 1 · 0$/)
assert.match(summary(done, '2027-02-11T12:00:00Z'),/total 0 · 0$/)
assert.ok(text.length<=900 && !/me\/A|partner\/A|https/.test(text))
const next = '2027-01-01T07:00:00.000Z'
assert.equal(job(done,at).action,'aguardar-ciclo')
assert.equal(job(done,at).nextAt,next)
assert.equal(job(partial,at).action,'aguardar-repeticao')
assert.equal(job(partial,at).nextAt,'2026-12-28T14:00:00.000Z')
assert.equal(job(partial,'2026-12-28T14:00:00Z').action,'pesquisar')
assert.equal(job(done,'2027-01-01T06:59:59.999Z').nextAt,next)
assert.equal(job(done,next).action,'pesquisar')
const bad = fixture()
bad.rarity.profiles.me.rows.pop()
assert.throws(()=>summary(bad))
assert.equal(job(bad,'2026-12-29T10:00:00Z').action,'reconciliar')
assert.throws(()=>inspect(()=>{},at,'invalido'))
console.log('OK · Raridade isolada, virada do ano, retomadas, totais e validade dos selos')

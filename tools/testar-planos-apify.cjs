'use strict'
// Simulação local. Não carregar tokens ou consultar a rede.
const assert = require('node:assert/strict')
for (const key of Object.keys(process.env)) if (key.startsWith('APIFY_')) delete process.env[key]
globalThis.fetch = () => { throw Error('Rede proibida neste teste') }
const { fetchAmazonApifyPool, resolveApifyAccounts } = require('./curadoria/collectors/amazon-apify.cjs')
const items = Array.from({length: 25}, (_, i) => ({asin: 'X' + String(i).padStart(9,'0'), commerceKey: String(i)}))
async function scenario(max, expected, used = []) {
  process.env.APIFY_TOKEN = 'simulado-a'
  process.env.APIFY_TOKEN_PARTNER = max.length === 2 ? 'simulado-b' : ''
  const accounts = resolveApifyAccounts()
  assert.equal(accounts.length, max.length)
  const batches = max.map(() => [])
  const fetch = async (_, init) => {
    const i = accounts.findIndex(a => init.headers.authorization === 'Bearer ' + a.token)
    assert.ok(i >= 0)
    if (init.method === 'GET') return {ok:true, json:async () => ({data:{
      limits:{maxMonthlyUsageUsd:max[i]}, current:{monthlyUsageUsd:used[i] || 0}
    }})}
    const {asins} = JSON.parse(init.body)
    batches[i].push(...asins)
    return {ok:true, json:async () => asins.map(asin => ({asin, status:'not_found'}))}
  }
  const {meta} = await fetchAmazonApifyPool(items,{fetch, accounts, fallbackCapPerAccount:0})
  assert.equal(meta.requested, expected)
  assert.equal(batches.flat().length, expected)
  assert.equal(new Set(batches.flat()).size,expected)
  for (const [i, limit] of max.entries()) {
    const available = Math.max(0,limit-(used[i] || 0)-0.06)
    assert.ok(batches[i].length * 0.00128 <= available)
  }
  return batches.map(b => b.length)
}
async function main() {
  const equal = await scenario([5,5],25)
  assert.ok(Math.abs(equal[0]-equal[1]) <= 1)
  const mixed = await scenario([19,5],25)
  assert.ok(mixed[0] > mixed[1] && mixed[1] > 0)
  assert.deepEqual(await scenario([19],25),[25])
  assert.deepEqual(await scenario([19,5],25,[0,5]),[25,0])
  assert.deepEqual(await scenario([5,5],0,[5,5]),[0,0])
  process.env.APIFY_TOKEN_PARTNER = process.env.APIFY_TOKEN
  assert.equal(resolveApifyAccounts().length,1)
  console.log('Apify · três configurações, saldo esgotado e credencial repetida OK (sem rede)')
}
main().catch(e => { console.error(e); process.exitCode=1 })

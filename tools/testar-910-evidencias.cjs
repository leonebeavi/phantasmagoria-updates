'use strict'
// Dados sintéticos exclusivamente locais. Não acessa a rede.
const assert = require('node:assert/strict')
const { validate } = require('./evidencias-910.cjs')
const A = 'https://panini.com.br/exemplo-a.html'
const B = 'https://www.travessa.com.br/exemplo-b'
const M = 'https://www.amazon.com.br/dp/B000000001'
const checkedAt = '2026-12-28T15:00:00Z'
const now = '2026-12-28T15:30:00.000Z'
const base = { profile: 'me', id: 'wExemplo', identity: 'edicaoTeste', status: 'verified', checkedAt }
const item = { id: base.id, profile: 'me', identity: base.identity, defaults: [A] }
const ev = (url, signal, more) => ({ url, signal, exact: true, ...more })
let cases = 0
function test(d, kind, good = true, it = item) {
  if (good) assert.equal(validate(it, d, kind, now), d)
  else assert.throws(() => validate(it, d, kind, now))
  cases++
}
const rarity = (d, good = true) => test(d, 'rarity', good)
const daily = (d, good = true, it = item) => test(d, 'daily', good, it)
const common = { ...base, verdict: 'common', evidence: [ev(A, 'normal')] }
const rare = (reason, ...evidence) => ({ ...base, verdict: 'rare', evidence,
  row: { id: base.id, reason, checkedAt, sources: evidence.map(e => e.url) } })
const published = rare('outOfPrint', ev(A, 'outOfPrint', { official: true }))
rarity(common)
rarity(published)
rarity(rare('limitedAvailability', ev(A, 'restricted'), ev(B, 'restricted')))
for (const d of [
  { identity: 'outraEdicao' }, { id: 'outroId' }, { profile: 'partner' }, { checkedAt: '2027-01-01T00:00:00Z' },
  { checkedAt: '2026-12-28' }, { checkedAt: '2026-11-31T15:30:00Z' }, { photos: [] }, { status: 'pending' },
  { verdict: 'rare' }, { verdict: 'pending' }, { evidence: [] }, { evidence: [ev(A, 'available')] },
  { evidence: [ev(A, 'normal', { exact: false })] }, { evidence: [ev(A, 'normal'), ev(B, 'restricted')] },
  { evidence: [ev(A, 'unavailable')] }, { row: published.row }
]) rarity({ ...common, ...d }, false)
for (const url of [
  'https://amazon.com.br.evil.com/item', 'https://u:p@panini.com.br/item', A + '?token=xxx', A + '?q=livro',
  A + '#dados', A + '.jpg', 'https://www.amazon.com.br/s?k=livro', 'https://panini.com.br/', 'http://panini.com.br/item',
  'https://lista.mercadolivre.com.br/produto', 'https://panini.com.br/busca/livro', A + '?tag=teste'
]) rarity({ ...common, evidence: [ev(url, 'normal')] }, false)
rarity(rare('limitedEdition', ev(A, 'restricted')), false)
rarity(rare('limitedAvailability', ev(A, 'unavailable'), ev(B, 'unavailable')), false)
rarity(rare('limitedAvailability', ev(A, 'restricted'), ev('https://loja.panini.com.br/edicao', 'restricted')), false)
rarity(rare('limitedAvailability', ev('https://jbc.com.br/volume', 'restricted'), ev('https://editorajbc.com.br/v', 'restricted')), false)
rarity(rare('limitedAvailability', ev(A, 'normal'), ev(B, 'restricted')), false)
rarity(rare('outOfPrint', ev(A, 'outOfPrint')), false)
rarity(rare('discontinued', ev(A, 'outOfPrint', { official: true })), false)
rarity(rare('outOfPrint', ev(B, 'outOfPrint', { official: true })), false)
rarity(rare('importScarcity', ev(A, 'restricted'), ev(M, 'restricted')), false)
rarity(rare('importScarcity', ev(A, 'restricted'), ev(M, 'restricted', { sellerVerified: true })))
const app = { ...common, evidence: [ev('https://store.steampowered.com/app/1234/', 'normal')] }
test(app, 'rarity', true, { ...item, identifiers: { steamAppId: '1234' } })
test(app, 'rarity', false, { ...item, identifiers: { steamAppId: '5678' } })
rarity({ ...common, evidence: [ev('https://store.steampowered.com/app/1234/?cc=us', 'normal')] }, false)
rarity({ ...common, evidence: [ev(M, 'normal', { sellerVerified: true })] }, false)
rarity({ ...common, evidence: [ev(A, 'normal', { specialPreorder: true })] }, false)
rarity({ ...common, evidence: [ev(B, 'normal', { goodCondition: true })] }, false)
const amazon = { ...common, evidence: [ev(M, 'normal', { sellerVerified: true, retailStock: true })] }
test(amazon, 'rarity', true, { ...item, identifiers: { asin: 'B000000001' } })
test(amazon, 'rarity', false, { ...item, defaults: ['https://www.amazon.com.br/dp/B000000002'] })
test(amazon, 'rarity', false, { ...item, identifiers: { asin: 'B000000002' } })
rarity({ ...published, row: { ...published.row, sources: [B] } }, false)
rarity({ ...published, row: { ...published.row, sources: [A, A] } }, false)
for (const status of ['notFound', 'blocked', 'inconclusive']) {
  daily({ ...base, status })
  rarity({ ...base, status })
  rarity({ ...common, status }, false)
}
const checkA = { url: A, price: 4200, condition: 'new', checkedAt, status: 'available' }
const offerB = { url: B, store: 'Travessa', price: 2700, checkedAt, condition: 'new' }
const obsB = { ...offerB, available: true }
const obsA = { url: A, store: 'Panini', checkedAt, price: 4200, condition: 'new', available: true }
const ordinary = { ...base, evidence: [ev(A, 'available'), ev(B, 'available')], defaultChecks: [checkA], observations: [obsA, obsB] }
const row = { id: base.id, reason: 'deal', opportunity: 83, exceptional: false,
  offers: [{ ...offerB, referenceKind: 'verifiedComparison', referencePrice: 4200 }] }
const deal = { ...ordinary, row, termsMatched: true }
daily(ordinary)
daily(deal)
const out = { ...base, evidence: [ev(A, 'unavailable')], defaultChecks: [{ url: A, status: 'unavailable', checkedAt }],
  observations: [{ store: 'Panini', url: A, available: false, checkedAt }] }
daily(out)
daily({ ...out, observations: [{ ...out.observations[0], price: 0 }] }, false)
daily({ ...out, evidence: [ev(A, 'available')] }, false)
daily({ ...out, observations: [] }, false)
daily({ ...ordinary, checkedAt: '2026-12-28T01:00:00Z' }, false)
daily({ ...ordinary, observations: [{ ...obsB, checkedAt: '2026-12-28T01:00:00Z' }] }, false)
daily({ ...ordinary, defaultChecks: [] }, false)
daily({ ...ordinary, defaultChecks: [checkA, checkA] }, false, { ...item, defaults: [A, B] })
daily({ ...ordinary, defaultChecks: [{ ...checkA, price: 100 }] }, false)
daily({ ...ordinary, defaultChecks: [{ ...checkA, status: 'unknown' }] }, false)
daily({ ...ordinary, observations: [{ ...obsB, id: 'other' }] }, false)
daily({ ...ordinary, observations: [{ ...obsB, shipping: -1 }] }, false)
daily({ ...ordinary, observations: [{ ...obsB, price: 10.5 }] }, false)
daily({ ...ordinary, observations: [{ ...obsB, price: 1e9 }] }, false)
daily({ ...deal, termsMatched: false }, false)
daily({ ...deal, defaultChecks: [{ url: A, status: 'unknown', checkedAt }], observations: [obsB] }, false)
daily({ ...deal, observations: [{ ...obsB, price: 2701 }] }, false)
daily({ ...deal, observations: [obsB], defaultChecks: [{ ...checkA, price: 2000 }] }, false)
daily({ ...deal, observations: [{ ...obsB, shipping: 2000 }, { ...obsA, shipping: 0 }],
  row: { ...row, offers: [{ ...row.offers[0], shipping: 2000 }] } }, false)
for (const change of [{ opportunity: 101 }, { id: 'outroId' }, { offers: [] }, { offers: [offerB] },
  { offers: [...row.offers, ...row.offers] }, { reason: 'rare' }, { reason: 'restock' }, { reason: 'preorder' }, { reason: 'used' }]) {
  daily({ ...deal, row: { ...row, ...change } }, false)
}
const monitor = 'https://monitor.example/preco/item'
const viaMonitor = { ...deal, defaultChecks: [{ ...checkA, source: monitor }], evidence: [
  ev(monitor, 'available', { monitor: true }), ev(B, 'available')] }
daily(viaMonitor)
daily({ ...viaMonitor, evidence: [ev(monitor, 'available'), ev(B, 'available')] }, false)
const used = { ...deal, observations: [{ ...obsB, condition: 'used' }], evidence: [ev(A, 'available'), ev(B, 'available', { goodCondition: true })],
  row: { ...row, reason: 'used', offers: [{ ...offerB, condition: 'used' }] } }
daily(used)
daily({ ...used, evidence: deal.evidence }, false)
const historic = { ...deal, row: { ...row, offers: [{ ...offerB, referenceKind: 'observed', referencePrice: 4200 }] } }
const prior = { ...obsA, profile: base.profile, id: base.id, checkedAt: '2026-12-18T16:00:00Z' }
daily(historic, false)
daily(historic, true, { ...item, history: [prior] })
daily(historic, false, { ...item, history: [{ ...prior, profile: 'partner' }] })
daily(historic, false, { ...item, history: [{ ...prior, condition: 'used' }] })
daily(historic, false, { ...item, history: [{ ...prior, checkedAt: '2026-07-01T00:00:00Z' }] })
daily({ ...deal, row: { ...row, reason: 'preorder', offers: [offerB] },
  evidence: [ev(A, 'available', { official: true, specialPreorder: true }), ev(B, 'available', { specialPreorder: true })] })
daily({ ...deal, row: { ...row, reason: 'restock', offers: [offerB] } }, true, { ...item, history: [{ ...prior, url: B, available: false }] })
daily({ ...deal, row: { ...row, reason: 'rare', offers: [offerB] }, observations: [obsB],
  defaultChecks: [{ url: A, checkedAt, status: 'unknown' }], evidence: [ev('https://jbc.com.br/aviso', 'outOfPrint', { official: true }), ev(B, 'available')] })
console.log('Curadoria 9.1 · evidências válidas e recusas esperadas:', cases)

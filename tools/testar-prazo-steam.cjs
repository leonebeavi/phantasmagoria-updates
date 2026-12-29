'use strict'
const assert = require('node:assert/strict')
const { validate, steamDeal } = require('./evidencias-910.cjs')

const checkedAt = '2026-12-29T11:00:00Z'
const now = '2026-12-29T11:15:00Z'
const end = '2027-01-02T18:00:00Z'
const urlBase = 'https://store.steampowered.com/app/12345/'

function fixture(url = urlBase) {
  const id = { profile: 'me', id: 'jogo', identity: 'edicao-base' }
  const item = { ...id, media: 'Jogo', defaults: [url], identifiers: { steamAppId: 12345 } }
  const listing = { url, price: 1499, condition: 'new', checkedAt }
  const offer = { ...listing, store: 'Steam', referencePrice: 2999, referenceKind: 'verifiedComparison' }
  const evidence = { url, signal: 'available', exact: true, official: true, standardPrice: 2999,
    steamEndConfirmed: true, steamEndsAt: end }
  const decision = { ...id, status: 'verified', checkedAt, termsMatched: true, evidence: [evidence],
    defaultChecks: [{ ...listing, status: 'available' }],
    observations: [{ ...listing, store: 'Steam', available: true }],
    row: { id: id.id, reason: 'deal', opportunity: 75, exceptional: false, offers: [offer] } }
  return { item, decision, offer, evidence, run: () => validate(item, decision, 'daily', now) }
}

for (const url of [urlBase, urlBase.slice(0, -1), urlBase + 'Exemplo/?cc=br&l=brazilian']) {
  const f = fixture(url)
  const original = structuredClone(f.decision)
  const normalized = f.run()
  assert.deepEqual(f.decision, original)
  assert.deepEqual(normalized.row.offers, [{ ...f.offer, validUntil: '2027-01-02T18:00:00.000Z' }])
  assert.ok(steamDeal(normalized.row.offers[0], f.item))
  assert.throws(() => validate(f.item, normalized, 'daily', now), /campos/)
}
const ordinary = fixture()
delete ordinary.evidence.steamEndsAt
delete ordinary.evidence.steamEndConfirmed
assert.deepEqual(ordinary.run(), ordinary.decision)
assert.ok(!Object.hasOwn(ordinary.offer, 'validUntil'))

// Metadados de promoção da Steam não se aplicam à loja física ou à raridade.
const physical = fixture('https://www.amazon.com.br/dp/B000000001')
physical.item.media = 'Livro'
physical.item.identifiers = { asin: 'B000000001' }
physical.offer.store = physical.decision.observations[0].store = 'Amazon'
physical.evidence.sellerVerified = true
delete physical.evidence.official
delete physical.evidence.standardPrice
delete physical.decision.row
assert.throws(physical.run, /promoção oficial/)
delete physical.evidence.steamEndsAt
delete physical.evidence.steamEndConfirmed
assert.deepEqual(physical.run(), physical.decision)
const rarity = { profile: 'me', id: 'jogo', identity: 'edicao-base', status: 'verified', verdict: 'common', checkedAt,
  evidence: [{ ...physical.evidence, signal: 'normal', retailStock: true }] }
assert.deepEqual(validate(physical.item, rarity, 'rarity', now), rarity)
rarity.evidence[0].steamEndsAt = end
assert.throws(() => validate(physical.item, rarity, 'rarity', now), /campos/)

for (const bad of [checkedAt, now, '2027-02-29T14:00:00Z', '2027-01-02', '2027-01-02T18:00:00', null]) {
  const f = fixture()
  f.evidence.steamEndsAt = bad
  assert.throws(f.run, /vencida|data UTC/)
}
for (const url of [urlBase + '?cc=us', urlBase + '?cc=BR&CC=de', urlBase + 'foo%2Fbar',
  urlBase.replace('12345', '54321'), urlBase.replace('store.', 'fake.store.'),
  urlBase.replace('/app/', '/sub/'), urlBase.replace('12345', '4294967296')]) {
  const f = fixture(url)
  if (url.includes('4294967296')) delete f.item.identifiers.steamAppId
  assert.throws(f.run)
  assert.equal(steamDeal(f.offer, f.item), false)
}
for (const modify of [
  f => { delete f.evidence.steamEndsAt },
  f => { delete f.evidence.steamEndConfirmed },
  f => { f.evidence.steamEndConfirmed = false },
  f => { delete f.evidence.official },
  f => { f.evidence.standardPrice++ },
  f => { f.offer.referencePrice = f.evidence.standardPrice = f.offer.price },
  f => { f.offer.price = f.decision.observations[0].price = -1 },
  f => { f.offer.shipping = f.decision.observations[0].shipping = 499 },
  f => { f.offer.store = f.decision.observations[0].store = 'Outra' },
  f => { f.offer.validUntil = end },
  f => { f.decision.row.reason = 'lowPrice' },
  f => { f.item.media = 'Livro' },
  f => { delete f.decision.row },
  f => {
    delete f.item.identifiers.steamAppId
    const other = urlBase.replace('12345', '54321')
    f.item.defaults = [other]
    f.decision.defaultChecks[0].url = other
    f.decision.evidence.push({ url: other, exact: true, signal: 'available' })
  },
  f => {
    const other = fixture(urlBase + '?cc=br')
    delete other.evidence.steamEndsAt
    delete other.evidence.steamEndConfirmed
    f.decision.evidence.push(other.evidence)
    f.decision.observations.push(other.decision.observations[0])
    f.decision.row.offers.push(other.offer)
  }
]) {
  const f = fixture()
  modify(f)
  assert.throws(f.run, undefined, String(modify))
}
console.log('OK · Prazo oficial da Steam, promoção comum, edição, região e tentativas de injetar validade')

const dateOnly = fixture()
dateOnly.evidence.steamEndDateBR = '2027-01-02'
assert.throws(() => dateOnly.run())
delete dateOnly.evidence.steamEndsAt
assert.equal(dateOnly.run().row.offers[0].validUntil, '2027-01-02T03:00:00.000Z')
for (const day of ['2026-12-29', '2027-02-29', '02/01/2027', null]) {
  dateOnly.evidence.steamEndDateBR = day
  assert.throws(() => dateOnly.run())
}

'use strict'
const assert = require('node:assert/strict')
const { validate } = require('./evidencias-910.cjs')
const { makePlan, apply, verifySnapshot } = require('./curadoria-910.cjs')

const revision = 'a'.repeat(40)
const now = '2027-01-01T07:30:00Z'
const identity = { id: 'volume2', profile: 'me', identity: 'segunda-edicao' }
const item = { ...identity, media: 'Mangá', defaults: [], priority: 10 }
const base = { ...identity, status: 'verified', checkedAt: now }
const seller = { sellerVerified: true, sellerKey: 'v1' }
const restricted = (url, data) => ({ url, exact: true, signal: 'restricted', restriction: 'limitedDistribution', ...data })
const a = restricted('https://www.amazon.com.br/dp/B000001234', seller)
const b = restricted('https://www.mercadolivre.com.br/p/MLB12345678', { ...seller, sellerKey: 'v2' })
const c = restricted('https://www.estantevirtual.com.br/exemplo-3', { ...seller, sellerKey: 'v3', restriction: 'resaleOnly' })
const d = restricted('https://shopee.com.br/exemplo-4', { ...seller, sellerKey: 'v4', restriction: 'importOnly' })
const publisher = { url: 'https://panini.com.br/exemplo-5', exact: true, official: true, signal: 'outOfPrint' }
const discontinued = { url: 'https://www.lego.com/pt-br/product/exemplo-6', exact: true, official: true, signal: 'discontinued' }
const normal = { url: a.url, sellerVerified: true, exact: true, signal: 'normal', retailStock: true }
const common = (...evidence) => ({ ...base, verdict: 'common', evidence })
const rare = (reason, ...evidence) => ({
  ...base, verdict: 'rare', evidence,
  row: { id: item.id, checkedAt: now, reason, sources: evidence.map(e => e.url) }
})
const limited = (...evidence) => rare('limitedAvailability', ...evidence)
const valid = (decision, record = item) => validate(record, decision, 'rarity', now)
const reject = (decision, record = item) => assert.throws(() => valid(decision, record), /Curadoria/)

valid(rare('outOfPrint', publisher))
valid(rare('discontinued', discontinued), { ...item, media: 'LEGO' })
valid(limited(a, b))
valid(limited(c, d))
valid(common(normal))
valid(common({ url: publisher.url, exact: true, signal: 'normal', retailStock: true }))
reject(common({ url: publisher.url, exact: true, signal: 'normal' }))
reject(common({ ...normal, specialPreorder: true }))
reject(common({ ...normal, goodCondition: true }))
reject(common(normal, publisher))
reject(rare('outOfPrint', publisher, normal))
reject(rare('outOfPrint', { ...publisher, signal: 'unavailable' }))
reject(rare('outOfPrint', { ...publisher, specialPreorder: true }))
reject(rare('discontinued', publisher))
reject(rare('discontinued', { ...discontinued, url: 'https://www.travessa.com.br/exemplo' }))
reject(limited(publisher))
reject(limited(a, publisher))
reject(limited(a, { ...b, specialPreorder: true }))
reject(limited(a, { url: b.url, exact: true, signal: 'unavailable' }))
reject(limited(a, { ...b, restriction: 'price' }))
reject(limited(a, { ...b, restriction: 'reprintAnnounced' }))
reject(limited(a, { ...b, restriction: 'limitedEdition' }))
reject(limited(a, { ...b, restriction: undefined }))
reject(limited(a, { ...b, sellerKey: undefined }))
reject(limited(a, { ...b, sellerKey: 'nome de loja' }))
reject(limited(a, { ...b, stockKey: 'id-banco' }))
reject(limited(a, { ...b, sellerKey: 'v1' }))
reject(limited(a, { ...a, url: a.url + '/', sellerKey: 'v2' }))
reject(limited({ ...a, stockKey: 'e1' }, { ...b, stockKey: 'e1' }))
reject(limited(a, restricted('https://panini.com.br/exemplo-1', { sellerKey: 'v1' })))
reject(limited(restricted('https://editorajbc.com.br/exemplo-1'), restricted('https://jbc.com.br/exemplo-2')))
const tied = limited(a, { ...b, stockKey: 'e1' })
tied.evidence.push({ ...c, stockKey: 'e1', sellerKey: 'v1' })
reject(tied)
valid(limited(...tied.evidence, d))
const digital = { ...item, media: 'Jogo', identifiers: { steamAppId: 1000 } }
valid(common({ ...normal, url: 'https://store.steampowered.com/app/1000/' }), digital)
reject(common(normal), digital)
reject(common({ ...normal, url: 'https://store.steampowered.com/app/1001/' }), digital)
reject({ ...base, status: 'blocked', verdict: 'common' })
valid({ ...base, status: 'blocked' })
valid({ ...base, status: 'notFound', closed: true, outcome: 'conflictingEvidence' })

// A fila pública conserva só os sinais e as páginas específicas de cada edição.
const zero = { me: 0, partner: 0 }
const legacy = JSON.stringify({ schema: 'phantasmagoria-audit-checkpoint/1', type: 'checkpoint',
  publishedRarityCommit: revision, eligible: { ...zero, me: 1 }, verified: zero, rare: zero }) +
  '\n' + JSON.stringify({ profile: item.profile, id: item.id, status: 'unverified' })
const empty = { eligible: 0, checked: 0, complete: true, rows: [] }
const published = { schema: 'phantasmagoria/rarity/1', generatedAt: now, sourceRevision: revision,
  profiles: { me: { ...empty, eligible: 1, complete: false }, partner: empty } }
const plan = makePlan({ kind: 'rarity', revision, now, published, items: [item], legacy })
const files = apply(plan, [limited({ ...a, stockKey: 'e1' }, b)])
const queue = files['curation/queue-rarity.json']
verifySnapshot(queue, files['curation/rarity.json'])
assert.deepEqual(queue.entries['me/volume2'].sources, [a, b].map(({ url, signal }) => ({ url, signal })))
assert.doesNotMatch(JSON.stringify(files), /sellerKey|stockKey|restriction/)
console.log('OK · Fontes oficiais, independência comercial, circulação e comprovantes locais')

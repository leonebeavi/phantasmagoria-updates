#!/usr/bin/env node
'use strict'
const fs = require('node:fs'), assert = require('node:assert/strict')
const source = fs.readFileSync(process.argv[2] || 'core/main.js', 'utf8')
let clicked, response = {status: 200}
const obs = {
  Plugin: class {}, Modal: class {}, Component: class {}, MarkdownRenderChild: class {}, Notice: class {},
  parseYaml: JSON.parse, stringifyYaml: JSON.stringify, requestUrl: async () => response
}
const api = Function('require', 'module', 'window', source +
  '\nreturn {validateCuration900,curationContext900,shopMenu917,openShop919,curationFresh900}')(
  name => name === 'obsidian' ? obs : require(name), {exports: {}}, {open: url => { clicked = url }})

const hour = 3600000, now = Date.now(), at = now - 48 * hour
const stamp = ms => new Date(ms).toISOString()
const end = now + 3 * hour, steam = 'https://store.steampowered.com/app/123/Game/?cc=br'
const book = 'https://www.estantevirtual.com.br/livro/exemplo'
const rows = ['game', 'book'].map((id, i) => ({
  f: {path: id + '.md'}, m: {title: id, type: 'work', wishlist: true,
    ...(i ? {format: 'Livro'} : {format: 'Jogo', platform: 'Steam', steamAppId: '123'})}
}))
const scope = {include: false, full: new Set(), rows}
const promo = {url: steam, price: 900, referenceKind: 'verifiedComparison', referencePrice: 1800,
  condition: 'new', checkedAt: stamp(at), store: 'Steam', validUntil: stamp(end)}
const ordinary = {url: book, price: 1000, condition: 'new', checkedAt: stamp(at - hour), store: 'Estante Virtual'}
const item = (id, offer) => ({id, reason: 'deal', opportunity: 80, exceptional: false, offers: [offer]})
const doc = {schema: 'phantasmagoria/curation/1', generatedAt: stamp(at), sourceRevision: 'a'.repeat(40),
  profiles: {me: {eligible: 2, checked: 2, complete: true, rows: [item('game', promo), item('book', ordinary)]},
    partner: {eligible: 0, checked: 0, complete: true, rows: []}}}
const links = {schema: 'phantasmagoria/links/1', generatedAt: stamp(at),
  profiles: {me: {game: [steam], book: [book]}, partner: {}}}
const core = {rows: () => rows, settings: {curation900: true, syncIds800: {'game.md': 'game', 'book.md': 'book'}},
  sync800: {curation900: doc, links917: links}}
const flag = {profile: 'me', id: 'game', view914: 'Recomendado'}
const {f, m} = rows[0]
const cards = (t, view = 'Início') => api.curationContext900(core, scope, rows, t, view)
const menu = t => api.shopMenu917(core, f, m, flag, t).offers.map(o => o.url)

// A renovação do arquivo não renova a confirmação da oferta.
assert.equal(api.validateCuration900(doc, now), doc)
assert.equal(cards(at).map.size, 2)
assert.equal(cards(at).expires, at + 23 * hour)
assert.equal(cards(at + 23 * hour).map.size, 1)
assert.equal(api.curationFresh900(doc, at + 24 * hour), false)
assert.equal(api.curationFresh900(links, at + 167 * hour), true)
assert.equal(api.curationFresh900(links, at + 168 * hour), false)
for (const view of ['Início', 'Recomendado']) {
  const live = cards(now, view)
  assert.equal(live.active, true)
  assert.equal(live.expires, end)
  assert.deepEqual([...live.map.keys()], [f.path])
  assert.equal(live.map.get(f.path).offers[0].checkedAt, stamp(at))
  assert.equal(cards(end, view).active, false)
  assert.equal(cards(end, view).expires, null)
}
assert.deepEqual(menu(end - 1), [steam])
assert.deepEqual(menu(end), [])
const renewed = structuredClone(doc)
renewed.profiles.me.rows.pop()
renewed.generatedAt = stamp(now)
assert.equal(api.validateCuration900(renewed, now), renewed)
const old = structuredClone(doc)
delete old.profiles.me.rows[0].offers[0].validUntil
core.sync800.curation900 = api.validateCuration900(old, now)
assert.equal(cards(at + 24 * hour).map.size, 0)
assert.deepEqual(menu(now), [])
core.sync800.curation900 = doc

// Rejeitar a extensão fora da promoção oficial, sem invalidar uma oferta que venceu após a publicação.
for (const patch of [
  {url: book}, {url: steam + '&CC=us'}, {url: steam.replace('/123/', '/0/')}, {url: steam.replace('Game', '%2f')},
  {url: steam.replace('/app/', '/bundle/')}, {store: 'Outra'}, {condition: 'used'}, {referenceKind: 'observed'},
  {referencePrice: 900}, {shipping: 10}, {validUntil: stamp(at)}, {validUntil: '2099-02-29T00:00:00.000Z'},
  {validUntil: '2099-01-01T00:00:00Z'}, {validUntil: null}
]) {
  const bad = structuredClone(doc)
  Object.assign(bad.profiles.me.rows[0].offers[0], patch)
  assert.throws(() => api.validateCuration900(bad, now), /Curadoria inválida/)
}
for (const mutate of [r => { r.reason = 'rare' }, r => r.offers.push(ordinary)]) {
  const bad = structuredClone(doc)
  mutate(bad.profiles.me.rows[0])
  assert.throws(() => api.validateCuration900(bad, now), /Curadoria inválida/)
}

// Sem vínculo vigente, exigir o mesmo AppID no jogo. Respeitar remoções e perfis.
links.generatedAt = stamp(now - 8 * 24 * hour)
m.steamAppId = '456'
assert.deepEqual(menu(now), [])
delete m.steamAppId
assert.deepEqual(menu(now), [])
links.generatedAt = stamp(now)
assert.deepEqual(menu(now), [steam])
links.profiles.me.game = ['https://store.steampowered.com/app/123/']
assert.deepEqual(menu(now), [])
m.steamAppId = '123'
assert.deepEqual(menu(now), [steam])
m.shopLinks639 = ['https://store.steampowered.com/app/456/']
assert.deepEqual(menu(now), [])
delete m.shopLinks639
links.profiles.me.game = []
assert.equal(cards(now).map.size, 0)
assert.deepEqual(menu(now), [])
links.profiles.me.game = [steam]
flag.profile = 'partner'
assert.deepEqual(menu(now), [])
flag.profile = 'me'
links.generatedAt = stamp(at)

;(async () => {
  await api.openShop919(core, f, m, steam, flag)
  assert.equal(clicked, steam)
  response = {status: 404}
  await api.openShop919(core, f, m, steam, flag)
  assert.match(clicked, /^https:\/\/store\.steampowered\.com\/search\//)
  console.log('Destaques no painel OK · prazo diário, Steam, cache, destinos, perfis e clique')
})().catch(err => { console.error(err); process.exitCode = 1 })

'use strict'

// Exercita o protocolo do núcleo em memória, sem rede, credenciais ou vault.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const { webcrypto } = require('node:crypto')
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, '../core/main.js'), 'utf8')
const obsidian = {
  Plugin: class {}, Modal: class {}, Component: class {}, MarkdownRenderChild: class {}, Notice: class {},
  stringifyYaml: JSON.stringify, parseYaml: JSON.parse
}
const api = vm.runInNewContext(source + `
  let checks = 0
  const fullValidation = validate800
  validate800 = (...args) => { checks++; return fullValidation(...args) }
  ;({ project800, flatten800, expand800, merge800, normalize800, validationPass800, materialize800,
      count: () => checks })
`, {
  module: { exports: {} }, require(name) { assert.equal(name, 'obsidian'); return obsidian },
  TextEncoder, TextDecoder, URL, crypto: webcrypto, ArrayBuffer, Uint8Array, setTimeout, clearTimeout
}, { timeout: 5000 })

const row = (id, fields) => {
  const m = { type: 'collection', title: id, format: 'Mangá', ...fields }
  return { id, table: 'collections', f: { path: 'Coleções/' + id + '.md', basename: id }, m, events: [], body: '\n', raw: '---\n' + JSON.stringify(m) + '\n---\n' }
}
const rows = [
  row('alpha', { status: 'Abandonado' }),
  row('beta', { estado: 'Abandonado', partner240: true }),
  row('gamma', { status: 'Concluído' })
]
const base = api.project800(rows, {})
const tables = api.flatten800(base)
assert.equal(tables.me.alpha.status, 'Abandonado')
assert.equal(tables.partner.beta.status, 'Abandonado')
assert.equal(tables.me.beta, undefined)
assert.equal(tables.partner.alpha, undefined)
assert.equal(tables.me.gamma?.status, undefined)
assert.equal(tables.collections.alpha.status, undefined)
const incoming = api.expand800(tables)
const validate = api.validationPass800(base)
validate(base, true)
validate(incoming, true)
const merged = api.merge800(base, base, incoming)
for (const g of [merged.local, merged.remote]) {
  validate(g, true)
  validate(api.normalize800(g, base))
}
assert.ok(api.count() > 0 && api.count() <= 2, 'Validações integrais repetidas em dados equivalentes')
const count = api.count()
const resumed = structuredClone(incoming)
delete resumed.cards.alpha.profile.status
delete resumed.cards.beta.profile.status
validate(resumed)
const plan = api.materialize800({ rows, graph: base }, resumed, {}, {})
assert.equal(plan.rows.find(r => r.id === 'alpha').m.status, undefined)
assert.equal(plan.rows.find(r => r.id === 'beta').m.estado, undefined)
assert.equal(plan.rows.find(r => r.id === 'gamma').m.status, 'Concluído')
const invalid = structuredClone(incoming)
invalid.cards.beta.profile.status = 'Inválido'
assert.throws(() => validate(invalid), /status/)

// Uma validação tolerante de histórico legado não substitui a verificação final.
const legacy = structuredClone(incoming)
legacy.cards.work1 = {
  table: 'works', meta: { title: 'Exemplo', format: 'Livro', owner: 'me' },
  profile: {}, edition: {}, events: { evt1: { day: '2025-01-01', status: 'Concluído', repeat: false } }
}
validate(legacy, true)
assert.throws(() => validate(legacy), /Horário/)
assert.throws(() => validate(structuredClone(legacy)), /Horário/)
// Um aparelho retoma a própria coleção. O outro mantém o abandono.
// Depois, o segundo retoma enquanto o primeiro volta a abandonar.
const home=structuredClone(incoming)
delete home.cards.alpha.profile.status
const first=api.merge800(incoming,home,incoming)
for(const g of [first.local,first.remote]){
 validate(g,true)
 const t=api.flatten800(g)
 assert.equal(t.me.alpha?.status,undefined)
 assert.equal(t.partner.beta.status,'Abandonado')
 assert.equal(t.collections.beta.status,undefined)
}
const second=api.merge800(first.remote,incoming,resumed)
for(const g of [second.local,second.remote]){
 validate(g,true)
 const t=api.flatten800(g)
 assert.equal(t.me.alpha.status,'Abandonado')
 assert.equal(t.partner.beta?.status,undefined)
 assert.equal(t.collections.alpha.status,undefined)
 assert.equal(t.collections.beta.status,undefined)
}
console.log('Sync · abandono, retomada, perfis e validação estrita OK · validações sem divergências:', count)

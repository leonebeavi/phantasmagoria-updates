'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { summarize } = require('./resumo-curadoria.cjs')

function fixture() {
  const data = {
    observations: { rows: [] },
    links: { schema: 'phantasmagoria/links/1', profiles: { me: { example: ['DADO_PRIVADO'] }, partner: {} } }
  }
  for (const k of ['daily', 'rarity']) {
    const daily = k === 'daily'
    const meta = {
      me: { checked: 2, eligible: 2, remaining: 0, complete: true },
      partner: { checked: 0, eligible: 1, remaining: 1, complete: false }
    }
    const out = data[k] = {
      schema: daily ? 'phantasmagoria/curation/1' : 'phantasmagoria/rarity/1',
      profiles: {
        me: { ...meta.me, rows: [{ id: 'example', reason: 'DADO_PRIVADO'.repeat(10000) }] },
        partner: { ...meta.partner, rows: [] }
      }
    }
    data['queue-' + k] = {
      schema: 'phantasmagoria/queue/1', kind: k, cycle: daily ? '2026-01-02' : '2026-01',
      profiles: meta, entries: {
        'me/example': { status: 'verified' },
        'me/other': { status: 'notFound', closed: true, outcome: 'noMatch' },
        'partner/example': { status: 'blocked' }
      },
      outputHash: createHash('sha256').update(JSON.stringify(daily ? [out, data.observations] : out)).digest('hex')
    }
  }
  return data
}

test('limita o texto e separa os perfis, o encerramento e a pendência', () => {
  const data = fixture()
  const text = summarize(k => data[k])
  assert.ok(text.length <= 900)
  assert.doesNotMatch(text, /DADO_PRIVADO|example|other/)
  assert.match(text, /total 2\/3 · 1 · 1 · 1 · 1/)
  assert.match(text, /mensal me · com 1 · sem 1/)
  assert.match(text, /mensal partner · com 0 · sem 1/)
})

test('recusa divergências sem exibir os dados', () => {
  for (const edit of [
    d => { d.observations.rows.push('DADO_PRIVADO') },
    d => { d.rarity.profiles.me.rows = [] },
    d => { d['queue-daily'].profiles.partner.complete = true },
    d => { d['queue-rarity'].entries['me/other'].closed = false },
    d => { d['queue-daily'].cycle = 'DADO_PRIVADO' },
    d => { d['queue-rarity'].entries['partner/example'].status = 'verified' }
  ]) {
    const data = fixture()
    edit(data)
    assert.throws(() => summarize(k => data[k]), /^Error: Publicação inconsistente$/)
  }
})

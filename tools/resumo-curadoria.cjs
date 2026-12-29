#!/usr/bin/env node
// Resumo de publicação 1.0.0. Somente leitura, Node 18+. Não consulta lojas.
'use strict'
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { createHash } = require('node:crypto')
const { closed } = require('./evidencias-910.cjs')
const profiles = ['me', 'partner']

function check(ok) {
  if (!ok) throw Error('Publicação inconsistente')
}

function summarize(read) {
  const lines = ['Lote publicado · concluídos/elegíveis · verificados · sem resultado · pendentes · destaques']
  let monthly
  for (const kind of ['daily', 'rarity']) {
    const daily = kind === 'daily'
    const q = read('queue-' + kind)
    const out = read(kind)
    check(q.schema === 'phantasmagoria/queue/1' && q.kind === kind)
    check(out.schema === (daily ? 'phantasmagoria/curation/1' : 'phantasmagoria/rarity/1'))
    check(q.entries && typeof q.entries === 'object' && !Array.isArray(q.entries))
    check(typeof q.cycle === 'string' && (daily ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}$/).test(q.cycle))
    const payload = daily ? [out, read('observations')] : out
    check(createHash('sha256').update(JSON.stringify(payload)).digest('hex') === q.outputHash)
    if (!daily) monthly = q.entries
    const retained = []
    const counts = profiles.map(p => {
      const entries = Object.entries(q.entries).filter(([k]) => k.startsWith(p + '/'))
      check(entries.every(([, e]) => ['pending', 'verified', 'notFound', 'blocked', 'inconclusive'].includes(e.status)))
      const verified = entries.filter(([, e]) => e.status === 'verified').length
      const steam = entries.filter(([, e]) => e.status === 'verified' && e.result === 'steam').length
      check(steam === (q.profiles[p].retainedSteam || 0) && (!steam || daily))
      if (steam) retained.push(p + ' ' + steam)
      const done = entries.filter(([, e]) => closed(e)).length
      const total = entries.length
      check(entries.every(([, e]) => e.status !== 'notFound' || closed(e)))
      const checked = verified + done
      const pub = out.profiles[p]
      for (const stats of [q.profiles[p], pub]) {
        check(stats.eligible === total && stats.checked === checked && stats.complete === (total === checked))
      }
      check(q.profiles[p].remaining === total - checked)
      check(Array.isArray(pub.rows) && new Set(pub.rows.map(row => row.id)).size === pub.rows.length)
      check(pub.rows.every(row => typeof row.id === 'string' && q.entries[p + '/' + row.id]))
      return [checked, total, verified - steam, done, total - checked, pub.rows.length]
    })
    const sum = counts[0].map((v, i) => v + counts[1][i])
    check(sum[1] === Object.keys(q.entries).length)
    lines.push((daily ? 'Diária ' : 'Raridade ') + q.cycle)
    for (const [i, label] of [...profiles, 'total'].entries()) {
      const [n, total, ...rest] = counts[i] || sum
      lines.push(label + ' ' + n + '/' + total + ' · ' + rest.join(' · '))
    }
    if (retained.length) lines.push('Steam vigente sem nova consulta · ' + retained.join(' · '))
  }
  const links = read('links')
  check(links.schema === 'phantasmagoria/links/1')
  for (const p of profiles) {
    check(links.profiles[p] && typeof links.profiles[p] === 'object' && !Array.isArray(links.profiles[p]))
    const keys = Object.keys(monthly).filter(k => k.startsWith(p + '/'))
    const linked = keys.filter(k => {
      const list = links.profiles[p][k.slice(p.length + 1)]
      return Array.isArray(list) && list.length > 0
    }).length
    lines.push('Links na fila mensal ' + p + ' · com ' + linked + ' · sem ' + (keys.length - linked))
  }
  const result = lines.join('\n')
  check(result.length <= 900)
  return result
}

if (require.main === module) {
  try {
    const root = process.argv[2] || '.'
    console.log(summarize(name => JSON.parse(readFileSync(join(root, 'curation', name + '.json'), 'utf8'))))
  } catch {
    console.error('Resumo indisponível. Confira os arquivos da mesma revisão e a integridade das filas.')
    process.exitCode = 1
  }
}
module.exports = { summarize }

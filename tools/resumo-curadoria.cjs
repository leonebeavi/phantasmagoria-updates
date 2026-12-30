#!/usr/bin/env node
// Resumo de publicação 1.1.0. Somente leitura, Node 18+. Não consulta lojas.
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
    if (daily && payload[1].heldOffers) {
      const held = payload[1].heldOffers
      require('./curadoria-910.cjs').verifyHeldOffers(q, out, held)
      const extra = profiles.map(p => held.profiles[p].length)
      lines.push('Destaques anteriores válidos na publicação · me ' + extra[0] +
        ' · partner ' + extra[1] + ' · total com a diária ' + (sum[5] + extra[0] + extra[1]))
    }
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

// A fila contabiliza decisões do ciclo. O painel mostra os selos ainda
// vigentes, incluindo os que aguardam uma nova conclusão.
function summarizeRarity(read, now = Date.now()) {
  const { verifySnapshot, currentRare, cycle } = require('./curadoria-910.cjs')
  const q = read('queue-rarity'), out = read('rarity')
  check(q.kind === 'rarity' && out.schema === 'phantasmagoria/rarity/1')
  check(/^\d{4}-(0[1-9]|1[0-2])$/.test(q.cycle))
  verifySnapshot(q, out)
  const stamp = new Date(q.updatedAt).toISOString()
  check(cycle('rarity', stamp) === q.cycle)
  const lines = [
    'Raridade ' + q.cycle + ' · fila atualizada em ' + stamp,
    'Concluídos/elegíveis · raros · comuns · sem veredito · pendentes'
  ]
  const counts = profiles.map(p => {
    const entries = Object.entries(q.entries).filter(([k]) => k.startsWith(p + '/')).map(([,e]) => e)
    const { checked, eligible, remaining } = q.profiles[p]
    const n = verdict => entries.filter(e => e.status === 'verified' && e.result === verdict).length
    const rare = n('rare'), common = n('common'), undecided = entries.filter(closed).length
    check(rare + common + undecided === checked && checked + remaining === eligible)
    const pub = out.profiles[p]
    check(Array.isArray(pub.rows) && new Set(pub.rows.map(r => r.id)).size === pub.rows.length)
    // Um lote só com bloqueios mantém a publicação anterior intacta.
    if (q.sourceRevision === out.sourceRevision && cycle('rarity', out.generatedAt) === q.cycle) {
      check(pub.eligible === eligible && pub.checked === checked && pub.complete === (checked === eligible))
    }
    let active = 0, retained = 0
    for (const row of pub.rows) {
      const e = q.entries[p + '/' + row.id]
      if (!e || e.suppress || !currentRare(row, now)) continue
      active++
      if (e.status !== 'verified') retained++
    }
    return [checked,eligible,rare,common,undecided,remaining,active,retained]
  })
  counts.push(counts[0].map((n,i) => n + counts[1][i]))
  const labels = [...profiles, 'total']
  counts.forEach(([n,all,rare,common,undecided,remaining],i) => {
    lines.push(labels[i] + ' ' + n + '/' + all + ' · ' + [rare,common,undecided,remaining].join(' · '))
  })
  lines.push('Selos ativos · preservados entre os ativos')
  counts.forEach((row,i) => lines.push(labels[i] + ' ' + row.slice(6).join(' · ')))
  return lines.join('\n')
}

if (require.main === module) {
  try {
    const root = process.argv[2] || '.'
    check(!process.argv[3] || process.argv[3] === 'rarity')
    const report = process.argv[3] ? summarizeRarity : summarize
    console.log(report(name => JSON.parse(readFileSync(join(root, 'curation', name + '.json'), 'utf8'))))
  } catch {
    console.error('Resumo indisponível. Confira os arquivos da mesma revisão e a integridade das filas.')
    process.exitCode = 1
  }
}
module.exports = { summarize, summarizeRarity }

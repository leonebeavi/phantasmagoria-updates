#!/usr/bin/env node
'use strict'
// Phantasmagoria · Motor de Curadoria Híbrida Adaptativa (Node 18+, zero dependências externas).
// Uso:
//   node tools/curadoria-auto.cjs status [--dir .]
//   node tools/curadoria-auto.cjs run [--mode daily|rarity|sync-trigger] [--budget 40] [--dry-run] [--summary-file path]

const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const { isUnreleased } = require('./fila-910.cjs')
const { buildAdaptivePlan, selectBatches, tierSummary } = require('./curadoria/tiers.cjs')
const { loadOrBootstrapState, recordObservation, recordFailure } = require('./curadoria/history.cjs')
const { fetchSteamBatch } = require('./curadoria/collectors/steam.cjs')
const { fetchAmazonApifyPool, resolveApifyAccounts, resolveShortAmazonUrl } = require('./curadoria/collectors/amazon-apify.cjs')
const { discoverMissingAsins } = require('./curadoria/collectors/amazon-search-apify.cjs')
const { buildPublications } = require('./curadoria/publish.cjs')

function parseArgs(argv) {
  const cmd = argv[0] || 'status'
  const opts = { dir: '.', mode: 'daily', budget: 125, limit: 25, dryRun: false, force: false, summaryFile: null }
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') opts.dryRun = true
    else if (a === '--force') opts.force = true
    else if (a === '--dir') opts.dir = argv[++i]
    else if (a === '--mode') opts.mode = argv[++i]
    else if (a === '--budget') opts.budget = Math.max(0, Number(argv[++i] || 0))
    else if (a === '--limit') opts.limit = Math.max(1, Number(argv[++i] || 25))
    else if (a === '--summary-file') opts.summaryFile = argv[++i]
  }
  return { cmd, opts }
}

function getHeadRevision(dir) {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim()
  } catch {
    return '0'.repeat(40)
  }
}

function makeReader(dir) {
  return rel => JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8'))
}

function renderMarkdownSummary(report) {
  const { mode, dryRun, tiers, collectors, pub, revision } = report
  const lines = [
    `## Phantasmagoria · Curadoria Adaptativa (\`${mode}\`${dryRun ? ' · DRY-RUN' : ''})`,
    `- **Revisão:** \`${revision.slice(0, 7)}\` · **Horário UTC:** \`${report.nowIso}\``,
    '',
    '### Cobertura por Tier (itens comerciais únicos)',
    '| Tier | Total | Em dia | Vencidos | Bloqueados |',
    '|---|---:|---:|---:|---:|',
    ...['T0', 'T1', 'T2', 'T3'].map(t => `| **${t}** | ${tiers[t].total} | ${tiers[t].fresh} | ${tiers[t].due} | ${tiers[t].blocked} |`),
    '',
    '### Coleta desta execução',
    `- **Steam Brasil (\$0):** ${collectors.steam.requested} consultados · ${collectors.steam.available} disponíveis · ${collectors.steam.withDeadline} promoções com prazo exato`,
    `- **Amazon Brasil (Apify):** ${collectors.amazon.requested} consultados · ${collectors.amazon.succeeded} disponíveis · ${collectors.amazon.unavailable} esgotados · ${collectors.amazon.blocked} bloqueados · custo est. US\$ ${collectors.amazon.estimatedCostUsd}${collectors.amazon.skippedReason ? ` _(${collectors.amazon.skippedReason})_` : ''}${collectors.amazon.circuitTripped ? ` ⚠️ Circuit breaker: ${collectors.amazon.circuitError}` : ''}`,
    '',
    '### Publicação',
    `- **Destaques ativos (\`daily.json\`):** ${pub.dailyHighlights}`,
    `- **Selos de raridade ativos (\`rarity.json\`):** ${pub.activeRare}`,
    `- **Destinos diretos (\`links.json\`):** ${pub.linksCount}`,
    `- **Fila cirúrgica (fontes secundárias / revisão IA):** ${pub.secondaryTriggers.length} gatilhos · ${pub.auditQueue.scarcityCandidates.length} suspeitas de escassez · ${pub.auditQueue.expiringRare.length} raros perto de vencer · ${pub.auditQueue.reprintCandidates.length} possíveis reimpressões`
  ]
  return lines.join('\n') + '\n'
}

async function runCli(argv) {
  const { cmd, opts } = parseArgs(argv)
  const dir = path.resolve(opts.dir)
  const read = makeReader(dir)
  const nowIso = new Date().toISOString()
  const revision = getHeadRevision(dir)

  const prevDaily = read('curation/daily.json')
  const prevRarity = read('curation/rarity.json')
  const prevLinks = read('curation/links.json')
  const prevObs = read('curation/observations.json')
  const prevQueueDaily = read('curation/queue-daily.json')
  const prevQueueRarity = read('curation/queue-rarity.json')
  const excludedGames = prevQueueRarity.excludedGames || prevQueueDaily.excludedGames || []

  // Carrega plano inicial para bootstrap do estado adaptativo se ainda não existir
  const initialPlan = await buildAdaptivePlan(read, {
    now: nowIso,
    rarity: prevRarity,
    daily: prevDaily,
    heldOffers: prevObs.heldOffers,
    state: prevObs.adaptive || { items: {}, schedule: {} },
    excludedGames
  })
  const state = loadOrBootstrapState(prevObs, prevLinks, prevQueueDaily, initialPlan.allItems, nowIso)

  // Re-calcula plano com o estado já carregado/migrado
  const plan = await buildAdaptivePlan(read, {
    now: nowIso,
    rarity: prevRarity,
    daily: prevDaily,
    heldOffers: prevObs.heldOffers,
    state,
    excludedGames
  })

  if (cmd === 'status') {
    const tiers = tierSummary(plan)
    const batches = selectBatches(plan, { mode: opts.mode, amazonBudget: opts.budget })
    console.log(JSON.stringify({
      revision: revision.slice(0, 7),
      mode: opts.mode,
      uniqueCommercialItems: plan.groups.length,
      tiers,
      nextBatch: {
        steam: batches.steam.length,
        amazon: batches.amazon.length,
        missingAsin: batches.needsSecondary.length
      },
      apifyConfigured: Boolean(process.env.APIFY_TOKEN),
      monthAmazonCalls: state.metrics?.totalAmazonCallsMonth || 0
    }, null, 2))
    return
  }

  if (cmd === 'discover-asins') {
    const out = await discoverMissingAsins(plan, { limit: opts.limit, dryRun: opts.dryRun })
    if (opts.summaryFile) {
      const md = [
        '## Descoberta de ASINs na Amazon Brasil (para revisão)',
        `- **Buscados:** ${out.meta.requested} · **Encontrados:** ${out.proposals.length} · **Não encontrados:** ${out.notFound.length} · **Ignorados (não-varejo/futuros):** ${out.skippedNonRetail.length}`,
        '',
        '| ID | Mídia | Título na ficha | ASIN | Título na Amazon BR | Preço |',
        '|---|---|---|---|---|---:|',
        ...out.proposals.map(p => `| \`${p.id}\` | ${p.media} | ${p.title} | [\`${p.asin}\`](${p.url}) | ${p.amazonTitle.replace(/\|/g, '/')} | ${p.priceCents ? 'R$ ' + (p.priceCents / 100).toFixed(2) : '-'} |`)
      ].join('\n') + '\n'
      fs.writeFileSync(opts.summaryFile, md, 'utf8')
    }
    console.log(JSON.stringify(out, null, 2))
    return
  }

  if (cmd !== 'run') {
    throw new Error('Comando desconhecido: ' + cmd + ' (use status, run ou discover-asins)')
  }

  const accounts = resolveApifyAccounts()
  const accountCount = Math.max(1, accounts.length)
  const currentMonth = nowIso.slice(0, 7)
  const usedMonth = state.metrics?.month === currentMonth ? (state.metrics.totalAmazonCallsMonth || 0) : 0
  const envMonthlyCap = Number(process.env.APIFY_MONTHLY_CAP)
  const perAccountFallbackCap = 3850
  const monthlyCap = Number.isFinite(envMonthlyCap) && envMonthlyCap > 0
    ? envMonthlyCap
    : perAccountFallbackCap * accountCount
  // Quando há token(s) configurado(s), fetchAmazonApifyPool aplica o saldo REAL em USD de cada conta via /users/me/limits.
  const effectiveBudget = accounts.length > 0
    ? opts.budget
    : Math.max(0, Math.min(opts.budget, monthlyCap - usedMonth))

  // Resolver links encurtados da Amazon (a.co / amzn.to) quando um Box não tiver ASIN explícito
  if (!opts.dryRun) {
    for (const g of plan.groups) {
      if (g.asin || !g.shortLinks?.length) continue
      for (const shortUrl of g.shortLinks) {
        const resolved = await resolveShortAmazonUrl(shortUrl)
        if (resolved?.asin) {
          g.asin = resolved.asin
          for (const m of g.members) {
            m.asin = m.asin || resolved.asin
            if (!m.defaults.includes(resolved.url)) m.defaults = [resolved.url, ...m.defaults]
          }
          break
        }
      }
    }
  }

  let batches = selectBatches(plan, {
    mode: opts.mode === 'audit-undecided' ? 'rarity' : opts.mode,
    amazonBudget: effectiveBudget,
    force: opts.force
  })

  if (opts.mode === 'audit-undecided') {
    const nowMs = Date.parse(nowIso)
    const undecidedOutcomes = new Set(['insufficientEvidence', 'conflictingEvidence', 'noMatch', 'notReleased'])
    const targets = plan.groups.filter(g => g.members.some(m => {
      if (isUnreleased(m, nowMs)) return false
      const prev = prevQueueRarity?.entries?.[m.profileId]
      return !prev || prev.status === 'pending' || (prev.status === 'notFound' && prev.closed && undecidedOutcomes.has(prev.outcome))
    }))
    batches = {
      steam: [],
      amazon: targets.filter(g => g.asin).slice(0, effectiveBudget),
      needsSecondary: targets.filter(g => !g.asin)
    }
  }

  // Guardar dias consecutivos sem estoque antes desta rodada (para detectar restock real!)
  const previousOosDaysByKey = new Map()
  for (const g of plan.groups) {
    const prevOos = state.items?.[g.commerceKey]?.consecutiveOosDays || 0
    if (prevOos > 0) previousOosDaysByKey.set(g.commerceKey, prevOos)
  }

  // 1. Coleta Steam ($0) — pulada em --dry-run para manter simulação 100% offline/gratuita
  const freshSteam = opts.dryRun ? new Map() : await fetchSteamBatch(batches.steam, { nowIso })
  let steamAvail = 0, steamDeadline = 0
  for (const [cKey, res] of freshSteam) {
    if (res.status === 'available' || res.status === 'unavailable') {
      if (res.available) steamAvail++
      if (res.validUntil) steamDeadline++
      recordObservation(state, cKey, res, nowIso)
    } else {
      recordFailure(state, cKey, res.status, nowIso, res.error)
    }
  }

  // 2. Coleta Amazon BR via Apify Pool (saldo e ciclo real de cada conta em USD) — pulada em --dry-run
  const { results: freshAmazon, meta: amazonMeta } = opts.dryRun
    ? {
        results: new Map(),
        meta: {
          actorId: (process.env.APIFY_AMAZON_ACTOR || 'siteacs~amazon-product-details').replace('/', '~'),
          requested: 0,
          planned: batches.amazon.length,
          succeeded: 0,
          unavailable: 0,
          blocked: 0,
          estimatedCostUsd: 0,
          circuitTripped: false,
          skippedReason: 'dry-run (sem chamadas externas)',
          accounts: []
        }
      }
    : await fetchAmazonApifyPool(batches.amazon, { nowIso })
  if (amazonMeta.requested > 0) {
    if (!state.metrics || state.metrics.month !== currentMonth) {
      state.metrics = {
        totalAmazonCallsMonth: 0,
        month: currentMonth,
        consecutiveBlockedRuns: state.metrics?.consecutiveBlockedRuns || 0
      }
    }
    state.metrics.totalAmazonCallsMonth = (state.metrics.totalAmazonCallsMonth || 0) + amazonMeta.requested
    const highBlock = amazonMeta.requested >= 3 && (amazonMeta.blocked / amazonMeta.requested) >= 0.8
    if (highBlock) {
      state.metrics.consecutiveBlockedRuns = (state.metrics.consecutiveBlockedRuns || 0) + 1
    } else if ((amazonMeta.succeeded + amazonMeta.unavailable) > 0) {
      state.metrics.consecutiveBlockedRuns = 0
    }
  }
  for (const [cKey, res] of freshAmazon) {
    if (res.status === 'available' || res.status === 'unavailable') {
      recordObservation(state, cKey, res, nowIso)
    } else {
      recordFailure(state, cKey, res.status, nowIso, res.error)
    }
  }

  // 3. Montar e validar todas as publicações compatíveis
  const built = buildPublications({
    plan,
    revision,
    state,
    prevDaily,
    prevRarity,
    prevObs,
    prevQueueDaily,
    prevQueueRarity,
    freshSteam,
    freshAmazon,
    freshPublishers: new Map(), // Compatibilidade com a assinatura de publicação anterior.
    previousOosDaysByKey,
    nowIso
  })

  // 4. Gravar apenas se não estiver em --dry-run
  const wrote = []
  if (!opts.dryRun) {
    for (const [rel, data] of Object.entries(built.files)) {
      const target = path.join(dir, rel)
      const json = JSON.stringify(data) + '\n'
      fs.writeFileSync(target, json, 'utf8')
      wrote.push(rel)
    }
  }

  // Recalcular frescor pós-rodada para o resumo
  const afterPlan = await buildAdaptivePlan(read, {
    now: nowIso,
    rarity: built.files['curation/rarity.json'],
    daily: built.files['curation/daily.json'],
    heldOffers: built.files['curation/observations.json']?.heldOffers,
    state,
    excludedGames
  })
  const report = {
    nowIso,
    revision,
    mode: opts.mode,
    dryRun: opts.dryRun,
    wrote,
    tiers: tierSummary(afterPlan),
    collectors: {
      steam: { requested: batches.steam.length, available: steamAvail, withDeadline: steamDeadline },
      amazon: amazonMeta
    },
    pub: built.summary
  }

  if (opts.summaryFile) {
    fs.writeFileSync(opts.summaryFile, renderMarkdownSummary(report), 'utf8')
  }

  const auditResults = opts.mode === 'audit-undecided'
    ? batches.amazon.map(g => {
        const res = freshAmazon.get(g.commerceKey)
        const m = g.members[0]
        return {
          pid: m?.profileId,
          title: m?.title,
          media: m?.media,
          asin: g.asin,
          isbn: g.isbn || null,
          status: res?.status || 'none',
          avail: Boolean(res?.available),
          retail: Boolean(res?.retailStock),
          price: res?.price ?? null,
          list: res?.listPrice ?? null
        }
      })
    : undefined

  console.log(JSON.stringify({
    mode: report.mode,
    dryRun: report.dryRun,
    wrote: report.wrote.length,
    tiers: report.tiers,
    collectors: report.collectors,
    consecutiveBlockedRuns: state.metrics?.consecutiveBlockedRuns || 0,
    highlights: report.pub.dailyHighlights,
    activeRare: report.pub.activeRare,
    links: report.pub.linksCount,
    secondaryTriggers: report.pub.secondaryTriggers.length,
    auditQueueCounts: {
      expiringRare: report.pub.auditQueue.expiringRare.length,
      scarcityCandidates: report.pub.auditQueue.scarcityCandidates.length,
      reprintCandidates: report.pub.auditQueue.reprintCandidates.length
    },
    ...(auditResults ? { auditResults } : {})
  }, null, 2))
}

if (require.main === module) {
  runCli(process.argv.slice(2)).catch(e => {
    console.error('curadoria-auto erro:', e.message)
    process.exitCode = 1
  })
}

module.exports = { runCli, renderMarkdownSummary }

#!/usr/bin/env node
'use strict'
// Teste sintético e determinístico da 9.9.0 · Continuidade multi-dia, smoothing proativo,
// pacing mensal, fail-closed financeiro, dry-run offline e guardrail anti-apagão.
const assert = require('node:assert/strict')
const { TIER_WINDOWS, classifyTier, selectBatches } = require('./curadoria/tiers.cjs')
const { buildPublications, assertNoCollapse } = require('./curadoria/publish.cjs')
const { recordObservation } = require('./curadoria/history.cjs')
const { dailyFingerprint, HELD_TTL_MS } = require('./curadoria-910.cjs')
const {
  DEFAULT_SAFETY_MARGIN_USD,
  parseSafetyMarginUsd,
  computePacingCap,
  fetchAmazonApifyPool
} = require('./curadoria/collectors/amazon-apify.cjs')
const { discoverMissingAsins } = require('./curadoria/collectors/amazon-search-apify.cjs')

const HOUR = 3600000
const DAY = 24 * HOUR
const REV = 'a'.repeat(40)

;(async () => {
  // 1. HELD_TTL_MS tem folga confortável acima de T0, T1 e T2
  assert.equal(HELD_TTL_MS, 96 * HOUR)
  assert(HELD_TTL_MS > TIER_WINDOWS.T0 + 36 * HOUR, 'T0 deve ter >= 36h de folga')
  assert(HELD_TTL_MS > TIER_WINDOWS.T1 + 24 * HOUR, 'T1 deve ter >= 24h de folga')
  assert(HELD_TTL_MS > TIER_WINDOWS.T2, 'T2 deve ficar abaixo de HELD_TTL_MS')

  // 2. Destaques retidos nunca caem para T2/T3
  const baseItem = { media: 'Mangá', priority: 200, seriesPriority: 0, release: '2025-01-01' }
  assert.equal(classifyTier(baseItem, { inDaily: true, activeHighlight: true, exceptionalHighlight: true, activeRare: false, nowMs: Date.now() }), 'T0')
  assert.equal(classifyTier(baseItem, { inDaily: true, activeHighlight: true, exceptionalHighlight: false, activeRare: false, nowMs: Date.now() }), 'T1')
  assert.equal(classifyTier(baseItem, { inDaily: true, activeHighlight: false, exceptionalHighlight: false, activeRare: false, nowMs: Date.now() }), 'T2')

  // 3. Margem de segurança ignora string vazia e mantém padrão US$ 0,06
  assert.equal(parseSafetyMarginUsd(''), DEFAULT_SAFETY_MARGIN_USD)
  assert.equal(parseSafetyMarginUsd('   '), DEFAULT_SAFETY_MARGIN_USD)
  assert.equal(parseSafetyMarginUsd(undefined), DEFAULT_SAFETY_MARGIN_USD)
  assert.equal(parseSafetyMarginUsd(null), DEFAULT_SAFETY_MARGIN_USD)
  assert.equal(parseSafetyMarginUsd('0.12'), 0.12)
  assert.equal(parseSafetyMarginUsd('0'), 0)

  // 4. Pacing mensal calcula teto seguro por rodada até o fim do ciclo
  const nowMs = Date.parse('2026-12-30T18:00:00.000Z')
  const pacing = computePacingCap([
    { capacity: 3100, usageSource: 'live', usage: { cycleEndAt: '2027-01-29T00:00:00.000Z' } },
    { capacity: 3500, usageSource: 'live', usage: { cycleEndAt: '2027-01-29T00:00:00.000Z' } }
  ], { nowMs, runsPerDay: 2 })
  assert.equal(pacing.hasLiveCycle, true)
  assert(pacing.totalPaced >= 100 && pacing.totalPaced <= 120, 'Pacing esperado ~110/rodada, obtido ' + pacing.totalPaced)

  // 5. Fail-closed: falha em /users/me/limits impede qualquer consulta paga (pool e discover-asins)
  let paidCalls = 0
  const failingFetch = async (url) => {
    if (String(url).includes('/users/me/limits')) return { ok: false, status: 503 }
    paidCalls++
    return { ok: true, json: async () => [] }
  }
  const poolFail = await fetchAmazonApifyPool(
    [{ commerceKey: 'asin:B000000001', asin: 'B000000001' }],
    { accounts: [{ label: 'primary', token: 'fake' }], fetch: failingFetch, nowIso: '2026-12-30T18:00:00.000Z' }
  )
  assert.equal(poolFail.meta.requested, 0)
  assert.equal(paidCalls, 0)
  assert.equal(poolFail.meta.accounts[0].usageSource, 'error')
  assert.equal(poolFail.meta.accounts[0].capacity, 0)

  const searchFail = await discoverMissingAsins(
    { groups: [{ isSteam: false, asin: null, inDaily: true, activeRare: false, media: 'LEGO', title: 'Set', productCode: '10311', members: [{ id: 'w1' }] }] },
    { token: 'fake', fetch: failingFetch }
  )
  assert.equal(searchFail.meta.requested, 0)
  assert.equal(paidCalls, 0)
  assert(/fail-closed/i.test(searchFail.meta.skippedReason))

  const searchDry = await discoverMissingAsins(
    { groups: [{ isSteam: false, asin: null, inDaily: true, activeRare: false, media: 'LEGO', title: 'Set', productCode: '10311', members: [{ id: 'w1' }] }] },
    { token: 'fake', dryRun: true, fetch: failingFetch }
  )
  assert.equal(searchDry.meta.requested, 0)
  assert(/dry-run/i.test(searchDry.meta.skippedReason))

  // 6. Simulação multi-dia (5 dias / 10 rodadas + atraso de 12h): 300 destaques coletados no mesmo instante
  //    com orçamento de 125/rodada -> ZERO apagões e giro contínuo de 100% dos destaques!
  const t0 = Date.parse('2026-12-29T20:30:00.000Z')
  const N = 300
  const items = []
  const state = { version: 1, updatedAt: new Date(t0).toISOString(), items: {}, schedule: {}, links: {}, rarity: {}, metrics: {} }
  const initialDailyRows = []
  const initialQueueEntries = {}
  const initialDefaultChecks = {}

  for (let i = 0; i < N; i++) {
    const asin = 'B0' + String(10000000 + i)
    const id = 'w' + String(i + 1)
    const url = 'https://www.amazon.com.br/dp/' + asin
    const cKey = 'asin:' + asin
    const item = {
      profile: 'me',
      profileId: 'me/' + id,
      id,
      media: 'Mangá',
      title: 'Volume ' + (i + 1),
      identity: 'id-' + id,
      defaults: [url],
      inDaily: true,
      activeRare: false,
      activeHighlight: true,
      tier: i < 60 ? 'T0' : 'T1',
      priority: 300 + (i % 50),
      seriesPriority: i < 60 ? 2 : 0,
      asin,
      commerceKey: cKey,
      isSteam: false,
      identifiers: { asin }
    }
    items.push(item)
    const obsAt = new Date(t0).toISOString()
    recordObservation(state, cKey, {
      status: 'available', available: true, price: 2490, listPrice: 3990, condition: 'new',
      url, store: 'amazon', storeLabel: 'Amazon Brasil', retailStock: true, checkedAt: obsAt
    }, obsAt)
    state.items[cKey].coverPrice = 3990
    state.links[cKey] = { amazon: { url, at: obsAt } }
    initialDailyRows.push({
      id, reason: 'deal', opportunity: 65, exceptional: i < 60,
      offers: [{ store: 'Amazon Brasil', url, price: 2490, referencePrice: 3990, referenceKind: 'observed', condition: 'new', checkedAt: obsAt }]
    })
    initialQueueEntries['me/' + id] = { fp: dailyFingerprint(item), status: 'verified', at: obsAt, attempts: 1, result: 'checked' }
    initialDefaultChecks[id] = [{ url, checkedAt: obsAt, status: 'available', price: 2490, condition: 'new' }]
  }

  let prevDaily = {
    schema: 'phantasmagoria/curation/1', generatedAt: new Date(t0).toISOString(), sourceRevision: REV,
    profiles: { me: { eligible: N, checked: N, complete: true, rows: initialDailyRows }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } }
  }
  let prevObs = {
    schema: 'phantasmagoria/curation-observations/1', rows: [], coverage: { me: {}, partner: {} },
    defaultChecks: { me: initialDefaultChecks, partner: {} }, notified: [], adaptive: state
  }
  let prevQueueDaily = {
    schema: 'phantasmagoria/queue/1', kind: 'daily', cycle: '2026-12-29', sourceRevision: REV,
    updatedAt: new Date(t0).toISOString(), outputHash: '0'.repeat(64), managed: true,
    profiles: { me: { eligible: N, checked: N, remaining: 0, complete: true, pending: 0, blocked: 0, notFound: 0, inconclusive: 0 }, partner: { eligible: 0, checked: 0, remaining: 0, complete: true, pending: 0, blocked: 0, notFound: 0, inconclusive: 0 } },
    entries: initialQueueEntries
  }
  let prevRarity = {
    schema: 'phantasmagoria/rarity/1', generatedAt: new Date(t0).toISOString(), sourceRevision: REV,
    profiles: { me: { eligible: N, checked: 0, complete: false, rows: [] }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } }
  }
  let prevQueueRarity = {
    schema: 'phantasmagoria/queue/1', kind: 'rarity', cycle: '2026-12', sourceRevision: REV,
    updatedAt: new Date(t0).toISOString(), outputHash: '0'.repeat(64), managed: true,
    profiles: { me: { eligible: N, checked: 0, remaining: N, complete: false, pending: N, blocked: 0, notFound: 0, inconclusive: 0 }, partner: { eligible: 0, checked: 0, remaining: 0, complete: true, pending: 0, blocked: 0, notFound: 0, inconclusive: 0 } },
    entries: {}
  }

  // 10 rodadas ao longo de 5 dias (incluindo um atraso de 12h no dia 2)
  const runOffsetsHours = [18, 28, 40, 52, 64, 76, 88, 100, 112, 124]
  let totalProactiveRenewals = 0
  for (const offsetH of runOffsetsHours) {
    const runIso = new Date(t0 + offsetH * HOUR).toISOString()
    const runMs = Date.parse(runIso)
    const heldMap = new Map()
    for (const r of prevObs.heldOffers?.profiles?.me || []) heldMap.set('me/' + r.id, r)
    for (const r of prevDaily.profiles.me.rows || []) heldMap.set('me/' + r.id, r)

    const groups = items.map(item => {
      const activeRow = heldMap.get(item.profileId)
      const tier = classifyTier(item, {
        inDaily: true, activeHighlight: !!activeRow, exceptionalHighlight: Boolean(activeRow?.exceptional),
        activeRare: false, hist: state.items[item.commerceKey], nowMs: runMs
      })
      const sched = state.schedule[item.commerceKey] || {}
      const lastMs = sched.lastCheckedAt ? Date.parse(sched.lastCheckedAt) : 0
      const windowMs = TIER_WINDOWS[tier]
      const ageMs = lastMs ? runMs - lastMs : Infinity
      return {
        commerceKey: item.commerceKey, asin: item.asin, isSteam: false, inDaily: true, activeRare: false,
        activeHighlight: !!activeRow, tier, maxPriority: item.priority, members: [item],
        lastCheckedAt: sched.lastCheckedAt || null, inBackoff: false, neverChecked: !lastMs,
        due: !lastMs || ageMs >= windowMs, overdueRatio: ageMs / windowMs, windowMs
      }
    })
    const batches = selectBatches({ groups }, { mode: 'daily', amazonBudget: 125 })
    totalProactiveRenewals += batches.amazon.length

    const freshAmazon = new Map()
    for (const g of batches.amazon) {
      const url = 'https://www.amazon.com.br/dp/' + g.asin
      const res = {
        status: 'available', available: true, price: 2490, listPrice: 3990, condition: 'new',
        url, store: 'amazon', storeLabel: 'Amazon Brasil', retailStock: true, checkedAt: runIso
      }
      freshAmazon.set(g.commerceKey, res)
      recordObservation(state, g.commerceKey, res, runIso)
    }

    const built = buildPublications({
      plan: { allItems: items, groups },
      revision: REV,
      state,
      prevDaily, prevRarity, prevObs, prevQueueDaily, prevQueueRarity,
      freshSteam: new Map(), freshAmazon, freshPublishers: new Map(),
      previousOosDaysByKey: new Map(), nowIso: runIso
    })
    prevDaily = built.files['curation/daily.json']
    prevObs = built.files['curation/observations.json']
    prevQueueDaily = built.files['curation/queue-daily.json']
    prevRarity = built.files['curation/rarity.json']
    prevQueueRarity = built.files['curation/queue-rarity.json']

    const visibleTotal = prevDaily.profiles.me.rows.length + (prevObs.heldOffers?.profiles?.me?.length || 0)
    const pricesTotal = Object.keys(prevObs.defaultChecks.me).length
    assert.equal(visibleTotal, N, `Queda inesperada na rodada +${offsetH}h: ${visibleTotal}/${N}`)
    assert.equal(pricesTotal, N, `Preços perdidos na rodada +${offsetH}h: ${pricesTotal}/${N}`)
  }
  assert(totalProactiveRenewals >= 600, 'Smoothing deve girar continuamente o acervo')

  // 7. Guardrail anti-apagão bloqueia queda abrupta sem reconsulta e aceita queda quando reconsultado
  const fakeDailyItems = Array.from({ length: 20 }, (_, i) => ({ profile: 'me', profileId: 'me/w' + i, id: 'w' + i, commerceKey: 'asin:B0000000' + String(i).padStart(2, '0') }))
  const fakePrevDaily = { profiles: { me: { rows: fakeDailyItems.map(x => ({ id: x.id })) }, partner: { rows: [] } } }
  const fakePrevObs = { heldOffers: { profiles: { me: [], partner: [] } }, defaultChecks: { me: Object.fromEntries(fakeDailyItems.map(x => [x.id, []])), partner: {} } }
  const collapsedDaily = { profiles: { me: { rows: [{ id: 'w0' }, { id: 'w1' }] }, partner: { rows: [] } } }
  const collapsedObs = { heldOffers: { profiles: { me: [], partner: [] } }, defaultChecks: { me: { w0: [] }, partner: {} } }

  assert.throws(
    () => assertNoCollapse({ prevDaily: fakePrevDaily, prevObs: fakePrevObs, dailyOut: collapsedDaily, obs: collapsedObs, dailyItems: fakeDailyItems, newFreshResults: new Map() }),
    /Guardrail anti-apagão/
  )

  const allRechecked = new Map(fakeDailyItems.map(x => [x.commerceKey, { status: 'unavailable' }]))
  assertNoCollapse({ prevDaily: fakePrevDaily, prevObs: fakePrevObs, dailyOut: collapsedDaily, obs: collapsedObs, dailyItems: fakeDailyItems, newFreshResults: allRechecked })

  console.log(`OK · Continuidade 9.9.0 (10 rodadas / 5 dias sem apagão, ${totalProactiveRenewals} renovações suaves, pacing, fail-closed e anti-apagão).`)
})().catch(e => {
  console.error(e)
  process.exitCode = 1
})

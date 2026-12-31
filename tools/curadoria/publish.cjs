'use strict'
// Constrói e valida todas as saídas públicas em curation/ preservando 100% de compatibilidade
// com o plugin Obsidian (9.4.3+), verifySnapshot, auditar-sync.cjs e resumo-curadoria.cjs.

const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const { HELD_TTL_MS, cycle, dailyFingerprint, verifySnapshot, verifyHeldOffers, liveSteam, resolved } = require('../curadoria-910.cjs')
const { orderSeries, currentRare, isUnreleased } = require('../fila-910.cjs')
const { allowed915, closed, steamOnly } = require('../evidencias-910.cjs')
const { evaluateOpportunity, collectSecondaryTriggers } = require('./opportunities.cjs')
const { updateContinuousRarity } = require('./rarity-engine.cjs')
const { computeStats, pruneState } = require('./history.cjs')
const { evaluateBoxEconomics } = require('./box-economics.cjs')
const { summarize, summarizeRarity } = require('../resumo-curadoria.cjs')

const PROFILES = ['me', 'partner']
const DAY_MS = 86400000
const MAX_FILE_BYTES = 5000000

const digest = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')

function reportQueue(entries) {
  return Object.fromEntries(PROFILES.map(p => {
    const list = Object.entries(entries).filter(([k]) => k.startsWith(p + '/')).map(([, x]) => x)
    const count = st => list.filter(x => x.status === st).length
    const verified = count('verified')
    const finished = list.filter(closed).length
    const retainedSteam = list.filter(e => e.result === 'steam').length
    const checked = verified + finished
    const eligible = list.length
    return [p, {
      eligible,
      checked,
      ...(retainedSteam ? { retainedSteam } : {}),
      ...(finished ? { verified, closed: finished } : {}),
      remaining: eligible - checked,
      complete: checked === eligible,
      pending: count('pending'),
      blocked: count('blocked'),
      notFound: count('notFound'),
      inconclusive: count('inconclusive')
    }]
  }))
}

function isProductUrl(url) {
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:' || u.port || u.username || u.password || u.hash) return false
    const h = u.hostname, p = u.pathname
    if (h === 'store.steampowered.com') return /^\/app\/[1-9]\d*(?:\/[^/]*)?\/?$/.test(p)
    if (h === 'amazon.com.br' || h.endsWith('.amazon.com.br')) return /\/(?:dp|gp\/product|gp\/aw\/d)\/[A-Z0-9]{10}(?:\/|$)/i.test(p)
    if (h === 'mercadolivre.com.br' || h.endsWith('.mercadolivre.com.br')) return /\/(?:p\/MLB\d+|up\/MLBU\d+|MLB-?\d+)(?:[-/]|$)/i.test(p)
    if (h === 'shopee.com.br' || h.endsWith('.shopee.com.br')) return /(?:-i\.|\/product\/)\d+[./]\d+\/?$/.test(p)
    if (h === 'estantevirtual.com.br' || h.endsWith('.estantevirtual.com.br')) return /^\/(?:livro|pdp|produto)\/[^/]+\/?$/.test(p)
    return false
  } catch { return false }
}

function buildAttempts(entries, period) {
  return {
    day: period,
    profiles: Object.fromEntries(PROFILES.map(p => {
      const out = { attempted: [], verified: [], blocked: [], notFound: [] }
      for (const [k, e] of Object.entries(entries)) {
        if (!k.startsWith(p + '/') || e.status === 'pending' || e.result === 'steam') continue
        const id = k.slice(p.length + 1)
        out.attempted.push(id)
        if (e.status !== 'inconclusive') out[e.status].push(id)
      }
      return [p, out]
    }))
  }
}

function trimLegacyRows(obs, nowMs) {
  const seen = new Map()
  obs.rows = (obs.rows || [])
    .filter(x => x?.checkedAt && nowMs - Date.parse(x.checkedAt) <= 90 * DAY_MS)
    .sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))
    .filter(x => {
      const k = `${x.profile}/${x.id}/${x.store}`
      seen.set(k, (seen.get(k) || 0) + 1)
      return seen.get(k) <= 20
    })
}

// O prazo de uma oferta é independente da virada da fila diária. Guardar os
// dados originais fora do daily/1 mantém o contrato dos clientes anteriores.
function carryForward({prevDaily, prevObs, prevQueueDaily, dailyItems, dailyEntries,
                       dailyRows, state, newFreshResults, nowIso, revision}) {
  const at = Date.parse(nowIso)
  const held = { schema: 'phantasmagoria/held-offers/1', generatedAt: nowIso,
    sourceRevision: revision, profiles: { me: [], partner: [] } }
  const old = prevObs?.heldOffers
  // Um lote de origem inconsistente não autoriza publicar uma seleção vazia.
  if (old) verifyHeldOffers(prevQueueDaily,prevDaily,old)
  const rows = new Map(), checks = new Map()
  for (const p of PROFILES) {
    if (old) for (const row of old.profiles[p]) rows.set(p + '/' + row.id, row)
    for (const row of prevDaily?.profiles?.[p]?.rows || []) rows.set(p + '/' + row.id, row)
  }
  for (const item of dailyItems) {
    const {profile:p, profileId:pid, id, commerceKey:key} = item
    const prior = prevQueueDaily?.entries?.[pid], current = dailyEntries[pid]
    if (!prior?.fp || prior.fp !== current?.fp || prior.suppress || current.suppress) continue
    const fresh = newFreshResults.get(key)
    if (fresh?.status === 'available' || fresh?.status === 'unavailable') continue
    const last = state.items[key]
    const usable = (entry, highlight) => {
      const checked = Date.parse(entry.checkedAt)
      if (!Number.isFinite(checked) || checked > at || !allowed915(item, entry.url)) return false
      if (highlight && (!isProductUrl(entry.url) || entry.validUntil || entry.store === 'Steam' ||
          entry.url.startsWith('https://store.steampowered.com/') || at - checked >= HELD_TTL_MS)) return false
      // Uma observação mais nova prevalece, inclusive a de indisponibilidade.
      if (last && Date.parse(last.lastCheckedAt) >= checked) {
        if (Date.parse(last.lastCheckedAt) > checked) return false
        if (last.lastAvailable === false && (highlight || entry.status === 'available')) return false
        if (last.lastUrl === entry.url && last.lastAvailable && last.lastPrice !== entry.price) return false
      }
      return true
    }
    const previous = prevObs?.defaultChecks?.[p]?.[id]
    if (Array.isArray(previous)) {
      const valid = previous.filter(x => item.defaults.includes(x.url) && usable(x,false))
      if (valid.length) checks.set(pid, structuredClone(valid))
    }
    if (!['pending','blocked','inconclusive'].includes(current.status) || dailyRows[p].has(id)) continue
    const row = rows.get(pid)
    if (!row) continue
    const offers = row.offers.filter(o => usable(o,true))
    if (offers.length) held.profiles[p].push(structuredClone({...row, offers}))
  }
  return {held, checks}
}

// Verificação prévia à gravação, inclusive quando nenhuma consulta foi feita.
function assertContinuity(expected, obs, links) {
  for (const [pid, values] of expected.checks) {
    const [p,id] = pid.split('/')
    assert.deepEqual(obs.defaultChecks[p][id], values, 'Preço anterior perdido sem nova verificação')
  }
  for (const p of PROFILES) {
    const rows = new Map((obs.heldOffers?.profiles[p] || []).map(row => [row.id,row]))
    for (const row of expected.held.profiles[p]) {
      assert.deepEqual(rows.get(row.id), row, 'Destaque válido removido em lote parcial')
      for (const offer of row.offers) {
        assert(links[p][row.id]?.includes(offer.url), 'Destaque retido sem destino válido')
      }
    }
  }
}

// Trava independente anti-apagão: impede sobrescrever uma seleção saudável com queda abrupta
// de destaques ou preços que não tenha sido explicada por reconsultas reais nesta rodada.
// Também evita deadlock na recuperação após uma queda prolongada da Apify: se houve reconsultas
// reais nesta rodada, apenas destaques que ainda estavam dentro de HELD_TTL_MS contam como perda inexplicada.
function assertNoCollapse({ prevDaily, prevObs, dailyOut, obs, dailyItems, newFreshResults, nowIso }) {
  const nowMs = nowIso ? Date.parse(nowIso) : NaN
  const dailyByPid = new Map(dailyItems.map(i => [i.profileId, i]))
  const recheckedPids = new Set()
  for (const item of dailyItems) {
    const fresh = newFreshResults.get(item.commerceKey)
    if (fresh && (fresh.status === 'available' || fresh.status === 'unavailable')) {
      recheckedPids.add(item.profileId)
    }
  }

  const prevHighlightRows = new Map()
  for (const p of PROFILES) {
    for (const r of prevObs?.heldOffers?.profiles?.[p] || []) if (dailyByPid.has(p + '/' + r.id)) prevHighlightRows.set(p + '/' + r.id, r)
    for (const r of prevDaily?.profiles?.[p]?.rows || []) if (dailyByPid.has(p + '/' + r.id)) prevHighlightRows.set(p + '/' + r.id, r)
  }
  const nextHighlightIds = new Set()
  for (const p of PROFILES) {
    for (const r of dailyOut?.profiles?.[p]?.rows || []) nextHighlightIds.add(p + '/' + r.id)
    for (const r of obs?.heldOffers?.profiles?.[p] || []) nextHighlightIds.add(p + '/' + r.id)
  }

  const prevTotal = prevHighlightRows.size
  const nextTotal = nextHighlightIds.size
  if (prevTotal >= 10) {
    let recheckedHighlights = 0
    let expiredNaturally = 0
    for (const [pid, row] of prevHighlightRows) {
      if (recheckedPids.has(pid)) {
        recheckedHighlights++
        continue
      }
      if (Number.isFinite(nowMs) && recheckedPids.size > 0 && !nextHighlightIds.has(pid)) {
        const allExpired = (row.offers || []).every(o => {
          if (o.validUntil) return Date.parse(o.validUntil) <= nowMs
          const t = Date.parse(o.checkedAt)
          return Number.isFinite(t) && nowMs - t >= HELD_TTL_MS
        })
        if (allExpired) expiredNaturally++
      }
    }
    const unexplainedDrop = prevTotal - nextTotal - recheckedHighlights - expiredNaturally
    if (unexplainedDrop > 0 && nextTotal < Math.ceil(prevTotal * 0.65)) {
      throw new Error(`Guardrail anti-apagão: destaques caíram de ${prevTotal} para ${nextTotal} (apenas ${recheckedHighlights} reconsultados nesta rodada)`)
    }
  }

  const prevCheckIds = new Set()
  const nextCheckIds = new Set()
  for (const p of PROFILES) {
    for (const id of Object.keys(prevObs?.defaultChecks?.[p] || {})) if (dailyByPid.has(p + '/' + id)) prevCheckIds.add(p + '/' + id)
    for (const id of Object.keys(obs?.defaultChecks?.[p] || {})) nextCheckIds.add(p + '/' + id)
  }
  if (prevCheckIds.size >= 20) {
    let recheckedChecks = 0
    for (const pid of prevCheckIds) if (recheckedPids.has(pid)) recheckedChecks++
    const unexplainedPriceDrop = prevCheckIds.size - nextCheckIds.size - recheckedChecks
    if (unexplainedPriceDrop > 0 && nextCheckIds.size < Math.ceil(prevCheckIds.size * 0.75)) {
      throw new Error(`Guardrail anti-apagão: preços observados caíram de ${prevCheckIds.size} para ${nextCheckIds.size} (apenas ${recheckedChecks} reconsultados)`)
    }
  }
}

function buildPublications({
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
  freshPublishers,
  previousOosDaysByKey,
  nowIso,
  allowCollapse = false
}) {
  const nowMs = Date.parse(nowIso)
  const todayCycle = cycle('daily', nowIso)
  const monthCycle = cycle('rarity', nowIso)

  const dailyItems = plan.allItems.filter(i => i.inDaily)
  const dailyLookup = new Map(dailyItems.map(i => [i.profileId, i]))

  // 1. Pré-calcular menor preço novo de LEGO/Figures entre os verificados (regra 9.1.5)
  const categoryMin = new Map()
  for (const item of dailyItems) {
    if (!['LEGO', 'Figures'].includes(item.media)) continue
    const res = freshAmazon.get(item.commerceKey)
    const price = res?.status === 'available' ? res.price : state.items[item.commerceKey]?.lastPrice
    const avail = res?.status === 'available' ? true : state.items[item.commerceKey]?.lastAvailable
    if (avail && Number.isSafeInteger(price)) {
      const gk = item.profile + '/' + item.media
      categoryMin.set(gk, Math.min(categoryMin.get(gk) ?? Infinity, price))
    }
  }

  // 2. Construir queue-daily.json, daily.json e atualizar observations.json
  const dailyEntries = {}
  const dailyRows = { me: new Map(), partner: new Map() }
  const obs = {
    schema: 'phantasmagoria/curation-observations/1',
    rows: structuredClone(prevObs?.rows || []),
    coverage: {
      me: structuredClone(prevObs?.coverage?.me || {}),
      partner: structuredClone(prevObs?.coverage?.partner || {})
    },
    defaultChecks: { me: {}, partner: {} },
    notified: structuredClone(prevObs?.notified || [])
  }

  const prevDailyRowMap = {
    me: new Map((prevDaily?.profiles?.me?.rows || []).map(r => [r.id, r])),
    partner: new Map((prevDaily?.profiles?.partner?.rows || []).map(r => [r.id, r]))
  }

  const newFreshResults = new Map([...freshSteam, ...freshAmazon])
  let verifiedTodayCount = 0

  for (const item of dailyItems) {
    const pid = item.profileId
    const fp = dailyFingerprint(item)
    const prevEntry = prevQueueDaily?.entries?.[pid]
    const sameFp = !prevEntry?.fp || prevEntry.fp === fp
    const prevRow = sameFp ? prevDailyRowMap[item.profile].get(item.id) : null
    const fresh = newFreshResults.get(item.commerceKey)

    // Caso A: Nova consulta real executada nesta rodada
    if (fresh) {
      if (fresh.status === 'available' || fresh.status === 'unavailable') {
        verifiedTodayCount++
        const histEntry = state.items[item.commerceKey]
        const stats = computeStats(histEntry || { points: [] }, nowMs)
        let row = fresh.status === 'available'
          ? evaluateOpportunity(
              { tier: item.tier },
              item,
              fresh,
              histEntry,
              stats,
              {
                previousOosDays: previousOosDaysByKey.get(item.commerceKey) || 0,
                categoryMinimum: categoryMin.get(item.profile + '/' + item.media)
              }
            )
          : null

        // Inteligência econômica para Boxes (aquisição parcial em modo 'auto' e prioridade por economia comprovada)
        if (item.isBox && fresh.status === 'available') {
          const economics = evaluateBoxEconomics(item, fresh.price, {
            itemsByProfileId: plan.itemsByProfileId,
            freshResults: newFreshResults,
            state,
            nowMs
          })
          const partialAuto = item.boxMeta?.boxMode === 'auto' && (item.boxMeta.ownedMemberIds?.length || 0) > 0
          if (partialAuto && !economics?.partialAcquisition?.recommended && !item.activeRare) {
            row = null
          } else if (row && economics?.savingsVsMissing && economics.savingsVsMissing.pct >= 15) {
            row = { ...row, opportunity: Math.min(100, row.opportunity + 5) }
          }
        }

        dailyEntries[pid] = {
          fp,
          status: 'verified',
          at: fresh.checkedAt,
          attempts: 1,
          result: 'checked',
          ...(row?.offers?.[0]?.validUntil ? { validUntil: row.offers[0].validUntil } : {})
        }
        if (row) dailyRows[item.profile].set(item.id, row)

        obs.coverage[item.profile][item.id] = fresh.checkedAt.slice(0, 10)
        obs.rows.push({
          profile: item.profile,
          id: item.id,
          checkedAt: fresh.checkedAt,
          store: fresh.storeLabel || 'Amazon Brasil',
          url: fresh.url,
          available: fresh.available,
          ...(fresh.available ? { price: fresh.price, condition: fresh.condition || 'new' } : {}),
          ...(fresh.available && fresh.shipping !== undefined ? { shipping: fresh.shipping } : {})
        })
        if (item.defaults.includes(fresh.url)) {
          obs.defaultChecks[item.profile][item.id] = [{
            url: fresh.url,
            checkedAt: fresh.checkedAt,
            status: fresh.available ? 'available' : 'unavailable',
            ...(fresh.available ? { price: fresh.price, condition: fresh.condition || 'new' } : {})
          }]
        }
        continue
      }

      // Falha temporária (blocked / inconclusive) -> preserva histórico e agenda retry
      const sched = state.schedule[item.commerceKey]
      const last = prevEntry?.status === 'verified' ? prevEntry.at : prevEntry?.last
      dailyEntries[pid] = {
        fp,
        status: fresh.status === 'blocked' ? 'blocked' : 'inconclusive',
        at: nowIso,
        attempts: sched?.attempts || 1,
        ...(sched?.retryAt ? { retryAt: sched.retryAt } : {}),
        ...(last ? { last } : {})
      }
      continue
    }

    // Caso B: Promoção Steam ainda dentro do prazo validUntil (dispensa oficial 9.3.5)
    if (sameFp && prevRow && prevEntry && liveSteam(prevRow, prevEntry, nowMs, item)) {
      const carriedFromPriorDay = cycle('daily', prevEntry.at) < todayCycle
      dailyEntries[pid] = {
        ...prevEntry,
        fp,
        result: carriedFromPriorDay ? 'steam' : prevEntry.result
      }
      const cleanSteamRow = structuredClone(prevRow)
      for (const o of cleanSteamRow.offers || []) if (o.store === 'Steam') delete o.shipping
      dailyRows[item.profile].set(item.id, cleanSteamRow)
      continue
    }

    // Caso C: Já verificado hoje em rodada anterior do mesmo dia (ex.: 08h preservado na rodada das 18h)
    if (sameFp && prevEntry && resolved(prevEntry) && prevEntry.result !== 'steam' && prevEntry.at && cycle('daily', prevEntry.at) === todayCycle) {
      const preservedEntry = { ...prevEntry, fp }
      delete preservedEntry.validUntil
      dailyEntries[pid] = preservedEntry
      if (prevRow) {
        const validOffers = (prevRow.offers || []).filter(o =>
          o.validUntil ? Date.parse(o.validUntil) > nowMs : (nowMs - Date.parse(o.checkedAt) < DAY_MS && allowed915(item, o.url))
        ).map(o => {
          const copy = structuredClone(o)
          if (copy.store === 'Steam') delete copy.shipping
          return copy
        })
        if (validOffers.length) dailyRows[item.profile].set(item.id, { ...structuredClone(prevRow), offers: validOffers })
      }
      continue
    }

    // Caso D: Item fora do lote desta passada (T1/T2 ainda em dia na janela adaptativa, ou pendente)
    const last = (sameFp && (prevEntry?.status === 'verified' ? prevEntry.at : prevEntry?.last)) ||
      state.schedule[item.commerceKey]?.lastCheckedAt || null
    dailyEntries[pid] = {
      fp,
      status: 'pending',
      ...(last ? { last } : {})
    }
  }

  // Evitar recomendações redundantes de Box e seus volumes individuais quando o Box já está destacado na diária
  for (const item of dailyItems) {
    if (!item.isBox || !dailyRows[item.profile].has(item.id)) continue
    if (item.boxMeta?.boxMode === 'single') continue
    for (const mid of item.boxMeta?.missingMemberIds || []) {
      dailyRows[item.profile].delete(mid)
    }
  }

  // Limpar coverage de IDs não mais elegíveis
  for (const p of PROFILES) {
    obs.coverage[p] = Object.fromEntries(
      Object.entries(obs.coverage[p] || {}).filter(([id]) => dailyLookup.has(p + '/' + id))
    )
  }

  const preserved = carryForward({prevDaily, prevObs, prevQueueDaily, dailyItems,
    dailyEntries, dailyRows, state, newFreshResults, nowIso, revision})
  for (const [pid, prices] of preserved.checks) {
    const {profile, id} = dailyLookup.get(pid)
    obs.defaultChecks[profile][id] = structuredClone(prices)
  }
  const heldById = new Map()
  for (const p of PROFILES) for (const row of preserved.held.profiles[p]) heldById.set(p + '/' + row.id, row)
  if (heldById.size) obs.heldOffers = structuredClone(preserved.held)

  // 3. Construir links.json a partir do mapa persistente + ofertas ativas
  const linksProfiles = { me: {}, partner: {} }
  for (const item of plan.allItems) {
    const urls = []
    const addUrl = u => {
      if (!u || urls.includes(u) || urls.length >= 12) return
      if (!isProductUrl(u) || !allowed915(item, u)) return
      if (item.media === 'Jogo' && steamOnly(item) && !u.startsWith('https://store.steampowered.com/app/')) return
      urls.push(u)
    }

    // Prioriza URLs de ofertas publicadas hoje em daily.json
    const activeRow = dailyRows[item.profile].get(item.id) || heldById.get(item.profileId)
    for (const o of activeRow?.offers || []) addUrl(o.url)

    // Adiciona links persistentes confirmados no estado adaptativo
    const stored = state.links?.[item.commerceKey] || {}
    for (const storeCode of ['steam', 'amazon', 'ml', 'ev', 'shopee']) {
      if (stored[storeCode]?.url) addUrl(stored[storeCode].url)
    }

    if (urls.length) linksProfiles[item.profile][item.id] = urls
  }

  // Garantir que nenhuma oferta de daily.json fique sem destino correspondente em links.json
  for (const p of PROFILES) {
    for (const [id, row] of dailyRows[p]) {
      const allowedUrls = new Set(linksProfiles[p][id] || [])
      const kept = row.offers.filter(o => allowedUrls.has(o.url))
      if (kept.length) row.offers = kept
      else dailyRows[p].delete(id)
    }
  }

  // Garantir consistência entre dailyEntries (validUntil / retainedSteam) e dailyRows após filtros de Box/links
  for (const [pid, entry] of Object.entries(dailyEntries)) {
    if (entry.result !== 'steam' && !Object.hasOwn(entry, 'validUntil')) continue
    const sep = pid.indexOf('/')
    const p = pid.slice(0, sep), id = pid.slice(sep + 1)
    const row = dailyRows[p].get(id)
    if (liveSteam(row, entry, nowMs)) continue
    if (entry.result === 'steam') {
      const last = entry.at || entry.last
      dailyEntries[pid] = { fp: entry.fp, status: 'pending', ...(last ? { last } : {}) }
    } else {
      delete entry.validUntil
    }
  }

  const dailyProfilesReport = reportQueue(dailyEntries)
  const dailyOut = {
    schema: 'phantasmagoria/curation/1',
    generatedAt: nowIso,
    sourceRevision: revision,
    profiles: Object.fromEntries(PROFILES.map(p => {
      const list = [...dailyRows[p].values()]
      orderSeries(list, row => dailyLookup.get(p + '/' + row.id))
      const { eligible, checked, complete } = dailyProfilesReport[p]
      return [p, { eligible, checked, complete, rows: list }]
    }))
  }

  // 4. Atualizar Raridade Contínua
  const rarityUpdate = updateContinuousRarity(
    plan, state, prevRarity, prevQueueRarity, freshAmazon, freshPublishers, nowIso
  )

  // Garantir fingerprints corretos de raridade (digest([item.identity])) e consistência com verifySnapshot
  const rarityEntries = {}
  for (const item of plan.allItems) {
    if (isUnreleased(item, nowMs)) continue
    const pid = item.profileId
    const fp = digest([item.identity])
    const raw = rarityUpdate.nextEntries[pid] || { fp, status: 'pending' }
    const entry = { ...raw, fp }
    const rareRow = rarityUpdate.rarityRowsByProfile[item.profile].get(item.id)
    if (entry.status === 'verified') {
      if (entry.result === 'rare') {
        if (!rareRow || rareRow.checkedAt !== entry.at) {
          // Selo divergiu ou expirou -> volta para pending sem fabricar nada
          rarityEntries[pid] = { fp, status: 'pending', ...(entry.at ? { last: entry.at } : {}) }
          continue
        }
      } else if (rareRow) {
        // Não permitir conflito entre common e selo raro ativo na mesma entrada
        rarityEntries[pid] = { fp, status: 'pending', ...(entry.at ? { last: entry.at } : {}) }
        continue
      }
    }
    rarityEntries[pid] = entry
  }

  const rarityProfilesReport = reportQueue(rarityEntries)
  const rarityOut = {
    schema: 'phantasmagoria/rarity/1',
    generatedAt: nowIso,
    sourceRevision: revision,
    profiles: Object.fromEntries(PROFILES.map(p => {
      const { eligible, checked, complete } = rarityProfilesReport[p]
      const list = [...rarityUpdate.rarityRowsByProfile[p].values()]
        .filter(row => Boolean(rarityEntries[p + '/' + row.id]))
      return [p, { eligible, checked, complete, rows: list }]
    }))
  }

  const excludedGames = [...new Set(prevQueueRarity?.excludedGames || prevQueueDaily?.excludedGames || [])].sort()

  const queueRarity = {
    schema: 'phantasmagoria/queue/1',
    kind: 'rarity',
    cycle: monthCycle,
    sourceRevision: revision,
    updatedAt: nowIso,
    outputHash: digest(rarityOut),
    managed: true,
    profiles: rarityProfilesReport,
    entries: rarityEntries,
    ...(excludedGames.length ? { excludedGames } : {})
  }

  // 5. Compactar observations.json e embutir estado adaptativo (zero arquivo extra em curation/)
  pruneState(state, new Set(plan.groups.map(g => g.commerceKey)), nowIso)
  obs.attempts = buildAttempts(dailyEntries, todayCycle)
  trimLegacyRows(obs, nowMs)
  obs.adaptive = state

  // Garantia de teto de 5 MB (se necessário, reduz rows legadas primeiro preservando adaptive)
  if (Buffer.byteLength(JSON.stringify(obs)) >= MAX_FILE_BYTES) {
    obs.rows = obs.rows.slice(0, 500)
  }

  // Calcular itens pendentes hoje que ainda estão em dia na janela do seu Tier (para o Diagnóstico 9.5.0)
  const groupByKey = new Map(plan.groups.map(g => [g.commerceKey, g]))
  const adaptiveFresh = { me: 0, partner: 0 }
  for (const item of dailyItems) {
    const entry = dailyEntries[item.profileId]
    if (!entry || entry.status !== 'pending') continue
    const g = groupByKey.get(item.commerceKey)
    if (g && !g.due && !g.inBackoff && g.lastCheckedAt) {
      adaptiveFresh[item.profile]++
    }
  }

  const queueDaily = {
    schema: 'phantasmagoria/queue/1',
    kind: 'daily',
    cycle: todayCycle,
    sourceRevision: revision,
    updatedAt: nowIso,
    outputHash: digest([dailyOut, obs]),
    managed: true,
    adaptiveFresh,
    profiles: dailyProfilesReport,
    entries: dailyEntries,
    ...(excludedGames.length ? { excludedGames } : {})
  }

  const linksOut = {
    schema: 'phantasmagoria/links/1',
    generatedAt: nowIso,
    profiles: linksProfiles
  }

  // 6. Auto-validação rigorosa antes de devolver qualquer arquivo
  assertContinuity(preserved, obs, linksProfiles)
  if (!allowCollapse) {
    assertNoCollapse({ prevDaily, prevObs, dailyOut, obs, dailyItems, newFreshResults, nowIso })
  }
  verifySnapshot(queueDaily, dailyOut, obs)
  verifySnapshot(queueRarity, rarityOut)
  const memFiles = {
    daily: dailyOut,
    rarity: rarityOut,
    links: linksOut,
    observations: obs,
    'queue-daily': queueDaily,
    'queue-rarity': queueRarity
  }
  const readMem = name => memFiles[name]
  summarize(readMem)
  summarizeRarity(readMem, nowMs)
  for (const [name, data] of Object.entries({ dailyOut, rarityOut, linksOut, obs, queueDaily, queueRarity })) {
    assert(Buffer.byteLength(JSON.stringify(data)) < MAX_FILE_BYTES, name + ' excederia 5 MB')
  }

  const secondaryTriggers = collectSecondaryTriggers(plan, state)

  return {
    files: {
      'curation/daily.json': dailyOut,
      'curation/rarity.json': rarityOut,
      'curation/links.json': linksOut,
      'curation/observations.json': obs,
      'curation/queue-daily.json': queueDaily,
      'curation/queue-rarity.json': queueRarity
    },
    summary: {
      verifiedTodayCount,
      dailyProfiles: dailyProfilesReport,
      rarityProfiles: rarityProfilesReport,
      dailyHighlights: dailyOut.profiles.me.rows.length + dailyOut.profiles.partner.rows.length,
      heldHighlights: (obs.heldOffers?.profiles?.me?.length || 0) + (obs.heldOffers?.profiles?.partner?.length || 0),
      activeRare: rarityOut.profiles.me.rows.length + rarityOut.profiles.partner.rows.length,
      linksCount: Object.keys(linksOut.profiles.me).length + Object.keys(linksOut.profiles.partner).length,
      auditQueue: rarityUpdate.auditQueue,
      secondaryTriggers
    }
  }
}

module.exports = { buildPublications, reportQueue, isProductUrl, carryForward, assertContinuity, assertNoCollapse }

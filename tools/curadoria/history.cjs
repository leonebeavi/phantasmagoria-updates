'use strict'
// Estado adaptativo persistente e histórico compacto por deltas (armazenado dentro de observations.json).
// Mantém até 365 dias de histórico real sem explodir o tamanho do JSON.
const { extractAsin, extractSteamAppId, commerceKey } = require('./tiers.cjs')

const DAY_MS = 86400000
const MAX_HISTORY_DAYS = 365
const MAX_POINTS_PER_ITEM = 90
const DELTA_THRESHOLD = 0.02 // 2% de variação mínima para registrar novo ponto de preço
const LINK_TTL_MS = 14 * DAY_MS

function dayNum(iso) {
  return Math.floor(Date.parse(iso) / DAY_MS)
}

function emptyState() {
  return {
    version: 1,
    updatedAt: null,
    items: {},      // commerceKey -> { points: [[dayNum, priceCents|null, avail01, storeCode]], coverPrice?, lastPrice?, lastAvailable?, lastStore?, lastUrl?, lastCondition?, oosSince?, consecutiveOosDays?, volatility? }
    schedule: {},   // commerceKey -> { lastCheckedAt, status, attempts, retryAt?, lastError? }
    links: {},      // commerceKey -> { [storeCode]: { url, checkedAt, physical? } }
    rarity: {},     // commerceKey -> { retailStockAt?, publisherUrl?, scarcitySince?, status? }
    metrics: { totalAmazonCallsMonth: 0, month: null }
  }
}

function normalizeStore(store) {
  const s = String(store || '').toLowerCase()
  if (s.includes('amazon')) return 'amazon'
  if (s.includes('mercado livre') || s === 'ml') return 'ml'
  if (s.includes('estante virtual') || s === 'ev') return 'ev'
  if (s.includes('shopee')) return 'shopee'
  if (s.includes('steam')) return 'steam'
  return 'ref'
}

function storeFromUrl(url) {
  try {
    const h = new URL(url).hostname.toLowerCase()
    if (h === 'store.steampowered.com') return 'steam'
    if (h === 'amazon.com.br' || h.endsWith('.amazon.com.br')) return 'amazon'
    if (h === 'mercadolivre.com.br' || h.endsWith('.mercadolivre.com.br')) return 'ml'
    if (h === 'estantevirtual.com.br' || h.endsWith('.estantevirtual.com.br')) return 'ev'
    if (h === 'shopee.com.br' || h.endsWith('.shopee.com.br')) return 'shopee'
    return 'ref'
  } catch { return 'ref' }
}

// Faz bootstrap automático a partir dos arquivos atuais na primeira execução, sem perder histórico ou links.
function loadOrBootstrapState(obs, linksDoc, queueDaily, allItems, nowIso) {
  if (obs?.adaptive && obs.adaptive.version === 1) {
    return structuredClone(obs.adaptive)
  }
  const state = emptyState()
  state.updatedAt = nowIso
  state.metrics.month = nowIso.slice(0, 7)

  const byPid = new Map()
  for (const item of allItems) {
    byPid.set(item.profile + '/' + item.id, commerceKey(item))
  }

  // 1. Importar observações anteriores
  const rows = [...(obs?.rows || [])].sort((a, b) => Date.parse(a.checkedAt) - Date.parse(b.checkedAt))
  for (const r of rows) {
    const cKey = byPid.get(r.profile + '/' + r.id)
    if (!cKey) continue
    const store = normalizeStore(r.store)
    if (store === 'ref') {
      if (r.available && Number.isSafeInteger(r.price)) {
        state.items[cKey] ??= { points: [] }
        state.items[cKey].coverPrice = state.items[cKey].coverPrice || r.price
      }
      continue
    }
    recordObservation(state, cKey, {
      store,
      url: r.url,
      available: !!r.available,
      price: r.available ? r.price : null,
      condition: r.condition || 'new',
      checkedAt: r.checkedAt
    }, nowIso)
  }

  // 2. Importar links já validados em curation/links.json
  const linksAt = linksDoc?.generatedAt || nowIso
  for (const p of ['me', 'partner']) {
    for (const [id, urls] of Object.entries(linksDoc?.profiles?.[p] || {})) {
      const cKey = byPid.get(p + '/' + id)
      if (!cKey || !Array.isArray(urls)) continue
      for (const url of urls) {
        const sc = storeFromUrl(url)
        if (sc === 'ref') continue
        state.links[cKey] ??= {}
        state.links[cKey][sc] ??= { url, checkedAt: linksAt }
      }
    }
  }

  // 3. Importar agenda básica da fila diária anterior
  for (const [pid, e] of Object.entries(queueDaily?.entries || {})) {
    const cKey = byPid.get(pid)
    if (!cKey || !e?.at) continue
    const prev = state.schedule[cKey]
    if (!prev || Date.parse(e.at) > Date.parse(prev.lastCheckedAt || 0)) {
      state.schedule[cKey] = {
        lastCheckedAt: e.at,
        status: e.status === 'verified' ? 'ok' : e.status,
        attempts: e.attempts || 1
      }
    }
  }

  return state
}

function computeStats(entry, nowMs) {
  const cutoff180 = Math.floor((nowMs - 180 * DAY_MS) / DAY_MS)
  const cutoff30 = Math.floor((nowMs - 30 * DAY_MS) / DAY_MS)
  const cutoff90 = Math.floor((nowMs - 90 * DAY_MS) / DAY_MS)

  const prices180 = []
  const prices90 = []
  const prices30 = []
  let wasUnavailableBefore = false

  for (const pt of entry.points || []) {
    const [d, price, avail] = pt
    if (avail === 0 && d >= cutoff90) wasUnavailableBefore = true
    if (avail === 1 && Number.isSafeInteger(price) && price > 0) {
      if (d >= cutoff180) prices180.push(price)
      if (d >= cutoff90) prices90.push(price)
      if (d >= cutoff30) prices30.push(price)
    }
  }

  const median = arr => {
    if (!arr.length) return null
    const s = [...arr].sort((a, b) => a - b)
    const m = Math.floor(s.length / 2)
    return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)
  }

  const min30d = prices30.length ? Math.min(...prices30) : null
  const min180d = prices180.length ? Math.min(...prices180) : null
  const median90d = median(prices90)

  let volatility = 0
  if (prices90.length >= 2 && median90d > 0) {
    const spread = (Math.max(...prices90) - Math.min(...prices90)) / median90d
    volatility = Math.round(spread * 1000) / 1000
  }

  return {
    min30d,
    min180d,
    median90d,
    sampleCount90d: prices90.length,
    volatility,
    wasUnavailableBefore
  }
}

// Registra uma observação normalizada com compressão por deltas e atualiza estatísticas/links.
function recordObservation(state, cKey, obs, nowIso) {
  const nowMs = Date.parse(nowIso)
  const checkedAt = obs.checkedAt || nowIso
  const d = dayNum(checkedAt)
  const cutoff = dayNum(nowIso) - MAX_HISTORY_DAYS

  const entry = state.items[cKey] ??= { points: [] }
  entry.points = (entry.points || []).filter(pt => pt[0] >= cutoff)

  const availBit = obs.available ? 1 : 0
  const price = obs.available && Number.isSafeInteger(obs.price) ? obs.price : null
  const lastPt = entry.points[entry.points.length - 1]

  const changedAvail = !lastPt || lastPt[2] !== availBit
  const changedPrice = price !== null && (
    !lastPt || lastPt[1] === null ||
    Math.abs(price - lastPt[1]) / Math.max(1, lastPt[1]) >= DELTA_THRESHOLD
  )
  const changedStore = !lastPt || lastPt[3] !== obs.store
  const stalePoint = !lastPt || (d - lastPt[0]) >= 30 // checkpoint mensal mesmo se preço idêntico

  if (changedAvail || changedPrice || changedStore || stalePoint) {
    if (lastPt && lastPt[0] === d && lastPt[3] === obs.store) {
      entry.points[entry.points.length - 1] = [d, price, availBit, obs.store]
    } else {
      entry.points.push([d, price, availBit, obs.store])
      if (entry.points.length > MAX_POINTS_PER_ITEM) {
        entry.points = entry.points.slice(-MAX_POINTS_PER_ITEM)
      }
    }
  }

  if (obs.listPrice && Number.isSafeInteger(obs.listPrice) && obs.listPrice > 0) {
    if (!entry.coverPrice || obs.officialCover) entry.coverPrice = obs.listPrice
  }

  // Atualiza estado de estoque e contagem de dias sem estoque (para Raridade Contínua)
  if (obs.available) {
    entry.lastAvailableAt = checkedAt
    entry.oosSince = null
    entry.consecutiveOosDays = 0
  } else if (obs.status === 'unavailable' || obs.available === false) {
    if (!entry.oosSince) entry.oosSince = checkedAt
    entry.consecutiveOosDays = Math.max(1, Math.floor((nowMs - Date.parse(entry.oosSince)) / DAY_MS))
  }

  entry.lastCheckedAt = checkedAt
  entry.lastAvailable = obs.available
  entry.lastPrice = price
  entry.lastStore = obs.store
  entry.lastUrl = obs.url || entry.lastUrl || null
  entry.lastCondition = obs.condition || 'new'
  if (obs.shipping !== undefined) entry.lastShipping = obs.shipping
  if (obs.sellerName) entry.lastSeller = String(obs.sellerName).slice(0, 60)
  if (obs.sellerTrusted !== undefined) entry.lastSellerTrusted = !!obs.sellerTrusted

  const stats = computeStats(entry, nowMs)
  entry.min30d = stats.min30d
  entry.min180d = stats.min180d
  entry.median90d = stats.median90d
  entry.volatility = stats.volatility

  // Atualiza mapa persistente de links confirmados (apenas para lojas aprovadas e disponíveis)
  if (obs.available && obs.url && ['amazon', 'ml', 'ev', 'shopee', 'steam'].includes(obs.store)) {
    state.links[cKey] ??= {}
    state.links[cKey][obs.store] = {
      url: obs.url,
      checkedAt,
      ...(obs.physical ? { physical: true } : {})
    }
  } else if (obs.available === false && obs.removeLink && state.links[cKey]?.[obs.store]) {
    // Só remove o link quando confirmado 404 / removido definitivamente
    delete state.links[cKey][obs.store]
  }

  // Atualiza agenda
  state.schedule[cKey] = {
    lastCheckedAt: checkedAt,
    status: obs.available ? 'ok' : 'unavailable',
    attempts: 1
  }

  return stats
}

function recordFailure(state, cKey, status, nowIso, reason) {
  const prev = state.schedule[cKey] || {}
  const attempts = (prev.status === status ? (prev.attempts || 0) : 0) + 1
  const backoffHours = Math.min(24, Math.pow(2, attempts)) // 2h, 4h, 8h, 16h, 24h
  state.schedule[cKey] = {
    lastCheckedAt: prev.lastCheckedAt || null,
    status,
    attempts,
    retryAt: new Date(Date.parse(nowIso) + backoffHours * 3600000).toISOString(),
    lastError: String(reason || status).slice(0, 80)
  }
}

function pruneState(state, activeKeysSet, nowIso) {
  const nowMs = Date.parse(nowIso)
  const month = nowIso.slice(0, 7)
  if (state.metrics?.month !== month) {
    const prevBlocked = state.metrics?.consecutiveBlockedRuns || 0
    state.metrics = { totalAmazonCallsMonth: 0, month, ...(prevBlocked ? { consecutiveBlockedRuns: prevBlocked } : {}) }
  }
  for (const mapName of ['items', 'schedule', 'links', 'rarity']) {
    const map = state[mapName] || {}
    for (const k of Object.keys(map)) {
      if (!activeKeysSet.has(k)) delete map[k]
    }
  }
  // Expirar links não confirmados há mais de LINK_TTL_MS apenas se forem de marketplace volátil (ML/Shopee/EV)
  for (const [cKey, byStore] of Object.entries(state.links || {})) {
    for (const [store, info] of Object.entries(byStore)) {
      if (store === 'steam' || store === 'amazon') continue // URLs canônicas por AppID/ASIN
      if (info.checkedAt && nowMs - Date.parse(info.checkedAt) > LINK_TTL_MS) {
        delete byStore[store]
      }
    }
    if (!Object.keys(byStore).length) delete state.links[cKey]
  }
  state.updatedAt = nowIso
}

module.exports = {
  LINK_TTL_MS,
  emptyState,
  normalizeStore,
  storeFromUrl,
  loadOrBootstrapState,
  computeStats,
  recordObservation,
  recordFailure,
  pruneState
}

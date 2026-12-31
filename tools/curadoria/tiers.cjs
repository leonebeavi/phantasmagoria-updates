'use strict'
// Classificador adaptativo de Tiers (T0–T3) e planejador de lotes com deduplicação entre perfis.
const { createHash } = require('node:crypto')
const { buildQueue, currentRare } = require('../fila-910.cjs')
const { steamOnly } = require('../evidencias-910.cjs')

const HOUR = 3600000
const DAY = 24 * HOUR

// Janelas de frescor por Tier (ms) — todas com margem confortável abaixo de HELD_TTL_MS (96h)
const TIER_WINDOWS = {
  T0: 48 * HOUR,       // Crítico: raros, favoritos, próximo vol, ofertas excepcionais, Steam ($0)
  T1: 66 * HOUR,       // Alta: demais destaques ativos, janela de lançamento (-3d a +7d), alta afinidade, voláteis ou recém-esgotados
  T2: 84 * HOUR,       // Média: restante da fila diária estável
  T3: 30 * DAY         // Cauda longa: volumes futuros fora da sequência / ainda não lançados
}

const TIER_ORDER = { T0: 0, T1: 1, T2: 2, T3: 3 }

function extractAsin(item) {
  if (item.identifiers?.asin && /^[A-Z0-9]{10}$/i.test(item.identifiers.asin)) {
    return item.identifiers.asin.toUpperCase()
  }
  for (const url of item.defaults || []) {
    const m = url.match(/^https:\/\/(?:[\w-]+\.)?amazon\.com\.br\/(?:[^?#]*\/)?(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?#]|$)/i)
    if (m) return m[1].toUpperCase()
  }
  return null
}

function extractSteamAppId(item) {
  if (item.identifiers?.steamAppId && /^[1-9]\d{0,9}$/.test(item.identifiers.steamAppId)) {
    return String(item.identifiers.steamAppId)
  }
  for (const url of item.defaults || []) {
    const m = url.match(/^https:\/\/store\.steampowered\.com\/app\/([1-9]\d{0,9})(?:\/|$)/)
    if (m) return m[1]
  }
  return null
}

// Chave comercial canônica compartilhada entre perfis me/partner para evitar consultas duplicadas.
function commerceKey(item) {
  if (item.media === 'Jogo') {
    const appId = extractSteamAppId(item)
    if (appId) return 'steam:' + appId
  }
  const asin = extractAsin(item)
  if (asin) return 'asin:' + asin
  const isbn = String(item.identifiers?.isbn || '').replace(/[^0-9X]/gi, '').toUpperCase()
  if (isbn.length === 10 || isbn.length === 13) return 'isbn:' + isbn
  const code = String(item.identifiers?.productCode || '').trim().toUpperCase()
  if (code) return 'code:' + item.media.toLowerCase() + ':' + code
  return 'ed:' + createHash('sha256').update(item.identity).digest('hex').slice(0, 16)
}

function releaseNear(release, nowMs) {
  if (typeof release !== 'string') return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release)) return false
  const t = Date.parse(release + 'T12:00:00Z')
  if (!Number.isFinite(t)) return false
  const diff = nowMs - t
  // De 3 dias antes até 7 dias depois do lançamento
  return diff >= -3 * DAY && diff <= 7 * DAY
}

function futureRelease(release, nowMs) {
  if (typeof release !== 'string') return false
  if (/^\d{4}-\d{2}-\d{2}$/.test(release)) return Date.parse(release + 'T00:00:00Z') > nowMs + 3 * DAY
  if (/^\d{4}-\d{2}$/.test(release)) {
    const [y, m] = release.split('-').map(Number)
    return Date.UTC(y, m - 1, 1) > nowMs + 3 * DAY
  }
  return false
}

function classifyTier(item, ctx) {
  const { inDaily, activeHighlight, exceptionalHighlight, activeRare, hist, nowMs } = ctx
  const isSteam = steamOnly(item)
  const isFuture = futureRelease(item.release, nowMs) || item.releaseStatus === 'announced'

  // Fora do recorte diário de sequência (volumes distantes) -> T3 (salvo raro vigente)
  if (!inDaily && !activeRare) return 'T3'

  // Steam custa $0 (API oficial em lote) -> sempre T0 (salvo promoção com validUntil ainda ativa)
  if (isSteam) return 'T0'

  // Raros vigentes, ofertas excepcionais, favoritos/próximo volume
  if (exceptionalHighlight || activeRare) return 'T0'
  if (item.seriesPriority >= 2) return 'T0' // próximo volume ou raro excepcional na série
  if (item.priority >= 550) return 'T0'     // favorito + alta afinidade ou combinação forte

  // Demais destaques ativos (daily ou heldOffers) mantêm alta prioridade em T1 (nunca caem para T2/T3)
  if (activeHighlight) return 'T1'

  // Lançamento distante ainda sem venda
  if (isFuture && !activeHighlight) return 'T3'

  // Alta relevância: janela de lançamento (-3d a +7d), alta afinidade, volatilidade recente ou recém-esgotado
  if (releaseNear(item.release, nowMs)) return 'T1'
  if (item.priority >= 400) return 'T1'
  if (hist && (hist.volatility >= 0.08 || (hist.consecutiveOosDays > 0 && hist.consecutiveOosDays <= 30))) return 'T1'

  return 'T2'
}

function isSteamHeld(activeRow, nowMs) {
  const offer = activeRow?.offers?.[0]
  if (!offer?.validUntil) return false
  const end = Date.parse(offer.validUntil)
  return Number.isFinite(end) && end > nowMs
}

// Constrói o plano adaptativo deduplicado por chave comercial.
async function buildAdaptivePlan(read, options = {}) {
  const nowMs = Date.parse(options.now || new Date().toISOString())
  const nowIso = new Date(nowMs).toISOString()
  const rarity = options.rarity || read('curation/rarity.json')
  const daily = options.daily || read('curation/daily.json')
  const state = options.state || { items: {}, schedule: {} }
  const excludedSet = new Set(options.excludedGames || [])

  const [rawAll, rawDaily] = await Promise.all([
    buildQueue(read, { rarity, now: nowIso, daily: false }),
    buildQueue(read, { rarity, now: nowIso, daily: true })
  ])

  const filterGame = item => {
    if (item.media !== 'Jogo') return true
    const fp = createHash('sha256').update(JSON.stringify([item.identity])).digest('hex')
    return !excludedSet.has(fp)
  }

  const allItems = rawAll.filter(filterGame)
  const dailySet = new Set(rawDaily.filter(filterGame).map(i => i.profile + '/' + i.id))

  const rareSet = new Set()
  for (const p of ['me', 'partner']) {
    for (const row of rarity?.profiles?.[p]?.rows || []) {
      if (currentRare(row, nowMs)) rareSet.add(p + '/' + row.id)
    }
  }

  const heldOffers = options.heldOffers || options.observations?.heldOffers || null
  const highlightMap = new Map()
  for (const p of ['me', 'partner']) {
    for (const row of heldOffers?.profiles?.[p] || []) {
      highlightMap.set(p + '/' + row.id, row)
    }
    for (const row of daily?.profiles?.[p]?.rows || []) {
      highlightMap.set(p + '/' + row.id, row)
    }
  }

  // Agrupar perfis por commerceKey para consultar cada edição comercial apenas 1 vez
  const groups = new Map()
  const itemsByProfileId = new Map()

  for (const item of allItems) {
    const pid = item.profile + '/' + item.id
    const cKey = commerceKey(item)
    const activeRow = highlightMap.get(pid)
    const activeRare = rareSet.has(pid)
    const inDaily = dailySet.has(pid)
    const hist = state.items?.[cKey]
    const tier = classifyTier(item, {
      inDaily,
      activeHighlight: !!activeRow,
      exceptionalHighlight: Boolean(activeRow?.exceptional),
      activeRare,
      hist,
      nowMs
    })

    const enriched = {
      ...item,
      profileId: pid,
      commerceKey: cKey,
      asin: extractAsin(item),
      steamAppId: extractSteamAppId(item),
      isSteam: steamOnly(item),
      inDaily,
      activeRare,
      activeHighlight: !!activeRow,
      steamHeld: isSteamHeld(activeRow, nowMs),
      tier
    }
    itemsByProfileId.set(pid, enriched)

    if (!groups.has(cKey)) {
      groups.set(cKey, {
        commerceKey: cKey,
        asin: enriched.asin,
        steamAppId: enriched.steamAppId,
        isSteam: enriched.isSteam,
        isBox: Boolean(item.isBox),
        volumeCount: item.boxMeta?.totalVolumes || 1,
        shortLinks: item.boxMeta?.shortLinks ? [...item.boxMeta.shortLinks] : [],
        isbn: item.identifiers?.isbn || null,
        productCode: item.identifiers?.productCode || null,
        media: item.media,
        title: item.title,
        publisher: item.identifiers?.publisher || null,
        tier,
        maxPriority: item.priority,
        inDaily,
        activeRare,
        activeHighlight: !!activeRow,
        steamHeld: enriched.steamHeld,
        members: [enriched]
      })
    } else {
      const g = groups.get(cKey)
      g.members.push(enriched)
      if (TIER_ORDER[tier] < TIER_ORDER[g.tier]) g.tier = tier
      g.maxPriority = Math.max(g.maxPriority, item.priority)
      g.inDaily = g.inDaily || inDaily
      g.activeRare = g.activeRare || activeRare
      g.activeHighlight = g.activeHighlight || !!activeRow
      g.steamHeld = g.steamHeld && enriched.steamHeld
      if (item.isBox) {
        g.isBox = true
        g.volumeCount = Math.max(g.volumeCount || 1, item.boxMeta?.totalVolumes || 1)
      }
      if (item.boxMeta?.shortLinks?.length) {
        g.shortLinks = [...new Set([...(g.shortLinks || []), ...item.boxMeta.shortLinks])]
      }
      if (!g.asin && enriched.asin) g.asin = enriched.asin
      if (!g.steamAppId && enriched.steamAppId) g.steamAppId = enriched.steamAppId
    }
  }

  // Calcular vencimento (due) de cada grupo comercial
  const allGroups = []
  for (const g of groups.values()) {
    const sched = state.schedule?.[g.commerceKey] || {}
    const lastCheckedMs = sched.lastCheckedAt ? Date.parse(sched.lastCheckedAt) : 0
    const retryAtMs = sched.retryAt ? Date.parse(sched.retryAt) : 0
    const windowMs = TIER_WINDOWS[g.tier]
    const ageMs = lastCheckedMs ? nowMs - lastCheckedMs : Infinity
    const inBackoff = retryAtMs > nowMs
    const neverChecked = !lastCheckedMs

    const expiringSoon = Boolean(g.activeHighlight && !g.steamHeld && Number.isFinite(ageMs) && ageMs >= 72 * HOUR)
    let due = !inBackoff && (neverChecked || ageMs >= windowMs || expiringSoon)
    if (g.isSteam && g.steamHeld) due = false

    const overdueRatio = Number.isFinite(ageMs) ? ageMs / windowMs : 999
    allGroups.push({
      ...g,
      lastCheckedAt: sched.lastCheckedAt || null,
      lastStatus: sched.status || 'pending',
      retryAt: sched.retryAt || null,
      inBackoff,
      neverChecked,
      expiringSoon,
      due,
      overdueRatio,
      windowMs
    })
  }

  // Ordenação determinística: destaques perto de expirar (>= 72h) primeiro, depois T0 -> T1 -> T2 -> T3,
  // destaques ativos, raros, nunca verificados, maior atraso, maior prioridade
  allGroups.sort((a, b) =>
    Number(b.expiringSoon) - Number(a.expiringSoon) ||
    TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
    Number(b.activeHighlight) - Number(a.activeHighlight) ||
    Number(b.activeRare) - Number(a.activeRare) ||
    Number(b.neverChecked) - Number(a.neverChecked) ||
    b.overdueRatio - a.overdueRatio ||
    b.maxPriority - a.maxPriority ||
    a.commerceKey.localeCompare(b.commerceKey)
  )

  return { nowIso, nowMs, allItems: [...itemsByProfileId.values()], itemsByProfileId, groups: allGroups }
}

// Seleciona lotes por coletor respeitando orçamento pago (Amazon) e rodando gratuitos (Steam) livremente.
// No modo daily, aplica preenchimento proativo (smoothing) para espalhar renovações e evitar vencimentos em massa.
function selectBatches(plan, options = {}) {
  const mode = options.mode || 'daily'
  const force = Boolean(options.force)
  const amazonBudget = Number.isFinite(options.amazonBudget) ? options.amazonBudget : 40
  const proactive = options.proactive !== false && mode === 'daily' && !force
  const proactiveMinRatio = Number.isFinite(options.proactiveMinRatio) ? options.proactiveMinRatio : 0.5

  const steam = []
  const amazon = []
  const pickedKeys = new Set()
  const needsSecondary = [] // sem ASIN/Steam ou esgotados/raros para revisão/fontes secundárias

  for (const g of plan.groups) {
    // Modo sync-trigger prioriza apenas itens nunca verificados ou promovidos a T0
    if (mode === 'sync-trigger' && !g.neverChecked && g.tier !== 'T0') continue

    if (g.isSteam) {
      if (g.steamAppId && (force || (!g.steamHeld && (g.due || mode === 'daily')))) steam.push(g)
      continue
    }

    if (g.asin) {
      const eligibleByDue = force ? (g.inDaily || g.activeRare) : g.due
      if (eligibleByDue && amazon.length < amazonBudget) {
        if (mode !== 'rarity' || g.activeRare || g.tier === 'T0' || g.tier === 'T3' || g.overdueRatio >= 1) {
          amazon.push(g)
          pickedKeys.add(g.commerceKey)
        }
      }
    } else if (g.inDaily || g.activeRare) {
      needsSecondary.push({ commerceKey: g.commerceKey, media: g.media, tier: g.tier, reason: 'missing_asin' })
    }
  }

  // Smoothing proativo: se sobrou orçamento na rodada diária, adianta itens ativos que já passaram
  // de 50% da sua janela de frescor (priorizando destaques ativos e mais antigos), eliminando efeito manada.
  if (proactive && amazon.length < amazonBudget) {
    const candidates = plan.groups
      .filter(g =>
        !g.isSteam &&
        g.asin &&
        !pickedKeys.has(g.commerceKey) &&
        !g.inBackoff &&
        (g.inDaily || g.activeRare) &&
        g.tier !== 'T3' &&
        g.overdueRatio >= proactiveMinRatio
      )
      .sort((a, b) =>
        Number(b.activeHighlight) - Number(a.activeHighlight) ||
        b.overdueRatio - a.overdueRatio ||
        TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
        b.maxPriority - a.maxPriority ||
        a.commerceKey.localeCompare(b.commerceKey)
      )
    for (const g of candidates) {
      if (amazon.length >= amazonBudget) break
      amazon.push(g)
      pickedKeys.add(g.commerceKey)
    }
  }

  return { steam, amazon, needsSecondary }
}

function tierSummary(plan) {
  const stats = {
    T0: { total: 0, fresh: 0, due: 0, blocked: 0 },
    T1: { total: 0, fresh: 0, due: 0, blocked: 0 },
    T2: { total: 0, fresh: 0, due: 0, blocked: 0 },
    T3: { total: 0, fresh: 0, due: 0, blocked: 0 }
  }
  for (const g of plan.groups) {
    const s = stats[g.tier]
    s.total++
    if (g.inBackoff && g.lastStatus === 'blocked') s.blocked++
    else if (g.due) s.due++
    else s.fresh++
  }
  return stats
}

module.exports = {
  TIER_WINDOWS,
  TIER_ORDER,
  extractAsin,
  extractSteamAppId,
  commerceKey,
  classifyTier,
  buildAdaptivePlan,
  selectBatches,
  tierSummary
}

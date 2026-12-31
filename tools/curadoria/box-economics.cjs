'use strict'
// Inteligência econômica para Boxes: compara preço total do Box com volumes individuais
// e volumes faltantes usando exclusivamente preços confiáveis, novos e comparáveis.
// Nunca fabrica economia comprovada quando faltam dados nem cria promoção artificial.

const DAY_MS = 86400000
const DEFAULT_MAX_AGE_DAYS = 30

function isFreshTimestamp(iso, nowMs, maxAgeDays = DEFAULT_MAX_AGE_DAYS) {
  if (typeof iso !== 'string') return false
  const t = Date.parse(iso)
  if (!Number.isFinite(t) || t > nowMs + 300000) return false
  return (nowMs - t) <= maxAgeDays * DAY_MS
}

function resolveMemberState(memberId, profile, ctx) {
  const { itemsByProfileId, freshResults, state, rareSet, nowMs, maxAgeDays = DEFAULT_MAX_AGE_DAYS } = ctx
  const pid = profile + '/' + memberId
  const item = itemsByProfileId?.get(pid)
  const rare = Boolean(rareSet?.has(pid) || item?.activeRare)
  const cKey = item?.commerceKey || ctx.memberCommerceKeys?.get(pid) || null
  if (!cKey) {
    return { id: memberId, reliable: false, available: false, unavailable: false, price: null, rare }
  }

  const fresh = freshResults?.get(cKey)
  if (fresh) {
    if (fresh.status === 'available' && fresh.available) {
      const reliable = Number.isSafeInteger(fresh.price) && fresh.price > 0 &&
        (fresh.condition || 'new') === 'new' && fresh.sellerTrusted !== false
      return { id: memberId, reliable, available: true, unavailable: false, price: reliable ? fresh.price : null, rare }
    }
    if (fresh.status === 'unavailable' || fresh.available === false) {
      return { id: memberId, reliable: false, available: false, unavailable: true, price: null, rare }
    }
  }

  const hist = state?.items?.[cKey]
  if (hist && isFreshTimestamp(hist.lastCheckedAt, nowMs, maxAgeDays)) {
    if (hist.lastAvailable === true) {
      const reliable = Number.isSafeInteger(hist.lastPrice) && hist.lastPrice > 0 &&
        (hist.lastCondition || 'new') === 'new' && hist.lastSellerTrusted !== false
      return { id: memberId, reliable, available: true, unavailable: false, price: reliable ? hist.lastPrice : null, rare }
    }
    if (hist.lastAvailable === false) {
      return { id: memberId, reliable: false, available: false, unavailable: true, price: null, rare }
    }
  }

  return { id: memberId, reliable: false, available: false, unavailable: false, price: null, rare }
}

function summarizeGroup(ids, profile, ctx) {
  let sum = 0
  let pricedCount = 0
  let availableCount = 0
  let unavailableCount = 0
  let rareCount = 0

  for (const id of ids) {
    const st = resolveMemberState(id, profile, ctx)
    if (st.rare) rareCount++
    if (st.available) availableCount++
    if (st.unavailable) unavailableCount++
    if (st.reliable && Number.isSafeInteger(st.price)) {
      sum += st.price
      pricedCount++
    }
  }

  const totalCount = ids.length
  const complete = totalCount > 0 && pricedCount === totalCount
  return {
    sum: complete ? sum : null,
    partialSum: pricedCount > 0 ? sum : null,
    pricedCount,
    totalCount,
    complete,
    availableCount,
    unavailableCount,
    rareCount
  }
}

function computeSavings(referenceSum, boxPrice) {
  if (!Number.isSafeInteger(referenceSum) || referenceSum <= 0 || !Number.isSafeInteger(boxPrice) || boxPrice <= 0) {
    return null
  }
  const cents = referenceSum - boxPrice
  const pct = Math.round((cents / referenceSum) * 1000) / 10
  return { cents, pct }
}

function evaluateBoxEconomics(boxItem, boxPriceCents, ctx = {}) {
  const meta = boxItem?.boxMeta
  if (!meta || !Number.isSafeInteger(boxPriceCents) || boxPriceCents <= 0) return null

  const nowMs = Number.isFinite(ctx.nowMs) ? ctx.nowMs : Date.now()
  const resolvedCtx = { ...ctx, nowMs }
  const allIds = meta.memberIds || []
  const missingIds = meta.missingMemberIds || []
  const ownedCount = meta.ownedMemberIds?.length ?? Math.max(0, allIds.length - missingIds.length)
  const totalVolumes = meta.totalVolumes || allIds.length
  const missingCount = missingIds.length

  const individualAll = summarizeGroup(allIds, boxItem.profile, resolvedCtx)
  const individualMissing = summarizeGroup(missingIds, boxItem.profile, resolvedCtx)

  const effectivePerVolumeAll = totalVolumes > 0 ? Math.round(boxPriceCents / totalVolumes) : null
  const effectivePerVolumeMissing = missingCount > 0 ? Math.round(boxPriceCents / missingCount) : null

  const savingsVsAll = individualAll.complete ? computeSavings(individualAll.sum, boxPriceCents) : null
  const savingsVsMissing = individualMissing.complete ? computeSavings(individualMissing.sum, boxPriceCents) : null

  // Avaliação de conveniência para aquisição parcial em modo 'auto'
  let partialAcquisition = null
  if (ownedCount > 0 && missingCount > 0) {
    if (individualMissing.complete && boxPriceCents < individualMissing.sum) {
      partialAcquisition = { recommended: true, reason: 'box_cheaper' }
    } else if (individualMissing.unavailableCount > 0 || individualMissing.rareCount > 0) {
      partialAcquisition = { recommended: true, reason: 'box_availability' }
    } else if (individualMissing.complete && boxPriceCents >= individualMissing.sum) {
      partialAcquisition = { recommended: false, reason: 'individuals_better' }
    } else {
      partialAcquisition = { recommended: false, reason: 'insufficient_data' }
    }
  }

  return {
    boxPrice: boxPriceCents,
    totalVolumes,
    ownedCount,
    missingCount,
    effectivePerVolumeAll,
    effectivePerVolumeMissing,
    individualAll,
    individualMissing,
    savingsVsAll,
    savingsVsMissing,
    partialAcquisition
  }
}

module.exports = {
  isFreshTimestamp,
  resolveMemberState,
  evaluateBoxEconomics
}

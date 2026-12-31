'use strict'
// Motor determinístico de seleção de oportunidades (deal, lowPrice, restock, rare, used)
// e geração de gatilhos para fontes secundárias (ML / Estante Virtual / Shopee) / revisão IA.

const { allowed915 } = require('../evidencias-910.cjs')
const { computeStats } = require('./history.cjs')

const STORE_LABELS = {
  amazon: 'Amazon Brasil',
  ml: 'Mercado Livre',
  ev: 'Estante Virtual',
  shopee: 'Shopee',
  steam: 'Steam'
}

// Avalia se uma edição verificada configura uma oportunidade genuína.
function evaluateOpportunity(group, item, obs, histEntry, stats, options = {}) {
  if (!obs || obs.status !== 'available' || !obs.available || !Number.isSafeInteger(obs.price)) return null
  if (!obs.url || !allowed915(item, obs.url)) return null
  if (obs.sellerTrusted === false) return null

  const price = obs.price
  const storeLabel = obs.storeLabel || STORE_LABELS[obs.store] || 'Amazon Brasil'
  const condition = obs.condition || 'new'

  const baseOffer = {
    store: storeLabel,
    url: obs.url,
    price,
    condition,
    ...(obs.store !== 'steam' && obs.shipping !== undefined ? { shipping: obs.shipping } : {}),
    checkedAt: obs.checkedAt
  }

  // 1. Steam Brasil com promoção oficial comprovada
  if (obs.store === 'steam') {
    if (obs.standardPrice && obs.standardPrice > price && (obs.discountPercent || 0) >= 15) {
      const pct = Math.round(((obs.standardPrice - price) / obs.standardPrice) * 100)
      const isHistoricalLow = !stats.min180d || price <= stats.min180d
      const opportunity = Math.min(100, Math.round(40 + pct * 0.7 + (isHistoricalLow ? 12 : 0)))
      const offer = {
        ...baseOffer,
        referencePrice: obs.standardPrice,
        referenceKind: 'verifiedComparison',
        ...(obs.validUntil ? { validUntil: obs.validUntil } : {})
      }
      return {
        id: item.id,
        reason: 'deal',
        opportunity,
        exceptional: pct >= 50 || (pct >= 35 && isHistoricalLow),
        offers: [offer]
      }
    }
    return null
  }

  // 2. Edição rara com estoque comprável confirmado
  if (item.activeRare) {
    let refPrice, refKind
    if (stats.median90d && stats.median90d > price && stats.sampleCount90d >= 2) {
      refPrice = stats.median90d
      refKind = 'observed'
    }
    const opportunity = Math.min(100, 78 + (refPrice ? 12 : 0) + (obs.condition === 'new' ? 6 : 0))
    return {
      id: item.id,
      reason: 'rare',
      opportunity,
      exceptional: true,
      offers: [{
        ...baseOffer,
        ...(refPrice ? { referencePrice: refPrice, referenceKind: refKind } : {})
      }]
    }
  }

  // 3. Reposição genuína (estava indisponível por >= 7 dias e voltou ao estoque)
  const wasLongOos = (options.previousOosDays || 0) >= 7
  if (wasLongOos) {
    return {
      id: item.id,
      reason: 'restock',
      opportunity: 72,
      exceptional: group.tier === 'T0',
      offers: [baseOffer]
    }
  }

  // 4. Desconto real frente ao histórico observado (mediana 90d >= 15% de desconto)
  if (stats.median90d && stats.sampleCount90d >= 2 && price <= Math.round(stats.median90d * 0.85)) {
    const pct = Math.round(((stats.median90d - price) / stats.median90d) * 100)
    const isNewLow = !stats.min180d || price <= stats.min180d
    const opportunity = Math.min(100, Math.round(45 + pct * 0.85 + (isNewLow ? 10 : 0)))
    return {
      id: item.id,
      reason: 'deal',
      opportunity,
      exceptional: pct >= 35 && isNewLow,
      offers: [{
        ...baseOffer,
        referencePrice: stats.median90d,
        referenceKind: 'observed'
      }]
    }
  }

  // 5. Desconto real frente ao preço de capa editorial comprovado (>= 25% abaixo) quando histórico ainda é curto
  const coverRef = histEntry?.coverPrice
  if (coverRef && coverRef > price && price <= Math.round(coverRef * 0.75)) {
    const pct = Math.round(((coverRef - price) / coverRef) * 100)
    const opportunity = Math.min(100, Math.round(35 + pct * 0.8))
    return {
      id: item.id,
      reason: 'deal',
      opportunity,
      exceptional: pct >= 45,
      offers: [{
        ...baseOffer,
        referencePrice: coverRef,
        referenceKind: 'observed'
      }]
    }
  }

  // 6. Preço vantajoso: novo mínimo de 180 dias com economia >= 8% frente à mediana
  if (stats.min180d && stats.median90d && stats.sampleCount90d >= 3 &&
      price <= stats.min180d && price <= Math.round(stats.median90d * 0.92)) {
    const pct = Math.round(((stats.median90d - price) / stats.median90d) * 100)
    return {
      id: item.id,
      reason: 'lowPrice',
      opportunity: Math.min(100, 48 + pct),
      exceptional: false,
      offers: [{
        ...baseOffer,
        referencePrice: stats.median90d,
        referenceKind: 'observed'
      }]
    }
  }

  // 7. Amostra de menor preço para LEGO / Figures novos (regra 9.1.5 do Início)
  if (['LEGO', 'Figures'].includes(item.media) && condition === 'new' &&
      options.categoryMinimum && price === options.categoryMinimum) {
    return {
      id: item.id,
      reason: 'lowPrice',
      opportunity: 30,
      exceptional: false,
      offers: [baseOffer]
    }
  }

  return null
}

// Identifica itens que acionam o gatilho "edição difícil" para fontes secundárias (ML / Estante Virtual / Shopee) ou revisão IA.
function collectSecondaryTriggers(plan, state) {
  const triggers = []
  for (const g of plan.groups) {
    if (g.isSteam) continue
    const hist = state.items?.[g.commerceKey]
    const sched = state.schedule?.[g.commerceKey]
    const reasons = []

    if (!g.asin) reasons.push('missing_asin')
    if (g.activeRare && hist?.lastAvailable === false) reasons.push('rare_oos_amazon')
    if (hist?.consecutiveOosDays >= 7) reasons.push('oos_amazon_' + hist.consecutiveOosDays + 'd')
    if (sched?.status === 'inconclusive') reasons.push('inconclusive_amazon')

    if (reasons.length && (g.inDaily || g.activeRare)) {
      triggers.push({
        commerceKey: g.commerceKey,
        tier: g.tier,
        media: g.media,
        profiles: [...new Set(g.members.map(m => m.profile))],
        ids: g.members.map(m => m.id),
        reasons
      })
    }
  }
  return triggers
}

module.exports = { evaluateOpportunity, collectSecondaryTriggers, STORE_LABELS, computeStats }

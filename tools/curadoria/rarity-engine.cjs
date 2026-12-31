'use strict'
// Motor de Raridade Contínua Orientada a Sinais:
// - Renova automaticamente como 'common' edições com estoque novo regular confirmado (Amazon varejo ou editora oficial VTEX).
// - Preserva todos os selos ativos vigentes (< 45 dias) sem inventar raridade por falta de acesso.
// - Sinaliza candidatos reais para auditoria cirúrgica (scarcity >= 21 dias sem estoque, raros >= 35 dias perto de vencer, possível reimpressão).

const { currentRare, isUnreleased } = require('../fila-910.cjs')
const { cycle } = require('../curadoria-910.cjs')

const DAY_MS = 86400000
const SCARCITY_DAYS_THRESHOLD = 21
const RENEWAL_WARNING_DAYS = 35

function updateContinuousRarity(plan, state, prevRarity, prevQueueRarity, freshAmazon, freshPublishers, nowIso) {
  const nowMs = Date.parse(nowIso)
  const monthCycle = cycle('rarity', nowIso)

  const eligibleRarityIds = new Set()
  for (const item of plan.allItems || []) {
    if (!isUnreleased(item, nowMs)) eligibleRarityIds.add(item.profileId)
  }

  const rarityRowsByProfile = { me: new Map(), partner: new Map() }
  for (const p of ['me', 'partner']) {
    for (const row of prevRarity?.profiles?.[p]?.rows || []) {
      if (currentRare(row, nowMs) && eligibleRarityIds.has(p + '/' + row.id)) {
        rarityRowsByProfile[p].set(row.id, structuredClone(row))
      }
    }
  }

  const nextEntries = {}
  const auditQueue = {
    expiringRare: [],       // selos ativos com >= 35 dias que precisam revalidação antes de vencer (45d)
    scarcityCandidates: [], // itens comuns sem estoque novo há >= 21 dias
    reprintCandidates: []   // itens marcados como raros que reapareceram em estoque novo regular
  }

  for (const g of plan.groups) {
    const amz = freshAmazon.get(g.commerceKey)
    const pubs = freshPublishers.get(g.commerceKey) || []
    const hist = state.items?.[g.commerceKey] || {}
    const rState = state.rarity[g.commerceKey] ??= {}

    const pubRetailHit = pubs.find(h => h.available && h.retailStock)
    const amzRetailHit = amz?.status === 'available' && amz.available && amz.retailStock && !amz.preorder

    if (pubRetailHit) {
      rState.retailStockAt = pubRetailHit.checkedAt
      rState.publisherUrl = pubRetailHit.url
      rState.scarcitySince = null
    } else if (amzRetailHit) {
      rState.retailStockAt = amz.checkedAt
      rState.scarcitySince = null
    }

    const confirmedRegularStockNow = Boolean(pubRetailHit || amzRetailHit)
    const oosDays = hist.consecutiveOosDays || 0

    for (const m of g.members) {
      if (isUnreleased(m, nowMs)) {
        rarityRowsByProfile[m.profile].delete(m.id)
        continue
      }
      const pid = m.profileId
      const existingRare = rarityRowsByProfile[m.profile].get(m.id)
      const prevEntry = prevQueueRarity?.entries?.[pid]
      const fp = prevEntry?.fp || m.identity

      // 1. Se o item tem selo raro vigente
      if (existingRare) {
        const ageDays = Math.floor((nowMs - Date.parse(existingRare.checkedAt)) / DAY_MS)
        if (confirmedRegularStockNow) {
          // Sinal forte de reimpressão/normalização -> enfileira para confirmação (sem apagar selo antes de checar conflito)
          auditQueue.reprintCandidates.push({
            profile: m.profile, id: m.id, commerceKey: g.commerceKey,
            source: pubRetailHit?.url || amz?.url, ageDays
          })
        } else if (ageDays >= RENEWAL_WARNING_DAYS) {
          auditQueue.expiringRare.push({
            profile: m.profile, id: m.id, commerceKey: g.commerceKey,
            reason: existingRare.reason, ageDays, expiresInDays: Math.max(0, 45 - ageDays)
          })
        }

        // Preserva entrada da fila mensal no mesmo ciclo se já verificada neste mês
        if (prevEntry && prevEntry.at && cycle('rarity', prevEntry.at) === monthCycle) {
          nextEntries[pid] = { ...prevEntry, fp }
        } else {
          nextEntries[pid] = { fp, status: 'pending', ...(prevEntry?.last || prevEntry?.at ? { last: prevEntry.last || prevEntry.at } : {}) }
        }
        continue
      }

      // 2. Item comum confirmado automaticamente por estoque novo regular (varejo Amazon ou editora VTEX)
      if (confirmedRegularStockNow) {
        const proofUrl = pubRetailHit?.url || amz.url
        nextEntries[pid] = {
          fp,
          status: 'verified',
          at: nowIso,
          attempts: 1,
          result: 'common',
          sources: [{ url: proofUrl, signal: 'normal' }]
        }
        rState.status = 'common'
        continue
      }

      // 3. Suspeita de escassez comercial (>= 21 dias consecutivos sem estoque novo)
      if (oosDays >= SCARCITY_DAYS_THRESHOLD) {
        rState.scarcitySince = rState.scarcitySince || hist.oosSince || nowIso
        rState.status = 'scarcity_candidate'
        auditQueue.scarcityCandidates.push({
          profile: m.profile, id: m.id, commerceKey: g.commerceKey, oosDays
        })
      }

      // 4. Caso contrário, preserva decisão do mês corrente (se houver) ou deixa pendente
      if (prevEntry && prevEntry.at && cycle('rarity', prevEntry.at) === monthCycle &&
          (prevEntry.status === 'verified' || (prevEntry.status === 'notFound' && prevEntry.closed === true))) {
        nextEntries[pid] = { ...prevEntry, fp }
      } else {
        const last = prevEntry?.status === 'verified' ? prevEntry.at : prevEntry?.last
        nextEntries[pid] = { fp, status: 'pending', ...(last ? { last } : {}) }
      }
    }
  }

  return { rarityRowsByProfile, nextEntries, auditQueue, monthCycle }
}

module.exports = { updateContinuousRarity, SCARCITY_DAYS_THRESHOLD, RENEWAL_WARNING_DAYS }

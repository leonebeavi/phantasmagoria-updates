'use strict'
// Coletor plugável Amazon Brasil via Apify API v2 (compatível com o plano gratuito de $5/mês).
// Padrão: siteacs~amazon-product-details (LIMITED_PERMISSIONS, ~$1.28/1k = ~3.900 itens/mês grátis, falhas grátis).
// Alternativa configurável via APIFY_AMAZON_ACTOR: axesso_data~amazon-product-details-scraper (exige aprovação FULL_PERMISSIONS).

const DEFAULT_ACTOR = 'siteacs~amazon-product-details'
const ALT_ACTOR = 'axesso_data~amazon-product-details-scraper'

function parseBrlCents(raw) {
  if (raw == null || raw === '') return null
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0 || raw > 1000000) return null
    return Math.round(raw * 100)
  }
  const s = String(raw).trim()
  if (!s) return null
  // Rejeitar explicitamente moedas estrangeiras
  if (/\b(?:USD|EUR|GBP|CAD|AUD|JPY)\b|US\$|€|£/i.test(s)) return null
  const clean = s.replace(/^R\$\s*/i, '').replace(/\s/g, '')
  let num
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(clean)) {
    num = Number(clean.replace(/\./g, '').replace(',', '.'))
  } else if (/^\d+(?:,\d{1,2})$/.test(clean)) {
    num = Number(clean.replace(',', '.'))
  } else if (/^\d+(?:\.\d{1,2})?$/.test(clean)) {
    num = Number(clean)
  } else {
    return null
  }
  if (!Number.isFinite(num) || num <= 0 || num > 1000000) return null
  return Math.round(num * 100)
}

function isUnavailableText(text) {
  if (!text) return false
  return /n[ãa]o\s+dispon[íi]vel|indispon[íi]vel|temporariamente\s+sem\s+estoque|currently\s+unavailable|out\s+of\s+stock|temporarily\s+out|sob\s+encomenda|sem\s+previs[ãa]o/i.test(String(text))
}

function isPreorderText(text) {
  if (!text) return false
  return /pr[ée]-?venda|pre-?order|lan[çc]amento\s+em|this\s+title\s+will\s+be\s+released/i.test(String(text))
}

function isAmazonRetailSeller(soldBy, fulfilledBy) {
  const combined = `${soldBy || ''} ${fulfilledBy || ''}`.toLowerCase()
  return /amazon\.com\.br|\bamazon\b|livraria|editora|panini|darkside|jbc|newpop|pipoca|devir|companhia das letras|intrinseca|record|sextante|harpercollins/i.test(combined)
}

function normalizeApifyRow(row, actorId, expectedAsin, nowIso) {
  const asin = String(row.asin || expectedAsin || '').toUpperCase()
  const canonicalUrl = `https://www.amazon.com.br/dp/${asin}`

  // Tratamento explícito de erros/bloqueios/404 retornados pelos Actors
  const rowStatus = String(row.status || '').toLowerCase()
  const statusCode = Number(row.statusCode || 200)
  if (rowStatus === 'blocked' || rowStatus === 'timeout' || rowStatus === 'error' || statusCode === 503 || statusCode === 429) {
    return { status: 'blocked', error: row.reason || rowStatus || ('HTTP ' + statusCode), checkedAt: nowIso }
  }
  if (rowStatus === 'not_found' || statusCode === 404) {
    return {
      status: 'unavailable',
      store: 'amazon',
      storeLabel: 'Amazon Brasil',
      url: canonicalUrl,
      available: false,
      removeLink: true,
      checkedAt: nowIso
    }
  }

  // Conferir moeda quando informada
  const currency = String(row.currency || '').toUpperCase()
  if (currency && currency !== 'BRL' && currency !== 'R$') {
    return { status: 'inconclusive', error: 'Moeda divergente: ' + currency, checkedAt: nowIso }
  }

  const availText = row.warehouseAvailability || row.availability || row.productAvailability || ''
  const priceCents = parseBrlCents(row.price ?? row.buyBoxPrice ?? row.primePrice)
  const listPriceCents = parseBrlCents(row.retailPrice ?? row.listPrice)
  const soldBy = row.soldBy || row.sellerName || row.seller || ''
  const fulfilledBy = row.fulfilledBy || ''
  const preorder = isPreorderText(availText)

  if (isUnavailableText(availText) || (!priceCents && availText)) {
    return {
      status: 'unavailable',
      store: 'amazon',
      storeLabel: 'Amazon Brasil',
      url: canonicalUrl,
      available: false,
      checkedAt: nowIso
    }
  }

  if (!priceCents) {
    return { status: 'inconclusive', error: 'Sem preço ou disponibilidade clara', checkedAt: nowIso }
  }

  const amazonDirect = isAmazonRetailSeller(soldBy, fulfilledBy)
  const sellerKnown = Boolean(soldBy || fulfilledBy)
  // Actors sem campo de vendedor (como siteacs) só sinalizam estoque regular de varejo quando o preço
  // é compatível com varejo normal (tem listPrice maior ou <= R$ 150), evitando falsos positivos de revenda inflada.
  const plausibleRetailPrice = Boolean(listPriceCents && listPriceCents > priceCents) || priceCents <= 15000
  const retailStock = actorId.includes('siteacs') ? (!preorder && plausibleRetailPrice) : (amazonDirect && !preorder)

  return {
    status: 'available',
    store: 'amazon',
    storeLabel: 'Amazon Brasil',
    url: canonicalUrl,
    available: true,
    price: priceCents,
    listPrice: listPriceCents && listPriceCents > priceCents ? listPriceCents : undefined,
    condition: 'new',
    sellerName: soldBy || (amazonDirect ? 'Amazon.com.br' : undefined),
    sellerTrusted: amazonDirect || !sellerKnown,
    retailStock,
    preorder,
    title: row.title ? String(row.title).trim().slice(0, 140) : undefined,
    checkedAt: nowIso
  }
}

function buildActorInput(actorId, batch) {
  if (actorId.includes('siteacs')) {
    return {
      asins: batch.map(g => g.asin),
      marketplace: 'BR',
      maxConcurrency: 5,
      proxyConfiguration: { useApifyProxy: true },
      residentialFallback: true
    }
  }
  // Padrão axesso_data~amazon-product-details-scraper e compatíveis baseados em URLs
  return {
    urls: batch.map(g => `https://www.amazon.com.br/dp/${g.asin}`)
  }
}

async function fetchAmazonApifyBatch(groups, options = {}) {
  const token = options.token || process.env.APIFY_TOKEN
  const actorId = (options.actorId || process.env.APIFY_AMAZON_ACTOR || DEFAULT_ACTOR).replace('/', '~')
  const fetchFn = options.fetch || globalThis.fetch
  const nowIso = options.nowIso || new Date().toISOString()
  const chunkSize = options.chunkSize || 25
  const results = new Map()
  const meta = { actorId, requested: 0, succeeded: 0, unavailable: 0, blocked: 0, estimatedCostUsd: 0, circuitTripped: false }

  const valid = groups.filter(g => g.asin)
  if (!valid.length || !token) {
    if (!token && valid.length) meta.skippedReason = 'APIFY_TOKEN ausente'
    return { results, meta }
  }

  const byAsin = new Map(valid.map(g => [g.asin.toUpperCase(), g]))

  for (let i = 0; i < valid.length; i += chunkSize) {
    if (meta.circuitTripped) break
    const chunk = valid.slice(i, i + chunkSize)
    meta.requested += chunk.length

    const endpoint = `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?timeout=240&clean=true`
    const payload = buildActorInput(actorId, chunk)

    let rows
    try {
      const res = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(260000)
      })
      if (!res.ok) {
        const errText = (await res.text().catch(() => '')).slice(0, 140)
        throw new Error(`Apify HTTP ${res.status}: ${errText}`)
      }
      rows = await res.json()
      if (!Array.isArray(rows)) throw new Error('Resposta da Apify não é array JSON')
    } catch (e) {
      for (const g of chunk) {
        results.set(g.commerceKey, { status: 'blocked', error: e.message.slice(0, 100), checkedAt: nowIso })
        meta.blocked++
      }
      meta.circuitTripped = true
      meta.circuitError = e.message.slice(0, 120)
      break
    }

    const seenInChunk = new Set()
    let chunkBlocked = 0

    for (const row of rows) {
      const urlAsin = String(row.url || row.input || '').match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i)?.[1]
      const asin = String(row.asin || urlAsin || '').toUpperCase()
      const g = byAsin.get(asin)
      if (!g) continue
      seenInChunk.add(g.commerceKey)

      const norm = normalizeApifyRow(row, actorId, asin, nowIso)
      results.set(g.commerceKey, norm)
      if (norm.status === 'available') meta.succeeded++
      else if (norm.status === 'unavailable') meta.unavailable++
      else if (norm.status === 'blocked') { meta.blocked++; chunkBlocked++ }
    }

    // Itens enviados no lote que não retornaram linha alguma ficam como blocked (nunca unavailable!)
    for (const g of chunk) {
      if (!seenInChunk.has(g.commerceKey)) {
        results.set(g.commerceKey, { status: 'blocked', error: 'Sem retorno do coletor', checkedAt: nowIso })
        meta.blocked++
        chunkBlocked++
      }
    }

    const unitCost = actorId.includes('siteacs') ? 0.00128 : 0.001
    meta.estimatedCostUsd = Math.round((meta.estimatedCostUsd + (chunk.length - chunkBlocked) * unitCost) * 10000) / 10000

    // Circuit breaker: se > 30% de um lote >= 10 vier bloqueado, interrompe para não queimar créditos
    if (chunk.length >= 10 && chunkBlocked / chunk.length > 0.3) {
      meta.circuitTripped = true
      meta.circuitError = `Taxa de bloqueio alta (${chunkBlocked}/${chunk.length})`
    }
  }

  return { results, meta }
}

module.exports = {
  DEFAULT_ACTOR,
  ALT_ACTOR,
  parseBrlCents,
  isUnavailableText,
  normalizeApifyRow,
  buildActorInput,
  fetchAmazonApifyBatch
}

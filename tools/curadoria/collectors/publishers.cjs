'use strict'
// Coletor gratuito de editoras e livrarias brasileiras (VTEX JSON público) para:
// 1) Sinais de Raridade Contínua (confirmar estoque novo regular em varejo/editora sem custo)
// 2) Preço de capa oficial (referência comparável — NUNCA usado como destino de compra).

const VTEX_SOURCES = [
  {
    id: 'darkside',
    name: 'DarkSide',
    host: 'www.darksidebooks.com.br',
    official: true,
    matchPublisher: pub => /darkside/i.test(pub || '')
  },
  {
    id: 'vila',
    name: 'Livraria da Vila',
    host: 'www.livrariadavila.com.br',
    official: false,
    matchPublisher: () => true
  }
]

function normalizeIsbn(raw) {
  return String(raw || '').replace(/[^0-9X]/gi, '').toUpperCase()
}

function matchVtexProduct(product, isbn) {
  const target = normalizeIsbn(isbn)
  if (!target) return false
  const candidates = [
    product.productReference,
    product.productReferenceCode,
    ...(product.items || []).flatMap(it => [it.ean, it.referenceId?.[0]?.Value, ...(it.referenceId || []).map(r => r.Value)])
  ].map(normalizeIsbn).filter(Boolean)
  return candidates.includes(target)
}

async function queryVtex(source, isbn, fetchFn, nowIso) {
  const cleanIsbn = normalizeIsbn(isbn)
  if (!cleanIsbn) return null
  const url = `https://${source.host}/api/catalog_system/pub/products/search?ft=${encodeURIComponent(cleanIsbn)}`
  try {
    const res = await fetchFn(url, {
      headers: { 'user-agent': 'Phantasmagoria-Curation/2.0', accept: 'application/json' },
      signal: AbortSignal.timeout(7000)
    })
    if (!res.ok) return null
    const list = await res.json()
    if (!Array.isArray(list) || !list.length) return null
    const prod = list.find(p => matchVtexProduct(p, cleanIsbn))
    if (!prod) return null
    const sku = prod.items?.[0]
    const offer = sku?.sellers?.[0]?.commertialOffer
    if (!offer) return null
    const available = Boolean(offer.IsAvailable && (offer.AvailableQuantity ?? 1) > 0 && offer.Price > 0)
    const priceCents = offer.Price > 0 ? Math.round(offer.Price * 100) : null
    const listPriceCents = offer.ListPrice > 0 ? Math.round(offer.ListPrice * 100) : priceCents
    const productUrl = prod.link?.startsWith('https://') ? prod.link : `https://${source.host}/${prod.linkText}/p`
    return {
      sourceId: source.id,
      sourceName: source.name,
      official: source.official,
      url: productUrl,
      available,
      retailStock: available,
      price: priceCents,
      coverPrice: listPriceCents,
      checkedAt: nowIso
    }
  } catch {
    return null
  }
}

async function fetchPublisherSignals(groups, options = {}) {
  const fetchFn = options.fetch || globalThis.fetch
  const nowIso = options.nowIso || new Date().toISOString()
  const concurrency = options.concurrency || 4
  const results = new Map()
  const targets = groups.filter(g => g.isbn)
  if (!targets.length) return results

  let idx = 0
  async function worker() {
    while (idx < targets.length) {
      const g = targets[idx++]
      const hits = []
      for (const src of VTEX_SOURCES) {
        if (!src.matchPublisher(g.publisher)) continue
        const hit = await queryVtex(src, g.isbn, fetchFn, nowIso)
        if (hit) {
          hits.push(hit)
          if (hit.available && hit.official) break // estoque oficial confirmado já basta
        }
      }
      if (hits.length) results.set(g.commerceKey, hits)
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, targets.length) }, () => worker()))
  return results
}

module.exports = { VTEX_SOURCES, matchVtexProduct, fetchPublisherSignals }

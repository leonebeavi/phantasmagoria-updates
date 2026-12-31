'use strict'
// Descoberta opcional e sob demanda de ASINs na Amazon Brasil via Apify (siteacs~amazon-search).
// Nunca grava em sync/ automaticamente: apenas devolve candidatos filtrados para revisão humana.

const SEARCH_ACTOR = 'siteacs~amazon-search'
const { parseBrlCents, getApifyAccountUsage, parseSafetyMarginUsd } = require('./amazon-apify.cjs')

// Identifica itens que legitimamente NÃO têm ASIN de varejo na Amazon BR (anúncios futuros ou brindes LEGO GWP/Insiders).
function isNonRetailItem(group) {
  const m = group.members?.[0]
  if (!m) return true
  if (m.releaseStatus === 'announced') return true
  if (group.isBox) return false
  if (group.media === 'LEGO') {
    const code = String(group.productCode || '').trim()
    // Brindes GWP (40xxx) e Insiders (500xxxx) são exclusivos da loja LEGO
    if (/^(?:40\d{3}|500\d{4})$/.test(code)) return true
  }
  if (['Mangá', 'Quadrinho', 'Livro', 'Graphic novel'].includes(group.media) && !group.isbn) {
    // Impresso sem ISBN cadastrado geralmente ainda não foi lançado no Brasil
    return true
  }
  if (group.media === 'Jogo' && !m.identifiers?.platform && !m.identifiers?.platforms) {
    return true
  }
  return false
}

function buildSearchQuery(group) {
  const m = group.members[0]
  const title = String(group.title || '').trim()
  if (group.isBox) {
    const base = /\bbox\b/i.test(title) ? title : `Box ${title}`
    return `${base} ${group.publisher || ''}`.trim()
  }
  if (group.media === 'LEGO') {
    const code = String(group.productCode || '').trim()
    return code ? `LEGO ${code}` : `LEGO Botanicals ${title}`
  }
  if (group.media === 'Figures') {
    const code = String(group.productCode || '').trim()
    return code ? `Pokemon Select Vinyl ${title} ${code}` : `Pokemon Select Vinyl 10cm ${title}`
  }
  if (group.media === 'Jogo') {
    const plat = m.identifiers?.platform || ''
    const platHint = /playstation/i.test(plat) ? 'PS5' : /nintendo/i.test(plat) ? 'Nintendo Switch' : plat
    return `${title} ${platHint} mídia física`.trim()
  }
  return `${title} ${group.publisher || ''}`.trim()
}

function normText(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function scoreCandidate(group, row) {
  const asin = String(row.asin || '').toUpperCase()
  if (!/^[A-Z0-9]{10}$/.test(asin)) return -1
  const t = normText(row.title)
  if (!t) return -1

  if (group.isBox) {
    // Rejeitar claramente volumes avulsos ou acessórios
    if (/\b(vol(?:ume)?\.?\s*\d+\b)(?!\s*(?:a|ao|ate|-)\s*\d+)/.test(t) && !/\b(box|colecao|completa|trilogia|estojo)\b/.test(t)) return -1
    if (!/\b(box|colecao|completa|trilogia|estojo|kit)\b/.test(t)) return -1
    const words = normText(group.title).split(' ').filter(w => w.length >= 3 && !['box', 'the', 'of', 'and', 'for', 'com', 'dos', 'das'].includes(w))
    const hits = words.filter(w => t.includes(w)).length
    if (!words.length || hits / words.length < 0.65) return -1
    let score = Math.round(60 + (hits / words.length) * 30)
    // Priorizar Box editorial oficial sobre kit comercial genérico
    if (/\b(box|estojo)\b/.test(t)) score += 10
    else if (/\bkit\b/.test(t) && !/\b(box|colecao oficial)\b/.test(t)) score -= 12
    return score
  }

  // Rejeitar claramente acessórios, guias, livros de arte ou itens errados
  if (group.media === 'Jogo') {
    if (/\b(guia|guide|livro|book|amiibo|controle|controller|capa|case|pelicula|console|oled|switch 2)\b/.test(t)) return -1
    const plat = normText(group.members[0]?.identifiers?.platform || '')
    if (plat.includes('playstation') && !/\b(ps5|playstation 5)\b/.test(t)) return -1
    if (plat.includes('nintendo') && !/\bswitch\b/.test(t)) return -1
  }

  if (group.media === 'LEGO') {
    const code = String(group.productCode || '').trim()
    if (!/\blego\b/.test(t)) return -1
    if (code && !t.includes(code.toLowerCase())) return -1
    if (/\b(led|luz|light|light kit|iluminacao|acrilico|display case|vitrine|brickbling|briksmax|lightailing|yeabricks|compatible with|compativel com)\b/.test(t)) return -1
    return 95
  }

  if (group.media === 'Figures') {
    const nameToken = normText(group.title)
    if (!t.includes(nameToken)) return -1
    if (/\b(funko|pop!|pelucia|plush|carta|card|tcg|camiseta|caneca|chaveiro|candide)\b/.test(t)) return -1
    if (!/\b(pokemon|pok mon|select|vinyl|vinil|jazwares|sunny|boneco|figura|figure)\b/.test(t)) return -1
    let score = 70
    if (/\b(select|vinyl|vinil|jazwares|sunny)\b/.test(t)) score += 20
    const code = normText(group.productCode || '')
    if (code && t.includes(code)) score += 10
    return score
  }

  // Jogos físicos: conferir palavras significativas do título
  const words = normText(group.title).split(' ').filter(w => w.length >= 3 && !['the', 'of', 'and', 'for'].includes(w))
  const hits = words.filter(w => t.includes(w)).length
  if (!words.length || hits / words.length < 0.65) return -1
  return Math.round(60 + (hits / words.length) * 35)
}

async function discoverMissingAsins(plan, options = {}) {
  const token = options.token || process.env.APIFY_TOKEN
  const actorId = (options.actorId || process.env.APIFY_SEARCH_ACTOR || SEARCH_ACTOR).replace('/', '~')
  const fetchFn = options.fetch || globalThis.fetch
  const limit = Number.isFinite(options.limit) ? options.limit : 25

  const missing = plan.groups.filter(g => !g.isSteam && !g.asin && (g.inDaily || g.activeRare))
  const skippedNonRetail = []
  const targets = []

  for (const g of missing) {
    if (isNonRetailItem(g)) {
      skippedNonRetail.push({ id: g.members[0].id, title: g.title, media: g.media, code: g.productCode || '' })
    } else if (targets.length < limit) {
      targets.push({ group: g, query: buildSearchQuery(g) })
    }
  }

  if (!targets.length || !token || options.dryRun) {
    return {
      skippedNonRetail,
      proposals: [],
      notFound: targets.map(t => ({ id: t.group.members[0].id, title: t.group.title, media: t.group.media, query: t.query })),
      meta: { requested: 0, skippedReason: options.dryRun ? 'dry-run (sem chamadas externas)' : !token ? 'APIFY_TOKEN ausente' : 'Sem alvos' }
    }
  }

  const safetyMarginUsd = parseSafetyMarginUsd(options.safetyMarginUsd ?? process.env.APIFY_SAFETY_MARGIN_USD)
  const estimatedCostUsd = Math.round((0.025 + targets.length * 5 * 0.001) * 10000) / 10000
  try {
    const usage = await getApifyAccountUsage(token, { fetch: fetchFn })
    if (usage.remainingUsd - safetyMarginUsd < estimatedCostUsd) {
      return {
        skippedNonRetail,
        proposals: [],
        notFound: targets.map(t => ({ id: t.group.members[0].id, title: t.group.title, media: t.group.media, query: t.query })),
        meta: { requested: 0, skippedReason: `Saldo insuficiente na Apify (restante US$ ${usage.remainingUsd})`, estimatedCostUsd }
      }
    }
  } catch (e) {
    return {
      skippedNonRetail,
      proposals: [],
      notFound: targets.map(t => ({ id: t.group.members[0].id, title: t.group.title, media: t.group.media, query: t.query })),
      meta: { requested: 0, skippedReason: `Saldo Apify não confirmado (fail-closed): ${String(e.message || e).slice(0, 80)}` }
    }
  }

  const endpoint = `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?timeout=240&clean=true`
  const payload = {
    keywords: targets.map(t => t.query),
    marketplace: 'BR',
    maxPages: 1,
    maxResultsPerKeyword: 5,
    includeSponsored: false,
    maxConcurrency: 5,
    proxyConfiguration: { useApifyProxy: true },
    residentialFallback: true
  }

  const res = await fetchFn(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(260000)
  })
  if (!res.ok) {
    const errText = (await res.text().catch(() => '')).slice(0, 140)
    throw new Error(`Apify search HTTP ${res.status}: ${errText}`)
  }
  const rows = await res.json()
  if (!Array.isArray(rows)) throw new Error('Resposta de busca Apify inválida')

  // Agrupar resultados por keyword (normalizada)
  const byQuery = new Map()
  for (const r of rows) {
    const q = normText(r.keyword || r.searchQuery || r.query || r.input || '')
    if (!q) continue
    if (!byQuery.has(q)) byQuery.set(q, [])
    byQuery.get(q).push(r)
  }

  const proposals = []
  const notFound = []

  for (const { group, query } of targets) {
    const candidates = byQuery.get(normText(query)) || rows
    const ranked = candidates
      .map(r => ({ row: r, score: scoreCandidate(group, r) }))
      .filter(x => x.score >= 65)
      .sort((a, b) => b.score - a.score)

    const best = ranked[0]
    if (!best) {
      notFound.push({ id: group.members[0].id, title: group.title, media: group.media, code: group.productCode || '', query })
      continue
    }

    const asin = String(best.row.asin).toUpperCase()
    const priceCents = parseBrlCents(best.row.price ?? best.row.priceValue)
    proposals.push({
      id: group.members[0].id,
      profile: group.members[0].profile,
      media: group.media,
      title: group.title,
      code: group.productCode || group.members[0].identifiers?.platform || '',
      asin,
      url: `https://www.amazon.com.br/dp/${asin}`,
      amazonTitle: String(best.row.title || '').trim().slice(0, 110),
      priceCents,
      confidence: best.score,
      query
    })
  }

  return {
    skippedNonRetail,
    proposals,
    notFound,
    meta: {
      actorId,
      requested: targets.length,
      found: proposals.length,
      rawRows: rows.length
    }
  }
}

module.exports = { SEARCH_ACTOR, isNonRetailItem, buildSearchQuery, scoreCandidate, discoverMissingAsins }

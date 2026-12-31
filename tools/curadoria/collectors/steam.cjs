'use strict'
// Coletor oficial Steam Brasil ($0, sem CAPTCHA, 100% determinístico).
// 1) Consulta preços em lote via /api/appdetails?appids=...&cc=br&filters=price_overview
// 2) Apenas para jogos com desconto > 0, consulta a página pública para extrair o fim exato da promoção.

const MONTHS_PT = {
  jan: 1, janeiro: 1,
  fev: 2, fevereiro: 2,
  mar: 3, marco: 3, 'março': 3,
  abr: 4, abril: 4,
  mai: 5, maio: 5,
  jun: 6, junho: 6,
  jul: 7, julho: 7,
  ago: 8, agosto: 8,
  set: 9, setembro: 9,
  out: 10, outubro: 10,
  nov: 11, novembro: 11,
  dez: 12, dezembro: 12
}

const MONTHS_EN = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
  apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, september: 9, oct: 10, october: 10,
  nov: 11, november: 11, dec: 12, december: 12
}

function pad2(n) { return String(n).padStart(2, '0') }

// Calcula o início (00:00:00 America/Sao_Paulo) de uma data YYYY-MM-DD em UTC ISO com ms,
// seguindo a regra exata da 9.3.5 (sem atribuir horário comercial não anunciado).
function startOfDayBR(dateStr) {
  const midnight = Date.parse(dateStr + 'T00:00:00Z')
  const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })
  let lo = midnight - 12 * 3600000
  let hi = midnight + 12 * 3600000
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (fmt.format(mid) < dateStr) lo = mid
    else hi = mid
  }
  return fmt.format(hi) === dateStr ? new Date(hi).toISOString() : null
}

// Extrai data ou timestamp exato de fim de promoção da página pública da Steam Brasil.
function parseSteamDeadline(html, nowIso) {
  const nowMs = Date.parse(nowIso)
  const spNow = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(nowMs))
  const [curYear, curMonth] = spNow.split('-').map(Number)

  // 1. Timer JS exato em epoch seconds (ex.: InitDailyDealTimer($J(...), 1767549600))
  const timer = html.match(/InitDailyDealTimer\s*\([^,]+,\s*(\d{10})\s*\)/i)
  if (timer) {
    const endMs = Number(timer[1]) * 1000
    if (Number.isFinite(endMs) && endMs > nowMs && endMs < nowMs + 90 * 86400000) {
      return { steamEndsAt: new Date(endMs).toISOString(), validUntil: new Date(endMs).toISOString() }
    }
  }

  // 2. Texto em português: "Oferta válida até 4 de janeiro" ou "Oferta válida até 4 jan." ou "até 04/01/2027"
  const ptMatch = html.match(/Oferta\s+v[áa]lida\s+at[ée]\s+(\d{1,2})\s+(?:de\s+)?([a-zçáéíóú]+)\.?/i)
  if (ptMatch) {
    const day = Number(ptMatch[1])
    const mKey = ptMatch[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const month = MONTHS_PT[ptMatch[2].toLowerCase()] || MONTHS_PT[mKey]
    if (day >= 1 && day <= 31 && month) {
      const year = month < curMonth - 1 ? curYear + 1 : curYear
      const dateStr = `${year}-${pad2(month)}-${pad2(day)}`
      const validUntil = startOfDayBR(dateStr)
      if (validUntil && Date.parse(validUntil) > nowMs) {
        return { steamEndDateBR: dateStr, validUntil }
      }
    }
  }

  // 3. Fallback texto em inglês: "Offer ends 4 January" ou "Offer ends January 4"
  const enMatch = html.match(/Offer\s+ends\s+(?:(\d{1,2})\s+([A-Za-z]+)|([A-Za-z]+)\s+(\d{1,2}))/i)
  if (enMatch) {
    const day = Number(enMatch[1] || enMatch[4])
    const mName = (enMatch[2] || enMatch[3]).toLowerCase()
    const month = MONTHS_EN[mName]
    if (day >= 1 && day <= 31 && month) {
      const year = month < curMonth - 1 ? curYear + 1 : curYear
      const dateStr = `${year}-${pad2(month)}-${pad2(day)}`
      const validUntil = startOfDayBR(dateStr)
      if (validUntil && Date.parse(validUntil) > nowMs) {
        return { steamEndDateBR: dateStr, validUntil }
      }
    }
  }

  return null
}

async function fetchSteamBatch(groups, options = {}) {
  const fetchFn = options.fetch || globalThis.fetch
  const nowIso = options.nowIso || new Date().toISOString()
  const results = new Map()
  const validGroups = groups.filter(g => g.steamAppId)
  if (!validGroups.length) return results

  const chunkSize = 25
  for (let i = 0; i < validGroups.length; i += chunkSize) {
    const chunk = validGroups.slice(i, i + chunkSize)
    const ids = [...new Set(chunk.map(g => g.steamAppId))]
    const url = `https://store.steampowered.com/api/appdetails?appids=${ids.join(',')}&cc=br&filters=price_overview`
    let json
    try {
      const res = await fetchFn(url, {
        headers: { 'user-agent': 'Phantasmagoria-Curation/2.0', 'accept-language': 'pt-BR,pt;q=0.9' },
        signal: AbortSignal.timeout(12000)
      })
      if (!res.ok) throw new Error('HTTP ' + res.status)
      json = await res.json()
    } catch (e) {
      for (const g of chunk) {
        results.set(g.commerceKey, { status: 'blocked', error: e.message, checkedAt: nowIso })
      }
      continue
    }

    for (const g of chunk) {
      const rec = json?.[g.steamAppId]
      const canonicalUrl = `https://store.steampowered.com/app/${g.steamAppId}/`
      if (!rec) {
        results.set(g.commerceKey, { status: 'blocked', error: 'Sem retorno da Steam API', checkedAt: nowIso })
        continue
      }
      if (!rec.success) {
        results.set(g.commerceKey, {
          status: 'unavailable',
          store: 'steam',
          storeLabel: 'Steam',
          url: canonicalUrl,
          available: false,
          checkedAt: nowIso
        })
        continue
      }

      const po = rec.data?.price_overview
      if (!po || po.currency !== 'BRL' || !Number.isSafeInteger(po.final)) {
        // Jogo sem preço em BRL (pode ser gratuito, ainda não lançado ou indisponível)
        results.set(g.commerceKey, {
          status: 'unavailable',
          store: 'steam',
          storeLabel: 'Steam',
          url: canonicalUrl,
          available: false,
          checkedAt: nowIso
        })
        continue
      }

      const out = {
        status: 'available',
        store: 'steam',
        storeLabel: 'Steam',
        url: canonicalUrl,
        available: true,
        price: po.final,
        standardPrice: po.initial > po.final ? po.initial : undefined,
        discountPercent: po.discount_percent || 0,
        condition: 'new',
        shipping: 0,
        sellerName: 'Steam',
        sellerTrusted: true,
        official: true,
        checkedAt: nowIso
      }

      // Se houver promoção ativa, consulta a página pública para extrair o prazo exato (validUntil)
      if (out.discountPercent > 0 && out.standardPrice > out.price) {
        try {
          const pageRes = await fetchFn(`${canonicalUrl}?cc=br&l=brazilian`, {
            headers: {
              'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
              'accept-language': 'pt-BR,pt;q=0.9',
              cookie: 'birthtime=631152000; mature_content=1; wants_mature_content=1'
            },
            signal: AbortSignal.timeout(10000)
          })
          if (pageRes.ok) {
            const html = await pageRes.text()
            const deadline = parseSteamDeadline(html, nowIso)
            if (deadline) Object.assign(out, deadline)
          }
        } catch {
          // Sem prazo confirmado -> oferta ainda é válida por 24h normalmente
        }
      }

      results.set(g.commerceKey, out)
    }
  }

  return results
}

module.exports = { fetchSteamBatch, parseSteamDeadline, startOfDayBR }

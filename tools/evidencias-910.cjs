'use strict'

// Regras determinísticas depois da avaliação da edição e das páginas pelo Flick.
// Domínios do cliente 9.0.3. Os aliases abaixo representam a mesma origem.
const stores = [
  'amazon.com.br', 'mercadolivre.com.br', 'estantevirtual.com.br', 'shopee.com.br',
  'magazineluiza.com.br', 'rihappy.com.br', 'lego.com', 'lego.com.br', 'store.steampowered.com',
  'gog.com', 'store.playstation.com', 'xbox.com', 'nintendo.com', 'store.epicgames.com',
  'nuuvem.com', 'pipocaenanquim.com.br', 'darksidebooks.com.br', 'panini.com.br',
  'editorajbc.com.br', 'jbc.com.br', 'lojanewpop.com.br', 'newpop.com.br', 'devir.com.br',
  'comix.com.br', 'travessa.com.br', 'livrariadavila.com.br'
]
const marketplace = new Set(['amazon.com.br', 'mercadolivre.com.br', 'estantevirtual.com.br', 'shopee.com.br', 'magazineluiza.com.br'])
const aliases = new Map([['editorajbc.com.br', 'jbc.com.br'], ['lojanewpop.com.br', 'newpop.com.br'], ['lego.com.br', 'lego.com']])
const official = new Set(['lego.com', 'store.steampowered.com', 'gog.com', 'store.playstation.com', 'xbox.com',
  'nintendo.com', 'store.epicgames.com', 'pipocaenanquim.com.br', 'darksidebooks.com.br', 'panini.com.br',
  'jbc.com.br', 'newpop.com.br', 'devir.com.br'])
const stamp = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' })
const day = t => stamp.format(new Date(t))
const hour = 3600000
const money = x => Number.isSafeInteger(x) && x >= 0 && x <= 100000000
const optionalMoney = x => x === undefined || money(x)
const editionCondition = x => ['new', 'used'].includes(x)
const name = x => typeof x === 'string' && /^[^<>\x00-\x1f\x7f]{1,80}$/u.test(x) && x === x.trim() && !/https?:|@|github_pat_|gh[pousr]_/i.test(x)
const has = (o, k) => Object.hasOwn(o, k)
const object = o => !!o && typeof o === 'object' && !Array.isArray(o)
const list = (a, min = 1, max = 8) => Array.isArray(a) && a.length >= min && a.length <= max
function check(ok, why) {
  if (!ok) throw new Error('Curadoria 9.1 · ' + why)
}
function fields(o, required, optional = []) {
  check(object(o) && required.every(k => has(o, k)) &&
    Object.keys(o).every(k => required.includes(k) || optional.includes(k)), 'campos ausentes ou desconhecidos')
}
function time(s) {
  check(typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString() === (s.includes('.') ? s : s.slice(0, -1) + '.000Z'), 'data UTC inválida')
  return Date.parse(s)
}
function source(url, allowExternal = false) {
  check(typeof url === 'string' && url.length <= 2048 && /^https:\/\//.test(url) && !/[\s<>#\\]/.test(url), 'URL não pública')
  const u = new URL(url)
  const host = u.hostname
  const path = decodeURIComponent(u.pathname)
  check(!u.username && !u.password && !u.port && /^[a-z\d.-]+\.[a-z]{2,}$/i.test(host) &&
    !/(?:^|\.)(?:localhost|local|internal|invalid|test)$/.test(host) &&
    path.replace(/\//g, '') && !/\.(?:jpe?g|png|webp|gif|svg|avif)(?:$|\/)/i.test(path) &&
    !/(?:^|\/)(?:s|search|pesquisa|busca|buscar|resultados|catalogsearch|login|checkout|perfil|carrinho|cart|account|wishlist)(?:\/|$)/i.test(path) &&
    !/(?:^|\.)(?:lista|busca|search|images?)\./.test(host) &&
    !/(?:github_pat_|gh[pousr]_|[\x00-\x1f<>])/.test(decodeURIComponent(url)) &&
    ![...u.searchParams.keys()].some(k => /token|secret|password|credential|signature|session|authorization|api.?key|email|user.?id|^utm_|^(?:q|query|busca|search|keyword|tag|ref|gclid|fbclid|auth|key)$/i.test(k)),
  'use uma página comercial específica, sem credencial, busca, imagem ou rastreamento')
  const domain = stores.find(d => host === d || host.endsWith('.' + d))
  check(domain || allowExternal, 'domínio não aprovado')
  return aliases.get(domain) || domain || host.replace(/^www\./, '')
}
function matchEdition(item, url, domain) {
  const u = new URL(url)
  const ids = item.identifiers || {}
  if (domain === 'store.steampowered.com') {
    const app = u.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1]
    check(app && (!ids.steamAppId || app === String(ids.steamAppId)) &&
      (!u.searchParams.has('cc') || u.searchParams.get('cc').toLowerCase() === 'br'), 'Steam App ID ou região divergente')
  }
  if (domain === 'amazon.com.br') {
    const asin = s => s.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})(?:[/?]|$)/i)?.[1].toUpperCase()
    const code = asin(u.pathname)
    const known = (item.defaults || []).filter(s => /^https:\/\/(?:www\.)?amazon\.com\.br\//i.test(s)).map(asin).filter(Boolean)
    if (ids.asin) known.push(ids.asin.toUpperCase())
    check(code && (!known.length || known.includes(code)), 'ASIN ausente ou divergente')
  }
}
// Chaves privadas e locais ao lote. O motor só conserva a URL e o sinal.
function monthlyProof(item, e, domain) {
  const restricted = e.signal === 'restricted'
  const keys = ['restriction', 'sellerKey', 'stockKey'].some(k => has(e, k))
  check(!keys || restricted, 'identificação comercial fora da prova de escassez')
  check(!e.specialPreorder || !['restricted', 'outOfPrint', 'discontinued'].includes(e.signal),
    'pré-venda não caracteriza escassez ou descontinuação')
  if (steamOnly(item)) check(domain === 'store.steampowered.com', 'verifique a edição digital na Steam')
  // As filas atuais trazem media. Comprovantes antigos sem mídia continuam legíveis.
  if (e.signal === 'normal' && item.media) check(e.retailStock, 'confirme a circulação regular em estoque')
  if (!restricted || (!item.media && !keys)) return
  check(['resaleOnly', 'limitedDistribution', 'importOnly'].includes(e.restriction),
    'explique a restrição efetiva de circulação')
  if (marketplace.has(domain) || has(e, 'sellerKey')) {
    check(name(e.sellerKey) && /^v[1-9]\d*$/.test(e.sellerKey), 'identifique o vendedor com uma chave local')
  }
  if (has(e, 'stockKey')) {
    check(name(e.stockKey) && /^e[1-9]\d*$/.test(e.stockKey), 'identifique o estoque com uma chave local')
  }
}
const importRefDomains = ['superanius.com', 'walmart.com', 'ebay.com', 'amazon.com', 'jazwarespokemon.fandom.com', 'kodansha.us']
function evidenceFor(item, d, daily) {
  check(list(d.evidence, 1, 64), 'faltam evidências individuais')
  const allowImportRef = !daily && d.verdict === 'rare' && d.row?.reason === 'importScarcity'
  const byURL = new Map()
  for (const e of d.evidence) {
    fields(e, ['url', 'signal', 'exact'], ['official', 'sellerVerified', 'retailStock', 'goodCondition', 'monitor', 'specialPreorder', 'standardPrice',
      ...(daily ? ['steamEndsAt', 'steamEndDateBR', 'steamEndConfirmed'] : ['restriction', 'sellerKey', 'stockKey'])])
    const host = (() => { try { return new URL(e.url).hostname.replace(/^www\./, '') } catch { return '' } })()
    const isImportRef = allowImportRef && importRefDomains.some(dom => host === dom || host.endsWith('.' + dom))
    const ext = isImportRef || (daily && (item.defaults.includes(e.url) || d.defaultChecks?.some(c => c?.source === e.url && e.monitor === true)))
    const domain = source(e.url, ext)
    if (!e.monitor) matchEdition(item, e.url, domain)
    check(!byURL.has(e.url) && e.exact === true &&
      ['normal', 'restricted', 'outOfPrint', 'discontinued', 'available', 'unavailable'].includes(e.signal), 'edição incerta, evidência duplicada ou sinal inválido')
    for (const k of ['official', 'sellerVerified', 'retailStock', 'goodCondition', 'monitor', 'specialPreorder']) {
      if (has(e, k)) check(e[k] === true, 'confirmação inválida')
    }
    if (e.monitor) check(ext && !e.official && d.defaultChecks.some(c => c.source === e.url && c.url !== e.url && c.status !== 'unknown'), 'monitor sem comparação')
    if (has(e, 'standardPrice')) check(daily && e.official && !e.monitor && domain === 'store.steampowered.com' &&
      item.media === 'Jogo' && e.signal === 'available' && money(e.standardPrice), 'preço integral exige a oferta oficial do jogo na Steam')
    if (e.official) check(official.has(domain), 'origem não oficial')
    if (['outOfPrint', 'discontinued'].includes(e.signal)) check(e.official, 'falta declaração oficial')
    if (!e.monitor && marketplace.has(domain) && e.signal !== 'unavailable') check(e.sellerVerified, 'procedência ou vendedor não verificado')
    if (e.signal === 'normal') {
      check(!e.specialPreorder && !e.goodCondition && !e.monitor, 'pré-venda, usado ou monitor não comprovam distribuição regular')
      if (marketplace.has(domain)) check(e.retailStock, 'anúncio isolado não comprova estoque regular de varejo')
    }
    if (!daily) monthlyProof(item, e, domain)
    byURL.set(e.url, { ...e, domain })
  }
  return byURL
}
// O mesmo vendedor ou estoque pode reaparecer em outro domínio. Agrupe os
// vínculos inclusive quando uma das páginas não foi escolhida para o selo.
function commercialGroups(evidence, all) {
  const groups = new Map()
  for (const e of all) {
    if (e.signal !== 'restricted') continue
    const keys = [e.domain, e.sellerKey, e.stockKey].filter(Boolean)
    const group = new Set(keys)
    for (const k of keys) for (const id of groups.get(k) || []) group.add(id)
    for (const id of group) groups.set(id, group)
  }
  return new Set(evidence.filter(e => e.signal === 'restricted').map(e => groups.get(e.domain))).size
}
function scarcity(evidence, reason, all = evidence) {
  check(!evidence.some(e => e.signal === 'normal' || e.monitor), 'circulação normal ou fonte indireta')
  const notices = evidence.filter(e => e.official && ['outOfPrint', 'discontinued'].includes(e.signal))
  if (reason === 'outOfPrint' || reason === 'discontinued') {
    check(notices.some(e => e.signal === reason), 'motivo sem declaração oficial correspondente')
  } else if (reason === 'importScarcity' && evidence.every(e => e.signal === 'restricted' && e.restriction === 'importOnly')) {
    check(commercialGroups(evidence, all) >= 1, 'escassez de importação sem origem comprovada')
  } else if (reason) {
    check(commercialGroups(evidence, all) >= 2, 'escassez sem duas origens comerciais independentes')
  } else {
    const groups = new Set(evidence.filter(e => e.signal === 'restricted').map(e => e.domain))
    check(notices.length || groups.size >= 2, 'restrição sem duas origens independentes')
  }
}
function rarity(d, sources) {
  const es = [...sources.values()]
  if (d.verdict === 'common') {
    check(!has(d, 'row') && es.some(e => e.signal === 'normal') &&
      !es.some(e => ['restricted', 'outOfPrint', 'discontinued'].includes(e.signal)), 'circulação regular não demonstrada ou contraditória')
    return
  }
  check(d.verdict === 'rare', 'classificação de raridade inválida')
  const r = d.row
  fields(r, ['id', 'reason', 'checkedAt', 'sources'])
  check(r.id === d.id && r.checkedAt === d.checkedAt && list(r.sources) && new Set(r.sources).size === r.sources.length &&
    r.sources.every(url => sources.has(url)) && ['outOfPrint', 'limitedAvailability', 'discontinued', 'limitedEdition', 'importScarcity'].includes(r.reason),
  'linha de raridade inválida')
  check(!es.some(e => e.signal === 'normal'), 'circulação ampla contradiz raridade')
  scarcity(r.sources.map(url => sources.get(url)), r.reason, es)
}
function daily(item, d, sources, at) {
  const fresh = s => time(s) <= at && day(s) === day(at)
  const observed = new Map()
  const defaults = new Map()
  const expected = new Set(item.defaults)
  check(Array.isArray(d.defaultChecks) && d.defaultChecks.length === expected.size && list(d.observations, 1, 64), 'padrões ou observações ausentes')
  for (const c of d.defaultChecks) {
    fields(c, ['url', 'status', 'checkedAt'], ['price', 'condition', 'source'])
    const domain = source(c.url, true)
    check(expected.has(c.url) && !defaults.has(c.url) && fresh(c.checkedAt) &&
      ['available', 'unavailable', 'unknown'].includes(c.status), 'padrão omitido, repetido ou desatualizado')
    defaults.set(c.url, c)
    if (c.status === 'unknown') {
      check(!has(c, 'price') && !has(c, 'condition') && !has(c, 'source'), 'lacuna com informação não confirmada')
      continue
    }
    matchEdition(item, c.url, domain)
    const e = sources.get(c.source ?? c.url)
    check(e && (!has(c, 'source') || e.monitor) && (c.status === 'available'
      ? ['normal', 'available'].includes(e.signal) && money(c.price) && editionCondition(c.condition)
      : e.signal === 'unavailable' && !has(c, 'price') && (!has(c, 'condition') || editionCondition(c.condition))), 'comparação sem evidência compatível')
  }
  for (const o of d.observations) {
    fields(o, ['url', 'store', 'available', 'checkedAt'], ['condition', 'price', 'shipping'])
    const c = defaults.get(o.url)
    const e = sources.get(c?.source || o.url)
    check(e && !observed.has(o.url) && name(o.store) && fresh(o.checkedAt), 'observação ausente, duplicada ou inválida')
    if (o.available === true) {
      check(['normal', 'available'].includes(e.signal) && money(o.price) && optionalMoney(o.shipping) && editionCondition(o.condition), 'preço, condição ou estoque não verificado')
    } else {
      check(o.available === false && e.signal === 'unavailable' && !has(o, 'price') && !has(o, 'shipping') &&
        (!has(o, 'condition') || editionCondition(o.condition)), 'indisponibilidade não confirmada')
    }
    if (c) check(c.status === (o.available ? 'available' : 'unavailable') && c.price === o.price &&
      (!c.condition || c.condition === o.condition), 'observação diverge do padrão')
    observed.set(o.url, o)
  }
  if (!has(d, 'row')) return
  const r = d.row
  fields(r, ['id', 'reason', 'opportunity', 'exceptional', 'offers'])
  check(r.id === d.id && ['deal', 'lowPrice', 'rare', 'restock', 'preorder', 'used'].includes(r.reason) && list(r.offers) &&
    typeof r.exceptional === 'boolean' && Number.isInteger(r.opportunity) && r.opportunity >= 0 && r.opportunity <= 100 &&
    d.termsMatched === true, 'oferta, prioridade ou equivalência de pagamento inválida')
  const current = [...observed.values(), ...defaults.values()]
  const history = (item.history || []).filter(o => o.profile === d.profile && o.id === d.id && Date.parse(o.checkedAt) < at &&
    Date.parse(o.checkedAt) >= at - 90 * 24 * hour)
  const seen = new Set()
  for (const a of r.offers) {
    fields(a, ['store', 'url', 'price', 'condition', 'checkedAt'], ['shipping', 'referencePrice', 'referenceKind'])
    source(a.url)
    const o = observed.get(a.url)
    const e = sources.get(a.url)
    check(o?.available && !seen.has(a.url) && e && !e.monitor && !defaults.get(a.url)?.source &&
      ['store', 'price', 'shipping', 'condition', 'checkedAt'].every(k => a[k] === o[k]), 'destino sem estoque direto ou divergente')
    seen.add(a.url)
    check(a.condition !== 'used' || e.goodCondition, 'estado de conservação não confirmado')
    if (r.reason === 'used') check(a.condition === 'used', 'condição incompatível')
    if (r.reason === 'rare' && !item.monthlyRare) scarcity([...sources.values()].filter(x => !x.monitor && stores.includes(x.domain)))
    if (r.reason === 'restock') check(history.some(h => h.available === false && h.url === a.url) ||
      [...sources.values()].some(x => x.official && ['restricted', 'unavailable', 'outOfPrint', 'discontinued'].includes(x.signal)), 'reposição sem referência')
    if (r.reason === 'preorder') check(e.specialPreorder && [...sources.values()].some(x => x.official && x.specialPreorder), 'pré-venda especial não confirmada')
    for (const c of defaults.values()) {
      if (c.status === 'unknown') check(['rare', 'restock', 'preorder'].includes(r.reason), 'preço sem comparação integral')
      if (c.status !== 'available' || c.condition !== a.condition) continue
      const shipping = observed.get(c.url)?.shipping
      const both = money(shipping) && money(a.shipping)
      check(a.price + (both ? a.shipping : 0) <= c.price + (both ? shipping : 0), 'padrão equivalente mais barato')
    }
    if (has(a, 'referencePrice')) {
      const past = a.referenceKind === 'observed'
      check((past || a.referenceKind === 'verifiedComparison') && money(a.referencePrice) && a.referencePrice > a.price &&
        ((!past && e.standardPrice === a.referencePrice && a.condition === 'new') ||
          (past ? history : current).some(x => (past ? x.available === true : x.url !== a.url) &&
          x.condition === a.condition && x.price === a.referencePrice)), 'referência não comprovada')
    } else {
      check(!has(a, 'referenceKind') && (r.reason !== 'deal' && (r.reason !== 'lowPrice' || (['Figures', 'LEGO'].includes(item.media) && a.condition === 'new' && a.price === item.collectionMinimum))), 'oferta de preço sem referência verificável')
    }
  }
}
// A mesma regra vale na entrada e na leitura de uma oferta já publicada.
function steamDeal(offer, item) {
  if (offer?.store !== 'Steam' || offer.condition !== 'new' ||
      (has(offer, 'shipping') && offer.shipping !== 0) ||
      offer.referenceKind !== 'verifiedComparison' || !money(offer.price) ||
      !money(offer.referencePrice) || offer.referencePrice <= offer.price) return false
  try {
    const app = offer.url.match(/^https:\/\/store\.steampowered\.com\/app\/([1-9]\d{0,9})(?:\/[^/?#\\\s]+)?\/?(?:\?[^#\s]*)?$/)?.[1]
    if (!app || +app > 4294967295 || source(offer.url) !== 'store.steampowered.com') return false
    const url = new URL(offer.url)
    const path = url.pathname.match(/^\/app\/([1-9]\d*)(?:\/([^/]+))?\/?$/)
    if (path?.[1] !== app || /[\\/]/.test(decodeURIComponent(path[2] || ''))) return false
    for (const [k, v] of url.searchParams) {
      if (k.toLowerCase() === 'cc' && v.toLowerCase() !== 'br') return false
    }
    const known = item?.identifiers?.steamAppId
    const ids = (item?.defaults || []).map(s => s.match(/^https:\/\/store\.steampowered\.com\/app\/(\d+)(?:[/?]|$)/)?.[1]).filter(Boolean)
    return (!item || item.media === 'Jogo') && (!known || String(known) === app) && (!ids.length || ids.includes(app))
  } catch { return false }
}
// Se a Steam só informar o dia no Brasil, a dispensa termina assim que
// esse dia começa em São Paulo. Não atribuir à loja um horário não anunciado.
function startOfFinalDay(date) {
  check(typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date), 'data brasileira da promoção inválida')
  const midnight = time(date + 'T00:00:00Z')
  const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })
  let lo = midnight - 12 * hour, hi = midnight + 12 * hour
  while (hi - lo > 1) {
    const t = Math.floor((lo + hi) / 2)
    if (local.format(t) < date) lo = t
    else hi = t
  }
  check(local.format(hi) === date, 'dia final não identificado')
  return hi
}
// Só após daily() validar edição, estoque, observação e referência da oferta.
// validUntil é exclusivamente uma saída. A decisão recebida permanece imutável.
function withSteamDeadline(item, d, sources, clock) {
  const timed = [...sources.values()].filter(e => has(e, 'steamEndsAt') || has(e, 'steamEndDateBR') || has(e, 'steamEndConfirmed'))
  if (!timed.length) return d
  const [e] = timed
  const offer = d.row?.offers[0]
  check(timed.length === 1 && e.steamEndConfirmed === true && has(e, 'standardPrice') &&
    d.row?.reason === 'deal' && d.row.offers.length === 1 && offer.url === e.url &&
    offer.referencePrice === e.standardPrice && steamDeal(offer, item),
    'fim sem promoção oficial da Steam no Brasil')
  check(has(e, 'steamEndsAt') !== has(e, 'steamEndDateBR'), 'informe um único término confirmado')
  const end = has(e, 'steamEndsAt') ? time(e.steamEndsAt) : startOfFinalDay(e.steamEndDateBR)
  check(end > clock, 'promoção Steam vencida')
  return { ...d, row: { ...d.row, offers: [{ ...offer, validUntil: new Date(end).toISOString() }] } }
}
function steamOnly(item){
  const ids=item.identifiers||{}
  return Boolean(item.media==='Jogo'&&(ids.steamAppId||/\bsteam\b/i.test([ids.platform,ids.platforms].join(' '))||item.defaults?.some(x=>x.startsWith('https://store.steampowered.com/app/'))))
}
function allowed915(item,url){
  try{
    const u=new URL(url), h=u.hostname
    if(u.protocol!=='https:')return false
    if(h==='store.steampowered.com')return item.media==='Jogo'&&/^\/app\/[1-9]\d*(?:\/|$)/.test(u.pathname)
    if(steamOnly(item))return false
    return ['amazon.com.br','mercadolivre.com.br','shopee.com.br','estantevirtual.com.br'].some(d=>h===d||h.endsWith('.'+d))
  }catch{return false}
}
// Conclusão explícita da análise no ciclo. Não atesta estoque nem circulação.
const outcomes = new Set(['noMatch','noReliableOffer','notReleased','insufficientEvidence','conflictingEvidence','unavailable'])
const closed = e => e.status === 'notFound' && e.closed === true && outcomes.has(e.outcome)
function validate(item, d, kind, now) {
  const base = ['profile', 'id', 'identity', 'status', 'checkedAt']
  check(['rarity', 'daily'].includes(kind) && object(item) && object(d) && ['me', 'partner'].includes(item.profile) &&
    typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(item.id) && !['__proto__', 'constructor', 'prototype'].includes(item.id) &&
    typeof item.identity === 'string' && item.identity && ['id', 'profile', 'identity'].every(k => item[k] === d[k]), 'perfil, ID ou edição divergente')
  const at = time(d.checkedAt)
  const clock = time(now)
  check(at <= clock && clock - at <= 36 * hour && (kind !== 'daily' || day(at) === day(clock)), 'marcação futura ou fora do ciclo')
  if (d.status !== 'verified') {
    if (closed(d)) {
      fields(d, [...base, 'closed', 'outcome'])
      return d
    }
    fields(d, base)
    check(['blocked', 'notFound', 'inconclusive'].includes(d.status), 'estado inválido')
    return d
  }
  if (kind === 'rarity') {
    fields(d, [...base, 'verdict', 'evidence'], ['row'])
    rarity(d, evidenceFor(item, d, false))
  } else {
    const physical=item.media==='Jogo'&&d.observations?.some(o=>!o.url.startsWith('https://store.steampowered.com/'))
    fields(d, [...base, 'defaultChecks', 'observations', 'evidence',...(physical?['physical']:[])], ['row', 'termsMatched'])
    if(physical)check(d.physical===true,'confirme mídia física e plataforma')
    if(item.media)check(d.observations.every(o=>allowed915(item,o.url))&&(!d.row||d.row.offers.every(o=>allowed915(item,o.url))),'destino fora das lojas de Curadoria')
    check(Array.isArray(item.defaults) && Array.isArray(d.defaultChecks) && (!has(d, 'termsMatched') || d.termsMatched === true), 'padrões inválidos')
    const sources = evidenceFor(item, d, true)
    daily(item, d, sources, at)
    return withSteamDeadline(item, d, sources, clock)
  }
  return d
}
module.exports = { validate, allowed915, closed, steamOnly, steamDeal }

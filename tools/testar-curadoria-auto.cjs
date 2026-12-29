#!/usr/bin/env node
'use strict'
// Suíte de testes offline (dados sintéticos, sem rede) para o Motor de Curadoria Adaptativa.
const test = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { commerceKey, classifyTier, extractAsin, extractSteamAppId } = require('./curadoria/tiers.cjs')
const { emptyState, recordObservation, recordFailure, computeStats, pruneState } = require('./curadoria/history.cjs')
const { fetchSteamBatch, parseSteamDeadline, startOfDayBR } = require('./curadoria/collectors/steam.cjs')
const { parseBrlCents, normalizeApifyRow, fetchAmazonApifyBatch, fetchAmazonApifyPool } = require('./curadoria/collectors/amazon-apify.cjs')
const { fetchPublisherSignals } = require('./curadoria/collectors/publishers.cjs')
const { evaluateOpportunity } = require('./curadoria/opportunities.cjs')
const { updateContinuousRarity } = require('./curadoria/rarity-engine.cjs')
const { buildPublications } = require('./curadoria/publish.cjs')
const { verifySnapshot, dailyFingerprint } = require('./curadoria-910.cjs')

const NOW = '2026-12-29T18:00:00.000Z'
const REV = 'a'.repeat(40)

test('tiers: chave comercial deduplica perfis e classifica T0/T1/T2/T3', () => {
  const livro = {
    profile: 'me', id: 'w1', identity: 'id1', media: 'Livro', title: 'Exemplo',
    priority: 250, identifiers: { isbn: '9788535914849' }, defaults: ['https://www.amazon.com.br/dp/8535914846']
  }
  const livroPartner = { ...livro, profile: 'partner', id: 'w2', identity: 'id2' }
  assert.equal(extractAsin(livro), '8535914846')
  assert.equal(commerceKey(livro), 'asin:8535914846')
  assert.equal(commerceKey(livroPartner), 'asin:8535914846')

  const game = {
    profile: 'me', id: 'g1', identity: 'idg', media: 'Jogo', title: 'Hollow',
    priority: 200, identifiers: { steamAppId: '367520' }, defaults: ['https://store.steampowered.com/app/367520/']
  }
  assert.equal(extractSteamAppId(game), '367520')
  assert.equal(commerceKey(game), 'steam:367520')

  const nowMs = Date.parse(NOW)
  assert.equal(classifyTier(game, { inDaily: true, activeHighlight: false, activeRare: false, nowMs }), 'T0')
  assert.equal(classifyTier(livro, { inDaily: false, activeHighlight: false, activeRare: false, nowMs }), 'T3')
  assert.equal(classifyTier(livro, { inDaily: true, activeHighlight: true, activeRare: false, nowMs }), 'T0')
  assert.equal(classifyTier({ ...livro, priority: 450 }, { inDaily: true, activeHighlight: false, activeRare: false, nowMs }), 'T1')
  assert.equal(classifyTier(livro, { inDaily: true, activeHighlight: false, activeRare: false, nowMs }), 'T2')
})

test('history: compressão por deltas e cálculo de mediana/mínimo/OOS', () => {
  const state = emptyState()
  // Dia 1: R$ 60,00
  recordObservation(state, 'asin:8535914846', {
    store: 'amazon', url: 'https://www.amazon.com.br/dp/8535914846',
    available: true, price: 6000, condition: 'new', checkedAt: '2026-12-01T12:00:00.000Z'
  }, '2026-12-01T12:00:00.000Z')
  // Dia 2: preço quase idêntico (R$ 60,50 < 2%) -> não deve inflar pontos
  recordObservation(state, 'asin:8535914846', {
    store: 'amazon', url: 'https://www.amazon.com.br/dp/8535914846',
    available: true, price: 6050, condition: 'new', checkedAt: '2026-12-02T12:00:00.000Z'
  }, '2026-12-02T12:00:00.000Z')
  assert.equal(state.items['asin:8535914846'].points.length, 1)

  // Dia 10: queda real para R$ 40,00 (> 2%) -> novo ponto gravado
  recordObservation(state, 'asin:8535914846', {
    store: 'amazon', url: 'https://www.amazon.com.br/dp/8535914846',
    available: true, price: 4000, condition: 'new', checkedAt: '2026-12-10T12:00:00.000Z'
  }, '2026-12-10T12:00:00.000Z')
  assert.equal(state.items['asin:8535914846'].points.length, 2)

  const stats = computeStats(state.items['asin:8535914846'], Date.parse(NOW))
  assert.equal(stats.min180d, 4000)
  assert.equal(stats.median90d, 5000)

  // Falha de acesso -> backoff exponencial sem marcar unavailable
  recordFailure(state, 'asin:8535914846', 'blocked', NOW, 'HTTP 503')
  assert.equal(state.schedule['asin:8535914846'].status, 'blocked')
  assert.ok(Date.parse(state.schedule['asin:8535914846'].retryAt) > Date.parse(NOW))

  pruneState(state, new Set(['asin:8535914846']), NOW)
  assert.ok(state.links['asin:8535914846'].amazon)
})

test('steam: parser de data PT-BR com virada de ano e lote oficial', async () => {
  const htmlPt = '<p class="game_purchase_discount_countdown">PROMOÇÃO ESPECIAL! Oferta válida até 4 de janeiro</p>'
  const dl = parseSteamDeadline(htmlPt, NOW)
  assert.equal(dl.steamEndDateBR, '2027-01-04')
  assert.equal(dl.validUntil, startOfDayBR('2027-01-04'))

  const mockFetch = async url => {
    if (url.includes('/api/appdetails')) {
      return {
        ok: true,
        json: async () => ({
          '367520': { success: true, data: { price_overview: { currency: 'BRL', initial: 4699, final: 2349, discount_percent: 50 } } }
        })
      }
    }
    return { ok: true, text: async () => htmlPt }
  }

  const res = await fetchSteamBatch([{ commerceKey: 'steam:367520', steamAppId: '367520' }], { fetch: mockFetch, nowIso: NOW })
  const hit = res.get('steam:367520')
  assert.equal(hit.status, 'available')
  assert.equal(hit.price, 2349)
  assert.equal(hit.standardPrice, 4699)
  assert.equal(hit.validUntil, startOfDayBR('2027-01-04'))
})

test('amazon-apify: normalização BRL, rejeição de moeda estrangeira e circuit breaker', async () => {
  assert.equal(parseBrlCents('R$ 59,90'), 5990)
  assert.equal(parseBrlCents('R$ 1.299,00'), 129900)
  assert.equal(parseBrlCents(49.9), 4990)
  assert.equal(parseBrlCents('$19.99'), null)
  assert.equal(parseBrlCents('USD 20'), null)

  const okRow = normalizeApifyRow({
    asin: '8535914846', price: 42.9, retailPrice: 69.9, currency: 'BRL',
    warehouseAvailability: 'Em estoque', soldBy: 'Amazon.com.br', fulfilledBy: 'Amazon'
  }, 'axesso_data~amazon-product-details-scraper', '8535914846', NOW)
  assert.equal(okRow.status, 'available')
  assert.equal(okRow.price, 4290)
  assert.equal(okRow.retailStock, true)
  assert.equal(okRow.sellerTrusted, true)

  const oosRow = normalizeApifyRow({
    asin: '8535914846', warehouseAvailability: 'Não disponível.', currency: 'BRL'
  }, 'axesso_data~amazon-product-details-scraper', '8535914846', NOW)
  assert.equal(oosRow.status, 'unavailable')
  assert.equal(oosRow.available, false)

  const usdRow = normalizeApifyRow({
    asin: '8535914846', price: 15.0, currency: 'USD'
  }, 'siteacs~amazon-product-details', '8535914846', NOW)
  assert.equal(usdRow.status, 'inconclusive')

  // Circuit breaker com alta taxa de bloqueio
  const groups = Array.from({ length: 10 }, (_, i) => ({
    commerceKey: 'asin:B00000000' + i,
    asin: 'B00000000' + i
  }))
  const mockBlockedFetch = async () => ({
    ok: true,
    json: async () => groups.map(g => ({ asin: g.asin, status: 'blocked', reason: 'captcha' }))
  })
  const { meta } = await fetchAmazonApifyBatch(groups, { token: 'fake-token', fetch: mockBlockedFetch, nowIso: NOW, chunkSize: 10 })
  assert.equal(meta.circuitTripped, true)
  assert.equal(meta.blocked, 10)
})

test('publishers VTEX: confirma estoque e preço de capa pelo ISBN exato', async () => {
  const mockFetch = async url => {
    if (!url.includes('darksidebooks')) return { ok: false }
    return {
      ok: true,
      json: async () => [{
        productReference: '9788594541475',
        linkText: 'dracula-dark-edition',
        items: [{ ean: '9788594541475', sellers: [{ commertialOffer: { IsAvailable: true, AvailableQuantity: 10, Price: 69.9, ListPrice: 89.9 } }] }]
      }]
    }
  }
  const res = await fetchPublisherSignals([{
    commerceKey: 'asin:8594541476', isbn: '9788594541475', publisher: 'DarkSide'
  }], { fetch: mockFetch, nowIso: NOW })
  const hits = res.get('asin:8594541476')
  assert.equal(hits.length, 1)
  assert.equal(hits[0].available, true)
  assert.equal(hits[0].coverPrice, 8990)
})

test('opportunities + rarity + publish: gera lote completo íntegro em verifySnapshot', () => {
  const state = emptyState()
  const itemBook = {
    profile: 'me', id: 'wBook1', profileId: 'me/wBook1', identity: 'hash-book-1',
    commerceKey: 'asin:8535914846', asin: '8535914846', steamAppId: null, isSteam: false,
    media: 'Livro', title: 'Livro Teste', priority: 500, tier: 'T0', inDaily: true,
    activeRare: false, activeHighlight: false, steamHeld: false,
    identifiers: { isbn: '9788535914849' },
    defaults: ['https://www.amazon.com.br/dp/8535914846']
  }
  const itemGame = {
    profile: 'me', id: 'wGame1', profileId: 'me/wGame1', identity: 'hash-game-1',
    commerceKey: 'steam:367520', asin: null, steamAppId: '367520', isSteam: true,
    media: 'Jogo', title: 'Jogo Teste', priority: 600, tier: 'T0', inDaily: true,
    activeRare: false, activeHighlight: false, steamHeld: false,
    identifiers: { steamAppId: '367520' },
    defaults: ['https://store.steampowered.com/app/367520/']
  }

  // Semear histórico anterior de R$ 80 -> R$ 80 para o livro ter mediana real
  recordObservation(state, 'asin:8535914846', {
    store: 'amazon', url: 'https://www.amazon.com.br/dp/8535914846',
    available: true, price: 8000, condition: 'new', checkedAt: '2026-11-15T12:00:00.000Z'
  }, '2026-11-15T12:00:00.000Z')
  recordObservation(state, 'asin:8535914846', {
    store: 'amazon', url: 'https://www.amazon.com.br/dp/8535914846',
    available: true, price: 7800, condition: 'new', checkedAt: '2026-12-10T12:00:00.000Z'
  }, '2026-12-10T12:00:00.000Z')

  // Oferta de hoje: livro caiu para R$ 49,90 (desconto real > 35% vs mediana) + Steam 50% com validUntil
  const bookObs = {
    status: 'available', store: 'amazon', storeLabel: 'Amazon Brasil',
    url: 'https://www.amazon.com.br/dp/8535914846', available: true, price: 4990,
    condition: 'new', sellerTrusted: true, retailStock: true, checkedAt: NOW
  }
  const gameObs = {
    status: 'available', store: 'steam', storeLabel: 'Steam',
    url: 'https://store.steampowered.com/app/367520/', available: true, price: 2349,
    standardPrice: 4699, discountPercent: 50, condition: 'new', shipping: 0,
    sellerTrusted: true, official: true, validUntil: startOfDayBR('2027-01-04'), checkedAt: NOW
  }
  recordObservation(state, 'asin:8535914846', bookObs, NOW)
  recordObservation(state, 'steam:367520', gameObs, NOW)

  const plan = {
    nowIso: NOW,
    nowMs: Date.parse(NOW),
    allItems: [itemBook, itemGame],
    groups: [
      { commerceKey: 'asin:8535914846', asin: '8535914846', isSteam: false, media: 'Livro', tier: 'T0', inDaily: true, activeRare: false, members: [itemBook] },
      { commerceKey: 'steam:367520', steamAppId: '367520', isSteam: true, media: 'Jogo', tier: 'T0', inDaily: true, activeRare: false, members: [itemGame] }
    ]
  }

  const prevDaily = { schema: 'phantasmagoria/curation/1', generatedAt: NOW, sourceRevision: REV, profiles: { me: { eligible: 2, checked: 0, complete: false, rows: [] }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } } }
  const prevRarity = { schema: 'phantasmagoria/rarity/1', generatedAt: NOW, sourceRevision: REV, profiles: { me: { eligible: 2, checked: 0, complete: false, rows: [] }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } } }
  const prevObs = { schema: 'phantasmagoria/curation-observations/1', rows: [], coverage: { me: {}, partner: {} }, notified: [] }

  const built = buildPublications({
    plan,
    revision: REV,
    state,
    prevDaily,
    prevRarity,
    prevObs,
    prevQueueDaily: null,
    prevQueueRarity: null,
    freshSteam: new Map([['steam:367520', gameObs]]),
    freshAmazon: new Map([['asin:8535914846', bookObs]]),
    freshPublishers: new Map(),
    previousOosDaysByKey: new Map(),
    nowIso: NOW
  })

  // Validar integridade completa com verifySnapshot do motor oficial
  verifySnapshot(built.files['curation/queue-daily.json'], built.files['curation/daily.json'], built.files['curation/observations.json'])
  verifySnapshot(built.files['curation/queue-rarity.json'], built.files['curation/rarity.json'])

  const dailyRows = built.files['curation/daily.json'].profiles.me.rows
  assert.equal(dailyRows.length, 2)
  const gameRow = dailyRows.find(r => r.id === 'wGame1')
  assert.equal(gameRow.reason, 'deal')
  assert.equal(gameRow.offers[0].validUntil, startOfDayBR('2027-01-04'))
  assert.equal(built.files['curation/queue-daily.json'].entries['me/wGame1'].validUntil, startOfDayBR('2027-01-04'))

  // Livro confirmado em estoque varejo Amazon -> raridade renovada como common automaticamente!
  assert.equal(built.files['curation/queue-rarity.json'].entries['me/wBook1'].result, 'common')
  assert.equal(built.files['curation/links.json'].profiles.me.wBook1[0], 'https://www.amazon.com.br/dp/8535914846')
  assert.equal(built.files['curation/links.json'].profiles.me.wGame1[0], 'https://store.steampowered.com/app/367520/')
  assert.ok(built.files['curation/observations.json'].adaptive)

  // Checar evaluateOpportunity para restock
  const restock = evaluateOpportunity({ tier: 'T0' }, itemBook, bookObs, state.items['asin:8535914846'], { median90d: null, sampleCount90d: 0 }, { previousOosDays: 10 })
  assert.equal(restock.reason, 'restock')
  assert.equal(restock.exceptional, true)
})

test('amazon-search-apify: ignora brindes GWP/anúncios e pontua candidatos válidos', async () => {
  const { isNonRetailItem, buildSearchQuery, scoreCandidate, discoverMissingAsins } = require('./curadoria/collectors/amazon-search-apify.cjs')
  const gwp = { media: 'LEGO', title: 'Vaso', productCode: '40762', isSteam: false, asin: null, inDaily: true, members: [{ id: 'wGwp', profile: 'me', identifiers: {} }] }
  const lego = { media: 'LEGO', title: 'Guirlanda', productCode: '10340', isSteam: false, asin: null, inDaily: true, members: [{ id: 'wLego', profile: 'me', identifiers: {} }] }
  const game = { media: 'Jogo', title: 'Demon’s Souls', isSteam: false, asin: null, inDaily: true, members: [{ id: 'wPs5', profile: 'me', identifiers: { platform: 'PlayStation' } }] }

  assert.equal(isNonRetailItem(gwp), true)
  assert.equal(isNonRetailItem(lego), false)
  assert.equal(buildSearchQuery(lego), 'LEGO 10340')
  assert.equal(scoreCandidate(lego, { asin: 'B0D1234567', title: 'Kit de luz LED para LEGO 10340' }), -1)
  assert.ok(scoreCandidate(lego, { asin: 'B0D9999999', title: 'LEGO Botanicals Guirlanda 10340' }) >= 90)
  assert.ok(scoreCandidate(game, { asin: 'B08JH7M6MN', title: "Demon's Souls - PlayStation 5" }) >= 80)

  const mockFetch = async () => ({
    ok: true,
    json: async () => [
      { keyword: 'LEGO 10340', asin: 'B0D9999999', title: 'LEGO Botanicals Guirlanda 10340', price: 699.9 },
      { keyword: "Demon's Souls PS5 mídia física", asin: 'B08JH7M6MN', title: "Demon's Souls - PlayStation 5", price: 199.9 }
    ]
  })
  const out = await discoverMissingAsins({ groups: [gwp, lego, game] }, { token: 'fake', fetch: mockFetch })
  assert.equal(out.skippedNonRetail.length, 1)
  assert.equal(out.proposals.length, 2)
  assert.equal(out.proposals[0].asin, 'B0D9999999')
})

test('amazon-apify pool: usa saldo/ciclo real, margem de segurança e divide entre duas contas sem vazar tokens', async () => {
  const groups = [
    { commerceKey: 'asin:B000000001', asin: 'B000000001' },
    { commerceKey: 'asin:B000000002', asin: 'B000000002' },
    { commerceKey: 'asin:B000000003', asin: 'B000000003' },
    { commerceKey: 'asin:B000000004', asin: 'B000000004' }
  ]
  const seenCalls = []
  const mockFetch = async (url, init) => {
    const auth = init?.headers?.authorization || ''
    const isLimits = String(url).includes('/users/me/limits')
    seenCalls.push({ url: String(url), auth, isLimits })
    if (isLimits) {
      if (auth === 'Bearer tok-primary') {
        return {
          ok: true,
          json: async () => ({
            data: {
              limits: { maxMonthlyUsageUsd: 5.0 },
              current: { monthlyUsageUsd: 4.935 }, // sobra $0.065 -> com margem $0.06 => $0.005 => 3 itens
              monthlyUsageCycle: { startAt: '2026-12-29T00:00:00.000Z', endAt: '2027-01-28T23:59:59.999Z' }
            }
          })
        }
      }
      return {
        ok: true,
        json: async () => ({
          data: {
            limits: { maxMonthlyUsageUsd: 5.0 },
            current: { monthlyUsageUsd: 4.939 }, // sobra $0.061 -> com margem $0.06 => $0.001 => 0 itens
            monthlyUsageCycle: { startAt: '2026-12-10T00:00:00.000Z', endAt: '2027-01-09T23:59:59.999Z' }
          }
        })
      }
    }
    const body = JSON.parse(init.body)
    return {
      ok: true,
      json: async () => body.asins.map(asin => ({ asin, price: 'R$ 50,00', availability: 'Em estoque' }))
    }
  }

  const { results, meta } = await fetchAmazonApifyPool(groups, {
    accounts: [
      { label: 'primary', token: 'tok-primary' },
      { label: 'partner', token: 'tok-partner' }
    ],
    safetyMarginUsd: 0.06,
    fetch: mockFetch,
    nowIso: NOW
  })

  // primary tem capacidade para 3 itens, partner 0 -> 1 item barrado pelo saldo real
  assert.equal(results.size, 3)
  assert.equal(meta.requested, 3)
  assert.equal(meta.succeeded, 3)
  assert.equal(meta.cappedByBilling, 1)
  assert.equal(meta.accounts.length, 2)
  assert.equal(meta.accounts[0].requested, 3)
  assert.equal(meta.accounts[0].cycleEndAt, '2027-01-28T23:59:59.999Z')
  assert.equal(meta.accounts[1].requested, 0)
  // Nunca vaza tokens em meta
  const metaJson = JSON.stringify(meta)
  assert.equal(metaJson.includes('tok-primary'), false)
  assert.equal(metaJson.includes('tok-partner'), false)
})


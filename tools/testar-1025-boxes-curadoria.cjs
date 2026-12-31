#!/usr/bin/env node
'use strict'
// Suíte sintética completa da integração de Boxes ao Motor de Curadoria e Raridade (10.2.5).
// Sem rede, sem escrita no acervo real.

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { webcrypto, createHash } = require('node:crypto')

const { buildQueue, boxDefaults, shortAmazonLink } = require('./fila-910.cjs')
const { buildAdaptivePlan, selectBatches, commerceKey } = require('./curadoria/tiers.cjs')
const { emptyState, recordObservation } = require('./curadoria/history.cjs')
const { evaluateBoxEconomics } = require('./curadoria/box-economics.cjs')
const { buildPublications } = require('./curadoria/publish.cjs')
const { normalizeApifyRow, resolveShortAmazonUrl } = require('./curadoria/collectors/amazon-apify.cjs')
const { isNonRetailItem, buildSearchQuery, scoreCandidate } = require('./curadoria/collectors/amazon-search-apify.cjs')

const SHARDS = {
  works: 8, authors: 4, collections: 2, editions: 2,
  me: 4, partner: 2, history_me: 4, history_partner: 2,
  preferences: 1, affinity_me: 4, affinity_partner: 2, concepts: 4
}
const NOW = '2026-12-30T14:00:00.000Z'
const REV = 'a'.repeat(40)

function slot(id, table) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) % SHARDS[table]
}

function makeFixture(spec = {}) {
  const tables = {
    works: spec.works || {},
    authors: {},
    collections: spec.collections || {},
    editions: spec.editions || {},
    me: spec.me || {},
    partner: spec.partner || {},
    history_me: {},
    history_partner: {},
    preferences: { me: { v: 1 }, partner: { v: 1 }, common: { v: 1 } },
    affinity_me: spec.affinity_me || {},
    affinity_partner: spec.affinity_partner || {},
    concepts: {}
  }

  const files = {}
  const counts = {}
  for (const [name, size] of Object.entries(SHARDS)) {
    const buckets = Array.from({ length: size }, () => [])
    for (const [id, obj] of Object.entries(tables[name])) {
      buckets[slot(id, name)].push([id, obj])
    }
    counts[name] = buckets.map(b => b.length)
    buckets.forEach((items, i) => {
      if (!items.length) return
      const cols = ['$id', ...new Set(items.flatMap(([, o]) => Object.keys(o)))]
      const rows = items.map(([id, o]) => [id, ...cols.slice(1).map(k => (k in o ? o[k] : null))])
      files[`sync/${name}/${i}.json`] = { columns: cols, rows, nulls: {} }
    })
  }
  files['sync/manifest.json'] = { schema: 'phantasmagoria/sync/1', minor: 2, tables: counts }
  files['curation/daily.json'] = spec.daily || {
    schema: 'phantasmagoria/curation/1', generatedAt: NOW, sourceRevision: REV,
    profiles: { me: { eligible: 0, checked: 0, complete: true, rows: [] }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } }
  }
  files['curation/rarity.json'] = spec.rarity || {
    schema: 'phantasmagoria/rarity/1', generatedAt: NOW, sourceRevision: REV,
    profiles: { me: { eligible: 0, checked: 0, complete: true, rows: [] }, partner: { eligible: 0, checked: 0, complete: true, rows: [] } }
  }
  files['curation/links.json'] = spec.links || {
    schema: 'phantasmagoria/links/1', generatedAt: NOW, profiles: { me: {}, partner: {} }
  }
  files['curation/observations.json'] = spec.observations || {
    schema: 'phantasmagoria/curation-observations/1', rows: [], coverage: { me: {}, partner: {} }, defaultChecks: { me: {}, partner: {} }, notified: []
  }

  return p => {
    if (!(p in files)) throw new Error('Arquivo sintético ausente: ' + p)
    return structuredClone(files[p])
  }
}

function makeBaseCatalog() {
  const b1 = 'b' + '1'.repeat(32)
  const b2 = 'b' + '2'.repeat(32)
  const b3 = 'b' + '3'.repeat(32)
  const bOwned = 'b' + '4'.repeat(32)
  const bOffWish = 'b' + '5'.repeat(32)
  const bPartner = 'b' + '6'.repeat(32)
  const bNoAsin = 'b' + '7'.repeat(32)

  const collections = {
    // 1. Coleção sem Box (regressão)
    cNoBox: { owner: 'me', title: 'Série Sem Box', format: 'Mangá', publisher: 'Panini', collectionMode: 'serial' },
    // 2. Box completo em modo auto (0 adquiridos)
    cFullAuto: {
      owner: 'me', title: 'Trilogia Fantástica', format: 'Livro', publisher: 'Record', collectionMode: 'serial',
      boxMode102: 'auto',
      purchaseBoxes102: [{
        id: b1, title: 'Box Trilogia Fantástica', asin: 'B0BOX00001', isbn: '8501304352',
        members: [], links: [
          { url: 'https://a.co/d/abc123', title: 'Amazon BR', preferred: true },
          { url: 'https://www.amazon.com.br/dp/B0BOX00001', title: 'Amazon Direto', preferred: false },
          { url: 'https://www.amazon.com.br/dp/B0BOX00001?utm_source=x', title: 'Dup', preferred: false }
        ],
        price: 12000, owned: false, wishlist: true
      }]
    },
    // 3. Múltiplos Boxes sequenciais + volume fora do Box em modo 'box'
    cMultiBox: {
      owner: 'me', title: 'Saga Longa', format: 'Mangá', publisher: 'JBC', collectionMode: 'serial',
      boxMode102: 'box',
      purchaseBoxes102: [
        { id: b2, title: 'Box Saga Vol 1-2', asin: 'B0BOX00002', isbn: '', members: ['wm1', 'wm2'], links: [], owned: false, wishlist: true },
        { id: b3, title: 'Box Saga Vol 3-4', asin: 'B0BOX00003', isbn: '', members: ['wm3', 'wm4'], links: [], owned: false, wishlist: true },
        { id: bOwned, title: 'Box Já Tenho', asin: 'B0BOX00004', isbn: '', members: ['wm5'], links: [], owned: true, wishlist: false },
        { id: bOffWish, title: 'Box Fora Wishlist', asin: 'B0BOX00005', isbn: '', members: ['wm5'], links: [], owned: false, wishlist: false }
      ]
    },
    // 4. Perfil partner separado (modo 'single')
    cPartner: {
      owner: 'partner', title: 'Trilogia Dela', format: 'Livro', publisher: 'Rocco', collectionMode: 'serial',
      boxMode102: 'single',
      purchaseBoxes102: [{
        id: bPartner, title: 'Box Trilogia Dela', asin: 'B0BOX00006', isbn: '', members: [], links: [], owned: false, wishlist: true
      }]
    },
    // 5. Box sem ASIN e com link encurtado
    cNoAsin: {
      owner: 'me', title: 'Box Sem ASIN', format: 'Livro', publisher: 'Aleph', collectionMode: 'serial',
      boxMode102: 'auto',
      purchaseBoxes102: [{
        id: bNoAsin, title: 'Box Sem ASIN', isbn: '', members: [], links: [{ url: 'https://amzn.to/3xyzABC', title: 'Amazon', preferred: false }],
        owned: false, wishlist: true
      }]
    }
  }

  const works = {
    wnb1: { owner: 'me', title: 'Sem Box Vol. 1', format: 'Mangá', volume: '1', collection: 'cNoBox', asin: 'B0IND00001' },
    wnb2: { owner: 'me', title: 'Sem Box Vol. 2', format: 'Mangá', volume: '2', collection: 'cNoBox', asin: 'B0IND00002' },
    wf1: { owner: 'me', title: 'Fantástica 1', format: 'Livro', volume: '1', collection: 'cFullAuto', asin: 'B0FAN00001' },
    wf2: { owner: 'me', title: 'Fantástica 2', format: 'Livro', volume: '2', collection: 'cFullAuto', asin: 'B0FAN00002' },
    wf3: { owner: 'me', title: 'Fantástica 3', format: 'Livro', volume: '3', collection: 'cFullAuto', asin: 'B0FAN00003' },
    wm1: { owner: 'me', title: 'Saga 1', format: 'Mangá', volume: '1', collection: 'cMultiBox', asin: 'B0SAG00001' },
    wm2: { owner: 'me', title: 'Saga 2', format: 'Mangá', volume: '2', collection: 'cMultiBox', asin: 'B0SAG00002' },
    wm3: { owner: 'me', title: 'Saga 3', format: 'Mangá', volume: '3', collection: 'cMultiBox', asin: 'B0SAG00003' },
    wm4: { owner: 'me', title: 'Saga 4', format: 'Mangá', volume: '4', collection: 'cMultiBox', asin: 'B0SAG00004' },
    wm5: { owner: 'me', title: 'Saga 5', format: 'Mangá', volume: '5', collection: 'cMultiBox', asin: 'B0SAG00005' },
    wp1: { owner: 'partner', title: 'Dela 1', format: 'Livro', volume: '1', collection: 'cPartner', asin: 'B0DEL00001' },
    wp2: { owner: 'partner', title: 'Dela 2', format: 'Livro', volume: '2', collection: 'cPartner', asin: 'B0DEL00002' },
    wna1: { owner: 'me', title: 'Sem ASIN 1', format: 'Livro', volume: '1', collection: 'cNoAsin' }
  }

  const me = {
    wnb1: { wishlist: true, owned: false },
    wnb2: { wishlist: true, owned: false },
    wf1: { wishlist: true, owned: false, favorite: true },
    wf2: { wishlist: true, owned: false },
    wf3: { wishlist: true, owned: false },
    wm1: { wishlist: true, owned: false },
    wm2: { wishlist: true, owned: false },
    wm3: { wishlist: true, owned: false },
    wm4: { wishlist: true, owned: false },
    wm5: { wishlist: true, owned: false },
    wna1: { wishlist: false, owned: false } // Box na wishlist independente da obra!
  }
  const partner = {
    wp1: { wishlist: true, owned: false },
    wp2: { wishlist: true, owned: false }
  }

  return { collections, works, me, partner, ids: { b1, b2, b3, bOwned, bOffWish, bPartner, bNoAsin } }
}

async function runTests() {
  // 1. Teste de fila completa vs fila diária, modos auto/box/single, múltiplos boxes, owned, off-wishlist, perfis e links encurtados
  {
    const cat = makeBaseCatalog()
    const read = makeFixture(cat)
    const allQ = await buildQueue(read, { now: NOW, daily: false })
    const dailyQ = await buildQueue(read, { now: NOW, daily: true })

    const allIds = new Set(allQ.map(i => i.profile + '/' + i.id))
    const dailyIds = new Set(dailyQ.map(i => i.profile + '/' + i.id))

    // Coleção sem Box: vol 1 entra na diária, vol 2 fora da sequência
    assert(dailyIds.has('me/wnb1'), 'Sem Box Vol. 1 deve entrar na diária')
    assert(!dailyIds.has('me/wnb2'), 'Sem Box Vol. 2 fora de sequência')

    // Box completo auto (0 adquiridos): Box entra na diária, wf1 suprimido da diária mas presente em allQ!
    assert(dailyIds.has('me/' + cat.ids.b1), 'Box completo auto deve entrar na diária')
    assert(!dailyIds.has('me/wf1'), 'Vol. 1 coberto por Box auto (0 adquiridos) não deve duplicar na diária')
    assert(allIds.has('me/wf1'), 'Vol. 1 continua monitorado em allQ para histórico e comparação econômica')

    // Links duplicados e encurtados
    const b1Item = dailyQ.find(i => i.id === cat.ids.b1)
    assert.deepEqual(b1Item.defaults, ['https://www.amazon.com.br/dp/B0BOX00001'])
    assert.deepEqual(b1Item.boxMeta.shortLinks, ['https://a.co/d/abc123'])
    assert.equal(b1Item.boxMeta.manualPrice, 12000)

    // Múltiplos boxes sequenciais: Box 1-2 na diária, Box 3-4 fora de sequência na diária mas em allQ
    assert(dailyIds.has('me/' + cat.ids.b2), 'Box Vol 1-2 deve entrar na diária')
    assert(!dailyIds.has('me/' + cat.ids.b3), 'Box Vol 3-4 deve aguardar aquisição de 1-2 na diária')
    assert(allIds.has('me/' + cat.ids.b3), 'Box Vol 3-4 continua em allQ para raridade/links')
    assert(!dailyIds.has('me/wm1') && !dailyIds.has('me/wm2'), 'Volumes cobertos por Somente Box ficam suprimidos na diária')

    // Box adquirido e Box fora da Wishlist excluídos de ambas as filas
    assert(!allIds.has('me/' + cat.ids.bOwned), 'Box adquirido não deve entrar na fila')
    assert(!allIds.has('me/' + cat.ids.bOffWish), 'Box fora da Wishlist não deve entrar na fila')

    // Perfil partner em modo 'single': wp1 na diária, Box fora da diária mas monitorado em allQ!
    assert(dailyIds.has('partner/wp1'), 'Partner modo single mantém vol. 1 na diária')
    assert(!dailyIds.has('partner/' + cat.ids.bPartner), 'Partner modo single não promove Box na diária')
    assert(allIds.has('partner/' + cat.ids.bPartner), 'Partner modo single preserva monitoramento comercial do Box em allQ')

    // Box sem ASIN com link encurtado (mesmo sem work na wishlist!)
    assert(dailyIds.has('me/' + cat.ids.bNoAsin), 'Box na wishlist entra mesmo quando obras individuais não estão na wishlist')
    const bNoAsinItem = dailyQ.find(i => i.id === cat.ids.bNoAsin)
    assert.deepEqual(bNoAsinItem.boxMeta.shortLinks, ['https://amzn.to/3xyzABC'])
  }

  // 2. Múltiplos boxes sequenciais após adquirir vols 1-2 -> Box 3-4 entra em sequência!
  {
    const cat = makeBaseCatalog()
    cat.me.wm1 = { wishlist: false, owned: true }
    cat.me.wm2 = { wishlist: false, owned: true }
    const read = makeFixture(cat)
    const dailyQ = await buildQueue(read, { now: NOW, daily: true })
    const dailyIds = new Set(dailyQ.map(i => i.profile + '/' + i.id))
    assert(!dailyIds.has('me/' + cat.ids.b2), 'Box 1-2 com todos os volumes adquiridos sai da fila')
    assert(dailyIds.has('me/' + cat.ids.b3), 'Box 3-4 entra na sequência após aquisição de 1-2')
  }

  // 3. Inteligência econômica e aquisição parcial em modo 'auto'
  {
    const cat = makeBaseCatalog()
    cat.me.wf1 = { wishlist: false, owned: true } // 1 de 3 adquirido (faltam wf2 e wf3)
    const read = makeFixture(cat)
    const state = emptyState()
    const plan = await buildAdaptivePlan(read, { now: NOW, state })
    const boxItem = plan.itemsByProfileId.get('me/' + cat.ids.b1)
    assert(boxItem.inDaily, 'Box em auto com aquisição parcial deve ser avaliado na diária')
    assert(plan.itemsByProfileId.get('me/wf2').inDaily, 'Volume faltante wf2 também entra na diária para comparação')

    // Cenário 3a: Box mais barato que a soma dos faltantes (Box R$ 80 vs wf2 R$ 50 + wf3 R$ 50 = R$ 100)
    recordObservation(state, 'asin:B0FAN00002', { store: 'amazon', url: 'https://www.amazon.com.br/dp/B0FAN00002', available: true, price: 5000, condition: 'new', checkedAt: NOW }, NOW)
    recordObservation(state, 'asin:B0FAN00003', { store: 'amazon', url: 'https://www.amazon.com.br/dp/B0FAN00003', available: true, price: 5000, condition: 'new', checkedAt: NOW }, NOW)
    const econCheap = evaluateBoxEconomics(boxItem, 8000, { itemsByProfileId: plan.itemsByProfileId, state, nowMs: Date.parse(NOW) })
    assert.equal(econCheap.savingsVsMissing.cents, 2000)
    assert.equal(econCheap.savingsVsMissing.pct, 20)
    assert.equal(econCheap.effectivePerVolumeMissing, 4000)
    assert.equal(econCheap.partialAcquisition.recommended, true)
    assert.equal(econCheap.partialAcquisition.reason, 'box_cheaper')

    // Cenário 3b: Box mais caro que os faltantes disponíveis (Box R$ 120 vs R$ 100)
    const econExpensive = evaluateBoxEconomics(boxItem, 12000, { itemsByProfileId: plan.itemsByProfileId, state, nowMs: Date.parse(NOW) })
    assert.equal(econExpensive.partialAcquisition.recommended, false)
    assert.equal(econExpensive.partialAcquisition.reason, 'individuals_better')

    // Cenário 3c: Volume faltante indisponível -> Box recomendado por disponibilidade
    recordObservation(state, 'asin:B0FAN00003', { store: 'amazon', url: 'https://www.amazon.com.br/dp/B0FAN00003', available: false, status: 'unavailable', checkedAt: NOW }, NOW)
    const econOos = evaluateBoxEconomics(boxItem, 12000, { itemsByProfileId: plan.itemsByProfileId, state, nowMs: Date.parse(NOW) })
    assert.equal(econOos.savingsVsMissing, null, 'Não deve inventar economia quando falta preço confiável')
    assert.equal(econOos.partialAcquisition.recommended, true)
    assert.equal(econOos.partialAcquisition.reason, 'box_availability')

    // Cenário 3d: Sem preços dos faltantes -> dados insuficientes (não recomenda Box sobre individuais sem prova)
    const emptySt = emptyState()
    const econNoData = evaluateBoxEconomics(boxItem, 8000, { itemsByProfileId: plan.itemsByProfileId, state: emptySt, nowMs: Date.parse(NOW) })
    assert.equal(econNoData.savingsVsMissing, null)
    assert.equal(econNoData.partialAcquisition.recommended, false)
    assert.equal(econNoData.partialAcquisition.reason, 'insufficient_data')
  }

  // 4. Publicação completa (promoção, raridade, esgotado, continuidade e mudança de preferência)
  {
    const cat = makeBaseCatalog()
    const rarityDoc = {
      schema: 'phantasmagoria/rarity/1', generatedAt: NOW, sourceRevision: REV,
      profiles: {
        me: {
          eligible: 1, checked: 1, complete: true,
          rows: [{ id: cat.ids.b2, reason: 'limitedAvailability', checkedAt: '2026-12-20T10:00:00.000Z', sources: ['https://www.amazon.com.br/dp/B0BOX00002', 'https://www.mercadolivre.com.br/p/MLB12345'] }]
        },
        partner: { eligible: 0, checked: 0, complete: true, rows: [] }
      }
    }
    const read = makeFixture({ ...cat, rarity: rarityDoc })
    const state = emptyState()
    // Histórico anterior do Box 1 (mediana R$ 150 -> agora R$ 100 = 33% de desconto real!)
    const d1 = '2026-10-20T12:00:00.000Z', d2 = '2026-12-01T12:00:00.000Z'
    recordObservation(state, 'asin:B0BOX00001', { store: 'amazon', url: 'https://www.amazon.com.br/dp/B0BOX00001', available: true, price: 15000, condition: 'new', checkedAt: d1 }, d1)
    recordObservation(state, 'asin:B0BOX00001', { store: 'amazon', url: 'https://www.amazon.com.br/dp/B0BOX00001', available: true, price: 15000, condition: 'new', checkedAt: d2 }, d2)

    const plan = await buildAdaptivePlan(read, { now: NOW, rarity: rarityDoc, state })
    const freshAmazon = new Map([
      ['asin:B0BOX00001', { status: 'available', store: 'amazon', storeLabel: 'Amazon Brasil', url: 'https://www.amazon.com.br/dp/B0BOX00001', available: true, price: 10000, condition: 'new', retailStock: true, checkedAt: NOW }],
      ['asin:B0BOX00002', { status: 'available', store: 'amazon', storeLabel: 'Amazon Brasil', url: 'https://www.amazon.com.br/dp/B0BOX00002', available: true, price: 9500, condition: 'new', retailStock: false, checkedAt: NOW }],
      ['asin:B0BOX00003', { status: 'unavailable', store: 'amazon', storeLabel: 'Amazon Brasil', url: 'https://www.amazon.com.br/dp/B0BOX00003', available: false, checkedAt: NOW }]
    ])
    for (const [k, v] of freshAmazon) recordObservation(state, k, v, NOW)

    const built = buildPublications({
      plan, revision: REV, state,
      prevDaily: read('curation/daily.json'),
      prevRarity: rarityDoc,
      prevObs: read('curation/observations.json'),
      prevQueueDaily: null,
      prevQueueRarity: null,
      freshSteam: new Map(),
      freshAmazon,
      freshPublishers: new Map(),
      previousOosDaysByKey: new Map(),
      nowIso: NOW,
      allowCollapse: true
    })

    const dailyRows = built.files['curation/daily.json'].profiles.me.rows
    const boxDeal = dailyRows.find(r => r.id === cat.ids.b1)
    const boxRare = dailyRows.find(r => r.id === cat.ids.b2)
    assert(boxDeal && boxDeal.reason === 'deal' && boxDeal.offers[0].price === 10000 && boxDeal.offers[0].referencePrice === 15000, 'Box em promoção deve gerar destaque deal próprio')
    assert(boxRare && boxRare.reason === 'rare' && boxRare.offers[0].price === 9500, 'Box raro disponível deve gerar destaque rare próprio')
    assert(built.files['curation/links.json'].profiles.me[cat.ids.b1]?.includes('https://www.amazon.com.br/dp/B0BOX00001'), 'links.json deve conter destino do Box')
    assert(built.files['curation/rarity.json'].profiles.me.rows.some(r => r.id === cat.ids.b2), 'rarity.json deve preservar selo do Box raro')
    assert.equal(built.files['curation/queue-rarity.json'].entries['me/' + cat.ids.b1].result, 'common', 'Box em estoque regular deve ser classificado como common na raridade')

    // Mudança de preferência (auto -> single -> auto): histórico no adaptive.items continua íntegro!
    cat.collections.cFullAuto.boxMode102 = 'single'
    const planSingle = await buildAdaptivePlan(makeFixture({ ...cat, rarity: rarityDoc }), { now: NOW, rarity: rarityDoc, state })
    assert(planSingle.groups.some(g => g.commerceKey === 'asin:B0BOX00001'), 'Box em modo single permanece monitorado no plano adaptativo')
    assert(state.items['asin:B0BOX00001'].points.length >= 2, 'Histórico de preços do Box não se perde ao mudar preferência')
  }

  // 5. Coletor Amazon: teto retailStock proporcional a volumes do Box + resolução de link curto + busca de ASIN
  {
    const row7Vols = normalizeApifyRow({ asin: 'B0825583QG', price: 'R$ 289,90', availability: 'Em estoque' }, 'siteacs~amazon-product-details', 'B0825583QG', NOW, { isBox: true, volumeCount: 7 })
    assert.equal(row7Vols.status, 'available')
    assert.equal(row7Vols.price, 28990)
    assert.equal(row7Vols.retailStock, true, 'Box de 7 volumes a R$ 289,90 deve ser reconhecido como estoque regular de varejo')

    const mockFetch = async () => ({
      url: 'https://www.amazon.com.br/dp/B0825583QG?ref_=cm_sw_r',
      headers: { get: () => null },
      text: async () => ''
    })
    const resolved = await resolveShortAmazonUrl('https://a.co/d/0hTDMJms', { fetch: mockFetch })
    assert.deepEqual(resolved, { asin: 'B0825583QG', url: 'https://www.amazon.com.br/dp/B0825583QG' })
    assert.equal(shortAmazonLink('https://amzn.to/3xyz'), true)

    // Descoberta de ASIN: Box sem ISBN é elegível, diferencia Box oficial de volume avulso e kit
    const boxGroup = { isBox: true, media: 'Mangá', title: 'Box Boa Noite Punpun', publisher: 'JBC', isbn: null, members: [{ releaseStatus: null }] }
    assert.equal(isNonRetailItem(boxGroup), false)
    assert.match(buildSearchQuery(boxGroup), /Box Boa Noite Punpun/)
    const scoreOfficial = scoreCandidate(boxGroup, { asin: 'B0825583QG', title: 'Box Boa Noite Punpun - Coleção Completa' })
    const scoreKit = scoreCandidate(boxGroup, { asin: 'B0KIT00001', title: 'Kit Boa Noite Punpun 7 volumes' })
    const scoreSingle = scoreCandidate(boxGroup, { asin: '8545709617', title: 'Boa Noite Punpun Vol. 1' })
    assert(scoreOfficial > scoreKit && scoreKit > 0, 'Box editorial oficial deve pontuar acima de kit comercial')
    assert.equal(scoreSingle, -1, 'Volume individual deve ser rejeitado na busca de ASIN de Box')
  }

  // 6. Núcleo (core/main.js em VM): curationContext900, rarityContext904, regularBoxPrice1025, boxes102 parcial, teto de preço
  {
    const source = fs.readFileSync(path.join(__dirname, '..', 'core/main.js'), 'utf8')
    const obsidian = { Plugin: class {}, Modal: class {}, Component: class {}, MarkdownRenderChild: class {}, Notice: class {} }
    const api = vm.runInNewContext(source + '\n;({curationContext900,rarityContext904,regularBoxPrice1025,boxes102,priorityBoxes102,observations957,buySelection979})', {
      module: { exports: {} },
      require(name) { if (name !== 'obsidian') throw Error(name); return obsidian },
      TextEncoder, TextDecoder, URL, crypto: webcrypto, ArrayBuffer, Uint8Array, setTimeout, clearTimeout
    }, { timeout: 5000 })

    const boxId = 'b' + '9'.repeat(32)
    const g = {
      f: { path: 'Col.md', basename: 'Col' },
      m: {
        type: 'collection', title: 'Trilogia', format: 'Livro', boxMode102: 'auto',
        purchaseBoxes102: [{ id: boxId, title: 'Box Trilogia', asin: 'B0TESTBOX1', isbn: '', members: [], links: [{ url: 'https://www.amazon.com.br/dp/B0TESTBOX1', title: 'Amazon BR', preferred: true }], price: 14000, owned: false, wishlist: true }]
      }
    }
    const w1 = { f: { path: 'v1.md' }, m: { type: 'work', title: 'Vol 1', format: 'Livro', volume: 1, collection: 'Col.md', owned: true, wishlist: false, id800: 'w1' } }
    const w2 = { f: { path: 'v2.md' }, m: { type: 'work', title: 'Vol 2', format: 'Livro', volume: 2, collection: 'Col.md', owned: false, wishlist: true, asin: 'B0VOL00002', id800: 'w2' } }
    const w3 = { f: { path: 'v3.md' }, m: { type: 'work', title: 'Vol 3', format: 'Livro', volume: 3, collection: 'Col.md', owned: false, wishlist: true, asin: 'B0VOL00003', id800: 'w3' } }
    const scope = { rows: [g, w1, w2, w3], full: new Set(), include: false }
    const core = {
      settings: { curation900: true, curationMax902: 8000, curationRareExempt974: true },
      sync800: {
        curation900: {
          schema: 'phantasmagoria/curation/1', generatedAt: NOW, sourceRevision: REV,
          profiles: {
            me: { eligible: 1, checked: 1, complete: true, rows: [{ id: boxId, reason: 'deal', opportunity: 82, exceptional: false, offers: [{ store: 'Amazon Brasil', url: 'https://www.amazon.com.br/dp/B0TESTBOX1', price: 9000, referencePrice: 14000, referenceKind: 'observed', condition: 'new', checkedAt: NOW }] }] },
            partner: { eligible: 0, checked: 0, complete: true, rows: [] }
          }
        },
        rarity904: {
          schema: 'phantasmagoria/rarity/1', generatedAt: NOW, sourceRevision: REV,
          profiles: {
            me: { eligible: 1, checked: 1, complete: true, rows: [{ id: boxId, reason: 'limitedAvailability', checkedAt: NOW, sources: ['https://www.amazon.com.br/dp/B0TESTBOX1', 'https://www.mercadolivre.com.br/p/MLB123'] }] },
            partner: { eligible: 0, checked: 0, complete: true, rows: [] }
          }
        },
        links917: {
          schema: 'phantasmagoria/links/1', generatedAt: NOW,
          profiles: { me: { [boxId]: ['https://www.amazon.com.br/dp/B0TESTBOX1'] }, partner: {} }
        },
        observations957: {
          index: api.observations957({
            adaptive: {
              items: {
                'asin:B0TESTBOX1': { lastUrl: 'https://www.amazon.com.br/dp/B0TESTBOX1', lastCheckedAt: NOW, lastAvailable: true, lastPrice: 9000, lastCondition: 'new' },
                'asin:B0VOL00002': { lastUrl: 'https://www.amazon.com.br/dp/B0VOL00002', lastCheckedAt: NOW, lastAvailable: true, lastPrice: 5500, lastCondition: 'new' },
                'asin:B0VOL00003': { lastUrl: 'https://www.amazon.com.br/dp/B0VOL00003', lastCheckedAt: NOW, lastAvailable: true, lastPrice: 5500, lastCondition: 'new' }
              }
            }
          }, Date.parse(NOW))
        }
      }
    }

    // Box raro isento do teto de R$ 80 (preço R$ 90)
    const cur = api.curationContext900(core, scope, [w1, w2, w3], Date.parse(NOW), 'Início', core.settings)
    const rare = api.rarityContext904(core, scope, [w1, w2, w3], Date.parse(NOW))
    assert(cur.boxMap.has(boxId), 'curationContext900 deve reconhecer Box raro acima do teto quando isenção está ligada')
    assert(rare.boxMap.has(boxId), 'rarityContext904 deve reconhecer selo de raridade próprio do Box')

    // Desligando isenção de raros -> teto de R$ 80 filtra Box de R$ 90!
    const curCapped = api.curationContext900(core, scope, [w1, w2, w3], Date.parse(NOW), 'Início', { curationMax902: 8000, curationRareExempt974: false })
    assert(!curCapped.boxMap.has(boxId), 'Limite de preço deve filtrar Box pelo valor total quando isenção está desligada')

    // Preço verificado do Box substitui manual sem apagar
    const obsBox = api.regularBoxPrice1025(core, scope, g.m.purchaseBoxes102[0], g)
    assert.equal(obsBox.price, 9000)

    // Aquisição parcial em auto: Box R$ 90 < (Vol2 R$ 55 + Vol3 R$ 55 = R$ 110) -> priority = true!
    const packs = api.priorityBoxes102(core, [g], [w1, w2, w3], scope, { evaluate: () => ({ score: 4 }) }, { cur, rare })
    assert(packs.has('v2.md') && packs.has('v3.md'), 'Box mais barato que faltantes deve ser priorizado em auto com aquisição parcial')
  }

  console.log('10.2.5 · Integração comercial de Boxes (curadoria, raridade, economia, núcleo) OK')
}

runTests().catch(e => {
  console.error(e)
  process.exitCode = 1
})

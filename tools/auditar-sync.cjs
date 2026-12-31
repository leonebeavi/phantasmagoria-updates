'use strict'
// Auditoria local sem token e sem rede. Execute em um checkout confiável do núcleo.
// Os registros entram apenas nos validadores. A saída contém contagens e códigos fixos.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { webcrypto, createHash } = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { git, token } = require('./testar-800-transporte.cjs')
const { verifySnapshot } = require('./curadoria-910.cjs')

const root = path.resolve(__dirname, '..')
const profiles = ['me', 'partner']
const kinds = ['daily', 'rarity']
const publications = ['daily.json', 'rarity.json', 'links.json', 'observations.json',
  'queue-daily.json', 'queue-rarity.json']

// Reutilize o código em produção, inclusive os critérios de formato, perfil, unidade
// e vínculos. Sem uma segunda implementação do esquema que possa ficar desatualizada.
function loadCore() {
  const source = fs.readFileSync(path.join(root, 'core/main.js'), 'utf8')
  const obsidian = { Plugin: class {}, Modal: class {}, Component: class {},
    MarkdownRenderChild: class {}, Notice: class {} }
  return vm.runInNewContext(source + '\n;({GitHub800, expand800, validate800, data800, validHistoryTime835,' +
    ' validateCuration900, validateRarity904, validateLinks917,' +
    ' heldOffers9819:typeof heldOffers9819==="function"?heldOffers9819:null})', {
    module: { exports: {} },
    require(name) {
      if (name !== 'obsidian') throw Error('Dependência inesperada no núcleo')
      return obsidian
    },
    TextEncoder, TextDecoder, URL, crypto: webcrypto, ArrayBuffer, Uint8Array, setTimeout, clearTimeout
  }, { timeout: 5000 })
}

function readFiles(base, syncOnly) {
  const files = new Map()
  function collect(directory, depth) {
    const folder = path.join(base, directory)
    if (!fs.lstatSync(folder).isDirectory()) throw Error('Pasta inválida')
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = directory + '/' + entry.name
      if (entry.isDirectory() && depth) collect(file, depth - 1)
      else if (entry.isFile()) files.set(file, fs.readFileSync(path.join(base, file)))
      else throw Error('Pasta ou vínculo inesperado')
    }
  }
  collect('sync', 1)
  if (!syncOnly) collect('curation', 0)
  return files
}

// O transporte em memória testa o cálculo e a leitura de blobs. A comparação
// abaixo, opcional, também confere se os bytes vieram todos da revisão informada.
function matchesRevision(base, files, revision, syncOnly) {
  if (!/^(?:HEAD|[0-9a-f]{40})$/.test(revision)) return false
  const args = ['ls-tree', '-rz', '--full-tree', revision, '--', 'sync']
  if (!syncOnly) args.push('curation')
  const listing = execFileSync('git', args, { cwd: base, encoding: 'utf8',
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, stdio: ['ignore', 'pipe', 'ignore'] })
  const entries = listing.split('\0').filter(Boolean)
  return entries.length === files.size && entries.every(entry => {
    const [meta, name] = entry.split('\t')
    const data = files.get(name)
    if (!data) return false
    const sha = createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex')
    return meta === '100644 blob ' + sha
  })
}

async function audit({ base = root, revision, syncOnly = false } = {}) {
  const errors = [], warnings = [], counts = {}
  const result = { errors, warnings, counts }
  let api, files
  try { api = loadCore() } catch { errors.push('NUCLEO_INDISPONIVEL'); return result }
  try { files = readFiles(base, syncOnly) } catch { errors.push('CHECKOUT_INCOMPLETO'); return result }
  if (revision !== undefined) {
    try {
      if (!matchesRevision(base, files, revision, syncOnly)) errors.push('REVISAO_DIVERGENTE')
    } catch { errors.push('REVISAO_INDISPONIVEL') }
  }

  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  const decode = file => decoder.decode(files.get(file))
  let snapshot
  function checkOwner(group, owner, ids) {
    let stale = 0, crossed = 0
    let boxOwners = null
    const getBoxOwner = id => {
      if (!boxOwners) {
        boxOwners = new Map()
        for (const col of Object.values(snapshot.rows.collections || {})) {
          if (!col || col.deleted || !Array.isArray(col.purchaseBoxes102)) continue
          for (const b of col.purchaseBoxes102) {
            if (b && typeof b.id === 'string') boxOwners.set(b.id, col.owner)
          }
        }
      }
      return boxOwners.get(id)
    }
    for (const id of ids) {
      const work = snapshot.rows.works[id]
      if (work && !work.deleted) {
        if (work.owner !== owner) crossed++
        continue
      }
      const boxOwner = getBoxOwner(id)
      if (boxOwner !== undefined) {
        if (boxOwner !== owner) crossed++
        continue
      }
      stale++
    }
    if (stale) warnings.push(group + '_VINCULO_DESATUALIZADO=' + stale)
    if (crossed) errors.push(group + '_PERFIL_INCORRETO=' + crossed)
  }

  try {
    if (!files.has('sync/manifest.json')) throw Error()
    const server = git()
    for (const name of files.keys()) if (name.startsWith('sync/')) server.external(name, decode(name))
    snapshot = await new api.GitHub800(token, server.request).read()
  } catch { errors.push('SYNC_MANIFESTO_BLOCOS_OU_HASH') }

  if (snapshot) {
    const { rows, dirtyIndex } = snapshot
    if (dirtyIndex) warnings.push('INDICE_A_REGERAR')
    counts.blocks = Object.keys(snapshot.files).filter(k => k.includes('/')).length
    counts.rows = Object.values(rows).reduce((n, table) => n + Object.keys(table).length, 0)
    let times = 0, units = 0
    for (const profile of profiles) {
      for (const record of Object.values(rows['history_' + profile])) {
        if (record.deleted) continue
        if (!api.validHistoryTime835(record.time)) times++
        if (Object.hasOwn(record, 'u') && !api.data800.u(record.u)) units++
      }
      const affinity = rows['affinity_' + profile]
      checkOwner('AFINIDADE', profile, Object.keys(affinity).filter(id => !affinity[id].deleted))
    }
    if (times) errors.push('HISTORICO_HORARIO=' + times)
    if (units) errors.push('HISTORICO_UNIDADE=' + units)
    try {
      const graph = api.expand800(rows)
      api.validate800(graph)
      counts.entities = Object.keys(graph.cards).length
    } catch (error) {
      if (error.code === 'duplicate') errors.push('SYNC_DUPLICATA')
      else errors.push('SYNC_CAMPOS_OU_VINCULOS')
    }
  }

  if (syncOnly) return result
  const validators = { daily: api.validateCuration900, rarity: api.validateRarity904,
    links: api.validateLinks917 }
  const docs = {}
  for (const name of files.keys()) {
    if (name.startsWith('curation/') && !publications.includes(name.slice(9))) warnings.push('CURADORIA_ARQUIVO_EXTRA')
  }
  for (const file of publications) {
    const kind = file.slice(0, -5)
    try {
      const doc = JSON.parse(decode('curation/' + file))
      if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw Error()
      if (validators[kind]) {
        validators[kind](doc)
        if (snapshot) for (const profile of profiles) {
          const value = doc.profiles[profile]
          checkOwner(kind.toUpperCase(), profile, kind === 'links' ? Object.keys(value) : value.rows.map(r => r.id))
        }
      }
      if (kind === 'observations' && doc.schema !== 'phantasmagoria/curation-observations/1') throw Error()
      if (kind === 'observations' && Object.hasOwn(doc, 'heldOffers')) {
        const held = api.heldOffers9819?.(doc.heldOffers)
        if (!held) throw Error()
        if (snapshot) for (const profile of profiles) {
          checkOwner('HELD_OFFERS', profile, held.profiles[profile].map(r => r.id))
        }
      }
      docs[kind] = doc
    } catch { errors.push('CURADORIA_ARQUIVO_' + kind.toUpperCase()) }
  }
  counts.queues = 0
  for (const kind of kinds) {
    const queue = docs['queue-' + kind]
    if (!queue || !docs[kind] || (kind === 'daily' && !docs.observations)) continue
    try {
      if (queue.kind !== kind) throw Error()
      verifySnapshot(queue, docs[kind], kind === 'daily' ? docs.observations : undefined)
      if (snapshot) for (const profile of profiles) {
        const prefix = profile + '/'
        const ids = Object.keys(queue.entries).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length))
        checkOwner('FILA_' + kind.toUpperCase(), profile, ids)
      }
      counts.queues++
    } catch { errors.push('FILA_OU_HASH_' + kind.toUpperCase()) }
  }
  return result
}

async function main(args) {
  const options = {}
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--somente-sync') options.syncOnly = true
    else if (args[i] === '--revisao' && /^(?:HEAD|[a-f0-9]{40})$/.test(args[i + 1])) options.revision = args[++i]
    else {
      process.stderr.write('Uso: node tools/auditar-sync.cjs [--revisao HEAD|SHA] [--somente-sync]\n')
      process.exitCode = 2
      return
    }
  }
  const report = await audit(options)
  console.log(JSON.stringify(report))
  if (report.errors.length) process.exitCode = 1
}
module.exports = { audit, loadCore }
if (require.main === module) main(process.argv.slice(2)).catch(() => {
  process.stderr.write('Falha interna na auditoria local. Confira o núcleo, as dependências e o Git.\n')
  process.exitCode = 2
})

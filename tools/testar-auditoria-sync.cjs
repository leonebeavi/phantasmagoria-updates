'use strict'
// Todas as entradas são sintéticas. Não acessa o vault, dados do checkout nem a rede.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { audit, loadCore } = require('./auditar-sync.cjs')
const { git, token } = require('./testar-800-transporte.cjs')
const { makePlan } = require('./curadoria-910.cjs')

async function fixture(base) {
  const save = (name, content) => {
    const file = path.join(base, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content))
  }
  const server = git()
  const client = new (loadCore().GitHub800)(token, server.request)
  const first = await client.read()
  const rows = JSON.parse(JSON.stringify(first.rows))
  rows.preferences = { me: { v: 1 }, partner: { v: 1 }, common: { v: 1 } }
  rows.works.w1 = { title: 'Exemplo fictício', format: 'Livro', owner: 'me' }
  rows.me.w1 = { status: 'Concluído' }
  rows.history_me.e1 = { work: 'w1', day: '2024-01-02', time: '18:00',
    status: 'Concluído', repeat: false, u: 'Páginas' }
  await client.write(first, rows)
  const tree = server.calls.find(call => Array.isArray(call.data?.tree)).data.tree
  for (const file of tree) save(file.path, file.content)

  const now = '2024-01-10T20:00:00Z', revision = 'a'.repeat(40)
  const empty = { eligible: 0, checked: 0, complete: true, rows: [] }
  const profiles = { me: empty, partner: empty }
  const obs = { schema: 'phantasmagoria/curation-observations/1', rows: [], coverage: { me: {}, partner: {} } }
  const legacy = JSON.stringify({ schema: 'phantasmagoria-audit-checkpoint/1', type: 'checkpoint',
    publishedRarityCommit: revision, eligible: { me: 0, partner: 0 },
    verified: { me: 0, partner: 0 }, rare: { me: 0, partner: 0 }, attempted: 0 })
  save('curation/links.json', { schema: 'phantasmagoria/links/1', generatedAt: now,
    profiles: { me: {}, partner: {} } })
  save('curation/observations.json', obs)
  for (const kind of ['daily', 'rarity']) {
    const schema = kind === 'daily' ? 'phantasmagoria/curation/1' : 'phantasmagoria/rarity/1'
    const published = { schema, sourceRevision: revision, generatedAt: now, profiles }
    const { queue } = makePlan({ kind, revision, now, published, obs, items: [], legacy })
    save('curation/' + kind + '.json', published)
    save('curation/queue-' + kind + '.json', queue)
  }
  return tree.find(f => f.path.startsWith('sync/history_me/')).path
}

async function test(base) {
  const history = await fixture(base)
  const localGit = (...args) => execFileSync('git', args, { cwd: base, stdio: 'pipe',
    env: { ...process.env, GIT_CONFIG_GLOBAL: os.devNull, GIT_CONFIG_NOSYSTEM: '1' } })
  localGit('init', '-q')
  localGit('add', 'sync', 'curation')
  const revision = localGit('write-tree').toString().trim()
  const clean = await audit({ base, revision })
  assert.deepEqual(clean.errors, [])
  assert.deepEqual(clean.warnings, [])
  assert.equal(clean.counts.entities, 1)
  assert.equal(clean.counts.queues, 2)

  async function change(file, edit, expected, options = {}) {
    const target = path.join(base, file)
    const original = fs.readFileSync(target)
    try {
      const data = JSON.parse(original)
      if (edit) {
        edit(data)
        fs.writeFileSync(target, JSON.stringify(data))
      } else fs.unlinkSync(target)
      const report = await audit({ base, ...options })
      assert(!JSON.stringify(report).includes('Exemplo fictício'))
      if (expected === 'INDICE_A_REGERAR') {
        assert.deepEqual(report.errors, [])
        assert.deepEqual(report.warnings, [expected])
      } else assert(report.errors.includes(expected), expected)
    } finally { fs.writeFileSync(target, original) }
  }
  const cell = (field, value) => doc => { doc.rows[0][doc.columns.indexOf(field)] = value }
  await change(history, cell('u', 'unidade inválida'), 'HISTORICO_UNIDADE=1')
  await change(history, cell('time', null), 'HISTORICO_HORARIO=1')
  await change(history, cell('work', 'inexistente'), 'SYNC_CAMPOS_OU_VINCULOS')
  await change(history, cell('time', '18:01'), 'REVISAO_DIVERGENTE', { revision })
  await change(history, doc => { doc.rows[0][0] = 'e2' }, 'SYNC_MANIFESTO_BLOCOS_OU_HASH')
  await change('sync/manifest.json', doc => { doc.tables.works[0]++ }, 'SYNC_MANIFESTO_BLOCOS_OU_HASH')
  await change('sync/index.json', cell('title', 'Desatualizado'), 'INDICE_A_REGERAR')
  await change('sync/index.json', null, 'INDICE_A_REGERAR')
  await change('curation/queue-rarity.json', doc => { doc.outputHash = '0'.repeat(64) }, 'FILA_OU_HASH_RARITY')
  await change('curation/observations.json', doc => { doc.rows.push({}) }, 'FILA_OU_HASH_DAILY')
  await change('curation/links.json', null, 'CURADORIA_ARQUIVO_LINKS')
  fs.rmSync(path.join(base, 'curation'), { recursive: true })
  assert.deepEqual((await audit({ base, syncOnly: true, revision })).errors, [])
}

// Um hook pode herdar GIT_DIR e GIT_INDEX_FILE. O teste cria e indexa só o repositório temporário.
for (const name of Object.keys(process.env)) if (name.startsWith('GIT_')) delete process.env[name]
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'teste-auditoria-sync-'))
test(temp).then(() => console.log('OK · Auditoria local de Sync e curadoria'))
  .catch(error => { console.error(error); process.exitCode = 1 })
  .finally(() => fs.rmSync(temp, { recursive: true, force: true }))

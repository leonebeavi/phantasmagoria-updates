'use strict'
// Relógio e transporte em memória. Não usa token real ou dados do acervo.
const assert = require('node:assert/strict')
const {harness} = require('./testar-800-sync.cjs')
process.argv[2] ||= 'core/main.js'
const {api,vault} = harness()

async function testar() {
  const {core,v} = vault()
  const eventos = new Map()
  global.document = {hidden:false}
  global.window = {}
  core.registerDomEvent = (_,nome,f) => eventos.set(nome,f)
  core.registerEvent = () => {}
  v.on = () => {}
  const s = new api.Sync800(core)
  s.load = async () => { s.ready=s.configured=s.queue.auto=true }
  let agora = 1000000, fila = new Map(), id=0
  const espera = () => {
    assert.equal(fila.size,1)
    return [...fila.values()][0].ms
  }
  const original = [global.setTimeout,global.clearTimeout,Date.now]
  try {
    Date.now = () => agora
    global.setTimeout = (fn,ms) => { fila.set(++id,{fn,ms});return id }
    global.clearTimeout = n => fila.delete(n)
    await s.start()
    assert.equal(espera(),1300)
    const falhar = async (code,retryAfter=0) => {
      s.reconcile = async () => {throw Object.assign(Error('simulação'),{code,retryAfter})}
      await assert.rejects(s.run())
    }
    for (const intervalo of [2500,5000,10000,20000,40000,80000,160000,300000,300000]){
      await falhar('revision')
      assert.equal(espera(),intervalo)
      agora+=intervalo
    }
    await falhar('integrity')
    agora+=15000
    for (const nome of ['focus','visibilitychange','online','focus']) {
      eventos.get(nome)()
      assert.equal(espera(),285000)
    }
    await falhar('auth')
    eventos.get('focus')()
    assert.equal(espera(),900000)
    await falhar('rate',1200)
    agora+=10000
    eventos.get('online')()
    assert.equal(espera(),1190000)
    agora+=1190000
    await falhar('network')
    assert.equal(espera(),20000)
    eventos.get('online')()
    assert.equal(espera(),800)
    s.reconcile = async () => { eventos.get('focus')(); assert.equal(fila.size,0) }
    await s.run()
    assert.equal(espera(),300000)
    assert.equal(s.retryAt,0)
    assert.equal(s.failures,0)
    assert.equal(s.error,'')
    s.stop()
    assert.equal(fila.size,0)
  } finally {
    ;[global.setTimeout,global.clearTimeout,Date.now] = original
    delete global.window
    delete global.document
  }
}
testar().then(()=>console.log('Sync · espera, foco, rede, limite, concorrência e retomada passaram.'))
.catch(e=>{console.error(e.message);process.exitCode=1})

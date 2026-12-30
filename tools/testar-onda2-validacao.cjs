'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, '../core/main.js'), 'utf8')
const api = vm.runInNewContext(source + '\n;({consistencyWarnings981,checkRepeatedEvents981,orphanImages981,diagFields260,reason222,identities240})', {
  module: { exports: {} }, require(name) {
    assert.equal(name, 'obsidian')
    return { Plugin:class {}, Modal:class {}, Component:class {}, MarkdownRenderChild:class {}, Notice:class {} }
  },
  TextEncoder, TextDecoder, URL, crypto:require('node:crypto').webcrypto, ArrayBuffer, Uint8Array, setTimeout, clearTimeout
}, { timeout: 5000 })

const rows = ['p','q','a','b','c'].map((key,i) => ({
  f:{path:key+'.md'}, m:{type:i<2?'collection':'work',partner240:i%2===1}
}))
const by = new Map(rows.map(row=>[row.f.path,row]))
const owner = api.identities240(rows)
const report = reason => assert.equal(api.reason222({reason}), reason)
function alerts(fields) {
  const m = { type:'work', format:'Livro', ...fields }
  const before = JSON.stringify(m)
  const result = api.consistencyWarnings981(m,by,owner,'2026-01-01')
  assert.equal(JSON.stringify(m),before)
  for(const r of result)report(r)
  return [...result]
}
const cases = [
  [{ started:'2025-01-01',finished:'2024-09-09' },'Início posterior à conclusão'],
  [{ consumedYear:2027 },'Ano de consumo futuro'],
  [{ collection:'p.md',additionalCollections22:[{path:'q.md'}] },'Vínculo entre perfis diferentes'],
  [{ format:'Jogo',baseGame:'[[b|Exemplo]]' },'Vínculo entre perfis diferentes'],
  [{ collection:'p.md',additionalCollections22:[{path:'p.md'}] },'Coleção repetida na ficha'],
  [{ asin:'123' },'ASIN inválido'],
  [{ shopLinks639:['http://example.invalid/'] },'Link de compra inválido'],
  [{ rating:3.7 },'Avaliação fora dos intervalos de meia estrela'],
  [{ completionPercent:101 },'Percentual de conclusão inválido'],
  [{ creator:'Desconhecido',publisher:'n/a',edition:' TBD ' },'Texto provisório nos metadados']
]
for(const [m,issue] of cases)assert.deepEqual(alerts(m),[issue])
assert.deepEqual(alerts({format:'Anime',rating:3.7}),[])
assert.deepEqual(alerts({rating:3.5,consumedYear:2026,started:'2025-01-01',finished:'2025-01-01',
  title:'Desconhecido',asin:'B012345678',collection:'p.md',completionPercent:100}),[])
const events = (...ids)=>ids.map(id=>({data:{id}}))
const flagged=[]
api.checkRepeatedEvents981(new Map([['a.md',events('x','y')],['b.md',events('x','y')],['c.md',events('z','z')]]),by,
  (f,why)=>{report(why);flagged.push(f.path)})
assert.deepEqual(flagged,['a.md','b.md'])
assert.ok(source.indexOf(' checkRepeatedEvents981(logs,by,warn)\n')<source.indexOf('logs.set(x.f.path,merged)'))
const files=['Capas/c','Retratos/r','Retratos/link','Retratos/livre'].map(x=>({path:'Anexos/'+x+'.jpg',extension:'jpg'}))
const docs=[{m:{type:'ph-author',portrait:files[1].path}},{m:{seasonCovers976:{1:files[0].path}}}]
const orphans=api.orphanImages981(docs,m=>files.find(x=>x.path===m.cover),{u:{[files[2].path]:1}},files)
assert.equal(orphans.length,1)
assert.equal(orphans[0],files[3])
report('Retrato sem vínculo')
assert.deepEqual([...api.diagFields260({reason:'Duração manual divergente da derivada'})],['durationMinutes'])
console.log('Diagnóstico · 11 grupos de alertas, exportação e controles negativos OK')

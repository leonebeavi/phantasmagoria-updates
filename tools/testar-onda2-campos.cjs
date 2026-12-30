'use strict'

// Critérios de entrada, auditoria e saída. Nenhuma ficha real, rede ou escrita.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const source = fs.readFileSync(process.argv[2] || path.join(__dirname,'../core/main.js'),'utf8')
const api = vm.runInNewContext(source + '\n;({entryIdentifiers982,checkProduct570,fieldWarnings200,validPack260,checkLocalCatalog982})', {
  module: { exports: {} }, require(name) {
    assert.equal(name,'obsidian')
    return { Plugin:class {}, Modal:class {}, Component:class {}, MarkdownRenderChild:class {}, Notice:class {} }
  },
  TextEncoder, TextDecoder, URL, crypto:require('node:crypto').webcrypto, ArrayBuffer, Uint8Array, setTimeout, clearTimeout
},{ timeout:5000 })

const isbn = '978-0-306-40615-7'
const issn = '0378-5955'
const book = {format:'Livro',isbn,issn}
const toy = {format:'LEGO',productCode:'12345-1',total:100,creator:'LEGO'}
const fix = set => api.validPack260(JSON.stringify({
  schema:'phantasmagoria/1', fixes:[{id:'a'.repeat(64),source:'https://example.com/catalogo',set}]
}))
const graph = meta => ({cards:{w1:{table:'works',meta}}})
const warnings = m => api.fieldWarnings200({...m,type:'work'},new Map(),'Teste')
const entry = m => api.entryIdentifiers982(m.isbn,m.issn,m.isbnUnavailable)
const check = (before,edit,remote=before,result=edit) =>
  api.checkLocalCatalog982(...[before,edit,remote,result].map(graph))

for(const [values,rx] of [
  [{isbn:'9780306406158'}, /ISBN inválido/],
  [{issn:'0378-5956'}, /ISSN inválido/],
  [{isbn,isbnUnavailable:true}, /ISBN e Sem ISBN/],
  [{isbnUnavailable:'sim'}, /isbnUnavailable/]
]){
  assert.throws(()=>entry(values),rx)
  assert.throws(()=>fix(values),rx)
  assert.ok(warnings({...book,...values}).some(x=>rx.test(x)||x==='Disponibilidade de ISBN inválida'))
  assert.throws(()=>check(book,{...book,...values}),rx)
}
entry(book)
entry({issn,isbnUnavailable:true})
fix({isbn,issn})
fix({issn,isbnUnavailable:true})
for(const value of [null,0,''])assert.throws(()=>fix({isbn:value}), /ISBN/)
const preserved = {...book,isbnUnavailable:true}
api.entryIdentifiers982(isbn,issn,true,preserved)

for(const [fields,rx] of [[{productCode:'ABC'},/Produto/],[{total:0},/peças/]]){
  const edited={...toy,...fields}
  assert.match(api.checkProduct570(edited),rx)
  assert.ok(warnings(edited).some(x=>rx.test(x)))
  assert.throws(()=>check(toy,edited),rx)
}
assert.ok(!api.checkProduct570(toy))
assert.ok(!api.checkProduct570({format:'Figures',creator:'Teste'}))
assert.match(api.checkProduct570({...toy,productCode:''}),/Produto/)

// Sem veto novo a legados, recebimento remoto, resolução de conflito ou reparo.
const old = {...book,isbn:'inválido'}
check(old,{...old,title:'Outro título'})
check(old,book)
check(book,book,old,old)
check(book,old,book,book)
api.checkLocalCatalog982({cards:{}},graph(old),graph(old),graph(old))
console.log('Campos · ISBN, ISSN, Sem ISBN, produtos, conflitos e legado OK')

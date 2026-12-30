'use strict'
// Formulário, importação, lote rápido e chave do Sync sobre as mesmas obras fictícias.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const code = fs.readFileSync(process.argv[2] || path.join(__dirname,'../core/main.js'),'utf8')
const obs = {Plugin:class {}, Modal:class {}, MarkdownRenderChild:class {}, Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api = vm.runInNewContext(code + `
  let questions = 0
  ask = async () => { questions++; return false }
  ;({ match981,checkEntry981,localIdentity981,identityKey981,findWork260,duplicate150,violations981,
    validarConsumo261,reason222,questions:()=>questions })
`,{ module:{exports:{}},require(n){assert.equal(n,'obsidian');return obs},
 TextEncoder,TextDecoder,URL,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout })
const work = {type:'work',title:'O Abrigo',creator:'Ana Luz',format:'Livro'}
const isbn = '9780306406157'
const book = {...work,isbn,volume:'1'}
const peer = (m,p='teste.md') => ({m,f:{path:p}})
const testEntry = (a,b,original=null) => api.checkEntry981(
 {rows:()=>[peer(a),...(original?[peer(original,'edit.md')]:[])]},b,
 original?{path:'edit.md'}:null,original,false)
async function main(){
 const other = {...book,title:'The Shelter',isbn:'0-306-40615-2'}
 assert.equal(api.identityKey981(book,'works'),api.identityKey981(other,'works'))
 assert.equal(api.identityKey981({creatorKey:'Sol',title:'Pseudônimo'},'authors'),
  api.identityKey981({title:'SOL'},'authors'))
 assert.notEqual(api.identityKey981({title:'Luz'},'authors'),api.identityKey981({title:'Lua'},'authors'))
 assert.equal(api.duplicate150(book,other),true)
 await assert.rejects(testEntry(book,other),/ISBN/)
 await assert.rejects(testEntry(book,{...other,original:book.title},work),/ISBN/)
 await testEntry(book,{...book,partner240:true})
 await testEntry({...book,isbn:'9780140328721'},book)
 assert.equal(api.findWork260({...other,original:book.title},[peer(book)]).m,book)
 assert.throws(()=>api.findWork260({...other,volume:'2',original:book.title},[peer(book)]),/ISBN/)
 const alias = {...work,title:'The Shelter',aliases:[work.title]}
 assert.equal(api.match981(work,alias),'review')
 await assert.rejects(testEntry(work,alias),/Revise/)
 assert.equal(api.questions(),1)
 assert.throws(()=>api.findWork260({...alias,creator:''},[peer(work)]),/autoria/)
 assert.equal(api.findWork260(alias,[peer(work)]).m,work)
 const manga = {...work,format:'Mangá',title:'Abrigo Vol. 01'}
 const lego = {...work,format:'LEGO',creator:'LEGO',productCode:'12345'}
 const game = {...work,format:'Jogo',platform:'PC'}
 for(const [a,b] of [[work,{...work,title:' O ABRÍGO  '}],[manga,{...manga,title:'Abrigo',volume:'1'}],
   [lego,{...lego,title:'Nome novo'}]]){
  assert.equal(api.match981(a,b),'same')
  assert.equal(api.duplicate150(a,b),true)
  await assert.rejects(testEntry(a,b),/já existe|já cadastrado/)
 }
 for(const [a,b] of [[work,{...work,creator:'Outra pessoa'}],[work,{...work,format:'Filme'}],
   [{...work,edition:'Capa dura'},{...work,edition:'Bolso'}],
   [{...work,publisher:'Editora A'},{...work,publisher:'Editora B'}],
   [{...work,release:'1980'},{...work,release:'2026'}],
   [manga,{...manga,title:'Abrigo Vol. 02'}],[lego,{...lego,productCode:'54321'}],
   [game,{...game,platform:'PS5'}],[{...work,title:'花'},{...work,title:'日'}]]){
  assert.equal(api.duplicate150(a,b),false,a.title)
  await testEntry(a,b)
 }
 assert.equal(api.findWork260({...work,edition:'Bolso'},[peer({...work,edition:'Integral'})]),undefined)
 assert.throws(()=>api.findWork260(work,[peer(work),peer(work,'outro.md')]),/Mais de uma/)
 assert.throws(()=>api.findWork260({...work,creator:'Outro nome'},[peer(work)]),/autoria/)
 assert.equal(api.reason222({reason:'Possível ficha repetida · nome privado'}),'Possível ficha repetida')
 const past={...work,started:'2025-01-01',finished:'2024-12-20'}
 assert.equal(api.violations981(past,'2026-01-01').length,1)
 assert.equal(api.violations981({...past,summary:'texto'},'2026-01-01',past).length,0)
 assert.equal(api.violations981({...work,rating:3.25},'2026-01-01').length,1)
 assert.equal(api.violations981({...work,rating:3.25,format:'Série'},'2026-01-01').length,0)
 assert.throws(()=>api.validarConsumo261({...work,rating:3.25},msg=>{throw Error(msg)}),/meia estrela/)
 console.log('Identidade · ISBN, volume, edição, plataforma, traduções, autoria, perfis e revisão OK')
}
main().catch(err=>{console.error(err);process.exitCode=1})

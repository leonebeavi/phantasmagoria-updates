'use strict'
// node tools/testar-links.cjs main.js · dados sintéticos, sem rede
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const {shopMenu917,curationContext900}=Function('require','module',source+'\nreturn {shopMenu917,curationContext900}')(n=>n==='obsidian'?obs:require(n),{exports:{}})
const now=Date.now(),generatedAt=new Date(now).toISOString(),ttl=7*24*3600000
const f={path:'teste.md'},m={title:'Exemplo',type:'work',format:'Livro',volume:'3',wishlist:true,isbn:'9780000000002'}
const id='wTeste',scope={full:new Set(),include:true,rows:[{f,m}]}
const amazon='https://www.amazon.com.br/dp/0000000000',seller=amazon+'?smid=A',other=amazon+'?smid=B'
const steam='https://store.steampowered.com/app/123/'
const row={id,reason:'deal',offers:[{url:seller,price:1000,checkedAt:generatedAt}]}
const doc={generatedAt,profiles:{me:{rows:[row]},partner:{rows:[]}}}
const core={rows:()=>scope.rows,settings:{curation900:true,syncIds800:{[f.path]:id}},sync800:{curation900:doc}}
const flag={profile:'me',id,view914:'Recomendado'}
const menu=(meta=m,clock=now)=>shopMenu917(core,f,meta,flag,clock)
const cards=(clock=now)=>curationContext900(core,scope,scope.rows,clock)
const linked=(me,partner=[])=>core.sync800.links917={schema:'phantasmagoria/links/1',generatedAt,profiles:{me:{[id]:me},partner:partner.length?{[id]:partner}:{}}}
assert.equal(menu().options[0].url,'https://www.amazon.com.br/s?k='+m.isbn)
assert.equal(cards().map.size,0)
linked([other],[seller])
assert.equal(cards().map.size,0)
assert.deepEqual(menu().options.map(x=>x.url),[other])
m.partner240=true
assert.equal(menu().offers.length,0)
assert.deepEqual(menu().options.map(x=>x.url),[seller])
delete m.partner240
linked([seller,other])
assert.equal(cards().map.size,1)
assert.equal(menu().offers.length,1)
assert.deepEqual(menu().options.map(x=>x.url),[other])
core.sync800.links917.generatedAt=new Date(now-ttl).toISOString()
assert.equal(menu().offers.length,0)
assert(menu().options[0].search)
assert.equal(cards().map.size,0)
linked([amazon+'?token=test','https://www.amazon.com.br/dp/123456789X','https://www.amazon.com.br/s?k=termo','https://www.amazon.com.br.invalid/dp/0000000000','https://www.magazineluiza.com.br/exemplo/p',steam])
assert(menu().options[0].search)
const manual={...m,shopLinks639:[seller]}
assert(menu(manual).options[0].search)
assert.deepEqual(manual.shopLinks639,[seller])
const lego={type:'work',format:'LEGO',title:'Exemplo',productCode:'12345',asin:'B000000001'}
linked(['https://www.amazon.com.br/dp/B000000002'])
assert.match(decodeURIComponent(menu(lego).options[0].url),/LEGO 12345 Exemplo/)
linked([])
const noISBN={...m,isbn:'',publisher:'Teste'}
assert.match(decodeURIComponent(menu(noISBN).options[0].url),/Exemplo Vol\. 3 Teste/)
const game={type:'work',title:'Teste',format:'Jogo',platform:'Steam',steamAppId:'123'}
linked(['https://store.steampowered.com/app/321/',amazon])
assert.equal(menu(game).options[0].url,'https://store.steampowered.com/search/?term=Teste')
linked([steam])
row.offers[0].url=steam+'Exemplo/?cc=br'
assert.deepEqual(menu(game).offers.map(o=>o.url),[steam])
assert.equal(menu(game).options.length,0)
linked([])
const physical=menu({...game,platform:'Switch',steamAppId:''}).options
assert.equal(physical.length,2)
for(const o of physical){assert(o.search);assert.match(decodeURIComponent(o.url),/Switch.*mídia/)}
console.log('Links de compra OK · perfil, validade, variação, vendedor, filtros, busca e Steam')
;(async()=>{
 let response,clicked
 const app={...obs,requestUrl:async()=>response}
 const api=Function('require','module','window',source+'\nreturn {openShop919,missingShop919,validateLinks917}')(n=>n==='obsidian'?app:require(n),{exports:{}},{open:url=>{clicked=url}})
 linked([amazon]);api.validateLinks917(core.sync800.links917)
 for(const result of [{status:404},{status:410},{status:200,text:'<title>Não foi possível encontrar esta página</title>'},{status:200,text:'<h1>Produto não encontrado</h1>'}]){
  response=result
  linked([amazon])
  await api.openShop919(core,f,m,amazon)
  assert.equal(clicked,'https://www.amazon.com.br/s?k='+m.isbn)
 }
 linked([steam]);response={status:404}
 await api.openShop919(core,f,game,steam)
 assert.match(clicked,/steampowered\.com\/search/)
 linked([amazon]);response={status:200,text:'<title>Livro 404</title>'}
 await api.openShop919(core,f,m,amazon)
 assert.equal(clicked,amazon)
 linked(['https://www.amazon.com.br/s?k=termo'])
 assert.throws(()=>api.validateLinks917(core.sync800.links917))
 const {build}=require('./links-wishlist.cjs')
 const t={profile:'me',media:'Livro',id,identity:'edicao',defaults:[amazon],identifiers:{isbn:m.isbn}}
 const ticket={...t,status:'confirmed',exact:true,public:true,success:true,checkedAt:generatedAt,url:amazon}
 const input=[{...t}],output={profiles:{me:{rows:[{id,offers:[{url:amazon}]}]},partner:{rows:[]}}}
 api.validateLinks917(build(input,[ticket],output,generatedAt))
 for(const patch of [{profile:'partner'},{status:'unconfirmed'},{exact:false},{success:false},{identity:'outra'},{url:'https://www.amazon.com.br/s?k=teste'},{checkedAt:new Date(now-86400000).toISOString()}]){
  assert.throws(()=>build(input,[{...ticket,...patch}],output,generatedAt))
 }
 console.log('OK · clique, 404, 410, ausência com HTTP 200, alternativa Steam e produção de links')
})().catch(e=>{console.error(e);process.exitCode=1})

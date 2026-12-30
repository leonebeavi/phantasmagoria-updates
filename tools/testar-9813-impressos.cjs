'use strict'
// node tools/testar-9813-impressos.cjs core/main.js
// Respostas sintéticas. A busca de datas recebe um transporte local sem acesso à rede.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
process.argv[2] ||= path.join(__dirname,'../core/main.js')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {printDates552,Sync800,GitHub800'))(require,host)
const {api}=host.exports.harness()
const isbn='9786512356675',title='Bosque de Testes Sintéticos',publisher='Editora Sintética',day='2020-03-20'
const ol={title,isbn_13:[isbn],publishers:[publisher],publish_date:day}
const google={items:[{volumeInfo:{title,publisher,publishedDate:day,industryIdentifiers:[{identifier:isbn}]}}]}
const empty={totalItems:0},missing=Object.assign(Error('404'),{status560:404})
const retryAt558=Date.now()+60000
const limited=Object.assign(Error('Serviço indisponível · 429'),{status560:429,retryAt558})
function lookup(books,library,release=''){
 const replies=new Map([['www.googleapis.com',books],['openlibrary.org',library]])
 return api.printDates552({title,isbn,format:'Livro',release},isbn,async url=>{
  const value=replies.get(new URL(url).hostname)
  if(value instanceof Error)throw value
  return value
 })
}
async function test(){
 // Sem data anterior, uma informação isolada não basta. Vazio válido não é erro.
 assert.equal(await lookup(empty,missing),undefined)
 assert.equal(await lookup(empty,ol),undefined)
 assert.equal((await lookup(google,ol)).release,day)
 // Com o ano já conhecido, uma edição confirmada pode completar o dia.
 assert.equal((await lookup(limited,ol,'2020')).release,day)
 // Sem resposta suficiente, a falha transitória precisa chegar à fila com a próxima tentativa.
 for(const library of [missing,ol]){
  await assert.rejects(lookup(limited,library),e=>e.retryAt558===retryAt558)
 }
 console.log('OK · Impressos, ausência real, datas corroboradas e retomada após limite de consulta')
}
test().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-994-metadados.cjs core/main.js · apenas respostas e fichas sintéticas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {setup(app,edition,wiki){catalogApp993=app;googleEdition994=edition;wikiFields988=wiki},real(books){const fn=googleEdition994;googleBooks993=books;return ()=>{googleEdition994=fn}},candidate988,lookup988,metadataResult988,proposals988,writeAccess986,coverage989,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const m={type:'work',title:'Amostra de edição',format:'Livro',isbn:'9780306406157',creator:'A. Teste',originalLanguage:'ja',position:45}
const ref={title:m.title,isbn:m.isbn,author:m.creator,total:232,publisher:'Editora Exemplo',language:'pt',release:'2019'}
async function test(){
 const app={},active=()=>true,at=Date.now()
 let edition=ref,google=0,wiki=0
 const restore=api.real(async(a,q,running)=>{
  assert.equal(a,app);assert.equal(q,'isbn:'+m.isbn);assert(running())
  return {items:[{id:'demo01',volumeInfo:{title:ref.title,authors:[ref.author],publisher:ref.publisher,language:'pt',pageCount:ref.total,
   industryIdentifiers:[{type:'ISBN_13',identifier:m.isbn}]}}]}
 })
 api.setup(app,async (a,book,running)=>{
  assert.equal(a,app);assert.equal(book.isbn,m.isbn);assert(running());google++
  return edition
 },async (book,source)=>{
  assert.equal(source.property,'P212');assert.equal(source.value,book.isbn);wiki++
  return {qid:'Q1234567',fields:{language:'fr'}}
 })
 assert.equal(api.candidate988(m).source.property,'P212')
 assert.equal(google,0)
 await api.writeAccess986(app,'Google Books',{token:'test-key-'.repeat(3)},undefined)
 const job=api.candidate988(m)
 assert.equal(job.source.property,'isbn')
 for(const patch of [{isbn:'9780306406158'},{issn:'1234-5678'},{isbnUnavailable:true},{editionPending200:true},{format:'Audiolivro'},{demo:true},{format:'Filme'}]){
  assert.notEqual(api.candidate988({...m,...patch})?.source.property,'isbn')
 }
 for(const format of ['Mangá','Graphic novel','Quadrinho','Webtoon','Poesia','Conto']){
  assert.equal(api.candidate988({...m,format})?.source.property,'isbn',format)
 }
 assert.deepEqual((await api.lookup988(job,()=>false)).fields,{})
 assert.deepEqual((await api.lookup988({...job,m:{...m,isbn:'9780140328721'}},active)).fields,{})
 assert.equal(google,0)
 const found=await api.lookup988(job,active)
 const entry=api.metadataResult988(job,found,at)
 assert.equal(entry.source,'Google Books')
 assert.deepEqual(entry.fields,{language:'pt',publisher:ref.publisher,total:232})
 const queue={jobs:{[job.id]:entry}},raw=api.writeDoc(m,'')
 const plans=api.proposals988(raw,m,queue)
 assert.equal(plans.length,3)
 assert(plans.every(p=>p.meta988.url===''&&p.meta988.provider==='Google Books'&&!!p.meta988.verified9810===(p.key!=='total')), 'Páginas de leitura em andamento exigem confirmação')
 const previous={...entry};delete previous.proof995
 const manual=api.proposals988(raw,m,{jobs:{[job.id]:previous}})
 assert.equal(manual.length,plans.length)
 assert(manual.every(p=>!p.meta988.verified9810),'Sugestão anterior à validação deve manter a confirmação')
 assert(plans.every(p=>api.splitDoc(p.after).m.originalLanguage==='ja'))
 assert.deepEqual(api.proposals988(raw,{...m,total:232},queue),[])
 const untrusted={jobs:{[job.id]:{...entry,source:'TMDB'}}}
 assert.deepEqual(api.proposals988(raw,m,untrusted),[])
 assert.equal(wiki,0)
 for(const [patch,reply] of [
  [{},{title:'Outro livro'}],[{},{author:'Outro Autor'}],[{},{isbn:'9780140328721'}],
  [{},{total:14}],[{total:301},{}],[{publisher:'Editora Oposta'},{}],[{release:'2021'},{}],
  [{editionLanguage:'fr'},{}],[{volume:2},{volume:3}],[{volume:2},{}]
 ]){
  edition={...ref,...reply}
  const candidate=api.candidate988({...m,...patch})
  assert.deepEqual((await api.lookup988(candidate,active)).fields,{},JSON.stringify([patch,reply]))
 }
 assert.equal(wiki,0)
 edition=null
 const alternate=api.metadataResult988(job,await api.lookup988(job,active),at)
 assert.equal(wiki,1);assert.equal(alternate.source,'Q1234567')
 assert.equal(api.proposals988(raw,m,{jobs:{[job.id]:alternate}})[0].meta988.provider,'Wikidata')
 restore()
 assert.deepEqual(api.metadataResult988(job,await api.lookup988(job,active),at),entry)
 assert(!JSON.stringify(queue).includes('test-key-'))
 console.log('Google Books · ISBN, fila, campos, edição, revisão e fonte alternativa passaram.')
}
test().catch(e=>{console.error(e);process.exitCode=1})

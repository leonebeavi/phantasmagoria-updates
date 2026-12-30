'use strict'
// O cadastro por título, lote e ISBN usa a fonte configurada, sem dispor de rede.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const calls=[],app={},isbn='9780306406157',title='Teatro de Inverno',token='test-token-994-books-isolated'
let books=[],related=[],native=[]
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},requestUrl:async r=>{
 assert.equal(new URL(r.url).host,'www.googleapis.com')
 assert.equal(r.headers['X-Goog-Api-Key'],token);assert(!r.url.includes(token))
 calls.push(new URL(r.url).searchParams.get('q'))
 return {status:200,json:{totalItems:books.length,items:books}}
}}
const api=Function('require','module',source+'\n'+
 'return {search150,writeAccess986,googleRows994,googleEdition994,setup(app,lookup,query){catalogApp993=app;nativeRows994=query;catalog=lookup;index132=()=>[];brazil130=isbnLibrary220=async()=>[];fetchCoverURL=async()=>({});checkPages220=async()=>[];avDetails22=async()=>{};}}')(
 name=>{assert.equal(name,'obsidian');return obs},{exports:{}})
const book={id:'Teste_1',volumeInfo:{title,authors:['Maria Silva'],publisher:'Porto',publishedDate:'2024-05-20',language:'pt',pageCount:135,industryIdentifiers:[{type:'ISBN_13',identifier:isbn}]}}
function find(seed,one=true){return api.search150(seed,true,()=>true,false,one,null,{},true)}
async function run(){
 api.setup(app,async k=>k==='books'?related:[],async (a,q)=>{
  assert.equal(a,app);native.push(q.format)
  return [{name:title,names:[title],primary993:'ja',meta:{title,author:'Maria Silva',release:'2022-06-06',...(q.format==='Jogo'?{steamAppId:410}:{} )}}]
 })
 const seed={format:'Livro',title}
 assert.deepEqual(await find(seed),[]);assert.equal(calls.length,0)
 await api.writeAccess986(app,'Google Books',{token})
 books=[book]
 const byTitle=await find(seed)
 assert.equal(byTitle.length,1)
 assert.equal(byTitle[0].isbn,isbn)
 assert.equal(byTitle[0].source,'Google Books')
 assert.equal(byTitle[0].language,'pt')
 const byISBN=await find({format:'Livro',isbn},false)
 assert.equal(byISBN.length,1)
 assert.equal(byISBN[0].title,title)
 assert.deepEqual(calls,[title,'isbn:'+isbn])
 assert.equal((await find({...seed,format:'Jogo'}))[0]?.source,'IGDB')
 assert.equal((await find({...seed,format:'Série'},false))[0]?.source,'TMDB')
 assert.equal((await find({...seed,format:'Minissérie'}))[0]?.originalLanguage,'ja')
 assert.deepEqual(native,['Jogo','Série','Minissérie'])
 assert.equal(calls.length,2)
 books=[{...book,volumeInfo:{...book.volumeInfo,authors:[]}}]
 const [manga]=await find({...seed,format:'Mangá'})
 assert.equal(manga.author,'Maria Silva')
 assert.equal(manga.release,'2024-05-20')
 assert.equal(manga.language,'pt')
 assert.equal(native.at(-1),'Mangá')
 books=[book,{...book,id:'Teste_2',volumeInfo:{...book.volumeInfo,pageCount:151}}]
 assert.equal(await api.googleEdition994(app,{...seed,isbn}),null)
 assert.deepEqual(await api.googleRows994(app,{...seed,isbn},()=>false),[])
 related=[{meta:{title,isbn,author:'Maria Silva'},source:'Catálogo'}]
 books=[book]
 const merged=await find(seed)
 assert.equal(merged.length,1)
 assert.equal(merged[0].isbn,isbn)
 assert.equal(+merged[0].total,135)
 await api.writeAccess986(app,'Google Books',null,{token})
 const before=calls.length
 assert.equal((await find(seed)).length,1)
 assert.equal(calls.length,before)
 console.log('Cadastro 9.9.4 · acesso, busca por título e ISBN, lote, formatos, reconciliação e revogação passaram.')
}
run().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Fontes de capas em uma ação individual. Não grava arquivos nem abre a rede.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
let reply,requests=[]
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},
 requestUrl:async opts=>{requests.push(opts);return {status:200,json:reply}}}
const api=Function('module','require',source+
 '\nreturn {set(app){catalogApp993=app},coverRoutes994,coverRoute994,nativeCover994,aniChoices993,igdb983,coverPlan,writeAccess986,gates983}')(
 {exports:{}},name=>{assert.equal(name,'obsidian');return obs})
const app={},title='Lua Azul',isbn='9780306406157',book={format:'Livro',name:title,isbn}
async function test(){
 api.set(app)
 const {coverRoute994:route,nativeCover994:search}=api
 assert.equal(route({portrait:true,format:'Anime'},title),'')
 assert.deepEqual(api.coverRoutes994({format:'Mangá',volume:3},title),['bookTitle994'])
 assert.deepEqual(api.coverRoutes994({format:'Mangá',isbn},title),['bookTitle994'])
 assert.deepEqual(api.coverRoutes994({format:'Mangá'},title),['aniCover994','bookTitle994'])
 assert.equal(route({format:'Filme'},title),'')
 assert(api.coverPlan('Filme',title).includes('tmdbBR'))
 assert.equal(route({format:'Jogo'},'https://example.invalid/'),'')
 assert.equal(route({format:'Audiolivro'},isbn),'')
 assert.equal(route(book,isbn),'editionCover994')
 assert.deepEqual(await search(book,isbn),[])
 assert.deepEqual(await search({format:'Jogo'},title),[])
 assert.deepEqual(await search({format:'Série'},title),[])
 assert.equal(requests.length,0)
 const token='synthetic_token_for_test_94'
 await api.writeAccess986(app,'Google Books',{token})
 const id='livro1',cover='https://books.google.com/books/content?id='+id+'&printsec=frontcover&img=1&zoom=1'
 const volumeInfo={title,authors:['Exemplo'],publisher:'Exemplo',language:'pt',pageCount:120,
  imageLinks:{thumbnail:cover.replace('https:','http:')+'&key=suprimir&edge=curl&source=gbs_api'},industryIdentifiers:[{type:'ISBN_13',identifier:isbn}]}
 reply={totalItems:1,items:[{id,volumeInfo}]}
 assert.deepEqual(await search(book,'9780140328721'),[])
 assert.deepEqual(await search(book,isbn,()=>false),[])
 assert.equal(requests.length,0)
 const [hit]=await search(book,isbn)
 assert.equal(hit?.url,cover)
 assert.equal(hit.meta.isbn,isbn)
 assert.equal(requests[0].headers['X-Goog-Api-Key'],token)
 assert(!requests[0].url.includes(token))
 assert.equal(requests.length,1)
 await api.writeAccess986(app,'TMDB',{token})
 reply={results:[{id:31,name:title,first_air_date:'2021-12-10',poster_path:'/capa.jpg'},
 {id:32,name:title,poster_path:'/../invalida.jpg'},{id:34,media_type:'movie',name:title,poster_path:'/filme.jpg'}]}
 const tv=await search({format:'Minissérie'},title)
 assert.deepEqual(tv.map(x=>x.url),['https://image.tmdb.org/t/p/w500/capa.jpg'])
 assert.equal(new URL(requests.at(-1).url).pathname,'/3/search/tv')
 await api.writeAccess986(app,'IGDB',{token,clientId:'demo'})
 reply=[{id:52,game_type:{type:'Main Game'},name:title,cover:{image_id:'imagem52'}},
  {id:54,game_type:{type:'Main Game'},name:title,cover:{image_id:'../../teste'}}]
 const game=await search({format:'Jogo'},title)
 assert.deepEqual(game.map(x=>x.url),['https://images.igdb.com/igdb/image/upload/t_cover_big_2x/imagem52.jpg'])
 assert(!game[0].meta.url)
 assert.equal(game[0].name,title)
 assert(!JSON.stringify(game[0].meta).includes('imagem52'))
 assert(!JSON.stringify(game[0].meta).includes('image_id'))
 assert.equal(requests.at(-1).url,'https://api.igdb.com/v4/games')
 assert.match(requests.at(-1).body,/cover\.image_id/)
 const image='https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx120.jpg'
 const anime={id:120,idMal:345,type:'ANIME',format:'TV',title:{romaji:title},coverImage:{large:image}}
 reply={data:{Page:{media:[anime,{...anime,id:121,coverImage:{large:'https://dominio.invalid/imagem.jpg'}}]}}}
 const ani=await search({format:'Anime'},title)
 assert.deepEqual(ani.map(x=>x.url),[image])
 assert.equal(ani[0].mal994,345)
 assert(!ani[0].meta.url)
 assert.equal(requests.at(-1).url,'https://graphql.anilist.co')
 const manga={...anime,id:121,type:'MANGA',format:'MANGA',coverImage:{extraLarge:image.replace('/anime/','/manga/')}}
 const [row]=await api.aniChoices993({title,format:'Mangá',covers994:true},async()=>({json:{data:{Page:{media:[manga]}}}}))
 assert.equal(row.url,manga.coverImage.extraLarge)
 assert.equal(requests.length,4)
 reply={totalItems:1,items:[{id,volumeInfo}]}
 const [byName]=await search({format:'Livro',name:title},title)
 assert.equal(byName?.url,cover)
 assert(!byName.name.includes(isbn)&&!byName.name.includes(id))
 assert.equal(new URL(requests.at(-1).url).searchParams.get('q'),title)
 assert.equal(requests.length,5)
 console.log('Capas · ISBN, imagem local, TMDB, IGDB e AniList validados sem rede.')
}
test().catch(e=>{console.error(e);process.exitCode=1})

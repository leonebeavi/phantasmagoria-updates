'use strict'
// node tools/testar-998-fontes.cjs core/main.js · consultas e fichas sintéticas, sem rede.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {nativeRows994,set997(a,b,c){catalogApp993={};catalog=a;nativeRows994=b;fetchCoverURL=c},lookup550,compare550,plan550,tmdb983,writeDoc,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const title='Exemplo Inventado',creator='Helena Teste',film={type:'work',title,creator,format:'Filme',imdb22:'tt1234567'}
const meta={title,author:creator,imdb22:film.imdb22,wdId22:'Q1234'}
const br='2025-02-11',other='2025-02-01'
const row={title,original_title:title,original_language:'en',id:43,adult:false}
const show={...row,origin_country:['US'],imdb_id:film.imdb22,credits:{crew:[{job:'Director',name:creator}]},release_date:other}
const calls=[]
let running=true
const silent=async()=>[]
const lookup=m=>api.lookup550(m,()=>running)
const tmdb=async (app,query,active)=>{
 assert(active())
 assert(!query.covers994)
 calls.push('TMDB')
 return api.tmdb983(query,{token:'fake.token'},async q=>q.url.includes('/search/')?{results:[row]}:show)
}
function plan(m,hit){
 const raw=api.writeDoc(m,'Texto de teste')
 return api.plan550(raw,{...api.compare550(m,hit),at:Date.now()})
}
;(async()=>{
 api.set997(async key=>{
  calls.push(key)
  return [{meta,names:[title],brDate554:br,brLink554:'https://www.adorocinema.com/filmes/filme-12/'}]
 },tmdb)
 assert.equal((await lookup(film)).release,br)
 assert.deepEqual(calls.splice(0),['adoroBR'])
 api.set997(async key=>{
  calls.push(key)
  return key==='wdFilm'?[{meta,names:[title],brDate554:br}]:[]
 },tmdb)
 assert.equal((await lookup(film)).release,br)
 assert.deepEqual(calls.splice(0),['adoroBR','wdFilm'])
 api.set997(silent,tmdb)
 const results=[{iso_3166_1:'US',release_dates:[{type:3,release_date:other}]},
  {iso_3166_1:'BR',release_dates:[{type:4,release_date:other},{type:1,release_date:other}]}]
 show.release_dates={results}
 assert.equal(await lookup(film),undefined,'Streaming, festival e estreia global não são estreia no cinema brasileiro')
 results[1].release_dates.push({type:3,release_date:br})
 const date=await lookup(film)
 assert.deepEqual(date,{url:'https://www.themoviedb.org/movie/43',region554:'BR',release:br})
 assert.equal(plan(film,date)?.trace989[0].source,'TMDB')
 assert(!plan(film,{...date,region554:''}))
 assert(!plan(film,{...date,url:date.url+'?foo=1'}))
 assert(!await lookup({...film,imdb22:'tt2222222'}))
 assert(!await lookup({...film,creator:'Outra Pessoa'}))
 assert(!await lookup({...film,release:'2024'}))
 const count=calls.length
 api.set997(async key=>{calls.push(key);return []},tmdb)
 assert(!await lookup({...film,phPrivate:true}))
 assert(!await lookup({...film,private:true}))
 assert.equal(calls.length,count)
 api.set997(async key=>{calls.push(key);running=false;return []},tmdb)
 assert(!await lookup(film))
 assert.deepEqual(calls.slice(count),['adoroBR'])
 running=true
 const series={type:'work',format:'Série',title,creator}
 api.set997(silent,api.nativeRows994)
 assert(!await lookup(series),'Sem credenciais a consulta deve terminar')
 api.set997(silent,async()=>{throw Error('Credencial inválida')})
 assert(!await lookup(series),'Uma fonte complementar indisponível não deve bloquear a fila')
 const program={id:12,name:title,original_name:title,original_language:'pt',adult:false}
 const detail={...program,type:'Scripted',origin_country:['BR'],first_air_date:br,created_by:[{name:creator}]}
 api.set997(silent,(app,query)=>api.tmdb983(query,{token:'fake.token'},async opts=>
   opts.url.includes('/search/')?{results:[program]}:detail))
 const tv=await lookup(series)
 assert.equal(tv?.release,br)
 assert.equal(plan(series,tv)?.trace989[0].source,'TMDB')
 assert(!await lookup({...series,title:'Outra Série'}))
 assert(!await lookup({...series,creator:'Outra Pessoa'}))
 assert(!await lookup({...series,format:'Minissérie'}))
 detail.origin_country=['US']
 assert(!await lookup(series),'Primeira exibição no exterior não comprova estreia no Brasil')
 const anime={type:'work',format:'Anime',title,creator,mal174:55}
 const candidate={source:'AniList',meta:{...meta,release:br},mal994:55,dateId997:234}
 api.set997(silent,async()=>[candidate])
 const ani=await lookup(anime)
 assert.equal(ani?.release,br)
 assert.equal(plan(anime,ani)?.trace989[0].source,'AniList')
 assert(!await lookup({...anime,mal174:98}))
 api.set997(silent,async()=>[candidate,candidate])
 assert(!await lookup(anime))
 const game={type:'work',format:'Jogo',platform:'PC',title,creator}
 api.set997(silent,async()=>[{source:'IGDB',meta:{...meta,steamAppId:1001,release:other}}],async url=>{
  assert(url.startsWith('https://store.steampowered.com/api/appdetails?appids=1001&'))
  return {1001:{success:true,data:{type:'game',name:title,developers:[creator],steam_appid:1001,release_date:{date:br}}}}
 })
 assert.equal((await lookup(game))?.release,br)
 const down=async()=>{throw Object.assign(Error('Serviço indisponível'),{status560:503})}
 api.set997(down,async()=>[{source:'IGDB',meta:{...meta,steamAppId:1001,release:other}}],async()=>({
  1001:{success:true,data:{type:'game',name:title,developers:[creator],steam_appid:1001,release_date:{date:br}}}
 }))
 assert.equal((await lookup(game))?.release,br,'Busca Steam falhou. IGDB identifica e Steam confirma.')
 api.set997(down,async()=>[],down)
 await assert.rejects(lookup(game),e=>e.source999==='Steam'&&e.status560===503)
 api.set997(key=>key==='anime174'?[{meta:{mal174:55,release:br,title}}]:down(),silent)
 assert.equal((await lookup(anime))?.release,br)
 await assert.rejects(lookup({...anime,mal174:11}),e=>e.source999==='AniList')
 await assert.rejects(lookup({...anime,title:'Outra obra'}),e=>e.source999==='AniList')
 api.set997(down,silent,down)
 await assert.rejects(lookup({...series,tv174:321}),e=>e.source999==='TVmaze'&&e.status560===503)
 console.log('Datas · estreia BR, fontes prioritárias, TMDB, AniList, IGDB com Steam, identidade e interrupção.')
})().catch(e=>{console.error(e);process.exitCode=1})

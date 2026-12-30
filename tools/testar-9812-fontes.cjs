'use strict'
// Sem rede, sem credenciais reais. Adaptadores 983 do núcleo com transportes de teste.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
// Exemplos exclusivos da suíte. O Diagnóstico nunca deve solicitar buscas.
assert.doesNotMatch(code,/renderAuth9812|renderDevice9812|Testar Fontes|Buscar no teste|Luz 12/)
const obs={Plugin:class {},Modal:class {},MarkdownRenderChild:class {},Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api=vm.runInNewContext(code+'\n;({tmdb983,igdb983,title983})',
 {module:{exports:{}},require(n){assert.equal(n,'obsidian');return obs},URL,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout})
const movie={id:35,title:'Parasita',original_title:'Gisaengchung',original_language:'ko',origin_country:['KR'],release_date:'2019-05-30'}
const show={id:36,name:'Stranger Things',original_name:'Stranger Things',original_language:'en',origin_country:['US'],first_air_date:'2016-07-15',type:'Scripted'}
const game={id:7,game_type:{type:'Main Game'},name:'Hollow Knight',platforms:[{id:6,name:'PC (Microsoft Windows)'}],
 websites:[{url:'https://store.steampowered.com/app/367520/Hollow_Knight/'}],
 release_dates:[{platform:6,y:2017,date:Date.UTC(2017,1,24)/1000,date_format:{format:'YYYYMMMMDD'},release_region:{region:'Worldwide'}}]}
const secret='segredo-totalmente-sintetico'
async function scenario(mode){
 const calls=[]
 const request=async opts=>{
  calls.push(opts.workerTitle?'proxy':opts.url)
  if(mode==='failure')throw Error('Falha Simulada')
  if(opts.workerTitle){assert.equal(opts.workerTitle,'Hollow Knight');return [game]}
  if(opts.url.includes('igdb.com'))return mode==='wrong'?[{...game,websites:[]}]:[game]
  const row=opts.url.includes('/tv')?show:movie
  if(opts.url.includes('/search/'))return {results:[row],total_pages:1}
  return mode==='wrong'?{...row,first_air_date:'2018-01-01',release_date:'2018-01-01'}:row
 }
 const cases=[
  [api.tmdb983,{format:'Filme',title:movie.title,release:'2019'}],
  [api.tmdb983,{format:'Série',title:show.name,release:'2016'}],
  [api.igdb983,{format:'Jogo',title:game.name,release:'2017',platform:'Steam',steamAppId:'367520'}]
 ]
 for(const [lookup,query] of cases){
  const auth={token:secret,...(query.format!=='Jogo'?{}:mode==='worker'?{worker:'https://invalid.example'}:{clientId:secret})}
  const task=lookup(query,auth,request)
  if(mode==='failure'){await assert.rejects(task);continue}
  const rows=await task
  if(mode==='wrong'){assert.equal(rows.length,0);continue}
  assert.equal(rows.length,1)
  assert(rows[0].names.some(n=>api.title983(n)===api.title983(query.title)))
  if(query.format==='Jogo')assert.equal(String(rows[0].meta.steamAppId),query.steamAppId)
  assert(!JSON.stringify(rows).includes(secret))
 }
 if(mode==='normal'||mode==='worker')assert.equal(calls.length,5)
 assert.equal(calls.includes('proxy'),mode==='worker')
}
;(async()=>{
 for(const mode of ['normal','worker','wrong','failure'])await scenario(mode)
 console.log('OK · TMDB e IGDB fora do Diagnóstico, consulta direta, Worker, correspondência, falha e sigilo')
})().catch(error=>{console.error(error);process.exitCode=1})

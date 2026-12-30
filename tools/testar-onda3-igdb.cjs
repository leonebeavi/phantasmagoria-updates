'use strict'
// Teste isolado. Todas as respostas são sintéticas. Nenhuma conexão ou credencial real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const part=code.match(/\/\/ IGDB983_START([\s\S]*?)\/\/ IGDB983_END/)
assert(part,'Adaptador IGDB ausente')
const lookup=new Function(part[1]+'\nreturn igdb983')()
const query={title:'Estrelas 2',format:'Jogo',platform:'PC',release:'2023',creator:'Estúdio Fictício',notes:'PRIVADO'}
const auth={clientId:'sintetico',token:'token-de-teste'}
const day={platform:6,y:2023,date:Date.UTC(2023,2,3)/1000,date_format:{format:'YYYYMMMMDD'},release_region:{region:'Brazil'}}
const game={
 id:7,game_type:{type:'Main Game'},name:'Stars 2',alternative_names:[{name:'Estrelas 2'}],
 platforms:[{id:6,name:'PC (Microsoft Windows)'},{id:48,name:'PlayStation 4'}],
 websites:[{url:'https://store.steampowered.com/app/12345/Stars/'}],
 involved_companies:[{company:{name:'Estúdio Fictício'},developer:true},{company:{name:'Editora'},publisher:true},
  {company:{name:'Port'},developer:true,porting:true},{company:{name:'Suporte'},developer:true,supporting:true}],
 release_dates:[{...day,platform:48,y:2022,date:Date.UTC(2022,2,4)/1000},day]
}
async function test(){
 let calls=0
 const check=(q={},row={},a=auth)=>lookup({...query,...q},a,async opts=>{
  calls++
  assert.equal(opts.url,'https://api.igdb.com/v4/games')
  assert.equal(opts.method,'POST')
  assert.equal(opts.headers['Client-ID'],auth.clientId)
  assert.equal(opts.headers.Authorization,'Bearer '+auth.token)
  assert.match(opts.body,/^search "Estrelas 2"; fields .+; limit 20;$/)
  assert(!/PRIVADO|Estúdio|2023|token-de-teste|sintetico/.test(opts.body))
  return [{...game,...row}]
 })
 for(const q of [{format:'Livro'},{title:'X" ; fields *;'},{title:'https://exemplo.invalid'},{title:''},{title:'x\n'}])assert.deepEqual(await check(q),[])
 assert.deepEqual(await check({},{},{}),[])
 assert.deepEqual(await check({},{},{...auth,token:'x\r\ny'}),[])
 assert.equal(calls,0)
 assert.deepEqual(await check(),[{name:'Stars 2',source:'IGDB',names:['Stars 2','Estrelas 2'],meta:{
  title:'Stars 2',author:'Estúdio Fictício',release:'2023-03-03',steamAppId:'12345'
 }}])
 for(const q of [{platform:'PS5'},{release:'1990'},{release:'2023-03-01'},{creator:'Port'},{original:'Stars 3'},{steamAppId:55}])assert.deepEqual(await check(q),[])
 for(const row of [{parent_game:1},{version_parent:1},{game_type:{type:'DLC'}},{game_type:{type:'Remaster'}},{alternative_names:[]},{name:null}])assert.deepEqual(await check({},row),[])
 const ps=await check({platform:'PS4',release:'2022'})
 assert.equal(ps[0].meta.release,'2022-03-04')
 assert(!('steamAppId' in ps[0].meta))
 const year=await check({},{release_dates:[{...day,date_format:{format:'YYYY'}}]})
 assert.equal(year[0].meta.release,'2023')
 const none=await check({release:'',creator:''},{involved_companies:[],release_dates:[{...day,release_region:{region:'Japan'}}],websites:[{url:'https://example.invalid/app/12345/'}]})
 assert.deepEqual(none[0].meta,{title:'Stars 2'})
 assert.deepEqual(await check({steamAppId:'12345'},{websites:[...game.websites,{url:'https://store.steampowered.com/app/987/'}]}),[])
 const outage=()=>lookup(query,auth,async()=>{throw Error(auth.token)})
 await assert.rejects(outage,e=>e.message.includes('IGDB')&&!String(e.stack).includes(auth.token))
 await assert.rejects(()=>lookup(query,auth,async()=>({})),/Resposta inválida/)
 console.log('OK · IGDB manual, edição, plataforma, datas, créditos, privacidade e falhas')
}
test().catch(e=>{console.error(e);process.exitCode=1})

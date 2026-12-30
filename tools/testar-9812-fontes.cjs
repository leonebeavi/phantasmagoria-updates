'use strict'
// Sem rede, sem credenciais reais. Adaptadores 983 do núcleo com transportes de teste.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const part=code.match(/\/\/ AUTOTESTE9812_START([\s\S]+?)\/\/ AUTOTESTE9812_END/)
assert(part,'Autoteste de fontes ausente')
const obs={Plugin:class {},Modal:class {},MarkdownRenderChild:class {},Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api=vm.runInNewContext(code+'\n;({tmdb983,igdb983,title983})',
 {module:{exports:{}},require(n){assert.equal(n,'obsidian');return obs},URL,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout})
const movie={id:35,title:'Parasita',original_title:'Gisaengchung',original_language:'ko',origin_country:['KR'],release_date:'2019-05-30'}
const show={id:36,name:'Stranger Things',original_name:'Stranger Things',original_language:'en',origin_country:['US'],first_air_date:'2016-07-15',type:'Scripted'}
const game={id:7,game_type:{type:'Main Game'},name:'Hollow Knight',platforms:[{id:6,name:'PC (Microsoft Windows)'}],
 websites:[{url:'https://store.steampowered.com/app/367520/Hollow_Knight/'}],
 release_dates:[{platform:6,y:2017,date:Date.UTC(2017,1,24)/1000,date_format:{format:'YYYYMMMMDD'},release_region:{region:'Worldwide'}}]}
const secret='segredo-totalmente-sintetico'
function scenario(mode){
 const calls=[],labels=[]
 let click,read=0,creditCalls=0
 const dom=()=>({isConnected:true,createDiv:dom,createEl:dom,setAttribute(){},setText(t){labels.push(t)}})
 const deps={...api,gates983:new Map(),
  button(node,text,fn){click=fn;return {}},
  credits986(){creditCalls++;throw Error('O diagnóstico não deve criar créditos')},
  readAccess986(app,source){
   read++
   if(mode==='missing')return
   return source==='TMDB'?{token:secret}:{token:secret,...(mode==='worker'?{worker:'https://invalid.example'}:{clientId:secret})}
  },
  sameAccess986(){return mode!=='changed'},
  async accessCall986(source,auth,title,active){
   assert(active())
   calls.push(title?'proxy':'session')
   if(title){assert.equal(title,'Hollow Knight');return [game]}
   return {}
  },
  async privateRequest983(opts,active){
   assert(active())
   calls.push(opts.url)
   if(mode==='failure')throw Error(secret)
   if(opts.url.includes('igdb.com'))return mode==='wrong'?[{...game,websites:[]}]:[game]
   const row=opts.url.includes('/tv')?show:movie
   if(opts.url.includes('/search/'))return {results:[row],total_pages:1}
   return mode==='wrong'?{...row,first_air_date:'2018-01-01',release_date:'2018-01-01'}:row
  }
 }
 const render=Function(...Object.keys(deps),part[1]+'\nreturn renderAuth9812')(...Object.values(deps))
 const report=render({app:{}},dom())
 assert.equal(read,0)
 assert(!calls.length)
 assert.equal((report().match(/Não Testado/g)||[]).length,3)
 return {calls,click,report,labels,creditCalls:()=>creditCalls}
}
;(async()=>{
 for(const mode of ['missing','normal','worker','wrong','failure','logo','changed','closed']){
  const t=scenario(mode)
  const first=t.click()
  if(mode==='closed')t.report.close()
  await Promise.all([first,t.click()])
  const summary=t.report()
  assert(![summary,...t.labels].some(s=>s.includes(secret)))
  assert(!/https?:|Hollow|Stranger|Parasita|367520|2019/.test(summary))
  if(mode==='normal'||mode==='worker'||mode==='logo'){
   assert.equal((summary.match(/1\/1 Compatível/g)||[]).length,3,summary)
   assert.equal(t.calls.length,mode==='worker'?5:6)
   assert(t.calls.includes(mode==='worker'?'proxy':'session'))
  }
  if(mode==='wrong')assert.equal((summary.match(/0\/1 Sem Correspondência/g)||[]).length,3,summary)
  if(mode==='failure')assert.equal((summary.match(/Erro de Consulta/g)||[]).length,2)
  if(mode==='missing'||mode==='changed'||mode==='closed')assert.equal(t.calls.length,0)
  const before=t.calls.length
  t.report.close()
  await t.click()
  assert.equal(t.calls.length,before)
  assert.equal(t.creditCalls(),0)
 }
 console.log('9.8.12 · Teste manual de três mídias, sessão direta e Worker, falhas, cancelamento e sigilo OK')
})().catch(e=>{console.error(e);process.exitCode=1})

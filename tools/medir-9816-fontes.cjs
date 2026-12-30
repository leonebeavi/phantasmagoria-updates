'use strict'
// node tools/medir-9816-fontes.cjs core/main.js core/phantasmagoria.css
// Cenários sintéticos. Mede escolhas aplicadas ao formulário em memória.
// Não mede o desempenho das bases reais nem grava fichas ou credenciais.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const read=p=>fs.readFileSync(p,'utf8')
const source=read(process.argv[2]||path.join(__dirname,'../core/main.js'))
const css=read(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'))
const base=read(path.join(__dirname,'testar-800-interface.cjs'))
const harness=new Function(base.slice(base.indexOf('const harness=String.raw'),base.indexOf('const launch=String.raw'))+'\nreturn harness')()
const formats=['Filme','Série','Minissérie','Jogo']
const modes=['exata','parcial','mes','data','invalida','conflito','dataDivergente','outroTipo','vazia','falha']
function example(format,mode){
 const film=format==='Filme',game=format==='Jogo',mini=format==='Minissérie'
 const title='Véu Sintético',author=game?'Estúdio Alfa':'Pessoa Alfa',release='2021-03-06'
 const saved={parcial:'2021',mes:'03/2021',invalida:'31/02/2021',data:'06/03/2021',dataDivergente:'07/03/2021',conflito:game?'':'2010'}
 const before={title,format,author:'',release:saved[mode]||''}
 const expected=mode==='exata'?{author,release}:['parcial','mes','data','dupla'].includes(mode)?{author}:{}
 const other=mode==='outroTipo'
 const payload=game?{
  id:111,name:title+'™',game_type:{type:other?'Expansion':'Main Game'},
  platforms:[{id:6,name:'PC (Microsoft Windows)'}],
  involved_companies:[{developer:true,company:{name:author}}],
  websites:[{url:'https://store.steampowered.com/app/'+(mode==='conflito'?'121212':'343434')+'/'}],
  release_dates:[{platform:6,y:2021,date:Date.UTC(2021,2,6)/1000,date_format:{format:'YYYYMMMMDD'},release_region:{region:'Worldwide'}}]
 }:{
  id:222,original_language:'pt',origin_country:['BR'],
  ...(film?{
   title,original_title:title,adult:other,release_date:'2021-02-05',
   credits:{crew:[{job:'Director',name:author},{job:'Editor',name:'Pessoa Beta'}]},
   release_dates:{results:[{iso_3166_1:'BR',release_dates:[{type:3,release_date:release}]}]}
  }:{
   name:title,original_name:title,type:mini!==other?'Miniseries':'Scripted',
   created_by:[{name:author}],first_air_date:release
  })
 }
 return {before,expected,payload,game,film,mode}
}
// O adaptador e a prévia são reais. Apenas a rede, o cofre e a nota são simulados.
const transport=String.raw`
const token='token-sintetico-9816',client='cliente-sintetico-9816'
const privateText='CAMPO_PRIVADO_9816'
const {before,game,film,payload,mode}=testCase
const reply=json=>({status:200,headers:{},json,text:JSON.stringify(json)})
const stats={requests:0,invalid:0,privateData:0,submits:0}
obs.requestUrl=async opt=>{
 const u=new URL(opt.url),body=opt.body||'',bearer=opt.headers?.Authorization
 if(JSON.stringify(opt).includes(privateText)||[token,client].some(x=>body.includes(x)||opt.url.includes(x)))stats.privateData++
 if(game&&opt.url==='https://id.twitch.tv/oauth2/validate'&&bearer==='OAuth '+token){
  return reply({client_id:client,expires_in:86400,scopes:[]})
 }
 const kind=film?'movie':'tv',search=u.pathname==='/3/search/'+kind
 const second=mode==='dupla'?{...payload,id:223,first_air_date:'2020-05-03',created_by:[{name:'Pessoa Gama'}]}:null
 const detail=second&&u.pathname==='/3/tv/223'?second:payload
 const valid=game?opt.url==='https://api.igdb.com/v4/games'&&opt.method==='POST'&&
  opt.headers?.['Client-ID']===client&&body.includes(JSON.stringify(before.title)):
  u.origin==='https://api.themoviedb.org'&&opt.method==='GET'&&
  (search?u.searchParams.get('query')===before.title:u.pathname==='/3/'+kind+'/'+detail.id)
 if(!valid||bearer!=='Bearer '+token){stats.invalid++;throw Error('Rota inesperada')}
 stats.requests++
 if(mode==='falha')throw Error(privateText)
 const hits=mode==='vazia'?[]:second?[payload,second]:[payload]
 return reply(game?hits:search?{results:hits,total_pages:1}:detail)
}
`
const mount=String.raw`
;(()=>{
 readAccess986=()=>game?{token,clientId:client}:{token}
 logoTMDB986=()=>new Promise(r=>{
  const canvas=document.createElement('canvas')
  canvas.width=96;canvas.height=40;canvas.toBlob(r,'image/png')
 })
 const app={vault:{getName:()=>'Teste',configDir:'.obsidian'},workspace:{},settings:{}}
 const events=[],record=sourceEvent9818
 sourceEvent9818=(target,...args)=>{
  if(target!==app)stats.invalid++
  events.push(args)
  return record(target,...args)
 }
 const host=document.body.createDiv({cls:'meta121'})
 const box=host.createDiv(),q=box.createEl('input')
 button(box,'Busca',()=>{});host.createDiv()
 q.value=before.title
 const fields={}
 for(const [key,value] of Object.entries(before)){
  fields[key]=document.createElement('input')
  fields[key].value=value
 }
 const info={format:before.format,fields,notes:privateText,persist:()=>{stats.submits++}}
 if(game)Object.assign(info,{platform983:'Steam',steam983:'343434'})
 sources983(app,host,info,q,()=>{})
 window.inspect9816=()=>({
  ...stats,events,summary:sessionSummary9818(app),fields:Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value])),
  visibleLeak:[privateText,token,client].some(x=>document.body.innerText.includes(x))
 })
})()
`
const program=harness+'\n'+transport+'\n;(()=>{\n'+source+'\n'+mount+'\n})();'
async function verify(browser,testCase){
 const {expected,before,mode}=testCase,required=Object.keys(expected)
 const page=await browser.newPage({viewport:{width:680,height:840}})
 page.setDefaultTimeout(5000)
 let network=0,faults=0
 page.on('pageerror',()=>faults++)
 await page.route('**/*',route=>{network++;return route.abort()})
 try{
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await page.addStyleTag({content:css})
  await page.evaluate(({program,testCase})=>new Function('icons','touch','testCase',program)({},false,testCase),{program,testCase})
  const inspect=()=>page.evaluate(()=>window.inspect9816())
  await page.locator('.source984').click()
  const dialog=page.locator('.modal .sources983')
  const run=dialog.locator('button.query983')
  await run.click()
  await page.waitForFunction(()=>document.querySelector('.sources983 .query983')?.disabled===false)
  const picks=dialog.locator('button.pick983'),n=await picks.count(),snapshot=await inspect()
  assert.deepEqual(snapshot.fields,before)
  assert.equal(snapshot.invalid,0)
  assert.equal(snapshot.privateData,0)
  assert.equal(snapshot.visibleLeak,false)
  if(mode==='invalida'){
   assert.equal(snapshot.requests,0)
   assert.equal(await dialog.locator('[role=status]').first().innerText(),'Confira a data de lançamento da ficha.')
  }else assert(snapshot.requests>=1)
  assert.equal(n,mode==='dupla'?2:Number(required.length>0))
  const failed=/indisponível|erro|tente novamente/i.test(await dialog.locator('[role=status]').first().innerText())
  assert.equal(failed,mode==='falha')
  const events=mode==='invalida'?[]:[[before.format,'search'],[before.format,failed?'error':n?'found':'empty']]
  assert.deepEqual(snapshot.events,events)
  let proposals=0
  if(n){
   assert((await picks.first().innerText()).includes(before.title))
   await picks.first().click()
   const options=page.locator('.modal .echo-check')
   const apply=page.getByRole('button',{name:'Aplicar Seleção'})
   await apply.waitFor({state:'visible'})
   proposals=await options.count()
   assert.equal(proposals,mode==='dupla'?2:required.length)
   assert.equal(await options.locator('input:checked').count(),0)
   assert.deepEqual((await inspect()).events,events)
   for(const key of required){
    const option=options.filter({hasText:expected[key]})
    assert.equal(await option.count(),1)
    await option.click()
   }
   await apply.click()
   await page.waitForFunction(()=>window.inspect9816().submits===1)
  }
  const result=await inspect()
  const form={...before,...expected}
  if(expected.release)form.release='06/03/2021'
  assert.deepEqual(result.fields,form)
  assert.equal(result.visibleLeak,false)
  assert.equal(result.submits,Number(n>0))
  assert.equal(result.privateData+result.invalid+network+faults,0)
  const filled=required.filter(k=>!before[k]&&result.fields[k]===form[k]).length
  if(filled)events.push([before.format,'applied',filled])
  assert.deepEqual(result.events,events)
  const entries=result.summary.split('\n').slice(2)
  assert.deepEqual(entries,mode==='invalida'?[]:[
   [before.format,1,Number(n>0),Number(!n&&!failed),Number(failed),Number(filled>0),filled].join(' | ')
  ])
  return {casos:1,acertos:n,propostas:proposals,lacunas:required.length,preenchidas:filled,
   rejeições:Number(['conflito','dataDivergente','outroTipo'].includes(mode)&&!n),vazias:Number(mode==='vazia'&&!n),
   inválidas:Number(mode==='invalida'&&!n),erros:Number(failed),vazamentos:result.privateData+Number(result.visibleLeak)}
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 const table={}
 try{
  // Controle separado da amostra. Duas opções e dois campos na prévia.
  // Selecionar só um campo deve contar uma consulta, uma aplicação e uma lacuna.
  await verify(browser,example('Série','dupla'))
  for(const format of formats){
   const totals=table[format]={}
   for(const mode of modes){
    try{
     const result=await verify(browser,example(format,mode))
     for(const [k,v] of Object.entries(result))totals[k]=(totals[k]||0)+v
    }catch(error){
     console.error(format,'·',mode)
     throw error
    }
   }
  }
  console.log('Controle sintético · Acertos de identificação e campos aplicados ao formulário')
  console.table(table)
  console.log('Uma falha simulada por formato. Nenhuma consulta externa. Não equivale a uso real.')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

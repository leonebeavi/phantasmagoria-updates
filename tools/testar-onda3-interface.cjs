'use strict'
// node tools/testar-onda3-interface.cjs core/main.js core/phantasmagoria.css
// Somente Chromium, credenciais fictícias, resposta local e rede bloqueada.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const source=read(process.argv[2]||path.join(__dirname,'../core/main.js'))
const css=read(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'))
const base=read(path.join(__dirname,'testar-800-interface.cjs'))
const harness=new Function(base.slice(base.indexOf('const harness=String.raw'),base.indexOf('const launch=String.raw'))+'\nreturn harness')()
const stub=String.raw`
const calls=[],openedPicks=[],validated=[],secrets=new Map(),preferences=new Map()
// A página isolada não tem origem HTTP. Observe também tentativas de usar a Storage do navegador.
for(const key of ['localStorage','sessionStorage']){
 const values=Object.create(null)
 Object.defineProperty(window,key,{configurable:true,value:{
  values,getItem:k=>values[k]??null,setItem:(k,v)=>{values[k]=String(v)},removeItem:k=>delete values[k]
 }})
}
let hold=false,deliver
const reply=json=>({status:200,headers:{},json,text:JSON.stringify(json)})
obs.requestUrl=async opts=>{
 const bearer=opts.headers?.Authorization
 if(opts.method==='GET'&&opts.url==='https://id.twitch.tv/oauth2/validate'){
  validated.push(bearer==='OAuth '+token?'IGDB':'erro')
  return reply({client_id:client,expires_in:86400,scopes:[]})
 }
 if(opts.method==='GET'&&opts.url==='https://api.themoviedb.org/3/authentication'){
  validated.push(bearer==='Bearer '+filmToken?'TMDB':'erro')
  return reply({success:true})
 }
 if(opts.method==='GET'){
  const u=new URL(opts.url),search=u.pathname==='/3/search/movie'&&u.searchParams.get('query')==='Estrelas 2'
  const valid=u.origin==='https://api.themoviedb.org'&&(search||u.pathname==='/3/movie/17')&&
   bearer==='Bearer '+filmToken&&!opts.url.includes(filmToken)&&!opts.url.includes('PRIVADO')
  calls.push(!!valid)
  if(!valid)throw Error('Consulta de filme inesperada')
  const movie={id:17,title:'Estrelas 2',original_title:'Stars 2',original_language:'en',origin_country:['US'],release_date:'2022-12-15'}
  const json=search?{total_pages:1,results:[movie]}:{...movie,credits:{crew:[{job:'Director',name:'Direção Fictícia'}]},
   release_dates:{results:[{iso_3166_1:'BR',release_dates:[{type:3,release_date:'2023-01-05T00:00:00.000Z'}]}]}}
  return {status:200,headers:{},json,text:JSON.stringify(json)}
 }
 const worker=opts.method==='POST'&&opts.url==='https://teste.sintetico.workers.dev/'&&bearer==='Bearer '+'K'.repeat(40)
 if(worker&&opts.body===JSON.stringify({check:true})){
  validated.push('worker')
  return reply({ok:true})
 }
 const valid=worker?opts.body===JSON.stringify({title:'Estrelas 2'}):opts.method==='POST'&&opts.url==='https://api.igdb.com/v4/games'&&
  opts.headers?.['Client-ID']===client&&opts.headers?.Authorization==='Bearer '+token&&
  opts.body?.includes('Estrelas 2')&&!opts.body.includes('PRIVADO')&&!opts.body.includes(token)
 calls.push(!!valid)
 if(!valid)throw Error('Consulta inesperada')
 if(hold)await new Promise(r=>{deliver=r})
 const json=[{id:7,game_type:{type:'Main Game'},name:'Estrelas 2',platforms:[{id:6,name:'PC (Microsoft Windows)'}],
  involved_companies:[{company:{name:'Estúdio Fictício'},developer:true},{company:{name:'Outro Estúdio'},porting:true}],
  release_dates:[{platform:6,y:2023,date_format:{format:'YYYY'},release_region:{region:'Worldwide'}}]}]
 return {status:200,headers:{},json,text:JSON.stringify(json)}
}
`
const mount=String.raw`
;(()=>{
 const makeApp=()=>({
  vault:{getName:()=>'Teste',configDir:'.obsidian'},workspace:{},settings:{},
  secretStorage:{
   getSecret:k=>secrets.get(k)??null,
   setSecret:(k,v)=>{if(v)secrets.set(k,v);else secrets.delete(k)}
  },
  loadLocalStorage:k=>preferences.get(k)??null,
  saveLocalStorage:(k,v)=>{if(v==null)preferences.delete(k);else preferences.set(k,v)}
 })
 let app=makeApp()
 logoTMDB986=async()=>new Promise(resolve=>{
  const c=document.createElement('canvas')
  c.width=96;c.height=40
  const ctx=c.getContext('2d');ctx.fillStyle='#136';ctx.fillRect(0,0,c.width,c.height)
  c.toBlob(resolve,'image/png')
 })
 const h=document.body.createDiv({cls:'meta121'})
 const line=h.createDiv(),q=line.createEl('input')
 button(line,'Busca',()=>{})
 h.createDiv()
 q.value='Estrelas 2'
 const fields={}
 for(const [name,value] of Object.entries({title:q.value,author:'',release:'',format:'Jogo'})){
  const input=document.createElement('input')
  input.value=value;fields[name]=input
 }
 const realAssist=assist,clock=Date.now
 let saves=0
 const info={format:'Jogo',fields,platform983:'',steam983:'',notes:'PRIVADO',persist:()=>{saves++}}
 assist=(owner,form,item,blob,done)=>{
  openedPicks.push({valid:owner===app&&form===info&&typeof done==='function',source:item.optional983,
   author:item.meta.author,release:item.meta.release,withoutImage:!blob})
 }
 let close=sources983(app,h,info,q,()=>{})
 window.test983={
  calls,openedPicks,validated,report9812:()=>searchReport9812(app),
  secretCount(){return secrets.size},
  setup(source){setup986(app,source,()=>{})},
  useReal(){hold=false;assist=realAssist},
  saved(){return saves},
  minutes(n){Date.now=()=>clock()+n*60000},
  reopen(format='Jogo',restart=false){
   close()
   if(restart)app=makeApp()

   info.format=format;fields.format.value=format
   close=sources983(app,h,info,q,()=>{})
  },
  wait(){hold=true},
  flush(){deliver()},
  close(){close()},
  dismiss(){opened.at(-1).close()},
  values(){return [fields.title.value,fields.author.value,fields.release.value]},
  disclosed(){
   const text=JSON.stringify([document.body.outerHTML,[...document.querySelectorAll('input')].map(input=>input.value),
    app.settings,notifications,[...preferences],JSON.stringify(localStorage),JSON.stringify(sessionStorage)])
   return text.includes(token)||text.includes(filmToken)||text.includes('K'.repeat(40))
  }
 }
})()
`
const program=harness+'\n'+stub+'\n;(()=>{\n'+source+'\n'+mount+'\n})();'
const client='syntheticclient000000000000001',token='syntheticbearer000000000000001'
const filmToken='syntheticfilm000000000000000001'
async function run(browser,width){
 const page=await browser.newPage({hasTouch:true,viewport:{width,height:840}})
 const errors=[],http=[]
 page.setDefaultTimeout(6000)
 page.on('pageerror',err=>errors.push(err.name))
 await page.route('**/*',route=>{http.push(true);return route.abort()})
 try{
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}*{box-sizing:border-box}</style>')
  await page.addStyleTag({content:css})
  await page.evaluate(({program,client,token,filmToken})=>new Function('icons','touch','client','token','filmToken',program)({},true,client,token,filmToken),{program,client,token,filmToken})
  const box=page.locator('.modal .sources983'),setup=page.locator('.modal .setup986')
  const trigger=page.locator('.meta121 .source984')
  const request=box.locator('button.query983'),pick=box.locator('button.pick983')
  const state=()=>page.evaluate(()=>({
   calls:test983.calls,validated:test983.validated,picks:test983.openedPicks,values:test983.values(),
   disclosed:test983.disclosed(),secretCount:test983.secretCount()
  }))
  const compact=async panel=>{
   assert.equal(await page.locator('details:not(.credits9813),summary:not(.credits9813>summary),.keep983,input[type=file]').count(),0)
   assert(await panel.evaluate(b=>b.scrollWidth<=b.clientWidth+2&&b.getBoundingClientRect().right<=innerWidth+2),'A janela excedeu a largura da tela')
  }
  const searchReady=async()=>{
   await box.waitFor({state:'visible'})
   assert.equal(await setup.count(),0)
   assert.equal(await box.locator('input[type=search]').inputValue(),'Estrelas 2')
   assert.equal(await box.locator('input[type=password]').count(),0)
   await compact(box)
   assert.equal((await state()).disclosed,false)
  }
  const openSource=async(source='IGDB',first=false)=>{
   assert.equal(await box.count(),0)
   assert.equal(await trigger.textContent(),source)
   assert.equal(await trigger.getAttribute('aria-haspopup'),'dialog')
   assert(await trigger.evaluate(b=>b.previousElementSibling.tagName==='BUTTON'&&b.getBoundingClientRect().right<=innerWidth))
   await trigger.tap()
   if(first){
    await setup.waitFor({state:'visible'})
    await compact(setup)
   }else await searchReady()
  }
  const configure=async source=>{
   const id=setup.locator('[name=client983]'),secret=setup.locator('[name=token983]')
   const game=source==='IGDB'
   assert.equal(await id.count(),game?1:0)
   assert.equal(await secret.getAttribute('type'),'password')
   assert.equal(await secret.getAttribute('autocomplete'),'off')
   assert.equal(await secret.inputValue(),'')
   const before=await state()
   if(game)await id.fill(client)
   await secret.fill(game?token:filmToken)
   assert.deepEqual((await state()).validated,before.validated)
   await setup.locator('.save986').tap()
   await searchReady()
   const after=await state()
   assert.deepEqual(after.validated,[...before.validated,source])
   assert.deepEqual(after.calls,before.calls)
   assert(after.secretCount>before.secretCount)
  }
  const reopen=async(format='Jogo',first=false,restart=false)=>{
   await page.evaluate(({format,restart})=>test983.reopen(format,restart),{format,restart})
   await openSource(format==='Jogo'?'IGDB':'TMDB',first)
  }
  await openSource('IGDB',true)
  assert.deepEqual((await state()).validated,[])
  await configure('IGDB')
  assert.deepEqual((await state()).calls,[])
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  assert.equal(await pick.count(),1)
  const found=await state()
  assert.deepEqual(found.calls,[true])
  assert.deepEqual(found.validated,['IGDB','IGDB'])
  assert.equal(found.disclosed,false)
  assert.deepEqual(found.picks,[])
  assert.deepEqual(found.values,['Estrelas 2','',''])
  await compact(box)
  await pick.first().tap()
  assert.deepEqual((await state()).picks,[{valid:true,source:'IGDB',author:'Estúdio Fictício',release:'2023',withoutImage:true}])
  await page.evaluate(()=>test983.dismiss())
  await openSource()
  // Novo objeto de aplicativo: a credencial sobrevive à janela e ao antigo limite de 30 minutos.
  await page.evaluate(()=>test983.minutes(31))
  await reopen('Jogo',false,true)
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  assert.deepEqual((await state()).calls,[true,true])
  await reopen('Filme',true)
  await configure('TMDB')
  assert.equal(await box.getByText('This product uses the TMDB API',{exact:false}).count(),1)
  assert.equal(await box.locator('.credit983 :is(a,img):visible').count(),0)
  await box.locator('.credits9813 summary').tap()
  await box.locator('img[alt=TMDB]').waitFor({state:'visible'})
  await box.locator('.credits9813 summary').tap()
  assert.equal(await box.locator('.credit983 :is(a,img):visible').count(),0)
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  await pick.first().tap()
  assert.deepEqual((await state()).picks.at(-1),{valid:true,source:'TMDB',author:'Direção Fictícia',release:'2023-01-05',withoutImage:true})
  assert.deepEqual((await state()).calls,[true,true,true,true])
  await reopen('Filme',false,true)
  await reopen()
  await page.evaluate(()=>test983.wait())
  await request.tap()
  await page.waitForFunction(()=>test983.calls.length===5)
  await page.evaluate(()=>{test983.close();test983.flush()})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.equal(await box.count(),0)
  assert.equal(await trigger.count(),0)
  const end=await state()
  assert.deepEqual(end.calls,Array(5).fill(true))
  assert.equal(end.picks.length,2)
  assert.equal(end.disclosed,false)
  // Execute agora o assistente real, sem envio remoto.
  await page.evaluate(()=>test983.useReal())
  await reopen()
  await request.tap()
  await pick.first().tap()
  const options=page.locator('.modal .echo-check')
  const apply=page.locator('.modal button').filter({hasText:'Aplicar Seleção'})
  await apply.waitFor({state:'visible'})
  assert.equal(await options.count(),2)
  assert.equal(await options.locator('input:checked').count(),0)
  assert.equal(await options.filter({hasText:'Estrelas 2'}).count(),0)
  await apply.tap()
  assert.equal(await page.evaluate(()=>test983.saved()),0)
  assert.deepEqual((await state()).values,['Estrelas 2','',''])
  await options.filter({hasText:'Estúdio Fictício'}).locator('input').check()
  await apply.tap()
  assert.equal(await page.evaluate(()=>test983.saved()),1)
  assert.equal(await box.count(),0)
  assert.deepEqual((await state()).values,['Estrelas 2','Estúdio Fictício',''])
  const counters=await page.evaluate(()=>test983.report9812())
  assert.equal(counters.length,1)
  assert.match(counters[0],/^IGDB · Jogo · [1-9]\d* com proposta · \d+ sem proposta · Erros \d+ · Seleções Aplicadas 1 · Campos Preenchidos no Formulário 1$/)
  // Esquecer IGDB não altera o acesso da outra fonte.
  const beforeReset=await state()
  assert.equal(beforeReset.validated.filter(name=>name==='IGDB').length,5)
  assert(!beforeReset.validated.includes('erro'))
  await page.evaluate(()=>test983.setup('IGDB'))
  await setup.waitFor({state:'visible'})
  assert.equal((await state()).disclosed,false)
  await setup.locator('.reset983').tap()
  await page.getByRole('button',{name:'Confirmar',exact:true}).tap()
  await page.waitForFunction(n=>test983.secretCount()<n,beforeReset.secretCount)
  await page.evaluate(()=>{if(document.querySelector('.setup986'))test983.dismiss()})
  await reopen('Jogo',true,true)
  assert.equal(await setup.locator('[name=token983]').inputValue(),'')
  // A segunda modalidade encaminha apenas o título ao Worker pessoal.
  await setup.locator('select').selectOption('worker')
  await setup.locator('[name=client983]').fill('https://teste.sintetico.workers.dev/')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async key=>{window.copied986=key}}})&&true)
  await setup.getByRole('button',{name:'Gerar e copiar chave',exact:true}).tap()
  await page.waitForFunction(()=>/^[a-f0-9]{64}$/.test(window.copied986)&&document.querySelector('.setup986 [name=token983]')?.value===window.copied986)
  await page.evaluate(()=>{delete window.copied986;delete navigator.clipboard})
  await setup.locator('[name=token983]').fill('K'.repeat(40))
  await setup.locator('.save986').tap()
  await searchReady()
  await reopen('Jogo',false,true)
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  const afterWorker=await state()
  assert.deepEqual(afterWorker.validated,[...beforeReset.validated,'worker'])
  assert.deepEqual(afterWorker.calls,[...beforeReset.calls,true])
  assert.equal(afterWorker.disclosed,false)
  await reopen('Filme',false,true)
  assert.equal((await state()).disclosed,false)
  await page.evaluate(()=>{test983.close();test983.minutes(0)})
  assert.deepEqual(errors,[])
  assert.deepEqual(http,[])
 }finally{await page.close()}
}
;(async()=>{
 const executablePath=process.env.CHROME
 const browser=await chromium.launch({executablePath,args:['--no-sandbox']})
 try{
  for(const width of [390,1024])await run(browser,width)
  console.log('OK · IGDB e TMDB em 390 e 1024 px, cofre local, acesso persistente, marca automática, seleção, limpeza e resposta tardia')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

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
const calls=[],openedPicks=[]
let hold=false,deliver
obs.requestUrl=async opts=>{
 if(opts.method==='GET'){
  const u=new URL(opts.url),search=u.pathname==='/3/search/movie'&&u.searchParams.get('query')==='Estrelas 2'
  const valid=u.origin==='https://api.themoviedb.org'&&(search||u.pathname==='/3/movie/17')&&
   opts.headers?.Authorization==='Bearer '+token&&!opts.url.includes(token)&&!opts.url.includes('PRIVADO')
  calls.push(!!valid)
  if(!valid)throw Error('Consulta de filme inesperada')
  const movie={id:17,title:'Estrelas 2',original_title:'Stars 2',original_language:'en',origin_country:['US'],release_date:'2022-12-15'}
  const json=search?{total_pages:1,results:[movie]}:{...movie,credits:{crew:[{job:'Director',name:'Direção Fictícia'}]},
   release_dates:{results:[{iso_3166_1:'BR',release_dates:[{type:3,release_date:'2023-01-05T00:00:00.000Z'}]}]}}
  return {status:200,headers:{},json,text:JSON.stringify(json)}
 }
 const valid=opts.method==='POST'&&opts.url==='https://api.igdb.com/v4/games'&&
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
 const app={vault:{},workspace:{},settings:{}}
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
  calls,openedPicks,
  useReal(){hold=false;assist=realAssist},
  saved(){return saves},
  minutes(n){Date.now=()=>clock()+n*60000},
  reopen(format='Jogo'){
   close()

   info.format=format;fields.format.value=format
   close=sources983(app,h,info,q,()=>{})
  },
  wait(){hold=true},
  flush(){deliver()},
  close(){close()},
  dismiss(){opened.at(-1).close()},
  values(){return [fields.title.value,fields.author.value,fields.release.value]},
  disclosed(){const text=document.body.innerText+JSON.stringify(app.settings)+JSON.stringify(notifications)
   return text.includes(token)||text.includes(client)}
 }
})()
`
const program=harness+'\n'+stub+'\n;(()=>{\n'+source+'\n'+mount+'\n})();'
const client='syntheticclient000000000000001',token='syntheticbearer000000000000001'
async function run(browser,width){
 const page=await browser.newPage({hasTouch:true,viewport:{width,height:840}})
 const errors=[],http=[]
 page.setDefaultTimeout(6000)
 page.on('pageerror',err=>errors.push(err.name))
 await page.route('**/*',route=>{http.push(true);return route.abort()})
 try{
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}*{box-sizing:border-box}</style>')
  await page.addStyleTag({content:css})
  await page.evaluate(({program,client,token})=>new Function('icons','touch','client','token',program)({},true,client,token),{program,client,token})
  const box=page.locator('.modal .sources983')
  const trigger=page.locator('.meta121 .source984')
  const openSource=async(source='IGDB')=>{
   assert.equal(await box.count(),0)
   assert.equal(await trigger.textContent(),source)
   assert.equal(await trigger.getAttribute('aria-haspopup'),'dialog')
   assert(await trigger.evaluate(b=>b.previousElementSibling.tagName==='BUTTON'&&b.getBoundingClientRect().right<=innerWidth))
   await trigger.tap()
   await box.waitFor({state:'visible'})
   assert.equal(await page.locator('details,summary,.sources983 p').count(),0)
   assert.equal(await box.locator('input[type=search]').inputValue(),'Estrelas 2')
  }
  const id=box.locator('[name="client983"]'),secret=box.locator('[name="token983"]')
  const keep=box.locator('.keep983 input[type=checkbox]')
  const reopen=async(format='Jogo')=>{
   await page.evaluate(format=>test983.reopen(format),format)
   await openSource(format==='Filme'?'TMDB':'IGDB')
  }
  const pick=box.locator('button.pick983'),request=box.locator('button.query983')
  const state=()=>page.evaluate(()=>({calls:test983.calls,picks:test983.openedPicks,values:test983.values(),disclosed:test983.disclosed()}))
  const clean=async()=>{
   assert.equal(await id.inputValue(),'')
   assert.equal(await secret.inputValue(),'')
   assert.equal(await pick.count(),0)
   assert.equal((await state()).disclosed,false)
  }
  const fill=async()=>{
   await id.fill(client);await secret.fill(token)
  }
  await openSource()
  assert.equal(await box.count(),1)
  assert(!await keep.isChecked())
  for(const field of [id,secret]){
   assert.equal(await field.getAttribute('type'),'password')
   assert.equal(await field.getAttribute('autocomplete'),'off')
  }
  await clean()
  await fill()
  assert.deepEqual((await state()).calls,[])
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  assert.equal(await pick.count(),1)
  const found=await state()
  assert.deepEqual(found.calls,[true])
  assert.equal(found.disclosed,false)
  assert.deepEqual(found.picks,[])
  assert.deepEqual(found.values,['Estrelas 2','',''])
  assert(await box.evaluate(b=>b.scrollWidth<=b.clientWidth+2&&b.getBoundingClientRect().right<=innerWidth+2),'A busca excedeu a largura da tela')
  await pick.first().tap()
  assert.deepEqual((await state()).picks,[{valid:true,source:'IGDB',author:'Estúdio Fictício',release:'2023',withoutImage:true}])
  // Fechar a janela de fonte mantém a busca principal e descarta os dados sem opt-in.
  await page.evaluate(()=>test983.dismiss())
  await openSource()
  assert(await secret.isVisible())
  await clean()
  await fill()
  await keep.check()
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  assert.equal((await state()).disclosed,false)
  await reopen()
  assert(!await secret.isVisible())
  assert.equal(await secret.inputValue(),'')
  assert.equal(await id.inputValue(),'')
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  assert.deepEqual((await state()).calls,[true,true,true])
  await box.locator('button.reset983').tap()
  await clean()
  await reopen()
  assert(await secret.isVisible())
  await clean()
  // A janela de filme só consulta após a seleção de um PNG local. Crie-o em memória.
  await reopen('Filme')
  assert.equal(await box.getByText('This product uses the TMDB API',{exact:false}).count(),1)
  await secret.fill(token)
  await request.tap()
  assert.equal((await state()).calls.length,3)
  const bytes=await page.evaluate(async()=>{
   const c=document.createElement('canvas')
   c.width=80;c.height=32
   const ctx=c.getContext('2d');ctx.fillStyle='#136';ctx.fillRect(0,0,80,32)
   const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
   return Array.from(new Uint8Array(await png.arrayBuffer()))
  })
  await box.locator('[name="logo983"]').setInputFiles({name:'teste.png',mimeType:'image/png',buffer:Buffer.from(bytes)})
  const logo=box.locator('img[alt="TMDB"]')
  await logo.waitFor({state:'visible'})
  assert.equal((await state()).calls.length,3)
  await request.tap()
  await pick.first().waitFor({state:'visible'})
  await pick.first().tap()
  assert.deepEqual((await state()).picks.at(-1),{valid:true,source:'TMDB',author:'Direção Fictícia',release:'2023-01-05',withoutImage:true})
  assert.deepEqual((await state()).calls,[true,true,true,true,true])
  await box.locator('button.reset983').tap()
  assert.equal(await logo.getAttribute('src'),null)
  assert.equal(await secret.inputValue(),'')
  await reopen()
  await page.evaluate(()=>test983.wait())
  await fill()
  await request.tap()
  await page.waitForFunction(()=>test983.calls.length===6)
  await page.evaluate(()=>{test983.close();test983.flush()})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.equal(await box.count(),0)
  assert.equal(await trigger.count(),0)
  const end=await state()
  assert.deepEqual(end.calls,[true,true,true,true,true,true])
  assert.equal(end.picks.length,2)
  assert.equal(end.disclosed,false)
  // Agora execute o assistente real e a expiração na reabertura, sem esperar o relógio de parede.
  await page.evaluate(()=>test983.useReal())
  await reopen()
  await fill()
  await keep.check()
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
  await page.evaluate(()=>test983.minutes(29))
  await reopen()
  assert(!await secret.isVisible())
  await page.evaluate(()=>test983.minutes(31))
  await reopen()
  assert(await secret.isVisible())
  await clean()
  assert.deepEqual((await state()).calls,Array(7).fill(true))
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
  console.log('OK · IGDB e TMDB em 390 e 1024 px, sessão opcional, PNG em memória, seleção, limpeza e resposta tardia')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

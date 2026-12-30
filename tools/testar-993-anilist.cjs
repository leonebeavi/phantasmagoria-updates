'use strict'
// node tools/testar-993-anilist.cjs core/main.js core/phantasmagoria.css
// O navegador recebe apenas respostas em memória e uma ficha sintética.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const read=p=>fs.readFileSync(p,'utf8')
const source=read(process.argv[2]||path.join(__dirname,'../core/main.js'))
const css=read(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'))
const base=read(path.join(__dirname,'testar-800-interface.cjs'))
const harness=Function(base.slice(base.indexOf('const harness=String.raw'),base.indexOf('const launch=String.raw'))+'\nreturn harness')()
const transport=String.raw`
const {format,mode}=scenario
const manga=format==='Mangá',film=format==='Filme',name='Projeto Lunar',hidden='NOTA_PRIVADA_993',secret='TOKEN_FICTICIO_993'
const start={title:name+(manga?' Vol. 3':''),author:'',release:mode==='edicao'?'2024':'',publisher:manga?'Editora Teste':'',isbn:manga?'9781632367631':''}
const stats={calls:0,invalid:0,privateData:0,submit:0}
const response=json=>({status:200,json,text:JSON.stringify(json),headers:{}})
const work={
 id:423,type:manga?'MANGA':'ANIME',format:manga?'MANGA':'TV',title:{romaji:name,native:'合成作品'},
 startDate:{year:2012,month:2,day:16},studios:{nodes:[{name:'Casa Azul'}]},
 staff:{edges:[{role:manga?'Story & Art':'Director',node:{name:{full:'Autoria Lunar'}}},
  {role:'Assistant',node:{name:{full:'Assistente Proibido'}}}]}
}
window.gotRequest=false
obs.requestUrl=async opts=>{
 stats.calls++
 const raw=JSON.stringify(opts)
 if([hidden,start.publisher,start.isbn,'Vol. 3'].some(k=>k&&raw.includes(k)))stats.privateData++
 const url=new URL(opts.url)
 if(film){
  if(url.hostname!=='api.themoviedb.org'||opts.headers?.Authorization!=='Bearer '+secret||
    !['/3/search/movie','/3/movie/725'].includes(url.pathname))stats.invalid++
  const record={id:725,original_language:'fr',origin_country:['FR'],title:name,original_title:name,adult:false,release_date:'2021-02-05',
   credits:{crew:[{job:'Director',name:'Autoria Lunar'}]},
   release_dates:{results:[{iso_3166_1:'BR',release_dates:[{type:3,release_date:'2021-03-06'}]}]}}
  return response(url.pathname.includes('search')?{results:[record],total_pages:1}:record)
 }
 const data=JSON.parse(opts.body||'{}')
 if(url.href!=='https://graphql.anilist.co/'||opts.method!=='POST'||raw.includes(secret)||
  Object.keys(data.variables||{}).join()!=='title'||data.variables.title!==name||
  !data.query.includes('type:'+work.type)||opts.headers?.Authorization)stats.invalid++
 window.gotRequest=true
 if(mode==='atraso')await new Promise(resolve=>{window.finishRequest=resolve})
 if(mode==='falha')return response({errors:[{message:hidden}],data:{Page:{media:[work]}}})
 const no={...work,id:1002,type:manga?'ANIME':'MANGA'}
 const other={...work,id:1003,format:'MOVIE'}
 const wrong={...work,id:1004,title:{romaji:'Nome Diferente'}}
 return response({data:{Page:{media:[no,other,wrong,work,work]}}})
}
`
const mount=String.raw`
;(()=>{
 const app={vault:{getName:()=>'Teste',configDir:'.obsidian'},workspace:{},settings:{}}
 readAccess986=()=>({token:secret})
 logoTMDB986=()=>new Promise(r=>{const c=document.createElement('canvas');c.width=80;c.height=40;c.toBlob(r,'image/png')})
 const host=document.body.createDiv({cls:'meta121'}),box=host.createDiv(),q=box.createEl('input')
 q.value=manga?start.isbn:start.title
 const fields={format:{value:format}}
 for(const [k,value] of Object.entries(start)){const el=document.createElement('input');el.value=value;fields[k]=el}
 const seed={type:'work',format,title:start.title}
 fields.language=languageEditor222(host.createDiv(),seed,()=>seed,()=>[])
 const info={format,fields,notes:hidden,persist:()=>stats.submit++}
 sources983(app,host,info,q,()=>{})
 window.check993=()=>{
  const m={...seed}
  fields.language.save222(m)
  return {...stats,leak:[hidden,secret].some(s=>document.body.innerText.includes(s)),
   original:m.originalLanguage||'',values:Object.fromEntries(Object.keys(start).map(k=>[k,fields[k].value]))}
 }
})()
`
const program=harness+'\n'+transport+'\n;(()=>{\n'+source+'\n'+mount+'\n})();'
async function check(browser,format,mode){
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:810}})
 const faults=[]
 p.setDefaultTimeout(4200)
 p.on('pageerror',err=>faults.push(err.message))
 await p.route('**/*',r=>{faults.push('Rede externa');return r.abort()})
 try{
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await p.addStyleTag({content:css})
  await p.evaluate(({program,scenario})=>new Function('icons','touch','scenario',program)({},true,scenario),{program,scenario:{format,mode}})
  const inspect=()=>p.evaluate(()=>window.check993())
  const before=await inspect()
  assert.equal(before.calls,0)
  const service=format==='Filme'?'TMDB':'AniList'
  await p.getByRole('button',{name:'Consultar '+service,exact:true}).click()
  const dialog=p.locator('.sources983'),term=dialog.locator('input[type=search]'),go=dialog.locator('.query983')
  assert.equal(await term.inputValue(),before.values.title)
  assert.equal((await inspect()).calls,0)
  await go.click()
  if(mode==='atraso'){
   await p.waitForFunction(()=>window.gotRequest&&typeof window.finishRequest==='function')
   await term.fill('Outro Título')
   await p.evaluate(()=>window.finishRequest())
   await p.waitForTimeout(180)
  }else await p.waitForFunction(()=>document.querySelector('.sources983 .query983')?.disabled===false)
  const rows=dialog.locator('button.pick983'), state=await inspect()
  assert.deepEqual(state.values,before.values)
  assert.equal(state.submit,0)
  assert.equal(state.calls,format==='Filme'?2:1)
  if(mode==='falha'||mode==='atraso'){
   assert.equal(await rows.count(),0)
   if(mode==='falha')assert.match(await dialog.locator('[role=status]').first().innerText(),/indisponível|erro|tente novamente/i)
  }else{
   assert.equal(await rows.count(),1)
   assert.doesNotMatch(await rows.innerText(),/Assistente Proibido/)
   await rows.first().click()
   const options=p.locator('.modal .echo-check')
   const apply=p.getByRole('button',{name:'Aplicar Seleção'})
   await apply.waitFor()
   assert.equal(await options.locator('input:checked').count(),0)
   if(format==='Mangá')assert.doesNotMatch((await options.allTextContents()).join(' '),/2012|Lançamento|Editora Teste|ISBN/i)
   const select=options.filter({hasText:format==='Filme'?'Idioma Original · Francês':'Autoria Lunar'})
   assert.equal(await select.count(),1)
   await select.click()
   if(format==='Anime')await options.filter({hasText:'2012'}).click()
   assert.deepEqual((await inspect()).values,before.values)
   await apply.click()
   await p.waitForFunction(()=>window.check993().submit===1)
   const after=await inspect()
   assert.equal(after.original,format==='Filme'?'fr':'')
   const expected={...before.values}
   if(format!=='Filme')expected.author='Autoria Lunar'
   if(format==='Anime')expected.release='16/02/2012'
   assert.deepEqual(after.values,expected)
  }
  const result=await inspect()
  assert.equal(result.privateData+result.invalid+Number(result.leak),0)
  assert.deepEqual(faults,[])
 }finally{await p.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const [format,mode] of [['Anime','normal'],['Mangá','normal'],['Mangá','edicao'],['Anime','atraso'],['Mangá','falha'],['Filme','normal']]){
   try{await check(browser,format,mode)}catch(e){console.error(format,mode);throw e}
  }
 }finally{await browser.close()}
 console.log('AniList e TMDB · edição, seleção explícita, busca substituída, falha e idioma original')
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-993-books.cjs core/main.js core/phantasmagoria.css
// Transporte, credenciais, cofre, livros e imagem de crédito inteiramente simulados.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const read=p=>fs.readFileSync(p,'utf8')
const source=read(process.argv[2]||path.join(__dirname,'../core/main.js'))
const css=read(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'))
const fixture=read(path.join(__dirname,'testar-800-interface.cjs'))
const harness=Function(fixture.slice(fixture.indexOf('const harness=String.raw'),fixture.indexOf('const launch=String.raw'))+'\nreturn harness')()
const key='TESTE-NAO-USAR-BOOKS-993-FICTICIO'
const isbn='9781632367631',other='9780140328721'
const transport=String.raw`
const privateData='CAMPO_PRIVADO_LIVROS_993'
const stats={validations:0,queries:0,invalid:0,exposed:0,saves:0}
const mode=window.booksMode={kind:'ok'}
const reply=(status,json)=>({status,json,text:JSON.stringify(json),headers:{}})
const edition=(id,code,title)=>({id,volumeInfo:{
 title,authors:['Autoria Lunar'],publisher:'Casa Lunar',publishedDate:'2021-03-06',
 pageCount:235,language:'pt-BR',industryIdentifiers:[{type:'ISBN_13',identifier:code}]
}})
obs.requestUrl=async opts=>{
 const u=new URL(opts.url),raw=JSON.stringify(opts),header=opts.headers?.['X-Goog-Api-Key']
 if(raw.includes(privateData))stats.exposed++
 if(u.hostname!=='www.googleapis.com'){
  if(raw.includes(key))stats.exposed++
  return reply(200,{items:[],docs:[],totalItems:0})
 }
 if(header!==key||opts.method!=='GET'||u.origin!=='https://www.googleapis.com'||
  u.pathname!=='/books/v1/volumes'||u.searchParams.has('key')||u.searchParams.has('access_token'))stats.invalid++
 if(JSON.stringify({...opts,headers:{...opts.headers,'X-Goog-Api-Key':null}}).includes(key))stats.exposed++
 const term=u.searchParams.get('q')
 if(u.searchParams.get('maxResults')==='1'){
  stats.validations++
  if(!term.startsWith('isbn:'))stats.invalid++
  return reply(200,{totalItems:1})
 }
 if(!['Lua','isbn:'+isbn].includes(term))stats.invalid++
 stats.queries++
 if(mode.kind==='quota')return reply(429,{error:{message:privateData+key}})
 const items=[edition('wrong-993',other,'Edição incompatível')]
 if(mode.kind!=='mismatch')items.push(edition('book-993',isbn,'Lua'))
 return reply(200,{totalItems:items.length,items})
}
`
const mount=String.raw`
;(()=>{
 const secrets=new Map()
 const app={vault:{getName:()=>'Simulação',configDir:'.obsidian'},workspace:{},settings:{},
  secretStorage:{getSecret:k=>secrets.get(k)||'',setSecret:(k,v)=>secrets.set(k,v)}}
 const initial={title:'Lua',format:'Livro',author:'',publisher:'',release:'',total:'',isbn}
 const fields={}
 for(const [k,value] of Object.entries(initial)){
  fields[k]=document.createElement('input')
  fields[k].value=value
 }
 const seed={...initial,type:'work',originalLanguage:'ja'}
 fields.language=languageEditor222(document.body.createDiv(),seed,()=>seed,()=>[])
 const info={fields,format:'Livro',notes:privateData,persist(){stats.saves++}}
 window.openBook993=()=>booksPanel993(app,info,fields.isbn.value)
 window.closeBook993=()=>opened.at(-1).close()
 window.swapBook993=()=>{fields.isbn.value=other}
 window.statusBook993=()=>{
  const values=Object.fromEntries(Object.keys(initial).map(k=>[k,fields[k].value]))
  const row={...seed};fields.language.save222(row)
  const rendered=document.body.innerText+document.body.innerHTML+JSON.stringify([app.settings,values,row])
  return {...stats,stored:readAccess986(app,'Google Books')?.token===key,secretCount:secrets.size,
   values,language:row.language,original:row.originalLanguage,
   leak:[key,privateData].some(value=>rendered.includes(value))}
 }
 apiSettings986(app)
})()
`
const program=harness+'\n'+transport+'\n;(()=>{\n'+source+'\n'+mount+'\n})();'
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:814}})
  p.setDefaultTimeout(6500)
  const errors=[]
  let credits=0
  p.on('pageerror',()=>errors.push('Erro de página'))
  p.on('console',msg=>{if(msg.text().includes(key))errors.push('Chave no console')})
  await p.route('**/*',async route=>{
   const req=route.request()
   if(req.url()==='https://books.google.com/googlebooks/images/poweredby.png'&&
      req.resourceType()==='image'&&!JSON.stringify(req.headers()).includes(key)){
    credits++
    return route.fulfill({status:200,contentType:'image/svg+xml',
     body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="15"/>'})
   }
   errors.push('Rede externa inesperada')
   return route.abort()
  })
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await p.addStyleTag({content:css})
  await p.evaluate(({program,key,isbn,other})=>new Function('icons','touch','key','isbn','other',program)({},true,key,isbn,other),{program,key,isbn,other})
  const status=()=>p.evaluate(()=>window.statusBook993())
  const clean=async()=>{
   const snap=await status()
   assert.equal(snap.exposed+snap.invalid+Number(snap.leak),0)
   assert.deepEqual(errors,[])
   return snap
  }
  const btn=(host,name)=>host.getByRole('button',{name,exact:true})
  const row=p.locator('.providers986>div').filter({hasText:'Google Books'})
  const panel=p.locator('.books993'),input=panel.locator('input[type=search]'),message=panel.locator('[role=status]')
  const close=()=>p.evaluate(()=>window.closeBook993())
  const ask=async()=>{
   await btn(panel,'Consultar').click()
   await p.waitForFunction(()=>document.querySelector('.books993 button')?.disabled===false)
  }
  const before=await clean()
  assert.equal(before.validations+before.queries,0)
  assert.equal(await p.locator('img[alt="Powered by Google"]').count(),0)
  await btn(row,'Configurar').click()
  const entry=p.locator('.setup986 input[name="token983"]')
  assert.equal(await entry.getAttribute('type'),'password')
  await entry.fill(key)
  await p.locator('.setup986 .save986').click()
  await btn(row,'Consultar').waitFor()
  const after=await clean()
  assert.equal(after.validations,1)
  assert.equal(after.queries,0)
  assert(after.stored&&after.secretCount===1)
  await btn(row,'Consultar').click()
  await input.fill('Lua')
  assert.equal((await clean()).queries,0)
  await ask()
  assert.equal((await clean()).queries,1)
  assert.equal(await panel.locator('.edition993').count(),2)
  assert.equal(await panel.locator('.edition993 button').count(),0)
  assert.equal(await panel.locator('a').last().getAttribute('href'),'https://books.google.com/books?id=book-993')
  await p.waitForFunction(()=>document.querySelector('.books993 img')?.naturalWidth>0)
  assert(credits>0)
  await close()
  assert.equal(await p.locator('img[alt="Powered by Google"]').count(),0)
  await close()
  await p.evaluate(()=>window.openBook993())
  await input.fill(other)
  await ask()
  assert.match(await message.innerText(),/ISBN difere/i)
  assert.equal((await clean()).queries,1)
  await input.fill(isbn)
  await p.evaluate(()=>window.booksMode.kind='mismatch')
  await ask()
  assert.match(await message.innerText(),/Nenhuma edição/)
  assert.equal(await panel.locator('.edition993').count(),0)
  await p.evaluate(()=>window.booksMode.kind='ok')
  await ask()
  assert.equal(await panel.locator('.edition993').count(),1)
  assert.doesNotMatch(await panel.innerText(),/incompatível/)
  await btn(panel,'Escolher Campos').click()
  const choices=panel.locator('label.bookField993')
  assert.equal(await choices.locator('input:checked').count(),0)
  for(const text of ['Editora','Páginas','Lançamento','Idioma da Edição'])await choices.filter({hasText:text}).click()
  assert.deepEqual((await clean()).values,before.values)
  await btn(panel,'Aplicar Seleção').click()
  const done=await clean()
  assert.deepEqual(done.values,{...before.values,publisher:'Casa Lunar',total:'235',release:'06/03/2021'})
  assert.equal(done.saves,1)
  assert.equal(done.language,'pt')
  assert.equal(done.original,'ja')
  await p.evaluate(()=>window.openBook993())
  await ask()
  await btn(panel,'Escolher Campos').click()
  await choices.filter({hasText:'Autoria'}).click()
  await p.evaluate(()=>window.swapBook993())
  await btn(panel,'Aplicar Seleção').click()
  assert.equal((await clean()).saves,1)
  assert.equal((await clean()).values.author,'')
  await close()
  await p.evaluate(()=>{window.booksMode.kind='quota';window.openBook993()})
  await input.fill('Lua')
  await ask()
  assert.match(await message.innerText(),/Cota do Google Books atingida/)
  assert.equal(await panel.locator('.edition993').count(),0)
  assert.equal((await clean()).saves,1)
  console.log('Google Books · acesso, consulta, atribuição localizada, seleção, idioma, ISBN, privacidade e cota')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(String(e.stack).replaceAll(key,'[acesso]'));process.exitCode=1})

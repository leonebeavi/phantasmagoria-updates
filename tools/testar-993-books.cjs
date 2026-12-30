'use strict'
// node tools/testar-993-books.cjs core/main.js core/phantasmagoria.css
// Transporte, credenciais, cofre, livros e consultas inteiramente simulados.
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
const stats={terms:[],validations:0,queries:0,invalid:0,exposed:0,saves:0}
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
 stats.queries++;stats.terms.push(term)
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
 window.openBook993=()=>metadata121(app,info)
 window.closeBook993=()=>opened.at(-1).close()
 window.swapBook993=id=>{fields.isbn.value=id}
// Laços de busca em sites de terceiros não fazem parte deste cenário.
lookupBR=async()=>1
isbnLibrary220=async()=>[]
catalog=async()=>[]
checkPages220=async()=>[]
catalogApp993=app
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
  const p=await browser.newPage({hasTouch:true,viewport:{width:320,height:800}})
  p.setDefaultTimeout(6500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.replaceAll(key,'[acesso]')))
  p.on('console',msg=>{if(msg.text().includes(key))errors.push('Chave no console')})
  await p.route('**/*',route=>{errors.push('Rede externa inesperada');return route.abort()})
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
  const panel=p.locator('.meta121'),input=panel.locator('input[placeholder="Título ou ISBN"]')
  const choices=p.locator('.echo-box .echo-check'),apply=btn(p.locator('.echo-box'),'Aplicar Seleção')
  const close=()=>p.evaluate(()=>window.closeBook993())
  const open=(kind='ok',id=isbn)=>p.evaluate(({id,kind})=>{
   window.swapBook993(id)
   window.booksMode.kind=kind
   window.openBook993()
  },{id,kind})
  const result=panel.locator('button[data-rank]')
  const none=()=>p.waitForFunction(()=>/Nenhuma edição|indisponíveis|Limite temporário|não conferem/.test(document.querySelector('.meta121')?.innerText||''))
  const before=await clean()
  assert.equal(before.validations+before.queries,0)
  assert.equal(await btn(row,'Consultar').count(),0)
  await open()
  await none()
  assert.equal((await clean()).queries,0)
  await close()
  await btn(row,'Configurar').click()
  const entry=p.locator('.setup986 input[name="token983"]')
  assert.equal(await entry.getAttribute('type'),'password')
  assert.equal(await p.locator('.setup986 details.credits9813:not([open])').count(),1)
  await entry.fill(key)
  await p.locator('.setup986 .save986').click()
  await btn(row,'Alterar').waitFor()
  const after=await clean()
  assert.equal(after.validations,1)
  assert.equal(after.queries,0)
  assert(after.stored&&after.secretCount===1)
  assert.equal(await btn(row,'Consultar').count(),0)
  await close()
  // Sem ISBN, Completar Dados busca dinamicamente pelo título sem escolher uma fonte.
  await open('ok','')
  await result.first().waitFor()
  assert.deepEqual((await clean()).terms,['Lua'])
  assert.equal(await panel.locator('a,img').count(),0)
  assert.doesNotMatch(await panel.innerText(),/Google Books|Powered by Google/)
  assert(await input.evaluate(el=>{
   const box=el.getBoundingClientRect()
   return box.width>25&&box.left>=0&&box.right<=window.innerWidth+1
  }))
  await close()
  await open('mismatch')
  await none()
  assert.equal(await result.count(),0)
  assert.equal((await clean()).queries,2)
  // Uma consulta editada não deve associar o ISBN de outro livro.
  await input.fill(other)
  await input.press('Enter')
  await none()
  assert.equal(await result.count(),0)
  assert.equal((await clean()).queries,2)
  await close()
  await open()
  await result.waitFor()
  assert.equal((await clean()).queries,3)
  assert.equal(await result.count(),1)
  assert.doesNotMatch(await panel.innerText(),/incompatível/)
  await result.click()
  await apply.waitFor()
  const autor=choices.filter({hasText:'Autoria Lunar'}).locator('input')
  await autor.setChecked(false)
  for(const text of ['Editora','Páginas','Lançamento','Idioma'])await choices.filter({hasText:text}).locator('input').setChecked(true)
  assert.deepEqual((await clean()).values,before.values)
  await apply.click()
  const done=await clean()
  assert.deepEqual(done.values,{...before.values,publisher:'Casa Lunar',total:'235',release:'06/03/2021'})
  assert.equal(done.saves,1)
  assert.equal(done.language,'pt')
  assert.equal(done.original,'ja')
  await open()
  await result.click()
  await autor.setChecked(true)
  await p.evaluate(id=>window.swapBook993(id),other)
  await apply.click()
  assert.equal((await clean()).saves,1)
  assert.equal((await clean()).values.author,'')
  await close();await close()
  await open('quota')
  await none()
  assert.match(await panel.innerText(),/Limite temporário/)
  assert.equal(await result.count(),0)
  const end=await clean()
  assert.equal(end.saves,1)
  assert.deepEqual(end.terms,['Lua',...Array(4).fill('isbn:'+isbn)])
  console.log('Google Books · acesso, consulta integrada, seleção, idioma, ISBN, privacidade e cota')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(String(e.stack).replaceAll(key,'[acesso]'));process.exitCode=1})

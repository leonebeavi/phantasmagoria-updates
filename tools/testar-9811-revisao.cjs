'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-9810-preencher.cjs'),'utf8')
const harness=Function('require','__dirname',base.slice(0,base.lastIndexOf(';(async()=>'))+'\nreturn {source,html,icons,css}')(require,__dirname)
const {html,icons,css}=harness
const mock=`
add('movie','work','Parasita',{format:'Filme',creator:'Bong Joon-ho',release:'2019'})
add('book','work','Gleipnir Vol. 1',{format:'Mangá',volume:1,creator:'Sun Takeda',publisher:'Kodansha',language:'en',release:'2019'})
add('min','work','Miniatura (MPN: PKW-1234)',{format:'Figures',creator:'Fabricante',releaseStatus:'announced',release:'2090'})
add('set','work','Orquídea',{format:'LEGO',creator:'LEGO',releaseStatus:'announced',release:'2090',shopLinks639:['https://www.lego.com/pt-br/product/orchid-10311']})
`
const source=harness.source.replace(/add\('paper','work','Gleipnir Vol\. 1'[\s\S]*?wikiFields988=async/,mock+'\nwikiFields988=async')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:320,height:800}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.abort())
  await p.setContent(html)
  await p.addStyleTag({content:css})
  await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  await p.evaluate(()=>fixture.prepare())
  const diag=p.locator('.diag230'),checks=diag.locator('.diag-alert:visible')
  const state=()=>p.evaluate(()=>fixture.state())
  const initial=await state(),values=['9781632367631','tt6751668','10311','PKW-1234']
  assert(!await diag.locator('.fill9810').isVisible())
  for(const value of values){
   const row=checks.filter({hasText:value}).filter({hasText:'Falta preencher'})
   await row.locator('input[type=checkbox]').first().tap()
  }
  const go=async()=>{
   await diag.getByRole('button',{name:/^Resolver (Seleção|Tudo)/}).first().tap()
   const prompt=p.locator('.modal').filter({hasText:'Confira os identificadores'})
   const preview=await prompt.innerText()
   for(const value of values)assert(preview.includes(value))
   assert(!preview.includes('https://'))
   return prompt
  }
  await (await go()).getByRole('button',{name:'Voltar'}).tap()
  assert.deepEqual(await state(),initial)
  await (await go()).getByRole('button',{name:'Confirmar'}).tap()
  await p.waitForFunction(()=>fixture.writes9810.length===4)
  await p.waitForFunction(()=>!document.querySelector('.diag230 .diag-alert[aria-busy=true]'))
  const applied=Object.values(await state())
  assert.deepEqual(applied.flatMap(m=>[m.isbn,m.imdb22,m.productCode].filter(Boolean)).sort(),values.sort())
  for(const m of applied.filter(m=>m.productCode))assert.equal(m.releaseStatus,'announced')
  await p.evaluate(()=>fixture.undo())
  assert.deepEqual(await state(),initial)
  assert.deepEqual(errors,[])
  console.log('PASS · Identificadores em tela estreita, prévia, seleção, cancelamento, anúncios e reversão')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

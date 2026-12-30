'use strict'
// Verificação local por toque em janelas simuladas, sem acesso a dados reais.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
function harness(name){
 const file=fs.readFileSync(path.join(__dirname,'testar-'+name+'.cjs'),'utf8')
 const data=Function('require','__dirname',file.slice(0,file.indexOf(';(async()=>'))+'\nreturn {program,icons,css}')(require,__dirname)
 data.html=file.match(/await p\.setContent\('([^']+)'/)[1]
 const marker=name==='811-editor'?'window.fixture.edit(0)':'Object.assign(window.fixture,{inspect:'
 assert(data.program.includes(marker))
 data.program=data.program.replace(marker,'window.summary9818=()=>sessionSummary9818(d.app);'+marker)
 return data
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const [width,height] of [[810,1080],[1080,810],[320,780]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(6000)
  const errors=[],requests=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{requests.push(r.request().url());r.abort()})
  const {program,icons,css,html}=harness('822-diagnostico')
  const probe=program.replace("Boolean(VERSION140)&&themeNames30.length>=18","!window.failTheme9814&&Boolean(VERSION140)&&themeNames30.length>=18")
  assert(probe!==program)
  await p.setContent(html)
  await p.addStyleTag({content:css})
  await p.evaluate(({program,icons})=>new Function('icons','touch',program)(icons,true),{program:probe,icons})
  await p.evaluate(()=>fixture.inspect())
  const kind='Diagnóstico · '+(width>height?'Paisagem':'Retrato')
  await p.waitForFunction(label=>summary9818().includes(label),kind)
  const measured=await p.evaluate(()=>summary9818())
  assert.match(measured,/Primeira \d+ ms/)
  assert.doesNotMatch(measured,/Reabertura|Edição Especial|Obras\/|\.md/i)
  const diag=p.locator('.diag230').last()
  const trigger=diag.locator('.diag-top230 button.test618:not(.bot822)')
  const results=diag.locator('.tests618')
  for(let i=0;i<2;i++){
   await trigger.tap()
   const score=results.locator('.score9814')
   await score.first().waitFor({state:'visible'})
   assert.equal(await score.count(),1)
   const text=await results.innerText()
   assert.match(text,/5\s*\/\s*5/)
   assert.match(text,/Verificações/i)
   assert.doesNotMatch(text,/Testar|Fontes|Fechar Teste|Copiar Resultado|Buscar no Teste|Abertura Nesta Sessão|Luz 12|Paisagem|Retrato|Hollow Knight/i)
   assert.equal(await results.locator('button,input,select,a,img,textarea,details,.fail618').count(),0)
   assert(await results.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height<48))
  }
  await p.evaluate(()=>{window.failTheme9814=true})
  await trigger.tap()
  assert.match(await results.innerText(),/4\s*\/\s*5/)
  assert.deepEqual(await results.locator(':scope > .fail618').allTextContents(),['Versão e Temas'])
  await p.evaluate(()=>{window.failTheme9814=false})
  await trigger.tap()
  assert.equal(await results.locator(':scope > .fail618').count(),0)
  await diag.locator('.diag-top230 button').filter({hasText:'Reverificar'}).tap()
  await trigger.waitFor()
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.equal(await p.evaluate(()=>summary9818()),measured,'Reverificar não conta como reabertura')
  assert.deepEqual(requests,[])
  assert.deepEqual(errors,[])
  await p.close()
  console.log('PASS '+width+' · Diagnóstico em uma linha, sem controles nem rede, medição sem recontar atualização')
 }
 const {program,icons,css,html}=harness('811-editor')
 const p=await browser.newPage({viewport:{width:810,height:1080},hasTouch:true})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.abort())
 await p.setContent(html)
 await p.addStyleTag({content:css})
 await p.evaluate(({program,icons})=>new Function('icons','touch',program)(icons,true),{program,icons})
 const tabs=p.locator('.modal .switch520')
 for(let i=0;i<2;i++){
  if(i)await p.evaluate(()=>fixture.edit(0))
  await tabs.waitFor({state:'visible'})
  assert.equal(await p.locator('.modal').count(),1)
  assert.deepEqual(await tabs.locator('button').allTextContents(),['Ficha','Ações da Obra'])
  await p.waitForFunction(n=>summary9818().includes(n?'Reabertura':'Editor · Retrato'),i)
 }
 const measured=await p.evaluate(()=>summary9818())
 assert.match(measured,/Editor · Retrato · Primeira \d+ ms · Reabertura \d+ ms/)
 assert.doesNotMatch(measured,/Título|Obras\/|\.md/i)
 await p.evaluate(()=>{fixture.edit(0);fixture.opened.at(-1).close()})
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 assert.equal(await p.evaluate(()=>summary9818()),measured,'Janela fechada antes do primeiro quadro')
 await p.evaluate(()=>{
  fixture.edit(0)
  const previous=Object.getOwnPropertyDescriptor(window,'innerWidth')
  try{
   Object.defineProperty(window,'innerWidth',{value:innerHeight+80,configurable:true})
   window.dispatchEvent(new Event('resize'))
  }finally{
   if(previous)Object.defineProperty(window,'innerWidth',previous)
   else delete window.innerWidth
  }
  window.dispatchEvent(new Event('resize'))
 })
 await tabs.waitFor({state:'visible'})
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 assert.equal(await p.evaluate(()=>summary9818()),measured,'Giro e retorno durante a montagem devem descartar a abertura')
 assert.deepEqual(errors,[])
 console.log('PASS · Editor abre e reabre sem duplicar a janela e descarta aberturas interrompidas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

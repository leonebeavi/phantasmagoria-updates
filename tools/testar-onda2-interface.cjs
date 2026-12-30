'use strict'
// node tools/testar-onda2-interface.cjs core/main.js core/phantasmagoria.css
// Reutiliza o vault sintético da suíte do Diagnóstico, sem rede ou acervo real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
const source=program.replace('Object.assign(window.fixture,{inspect:', 'Object.assign(window.fixture,{core:d,inspect:')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:768,height:960}})
  page.setDefaultTimeout(4000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await page.addStyleTag({content:css+'\n.diag230{height:300px!important;overflow:auto!important;}'})
  await page.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  await page.evaluate(async()=>{
   fixture.reads=0
   fixture.core.app.vault.readBinary=async()=>{fixture.reads++;throw Error('Leitura inesperada')}
   fixture.core.app.metadataCache.unresolvedLinks={'Sistema/X.md':{teste:1},'Obras/Teste.md':{referencia:1}}
   fixture.core.job830={complete:true,orphans:['Teste.png'],dupes:[['A.png','B.png'],['C.png','D.png']]}
   await fixture.inspect()
  })
  const diag=page.locator('.diag230'),health=diag.locator('.health981')
  await health.locator('summary').click()
  assert.match(await health.textContent(),/1 ficha com links sem destino.*1 sem vínculo.*2 duplicatas/)
  assert.equal(await page.evaluate(()=>fixture.reads),0)
  const check=diag.locator('.diag-alert:visible input[type=checkbox]').first()
  const query=diag.locator('.tools200 input').first()
  await check.check()
  await query.fill('InexistenteZZZ')
  assert.equal(await diag.locator('.diag-alert:visible').count(),0)
  await query.fill('')
  assert.equal(await check.isChecked(),true)
  await diag.evaluate(el=>{
   const btn=[...el.querySelectorAll('.diag-top230 button')].find(b=>b.textContent.includes('Reverificar'))
   btn.focus()
   el.scrollTop=150
   btn.click()
  })
  await diag.locator('.diag-alert:visible input:checked').first().waitFor()
  assert.equal(await health.evaluate(e=>e.open),true)
  assert.equal(await diag.evaluate(el=>el.scrollTop),150)
  assert.match(await page.evaluate(()=>document.activeElement.textContent),/Reverificar/)
  for(const width of [768,390,320]){
   await page.setViewportSize({width,height:960})
   const sizes=await diag.locator('.diag-top230 button:visible,.dates542 button:visible,.health981 button:visible').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height))
   assert(sizes.length>=5&&sizes.every(h=>h>=44),'Alturas '+width+': '+sizes.join('/'))
  }
  assert.deepEqual(errors,[])
  console.log('Onda 2 · Diagnóstico mantém foco, rolagem, seleção, seções e toque. Sem leitura de imagens.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

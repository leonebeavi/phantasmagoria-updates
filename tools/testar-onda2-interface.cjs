'use strict'
// node tools/testar-onda2-interface.cjs core/main.js core/phantasmagoria.css
// Reutiliza o vault sintético da suíte do Diagnóstico, sem rede ou acervo real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
const source=program.replace('Object.assign(window.fixture,{inspect:', `Object.assign(window.fixture,{
 core:d,
 populate(){for(let i=0;i<180;i++)add('stress'+i,'work','Teste de toque em tela pequena · volume '+i,{...defaults})},
 inspect:`)
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROME||undefined,args:['--no-sandbox']}:{})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:768,height:960}})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await page.addStyleTag({content:css+'\n.diag230{height:calc(100dvh - 78px)!important;overflow:auto!important;}'})
  await page.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  await page.evaluate(async()=>{
   const v=visualViewport,callbacks={resize:new Set(),scroll:new Set()}
   const add=v.addEventListener,remove=v.removeEventListener
   v.addEventListener=function(type,fn,...opts){
    callbacks[type]?.add(fn)
    return add.call(this,type,fn,...opts)
   }
   v.removeEventListener=function(type,fn,...opts){
    callbacks[type]?.delete(fn)
    return remove.call(this,type,fn,...opts)
   }
   fixture.viewportCounts=()=>[callbacks.resize.size,callbacks.scroll.size]
   fixture.populate()
   fixture.reads=0
   fixture.core.app.vault.readBinary=async()=>{fixture.reads++;throw Error('Leitura inesperada')}
   fixture.core.app.metadataCache.unresolvedLinks={'Sistema/X.md':{teste:1},'Obras/Teste.md':{referencia:1}}
   fixture.core.job830={complete:true,orphans:['Teste.png'],dupes:[['A.png','B.png'],['C.png','D.png']]}
   await fixture.inspect()
  })
  const diag=page.locator('.diag230')
  assert(await diag.locator('.diag-alert').count()>=180)
  assert.equal(await diag.locator('details,summary,.health981').count(),0)
  assert.doesNotMatch(await diag.innerText(),/Identificadores locais|Vínculos Locais|Verificar Links|Otimizar Armazenamento|Links e imagens/)
  assert.equal(await page.evaluate(()=>fixture.reads),0)
  const check=diag.locator('.diag-alert:visible input[type=checkbox]').first()
  const query=diag.locator('.tools200 input').first()
  await diag.locator('.diag-alert:visible .pick982').first().tap({position:{x:4,y:4}})
  assert.equal(await check.isChecked(),true)
  await query.tap()
  await query.fill('Teste de toque')
  await query.evaluate(el=>el.setSelectionRange(1,3))
  // O teclado pode deslocar apenas a área visual, sem resize da página.
  await page.setViewportSize({width:1024,height:768})
  const shifted=await query.evaluate(async el=>{
   const v=visualViewport,root=el.closest('.diag230')
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   root.scrollTop=0
   const height=el.getBoundingClientRect().bottom-28
   try{
    Object.defineProperties(v,{height:{value:height,configurable:true},offsetTop:{value:36,configurable:true}})
    v.dispatchEvent(new Event('resize'))
    const initial=root.scrollTop
    Object.defineProperty(v,'offsetTop',{value:0})
    v.dispatchEvent(new Event('scroll'))
    const moved=root.scrollTop
    v.dispatchEvent(new Event('scroll'))
    const stable=root.scrollTop
    const r=el.getBoundingClientRect()
    Object.defineProperty(v,'offsetTop',{value:r.top+12})
    v.dispatchEvent(new Event('scroll'))
    const restored=el.getBoundingClientRect().top>=v.offsetTop-1
    return [initial,moved,stable,r.top>=0&&r.bottom<=height+1,restored,
     document.activeElement===el,el.selectionStart,el.selectionEnd]
   }finally{delete v.height;delete v.offsetTop}
  })
  assert.deepEqual(shifted,[0,28,28,true,true,true,1,3])
  // Reduz a área útil como ao abrir o teclado. Não aciona o teclado nativo.
  for(const [width,height] of [[768,1024],[768,524],[1024,768],[1024,270],[390,580],[320,300],[768,960]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(()=>{
    const el=document.querySelector('.diag230 .tools200 input'),rect=el.getBoundingClientRect(),box=el.closest('.diag230').getBoundingClientRect()
    return rect.bottom<=Math.min(innerHeight,box.bottom)+1&&rect.top>=Math.max(0,box.top)-1
   })
   assert.deepEqual(await query.evaluate(el=>[document.activeElement===el,el.selectionStart,el.selectionEnd]),[true,1,3])
   assert(await diag.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Estouro horizontal em '+width)
   const targets=diag.locator('.tools200 input,.tools200 select,.diag-alert:not([hidden]) .pick982,.diag-alert:not([hidden]) button')
   const sizes=await targets.evaluateAll(nodes=>nodes.filter(n=>n.offsetWidth).map(n=>[n.offsetWidth,n.offsetHeight]))
   assert(sizes.length>=180&&sizes.every(([w,h])=>w>=44&&h>=44),'Alvo de toque em '+width)
  }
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
  assert.equal(await diag.locator('details,summary,.health981').count(),0)
  assert.equal(await diag.evaluate(el=>el.scrollTop),150)
  assert.equal(await diag.evaluate(el=>{
   visualViewport.dispatchEvent(new Event('scroll'))
   return el.scrollTop
  }),150,'O scroll normal deve continuar livre fora dos filtros')
  assert(await page.evaluate(()=>document.activeElement.matches('.diag-top230 button')&&document.activeElement.textContent.includes('Reverificar')))
  for(const width of [768,390,320]){
   await page.setViewportSize({width,height:960})
   const sizes=await diag.locator('.diag-top230 button:visible,.dates542 button:visible').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height))
   assert(sizes.length>=5&&sizes.every(h=>h>=44),'Alturas '+width+': '+sizes.join('/'))
  }
  assert.deepEqual(await page.evaluate(()=>fixture.viewportCounts()),[1,1])
  await page.evaluate(()=>fixture.opened.at(-1).close())
  assert.deepEqual(await page.evaluate(()=>fixture.viewportCounts()),[0,0])
  assert.deepEqual(errors,[])
  assert.equal(await page.evaluate(()=>fixture.reads),0)
  console.log('Onda 2 · '+engine.name()+' · Diagnóstico mantém foco, rolagem, seleção e toque sob carga e redimensionamento. Sem leitura de imagens.')
 }finally{await browser.close()}
}
;(async()=>{
 await run(chromium)
 if(fs.existsSync(webkit.executablePath()))await run(webkit)
 else console.log('WebKit do Playwright ausente. Execução adicional ignorada.')
})().catch(e=>{console.error(e);process.exitCode=1})

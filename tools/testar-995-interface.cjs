'use strict'
// node tools/testar-995-interface.cjs core/main.js core/phantasmagoria.css
// Diagnóstico real. Dois resultados controlados em memória, sem rede ou edição de fichas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-987-interface.cjs'),'utf8')
const {source,icons,css}=Function('require','__dirname',
 setup.slice(0,setup.lastIndexOf(';(async()=>'))+'\nreturn {source,icons,css}')(require,__dirname)
const marker='Object.assign(window.fixture,{inspect:'
const fixture=String.raw`
catalogApp993=fixtureApp
nativeRows994=async(_app,q)=>[{name:q.title,names:[q.title],source:'AniList',mal994:235,
 meta:{title:q.title,author:'Sora Autoria',release:'2020'}}]
const originalLookup995=lookup987,calls995=[],pending995=[]
lookup987=async(job,active)=>{
 const found=await originalLookup995(job,active)
 calls995.push(job.kind)
 await new Promise(resolve=>pending995.push(resolve))
 return found
}
let checks995=0
window.test995={
 block:()=>{
  checks995=0
  Object.defineProperty(d,'lock150',{configurable:true,get(){checks995++;return true}})
 },
 checks:()=>checks995,unblock:()=>delete d.lock150,
 session:()=>!!d.session995,
 deferMetadata:()=>{
  const q=queueRead987(d),id=Object.keys(q.jobs).find(k=>q.jobs[k].kind==='metadata')
  if(!id)throw Error('Falta uma consulta de metadados no cenário')
  q.jobs[id]={kind:'metadata',state:'retry',tries:1,due:Date.now()+3600000}
  queueWrite987(d,q)
 },
 calls:calls995,release:()=>pending995.shift()(),busy:()=>!!d.running987,empty:()=>!store987.size,
 entries:()=>Object.values(queueRead987(d).jobs).map(x=>[x.kind,x.state])
}
`
assert(source.includes(marker)&&source.includes('startDiagnostic995=()=>{}'))
const program=source.replace('startDiagnostic995=()=>{}','docs.clear()')
 .replace(/^add\('tv987'.+$/m,"add('anime995','work','Neblina Inventada',{format:'Anime',release:'2020',creator:'Sora Autoria'})")
 .replace(marker,fixture+'\n'+marker)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:840}})
  const errors=[]
  page.setDefaultTimeout(6500)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.abort())
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await page.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
  await page.evaluate(({program,icons})=>new Function('icons','touch',program)(icons,true),{program,icons})
  const diag=page.locator('.diag230')
  const bar=diag.locator('.diag-progress995 progress')
  const open=async(block=false)=>{
   const instant=await page.evaluate(async block=>{
    const ready=fixture.inspect()
    // Medir antes da primeira espera, sem dar tempo de a fila responder.
    const meter=document.querySelector('.diag230 .diag-progress995 progress')
    const rect=meter?.getBoundingClientRect()
    const shown=!!rect&&rect.width>0&&rect.height>0&&getComputedStyle(meter).visibility==='visible'
    await ready
    if(block)test995.block()
    return shown
   },block)
   assert(instant,'A barra precisa aparecer já na abertura do Diagnóstico')
   const layout=await diag.evaluate(root=>{
    const meter=root.querySelector('.diag-progress995').getBoundingClientRect()
    const sections=[root.querySelector('.diag-top230'),...root.querySelectorAll('.dates542')]
    return sections.every(el=>el&&el.getBoundingClientRect().top>=meter.bottom)
   })
   assert(layout,'A barra deve ficar acima da contagem de fichas e das linhas de datas')
  }
  const complete=async()=>{
   await page.waitForFunction(()=>!test995.session())
   assert.equal(await bar.evaluate(e=>e.position),1)
   assert(await bar.isVisible(),'A barra concluída precisa permanecer visível')
   assert.doesNotMatch(await diag.locator('.diag-progress995').innerText(),/pausado/i)
  }
  const close=()=>page.evaluate(()=>fixture.opened.at(-1).close())
  // Simula perda de foco e minimização sem suspender o processo Chromium.
  const background=hidden=>page.evaluate(hidden=>{
   for(const [key,value] of Object.entries({hidden,visibilityState:hidden?'hidden':'visible',hasFocus:()=>!hidden})){
    if(hidden)Object.defineProperty(document,key,{configurable:true,value})
    else delete document[key]
   }
   window.dispatchEvent(new Event(hidden?'blur':'focus'))
   document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  const verifyBackground=async()=>{
   assert.deepEqual(await page.evaluate(()=>[document.hasFocus(),document.hidden,document.visibilityState]),[false,true,'hidden'])
  }
  const release=()=>page.evaluate(()=>test995.release())
  const calls=()=>page.evaluate(()=>test995.calls)
  const entries=()=>page.evaluate(()=>test995.entries())
  const blocked=async (n,position)=>{
   // Aguardar a leitura do sinal de exclusão mútua, sem estimar o atraso da fila.
   await page.waitForFunction(()=>test995.checks()>0)
   assert.equal((await calls()).length,n)
   const label=await diag.locator('.diag-progress995').innerText()
   assert.doesNotMatch(label,/pausado/i)
   assert.equal(await bar.evaluate(e=>e.position),position,'O bloqueio temporário deve preservar o progresso anterior')
   await page.evaluate(()=>test995.unblock())
  }
  const wait=async (n,done)=>{
   await page.waitForFunction(n=>test995.calls.length===n,n)
   assert(await bar.isVisible())
   assert.deepEqual(await bar.evaluate(e=>[e.value,e.max]),[done,2])
  }
  assert(await page.evaluate(()=>test995.empty()))
  await open(true)
  assert(await diag.locator('.dates542').count()>0,'Cenário sem linhas de datas')
  await blocked(0,1)
  await wait(1,0)
  assert.deepEqual(await calls(),['metadata'])
  assert.equal(await diag.locator('.auto987').count(),0)
  await background(true)
  await verifyBackground()
  await release()
  await page.waitForFunction(()=>!test995.busy())
  assert.equal(await bar.evaluate(e=>e.position),0.5,'Perder o foco durante a consulta deve preservar o resultado')
  await page.waitForFunction(()=>document.querySelector('.diag-progress995 progress')?.position===0.5)
  await page.evaluate(()=>test995.block())
  await blocked(1,0.5)
  await wait(2,1)
  await verifyBackground()
  assert.match(await diag.innerText(),/MyAnimeList/i)
  assert.deepEqual(await calls(),['metadata','author'])
  const partial=await entries()
  assert.deepEqual(partial,[['metadata','review'],['author','pending']])
  await close()
  assert.equal(await diag.count(),0)
  await release()
  await page.waitForFunction(()=>!test995.busy())
  // Ultrapassa o intervalo de um ciclo para detectar trabalho fora do Diagnóstico.
  await page.waitForTimeout(1950)
  assert.deepEqual(await calls(),['metadata','author'])
  assert.deepEqual(await entries(),partial)
  assert(!await page.evaluate(()=>fixture.state().author))
  await open()
  await wait(3,1)
  assert.deepEqual(await calls(),['metadata','author','author'])
  await release()
  await complete()
  await verifyBackground()
  await background(false)
  await page.waitForFunction(()=>!test995.busy())
  assert.equal(await diag.count(),1)
  assert.match(await diag.innerText(),/Datas de autoria/i)
  assert.deepEqual(await entries(),[['metadata','review'],['author','review']])
  assert(await page.evaluate(()=>fixture.state().untouched))
  await close()
  await open()
  await complete()
  assert.deepEqual(await calls(),['metadata','author','author'],'O cache válido dispensa novas consultas')
  await close()
  await page.evaluate(()=>test995.deferMetadata())
  await open()
  await complete()
  assert.deepEqual(await calls(),['metadata','author','author'],'Uma tentativa futura não deve rodar agora')
  assert.deepEqual(await entries(),[['metadata','retry'],['author','review']])
  assert.deepEqual(errors,[])
  await close()
  console.log('Diagnóstico · barra imediata e persistente, posição, pausa, descarte tardio, retomada e cache OK')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

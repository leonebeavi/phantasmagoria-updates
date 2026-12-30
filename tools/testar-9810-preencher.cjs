'use strict'
// node tools/testar-9810-preencher.cjs core/main.js core/phantasmagoria.css
// Os dados, o cofre e seu registro de Desfazer existem apenas na página de teste.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
assert(css,'Informe core/phantasmagoria.css')
const mock=String.raw`
docs.clear()
const storage9810=new Map(),disk9810=new Map(),writes9810=[],body9810=new Map()
fixtureApp.loadLocalStorage=k=>storage9810.get(k)
fixtureApp.saveLocalStorage=(k,v)=>storage9810.set(k,v)
d.rows=()=>[...docs.values()]
d.meta=f=>docs.get(f.path)?.m
d.save=async()=>true
add('paper','work','Gleipnir Vol. 1',{format:'Mangá',volume:1,isbn:'9781632367631',creator:'Sun Takeda',status:'Lido',rating:4,partner240:true})
add('pc','work','Exemplo Steam',{format:'Jogo',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/12345/Exemplo_Steam/']})
add('unknown','work','Jogo sem confirmação',{format:'Jogo',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/56789/']})
add('movie','work','Filme de teste',{format:'Filme',imdb22:'tt1234567',release:'2020-05-10'})
wikiFields988=async()=>({fields:{durationMinutes:100},qid:'Q4111'})
Object.assign(fixtureVault,{
 configDir:'.obsidian',
 read:async f=>body9810.get(f.path)??read(f),
 process:async(f,fn)=>{
  const raw=fn(await fixtureVault.read(f))
  writes9810.push(f.path)
  body9810.set(f.path,raw)
  docs.get(f.path).m=splitDoc(raw).m
  f.stat.mtime++
 }
})
Object.assign(fixtureVault.adapter,{
 exists:async k=>k==='Obras'||disk9810.has(k)||docs.has(k),
 read:async k=>disk9810.get(k),
 write:async(k,v)=>disk9810.set(k,v),
 remove:async k=>disk9810.delete(k)
})
Object.assign(window.fixture,{
 writes9810,
 duration:()=>cachedDuration993(docs.get('Obras/movie.md').m,d.app)?.minutes,
 prepare:async()=>{
  queueWrite987(d,{version:1,enabled:true,jobs:{}})
  for(let i=0;i<2;i++)await cycle987(d)
  await fixture.inspect()
 },
 expire:()=>{
  const now=Date.now()
  Date.now=()=>now+31*86400000
 },
 state:()=>Object.fromEntries([...docs.values()].map(({f,m})=>[f.path,m])),
 undo:()=>undo260(d),
 raw:()=>[...body9810.values()]
})
`
const source=program.replace('Object.assign(window.fixture,{inspect:',mock+'\nObject.assign(window.fixture,{inspect:')
const html=fixture.match(/await p\.setContent\('([^']+)'\)/)[1]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const mode of ['cancel','expire','mixed','all']){
   const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:320,height:844}})
   p.setDefaultTimeout(4000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/*',r=>r.abort())
   await p.setContent(html)
   await p.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
   await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
   await p.evaluate(()=>fixture.prepare())
   const diag=p.locator('.diag230'),fill=diag.locator('.fill9810')
   const filter=diag.locator('.tools200 input').first(),batch=diag.locator('.diag-batch230')
   const checks=text=>diag.locator('.diag-alert:visible').filter({hasText:text}).locator('input[type=checkbox]').first()
   const state=()=>p.evaluate(()=>fixture.state())
   const before=await state()
   assert.match(await diag.innerText(),/Kodansha/)
   assert.equal(await p.evaluate(()=>fixture.duration()),100)
   assert.doesNotMatch(await diag.innerText(),/100 min/)
   assert.match(await diag.innerText(),/12345/)
   await fill.waitFor({state:'visible'})
   assert.equal((await fill.innerText()).trim(),'Preencher')
   const fits=async el=>assert(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Largura excedida em 320 px')
   await fits(batch)
   await fits(diag)
   await filter.fill('Jogo sem confirmação')
   assert.match(await diag.innerText(),/56789/)
   assert.equal(await fill.isVisible(),false)
   await filter.fill('')
   if(mode==='mixed'){
    await checks('56789').tap()
    assert.equal(await fill.isVisible(),false,'Não ampliar seleção manual para todos os campos')
    await checks('Kodansha').tap()
    await fill.waitFor({state:'visible'})
    await fits(batch)
   }else if(mode==='cancel'){
    await filter.fill('Gleipnir')
   }
   await fill.tap()
   const prompt=p.locator('.modal').filter({hasText:'Preencher Campos?'})
   const preview=await prompt.innerText()
   assert.match(preview,/Gleipnir Vol\. 1/)
   assert.match(preview,/Kodansha/)
   assert.match(preview,/Catálogo local/i)
   assert.doesNotMatch(preview,/2019-03-19|56789|100 min|texto privado|Nota privada/)
   if(mode==='mixed')assert.doesNotMatch(preview,/192|Inglês/)
   else{
    assert.match(preview,/192/)
    assert.match(preview,/Inglês/)
   }
   if(mode==='cancel'||mode==='mixed')assert.doesNotMatch(preview,/12345|Exemplo Steam/)
   else assert.match(preview,/12345/)
   await fits(prompt)
   assert.deepEqual(await state(),before)
   if(mode==='expire')await p.evaluate(()=>fixture.expire())
   await prompt.getByRole('button',{name:mode==='cancel'?'Voltar':'Confirmar',exact:true}).tap()
   await prompt.waitFor({state:'hidden'})
   if(mode==='expire'||mode==='cancel'){
    if(mode==='expire')await p.waitForFunction(()=>/venc|expir|mudou|refaça|reverifi|atualiz|inválid/i.test(document.querySelector('.diag-top230 small')?.textContent||''))
    assert.deepEqual(await state(),before)
    assert.deepEqual(await p.evaluate(()=>fixture.writes9810),[])
    if(mode==='cancel')assert(await fill.isEnabled())
   }else{
    const all=mode==='all'
    await p.waitForFunction(n=>fixture.writes9810.length>=n,all?2:1)
    const paper='Obras/paper.md',pc='Obras/pc.md'
    const expected=structuredClone(before)
    expected[paper].publisher='Kodansha'
    if(all){
     Object.assign(expected[paper],{language:'en',languageAuto222:'en',total:192})
     expected[pc].steamAppId='12345'
     await fill.waitFor({state:'hidden'})
    }
    assert.deepEqual(await state(),expected)
    assert.deepEqual(await p.evaluate(()=>fixture.writes9810.slice().sort()),all?[paper,pc]:[paper])
    assert((await p.evaluate(()=>fixture.raw())).every(raw=>raw.endsWith('\n\nNota privada\n')))
    assert.match(await diag.innerText(),/56789/)
    assert.equal(await p.evaluate(()=>fixture.duration()),100)
    await p.evaluate(()=>fixture.undo())
    assert.deepEqual(await state(),before)
   }
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('Preencher · prévia, filtro, seleção mista, cancelamento, vencimento, lote e Desfazer em 320 px passaram.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

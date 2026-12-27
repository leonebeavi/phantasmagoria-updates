'use strict'
// node tools/testar-821-rapido.cjs main.js
// Git e vault em memória. Opcional: CHROME=/caminho/chromium para o fluxo de toque e desktop.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {token}=require('./testar-800-transporte.cjs')
const fixture=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const host={exports:{}}
Function('require','module',fixture('testar-800-sync.cjs')
 .replace('return {Sync800,GitHub800','return {syncReady821,syncedId820,quickPrompt821,routedPrompt821,quickRows821,commit150,duplicate150,Sync800,GitHub800'))(require,host)
const {api,vault}=host.exports.harness()
async function transport(){
 const a=vault(),b=vault()
 const card={type:'work',title:'Fixture Abstrata',format:'Livro',creator:'Autoria Sintética'}
 const p='Obras/Exemplo.md',f=a.put(p,api.writeDoc(card,'LOCAL'))
 assert.equal(api.syncReady821(a.core),false)
 const first=await a.start(),second=await b.start()
 await first.setToken(token);await second.setToken(token)
 assert(!api.syncReady821(a.core))
 await first.run();await second.run()
 assert(api.syncReady821(a.core))
 const id=api.syncedId820(a.core,f,card)
 assert(id)
 for(const props of [{busy:true},{applying:new Set()},{configured:false},{ready:false},{last:0},{conflicts:[{}]},{error:'offline'},{failures:1},{retryAt:Date.now()+50000},{needsScan:true},{state:{}}]){
  const core={sync800:{...first,ready:true,conflicts:[],last:first.last,...props}}
  assert(!api.syncReady821(core),JSON.stringify(Object.keys(props)))
  assert(api.quickPrompt821(core,'Teste',true).includes('Não altere o GitHub'))
 }
 assert(api.quickPrompt821(a.core,'Teste',true).includes('Perfil partner'))
 const row=first.state.cache.rows.works[id]
 for(const changed of [undefined,{...row,deleted:true},{...row,title:'Diferente'}]){
  first.state.cache.rows.works[id]=changed
  assert.equal(api.syncedId820(a.core,f,card),undefined)
 }
 first.state.cache.rows.works[id]=row
 first.dirty()
 assert.equal(api.syncedId820(a.core,f,card),id)
 assert(api.quickPrompt821(a.core,'Teste',false).includes('Pedido local'))
 const known={syncId820:id,id:'REVISAO_ANTIGA',title:card.title,fields:['themes','cover']},local={id:'REVISAO_LOCAL',title:'Fixture Local',fields:['creator']}
 for(const diagnostic of [true,false]){
  const text=api.routedPrompt821([known,local],diagnostic)
  assert(!text.includes(known.id))
  const [remote,off]=text.split('Grupo local')
  assert(remote.includes(id)&&!remote.includes(local.id)&&off.includes(local.id)&&!off.includes(id))
  assert.equal(JSON.parse(remote.trim().split('\n').pop())[0].replace,!diagnostic||undefined)
  assert(api.routedPrompt821([local],diagnostic).includes('Não altere o GitHub'))
 }
 // Réplica recém-criada, cache do Obsidian vazio e sincronização offline.
 Object.assign(b.core,{rows:()=>[],refresh(){}})
 second.error='offline'
 const item={title:card.title,format:card.format,author:card.creator,quickDay677:'2025-01-01',release:'2020'}
 const rows=await api.quickRows821(b.core)
 assert.equal(rows.length,1)
 assert(api.duplicate150(item,rows[0].m))
 const before=[...b.files]
 assert.match(await api.commit150(b.core,[item],false,()=>{}),/1 repetida/)
 assert.deepEqual([...b.files],before)
 assert.equal(b.core.lock150,false)
 second.applying=new Set([p])
 await assert.rejects(api.commit150(b.core,[item],false,()=>{}),/sendo atualizado/)
 delete second.applying
 b.v.read=async()=>{throw Error('falha simulada')}
 await assert.rejects(api.commit150(b.core,[item],false,()=>{}),/falha simulada/)
 assert.deepEqual([...b.files],before)
 assert.equal(b.core.lock150,false)
 first.stop();second.stop()
}
async function ui(){
 const {chromium}=require('playwright')
 const source=fs.readFileSync(process.argv[2]||'main.js','utf8'),base=fixture('testar-800-interface.cjs')
 const {harness,launch,icons}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,icons}')(source,require)
 const setup=String.raw`
 const cards=['Alfa','Beta'].map((title,i)=>{
  const m={type:'work',format:'Livro',title},f={path:'Obras/'+title+'.md',stat:{ctime:i,mtime:1,size:1}}
  f.raw=writeDoc(m,'LOCAL');return {m,f}
 })
 d.rows=()=>cards
 fixtureVault.getMarkdownFiles=()=>cards.map(r=>r.f)
 fixtureVault.read=async f=>f.raw
 d.settings.syncIds800={'Obras/Alfa.md':'id-alfa'}
 Object.assign(sync,{ready:true,last:1,configured:true,state:{paths:{'id-alfa':'Obras/Alfa.md'},cache:{rows:{works:{'id-alfa':{title:'Alfa',format:'Livro'}}}}}})
 target261(d)
 const captured=[]
 copy260=(app,request)=>captured.push(request)
 Object.assign(window.fixture,{captured,order(){
  opened.at(-1).close()
  const m={title:'Teste de Ordenação',format:'Livro',type:'collection'}
  const f={path:'Coleções/Grupo.md',raw:writeDoc(m,''),stat:{mtime:1,size:1}}
  cards.forEach((c,i)=>{Object.assign(c.m,{collection:f.path,volume:String(i+1)});c.f.raw=writeDoc(c.m,'')})
  cards.push({m,f})
  orderDialog2100(d)
 },del(){opened.at(-1).close();deletionDialog2108(d)},stale(){cards[0].f.stat.mtime++}})
 `
 const program=harness+'\nObject.assign(obs,{parseYaml:JSON.parse,stringifyYaml:JSON.stringify});\n;(()=>{\n'+source+'\n'+launch.replace('window.fixture.redraw()','')+'\n'+setup+'\n})();'
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width:touch?820:1200,height:900}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(3000)
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main></main>')
   await page.evaluate(({program,icons,touch})=>Function('icons','touch',program)(icons,touch),{program,icons,touch})
   const press=button=>touch?button.tap():button.click()
   const run=name=>press(page.getByRole('button',{name,exact:true}))
   await page.locator('.works261 input').first().evaluate(e=>e.click())
   for(const mode of ['sync','local','mixed']){
    await page.evaluate(x=>{window.fixture.sync.configured=x!=='local'},mode)
    if(mode==='mixed')await page.locator('.works261 input').last().evaluate(e=>e.click())
    await run('Gerar Pedido')
    const area=page.locator('.review261 textarea')
    await area.waitFor({state:'visible'})
    const text=await area.inputValue()
    assert.equal(text.includes('id-alfa'),mode!=='local')
    assert.equal(text.includes('Grupo local'),mode!=='sync')
    assert(!text.includes('LOCAL'))
    await run('Voltar')
    assert(await page.locator('.picks261').isVisible())
    assert.equal(await page.locator('.works261 input:checked').count(),mode==='mixed'?2:1)
    assert.deepEqual(errors,[])
   }
   await page.evaluate(()=>window.fixture.order())
   await run('Copiar Pedido')
   const first=await page.evaluate(()=>window.fixture.captured[0])
   assert(first.includes('Não altere o GitHub'))
   assert.equal(JSON.parse(first.split('\n').pop()).orders[0].before.length,2)
   await page.evaluate(()=>window.fixture.stale())
   await run('Copiar Pedido')
   assert.equal(await page.evaluate(()=>window.fixture.captured.length),1)
   await page.evaluate(()=>window.fixture.del())
   await page.locator('.deleteList2108 input').first().evaluate(e=>e.click())
   await run('Copiar Pedido')
   const second=await page.evaluate(()=>window.fixture.captured[1])
   assert(second.includes('Não altere o GitHub'))
   assert.equal(JSON.parse(second.split('\n').pop()).deletions.length,1)
   await page.evaluate(()=>window.fixture.stale())
   await run('Copiar Pedido')
   assert.equal(await page.evaluate(()=>window.fixture.captured.length),2)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
;(async()=>{
 await transport()
 if(process.env.CHROME)await ui()
 console.log('8.2.1 · Registro Rápido, disponibilidade, lotes mistos, cache, duplicatas e erros OK'+(process.env.CHROME?' · Voltar, ordem e exclusão em desktop e toque OK':' · Interface não executada'))
})().catch(e=>{console.error(e);process.exitCode=1})

#!/usr/bin/env node
'use strict'
// Abre o painel real com dados sintéticos e altera o filtro pelos controles de Início.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style,launch,icons}=Function('source','require',
 base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+';return {harness,style,launch,icons}')(source,require)
const setup=String.raw`
const books=[['Raro',3.6,20000],['Comum',3.6,3000,'Mangá'],['Afinidade Alta',4.0,8000]].map(([title,score,price,format='Livro'],i)=>({
 f:{path:'livro-'+i+'.md',basename:title},m:{type:'work',format,title,wishlist:true,score},price
}))
d.rows=()=>books
d.settings={curation900:true,curationMax902:15000,curationRareExempt974:true}
const generatedAt=new Date().toISOString()
const urls=books.map((_,i)=>'https://www.amazon.com.br/dp/123456789'+i)
const rows=books.map((x,i)=>({id:assetId820(x.f,x.m,d.settings),reason:'sale',offers:[{price:x.price,checkedAt:generatedAt,url:urls[i],store:'Amazon'}]}))
d.sync800.curation900={generatedAt,profiles:{me:{rows},partner:{rows:[]}}}
d.sync800.rarity904={generatedAt,profiles:{me:{rows:[{id:rows[0].id,checkedAt:generatedAt,status:'rare'}]}}}
d.sync800.links917={schema:'phantasmagoria/links/1',generatedAt,profiles:{me:Object.fromEntries(rows.map((r,i)=>[r.id,[urls[i]]]))}}
const original=tasteProfile400
tasteProfile400=(...args)=>({...original(...args),evaluate:x=>({score:x.m.score})})
window.showTab=tab=>{fixturePanel.tab=tab; fixture.redraw()}
window.cancelFilters=()=>opened.at(-1).close()
window.saves=0
d.save=async()=>{window.saves++;return !window.fail}
fixturePanel.tab='Sistema'
d.panels.add(fixturePanel)
window.fixture.redraw()
`
const program=harness+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+
 launch.slice(0,launch.lastIndexOf('window.fixture.redraw()'))+setup+'\n})();'

async function check(browser,width){
 const page=await browser.newPage({viewport:{width,height:760}})
 page.setDefaultTimeout(3000)
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.setContent('<style>*{box-sizing:border-box}.modal{position:fixed;inset:10px 5px auto;max-height:94vh;width:min(690px,95vw);overflow:auto;margin:auto;z-index:99;padding:16px;background:#201f20}</style><main class="ph-home p140"></main>')
 await page.addStyleTag({content:css})
 await page.evaluate(({program,icons})=>Function('icons','touch',program)(icons,false),{program,icons})
 const show=tab=>page.evaluate(value=>showTab(value),tab)
 const filter=kind=>page.locator('[data-queue291="'+kind+'"] .homeFilter291').click()
 const modal=page.locator('.buyModal931')
 const star=modal.locator('.priceFilters974 .curationRareExempt974')
 const input=modal.locator('.priceFilters974 input[placeholder="Sem Limite"]')
 const apply=()=>modal.getByText('Aplicar',{exact:true}).click()
 const cancel=()=>page.evaluate(()=>cancelFilters())
 const count=async n=>assert.equal(await modal.getByText(n===1?'1 recomendação':n+' recomendações',{exact:true}).count(),1,'prévia de '+n)
 const saved=()=>page.evaluate(()=>{
  const s=fixture.d.settings
  return [s.curationMax902,s.curationRareExempt974,s.home291?.buy?.bands||[],window.saves]
 })
 const card=async (title,visible)=>assert.equal(await page.locator('.buy290').getByText(title,{exact:true}).count(),Number(visible),title)

 assert.equal(await page.locator('.curationRareExempt974').count(),0)
 assert.doesNotMatch(await page.locator('main').innerText(),/Preço Máximo/i)
 await show('Início')
 await filter('resume')
 assert.equal(await page.locator('.modal .priceFilters974').count(),0)
 await cancel()
 await filter('buy')
 assert.equal(await star.getAttribute('aria-pressed'),'true')
 assert.equal(await input.inputValue(),'150,00')
 const a=await star.boundingBox(),b=await input.boundingBox()
 assert(a.x>=0&&b.x+b.width<=width,'estrela e preço devem caber na tela')
 assert(a.x+a.width<=b.x+1&&Math.abs(a.y+a.height/2-b.y-b.height/2)<=3,'estrela à esquerda, alinhada ao preço')
 assert.equal(await star.locator('svg').count(),1)
 assert.match(await star.getAttribute('aria-label'),/raros.*preço.*afinidade/i)
 assert.doesNotMatch(await star.getAttribute('aria-label')+' '+await star.getAttribute('title'),/volumes/i)
 assert.equal(await star.evaluate(e=>getComputedStyle(e).opacity),'1')
 await count(3)
 // A estrela não inclui o livro raro em uma busca só de mangás.
 await modal.getByText('Mangás',{exact:true}).click()
 await count(1)
 await modal.getByText('Alta',{exact:true}).click()
 await count(0)
 await cancel()
 await filter('buy')
 await count(3)
 await star.click()
 assert.equal(await star.getAttribute('aria-pressed'),'false')
 assert.equal(await star.evaluate(e=>getComputedStyle(e).opacity),'0.3')
 await count(2)
 await input.fill('70,00')
 await count(1)
 await cancel()
 assert.deepEqual(await saved(),[15000,true,[],0])
 await card('Raro',true)

 // Um raro moderado ultrapassa o teto. O comum moderado está dentro do teto.
 await filter('buy')
 assert.equal(await input.inputValue(),'150,00')
 await modal.getByText('Alta',{exact:true}).click()
 await count(2)
 await input.fill('70,50')
 await count(1)
 await star.click()
 await count(0)
 await star.click()
 await apply()
 assert.deepEqual(await saved(),[7050,true,['Alta'],1])
 await card('Raro',true)
 await card('Comum',false)
 await card('Afinidade Alta',false)

 // Alterar o teto deve recuperar na prévia uma oferta já ocultada.
 await filter('buy')
 assert.equal(await input.inputValue(),'70,50')
 await count(1)
 await input.fill('inválido')
 assert(await modal.getByText('Aplicar',{exact:true}).isDisabled())
 assert(await modal.isVisible())
 assert.deepEqual(await saved(),[7050,true,['Alta'],1])
 await input.fill('')
 await count(2)
 await star.click()
 await count(1)
 await apply()
 assert.deepEqual(await saved(),[null,false,['Alta'],2])
 await card('Raro',false)
 await card('Afinidade Alta',true)

 // Um erro de gravação restaura as três preferências.
 await page.evaluate(()=>window.fail=true)
 await filter('buy')
 await star.click()
 await input.fill('25,50')
 await modal.getByText('Alta',{exact:true}).click()
 await apply()
 assert.deepEqual(await saved(),[null,false,['Alta'],3])
 assert(await modal.isVisible())
 await cancel()
 await filter('buy')
 assert.equal(await input.inputValue(),'')
 assert.equal(await star.getAttribute('aria-pressed'),'false')
 await count(1)
 await cancel()
 // Dinâmico. Favoritos sem preço verificado continuam elegíveis.
 await page.evaluate(()=>{
  window.fail=false
  const d=fixture.d
  d.settings.stars12=d.rows().map(x=>[x.f.path,'work'])
  d.settings.curation900=false
  delete d.sync800.curation900
  fixture.redraw()
 })
 await filter('buy')
 await count(1)
 await star.click()
 await input.fill('10,00')
 await count(2)
 await apply()
 await card('Raro',true)
 await card('Afinidade Alta',true)
 await card('Comum',false)
 assert.deepEqual(errors,[])
 await page.close()
}

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{for(const width of [360,900])await check(browser,width)}
 finally{await browser.close()}
 console.log('Filtros · Comprar — raridade, preço, afinidade, prévia, gravação e reversão OK')
})().catch(error=>{console.error(error);process.exitCode=1})

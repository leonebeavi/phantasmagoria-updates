// Filtros de Comprar e Curadoria e seletor de perfis em Estatísticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style,launch,icons}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+';return {harness,style,launch,icons}')(source,require)
const setup=String.raw`
d.settings.includePartner240=true
fixturePanel.tab='Estatísticas'
window.fixture.redraw()
window.reopenStats=()=>{
 initialDashboard341(d,fixturePanel,'Estatísticas',[],[])
 window.fixture.redraw()
}
const items=[['LEGO'],['Figures'],['Livro',null],['Livro',0],['Livro',4.5]].map(([format,score],i)=>({
 f:{path:'teste-'+i+'.md'},m:{type:'work',format,title:'Teste '+i},score
}))
const plan=items.map(x=>({x,rank:1,reason:'Favorito',opportunity:10,offers:[{price:10}]}))
const ctx={map:new Map(plan.map(r=>[r.x.f.path,r]))}
const taste={evaluate:x=>{
 if(!cultural570(x))throw Error('Produto sem pontuação')
 return {score:x.score}
},explainBuy:()=>''}
window.showFilters=(curated,kind='buy')=>{
 const pref=queuePrefs291(d.settings,kind)
 const count=(media,bands)=>{
  const draft={...pref,media,bands}
  if(kind!=='buy')return queueVisible291(items,draft,taste).length
  const results=curated?curationOrder900(ctx,draft,taste,plan):pairedBuys324(curatedBuys31(plan,draft,taste),bands)
  window.matches=results.map(r=>r.x.f.path).sort()
  return results.length
 }
 oracleDialog206(d,items,null,(media,bands)=>{d.settings.home291={[kind]:{media,bands}}},null,{kind,...pref,count},taste)
}
`
const program=harness+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+launch.slice(0,launch.lastIndexOf('window.fixture.redraw()'))+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(3000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>*{box-sizing:border-box}body{--text-muted:#999;font:14px Arial}.modal{padding:16px}button{font-family:Arial}</style><main class="ph-home"></main>')
  if(process.argv[3])await page.addStyleTag({content:fs.readFileSync(process.argv[3],'utf8')})
  await page.evaluate(({program,icons})=>Function('icons','touch',program)(icons,false),{program,icons})
  const owners=page.locator('.statOwners31 button')
  assert.deepEqual(await owners.allTextContents(),['Meu Perfil','Ambos','Perfil Dela'])
  const selected=()=>page.locator('.statOwners31 [aria-pressed=true]').textContent()
  assert.equal(await selected(),'Meu Perfil')
  for(const i of [1,2,0,1]){
   await owners.nth(i).click()
   assert.equal(await selected(),['Meu Perfil','Ambos','Perfil Dela'][i])
  }
  await page.evaluate(()=>reopenStats())
  assert.equal(await selected(),'Meu Perfil')
  const modal=page.locator('.oracleBody206'),bands=modal.locator('.bands582 button')
  const click=name=>modal.getByRole('button',{name,exact:true}).click()
  for(const curated of [false,true]){
   await page.evaluate(c=>showFilters(c),curated)
   assert.deepEqual(await bands.allTextContents(),['Muito Alta','Alta','Moderada','Baixa','Sem Afinidade'])
   assert.equal(await bands.last().evaluate(b=>getComputedStyle(b,'::before').backgroundColor),'rgb(153, 153, 153)')
   for(const width of [1024,768,436,415,390,320]){
    await page.setViewportSize({width,height:850})
    assert(await bands.evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=innerWidth)),String(width))
    assert(await bands.evaluateAll(bs=>bs.every(b=>{const s=getComputedStyle(b),dot=getComputedStyle(b,'::before');return parseFloat(s.paddingLeft)>=9&&parseFloat(s.paddingRight)>=9&&parseFloat(s.gap)>=6&&dot.width==='5px'&&dot.flexShrink==='0'})), 'Espaçamento interno '+width)
   }
   await click('Sem Afinidade')
   assert.equal(await modal.locator('[role=status]').textContent(),'3 recomendações')
   assert.deepEqual(await page.evaluate(()=>window.matches),['teste-0.md','teste-1.md','teste-2.md'])
   await click('Baixa')
   assert.equal(await modal.locator('[role=status]').textContent(),'4 recomendações')
   await click('Baixa')
   await click('Outros')
   assert.equal(await modal.locator('[role=status]').textContent(),'2 recomendações')
   await click('Aplicar')
   await page.evaluate(c=>showFilters(c),curated)
   assert.equal(await bands.last().getAttribute('aria-pressed'),'true')
   assert.equal(await modal.locator('[role=status]').textContent(),'2 recomendações')
   await click('Todas as Mídias')
   await click('Todas')
   assert.equal(await modal.locator('[role=status]').textContent(),'5 recomendações')
   await click('Aplicar')
  }
  await page.evaluate(()=>showFilters(false,'resume'))
  assert.equal(await bands.count(),4)
  assert.deepEqual(errors,[])
  console.log('OK · Comprar, Curadoria, tamanho dos botões e perfis de Estatísticas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

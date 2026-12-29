'use strict'
// CHROME=/caminho/chromium node tools/testar-barras.cjs main.js
const { chromium }=require('playwright'), fs=require('node:fs'), assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.js','utf8')
async function render(page){
 await page.setContent('<style>body{margin:0;padding:84px 12px 16px;background:#18181b;font:13px Arial;color:#ddd;--background-primary:#18181b;--text-muted:#a09fa9;--rule831:#38383a;--text-normal:#dedee1}*{box-sizing:border-box}main{overflow:hidden;transform:translateZ(0)}strong{color:#a98ae0}</style><main class=ph831></main>')
 await page.evaluate(source=>{
  const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
  const api=Function('require','module',source+'\nreturn {diagnoseCoverage910,refreshSync800}')(name=>name==='obsidian'?obs:{},{exports:{}})
  Object.assign(HTMLElement.prototype,{
   createEl(tag,opt={}){const n=document.createElement(tag);if(opt.cls)n.className=opt.cls;if(opt.text)n.textContent=opt.text;this.append(n);return n},
   createDiv(opt){return this.createEl('div',opt)},empty(){this.replaceChildren()}
  })
  const at=new Date().toISOString(),revision='f'.repeat(40)
  const base=(eligible,closed)=>({eligible,checked:eligible,closed})
  const doc=n=>({sourceRevision:revision,generatedAt:at,profiles:{me:base(n,0),partner:base(0,0)}})
  const recap=(kind,n,closed)=>({at,revision,kind,blob:revision,me:base(n,closed),partner:base(0,0)})
  const sync={configured:true,curation900:doc(70),rarity904:doc(100),dailyBreakdown9111:recap('daily',70,10),rarityBreakdown9111:recap('rarity',100,20)}
  const core={settings:{curation900:true},sync800:sync},box={}
  api.diagnoseCoverage910(core,document.querySelector('main'),box)
  window.partial=()=>{sync.curation900.profiles.me.checked=50;sync.dailyBreakdown9111.me.checked=50;api.refreshSync800(core)}
  window.closeBox=()=>box.onClose()
 },src)
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const [width,touch] of [[600,false],[342,true],[525,true]]){
   const page=await browser.newPage({viewport:{width,height:420},hasTouch:touch})
   await render(page)
   const tip=page.locator('.tip9111:not([hidden])')
   const cards=page.locator('.check912')
   assert.deepEqual(await page.locator('.percent912').allTextContents(),['90%','80%'])
   assert.doesNotMatch(await cards.first().innerText(),/ de 100|70\s*\/|analisados/)
   assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
   // No Obsidian um aria-label em qualquer ancestral vira outra dica no hover.
   const native=page.locator('.coverage910:is([title],[aria-label]),.coverage910 :is([title],[aria-label])')
   assert.equal(await native.count(),0)
   assert.equal(await page.getByRole('group',{name:'Cobertura da wishlist',exact:true}).count(),1)
   assert.equal(await page.getByRole('group',{name:/^Curadoria · .*90%/}).count(),1)
   assert.equal(await page.getByRole('img',{name:/Curadoria · Cobertura · 90 de 100 · 60 verificados · 30 fora da rodada/}).count(),1)
   for(const selector of ['.label912','.line912 small','.percent912']){
    for(const node of await page.locator(selector).all()){
     await (touch?node.tap():node.hover())
     assert.equal(await tip.count(),0)
    }
   }
   if(process.env.BAR_PREVIEW)await page.screenshot({path:'bars'+width+'.png'})
   for(const [i,key,count] of [[0,'ok',90],[0,'off',10],[1,'ok',80],[1,'off',20]]){
    const part=cards.nth(i).locator('[data-key='+key+']')
    await (touch?part.tap():part.hover())
    assert.equal(await native.count(),0)
    assert.equal(await tip.count(),1)
    assert.ok((await tip.innerText()).includes(count+' de 100'))
    if(i===0&&key==='off')assert.equal(await tip.innerText(),'Sem resultado seguro · 10 de 100')
    if(i===0&&key==='ok'){
     assert.match(await tip.innerText(),/60 verificados · 30 fora da rodada/)
     if(process.env.BAR_PREVIEW)await page.screenshot({path:'tip'+width+'.png'})
    }
    let bounds=await tip.boundingBox()
    const cardBox=await cards.nth(i).boundingBox()
    assert.ok(bounds.y>=cardBox.y+cardBox.height && bounds.y+bounds.height<=420)
    assert.ok(Math.abs(bounds.x-cardBox.x)<1 && Math.abs(bounds.width-cardBox.width)<1)
    assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width)
    const tone=el=>getComputedStyle(el).color
    const expected=await cards.nth(i).locator('.label912').evaluate(tone)
    assert.equal(expected,i===0?'rgb(225, 183, 103)':'rgb(169, 138, 224)')
    assert.equal(await tip.locator('strong').evaluate(tone),expected)
    if(i===1&&key==='off'&&process.env.BAR_PREVIEW)await page.screenshot({path:'rare'+width+'.png'})
   }
   const title=cards.last().locator('.label912')
   await (touch?title.tap():title.hover())
   assert.equal(await tip.count(),0)
   await page.evaluate(()=>window.partial())
   const pending=cards.first().locator('[data-key=pending]')
   await pending.focus()
   assert.equal(await native.count(),0)
   assert.match(await tip.innerText(),/Pendentes · 20 de 100/)
   await page.keyboard.press('Escape')
   assert.equal(await tip.count(),0)
   await pending.blur()
   await pending.focus()
   assert.equal(await tip.count(),1)
   await page.evaluate(()=>window.closeBox())
   assert.equal(await tip.count(),0)
   await page.close()
  }
  console.log('OK · barras em 3 larguras, toque, hover, teclado, leitura e atualização')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

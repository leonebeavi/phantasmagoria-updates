'use strict'
// Verifica a preferência local e o alinhamento do brilho em duas larguras.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const block=(start,end)=>{
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length)
 assert(a>=0&&b>a,start)
 return source.slice(a,b)
}
const line=prefix=>source.split('\n').find(s=>s.startsWith(prefix))
const program=[
 line('const curationMoney900='),
 line('const touchFont='),
 line('function master('),
 block('function formField(', 'function manual1517('),
 block('function curationMax902(', 'const curationStores903='),
 block('const shinePath900=', 'function curationCardMark959('),
 block('function curationPriceSettings974(', 'function preferences630(')
].join('\n')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [360,900]){
   const page=await browser.newPage({viewport:{width,height:520}})
   await page.setContent('<div id="grid" style="display:flex;gap:10px;align-items:end;--basis211:140px;width:100%;max-width:450px"><div style="flex:1 0 140px">Comprar</div></div>')
   await page.addStyleTag({content:css})
   await page.evaluate(program=>{
    HTMLElement.prototype.createEl=function(tag,options={}){
     const e=document.createElement(tag);if(options.cls)e.className=options.cls;if(options.text)e.textContent=options.text;this.appendChild(e);return e
    }
    HTMLElement.prototype.createDiv=function(options){return this.createEl('div',options)}
    const init=Function('present','media','Notice','redrawCuration900',program+'\nreturn curationPriceSettings974')
    const grid=document.querySelector('#grid'),core=window.core={settings:{curationMax902:15000},saves:0,redraws:0,fail:false,
     async save(){this.saves++;return !this.fail}}
    const render=init(x=>x,[],function(){},c=>c.redraws++)
    window.render=()=>{grid.querySelector('.curationPriceField974')?.remove();render(grid,core)}
    window.render()
   },program)
   const star=page.getByRole('button',{name:'Isentar itens raros do preço máximo'}),input=page.getByRole('textbox',{name:'Preço Máximo (R$)'})
   assert.equal(await star.getAttribute('aria-pressed'),'true')
   assert.equal(await input.inputValue(),'150,00')
   const [a,b]=await Promise.all([star.boundingBox(),input.boundingBox()])
   assert(a.x+a.width<=b.x+1&&Math.abs(a.y-b.y)<=2,'estrela deve ficar à esquerda, alinhada ao preço')
   assert.equal(await star.locator('svg').count(),1)
   assert.equal(await star.evaluate(e=>getComputedStyle(e).opacity),'1')
   await star.click()
   assert.equal(await star.getAttribute('aria-pressed'),'false')
   assert.equal(await star.evaluate(e=>getComputedStyle(e).opacity),'0.3')
   assert.equal(await page.evaluate(()=>core.settings.curationRareExempt974),false)
   await page.evaluate(()=>render())
   assert.equal(await star.getAttribute('aria-pressed'),'false')
   await star.click()
   assert.equal(await page.evaluate(()=>core.settings.curationRareExempt974),true)
   await page.evaluate(()=>core.fail=true)
   await star.click()
   assert.equal(await star.getAttribute('aria-pressed'),'true')
   assert.equal(await page.evaluate(()=>core.settings.curationRareExempt974),true)
   await page.evaluate(()=>core.fail=false)
   await input.fill('120,50');await input.press('Tab')
   assert.equal(await page.evaluate(()=>core.settings.curationMax902),12050)
   assert.equal(await page.evaluate(()=>core.redraws),3)
   await page.close()
  }
 }finally{await browser.close()}
 console.log('9.7.4 · estrela roxa, alinhamento, persistência, erro e preço em 360/900 px OK')
})().catch(e=>{console.error(e);process.exitCode=1})

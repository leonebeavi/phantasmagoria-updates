'use strict'
// Margens e controle de leitura do Diário com Markdown sintético.
const {readFileSync}=require('node:fs')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const js=readFileSync(process.argv[2]||'core/main.js','utf8')
const css=readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const journalCss=js.split('\n').filter(line=>line.trim().startsWith('.ph-home')&&line.includes('.journal611')&&line.includes('{')&&!line.includes(':hover')).join('\n')
const render=js.slice(js.indexOf('const diaryText15='),js.indexOf('const noteCard=(host,n,f,diary='))
const preview=js.match(/function preview1\(source\)\{[\s\S]*?\n\}/)[0]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME,headless:true})
 try {
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<body class="theme-dark"><div class="ph-home"><div class="journal611"></div></div></body>')
  await page.addStyleTag({content:'*{box-sizing:border-box}body{font-family:system-ui;}'+css+'\n'+journalCss})
  await page.addScriptTag({content:`
  const p={md:{},hold24:true},fits24=new Set(),folded=s=>String(s||''),deferScroll24=()=>0,finishLocalScroll24=()=>{}
  Element.prototype.createEl=function(tag,{cls='',text=''}={}){const el=document.createElement(tag);el.className=cls;el.textContent=text;this.append(el);return el}
  Element.prototype.createDiv=function(opts){return this.createEl('div',opts)}
  Element.prototype.empty=function(){this.replaceChildren()}
  const MarkdownRenderer={render:async(app,str,host)=>{
   if(str.startsWith('TABLE'))host.createEl('table').createEl('tbody').createEl('tr').createEl('td',{text:str})
   else host.createEl('p',{text:str})
  }}
  ${preview}
  ${render}
  window.sample=async(width,star,high)=>{
   const journal=document.querySelector('.journal611')
   journal.style.width=width+'px'
   journal.empty()
   for(const [kind,art] of [['thought',false],['comment',true],['quote',true],['review',false]]){
    const card=journal.createDiv({cls:'ph-event ph-note-card'})
    card.dataset.kind=kind
    card.style.setProperty('--ph-ink','#ab80cc')
    const head=card.createDiv({cls:'ph-eventhead'})
    if(high)head.style.height='44px'
    head.createEl('strong',{text:'Título'})
    if(art)card.createDiv({cls:'art611 artFrame270'})
    if(star)card.createDiv({cls:'corner161'}).createEl('button',{cls:'echo-star'})
    p.reading?.delete(kind)
    const message=(kind==='thought'?'TABLE ':'')+'Exemplo de leitura com texto de teste. '.repeat(16)
    await diaryText15(card,card.createDiv({cls:'ph-comment'}),message,kind,null)
   }
  }
  `})
  const frames=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
  for(const width of [320,480,640])for(const star of [false,true])for(const high of [false,true]){
   await page.evaluate(args=>window.sample(...args),[width,star,high])
   for(const state of ['false','true','false']){
    await frames()
    const cards=await page.locator('.ph-note-card').evaluateAll(nodes=>nodes.map(card=>{
     const note=card.querySelector('.ph-comment'),toggle=card.querySelector('.read654'),t=toggle?.getBoundingClientRect()
     const c=card.getBoundingClientRect(),b=note.getBoundingClientRect()
     return [toggle?.getAttribute('aria-expanded'),c.right-b.right,c.right-t?.right,c.bottom-t?.bottom,c.height,t?.bottom-b.bottom]
    }))
    assert.deepEqual(errors,[])
    assert.equal(cards.length,4)
    for(const [i,[expanded,right,control,bottom,height,over]] of cards.entries()){
     const context=JSON.stringify({width,star,high,state,i,cards})
     assert.equal(expanded,state,context)
     assert.equal(right,16,context)
     assert.equal(control,22,context)
     assert.ok(over<=0.51,context)
     assert.ok(Math.abs(bottom-14)<0.51,context)
     if(state==='false'&&(i===1||i===2))assert.equal(height,112,context)
    }
    await page.locator('.read654').evaluateAll(links=>links.forEach(t=>t.click()))
   }
  }
  console.log('Diário OK · 144 medições de margem, botão e recorte')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

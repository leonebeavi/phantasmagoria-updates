'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ph352-layout-'))
const main=path.resolve(process.argv[2]||'main.353.js'),fixture=path.join(temp,'fixture.json')
const sibling=path.join(__dirname,'testar-353.cjs')
if(process.env.PH_EXISTING_FIXTURE)fs.copyFileSync(process.env.PH_EXISTING_FIXTURE,fixture)
else cp.execFileSync(process.execPath,[fs.existsSync(sibling)?sibling:path.join(__dirname,'testar.353.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe'})
const fixtures=JSON.parse(fs.readFileSync(fixture,'utf8'))
const source=fs.readFileSync(main,'utf8'),css=[...source.matchAll(/sheet\.textContent\+=`([\s\S]*?)`/g)].map(m=>m[1]).join('\n')
const base=`
:root{color-scheme:dark;--font-interface:Arial,sans-serif;--text-normal:#ceccc9;--text-muted:#a19d9a;--background-primary:#111;--background-secondary:#1a1a1a;--background-modifier-border:#353535;--text-accent:#b58af9}
*{box-sizing:border-box}body{margin:0;background:#111;color:var(--text-normal);font:13px/1.4 var(--font-interface)}
.ph-home,.ph-form{margin:16px auto;container-type:inline-size;overflow-wrap:anywhere;width:calc(100% - 24px);max-width:640px}
.ph-form label{display:grid;gap:4px;font-size:12px;color:var(--text-muted)}.ph-form select{width:100%;min-width:0}
input,select,button{font:inherit;color:var(--text-normal);background:#171717;border:1px solid #353535;border-radius:4px;padding:4px 6px}
[hidden]{display:none!important}
`
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),args:['--no-sandbox']})
 try{
  for(const width of [1024,768,390,320]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1024,isMobile:width<1024})
   for(const [key,container,expected] of [['weights352','ph-home',width<=490?2:4],['composition352','ph-form',width<=560?1:2],['export352','ph-home',0]]){
    const f=fixtures[key]
    await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+'\n'+css+'\n'+f.styles.join('\n')+'</style><div class="'+container+'"></div>')
    await p.evaluate(({f,container})=>{
     const from=n=>{
      const el=document.createElement(n.tag);el.className=n.classes
      for(const [k,v] of Object.entries(n.attributes))el.setAttribute(k,v)
      Object.assign(el.dataset,n.dataset)
      for(const [k,v,priority] of n.style){const marked=/!important\s*$/i.test(v);el.style.setProperty(k,v.replace(/!important\s*$/i,''),marked?'important':priority)}
      el.hidden=n.hidden;el.disabled=n.disabled
      if(n.text)el.append(document.createTextNode(n.text))
      for(const child of n.children)el.append(from(child))
      if(n.tag==='input'&&n.type)el.type=n.type
      if(['input','select','textarea'].includes(n.tag))el.value=n.value
      return el
     }
     document.querySelector('.'+container).append(from(f.node))
    },{f,container})
    if(key==='export352'){
     const m=await p.locator('.ph-util618').evaluate(el=>{const r=el.getBoundingClientRect(),children=[...el.querySelectorAll('button,textarea')],within=children.every(x=>{const a=x.getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1});return {within,overflow:document.documentElement.scrollWidth>innerWidth,text:el.querySelector('textarea').value,buttons:[...el.querySelectorAll('button')].map(b=>b.textContent)}})
     assert(m.within&&!m.overflow);assert(m.text.includes('phantasmagoria/catalog-snapshot/1'));assert.deepEqual(m.buttons,['JSON','TXT','Copiar','Salvar JSON'])
     if(process.env.PH_SCREEN352)await p.screenshot({path:process.env.PH_SCREEN352+'-'+width+'-'+key+'.png'})
     console.log('PASS export352 · '+width+'px · controles e prévia sem overflow');continue
    }
    const sel=key==='weights352'?'.tasteWeightGrid352':'.compositionRow352'
    const metrics=await p.locator(sel).evaluate(grid=>{
     const rect=e=>e.getBoundingClientRect(),within=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1
     const cells=[...grid.children],x=rect(grid)
     return {columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,contained:cells.every(c=>within(rect(c),x)&&[...c.querySelectorAll('input,select,span')].every(e=>within(rect(e),rect(c)))),overflow:document.documentElement.scrollWidth>innerWidth,values:[...grid.querySelectorAll('input')].map(e=>e.value),bar:[...document.querySelectorAll('.weightBar352>div')].map(e=>rect(e).width),text:[...grid.querySelectorAll('.weightLabel352')].map(e=>e.scrollWidth<=e.clientWidth+1)}
    })
    assert.equal(metrics.columns,expected,key+' '+width)
    assert(metrics.contained&&!metrics.overflow,JSON.stringify({key,width,metrics}))
    if(key==='weights352'){
     assert.deepEqual(metrics.values,['40','30','20','10']);assert(metrics.text.every(Boolean));assert(metrics.bar[0]>metrics.bar[1]&&metrics.bar[1]>metrics.bar[2]&&metrics.bar[2]>metrics.bar[3])
     const sliders=await p.locator('.weightSlider353').evaluateAll(nodes=>nodes.map(e=>({type:e.type,min:e.min,max:e.max,step:e.step,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,fill:e.style.getPropertyValue('--weightFill353'),appearance:getComputedStyle(e).appearance})))
     assert(sliders.every((e,i)=>e.type==='range'&&e.min==='0'&&e.max==='100'&&e.step==='5'&&e.w>90&&e.h>=(width<1024?36:28)&&e.fill===metrics.values[i]+'%'&&e.appearance==='none'))
     const slider=p.locator('.weightSlider353').first();await slider.focus();await slider.press('ArrowRight');assert.equal(await slider.inputValue(),'45');await slider.press('Home');assert.equal(await slider.inputValue(),'0');await slider.press('End');assert.equal(await slider.inputValue(),'100');await slider.evaluate(e=>{e.value='40';e.blur()})
    }
    if(process.env.PH_SCREEN352)await p.screenshot({path:process.env.PH_SCREEN352+'-'+width+'-'+key+'.png'})
    console.log('PASS '+key+' · '+width+'px · '+expected+' colunas, sem overflow')
   }
   await p.close()
  }
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

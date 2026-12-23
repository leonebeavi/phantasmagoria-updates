'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ph352-layout-'))
const main=path.resolve(process.argv[2]||'main.354.js'),fixture=path.join(temp,'fixture.json')
const sibling=path.join(__dirname,'testar-354.cjs')
if(process.env.PH_EXISTING_FIXTURE)fs.copyFileSync(process.env.PH_EXISTING_FIXTURE,fixture)
else cp.execFileSync(process.execPath,[fs.existsSync(sibling)?sibling:path.join(__dirname,'testar.354.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe'})
const fixtures=JSON.parse(fs.readFileSync(fixture,'utf8'))
const source=fs.readFileSync(main,'utf8'),css=[...source.matchAll(/sheet\.textContent\+=`([\s\S]*?)`/g)].map(m=>m[1]).join('\n')
const affinityJS=source.slice(source.indexOf('const tasteWeights313='),source.indexOf('function historicalWeight313('))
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
    if(key==='weights352'){
     // Mount the actual production panel and its real event handlers in Chromium.
     await p.evaluate(code=>{
      const proto=HTMLElement.prototype
      proto.createEl=function(tag,opts={}){const e=document.createElement(tag);if(opts.cls)e.className=opts.cls;if(opts.text!=null)e.textContent=opts.text;this.append(e);return e}
      proto.createDiv=function(opts){return this.createEl('div',opts)}
      proto.createSpan=function(opts){return this.createEl('span',opts)}
      proto.setAttrs=function(attrs){for(const [k,v] of Object.entries(attrs))this.setAttribute(k,v)}
      proto.setText=function(t){this.textContent=t}
      const root=document.querySelector('.ph-home');root.replaceChildren()
      window.fixtureSettings={};window.fixtureSaves=0
      const core={settings:window.fixtureSettings,panels:[],save:async()=>{window.fixtureSaves++;return true}}
      const button=(parent,label,fn,selected)=>{const b=parent.createEl('button',{text:label});b.onclick=fn;if(selected){b.style.color='#71bba8';b.style.borderColor='#71bba8'}return b}
      new Function('root','core','button','Notice',code+'\ntasteWeightsPanel352(root,core,{});')(root,core,button,class Notice{})
     },affinityJS)
    }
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
     return {columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,contained:cells.every(c=>within(rect(c),x)&&[...c.querySelectorAll('input,select,span')].every(e=>within(rect(e),rect(c)))),overflow:document.documentElement.scrollWidth>innerWidth,values:[...grid.querySelectorAll('.weightNumber353')].map(e=>e.textContent),bar:[...document.querySelectorAll('.weightSegment354')].map(e=>rect(e).width),text:[...grid.querySelectorAll('.weightLabel352')].map(e=>e.scrollWidth<=e.clientWidth+1)}
    })
    assert.equal(metrics.columns,expected,key+' '+width)
    assert(metrics.contained&&!metrics.overflow,JSON.stringify({key,width,metrics}))
    if(key==='weights352'){
     assert.deepEqual(metrics.values,['40','30','20','10']);assert(metrics.text.every(Boolean));assert(metrics.bar[0]>metrics.bar[1]&&metrics.bar[1]>metrics.bar[2]&&metrics.bar[2]>metrics.bar[3])
     const info=await p.locator('.tasteWeightPanel352').evaluate(panel=>{
      const rect=e=>e.getBoundingClientRect(),mid=e=>{const r=rect(e);return [r.left+r.width/2,r.top+r.height/2]}
      return {knobs:[...panel.querySelectorAll('.weightHandle354')].map(e=>({border:getComputedStyle(e).borderWidth,background:getComputedStyle(e).backgroundColor,shadow:getComputedStyle(e).boxShadow})),controls:[...panel.querySelectorAll('.weightBoundary354')].map(e=>[e.type,e.min,e.max,e.step,e.value]),aligned:[...panel.querySelectorAll('.weightCard354')].every(e=>{const l=e.querySelector('.weightLabel352'),v=e.querySelector('.weightValue352'),n=e.querySelector('.weightNumber353'),q=e.querySelector('.weightPercent353'),colors=[l,n,q].map(x=>getComputedStyle(x).color);return colors.every(x=>x===colors[0])&&Math.abs(mid(l)[0]-mid(e)[0])<1&&Math.abs(mid(v)[0]-mid(e)[0])<1&&Math.abs(mid(n)[1]-mid(q)[1])<1}),barHeight:rect(panel.querySelector('.weightBar352')).height}
     })
     assert(info.aligned,JSON.stringify(info));assert.equal(info.knobs.length,3);assert(info.knobs.every(k=>k.border==='0px'&&k.background==='rgb(255, 255, 255)'&&k.shadow!=='none'));assert.equal(info.controls.length,3);assert.deepEqual(info.controls.map(c=>c[4]),['40','70','90']);assert(info.controls.every(c=>c[0]==='range'&&c[3]==='1'));assert(info.barHeight>=(width<1024?44:36))
     const vals=()=>p.locator('.weightNumber353').allTextContents(),reset=()=>p.getByText('Restaurar Padrão',{exact:true}).click(),slider=p.locator('.weightBoundary354').first()
     await slider.focus();await p.keyboard.press('ArrowRight');assert.deepEqual(await vals(),['41','29','20','10']);await p.keyboard.press('End');assert.deepEqual(await vals(),['100','0','0','0']);await p.locator('.weightBoundary354').nth(2).focus();await p.keyboard.press('Home');assert.deepEqual(await vals(),['0','0','0','100']);await reset();await p.waitForTimeout(120)
     const rect=await p.locator('.weightBar352').boundingBox()
     if(width===1024){
      const y=rect.y+rect.height/2;await p.mouse.move(rect.x+rect.width*.4,y);await p.mouse.down();await p.mouse.move(rect.x+rect.width*.4037,y);const left=await p.locator('.weightHandle354').first().evaluate(e=>parseFloat(e.style.left));assert(left>40&&left<41,'continuous position between integer steps');await p.mouse.move(rect.x+rect.width*.8,y,{steps:20});assert.deepEqual(await vals(),['80','0','10','10']);await p.mouse.up()
     }else{
      const cdp=await p.context().newCDPSession(p),y=Math.round(rect.y+rect.height/2),touch=async(type,pct)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(rect.x+rect.width*pct),y,id:1}]})
      await touch('touchStart',.4);for(const pct of [.45,.5,.6,.7,.8])await touch('touchMove',pct);await touch('touchEnd',.8);assert.deepEqual(await vals(),['80','0','10','10']);await cdp.detach()
     }
     assert.equal((await vals()).map(Number).reduce((a,b)=>a+b,0),100);await p.getByText('Salvar',{exact:true}).click();assert.deepEqual(await p.evaluate(()=>window.fixtureSettings.tasteWeights352),{favoriteAuthors:80,authors:0,themes:10,recent:10});assert.equal(await p.evaluate(()=>window.fixtureSaves),1)
     await reset();await p.locator('.weightBoundary354').first().evaluate(e=>e.blur());await p.waitForTimeout(120)

    }
    if(process.env.PH_SCREEN352)await p.screenshot({path:process.env.PH_SCREEN352+'-'+width+'-'+key+'.png'})
    console.log('PASS '+key+' · '+width+'px · '+expected+' colunas, sem overflow')
   }
   await p.close()
  }
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ph352-layout-'))
const main=path.resolve(process.argv[2]||'main.372.js'),fixture=path.join(temp,'fixture.json')
const sibling=path.join(__dirname,'testar-400-regressao.cjs')
if(process.env.PH_EXISTING_FIXTURE)fs.copyFileSync(process.env.PH_EXISTING_FIXTURE,fixture)
else cp.execFileSync(process.execPath,[fs.existsSync(sibling)?sibling:path.join(__dirname,'testar.372.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe'})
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
   for(const [key,container,expected] of [['weights352','ph-home',width<=490?2:4],['composition352','ph-form',width<=560?1:2],['export352','ph-home',0],['sort360','ph-home',0],['timeline361','ph-home',0],['timelineRange361','ph-home',0],['recommend370','ph-home',0]]){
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
      if(n.tag==='input'&&n.attributes.placeholder)el.placeholder=n.attributes.placeholder
      if(n.dataset.icon&&!el.querySelector('svg')){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','14');svg.setAttribute('height','14');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',({clock:'M12 6v6l4 2 M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20', 'shopping-bag':'M5 7h14l1 14H4L5 7 M9 9V6a3 3 0 0 1 6 0v3','list-plus':'M3 5h14 M3 10h14 M3 15h8 M18 12v8 M14 16h8'})[n.dataset.icon]||'M5 5h14v14H5z');svg.append(path);el.append(svg)}
      if(['input','select','textarea'].includes(n.tag))el.value=n.value
      return el
     }
     const wrapper=document.querySelector('.'+container),node=from(f.node);if(node.classList.contains('ph-home'))wrapper.replaceWith(node);else wrapper.append(node)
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
      proto.addClass=function(...xs){this.classList.add(...xs)}
      const root=document.querySelector('.ph-home');root.replaceChildren()
      window.fixtureSettings={};window.fixtureSaves=0
      const core={settings:window.fixtureSettings,panels:[],save:async()=>{window.fixtureSaves++;return true}}
      const button=(parent,label,fn,selected)=>{const b=parent.createEl('button',{text:label,cls:'pd-control'});b.onclick=fn;if(selected){b.style.color='#71bba8';b.style.borderColor='#71bba8'}return b}
      const setIcon=(el,name)=>{el.dataset.icon=name;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');for(const d of ['M20 7v5h-5','M4 17v-5h5','M4.5 9a8 8 0 0 1 13.4-3L20 9','M4 15l2.1 3a8 8 0 0 0 13.4-3']){const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path)}el.append(svg)}
      new Function('root','core','button','Notice','setIcon',code+'\ntasteWeightsPanel352(root,core,{});')(root,core,button,class Notice{},setIcon)
     },affinityJS)
    }
    if(key==='recommend370'){
     const m=await p.locator('.ph-nav').evaluate(nav=>{
      const root=nav.closest('.ph-home'),rect=e=>e.getBoundingClientRect(),r=rect(root),navRect=rect(nav),buttons=[...nav.children],rows=[...root.querySelectorAll('.recommend370>div')],control=root.querySelector('.recommendControls370')
      const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1
      const textFits=e=>e.scrollWidth<=e.clientWidth+1
      return {navigation:buttons.length,navFit:buttons.every(e=>inside(rect(e),navRect)&&textFits(e)),overflow:document.documentElement.scrollWidth>innerWidth,cols:rows.length>1&&Math.abs(rect(rows[0]).top-rect(rows[1]).top)<2?2:1,cards:rows.length,cardFit:rows.every(e=>inside(rect(e),r)&&[...e.querySelectorAll('.copy650,.ph-action')].every(c=>inside(rect(c),rect(e)))),controlFit:[...control.querySelectorAll('input,select,button')].every(e=>inside(rect(e),rect(control))),scoreVisible:rows.every(e=>{const s=e.querySelector('.recommendScore370'),a=e.querySelector('.ph-action'),sr=rect(s),ar=rect(a),icon=a.querySelector('svg'),ir=icon?rect(icon):ar,cr=rect(e),clip=getComputedStyle(s,'::before').clipPath;return sr.width>40&&sr.top<cr.top&&sr.right>cr.right&&sr.right<innerWidth&&ir.top-sr.bottom>=1&&ir.top-sr.bottom<=15&&Math.abs((sr.left+sr.right-ar.left-ar.right)/2)<7&&clip.startsWith('polygon')&&getComputedStyle(s).fontWeight==='400'&&getComputedStyle(s).fontSize==='17px'&&/^\d\.\d$/.test(s.textContent)}),selects:control.querySelectorAll('select').length,navRows:new Set(buttons.map(e=>Math.round(rect(e).top))).size,navHeights:buttons.map(b=>Math.round(rect(b).height)),controlRows:new Set([control.querySelector('input'),...control.querySelectorAll('select'),...control.querySelectorAll('button')].map(e=>Math.round(rect(e).top))).size,controlHeights:[control.querySelector('input'),...control.querySelectorAll('select'),...control.querySelectorAll('button')].map(e=>Math.round(rect(e).height))}
     })
     assert(m.navigation===11&&m.navFit&&!m.overflow&&m.cards===24&&m.cardFit&&m.controlFit&&m.scoreVisible&&m.selects===2,JSON.stringify({width,m}))
     assert(m.cols===(width>=768?2:1)&&m.controlRows===(width>=768?1:2)&&new Set(m.controlHeights).size===1&&m.controlHeights[0]>=(width>=768?26:36),JSON.stringify({width,m}))
     if(width===1024){
      const card=p.locator('.recommend370>div').first()
      await card.hover()
      assert.equal(await card.locator('.recommendScore370').evaluate(el=>getComputedStyle(el).animationDuration),'0.22s')
      await p.emulateMedia({reducedMotion:'reduce'})
      assert.equal(await card.locator('.recommendScore370').evaluate(el=>getComputedStyle(el).animationName),'none')
      await p.emulateMedia({reducedMotion:'no-preference'});await p.mouse.move(0,0)
     }
     if(process.env.PH_SCREEN352)await p.screenshot({path:process.env.PH_SCREEN352+'-'+width+'-'+key+'.png'})
     console.log('PASS Recomendado · '+width+'px · '+m.cols+' colunas, navegação, pontuações e filtros sem overflow');continue
    }
    if(key==='export352'){
     const m=await p.locator('.ph-util618').evaluate(el=>{const r=el.getBoundingClientRect(),children=[...el.querySelectorAll('button,textarea')],within=children.every(x=>{const a=x.getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1});return {within,overflow:document.documentElement.scrollWidth>innerWidth,text:el.querySelector('textarea').value,buttons:[...el.querySelectorAll('button')].map(b=>b.textContent)}})
     assert(m.within&&!m.overflow);assert(m.text.includes('phantasmagoria/catalog-snapshot/1'));assert.deepEqual(m.buttons,['JSON','TXT','Copiar','Salvar JSON'])
     if(process.env.PH_SCREEN352)await p.screenshot({path:process.env.PH_SCREEN352+'-'+width+'-'+key+'.png'})
     console.log('PASS export352 · '+width+'px · controles e prévia sem overflow');continue
    }
    if(key==='timeline361'||key==='timelineRange361'){
     const m=await p.locator('.timelineSearch361').evaluate(el=>{
      const r=el.getBoundingClientRect(),button=el.querySelector('button'),input=el.querySelector('input'),b=button.getBoundingClientRect(),q=input.getBoundingClientRect(),label=button.querySelector('.periodLabel361'),compact=button.querySelector('.periodCompact361')
      return {align:Math.abs(b.top-q.top)<1&&Math.abs(b.height-q.height)<1,right:q.right<b.left,fill:Math.abs(b.right-r.right)<1&&Math.abs(q.left-r.left)<1,overflow:document.documentElement.scrollWidth>innerWidth,searchWidth:q.width,height:b.height,full:getComputedStyle(label).display!=='none',compact:!!compact&&getComputedStyle(compact).display!=='none',labelFits:label.scrollWidth<=label.clientWidth+1}
     })
     assert(m.align&&m.right&&m.fill&&!m.overflow&&m.searchWidth>=120&&m.height>=(width<=600?36:26),JSON.stringify({key,width,m}))
     assert(m.full===(key==='timeline361'||width>=768)&&m.compact===(key==='timelineRange361'&&width<768)&&m.labelFits,JSON.stringify({key,width,m}))
     console.log('PASS '+key+' · '+width+'px · período e busca na mesma linha, sem overflow');continue
    }
    if(key==='sort360'){
     const m=await p.locator('.shelfFields21').evaluate(el=>{
      const r=el.getBoundingClientRect(),sels=[...el.querySelectorAll('select')],sort=sels[0],s=sort.getBoundingClientRect(),css=getComputedStyle(sort),ctx=document.createElement('canvas').getContext('2d');ctx.font=css.font
      const longest=Math.max(...Array.from(sort.options,o=>ctx.measureText(o.text).width))
      return {within:sels.every(e=>{const a=e.getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1}),overflow:document.documentElement.scrollWidth>innerWidth,sortWidth:s.width,longest:longest+parseFloat(css.paddingLeft)+parseFloat(css.paddingRight)+2,options:sort.options.length}
     })
     assert(m.within&&!m.overflow&&m.options===13&&m.sortWidth>=m.longest,JSON.stringify({width,m}))
     console.log('PASS sort360 · '+width+'px · todas as opções, sem truncamento');continue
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
     assert.deepEqual(metrics.values,['15','25','50','10']);assert(metrics.text.every(Boolean));assert(metrics.bar[2]>metrics.bar[1]&&metrics.bar[1]>metrics.bar[0]&&metrics.bar[0]>metrics.bar[3])
     const info=await p.locator('.tasteWeightPanel352').evaluate(panel=>{
      const rect=e=>e.getBoundingClientRect(),mid=e=>{const r=rect(e);return [r.left+r.width/2,r.top+r.height/2]},textRect=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}
      return {knobs:[...panel.querySelectorAll('.weightHandle354')].map(e=>({border:getComputedStyle(e).borderWidth,background:getComputedStyle(e).backgroundColor,shadow:getComputedStyle(e).boxShadow})),controls:[...panel.querySelectorAll('.weightBoundary354')].map(e=>[e.type,e.min,e.max,e.step,e.value]),aligned:[...panel.querySelectorAll('.weightCard354')].every(e=>{const l=e.querySelector('.weightLabel352'),v=e.querySelector('.weightValue352'),n=e.querySelector('.weightNumber353'),q=e.querySelector('.weightPercent353'),colors=[l,n,q].map(x=>getComputedStyle(x).color);return colors.every(x=>x===colors[0])&&Math.abs(textRect(l).left+textRect(l).width/2-mid(e)[0])<1&&Math.abs((textRect(n).left+textRect(q).right)/2-mid(e)[0])<1&&Math.abs(mid(n)[1]-mid(q)[1])<1&&getComputedStyle(n).fontSize===getComputedStyle(q).fontSize&&Math.abs(textRect(n).right-textRect(q).left)<1}),barHeight:rect(panel.querySelector('.weightBar352')).height,footerGap:rect(panel.querySelector('.weightFoot352')).top-rect(panel.querySelector('.weightBar352')).bottom,noTotal:!panel.querySelector('.weightTotal352'),refresh:[...panel.querySelectorAll('.weightReset355')].map(e=>({label:e.getAttribute('aria-label'),icon:e.dataset.icon,text:e.textContent,w:rect(e).width,h:rect(e).height})),saveH:rect(panel.querySelector('.weightFoot352 button:last-child')).height}
     })
     assert(info.aligned,JSON.stringify(info));assert(info.noTotal&&info.footerGap<=4);assert(info.refresh.length===1&&info.refresh[0].icon==='refresh-cw'&&info.refresh[0].label==='Restaurar Padrão'&&!info.refresh[0].text&&Math.abs(info.refresh[0].w-info.refresh[0].h)<1&&Math.abs(info.refresh[0].h-info.saveH)<1,JSON.stringify(info));assert.equal(info.knobs.length,3);assert(info.knobs.every(k=>k.border==='0px'&&k.background==='rgb(255, 255, 255)'&&k.shadow!=='none'));assert.equal(info.controls.length,3);assert.deepEqual(info.controls.map(c=>c[4]),['15','40','90']);assert(info.controls.every(c=>c[0]==='range'&&c[3]==='1'));assert(info.barHeight>=(width<1024?44:36))
     const vals=()=>p.locator('.weightNumber353').allTextContents(),reset=()=>p.getByRole('button',{name:'Restaurar Padrão',exact:true}).click(),slider=p.locator('.weightBoundary354').first()
     await slider.focus();await p.keyboard.press('ArrowRight');assert.deepEqual(await vals(),['16','24','50','10']);await p.keyboard.press('End');assert.deepEqual(await vals(),['100','0','0','0']);await p.locator('.weightBoundary354').nth(2).focus();await p.keyboard.press('Home');assert.deepEqual(await vals(),['0','0','0','100']);await reset();await p.waitForTimeout(120)
     const rect=await p.locator('.weightBar352').boundingBox()
     if(width===1024){
      const y=rect.y+rect.height/2;await p.mouse.move(rect.x+rect.width*.15,y);await p.mouse.down();await p.mouse.move(rect.x+rect.width*.1537,y);const left=await p.locator('.weightHandle354').first().evaluate(e=>parseFloat(e.style.left));assert(left>15&&left<16,'continuous position between integer steps');await p.mouse.move(rect.x+rect.width*.8,y,{steps:20});assert.deepEqual(await vals(),['80','0','10','10']);await p.mouse.up()
     }else{
      const cdp=await p.context().newCDPSession(p),y=Math.round(rect.y+rect.height/2),touch=async(type,pct)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(rect.x+rect.width*pct),y,id:1}]})
      await touch('touchStart',.15);for(const pct of [.2,.4,.6,.7,.8])await touch('touchMove',pct);await touch('touchEnd',.8);assert.deepEqual(await vals(),['80','0','10','10']);await cdp.detach()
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

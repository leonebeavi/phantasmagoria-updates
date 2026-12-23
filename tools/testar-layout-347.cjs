'use strict'
// Geometry regression of the actual synthetic dashboard markup and plugin CSS,
// rendered in Chromium with a dark interface baseline (not a live Obsidian vault).
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'phantasmagoria-layout-'))
const main=path.resolve(process.argv[2]||'main.347.js')
const sibling=path.join(__dirname,'testar-347.cjs')
const fixture=path.join(temp,'fixture.json')
try{cp.execFileSync(process.execPath,[fs.existsSync(sibling)?sibling:path.join(__dirname,'testar.347.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe'})}
catch(e){console.error(e.stderr?.toString()||e);process.exit(1)}
const f=JSON.parse(fs.readFileSync(fixture,'utf8'))
const source=fs.readFileSync(main,'utf8')
const globalCSS=[...source.matchAll(/sheet\.textContent\+=`([\s\S]*?)`/g)].map(m=>m[1]).join('\n')
const phoneCSS=source.match(/if\(phone29\(\)\)sheet\.textContent=`([\s\S]*?)`/)?.[1]||''
const base=`
:root{color-scheme:dark;--font-interface:Arial,sans-serif;--text-normal:#ceccc9;--text-muted:#a19d9a;--background-primary:#111;--background-secondary:#1a1a1a;--background-modifier-border:#353535;--text-accent:#b58af9}
*{box-sizing:border-box}body{margin:0;background:#111;color:var(--text-normal);font:13px/1.4 var(--font-interface)}
.ph-home{margin:20px auto;container-type:inline-size;overflow-wrap:anywhere}
.ph-home .pd-control{font:400 11.5px/1.3 var(--font-interface);background:transparent;color:var(--text-muted);border:1px solid var(--background-modifier-border);border-radius:5px;min-height:24px;box-shadow:none;padding:4px 10px;white-space:normal;letter-spacing:normal}
.ph-home .ph-section{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--text-muted);margin:10px 0 12px;justify-content:center}
.ph-home .ph-section:before,.ph-home .ph-section:after{content:'';height:1px;background:#303030;flex:1}
.ph-home .ph-section span{padding:3px 10px;border:1px solid #303030;border-radius:20px}
select{background:#171717;color:var(--text-muted);border:1px solid #353535}
[hidden]{display:none!important}
`
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),args:['--no-sandbox']})
 try{
  for(const touch of [false,true]){
   const context=await b.newContext({viewport:{width:1280,height:1200},hasTouch:touch,isMobile:touch})
   const p=await context.newPage()
   await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+'\n'+(touch?phoneCSS:'')+'\n'+globalCSS+'\n'+f.shelf.styles.join('\n')+'</style><div class="ph-home"><div class="ph-section"><span>PREFERÊNCIAS</span></div><div id="prefs"></div><div class="ph-section"><span>ESTANTE</span></div><div id="shelf"></div></div>')
   await p.evaluate(({f})=>{
    const from=n=>{
     const el=document.createElement(n.tag)
     el.className=n.classes
     for(const [k,v] of Object.entries(n.attributes))el.setAttribute(k,v)
     Object.assign(el.dataset,n.dataset)
     for(const [k,v,priority] of n.style)el.style.setProperty(k,v,priority)
     el.hidden=n.hidden;el.disabled=n.disabled
     if(n.text)el.append(document.createTextNode(n.text))
     for(const child of n.children)el.append(from(child))
     if(n.tag==='option'){el.value=n.value;el.selected=n.selected}
     if(n.tag==='select'||n.tag==='input')el.value=n.value
     // Obsidian's setIcon() double records a name; represent the common icon geometry.
     if(el.dataset.icon==='layout-grid'){el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'}
     return el
    }
    document.querySelector('#prefs').replaceWith(from(f.preferences.node))
    document.querySelector('#shelf').replaceWith(from(f.shelf.node))
   },{f})
   for(const width of [640,620,586,585,540,400,336,335,310,220,171,170,130]){
    await p.locator('.ph-home').evaluate((e,width)=>e.style.width=width+'px',width)
    const rows=await p.locator('.mediaToggles346').evaluateAll(els=>els.map(e=>{
     const r=e.getBoundingClientRect(),buttons=[...e.children].filter(b=>b.tagName==='BUTTON')
     return {width:r.width,overflow:e.scrollWidth>e.clientWidth+1,cols:new Set(buttons.map(b=>b.getBoundingClientRect().x.toFixed(2))).size,
      buttons:buttons.map(b=>{
       const a=b.getBoundingClientRect(),cs=getComputedStyle(b),t=[...b.childNodes].find(x=>x.nodeType===Node.TEXT_NODE)
       let tx=null
       if(t&&t.textContent.trim()){const range=document.createRange();range.selectNode(t);const rect=range.getBoundingClientRect();tx={lines:range.getClientRects().length,left:rect.left,right:rect.right}}
       return {name:b.dataset.media346,height:a.height,clipped:b.scrollWidth>b.clientWidth+1||!!tx&&(tx.left<a.left-0.5||tx.right>a.right+0.5),lines:tx?.lines||1,nowrap:cs.whiteSpace==='nowrap',left:a.left,right:a.right,top:a.top,selected:b.getAttribute('aria-pressed'),color:cs.color}
      })}
    }))
    assert.equal(rows.length,3)
    const expectedCols=width<=170?1:width<=335?2:width<=585?4:8
    for(const row of rows){
     assert(Math.abs(row.width-width)<1,'width '+width+' '+row.width)
     assert(!row.overflow,'strip overflow '+width)
     assert.equal(row.cols,expectedCols,'columns '+width)
     assert.equal(row.buttons.length,8)
     assert.equal(new Set(row.buttons.map(b=>b.height)).size,1,'height mismatch '+width)
     for(const button of row.buttons){
      assert(button.nowrap&&!button.clipped&&button.lines===1,JSON.stringify({width,touch,button}))
      assert(button.height>=(touch?36:26),'touch or desktop height')
     }
     assert.notEqual(row.buttons.find(b=>b.name==='Mangás').color,row.buttons.find(b=>b.name==='Quadrinhos').color,'selected media colors')
    }
    const positions=row=>row.buttons.map(b=>[b.left,b.right,b.top-row.buttons[0].top])
    assert.deepEqual(positions(rows[0]),positions(rows[1]),'preference rows alignment')
    assert.deepEqual(positions(rows[0]),positions(rows[2]),'shared media geometry')
    if(process.env.PH_LAYOUT_SCREENSHOTS&&[640,400,310].includes(width)){await p.screenshot({path:path.join(process.env.PH_LAYOUT_SCREENSHOTS,'media-'+width+(touch?'-touch':'')+'.png')})}
   }
   await context.close()
   console.log('PASS '+(touch?'touch':'desktop')+' · 13 widths × 3 selectors, no wrap, clipping, uneven height or overflow')
  }
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

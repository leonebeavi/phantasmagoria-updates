'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const main=path.resolve(process.argv[2]||'main.js')
const source=fs.readFileSync(main,'utf8')
const css=[...source.matchAll(/sheet\.textContent\+=`([\s\S]*?)`/g)].map(m=>m[1]).join('\n')
const media=source.match(/const mediaCSS347=`([\s\S]*?)`/)[1]
const base=`
:root{color-scheme:dark;--font-interface:Arial,sans-serif;--text-normal:#ceccc9;--text-muted:#a19d9a;--background-primary:#111;--background-secondary:#1a1a1a;--background-modifier-border:#353535;--text-accent:#b58af9}
*{box-sizing:border-box}body{margin:0;background:#111;color:var(--text-normal);font:13px/1.4 var(--font-interface)}
.ph-home{margin:16px auto;container-type:inline-size;overflow-wrap:anywhere;width:calc(100% - 24px);max-width:640px}
input,select,button{font:inherit;color:var(--text-normal);background:#171717;border:1px solid #353535;border-radius:4px;padding:4px 6px}
[hidden]{display:none!important}
`
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ph430-layout-')),fixture=path.join(tmp,'data.json')
if(process.env.PH_EXISTING_FIXTURE)fs.copyFileSync(process.env.PH_EXISTING_FIXTURE,fixture)
else cp.execFileSync(process.execPath,[path.join(__dirname,'testar-430-regressao.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe',timeout:60000})
const fixtures=JSON.parse(fs.readFileSync(fixture,'utf8'))
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),args:['--no-sandbox']})
 try{
  for(const width of [1280,1024,768,585,560,390,320]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1024,isMobile:width<1024})
   for(const key of ['shelf','preferences','media430']){
    const f=fixtures[key]
    await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+'\n'+css+'\n'+f.styles.join('\n')+'\n'+media+'</style><div class="ph-home"></div>')
    await p.evaluate(f=>{
     const from=n=>{
      const el=document.createElement(n.tag);el.className=n.classes
      for(const [k,v] of Object.entries(n.attributes))el.setAttribute(k,v)
      Object.assign(el.dataset,n.dataset)
      for(const [k,v,priority] of n.style){const marked=/!important\s*$/i.test(v);el.style.setProperty(k,v.replace(/!important\s*$/i,''),marked?'important':priority)}
      el.hidden=n.hidden;el.disabled=n.disabled
      if(n.text)el.append(document.createTextNode(n.text))
      for(const child of n.children)el.append(from(child))
      if(n.tag==='input'&&n.type)el.type=n.type
      if(n.dataset.icon&&!el.querySelector('svg')){
       const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','14');svg.setAttribute('height','14');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor')
       const shape=document.createElementNS(ns,'path');shape.setAttribute('d',n.dataset.icon==='shapes'?'M8 3 3 11h10z M14 14h7v7h-7z M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z');svg.append(shape);el.append(svg)
      }
      if(['input','select','textarea'].includes(n.tag))el.value=n.value
      return el
     }
     document.querySelector('.ph-home').append(from(f.node))
    },f)
    const metrics=await p.locator('.mediaToggles346').evaluateAll(grids=>grids.map(grid=>{
      const r=grid.getBoundingClientRect(),cells=[...grid.children],rect=e=>e.getBoundingClientRect()
      const textFit=cells.filter(c=>!['Todas','Outros'].includes(c.dataset.media346)).every(c=>{const range=document.createRange();range.selectNodeContents(c);const a=range.getBoundingClientRect(),z=rect(c);return a.left>=z.left+1&&a.right<=z.right-1})
      return {width:r.width,order:cells.map(c=>c.dataset.media346),rows:new Set(cells.map(c=>Math.round(rect(c).top))).size,contained:cells.every(c=>rect(c).left>=r.left-1&&rect(c).right<=r.right+1),textFit,overflow:grid.scrollWidth>grid.clientWidth||document.documentElement.scrollWidth>innerWidth,heights:[...new Set(cells.map(c=>Math.round(rect(c).height)))],icons:cells.filter(c=>['Todas','Outros'].includes(c.dataset.media346)).map(c=>({w:rect(c).width,h:rect(c).height,hidden:c.querySelector('span[hidden]')?.hidden===true,svg:!!c.querySelector('svg')}))}
    }))
    assert(metrics.length>0,key+' missing media strip')
    for(const m of metrics){
     assert.deepEqual(m.order,['Todas','Livros','Quadrinhos','Mangás','Anime','Séries','Filmes','Jogos','Outros'])
     assert(m.contained&&m.textFit&&!m.overflow&&m.heights.length===1,JSON.stringify({width,key,m}))
     assert.equal(m.rows,m.width>560?1:m.width>360?2:3,JSON.stringify({width,key,m}))
     assert(m.icons.every(i=>i.hidden&&i.svg&& (m.rows!==1||Math.abs(i.w-i.h)<1)),JSON.stringify({width,key,m}))
    }
    if(process.env.PH_SCREEN430&&key==='shelf')await p.screenshot({path:process.env.PH_SCREEN430+'-'+width+'.png'})
    console.log('PASS '+key+' · '+width+'px · '+metrics.map(m=>m.rows).join(',')+' linha(s), rótulos íntegros, sem rolagem lateral')
   }
   await p.close()
  }
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

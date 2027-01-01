'use strict'
// Controles laterais da ficha com e sem toque, sem abrir o vault.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const js=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const visual=js.match(/const visualCSS520=`([\s\S]*?)\n`/)[1]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({hasTouch:touch})
   for(const width of [320,768,1210]){
    await page.setViewportSize({width,height:750})
    const sections=['Edições','Resenha','Histórico','Anotações'].map(name=>
     '<div class="ph-section section520"><span>'+name+'</span><button type="button" aria-label="'+name+'" class="pd-control ph-action"><svg width="14" height="14"></svg></button></div>').join('')
    await page.setContent('<main class="ph-home">'+sections+'</main>')
    await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0;font:14px sans-serif}main{max-width:640px;margin:auto}'+css+'\n'+visual+'\n@media(pointer:coarse){body .ph-home button{min-height:34px!important}}'})
    const metrics=await page.locator('.section520').evaluateAll(headers=>headers.map(el=>{
     const r=x=>x.getBoundingClientRect(),b=r(el.querySelector('button')),h=r(el),t=r(el.querySelector('span')),s=r(el.querySelector('svg'))
     const centered=(x,y)=>Math.abs(x.left+x.right-y.left-y.right)<=1
     return {width:b.width,height:b.height,center:centered(t,h)&&centered(b,s)&&Math.abs(s.top+s.bottom-b.top-b.bottom)<=1,right:Math.abs(b.right-h.right)<1,gap:parseFloat(getComputedStyle(el,'::after').marginInlineEnd)-b.width}
    }))
    const side=touch?34:24
    for(const m of metrics)assert.deepEqual(m,{width:side,height:side,center:true,right:true,gap:10},JSON.stringify({touch,width,m}))
   }
   await page.close()
  }
  console.log('Ficha · 24 medições dos botões de subseção OK')
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1})

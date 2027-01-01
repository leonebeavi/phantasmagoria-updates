'use strict'
// Compara os atalhos da ficha com os controles reais de Início sem abrir o vault.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),lucide=require('lucide')
const js=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const visual=js.match(/const visualCSS520=`([\s\S]*?)\n`/)[1]
const homeStart=js.indexOf('.ph-home.ph-home .ph-section.homeSection291{'),homeEnd=js.indexOf('.ph-home .copy650 small:empty',homeStart)
assert(homeStart>=0&&homeEnd>homeStart)
const homeCSS=js.slice(homeStart,homeEnd)
const icon=(key,classes='',tint='var(--text-muted)')=>{
 const nodes=lucide[key].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
 return '<button class="pd-control '+classes+'" style="--ph-ink:'+tint+'" type="button" aria-label="'+key+'"><span class="ph-icon" style="color:currentColor"><svg class="svg-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">'+nodes+'</svg></span></button>'
}
const home=['Curadoria','Lançamentos'].map(name=>'<div class="ph-section homeSection291"><span>'+name+'</span><div class="homeTools291">'+icon('LayoutGrid','homeFilter291')+icon('Tags','ph-action')+icon('Clock','ph-action homeDeferred291')+'</div></div>').join('')
const items=[['Edições','SlidersHorizontal','var(--text-muted)'],['Resenha','Feather','#e1b767'],['Histórico','ListPlus','#71bba8'],['Anotações','StickyNote','#b58af9']]
const sections=items.map(([name,key,tint])=>'<div class="ph-section section520"><span>'+name+'</span>'+icon(key,'ph-action',tint)+'</div>').join('')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({hasTouch:touch})
   await page.setContent('<body class="theme-dark"><main class="ph-home">'+home+sections+'</main></body>')
   await page.addStyleTag({content:'*{box-sizing:border-box;transition:none!important;animation:none!important}body{margin:0;font:14px sans-serif;--text-muted:#928f8b;--background-primary:#100f0f;--background-modifier-border:#292828}main{max-width:640px;margin:auto}'+css+'\n'+visual+'\n'+homeCSS+'\n@media(pointer:coarse){body .ph-home button{min-height:34px!important}}'})
   for(const width of [320,768,1210]){
    await page.setViewportSize({width,height:750})
    const {refs,metrics}=await page.evaluate(()=>{
     const box=el=>el.getBoundingClientRect(),style=el=>getComputedStyle(el)
     const refs=[...document.querySelectorAll('.homeTools291 button')].map(el=>[box(el).width,box(el).height])
     const center=(x,y)=>Math.abs(x.x+x.width/2-y.x-y.width/2)<=.5&&Math.abs(x.y+x.height/2-y.y-y.height/2)<=.5
     const metrics=[...document.querySelectorAll('.section520')].map(el=>{
      const button=el.querySelector('button'),svg=button.querySelector('svg'),b=box(button),h=box(el),skin=style(button)
      const gap=parseFloat(getComputedStyle(el,'::after').marginInlineEnd)-b.width
      const border=['Top','Right','Bottom','Left'].every(k=>skin['border'+k+'Style']==='solid'&&skin['border'+k+'Width']==='1px'&&skin['border'+k+'Color']===style(svg).color)
      const glyph=svg.getBBox(),v=svg.viewBox.baseVal
      const aligned=center(box(el.querySelector('span')),h)&&center(box(svg),b)&&center(glyph,v)
      const target=!matchMedia('(pointer:coarse)').matches||document.elementFromPoint(b.left-3,b.top+b.height/2)===button
      return {size:[b.width,b.height],center:aligned,right:Math.abs(b.right-h.right)<1,clear:gap===10,border,target,color:style(svg).color}
     })
     return {refs,metrics}
    })
    assert.equal(refs.length,6)
    for(const size of refs)assert.deepEqual(size,[26,26])
    assert.equal(new Set(metrics.map(m=>m.color)).size,4)
    for(const [i,{color,...m}] of metrics.entries())assert.deepEqual(m,{size:refs[0],center:true,right:true,clear:true,border:true,target:true},JSON.stringify({touch,width,section:items[i][0],m,color}))
   }
   await page.close()
  }
  console.log('Ficha · 24 medições de tamanho, alinhamento, bordas e separadores em relação ao Início')
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1})

'use strict'
// node tools/testar-10314-selos.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2],'utf8'),css=fs.readFileSync(process.argv[3],'utf8')
const lacre=source.match(/const affinitySealCSS963=`([\s\S]*?)`/)[1]
const global=source.match(/^:is\(\.ph-home,\.ph-form,\.ph-tiles,\.ph-bar,\.ph-form-modal\) :is\(button,a,summary,\[role=button\],input,textarea,select\):[^\n]+\{\n[^}]+\}/m)[0]
// Verificações estáticas independentes do navegador: a exclusão não aumenta
// a especificidade dos seletores que ainda regem todos os outros controles.
assert.match(global,/:where\(:not\(\.recommendScore370\)\):is\(:hover,:focus-visible,:active\)/)
assert.match(css,/:where\(:not\(\.recommendScore370\)\):is\(:hover,:focus-visible,:active\)\{border-color:#9977c8!important;background-color:#b58af912!important;filter:brightness\(1\.18\)\}/)
assert.match(lacre,/\.recommendScore370:is\(:hover,:focus-visible,:active\)\{background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;filter:drop-shadow\(0 2px 3px #000b\) drop-shadow\(0 0 4px color-mix\(in srgb,var\(--score370\) 70%,transparent\)\)/)
assert.match(lacre,/@media\(prefers-reduced-motion:no-preference\) and \(any-pointer:fine\)\{[\s\S]*?animation:lacre372 220ms ease-in-out 1\}/)
assert.match(lacre,/@keyframes lacre372\{0%,100%\{transform:rotate\(5deg\)\}20%,60%\{transform:rotate\(-3deg\)\}40%,80%\{transform:rotate\(10deg\)\}\}/)
assert.equal((source.match(/affinitySeal963\(/g)||[]).length,4,'Função única e três pontos de renderização')
assert.match(source,/score\.setAttribute\('role','button'\);score\.setAttribute\('tabindex','0'\)/)
if(process.argv.includes('--static')){
 console.log('OK · Lacres · regras estáticas, especificidade, contorno e animação preservados')
 process.exit(0)
}
const {chromium}=require('playwright')
const fixture='<main class="ph-home"><button id="normal">Abrir</button><section class="recommend370"><div><span role="button" tabindex="0" class="recommendScore370" style="--score370:#92bc7c">4.5</span></div></section><section class="buy290"><div><span role="button" tabindex="0" class="recommendScore370 affinityBuy963" style="--score370:#d0a85e">3.7</span></div></section><section class="workStats963"><span role="button" tabindex="0" class="recommendScore370 affinityDetail963" style="--score370:#d37a77">2.5</span></section></main>'
const properties=el=>{let st=getComputedStyle(el);return {bg:st.backgroundColor,filter:st.filter,animation:st.animationName,outline:st.outlineStyle,clip:getComputedStyle(el,'::before').clipPath,width:st.width,height:st.height}}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for (const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({viewport:{width:1000,height:700},reducedMotion})
   await page.setContent(fixture)
   await page.addStyleTag({content:css+'\n'+global+'\n'+lacre+'\nmain{padding:40px}section{margin:50px;width:220px;position:relative;height:60px;overflow:visible}section>div{position:relative;height:60px}'})
   for(const badge of await page.locator('.recommendScore370').all()){
    await page.mouse.move(800,600)
    await page.waitForTimeout(250)
    const before=await badge.evaluate(properties)
    assert.equal(before.bg,'rgba(0, 0, 0, 0)')
    assert.match(before.clip,/^polygon\(/)
    await badge.hover()
    const active=await badge.evaluate(properties)
    assert.equal(active.animation,reducedMotion==='reduce'?'none':'lacre372')
    assert.equal(active.bg,'rgba(0, 0, 0, 0)')
    await page.waitForTimeout(250)
    const hovered=await badge.evaluate(properties)
    assert.equal(hovered.bg,'rgba(0, 0, 0, 0)')
    assert.equal((hovered.filter.match(/drop-shadow/g)||[]).length,2)
    assert.notEqual(hovered.filter,before.filter)
    assert.equal(hovered.clip,before.clip)
    assert.equal(hovered.width,before.width);assert.equal(hovered.height,before.height)
   }
   const normal=page.locator('#normal');await normal.hover();await page.waitForTimeout(250)
   const hovered=await normal.evaluate(properties)
   assert.notEqual(hovered.bg,'rgba(0, 0, 0, 0)')
   assert.match(hovered.filter,/brightness/)
   await normal.focus();await page.keyboard.press('Tab');await page.waitForTimeout(250)
   const focused=await page.locator('.recommendScore370').first().evaluate(properties)
   assert.equal(focused.bg,'rgba(0, 0, 0, 0)')
   assert.equal(focused.outline,'none')
   assert.equal((focused.filter.match(/drop-shadow/g)||[]).length,3)
   await page.close()
  }
 }finally{await browser.close()}
}
run().then(()=>console.log('OK · Lacres · contorno, movimento, foco e hover isolado em três contextos')).catch(e=>{console.error(e);process.exitCode=1})

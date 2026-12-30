'use strict'
// node tools/testar-999-falhas-interface.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-989-compacto.cjs'),'utf8')
const {source,icons,host,marker,css}=Function('require','__dirname',setup.slice(0,setup.indexOf('const inspect=root=>'))+'\nreturn {source,icons,host,marker,css}')(require,__dirname)
const fixture999=String.raw`
const n999=562-[...docs.values()].filter(x=>target552(x.m)).length
for(let i=1;i<=n999;i++)add('falha'+i,'work','Exemplo '+i,{format:'Série',language:'pt',tv174:20000+i})
const rows999=[...docs.values()].filter(x=>target552(x.m))
const good999=()=>({at:Date.now(),id:'confirmado'})
d.settings.dates550=Object.fromEntries(rows999.map(x=>[key550(x.m),good999()]))
window.fixture.update999=(running,remaining,delayed=false)=>{
 const now=Date.now(),cache=d.settings.dates550
 for(let i=1;i<=2;i++)cache[key550(docs.get('Obras/falha'+i+'.md').m)]=i>remaining?good999():{
  failed541:now,next999:delayed?now+60000:0,source999:i===1?'TVmaze':'https://forbidden/',
  issue999:i===1?'timeout':'forbidden',error:'forbidden'
 }
 ;(d.releaseState550??={}).scanning540=running
 d.releaseState550.lifeProgress540?.()
}
window.fixture.update999(true,2)
`
const program=source.replace(marker,fixture999+'\n'+marker)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1280,390]){
   const touch=width<500
   const page=await browser.newPage({viewport:{width,height:900},isMobile:touch,hasTouch:touch})
   await page.route('**/*',r=>r.abort())
   await page.setContent(host)
   await page.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
   await page.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
   await page.evaluate(()=>fixture.inspect())
   const diag=page.locator('.diag230'),line=diag.locator('.dates542').filter({hasText:'Datas de Lançamento'})
   const trigger=line.locator('.fail999'),list=diag.locator('.fail-list999')
   assert.match(await line.innerText(),/560\s*\/\s*562/)
   assert.equal(await trigger.innerText(),'2 em Nova Tentativa')
   assert(!await list.isVisible())
   if(touch)await trigger.tap()
   else await trigger.press('Enter')
   assert.equal(await list.locator('div').count(),2)
   assert.match(await list.innerText(),/Exemplo 1 · TVmaze · Tempo Esgotado/)
   assert.match(await list.innerText(),/Exemplo 2 · Consulta Incompleta/)
   assert.doesNotMatch(await list.innerText(),/https|forbidden/i)
   await page.evaluate(()=>fixture.update999(true,2,true))
   assert.equal(await trigger.innerText(),'2 com Falha')
   await page.evaluate(()=>fixture.update999(false,1))
   assert.equal(await trigger.innerText(),'1 com Falha')
   assert.equal(await list.locator('div').count(),1)
   assert.match(await line.innerText(),/561\s*\/\s*562/)
   assert.equal(await line.locator('button').innerText(),'Retomar')
   await trigger.press('Space')
   assert(!await list.isVisible())
   await trigger.click()
   await page.evaluate(()=>fixture.update999(false,0))
   assert(!await trigger.isVisible()&&!await list.isVisible())
   assert.match(await line.innerText(),/562\s*\/\s*562/)
   await page.close()
  }
  console.log('Falhas de lançamento · 560/562, toque, teclado, motivos locais e recuperação gradual.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

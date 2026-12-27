'use strict'
// node tools/testar-821-interface.cjs main.js [phantasmagoria.css]
// Vault sintético em modo offline. Capturas opcionais em PH_SHOTS.
const path=require('node:path')
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8'),base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8'),wrapper=fs.readFileSync(require.resolve('./testar-810-interface.cjs'),'utf8')
const {harness,launch,style,icons}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
const setup=String.raw`
const docs=Array.from({length:65},(_,i)=>{
 const m={title:'Teste '+i,format:'Livro',type:'work',partner240:!!(i%2),tags:['tema/drama']}
 const f={path:'Obras/Teste '+i+'.md',stat:{mtime:i,ctime:i,size:i},raw:writeDoc(m,'PRIVATE')}
 return {f,m}
})
fixtureVault.getMarkdownFiles=()=>docs.map(d=>d.f)
fixtureVault.read=async f=>f.raw
Object.assign(sync,{pending:1,configured:true,conflicts:[{},{}],error:'PRIVATE'})
window.fixture.open=async()=>{
 const dialog=await exportCatalog352(d)
 if(!dialog)throw Error(notifications.join(', '))
 const x=dialog.modalEl.createEl('button',{cls:'modal-close-button',text:'×',attr:{type:'button','aria-label':'Fechar Janela'}})
 x.style.cssText='position:absolute;right:12px;top:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center'
 x.onclick=()=>dialog.close()
}
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',setup)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const [width,touch] of [[1210,true],[390,true],[1210,false],[390,false]]){
  const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1,offline:true})
  const errors=[]
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent(wrapper.match(/await p\.setContent\('([^']+)'\)/)[1])
  if(process.argv[3])await p.addStyleTag({content:fs.readFileSync(process.argv[3],'utf8')})
  await p.addStyleTag({content:'body{--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  await p.evaluate(()=>window.fixture.open())
  const box=p.locator('.modal'),area=box.locator('textarea')
  const run=async name=>{const b=box.getByRole('button',{name,exact:true});await(touch?b.tap():b.click())}
  const signature=width+'-'+(touch?'toque':'desktop')
  for(const [i,name] of ['Projeto','JSON completo','TXT','Projeto'].entries()){
   await run(name)
   const value=await area.inputValue()
   if(i===2)assert(value.startsWith('PHANTASMAGORIA'))
   else assert.equal(JSON.parse(value).schema,i===1?'phantasmagoria/catalog-snapshot/1':'phantasmagoria/index/2')
   assert(!value.includes('PRIVATE'))
   const info=await box.locator('small').nth(1).innerText()
   assert(info.includes('Offline')&&info.includes('Pendentes')&&info.includes('Conflitos')&&info.includes('Falha'))
   if(process.env.PH_SHOTS&&(i===0||i===2))await box.screenshot({path:path.join(process.env.PH_SHOTS,'export-'+signature+'-'+i+'.png')})
   const overflow=await box.evaluate(el=>{
    const parent=el.getBoundingClientRect()
    const over=[el,...el.querySelectorAll('button,small,.ph-foot,textarea')].filter(x=>{
     const r=x.getBoundingClientRect()
     return r.left<parent.left-1||r.right>parent.right+1||r.bottom>parent.bottom+1||(x.tagName!=='TEXTAREA'&&x.scrollWidth>x.clientWidth+1)||(x.tagName==='BUTTON'&&x.scrollHeight>x.clientHeight+1)
    })
    return over.map(x=>[x.tagName,x.className,x.clientWidth,x.scrollWidth])
   })
   assert.deepEqual(overflow,[])
  }
  await run('Fechar Janela')
  assert.deepEqual(errors,[])
  console.log(signature,'OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

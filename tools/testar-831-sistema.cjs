'use strict'
// node tools/testar-831-sistema.cjs main.js [phantasmagoria.css]
// Somente dados sintéticos. Sem rede, token ou imagens reais.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
// Exercita o trecho real da página sem abrir cada ferramenta ou disparar consultas.
const start995=source.indexOf(" const opts=bar();opts.addClass('ph-options')")
const end995=source.indexOf(" section3(root,'Preferências');",start995)
assert(start995>0&&end995>start995)
const fixture=String.raw`
window.order995=withInstaller=>{
 const host=document.body.createDiv({cls:'ph-home p140'})
 const bar=()=>host.createDiv({cls:'ph-bar'})
 const calls=[],core={app:{vault:{getMarkdownFiles:()=>withInstaller?[{path:'Phantasmagoria-9.9.4-Instalador.md'}]:[]}},openNative:f=>calls.push(f.path)}
 const openDiagnostics800=()=>calls.push('diag'),checkLinks831=c=>calls.push(c===core&&'links'),
 storage830=c=>calls.push(c===core&&'storage'),exportCatalog352=c=>calls.push(c===core&&'export'),
 apiSettings986=app=>calls.push(app===core.app&&'access'),panel140=(c,title)=>calls.push(c===core&&title)
 ;(function(){
 ${source.slice(start995,end995)}
 }).call(core)
 const rows=Array.from(host.children,row=>Array.from(row.querySelectorAll('button'),b=>{
  b.click()
  return {name:b.textContent.trim(),top:b.offsetTop}
 }))
 host.remove()
 return {rows,calls}
}
window.panel831=mode=>{
 d.catalog140={date:'2026-12-01T12:00:00Z',summary:['Alfa · 120 ISBNs','Beta · 87 ISBNs']}
 refresh140=async(_d,notify)=>{notify('Alfa · Página 1');return '3 novas edições · 1 atualizada\nCatálogo Complementar · Revisão 1\nAlfa · 120 ISBNs\nBeta · 87 ISBNs'}
 release153=async()=>({version:VERSION140,id:'phantasmagoria-core'})
 panel140(d,mode)
}
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;width:min(560px,95vw);height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:var(--background-primary);box-shadow:0 6px 26px #000b,0 0 0 100vmax #0008;border:1px solid var(--background-modifier-border);border-radius:24px}.modal-title{font-size:14px;font-weight:550;margin-bottom:12px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  for(const legacy of [false,true]){
   const {rows,calls}=await p.evaluate(legacy=>window.order995(legacy),legacy)
   const expected=[['Diagnóstico','Verificar Links','Otimizar Armazenamento','Exportar Acervo'],['Verificar Atualizações','Atualizar Catálogo','APIs','Backup e Recuperação']]
   if(legacy)expected.push(['Instalador'])
   assert.deepEqual(rows.map(row=>row.map(b=>b.name)),expected)
   if(width===1210)for(const row of rows)assert.equal(new Set(row.map(b=>b.top)).size,1)
   assert.deepEqual(calls,['diag','links','storage','export','Verificar Atualizações','Atualizar Catálogo','access','Backup e Recuperação',...(legacy?['Phantasmagoria-9.9.4-Instalador.md']:[])])
  }
  for(const mode of ['Atualizar Catálogo','Backup e Recuperação','Verificar Atualizações']){
   await p.evaluate(m=>window.panel831(m),mode)
   const panel=p.locator('.system831')
   await panel.waitFor()
   assert.equal(await panel.locator('details,summary').count(),0)
   assert(await panel.evaluate(x=>x.scrollWidth<=x.clientWidth+1))
   const recovery=panel.getByRole('button',{name:'Vínculos Locais',exact:true})
   assert.equal(await recovery.count(),Number(mode==='Backup e Recuperação'))
   if(mode==='Backup e Recuperação'){
    await recovery.click()
    const view=p.locator('.local984')
    await view.waitFor({timeout:3000})
    assert.equal(await view.locator('details,summary').count(),0)
    assert.equal(await view.locator('button:visible').count(),2)
    assert(await view.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await p.evaluate(()=>fixture.opened.at(-1).close())
   }
   if(process.env.PH_SHOTS)await p.locator('.modal').last().screenshot({path:process.env.PH_SHOTS+'/'+mode.split(' ')[0]+width+'.png'})
   await p.evaluate(()=>fixture.opened.at(-1).close())
  }
  assert.deepEqual(errors,[]);console.log(width,'Sistema OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-822-diagnostico.cjs main.js [phantasmagoria.css]
// Somente dados sintéticos. Sem rede, token ou área de transferência do computador.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{
 const lucide=require('lucide')
 for(const name of ['bot','calendar-days','calendar','calendar-clock','chevron-left','chevron-right','list-checks','file-output','refresh-cw','arrow-up-right'])icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
}catch{}
const fixture=String.raw`
const docs=new Map()
const picture={path:'Anexos/Capas/privado.jpg',extension:'jpg'}
const add=(id,type,title,other={})=>{
 const m={type,title,summary:'texto privado',...other}
 const dir=type==='ph-author'?'Autores':type==='work'?'Obras':'Coleções'
 const f={path:dir+'/'+id+'.md',basename:title,extension:'md',stat:{size:100,ctime:1,mtime:1}}
 docs.set(f.path,{f,m})
 ;(d.settings.syncIds800??={})[f.path]=id
}
const defaults={creator:'Autora',format:'Livro',total:150,language:'Português',publisher:'Editora',release:'2000',isbnUnavailable:true,tags:['tema/drama']}
for(let i=0;i<22;i++)add('book'+i,'work','Caderno '+(i+1),{...defaults,partner240:i===0})
add('saved','work','Com Capa',{...defaults,cover:'[['+picture.path+']]'})
add('later','work','Adiado',defaults)
d.settings.snoozed661=[{path:'Obras/later.md',reason:'Falta preencher · capa',until:Date.now()+300000}]
add('auto','collection','Automática',{...defaults})
add('a','ph-author','Autora',{birthUnknown:true})
add('b','ph-author','Companhia',{birthUnknown:true,organization:true,country:'Brasil'})
add('none','ph-author','Sem Foto',{portraitUnknown200:true})
add('missing','work','Edição Especial',{...defaults,cover:'[[Anexos/Capas/faltante.jpg]]',isbnUnavailable:false,isbn:'9788535909555',edition:'Outra',rating:4})
const read=async f=>'---\n'+JSON.stringify(docs.get(f.path).m)+'\n---\n\nNota privada\n'
Object.assign(fixtureVault,{getMarkdownFiles:()=>[...docs.values()].map(o=>o.f),getFiles:()=>[...fixtureVault.getMarkdownFiles(),picture],getAbstractFileByPath:p=>p===picture.path?picture:docs.get(p)?.f,read,cachedRead:read})
Object.assign(fixtureApp.metadataCache,{getFileCache:f=>({frontmatter:docs.get(f.path)?.m}),getFirstLinkpathDest:p=>fixtureVault.getAbstractFileByPath(p)})
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async raw=>calls.push(raw)}})
Object.assign(window.fixture,{inspect:()=>inspectVault(d,null,null,{mode:'Tudo'}),docs,change(){docs.get('Obras/missing.md').f.stat.mtime++}})
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,390,320]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;width:min(560px,95vw);height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:var(--background-primary);box-shadow:0 6px 26px #000b,0 0 0 100vmax #0008;border:1px solid var(--background-modifier-border);border-radius:24px}.modal-title{font-size:14px;font-weight:550;margin-bottom:12px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  await p.evaluate(()=>fixture.inspect())
  const diag=p.locator('.diag230'),batch=diag.locator('.diag-batch230')
  const click=x=>touch?x.tap():x.click()
  const btn=(el,name)=>el.getByRole('button',{name,exact:true})
  const action=btn(batch,'Copiar Pedido para IA')
  const shot=async name=>{if(process.env.PH_SHOTS)await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}
  const fits=async()=>assert(await batch.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'layout '+width)
  const master=batch.locator('input[type=checkbox]'),first=diag.locator('.diag-alert:visible input[type=checkbox]').first()
  const filter=diag.locator('.tools200 input').first(),mode=diag.locator('.tools200 select')
  const read=async()=>{
   const n=await p.evaluate(()=>fixture.calls.length)
   await click(action)
   const calls=await p.evaluate(()=>fixture.calls)
   assert.equal(calls.length,n+1)
   assert.equal(await p.locator('.modal').count(),1)
   const prompt=calls.at(-1)
   assert.match(prompt,/"op":"assets"/)
   const data=prompt.split('\n').at(-1)
   assert.doesNotMatch(data,/Obras\/|Anexos\/|Autores\/|\.md|\.jpg|partner|privad|rating|partner240|["']replace["']/i)
   return JSON.parse(data)
  }
  assert(await action.isVisible())
  assert.equal(await action.textContent(),'')
  assert.equal(await action.locator('svg').count(),1)
  assert.equal(await diag.getByText('Completar Imagens').count(),0)
  assert(await btn(batch,'Resolver Tudo').isVisible())
  await fits()
  await shot('diag')
  const all=await read()
  assert.deepEqual(all.assets.map(t=>t.id).sort(),[...Array.from({length:22},(_,i)=>'book'+i),'missing','a','b'].sort())
  assert.equal(all.assets.find(t=>t.id==='b').organization,true)
  assert.equal(all.assets.filter(t=>t.field==='portrait').length,2)
  assert(!all.sync)
  await click(master)
  assert(await btn(batch,'Resolver Tudo').isVisible())
  assert.equal(await batch.locator('button[data-icon=clock]:visible').count(),1)
  assert.deepEqual(await read(),all)
  await fits()
  await click(master)
  await click(first)
  assert(await btn(batch,'Resolver Seleção').isVisible())
  await fits()
  await shot('selected')
  await filter.fill('Autora')
  assert(await btn(batch,'Resolver Visíveis').isVisible())
  await click(first)
  const both=await read()
  assert.deepEqual(both.fixes.map(t=>t.fields),[['country']])
  assert.deepEqual(both.assets.map(t=>[t.id,t.field]),[['a','portrait']])
  await fits()
  await shot('autoria')
  await mode.selectOption('Imagens')
  const pics=await read()
  assert.deepEqual(Object.keys(pics),['assets'])
  await filter.fill('')
  assert.deepEqual((await read()).assets,all.assets)
  await filter.fill('Automática');assert(!await action.isVisible())
  await filter.fill('Companhia');assert(await action.isVisible())
  assert.deepEqual((await read()).assets.map(t=>t.id),['b'])
  await filter.fill('Edição Especial')
  const [edition]=(await read()).assets
  assert.equal(edition.id,'missing')
  const n=await p.evaluate(()=>fixture.calls.length)
  await p.evaluate(()=>fixture.change())
  await click(action)
  assert.equal(await p.evaluate(()=>fixture.calls.length),n)
  assert(await action.isDisabled())
  await filter.fill('Autora')
  await p.evaluate(async()=>{
   fixture.opened.at(-1).close()
   for(const key of fixture.docs.keys())if(!['Autores/a.md','Obras/saved.md'].includes(key))fixture.docs.delete(key)
   fixture.d.settings.snoozed661=[]
   await fixture.inspect()
  })
  assert.match(await diag.locator('.diag-top230').textContent(),/2 Fichas · 1 Alerta/)
  await click(master)
  assert(await btn(batch,'Resolver Tudo').isEnabled())
  assert.equal(await batch.locator('button[data-icon=clock]:visible').count(),0)
  assert.deepEqual(await read(),both)
  await shot('single')
  await click(btn(diag,'Exportar'))
  const report=p.locator('.modal').last(),copy=btn(report,'Copiar Pedido')
  await click(copy)
  assert.deepEqual(JSON.parse((await p.evaluate(()=>fixture.calls.at(-1))).split('\n').at(-1)),both)
  await click(report.locator('input.names222'))
  assert(await copy.isDisabled())
  await p.evaluate(()=>fixture.opened.at(-1).close())
  await p.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('blocked')})
  await click(action)
  const area=p.locator('.modal textarea')
  assert.match(await area.inputValue(),/"op":"assets"/)
  assert(await area.evaluate(e=>e.readOnly&&e.selectionEnd===e.value.length))
  await click(btn(p.locator('.modal').last(),'Fechar'))
  assert(await diag.isVisible())
  assert.deepEqual(errors,[])
  await p.close()
  console.log('PASS',width,'· Diagnóstico, toque, seleção, filtros, metadados e imagens, cópia bloqueada e revisão')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

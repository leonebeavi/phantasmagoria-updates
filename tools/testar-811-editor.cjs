'use strict'
// node tools/testar-811-editor.cjs main.js [phantasmagoria.css]
// Usa a Entry real com arquivos simulados. Sem acesso ao disco do vault ou à rede.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{for(const key of ['tags','x','rotate-ccw','search','file-text','sliders-horizontal'])icons[key]=require('lucide')[key.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]}catch{}
const fixture=String.raw`
const reg={
 a:{name:'Memória cultural',definition:'A lembrança é central na narrativa.',aliases:['Recordação']},
 b:{name:'Sonhos de verão',definition:'Um sonho em pleno verão.'},
 c:{name:'Teatro e cinema',definition:'A relação da arte com o cotidiano.'}
}
for(let i=0;i<157;i++)reg['d'+i]={name:'Tema de teste '+i,definition:'Exemplo '+i}
const work=(title,tags,meta={})=>({f:{path:'Obras/'+title+'.md',basename:title,stat:{mtime:100},extension:'md'},m:{type:'work',title,format:'Livro',total:200,tags:['tema/drama'],status:states[1],date:date(),semanticIds:tags,...meta}})
const rows=[
 work('Título A',['a']),
 work('Título B',[],{collection:'Saga.md'}),
 work('Título C',['c'],{format:'Série',seasons:{1:4,2:4},total:4,season:1}),
 {f:{path:'Saga.md',basename:'Saga',stat:{mtime:1}},m:{title:'Saga',type:'collection',format:'Livro',collectionMode:'serial',semanticMode:'shared',semanticIds:['b']}},
 work('Título D',[],{format:'LEGO'}),
 work('Título E',['c'],{work700:'teste',edition700:'raiz',hub700:['raiz','outra']}),
 work('Título F',[],{work700:'teste',edition700:'outra'})
]
const files=new Map(rows.map(x=>[x.f.path,'---\n'+JSON.stringify(x.m)+'\n---\n']))
const storage=new Map()
Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),clear:()=>storage.clear()}})
d.settings.semantic810=reg;d.rows=()=>rows
fixtureApp.metadataCache.getFileCache=f=>({frontmatter:rows.find(x=>x.f===f)?.m})
Object.assign(fixtureVault,{
 getAbstractFileByPath:p=>rows.find(x=>x.f.path===p)?.f,
 getMarkdownFiles:()=>rows.map(x=>x.f),
 read:async f=>files.get(f.path),
 cachedRead:async f=>files.get(f.path),
 process:async(f,fn)=>{files.set(f.path,fn(files.get(f.path)));return files.get(f.path)}
})
Object.assign(window.fixture,{
 create9810(){
  while(opened.length)opened.at(-1).close()
  storage.clear() // Começa o cadastro em um dispositivo simulado sem rascunhos.
  fixtureVault.adapter={exists:async p=>files.has(p)}
  fixtureVault.createFolder=async()=>{}
  fixtureVault.create=async(path,s)=>{
   files.set(path,s)
   if(path.startsWith('Obras/'))window.filled9810=splitDoc(s).m
   return {path,stat:{mtime:Date.now()}}
  }
  fixtureApp.loadLocalStorage=k=>storage.get(k)
  fixtureApp.saveLocalStorage=(k,v)=>storage.set(k,v)
  d.refresh=()=>{};d.openNative=async()=>{}
  const e=new Entry(d,'obra')
  e.seed1516={title:'Gleipnir Vol. 1',format:'Mangá',isbn:'9781632367631',creator:'Sun Takeda',volume:1,release:'2019'}
  e.open()
 },
 edit(i){
  while(opened.length)opened.at(-1).close()
  const x=rows[i]
  const e=new Entry(d,x?.m.type||'work',x?.f)
  e.open()
 },
 draft:()=>opened.at(-1).extra.read().semanticDraft810,
 saved:i=>splitDoc(files.get(rows[i].f.path)).m
})
window.fixture.edit(0)
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,664,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:width===1210?834:970},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(3000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#928f8b;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#b58af9;background:#100f0f;color:#cecdc3;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #292828;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:10px 5px auto;max-height:94vh;width:min(960px,95vw);overflow:auto;margin:auto;z-index:99;padding:16px;background:#100f0f;border:1px solid #292828;box-shadow:0 6px 26px #000b;border-radius:24px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const modal=p.locator('.modal').last(),panel=modal.locator('.tagPanel811'),tabs=modal.locator('.switch520')
  const act=x=>touch?x.tap():x.click(),click=(scope,name)=>act(scope.getByRole('button',{name,exact:true}))
  const shot=async name=>{if(process.env.PH_SHOTS){await p.waitForTimeout(220);await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}}
  const edit=i=>p.evaluate(n=>fixture.edit(n),i)
  const draft=()=>p.evaluate(()=>fixture.draft())
  const field=name=>panel.getByLabel(name,{exact:true})
  const selected=()=>panel.locator('.picked811').innerText()
  const check=async()=>{
   assert.equal(await p.locator('.modal').count(),1)
   assert.equal(await modal.locator('.ph-fields').isVisible(),false)
   assert.deepEqual(await panel.evaluate(el=>[el,...el.querySelectorAll('div,button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className)),[])
   assert.ok(await modal.getByRole('button',{name:'Salvar',exact:true}).isVisible())
  }
  try{
   await tabs.waitFor()
   assert.deepEqual(await tabs.locator('button').allTextContents(),['Ficha','Ações da Obra'])
   assert.equal(await panel.count(),0)
   await shot('ficha')
   await click(tabs,'Ações da Obra')
   await shot('acoes')
   await click(tabs,'Ficha')
   for(const i of [1,2,4,6]){
    await edit(i);await tabs.waitFor()
    assert.deepEqual(await tabs.locator('button').allTextContents(),['Ficha','Ações da Obra'])
    assert.equal(await panel.count(),0)
   }
   await edit(3);await click(tabs,'Tags')
   assert(await field('Classificação').isDisabled())
   assert.equal(await field('Classificação').inputValue(),'shared')
   await click(tabs,'Ficha')
   await p.locator('.compositionRow352 select').last().selectOption('independent')
   await click(tabs,'Tags')
   assert(await field('Classificação').isEnabled())
   await field('Classificação').selectOption('individual')
   assert.equal((await draft()).semanticMode,'individual')
   await check()
   await shot('colecao')
   await click(panel,'Memória Cultural')
   await click(tabs,'Ficha');await click(tabs,'Tags')
   assert.equal((await draft()).semanticMode,'individual')
   assert.deepEqual((await draft()).semanticIds,['b','a'])
   assert(await panel.locator('.picked811 button').first().evaluate(b=>b.offsetHeight>=24&&b.offsetHeight<=30))
   await field('Buscar Tag ou Sinônimo').fill('recordacao')
   await click(panel,'Remover Memória Cultural')
   assert.equal(await panel.locator('.choices811 button').count(),1)
   await edit(-1);await click(tabs,'Tags')
   assert.equal(await tabs.locator('button:visible').count(),2)
   await click(panel,'Sonhos de Verão')
   assert.deepEqual((await draft()).semanticIds,['b'])
   assert.deepEqual(await p.evaluate(()=>fixture.saved(0).semanticIds),['a'])
   // Recuperação de uma seleção feita em Editar Obra antes da atualização.
   await edit(0);await tabs.waitFor()
   await p.evaluate(()=>{
    const e=fixture.opened.at(-1)
    e.extra.restore({...e.extra.read(),semanticDraft810:{semanticIds:['b','a'],semanticMode:'',semanticParts:{}}})
    e.persist()
   })
   await edit(0);await click(tabs,'Tags')
   assert.deepEqual((await draft()).semanticIds,['b','a'])
   await click(modal,'Salvar')
   await p.waitForFunction(()=>!fixture.opened.length)
   assert.deepEqual(await p.evaluate(()=>fixture.saved(0).semanticIds),['b','a'])
   await edit(0);await tabs.waitFor()
   assert.equal(await panel.count(),0)
   if(width===1024){
    await p.evaluate(()=>fixture.create9810())
    await click(modal,'Salvar')
    await p.waitForFunction(()=>window.filled9810)
    assert.deepEqual(await p.evaluate(()=>{const m=window.filled9810;return [m.publisher,m.language,m.total,m.release]}),['Kodansha','en',192,'2019'])
   }
   assert.deepEqual(errors,[])
   console.log('PASS '+width+' · Ficha, Ações, cadastro, coleção e rascunho de tags anterior à 8.1.4')
  }catch(err){console.error(await p.evaluate(()=>fixture.notifications));await shot('falha');throw err}
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

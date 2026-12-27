'use strict'
// node tools/testar-814-atalho.cjs main.js [phantasmagoria.css]
// A barra e a janela são as do plugin. A leitura e a escrita usam somente Markdown em memória.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{for(const key of ['tags','x','rotate-ccw','search','book-open','sliders-horizontal','home','star','layers','feather','sticky-note','list-plus','pencil','bookmark'])icons[key]=require('lucide')[key.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]}catch{}
const fixture=String.raw`
const reg={
 a:{name:'Memória cultural',definition:'A lembrança é central na narrativa.',aliases:['Recordação']},
 b:{name:'Sonhos de verão',definition:'Um sonho em pleno verão.'},
 c:{name:'Teatro e cinema',definition:'A relação da arte com o cotidiano.'}
}
for(let i=0;i<157;i++)reg['d'+i]={name:'Tema de teste '+i,definition:'Exemplo '+i}
const work=(title,semanticIds,extra={})=>({type:'work',format:'Livro',title,semanticIds,total:144,tags:['tema/drama','pessoal'],status:states[1],date:date(),extraLocal:'Outro campo local',...extra})
const data=[
 work('A Casa de Vidro',['a'],{review:'Texto local.',cover:'Capa local.jpg',rating:4}),
 work('A Torre',[],{collection:'Obras/Saga.md'}),
 work('A Ilha',['c'],{format:'Série',seasons:{1:4,2:4},total:4,season:1}),
 {type:'collection',title:'Saga',format:'Livro',collectionMode:'serial',semanticMode:'shared',semanticIds:['b']},
 work('Conjunto',[],{format:'LEGO'}),
 work('A Cidade',['c'],{work700:'teste',edition700:'raiz',hub700:['raiz','outra']}),
 work('A Cidade Especial',[],{work700:'teste',edition700:'outra'})
]
const files=data.map(m=>({path:'Obras/'+m.title+'.md',basename:m.title,stat:{mtime:1},extension:'md'}))
const content=m=>'---\n'+JSON.stringify(m)+'\n---\n# '+m.title+'\n\nComentário local de teste.\n'
const docs=new Map(files.map((f,i)=>[f.path,content(data[i])]))
const read=f=>splitDoc(docs.get(f.path)).m
const writes=[]
d.settings.semantic810=reg
d.rows=()=>files.map(f=>({f,m:read(f)}))
fixtureApp.metadataCache.getFileCache=f=>({frontmatter:read(f)})
Object.assign(fixtureVault,{
 getAbstractFileByPath:p=>files.find(f=>f.path===p),
 getMarkdownFiles:()=>files,
 read:async f=>docs.get(f.path),
 cachedRead:async f=>docs.get(f.path),
 process:async(f,fn)=>{
  const next=fn(docs.get(f.path))
  if(next!==docs.get(f.path)){writes.push(files.indexOf(f));docs.set(f.path,next)}
  return next
 }
})
Object.assign(fixturePanel,{native:true,tab:'Início',view:{containerEl:document.body}})
Object.assign(window.fixture,{
 writes,
 show(i){
  while(opened.length)opened.at(-1).close()
  fixturePanel.path=files[i].path
  d.drawBody24(fixturePanel)
 },
 snapshot:()=>files.map(f=>splitDoc(docs.get(f.path))),
 change(i,ids){const f=files[i];docs.set(f.path,content({...read(f),semanticIds:ids}))}
})
window.fixture.show(0)
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;obs.MarkdownRenderer={render:async(app,t,e)=>e.setText(t)};\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,499,390,350]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:width===1210?834:940},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#928f8b;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#b58af9;background:#100f0f;color:#cecdc3;font:14px system-ui;max-width:664px;margin:auto;padding:12px}*{box-sizing:border-box}button,input,select{color:inherit;border:1px solid #292828;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.view-header{display:flex;align-items:center;width:100%}.modal{position:fixed;inset:10px 5px auto;max-height:94vh;width:min(960px,95vw);overflow:auto;margin:auto;z-index:99;padding:16px;background:#100f0f;border:1px solid #292828;box-shadow:0 6px 26px #000b;border-radius:24px}</style><div class="view-header"><div class="view-header-title-container"></div></div><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const modal=p.locator('.tagWindow814').last(),panel=modal.locator('.tagPanel811'),bar=p.locator('.workBar520')
  const shortcut=bar.locator('button:has([data-icon="tags"])')
  const act=x=>touch?x.tap():x.click()
  const btn=name=>modal.getByRole('button',{name,exact:true})
  const shot=async name=>{if(process.env.PH_SHOTS){await p.waitForTimeout(160);await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}}
  const show=i=>p.evaluate(i=>fixture.show(i),i)
  const open=async()=>{await act(shortcut);await panel.waitFor()}
  const close=async name=>{await act(btn(name));await modal.waitFor({state:'detached'})}
  const snapshot=()=>p.evaluate(()=>fixture.snapshot())
  const field=name=>panel.getByLabel(name,{exact:true})
  const selected=()=>panel.locator('.picked811').innerText()
  const fits=async locator=>assert.deepEqual(await locator.evaluate(el=>[el,...el.querySelectorAll('div,button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[])
  try{
   await bar.waitFor()
   await shot('barra')
   const order=await bar.locator('button .ph-icon').evaluateAll(nodes=>nodes.map(n=>n.dataset.icon))
   assert.deepEqual(order.slice(0,5),['home','star','heart','tags','layers'])
   await fits(bar)
   assert.equal(await shortcut.innerText(),'')
   const expected=await snapshot()
   await open()
   await fits(modal)
   assert.equal(await panel.locator('.choices811 button').count(),159)
   assert.equal(await selected(),'Memória Cultural')
   assert.ok(await btn('Salvar').isDisabled())
   assert.ok(await panel.locator('.tagFind811 button').isHidden(),'A obra avulsa não deve mostrar Voltar a Herdar')
   await shot('tags')
   await act(btn('Sonhos de Verão'))
   assert.ok(await btn('Salvar').isEnabled())
   assert.deepEqual(await snapshot(),expected)
   await close('Fechar')
   await open()
   assert.equal(await selected(),'Memória Cultural')
   await act(btn('Remover Memória Cultural'))
   await field('Buscar Tag ou Sinônimo').fill('recordacao')
   assert.equal(await panel.locator('.choices811 button').count(),1)
   await act(btn('Memória Cultural'))
   await field('Buscar Tag ou Sinônimo').fill('verao')
   await act(btn('Sonhos de Verão'))
   await close('Salvar')
   expected[0].m.semanticIds=['a','b']
   assert.deepEqual(await snapshot(),expected)
   await show(1);await open()
   assert.equal(await selected(),'Sonhos de Verão')
   assert.equal(await panel.locator('.picked811 button').count(),0)
   await shot('heranca')
   await act(btn('Editar Coleção'))
   await btn('Remover Sonhos de Verão').waitFor()
   await act(btn('Memória Cultural'))
   await close('Salvar')
   expected[3].m.semanticIds=['b','a']
   assert.deepEqual(await snapshot(),expected)
   await show(2);await open()
   await field('Classificação').selectOption('individual')
   await field('Temporada').selectOption('2')
   await act(btn('Memória Cultural'))
   await field('Episódio').selectOption('3')
   await act(btn('Remover Teatro e Cinema'))
   assert.ok(await btn('Voltar a Herdar').isVisible())
   await fits(modal);await shot('serie')
   await close('Salvar')
   expected[2].m.semanticMode='individual'
   expected[2].m.semanticParts={s2:['c','a'],s2e3:['a']}
   assert.deepEqual(await snapshot(),expected)
   await show(4);assert.equal(await shortcut.count(),0)
   await show(6);await open()
   assert.equal(await selected(),'Teatro e Cinema')
   await act(btn('Memória Cultural'))
   await close('Salvar')
   expected[5].m.semanticIds=['c','a']
   assert.deepEqual(await snapshot(),expected)
   await show(0);await open()
   await act(btn('Remover Memória Cultural'))
   const notices=await p.evaluate(()=>{fixture.change(0,['c']);return fixture.notifications.length})
   await act(btn('Salvar'))
   await p.waitForFunction(n=>fixture.notifications.length>n,notices)
   assert.match(await p.evaluate(()=>fixture.notifications.at(-1)),/mudou/i)
   expected[0].m.semanticIds=['c']
   assert.deepEqual(await snapshot(),expected)
   assert.deepEqual(await p.evaluate(()=>fixture.writes),[0,3,2,5])
   assert.deepEqual(errors,[])
   console.log('PASS '+width+' · Barra, janela, cancelamento, salvamento, coleção, episódio, edição, conflito e campos locais')
  }catch(err){console.error(width,await p.evaluate(()=>fixture.notifications));await shot('falha');throw err}
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

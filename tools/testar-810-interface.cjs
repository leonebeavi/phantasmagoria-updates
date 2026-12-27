'use strict'
// node tools/testar-810-interface.cjs main.js [phantasmagoria.css]
// Reaproveita a simulação do Obsidian em 8.0. Sem token, rede ou arquivos de usuário.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{
 const lucide=require('lucide')
 for(const name of ['tags','pencil','merge','file-input','undo-2','arrow-up','arrow-down','link-2','chevron-left','book','book-open','book-text','book-open-text','gamepad-2','panels-top-left','clapperboard','library','tv','film','x','folder-open','check-check','search']){
  icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
 }
}catch{}
const fixture=String.raw`
const reg={
 a:{name:'Memória',definition:'A lembrança é central na narrativa.',aliases:['Recordação']},
 b:{name:'Esquecimento',definition:'A perda das lembranças sustenta o enredo.',related:{a:'A fronteira entre lembrar e esquecer.'}},
 c:{name:'Sonhos',definition:'A experiência onírica estrutura a obra.'}
}
// 160 conceitos sintéticos, incluindo exemplos longos e com partículas.
const subjects=['Arquitetura','Arte','Busca','Cultura','Descoberta','Exploração','Experiência','História','Imagem','Literatura','Música','Pesquisa','Pintura','Tecnologia','Travessia','Viagem']
const contexts=['da cidade','do futuro','no espaço','em família','na infância','na literatura','no mar','da natureza','na televisão','do tempo']
for(let i=0;i<156;i++)reg['d'+i]={name:subjects[Math.floor(i/10)]+' '+contexts[i%10],definition:'Exemplo '+i+'.'}
reg.d50.name='Exploração das fronteiras entre memória, sonho e imaginação na infância'
reg.z={name:'Zona de silêncio',definition:'Um espaço em que nenhum som pode ser ouvido.'}
const work=(title,tags,meta={})=>({f:{path:'Obras/'+title+'.md',basename:title,stat:{mtime:100}},m:{type:'work',title,format:'Livro',total:200,tags:['tema/drama'],status:states[1],date:date(),semanticIds:tags,...meta}})
const rows=[work('Caderno Azul',['a','b'],{collection:'Saga.md'}),work('Caderno Branco',['a'],{collection:'Saga.md'}),work('Caderno Cinza',['a','b']),work('Outra ficha',['c'],{partner240:true}),work('Título D',['c'],{format:'Série',seasons:{1:4,2:4},total:4,season:1})]
const groups=[{f:{path:'Saga.md',basename:'Saga',stat:{mtime:1}},m:{title:'Saga',type:'collection',format:'Livro',collectionMode:'serial',semanticMode:'individual'}}]
const formats=['Livro','Mangá','Filme','Série','Jogo']
const linked=Array.from({length:43},(_,i)=>{
 const tags=Array.from({length:1+i%12},(_,j)=>'d'+((i*7+j)%156))
 const title=i===0?'A ilha onde todos os relógios marcam uma hora diferente a cada noite':'Relato '+String(i+1).padStart(2,'0')
 return work(title,['z',...tags],{format:formats[i%formats.length]})
})
d.settings.semantic810=reg;d.rows=()=>[...groups,...rows,...linked]
d.draw=p=>d.drawBody24(p)
d.openNative=async f=>calls.push(f.path)
fixturePanel.tab='Sistema'
const api=window.fixture
Object.assign(sync,{v:fixtureVault,state:{},ready:true,canUndo:false,notify(){},dirty(){},recover:async()=>{},scan:async()=>({rows:d.rows()}),
 async commit(state,tx){
  calls.push(['commit',tx])
  for(const x of tx.settings)d.settings[x.key]=x.after
  this.state.undo=tx;this.canUndo=true
 }
})
Object.assign(api,{
 nav:fixturePanel,
 cloud(){
  d.rows=()=>[...groups,...rows]
  fixtureVault.cachedRead=async()=>'---\n{}\n---\n'
  d.settings.includePartner240=true
  Object.assign(fixturePanel,{tab:'Estatísticas',statsView31:'Afinidade',statsOwner31:'both',cat7:'Todas',skipPrefs30:true})
  api.redraw()
 },
 async realPreview(){
  const current={
   a:{name:'Memória',definition:'A lembrança é central na narrativa.'}
  }
  d.settings.semantic810=current
  const books=[
   work('A casa do lago',['a']),
   work('Relógios de inverno',['a']),
   {f:{path:'Coleções/Fragmentos.md',basename:'Fragmentos'},m:{title:'Fragmentos',type:'collection',format:'Livro',collectionMode:'serial'}},
   work('Fragmentos 1',[],{collection:'Coleções/Fragmentos.md',volume:1}),
   work('Fragmentos 2',[],{collection:'Coleções/Fragmentos.md',volume:2})
  ]
  const docs=books.map(({f,m},i)=>({f,m,id:'sample'+(i+1),raw:'---\n'+JSON.stringify(m)+'\n---\n\nTexto local.\n',table:m.type==='work'?'works':'collections'}))
  d.rows=()=>docs
  fixtureVault.getMarkdownFiles=()=>docs.map(x=>x.f)
  fixtureVault.read=async f=>docs.find(x=>x.f.path===f.path)?.raw
  fixtureVault.getAbstractFileByPath=path=>docs.find(x=>x.f.path===path)?.f||null
  Object.assign(sync,{state:{},canUndo:false})
  delete docs[1].m.semanticIds
  docs[1].raw='---\n'+JSON.stringify(docs[1].m)+'\n---\n\nTexto local.\n'
  const payload={schema:'phantasmagoria/2',op:'semantic',concepts:{...current,
   b:{name:'Esquecimento',aliases:['Amnésia'],definition:'A perda da memória orienta a narrativa.',related:{a:'Conceitos opostos no relato.'}},
   c:{name:'Sonhos',definition:'O universo onírico define a obra.'}
  },rows:docs.slice(0,3).map(({id,m},i)=>({id,title:m.title,semanticIds:[['a','b'],['c'],['b','c']][i],...(i===2?{semanticMode:'shared'}:i===0?{replace:true}:{})}))}
  Object.assign(fixturePanel,{tab:'Tags',tagQ810:''})
  api.redraw()
  await preview810(d,JSON.stringify(payload))
 },
 diagnose(){
  const messages=[]
  const test=Object.assign({},d.settings.semantic810,{x:{name:'Outro termo',definition:'Equivalência confirmada.',mergedInto:'a'}})
  diagnoseTags810({settings:{semantic810:test}},[...rows,work('Repetida',['a','x']),work('Órfã',['absent']),work('Vazia',[])],(f,text)=>messages.push([f?.basename,text]))
  return messages
 },
 async checkRegistry(){
  const original=d.settings.semantic810
  d.settings.semantic810={...original,duplicate:{name:'Recordação',definition:'Outra definição.'}}
  await inspectVault(d)
 }
})
api.redraw()
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,664,630,608,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:width===1210?834:970},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;width:min(560px,95vw);height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:var(--background-primary);box-shadow:0 6px 26px #000b,0 0 0 100vmax #0008;border:1px solid var(--background-modifier-border);border-radius:24px}.modal-title{font-size:14px;font-weight:550;margin-bottom:12px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const nav=p.locator('.ph-nav'),modal=p.locator('.modal').last(),host=p.locator('main')
  const pick=(where,name)=>where.getByRole('button',{name,exact:typeof name==='string'})
  const act=x=>touch?x.tap():x.click()
  const shot=async name=>{if(process.env.PH_SHOTS){await p.waitForTimeout(200);await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}}
  const fits=async (...nodes)=>{for(const x of nodes)assert(await x.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'layout '+width+' '+x)}
  const noClipping=async el=>{
   const cut=await el.evaluate(node=>[...node.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1).map(b=>b.textContent))
   assert.deepEqual(cut,[],'Corte em '+width+' px · '+cut.join(', '))
  }
  const navRows=()=>nav.evaluate(e=>new Set([...e.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().top))).size)
  const initial=await navRows()
  assert.equal(initial,width-24<=605?3:1)
  await act(pick(nav,'Tags'))
  await fits(host,nav)
  assert.equal(await pick(host,'Desfazer').count(),0)
  await p.evaluate(()=>{fixture.paint({configured:true,pending:1,state:{undo:{semantic810:true,settings:[],changes:[{label:'Teste de reversão'}]}},canUndo:true});fixture.redraw()})
  assert.equal(await navRows(),initial)
  const grid=host.locator('.tagGrid811'),cards=grid.locator('button.tagCard811'),bar=host.locator('.tagBar811')
  const search=bar.getByLabel('Buscar Tag ou Sinônimo')
  const close=()=>p.evaluate(()=>fixture.opened.at(-1).close())
  const position=()=>p.evaluate(()=>window.scrollY)
  const title=modal.locator('.modal-title')
  assert.equal(await cards.count(),160)
  assert.equal(await host.getByText(/^(Tags|Vocabulário.*|Ver Mais)$/i).filter({visible:true}).count(),0)
  assert.equal(await cards.first().locator('strong').innerText(),'Arquitetura da Cidade')
  assert.equal(await cards.last().locator('strong').innerText(),'Zona de Silêncio')
  assert.equal(await cards.last().locator('small').innerText(),'43')
  await noClipping(grid)
  await fits(host,nav,bar,grid);await shot('tags')
  if(!touch){
   const style=()=>cards.first().evaluate(e=>{const c=getComputedStyle(e);return [c.color,c.backgroundColor,c.borderColor]})
   const before=await style()
   await cards.first().hover()
   await p.waitForTimeout(200)
   const after=await style()
   for(let i=0;i<after.length;i++)assert.notEqual(after[i],before[i])
   await shot('hover')
  }
  await cards.last().evaluate(el=>el.scrollIntoView({block:'center'}))
  const bottom=await position()
  assert(bottom>0)
  await act(cards.last())
  assert.equal(await title.innerText(),'Zona de Silêncio · 43')
  assert.equal(await modal.locator('.statDrillItem313').count(),43)
  const drill=modal.locator('.statDrillList31')
  assert(await drill.evaluate(el=>new Set([...el.querySelectorAll('.ph-icon')].map(e=>e.dataset.icon)).size)>=3)
  await fits(modal,drill);await noClipping(drill);await shot('many')
  await modal.locator('.statDrillItem313').last().scrollIntoViewIfNeeded()
  assert(await modal.locator('.statDrillList31').evaluate(el=>el.scrollTop>0))
  await close()
  assert.equal(await position(),bottom)
  assert(await cards.last().evaluate(el=>el===document.activeElement))
  await p.evaluate(()=>window.scrollTo(0,0))
  await act(pick(host,'Classificar'))
  assert(await modal.getByLabel('Propostas de Classificação').isVisible())
  await fits(modal);await shot('load')
  await close()
  await act(pick(host,'Desfazer'))
  await act(pick(modal,'Voltar'))
  assert.deepEqual(await p.evaluate(()=>fixture.calls),[])
  await search.fill('zzzz')
  assert.equal(await cards.count(),0)
  await search.fill('recordacao')
  assert.equal(await cards.count(),1)
  await act(pick(host,/^Memória/))
  assert.equal(await title.innerText(),'Memória · 3')
  assert.equal(await modal.locator('.statDrillItem313').count(),3)
  assert.equal(await host.locator('.statDrillItem313').count(),0)
  await fits(modal);await shot('tag')
  await act(pick(modal,'Esquecimento'))
  assert.equal(await title.innerText(),'Esquecimento · 2')
  await act(pick(modal,'Voltar'))
  assert.equal(await title.innerText(),'Memória · 3')
  await act(modal.locator('.statDrillItem313').first())
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'Obras/Caderno Azul.md')
  assert.equal(await modal.count(),0)
  assert.equal(await search.inputValue(),'recordacao')
  await act(cards.first())
  await act(pick(modal,'Editar'))
  await modal.getByLabel('Nome',{exact:true}).fill('Lembranças')
  await act(pick(modal,'Adicionar Relação'))
  await modal.getByLabel('Tag de Destino').selectOption('c')
  await act(pick(modal,'Salvar'))
  assert.equal(await p.evaluate(()=>fixture.notifications.pop()),'Escolha uma tag de destino e justifique a relação.')
  await modal.getByLabel('Justificativa').fill('Uma relação de teste.')
  await fits(modal);await shot('edit')
  await act(pick(modal,'Salvar'))
  assert.deepEqual(await p.evaluate(()=>fixture.d.settings.semantic810.a.aliases),['Recordação','Memória'])
  await search.fill('')
  await act(pick(host,'Nova Tag'))
  await modal.getByLabel('Nome',{exact:true}).fill('Uma nova tag')
  await modal.getByLabel('Definição').fill('Descrição de teste.')
  await act(pick(modal,'Salvar'))
  await search.fill('uma nova tag')
  assert.equal(await cards.count(),1)
  assert.equal(await cards.first().locator('strong').innerText(),'Uma Nova Tag')
  await act(cards.first())
  await act(pick(modal,'Fundir'))
  await modal.getByLabel('Incorporar em').selectOption('c')
  await shot('merge')
  await act(pick(modal,'Revisar Fusão'))
  await act(pick(modal,'Confirmar'))
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)[0]),'commit')
  assert.deepEqual(await p.evaluate(()=>fixture.d.settings.semantic810.c.aliases),['Uma nova tag'])
  await search.fill('')
  assert.equal(await cards.count(),160)
  // A seleção na aba Tags da ficha é coberta por testar-811-editor.cjs.
  await p.evaluate(()=>fixture.cloud())
  const cloud=host.locator('.cloud810').first()
  await cloud.evaluate(x=>x.scrollIntoView({block:'center'}))
  await act(pick(cloud,/Lembranças/))
  assert.equal(await pick(cloud,/Lembranças/).locator('small').innerText(),'2')
  assert.equal(await host.locator('.cloud810').last().innerText().then(t=>t.includes('Sonhos')),true)
  await fits(modal);await shot('frequency')
  await act(modal.locator('.semanticUI810 .index810 button').first())
  assert.equal(await modal.locator('.statDrillItem313').count(),2)
  await fits(modal);await shot('connections')
  await close()
  await act(pick(host.locator('.semanticUI810').first(),'Afinidade'))
  await cloud.waitFor()
  await shot('affinity')
  await act(pick(cloud,/Lembranças/))
  await fits(modal);await shot('affinity-tags');await close()
  await act(pick(host,'Tendências'))
  await cloud.waitFor()
  assert.equal(await pick(cloud,/Lembranças/).locator('small').innerText(),'+2')
  await fits(cloud);await shot('trends')
  const issues=await p.evaluate(()=>fixture.diagnose())
  assert.deepEqual(issues.map(a=>a[0]),['Repetida','Órfã'])
  await p.evaluate(()=>fixture.checkRegistry())
  await modal.getByText(/Nome ou sinônimo em uso/).waitFor()
  assert(await pick(modal,'Editar Tag').isVisible())
  await fits(modal);await shot('diagnosis')
  await act(pick(modal,'Editar Tag'))
  await modal.getByLabel('Nome',{exact:true}).fill('Memória episódica')
  await act(pick(modal,'Salvar'))
  assert.deepEqual(await p.evaluate(()=>fixture.d.settings.semantic810.duplicate),{name:'Memória episódica',definition:'Outra definição.'})
  await close()
  await p.evaluate(()=>fixture.realPreview())
  await modal.getByText('Prévia da Classificação').waitFor()
  await fits(modal);await shot('preview')
  assert.equal(await modal.getByRole('checkbox').count(),3)
  assert.equal(await modal.getByRole('checkbox',{checked:true}).count(),2)
  const query=modal.getByLabel('Buscar Título ou Tag')
  await query.fill('amnesia')
  assert.equal(await modal.getByRole('checkbox').count(),2)
  await act(pick(modal,'Limpar Filtro'))
  await query.fill('fragmentos 2')
  assert.equal(await modal.getByRole('checkbox').count(),1)
  await act(pick(modal,'Marcar Filtro'))
  await act(pick(modal,/Vocabulário/))
  await fits(modal);await shot('vocabulary')
  await query.fill('amnesia')
  assert.equal(await modal.getByText('Esquecimento · Nova').count(),1)
  assert.equal(await modal.getByText('Sonhos · Nova').count(),0)
  await act(pick(modal,/^Fichas/))
  await modal.getByLabel('Filtrar Propostas').selectOption('review')
  assert.equal(await modal.getByRole('checkbox').count(),1)
  await act(pick(modal,'Aplicar'))
  await fits(modal);await shot('confirmation')
  await act(pick(modal,'Confirmar'))
  await modal.waitFor({state:'detached'})
  const tx=await p.evaluate(()=>fixture.sync.state.undo)
  assert.equal(tx.changes.length,2)
  assert(tx.changes.every(x=>x.after.endsWith('Texto local.\n')&&x.label!=='A casa do lago'))
  assert.deepEqual(Object.keys(tx.settings[0].after),['a','b','c'])
  await p.evaluate(()=>fixture.redraw())
  await act(pick(host,'Desfazer'))
  await fits(modal);await shot('undo')
  await act(pick(modal,'Desfazer Lote'))
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'undo')
  assert.deepEqual(errors,[])
  assert.deepEqual(await p.evaluate(()=>fixture.notifications),['Classificação aplicada. Desfazer está disponível em Tags.'])
  await p.close()
  console.log('OK '+width+' px '+(touch?'toque':'mouse'))
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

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
 for(const name of ['tags','pencil','merge','file-input','undo-2','arrow-up','arrow-down','link-2','chevron-left','book','book-open','book-text','book-open-text','gamepad-2','panels-top-left','clapperboard','library','tv','film','x','folder-open','check-check','search','list-ordered','calendar-range']){
  icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
 }
}catch{}
const fixture=String.raw`
// O Obsidian cria o X fora do conteúdo do plugin. Reproduza o controle
// para poder fechar a janela mais alta por clique e toque.
const openModal=obs.Modal.prototype.open
obs.Modal.prototype.open=function(){
 const result=openModal.call(this)
 if(!this.modalEl.querySelector('.modal-close-button')){
  const x=this.modalEl.createEl('button',{cls:'modal-close-button',attr:{type:'button','aria-label':'Fechar Janela'}})
  x.style.cssText='position:absolute;right:12px;top:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center'
  setIcon(x,'x')
  x.onclick=()=>this.close()
 }
 return result
}
const reg={
 a:{name:'Memória',definition:'A lembrança é central na narrativa.',aliases:['Recordação']},
 b:{name:'Esquecimento',definition:'A perda das lembranças sustenta o enredo.',related:{a:'A fronteira entre lembrar e esquecer.'}},
 c:{name:'Sonhos',definition:'A experiência onírica estrutura a obra.'}
}
// 160 conceitos sintéticos, incluindo exemplos longos e com partículas.
const subjects=['Arquitetura','Arte','Busca','Cultura','Descoberta','Exploração','Experiência','História','Imagem','Literatura','Música','Pesquisa','Pintura','Tecnologia','Travessia','Viagem']
const contexts=['da cidade','do futuro','no espaço','em família','na infância','na literatura','no mar','da natureza','na televisão','do tempo']
for(let i=0;i<156;i++)reg['d'+i]={name:subjects[Math.floor(i/10)]+' '+contexts[i%10],definition:'Exemplo '+i+'.'}
reg.d90.name='Romantasia'
reg.d50.name='Exploração das fronteiras entre memória, sonho e imaginação na infância'
reg.z={name:'Zona de silêncio',definition:'Um espaço em que nenhum som pode ser ouvido.'}
const work=(title,tags,meta={})=>({f:{path:'Obras/'+title+'.md',basename:title,stat:{mtime:100}},m:{type:'work',title,format:'Livro',total:200,tags:['tema/drama'],status:states[1],date:date(),semanticIds:tags,...meta}})
const rows=[work('Caderno Azul',['a','b'],{collection:'Saga.md'}),work('Caderno Branco',['a'],{collection:'Saga.md'}),work('Caderno Cinza',['a','b']),work('Outra ficha',['c'],{partner240:true}),work('Título D',['c'],{format:'Série',seasons:{1:4,2:4},total:4,season:1})]
const groups=[{f:{path:'Saga.md',basename:'Saga',stat:{mtime:1}},m:{title:'Saga',type:'collection',format:'Livro',collectionMode:'serial',semanticMode:'individual',semanticIds:['a','b']}}]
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
 statistics(){
  const previous=(Number(date().slice(0,4))-1)+'-05-09'
  const archive=Array.from({length:80},(_,i)=>{
   const ids=new Set(['d'+(i%40),'d'+(i+76)])
   for(let k=0;k<24;k++)if((i*37+k*17)%80<40/(1+k*.31))ids.add('d'+(k*7%75))
   if(i<52)ids.add('z')
   if(i===0)ids.add('d50')
   const tags=i<8?['tema/drama','tema/terror']:i<24?['tema/terror']:['tema/drama']
   return work('Arquivo '+i,[...ids],{date:previous,rating:1+i%5,tags})
  })
  const pending=work('Cadastro',['d75'],{status:states[2]})
  const catalog=[...groups,...rows,...archive,pending]
  d.rows=()=>catalog
  fixtureVault.cachedRead=async f=>{
   const m=catalog.find(x=>x.f.path===f.path)?.m
   return '---\n{}\n---\n'+(m?.date?'### '+m.date+' · '+m.status+'\n':'')
  }
  d.settings.includePartner240=true
  Object.assign(fixturePanel,{tab:'Estatísticas',statsView31:'Visão Geral',cat7:'Todas',period:'',skipPrefs30:true})
  api.redraw()
  return previous.slice(0,7)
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
  const close=()=>act(modal.locator('.modal-close-button'))
  const position=()=>p.evaluate(()=>window.scrollY)
  const title=modal.locator('.modal-title')
  assert.equal(await cards.count(),160)
  const facet940=bar.getByLabel('Dimensão da Tag')
  await facet940.selectOption('Subgênero')
  assert.equal(await cards.count(),1)
  assert.equal(await cards.first().locator('strong').innerText(),'Romantasia')
  await facet940.selectOption('')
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
  assert.equal(await title.locator('.tagAlias813').innerText(),'Recordação')
  assert.equal(await title.locator('.statDrillCount313').innerText().then(t=>t.trim()),'· 2')
  const linkedTitles=async()=>modal.locator('.statDrillItem313').allInnerTexts().then(items=>items.sort())
  assert.deepEqual(await linkedTitles(),['Caderno Cinza','Saga'])
  assert.equal(await host.locator('.statDrillItem313').count(),0)
  await fits(modal);await shot('tag')
  await act(pick(modal,'Relações · 1'))
  await modal.locator('.tagRelation813').waitFor()
  await fits(modal);await shot('relationships')
  await close()
  await act(pick(modal,'Relações · 1'))
  await act(pick(modal,'Esquecimento'))
  assert.equal(await title.innerText(),'Esquecimento · 2')
  assert.deepEqual(await linkedTitles(),['Caderno Cinza','Saga'])
  await act(pick(modal,'Voltar'))
  assert.equal(await title.locator('.tagAlias813').innerText(),'Recordação')
  assert.equal(await title.locator('.statDrillCount313').innerText().then(t=>t.trim()),'· 2')
  await act(pick(modal,'Saga'))
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'Saga.md')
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
  const previous=await p.evaluate(()=>fixture.statistics())
  const panel=host.locator('.statCard31.tagCloud812'),canvas=panel.locator('.cloudCanvas812'),words=canvas.locator('button.cloudWord812')
  const tabs=host.locator('.statTabs31'),owners=host.locator('.statOwners31'),periods=host.locator('.statPeriods314')
  assert.equal(await pick(owners,'Meu Perfil').getAttribute('aria-pressed'),'true')
  await act(pick(owners,'Ambos'))
  const detail=p.locator('.modal.cloudDetail811'),ranking=p.locator('.modal.cloudRanking812')
  const word=name=>words.filter({hasText:name})
  const centered=el=>el.evaluate(e=>e.scrollIntoView({block:'center'}))
  const layout=async(minimum=1)=>{
   await words.first().waitFor()
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))})
   const boxes=await canvas.evaluate(container=>{
    const bounds=container.getBoundingClientRect()
    return [...container.querySelectorAll('button.cloudWord812')].map(button=>{
     const rect=button.getBoundingClientRect()
     return {name:button.innerText.trim(),label:button.getAttribute('aria-label'),font:parseFloat(getComputedStyle(button).fontSize),
      l:rect.left,t:rect.top,r:rect.right,b:rect.bottom,
      inside:rect.left>=bounds.left-1&&rect.top>=bounds.top-1&&rect.right<=bounds.right+1&&rect.bottom<=bounds.bottom+1}
    })
   })
   assert.equal(await panel.count(),1)
   assert.equal(await canvas.count(),1)
   assert.equal(await host.locator('.cloud810,.tagCloud812 .statSwitch31').count(),0)
   assert(boxes.length>=minimum,'Quantidade insuficiente de palavras em '+width+' px')
   assert.equal(new Set(boxes.map(o=>o.name)).size,boxes.length)
   for(const [i,o] of boxes.entries()){
    assert(o.name&&!/\d/.test(o.name),'Contagem visível na nuvem · '+o.name)
    assert(o.label?.includes(o.name)&&/\d/.test(o.label),'Contagem acessível · '+o.name)
    assert(o.inside&&o.r>o.l&&o.b>o.t,'Palavra fora da nuvem · '+o.name)
    for(const other of boxes.slice(i+1)){
     assert(o.r<=other.l+.5||o.l+.5>=other.r||o.b<=other.t+.5||o.t+.5>=other.b,'Colisão em '+width+' px · '+o.name+' / '+other.name)
    }
   }
   if(minimum>=6)assert(new Set(boxes.map(o=>o.font)).size>=3,'Pouca variação de tamanho')
   await fits(host,panel,canvas)
  }
  const sectionAfter=async(el,label,prior)=>{
   const headings=await host.locator('.statCard31 h4').allTextContents()
   assert.equal((await el.locator('h4').innerText()).trim(),label)
   assert(headings.indexOf(label)>headings.indexOf(prior)&&headings.includes(prior),headings.join(' · '))
  }
  await layout(6)
  await sectionAfter(panel,'Nuvem de Tags','Temas · Concluídas')
  await centered(panel);await shot('cloud')
  assert.match(await word('Zona de Silêncio').getAttribute('aria-label'),/\b52\b/)
  if(width===1210){
   await p.setViewportSize({width:458,height:970})
   await p.waitForTimeout(250)
   await layout(6);await centered(panel);await shot('portrait')
   await p.setViewportSize({width,height:834})
   await p.waitForTimeout(250)
   await layout(6)
  }
  const modalCount=()=>p.locator('.modal').count()
  const openWorks=async()=>{
   const original=await detail.elementHandle(),depth=await modalCount()
   await act(pick(detail,'Ver Obras'))
   assert.equal(await modalCount(),depth+1)
   assert.deepEqual(await linkedTitles(),['Caderno Cinza','Saga'])
   await fits(modal)
   await close()
   assert.equal(await modalCount(),depth)
   assert(await original.evaluate(el=>el.isConnected&&el===[...document.querySelectorAll('.modal')].at(-1)))
   assert(await pick(detail,'Ver Obras').evaluate(el=>el===document.activeElement))
  }
  await act(panel.locator('button.cloudList812'))
  const rankRows=ranking.locator('button.cloudRank812')
  await rankRows.first().waitFor()
  assert(await rankRows.count()>await words.count())
  assert.equal(await rankRows.filter({hasText:'Tecnologia em Família'}).count(),1)
  await fits(ranking);await shot('ranking')
  const chosen=rankRows.filter({hasText:'Lembranças'})
  await chosen.scrollIntoViewIfNeeded()
  const previousTop=(await chosen.boundingBox()).y
  await act(chosen)
  assert.equal(await modalCount(),2)
  await openWorks()
  await close()
  assert.equal(await modalCount(),1)
  assert(await chosen.evaluate(el=>el===document.activeElement))
  assert(Math.abs((await chosen.boundingBox()).y-previousTop)<1)
  await close()
  await act(pick(periods,'Este Mês'))
  await layout(3)
  assert.equal(await words.count(),3)
  assert.equal(await word('Zona de Silêncio').count(),0)
  assert.match(await word('Sonhos').getAttribute('aria-label'),/\b2\b/)
  assert.match(await word('Lembranças').getAttribute('aria-label'),/\b2\b/)
  await centered(panel);await shot('month')
  await act(word('Lembranças'))
  assert.match(await detail.innerText(),/Frequência.*2/)
  await fits(modal);await shot('frequency')
  await openWorks()
  await act(detail.locator('.index810 button').first())
  assert.deepEqual(await linkedTitles(),['Caderno Cinza','Saga'])
  await fits(modal);await shot('connections')
  await close()
  assert.equal(await modalCount(),1)
  assert.match(await title.innerText(),/Lembranças/)
  await close()
  assert.equal(await modalCount(),0)
  await act(pick(owners,'Perfil Dela'))
  await layout()
  assert.equal(await words.count(),1)
  assert.match(await word('Sonhos').getAttribute('aria-label'),/\b1\b/)
  await act(pick(owners,'Meu Perfil'))
  await layout(3)
  assert.match(await word('Sonhos').getAttribute('aria-label'),/\b1\b/)
  await act(pick(owners,'Ambos'))
  const media=host.locator('.statFilters31 select').last()
  await media.selectOption('Séries')
  await layout()
  assert.equal(await words.count(),1)
  assert.match(await word('Sonhos').getAttribute('aria-label'),/\b1\b/)
  await media.selectOption('Todas')
  await p.evaluate(month=>{Object.assign(fixture.nav,{period:'custom',since:month,until:month});fixture.redraw()},previous)
  await layout(6)
  assert.equal(await word('Sonhos').count(),0)
  assert.match(await word('Zona de Silêncio').getAttribute('aria-label'),/\b52\b/)
  await act(pick(periods,'Tudo'))
  for(const name of ['Atividade','Acervo','Afinidade']){
   await act(pick(tabs,name))
   if(name==='Atividade')await host.locator('.statCalendarCard313').waitFor()
   assert.equal(await host.locator('.tagCloud812,.cloudCanvas812,.cloud810').count(),0)
   if(name!=='Afinidade')assert.equal(await host.locator('.affinityTags812').count(),0)
  }
  const affinity=host.locator('.statCard31.affinityTags812'),byTag=affinity.getByLabel('Buscar Tag ou Sinônimo')
  await byTag.waitFor()
  await sectionAfter(affinity,'Afinidade por Tag','Afinidade Autoral')
  assert(await affinity.evaluate(el=>el===el.parentElement.lastElementChild))
  assert.equal(await affinity.locator('.statSwitch31').count(),0)
  await centered(affinity);await fits(affinity);await shot('affinity')
  await byTag.fill('sonhos')
  const pair=affinity.locator('.statCompareScore313')
  assert.equal(await pair.count(),2)
  await act(pair.last())
  assert.equal(await modal.locator('.statDrillItem313').count(),1)
  assert.match(await modal.innerText(),/Outra Ficha/)
  await fits(modal);await shot('affinity-tags');await close()
  assert.equal(await modalCount(),0)
  assert.equal(await byTag.inputValue(),'sonhos')
  await act(pick(owners,'Meu Perfil'))
  await byTag.waitFor()
  await byTag.fill('')
  await centered(affinity);await fits(affinity);await shot('affinity-solo')
  await byTag.fill('recordacao')
  assert.equal(await affinity.locator('.statTasteRow31').count(),1)
  await act(affinity.locator('.statTasteRow31'))
  assert.deepEqual(await linkedTitles(),['Caderno Cinza','Saga'])
  await close()
  assert.equal(await modalCount(),0)
  const combination=host.locator('button.affinityMapCell401[data-theme-a="Drama"][data-theme-b="Terror"]')
  await act(combination)
  const originalPair=await modal.elementHandle(),pairTitle=await title.innerText()
  await act(pick(modal,'Ver Obras Avaliadas'))
  assert.equal(await modalCount(),2)
  assert.equal(await modal.locator('.statDrillItem313').count(),8)
  await close()
  assert.equal(await modalCount(),1)
  assert(await originalPair.evaluate(el=>el.isConnected))
  assert.equal(await title.innerText(),pairTitle)
  assert(await pick(modal,'Ver Obras Avaliadas').evaluate(el=>el===document.activeElement))
  await fits(modal);await shot('pair-return')
  await close()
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

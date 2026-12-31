'use strict'
// node tools/testar-800-interface.cjs main.js [phantasmagoria.css] · Playwright, Chromium
// Adapter and vault are synthetic. All view methods run from the installed source.
const {chromium,devices}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2],'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const icons={}
try{
 const lucide=require('lucide')
 for(const name of ['cloud-off','git-merge','cloud-upload','settings','plus','clock','bar-chart-3','heart','check','user-round']){
  icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
 }
}catch{}
const harness=String.raw`
Object.assign(HTMLElement.prototype,{
 createEl(t,o={}){
  const x=this.ownerDocument.createElement(t);this.appendChild(x)
  if(typeof o==='string')x.className=o
  if(o.cls)x.className=Array.isArray(o.cls)?o.cls.join(' '):o.cls
  if(o.text!=null)x.textContent=o.text
  for(const [name,value] of Object.entries(o.attr||{}))x.setAttribute(name,value)
  for(const k of ['value','type','href','placeholder'])if(o[k]!==undefined)x[k]=o[k]
  return x
 },
 createDiv(o){return this.createEl('div',o)},createSpan(o){return this.createEl('span',o)},
 addClass(...xs){this.classList.add(...xs)},removeClass(...xs){this.classList.remove(...xs)},
 toggleClass(c,v){this.classList.toggle(c,v)},setText(t){this.textContent=t},empty(){this.replaceChildren()}
})
const opened=[],notifications=[]
class Modal{
 constructor(app){
  this.app=app;this.modalEl=document.createElement('div');this.modalEl.className='modal'
  this.titleEl=this.modalEl.createDiv({cls:'modal-title'});this.contentEl=this.modalEl.createDiv({cls:'modal-content'})
  this.scope={register(){}}
 }
 open(){document.body.append(this.modalEl);opened.push(this);this.onOpen?.()}
 close(){opened.splice(opened.indexOf(this),1);this.onClose?.();this.modalEl.remove()}
}
function setIcon(host,name){
 host.dataset.icon=name
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 for(const [k,v] of Object.entries({width:16,height:16,fill:'none',stroke:'currentColor','stroke-width':2,viewBox:'0 0 24 24','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v)
 for(const [tag,attrs] of icons[name]||[['circle',{cx:12,cy:12,r:7}]]){
  const x=document.createElementNS(ns,tag)
  for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v)
  svg.append(x)
 }
 host.replaceChildren(svg)
}
const obs={setIcon,Plugin:class{},Modal,Component:class{load(){}unload(){}},MarkdownRenderChild:class{},Notice:class{constructor(t){notifications.push(t)}},Platform:{isDesktop:!touch,isTablet:touch,isIosApp:touch,isMobile:touch},requestUrl:()=>{throw Error('Network disabled')}}
const module={exports:{}},require=()=>obs
`
const launch=String.raw`
const fixtureVault={getName:()=>'Fixture',getMarkdownFiles:()=>[],getFiles:()=>[],getAbstractFileByPath:()=>null,on(){},offref(){},adapter:{exists:async()=>false}}
const fixtureApp={vault:fixtureVault,metadataCache:{getFirstLinkpathDest:()=>null},workspace:{getLeavesOfType:()=>[],getActiveFile:()=>null}}
if(!touch||document.documentElement.clientWidth===1210)fixtureApp.secretStorage={setSecret(){},getSecret(){}}
const calls=[],sync={auto:false,configured:false,last:0,pending:0,error:'',conflicts:[],canUndo:false,undoLabels:[],busy:false,
 async setToken(value){calls.push(['credential',!!value]);this.configured=!!value;if(!value)this.auto=false},
 async check(){calls.push('check')},async run(){calls.push('run');this.pending=0;this.error='';this.last=1798389000000},
 async setAuto(v){calls.push(['auto',v]);this.auto=v},
 async resolve(choices){calls.push(choices);this.conflicts=this.conflicts.filter(c=>!choices[c.key]);this.canUndo=true;this.undoLabels=['Obra de teste · título','Obra de teste · avaliação']},
 async undo(){calls.push('undo');this.canUndo=false}
}
const d=Object.assign(Object.create(module.exports.prototype),{app:fixtureApp,size:24,settings:{},rows:()=>[],refresh(){},save:async()=>{},openNative:async()=>{},panels:new Set(),sync800:sync})
const fixturePanel={el:document.querySelector('main'),native:false,path:null,tab:'Sistema',sub:'Visão Geral',stack:[],limit:100}
window.fixture={d,opened,calls,notifications,sync,paint:v=>{Object.assign(sync,v);refreshSync800(d)},redraw:()=>d.drawBody24(fixturePanel),listeners:()=>syncViews800.get(d).size}
window.fixture.redraw()
// Exercita o agendador real sem consultar o GitHub.
window.fixture.checkUpdatePause=async()=>{
 const prior=d.sync800,open=Modal.prototype.open,release=release153
 const real=d.sync800=new Sync800(d),events=[]
 const tick=()=>new Promise(resolve=>setTimeout(resolve,16))
 let fired=false
 const record=step=>events.push([step,real.updatePaused,fired])
 real.queue.auto=real.ready=real.configured=true
 real.run=async()=>{fired=true}
 const button=Array.from(document.querySelectorAll('main button')).find(b=>b.textContent==='Verificar Atualizações')
 try{
  Modal.prototype.open=function(){record('open');return open.call(this)}
  for(const fail of [true,false]){
   fired=false
   release153=async()=>{
    record('check')
    if(fail)throw Error('Falha simulada')
    return {id:'phantasmagoria-core',version:VERSION140}
   }
   real.schedule(0)
   button.click()
   await tick()
   real.schedule(0)
   await tick()
   const box=opened.at(-1)
   record(box.contentEl.textContent.includes('Falha simulada')?'error':'dialog')
   box.close()
   await tick()
   real.schedule(0)
   await tick()
   record('closed')
  }
  // A janela pode ser aberta enquanto o Sync termina uma publicação indivisível.
  const prepare=prepare141,install=install821,restart=d.restart140
  Modal.prototype.open=open
  try{
   let writes=0
   release153=async()=>({id:'phantasmagoria-core',version:'99.0.0'})
   prepare141=async()=>({to:'99.0.0',changes:[{path:'main.js'}]})
   install821=async()=>{writes++;d.restart140=true}
   const press=(dialog,text)=>Array.from(dialog.contentEl.querySelectorAll('button')).find(b=>b.textContent===text).click()
   fired=false;real.busy=true
   button.click();await tick()
   const update=opened.at(-1)
   press(update,'Instalar Atualização')
   press(opened.at(-1),'Confirmar')
   await tick()
   events.push(['waiting',real.updatePaused,writes])
   real.finishBusy800()
   await tick()
   events.push(['installed',real.updatePaused,writes])
   update.close()
   real.schedule(0);await tick()
   record('restart')
  }finally{prepare141=prepare;install821=install;d.restart140=restart}
  return events
 }finally{
  real.stop();d.sync800=prior;release153=release;Modal.prototype.open=open
 }
}
`
const style=source.slice(source.indexOf(" const sheet=document.createElement('style')",source.indexOf('module.exports=class Diary')),source.indexOf(' document.head.appendChild(sheet)'))
const program=harness+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,820,664,630,608,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:width===1210?834:970},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:10px 5px auto;max-height:94vh;width:min(690px,95vw);overflow:auto;margin:auto;z-index:99;padding:16px;background:#201f20;box-shadow:0 6px 26px #000b;border-radius:8px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const host=p.locator('main .sync800'),nav=p.locator('.ph-nav'),mark=nav.locator('.ph-cog > .syncDot834'),review=p.locator('.review800')
  const pick=(where,name)=>where.getByRole('button',{name,exact:typeof name==='string'})
  const act=x=>touch?x.tap():x.click()
  if(!touch){
   const tab=pick(nav,'Estante')
   const color=()=>tab.evaluate(b=>getComputedStyle(b).color)
   const idle=await color()
   await tab.hover()
   await tab.evaluate(b=>Promise.all(b.getAnimations().filter(a=>a.transitionProperty).map(a=>a.finished)))
   assert.notEqual(await color(),idle,'A aba deve realçar o texto')
   assert.equal(await color(),'rgb(113, 187, 168)','Cor menta da navegação')
   await p.mouse.move(0,0)
  }
  const paint=v=>p.evaluate(v=>fixture.paint(v),v)
  const shot=async name=>{if(process.env.PH_SHOTS)await p.screenshot({path:process.env.PH_SHOTS+'/'+width+'-'+name+'.png'})}
  const modal=p.locator('.modal').last()
  const bottom=()=>p.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,document.documentElement.scrollHeight)})
  const settingsShot=async name=>{await bottom();await shot(name)}
  const credential=host.locator('input[type=password]'),replacement=modal.locator('input[type=password]')
  const noDisclosure=async()=>assert(!await p.evaluate(()=>JSON.stringify(fixture.d.settings).includes('synthetic-secret')||document.body.innerHTML.includes('synthetic-secret')))
  const flatSettings=async()=>{
   assert.equal(await host.locator('details,summary').count(),0)
   const headings=await p.locator('main .ph-section>span').allTextContents()
   assert.match(headings.at(-1),/^GITHUB SYNC$/i)
   assert(headings.slice(0,-1).some(x=>/^DOCUMENTAÇÃO/i.test(x)))
  }
  const fits=async (...nodes)=>{for(const x of nodes)assert(await x.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'layout '+width+' '+x)}
  const navRows=()=>nav.evaluate(e=>new Set([...e.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().top))).size)
  assert.equal(await mark.count(),0)
  const original=await navRows()
  await flatSettings()
  await fits(host,nav);await settingsShot('setup')
  assert(await credential.isVisible())
  assert.equal(await host.getByText('Token só nesta sessão').isVisible(),touch&&width!==1210)
  const originalInput=await credential.elementHandle()
  await credential.fill('synthetic-secret')
  await act(pick(host,'Conectar'))
  await credential.waitFor({state:'detached'})
  assert.equal(await originalInput.evaluate(el=>el.value),'')
  assert.deepEqual(await p.evaluate(()=>fixture.calls),[['credential',true],'check'])
  await noDisclosure()
  await flatSettings()
  assert.equal(await host.locator('input:not([type=checkbox])').count(),0)
  for(const name of ['Sincronizar Agora','Verificar Conexão','Gerenciar Acesso'])assert(await pick(host,name).isVisible(),name)
  await settingsShot('ready')
  await act(host.getByRole('checkbox'))
  assert(await p.evaluate(()=>fixture.sync.auto))
  await act(pick(host,'Sincronizar Agora'))
  if(process.env.PH_SHOTS)await p.waitForTimeout(250)
  await fits(host);await settingsShot('connected')
  assert((await host.innerText()).includes('Última sincronização'))
  const cols=await host.locator('.ph-options button').evaluateAll(bb=>bb.map(b=>[b.offsetTop,b.offsetWidth]))
  assert.equal(new Set(cols.map(c=>c[0])).size,1)
  assert(Math.max(...cols.map(c=>c[1]))-Math.min(...cols.map(c=>c[1]))<=1)
  await act(pick(host,'Verificar Conexão'))
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'check')
  assert(await pick(host,'Conexão verificada').isVisible())
  const beforeCancel=await p.evaluate(()=>fixture.calls.length)
  await act(pick(host,'Gerenciar Acesso'))
  const aborted=await replacement.elementHandle()
  await replacement.fill('synthetic-secret-aborted')
  await act(pick(modal,'Voltar'))
  await modal.waitFor({state:'detached'})
  assert.equal(await aborted.evaluate(el=>el.value),'','cancelled password must be cleared')
  assert.equal(await p.evaluate(()=>fixture.calls.length),beforeCancel)
  await bottom();await act(pick(host,'Gerenciar Acesso'))
  assert.equal(await replacement.inputValue(),'')
  await fits(modal);await settingsShot('change-token')
  const changed=await replacement.elementHandle()
  await replacement.fill('synthetic-secret-replaced')
  await act(pick(modal,'Trocar Token'))
  await modal.waitFor({state:'detached'})
  assert.equal(await changed.evaluate(el=>el.value),'')
  assert.deepEqual(await p.evaluate(()=>fixture.calls.slice(-2)),[['credential',true],'check'])
  await noDisclosure()
  const layout=()=>nav.evaluate(x=>Array.from(x.children,b=>[b.offsetLeft,b.offsetTop,b.offsetWidth]))
  const initialLayout=await layout()
  await paint({pending:1})
  assert.deepEqual(await layout(),initialLayout)
  assert(await mark.evaluate(x=>{
   const a=x.getBoundingClientRect(),b=x.parentElement.getBoundingClientRect()
   return a.width===8&&a.height===8&&a.right>=b.right-2&&a.top<=b.top+2&&getComputedStyle(x).pointerEvents==='none'&&x.parentElement.getAttribute('aria-description').includes('1 lote pendente')
  }))
  assert.equal(await navRows(),original)
  assert.equal(await mark.evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(225, 183, 103)')
  await fits(host,nav)
  await settingsShot('pending')
  await p.evaluate(()=>window.scrollTo(0,0));await shot('pending-nav')
  await paint({busy:true});assert(await pick(host,'Sincronizar Agora').isDisabled())
  await paint({busy:false,error:'Acesso recusado. Confira o token.'})
  assert.equal(await mark.evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(237, 98, 93)')
  await act(pick(host,'Diagnóstico'))
  await review.waitFor({state:'visible',timeout:5000})
  assert(await review.locator('.warning800').first().isVisible())
  assert((await review.innerText()).includes('Acesso recusado'))
  await paint({canUndo:true,undoLabels:['Vínculo · Obra de teste','Vínculo · Autoria de teste']})
  assert(await review.getByText('Último lote · 2 vínculos',{exact:true}).isVisible())
  await fits(review)
  assert(await review.evaluate(x=>{
   const buttons=Array.from(x.querySelectorAll('.row833 button'))
   return buttons.length===2&&buttons[0].offsetLeft===buttons[1].offsetLeft&&buttons.every(b=>b.scrollWidth<=b.clientWidth+1)
  }))
  await paint({canUndo:false,undoLabels:[]})
  await shot('error')
  await act(pick(review,'Sincronizar agora'))
  assert.equal(await mark.count(),0);assert(await review.isHidden())
  await p.evaluate(()=>fixture.opened.at(-1).close())
  await paint({conflicts:[{key:'a',field:'Título',label:'Obra de teste',base:'Antigo',local:'Novo',remote:'<img onerror=alert(1)>'},{key:'b',field:'Nota',label:'Meu perfil',base:3,local:4,remote:5}]})
  assert.equal(await mark.evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(237, 98, 93)')
  await act(pick(host,'Diagnóstico'))
  await act(pick(review,'Tudo do GitHub'))
  await act(review.locator('.values800 button').first())
  assert(await review.getByText('Ver mais',{exact:true}).isHidden())
  await fits(review)
  assert.equal(await review.locator('img').count(),0)
  await shot('conflicts')
  await act(pick(review,/Aplicar seleção/))
  await act(pick(p.locator('.modal').last(),'Voltar'))
  assert.equal(await p.evaluate(()=>fixture.sync.conflicts.length),2)
  await act(pick(review,'Limpar'));await act(review.locator('.values800 button').first())
  await act(pick(review,/Aplicar seleção/));await act(pick(p.locator('.modal').last(),'Confirmar'))
  assert.deepEqual(await p.evaluate(()=>fixture.calls.at(-1)),{a:'local'})
  await act(review.locator('.values800 button').last())
  await act(pick(review,/Aplicar seleção/));await act(pick(p.locator('.modal').last(),'Confirmar'))
  assert.deepEqual(await p.evaluate(()=>fixture.calls.at(-1)),{b:'remote'})
  assert(await review.getByText(/Último lote · 2/).isVisible())
  assert.equal(await review.locator('.history800 span').count(),2)
  assert(await review.getByText('Desfazer lote',{exact:true}).isVisible())
  await p.evaluate(()=>fixture.opened.at(-1).close())
  assert.equal(await mark.count(),0)
  await flatSettings()
  await settingsShot('recovery')
  await act(pick(host,'Recuperar'))
  await fits(modal);await settingsShot('undo')
  assert((await modal.innerText()).includes('Obra de teste'))
  await act(pick(modal,'Desfazer lote'));await act(pick(modal,'Confirmar'))
  assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'undo')
  if(width===820){
   const records=Array.from({length:32},(_,i)=>({key:'r'+i,label:'Obra '+i,field:'Metadados',base:null,local:false,remote:{history:[{id:'x',status:'A'.repeat(300)}]}}))
   await paint({conflicts:records})
   await act(pick(host,'Diagnóstico'))
   await fits(review)
   assert.equal(await review.locator('.item800').count(),30)
   await act(pick(review,'Ver mais'))
   assert.equal(await review.locator('.item800').count(),32)
   await act(pick(review,'Tudo do vault'))
   await act(pick(review,/Aplicar seleção/))
   await paint({conflicts:records.slice(1)})
   await act(pick(p.locator('.modal').last(),'Confirmar'))
   assert.equal(await p.evaluate(()=>fixture.calls.at(-1)),'undo','reject stale selection')
   assert((await review.innerText()).includes('Os conflitos mudaram'))
   await act(pick(review,'Tudo do GitHub'))
   await act(pick(review,/Aplicar seleção/));await act(pick(p.locator('.modal').last(),'Confirmar'))
   assert.equal(await p.evaluate(()=>Object.keys(fixture.calls.at(-1)).length),31)
   await p.evaluate(()=>fixture.opened.at(-1).close())
   assert.equal(await mark.count(),0)
  }
  await act(pick(host,'Gerenciar Acesso'))
  await act(pick(modal,'Desconectar'));await act(pick(modal,'Confirmar'))
  assert.deepEqual(await p.evaluate(()=>fixture.calls.at(-1)),['credential',false])
  assert.equal(await credential.inputValue(),'')
  await noDisclosure()
  await p.evaluate(()=>{fixture.redraw();fixture.redraw()})
  assert.equal(await p.evaluate(()=>fixture.listeners()),2)
  assert.deepEqual(await p.evaluate(()=>fixture.notifications),[])
  assert.equal(await navRows(),original)
  if(width===1210){
   const trace=result=>[['open',true,false],['check',true,false],[result,true,false],['closed',false,true]]
   assert.deepEqual(await p.evaluate(()=>fixture.checkUpdatePause()),[...trace('error'),...trace('dialog'),['waiting',true,0],['installed',true,1],['restart',false,false]])
  }
  if(!touch){
   // Navegação por mídia usa uma cor própria por botão, inclusive nos dois SVG.
   await p.evaluate(()=>fixture.d.drawBody24({el:document.querySelector('main'),native:false,path:null,tab:'Estante',sub:'',stack:[],limit:100}))
   const strip=p.getByRole('group',{name:'Estante por Tipo',exact:true})
   const inks={Quadrinhos:'#e36bce',Livros:'#b58af9',Todas:'#71bba8',Mangás:'#ef80ad',Anime:'#65c9e6',Séries:'#71bba8',Filmes:'#83a7d4',Jogos:'#a4c47a',Outros:'#b4a7c9'}
   const paintOf=async b=>b.evaluate(async el=>{
    await new Promise(ok=>requestAnimationFrame(ok))
    await Promise.all(el.getAnimations({subtree:true}).filter(a=>a.transitionProperty).map(a=>a.finished))
    const s=getComputedStyle(el),icon=el.querySelector('svg')
    return [s.color,s.webkitTextFillColor,...(icon?[getComputedStyle(icon).stroke]:[])]
   })
   for(const [name,ink] of Object.entries(inks)){
    const b=strip.locator('[data-media346="'+name+'"]')
    const rgb='rgb('+ink.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')'
    const before=await paintOf(b)
    assert.equal(await b.evaluate(el=>getComputedStyle(el).getPropertyValue('--ph-ink').trim()),ink,name)
    if(name!=='Todas')assert.notEqual(before[1],rgb,name+' em repouso')
    await b.hover()
    assert.deepEqual(await paintOf(b),Array(name==='Todas'||name==='Outros'?3:2).fill(rgb),name+' em hover')
    await p.mouse.move(0,0)
    assert.deepEqual(await paintOf(b),before,name+' ao sair')
   }
   await p.evaluate(()=>{
    const d=fixture.d
    d.rows=()=>[1,2].map(n=>({id:'hover'+n,f:{path:'Obras/Teste'+n+'.md',basename:'Teste'+n},
     m:{type:'work',format:'Filme',title:'Teste '+n,status:'Em andamento',durationMinutes:120,progress:20}}))
    d.drawBody24({el:document.querySelector('main'),native:false,path:null,tab:'Início',sub:'',stack:[],limit:100})
   })
   const controls=p.locator('[data-queue291=resume] .homeTools291>button')
   assert.equal(await controls.count(),3)
   for(const [i,rgb] of ['rgb(181, 138, 249)','rgb(113, 187, 168)','rgb(225, 183, 103)'].entries()){
    const b=controls.nth(i)
    const idle=await paintOf(b)
    await b.hover()
    assert.deepEqual(await paintOf(b),[rgb,rgb,rgb],'Cor do atalho '+i)
    assert.equal(await b.evaluate(el=>getComputedStyle(el).borderTopColor),rgb)
    await p.mouse.move(0,0)
    assert.deepEqual(await paintOf(b),idle)
   }
   const resume=p.locator('.continue290 button.open650').first()
   const title=resume.locator('.copy650>strong')
   const ink=()=>title.evaluate(el=>getComputedStyle(el).webkitTextFillColor)
   const idleTitle=await ink()
   await resume.hover()
   assert.equal(await ink(),idleTitle,'Título mantém a apresentação anterior')
   const later=p.locator('.continue290 button.deferAction291').first()
   const slot=later.locator('.ph-icon')
   const decoration=()=>slot.evaluate(el=>{const s=getComputedStyle(el);return [s.boxShadow,s.backgroundColor]})
   await p.mouse.move(0,0)
   const idleAction=await decoration()
   await later.hover()
   assert.equal((await paintOf(later))[2],'rgb(181, 138, 249)')
   assert.deepEqual(await decoration(),idleAction,'Ícone mantém o realce anterior, sem contorno adicional')
  }
  assert.deepEqual(errors,[])
  console.log(width+' px · '+(touch?'toque':'mouse')+' · conexão, automação, pendência, falha, conflitos, prévia e recuperação OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

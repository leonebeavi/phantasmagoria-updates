'use strict'
// node tools/testar-989-compacto.cjs core/main.js core/phantasmagoria.css
// O mesmo Diagnóstico do plugin, com acervo e fila sintéticos. Sem serviços externos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const {program,icons,css}=Function('require','__dirname',setup.slice(0,setup.indexOf(';(async()=>'))+'\nreturn {program,icons,css}')(require,__dirname)
assert(css,'Informe core/phantasmagoria.css')
const stub=String.raw`
const store989=new Map()
fixtureApp.loadLocalStorage=k=>store989.get(k)
fixtureApp.saveLocalStorage=(k,v)=>store989.set(k,v)
add('tv989','work','Série de teste',{format:'Série',language:'pt',tv174:12345,seasons:{1:2}})
add('a989','ph-author','Autoria de teste',{personId202:'Q123456'})
d.save=async()=>true
d.rows=()=>[...docs.values()].filter(x=>x.m.type==='work')
d.meta=f=>docs.get(f.path)?.m||{}
const due989=Date.now()+86400000
queueWrite987(d,{version:1,enabled:true,jobs:Object.fromEntries(Array.from({length:85},(_,i)=>
 ['item'+i,{kind:i%2?'tv':'author',state:'checked',due:due989,tries:0}]))})
// Exercita o controle e a persistência local, sem iniciar a rotina de rede.
schedule987=()=>{}
window.fixture.enabled989=()=>queueRead987(d).enabled
`
const marker='Object.assign(window.fixture,{inspect:'
assert(program.includes(marker),'Ponto de montagem do Diagnóstico não encontrado')
const source=program.replace(marker,stub+'\n'+marker)
// A largura é a da janela hospedeira. As linhas e os alvos de toque usam o CSS do plugin.
const host=`<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}
body{--text-muted:#aaa6aa;--text-normal:#eee;--background-primary:#171617;--background-secondary:#201f20;
--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;
background:#171617;color:#eee;font:14px system-ui;margin:0}
button,input,select{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;font:12px system-ui}
.modal{margin:10px auto;padding:16px;width:min(558px,100vw);background:#201f20;border-radius:8px}
@media(max-width:420px){.modal{padding:12px}}
</style>`
const inspect=(root,on)=>{
 const cards=[...root.querySelectorAll('.dates542,.auto987')],problems=[],sizes=[]
 const within=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1
 const mobile=matchMedia('(pointer:coarse)').matches
 let title,status
 for(const card of cards){
  const auto=card.classList.contains('auto987'),box=card.getBoundingClientRect(),button=card.querySelector('button')
  const rect=button.getBoundingClientRect(),kind=auto?'Consultas':card.querySelector('.label564')?.innerText||'Datas'
  sizes.push([kind.split('\n')[0],Math.round(box.width),Math.ceil(box.height),Math.round(rect.height)])
  if(box.left< -1||box.right>innerWidth+1||card.scrollWidth>card.clientWidth+1)problems.push(kind+' · largura')
  if(!within(rect,box))problems.push(kind+' · controle fora da linha')
  if(!mobile&&box.height>50.1)problems.push(kind+' · altura '+box.height)
  if(mobile&&(rect.width<43.99||rect.height<43.99))problems.push(kind+' · toque '+rect.width+'×'+rect.height)
  const walker=document.createTreeWalker(card,NodeFilter.SHOW_TEXT)
  for(let node;node=walker.nextNode();){
   const el=node.parentElement,txt=node.textContent.trim()
   if(!txt||el.closest('style,svg,[hidden],[aria-hidden="true"]')||!el.getClientRects().length)continue
   const range=document.createRange()
   range.selectNodeContents(node)
   const lines=[...range.getClientRects()].filter(r=>r.width&&r.height)
   if(auto&&txt==='Consultas Automáticas'){
    title=lines[0]
    if(el.closest('a,button,[role="button"],[title],[aria-describedby],[data-tooltip],[tabindex]')||getComputedStyle(el).cursor==='pointer')problems.push('Título interativo ou com dica')
    if(!mobile&&lines.length!==1)problems.push('Título quebrado')
   }
   if(auto&&txt.includes('Em Dia'))status=lines[0]
   for(const r of lines){
    if(!within(r,box)||(!button.contains(el)&&overlap(rect,r)))problems.push('Texto cortado ou sobreposto: '+txt)
    for(let p=el;p&&p!==card;p=p.parentElement){
     const style=getComputedStyle(p),bounds=p.getBoundingClientRect()
     if(style.overflowX!=='visible'&&(r.right>bounds.right+1||r.left<bounds.left-1)||
       style.overflowY!=='visible'&&(r.bottom>bounds.bottom+1||r.top<bounds.top-1))problems.push('Texto recortado: '+txt)
    }
   }
  }
 }
 if(!title)problems.push('Título ausente ou invisível')
 if(on&&!status)problems.push('Em Dia ausente ou invisível')
 if(on&&!mobile&&title&&status&&(Math.abs(title.top+title.height/2-status.top-status.height/2)>5||status.left<title.right-1))
  problems.push('Título e status em linhas diferentes ou sobrepostos')
 return {sizes,mobile,problems}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1280,390,320]){
   const touch=width<500,errors=[]
   const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height:900}})
   p.setDefaultTimeout(6000)
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/*',r=>r.abort())
   await p.setContent(host)
   await p.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
   await p.evaluate(({source,icons,touch})=>new Function('icons','touch',source)(icons,touch),{source,icons,touch})
   await p.evaluate(()=>fixture.inspect())
   const diag=p.locator('.diag230'),row=diag.locator('.auto987'),action=row.locator('button[aria-pressed]')
   assert((await diag.locator('.dates542').count())>0,'Sem linhas de datas')
   assert.equal(await row.count(),1)
   assert.equal(await row.locator('button').count(),1,'Apenas o controle de pausa deve ser um botão')
   assert.equal(await diag.locator('.about988,.auto987 .lucide-info,.auto987 [data-lucide="info"]').count(),0)
   const title=row.getByText('Consultas Automáticas',{exact:true})
   assert(await title.isVisible())
   const use=loc=>touch?loc.tap():loc.click()
   const check=async on=>{
    assert.equal(await p.evaluate(()=>fixture.enabled989()),on)
    assert.equal(await action.getAttribute('aria-pressed'),String(on))
    assert.equal((await action.innerText()).trim(),on?'Pausar':'Ativar')
    if(on)assert.match(await row.innerText(),/85\s*\/\s*85/)
    const result=await diag.evaluate(inspect,on)
    assert.equal(result.mobile,touch)
    if(!touch)assert.equal(result.sizes.find(x=>x[0]==='Consultas')[1],526,'Largura do cenário desktop')
    assert.deepEqual(result.problems,[],JSON.stringify({width,on,...result}))
    return result.sizes
   }
   await row.scrollIntoViewIfNeeded()
   const sizes=await check(true)
   await use(title)
   assert.equal(await p.evaluate(()=>fixture.opened.length),1,'Título abriu uma janela')
   assert.equal(await p.evaluate(()=>fixture.enabled989()),true)
   await use(action);await check(false)
   await use(action);await check(true)
   assert.deepEqual(errors,[])
   console.log(width+' px · largura, altura, toque · '+JSON.stringify(sizes))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

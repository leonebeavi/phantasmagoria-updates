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
// Mesmo uma fila antiga com muitos resultados não deve gerar cartão, botão ou contador.
startDiagnostic995=()=>{}
window.fixture.jobs989=()=>Object.keys(queueRead987(d).jobs).length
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
const inspect=root=>{
 const cards=[...root.querySelectorAll('.dates542')],problems=[],sizes=[]
 const within=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1
 const mobile=matchMedia('(pointer:coarse)').matches
 for(const card of cards){
  const box=card.getBoundingClientRect(),button=card.querySelector('button')
  const rect=button.getBoundingClientRect(),kind=card.querySelector('.label564')?.innerText||'Datas'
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
   const diag=p.locator('.diag230')
   assert((await diag.locator('.dates542').count())>0,'Sem linhas de datas')
   assert.equal(await p.evaluate(()=>fixture.jobs989()),85)
   assert.equal(await diag.locator('.auto987,.about988').count(),0)
   assert.doesNotMatch(await diag.innerText(),/Consultas Automáticas|85\s*\/\s*85/i)
   assert.equal(await p.evaluate(()=>fixture.opened.length),1,'A fila abriu uma janela')
   const result=await diag.evaluate(inspect)
   const sizes=result.sizes
   assert.equal(result.mobile,touch)
   if(!touch)assert.equal(sizes[0][1],526,'Largura do cenário desktop')
   assert.deepEqual(result.problems,[],JSON.stringify({width,...result}))
   assert.deepEqual(errors,[])
   console.log(width+' px · largura, altura, toque · '+JSON.stringify(sizes))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

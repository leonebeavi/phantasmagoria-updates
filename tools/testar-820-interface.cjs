'use strict'
// CHROME=/caminho/chromium node tools/testar-820-interface.cjs main.js [phantasmagoria.css]
// Prévia real com fichas em memória e PNGs sintéticos. Sem rede ou escrita no vault.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{
 const lucide=require('lucide')
 for(const name of ['chevron-down','image','images','book-open','user','library','x','arrow-down-to-line','file-image'])icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
}catch{}
const fixture=String.raw`
const drafts=new Map(),writes=[],requests=[],urls=new Set(),notes=[]
const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL)
URL.createObjectURL=blob=>{const url=create(blob);urls.add(url);return url}
URL.revokeObjectURL=url=>{urls.delete(url);revoke(url)}
const old={path:'Anexos/Capas/Antiga.png',extension:'png',stat:{ctime:1,mtime:1,size:231}}
Object.assign(fixtureVault,{
 configDir:'.obsidian',getMarkdownFiles:()=>notes,getFiles:()=>[...notes,old],
 getAbstractFileByPath:p=>[...notes,old].find(f=>f.path===p)||null,
 cachedRead:async f=>f.raw,read:async f=>f.raw,
 adapter:{exists:async p=>drafts.has(p),write:async(p,v)=>drafts.set(p,v),read:async p=>drafts.get(p),remove:async p=>drafts.delete(p)}
})
const targets=[
 ['ink','Jardim de Tinta',{type:'work',format:'Livro',isbn:'9788571646996'}],
 ['writer','Autoria de Teste',{type:'ph-author'}],
 ['stone','O Caderno de Pedra e a História das Ilhas Esquecidas',{type:'work',format:'Mangá',cover:'[['+old.path+']]'}],
 ['future','Ficha em Trânsito',null]
]
d.settings.syncIds800={}
const rows=targets.map(([id,title,data])=>{
 if(data){
  const path=(data.type==='work'?'Obras/':'Autores/')+id+'.md'
  const raw='---\n'+JSON.stringify({title,...data})+'\n---\n\nCONTEUDO_PRIVADO'
  notes.push({path,basename:id,extension:'md',stat:{ctime:3,mtime:3,size:raw.length},raw})
  d.settings.syncIds800[path]=id
 }
 return {id,title,source:'https://example.org/obra/'+id,[data?.type==='ph-author'?'portrait':'cover']:'https://example.org/'+id+'.png',...(data?.cover?{replace:true}:{})}
})
fetchCoverURL=async url=>{
 requests.push(url)
 const canvas=document.createElement('canvas')
 canvas.width=200;canvas.height=url.includes('writer')?200:300
 const c=canvas.getContext('2d')
 c.fillStyle='#4e3876';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='#f9dfbb';c.beginPath();c.arc(100,94,46,0,2*Math.PI);c.fill()
 c.fillStyle='#275966';c.beginPath();c.moveTo(0,198);c.lineTo(150,106);c.lineTo(200,133);c.lineTo(200,300);c.lineTo(0,300);c.fill()
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
}
apply260=async(_,plan)=>writes.push(plan.changes.filter(c=>c.path.endsWith('.md')).map(c=>c.path))
Object.assign(window.fixture,{
 arrive(){
  const path='Obras/future.md',raw='---\n'+JSON.stringify({title:'Ficha em Trânsito',type:'work',format:'Livro'})+'\n---\n'
  notes.push({path,basename:'future',extension:'md',stat:{ctime:4,mtime:4,size:raw.length},raw})
  d.settings.syncIds800[path]='future'
 },
 show:which=>open260(d,which===null?[...drafts.values()][0]:JSON.stringify({schema:'phantasmagoria/2',op:'assets',rows:which.map(i=>rows[i])})),
 state:()=>({writes,requests,drafts:drafts.size,urls:urls.size})
})
`
const program=harness+'\nObject.assign(obs,{parseYaml:JSON.parse,stringifyYaml:JSON.stringify});HTMLElement.prototype.setAttrs=function(o){for(const [k,v] of Object.entries(o))this.setAttribute(k,v)};\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
const shell='<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#bb92fa;background:#080606;color:#cecdc3;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select{color:inherit;border:1px solid #292828;background:transparent;border-radius:5px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}.modal{position:fixed;inset:0;width:min(560px,95vw);max-height:94vh;height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:#100f0f;border:1px solid #292828;box-shadow:0 6px 26px #000b;border-radius:24px}.modal-title{font-weight:600;margin-bottom:13px}.modal-content{container-type:inline-size}</style><main class="ph-home p140"></main>'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1210,1024,390,320]){
   const touch=width!==1024
   const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},isMobile:touch,hasTouch:touch,viewport:{width,height:width<=390?680:834},deviceScaleFactor:1})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000)
   await p.route(/^https?:/,route=>{errors.push('Rede inesperada');return route.abort()})
   await p.setContent(shell)
   if(css)await p.addStyleTag({content:css})
   await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
   const modal=p.locator('.modal'),state=()=>p.evaluate(()=>fixture.state())
   const show=async ids=>{
    await p.evaluate(ids=>{fixture.show(ids)},ids)
    await p.waitForFunction(()=>document.querySelector('.modal-title')?.textContent==='Prévia das Imagens'||document.body.innerText.includes('Confira o Pacote'))
    assert.equal(await modal.locator('.modal-title').innerText(),'Prévia das Imagens',await modal.innerText())
    assert.doesNotMatch(await modal.innerText(),/CONTEUDO_PRIVADO|Anexos\/|undefined/)
   }
   const click=x=>touch?x.tap():x.click()
   const button=name=>modal.getByRole('button',{name,exact:true})
   const select=name=>modal.getByRole('checkbox',{name:'Selecionar '+name})
   const confirm=button('Importar'),cover=select('Jardim de Tinta'),author=select('Autoria de Teste'),replacement=select('O Caderno de Pedra')
   const fits=async()=>assert.deepEqual(await modal.evaluate(el=>[el,...el.querySelectorAll('div,button,label,summary')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[])
   const shot=async name=>{if(process.env.PH_SHOTS)await modal.screenshot({path:path.join(process.env.PH_SHOTS,width+'-assets-'+name+'.png')})}
   const closed=async(drafts=0)=>{
    await modal.waitFor({state:'detached'})
    await p.waitForFunction(n=>!fixture.state().urls&&fixture.state().drafts===n,drafts)
   }
   try{
    await show([3])
    assert.equal((await state()).requests.length,0)
    assert.equal(await confirm.count(),0)
    assert(await button('Reverificar').isVisible())
    assert.doesNotMatch(await modal.innerText(),/Tudo em dia/)
    await fits();await shot('espera')
    await click(button('Fechar'));await closed()
    await show([0,1,2,3])
    assert(await cover.isChecked());assert(await author.isChecked());assert(!await replacement.isChecked())
    assert.equal(await select('Ficha em Trânsito').count(),0)
    assert.equal((await state()).requests.length,3)
    assert(!(await state()).requests.some(u=>u.includes('future')))
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('.modal img')).filter(i=>i.naturalWidth&&i.offsetHeight).length===3)
    assert.equal((await state()).urls,3)
    await fits();await shot('lote')
    await click(cover);await click(author);assert(await confirm.isDisabled())
    await click(button('Reverificar'));await replacement.waitFor()
    assert(!await cover.isChecked()&&!await author.isChecked(),'Não selecionar novamente as linhas desmarcadas')
    await click(replacement);assert(await confirm.isEnabled())
    assert.equal(await modal.locator('.assetAction820').filter({hasText:'Substituir'}).count(),1)
    await click(confirm);await closed(1)
    assert.deepEqual((await state()).writes,[['Obras/stone.md']])
    await show(null)
    assert.equal(await modal.locator('.assetRow820').count(),1,'Apenas a pendência volta no rascunho')
    assert(await button('Reverificar').isVisible())
    await p.evaluate(()=>fixture.arrive())
    await click(button('Reverificar'))
    await select('Ficha em Trânsito').waitFor()
    assert.equal(await button('Reverificar').count(),0)
    assert(await select('Ficha em Trânsito').isChecked())
    await click(button('Cancelar'));await closed()
    await show([2]);assert(await confirm.isDisabled(),'Apenas substituições devem permitir seleção explícita')
    await fits();await shot('substituir')
    await click(replacement);assert(await confirm.isEnabled())
    await click(button('Cancelar'));await closed()
    await show([0,1]);await click(cover);await click(confirm);await closed()
    assert.deepEqual((await state()).writes,[['Obras/stone.md'],['Autores/writer.md']])
    assert.deepEqual(errors,[])
    console.log('PASS',width,touch?'toque':'mouse','· Prévia de imagens, seleção, substituição, espera do Sync, cancelamento e descarte de URLs')
   }catch(e){console.error(width,errors,await p.locator('body').innerText());throw e}
   finally{await p.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

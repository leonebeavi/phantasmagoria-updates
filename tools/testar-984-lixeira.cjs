'use strict'
// node tools/testar-984-lixeira.cjs core/main.js core/phantasmagoria.css
// Modal e vault sintéticos. A lixeira local é simulada, sem tocar em disco.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const {program,icons,css}=Function('require','__dirname',setup.slice(0,setup.indexOf(';(async()=>'))+'\nreturn {program,icons,css}')(require,__dirname)
const source=program.replace('Object.assign(window.fixture,{inspect:', 'Object.assign(window.fixture,{hash141,sum830,temp830,pathKey830,txFiles260,log150,inspect:')

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:768,height:1000}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3500)
  // Origem segura inteiramente interceptada, para verificar os bytes da cópia via Web Crypto.
  await p.route('**/*',r=>r.request().isNavigationRequest()
   ?r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1">'})
   :r.abort())
  await p.goto('https://vault.test/')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  await p.evaluate(async()=>{
   const {d,docs}=fixture,{vault,metadataCache}=d.app
   const {hash141,sum830,temp830,pathKey830,txFiles260,log150}=fixture
   const images=fixture.images=new Map(),moved=fixture.moved=[]
   for(const id of ['Retratos/icone.svg','Retratos/foto.jpg','Retratos/alterado.jpg','Retratos/associado.svg','Retratos/corpo.svg',
      'Retratos/citado.jpg','Retratos/autor.jpg','Retratos/reserva.svg','Retratos/lote.jpg','Retratos/novo.jpg','Retratos/otimizado.jpg',
      'Retratos/registro.jpg','Retratos/vinculo.jpg','Retratos/incorporado.jpg','Retratos/mudanca.jpg',
      'Retratos/nota.jpg','Retratos/duplo.jpg','Retratos/embutido.jpg','Retratos/erro.jpg','Retratos/book2.jpg','Retratos/cache.jpg',
      'Capas/livre.jpg','Capas/usada.jpg','Capas/temporada.jpg']){
    const name=id.split('/')[1],path='Anexos/'+id
    images.set(path,{path,name,extension:name.split('.')[1],basename:name.split('.')[0],stat:{size:64,mtime:1,ctime:1}})
   }
   const find=vault.getAbstractFileByPath.bind(vault),files=vault.getFiles.bind(vault)
   const read=vault.read.bind(vault)
   const original=new Uint8Array([255,216,255,224,1,255,217]).buffer
   const reduced=new Uint8Array([255,216,255,224,255,217]).buffer
   const optimized='Anexos/Retratos/otimizado.jpg',dir=temp830(d)
   const saved=[pathKey830(optimized),await sum830(original),await sum830(reduced)].join('-')
   const snapshot=dir+'/'+saved+'.bin'
   const items=[{path:'Anexos/Retratos/lote.jpg',before:null,sum:hash141(new Uint8Array(original))},
    {path:'Anexos/Retratos/novo.jpg',before:null,sum:hash141(new Uint8Array(reduced))}]
   const store=new Map([[log150(d),JSON.stringify({files:[{path:'Anexos/Retratos/reserva.svg'}]})],
    [txFiles260(d).undo,JSON.stringify({v:1,items,sum:hash141(JSON.stringify(items))})]])
   fixture.restored=[]
   fixture.removed=[]
   fixture.snapshot=snapshot
   let current=reduced
   fixture.checks=0
   vault.adapter={...vault.adapter,
    exists:async p=>{fixture.checks++;return store.has(p)||p===dir||images.has(p)||p===snapshot&&!fixture.removed.length},
    read:async p=>store.get(p),
    list:async p=>({files:p===dir&&!fixture.removed.length?[snapshot]:[],folders:[]}),
    readBinary:async p=>{if(p!==snapshot)throw Error('Cópia inesperada');return original},
    remove:async p=>fixture.removed.push(p)
   }
   vault.readBinary=async f=>f.path===optimized?current:reduced
   vault.modifyBinary=async(f,bytes)=>{
    if(f.path!==optimized||await sum830(bytes)!==await sum830(original))throw Error('Restauração inválida')
    fixture.restored.push(f.path)
    current=bytes
   }
   const other='\n![Foto](Anexos/Retratos/outra-foto.jpg)\n![[Anexos/Retratos/foto.png]]\n'
   const report=fixture.report='Sistema/Auditoria/Autoria e imagens.md'
   const audit={path:report,basename:'Autoria e imagens',extension:'md',stat:{size:400,mtime:1,ctime:1}}
   const text=fixture.auditText=['# Autoria e imagens','- Anexos/Retratos/registro.jpg — Retrato',
    '- [[Anexos/Retratos/vinculo.jpg|Arquivo]] — Ícone','![[Anexos/Retratos/incorporado.jpg|96]]',
    '- [Registro](Anexos/Retratos/mudanca.jpg)','- Anexos/Retratos/duplo.jpg — Ícone',
    '![Imagem](Anexos/Retratos/embutido.jpg)','- Anexos/Retratos/cache.jpg'].join('\n')
   docs.set(report,{f:audit,m:{},text})
   vault.read=async f=>f.path===report?docs.get(report).text:await read(f)+(f.path==='Obras/book4.md'?other+(fixture.link||'')+
     '\nAnexos/Retratos/nota.jpg\nAnexos/Retratos/duplo.jpg\n[[Obras/book2]]\n':'')
   vault.getAbstractFileByPath=path=>images.get(path)||find(path)
   vault.getFiles=()=>[...files(),...images.values()]
   vault.getResourcePath=img=>'about:blank#'+img.name
   d.app.fileManager={...d.app.fileManager,trashFile:async()=>{throw Error('Não usar a preferência global de exclusão')}}
   vault.trash=async(img,system)=>{
    if(system!==false)throw Error('A lixeira precisa ser local')
    if(img.name==='erro.jpg')throw Error('Não foi possível gravar na lixeira local.')
    moved.push(img.path)
    if(!images.has(img.path)||images.get(img.path)!==img)throw Error('Alvo inesperado')
    images.delete(img.path)
   }
   metadataCache.resolvedLinks={[report]:{'Anexos/Retratos/vinculo.jpg':1,'Anexos/Retratos/incorporado.jpg':1,'Anexos/Retratos/mudanca.jpg':1}}
   const cached=metadataCache.getFileCache.bind(metadataCache),dest=metadataCache.getFirstLinkpathDest.bind(metadataCache)
   metadataCache.resolvedLinks[report]['Anexos/Retratos/cache.jpg']=1
   metadataCache.getFileCache=f=>f.path===report?{embeds:[{link:'Anexos/Retratos/cache.jpg'}]}:cached(f)
   metadataCache.getFirstLinkpathDest=(s,path)=>s==='Obras/book2'?docs.get(s+'.md').f:dest(s,path)
   Object.assign(docs.get('Autores/a.md').m,{country:'Brasil',birthUnknown:false,portrait:'![[Anexos/Retratos/autor.jpg|96]]'})
   docs.get('Obras/book1.md').m.cover='[[Anexos/Capas/usada.jpg]]'
   docs.get('Obras/book2.md').m.seasonCovers976={1:'Anexos/Capas/temporada.jpg'}
   await fixture.inspect()
  })
  const diag=p.locator('.diag230'),row=id=>diag.locator('.diag-alert').filter({hasText:id.split('/')[1]})
  const author=diag.locator('.diag-alert').filter({hasText:'Autora'}).filter({hasText:'Data de nascimento'})
  assert.equal(await author.count(),1)
  assert.equal(await author.getByRole('button',{name:'Buscar Data',exact:true}).count(),1)
  assert.doesNotMatch(await author.innerText(),/retrato|logotipo|Falta preencher/i)
  const trash=id=>row(id).locator('.p9-trash')
  const moves=()=>p.evaluate(()=>fixture.moved)
  const expected=[]
  async function ask(id,mouse=false){
   const title='Mover '+(id.startsWith('Capas/')?'Capa':'Retrato')+' para a Lixeira'
   const button=trash(id)
   assert.equal(await button.count(),1,id+' · ação individual')
   assert.equal(await row(id).getByRole('button',{name:title,exact:true}).count(),1,title)
   if(mouse)await button.click()
   else await button.tap()
   const modal=p.locator('.modal').last()
   assert.match(await modal.locator('.modal-title').textContent(),/lixeira/i)
   assert((await modal.textContent()).includes('Anexos/'+id))
   assert((await modal.textContent()).includes('.trash'))
   assert.deepEqual(await moves(),expected)
   return modal
  }
  async function finish(modal,confirm,mouse=false){
   const action=modal.getByRole('button',{name:confirm?'Confirmar':'Voltar',exact:true})
   if(mouse)await action.click()
   else await action.tap()
   await p.waitForFunction(()=>fixture.opened.length===1&&!document.querySelector('.diag-alert .p9-trash:disabled'))
  }
  for(const id of ['Retratos/autor.jpg','Retratos/incorporado.jpg','Retratos/cache.jpg','Capas/usada.jpg','Capas/temporada.jpg'])assert.equal(await row(id).count(),0,id+' · protegido')
  for(const id of ['Retratos/registro.jpg','Retratos/vinculo.jpg']){
   const mouse=id.endsWith('/vinculo.jpg')
   if(mouse)await p.setViewportSize({width:1280,height:812})
   const dialog=await ask(id,mouse)
   assert.match(await dialog.textContent(),/referência histórica/)
   await finish(dialog,false,mouse)
   assert.deepEqual(await moves(),expected)
   await finish(await ask(id,mouse),true,mouse)
   expected.push('Anexos/'+id)
   assert.deepEqual(await moves(),expected)
   assert.equal(await row(id).count(),0)
   assert(await p.evaluate(()=>fixture.docs.get(fixture.report).text===fixture.auditText))
  }
  await p.setViewportSize({width:768,height:1000})
  for(const id of ['Retratos/icone.svg','Retratos/foto.jpg','Capas/livre.jpg','Retratos/novo.jpg','Retratos/book2.jpg']){
   const cover=id.startsWith('Capas/')
   const preview=row(id).getByRole('button',{name:cover?'Ver Capa':'Ver Retrato',exact:true})
   await preview.tap()
   assert.equal(await p.locator('.modal').last().locator('img').getAttribute('alt'),id.split('/')[1].split('.')[0])
   await p.evaluate(()=>fixture.opened.at(-1).close())
   await finish(await ask(id),false)
   assert.deepEqual(await moves(),expected)
   assert(await preview.isVisible())
   await finish(await ask(id),true)
   expected.push('Anexos/'+id)
   assert.deepEqual(await moves(),expected)
   assert.equal(await row(id).count(),0)
  }
  assert(await p.evaluate(()=>fixture.checks>0))
  const reason={'Retratos/corpo.svg':'Obras/book4.md','Retratos/reserva.svg':'Protegido pelo lote',
   'Retratos/nota.jpg':'Obras/book4.md','Retratos/duplo.jpg':'Obras/book4.md','Retratos/erro.jpg':'gravar na lixeira local',
   'Retratos/embutido.jpg':'Autoria e imagens.md','Retratos/mudanca.jpg':'relatório mudou',
   'Retratos/lote.jpg':'Protegido pelo Registro Rápido','Retratos/otimizado.jpg':'Cópia de otimização'}
  for(const id of ['Retratos/alterado.jpg','Retratos/associado.svg','Retratos/citado.jpg',...Object.keys(reason)]){
   const alert=await row(id).elementHandle()
   const modal=await ask(id)
   await p.evaluate(id=>{
    const file='Anexos/'+id
    if(id.includes('alterado'))fixture.images.get(file).stat.mtime++
    if(id.includes('associado'))fixture.docs.get('Autores/b.md').m.portrait='[['+file+']]'
    if(id.includes('citado'))fixture.d.app.metadataCache.resolvedLinks['Obras/book3.md']={[file]:1}
    if(id.includes('corpo'))fixture.link='\n![Logotipo]('+file+')\n'
    if(id.includes('mudanca'))fixture.docs.get(fixture.report).text+='\n![Novo vínculo]('+file+')'
   },id)
   await finish(modal,true)
   if(reason[id])assert((await alert.textContent()).includes(reason[id]),id+' · '+reason[id])
   if(id.includes('alterado'))assert.match(await p.evaluate(()=>fixture.notifications.at(-1)),/mudou|alterad/i)
   assert.deepEqual(await moves(),expected,id+' · mudou durante a confirmação')
   assert(await p.evaluate(id=>fixture.images.has('Anexos/'+id),id))
  }
  assert.deepEqual(await p.evaluate(()=>fixture.removed),[])
  const restore=diag.getByRole('button',{name:'Restaurar Original',exact:true})
  await restore.tap()
  await finish(p.locator('.modal').last(),false)
  assert.deepEqual(await p.evaluate(()=>fixture.restored),[])
  await restore.tap()
  await finish(p.locator('.modal').last(),true)
  await p.waitForFunction(()=>fixture.removed.length===1)
  await diag.getByText('Imagem original restaurada.',{exact:true}).waitFor()
  assert(await row('Retratos/otimizado.jpg').getByRole('button',{name:'Ver Retrato',exact:true}).isVisible())
  assert.equal(await restore.count(),0)
  assert.deepEqual(await p.evaluate(()=>fixture.restored),['Anexos/Retratos/otimizado.jpg'])
  assert(await p.evaluate(()=>fixture.removed[0]===fixture.snapshot&&fixture.images.has('Anexos/Retratos/otimizado.jpg')))
  assert.deepEqual(await moves(),expected)
  assert.deepEqual(errors,[])
  assert(await p.evaluate(()=>['Autores/a.md','Autores/b.md','Obras/book1.md','Obras/book2.md'].every(name=>fixture.docs.has(name))))
  console.log('9.8.8 · Lixeira local por clique e toque, histórico, vínculos, concorrência e restauração OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

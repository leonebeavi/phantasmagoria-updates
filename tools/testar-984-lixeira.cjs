'use strict'
// node tools/testar-984-lixeira.cjs core/main.js core/phantasmagoria.css
// Modal e vault sintéticos. O gerenciador registra a chamada, sem tocar em disco.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const {program,icons,css}=Function('require','__dirname',setup.slice(0,setup.indexOf(';(async()=>'))+'\nreturn {program,icons,css}')(require,__dirname)

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:768,height:1000}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3500)
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({program,icons})=>new Function('icons','touch',program)(icons,true),{program,icons})
  await p.evaluate(async()=>{
   const {d,docs}=fixture,{vault,metadataCache}=d.app
   const images=fixture.images=new Map(),moved=fixture.moved=[]
   for(const id of ['Retratos/icone.svg','Retratos/foto.jpg','Retratos/alterado.jpg','Retratos/associado.svg','Retratos/corpo.svg',
      'Retratos/citado.jpg','Retratos/autor.jpg','Retratos/reserva.svg','Capas/livre.jpg','Capas/usada.jpg','Capas/temporada.jpg']){
    const name=id.split('/')[1],path='Anexos/'+id
    images.set(path,{path,name,extension:name.split('.')[1],basename:name.split('.')[0],stat:{size:64,mtime:1,ctime:1}})
   }
   const find=vault.getAbstractFileByPath.bind(vault),files=vault.getFiles.bind(vault)
   const read=vault.read.bind(vault)
   fixture.checks=0
   vault.adapter={...vault.adapter,
    exists:async p=>{fixture.checks++;return p.endsWith('/phantasmagoria-lote.json')},
    read:async()=>JSON.stringify({files:[{path:'Anexos/Retratos/reserva.svg'}]})
   }
   vault.read=async f=>await read(f)+(f.path==='Obras/book4.md'?fixture.link||'':'')
   vault.getAbstractFileByPath=path=>images.get(path)||find(path)
   vault.getFiles=()=>[...files(),...images.values()]
   vault.getResourcePath=img=>'about:blank#'+img.name
   d.app.fileManager={...d.app.fileManager,trashFile:async img=>{
    moved.push(img.path)
    if(!images.has(img.path)||images.get(img.path)!==img)throw Error('Alvo inesperado')
    images.delete(img.path)
   }}
   metadataCache.resolvedLinks={}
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
  async function ask(id){
   const title='Mover '+(id.startsWith('Capas/')?'Capa':'Retrato')+' para a Lixeira'
   const button=trash(id)
   assert.equal(await button.count(),1,id+' · ação individual')
   assert.equal(await row(id).getByRole('button',{name:title,exact:true}).count(),1,title)
   await button.tap()
   const modal=p.locator('.modal').last()
   assert.match(await modal.locator('.modal-title').textContent(),/lixeira/i)
   assert((await modal.textContent()).includes('Anexos/'+id))
   assert.deepEqual(await moves(),expected)
   return modal
  }
  async function finish(modal,confirm){
   await modal.getByRole('button',{name:confirm?'Confirmar':'Voltar',exact:true}).tap()
   await p.waitForFunction(()=>fixture.opened.length===1&&!document.querySelector('.diag-alert .p9-trash:disabled'))
  }
  for(const id of ['Retratos/autor.jpg','Capas/usada.jpg','Capas/temporada.jpg'])assert.equal(await row(id).count(),0,id+' · protegido')
  for(const id of ['Retratos/icone.svg','Retratos/foto.jpg','Capas/livre.jpg']){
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
  for(const id of ['Retratos/alterado.jpg','Retratos/associado.svg','Retratos/citado.jpg','Retratos/corpo.svg','Retratos/reserva.svg']){
   const modal=await ask(id)
   await p.evaluate(id=>{
    const file='Anexos/'+id
    if(id.includes('alterado'))fixture.images.get(file).stat.mtime++
    if(id.includes('associado'))fixture.docs.get('Autores/b.md').m.portrait='[['+file+']]'
    if(id.includes('citado'))fixture.d.app.metadataCache.resolvedLinks['Obras/book3.md']={[file]:1}
    if(id.includes('corpo'))fixture.link='\n![Logotipo]('+file+')\n'
   },id)
   await finish(modal,true)
   const notice=await p.evaluate(()=>fixture.notifications.at(-1))
   assert.match(notice,id.includes('corpo')||id.includes('reserva')?/vinculada ou protegida/i:/mudou ou já está vinculada/i)
   assert.deepEqual(await moves(),expected,id+' · mudou durante a confirmação')
   assert(await p.evaluate(id=>fixture.images.has('Anexos/'+id),id))
  }
  assert.deepEqual(errors,[])
  assert(await p.evaluate(()=>['Autores/a.md','Autores/b.md','Obras/book1.md','Obras/book2.md'].every(name=>fixture.docs.has(name))))
  console.log('9.8.4 · Retratos SVG/JPG e capas · prévia, cancelamento, lixeira individual e proteção de vínculos OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

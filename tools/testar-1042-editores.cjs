'use strict'
// Teste com o Entry real, cofre em memória e ambiente móvel simulado. Sem dados pessoais ou rede.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require('playwright')
const src=path.resolve(process.argv[2]||'core/main.js')
const source=fs.readFileSync(src,'utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(path.join(path.dirname(src),'../tools/testar-800-interface.cjs'),'utf8')
const harness=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn harness')(source,require)
const fixture=()=>{
 const docs=new Map()
 const file=(path,raw)=>{const f={path,basename:path.split('/').pop().slice(0,-3),raw};docs.set(path,f);return f}
 const film=file('Obras/A.md',writeDoc({type:'work',title:'A',format:'Filme',status:'Concluído',date:'2025-01-01',rating:4},''))
 const vault={
  getMarkdownFiles:()=>[...docs.values()],getName:()=> 'teste',read:async f=>f.raw,cachedRead:async f=>f.raw,process:async(f,fn)=>f.raw=fn(f.raw),
  getAbstractFileByPath:p=>docs.get(p),createFolder:async()=>{},create:async(p,s)=>file(p,s)
 }
 const core={app:{vault},settings:{},meta:f=>splitDoc(f.raw).m,rows:()=>[...docs.values()].map(f=>({f,m:splitDoc(f.raw).m})),refresh(){},openNative:async()=>{},save:async()=>{}}
 const entries=()=>history(splitDoc(film.raw).body)
 const note=k=>[...docs.values()].find(f=>splitDoc(f.raw).m.type===k)
 const review=file('Obras/R.md',writeDoc({type:'work',format:'Filme',title:'R',status:'Concluído',rating:4,review:'Resenha antiga',reviewDay:'2025-02-02',reviewClock:'02:02'},'### 2025-02-02 · Concluído\n<!-- ph6 {"id":"teste"} -->\n\nHistórico  '))
 const original=splitDoc(review.raw)
 const openReview=async(f=review)=>{
  const e=new Review(core,f)
  document.body.append(e.modalEl);opened.push(e)
  await e.onOpen()
 }
 core.settings.stars12=[[review.path,'review'],[review.path,'work'],[film.path,'review']]
 window.reviewTest={
  regroup:()=>{
   const rows=['A','B'].map(id=>({f:{path:id+'.md'},m:{type:'work',format:'Livro',status:states[2],title:'Livro',review:'Mesmo texto',reviewTitle:id},body:''}))
   let refused=false
   try{link700(rows,rows)}catch(error){if(!error.message.includes('divergentes'))throw error;refused=true}
   link700(rows,rows,{resolve:true,review:1})
   const chosen=rows[0].m.reviewTitle
   rows[0].m.reviewTitle='Novo título'
   unlink700(rows,rows[1])
   return {refused,chosen,titles:rows.map(x=>x.m.reviewTitle)}
  },
  open:()=>openReview(),state:()=>({...splitDoc(review.raw),original,stars:core.settings.stars12,notices:notifications.splice(0)}),
  change:()=>{review.raw+='\nMudança externa'},
  legacy:()=>{localStorage.clear();localStorage.setItem(draftPrefix(core.settings)+JSON.stringify([vault.getName(),'review',review.path]),JSON.stringify({values:['Rascunho antigo']}))},
  edition:async()=>{
   const saved={type:'work',work700:'id',format:'Livro',status:'Concluído',title:'Teste'}
   const hub=file('Hub.md',writeDoc({...saved,edition700:'a',hub700:['a','b'],review:'Original'},''))
   const other=file('Outra.md',writeDoc({...saved,edition700:'b'},''))
   window.editionResult=()=>({hub:splitDoc(hub.raw).m,other:splitDoc(other.raw).m})
   await openReview(other)
  }
 }
 window.entryTest={
  open:async(k,edit)=>{
   const isLog=k==='log'
   const e=new Entry(core,k,isLog?film:edit?note(k):null,isLog||edit?null:film,isLog&&edit?entries().at(-1):null)
   document.body.append(e.modalEl)
   opened.push(e)
   await e.onOpen()
   return notifications.splice(0)
  },
  state:k=>{
   const d=k==='log'?entries().at(-1):note(k)&&splitDoc(note(k).raw)
   return {open:opened.length,notices:notifications.splice(0),count:entries().length,
    value:k==='log'?{title:d?.data.heading,body:d?.text,repeat:d?.repeat}:{title:d?.m.title,body:d?.body.trim(),parent:d?.m.work}}
  }
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [1210,768,390,320]){
   const page=await browser.newPage({viewport:{width,height:834},hasTouch:true})
   await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body class="theme-dark is-mobile"></body>'}))
   await page.goto('https://teste.invalid/')
   await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0;background:#100f0f;color:#eee;font-family:sans-serif}.modal{width:min(600px,calc(100vw - 14px));margin:auto;padding:10px}.modal-content{max-width:100%}button,input,textarea,select{color:inherit;background:inherit}'+css})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.evaluate(code=>Function('icons','touch',code)({},true),harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;('+fixture.toString()+')()})();')
   for(const kind of ['log','note','quote'])for(const edit of [false,true]){
    const diagnostic={width,kind,edit}
    const msgs=await page.evaluate(([k,e])=>entryTest.open(k,e),[kind,edit])
    assert.deepEqual(msgs,[],JSON.stringify({...diagnostic,msgs,errors}))
    const paper=page.locator('.ph-diary-paper')
    assert.equal(await paper.count(),1,JSON.stringify(diagnostic))
    const title=paper.locator('input'),body=paper.locator('textarea'),count=paper.locator('.ph-diary-count')
    assert.equal(await title.inputValue(),edit?'Primeiro título':'')
    assert.equal(await body.inputValue(),edit?'Uma primeira frase.':'')
    assert.equal(await count.textContent(),edit?'3 palavras':'0 palavras')
    assert.equal(await title.evaluate(t=>t.required),false)
    const layout=await paper.evaluate(el=>{
     const rect=s=>el.querySelector(s).getBoundingClientRect(),form=el.closest('.ph-form')
     const foot=form.querySelector('.ph-foot'),buttons=[...foot.querySelectorAll('button')].map(b=>b.getBoundingClientRect())
     return el.scrollWidth<=el.clientWidth+1&&rect('input').bottom<=rect('textarea').top
      &&rect('textarea').bottom<=rect('.ph-diary-count').top&&el.getBoundingClientRect().bottom<=foot.getBoundingClientRect().top
      &&buttons.every((a,i)=>a.right<=form.getBoundingClientRect().right+1&&buttons.slice(i+1).every(b=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom))
    })
    assert(layout,JSON.stringify(diagnostic))
    const heading=edit?'Segundo título':'Primeiro título',text=edit?'Revisto.':'Uma primeira frase.'
    await title.fill(heading)
    await body.fill(text)
    assert.equal(await count.textContent(),edit?'1 palavra':'3 palavras')
    if(kind==='log'){
     const repeat=page.locator('.ph-foot button').filter({hasText:'Revisita'})
     if(!edit)await repeat.click()
     assert.equal(await repeat.getAttribute('aria-pressed'),'true')
    }
    if(width===1210&&!edit){
     await page.locator('.ph-foot button').filter({hasText:'Fechar'}).click()
     const notices=await page.evaluate(k=>entryTest.open(k,false),kind)
     assert(notices.every(n=>n.startsWith('Rascunho recuperado')))
     assert.equal(await title.inputValue(),heading)
     assert.equal(await body.inputValue(),text)
     assert.equal(await count.textContent(),'3 palavras')
     if(kind==='log')assert.equal(await page.locator('.ph-foot button').filter({hasText:'Revisita'}).getAttribute('aria-pressed'),'true')
    }
    const button=page.locator('.ph-foot button').filter({hasText:kind==='log'&&!edit?'Registrar':'Salvar'})
    await button.click()
    await page.waitForFunction(()=>!document.querySelector('.ph-form-modal'),null,{timeout:1000}).catch(()=>{})
    const state=await page.evaluate(k=>entryTest.state(k),kind)
    assert(!state.open,JSON.stringify({...diagnostic,state,errors}))
    assert.equal(state.count,1)
    assert.deepEqual(state.value,{title:heading,body:text,...(kind==='log'?{repeat:true}:{parent:'Obras/A.md'})})
    assert.deepEqual(errors,[])
   }
   const open=()=>page.evaluate(()=>reviewTest.open()),state=()=>page.evaluate(()=>reviewTest.state())
   const press=name=>page.getByRole('button',{name,exact:true}).last().click({timeout:1800})
   const trash=page.locator('.ph-foot .p9-trash')
   const title=page.locator('.ph-diary-paper input'),body=page.locator('.ph-diary-paper textarea')
   await open()
   assert.equal(await title.inputValue(),'')
   assert.equal(await body.inputValue(),'Resenha antiga')
   await title.fill('Meu título · 漢字')
   await body.fill('Primeiro parágrafo.\n\n**Segundo**.')
   await press('Fechar')
   await open()
   assert.equal(await title.inputValue(),'Meu título · 漢字')
   assert.equal(await body.inputValue(),'Primeiro parágrafo.\n\n**Segundo**.')
   assert.equal(await page.locator('.ph-diary-count').textContent(),'3 palavras')
   for(const box of await page.locator('.ph-form-modal .ph-foot, .ph-diary-paper').all()){
    assert(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   }
   await press('Salvar')
   const saved=await state()
   assert.equal(saved.m.reviewTitle,'Meu título · 漢字')
   assert.equal(saved.m.review,'Primeiro parágrafo.\n\n**Segundo**.')
   assert.equal(saved.m.reviewDay,saved.original.m.reviewDay)
   assert.equal(saved.m.reviewClock,saved.original.m.reviewClock)
   assert.equal(saved.body,saved.original.body)
   await open()
   await title.fill('')
   await press('Salvar')
   assert.equal((await state()).m.reviewTitle,undefined)
   await open()
   await title.fill('Última versão')
   await press('Salvar')
   await open()
   await trash.click()
   await press('Voltar')
   assert.equal((await state()).m.reviewTitle,'Última versão')
   await body.fill('')
   await press('Salvar')
   assert.equal((await state()).m.review,saved.m.review)
   await trash.click()
   await press('Confirmar')
   const deleted=await state()
   const expected={...deleted.original.m}
   for(const key of ['review','reviewClock','reviewDay'])delete expected[key]
   assert.deepEqual(deleted.m,expected)
   assert.equal(deleted.body,deleted.original.body)
   assert.deepEqual(deleted.stars,[['Obras/R.md','work'],['Obras/A.md','review']])
   await open()
   assert.equal(await trash.count(),0)
   assert.equal(await title.inputValue(),'')
   assert.equal(await body.inputValue(),'')
   await press('Fechar')
   await page.evaluate(()=>reviewTest.legacy())
   await open()
   assert.equal(await body.inputValue(),'Rascunho antigo')
   await press('Salvar')
   assert.equal((await state()).m.review,'Rascunho antigo')
   await open()
   await page.evaluate(()=>reviewTest.change())
   await trash.click()
   await press('Confirmar')
   const conflict=await state()
   assert.equal(conflict.m.review,'Rascunho antigo')
   assert(conflict.body.endsWith('Mudança externa'))
   await press('Fechar')
   await page.evaluate(()=>reviewTest.edition())
   assert.equal(await body.inputValue(),'Original')
   await title.fill('Entre edições')
   await press('Salvar')
   const {hub,other}=await page.evaluate(()=>editionResult())
   assert.equal(hub.reviewTitle,'Entre edições')
   assert(!other.reviewTitle&&!other.review)
   assert.deepEqual(await page.evaluate(()=>reviewTest.regroup()),{refused:true,chosen:'B',titles:['Novo título','B']})
   assert.deepEqual(errors,[])
   await page.close()
  }
  console.log('Criação, edição, rascunhos, revisita, citação, anotação e resenha em quatro larguras · títulos, textos, contadores e vínculos preservados.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

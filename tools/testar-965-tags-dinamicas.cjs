'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
const setup=String.raw`
const first='t'+'1'.repeat(32),registry={[first]:{name:'Artes Visuais',definition:'Exame da arte visual.',aliases:['Arte Visual']}}
const file={path:'Obras/Teste.md',basename:'Teste'}
const original={type:'work',format:'Livro',title:'Teste',semanticIds:[first]},body='\nConteúdo privado sintético.\n'
let raw='---\n'+JSON.stringify(original)+'\n---\n'+body,writes=0,transactions=[]
const core={app:{vault:{configDir:'.obsidian',adapter:{exists:async()=>false},read:async()=>raw,process:async(f,fn)=>{raw=fn(raw);writes++}}},settings:{semantic810:registry},refresh(){}}
core.sync800={ready:true,busy:false,notify(){},recover:async()=>{},dirty(){},commit:async(state,tx)=>{
 if(tx.changes[0].before!==raw)throw Error('conflito de arquivo')
 if(!eq800(tx.settings[0].before,core.settings.semantic810))throw Error('conflito de vocabulário')
 transactions.push(tx);raw=tx.changes[0].after;core.settings.semantic810=tx.settings[0].after
}}
partnerScope240=()=>({rows:[{f:file,m:splitDoc(raw).m}]})
openWorkLayer812=dlg=>dlg.open()
const parent=()=>document.querySelector('.tagWindow814')
const editor=()=>document.querySelector('.tagQuick965')
const btn=(el,label)=>Array.from(el.querySelectorAll('button')).find(b=>b.textContent.trim()===label)
const search=()=>parent().querySelector('.tagFind811 input')
const state=()=>({registry:Object.keys(core.settings.semantic810).length,ids:splitDoc(raw).m.semanticIds||[],writes,transactions:transactions.length,body:raw.endsWith(body)})
window.open965=async()=>{await openTags814(core,file);return !!parent()}
window.search965=q=>{search().value=q;search().dispatchEvent(new Event('input'));return {create:!parent().querySelector('.tagCreate965').hidden,choices:parent().querySelector('.choices811').textContent}}
window.create965=async(q,definition)=>{
 window.search965(q)
 search().dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
 const modal=editor();if(!modal)throw Error('Nova tag não abriu')
 const name=modal.querySelector('input[aria-label="Nome"]').value
 modal.querySelector('[aria-label="Definição"]').value=definition
 await btn(modal,'Adicionar').onclick()
 return {name,closed:!editor(),state:state(),picked:parent().querySelector('.picked811').textContent}
}
window.save965=async()=>{await btn(parent(),'Salvar').onclick();const tx=transactions.at(-1);return {state:state(),closed:!parent(),atomic:!!tx&&tx.changes.length===1&&tx.settings.length===1&&tx.semantic810===true,linked:Object.values(core.settings.semantic810).map(r=>r.name)}}
window.close965=()=>{btn(parent(),'Fechar').click();return state()}
window.duplicate965=()=>newConcept965(core.settings.semantic810,'ARTE VISUAL','').id
window.empty965=()=>{core.settings.semantic810={};raw='---\n'+JSON.stringify({...original,semanticIds:[]})+'\n---\n'+body}
window.used965=()=>{const id='t'+'2'.repeat(32);return Object.keys(usedConcepts965(registry,{[id]:{name:'Teste',definition:'Definição'}},{semanticIds:[],semanticParts:{s1:[id]}})).length}
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [900,390]){
   const page=await browser.newPage({viewport:{width,height:820},hasTouch:width<500})
   await page.addStyleTag({content:css})
   await page.evaluate(({program,touch})=>Function('icons','touch',program)({},touch),{program,touch:width<500})
   assert(await page.evaluate(()=>window.open965()))
   assert.equal((await page.evaluate(()=>window.search965('arte visual'))).create,false)
   assert.equal((await page.evaluate(()=>window.search965('Terror'))).create,false)
   const draft=await page.evaluate(()=>window.create965('artbook','Livro dedicado à apresentação de arte e ilustrações.'))
   assert.equal(draft.name,'Artbook');assert(draft.closed&&draft.picked.includes('Artbook'))
   assert.equal(draft.state.registry,1);assert.equal(draft.state.transactions,0);assert.equal(draft.state.ids.length,1)
   const saved=await page.evaluate(()=>window.save965())
   assert(saved.closed&&saved.atomic&&saved.state.body);assert.equal(saved.state.registry,2);assert.equal(saved.state.ids.length,2);assert.equal(saved.state.transactions,1);assert.equal(saved.state.writes,0)
   assert(saved.linked.includes('Artbook'));assert.equal(await page.evaluate(()=>window.duplicate965()),'t'+'1'.repeat(32))
   assert(await page.evaluate(()=>window.open965()))
   await page.evaluate(()=>window.create965('Rascunho','Conceito que não será gravado.'))
   const closed=await page.evaluate(()=>window.close965())
   assert.equal(closed.registry,2);assert.equal(closed.transactions,1)
   await page.evaluate(()=>window.empty965());assert(await page.evaluate(()=>window.open965()))
   assert.equal((await page.evaluate(()=>window.search965('Primeira Tag'))).create,true)
   assert.equal(await page.evaluate(()=>window.used965()),2)
   await page.close()
  }
  console.log('9.6.5 · criação dinâmica, aliases, temas, transação atômica, cancelamento e primeira tag OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

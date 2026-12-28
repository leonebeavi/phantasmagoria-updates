'use strict'
// node tools/testar-823-vinculos.cjs main.js
const assert=require('node:assert/strict')
const {harness}=require('./testar-800-sync.cjs')
const {token}=require('./testar-800-transporte.cjs')
const work='Obras/Exemplo.md',author='Autores/Autoria.md'
async function setup(base=true){
 const {vault,api}=harness(),a=vault(),b=vault()
 function seed(v){
  v.put(author,api.writeDoc({type:'ph-author',title:'Autoria',creatorKey:'autoria',country:'Brasil'},'PRIVATE'))
  v.put(work,api.writeDoc({type:'work',title:'Exemplo',format:'Livro',language:'pt',publisher:'Editora',isbn:'9780306406157',creator:'Autoria',wishlist:true,status:'Pendente'},'PRIVATE'))
 }
 seed(a)
 a.core.settings.identity500={[work]:'1111111111111111',[author]:'2222222222222222'}
 const x=await a.start(),y=await b.start()
 await x.setToken(token);await y.setToken(token);await x.run()
 if(base)await y.run()
 seed(b)
 b.core.settings.identity500={[work]:'3333333333333333',[author]:'4444444444444444'}
 y.dirty()
 return {a,b,x,y}
}
async function main(){
 for(const base of [true,false]){
  const {a,b,x,y}=await setup(base)
  const before=JSON.stringify(b.core.settings),files=[...b.files]
  await assert.rejects(y.run(),/Vínculos divergentes/)
  await assert.rejects(y.run({},()=>false),/Vínculos divergentes/)
  assert.equal(JSON.stringify(b.core.settings),before)
  assert.deepEqual([...b.files],files)
  await y.run({},links=>{assert.equal(links.length,2);return true})
  assert.deepEqual(b.core.settings.identity500,a.core.settings.identity500)
  assert.equal(b.files.size,2);assert(b.files.get(work).includes('PRIVATE'))
  assert.equal(y.pending,0);assert(y.canUndo);assert(y.undoLabels.some(t=>t.includes('Vínculo')))
  await x.run();await y.run()
  assert.equal(a.files.size,2)
  await y.undo()
  assert.equal(b.core.settings.identity500[work],'3333333333333333')
  await assert.rejects(y.run(),/Vínculos divergentes/)
 }
 for(const change of [{publisher:'Outra'},{volume:'2'},{language:'en'},{edition:'Especial'},{partner240:true},{isbn:'123'}]){
  const {b,y}=await setup()
  b.change(work,m=>Object.assign(m,change))
  let offered=false
  await y.run({},()=>{offered=true;return false}).catch(()=>{})
  assert.equal(offered,false)
 }
 const {a,b,x,y}=await setup()
 await assert.rejects(y.run({},async()=>{a.change(work,m=>{m.summary='Nova'});await x.run();return true}),/prévia mudou/)
 await assert.rejects(y.run({},()=>{b.change(work,m=>{m.rating=4});return true}),/prévia mudou/)
 await y.run({},()=>true)
 assert.equal(b.read(work).m.rating,4);assert.equal(b.read(work).m.summary,'Nova')
 console.log('8.2.3 · vínculos, perfis, prévia, concorrência, mescla e reversão OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})

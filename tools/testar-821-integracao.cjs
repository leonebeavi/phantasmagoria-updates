'use strict'
// node tools/testar-821-integracao.cjs main.js · sem rede e sem dados reais
const fs=require('node:fs'),assert=require('node:assert/strict')
const {token}=require('./testar-800-transporte.cjs')
const code=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',code.replace('return {Sync800,','return {readCatalog821,raw:module.exports.prototype.rawMeta330,commit260,undo260,txFiles260,removalPrefs2108,refresh140,syncValue800,capture140,plan140,restore140,allowed140,systemWrite821,Sync800,'))(require,host)
async function main(){
 const {api,vault,server}=host.exports.harness(),a=vault(),b=vault()
 const {v,core,storage}=a,work='Obras/Exemplo.md',id='id-permanente'
 const put=(title,path)=>a.put(path,api.writeDoc({type:'work',title,format:'Livro',review:'PRIVATE'},'PRIVATE'))
 put('Exemplo',work)
 core.settings.syncIds800={[work]:id}
 core.settings.stars12=[[work,'work']]
 let x=await a.start()
 await x.setToken(token);await x.run()
 const y=await b.start();await y.setToken(token);await y.run()
 const seed=core.settings.identity500[work]
 assert(seed)
 // Cache deliberadamente antigo durante a chegada de uma alteração remota.
 core.app.metadataCache={getFileCache:()=>({frontmatter:{title:'Antigo'}})}
 b.change(work,m=>{m.summary='Versão remota'})
 await y.run();await x.run()
 const read=()=>api.raw.call(core,v.getAbstractFileByPath(work))
 assert.equal(read().summary,'Versão remota')
 await x.scan();assert.equal(read().summary,'Versão remota')
 a.change(work,m=>{m.owned=true;m.started='2024-06-02'})
 b.change(work,m=>{m.wishlist=true;m.finished='2024-01-02';m.language='pt'})
 await y.run();await x.run()
 assert.equal(a.read(work).m.language,'pt')
 assert.equal(x.conflicts.length,2)
 assert.match(api.syncValue800(x.conflicts.find(c=>c.path[3]==='inventory821').local,x.conflicts.find(c=>c.path[3]==='inventory821')),/Tenho · Sim/)
 await x.run();assert.equal(x.conflicts.length,2)
 await x.resolve(Object.fromEntries(x.conflicts.map(c=>[c.key,c.path[3]==='inventory821'?'local':'remote'])))
 await y.run()
 for(const db of [a,b]){
  const m=db.read(work).m
  assert(m.owned&&!m.wishlist&&!m.started);assert.equal(m.finished,'2024-01-02')
 }
 assert.equal(x.conflicts.length,0)
 const prev=a.files.get(work)
 // Um marcador de importação surgido após ler a base impede publicar o estado intermediário.
 const marker=api.txFiles260(core).pending,scan=x.scan.bind(x),oldHead=server.head()
 a.change(work,m=>{m.publisher='Alteração local'})
 x.scan=async()=>{const result=await scan();storage.set(marker,'interrompida');return result}
 await assert.rejects(x.run(),/importação/)
 assert.equal(server.head(),oldHead);assert(x.pending)
 await assert.rejects(api.readCatalog821(core),/interrompido/)
 x.scan=scan;storage.delete(marker)
 a.put(work,prev);x.dirty(work);await x.run()
 // Simula os eventos delete/create do Obsidian, inclusive a troca da data de criação.
 const trash=v.trash,create=v.create
 v.trash=async f=>{
  assert.equal(core.removing821,f.path)
  await trash(f)
  delete core.settings.syncIds800[f.path];delete core.settings.identity500[f.path]
  core.sync800.dirty(f.path,true)
 }
 v.create=async(p,text)=>{const f=await create(p,text);core.sync800.dirty(p);return f}
 for(const publish of [false,true]){
  const item={path:work,before:a.files.get(work),after:null,removed2108:api.removalPrefs2108(core,work)}
  await api.commit260(core,[item])
  assert(!a.files.has(work));assert(x.pending)
  if(publish){
   await x.run();assert(x.state.cache.rows.works[id].deleted)
   x=await a.start()
  }
  assert.equal(await api.undo260(core),1)
  assert.equal(core.settings.syncIds800[work],id)
  assert.equal(core.settings.identity500[work],seed)
  await x.run();await y.run()
  assert.deepEqual(Object.keys(x.state.cache.rows.works),[id])
  assert.equal(x.state.cache.rows.me[id].favorite,true)
  assert.equal(a.files.get(work),prev);assert.equal(b.files.size,1)
  assert.equal(x.conflicts.length,0)
 }
 // Voltar a uma versão não mistura plugin, catálogo complementar e fila.
 const base='.obsidian/plugins/phantasmagoria-core/',manifest=base+'manifest.json'
 storage.set(manifest,JSON.stringify({id:'phantasmagoria-core',version:'8.2.0'}))
 storage.set(base+'main.js','original');storage.set(base+'data.json','PRIVATE')
 v.adapter.list=async()=>({files:[...storage.keys()]})
 const syncFiles=()=>[...storage].filter(([p])=>p.includes('sync-800-'))
 const snap=syncFiles(),head=server.head()
 await api.capture140(core)
 const files=JSON.parse([...storage].find(([p])=>p.includes('backup-'))[1])
 assert.deepEqual(files.map(x=>x.path).sort(),[base+'main.js',manifest])
 storage.set(base+'main.js','outra')
 const plan=await api.plan140(core)
 x.busy=true
 await assert.rejects(api.restore140(core,plan),/Aguarde/)
 x.busy=false
 await api.systemWrite821(core,async()=>{assert(core.updating);await assert.rejects(x.run(),/importação|operação/)})
 assert(!core.updating)
 await x.run()
 const down=async()=>{throw Error('offline')}
 const result=await api.refresh140(core,()=>{},()=>false,down,async()=>JSON.stringify({schema:1,revision:1,editions:[
  {isbn:'9788571646995',title:'Índice',publisher:'Exemplo',source:'https://example.org/item',cover:'https://example.org/local.png'}
 ]}))
 assert.match(result,/Catálogo Complementar/)
 assert.equal(core.catalog140.rows.length,1)
 const index=storage.get('.obsidian/phantasmagoria-catalogo.json')
 await api.refresh140(core,()=>{},()=>true,down,down)
 assert.equal(storage.get('.obsidian/phantasmagoria-catalogo.json'),index)
 await api.restore140(core,plan)
 assert.equal(storage.get(base+'main.js'),'original')
 assert.equal(storage.get(base+'data.json'),'PRIVATE')
 assert(core.restart140&&!core.updating)
 assert.equal(server.head(),head);assert.deepEqual(syncFiles(),snap)
 assert(!JSON.stringify(server.calls).includes('PRIVATE'));assert(!JSON.stringify(server.calls).includes('local.png'))
 console.log('8.2.1 · Mescla por grupo, cache, interrupção, IDs após desfazer, favoritos, catálogo complementar, backup e versão OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})

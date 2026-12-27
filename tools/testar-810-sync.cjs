'use strict'
// node tools/testar-810-sync.cjs main.js
// Sem token real. Usa o vault em memória e o simulador Git dos testes da série 8.0.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {token}=require('./testar-800-transporte.cjs')
const source=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',source.replace('return {Sync800,GitHub800','return {canonical810,normTag810,tagID810,validateRegistry810,validateRefs810,commitSemantic810,updateText260,Sync800,GitHub800'))(require,host)
const {harness}=host.exports
const registry={
 t001:{name:'Conceito Um',definition:'A experiência particular que serve de exemplo na primeira classificação.',aliases:['Expressão Um']},
 t002:{name:'Conceito Dois',definition:'Outra experiência que constitui o segundo eixo de classificação.'}
}
async function test(){
 const {server,api,vault}=harness(),a=vault(),b=vault()
 const {commitSemantic810:save,canonical810:canonical,normTag810:fold,tagID810:uid,validateRegistry810:validate,validateRefs810:check}=api
 assert.equal(fold('MÁgoa-de  INFÂNCIA'),fold('magoa de infancia'))
 assert.notEqual(fold('Folclore japonês'),fold('Mitologia japonesa'))
 assert.equal(new Set(Array.from({length:100},()=>uid())).size,100)
 const example=(fn)=>{const g=structuredClone(registry);fn(g.t001,g.t002,g);return g}
 const mutual=example((a,b)=>{a.related={t002:'Afinidade temática.'};b.related={t001:'Afinidade temática.'};a.aliases=['Conceito-um','CONCÉITO UM']})
 assert(validate(mutual))
 for(const alter of [
  (a,b)=>b.aliases=['EXPRESSAO-UM'],
  (a,b)=>{a.parents={t002:'Mais amplo.'};b.parents={t001:'Mais amplo.'}},
  a=>a.parents={t002:''},a=>a.related={t001:'Indevido.'},a=>a.name=' '.repeat(20),
  a=>a.aliases=['x'.repeat(91)],a=>a.definition='https://example.org/PRIVATE.png',
  a=>a.definition='x'.repeat(801),a=>a.parents={t002:'x'.repeat(401)},
  a=>a.related={inexistente:'Desconhecida.'},a=>a.mergedInto='inexistente',
  (a,b)=>{a.mergedInto='t002';b.mergedInto='t001'},
  (a,b)=>{a.mergedInto='t002';b.parents={t001:'Referência circular.'}}
 ])assert.throws(()=>validate(example(alter)))
 assert.equal(canonical('t001',example(a=>a.mergedInto='t002')),'t002')
 assert(check({type:'work',format:'Série',semanticIds:['t001'],semanticMode:'individual',semanticParts:{s1:['t002'],s1e2:[]}},registry))
 for(const m of [{semanticIds:['t001','t001']},{semanticIds:['typo']},{semanticMode:'unknown'},{semanticParts:{s0:[]}},{semanticParts:{s2e0:[]}},{semanticParts:{s1:['typo']}},{type:'ph-author',semanticIds:['t001']}])assert.throws(()=>check(m,registry))
 const many=Object.fromEntries(Array.from({length:65},(_,i)=>['tag'+i,{name:'Uma tag '+i,definition:'Exemplo.'}]))
 assert(check({semanticIds:Object.keys(many).slice(0,64)},many));assert.throws(()=>check({semanticIds:Object.keys(many)},many))
 const p='Obras/Exemplo.md',work={type:'work',format:'Livro',title:'Exemplo',review:'PRIVATE',cover:'PRIVATE.png'}
 a.put(p,api.writeDoc(work,'PRIVATE'))
 let sync=await a.start()
 const edit=(path,patch)=>{
  const before=a.files.get(path),m=a.read(path).m
  const after=api.updateText260(before,{...m,...patch})
  return {path,before,after,label:m.title}
 }
 assert(await save(a.core,registry,[],{}))
 assert(sync.canUndo);assert.deepEqual(a.core.settings.semantic810,registry)
 assert.equal(server.calls.length,0)
 await assert.rejects(save(a.core,registry,[],{}))
 sync=await a.start();await sync.undo();assert.equal(a.core.settings.semantic810,undefined)
 assert(!await save(a.core,{}))
 assert.equal(server.calls.length,0)
 const raw=a.files.get(p),classification=edit(p,{semanticIds:['t001']})
 const interrupted={semantic810:true,seq:sync.state.seq+1,changes:[classification],settings:[{key:'semantic810',after:registry}]}
 a.storage.set(sync.path('pendente'),api.state800(interrupted))
 a.put(p,classification.after)
 sync=await a.start()
 assert.equal(a.files.get(p),raw);assert(!a.core.settings.semantic810);assert(!sync.pending)
 assert(!a.storage.has(sync.path('pendente')))
 await save(a.core,registry,[classification],{})
 a.change(p,m=>{m.semanticIds=['t002']})
 await assert.rejects(sync.undo(),/classificação mudou/)
 assert(sync.canUndo);assert.deepEqual(a.read(p).m.semanticIds,['t002'])
 a.change(p,m=>{m.semanticIds=['t001'];m.review='PRIVATE posterior';m.position=9;return 'PRIVATE texto posterior'})
 sync=await a.start();await sync.undo()
 assert.equal(a.read(p).m.position,9)
 assert.equal(a.read(p).m.review,'PRIVATE posterior');assert(a.read(p).body.includes('PRIVATE texto posterior'))
 assert(!a.read(p).m.semanticIds);assert(!a.core.settings.semantic810)
 a.put(p,raw)
 assert.equal(server.calls.length,0)
 await sync.setToken(token);await sync.run()
 const oldHead=server.head()
 assert.equal(server.blob('sync/manifest.json').minor,1)
 assert(!Object.keys(server.paths()).some(p=>p.startsWith('sync/concepts/')))
 delete sync.state.cache.rows.concepts
 sync.needsScan=true;await sync.run();assert.equal(server.head(),oldHead)
 const id=Object.keys(sync.state.cache.rows.works)[0],remote=new api.GitHub800(token,server.request)
 async function upstream(fn){
  const before=await remote.read(),rows=structuredClone(before.rows)
  fn(rows);return remote.write(before,rows)
 }
 await upstream(r=>{r.works[id].publisher='Edição'})
 await sync.run()
 const lastUndo=sync.state.undo
 const before=a.files.get(p)
 await assert.rejects(save(a.core,registry,[edit(p,{review:'NÃO'})]))
 await assert.rejects(save(a.core,{...registry,t003:{name:'Tag',definition:'PRIVATE',secret:'PRIVATE'}}))
 await assert.rejects(save(a.core,registry,[edit(p,{semanticIds:['t999']})]))
 assert.equal(a.files.get(p),before)
 const stale=edit(p,{semanticIds:['t001']})
 a.put(p,before+' ALTERADO')
 await assert.rejects(save(a.core,registry,[stale]))
 assert(!a.storage.has(sync.path('pendente')));assert.equal(a.files.get(p),before+' ALTERADO')
 a.put(p,before)
 await save(a.core,registry,[edit(p,{semanticIds:['t001']})])
 assert(sync.pending);await sync.run()
 const manifest=server.blob('sync/manifest.json')
 assert.equal(manifest.minor,2);assert.equal(manifest.tables.concepts.reduce((s,n)=>s+n,0),2)
 assert.deepEqual(sync.state.cache.rows.concepts,registry)
 assert(!JSON.stringify(server.calls).includes('PRIVATE'))
 assert(a.files.get(p).includes('PRIVATE'))
 assert.equal(server.blob('sync/index.json').rows.filter(r=>r[0]==='concepts').length,2)
 const y=await b.start();await y.setToken(token);await y.run()
 assert.deepEqual(b.core.settings.semantic810,registry);assert.deepEqual(b.read(p).m.semanticIds,['t001'])
 sync=await a.start();await sync.undo()
 assert.equal(a.files.get(p),before);assert.equal(a.core.settings.semantic810,undefined)
 assert.deepEqual(sync.state.undo,JSON.parse(JSON.stringify(lastUndo)))
 await sync.run()
 assert.deepEqual(sync.state.cache.rows.concepts.t001,{deleted:true})
 assert.equal(server.blob('sync/manifest.json').minor,2)
 await y.run();assert.deepEqual(b.core.settings.semantic810,{});assert.equal(b.read(p).m.semanticIds,undefined)
 await save(a.core,registry,[edit(p,{semanticIds:['t001']})]);await sync.run()
 const local=structuredClone(registry)
 local.t001.definition='Definição revista localmente para verificar a resolução de conflitos.'
 await save(a.core,local)
 await upstream(r=>{r.concepts.t001.name='Nome novo'})
 await sync.run();assert(!sync.conflicts.length)
 assert.equal(a.core.settings.semantic810.t001.name,'Nome novo')
 assert.equal(sync.state.cache.rows.concepts.t001.definition,local.t001.definition)
 local.t001.name='Nome local'
 await save(a.core,local)
 await upstream(r=>{r.concepts.t001.name='Nome remoto';r.works[id].original='Título de origem'})
 await sync.run();assert.equal(sync.conflicts.length,1)
 assert.equal(a.read(p).m.original,'Título de origem')
 assert.equal(a.core.settings.semantic810.t001.name,'Nome local')
 sync=await a.start();await sync.run();assert.equal(sync.conflicts.length,1)
 await sync.resolve({[sync.conflicts[0].key]:'remote'})
 assert.equal(a.core.settings.semantic810.t001.name,'Nome remoto')
 assert.equal(sync.conflicts.length,0)
 const current=structuredClone(a.core.settings.semantic810)
 await save(a.core,current,[edit(p,{semanticIds:['t001','t002']})])
 await upstream(r=>{r.concepts.t002={deleted:true};r.works[id].language='pt'})
 await sync.run()
 assert.equal(sync.conflicts[0].key,'semantic810')
 assert.equal(a.read(p).m.language,'pt')
 await sync.resolve({semantic810:'local'})
 assert.deepEqual(sync.state.cache.rows.works[id].semanticIds,['t001','t002'])
 assert.deepEqual(sync.state.cache.rows.concepts.t002,current.t002)
 await upstream(r=>{r.concepts.t001.mergedInto='t002'})
 await sync.run();assert.equal(a.core.settings.semantic810.t001.mergedInto,'t002')
 const head=server.head()
 await upstream(r=>{r.concepts.t002.mergedInto='t001'})
 await assert.rejects(sync.run());assert.equal(a.core.settings.semantic810.t002.mergedInto,undefined)
 server.reset(head)
 const snapshot=structuredClone(a.core.settings.semantic810),old=a.files.get(p)
 const next=structuredClone(snapshot);next.t002.name='Atualização não gravada'
 let attempts=0
 a.core.save=async()=>++attempts!==1
 await assert.rejects(save(a.core,next,[edit(p,{semanticIds:['t002']})]))
 assert.deepEqual(a.core.settings.semantic810,snapshot);assert.equal(a.files.get(p),old)
 assert(!a.storage.has(sync.path('pendente')))
 console.log('8.1 · sem token, dois vaults, migração, consentimento, histórico local, reversão, conflitos, fusões e integridade OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})

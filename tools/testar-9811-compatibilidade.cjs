'use strict'
// node tools/testar-9811-compatibilidade.cjs core/main.js
// Contratos persistidos de 9.8.7 a 9.8.11. Cofre isolado e nenhuma conexão de rede.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {candidates987,queueRead987,cycle987,proposals988,read989,createdFields9810,txFiles260,undo260,hints9811,Sync800,GitHub800'))(require,host)
const {api,vault}=host.exports.harness()
const queue='phantasmagoria.queue.987',ledger='phantasmagoria.decisions.989'
const now=Date.now()-1000,day=86400000
const local=json=>JSON.stringify(json)
function device(settings={}){
 const ctx=vault(settings),store=new Map(),{core}=ctx
 core.app.loadLocalStorage=k=>store.get(k)
 core.app.saveLocalStorage=(k,v)=>store.set(k,v)
 core.rows=()=>core.app.vault.getMarkdownFiles().map(f=>({f,m:api.splitDoc(ctx.files.get(f.path)).m}))
 return {...ctx,store}
}
async function queues(){
 const {core,store,put}=device()
 const m={type:'work',title:'Série de referência',format:'Série',tv174:'45674',release:'2021'}
 const raw=api.writeDoc(m,'Anotação sintética')
 put('Obras/Simulação.md',raw)
 // 9.8.7 persistia a tentativa de data sem cobertura. 9.8.8 acrescentou metadados.
 const candidates=[...api.candidates987(core).values()]
 const tv=candidates.find(j=>j.kind==='tv'),meta=candidates.find(j=>j.kind==='metadata')
 assert(tv&&meta)
 const retry={state:'retry',tries:3,due:now+day}
 const found={state:'review',source:'tv',at:now,due:now+30*day,tries:0,fields:{language:'de'}}
 const jobs={[tv.id]:retry,[meta.id]:found}
 const prior=local({version:1,enabled:false,jobs})
 store.set(queue,prior)
 let calls=0
 const tick=()=>api.cycle987(core,async()=>{calls++;throw Error('Consulta indevida')},()=>now)
 await tick()
 assert.equal(store.get(queue),prior)
 store.set(queue,local({version:1,enabled:true,jobs}))
 await tick()
 assert.equal(calls,0)
 const q=api.queueRead987(core)
 assert(q.enabled)
 assert.deepEqual(q.jobs[tv.id],{...retry,kind:'tv'})
 assert.deepEqual(q.jobs[meta.id],{...found,kind:'metadata'})
 const plans=api.proposals988(raw,m,q)
 assert.equal(plans.length,1)
 assert.equal(plans[0].meta988.value,'de')
 assert(!plans[0].meta988.verified9810,'Uma sugestão antiga continua sujeita à revisão')
 assert(!store.get(queue).includes(m.title))
 const unknown=local({version:2,enabled:true,jobs})
 store.set(queue,unknown)
 await assert.rejects(tick(),/incompatível/)
 assert.equal(calls,0)
 assert.equal(store.get(queue),unknown)
}
async function transactions(){
 const p='Obras/Edição fictícia.md',seed='0123456789abcdef'
 const ids={identity500:{[p]:seed},syncIds800:{[p]:'w'+seed}}
 const {core,store,put,storage,files}=device(JSON.parse(local(ids)))
 const m={type:'work',format:'Livro',title:'Livro fictício',creator:'Exemplo',work700:'familia',edition700:'base',hub700:['base','extra'],partner240:true}
 const before=api.writeDoc(m,'Texto sintético'),after=api.writeDoc({...m,language:'pt'},'Texto sintético')
 const items=[{path:p,before,sum:api.hash141(after)}]
 const raw=local({v:1,items,sum:api.hash141(local(items))})
 const {undo}=api.txFiles260(core)
 const key=api.hash141(local([p,'language'])),prior={source:'TVmaze',at:now-day,field:'language',appliedAt:now-day}
 const stats={applied:1,undone:0,kept:0,reopened:0},group='Catálogo local/language'
 const applied={...prior,source:'Catálogo local',appliedAt:now}
 const snapshot={version:1,counts:{[group]:stats},fields:{[key]:applied},kept:{},last:{id:api.hash141(raw),previous:{[key]:prior}}}
 store.set(ledger,local(snapshot))
 put(p,after);storage.set(undo,raw)
 // 9.8.10 acrescentou criações. O recibo anterior precisa continuar reversível.
 api.createdFields9810(core,'Obras/Outra.md',['language'])
 const data=api.read989(core)
 assert.deepEqual(data.counts[group],{...stats,created:1})
 assert.deepEqual(data.last,snapshot.last)
 put(p,after+'Alteração local')
 await assert.rejects(api.undo260(core))
 assert.equal(files.get(p),after+'Alteração local')
 assert.equal(storage.get(undo),raw)
 assert.deepEqual(api.read989(core),data)
 put(p,after)
 assert.equal(await api.undo260(core),1)
 assert.equal(files.get(p),before)
 const restored=api.read989(core)
 assert.deepEqual(restored.fields[key],prior)
 assert.deepEqual(restored.counts[group],{...stats,created:1,undone:1})
 assert.equal(restored.last,undefined)
 assert.equal(await api.undo260(core),0)
 assert.deepEqual(api.read989(core),restored)
 assert.deepEqual(core.settings.identity500,ids.identity500)
 assert.deepEqual(core.settings.syncIds800,ids.syncIds800)
 // Uma versão de recibo desconhecida nunca deve escrever a ficha ou apagar a cópia.
 const unknown=local({...JSON.parse(raw),v:2})
 put(p,after);storage.set(undo,unknown)
 await assert.rejects(api.undo260(core))
 assert.equal(files.get(p),after)
 assert.equal(storage.get(undo),unknown)
 assert.deepEqual(api.read989(core),restored)
 // Mesmo formato antigo sem extrato de decisões ou com versão futura desconhecida.
 for(const future of [undefined,local({...snapshot,version:2})]){
  if(future)store.set(ledger,future)
  else store.delete(ledger)
  put(p,after);storage.set(undo,raw)
  assert.equal(await api.undo260(core),1)
  assert.equal(files.get(p),before)
  assert.equal(store.get(ledger),future)
 }
}
function editions(){
 const work={type:'work',title:'Casas estranhas',format:'Livro',creator:'Uketsu',publisher:'Intrínseca',release:'2025',total:176,language:'pt'}
 assert(api.hints9811(work).isbn)
 for(const patch of [{hub700:['base','extra']},{edition700:'base'},{work700:'família'},{isbnUnavailable:true}])
  assert.deepEqual(api.hints9811({...work,...patch}),{})
}
;(async()=>{
 await queues()
 await transactions()
 editions()
 console.log('9.8.7 a 9.8.11 · Fila, versões locais, IDs, edições, conflito e reversão OK')
})().catch(e=>{console.error(e);process.exitCode=1})

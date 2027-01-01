'use strict'
// node tools/testar-800-sync.cjs main.js
// APIs do vault e do Git em memória. JSON é um subconjunto de YAML.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {git,token}=require('./testar-800-transporte.cjs')
function harness(){
 const server=git(),obs={requestUrl:p=>server.request(p),Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
 const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
 const api=new Function('require','module',code+'\nreturn {Sync800,GitHub800,unlink700,hash141,history,writeDoc,splitDoc,block,prepare141,apply141,parseState800,state800,project800,expand800,flatten800,validate800,materialize800,merge800,derive800,eq800,ref500}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
 function vault(settings={}){
  const files=new Map(),storage=new Map(),dirs=new Set(['Obras','Coleções','Autores']),entries=new Map(),secrets=new Map()
  let clock=0
  const put=(p,text)=>{
   const f=entries.get(p)||{path:p,stat:{ctime:++clock}}
   f.stat.mtime=++clock;f.stat.size=text.length
   files.set(p,text);entries.set(p,f);return f
  }
  const ad={exists:async p=>files.has(p)||storage.has(p)||dirs.has(p),read:async p=>storage.get(p)??files.get(p),write:async(p,s)=>storage.set(p,s),remove:async p=>storage.delete(p)}
  const v={configDir:'.obsidian',adapter:ad,getMarkdownFiles:()=>[...entries.values()],getAbstractFileByPath:p=>entries.get(p),read:async f=>files.get(f.path),
   createFolder:async p=>dirs.add(p),create:async(p,s)=>{assert(!files.has(p));return put(p,s)},trash:async f=>{files.delete(f.path);entries.delete(f.path)},
   process:async(f,fn)=>put(f.path,fn(files.get(f.path)))}
  const core={app:{vault:v,secretStorage:{getSecret:k=>secrets.get(k),setSecret:(k,v)=>secrets.set(k,v)}},settings,save:async()=>true}
  async function start(){const sync=new api.Sync800(core);core.sync800=sync;await sync.load();return sync}
  function change(path,fn){const {m,body}=api.splitDoc(files.get(path));const next=fn(m,body);put(path,api.writeDoc(m,typeof next==='string'?next:body));core.sync800.dirty(path)}
  const read=p=>api.splitDoc(files.get(p))
  return {core,v,storage,put,files,read,start,change}
 }
 return {api,server,vault}
}
module.exports={harness}
// Pausar uma leitura não descarta mudanças. Uma publicação já enviada deve terminar.
async function testUpdatePause(){
 const {api,server,vault}=harness()
 const local=vault(),sync=await local.start(),request=server.request
 const path='Obras/Pausa.md'
 const gate=()=>{
  let signal,release
  const started=new Promise(r=>signal=r),wait=new Promise(r=>release=r)
  return {started,release,async block(){signal();await wait}}
 }
 const bounded=async task=>{
  let timer
  try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Sync bloqueado')),4000)})])}
  finally{clearTimeout(timer)}
 }
 try{
  await sync.setToken(token)
  await sync.setAuto(true)
  local.put(path,api.writeDoc({type:'work',format:'Livro',title:'Pausa',wishlist:true},''))
  sync.dirty(path)
  const read=gate()
  server.request=async p=>{await read.block();return request(p)}
  const before=server.head(),first=sync.run()
  await bounded(read.started)
  const release=sync.pauseForUpdate(),releaseOther=sync.pauseForUpdate()
  await bounded(sync.whenIdleForUpdate())
  assert.equal(await first,false)
  assert.equal(sync.busy,false)
  assert.equal(sync.pending,1)
  assert.equal(sync.auto,true)
  assert.equal(sync.failures,0)
  assert.equal(sync.error,'')
  assert.equal(server.head(),before)
  release();release()
  assert(sync.updatePaused)
  await assert.rejects(sync.run(),/pausada/)
  read.release()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(server.head(),before)
  releaseOther()
  assert(!sync.updatePaused)
  const write=gate()
  server.request=async p=>{if(p.method==='PATCH')await write.block();return request(p)}
  const second=sync.run()
  await bounded(write.started)
  const resume=sync.pauseForUpdate()
  let finished=false
  const ready=sync.whenIdleForUpdate().then(()=>{finished=true})
  await new Promise(resolve=>setImmediate(resolve))
  assert(sync.busy&&!finished)
  write.release()
  await bounded(Promise.all([ready,second]))
  assert.notEqual(server.head(),before)
  assert.equal(sync.pending,0)
  assert.equal(sync.busy,false)
  local.core.restart140=true
  resume()
  await assert.rejects(sync.run(),/pausada/)
  assert.equal(sync.auto,true)
 }finally{sync.stop()}
}
async function main(){
 await testUpdatePause()
 const {api,server,vault}=harness()
 const a=vault({themeFavorites30:['Terror'],themeAvoidedPartner315:['Comédia'],secret:'PRIVATE'}),b=vault()
 const author='Autores/Autoria.md',w='Obras/Primeiro.md',p='Obras/Segundo.md',g='Coleções/Ciclo.md'
 const card=(title,extra={})=>({type:'work',format:'Livro',title,creator:'Autoria',tags:['tema/terror','privado/PRIVATE'],...extra})
 a.put(author,api.writeDoc({type:'ph-author',title:'Autoria',portrait:'PRIVATE.png',creatorKey:'autoria'},'PRIVATE'))
 a.put(g,api.writeDoc({type:'collection',title:'Ciclo',format:'Livro',themeMode:'individual',collectionMode:'serial'},'PRIVATE'))
 const privateEvent=api.block('2025-01-01','Concluído','PRIVATE comentário',{id:'event1',n:10,total:10,u:'Páginas',heading:'PRIVATE',future:'PRIVATE'})
 a.put(w,api.writeDoc(card('Primeiro',{summary:'Resumo',review:'PRIVATE',reviewTitle:'PRIVATE título',cover:'[[Anexos/PRIVATE.png]]',notes700:'PRIVATE',unknown:'PRIVATE',collection:g,volume:'1',rating:4,owned:true,status:'Concluído',date:'2025-01-01'}),'## Histórico\n\n'+privateEvent))
 a.put(p,api.writeDoc(card('Segundo',{partner240:true,rating:2,status:'Pendente'}),'PRIVATE'))
 let x=await a.start()
 await x.setToken(token);await x.check();await x.run()
 assert.equal(x.pending,0);assert(!x.canUndo)
 const first=server.head(),rows=x.state.cache.rows
 const key=path=>Object.keys(x.state.paths).find(k=>x.state.paths[k]===path)
 const id=key(w),partner=key(p),group=key(g),creator=key(author)
 assert.equal(rows.works[id].collection,group);assert.equal(rows.works[id].credits[0].id,creator)
 assert.equal(rows.me[id].rating,4);assert.equal(rows.partner[partner].rating,2);assert(!rows.me[partner])
 assert.equal(rows.history_me.event1.day,'2025-01-01');assert(rows.affinity_me[id]&&rows.affinity_partner[partner])
 assert(!JSON.stringify(server.calls).includes('PRIVATE'))
 assert(!JSON.stringify([...a.storage.values(),a.core.settings]).includes(token))
 await x.run();assert.equal(server.head(),first)
 a.change(w,m=>{m.review='PRIVATE modificação';m.reviewTitle='PRIVATE segundo título'});await x.run();assert.equal(server.head(),first)
 const y=await b.start();await y.setToken(token);await y.run()
 assert.equal(b.files.size,4);assert.equal(b.read(w).m.rating,4);assert(!b.read(w).m.review&&!b.read(w).m.reviewTitle)
 assert.equal(b.core.settings.themeAvoidedPartner315[0],'Comédia')
 await y.run();assert.equal(server.head(),first)
 const remote=new api.GitHub800(token,server.request)
 async function edit(fn){const cache=await remote.read();const r=structuredClone(cache.rows);fn(r);return remote.write(cache,r)}
 a.change(w,m=>{m.title='Mudou aqui'})
 await edit(r=>{r.me[id].rating=4.5;r.history_me.event1.day='2025-02-01';r.authors[creator].title='Autoria revista'})
 await x.run()
 assert.equal(x.conflicts.length,0);assert.equal(a.read(w).m.creator,'Autoria revista')
 assert.equal(a.read(w).m.title,'Mudou aqui');assert.equal(a.read(w).m.rating,4.5)
 assert.equal(a.read(w).m.review,'PRIVATE modificação');assert.equal(a.read(w).m.cover,'[[Anexos/PRIVATE.png]]')
 assert(a.read(w).body.includes('PRIVATE comentário'));assert(a.read(w).body.includes('2025-02-01'))
 assert.equal(x.state.cache.rows.works[id].title,'Mudou aqui')
 a.change(w,m=>{m.rating=5;m.publisher='Uma editora'})
 await edit(r=>{r.me[id].rating=1;r.partner[partner].rating=3})
 await x.run();assert.equal(x.conflicts.length,1);assert.equal(a.read(w).m.rating,5);assert.equal(a.read(p).m.rating,3)
 assert.equal(x.state.cache.rows.me[id].rating,1);assert.equal(x.state.cache.rows.works[id].publisher,'Uma editora')
 x=await a.start();await x.run();assert.equal(x.conflicts.length,1)
 const conflict=x.conflicts[0];assert.equal(conflict.base,4.5)
 await edit(r=>r.me[id].rating=2.5)
 await x.resolve({[conflict.key]:'remote'});assert.equal(x.conflicts.length,1);assert.equal(a.read(w).m.rating,5)
 await x.resolve({[conflict.key]:'remote'});assert.equal(a.read(w).m.rating,2.5);assert.equal(x.conflicts.length,0)
 await x.undo();assert.equal(a.read(w).m.rating,5);await x.run();assert.equal(x.state.cache.rows.me[id].rating,5)
 a.change(p,m=>{m.rating=3.5})
 server.fail={at:'/branches/main',status:0}
 await assert.rejects(x.run());assert(x.pending);assert(!x.error.includes(token))
 x=await a.start();assert(x.pending);await x.run();assert.equal(x.state.cache.rows.partner[partner].rating,3.5)
 server.fail={at:'/branches/main',status:401};await assert.rejects(x.run(),/token/);await x.run()
 const good=server.head(),safe=a.files.get(w)
 for(const fn of [r=>r.works[id].review='invasão',r=>r.works[id].credits=[{id:'desconhecido'}],r=>r.me[id].rating=9,r=>r.works[id].summary='https://example.org/img.jpg',r=>r.works[id].collection=partner,r=>r.works[id].episodeNames={'1':{'private':'xx'}},r=>r.works.extra={...r.works[id]}]){
  await edit(fn);await assert.rejects(x.run());assert.equal(a.files.get(w),safe);server.reset(good)
 }
 await x.run()
 await edit(r=>{r.works[id].language='pt';r.works[partner].language='en'})
 const process=a.v.process
 let count=0
 a.v.process=async(f,fn)=>{if(++count===2)throw Error('interrompido');return process(f,fn)}
 await assert.rejects(x.run());assert.equal(a.files.get(w),safe);assert(!a.read(p).m.language);a.v.process=process
 await x.run();assert.equal(a.read(p).m.language,'en')
 await edit(r=>{r.works[id]={deleted:true}})
 await x.run();assert(!a.files.has(w));assert(x.canUndo)
 assert([...a.storage.keys()].some(k=>k.includes('arquivo-')&&a.storage.get(k).includes('PRIVATE comentário')))
 await x.undo();assert.equal(a.read(w).m.review,'PRIVATE modificação');await x.run();assert.equal(x.state.cache.rows.works[id].title,'Mudou aqui')
 await edit(r=>{r.history_me.event1={deleted:true}})
 await x.run()
 assert(a.read(w).body.includes('PRIVATE comentário'));assert(!api.history(a.read(w).body,true).length)
 await x.undo();await x.run();assert.equal(x.state.cache.rows.history_me.event1.work,id)
 const after=a.files.get(w);await a.v.trash(a.v.getAbstractFileByPath(w))
 x=await a.start();await x.run();assert.equal(x.conflicts.length,1)
 await x.resolve({[x.conflicts[0].key]:'remote'});assert(a.files.has('Obras/Mudou aqui.md'))
 const restored='Obras/Mudou aqui.md'
 await a.v.trash(a.v.getAbstractFileByPath(restored));x.dirty(restored,true)
 await x.run();assert.deepEqual(x.state.cache.rows.works[id],{deleted:true})
 assert(!JSON.stringify(server.calls).includes('PRIVATE'))
 await edit(r=>{r.works.w1={title:'Edição 1',format:'Livro',owner:'me'};r.works.w2={title:'Edição 2',format:'Livro',owner:'me'}
  r.editions.w1={work700:'obra',edition700:'e1',rev700:'rev',hub700:['e1','e2']};r.editions.w2={work700:'obra',edition700:'e2',rev700:'rev'}})
 await x.run();assert.equal(a.read('Obras/Edição 1.md').m.hub700.length,2)
 assert(x.state.cache.rows.affinity_me.w1&&!x.state.cache.rows.affinity_me.w2)
 const pair=['Obras/Edição 1.md','Obras/Edição 2.md'].map(p=>({...a.read(p),f:{path:p}}))
 pair[1].m.review='PRIVATE'
 api.unlink700(pair,pair[1]);assert.equal(pair[1].m.review,'PRIVATE');assert(!pair[0].m.hub700)
 const h=server.head()
 x=await a.start();await x.run();assert.equal(server.head(),h)
 const tx={seq:x.state.seq+1,settings:[],changes:[{path:p,before:a.files.get(p),after:a.files.get(p)+' nova'}]}
 a.storage.set(x.path('pendente'),api.state800(tx));a.put(p,tx.changes[0].after)
 x=await a.start();assert.equal(a.files.get(p),tx.changes[0].before)
 assert(!a.storage.has(x.path('pendente')))
 const f=x.path(x.state.seq%2)
 a.storage.set(f,'{"v":');x=await a.start();await x.run();assert.equal(x.conflicts.length,0)
 const groupId=key(g)
 await edit(r=>{r.collections[groupId].themeMode='shared';r.collections[groupId].themes=['Suspense','Terror']
  r.works.s1={title:'Volume A',format:'Livro',owner:'me',collection:groupId,volume:'1'}
  r.works.s2={title:'Volume B',format:'Livro',owner:'me',collection:groupId,volume:'2'}})
 await x.run()
 for(const path of ['Obras/Volume A.md','Obras/Volume B.md'])assert(a.read(path).m.tags.includes('tema/suspense'))
 await edit(r=>{r.affinity_partner[partner].score=99;r.affinity_partner[partner].leak='PRIVATE'})
 await x.run()
 assert(x.state.cache.rows.affinity_partner[partner].score<=5)
 assert(!x.state.cache.rows.affinity_partner[partner].leak)
 // Histórico simultâneo, conflito em lote e prévia por campo.
 const l1='Obras/Volume A.md',l2='Obras/Volume B.md'
 a.change(l1,m=>{m.summary='Minha sinopse'});a.change(l2,m=>{m.total=200})
 await edit(r=>{r.works.s1.summary='Outra sinopse';r.works.s2.total=232;r.works.s1.publisher='P'})
 await x.run()
 assert.equal(x.conflicts.length,2);assert.equal(a.read(l1).m.publisher,'P')
 await x.resolve(Object.fromEntries(x.conflicts.map(c=>[c.key,c.path[1]==='s1'?'local':'remote'])))
 assert.equal(x.conflicts.length,0);assert.equal(a.read(l2).m.total,232)
 assert.equal(x.state.cache.rows.works.s1.summary,'Minha sinopse')
 // A fila persiste com automação desligada e não expõe o segredo.
 await x.setAuto(true);x.dirty(l1);const firstTimer=x.timer;x.dirty(l2);assert.notEqual(x.timer,firstTimer)
 await x.setAuto(false);assert(!x.auto);await x.writing
 const z=await a.start();assert(z.pending);assert(!z.auto)
 const running=z.run();await assert.rejects(z.run(),/andamento/);await running;assert(!z.pending)
 await z.setToken('');assert(!z.configured)
 delete a.core.app.secretStorage
 await z.setToken(token);assert(z.configured);assert(!JSON.stringify(a.core.settings).includes(token))
 const q=await a.start();assert(!q.configured)
 const key800=x.path('fila')
 a.storage.set(key800,JSON.stringify({v:2}));await assert.rejects(a.start(),/incompatível/)
 console.log('GitHub Sync · vaults, perfis, conflitos, falhas, edições, histórico, privacidade e recuperação OK')
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-821-exportar.cjs main.js · Git e dois vaults em memória
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {token}=require('./testar-800-transporte.cjs')
const host={exports:{}},source=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
Function('require','module',source.replace('return {Sync800,GitHub800','return {catalogSnapshot352,compact500,readCatalog821,exportState821,plan260,Sync800,GitHub800'))(require,host)
const cli=require('./validar-importacao.cjs').createValidator(process.argv[2]||'main.js')
async function main(){
 const {server,api,vault}=host.exports.harness(),a=vault({secret:'PRIVATE'}),b=vault()
 const w='Obras/Inicial.md',g='Coleções/Arco.md'
 const card=(p,m)=>a.put(p,api.writeDoc(m,'PRIVATE'))
 card(w,{type:'work',title:'Inicial',format:'Livro',review:'PRIVATE',cover:'PRIVATE.png',collection:g,volume:'1',tags:['tema/drama','PRIVATE']})
 card(g,{type:'collection',title:'Arco',format:'Livro',collectionMode:'serial',themeMode:'shared',tags:['tema/drama'],semanticMode:'shared',semanticIds:['t1']})
 a.core.settings.semantic810={t1:{name:'Primeiro Conceito',definition:'Experiência estrutural que sustenta a narrativa.'}}
 const sync=await a.start();await sync.setToken(token);await sync.run()
 const key=p=>Object.keys(sync.state.paths).find(k=>sync.state.paths[k]===p)
 const base=key(w),group=key(g)
 assert(base&&group)
 const remote=new api.GitHub800(token,server.request),cache=await remote.read(),rows=structuredClone(cache.rows)
 const id='w-remoto',person='a-remota'
 rows.authors[person]={title:'Autoria',born:'1981'}
 rows.works[id]={owner:'partner',format:'Livro',title:'Zeta',release:'2025',credits:[{id:person}],themes:['Drama'],semanticIds:['t1']}
 rows.works.segunda={owner:'partner',format:'Livro',title:'Outra Edição'}
 rows.editions[id]={work700:'work',edition700:'ed1',rev700:'rev',hub700:['ed1','ed2']}
 rows.editions.segunda={work700:'work',edition700:'ed2',rev700:'rev'}
 await remote.write(cache,rows);await sync.run()
 const peer=await b.start();await peer.setToken(token);await peer.run()
 const asObject=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
 async function take(x){
  const initial=new Map(x.files),head=server.head()
  x.core.rawMeta330=()=>({title:'PRIVATE'})
  x.v.cachedRead=async()=>{throw Error('cache defasado')}
  const {resolved,settings,state}=await api.readCatalog821(x.core)
  const compact=api.compact500(resolved,settings),{json,text}=api.catalogSnapshot352(resolved,settings),data=JSON.parse(json),index=JSON.parse(compact)
  assert(![compact,json,text,state].join('').includes('PRIVATE'))
  assert(![compact,json,text,state].join('').includes(token))
  assert(text.includes('Primeiro Conceito')&&text.includes('1981'))
  assert.equal(data.authors[0].id,person);assert.equal(asObject(index.authors,index.authorRows[0]).born,'1981')
  assert.deepEqual(data.collections[0].members,[base]);assert.equal(data.collections[0].id,group)
  assert.equal(data.identities700[0].editions.find(e=>e.id==='ed2').syncId,'segunda')
  assert.deepEqual(index.semantic,data.semantic)
  const works=owner=>index.profiles[owner].works.map(r=>asObject(index.works,r))
  assert.equal(works('me').length,1);assert.deepEqual(works('me')[0].semanticIds,['t1'])
  assert.deepEqual(works('me')[0].themes,['Drama'])
  for(const owner of ['me','partner'])for(const row of works(owner)){
   const item=data.works.find(e=>e.id===row.id)
   assert.equal(item.owner,owner)
   for(const k of ['title','ref','semanticIds','themes','authorIds'])assert.deepEqual(item[k]||[],row[k]||[])
  }
  const edition=works('partner').find(e=>e.id==='segunda')
  assert.deepEqual(edition.themes,['Drama']);assert.deepEqual(edition.semanticIds,['t1'])
  const target=works('partner').find(e=>e.id===id)
  assert.equal(target.release,'2025');assert.deepEqual(target.authorIds,[person]);assert.notEqual(target.ref,id)
  assert.deepEqual(x.files,initial);assert.equal(server.head(),head)
  return target
 }
 const first=await take(a),other=await take(b)
 assert.equal(first.id,other.id)
 const updates=await remote.read(),changed=structuredClone(updates.rows)
 changed.works[id].title='A Nova Obra'
 await remote.write(updates,changed);await sync.run()
 assert.equal((await take(a)).title,'A Nova Obra')
 a.v.getFiles=a.v.getMarkdownFiles;a.v.cachedRead=a.v.read
 const input=(ref,owner='me')=>JSON.stringify({schema:'phantasmagoria/2',op:'edit',owner,format:'Livro',columns:['ref','favorite'],rows:[[ref,true]]})
 const plan=(...args)=>api.plan260(a.core,input(...args))
 for(const ref of [id,first.ref]){
  assert(cli(input(ref,'partner')).edits)
  await assert.rejects(plan(ref))
  await plan(ref,'partner')
 }
 assert.throws(()=>cli(input('../segredo')))
 const orig=a.core.settings.syncIds800[w]
 a.core.settings.syncIds800[w]=first.ref
 await assert.rejects(plan(first.ref,'partner'))
 if(orig)a.core.settings.syncIds800[w]=orig
 else delete a.core.settings.syncIds800[w]
 const status=api.exportState821({pending:1,error:token,conflicts:[{field:'PRIVATE'}]},false)
 for(const term of ['Offline','Pendentes','Conflito','Falha'])assert(status.includes(term))
 assert(!status.includes(token)&&!status.includes('PRIVATE'))
 const read=a.v.read
 let once=true
 a.v.read=async f=>{const raw=await read(f);if(once&&f.path===w){once=false;a.change(w,m=>{m.title='Depois'})}return raw}
 assert.equal((await api.readCatalog821(a.core)).resolved.find(r=>r.f.path===w).m.title,'Depois')
 a.v.read=async()=>{throw Error('orphan')}
 await assert.rejects(api.readCatalog821(a.core))
 console.log('Exportar Acervo · dois vaults, IDs, perfis, herança, edições, /2 edit, cache e privacidade OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})

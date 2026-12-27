'use strict'
// node tools/testar-820-assets.cjs main.js
// Vault e Git em memória. O transporte de imagens e o decodificador são simulados.
// O validador, o planejamento, a verificação de dimensões e a transação são os do plugin.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {token}=require('./testar-800-transporte.cjs')
const host={exports:{}}
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('const code=fs.readFileSync',"const code='const Image=class {async decode(){} naturalWidth=240;naturalHeight=360};\\n'+fs.readFileSync")
 .replace('return {Sync800,GitHub800','return {syncPrompt820,syncedId820,prompt260,read800,validPack260,plan260,apply260,undo260,pending260,images(get){fetchCoverURL=get;coverWarning261=async()=>""},Sync800,GitHub800')
Function('require','module',src)(require,host)
const {api,server,vault}=host.exports.harness()
const cli=require('./validar-importacao.cjs').createValidator(process.argv[2]||'main.js')
const source='https://example.org/fonte',cover='https://example.org/LOCAL/capa.png',portrait='https://example.org/LOCAL/retrato.png'
const row=(id,opts={})=>({id,source,cover,...opts})
const pack=(...rows)=>JSON.stringify({schema:'phantasmagoria/2',op:'assets',rows})
const requests=[]
api.images(async url=>{
 requests.push(url)
 if(url.includes('grande'))return {type:'image/png',size:20971521,arrayBuffer:()=>{throw Error('Imagem acima do limite foi lida')}}
 const png=new DataView(new ArrayBuffer(48))
 png.setUint32(0,0x89504e47);png.setUint32(4,0x0d0a1a0a)
 png.setUint32(16,url.includes('minima')?32:240);png.setUint32(20,360)
 return new Blob([png],{type:'image/png'})
})
function validation(){
 const valid=pack(row('id-a'),{id:'id-b',source,portrait},row('id-c',{coverQuality:'front',coverCorners:[[1,1],[98,1],[98,99],[1,99]],coverRatio:.7}))
 assert.equal(cli(valid).rows.length,3)
 assert.throws(()=>cli(valid.padEnd(5242881)),/5 MB/)
 const hundred=Array.from({length:100},(_,i)=>row('id-'+i))
 assert.equal(cli(pack(...hundred)).rows.length,100)
 for(const raw of [
  pack(),pack(...hundred,row('extra')),pack(row('id-a'),row('id-a')),pack({id:'id-a',source}),pack({id:'id-a',cover}),
  pack(row('')),pack(row('a/b')),pack(row('__proto__')),pack(row('constructor')),pack(row('a'.repeat(101))),
  pack(row('id-a',{portrait})),pack({id:'id-b',source,portrait,coverQuality:'front'}),
  pack(row('id-a',{title:''})),pack(row('id-a',{coverRatio:1})),pack(row('id-a',{coverCorners:[[1,1]]})),
  pack(row('id-a',{coverQuality:'unknown'})),pack(row('id-a',{replace:'true'})),
  ...['rating','semanticIds','review','summary','owner','path','notes','url','set','password'].map(k=>pack(row('id-a',{[k]:'LOCAL'}))),
  ...['file:///tmp/x','data:image/png,0','http://example.org/capa.png','https://localhost/x','https://127.0.0.1/x','https://user:password@example.org/x','Anexos/Capas/x.png',cover+'?access_token=LOCAL'].flatMap(url=>[pack(row('id-a',{cover:url})),pack(row('id-a',{source:url})),pack({id:'id-b',source,portrait:url})]),
  JSON.stringify({schema:'phantasmagoria/2',op:'assets',rows:[row('id-a')],works:[]}),
  pack(row('id-a')).replace('phantasmagoria/2','phantasmagoria/1')
 ])assert.throws(()=>cli(raw),undefined,raw.slice(0,120))
 assert.equal(requests.length,0)
}
function setup(){
 const a=vault(),{v,core,files}=a
 const all=v.getMarkdownFiles
 v.getFiles=all;v.getMarkdownFiles=()=>all().filter(f=>f.path.endsWith('.md'))
 v.cachedRead=v.read;v.readBinary=v.read
 v.createBinary=async(p,bytes)=>{
  assert(bytes instanceof ArrayBuffer)
  const f=await v.create(p,bytes)
  f.extension=p.split('.').pop();f.stat.size=bytes.byteLength
  return f
 }
 core.app.metadataCache={
  getFirstLinkpathDest:p=>v.getAbstractFileByPath(p),
  getFileCache:f=>f.path.endsWith('.md')?{frontmatter:a.read(f.path).m}:null
 }
 const graph=()=>api.project800(v.getMarkdownFiles().map(f=>api.read800(f,files.get(f.path),core.settings)),core.settings)
 const plan=(...rows)=>api.plan260(core,pack(...rows))
 const change=(r,use)=>{assert(r.asset820);r.asset820.use=use}
 return {...a,graph,plan,change}
}
async function integration(){
 const {core,start,v,files,read,put,graph,plan,change}=setup()
 const w='Obras/Catálogo.md',p='Obras/Outro.md',a='Autores/Autoria.md',o='Autores/Organização.md'
 const putDoc=(k,m)=>put(k,api.writeDoc(m,'LOCAL · Comentário e resenha\n'))
 const m={type:'work',format:'Livro',title:'Homonímia',creator:'Autoria',review:'LOCAL',tags:['tema/terror','LOCAL'],rating:4,owned:true}
 putDoc(w,m);putDoc(p,{...m,rating:2,partner240:true})
 putDoc(a,{type:'ph-author',title:'Autoria',portraitUnknown200:true})
 putDoc(o,{type:'ph-author',title:'Organização',organization:true})
 const sync=await start();await sync.setToken(token);await sync.run()
 const id=k=>Object.keys(sync.state.paths).find(x=>sync.state.paths[x]===k)
 const work=id(w),partner=id(p),person=id(a),org=id(o)
 assert([work,partner,person,org].every(Boolean))
 const mapped=api.syncedId820(core,v.getAbstractFileByPath(w),m)
 assert.equal(mapped,work)
 assert.equal(api.syncedId820(core,{path:'Obras/Outra.md'},m),undefined)
 for(const who of [false,true]){
  const prompt=api.syncPrompt820('Exemplo',who)
  assert(prompt.includes('GitHub Sync')&&prompt.includes('op assets')&&prompt.includes('Perfil '+(who?'partner':'me')))
  assert(api.prompt260('Exemplo',who).includes('phantasmagoria/'))
 }
 const detail=fields=>api.syncPrompt820('',false,[{id:'oldfix',syncId820:mapped,title:m.title,fields,review:'LOCAL',path:w,replace:true}])
 assert(!detail(['themes']).includes('assets'))
 assert(detail(['cover']).includes('Não altere o GitHub'))
 const combined=detail(['cover','themes'])
 assert(!['oldfix',w,'LOCAL'].some(x=>combined.includes(x)))
 assert.deepEqual(JSON.parse(combined.split('\n').pop()),[{id:work,title:m.title,fields:['cover','themes'],replace:true}])
 const pristine=new Map(files),before=graph(),base=server.head()
 const batch=[row(partner,{title:'Homonímia'}),{id:org,source,portrait},{id:person,source,portrait},row('aguardando',{cover:cover+'?ausente'})]
 const preview=await plan(...batch)
 assert.deepEqual(files,pristine)
 assert.deepEqual(requests.sort(),[cover,portrait].sort())
 assert.equal(preview.changes.length,4)
 assert.equal(preview.pending820,1)
 assert.equal(preview.rows.find(r=>r.title==='aguardando').action,'Aguardando')
 const choice=preview.rows.find(r=>r.title==='Homonímia')
 assert.equal(choice.asset820.use,true)
 change(choice,false);preview.select261()
 assert.equal(preview.changes.length,2)
 assert(!preview.changes.some(c=>c.path===p||c.path.startsWith('Anexos/Capas/')))
 change(choice,true);preview.select261()
 assert.equal(preview.changes.length,4)
 await api.apply260(core,preview)
 assert.equal(v.getMarkdownFiles().length,4)
 assert.equal(files.get(w),pristine.get(w));assert.equal(files.get(a),pristine.get(a))
 assert.equal(read(p).m.rating,2);assert(read(p).body.includes('LOCAL'))
 assert.equal(read(p).m.review,'LOCAL');assert.equal(read(p).m.partner240,true)
 assert.match(read(p).m.cover,/Anexos\/Capas\//);assert.match(read(o).m.portrait,/Anexos\/Retratos\//)
 assert.deepEqual(graph(),before)
 const installed=new Map(files)
 requests.length=0
 assert.equal((await plan(...batch)).changes.length,0)
 assert.equal(requests.length,0)
 assert.deepEqual(files,installed)
 sync.dirty(p);sync.dirty(o);await sync.run()
 assert.equal(server.head(),base)
 assert(!JSON.stringify(server.calls).includes('LOCAL'))
 assert.equal(await api.undo260(core),4)
 assert.deepEqual(files,pristine)
 // Falha na segunda gravação de ficha. Restaura também todos os anexos novos.
 const original=v.process
 let saves=0
 v.process=async(f,fn)=>{if(++saves===2)throw Error('Interrupção simulada');return original(f,fn)}
 try{await assert.rejects(api.apply260(core,await plan(...batch)),/Interrupção simulada/)}finally{v.process=original}
 assert.deepEqual(files,pristine)
 assert.equal(await api.pending260(core),false)
 const pending=await plan(row(work))
 putDoc(w,{...m,rating:3})
 const modified=new Map(files)
 await assert.rejects(api.apply260(core,pending))
 assert.deepEqual(files,modified)
 // O mesmo ID remoto chega ao vault. O pacote passa a valer sem recriar a obra.
 const remote=new api.GitHub800(token,server.request),cache=await remote.read()
 const rows=structuredClone(cache.rows)
 rows.works.aguardando={owner:'me',format:'Livro',title:'Nova Obra'}
 rows.works.edicao2={owner:'me',format:'Livro',title:'Outra Edição'}
 rows.editions.aguardando={work700:'work',edition700:'ed1',rev700:'rev',hub700:['ed1','ed2']}
 rows.editions.edicao2={work700:'work',edition700:'ed2',rev700:'rev'}
 await remote.write(cache,rows);await sync.run()
 const here=sync.state.paths.aguardando,second=sync.state.paths.edicao2
 assert(here&&second&&files.has(here)&&files.has(second))
 const linked=new Map(files)
 const mixed=await plan(row('edicao2'),row('aguardando',{cover:cover+'?minima'}))
 assert.equal(mixed.pending820,1)
 assert.equal(mixed.changes.length,2)
 await api.apply260(core,mixed)
 assert(read(second).m.cover);assert.equal(files.get(here),linked.get(here))
 assert.equal(read(second).m.edition700,'ed2')
 await api.undo260(core);assert.deepEqual(files,linked)
 requests.length=0
 const shared=await plan(row('edicao2'),row('aguardando'))
 assert.equal(requests.length,1)
 assert.equal(shared.changes.length,3)
 change(shared.rows[1],false);shared.select261();assert.equal(shared.changes.length,2)
 change(shared.rows[0],false);shared.select261();assert.equal(shared.changes.length,0)
 const stale=await plan(batch[3])
 core.settings.syncIds800[here]='outro'
 await assert.rejects(api.apply260(core,stale))
 assert.deepEqual(files,linked)
 core.settings.syncIds800[here]='aguardando'
 await api.apply260(core,await plan(batch[3]))
 assert(read(here).m.cover);assert.equal(files.get(second),linked.get(second))
 assert(!JSON.stringify(server.calls).includes('LOCAL'))
}
async function protection(){
 const {core,v,files,read,put,plan,change}=setup()
 const w='Obras/Um.md',a='Autores/Dois.md',g='Coleções/Grupo.md',old='Anexos/Capas/Anterior.png'
 const f=put(w,api.writeDoc({title:'Um',type:'work',format:'Livro',collection:g,cover:'[['+old+']]'},'LOCAL'))
 put(a,api.writeDoc({title:'Dois',type:'ph-author',portraitUnknown200:true},'LOCAL'))
 put(g,api.writeDoc({title:'Grupo',type:'collection',format:'Livro',partner240:true},'LOCAL'))
 put('Obras/Outro.md',api.writeDoc({type:'work',title:'Outro',format:'Livro',partner240:true,cover:'[[Anexos/Capas/Um.png]]'},'LOCAL'))
 core.settings.syncIds800={[w]:'id-1',[a]:'id-2',[g]:'id-3'}
 await v.createBinary(old,new ArrayBuffer(128))
 const original=new Map(files)
 assert.equal((await plan(row('id-1'),{id:'id-2',source,portrait})).changes.length,0)
 requests.length=0
 await assert.rejects(plan(row('id-1',{title:'Outro',replace:true})),/tipo|título/i)
 await assert.rejects(plan({id:'id-1',source,portrait,replace:true}),/tipo|título/i)
 await assert.rejects(plan(row('id-2')),/tipo|título/i)
 assert.deepEqual(files,original)
 assert.equal(requests.length,0)
 assert.equal(api.read800(f,files.get(w),core.settings).id,'id-1')
 const substitute=await plan(row('id-1',{replace:true}))
 assert.match(substitute.rows[0].detail,/Perfil Dela/)
 assert.equal(substitute.changes.length,0)
 assert.equal(substitute.rows[0].asset820.use,false)
 change(substitute.rows[0],true);substitute.select261()
 await api.apply260(core,substitute)
 assert(!files.has('Anexos/Capas/Um.png'))
 assert(files.has(old));assert(!read(w).m.cover.includes(old))
 const identical=await plan(row('id-1',{replace:true}))
 assert.equal(identical.changes.length,0)
 assert(!identical.rows[0].asset820)
 await api.undo260(core);assert.deepEqual(files,original)
 const limited=await plan(row('id-3',{coverQuality:'limited'}))
 assert.equal(limited.changes.length,0)
 assert.equal(limited.rows[0].asset820.use,false)
 change(limited.rows[0],true);limited.select261()
 await api.apply260(core,limited)
 assert(read(g).m.cover);await api.undo260(core);assert.deepEqual(files,original)
 for(const issue of ['minima','grande']){
  const bad=await plan(row('id-3',{cover:cover+'?'+issue}))
  assert.equal(bad.changes.length,0)
  assert.equal(bad.pending820,1)
 }
 await assert.rejects(api.plan260(core,pack(row('id-3')),()=>false))
 const stale=await plan(row('id-3'))
 core.settings.syncIds800[w]='id-3'
 await assert.rejects(api.apply260(core,stale),/repetido|duplicado/i)
 await assert.rejects(plan(row('id-3')),/repetido|duplicado/i)
 assert.deepEqual(files,original)
}
;(async()=>{
 validation();await integration();await protection()
 console.log('8.2.0 · Imagens locais, IDs, prévia, seleção, validação, sincronização, privacidade e reversão OK')
})().catch(e=>{console.error(e);process.exitCode=1})

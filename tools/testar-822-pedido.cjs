'use strict'
// node tools/testar-822-pedido.cjs main.js
// Vault e Git em memória. Somente fichas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {token}=require('./testar-800-transporte.cjs')
const host={exports:{}}
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {prepareDiagnostic822,diagnosticTargets260,diagnosticPrompt822,fixId260,plan260,syncedId820,Sync800,GitHub800')
Function('require','module',src)(require,host)
const {api,server,vault}=host.exports.harness()
async function main(){
 const a=vault(),{v,core,files}=a
 const author='Autores/Exemplo.md',book='Obras/Exemplo.md'
 const person={type:'ph-author',title:'Autoria Sintética',summary:'Biografia',birthUnknown:true}
 const work={type:'work',title:'Livro Sintético',format:'Livro',creator:person.title,review:'LOCAL',cover:'[[Anexos/LOCAL.png]]',rating:4}
 const f=a.put(author,api.writeDoc(person,'LOCAL'))
 a.put(book,api.writeDoc(work,'LOCAL'))
 v.getFiles=v.getMarkdownFiles
 v.cachedRead=v.read
 core.app.metadataCache={getFirstLinkpathDest:p=>v.getAbstractFileByPath(p),getFileCache:f=>({frontmatter:a.read(f.path).m})}
 const sync=await a.start()
 try{
  await sync.setToken(token)
  await sync.run()
  const id=api.syncedId820(core,f,person),head=server.head(),before=[...files]
  assert(id)
  function job(p,reason,fields){
   const m=a.read(p).m
   return {kind:m.type,file260:v.getAbstractFileByPath(p),meta222:m,issue:{reason,fields}}
  }
  const targets=(...items)=>api.diagnosticTargets260(core.app,items,()=>true,v.getMarkdownFiles().map(f=>({f,m:a.read(f.path).m})),core)
  const parse=result=>{
   const text=api.diagnosticPrompt822(result)
   assert(!text.includes(token))
   assert.doesNotMatch(text,/Anexos\/|Autores\/|Obras\/|LOCAL|\.png|\.md["']|rating|review|Biografia/)
   return JSON.parse(text.split('\n').at(-1))
  }
  const mixed=job(author,'Autor incompleto','Falta preencher · nacionalidade, retrato')
  const privateJob=job(book,'Conferir data, situação e progresso')
  const remote=parse(await targets(mixed,mixed,privateJob))
  assert.deepEqual(remote.sync.map(t=>[t.id,t.fields]),[[id,['country']]])
  assert.deepEqual(remote.assets.map(t=>[t.id,t.field]),[[id,'portrait']])
  assert(!remote.fixes?.length)
  const cover=job(book,'Capa ausente')
  const imageOnly=parse(await targets(cover,privateJob))
  assert(!imageOnly.sync?.length&&!imageOnly.fixes?.length)
  assert.deepEqual(imageOnly.assets.map(t=>[t.id,t.field]),[[api.syncedId820(core,cover.file260,work),'cover']])
  assert.equal(api.diagnosticPrompt822(await targets({...mixed,until:Date.now()+60000},privateJob)),'')
  const localId=api.fixId260(author,files.get(author),['country'])
  assert(!JSON.stringify(remote).includes(localId))
  sync.error='offline'
  const offline=parse(await targets(mixed))
  assert(!offline.sync?.length)
  assert.deepEqual(offline.fixes.map(t=>[t.id,t.fields]),[[localId,['country']]])
  assert.deepEqual(offline.assets,remote.assets)
  // O importador precisa reconhecer o ID calculado só com os campos de texto.
  const plan=await api.plan260(core,JSON.stringify({schema:'phantasmagoria/1',fixes:[{id:localId,source:'https://example.org/autor',set:{country:'Brasil'}}]}))
  assert.deepEqual(plan.changes.map(x=>x.path),[author])
  assert.deepEqual([...files],before)
  sync.error=''
  const other='Autores/Outra.md'
  a.put(other,api.writeDoc({...person,title:'Segunda Autoria',portraitUnknown200:true},'LOCAL'))
  const fresh=job(other,'Autor incompleto','Falta preencher · nacionalidade, retrato')
  const both=parse(await targets(mixed,fresh,privateJob))
  assert.deepEqual(both.sync,remote.sync)
  assert.deepEqual(both.assets,remote.assets)
  assert.deepEqual(both.fixes.map(t=>t.fields),[['country']])
  const film='Obras/Filme.md',toy='Obras/Objeto.md',bad='Obras/Invalido.md'
  a.put(film,api.writeDoc({type:'work',title:'Filme Sintético',format:'Filme',summary:'',rating:4},'LOCAL'))
  a.put(toy,api.writeDoc({type:'work',title:'Objeto Sintético',format:'LEGO',productCode:'Anexos/LOCAL.png'},'LOCAL'))
  a.put(bad,api.writeDoc({type:'work',title:'Teste Impresso',format:'Livro',isbn:'123'},'LOCAL'))
  const time=job(film,'Duração audiovisual ausente'),summary=job(film,'Sem sinopse')
  const set=[summary,time,job(toy,'Falta preencher · fabricante, total de peças'),job(toy,'Código de Produto inválido'),job(bad,'ISBN inválido')]
  const ready=await api.prepareDiagnostic822(core.app,set,()=>true,v.getMarkdownFiles().map(f=>({f,m:a.read(f.path).m})),core)
  const full=parse(ready.build(set))
  assert.deepEqual(full.fixes.map(t=>t.fields),[['durationMinutes','summary'],['creator','productCode','total'],['isbn']])
  assert.deepEqual(full.fixes.map(t=>!!t.replace),[false,true,true])
  assert.equal(parse(ready.build([time])).fixes[0].id,api.fixId260(film,files.get(film),['durationMinutes']))
  assert.equal(parse(ready.build([summary])).fixes[0].id,api.fixId260(film,files.get(film),['summary']))
  assert.equal(ready.build([time]).stale,false)
  time.file260.stat.mtime++
  assert.equal(ready.build([time]).stale,true)
  assert.equal(ready.build([set.at(-1)]).stale,false)
  // Um ID ambíguo fora da seleção também invalida o destino da imagem.
  ;(core.settings.syncIds800??={})[other]=id
  const duplicate=await targets(mixed)
  assert.equal(duplicate.assets.length,0)
  assert(!duplicate.targets.some(t=>t.syncId820===id))
  assert.equal(server.head(),head)
  console.log('PASS · Pedido único, IDs do Sync e do fix local, prévia de importação, privacidade e duplicatas')
 }finally{sync.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

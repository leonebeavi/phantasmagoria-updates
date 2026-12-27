'use strict'
// node tools/testar-800-transporte.cjs /caminho/para/main.js
// Requer Git local. hash-object sem -w identifica bytes via stdin, sem gravar.
// O servidor e as falhas ficam em memória. Nenhuma requisição de rede.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
if(!globalThis.crypto?.subtle)globalThis.crypto=require('node:crypto').webcrypto
// Referência independente. Não reproduzir o cabeçalho montado pelo plugin aqui.
const gitId=content=>execFileSync('git',['hash-object','--no-filters','--stdin'],{input:Buffer.from(content,'utf8'),encoding:'utf8'}).trim()
function transport(){
const source=fs.readFileSync(process.argv[2]||'transport.js','utf8')
const snippet=source.match(/\/\/ BEGIN TRANSPORT800([\s\S]+?)\/\/ END TRANSPORT800/)?.[1]||source
return Function(snippet+'\nreturn GitHub800')()
}
const token='synthetic-credential',repo='leonebeavi/phantasmagoria-updates',prefix='https://api.github.com/repos/'+repo
const copy=structuredClone
function git(){
 let count=0
 const id=()=>(++count).toString(16).padStart(40,'0')
 const commits={},trees={},blobs={},subtrees={},calls=[]
 function tree(files){
  const root=id(),child=id()
  trees[root]={files,child}
  subtrees[child]=Object.entries(files).filter(([p])=>p.startsWith('sync/')).map(([p,sha])=>({path:p.slice(5),mode:'100644',type:'blob',sha,size:Buffer.byteLength(blobs[sha])}))
  return root
 }
 let head=id();commits[head]={tree:tree({'version.json':id(),'updates/a.json':id()}),parents:[]}
 const paths=()=>trees[commits[head].tree].files
 function apply(files,ops){
  const next={...files}
  for(const {path,content} of ops){
   if(content===undefined)delete next[path]
   else{
    const sha=gitId(content)
    blobs[sha]=content;next[path]=sha
   }
  }
  return tree(next)
 }
 function external(path,edit){
  const old=paths()[path],before=old&&blobs[old]
  const content=typeof edit==='function'?JSON.stringify(edit(JSON.parse(before))):edit
  const t=apply(paths(),[{path,content}]),parent=head
  head=id();commits[head]={tree:t,parents:[parent]}
 }
 const api={calls,external,paths,blob:path=>JSON.parse(blobs[paths()[path]]),head:()=>head,reset:h=>{head=h}}
 api.request=async p=>{
  assert.equal(p.headers.Authorization,'Bearer '+token)
  assert.equal(p.throw,false)
  assert(p.url.startsWith(prefix))
  assert(!p.url.includes(token)&&!p.body?.includes(token))
  const path=p.url.slice(prefix.length),verb=p.method+' '+path,data=p.body&&JSON.parse(p.body)
  calls.push({verb,data})
  const ok=json=>({status:200,json})
  if(api.fail&&verb.includes(api.fail.at)){
   const f=api.fail;delete api.fail
   if(f.status===0)throw new Error('Simulação de rede '+token)
   return {status:f.status,text:'Erro '+token,headers:f.headers}
  }
  if(verb==='GET ')return ok({id:api.wrongRepo?42:1503218229,full_name:repo,permissions:{push:true}})
  if(verb==='GET /branches/main')return ok({name:'main',commit:{sha:head,commit:{tree:{sha:commits[head].tree}}}})
  if(verb.startsWith('GET /git/trees/')){
   const [sha,q]=path.split('/').pop().split('?')
   let entries
   if(q){assert.equal(q,'recursive=1');entries=copy(subtrees[sha])}
   else{
    const t=trees[sha]
    entries=subtrees[t.child].length?[{path:'sync',type:'tree',mode:'040000',sha:t.child}]:[]
    entries.push({path:'updates',type:'tree',sha:'not-fetched'})
   }
   if(api.symlink&&q)entries[0].mode='120000'
   return ok({sha,tree:entries,truncated:!!api.truncated})
  }
  if(verb.startsWith('GET /git/blobs/')){
   assert.equal(p.headers.Accept,'application/vnd.github.raw+json')
   const text=blobs[path.split('/').pop()]
   if(api.onBlob){const f=api.onBlob;delete api.onBlob;f()}
   return {status:200,arrayBuffer:new TextEncoder().encode(api.shorten?text.slice(2):api.corrupt?'!'+text.slice(1):text).buffer}
  }
  if(verb==='POST /git/trees'){
   assert(trees[data.base_tree])
   for(const c of data.tree){
    assert.equal(c.type,'blob');assert.equal(c.mode,'100644')
    assert.match(c.path,/^sync\/(?:(index|manifest)|[a-z_]+\/\d+)\.json$/)
    if(c.content===undefined)assert.equal(c.sha,null)
   }
   if(api.alterWrite){
    const row=data.tree.find(c=>c.content)
    row.content='!'+row.content.slice(1) // mesmo tamanho, conteúdo diferente
   }
   return ok({sha:apply(trees[data.base_tree].files,data.tree)})
  }
  if(verb==='POST /git/commits'){
   assert.equal(data.parents.length,1);assert(commits[data.parents[0]]&&trees[data.tree])
   const sha=id();commits[sha]=data
   return ok({sha,tree:{sha:data.tree},parents:data.parents.map(sha=>({sha}))})
  }
  if(verb==='PATCH /git/refs/heads/main'){
   assert.equal(data.force,false)
   if(commits[data.sha].parents[0]!==head)return {status:422}
   head=data.sha
   if(api.lostReply){api.lostReply=false;throw new Error('Resposta perdida')}
   return ok({ref:'refs/heads/main',object:{sha:head}})
  }
  throw new Error('Requisição inesperada '+verb)
 }
 return api
}
async function main(){
 const GitHub800=transport()
 const server=git(),github=new GitHub800(token,server.request)
 const expect=(promise,code)=>assert.rejects(promise,e=>e.code===code&&!e.message.includes(token),code)
 server.wrongRepo=true;await expect(github.read(),'auth');server.wrongRepo=false
 const first=await github.read()
 assert.equal(Object.keys(first.files).length,0);assert.equal(JSON.stringify(github),'{}')
 const rows=copy(first.rows),sentinel=copy(server.paths())
 rows.works.w0={title:'Registro zero',format:'Livro','Edição':3,teste:null,extra:{b:[{ok:true}],a:2}}
 rows.works.w8={title:'Registro oito',format:'Livro'}
 rows.me.w0={status:'Concluído',rating:4}
 rows.partner.w0={status:'Pendente'}
 rows.preferences.me={}
 rows.affinity_me.w0={score:4.1}
 const base=await github.write(first,rows)
 const tampered=copy(rows)
 tampered.works.w0.title='Ação · 鬼 👻'
 server.alterWrite=true
 const before=server.calls.length
 await assert.rejects(github.write(base,tampered),e=>e.code==='integrity'&&e.message.includes('Conteúdo divergente'))
 assert(!server.calls.slice(before).some(c=>c.verb==='POST /git/commits'||c.verb.startsWith('PATCH ')))
 assert.equal(server.head(),base.head)
 server.alterWrite=false
 for(const [path,sha] of Object.entries(sentinel))assert.equal(server.paths()[path],sha)
 assert(!JSON.stringify(base).includes(token))
 const cold=await github.read()
 assert.deepEqual(cold.rows,rows)
 assert.equal(cold.dirtyIndex,false)
 const count=server.calls.length
 assert.deepEqual(await github.read(base),base)
 const same=copy(rows);same.works.w0.extra={a:2,b:[{ok:true}]}
 assert.equal(await github.write(base,same),base)
 assert.equal(server.calls.length,count+1)
 const next=copy(rows);next.me.w0.rating=3.5
 const updated=await github.write(base,next)
 assert.deepEqual(server.calls.filter(c=>c.verb==='POST /git/trees').at(-1).data.tree.map(c=>c.path.split('/')[1]),['me'])
 const mark=server.calls.length
 assert.deepEqual((await github.read(base)).rows,next)
 assert.equal(server.calls.slice(mark).filter(c=>c.verb.startsWith('GET /git/blobs/')).length,1)
 const work=Object.keys(server.paths()).find(p=>p.startsWith('sync/works/'))
 assert.equal(server.blob(work).rows.length,2)
 const rename=(title,i=0)=>data=>{data.rows[i][data.columns.indexOf('title')]=title;return data}
 server.external(work,rename('Edição remota'))
 const renamed=await github.read(updated)
 assert.equal(renamed.rows.works.w0.title,'Edição remota');assert(renamed.dirtyIndex)
 assert.equal(updated.rows.works.w0.title,'Registro zero')
 const repaired=await github.write(renamed,renamed.rows)
 assert.equal(server.blob('sync/index.json').rows[0][3],'Edição remota')
 const validHead=server.head()
 // A assinatura inclui o BOM. A leitura do JSON aceita o arquivo de um editor UTF-8.
 server.external(work,'\uFEFF'+JSON.stringify(server.blob(work)))
 assert.deepEqual((await github.read(repaired)).rows,repaired.rows)
 server.reset(validHead)
 server.external('sync/manifest.json',m=>{delete m.minor;return m})
 const migration=await github.read(repaired)
 assert(migration.migrate)
 const upgraded=await github.write(migration,migration.rows)
 assert.deepEqual(upgraded.rows,repaired.rows)
 assert.equal(server.blob('sync/manifest.json').minor,1)
 server.reset(validHead)
 for(const [p,change,code] of [
  [work,undefined,'integrity'],['sync/manifest.json',undefined,'integrity'],[work,'{','integrity'],
  ['sync/manifest.json',m=>({...m,minor:2}),'schema'],
  ['sync/manifest.json',m=>({...m,schema:'phantasmagoria/sync/2'}),'schema'],
  [work,r=>{r.rows.pop();return r},'integrity'],[work,r=>{r.rows[0].pop();return r},'integrity'],
  [work,r=>{r.rows[1][0]='w0';return r},'duplicate'],[work,r=>{r.rows[1][0]='w11';return r},'integrity'],
  [work,r=>{r.columns[1]='__proto__';return r},'integrity'],['sync/foreign.json','{}','schema']
 ]){
  server.external(p,change);await expect(github.read(repaired),code);server.reset(validHead)
 }
 for(const k of ['symlink','truncated','shorten','corrupt']){
  server[k]=true;await expect(github.read(),'integrity');server[k]=false
 }
 for(const [status,code] of [[0,'network'],[503,'network'],[401,'auth'],[403,'auth'],[429,'rate']]){
  server.fail={at:'/branches/main',status};await expect(github.read(repaired),code)
 }
 server.fail={at:'/branches/main',status:403,headers:{'Retry-After':'70'}}
 await assert.rejects(github.read(repaired),e=>e.code==='rate'&&e.retryAfter===70)
 assert.equal(server.head(),validHead)
 const broken=copy(repaired.rows);delete broken.works.w0
 await expect(github.write(repaired,broken),'integrity')
 broken.works.toString={title:'Inválido'};await expect(github.write(repaired,broken),'integrity');delete broken.works.toString
 broken.works.w0={title:token};await expect(github.write(repaired,broken),'integrity')
 broken.works.w0={deleted:true,title:'Errado'};await expect(github.write(repaired,broken),'integrity')
 broken.works.w0={deleted:true};delete broken.affinity_me.w0
 for(const at of ['POST /git/trees','POST /git/commits','PATCH /git/refs/heads/main']){
  server.fail={at,status:0};await expect(github.write(repaired,broken),'network')
  assert.equal(server.head(),validHead)
 }
 server.external('version.json','nova versão')
 await expect(github.write(repaired,broken),'revision')
 assert.notEqual(server.paths()['version.json'],sentinel['version.json'])
 const latest=await github.read(repaired)
 assert.deepEqual(latest.rows,repaired.rows)
 server.lostReply=true;await expect(github.write(latest,broken),'network')
 const resumed=await github.read(latest)
 assert.deepEqual(resumed.rows,broken);assert.equal(await github.write(resumed,broken),resumed)
 server.external(work,rename('Revisão 1',1))
 server.onBlob=()=>server.external(work,rename('Revisão 2',1))
 const pinned=await github.read(resumed)
 assert.equal(pinned.rows.works.w8.title,'Revisão 1')
 assert.equal((await github.read(pinned)).rows.works.w8.title,'Revisão 2')
 console.log('GitHub Sync · transporte, revisão, alterações remotas, atomicidade e recuperação OK')
}
module.exports={git,token}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})

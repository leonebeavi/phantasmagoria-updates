// Isolated synthetic vault; no network, no real notes or Obsidian installation.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const sandbox={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),
 module:{exports:{}},crypto:require("node:crypto").webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(sandbox)
vm.runInContext(source+'\n;globalThis.api={writeDoc,splitDoc,plan260,apply260,undo260,validPack260,deletionTarget2108,deletionMembers2108,homePlan290,states,checks260,selfCheck};',sandbox)
const a=sandbox.api, cli=require('./validar-importacao.cjs')
const clone=x=>JSON.parse(JSON.stringify(x))
function fixture(){
 let sequence=0,fail,readFail,saveFail
 const data=new Map(),files=new Map(),dirs=new Set(['.obsidian','Obras','Coleções','Autores','Anexos','Anexos/Capas','Diário','Diário/_Annotations']),journals=new Map()
 const put=(p,value)=>{data.set(p,value);const f=files.get(p)||{path:p,basename:p.split('/').pop().replace(/\.[^.]+$/,'')};f.stat={mtime:++sequence,size:typeof value==='string'?Buffer.byteLength(value):value.byteLength};files.set(p,f);return f}
 const conditional=(op,p)=>{if(fail?.(op,p)){fail=null;throw Error('Falha simulada: '+op+' '+p)}}
 const v={configDir:'.obsidian',getFiles:()=>[...files.values()],getMarkdownFiles:()=>[...files.values()].filter(f=>f.path.endsWith('.md')),getAbstractFileByPath:p=>files.get(p),read:async f=>{if(readFail===f.path)throw Error('read failed');return data.get(f.path)},cachedRead:async f=>data.get(f.path),readBinary:async f=>Uint8Array.from(data.get(f.path)).buffer,
 create:async(p,s)=>{conditional('create',p);assert(!data.has(p));return put(p,s)},createBinary:async(p,s)=>{conditional('create',p);assert(!data.has(p));return put(p,new Uint8Array(s))},process:async(f,fn)=>{conditional('process',f.path);put(f.path,fn(data.get(f.path)))},trash:async f=>{conditional('trash',f.path);data.delete(f.path);files.delete(f.path)},createFolder:async p=>dirs.add(p),
 adapter:{exists:async p=>dirs.has(p)||data.has(p)||journals.has(p),read:async p=>journals.get(p),write:async(p,s)=>{conditional('journal',p);journals.set(p,s)},remove:async p=>journals.delete(p)}}
 const core={app:{vault:v,metadataCache:{resolvedLinks:{},getFileCache:f=>(f.path.endsWith('.md')&&data.get(f.path).startsWith('---'))?{frontmatter:a.splitDoc(data.get(f.path)).m}:null,getFirstLinkpathDest:()=>null}},settings:{},save:async()=>{if(saveFail){saveFail=false;return false}return true},refresh(){}}
 const mk=(p,m,body='')=>put(p,a.writeDoc(m,body))
 const records=()=>v.getMarkdownFiles().filter(f=>/^(Obras|Autores|Coleções)\//.test(f.path)).map(f=>({f,m:a.splitDoc(data.get(f.path)).m,before:data.get(f.path)}))
 const pack=(p,cascade=true,cleanup=true)=>{const rows=records(),r=rows.find(r=>r.f.path===p);return {schema:'phantasmagoria/1',deletions:[{target:a.deletionTarget2108(r,rows),...(r.m.type==='collection'?{cascade,members:a.deletionMembers2108(r,rows).map(w=>a.deletionTarget2108(w,rows))}:{})}],cleanupOrphans:cleanup}}
 const plan=async p=>{const raw=JSON.stringify(p);cli(raw);return a.plan260(core,raw)}
 const apply=async p=>{const q=await plan(p);q.confirmed2108=true;await a.apply260(core,q);return q}
 const snapshot=()=>JSON.stringify([...data.entries()].sort().map(([p,s])=>[p,typeof s==='string'?s:[...s]]))
 return {v,core,data,files,put,mk,records,pack,plan,apply,snapshot,fail:f=>fail=f,failSave:()=>saveFail=true}
}
const group='Coleções/Old.md',sharedGroup='Coleções/Shared.md',author='Autores/Fictional Author.md',cover='Anexos/Capas/exclusive.png',sharedCover='Anexos/Capas/shared.png',note='Diário/_Annotations/Comment.md'
const vol=i=>'Obras/Old '+i+'.md'
function setup(n=27){
 const f=fixture()
 f.mk(author,{type:'ph-author',title:'Fictional Author',creatorKey:'fictional author',country:'Japão',summary:'Autoria usada exclusivamente no cenário de teste.'})
 f.mk(group,{type:'collection',title:'Old Edition',format:'Mangá',publisher:'Old Press',language:'en',creator:'Fictional Author',total:n,publication222:'ended'})
 for(let i=1;i<=n;i++)f.mk(vol(i),{type:'work',title:'Old Edition Vol. '+i,format:'Mangá',publisher:'Old Press',language:'en',creator:'Fictional Author',collection:group,volume:String(i),owned:false,wishlist:true,status:a.states[2],release:'2020',...(i===1?{cover:'[['+cover+']]',rating:4,position:5,started:'2020-01-01'}:i===2?{cover:'[['+sharedCover+']]'}:{})},i===1?'## Histórico\n\n### 2020-01-01 · Em Andamento\n<!-- ph6 {"id":"event1","v":1} -->\nComentário privado.\n':'## Histórico')
 f.put(cover,new Uint8Array([1,2,3,4]));f.put(sharedCover,new Uint8Array([8,9]))
 f.mk(note,{type:'note',title:'Comment',work:vol(1),eventId:'event1'},'Anotação independente.')
 f.put('Other.md','![[Anexos/Capas/shared.png]]')
 f.core.settings={stars12:[[vol(1),'work'],[group,'collection']],focus9:vol(1),home291:{buy:{media:[],deferred:[{path:vol(1),until:null}]}}}
 return f
}
const replacement=pack=>({...pack,authors:[{id:'author',title:'Fictional Author',country:'Japão',summary:'Autoria usada exclusivamente no cenário de teste.',source:'https://example.org/author',portraitUnavailable:true}],collections:[{id:'new',title:'New Edition',format:'Mangá',owner:'me',authors:['author'],publisher:'New Press',language:'pt',publication:'ongoing',count:0,announced:8,expected:8,summary:'Uma coleção fictícia para verificar substituições de edição.',source:'https://example.org/collection'}],works:Array.from({length:8},(_,i)=>({title:'New Edition Vol. '+(i+1),format:'Mangá',owner:'me',authors:['author'],publisher:'New Press',language:'pt',collection:'new',volume:i+1,stock:'wishlist',releaseStatus:'announced',summary:'Volume fictício para verificar substituições de edição.',source:'https://example.org/book'}))})
async function run(){
 let count=0
 async function test(name,fn){await fn();count++;console.log('OK',name)}
 await test('Substituição 27 → 8; prévia, confirmação, perdas, compartilhados e desfazer',async()=>{
  const f=setup(),before=f.snapshot(),p=replacement(f.pack(group)),q=await f.plan(p)
  assert.equal(f.snapshot(),before);assert(q.rows.some(x=>x.action==='Excluir'&&x.title==='Old Edition Vol. 1'&&x.details.some(y=>y[0]==='Avaliação')))
  await assert.rejects(a.apply260(f.core,q),/Confirme/)
  q.confirmed2108=true;await a.apply260(f.core,q)
  assert.equal(f.records().filter(r=>r.m.type==='work').length,8)
  assert(f.data.has(author));assert(!f.data.has(cover));assert(f.data.has(sharedCover));assert(!f.data.has(group))
  for(const r of f.records().filter(r=>r.m.type==='work')){assert.equal(r.m.status,a.states[2]);assert.equal(r.m.rating,undefined);assert(!r.m.owned&&r.m.wishlist)}
  assert(!a.splitDoc(f.data.get(note)).m.work&&!a.splitDoc(f.data.get(note)).m.eventId);assert(f.data.get(note).includes('Anotação independente.'))
  assert.equal(f.core.settings.focus9,undefined);assert.equal(f.core.settings.stars12.length,0)
  await assert.rejects(f.plan(p),/Identificação divergente/)
  await a.undo260(f.core);assert.equal(f.snapshot(),before);assert.equal(f.core.settings.focus9,vol(1));assert.equal(f.core.settings.stars12.length,2);assert.equal(f.core.settings.home291.buy.deferred.length,1)
 })
 await test('Identificação exata, lista de componentes e validação integral',async()=>{
  const f=setup(3),before=f.snapshot()
  for(const [k,v] of [['owner','partner'],['publisher','Wrong Press'],['language','pt'],['title','Wrong'],['format','Livro']]){const p=f.pack(vol(1));p.deletions[0].target[k]=v;await assert.rejects(f.plan(p),/Identificação divergente/)}
  const p=f.pack(group);p.deletions[0].members.pop();await assert.rejects(f.plan(p),/componentes/)
  const bad=replacement(f.pack(group));bad.works[0].stock='unknown';await assert.rejects(f.plan(bad))
  assert.equal(f.snapshot(),before)
 })
 await test('Excluir somente coleção preserva obras; preservar segunda coleção em cascata',async()=>{
  const f=setup(3),before=f.snapshot()
  await f.apply(f.pack(group,false));assert(!f.data.has(group));assert(f.data.has(vol(1)));assert(!a.splitDoc(f.data.get(vol(1))).m.collection)
  await a.undo260(f.core);assert.equal(f.snapshot(),before)
  f.mk(sharedGroup,{type:'collection',title:'Shared',format:'Mangá',creator:'Fictional Author'})
  const m=a.splitDoc(f.data.get(vol(1))).m;m.additionalCollections22=[{path:sharedGroup,volume:'1'}];f.mk(vol(1),m,'Shared note')
  await f.apply(f.pack(group));assert(f.data.has(vol(1)));assert.equal(a.splitDoc(f.data.get(vol(1))).m.collection,sharedGroup);assert(f.data.has(author));assert(f.data.has(cover))
 })
 await test('Obra avulsa, arquivo vinculado, autoria órfã e recuperação',async()=>{
  const f=setup(1);await f.apply(f.pack(vol(1)));assert(f.data.has(group));assert(f.data.has(author));assert(!f.data.has(vol(1)))
  await a.undo260(f.core);const before=f.snapshot();await f.apply(f.pack(group));assert(!f.data.has(author));await a.undo260(f.core);assert.equal(f.snapshot(),before)
 })
 await test('Conflito com nova edição existente e mudança durante a prévia',async()=>{
  const f=setup(3),p=replacement(f.pack(group))
  f.mk('Coleções/Existing.md',{type:'collection',title:'New Edition',format:'Mangá',publisher:'New Press',language:'pt'})
  const before=f.snapshot();await assert.rejects(f.plan(p),/já existe/);assert.equal(f.snapshot(),before)
  const g=setup(3),q=await g.plan(g.pack(group));q.confirmed2108=true
  g.put('External.md','New reference');await assert.rejects(a.apply260(g.core,q),/vault não mudou/);assert(g.data.has(group))
 })
 await test('Falhas de criação, exclusão e gravação de preferências revertem tudo',async()=>{
  for(const mode of ['create','trash','prefs','journal']){
   const f=setup(3),before=f.snapshot(),p=replacement(f.pack(group))
   if(mode==='prefs')f.failSave();else f.fail((op,p)=>mode===op&&(op==='create'?p.includes('New Edition Vol. 3'):op==='trash'?p===vol(2):p.endsWith('importacao-260.json')))
   await assert.rejects(f.apply(p));assert.equal(f.snapshot(),before);assert.equal(f.core.settings.focus9,vol(1))
  }
 })
 await test('Compras: só primeiro volume lançado de coleção sem compras',async()=>{
  const f=setup(3),rows=f.records(),works=rows.filter(r=>r.m.type==='work'),groups=rows.filter(r=>r.m.type==='collection')
  const recommend=()=>a.homePlan290(works,groups,()=>false,'2026-12-22',()=>0)
  const result=recommend()
  const bought=result.buy||result.shopping;assert.equal(bought.length,1);assert.equal(bought[0].x.f.path,vol(1));assert.equal(bought[0].reason,'Primeiro volume da coleção')
  works[1].m.owned=true;works[1].m.wishlist=false;assert.equal(recommend().buy.length,0);works[1].m.owned=false;works[1].m.wishlist=true
  works[0].m.releaseStatus='announced';delete works[0].m.release
  const next=recommend();assert.equal((next.buy||next.shopping).length,0)
 })
 const checks=a.selfCheck();const failures=checks.filter(x=>!x[1]);console.log(checks.length-failures.length+"/"+checks.length+" testes internos");if(failures.length)console.log(failures.map(x=>x[0]));assert.equal(failures.length,0);
 console.log(count+' cenários concluídos')
}
run().catch(e=>{console.error(e);process.exitCode=1})

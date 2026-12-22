const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const F=vm.runInNewContext(source+'\n;({writeDoc,splitDoc,history,block,plan260,apply260,undo260,personalTarget280,personalID280,collection209,average624,seasonStats174,validPack260,commit260,states,hash141})',{module:{exports:{}},require:()=>({Plugin:class{},Component:class{},Modal:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}),console,TextEncoder,TextDecoder,setTimeout,clearTimeout,URL,crypto,atob,btoa,Blob})
const validate=require('./validar-importacao.cjs')
let n=0,raws=new Map(),files=[],disk=new Map()
const add=(m,folder='Obras',body='## Histórico')=>{
 const path=folder+'/'+m.title+'.md',f={path,basename:m.title,stat:{mtime:++n,size:0}}
 const raw=F.writeDoc(m,body)
 files.push(f);raws.set(path,raw);return f
}
const set=(f,text)=>{raws.set(f.path,text);f.stat.mtime=++n;f.stat.size=text.length}
const get=f=>F.splitDoc(raws.get(f.path))
const v={getMarkdownFiles:()=>files,getFiles:()=>files,getAbstractFileByPath:p=>files.find(f=>f.path===p),read:async f=>raws.get(f.path),cachedRead:async f=>raws.get(f.path),process:async(f,fn)=>set(f,fn(raws.get(f.path))),configDir:'.obsidian',adapter:{exists:async p=>disk.has(p)||raws.has(p)||['.obsidian','Obras','Coleções','Diário','Diário/_Annotations'].includes(p),read:async p=>disk.get(p),write:async(p,s)=>{disk.set(p,s)},remove:async p=>{disk.delete(p)}},createFolder:async()=>{},trash:async()=>{throw Error('unexpected trash')},create:async()=>{throw Error('unexpected create')}}
const core={app:{vault:v,metadataCache:{getFileCache:f=>({frontmatter:get(f).m}),resolvedLinks:{}}},settings:{stars12:[]},save:async()=>true,refresh(){},files1:new Map()}
const all=()=>files.map(f=>({f,m:get(f).m})).filter(r=>['work','collection'].includes(r.m.type))
const target=f=>F.personalTarget280(all().find(r=>r.f===f),all())
const pack=(...personal)=>JSON.stringify({schema:'phantasmagoria/1',personal})
const plan=raw=>{validate(raw);F.validPack260(raw);return F.plan260(core,raw)}
const apply=async raw=>{const p=await plan(raw);await F.apply260(core,p);return p}
const make=(name,count,her=false)=>{
 const g=add({type:'collection',title:name,format:'Mangá',total:count,publisher:'Editora Teste',partner240:her},'Coleções','Observações da coleção')
 const members=[]
 for(let i=1;i<=count;i++){
  const title=name+' Vol. '+i,m={type:'work',title,format:'Mangá',category:'Quadrinhos',collection:g.path,volume:String(i),status:'Concluído',position:200,total:200,date:'2025-04-12',started:'2025-04-10',finished:'2025-04-12',owned:true,wishlist:false,publisher:'Editora Teste',language:'pt',review:'Resenha pessoal preservada'}
  let body='Notas fora do histórico\n\n## Histórico\n\n'+F.block('2025-04-10','Em andamento','Primeiro comentário',{n:50,total:200,u:'Páginas'})+'\n'+F.block('2025-04-12','Concluído','Último comentário',{n:200,total:200,u:'Páginas'})
  members.push(add(m,'Obras',body))
 }
 return {g,members}
}
;(async()=>{
 const a=make('Série A',24),b=make('Série B',13,true)
 const before=a.members.map(f=>raws.get(f.path)),ratingBefore=b.members.map(f=>raws.get(f.path)),count=files.length
 const reset=pack({target:target(a.g),select:{range:[12,24]},set:{stock:'wishlist',status:'pending',progress:{units:0},started:null,finished:null,history:{mode:'clear'}}})
 let p=await plan(reset);assert.equal(p.changes.length,13);assert(p.destructive)
 await F.apply260(core,p)
 assert.equal(files.length,count)
 for(let i=0;i<24;i++){
  const f=a.members[i],{m,body}=get(f)
  if(i<11)assert.equal(raws.get(f.path),before[i])
  else {assert.equal(m.owned,false);assert.equal(m.wishlist,true);assert.equal(m.status,'Pendente');assert.equal(m.position,0);assert(!m.started&&!m.finished&&!m.date);assert(m.emptyHistory);assert.equal(F.history(body).length,0);assert(body.includes('Notas fora do histórico'));assert.equal(m.review,'Resenha pessoal preservada')}
 }
 assert.equal((await plan(reset)).changes.length,0)
 await F.undo260(core);assert.deepEqual(a.members.map(f=>raws.get(f.path)),before)
 await apply(reset)
 // acquired and completion independent
 const one=a.members[11],oldHistory=get(one).body
 await apply(pack({target:target(one),set:{stock:'owned'}}))
 assert.equal(get(one).m.status,'Pendente');assert.equal(get(one).body,oldHistory)
 // ratings, preservation and mean; rating-only never touches history, stock, owner.
 const first=b.members[0];set(first,F.writeDoc({...get(first).m,rating:5},get(first).body))
 const ratedBefore=b.members.map(f=>get(f))
 const rate=pack({target:target(b.g),set:{rating:4}})
 p=await apply(rate);assert.equal(p.changes.length,12);assert.equal(get(first).m.rating,5)
 assert.equal(F.average624(b.members.map(f=>({m:get(f).m}))).value,53/13)
 for(let i=0;i<13;i++){const {m,body}=get(b.members[i]);assert.equal(body,ratedBefore[i].body);assert.equal(m.owned,true);assert.equal(m.position,200);assert.equal(m.status,'Concluído')}
 assert.equal((await plan(rate)).changes.length,0)
 await apply(pack({target:target(b.g),set:{rating:4},overwriteRatings:true}))
 assert.equal(F.average624(b.members.map(f=>({m:get(f).m}))).value,4)
 await apply(pack({target:target(b.g),select:{statuses:['completed']},set:{rating:null},overwriteRatings:true}))
 assert.equal(F.average624(b.members.map(f=>({m:get(f).m}))),null)
 // favorite only must not rewrite file; undo restores.
 const f=a.members[0],raw=raws.get(f.path),fav=pack({target:target(f),set:{favorite:true}})
 await apply(fav);assert.equal(raws.get(f.path),raw);assert(core.settings.stars12.some(x=>x[0]===f.path))
 assert.equal((await plan(fav)).changes.length,0)
 await F.undo260(core);assert(!core.settings.stars12.some(x=>x[0]===f.path))
 await apply(fav);const unfav=pack({target:target(f),set:{favorite:false}});await apply(unfav);assert(!core.settings.stars12.some(x=>x[0]===f.path));await F.undo260(core);assert(core.settings.stars12.some(x=>x[0]===f.path))
 // Collection favorite is independent from component favorites and persists without rewriting.
 const groupRaw=raws.get(b.g.path)
 await apply(pack({target:target(b.g),set:{collectionFavorite:true}}));assert.equal(raws.get(b.g.path),groupRaw)
 assert(core.settings.stars12.some(x=>x[0]===b.g.path&&x[1]==='collection'))
 await F.undo260(core);assert(!core.settings.stars12.some(x=>x[0]===b.g.path))
  // Replace, repeat identical package, no duplicate events, restore linked-note constraint.
 const replacement=pack({target:target(f),set:{started:'2025-05-01',finished:'2025-05-02',history:{mode:'replace',records:[{date:'2025-05-01',status:'in_progress',progress:{units:80}},{date:'2025-05-02',status:'completed',progress:{units:200}}]}}})
 p=await apply(replacement);assert(p.destructive);assert.equal(F.history(get(f).body).length,2)
 assert.equal((await plan(replacement)).changes.length,0)
 const event=F.history(get(f).body)[0];add({type:'note',title:'Nota de teste',work:f.path,eventId:event.data.id},'Diário/_Annotations','Nota independente')
 await assert.rejects(plan(pack({target:target(f),set:{history:{mode:'clear'}}})),/Desvincule/)
 // status snapshot should preserve every old record
 const hist=get(f).body
 await apply(pack({target:target(f),set:{status:'paused',progress:{percent:30},finished:null}}))
 assert.equal(get(f).body,hist);assert.equal(get(f).m.position,60);assert.equal(get(f).m.status,'Pausado');assert(get(f).m.snapshot261)
 // owner change: reject linked individual, move complete collection, reimport safe
 await assert.rejects(plan(pack({target:target(f),set:{owner:'partner'}})),/coleção inteira/)
 const move=pack({target:target(a.g),set:{owner:'partner'}})
 await apply(move);assert(get(a.g).m.partner240);assert.equal((await plan(move)).changes.length,0)
 await F.undo260(core);assert(!get(a.g).m.partner240)
 // ambiguous titles across same owner must reject, wrong owner or range reject, no creates
 const dup=add({...get(f).m,title:'Duplicado',collection:undefined,volume:undefined},'Obras')
 const dup2=add({...get(dup).m,title:'Duplicado',publisher:'Outra Editora'},'Obras');dup2.path='Obras/Duplicado 2.md';raws.set(dup2.path,raws.get(dup.path))
 await assert.rejects(plan(pack({target:{kind:'work',title:'Duplicado',format:'Mangá',owner:'me'},set:{rating:3}})),/ambígua/)
 await assert.rejects(plan(pack({target:target(a.g),select:{range:[23,25]},set:{rating:3}})),/ausente/)
 const anime=add({type:'work',title:'Série audiovisual fictícia',format:'Anime',category:'Séries',status:'Concluído',season:2,seasons:{1:6,2:8},total:8,position:8,seasonPositions:{1:6,2:8},seasonRatings230:{1:3,2:5},rating:4,finished:'2025-04-12'})
 await apply(pack({target:target(anime),set:{rating:2}}));assert.equal(get(anime).m.rating,4)
 await apply(pack({target:target(anime),set:{rating:2},overwriteRatings:true}));assert.deepEqual(get(anime).m.seasonRatings230,{'1':2,'2':2})
 await apply(pack({target:target(anime),set:{status:'in_progress',progress:{units:9},finished:null}}));assert.equal(F.seasonStats174(get(anime).m).n,9);assert.equal(get(anime).m.season,2);assert.equal(get(anime).m.position,3)
 const stale=target(anime);set(anime,F.writeDoc({...get(anime).m,publisher:'Nova edição'},get(anime).body))
 await assert.rejects(plan(pack({target:stale,set:{rating:3}})),/não encontrada/)
  assert.throws(()=>validate(pack({target:target(b.g),set:{rating:null}})),/overwriteRatings/)
 assert.throws(()=>validate(pack({target:target(b.g),set:{history:{mode:'replace',records:[]}}})),/registros/)
 console.log('PASS reset interval 13 of 24; byte-identical remaining 11; undo; rating 13; preserve/overwrite/remove; favorites only; history replace/idempotency/linked notes; snapshots; owner; ambiguity; bounds')
})().catch(e=>{console.error(e.stack);process.exitCode=1})

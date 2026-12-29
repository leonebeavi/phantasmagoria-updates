#!/usr/bin/env node
// node tools/testar-937-correcoes.cjs core/main.js
// Mesmo cofre sintético e mesmas funções do plugin usadas pelo teste do pedido do Diagnóstico.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const host={exports:{}}
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {missing666,diagnosticTargets260,diagnosticPrompt822,targetPrompt261,validPack260,fixId260,plan260,apply260,undo260,canUndo260,Sync800,GitHub800')
Function('require','module',src)(require,host)
const {api,vault}=host.exports.harness()
const source='https://example.org/fonte',author='Autores/Exemplo.md',book='Obras/Livro.md'
function setup(meta={},work={}){
 const a=vault(),{v,core}=a
 a.put(author,api.writeDoc({type:'ph-author',title:'Autoria Sintética',summary:'Biografia',portraitUnknown200:true,...meta},'LOCAL'))
 a.put(book,api.writeDoc({type:'work',title:'Livro Sintético',format:'Livro',creator:'Autoria Sintética',review:'LOCAL',rating:4,...work},'LOCAL'))
 v.getFiles=v.getMarkdownFiles
 v.cachedRead=v.read
 core.app.metadataCache={getFirstLinkpathDest:p=>v.getAbstractFileByPath(p),getFileCache:f=>({frontmatter:a.read(f.path).m})}
 a.request=async labels=>{
  const m=a.read(author).m,file=v.getAbstractFileByPath(author)
  labels??=api.missing666(v,m).join(', ')
  if(!labels)return
  const item={kind:m.type,file260:file,meta222:m,issue:{reason:'Autor incompleto',fields:'Falta preencher · '+labels}}
  const data=await api.diagnosticTargets260(core.app,[item],()=>true,v.getMarkdownFiles().map(f=>({f,m:a.read(f.path).m})),core)
  return data.targets[0]
 }
 a.fix=(fields,set,p=author,replace=false)=>{
  const id=api.fixId260(p,a.files.get(p),replace?[...fields,'$replace']:fields)
  return {id,source,fields,set,...(replace?{replace:true}:{})}
 }
 a.plan=fix=>api.plan260(core,JSON.stringify({schema:'phantasmagoria/1',fixes:[fix]}))
 return a
}
function table(a,fix){
 const columns=['id','source','set']
 if(fix.fields)columns.push('fields')
 return api.plan260(a.core,JSON.stringify({schema:'phantasmagoria/2',op:'fix',columns,rows:[columns.map(k=>fix[k])]}))
}
async function partial(){
 const a=setup(),before=[...a.files],{id,fields}=await a.request()
 assert.deepEqual(fields,['born','country'])
 const fix={id,source,fields,set:{country:'Chile'}}
 // Uma resposta parcial exige o escopo original. Nem omitir nem adulterar esse escopo autoriza outros campos.
 await assert.rejects(a.plan({id,source,set:fix.set}))
 for(const bad of [
  {fields:[]},{fields:['country']},{fields:['born','country','died']},{fields:['born','country','country']},
  {fields:['born','country','inventado']},{set:{}},{set:{died:'1999'}},{set:{...fix.set,died:'1999'}},
  {set:{birthUnknown:false}},{set:{birthUnknown:true,born:'1999'}},{replace:true}
 ])await assert.rejects(a.plan({...fix,...bad}),JSON.stringify(bad))
 await assert.rejects(table(a,{...fix,set:{died:'1999'}}))
 const plan=await a.plan(fix)
 assert.deepEqual(plan.changes.map(x=>x.path),[author])
 assert.equal(plan.rows[0].action,'Completar')
 assert.match(plan.rows[0].detail,/país/i)
 assert.doesNotMatch(plan.rows[0].detail,/nascimento/i)
 assert.equal((await table(a,fix)).changes[0].after,plan.changes[0].after)
 assert.deepEqual([...a.files],before)
 await api.apply260(a.core,plan)
 assert.equal(a.read(author).m.country,'Chile')
 assert(!a.read(author).m.born&&!a.read(author).m.birthUnknown)
 assert.equal(a.read(author).body,'LOCAL\n')
 assert.equal(a.files.get(book),new Map(before).get(book))
 const next=await a.request()
 assert.deepEqual(next.fields,['born'])
 assert.notEqual(next.id,id)
 await assert.rejects(a.plan({...fix,set:{born:'1999'}}))
 assert.equal(await api.canUndo260(a.core),true)
 await api.undo260(a.core)
 assert.deepEqual([...a.files],before)
 assert.equal((await a.request()).id,id)
}
async function unknown(){
 for(const organization of [false,true]){
  const a=setup({organization}),labels=organization?'fundação, país':'nascimento, nacionalidade'
  const target=await a.request(labels),{id,fields}=target
  for(const prompt of [api.diagnosticPrompt822({targets:[target],assets:[]}),api.targetPrompt261([target],true)]){
   assert.match(prompt,/parcial.*fields completo/i)
   assert.match(prompt,/autorização explícita.*birthUnknown:true/i)
   assert.doesNotMatch(prompt,/LOCAL|Autores\//)
  }
  const mark={id,source,fields,set:{birthUnknown:true}}
  const plan=await table(a,mark)
  assert.equal(plan.changes.length,1)
  assert.deepEqual(plan.rows[0].details,[[organization?'Fundação':'Nascimento','Data desconhecida']])
  assert.equal(a.read(author).m.birthUnknown,undefined)
  await api.apply260(a.core,plan)
  const m=a.read(author).m
  assert.equal(m.birthUnknown,true)
  assert(!m.born&&!m.country)
  assert.deepEqual(api.missing666(a.v,m),['nacionalidade'])
  assert.deepEqual((await a.request(labels)).fields,['country'])
  await assert.rejects(a.plan(a.fix(['born'],{born:'2001'})),/desmarque/i)
  await api.undo260(a.core)
  const both={id,source,set:{country:'Chile',birthUnknown:true}}
  await api.apply260(a.core,await a.plan(both))
  assert.equal(a.read(author).m.birthUnknown,true)
  assert.equal(a.read(author).m.country,'Chile')
  assert.deepEqual(api.missing666(a.v,a.read(author).m),[])
  assert.equal(await a.request(labels),undefined)
 }
 const a=setup({born:'1991',country:'Brasil'})
 await assert.rejects(a.plan(a.fix(['born'],{birthUnknown:true})))
 await assert.rejects(a.plan(a.fix(['country'],{country:'Chile'})))
 assert.equal(a.read(author).m.born,'1991')
 assert.equal(a.read(author).m.country,'Brasil')
 const b=setup()
 await assert.rejects(b.plan(b.fix(['born'],{birthUnknown:true},book)))
 await assert.rejects(b.plan(b.fix(['country'],{birthUnknown:true})))
 await assert.rejects(b.plan(b.fix(['birthUnknown'],{birthUnknown:true})))
 await assert.rejects(b.plan(b.fix(['born','country'],{birthUnknown:true,country:'Chile'},book)))
 const c=setup({country:'Chile'}),{id}=await c.request()
 await api.apply260(c.core,await c.plan({id,source,set:{birthUnknown:true}}))
 assert.equal(c.read(author).m.birthUnknown,true)
 assert.equal(await c.request(),undefined)
}
function paired(){
 const a=setup()
 const validate=(fields,set)=>api.validPack260(JSON.stringify({schema:'phantasmagoria/1',fixes:[a.fix(fields,set,book,true)]}))
 const themes=['themes','themeMode','publisher']
 validate(themes,{themes:['Drama'],themeMode:'shared'})
 assert.throws(()=>validate(themes,{themes:['Drama']}),/modo da coleção/)
 assert.throws(()=>validate(themes,{themeMode:'shared'}),/modo da coleção/)
 for(const [minutes,estimate] of [['durationMinutes','durationEstimated'],['episodeDurationMinutes','episodeDurationEstimated']]){
  const fields=[minutes,estimate,'release']
  validate(fields,{[minutes]:42,[estimate]:true})
  assert.throws(()=>validate(fields,{[estimate]:true}),/duração/)
 }
}
async function compatibility(){
 const a=setup(),{id}=await a.request()
 const full={id,source,set:{country:'Chile',born:'1991'}}
 assert.equal((await table(a,full)).changes[0].after,(await a.plan(full)).changes[0].after)
 await api.apply260(a.core,await a.plan(full))
 assert.equal(a.read(author).m.born,'1991')
 assert.equal(await a.request(),undefined)
 const b=setup({}, {format:'Mangá',publisher:'Anterior'})
 const set={isbnUnavailable:true,issn:'0378-5955'}
 const legacy=b.fix(['isbn'],set,book)
 delete legacy.fields
 await b.plan(legacy)
 const isbn=b.fix(['isbn','release'],set,book)
 await assert.rejects(b.plan({...isbn,set:{issn:set.issn}}))
 await api.apply260(b.core,await b.plan(isbn))
 assert.equal(b.read(book).m.isbnUnavailable,true)
 assert.equal(b.read(book).m.issn,set.issn)
 assert(!b.read(book).m.release)
 const edit=b.fix(['publisher','release'],{publisher:'Editora Nova'},book,true)
 await assert.rejects(b.plan({...edit,id:b.fix(edit.fields,edit.set,book).id}))
 await api.apply260(b.core,await b.plan(edit))
 assert.equal(b.read(book).m.publisher,'Editora Nova')
 assert(!b.read(book).m.release)
 assert.equal(b.read(book).m.rating,4)
 assert.equal(b.read(book).m.review,'LOCAL')
 assert.equal(b.read(book).body,'LOCAL\n')
}
async function main(){
 await partial()
 await unknown()
 paired()
 await compatibility()
 console.log('Correções locais · escopo, prévia, datas desconhecidas, pendências, compatibilidade e desfazer OK')
}
main().catch(error=>{console.error(error);process.exitCode=1})

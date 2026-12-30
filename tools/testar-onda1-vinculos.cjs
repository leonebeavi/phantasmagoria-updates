'use strict'
// node tools/testar-onda1-vinculos.cjs core/main.js
// Exercita os trechos do editor e do listener com um vault em memória.
const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync(process.argv[2]||'core/main.js','utf8')
function between(from,to,offset=0){
 const i=code.indexOf(from,offset),j=code.indexOf(to,i+from.length)
 assert(i>=0&&j>i,'Trecho não localizado: '+from)
 return code.slice(i,j)
}
const helpers=between('function workLinkMapper980','class Entry extends Modal')
const renameBody=between('const path671=file.path','this.refresh()',code.indexOf("this.app.vault.on('rename',async(file,old)"))
const deletionBody=between('const path=f.path','\n }\ndraft?.clear()',code.indexOf("const yes=button(end,'Excluir',async()=>"))
const seriesBody=between('if(series(format.value)){m.season=m.season||1','\n\n',code.indexOf('class Entry extends Modal'))
const callbacks=Function(helpers+`
 const moving671=new Map(),noop=()=>{},renameLearning410=noop,moveDrafts=noop,remapHome291=noop
 const file800=()=>false,hash141=()=>('0'.repeat(16)),extra22=()=>[]
 return {
  rename:async function(file,old){${renameBody}},
  remove:async function(f,wasHers){
   const core=this,v=this.app.vault,src='',work=true,k='work'
   const partnerScope240=()=>({full:new Set(wasHers?[f.path]:[])})
   ${deletionBody}
  },
  edit(m,value){
   const format={value},series=v=>v==='Série',seasonMap={},tally=1
   ${seriesBody}
  }
 }
`)()
const old='Obras/Árvore.md',next='Obras/Raiz.md'
function setup(fail=false){
 const target={path:old}
 const cards=[
  {type:'work',baseGame:'[[Obras/Árvore|Nome]]',relatedSeries:old,expansions:['Obras/Árvore', '[[Obras/Outro]]'],semanticIds:['s1']},
  {type:'work',expansions:['[[Obras/Árvore.md]]'],baseGame:'Obras/Árvore maior.md'},
  {type:'work',relatedSeries:'Obras/Árvore'.normalize('NFD'),partner240:false},
  {type:'note',work:old,eventId:'evt'},
  {type:'collection',coverMember273:old},
  {type:'work',baseGame:'[[Obras/Outra]]'}
 ]
 const files=cards.map((m,i)=>({m,path:'Fichas/'+i+'.md'}))
 const vault={
  getMarkdownFiles:()=>files,getAbstractFileByPath:path=>path===old?target:null,read:async()=>'',
  trash:async f=>{assert.equal(f,target);if(fail)throw Error('Falha simulada')}
 }
 const core={app:{vault,fileManager:{processFrontMatter:async(f,fn)=>fn(f.m)}},settings:{},panels:[],save(){},
  meta:f=>f.m,rows:()=>files.map(f=>({f,m:structuredClone(f.m)}))}
 return {cards,core,target}
}
async function test(){
 const first=setup(),r=first.cards
 await callbacks.rename.call(first.core,{path:next},old)
 assert.equal(r[0].baseGame,'[[Obras/Raiz|Nome]]')
 assert.equal(r[0].relatedSeries,next)
 assert.deepEqual(r[0].expansions,['Obras/Raiz','[[Obras/Outro]]'])
 assert.equal(r[1].baseGame,'Obras/Árvore maior.md')
 assert.deepEqual(r[1].expansions,['[[Obras/Raiz.md]]'])
 assert.equal(r[2].relatedSeries,'Obras/Raiz')
 assert.equal(r[3].work,next)
 assert.equal(r[4].coverMember273,next)
 await callbacks.rename.call(first.core,{path:'Acervo'},'Obras')
 assert.equal(r[0].baseGame,'[[Acervo/Raiz|Nome]]')
 assert.equal(r[4].coverMember273,'Acervo/Raiz.md')
 const second=setup(),d=second.cards
 await callbacks.remove.call(second.core,second.target,true)
 assert.deepEqual(d[0],{type:'work',expansions:['[[Obras/Outro]]'],semanticIds:['s1']})
 assert.deepEqual(d[1],{type:'work',baseGame:'Obras/Árvore maior.md'})
 assert.deepEqual(d[2],{type:'work',partner240:false})
 assert.deepEqual(d[3],{type:'note',partner240:true})
 assert.deepEqual(d[4],{type:'collection'})
 assert.deepEqual(d[5],{type:'work',baseGame:'[[Obras/Outra]]'})
 const third=setup(true),original=structuredClone(third.cards)
 await assert.rejects(callbacks.remove.call(third.core,third.target,true),/Falha simulada/)
 assert.deepEqual(third.cards,original)
 const fourth=setup(),rows=fourth.core.rows()
 fourth.core.rows=()=>rows
 fourth.cards[1].expansions.push('Obras/Alteração.md')
 await assert.rejects(callbacks.remove.call(fourth.core,fourth.target,true),/Vínculo alterado/)
 assert.deepEqual(fourth.cards[0],original[0])
 assert.equal(fourth.cards[1].expansions.length,2)
 const m={semanticParts:{s1:['tag']},semanticIds:['outra']}
 callbacks.edit(m,'Série')
 assert.deepEqual(m.semanticParts,{s1:['tag']})
 callbacks.edit(m,'Filme')
 assert.deepEqual(m,{semanticIds:['outra']})
 console.log('Onda 1 · Vínculos, apelidos, exclusão, reversão e tags por parte OK')
}
test().catch(err=>{console.error(err);process.exitCode=1})

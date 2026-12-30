'use strict'
// Contrafactuais no Diagnóstico. Só dados sintéticos.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {tag30,applyThemes330,backtest400,crossvalidate400,advanceLearning410,predictorData400,prospectivePairs815}=new Function('require','module',code+'\nreturn {tag30,applyThemes330,backtest400,crossvalidate400,advanceLearning410,predictorData400,prospectivePairs815}')(n=>{if(n==='obsidian')return obs;throw Error(n)},{exports:{}})
const day=n=>'2026-01-'+String(n).padStart(2,'0')
const row=(id,n,rating,more={})=>({id,f:{path:'Obras/'+id+'.md',basename:id},m:{
 type:'work',format:'Livro',title:id,tags:[tag30(n%2?'Drama':'Terror')],semanticIds:[n%2?'a':'b'],
 status:'Concluído',finished:day(n),rating,...more}})
const options={today:day(30),semantic810:{a:{name:'Alfa'},b:{name:'Beta'}}}
const prefix=Array.from({length:10},(_,i)=>row('w'+i,i+1,i%2?1:5))
const serial=row('s',1,null,{type:'collection',collectionMode:'serial',semanticMode:'individual'})
const volume=(i,n,rating,more={})=>row('v'+i,n,rating,{collection:serial.f.path,volume:i,...more})
const run=async (rows,groups=[],f=backtest400,owner='me')=>{
 const all=applyThemes330(structuredClone([...groups,...rows]))
 return (await f(all.slice(groups.length),all.slice(0,groups.length),options,owner)).items
}
const pick=(report,title)=>report.find(x=>x.title===title)
async function test(){
 const starter=volume(1,12,4,{estimatedDate:true,time:'18:01'})
 const draft=[...prefix,starter,row('avulsa',16,3),row('outro',14,1,{partner240:true})]
 const ref=await run(draft,[serial])
 const changed=await run([...draft,volume(2,20,1,{creator:['Outro'],tags:[tag30('Drama')],semanticIds:['a']})],[serial])
 assert.equal(pick(ref,'v1').day,day(12))
 assert.equal(pick(changed,'v1').actual,4,'Volume posterior contaminou a nota real do primeiro dia')
 assert.deepEqual(pick(changed,'v1'),pick(ref,'v1'),'Metadados futuros no alvo')
 assert.deepEqual(pick(changed,'avulsa'),pick(ref,'avulsa'),'Uma continuação futura apagou o volume já conhecido do treino')
 assert.equal(changed.filter(t=>t.title.startsWith('v')).length,1)
 assert(!pick(changed,'outro'))
 const tied=await run([...draft,volume(2,12,2)],[serial])
 assert.equal(pick(tied,'v1').actual,3,'Uma média por narrativa no primeiro dia')
 const more=await run([...draft,row('mesmo',12,1)],[serial])
 assert.deepEqual(pick(more,'v1'),pick(ref,'v1'),'Não treinar com outra nota do dia')
 const six=await run([...prefix.slice(0,4),starter,row('sexto',13,3),volume(2,20,1)],[serial])
 assert(pick(six,'sexto'),'Cinco narrativas já tinham nota antes do sexto alvo')
 console.log('OK · Sem antecipação temporal, sem filtros de datas estimadas, com isolamento dos perfis')
}
async function paired(){
 for(const method of [backtest400,crossvalidate400]){
  const withTags=await run(prefix,[],method)
  const removed=await run(prefix.map(x=>({...x,m:{...x.m,semanticIds:[]}})),[],method)
  assert(withTags.length&&withTags.length===removed.length)
  for(let i=0;i<withTags.length;i++){
   const a=withTags[i].lab.tags815,b=removed[i].lab.tags815
   assert.ok(Math.abs(a.without-b.score)<1e-9,'Sem tags deve equivaler a reajustar sem tags desde o treino')
   assert.ok(Math.abs(a.rankWithout-b.rank)<1e-9,'Recência sem tags deve usar a mesma ablação')
  }
 }
 const capture=rows=>advanceLearning410(predictorData400(rows,[],options),null,options,Date.parse(day(30))).profiles.me.pending[0]
 const input=[...prefix,row('aLer',15,null,{status:'Pendente',finished:''})]
 const before=structuredClone(input)
 const item=capture(input),control=capture(input.map(x=>({...x,m:{...x.m,semanticIds:[]}})))
 assert(item.tagPair815.refit)
 assert.equal(item.tagPair815.without,control.displayed)
 assert.equal(item.tagPair815.rankWithout,control.tagPair815.rank)
 assert.deepEqual(input,before)
 const next={...item,ratedAt:item.capturedAt+100,actual:4}
 const old={...next,tagPair815:{...next.tagPair815,refit:undefined}}
 assert.equal(prospectivePairs815([old,next]).n,1)
 console.log('OK · Modelos pareados sem tags no treino e na previsão')
}
Promise.allSettled([test(),paired()]).then(results=>{
 for(const result of results)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
})

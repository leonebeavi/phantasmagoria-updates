'use strict'
// A validação temporal deve reproduzir previsões feitas em catálogos
// sintéticos truncados em cada data, com a nota do alvo oculta.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const api=new Function('require','module',code+'\nreturn {tag30,predictorData400,fit400,predict400,backtest400}')(
 n=>{if(n==='obsidian')return obs;throw Error(n)},{exports:{}})
const options={today:'2026-03-01'}
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-9,'Estrelas '+a+' / '+b)
const day=n=>'2025-02-'+String(n).padStart(2,'0')
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
function catalog(owner){
 const partner240=owner==='partner'
 const row=(id,type,m)=>({id:owner+id,f:{path:owner+'/'+id+'.md',basename:id},
  m:{type,title:id,format:'Livro',creator:'Alfa',tags:[api.tag30('Drama')],partner240,...m}})
 const group=row('Arco','collection',{collectionMode:'serial'})
 const work=(id,date,rating,more={})=>row(id,'work',{date,rating:partner240?5.5-rating:rating,status:'Concluído',...more})
 const past=[2,4,3.5,2.5,5].map((r,i)=>work('Solo'+i,day(i+1),r,{creator:i%2?'Beta':'Alfa'}))
 const volume=(v,n,r,more)=>work('Parte'+v,day(n),r,{collection:group.f.path,volume:v,...more})
 // Apenas uma obra nova no dia 10, com três notas. A parte 8 é conhecida
 // no dia 15, mas não é antecessora da parte 5.
 const first=[volume(2,10,4),volume('4',10,5),volume(8,10,1)]
 const target=volume(5,9,4.5,{affinityRatedAt312:+new Date(2025,1,15,12)})
 const others=[volume(1,15,1),volume(null,17,4),volume(.5,18,2),
  work('SemData','',5),work('Depois','2026-04-01',5)]
 return {group,past,first,target,works:[...past,...first,target,...others],work}
}
function forecast(past,targets,g,owner,today){
 const masked=targets.map(x=>({...x,m:{...x.m,status:'Pendente',rating:null,date:'',affinityRatedAt312:null}}))
 const data=api.predictorData400([...past,...masked],[g],{today})
 const model=api.fit400(data.samples[owner],data.registry810)
 return masked.map(x=>api.predict400(model,data.describe(x),{today}))
}
async function run(){
 const a=catalog('me'),b=catalog('partner'),both=[...a.works,...b.works],groups=[a.group,b.group]
 const snapshot=JSON.stringify([both,groups])
 for(const [owner,{works,past,first,target,group}] of [['me',a],['partner',b]]){
  const progress=[]
  const result=await api.backtest400(both,groups,options,owner,()=>true,(i,n)=>progress.push([i,n]))
  assert.deepEqual(progress,[[1,2],[2,2]])
  assert.equal(result.dated,6)
  const {novas,continuacoes,all}=result.comparison1000
  assert.equal(novas.n,1)
  assert.equal(continuacoes.n,1)
  assert.equal(all.n,2)
  const fresh=forecast(past,first,group,owner,day(10))
  const score=mean(fresh.map(p=>p.score)),actual=mean(first.map(x=>x.m.rating))
  assert.equal(result.items.length,1)
  assert.equal(result.items[0].day,day(10))
  near(result.items[0].new,score)
  near(result.items[0].actual,actual)
  near(novas.mae,Math.abs(actual-score))
  near(novas.before,novas.mae)
  near(novas.fixed,novas.mae)
  const [seq]=forecast([...past,...first],[target],group,owner,day(15))
  const c=seq.continuity1000
  assert.equal(c.n,2)
  near(c.mean,mean(first.slice(0,2).map(x=>x.m.rating)))
  near(continuacoes.mae,Math.abs(seq.score-target.m.rating))
  near(continuacoes.before,Math.abs(c.before-target.m.rating))
  near(continuacoes.fixed,Math.abs(c.fixed-target.m.rating))
  // Remover o outro perfil e trocar a ordem de entrada preserva o resultado.
  const alone=await api.backtest400([...works].reverse(),[group],options,owner)
  assert.deepEqual(alone.comparison1000,result.comparison1000)
 }
 assert.equal(JSON.stringify([both,groups]),snapshot)
 const empty=await api.backtest400([],[],options)
 assert.equal(empty.dated,0)
 for(const segment of Object.values(empty.comparison1000)){
  assert.equal(segment.n,0)
  assert.equal(segment.mae,null)
 }
 // Quatro narrativas anteriores. As demais avaliações do dia não podem
 // completar as cinco necessárias para avaliar uma obra nova.
 const tied=await api.backtest400([...a.past,a.work('Extra',day(5),4)],[],options)
 assert.equal(tied.comparison1000.all.n,0)
 const none=await api.backtest400(a.first,[a.group],options)
 assert.equal(none.comparison1000.continuacoes.n,0)
 let running=true
 const cancelled=await api.backtest400(both,groups,options,'me',()=>running,()=>{running=false})
 assert.equal(cancelled,null)
 const announced=a.work('Anuncio',day(6),4,{releaseStatus:'announced'})
 const set=[...a.past,announced]
 const filtered=await api.backtest400(set,[],options)
 assert.equal(filtered.dated,api.predictorData400(set,[],options).samples.me.length)
 assert.equal(filtered.comparison1000.all.n,0)
 running=true
 const closed=await api.backtest400(both,groups,options,'me',()=>running,(i,n)=>{if(i===n)running=false})
 assert.ok(closed===null,'Cancelamento no último passo')
 console.log('OK · Comparação temporal 10.0.0 · datas, ordem, perfis, controles e cancelamento')
}
run().catch(err=>{console.error(err);process.exitCode=1})

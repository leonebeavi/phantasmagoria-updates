'use strict'
// Cenários sintéticos. Nenhum vault, preço ou serviço de rede.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const api=new Function('require','module',code+'\nreturn {tasteProfile400,derive800,predictorData400,fit400,predict400,tag30,clamp400}')(
 n=>{if(n==='obsidian')return obs;throw Error(n)},{exports:{}})
const today='2026-03-01'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,'Divergência em estrelas '+a+' / '+b)
function row(id,type,m){
 return {id,f:{path:(type==='collection'?'Colecoes/':'Obras/')+id+'.md',basename:id},
  m:{type,title:id,format:'Livro',tags:[api.tag30('Drama')],...m}}
}
function group(id,partner240=false){
 return row(id,'collection',{collectionMode:'serial',partner240})
}
const g=group('arco'),h=group('par',true)
function volume(id,volume,rating,date,collection=g){
 return row(id,'work',{collection:collection.f.path,partner240:collection.m.partner240,creator:'Alfa',
  volume,rating,date,status:rating?'Concluído':'Pendente'})
}
const day=n=>'2026-02-'+String(n).padStart(2,'0')
function score(works,target,groups=[g,h]){
 return api.tasteProfile400(works,groups,{today}).evaluate(target)
}
async function run(){
 const one=volume('w1',1,5,day(1)),two=volume('w2','2',5,day(2)),three=volume('w3',3,2,day(3))
 const t=volume('w4','4'),five=volume('w5',5,1,day(4))
 const partner=volume('p1',1,1,day(2),h),pt=volume('p2',2,null,null,h)
 const history=[one,two,t,five,partner,pt]
 const pred=score(history,t),a=pred.continuity1000
 assert(a,'Sinal de continuidade ausente')
 assert.equal(a.n,2);near(a.mean,5);near(a.weight,.5)
 near(a.fixed,(a.before+a.mean)/2)
 near(pred.score,a.fixed)
 near(a.delta,pred.score-a.before)
 near(pred.rankScore,api.clamp400(pred.score+pred.interest600))
 near(pred.contributions.continuity1000,a.delta)
 assert(pred.entries.some(e=>e.kind==='continuity1000'&&e.label==='Histórico da Coleção'))
 assert.equal(score(history,pt).continuity1000.mean,1)
 assert.equal(pred.score,score([one,two,t,five],t).score)
 assert.equal(score(history,one).continuity1000,undefined)
 assert.equal(score(history,two).continuity1000,undefined)
 const first=volume('primeiro',1),missing=volume('semOrdem',undefined),unnumbered=volume('x','extra',5,day(1))
 for(const x of [first,missing,volume('extra','extra')])
  assert.equal(score([...history,x],x).continuity1000,undefined)
 for(const x of [unnumbered,volume('semData',1,4),volume('pendente',1),volume('mesmo',4,5,day(1)),five])
  assert.equal(score([x,t],t).continuity1000,undefined)
 const independent={...g,m:{...g.m,collectionMode:'independent'}}
 assert.equal(score([one,t],t,[independent]).continuity1000,undefined)
 const extra={...t,m:{...t.m,volume:1,collection:'Colecoes/avulsa.md',additionalCollections22:[{path:g.f.path,volume:4}]}}
 assert.equal(score([one,two,extra],extra).continuity1000.n,2)
 const shifted=score([...history,three],t).continuity1000
 near(shifted.weight,(3/5)/(1+2)/(1+3))
 const tied=score([one,two,{...three,m:{...three.m,date:day(2)}},t],t).continuity1000
 near(tied.weight,(3/5)/(1+2)/(1+1.5))
 const data=api.predictorData400([one,two,three,t],[g],{today})
 near(shifted.mean,data.samples.me[0].rating)
 const m=api.fit400(data.samples.me),d=data.describe(t)
 const control=api.predict400(m,{...d,serial1000:null})
 near(api.predict400(m,d).continuity1000.before,control.score)
 const adjusted=api.predict400(m,d)
 near(adjusted.interest600,control.interest600)
 near(adjusted.base,control.base)
 const many=Array.from({length:13},(_,i)=>volume('long'+i,i+1,5,day(i+1)))
 const last=volume('next',14)
 near(score([...many,last],last).continuity1000.weight,.8)
 const snapshots=async works=>{
  const {affinity_me,affinity_partner}=await api.derive800([g,h,...works],{},today)
  near(affinity_me[t.id].score,+score(works,t).score.toFixed(6))
  return [affinity_me[t.id].score,affinity_partner[pt.id].score]
 }
 const initial=await snapshots(history)
 const moved=await snapshots(history.map(x=>x===t?{...t,m:{...t.m,volume:2}}:x))
 assert.notEqual(moved[0],initial[0])
 assert.equal(moved[1],initial[1])
 const reordered=await snapshots(history.map(x=>x===two?{...two,m:{...two.m,volume:7}}:x))
 assert.notEqual(reordered[0],initial[0])
 assert.deepEqual(initial,await snapshots(history))
 console.log('OK · Continuidade adaptativa, ordem, lacunas, perfis e cache Sync')
}
run().catch(e=>{console.error(e);process.exitCode=1})

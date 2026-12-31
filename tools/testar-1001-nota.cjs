'use strict'
// node tools/testar-1001-nota.cjs core/main.js
const assert=require('node:assert/strict'),fs=require('node:fs')
const mock={exports:{}}
const harness=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
new Function('module','require',harness.replace('return {Sync800,','return {purchaseTaste1001,curationOrder900,curatedBuys31,queueVisible291,recommendRows370,tasteProfile400,homePlan290,Sync800,'))(mock,require)
const {api}=mock.exports.harness()
const work=(id,extra={})=>({f:{path:id+'.md',basename:id},m:{type:'work',title:'Exemplo',format:'Livro',owned:false,wishlist:true,status:'Concluído',...extra}})
const book=work('livro',{rating:4}),peer=work('outro',{partner240:true,rating:2}),future=work('ler',{status:'Pendente'})
const film=work('filme',{format:'Filme'})
const base=Object.freeze({score:3.74,rankScore:4.9,purchaseRisk600:.7,penalty:.25,qualifies:true,entries:[]})
const model={evaluate:x=>x===future?{...base,score:3.9,rankScore:3.9,rankPriority:3.6}:base}
const buy=api.purchaseTaste1001(model)
const rated=buy.evaluate(book)
assert.equal(rated.score,4)
assert.equal(rated.predicted1001,3.74)
assert.equal(rated.rankScore,4)
for(const k of ['rankPriority','priorityScore','purchasePriority600'])assert.equal(rated[k],3.75)
assert.equal(rated.purchaseRisk600,0)
assert.equal(buy.evaluate(peer).score,2)
assert.equal(buy.evaluate(peer).qualifies,false)
assert.equal(buy.evaluate({...work('edicao'),root700:book}).score,4)
assert.equal(buy.evaluate({...work('outra',{partner240:true}),root700:book}),base)
assert.equal(buy.evaluate(film),base)
assert.equal(model.evaluate(book),base)
for(const rating of [0,-1,5.5,'','sem nota',true,null,undefined]){
 assert.equal(buy.evaluate(work('sem',{rating})),base)
}
for(const format of ['Livro','Mangá','Quadrinho','Jogo','Filme','Série','Anime']){
 assert.equal(buy.evaluate(work('fim',{format,rating:'0,5',status:'Abandonado'})).score,.5)
}
assert.equal(buy.evaluate(work('produto',{format:'LEGO',rating:4})),base)
assert.equal(buy.evaluate(work('serie',{format:'Série',seasonRatings:{1:5}})),base)

const rows=[peer,future,book]
const prefs={bands:[],media:[],deferred:[],themes:[]}
const alta={...prefs,bands:['Alta']}
assert.deepEqual(api.queueVisible291(rows,alta,buy),[future,book])
assert.deepEqual(api.queueVisible291(rows,alta,model),[future])
for(const [score,label] of [[3.4,'Baixa'],[3.5,'Moderada'],[3.7,'Moderada'],[3.8,'Alta'],[4.1,'Alta'],[4.2,'Muito Alta']]){
 const test={evaluate:()=>({...base,score})}
 assert.deepEqual(api.queueVisible291([future],{...prefs,bands:[label]},test),[future])
}
const ctx={map:new Map(rows.map((x,i)=>[x.f.path,{x,id:String(i),opportunity:1}]))}
const ordered=api.curationOrder900(ctx,prefs,buy,[])
assert.deepEqual(ordered.map(r=>r.affinity),[4,3.9,2])
assert.equal(ordered[0].x,book)
const today='2026-12-30'
const pending=work('avaliado',{status:'Pendente',rating:4.5})
const plan=api.homePlan290([pending,future],[],()=>false,today,x=>model.evaluate(x).score)
assert.equal(plan.buy.find(r=>r.x===pending).affinity,4.5)
const rec=api.recommendRows370([future,pending],[],model,()=>false,today)
assert.equal(rec[0].x,pending)
assert.equal(rec[0].mode,'Comprar')
assert.equal(rec[0].score,4.5)
assert.equal(rec.find(r=>r.x===future).score,3.9)
const raw=api.tasteProfile400([book,peer,future],[],{today})
const before=raw.evaluate(book),snapshot=JSON.stringify(before)
assert.equal(api.purchaseTaste1001(raw).evaluate(book).score,4)
assert.equal(JSON.stringify(raw.evaluate(book)),snapshot)
assert.equal(raw.evaluate(book),before)
console.log('Nota na compra, edições, perfis, ordem, filtros e previsão independente OK')

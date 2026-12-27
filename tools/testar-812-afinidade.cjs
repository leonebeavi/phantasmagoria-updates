'use strict'
// node tools/testar-812-afinidade.cjs main.js
// Dados fictícios e modelos reais em memória. Sem arquivos do vault ou rede.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {affinityRows812,predictionSettings400,tasteProfile400,tag30,applyThemes330}=new Function('require','module',code+'\nreturn {affinityRows812,predictionSettings400,tasteProfile400,tag30,applyThemes330}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const registry={
 a:{name:'Memória recente',aliases:['Lembrança'],definition:'O passado recente interfere no presente.'},
 b:{name:'Memória coletiva',definition:'Um grupo partilha lembranças.'},
 c:{name:'Sono',definition:'Dormir é central.'},
 old:{name:'Recordação',mergedInto:'a'}
}
const row=(id,ids,extra={})=>({id,f:{path:'Obras/'+id+'.md'},m:{type:'work',title:id,format:'Livro',status:'Pendente',tags:[tag30('Drama')],semanticIds:ids,...extra}})
const arc=row('Conjunto',['a'],{type:'collection',collectionMode:'serial',semanticMode:'shared'})
const volumes=Array.from({length:3},(_,i)=>row('v'+i,['b'],{collection:arc.f.path,volume:i+1,status:'Concluído',rating:5}))
const separate=row('Avulsa',['a','old','b'],{status:'Concluído',rating:2})
const season=row('Série',[],{format:'Série',semanticMode:'individual',semanticParts:{s1:['b'],s2:['b','c']}})
const partner=row('Outra',['a'],{partner240:true,status:'Concluído',rating:1})
const all=applyThemes330([arc,...volumes,separate,season,partner,row('Vazia',[])])
const works=all.filter(x=>x.m.type==='work'),groups=all.filter(x=>x.m.type==='collection')
const model=tasteProfile400(works,groups,{...predictionSettings400({semantic810:registry}),today:'2026-12-27'})
const score=w=>model.evaluate(w).score
const byId=(list,id)=>list.find(x=>x.id===id)
;(async()=>{
 const calls=[]
 const counted={...model,evaluate:x=>{calls.push(x.f.path);return model.evaluate(x)}}
 const duplicate={...separate,root700:separate,f:{path:'Obras/Edição.md'}}
 const [mine,hers]=await affinityRows812([...works,separate,duplicate],['me','partner'],counted,registry,()=>true)
 assert.equal(calls.length,6,'Uma previsão por obra marcada')
 assert.equal(new Set(calls).size,6)
 assert.equal(mine.length,3)
 assert.equal(hers.length,1)
 const a=byId(mine,'a'),b=byId(mine,'b'),c=byId(mine,'c')
 assert.equal(a.name,'Memória Recente')
 assert.deepEqual(a.aliases,['Lembrança'])
 assert.equal(a.works.length,4)
 assert.equal(a.n,2)
 assert(Math.abs(a.mean-3.5)<1e-12)
 const arcScore=volumes.map(score).reduce((x,y)=>x+y)/volumes.length
 assert.equal(a.score,(arcScore+score(separate))/2)
 assert.equal(b.score,(score(separate)+score(season))/2)
 assert.equal(b.works.length,2)
 assert.equal(c.n,0)
 assert.equal(c.score,score(season))
 assert.equal(hers[0].score,score(partner))
 assert.equal(hers[0].mean,1)
 assert(mine.every((r,i)=>i===0||mine[i-1].score>=r.score))
 const [filtered]=await affinityRows812([season,partner],['me'],model,registry,()=>true)
 assert(!byId(filtered,'a'))
 assert.equal(byId(filtered,'b').score,score(season))
 assert.deepEqual(await affinityRows812([],['me'],model,registry,()=>true),[[]])
 assert.equal(await affinityRows812(works,['me'],model,registry,()=>false),undefined)
 console.log('8.1.2 · Afinidade por Tag, amostras, séries, edições, perfis, filtros e cancelamento OK')
})().catch(e=>{console.error(e);process.exitCode=1})

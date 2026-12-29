'use strict'
// Dados sintéticos; testa a ordenação visual sem executar coletores ou publicar curadoria.
const assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const get=name=>{
 const m=source.match(new RegExp('^function '+name+'\\([^\\n]*\\)\\{[\\s\\S]*?^\\}','m'))
 assert.ok(m,name)
 return m[0]
}
const compare=(a,b)=>a===b?0:a<b?-1:1
const code=get('samples915')+'\n'+get('curationOrder900')+'\nreturn curationOrder900'
const sort=Function('queueVisible291','cultural570','buyHashOrder325',code)(
 (rows,prefs)=>rows.filter(x=>!prefs.hidden?.includes(x.f.path)),
 x=>!['LEGO','Figures'].includes(x.m.format),compare)
const row=(id,format,opportunity,score,price=1000,rare915=false)=>({
 id,opportunity,rare915,offers:[{price}],x:{f:{path:id},m:{format},score}
})
const rows=[
 row('c1','Livros',60,5),row('c2','Mangás',85,2,1000,true),
 row('c3','Filmes',50,NaN),row('c4','Livros',80,3),
 row('l1','LEGO',50,null,100),row('l2','LEGO',99,null,200),
 row('l3','LEGO',70,null,300,true),row('f1','Figures',60,null,80),
 row('f2','Figures',95,null,90),row('f3','Figures',30,null,120,true),
 row('c5','Livros',80,3,1000,true)
]
const ctx={map:new Map(rows.map(r=>[r.id,r]))}
const taste={evaluate:x=>{assert.ok(!['LEGO','Figures'].includes(x.m.format));return {score:x.score}}}
const plan=[{x:rows[0].x,rank:0},{x:rows[3].x,rank:3,fav:true},{x:rows[4].x,rank:0},{x:rows[7].x,rank:3}]
const result=sort(ctx,{},taste,plan)
const ranks=Object.fromEntries(result.map(r=>[r.id,r.rank]))
assert.equal(ranks.c1,80)
assert.equal(ranks.c2,58.5)
assert.equal(ranks.c3,25)
assert.equal(ranks.c4,69)
assert.equal(ranks.c5,64)
assert.equal(ranks.l1,55)
assert.equal(ranks.l3,63)
assert.equal(ranks.f1,56.5)
assert.equal(ranks.f3,27)
assert.equal(result.length,9)
assert.deepEqual(result.map(r=>r.id),['c1','c4','c5','l3','c2','f1','l1','f3','c3'])
assert.ok(!sort(ctx,{hidden:['c1']},taste,plan).some(r=>r.id==='c1'))
assert.deepEqual(rows.map(r=>r.id),['c1','c2','c3','c4','l1','l2','l3','f1','f2','f3','c5'])
console.log('9.6.7 · pesos, Outros, promoção, prioridade, raridade sem bônus duplo, amostras por subtipo e filtros OK')

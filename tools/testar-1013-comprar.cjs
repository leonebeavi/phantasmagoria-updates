const fs=require('fs'),src=fs.readFileSync('core/main.js','utf8')
const api=new Function('require','module',src+'\nreturn {recommendRows370,curationOrder900,intelligentOrder1012,purchaseTaste1001,scoredFirst911,sequenceFilter962}')(()=>new Proxy({},{get:()=>class{}}),{})
const taste={evaluate:x=>({score:3.1,rankScore:3.1,qualifies:true,reasons:[]})},buyTaste1001=api.purchaseTaste1001(taste)
const book=(id,status='Concluído')=>({f:{path:id,basename:id},m:{title:id,type:'work',format:'Livro',wishlist:true,owned:false,rating:4,status}})
const additions=new Function('allRows','editions700','cur900','rare904','buyTaste1001','scoredFirst911','cultural570',src.slice(src.indexOf(' for(const x of editions700)if(x.root700&&wish25(x.m)&&!future261(null,x.m,today370)'),src.indexOf(' if(!curationFilterStates904.includes(p.curationFilter904)'))+'\n} return allRows')
function run(x,star){
 const a=api.recommendRows370([x],[],taste,()=>false,'2026-12-30',buyTaste1001)
 return additions(a,[],{map:new Map(star?[[x.f.path,{x}]]:[])},{map:new Map()},buyTaste1001,api.scoredFirst911,()=>true)
}
const assert=require('node:assert/strict')
for(const status of ['Pendente','Concluído','Pausado','Abandonado','Em andamento']){
 for(const star of [true,false]){
  const x=book('obra',status)
  x.m.rating=4.5
  assert.deepEqual(run(x,star).map(r=>[r.mode,r.score]),[['Comprar',4.5]])
 }
}
for(const fields of [{owned:true},{wishlist:false},{release:'2031-01-01'},{phExample161:true}]){
 const x=book('fora')
 Object.assign(x.m,fields)
 assert.equal(run(x,false).length,0)
}
const pair=[book('um'),book('dois')]
pair.forEach((x,i)=>Object.assign(x.m,{collection:'serie',volume:i+1,format:'Mangá'}))
const group={f:{path:'serie'},m:{type:'collection',format:'Mangá',title:'Teste',collectionMode:'serial'}}
const buys=api.recommendRows370(pair,[group],taste,()=>false,'2026-12-30',buyTaste1001)
assert.equal(buys.length,2)
const seq=api.sequenceFilter962({rows:[group],full:new Set()},pair)
assert.deepEqual(buys.filter(r=>seq(r.x,r.mode)).map(r=>r.x.f.path),['um'])
const prefs={bands:[],themes:[],media:[],deferred:[]}
const rows=['a','b','c'].map((id,i)=>{
 const x=book(id)
 x.m.format='LEGO'
 return {x,id,rare915:true,opportunity:84,offers:[{price:[20000,30000,9000][i]}]}
})
const ctx={map:new Map(rows.map(r=>[r.id,r]))}
const home=()=>api.curationOrder900(ctx,prefs,buyTaste1001,[]).map(r=>r.id)
assert.deepEqual(home(),['c','a','b'])
const rec=rows.slice()
api.intelligentOrder1012(rec,ctx,[],buyTaste1001)
assert.deepEqual(rec.map(r=>r.id),home())
rows[1].opportunity++
assert.deepEqual(home(),['b','c','a'])
const plain=['a','b','c','d'].map(id=>({x:book(id)}))
api.intelligentOrder1012(plain,{map:new Map()},[],buyTaste1001,r=>({price:({a:200,b:80})[r.x.f.path]}))
assert.deepEqual(plain.slice(0,2).map(r=>r.x.f.path),['b','a'])
console.log('OK • compra, nota, sequência, desempate e preços ausentes')

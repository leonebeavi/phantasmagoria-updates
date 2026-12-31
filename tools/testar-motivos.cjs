'use strict'
// Exercita os motivos dos cards com dados sintéticos, sem abrir o vault.
const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {affinityReason420,purchaseReason420,recommendRows370,curatedBuys31,queuePrefs291,buyRotation325}=new Function('require','module',code+'\nreturn {affinityReason420,purchaseReason420,recommendRows370,curatedBuys31,queuePrefs291,buyRotation325}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const day='2026-06-01'
const work=owned=>({f:{path:owned?'Ler.md':'Comprar.md'},m:{type:'work',format:'Mangá',title:owned?'Ler':'Comprar',status:'Pendente',owned,wishlist:!owned}})
const owned=work(true),wish=work(false)
const standalone={x:wish,rank:4,reason:'Afinidade'}
const group={f:{path:'Coleção.md'},m:{type:'collection',title:'Coleção',format:'Mangá',collectionMode:'serial',total:3}}
const series=[1,2,3].map(volume=>({f:{path:'Vol'+volume+'.md'},m:{...wish.m,collection:group.f.path,volume,title:'Volume '+volume}}))
for(const [kind,label,expected] of [
 ['theme','Grotesco','Afinidade Temática'],
 ['mediumTheme','["Mangá","Grotesco"]','Afinidade Temática'],
 ['preference','Preferências calibradas','Afinidade Temática'],
 ['pair','Gótico + Terror','Sinergia Temática'],
 ['semantic810','Tags','Afinidade por Tags'],
 ['favorite','Autoria A','Autor Favorito'],
 ['author','Autoria B','Autor Bem Avaliado'],
 ['media','Mangá','Afinidade']
]){
 for(const engine of ['manual','author6']){
  const result={engine,owner:'me',media:'Mangá',authorKeys:[],sample:'teste',reason:engine==='manual'?label:expected,
   score:4.3,rankScore:4.2,qualifies:true,entries:[{kind:'author',delta:-.9},{kind:'recent',delta:.04},{kind,label,delta:.3}]}
  const before=structuredClone(result)
  const taste={evaluate:()=>result,explainBuy:(_,row)=>purchaseReason420(row,result)}
  const rec=recommendRows370([owned,wish],[],taste,()=>false,day)
  assert.deepEqual(rec.map(r=>r.mode).sort(),['Comprar','Consumir'])
  for(const row of rec){
   assert.equal(row.reason,expected)
   assert.equal(row.score,4.3)
   assert.equal(row.rankScore,4.2)
  }
  const home=curatedBuys31([standalone],queuePrefs291({},'buy'),taste,18,buyRotation325({},day))
  assert.equal(home[0].reasonText,expected)
  for(const model of [taste,{evaluate:taste.evaluate}]){
   const start=recommendRows370(series,[group],model,()=>false,day)
   // A wishlist define a elegibilidade. A interface aplica o filtro de sequência depois.
   const byVolume=start.slice().sort((a,b)=>a.x.m.volume-b.x.m.volume)
   assert.deepEqual(byVolume.map(r=>[r.x.f.path,r.mode,r.reason,r.priority,r.rankScore]),[
    ['Vol1.md','Comprar','Iniciar Coleção',false,4.2],
    ['Vol2.md','Comprar',expected,false,4.2],
    ['Vol3.md','Comprar',expected,false,4.2]
   ])
   const first={x:series[0],rank:4,reason:'Primeiro volume da coleção'}
   const buy=curatedBuys31([first],queuePrefs291({},'buy'),model,18,buyRotation325({},day))
   assert.equal(buy[0].reasonText,'Iniciar Coleção')
  }
  assert.deepEqual(result,before)
 }
}
assert.equal(affinityReason420({entries:[{kind:'theme',delta:.025}],reason:'Sem Afinidade Forte'}),'Sem Afinidade Forte')
assert.equal(purchaseReason420({rank:0,reason:'Falta para continuar'},{}),'Continuar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Primeiro volume da coleção'},{}),'Iniciar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Iniciar coleção favorita'},{}),'Iniciar Coleção')
assert.equal(purchaseReason420({rank:5,reason:'Primeira obra da coleção'},{}),'Iniciar Coleção')
assert.equal(purchaseReason420({rank:1,reason:'Próximo volume'},{}),'Próximo Volume')
assert.equal(purchaseReason420({rank:2,reason:'Completar coleção'},{}),'Completar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Iniciar coleção · Autor Favorito'},{}),'Iniciar Coleção')
console.log('Motivos de afinidade em Início e Recomendado OK')

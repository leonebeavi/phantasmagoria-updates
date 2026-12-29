'use strict'
// Exercita os motivos dos cards com dados sintéticos, sem abrir o vault.
const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {affinityReason420,purchaseReason420,recommendRows370,curatedBuys31,queuePrefs291,buyRotation325}=new Function('require','module',code+'\nreturn {affinityReason420,purchaseReason420,recommendRows370,curatedBuys31,queuePrefs291,buyRotation325}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const day='2026-06-01'
const work=owned=>({f:{path:owned?'Ler.md':'Comprar.md'},m:{type:'work',format:'Mangá',title:owned?'Ler':'Comprar',status:'Pendente',owned,wishlist:!owned}})
const owned=work(true),wish=work(false)
const first={x:wish,rank:4,reason:'Primeiro volume da coleção'}
for(const [kind,label,expected] of [
 ['theme','Grotesco','Afinidade Temática'],
 ['mediumTheme','["Mangá","Grotesco"]','Afinidade Temática'],
 ['preference','Preferências calibradas','Afinidade Temática'],
 ['pair','Gótico + Terror','Sinergia Temática'],
 ['semantic810','Tags','Afinidade por Tags'],
 ['favorite','Autoria A','Autor Favorito'],
 ['author','Autoria B','Autor Bem Avaliado'],
 ['media','Mangá','Histórico da Mídia']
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
  const home=curatedBuys31([first],queuePrefs291({},'buy'),taste,18,buyRotation325({},day))
  assert.equal(home[0].reasonText,expected)
  assert.deepEqual(result,before)
 }
}
assert.equal(affinityReason420({entries:[{kind:'theme',delta:.025}],reason:'Sem Afinidade Forte'}),'Sem Afinidade Forte')
assert.equal(purchaseReason420({rank:0,reason:'Falta para continuar'},{}),'Continuar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Primeiro volume da coleção'},{}),'Iniciar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Iniciar coleção favorita'},{}),'Coleção Favorita')
assert.equal(purchaseReason420({rank:2,reason:'Completar coleção'},{}),'Completar Coleção')
assert.equal(purchaseReason420({rank:3,reason:'Iniciar coleção · Autor Favorito'},{}),'Autor Favorito')
console.log('Motivos de afinidade em Início e Recomendado OK')

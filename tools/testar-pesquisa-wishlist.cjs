#!/usr/bin/env node
'use strict'
// Casos sintéticos do protocolo local de destinos 2.
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {build}=require('./links-wishlist.cjs')
const now='2026-02-03T02:00:00.000Z'
const t={id:'id_teste',profile:'partner',media:'Livro',identity:'edicao',identifiers:{},defaults:[]}
const daily={profiles:{me:{rows:[]},partner:{rows:[]}}}
const previous={profiles:{me:{},partner:{}}}
const store=()=>({outcome:'noMatch',reason:'Outro volume',query:'Obra de teste volume 2'})
const row={id:t.id,profile:t.profile,identity:t.identity,checkedAt:now,stores:{amazon:store(),ml:store(),ev:store(),shopee:store()}}
const produce=(checks,receipts=[],item=t,opts={})=>build([item],receipts,daily,now,{checks,previous,...opts})
assert.deepEqual(produce([row]).profiles,previous.profiles)
assert.throws(()=>produce([]))
assert.throws(()=>produce([row,row]))
for(const patch of [{profile:'me'},{identity:'outra'},{checkedAt:'2026-02-02T01:00:00Z'},{checkedAt:'2026-02-03T02:01:00Z'}])
 assert.throws(()=>produce([{...row,...patch}]))
for(const name of Object.keys(row.stores)){
 const missing=structuredClone(row)
 delete missing.stores[name]
 assert.throws(()=>produce([missing]))
 for(const patch of [{outcome:'confirmed'},{query:' '},{reason:''},{outcome:'attempted'}]){
  const change=structuredClone(row)
  Object.assign(change.stores[name],patch)
  assert.throws(()=>produce([change]))
 }
}
const blocked=structuredClone(row)
for(const st of Object.values(blocked.stores))st.outcome='blocked'
assert.throws(()=>produce([blocked]))
const url='https://www.estantevirtual.com.br/livro/obra-de-teste-ABC-123'
const ticket={...t,status:'confirmed',exact:true,success:true,public:true,checkedAt:now,url}
const yes=structuredClone(row)
yes.stores.ev={...store(),outcome:'confirmed',reason:'Edição e estoque conferidos'}
assert.throws(()=>produce([row],[ticket]))
assert.throws(()=>produce([],[ticket]))
const saved=produce([yes],[ticket])
assert.deepEqual(saved.profiles.partner[t.id],[url])
assert.deepEqual(produce([],[ticket],t,{previous:saved}),saved)
assert.throws(()=>produce([],[],t,{previous:saved}))
assert.throws(()=>produce([yes],[{...ticket,url:'https://www.estantevirtual.com.br/busca/livros'}]))
assert.throws(()=>produce([yes],[{...ticket,available:false}]))
assert(!JSON.stringify(saved).includes('query'))
const steam={...t,media:'Jogo',identifiers:{platform:'Steam'}}
const digital={...row,stores:{steam:store()}}
assert.throws(()=>produce([row],[],steam))
assert.throws(()=>produce([digital]))
produce([digital],[],steam)
const physical={...steam,identifiers:{platform:'Nintendo'}}
produce([row],[],physical)
const hash=createHash('sha256').update(JSON.stringify([physical.identity])).digest('hex')
produce([],[],physical,{excludedGames:[hash]})
assert.throws(()=>produce([],[],{...physical,identity:'nova'},{excludedGames:[hash]}))
assert.throws(()=>produce([],[],t,{excludedGames:[hash]}))
console.log('OK · quatro lojas, busca, perfis, edição, ciclo, comprovação, Steam e exceções')

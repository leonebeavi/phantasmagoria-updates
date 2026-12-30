'use strict'
// node tools/testar-9819-ofertas.cjs core/main.js
// Documentos sintéticos, sem rede e sem credenciais.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class {},Modal:class {},MarkdownRenderChild:class {},Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const ui=vm.runInNewContext(source+'\n;partnerScope240=c=>c.scope;({heldOffers9819,validateCuration900,curationContext900,workCommerce960,curationPriceLine900,shopMenu917})',{
 module:{exports:{}},require(name){assert.equal(name,'obsidian');return obs},URL,TextEncoder,TextDecoder,
 crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout
})
const hour=3600000,now=Date.parse('2026-12-30T12:00:00.000Z'),iso=h=>new Date(now+h*hour).toISOString()
const stamp={generatedAt:iso(0),sourceRevision:'a'.repeat(40)}
const url='https://www.amazon.com.br/dp/B012345678'
const row=(id,h=-40)=>({id,reason:'lowPrice',exceptional:false,opportunity:73,
 offers:[{url,store:'Amazon',checkedAt:iso(h),condition:'new',price:14990}]})
const profile=rows=>({eligible:8,checked:rows.length,complete:false,rows})
const daily=(me=[],other=[])=>({schema:'phantasmagoria/curation/1',...stamp,profiles:{me:profile(me),partner:profile(other)}})
const held=(me=[],partner=[])=>({schema:'phantasmagoria/held-offers/1',...stamp,profiles:{me,partner}})
const base=held([row('w1')])
assert.equal(ui.heldOffers9819(base,now),base)
assert.equal(ui.heldOffers9819(held([row('w1',-96)]),now),null)
assert.equal(ui.heldOffers9819(daily(),now),null)
assert.throws(()=>ui.validateCuration900(base,now))
assert.throws(()=>ui.validateCuration900(daily([row('w1')]),now))
ui.validateCuration900(daily([row('w1',-36)]),now)
for(const mutate of [
 d=>d.extra=true,d=>d.generatedAt=iso(1),d=>d.profiles.me.push(row('w1')),
 d=>d.profiles.me[0].offers[0].checkedAt=iso(1),d=>d.profiles.me[0].offers[0].validUntil=iso(40),
 d=>d.profiles.me[0].offers[0].price=-1,d=>d.profiles.me[0].offers[0].url='http://example.org/a'
]){
 const bad=structuredClone(base)
 mutate(bad)
 assert.equal(ui.heldOffers9819(bad,now),null)
}
const x={f:{path:'w1.md'},m:{type:'work',title:'Exemplo',format:'Livro',wishlist:true,asin:'B012345678'}}
const scope={include:true,full:new Set(),rows:[x]}
const sync={curation900:daily(),observations957:{held:base},
 links917:{schema:'phantasmagoria/links/1',generatedAt:iso(0),profiles:{me:{w1:[url]},partner:{w1:[url]}}}}
const core={settings:{curation900:true,syncIds800:{'w1.md':'w1'}},scope,sync800:sync}
const ctx=(h=0,view='Início')=>ui.curationContext900(core,scope,[x],now+hour*h,view)
const chosen=(h=0,view)=>ctx(h,view).map.get(x.f.path)
const menu=(flag,h=0)=>ui.shopMenu917(core,x.f,x.m,flag,now+hour*h).offers
const snapshot=JSON.stringify(sync)
const flag=chosen()
assert.equal(flag?.id,'w1')
assert.equal(ctx().expires,now+24*hour)
assert.equal(menu(flag)[0]?.checkedAt,iso(-40))
assert.equal(menu(flag,56).length,0)
assert.equal(ui.workCommerce960(core,scope,[x],x,now)?.offer?.price,14990)
assert(chosen(55.99))
assert(!chosen(56))
assert.equal(JSON.stringify(sync),snapshot)
let tip=''
ui.curationPriceLine900({createEl(){return {createSpan(){},createEl(){},setAttribute(k,t){if(k==='title')tip=t}}}},flag)
assert(tip.includes(new Date(iso(-40)).toLocaleDateString('pt-BR')))
core.settings.curationMax902=14500
assert(!chosen())
assert(chosen(0,'Recomendado'))
delete core.settings.curationMax902
x.m.owned=true;assert(!chosen());delete x.m.owned
x.m.asin='B088888888';assert(!chosen());x.m.asin='B012345678'
scope.full.add(x.f.path)
assert(!chosen())
sync.observations957.held=held([],[row('w1')])
assert.equal(chosen()?.profile,'partner')
scope.full.clear()
for(const mismatch of [null,{...base,generatedAt:iso(-1)},{...base,sourceRevision:'b'.repeat(40)}]){
 sync.observations957.held=mismatch
 assert(!chosen())
 assert.equal(menu(flag).length,0)
}
sync.observations957.held=base
sync.curation900=daily([row('w1',-23)])
assert.equal(chosen().offers[0].checkedAt,iso(-23))
assert(!chosen(1))
sync.curation900=daily()
sync.observations957.held=held([row('w1',-23)])
assert(chosen(71))
assert(!chosen(73))

const steam='https://store.steampowered.com/app/367520/'
const deal={...row('w1'),reason:'deal',offers:[{store:'Steam',url:steam,price:2500,condition:'new',
 referenceKind:'verifiedComparison',referencePrice:5000,checkedAt:iso(-50),validUntil:iso(1)}]}
Object.assign(x.m,{format:'Jogo',steamAppId:'367520'})
sync.links917.profiles.me.w1=[steam]
sync.observations957.held=ui.heldOffers9819(held([deal]),now)
assert(sync.observations957.held)
assert.equal(chosen()?.id,'w1')
assert.equal(ctx().expires,now+hour)
assert(!chosen(1))
assert.equal(menu(chosen(),1).length,0)
x.m.steamAppId='123456'
assert(!chosen())
x.m.steamAppId='367520'
deal.offers[0].validUntil=iso(80)
for(const mode of ['held','daily']){
 sync.observations957.held=mode==='held'?ui.heldOffers9819(held([deal]),now):null
 sync.curation900=ui.validateCuration900(daily(mode==='daily'?[deal]:[]),now)
 assert(chosen(55))
 assert(!chosen(80))
}
console.log('OK · Oferta retida 96h, versão diária legada, vínculo da edição, perfil, prazo, ficha, menu e promoção Steam.')


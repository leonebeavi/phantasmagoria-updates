'use strict'
// Datas completas, datas parciais, idempotência e duas vias do GitHub Sync.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {token}=require('./testar-800-transporte.cjs')
const harnessSource=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harnessSource.replace('return {Sync800,','return {effectiveReleaseStatus971,releaseWindow261,future261,normalize800,date,Sync800,'))(mock,require)
async function main(){
 const {api,server,vault}=mock.exports.harness()
 const status=(release,kind='announced',day='2027-01-01')=>api.effectiveReleaseStatus971({release,releaseStatus:kind},day)
 assert.equal(status('2026-12-30'),'released')
 assert.equal(status('2027-01-01'),'released')
 assert.equal(status('2027-01-02'),'announced')
 assert.equal(status('2027-01'),'announced')
 assert.equal(status('2027'),'announced')
 assert.equal(status('2026-12'),'released')
 assert.equal(status('2026'),'released')
 assert.equal(status(''),'announced')
 assert.equal(status('2026-13-99'),'announced')
 for(const kind of ['released','scheduled','unknown'])assert.equal(status('2026-12-01',kind),kind)
 assert.equal(api.effectiveReleaseStatus971({release:'2026-12-01'},'2027-01-01'),undefined)
 const a=vault(), b=vault(), p='Obras/Anuncio.md', q='Obras/Futuro.md', day=api.date()
 const record=(title,release)=>({type:'work',format:'Livro',title,release,releaseStatus:'announced',wishlist:true})
 a.put(p,api.writeDoc(record('Anuncio',day),'PRIVATE'))
 a.put(q,api.writeDoc(record('Futuro','2099-01-01'),'PRIVATE'))
 const x=await a.start()
 await x.setToken(token);await x.check();await x.run()
 const read=(v,path)=>api.splitDoc(v.files.get(path)).m
 assert.equal(read(a,p).releaseStatus,'released')
 assert.equal(read(a,p).release,day)
 assert.equal(read(a,p).wishlist,true)
 assert.equal(read(a,q).releaseStatus,'announced')
 const first=server.head();await x.run();assert.equal(server.head(),first)
 const y=await b.start(); await y.setToken(token);await y.check();await y.run()
 assert.equal(read(b,p).releaseStatus,'released')
 assert.equal(read(b,q).releaseStatus,'announced')
 // A data adiada continua anunciada: a normalização ocorre depois do merge.
 const base={cards:{x:{table:'works',meta:{release:day,releaseStatus:'announced'},profile:{},events:{}}}}
 const shifted={cards:{x:{...base.cards.x,meta:{release:'2099-01-01',releaseStatus:'announced'}}}}
 assert.equal(api.normalize800(shifted,base,day).cards.x.meta.releaseStatus,'announced')
 assert.equal(base.cards.x.meta.releaseStatus,'announced')
 assert.equal(api.normalize800(base,base,day).cards.x.meta.releaseStatus,'released')
 assert.equal(base.cards.x.meta.releaseStatus,'announced')
 console.log('OK: datas, status, Sync de dois vaults e adiamento.')
}
main().catch(e=>{console.error(e);process.exitCode=1})

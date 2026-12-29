'use strict'
// node tools/testar-platina-sync.cjs main.js
// Dois vaults e transporte em memória. Não há chamadas ao GitHub real.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {token}=require('./testar-800-transporte.cjs')
const code=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',code.replace('return {Sync800,','return {gameLog921,order,platinumEvent921,eventLabel921,syncHistory262,platinumPending920,Sync800,'))(require,host)
async function main(){
 const {api,vault,server}=host.exports.harness()
 const a=vault(),b=vault(),path='Obras/Exemplo.md'
 const day='2025-01-12',status='Concluído'
 const m={type:'work',format:'Jogo',title:'Exemplo',creator:'Estúdio',owned:true,platinum:true,status,date:day,position:67,total:100}
 const first=api.block(day,status,'',{time:'13:00',n:67,total:100,u:'%'})
 a.put(path,api.writeDoc(m,'## Histórico\n\n'+first))
 const x=await a.start()
 await x.setToken(token);await x.check();await x.run()
 const y=await b.start()
 await y.setToken(token);await y.run()
 assert(api.platinumPending920(b.read(path).m))
 const update=(v,when,n)=>v.change(path,(meta,body)=>{
  const {id}=api.gameLog921(meta,null,status,false,n,when,'20:00',api.history(body).sort(api.order))
  const next=body.trimEnd()+'\n\n'+api.block(when,status,'',{id,time:'20:00',n,total:100,u:'%'})
  api.syncHistory262(meta,api.history(next).sort(api.order))
  return next
 })
 update(b,'2025-02-14',82)
 await y.run();await x.run()
 assert.equal(a.read(path).m.finished,day)
 update(a,'2025-03-21',100)
 await x.run();await y.run()
 const head=server.head()
 for(const v of [a,b]){
  const {m,body}=v.read(path),events=api.history(body).sort(api.order)
  assert.deepEqual([m.finished,m.date,m.position,m.status],[day,'2025-03-21',100,status])
  assert(!api.platinumPending920(m))
  assert.deepEqual(events.map(e=>[api.eventLabel921(m,e),e.data.n,e.date]),[
   ['Platina',100,'2025-03-21'],['Platina',82,'2025-02-14'],[status,67,day]
  ])
  assert.equal(events[2].data.id,api.history(first)[0].data.id)
 }
 await x.run();await y.run()
 assert.equal(server.head(),head)
 assert.equal(x.conflicts.length+y.conflicts.length,0)
 console.log('Campanha e platina preservadas nos dois vaults')
}
main().catch(e=>{console.error(e);process.exitCode=1})

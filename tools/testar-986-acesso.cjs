'use strict'
// Cofre e serviços sintéticos. Nenhuma credencial real ou conexão externa.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const script=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../core/main.js'),'utf8')
const code=script.split('// ACESSO986_START')[1].split('// ACESSO986_END')[0]
const make=()=>vm.runInNewContext(code+'\n;({readAccess986,writeAccess986,forget983,accessCall986})',
 {URL,setTimeout,clearTimeout,json552:res=>res.json})
const fake=(saved=new Map())=>({settings:{},secretStorage:{
 getSecret:id=>saved.get(id)||null,
 setSecret(id,value){if(value)saved.set(id,value);else saved.delete(id)}
}})
const tm='TMDB',ig='IGDB',token='test-value-00000',access={token},game={clientId:'fakeid',token:'token000000000000'},worker={worker:'https://example.synthetic.workers.dev/',token:'a'.repeat(64)}
async function run(){
 const saved=new Map([['phantasmagoria-github-sync','separate']])
 const app=fake(saved),api=make()
 const {readAccess986:read,writeAccess986:store,accessCall986:check}=api
 await store(app,tm,access)
 await store(app,ig,game)
 const restart=make(),other=fake(saved)
 assert.equal(restart.readAccess986(other,tm).token,token)
 assert.equal(restart.readAccess986(other,ig).clientId,game.clientId)
 assert.equal(read(fake(),tm),undefined)
 assert.deepEqual(app.settings,{})
 await assert.rejects(store(app,ig,worker))
 assert.equal(read(app,ig).token,game.token)
 const ok=()=>true,send=(status,json)=>async()=>({status,json})
 await check(ig,game,null,ok,send(200,{client_id:'fakeid',expires_in:60}))
 for(const [status,val] of [[200,{client_id:'wrong',expires_in:60}],[200,{client_id:'fakeid',expires_in:0}],
 [200,{client_id:'fakeid',expires_in:60,user_id:'1234'}],[401,{}],[429,{}],[503,{}]]){
  await assert.rejects(check(ig,game,null,ok,send(status,val)))
  assert.equal(read(app,ig).token,game.token)
 }
 await assert.rejects(check(tm,access,null,ok,async()=>{throw Error(token)}),e=>!e.message.includes(token))
 await check(tm,access,null,ok,send(200,{success:true}))
 let calls=0
 for(const url of ['http://example.synthetic.workers.dev/',worker.worker+'redirect','https://example.workers.dev/','https://example.synthetic.workers.dev.misleading.invalid/','https://id@example.synthetic.workers.dev/']){
  await assert.rejects(check(ig,{...worker,worker:url},null,ok,()=>{calls++}))
 }
 assert.equal(calls,0)
 const original=app.secretStorage.setSecret
 app.secretStorage.setSecret=async(k,v)=>{original(k,v);throw Error(v)}
 await assert.rejects(store(app,ig,worker,game),e=>!e.message.includes(worker.token))
 assert.equal(read(app,ig).token,game.token)
 app.secretStorage.setSecret=original
 await store(app,ig,worker,game)
 assert.equal(read(other,ig).worker,worker.worker)
 await store(app,tm,null,access)
 assert.equal(read(other,tm),undefined)
 assert.equal(read(other,ig).token,worker.token)
 assert.equal(saved.get('phantasmagoria-github-sync'),'separate')
 const legacy={settings:{},saveLocalStorage(){assert.fail('gravação indevida')}}
 await store(legacy,tm,access)
 assert.equal(read(legacy,tm).token,token)
 assert.equal(make().readAccess986(legacy,tm),undefined)
 assert.deepEqual(legacy.settings,{})
 api.forget983(legacy)
 assert.equal(read(legacy,tm),undefined)
 console.log('9.8.6 · Persistência, isolamento, falhas, expiração e remoção de acessos OK')
}
run().catch(e=>{console.error(e.message);process.exitCode=1})

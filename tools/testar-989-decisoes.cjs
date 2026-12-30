'use strict'
// node tools/testar-989-decisoes.cjs core/main.js · dados sintéticos, sem vault ou rede.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {createHash}=require('node:crypto'),{join}=require('node:path')
const js=fs.readFileSync(process.argv[2]||join(__dirname,'../core/main.js'),'utf8')
const start='// INICIO DECISOES 989',end='// FIM DECISOES 989'
const first=js.indexOf(start),last=js.indexOf(end,first+start.length)
assert(first>=0&&last>first,'Bloco de decisões da 9.8.9 ausente ou incompleto')
const hash141=s=>createHash('sha256').update(String(s)).digest('hex')
const api=vm.runInNewContext(js.slice(first+start.length,last)+'\n;({record989,revert989,decision989,read989})',
 {hash141,Date},{filename:'decisoes-989.js',timeout:3000})
const {record989,revert989,decision989,read989}=api

function device(){
 const store=new Map()
 const app={
  loadLocalStorage(key){return store.get(key)??null},
  saveLocalStorage(key,value){
   assert.equal(typeof value,'string')
   store.set(key,value)
  }
 }
 return {core:{app},store}
}
const path='Obras/Ficha reservada 989.md',other='Obras/Outra reservada 989.md'
const body='Texto privado da nota 989',secret='informacao-sensivel-989'
function receipt(path){
 const items=[{path,before:body,sum:hash141(secret)}]
 return JSON.stringify({v:1,items,sum:hash141(JSON.stringify(items))})
}
const raw=receipt(path),unrelated=receipt(other)
const trace={source:'Wikidata',field:'language',at:1700000000000}
const changes=[
 {path,before:body,after:secret,trace989:[{...trace,value:secret,details:body}]},
 {path:other,trace989:[trace]}
]
const items=[{path}]
const group='Wikidata/language'
const alias='date981/'+hash141('chave de teste 989')+'/'+hash141('revisão de teste 989')
const legacy=hash141('decisão anterior 989')
function privateCheck(store){
 const text=JSON.stringify([...store])
 for(const token of [path,other,'Ficha reservada','Outra reservada',body,secret,'fonte-privada-989','campo-privado-989']){
  assert(!text.includes(token),'O registro local reteve conteúdo fora da lista permitida')
 }
}
async function run(){
 const {core,store}=device()
 const read=()=>read989(core)
 const stats=()=>read().counts[group]||{}
 const fields=()=>Object.values(read().fields)
 await record989(core,raw,changes,[])
 assert.equal(stats().applied||0,0,'Sem itens gravados não há aplicação')
 assert.equal(fields().length,0)
 await record989(core,raw,changes,items)
 assert.equal(stats().applied,1,'Só a ficha efetivamente gravada entra no lote')
 assert.equal(fields().length,1)
 const applied=fields()[0]
 for(const key of ['source','field','at'])assert.equal(applied[key],trace[key])
 assert.equal(read989({app:core.app}).counts[group].applied,1,'O extrato sobrevive à reabertura local')
 privateCheck(store)
 await revert989(core,unrelated)
 assert.equal(stats().undone||0,0,'Outro recibo não desfaz a decisão')
 assert.equal(fields().length,1)
 await revert989(core,raw)
 assert.equal(stats().undone,1)
 assert.equal(fields().length,0,'Desfazer retira a procedência da aplicação')
 await revert989(core,raw)
 assert.equal(stats().undone,1,'Recuperar o mesmo recibo não duplica a reversão')

 await decision989(core,alias,true,{},trace)
 assert.equal(stats().kept,1)
 assert.equal(fields().length,0,'Manter não aplica um campo')
 await decision989(core,[legacy,alias],false,{[alias]:true})
 assert.equal(stats().reopened,1,'A chave efetiva pode ser o segundo alias')
 await decision989(core,[legacy,alias],false,{})
 assert.equal(stats().reopened,1,'Uma decisão já reaberta não entra novamente')
 privateCheck(store)

 const blocked=device()
 const invalid=[{...trace,field:'campo-privado-989'},{...trace,source:'fonte-privada-989'}]
 await record989(blocked.core,raw,[{path,trace989:invalid}],items)
 assert.equal(Object.keys(read989(blocked.core).fields).length,0)
 assert.equal(Object.keys(read989(blocked.core).counts).length,0,'Ignorar campos e fontes desconhecidos')
 privateCheck(blocked.store)

 for(const method of ['loadLocalStorage','saveLocalStorage']){
  const detached=device()
  await record989(detached.core,raw,changes,items)
  detached.core.app[method]=()=>{throw Error('Armazenamento indisponível')}
  // O recibo de edição e a decisão já foram confirmados pelo chamador.
  // Uma falha da medição não pode transformar esse sucesso em erro.
  await revert989(detached.core,raw)
  await decision989(detached.core,alias,true,{},trace)
  await record989(detached.core,unrelated,changes,[{path:other}])
 }
 console.log('9.8.9 · decisões locais, lote, reversão, aliases, privacidade e falhas de armazenamento OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

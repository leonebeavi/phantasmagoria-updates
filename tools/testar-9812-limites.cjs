'use strict'
// Sem acesso à rede, ao armazenamento ou às credenciais.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
function part(a,b){
 const i=code.indexOf(a),j=code.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return code.slice(i,j)
}
let now=1700000000000,response,calls=[],dispatch=0
const context=vm.createContext({
 URL,Date:class extends Date{static now(){return now}},
 setTimeout,clearTimeout,
 requestUrl:async({url})=>{calls.push(url);return response},
 coverPause:new Map(),series:f=>['Série','Minissérie','Anime'].includes(f),
 lookup550:async()=>{dispatch++},lookup988:async()=>{dispatch++}
})
vm.runInContext(part('const inflight552=','function json552(')+
 part('async function lookup987(','function evidence987(')+
 'this.intervals=intervals552;',context)
async function verify(){
 for(const [host,delay] of [['graphql.anilist.co',2100],['www.googleapis.com',1000],['apis.justwatch.com',2100]]){
  assert(context.intervals.get(host)>=delay)
  const req={url:'https://'+host+'/example',throw:false}
  calls=[]
  response={status:200,headers:{}}
  await Promise.all([context.request552(req),context.request552(req)])
  assert.equal(calls.length,1)
  await assert.rejects(context.request552(req,100),/Limite de consulta/)
  assert.equal(calls.length,1)
  now+=5000
  for(const status of [429,503]){
   response={status,headers:status===429?{'Retry-After':'12'}:{'retry-after':new Date(now+12000).toUTCString()}}
   await assert.rejects(context.request552(req))
   const before=calls.length
   now+=11000
   await assert.rejects(context.request552(req),e=>e.retryAt558===now+1000)
   assert.equal(calls.length,before)
   now+=1000
   response={status:200,headers:{}}
   await context.request552(req)
   assert.equal(calls.length,before+1)
   now+=5000
  }
 }
 const tv={format:'Série',tv174:33}
 await context.lookup987({kind:'tv',m:tv},()=>false)
 for(const change of [{tv174:0},{tv174:'abc'},{isbn:'novo'},{format:'Anime'},{format:'Filme'}]){
  await context.lookup987({kind:'tv',m:{...tv,...change}},()=>true)
 }
 await context.lookup987({kind:'metadata',m:tv,source:{property:'tv',value:34}},()=>true)
 assert.equal(dispatch,0)
 await context.lookup987({kind:'tv',m:tv},()=>true)
 assert.equal(dispatch,1)
 console.log('OK · 3 fontes, chamadas simultâneas, limites, 429 e 503, fila interrompida e identificador alterado')
}
verify().catch(e=>{console.error(e);process.exitCode=1})

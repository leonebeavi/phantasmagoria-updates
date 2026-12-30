'use strict'
// node tools/testar-onda3-cache.cjs core/main.js
// Relógio e transporte sintéticos. Nenhuma conexão ou credencial.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const start=code.indexOf('const inflight552='),end=code.indexOf('const coverPause=new Map()',start)
assert(start>=0&&end>start)
let now=Date.UTC(2026,0,1),calls=0,reply
class Clock extends Date{static now(){return now}}
const {get,transport,stats}=Function('requestUrl','Date',`
 const VERSION140='test',coverPause=new Map()
 ${code.slice(start,end)}
 intervals552.clear()
 return {get:fetchCoverURL,transport:request552,stats:()=>[publicJSON983.size,publicBytes983]}
`)(async()=>{calls++;return reply},Clock)
const ok=(body,headers={})=>({status:200,headers,text:JSON.stringify(body)})
const search=q=>'https://pt.wikipedia.org/w/rest.php/v1/search/page?q='+q
const rows={pages:[{title:'Exemplo'}]}
async function check(url,result,expected){
 reply=result
 const before=calls
 const first=await get(url,true),second=await get(url,true)
 assert.deepEqual(first,second)
 assert.equal(calls-before,expected,url)
}
async function run(){
 const urls=[
  ['https://www.wikidata.org/w/api.php?action=wbsearchentities&search=teste',{search:[{id:'Q1'}]}],
  ['https://en.wikipedia.org/w/api.php?action=query&titles=Teste',{query:{pages:[{title:'Teste'}]}}],
  ['https://openlibrary.org/search.json?q=teste',{docs:[{title:'Teste'}]}],
  ['https://brasilapi.com.br/api/isbn/v1/9780306406157',{isbn:'9780306406157'}],
  ['https://api.tvmaze.com/shows/42/episodes',[{id:1}]]
 ]
 for(const [url,data] of urls)await check(url,ok(data),1)
 const url=search('copy')
 reply=ok(rows)
 const before=calls
 const [a,b]=await Promise.all([get(url,true),get(url,true)])
 a.pages[0].title='Local'
 assert.deepEqual(b,rows)
 assert.deepEqual(await get(url,true),rows)
 assert.equal(calls-before,1)
 now+=300001
 await check(url,ok(rows),1)
 for(const item of ['private','no-store','no-cache','max-age=0','public, max-age="0"','max-age=invalid']){
  await check(search(encodeURIComponent(item)),ok(rows,{'Cache-Control':item}),2)
 }
 await check(search('stale'),ok(rows,{age:'20','cache-control':'max-age=10'}),2)
 await check(search('expires'),ok(rows,{expires:new Date(now-5000).toUTCString()}),2)
 await check(search('cookie'),ok(rows,{'Set-Cookie':'sample=1'}),2)
 await check(search('soon'),ok(rows,{'cache-control':'max-age=10',age:'9'}),1)
 now+=1001
 await check(search('soon'),ok(rows),1)
 await check(search('expire'),ok(rows,{Expires:new Date(now+1000).toUTCString(),Date:new Date(now).toUTCString()}),1)
 now+=1001
 await check(search('expire'),ok(rows),1)
 for(const [i,value] of [null,[],{},[{}],{query:{}},{pages:[]},{entities:{Q1:{missing:''}}},{error:{code:'maxlag'}},{errors:['temporário']},{...rows,token:'sample'},{...rows,profile:{email:'sample'}}].entries()){
  await check(search('skip'+i),ok(value),2)
 }
 for(const unsafe of [search('x')+'&key=sample',search('x')+'&token=sample',search('x%40example.test'),'https://example.org/search?q=Test','https://brasilapi.com.br/api/cep/v1/00000000','https://openlibrary.org/account','https://www.wikidata.org/w/api.php?action=query&meta=tokens']){
  await check(unsafe,ok(rows),2)
 }
 await assert.rejects(get('https://sample@example.org/',true),/HTTPS/)
 const outside=calls
 for(let i=0;i<2;i++){
  await get(url,'html')
  await transport({url,method:'POST',body:'query'})
 }
 assert.equal(calls-outside,4)
 for(const status of [429,503]){
  reply={status,headers:{'Retry-After':'3'}}
  await assert.rejects(get(search('fail'+status),true),e=>e.status560===status)
  const after=calls
  await assert.rejects(get(search('expire'),true),e=>e.retryAt558>now)
  assert.equal(calls,after)
  now+=3001
  await check(search('fail'+status),ok(rows),1)
 }
 await check(search('tooLarge'),ok({pages:[{title:'á'.repeat(71000)}]}),2)
 for(let i=0;i<70;i++)await check(search('evict'+i),ok(rows),1)
 assert.equal(stats()[0],64)
 await check(search('evict0'),ok(rows),1)
 for(let i=0;i<26;i++)await check(search('size'+i),ok({pages:[{title:'a'.repeat(100000)}]}),1)
 assert(stats()[1]<=2097152&&stats()[0]<26)
 console.log('Onda 3 · Reuso público, isolamento, validade HTTP, pausas, privacidade e limites de memória OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

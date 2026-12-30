'use strict'
// Somente registros sintéticos e transporte em memória. Não usa segredos ou rede.
const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync(process.argv[2]||require('node:path').join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class {},Modal:class {},MarkdownRenderChild:class {},Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const {tmdb983,privateRequest983,gates983}=require('node:vm').runInNewContext(code+'\n;({tmdb983,privateRequest983,gates983})',
 {module:{exports:{}},require(n){assert.equal(n,'obsidian');return obs},URL,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout})
const token='acesso-sintetico',auth={token},title='O farol violeta',country='BR'
const base={id:35,title,original_title:'Purple lighthouse',original_language:'en',origin_country:['NZ'],release_date:'2022-02-02'}
const query={title,format:'Filme',privateNote:'nunca enviar',creator:'Ana Luz'}
const release=(type,release_date)=>({type,release_date})
const br={iso_3166_1:country,release_dates:[release(4,'2022-10-05'),release(1,'2023-03-07'),release(2,'2023-02-29'),release(3,'2023-04-05T00:00:00Z'),release(2,'2023-04-01')]}
const detail={...base,credits:{crew:[{job:'Director',name:'Ana Luz'},{job:'Producer',name:'Bia Sol'}]},release_dates:{results:[{...br,iso_3166_1:'US',release_dates:[release(3,'2022-02-02')]},br]}}
const calls=[]
const run=(q=query,short=base,long=detail)=>tmdb983(q,auth,async opt=>{
 calls.push(opt.url)
 assert.equal(opt.headers.Authorization,'Bearer '+token)
 assert.equal(opt.method,'GET')
 assert.match(opt.url,/^https:\/\/api\.themoviedb\.org\/3\//)
 assert.doesNotMatch(opt.url,/sintetico|nunca|Ana|Luz|privateNote|password|creator/i)
 return opt.url.includes('/search/')?{results:[short]}:long
})
async function main(){
 const result=await run()
 assert.equal(result.length,1)
 assert.equal(calls.length,2)
 // Um único pedido de detalhes por ID. Identidades distintas não são fundidas.
 const requests=[]
 const batch=rows=>tmdb983(query,auth,async opt=>{
  if(opt.url.includes('/search/'))return {results:rows,total_pages:1}
  const id=Number(new URL(opt.url).pathname.split('/').pop())
  requests.push(id)
  return {...detail,id}
 })
 assert.equal((await batch([base,{...base},base,base])).length,1)
 assert.deepEqual(requests,[base.id])
 requests.length=0
 assert.equal((await batch([base,{...base,id:47},base])).length,2)
 assert.deepEqual(requests,[base.id,47])
 requests.length=0
 assert.equal((await batch([base,{...base,original_language:'ja'}])).length,0)
 assert.equal((await batch([base,{...base,original_title:'Outro'}])).length,0)
 assert.equal((await batch([base,{...base,id:46},{...base,id:47},{...base,id:48}])).length,0)
 assert.equal(requests.length,0)
 assert.equal(result[0].meta.release,'2023-04-01')
 assert.equal(result[0].meta.author,'Ana Luz')
 assert.equal(result[0].meta.language,undefined)
 assert.equal(result[0].url,undefined)
 assert.ok(!JSON.stringify(result).includes(token))
 assert.equal((await run(query,base,{...detail,release_dates:{results:[{...br,iso_3166_1:'PT'}]}}))[0].meta.release,undefined)
 for(const edit of [{id:36},{adult:true},{original_title:'Outra obra'},{original_language:'es'},{origin_country:[]},{credits:{crew:[]}}]){
  assert.equal((await run(query,base,{...detail,...edit})).length,0)
 }
 const q={title:'Neve azul',format:'Série'}
 const series={id:76,name:q.title,original_name:'Blue snow',original_language:'en',origin_country:['CA'],type:'Scripted',first_air_date:'2023-05-01',created_by:[{name:'Carol Gelo'}]}
 const [tv]=await run(q,series,series)
 assert.equal(tv.meta.author,'Carol Gelo')
 assert.equal(tv.meta.release,undefined)
 assert.equal((await run(q,series,{...series,origin_country:['BR']}))[0].meta.release,'2023-05-01')
 assert.equal((await run(q,series,{...series,type:'Miniseries'})).length,0)
 const before=calls.length
 for(const edit of [{title:'Neve azul S02E01'},{title:'Neve azul 2ª temporada'},{format:'Jogo'},{title:'https://example.invalid'}]){
  assert.equal((await run({...q,...edit},series,series)).length,0)
 }
 assert.equal(calls.length,before)
 assert.equal((await tmdb983(query,{},()=>assert.fail())).length,0)
 const url=calls[0],send=async()=>({status:200,json:{ok:true}})
 await assert.rejects(privateRequest983({url:'https://example.invalid'},()=>true,send))
 await assert.rejects(privateRequest983({url},()=>false,send))
 assert.equal((await privateRequest983({url},()=>true,send)).ok,true)
 gates983.clear()
 await assert.rejects(privateRequest983({url},()=>true,async()=>{throw Error(token)}),e=>!String(e).includes(token))
 gates983.clear()
 await assert.rejects(privateRequest983({url},()=>true,async()=>({status:429,headers:{'Retry-After':'55'}})))
 await assert.rejects(privateRequest983({url},()=>true,send))
 assert.ok(gates983.get('api.themoviedb.org').after>Date.now()+50000)
 console.log('TMDB · cinema BR, formatos, criadores, temporada, privacidade e limites OK')
}
main().catch(e=>{console.error(e.message,e.stack?.split('\n').find(x=>x.includes('testar-onda3-tmdb')));process.exitCode=1})

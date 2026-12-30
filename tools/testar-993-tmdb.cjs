'use strict'
// Consultas sintéticas do catálogo e da capa, sem tráfego externo.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const token='teste-tmdb-993',title='Céu & Mar',calls=[]
const film={id:17,title,original_title:'Sky and Sea',poster_path:'/synthetic_17.jpg',release_date:'2025-06-03'}
const payload=[
 film,{...film},{...film,id:18,adult:true},{...film,id:19,media_type:'tv'},
 {...film,id:20,poster_path:'//outro.host/f.jpg',release_date:'2025-02-31'},
 {...film,id:21,title:'',original_title:undefined},{...film,id:-3},{...film,id:22,poster_path:'/../a.jpg'}
]
let respond=()=>({status:200,json:{results:payload}})
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},
 parseYaml:JSON.parse,stringifyYaml:JSON.stringify,requestUrl:async opts=>{
  calls.push(opts)
  return respond()
 }}
const api=Function('require','module',source+
 '\nreturn {catalog,coverPlan,coverNames,search150,gate:gates983,setApp(value){catalogApp993=value},isolate(){const original=catalog;catalog=(key,...args)=>key==="tmdbBR"?original(key,...args):Promise.resolve([])}}')(
 name=>{assert.equal(name,'obsidian');return obs},{exports:{}})
let saved
const app={secretStorage:{
 getSecret(k){assert.equal(k,'phantasmagoria-tmdb-api');return saved},
 setSecret(){assert.fail('A consulta tentou alterar a credencial.')}
}}
const read=()=>api.catalog('tmdbBR',title)
async function run(){
 assert.doesNotMatch(source,/apis\.justwatch\.com|images\.justwatch\.com/i)
 assert.equal(api.coverNames.tmdbBR,'TMDB')
 assert.equal(api.coverPlan('Filme',title)[0],'tmdbBR')
 assert(!api.coverPlan('Série',title).includes('tmdbBR'))
 assert.deepEqual(await read(),[])
 api.setApp(app)
 assert.deepEqual(await read(),[])
 assert.equal(calls.length,0)
 saved=JSON.stringify({v:1,source:'TMDB',token})
 assert.deepEqual(await api.catalog('tmdbBR','https://example.org/privado'),[])
 assert.equal(calls.length,0)
 const [hits,legacy]=await Promise.all([read(),api.catalog('jwBR',title)])
 assert.equal(calls.length,1)
 assert.deepEqual(legacy,hits)
 assert.equal(hits.length,3)
 assert.deepEqual(hits[0].names,[title,'Sky and Sea'])
 assert.equal(hits[0].source,'TMDB')
 assert.equal(hits[0].meta.release,'2025')
 assert.equal(hits[0].url,'https://image.tmdb.org/t/p/w500/synthetic_17.jpg')
 assert.equal(hits[1].meta.release,'')
 assert.equal(hits[1].url,undefined)
 assert.equal(hits[2].url,undefined)
 assert(!JSON.stringify(hits).includes(token))
 const req=calls[0],url=new URL(req.url)
 assert.equal(req.method,'GET')
 assert.equal(url.origin+url.pathname,'https://api.themoviedb.org/3/search/movie')
 assert.deepEqual(Object.fromEntries(url.searchParams),{language:'pt-BR',region:'BR',include_adult:'false',query:title})
 assert.equal(req.headers.Authorization,'Bearer '+token)
 assert.equal(req.body,undefined)
 api.gate.clear()
 respond=()=>{saved=undefined;return {status:200,json:{results:[film]}}}
 await assert.rejects(read())
 assert.deepEqual(await read(),[])
 assert.equal(calls.length,2)
 saved=JSON.stringify({v:1,source:'TMDB',token})
 api.gate.clear()
 respond=()=>({status:429,headers:{'retry-after':'20'}})
 await assert.rejects(read())
 await assert.rejects(read())
 assert.equal(calls.length,3)
 api.gate.clear()
 api.isolate()
 respond=()=>({status:200,json:{results:[film]}})
 const find=(interactive,registration,manual)=>api.search150({title,format:'Filme'},false,()=>true,false,interactive,null,{},registration,manual)
 api.gate.clear()
 const automatic=await find(false,true)
 assert.equal(automatic.length,1,'Cadastro em lote deve consultar o formato identificado')
 assert.equal(automatic[0].source,'TMDB')
 await find(true,false,false)
 assert.equal(calls.length,4,'Quando desativada, a busca externa não consulta a fonte')
 for(const registration of [true,false]){
  api.gate.clear()
  const hits=await find(true,registration)
  assert.equal(hits.length,1)
  assert.equal(hits[0].source,'TMDB')
  assert.equal(hits[0].url,'https://image.tmdb.org/t/p/w500/synthetic_17.jpg')
  assert.equal(hits[0].title,title)
 }
 assert.equal(calls.length,6)
 console.log('OK · TMDB, idioma e região, capa, privacidade, deduplicação, troca de acesso e limite')
}
run().catch(e=>{console.error(e);process.exitCode=1})

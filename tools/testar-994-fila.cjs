'use strict'
// Consultas automáticas de catálogo em memória, sem rede nem credenciais externas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const host={exports:{}}
Function('require','module',fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace('return {Sync800,GitHub800','return {candidate988,lookup988,metadataResult988,proposals988,writeAccess986,setup994(app,request){catalogApp993=app;nativeRows994=request},Sync800,GitHub800'))(require,host)
const {api}=host.exports.harness(),app={}
const base={type:'work',title:'Neblina Inventada',release:'2020',creator:'Sora Autoria',comment:'anotação privada'}
const film={...base,format:'Filme'}
const game={...base,format:'Jogo',platform:'PC'}
const anime={...base,format:'Anime'}
let rows=[],calls=[]
api.setup994(app,async(_app,q)=>{assert.equal(_app,app);assert(!JSON.stringify(q).includes(base.comment));calls.push(q);return rows})
async function check(m,source,key,value,extra){
 const job=api.candidate988(m)
 assert.ok(job,'Falta uma consulta de '+source)
 const row={source,meta:{title:m.title,author:m.creator,release:m.release,...extra.meta},...extra.props}
 rows=[row]
 const found=await api.lookup988(job,()=>true)
 const entry=api.metadataResult988(job,found,Date.now())
 assert.deepEqual(entry.fields,{[key]:value})
 assert.equal(entry.source,source)
 const plans=e=>api.proposals988(api.writeDoc({...m},''),m,{jobs:{[job.id]:e}})
 assert.equal(plans(entry).length,1)
 assert.deepEqual(plans({...entry,source:'outra'}),[])
 assert.deepEqual(plans({...entry,fields:{durationMinutes:180,publisher:'Outro'}}),[])
 rows=[row,row]
 assert.deepEqual(await api.lookup988(job,()=>true),{fields:{}})
 rows=[{...row,meta:{...row.meta,author:'Outra pessoa'}}]
 assert.deepEqual(await api.lookup988(job,()=>true),{fields:{}})
 const n=calls.length
 assert.deepEqual(await api.lookup988(job,()=>false),{fields:{}})
 assert.equal(calls.length,n)
}
async function test(){
 assert(!api.candidate988(film))
 assert(!api.candidate988(game))
 await api.writeAccess986(app,'TMDB',{token:'tmdb_teste_994'},undefined)
 await api.writeAccess986(app,'IGDB',{token:'igdb_teste_994',clientId:'client_teste'},undefined)
 for(const change of [{release:''},{creator:''},{title:'https://local.test/privado'},{private:true},{title:'[[Privado]]'},{title:'a@b.net'}]){
  assert(!api.candidate988({...film,...change}))
 }
 assert.equal(api.candidate988({...film,imdb22:'tt1234567'}).source.property,'P345')
 assert.equal(api.candidate988({...anime,mal174:131}).source.property,'P4086')
 assert(!api.candidate988({...game,platform:'PS5'}))
 await check(film,'TMDB','language','ko',{props:{primary993:'ko'}})
 await check({...film,format:'Série'},'TMDB','language','ko',{props:{primary993:'ko'}})
 await check(game,'IGDB','steamAppId','12345',{meta:{steamAppId:'12345'}})
 await check(anime,'AniList','mal174',235,{props:{mal994:235}})
 console.log('Fila · TMDB, AniList e IGDB, autorização, isolamento de campos e identidade confirmados.')
}
test().catch(e=>{console.error(e);process.exitCode=1})

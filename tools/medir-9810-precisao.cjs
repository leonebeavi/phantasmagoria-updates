'use strict'
// Referências públicas congeladas. Sem vault, credenciais, APIs ou acesso à rede.
// Execute com node tools/medir-9810-precisao.cjs core/main.js
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const a=require('./amostra-9810.json')
const setup=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const {program,icons}=Function('require','__dirname',setup.slice(0,setup.indexOf(';(async()=>'))+'\nreturn {program,icons}')(require,__dirname)
for(const [key,id] of [['books','isbn'],['tv','id'],['steam','expected']]){
 assert.equal(new Set(a[key].map(r=>r[id])).size,a[key].length)
 assert(a[key].every(r=>r.reference.startsWith('https://')&&r.reference!==(r.url||r.source)))
}
const probe=String.raw`
window.measure9810=async ({books,tv,steam})=>{
 const out={}
 async function measure(m,expected,group,show){
  const job=candidate988(m),at=Date.now()
  fetchCoverURL=async url=>{
   if(show&&url==='https://api.tvmaze.com/shows/'+show.id)return {name:show.title,id:show.id,language:show.language}
   throw Error('Consulta externa inesperada')
  }
  const entry=job&&metadataResult988(job,job.source.property==='local'?null:await lookup988(job,()=>true),at)
  const plans=job?proposals988(writeDoc(m,''),m,{jobs:{[job.id]:entry}}):[]
  for(const [field,ref] of Object.entries(expected)){
   const row=out[group+'/'+field]??={total:0,proposed:0,exact:0,ambiguous:0,mismatch:0,eligible:0,errors:0}
   row.total++
   const p=plans.find(x=>x.key===field)
   if(!p)continue
   row.proposed++
   // A marca do selo editorial Kodansha Comics aparece como Kodansha no núcleo.
   const actual=p.meta988.value
   const ok=actual===ref||field==='publisher'&&ref==='Kodansha Comics'&&actual==='Kodansha'
   if(ref===null)row.ambiguous++
   else if(ok)row.exact++
   else row.mismatch++
   if(p.meta988.verified9810){
    row.eligible++
    if(!ok)row.errors++
   }
  }
 }
 for(const b of books){
  const {title,volume,author,format,isbn,publisher,language,total,conflict,release}=b
  const m={type:'work',format,title:volume?title+' Vol. '+volume:title,creator:author,isbn,...(volume?{volume}:{})}
  await measure(m,{publisher,language,total:conflict?null:total,...(release?{release}:{})},'ISBN')
 }
 for(const r of tv)await measure({type:'work',format:'Série',title:r.title,tv174:r.id},{language:r.expected},'TVmaze',r)
 for(const r of steam)await measure({type:'work',title:r.title,format:'Jogo',platform:'Steam',shopLinks639:[r.url]},{steamAppId:String(r.expected)},'Steam')
 return out
}
`
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage()
  await p.route('**/*',r=>r.abort())
  const source=program.replace('Object.assign(window.fixture,{inspect:',probe+'\nObject.assign(window.fixture,{inspect:')
  await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,false),{source,icons})
  const result=await p.evaluate(a=>window.measure9810(a),a)
  console.table(result)
  // Falha também se uma regressão fizer o avaliador deixar de sugerir campos.
  const freeze={'ISBN/publisher':[28,28,28],'ISBN/language':[28,28,28],'ISBN/total':[28,27,27],
   'ISBN/release':[14,14,0],'TVmaze/language':[12,10,0],'Steam/steamAppId':[12,12,6]}
  for(const [k,counts] of Object.entries(freeze)){
   const r=result[k]
   assert.deepEqual([r.proposed,r.exact,r.eligible],counts,k)
  }
  for(const row of Object.values(result)){
   assert.equal(row.errors,0)
   assert.equal(row.proposed,row.exact+row.ambiguous+row.mismatch)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

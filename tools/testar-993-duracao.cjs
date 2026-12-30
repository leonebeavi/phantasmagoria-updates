'use strict'
// node tools/testar-993-duracao.cjs core/main.js
// Entidades e armazenamento simulados. Nenhum arquivo do cofre é lido ou gravado.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {inject993(fn){items22=fn},candidate988,lookup988,metadataResult988,proposals988,cachedDuration993,durationField30,durationDiagnostic440,saveDuration993,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const qid='Q5566',title='Amostra de Minutos'
const claim=value=>({rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}})
const time=(n,extra={})=>claim({unit:'https://www.wikidata.org/entity/Q7727',amount:'+'+n,...extra})
const base=Object.freeze({type:'work',title,format:'Filme',wdId22:qid,originalRelease:'2020'})
const stamp=claim({time:'+2020-05-01T00:00:00Z',precision:11})
async function test(m,types,values,expected){
 const before=JSON.stringify(m)
 const job=api.candidate988(m)
 assert.equal(job.source.property,'qid')
 api.inject993(async ids=>{
  assert.deepEqual(ids,[qid])
  return {[qid]:{id:qid,type:'item',labels:{pt:{value:title}},claims:{
   P31:types.map(id=>claim({id})),P577:[stamp],P2047:values
  }}}
 })
 const result=await api.lookup988(job,()=>true)
 const entry=api.metadataResult988(job,result,Date.now())
 assert.equal(entry.fields?.durationMinutes,expected)
 assert.equal(entry.state,'checked')
 const q={version:1,enabled:true,jobs:{[job.id]:entry}}
 const app={loadLocalStorage:k=>{assert.equal(k,'phantasmagoria.queue.987');return JSON.stringify(q)}}
 assert.deepEqual(api.proposals988(api.writeDoc({...m},''),m,q),[])
 assert.equal(api.cachedDuration993(m,app)?.minutes,expected)
 if(expected){
  assert.deepEqual(api.durationDiagnostic440(m),[])
  let rendered
  api.durationField30({},m,(_,k,s)=>{rendered=[k,s];return {}},'',app)
  assert.equal(rendered[0],'Duração')
  assert.ok(rendered[1])
  const saved={...m}
  api.saveDuration993(saved,'',false,app,m)
  assert.deepEqual(saved,{...m,durationMinutes:expected,durationSource30:'https://www.wikidata.org/wiki/'+qid})
 }
 assert.equal(JSON.stringify(m),before)
 return {app,entry}
}
;(async()=>{
 const film=['Q11424']
 const {app,entry}=await test(base,film,[
  time(150),time(156),time(145),time(0),time(1500),time(187.5),
  time(175,{lowerBound:'+170'}),time(160,{unit:'1'}),
  {...time(234),rank:'deprecated'},{...time(180),qualifiers:{P518:[{}]}}
 ],156)
 await test(base,film,[time(156),time(150)],156)
 await test({...base,format:'Documentário'},['Q93204'],[time(121)],121)
 await test({...base,format:'Curta'},['Q24862'],[time(16)],16)
 await test({...base,format:'Série'},['Q5398426'],[time(51)],undefined)
 await test({...base,format:'Documentário'},['Q93204','Q5398426'],[time(389)],undefined)
 await test({...base,originalRelease:'2022'},film,[time(127)],undefined)
 await test(base,film,[time(1451),time(45,{unit:'1'})],undefined)
 for(const patch of [{title:'Outra obra'},{wdId22:'Q127'},{durationUnknown:true},{durationEstimated:true},{durationMinutes:77},{format:'Série'}]){
  assert.equal(api.cachedDuration993({...base,...patch},app),undefined)
 }
 const manual={...base}
 api.saveDuration993(manual,'111',true,app,base)
 assert.deepEqual(manual,{...base,durationMinutes:111,durationEstimated:true})
 const normalized={...base,publisher:'',volume:'',total:null,isbn:''}
 api.saveDuration993(normalized,'',false,app,base)
 assert.equal(normalized.durationMinutes,156)
 for(const patch of [{durationUnknown:true},{wdId22:'Q123'},{format:'Série'},{title:'Outra obra'}]){
  const changed={...base,...patch}
  api.saveDuration993(changed,'',false,app,base)
  assert.equal(changed.durationMinutes,undefined)
 }
 const blank={...base}
 api.saveDuration993(blank,'',false,app,manual)
 assert.deepEqual(blank,base)
 for(const patch of [{source:'Q777'},{due:Date.now()-1},{fields:{durationMinutes:0}},{state:'retry'}]){
  const prior={...entry}
  Object.assign(entry,patch)
  assert.equal(api.cachedDuration993(base,app),undefined)
  Object.assign(entry,prior)
 }
 console.log('Duração automática · identidade, maior valor válido, limites, séries, cache e salvamento')
})().catch(e=>{console.error(e);process.exitCode=1})

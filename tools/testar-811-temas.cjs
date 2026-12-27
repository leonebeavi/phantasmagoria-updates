'use strict'
// node tools/testar-811-temas.cjs main.js
// Coleções fictícias. O teste não acessa a rede nem o vault em uso.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',src.replace('return {Sync800,GitHub800','return {themeDivergence463,applyThemes330,indexThemeRow811,diagnoseThemes811,commit260,undo260,Sync800,GitHub800'))(require,host)
const {api,server,vault}=host.exports.harness()
const a=vault(),series='Coleções/Exemplo.md',p='Obras/Primeiro.md',q='Obras/Segundo.md'
const shared=['tema/acao','tema/aventura','tema/sci-fi']
const group={type:'collection',title:'Exemplo',format:'Mangá',tags:shared,semanticMode:'shared',semanticIds:['t1']}
const work=n=>({type:'work',title:'Exemplo Vol. '+n,volume:String(n),format:'Mangá',collection:series,tags:['nota/local',...shared,'tema/curto']})
const put=(key,m)=>a.put(key,'---\n'+JSON.stringify(m)+'\n---\n\n# '+m.title+'\n\nNotas particulares.\n')
const first=work(1),second=work(2)
const run=async()=>{
 const rows=[],reports=[]
 for(const f of a.v.getMarkdownFiles()){
  const raw=await a.v.read(f)
  api.indexThemeRow811(rows,f,{m:api.splitDoc(raw).m,raw})
 }
 await api.diagnoseThemes811(a.v,rows,(f,message,x,y,plan)=>reports.push({f,message,plan}),()=>true)
 return reports
}
async function test(){
 const f=put(series,group),fp=put(p,first),fq=put(q,second)
 const stale=api.applyThemes330([{f,m:{...group}},{f:fp,m:{...first,tags:['tema/drama']}},{f:fq,m:{...second}}])
 assert(api.themeDivergence463(stale[0].m,stale.slice(1)))
 const pristine=new Map(a.files)
 assert.deepEqual(await run(),[])
 assert.deepEqual(a.files,pristine)
 put(q,{...second,tags:['tema/longo','tema/sci-fi','tema/aventura','#tema/acao','nota/local']})
 assert.deepEqual(await run(),[])
 put(p,{...first,tags:['nota/local','tema/drama','tema/curto'],semanticIds:['t2']})
 const dirty=new Map(a.files)
 const reports=await run()
 assert.equal(reports.length,1)
 const {plan,message}=reports[0]
 assert.equal(message,'Temas divergentes da coleção')
 assert(plan.theme500)
 assert.deepEqual(plan.volumes.map(c=>c.path),[p])
 assert.deepEqual(a.files,dirty)
 assert.equal(await api.commit260(a.core,[{path:f.path,before:plan.before,after:plan.after},...plan.volumes]),2)
 assert.deepEqual(await run(),[])
 assert.deepEqual(a.read(p).m.tags,['nota/local','tema/curto',...shared])
 assert.deepEqual(a.read(p).m.semanticIds,['t2'])
 assert(a.read(p).body.includes('Notas particulares.'))
 assert.equal(a.files.get(q),dirty.get(q))
 assert.deepEqual(a.read(series).m.semanticIds,['t1'])
 assert.equal(await api.undo260(a.core),2)
 assert.deepEqual(a.files,dirty)
 for(const tags of [[],[...shared,'tema/acao'],['tema/acao','tema/aventura','tema/aventura'],[...shared,'tema/desconhecido']]){
  put(p,{...first,tags})
  assert.equal((await run()).length,1)
 }
 put(p,{...first,tags:['tema/terror'],additionalCollections22:[{path:'Coleções/Outro.md',volume:'1'}]})
 assert.equal((await run())[0].plan,undefined)
 put(series,{...group,themeMode:'individual'})
 assert.deepEqual(await run(),[])
 put(series,{type:'collection',titulo:'Exemplo',midia:'Mangá',tags:shared})
 put(p,{...first,tags:['tema/terror']})
 const legacy=(await run())[0].plan
 assert(legacy.theme500)
 assert.deepEqual(api.splitDoc(legacy.after).m,{type:'collection',titulo:'Exemplo',midia:'Mangá',tags:shared,themeMode:'shared'})
 put(series,{...group,tags:[]})
 assert.equal((await run())[0].message,'Sem temas')
 assert.equal(server.calls.length,0)
 console.log('8.1.1 · Temas no Markdown, cache defasado, herança, ordem, divergências, prévia, preservação e desfazer OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})

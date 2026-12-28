'use strict'
// Dados sintéticos. Testa a regra compartilhada pela interface, importação e GitHub Sync.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {token}=require('./testar-800-transporte.cjs')
const code=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',code.replace('return {Sync800,','return {plan260,personalTarget280,validHistoryTime835,historyTime835,historyTimePlan835,normalizeEventTimes835,ratingLines450,ratingBlock450,validarConsumo261,validatePersonal280,formField,Sync800,'))(require,host)
async function main(){
 const {api,vault,server}=host.exports.harness(),{history,block,writeDoc,splitDoc}=api
 const day='2024-08-05',md={type:'work',title:'Exemplo',format:'Livro',owner:'me',rating:4,status:'Concluído',finished:day}
 const blank=block(day,'Concluído','',{id:'c1',time:''})
 assert.equal(history(blank)[0].data.time,'18:00')
 assert.equal(history(api.ratingBlock450(day,'',null,4),true)[0].data.time,'18:01')
 assert.throws(()=>block(day,'Concluído','',{time:'25:00'}),/Horário/)
 assert.equal(history(block(day,'Concluído','',{time:'10:30'}))[0].data.time,'10:30')
 const timed=block(day,'Concluído','',{id:'c2',time:'20:10'})
 const [rating]=api.ratingLines450(null,md,Date.now(),timed)
 assert.deepEqual(history(rating,true).map(e=>[e.date,e.data.time]),[[day,'20:11']])
 const [isolated]=api.ratingLines450(null,md,Date.now())
 assert.notEqual(history(isolated,true)[0].date,day)
 const legacy='## Histórico\n\n### '+day+' · Concluído\n<!-- ph6 {"id":"c1","v":1} -->\n\nTexto mantido.\n\n### '+day+' · Avaliação\n<!-- ph6 {"id":"r1","v":1,"kind":"rating","rating":4,"time":""} -->\n'
 const raw=writeDoc(md,legacy),plan=api.historyTimePlan835(raw)
 assert.equal(plan.time835,true)
 assert.deepEqual(history(splitDoc(plan.after).body,true).map(e=>[e.data.id,e.data.time,e.text]),[['c1','18:00','Texto mantido.'],['r1','18:01','']])
 assert.equal(api.historyTimePlan835(plan.after).after,plan.after)
 const existing={c:{day,status:'Concluído',time:'23:59'},r:{day,status:'Avaliação',kind:'rating',rating:4}}
 assert.equal(api.normalizeEventTimes835(existing).r.time,'23:59')
 assert.equal(api.normalizeEventTimes835(existing,{r:{...existing.r,time:'21:21'}}).r.time,'21:21')
 const p={format:'Livro',total:100,status:'completed',finished:day,records:[{date:day,status:'completed'}]}
 api.validarConsumo261(p,msg=>{throw Error(msg)})
 assert.equal(p.records[0].time,'18:00')
 const personal={schema:'phantasmagoria/1',personal:[{target:{kind:'work',title:'Exemplo',format:'Livro',owner:'me'},set:{history:{mode:'replace',records:[{date:day,status:'completed'}]}}}]}
 api.validatePersonal280(personal)
 assert.equal(personal.personal[0].set.history.records[0].time,'18:00')
 const el={createEl:()=>el};const input=api.formField(el,'Hora','18:00',null,'time')
 assert.equal(input.required,true);assert.equal(input.value,'18:00')
 // Legacy local file, no metadata loss; both sides receive canonical hours.
 const a=vault(),work='Obras/Exemplo.md'
 a.put(work,raw);a.core.settings.syncIds800={[work]:'w-test'}
 const x=await a.start();await x.setToken(token);await x.run()
 const read=()=>history(a.read(work).body,true)
 assert.deepEqual(read().map(e=>[e.data.id,e.data.time]),[['c1','18:00'],['r1','18:01']])
 const gh=new api.GitHub800(token,server.request),old=await gh.read()
 const bad=JSON.parse(JSON.stringify(old.rows));delete bad.history_me.c1.time
 await assert.rejects(gh.write(old,bad),/Horário/)
 // External legacy revisions can still be read; normalized without losing a known local hour.
 const pth=Object.keys(server.paths()).find(p=>p.startsWith('sync/history_me/')&&server.blob(p).rows.some(r=>r[0]==='c1'))
 server.external(pth,j=>{j.rows.find(r=>r[0]==='c1')[j.columns.indexOf('time')]=null;return j})
 await x.run()
 assert.equal(read().find(e=>e.data.id==='c1').data.time,'18:00')
 const importVault=vault()
 const importWork='Obras/Importado.md',importCard={type:'work',title:'Importado',format:'Livro',owner:'me',total:100,status:'Pendente'}
 importVault.put(importWork,writeDoc(importCard,'## Histórico'))
 importVault.v.getFiles=importVault.v.getMarkdownFiles;importVault.v.cachedRead=importVault.v.read
 importVault.core.app.metadataCache={getFirstLinkpathDest:p=>importVault.v.getAbstractFileByPath(p),getFileCache:f=>({frontmatter:importVault.read(f.path).m})}
 const pack={schema:'phantasmagoria/1',personal:[{target:{kind:'work',title:'Importado',format:'Livro',owner:'me'},set:{rating:4,history:{mode:'replace',records:[{date:day,status:'completed'}]}}}]}
 const imported=await api.plan260(importVault.core,JSON.stringify(pack))
 assert.equal(imported.changes.length,1)
 assert.deepEqual(history(splitDoc(imported.changes[0].after).body,true).map(e=>[e.date,e.status,e.data.time]),[[day,'Concluído','18:00'],[day,'Avaliação','18:01']])
 const updated=await gh.read()
 assert.equal(updated.rows.history_me.c1.time,'18:00')
 assert.equal(updated.rows.history_me.r1.time,'18:01')
 console.log('8.3.5 · Horários obrigatórios · interface básica, pacotes legados, avaliações, diagnóstico, Sync e transporte OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})

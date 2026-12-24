'use strict'
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const parseYaml=s=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(line=>{const i=line.indexOf(':');return [line.slice(0,i),JSON.parse(line.slice(i+1).trim())]}))
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.js','utf8'),ctx)
vm.runInContext(`(async()=>{
 const today='2026-12-23',opts={today},work=(i,m={})=>({f:{path:i+'.md',basename:i},m:{type:'work',title:i,format:'Mangá',creator:'Author',rating:4,status:states[1],tags:[tag30('Terror')],date:'2026-01-01',...m}})
 const rows=[work('confirmed'),work('former estimate',{estimatedDate:true}),work('unknown',{date:''}),work('series-known',{collection:'serial.md',volume:1}),work('series-missing',{collection:'serial.md',volume:2,date:''}),work('partner',{partner240:true,estimatedDate:true})]
 const groups=[{f:{path:'serial.md',basename:'Serial'},m:{type:'collection',format:'Mangá',title:'Serial',collectionMode:'serial'}}]
 const before=JSON.stringify(rows),d=predictorData400(rows,groups,opts)
 assert.deepEqual(JSON.parse(JSON.stringify(diagnostic400(d,'me'))),{samples:4,rated:5,confirmedDates:2,partialDates:1,undated:1,missingThemes:0,missingAuthors:0})
 assert.equal(diagnostic400(d,'partner').confirmedDates,1)
 const front='---\\ntype: "work"\\ntitle: "Synthetic"\\ndate: "2020-02-03"\\nestimatedDate: true\\ndurationEstimated: true\\ndurationMinutes: 100\\n---\\n\\n# Synthetic\\n\\n## Histórico\\n\\n'
 const event='### 2020-02-03 · Concluído\\n<!-- ph6 {"id":"test","estimated":true,"time":"18:00","n":1,"v":1} -->\\n\\nTexto.\\n'
 const raw=front+event,out=clearDateFlags442(raw)
 assert.equal(out,raw.replace('estimatedDate: true\\n','').replace('"estimated":true,',''))
 assert.equal(clearDateFlags442(out),out,'idempotence')
 assert.equal(history(splitDoc(out).body)[0].date,'2020-02-03');assert.equal(splitDoc(out).m.durationEstimated,true)
 assert(!block('2020-02-03','Concluído','',{estimated:true}).includes('"estimated"'))
 const base={title:'Synthetic',format:'Filme',status:'completed',release:'2016-03-01',consumedYear:2016}
 const noDate=timeline262(base,today);assert.equal(noDate.length,0);assert.equal(noDate.undated442.year,2016)
 const exact=timeline262({...base,finished:'2016-04-08'},today);assert.equal(exact.length,1);assert.equal(exact[0].date,'2016-04-08')
 assert.throws(()=>timeline262({...base,consumedYear:2015},today))
 const seriesWork={title:'Synthetic series',format:'Anime',status:'completed',seasons:[{number:1,total:2,releaseStatus:'released',episodes:[{number:1,release:'2019-02-01'},{number:2,release:'2019-02-08'}]}]}
 const s=timeline262({...seriesWork,finished:'2020-01-03'},today);assert.equal(s.length,1);assert.equal(s[0].n,2);assert.equal(s[0].date,'2020-01-03')
 const r={f:{path:'Obras/synthetic.md'},m:{type:'work',title:'Synthetic',format:'Filme',status:states[2]},before:null,changed:[]}
 detalheConsumo261({settings:{}},r,{...base,rating:4},[],noDate)
 assert.equal(r.m.status,states[1]);assert.equal(r.m.date,'');assert.equal(r.m.consumedYear,2016);assert.equal(r.m.rating,4);assert.equal(r.history261,'## Histórico')
 assert.equal(JSON.stringify(rows),before,'no personal metadata mutation in engine')
 const extra=Array.from({length:8},(_,i)=>work('dated'+i,{date:'2026-02-0'+(i+1)})),all=[...rows,...extra]
 assert.equal((await crossvalidate400(all,groups,opts,'me')).items.length,12)
 assert.equal((await backtest400(all,groups,opts,'me')).items.length,5,'only fully dated samples')
 console.log('PASS 4.4.2: remove only date flags, idempotence, no generated dates, preserve year/rating/progress, duration estimate retained, independent sample validation')
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1})

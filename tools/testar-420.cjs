'use strict'
// Synthetic observations only: no real catalog or personal data.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.js','utf8'),ctx)
vm.runInContext(`(async()=>{
 const today='2027-01-01',opts={today},work=(name,themes,rating,extra={})=>({f:{path:'SYNTHETIC/'+name+'.md',basename:name},m:{type:'work',title:name,creator:'SYNTHETIC_AUTHOR',format:'Livro',tags:themes.map(tag30),status:rating?states[1]:states[2],...(rating?{rating,finished:'2026-12-01'}:{}),...extra}})
 const terror=Array.from({length:30},(_,i)=>work('T'+i,['Terror'],i<3?2:5))
 const fantasy=Array.from({length:10},(_,i)=>work('F'+i,['Fantasia'],i<3?2:5))
 const wish=Array.from({length:50},(_,i)=>work('W'+i,['Terror'],null,{wishlist:true}))
 const partner=Array.from({length:10},(_,i)=>work('P'+i,['Terror'],1,{partner240:true}))
 const group={f:{path:'SYNTHETIC/Saga',basename:'Saga'},m:{type:'collection',format:'Mangá',collectionMode:'serial',title:'Saga Sintética'}}
 const vols=Array.from({length:14},(_,i)=>work('V'+i,['Drama'],5,{format:'Mangá',collection:group.f.path,volume:i+1}))
 const works=[...terror,...fantasy,...wish,...partner,...vols],groups=[group]
 const data=predictorData400(works,groups,opts),samples=data.samples.me
 assert.equal(samples.length,41);assert.equal(data.samples.partner.length,10)
 const t=evidence420(samples,r=>r.themes.includes('Terror')),f=evidence420(samples,r=>r.themes.includes('Fantasia')),series=evidence420(samples,r=>r.themes.includes('Drama'))
 assert.equal(t.n,30);assert.equal(t.low,.10);assert.equal(t.high,.90)
 assert.equal(f.n,10);assert.equal(f.low,.30);assert.equal(f.high,.70)
 assert.equal(series.n,1);assert.equal(series.components,14);assert.equal(series.mass,1);assert.equal(series.mean,5)
 const split=[{rows:[{rating:2,themes:['Terror']},{rating:4,themes:['Fantasia']},{rating:5,themes:['Fantasia']},{rating:5,themes:['Fantasia']}]}]
 assert.equal(evidence420(split,r=>r.themes.includes('Terror')).mass,.25);assert.equal(evidence420(split,r=>r.themes.includes('Fantasia')).mass,.75)
 assert.equal(evidence420(split).mean,4);assert.equal(evidence420(split).n,1)
 const changed=vols.map((r,i)=>({...r,m:{...r.m,rating:i<7?2:4}}))
 const mixed=predictorData400(changed,groups,opts).samples.me;assert.equal(mixed.length,1);assert.equal(evidence420(mixed).mean,3)
 const independent=predictorData400(vols,[{...group,m:{...group.m,collectionMode:'independent'}}],opts)
 assert.equal(independent.samples.me.length,14)
 const profile=tasteProfile400(works,groups,opts)
 const stats=profile.profile('me');assert.equal(stats.themes.find(r=>r.name==='Terror').evidence.low,.10)
 assert.equal(profile.profile('partner').themes.find(r=>r.name==='Terror').evidence.low,1)
 assert.equal(profile.profile('me','Mangás').themes.find(r=>r.name==='Drama').mediaEvidence.n,1)
 const exp=(kind,label)=>({score:4.2,reason:label,entries:[{kind,label,delta:.25}]})
 const purchase={x:wish[0],rank:4,reason:'Afinidade'}
 assert.equal(purchaseReason420(purchase,exp('theme','Cotidiano')),'Afinidade Temática · Cotidiano')
 assert.equal(purchaseReason420(purchase,exp('pair','Grotesco + Terror')),'Sinergia Temática · Grotesco + Terror')
 assert.equal(purchaseReason420(purchase,exp('author','SYNTHETIC_AUTHOR')),'Autor Bem Avaliado')
 assert.equal(purchaseReason420(purchase,exp('preference','Temas declarados')),'Temas Favoritos')
 assert.equal(purchaseReason420({...purchase,rank:0,reason:'Falta para continuar'},exp('theme','Cotidiano')),'Continuar Coleção')
 assert.equal(purchaseReason420({...purchase,reason:'Primeiro volume da coleção'},exp('theme','Cotidiano')),'Iniciar Coleção · Afinidade Temática · Cotidiano')
 assert.equal(affinityReason420(exp('mediumTheme',JSON.stringify(['Mangás','Cotidiano']))),'Afinidade Temática · Cotidiano em Mangás')
 assert.equal(affinityReason420({score:3.3,reason:'',entries:[{kind:'theme',label:'Cotidiano',delta:-.25}]}),'Sem Afinidade Forte')
 const snapshot=JSON.parse(affinityDiagnosticSnapshot402(data,'me',opts,new Map()).json)
 assert.equal(snapshot.observed.themes.find(r=>r.name==='Terror').low,.10)
 assert.equal(snapshot.observed.overall.n,41)
 assert(!JSON.stringify(snapshot).includes('SYNTHETIC_AUTHOR'));assert(!JSON.stringify(snapshot).includes('SYNTHETIC/'))
 assert.equal(snapshot.engine,'4.1','no change to calibrated predictive engine')
 console.log('PASS 4.2: proportional high/low rates, denominators exclude unrated works, one sequence, varying thematic exposure, profile and media isolation, concise purchase reasons, anonymized diagnostic')
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1})

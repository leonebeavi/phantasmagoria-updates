const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.325.js','utf8')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(src,ctx)
vm.runInContext(`(()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const day='2026-12-23',tomorrow='2026-12-24',prefs={media:[],themes:[],deferred:[]}
 const w=(name,opts={})=>({f:{path:'Fixture/'+name+'.md',basename:name},m:{type:'work',format:'Livro',title:name,creator:name,tags:[tag30('Terror')],status:states[2],wishlist:true,...opts}})
 const row=(name,score=4.7,rank=4,opts={})=>({x:w(name,opts),rank,fav:rank===3,reason:'Afinidade',when:'2026-12-01',affinity:score,score})
 const mock={evaluate:x=>({score:x.m.testScore??4.7,qualifies:x.m.testQualifies!==false,reason:x.m.testReason||'Autor Favorito',owner:x.m.partner240?'partner':'me',authorKeys:[x.m.creator],media:oracleType206(x.m),sample:x.m.collection||x.f.path}),tags:x=>themeTags30(x.m)}
 const create=(n,score=4.7)=>Array.from({length:n},(_,i)=>row('Teste '+i,score,4,{testScore:score}))
 const ids=ls=>ls.map(r=>r.x.f.path),run=(plan,s={},d=day,p=prefs,limit=18)=>curatedBuys31(plan,p,mock,limit,buyRotation325(s,d))
 const priority=[row('Prioritário Z',3.1,0,{testScore:3.1,testQualifies:false}),row('Prioritário A',4.1,3,{testScore:4.1,testQualifies:false})]
 const candidates=create(36),plan=[...priority,...candidates],a=run(plan)
 assert.equal(a.length,20);eq(ids(a.slice(0,2)),ids(priority))
 eq(ids(a),ids(run([...plan].reverse())))
 // Titles may be swapped without changing actual identities, so no alphabetical or title influence.
 const renamedTitles=plan.map((r,i)=>({...r,x:{...r.x,m:{...r.x.m,title:'Z'+String(100-i)}}}))
 eq(ids(a),ids(run(renamedTitles)))
 eq(ids(a),ids(run(plan,{},day)))
 assert.notEqual(JSON.stringify(ids(a.slice(2))),JSON.stringify(ids(run(plan,{},tomorrow).slice(2))))
 // Real daily history remains stable during the day and decays; no duplicate exposure on redraw.
 const settings={}
 assert(recordBuyRotation325(settings,day,pairedBuys324(a)))
 assert(!recordBuyRotation325(settings,day,pairedBuys324(a)))
 const saved=JSON.stringify(settings),first=a[2],key=buyId325(first.x)
 assert.equal(buyRotation325(settings,day).penalty(key),0)
 assert(buyRotation325(settings,tomorrow).penalty(key)>0)
 assert(buyRotation325(settings,'2026-12-27').penalty(key)<buyRotation325(settings,tomorrow).penalty(key))
 assert.equal(buyRotation325(settings,'2027-01-01').penalty(key),0)
 eq(ids(run(plan,settings)),ids(a));assert.equal(JSON.stringify(settings),saved)
 const b=run(plan,settings,tomorrow)
 eq(ids(b.slice(0,2)),ids(priority))
 const overlap=b.slice(2).filter(r=>ids(a.slice(2)).includes(r.x.f.path)).length
 assert(overlap<18)
 assert.notEqual(JSON.stringify(ids(b.slice(2,6))),JSON.stringify(ids(a.slice(2,6))))
 const broken={buyRotation325:{days:[null,{day:'invalid',ids:['bad']},{day:'2029-01-01',ids:[key]}]}}
 assert.equal(buyRotation325(broken,day).penalty(key),0)
 // Much stronger affinity wins despite rolling exposure; unqualified work is never filler.
 const strong=row('Forte',4.95,4,{testScore:4.95}),weak=row('Fraco',4.17,4,{testScore:4.17})
 const invalid=row('Sem Afinidade',5,4,{testScore:5,testQualifies:false})
 for(const d of [day,tomorrow,'2026-12-25','2026-12-26'])eq(ids(run([weak,invalid,strong],settings,d,prefs,1)),[strong.x.f.path])
 // Diversity caps remain per profile and all priorities survive even if total is odd.
 const author=Array.from({length:8},(_,i)=>row('Mesmo '+i,4.7,4,{creator:'Mesmo'}))
 assert.equal(run(author).length,2)
 assert.equal(run(author.concat(author.map((r,i)=>row('Ela '+i,4.7,4,{creator:'Mesmo',partner240:true})))).length,4)
 assert.equal(run(create(10).map(r=>({...r,x:{...r.x,m:{...r.x.m,testReason:'Terror'}}}))).length,3)
 const sameCollection=create(8).map(r=>({...r,x:{...r.x,m:{...r.x.m,collection:'C'}}}))
 assert.equal(run(sameCollection).length,1)
 assert.equal(pairedBuys324(run([priority[0]])).length,1)
 assert.equal(pairedBuys324(run([priority[0],...create(2)])).length,2)
 assert.equal(pairedBuys324(run([priority[0],priority[1],...create(1)])).length,2)
 assert.equal(pairedBuys324(run(create(5))).length,4)
 assert.equal(pairedBuys324(run(create(1))).length,0)
 assert.equal(run(plan,{},day,{...prefs,media:['Jogos']}).length,0)
 assert.equal(run(plan,{},day,{...prefs,deferred:[{path:priority[0].x.f.path,until:null}]}).filter(r=>r.rank===0).length,0)
 assert.equal(run(plan,{},day,{...prefs,themes:['Comédia']}).length,0)
 // Actual planning is independent of order/title in equal priority ties; future/unowned restrictions remain.
 const fixed=[w('Alfa'),w('Zeta'),w('Beta')],getPlan=ws=>homePlan290(ws,[],()=>true,day,()=>4.7).buy
 eq(ids(getPlan(fixed)),ids(getPlan([...fixed].reverse())))
 eq(ids(getPlan(fixed)),ids(getPlan(fixed.map((x,i)=>({...x,m:{...x.m,title:String(10-i)}})))))
 // Collection-level length in filtering: 24 short volumes form a long collection.
 const g={f:{path:'Colecao'},m:{type:'collection',format:'Mangá',total:24,publication222:'ended',creator:'Autor Coleção'}}
 const vs=Array.from({length:24},(_,i)=>w('Volume'+i,{format:'Mangá',total:200,volume:i+1,collection:g.f.path,creator:'Autor Coleção'}))
 const taste=tasteProfile31(vs,[g],{today:day,preferred:['Terror'],heartsOf:()=>5})
 assert(taste.tags(vs[0]).includes('Longo'));assert(!taste.tags(vs[0]).includes('Curto'))
 const collPlan=homePlan290(vs,[g],()=>true,day,x=>taste.evaluate(x).score).buy
 assert.equal(collPlan.length,1)
 assert.equal(curatedBuys31(collPlan,{...prefs,themes:['Longo']},taste,18,buyRotation325({},day)).length,1)
 assert.equal(curatedBuys31(collPlan,{...prefs,themes:['Curto']},taste,18,buyRotation325({},day)).length,0)
 // Future works in owned backlog do not penalize a candidate; an actually available pending title does.
 const pending=w('Disponível',{creator:'Autor',owned:true,wishlist:false,release:'2026-12-01'})
 const candidate=w('Candidato',{creator:'Autor'}),future=w('Futuro',{creator:'Autor',owned:true,wishlist:false,release:'2027-01-01'})
 const getTaste=ws=>tasteProfile31(ws,[],{today:day,heartsOf:()=>5,preferred:['Terror']}).evaluate(candidate)
 assert.equal(getTaste([candidate,future]).penalty,0)
 assert.equal(getTaste([candidate,pending,future]).penalty,.06)
 assert.equal(getTaste([candidate]).authorScore,5)
 assert.deepEqual(Array.from(Object.values(tasteWeights313)),[45,40,15])
 const results=selfCheck();assert.equal(results.filter(x=>!x[1]).length,0)
 console.log('PASS prioridade fixa, identidade independente de título e ordem, renovação diária, exposição persistida/decadente, diversidade, paridade, filtros, coleção e acervo futuro; '+results.length+'/'+results.length+' testes internos')
})()`,ctx)
assert(!src.slice(src.indexOf('function curatedBuys31('),src.indexOf('// The day retains')).includes('collator214'))
assert(src.includes('if(recordBuyRotation325(this.settings,rotation325.day,paired325))void this.save()'))

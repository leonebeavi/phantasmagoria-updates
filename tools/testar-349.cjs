const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.349.js','utf8')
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
 // The collection remains Longo for affinity; its individual-volume cards are Curto.
 const g={f:{path:'Colecao'},m:{type:'collection',format:'Mangá',total:24,publication222:'ended',creator:'Autor Coleção'}}
 const vs=Array.from({length:24},(_,i)=>w('Volume'+i,{format:'Mangá',total:200,volume:i+1,collection:g.f.path,creator:'Autor Coleção'}))
 const taste=tasteProfile31(vs,[g],{today:day,preferred:['Terror'],favoriteAuthorOf:()=>true})
 assert(taste.tags(vs[0]).includes('Longo'));assert(!taste.tags(vs[0]).includes('Curto'))
 const collPlan=homePlan290(vs,[g],()=>true,day,x=>taste.evaluate(x).score).buy
 assert.equal(collPlan.length,1)
 assert.equal(curatedBuys31(collPlan,{...prefs,themes:['Longo']},taste,18,buyRotation325({},day)).length,0)
 assert.equal(curatedBuys31(collPlan,{...prefs,themes:['Curto']},taste,18,buyRotation325({},day)).length,1)
 // Reproduce the inverse: a 460-page comic in a 4-volume collection under 2,000 pages.
 const shortGroup={f:{path:'Editorial'},m:{type:'collection',format:'Quadrinho',title:'Linha Editorial',total:4,themeMode:'individual',publication222:'ended'}}
 const editions=Array.from({length:4},(_,i)=>w('Edição '+i,{format:'Graphic novel',total:460,volume:i+1,collection:shortGroup.f.path,creator:'Autoria Editorial',tags:[tag30('Terror'),tag30('Grotesco'),tag30('Curto')]}))
 const editorialTaste=tasteProfile31(editions,[shortGroup],{today:day,preferred:['Curto','Grotesco'],favoriteAuthorOf:()=>true})
 assert.equal(groupLength30(editions,shortGroup.m),'Curto');assert.equal(length30(editions[0].m),'Longo')
 assert(editorialTaste.tags(editions[0]).includes('Curto')) // underlying affinity behavior unchanged
 const editorialPlan=homePlan290(editions,[shortGroup],()=>true,day,x=>editorialTaste.evaluate(x).score).buy
 assert.equal(editorialPlan.length,1)
 const choose=(plan,p,t)=>curatedBuys31(plan,{...prefs,...p},t,18,buyRotation325({},day))
 assert.equal(choose(editorialPlan,{themes:['Curto']},editorialTaste).length,0)
 assert.equal(choose(editorialPlan,{themes:['Longo','Grotesco'],media:['Quadrinhos']},editorialTaste).length,1)
 assert.equal(choose(editorialPlan,{themes:['Longo','Drama']},editorialTaste).length,0)
 assert.equal(choose(editorialPlan,{themes:['Longo'],media:['Mangás']},editorialTaste).length,0)
 eq(queueVisible291(editions,{...prefs,themes:['Longo']}).map(x=>x.f.path),editions.map(x=>x.f.path))
 assert.equal(queueVisible291(editions,{...prefs,themes:['Curto']}).length,0)
 // Manual thematic inheritance still works; inherited tags do not override individual length.
 const shared={...shortGroup,m:{...shortGroup.m,themeMode:'shared',tags:[tag30('Gótico')]}}
 const inherited=applyThemes330([shared,...editions.map(x=>({...x,m:{...x.m}}))]).slice(1)
 assert(themeTags30(inherited[0].m).includes('Gótico'));assert(!themeTags30(inherited[0].m).includes('Grotesco'))
 assert.equal(queueVisible291(inherited,{...prefs,themes:['Gótico','Longo']}).length,4)
 assert.equal(queueVisible291(inherited,{...prefs,themes:['Gótico','Curto']}).length,0)
 assert.equal(queueVisible291([w('Sem medida',{total:null,tags:[tag30('Curto')]})],{...prefs,themes:['Curto']}).length,0)
 // Both manual-theme and media checks still apply to priority and nonpriority candidates.
 const combined=[...collPlan,...editorialPlan],bothTaste=tasteProfile31([...vs,...editions],[g,shortGroup],{today:day,preferred:['Terror','Grotesco'],favoriteAuthorOf:()=>true})
 for(const size of ['Curto','Longo'])for(const rank of [0,3,4]){
  const subset=choose(combined.map(r=>({...r,rank})),{themes:[size,'Terror']},bothTaste)
  assert.equal(subset.length,1);assert(subset.every(r=>themeTags30(r.x.m).includes(size)))
 }
 console.log('PASS filtro de extensão individual nas três filas, prioridades, recomendações, temas herdados e mídia; afinidade agregada preservada')
 // Future works in owned backlog do not penalize a candidate; an actually available pending title does.
 const pending=w('Disponível',{creator:'Autor',owned:true,wishlist:false,release:'2026-12-01'})
 const candidate=w('Candidato',{creator:'Autor'}),future=w('Futuro',{creator:'Autor',owned:true,wishlist:false,release:'2027-01-01'})
 const getTaste=ws=>tasteProfile31(ws,[],{today:day,favoriteAuthorOf:()=>true,preferred:['Terror']}).evaluate(candidate)
 assert.equal(getTaste([candidate,future]).penalty,0)
 assert.equal(getTaste([candidate,pending,future]).penalty,.06)
 assert.equal(getTaste([candidate]).authorScore,null);assert(getTaste([candidate]).favoriteAuthor)
 assert.deepEqual(Array.from(Object.values(tasteWeights313)),[40,30,20,10])
 // Corações automáticos: coleção conta uma única vez; notas ausentes não contam.
 const rated=(name,creator,rating,opts={})=>w(name,{creator,rating,status:states[0],finished:day,...opts})
 const fourteen=Array.from({length:14},(_,i)=>rated('Serial'+i,'Autor',5,{collection:g.f.path}))
 const standalone=rated('Avulsa','Autor',1)
 const snapshot=JSON.stringify(fourteen)
 assert.equal(authorAverage340([...fourteen,standalone], [g]).value,3)
 assert.equal(authorAverage340([...fourteen,standalone,w('Sem Nota')],[g]).n,2)
 assert.equal(authorAverage340([w('Sem Nota')],[g]),null)
 assert.equal(JSON.stringify(fourteen),snapshot)
 const high=rated('Alta','Alta',5),low=rated('Baixa','Baixa',1),middle=rated('Média','Média',4)
 const highNew=w('Nova Alta',{creator:'Alta',tags:[]}),lowNew=w('Nova Baixa',{creator:'Baixa'}),middleNew=w('Nova Média',{creator:'Média',tags:[]}),unknown=w('Desconhecida',{creator:'Sem notas',tags:[]})
 const favored=k=>k===folded('Média')||k===folded('Sem notas')
 const model=tasteProfile31([high,low,middle,highNew,lowNew,middleNew,unknown],[],{today:day,preferred:['Terror'],favoriteAuthorOf:favored,heartsOf:()=>5})
 const h=model.evaluate(highNew),l=model.evaluate(lowNew),m=model.evaluate(middleNew),u=model.evaluate(unknown)
 assert(h.authorScore>l.authorScore)
 assert(h.score>l.score)
 assert(m.score>h.score)
 assert(m.favoriteAuthor);assert(!h.favoriteAuthor)
 assert.equal(h.reason,'Autor Bem Avaliado');assert.equal(m.reason,'Autor Favorito')
 assert(u.qualifies&&u.authorScore===null)
 for(const e of [h,l,m,u])assert(Math.abs(e.score-(.4*e.components.favoriteAuthors+.3*e.components.authors+.2*e.components.themes+.1*e.components.recent-e.penalty))<1e-8)
 const neutral=tasteProfile31([unknown],[],{today:day,heartsOf:()=>5}).evaluate(unknown)
 assert(Math.abs(neutral.score-3.5)<1e-8);assert(!neutral.qualifies&&!neutral.favoriteAuthor)
 const themeOnly=w('Tema Preferido',{creator:'Novo'})
 assert(tasteProfile31([themeOnly],[],{today:day,preferred:['Terror']}).evaluate(themeOnly).qualifies)
 const partner=w('Outro Perfil',{creator:'Média',partner240:true})
 assert(!tasteProfile31([partner],[],{today:day,favoriteAuthorOf:()=>true}).evaluate(partner).favoriteAuthor)
 const older={...high,m:{...high.m,finished:'2022-01-01',date:'2022-01-01',affinityRatedAt312:'2022-01-01'}}
 assert(tasteProfile31([high,highNew],[],{today:day}).evaluate(highNew).authorScore>tasteProfile31([older,highNew],[],{today:day}).evaluate(highNew).authorScore)
 const tightStrong=row('Forte estreito',4.55,4,{testScore:4.55}),tightWeak=row('Fraco estreito',4.42,4,{testScore:4.42})
 for(const d of [day,tomorrow,'2026-12-25','2026-12-26'])eq(ids(curatedBuys31([tightWeak,tightStrong],prefs,mock,1,{day:d,penalty:k=>k===buyId325(tightStrong.x)?1:0})),[tightStrong.x.f.path])
 const results=selfCheck();assert.equal(results.filter(x=>!x[1]).length,0)
 console.log('PASS autoria automática, favoritos explícitos, pesos absolutos, evidência, perfis, decaimento e prioridade fixa, identidade independente de título e ordem, renovação diária, exposição persistida/decadente, diversidade, paridade, filtros, coleção e acervo futuro; '+results.length+'/'+results.length+' testes internos')
})()`,ctx)
assert(!src.slice(src.indexOf('function curatedBuys31('),src.indexOf('// The day retains')).includes('collator214'))
assert(src.includes('if(recordBuyRotation325(this.settings,rotation325.day,paired325))void this.save()'))

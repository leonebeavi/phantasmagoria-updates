const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2],'utf8')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(src,ctx)
vm.runInContext(`(()=>{
 const day='2026-12-22',old='2023-01-01',now='2026-12-20',ratedAt=Date.parse(now+'T12:00:00Z')
 const w=(name,tag,extra={})=>({f:{path:name+'.md',basename:name},m:{type:'work',title:name,creator:'Autor '+name,format:'Livro',tags:[tag30(tag)],status:states[1],rating:5,date:old,...extra}})
 const history=Array.from({length:6},(_,i)=>w('Fantasia '+i,'Fantasia'))
 const horror=[w('Terror 1','Terror',{date:now}),w('Terror 2','Terror',{date:'2026-12-10'})]
 const candidates=[w('Candidato Fantasia','Fantasia',{status:states[2],rating:null}),w('Candidato Terror','Terror',{status:states[2],rating:null})]
 const all=[...history,...horror,...candidates]
 const a=tasteProfile31(all,[],{today:day})
 assert(a.evaluate(candidates[1]).score>a.evaluate(candidates[0]).score,'recent horror should outrank old fantasy')
 assert(a.profile().phase.some(x=>x.name==='Terror'));assert(!a.profile().phase.some(x=>x.name==='Fantasia'))
 assert.equal(tasteDate312({date:old,ratedAt625:ratedAt},day).weight,0)
 assert(tasteDate312({date:old,affinityRatedAt312:ratedAt},day).weight>.9)
 assert(tasteDate312({date:now,estimatedDate:true},day).weight<tasteDate312({date:now},day).weight)
 assert(Math.abs(tasteDate312({date:'2026-11-07'},day).weight-.5)<.001)
 assert.equal(tasteDate312({date:'2026-01-01'},day).weight,0)
 assert.deepEqual(Object.values(tasteWeights313),[45,40,15])
 assert.equal(historicalWeight313(0),1);assert.equal(historicalWeight313(365),.625);assert.equal(historicalWeight313(730),.4375);assert.equal(historicalWeight313(Infinity),.25)
 for(let n=1;n<=3650;n++)assert(historicalWeight313(n)<historicalWeight313(n-1))
 assert(historicalWeight313(0,.35)<historicalWeight313(0))
 assert(a.profile().themes.every(r=>r.phaseWeight<=.15+1e-8))
 // Recent ratings affect historic weight without making recency dominant.
 const sameOld=w('Old','Terror',{date:'2010-01-01',rating:1}),sameNew=w('New','Terror',{date:now,rating:5})
 const h=tasteProfile31([sameOld,sameNew],[],{today:day}).profile().baseline
 assert(h.quality>h.mean);assert.equal(h.mean,3)
 const authorCandidate=w('Author Candidate','Terror',{creator:'Favorito',rating:null,status:states[2]})
 const t=tasteProfile31([...all,authorCandidate],[],{today:day,heartsOf:key=>key==='favorito'?5:0})
 const e=t.evaluate(authorCandidate);assert(e.reason==='Autor Favorito');assert.equal(e.authorScore,5)
 assert(Math.abs(e.score-(45*e.themeScore+40*e.authorScore)/85+e.penalty)<1e-8)
 
 assert(tasteSignal312(4)>0&&tasteSignal312(5)>tasteSignal312(4)&&tasteSignal312(2.5)<0&&tasteSignal312(3)===0&&tasteSignal312(3.5)===0)
 const minus=w('Abandonado','Terror',{rating:1,date:now,status:states[4]})
 const low=tasteProfile31([...all,minus],[],{today:day})
 assert(low.evaluate(candidates[1]).score<a.evaluate(candidates[1]).score)
 const her=[w('Dela 1','Fantasia',{date:now,partner240:true}),w('Dela 2','Terror',{date:now,rating:1,partner240:true})]
 const combined=tasteProfile31([...all,...her],[],{today:day})
 for(const x of candidates)assert.equal(combined.evaluate(x).score,a.evaluate(x).score,'partner contamination')
 assert.equal(combined.profile('me').baseline.n,a.profile('me').baseline.n)
 assert.equal(combined.profile('partner').baseline.n,2)
 const own=partnerScope240({settings:{includePartner240:false}},[...all,...her]).rows
 const visible=partnerScope240({settings:{includePartner240:true}},[...all,...her]).rows
 assert.equal(own.length,all.length);assert.equal(visible.length,all.length+her.length)
 assert.equal(statsOwnerRows312(visible,[],true,'both').length,visible.length)
 assert.equal(statsOwnerRows312(visible,[],true,'me').length,all.length)
 assert.equal(statsOwnerRows312(visible,[],true,'partner').length,her.length)
 assert.equal(statsOwnerRows312(visible,[],false,'partner').length,all.length)
 const g={f:{path:'Series.md'},m:{type:'collection',partner240:true,title:'Series',format:'Livro'}}
 const series=Array.from({length:15},(_,i)=>w('Dela '+i,'Terror',{collection:g.f.path,partner240:false,date:now}))
 const grouped=tasteProfile31([...all,...series],[g],{today:day})
 assert.equal(statsOwnerRows312([...all,...series],[g],true,'partner').length,15)
 assert.equal(statsOwnerRows312([...all,...series],[g],true,'me').length,all.length)
 assert.equal(grouped.profile('partner').baseline.n,1)
 assert.equal(grouped.evaluate(candidates[1]).score,a.evaluate(candidates[1]).score)
 console.log('PASS current phase, half-life, imported versus manual rating dates, estimated reliability, negative abandonment, neutral ratings, owner toggle, independent series')
 const e1={x:w('L','Terror')},e2={x:w('F','Terror',{format:'Filme'})}
 const tie=calendarTone31([e1,e2])
 assert(tie.color.startsWith('linear-gradient'));assert(tie.color.includes('0.00%')&&tie.color.includes('100.00%'));assert(!/50\\.00% 50\\.00%/.test(tie.color));assert.equal(tie.dominant.length,2)
 const avg=statsRatingRows312([w('1','Terror',{rating:4,collection:g.f.path}),w('2','Terror',{rating:2,collection:g.f.path}),w('3','Terror',{rating:5})],[g],'theme')
 assert.equal(avg[0].value,4);assert.equal(avg[0].n,2)
 assert.equal(shortBuyReason312('Iniciar coleção · Aventura + Fantasia'),'Iniciar · Aventura')
 assert.equal(shortBuyReason312('Fase atual · Existencial + Grotesco'),'Em Alta · Existencial')
 assert.equal(shortBuyReason312('Afinidade · Terror + Grotesco'),'Terror + Grotesco')
 assert.equal(compactLaunch312({date:'2026-12-16',days:-6,phase:'recent'}),'Lançado há 6 dias')
 console.log('PASS gradient, actual star means by independent group, concise home labels')
 const core={settings:{filters630:{mediaTabs21:true},viewPrefs30:{}},size:60,save(){this.saved=true}}
 for(const [tab,extra] of [['Estante',{shelf:'Livros',query9:'ABC',author126:'X',finished:'2026-01'}],['Autores',{authorShelf1712:'Livros',authorQ160:'ABC',favAuthors160:true}],['Coleções',{collectionShelf252:'Livros',cg9:'ABC',groupAuthor252:'X'}],['Diário',{dq9:'ABC',onlyFav:true,dt9:'Resenha'}],['Cronologia',{timelineQ:'ABC',mode9:'Intervalo',date9:'2026-01-01',end9:now,kind9:'Comentário'}],['Estatísticas',{period:'custom',since:'2024-01',until:'2026-12',annual:true,year7:'2024',statsStock31:'Wishlist',statsOwner31:'partner',statsView31:'Afinidade'}]]){
  const p={tab,...extra,theme30:['Terror'],limit:200},key=prefKey30(p);core.settings.viewPrefs30[key]={...extra,theme30:['Terror']}
  resetFilters313(core,p,all,[])
  const base=resetState313(tab,p,core.settings,all,[])
  for(const [k,v] of Object.entries(base))assert.deepEqual(p[k],v,tab+' '+k)
  assert(core.saved);assert.equal(p.limit,60);assert.deepEqual(core.settings.viewPrefs30[key].theme30,[])
  // A subsequent restore cannot revive the old saved filters.
  p.prefKey30=null;restorePrefs30(core,p,all,[]);assert.deepEqual(p.theme30,[])
  if(tab==='Estatísticas')assert.equal(p.statsView31,'Afinidade')
 }
 console.log('PASS all six filter resets, custom periods, scope, saved state and reopening')
})()`,ctx)
assert(!src.includes("cls:'statMore31'"),'expansion control remains')
assert(src.includes('recentLimit312=12'))
console.log('PASS no statistics expansion control and 12 recent updates')

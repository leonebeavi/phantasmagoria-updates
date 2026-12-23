const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2],'utf8')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(src,ctx)
vm.runInContext(`(()=>{
 const tests=selfCheck();assert.equal(tests.filter(t=>!t[1]).length,0);console.log('PASS '+tests.length+' embedded checks')
 const w=(name,creator='Outro',tags=['Terror'],extra={})=>({f:{path:name+'.md',basename:name},m:{type:'work',format:'Livro',title:name,creator,tags:tags.map(tag30),status:states[2],...extra}})
 const g={f:{path:'Serie.md'},m:{type:'collection',title:'Serie',format:'Livro'}}
 const done={status:states[1],rating:5,owned:true,finished:'2026-12-01'}
 const r=[...Array.from({length:20},(_,i)=>w('V'+i,'A',['Terror'],{...done,collection:g.f.path,volume:i+1})),...Array.from({length:4},(_,i)=>w('I'+i,'A',['Terror','Gótico'],done)),...Array.from({length:4},(_,i)=>w('L'+i,'B',['Comédia'],{...done,rating:2})),...Array.from({length:4},(_,i)=>w('P'+i,'P',['Comédia'],{...done,partner240:true}))]
 const q=w('Wishlist','A',['Terror','Gótico']),bad=w('Bad','B',['Comédia']),unknown=w('Unknown','Z',['Sci-Fi']),partner=w('Partner','Z',['Terror'],{partner240:true}),favorite=w('Fav','Other',['Sci-Fi'])
 const t=tasteProfile31([...r,q,bad,unknown,partner,favorite],[g],{today:'2026-12-22',heartsOf:k=>k===folded('Other')?5:0})
 assert.equal(t.profile('me').baseline.n,9);assert.equal(t.profile('partner').baseline.n,4);assert.equal(t.profile('me').themes.find(x=>x.name==='Terror').n,5)
 assert(t.evaluate(q).qualifies);assert(!t.evaluate(bad).qualifies);assert(!t.evaluate(unknown).qualifies);assert(!t.evaluate(partner).qualifies)
 assert(t.evaluate(favorite).qualifies);assert(!tasteProfile31([],[],{heartsOf:()=>5}).evaluate({...favorite,m:{...favorite.m,partner240:true}}).qualifies)
 assert(Math.abs(t.evaluate(q).score-(.7*t.evaluate(q).themeScore+.3*t.evaluate(q).authorScore))<=.10+.000001)
 console.log('PASS grouping, owner separation, negative/unknown evidence, 70/30 profile and favorites')
 const p=tasteProfile31([],[],{preferred:['Terror'],preferredPartner:['Comédia'],today:'2026-12-22'})
 assert(p.evaluate(q).qualifies);assert(!p.evaluate(partner).qualifies);assert(p.evaluate(w('Partner comedy','X',['Comédia'],{partner240:true})).qualifies)
 const plan=Array.from({length:30},(_,i)=>({x:w('Candidate'+i,'Author'+i,['Terror']),rank:4,when:'',reason:'Afinidade'}))
 const pref={media:[],themes:[],deferred:[]}, mock={evaluate:x=>({score:5,qualifies:true,reason:'Tema '+(Number(x.f.basename.match(/\\d+/)?.[0]||0)%8),owner:'me',authorKeys:[x.m.creator],media:'Livros',sample:x.f.path})}
 const forced={x:w('Forced'),rank:0,when:'',reason:'Falta para continuar'}
 const withPri=[forced,...plan]
 assert.equal(curatedBuys31(withPri,pref,mock).length,19)
 assert.equal(curatedBuys31(withPri,{...pref,deferred:[{path:forced.x.f.path,until:null}]},mock).length,18)
 assert.equal(curatedBuys31(withPri,{...pref,media:['Jogos']},mock).length,0)
 assert.equal(curatedBuys31(withPri,{...pref,themes:['Comédia']},mock).length,0)
 const allSame={evaluate:x=>({...mock.evaluate(x),authorKeys:['same']})}
 assert.equal(curatedBuys31(plan,pref,allSame).length,2)
 const sameTheme={evaluate:x=>({...mock.evaluate(x),reason:'Terror'})}
 assert.equal(curatedBuys31(plan,pref,sameTheme).length,3)
 assert.equal(curatedBuys31(plan,pref,{evaluate:x=>({...mock.evaluate(x),qualifies:false})}).length,0)
 console.log('PASS priority preservation, filtering before cap, diversification and no filler')
 const a={x:q},b={x:w('Movie','B',[],{format:'Filme'})}
 const majority=calendarTone31([a,b,a]),tie=calendarTone31([a,b]),only=calendarTone31([{...a,activity:false}])
 assert.equal(majority.dominant.join(),'Livros');assert(tie.color.startsWith('linear-gradient'));assert.equal(tie.dominant.length,2);assert.equal(only.dominant.length,0)
 assert.equal(calendarTone31([a,{...b,activity:false}]).dominant.join(),'Livros')
 console.log('PASS dominant media, ties, registration neutrality')
 const entries=[{date:'2026-12-01',data:{u:'Páginas',n:32}},{date:'2026-12-02',data:{u:'Páginas',n:50}},{date:'2026-12-03',data:{u:'Páginas',n:70,estimated:true}},{date:'2026-12-04',data:{u:'Episódios',n:4}},{date:'2026-12-05',data:{u:'Episódios',n:6}}]
 const progress=statsProgress31(entries,e=>e.date>='2026-12-02');assert.equal(progress.pages,38);assert.equal(progress.episodes,2);assert(progress.estimated)
 console.log('PASS observed deltas only, period and estimates')
})()`,ctx)

// Cenários fictícios: recomendações, corações e acervos, sem acessar o vault.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const ctx={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),module:{exports:{}},crypto:require('node:crypto').webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(ctx)
vm.runInContext(source+'\n;globalThis.a={homeAffinity291,homePlan290,authors177,people177,orderResume291,folded,states};',ctx)
const a=ctx.a,[active,done,pending,paused,abandoned]=a.states,today='2032-03-01'
const work=(title,creator,extra={})=>({f:{path:'Obras/'+title+'.md',basename:title},m:{type:'work',format:'Livro',title,creator,status:pending,wishlist:true,release:'2031-01-01',...extra}})
const group=(title,creator,extra={})=>({f:{path:'Coleções/'+title+'.md'},m:{type:'collection',format:'Livro',title,creator,total:2,publication222:'ended',...extra}})
const read=(title,creator,rating,extra={})=>work(title,creator,{status:done,rating,owned:true,wishlist:false,...extra})
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,`${actual} ≠ ${expected}`)
const heartOnly=work('Avulsa','Cora')
const oldHigh=read('Antiga','Ari',5),newHigh=work('Nova','Ari')
const oldLow=read('Anterior','Bela',2),newLow=work('Segunda','Bela')
const plain=work('Neutra','Sem nota')
const partnerHigh=read('De outra pessoa','Ari',1,{partner240:true}),partnerNext=work('Da outra pessoa','Ari',{partner240:true})
const rows=[oldHigh,newHigh,oldLow,newLow,heartOnly,plain,partnerHigh,partnerNext]
const fn=(hearts={})=>a.homeAffinity291(rows,[],a.folded,k=>hearts[k])
near(fn()(newHigh),5.01);near(fn()(newLow),0);near(fn()(partnerNext),0)
near(fn({cora:4})(heartOnly),4)
near(fn({ari:2})(newHigh),0)
near(fn({bela:5})(newLow),4.11)
near(fn({ari:5})(newHigh),5.01);near(fn({ari:5})(partnerNext),0)
near(fn({ari:0})(newHigh),5.01)
near(fn({cora:'4,5'})(heartOnly),4.5)
near(fn({cora:100})(heartOnly),0);near(fn({})(plain),0)
// Sem nota da obra, os corações funcionam em qualquer acervo visível.
near(fn({cora:5})({...heartOnly,m:{...heartOnly.m,partner240:true}}),5)
const alias={f:{path:'Autores/Nome Sobrenome.md'},m:{title:'Nome Sobrenome',country:'Japão',hearts:4.5}}
const index=a.authors177([alias]),lookup=a.people177([alias],[],index)
near(a.homeAffinity291([],[],index.key,k=>lookup.get(k)?.m.hearts)(work('Alias','Sobrenome Nome')),4.5)
// Uma coleção com muitos volumes não pesa mais que outra obra.
const g=group('Série','Ari'),samples=[...Array.from({length:10},(_,i)=>read('Volume '+i,'Ari',5,{collection:g.f.path,volume:i+1})),read('Outro','Ari',3)]
near(a.homeAffinity291(samples,[g])(newHigh),4.02)
near(a.homeAffinity291(samples,[g],a.folded,()=>5)(newHigh),4.72)
// Recomendação por afinidade sem histórico; não inclui obras futuras, abandonadas, pausadas ou compradas.
const forbidden=[work('Futura','Cora',{release:'2033-01-01'}),work('Parada','Cora',{status:paused}),work('Abandonada','Cora',{status:abandoned}),work('Comprada','Cora',{owned:true,wishlist:false})]
const plan=a.homePlan290([...rows,...forbidden],[],()=>false,today,fn({cora:4.5,bela:5,ari:2}))
assert.deepEqual(Array.from(plan.buy,r=>r.x.m.title),['Avulsa','Segunda'])
assert.equal(plan.buy[0].reason,'Afinidade');assert.equal(plan.resume.length,0)
// A necessidade de continuar prevalece mesmo com baixa afinidade.
const first=read('Primeiro','Ari',1,{collection:g.f.path,volume:1}),second=work('Continuação','Ari',{collection:g.f.path,volume:2})
const seq=[first,second,heartOnly]
const affinity=a.homeAffinity291(seq,[g],a.folded,k=>k==='cora'?5:1)
let p=a.homePlan290(seq,[g],()=>false,today,affinity)
assert.equal(p.buy[0].x,second);assert.equal(p.buy[0].reason,'Falta para continuar')
const owned={...second,m:{...second.m,owned:true,wishlist:false}}
p=a.homePlan290([first,owned,heartOnly],[g],()=>false,today,affinity)
assert.equal(p.resume[0].x,owned)
const firstWishlist={...second,m:{...second.m,volume:1}}
p=a.homePlan290([firstWishlist],[g],()=>false,today,()=>4.5)
assert.equal(p.buy[0].rank,4)
const inProgress=work('Ativa','Ari',{status:active,owned:true,wishlist:false})
const high=work('Pendente','Cora',{owned:true,wishlist:false})
const inProgressHigh=work('Ativa querida','Cora',{status:active,owned:true,wishlist:false})
const order=[inProgress,high,inProgressHigh],title=x=>x.m.title
assert.deepEqual(a.orderResume291([...order],'Por afinidade',affinity,title),[inProgressHigh,inProgress,high])
assert.deepEqual(a.orderResume291([...order],'Recentes',affinity,title),order)
assert.deepEqual(a.orderResume291([...order],'Há mais tempo',affinity,title),[...order].reverse())
assert.deepEqual(a.orderResume291([...order],'A – Z',affinity,title),[inProgress,inProgressHigh,high])
assert(source.includes('homeAffinity291(works,groups,idx177.key,k=>people.get(k)?.m?.hearts)'))
console.log('OK: corações, avaliações antigas, afinidade por coleção, proprietários, alias, elegibilidade, prioridades e ordenação de Continuar.')

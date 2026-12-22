// Cenários fictícios de lançamento e adiamento; não abre arquivos do vault.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const ctx={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),module:{exports:{}},crypto:require('node:crypto').webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(ctx)
vm.runInContext(source+'\n;globalThis.a={launches25,launchCard2120,launchLabel2120,launchAction2120,queuePrefs291,queueVisible291,remapHome291,updateHome291,txRecord260,prefsConsumo261,removalPrefs2108,homePlan290,homeQueue292,oracleMark206};',ctx)
const a=ctx.a,today='2032-03-01'
const row=(title,release,extra={})=>({f:{path:'Obras/'+title+'.md'},m:{type:'work',format:'Livro',title,release,status:'Pendente',wishlist:true,...extra}})
const data=[row('Hoje',today),row('Ontem','2032-02-29'),row('Semana','2032-02-23'),row('Mês','2032-01-31'),row('Fora','2032-01-30'),row('Comprado','2032-02-29',{owned:true,wishlist:false}),row('Já lido','2032-02-29',{status:'Concluído'}),row('Prevenda','2032-03-02'),row('Filme','2032-02-28',{format:'Filme',wishlist:false}),row('Futuro filme','2032-03-03',{format:'Filme',wishlist:false}),row('Mês previsto','2032-03',{releaseStatus:'announced'}),row('Mês lançado','2032-03',{releaseStatus:'released'}),row('Sem data','',{releaseStatus:'announced'}),row('Inválido','2032-02-30'),row('Ano já lançado','2032',{releaseStatus:'released'}),row('Exemplo','2032-02-29',{phExample161:true})]
const find=n=>data.find(r=>r.m.title===n)
const card=n=>a.launchCard2120(find(n).m,today)
const action=n=>a.launchAction2120(find(n).m,card(n),today)
const titles=rs=>Array.from(rs,r=>r.m.title)
;(async()=>{
 assert.deepEqual(titles(a.launches25(data,today)),['Hoje','Ontem','Filme','Semana','Mês','Mês lançado','Prevenda','Futuro filme','Mês previsto'])
 assert.deepEqual(['Hoje','Ontem','Semana','Mês','Prevenda','Mês lançado','Mês previsto'].map(n=>a.launchLabel2120(card(n))),['Lançado hoje','Lançado ontem','Lançado na última semana','Lançado no último mês','02/03/2032 · Amanhã','Lançado em 03/2032','03/2032'])
 assert.deepEqual(['Hoje','Prevenda','Filme','Futuro filme','Mês previsto','Mês lançado'].map(action),['buy','buy','record','wait','buy','buy'])
 assert.equal(card('Fora'),null)
 // Recomendações podem aparecer simultaneamente em Comprar e Lançamentos.
 const recent=find('Ontem')
 assert(a.homePlan290([recent],[],()=>true,today).buy.some(r=>r.x.f.path===recent.f.path))
 assert(a.launches25([recent],today).some(r=>r.f.path===recent.f.path))
 const lists=a.launches25(data,today)
 const settings={home291:{buy:{media:['Livros'],deferred:[]},resume:{media:['Filmes'],deferred:[]}}}
 const core={settings,save:async()=>true,panels:[]}
 const path=recent.f.path
 await a.updateHome291(core,'launch',p=>({...p,media:['Livros','Filmes'],deferred:[{path,until:null}]}),()=>{})
 assert(!a.queueVisible291(lists,a.queuePrefs291(settings,'launch')).some(x=>x.f.path===path))
 assert.equal(a.queuePrefs291(settings,'buy').deferred.length,0)
 assert.deepEqual(Array.from(a.queuePrefs291(settings,'resume').media),['Filmes'])
 assert.equal(a.oracleMark206(a.queuePrefs291(settings,'launch').media)[0],'layers')
 a.remapHome291(settings,p=>p===path?'Obras/Renomeado.md':p)
 const renamed='Obras/Renomeado.md'
 assert.equal(a.queuePrefs291(settings,'launch').deferred[0].path,renamed)
 const removal={path:renamed,before:'nota',sum:null,removed2108:a.removalPrefs2108(core,renamed)}
 assert(a.txRecord260(removal,new Set(),true))
 await a.prefsConsumo261(core,[removal])
 assert.equal(a.queuePrefs291(settings,'launch').deferred.length,0)
 await a.prefsConsumo261(core,[removal],true)
 assert.equal(a.queuePrefs291(settings,'launch').deferred[0].path,renamed)
 const old={path:'Obras/Antiga.md',before:'nota',sum:null,removed2108:{stars:[],focus:false,deferred:{resume:[],buy:[]}}}
 assert(a.txRecord260(old,new Set(),true))
 await a.prefsConsumo261(core,[old],true)
 // Dados inválidos do novo campo não podem passar no diário local.
 assert.throws(()=>a.txRecord260({...old,removed2108:{...old.removed2108,deferred:{...old.removed2108.deferred,launch:[{path:'Obras/Outra.md',until:null}]}}},new Set(),true))
 assert(source.includes("section291('launch',releases,releases)"))
 assert(source.includes("defer291(row,'launch',x)"))
 assert(source.includes("},p,'launch')"))
 assert(source.includes("tomorrow2120.setHours(24,0,0,0)"))
 assert(!source.includes("if(info.phase==='future')art.style.filter='grayscale(1)'"))
 console.log('OK: lançamento hoje, janela móvel de 30 dias, calendário bissexto, datas parciais, aquisição, consumo, ações, duplicação entre seções, filtros e adiamentos, renomear, excluir/desfazer e recuperação antiga.')
})().catch(e=>{console.error(e);process.exitCode=1})

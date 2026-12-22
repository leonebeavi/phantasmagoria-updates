// Testes do núcleo com fichas inteiramente fictícias; não acessa o vault.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const ctx={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),module:{exports:{}},crypto:require('node:crypto').webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(ctx)
vm.runInContext(source+'\n;globalThis.a={mediaCategory213,mediaTone213,collectionMedia213,media620,authorSections203,authorSection203,categoryOf,unit,collect,oracleType206,oracleMark206,oracleSelection206,queueVisible291,splitMedia213,settings21,preset630,matchesShelf21,collectionRows252,displayTitle252,statsRatings284,placeholder271,systemCover271,syncArt271,defaultArt14,hash141,selfCheck};',ctx)
const a=ctx.a
const same=(v,w)=>assert.deepEqual(JSON.parse(JSON.stringify(v)),w)
const rows=[['Mangá','Quadrinhos','Mangás','#ef80ad'],['Quadrinho','Quadrinhos','Quadrinhos','#e36bce'],['Graphic novel','Quadrinhos','Quadrinhos','#e36bce'],['Webtoon','Quadrinhos','Quadrinhos','#e36bce'],['Anime','Séries','Anime','#65c9e6'],['Série','Séries','Filmes','#71bba8'],['Livro','Literatura','Livros','#b58af9']].map(([format,category,section,color],i)=>({f:{path:'Obras/'+i},m:{type:'work',title:'Obra '+i,format,category,owned:true,rating:i%5+1},section,color}))
same(a.authorSections203,['Livros','Mangás','Quadrinhos','Filmes','Anime','Jogos','Outros'])
for(const {m,section,color} of rows){
 assert.equal(a.authorSection203(m),section)
 assert.equal(a.mediaTone213(m)[1],color)
 assert.equal(a.categoryOf(m.format),m.category)
 assert.equal(a.matchesShelf21(m,{shelf:section,collection:'Tenho'}),a.collect(m.format))
}
assert.equal(a.unit('Mangá'),'Páginas');assert.equal(a.unit('Anime'),'Episódios')
for(const m of [{format:'Filme',category:'Cinema',anime174:true},{format:'Anime',category:'Séries'},{format:'Curta',studio174:'Studio Ghibli'}]){
 assert.equal(a.oracleType206(m),'Anime');assert.equal(a.mediaTone213(m)[1],'#65c9e6')
}
assert.equal(a.mediaTone213({format:'Filme',anime174:false,studio174:'Studio Ghibli'})[1],'#83a7d4')
assert.equal(a.collectionMedia213({format:'Filme'},[{f:{path:'1'},m:{format:'Filme',anime174:true,volume:1}}]),'Anime')
assert.equal(a.collectionMedia213({},[{f:{path:'2'},m:{format:'Mangá',volume:2}},{f:{path:'1'},m:{format:'Quadrinho',volume:1}}]),'Quadrinhos')
const prefs={filters630:{shelf:'Quadrinhos',collectionShelf252:'Quadrinhos',authorShelf1712:'Quadrinhos',profiles18:{Estante:{Quadrinhos:{format8:'Mangá',collection:'Tenho'}},Autores:{Quadrinhos:{order160:'Mais Obras'}},'Coleções':{Quadrinhos:{kind123:'Mangá',co9:'Por Autoria'}}}},oracleMedia206:['Quadrinhos','Anime'],home291:{buy:{media:['Quadrinhos'],deferred:[{path:'x',until:null}]}}}
a.splitMedia213(prefs)
assert.equal(prefs.filters630.shelf,'Mangás');assert.equal(prefs.filters630.collectionShelf252,'Mangás');assert.equal(prefs.filters630.profiles18.Estante.Mangás.collection,'Tenho');assert(!prefs.filters630.profiles18.Estante.Quadrinhos.format8);assert.equal(prefs.filters630.profiles18.Autores.Mangás.order160,'Mais Obras');same(prefs.oracleMedia206,['Mangás','Quadrinhos','Anime']);same(prefs.home291.buy.media,['Mangás','Quadrinhos']);same(prefs.home291.buy.deferred,[{path:'x',until:null}])
prefs.oracleMedia206=['Quadrinhos'];a.splitMedia213(prefs);same(prefs.oracleMedia206,['Quadrinhos'])
same(a.queueVisible291(rows,{media:['Mangás'],deferred:[]}).map(x=>x.m.format),['Mangá'])
same(a.queueVisible291(rows,{media:['Quadrinhos'],deferred:[]}).map(x=>x.m.format),['Quadrinho','Graphic novel','Webtoon'])
same(a.queueVisible291(rows,{media:['Anime'],deferred:[]}).map(x=>x.m.format),['Anime'])
same(a.oracleMark206(['Mangás','Quadrinhos','Anime'])[2],['#ef80ad','#e36bce','#65c9e6'])
same(a.statsRatings284(rows,new Set(),'','Mangás'),[1])
same(a.statsRatings284(rows,new Set(),'','Quadrinhos'),[2,3,4])
const groups=[{f:{path:'C1'},m:{type:'collection',title:'Série A'}},{f:{path:'C2'},m:{type:'collection',title:'Série B'}}]
const members=rows.slice(0,2).map((x,i)=>({...x,m:{...x.m,collection:groups[i].f.path,volume:1}}))
for(const [section,id] of [['Mangás','C1'],['Quadrinhos','C2']]){
 const p=a.preset630('Coleções',members,{collectionShelf252:section},undefined,groups)
 same(a.collectionRows252(groups,members,p,()=>false,a.displayTitle252,n=>n,n=>n).map(r=>r.x.f.path),[id])
}
for(const [cat,color] of [['Mangás','#ef80ad'],['Quadrinhos','#e36bce'],['Anime','#65c9e6']])for(const [shape,dir] of [['rectangle',''],['square','Quadrado/'],['circle','Círculo/']]){
 assert(a.systemCover271('Sistema/Capas/'+dir+cat+'.svg'));assert(a.placeholder271(cat,shape,color).includes(color))
}
const c=a.selfCheck();const fails=c.filter(x=>!x[1]);console.log('Diagnóstico:',c.length-fails.length+'/'+c.length);if(fails.length)console.log(fails);assert(!fails.length)
async function art(){
 const items=new Map(),dirs=new Set()
 const vault={getFiles:()=>[...items.values()],getAbstractFileByPath:p=>items.get(p)||null,adapter:{exists:async p=>items.has(p)||dirs.has(p)},createFolder:async p=>dirs.add(p),create:async (p,content)=>items.set(p,{path:p,extension:'svg',content}),read:async f=>f.content,process:async(f,cb)=>{f.content=cb(f.content)}}
 const old=vm.runInContext(`(()=>{const fresh=defaultArt14.Quadrinhos;defaultArt14.Quadrinhos=["M2 4H22V20H2Z M2 10H22 M9 10V20",5];const old=placeholder271("Quadrinhos","rectangle","#ef80ad");defaultArt14.Quadrinhos=fresh;return old})()`,ctx)
 const saved={path:'Sistema/Capas/Quadrinhos.svg',extension:'svg',content:old},custom={path:'Sistema/Capas/Quadrado/Quadrinhos.svg',extension:'svg',content:'personalizado'}
 items.set(saved.path,saved);items.set(custom.path,custom)
 await a.syncArt271(vault);await a.syncArt271(vault)
 assert.equal(items.size,33);assert(saved.content.includes('#e36bce'));assert.equal(custom.content,'personalizado')
 console.log('Mídias, paleta, filtros, estatísticas, migração e 33 SVGs: OK')
}
art().catch(e=>{console.error(e);process.exitCode=1})

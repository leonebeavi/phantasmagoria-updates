const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const notices=[],stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{},Notice:class{constructor(s){notices.push(s)}}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,notices})
const file=process.argv[2]||'main.321.js';vm.runInContext(fs.readFileSync(file,'utf8'),ctx)
;(async()=>await vm.runInContext(`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const m=(format,type='work')=>({m:{format,type,tags:['tema/terror']}})
 for(const [format,shelf,stock] of [['Livro','Livros','Tenho'],['Mangá','Mangás','Tenho'],['Quadrinho','Quadrinhos','Tenho'],['Anime','Anime','Todos'],['Série','Filmes','Todos'],['Filme','Filmes','Todos'],['Jogo','Jogos','Tenho'],['Podcast','Outros','Todos'],['Audiolivro','Livros','Todos']])eq(themeShelf321(m(format),'Terror'),{shelf,collection:stock,query9:'#terror'})
 eq(themeShelf321(m('Mangá','collection'),'Gótico'),{shelf:'Mangás',collection:'Tenho',query9:'#gotico'})
 eq(themeShelf321({m:{type:'work',format:'Filme',anime174:true}},'Curto'),{shelf:'Anime',collection:'Todos',query9:'#curto'})
 assert.equal(themeShelf321(m('Livro'),'tag-desconhecida'),null)
 const f={path:'Phantasmagoria.md',extension:'md'},home={el:{isConnected:true},homeSource321:f.path,tab:'Estante',shelf:'Livros',query9:'antiga',collection:'Wishlist',author126:'Autor',theme30:['Drama'],status:states[0],format8:'Livro',favShelf160:true,prefKey30:'Estante|Livros'},reader={el:{isConnected:true},path:'Obras/Ficticia.md',native:{},tab:'Início'},other={...home,el:{isConnected:true}}
 const leaf={view:{containerEl:{contains:el=>el===home.el}}},args=[],drawn=[]
 const core={size:60,settings:{filters630:{profiles18:{Estante:{'Mangás':{sort8:'creator',collection:'Wishlist',format8:'Mangá',status:states[1],favShelf160:true}}}},viewPrefs30:{'Estante|Mangás':{sort8:'az',query9:'busca anterior',status:states[2],collection:'Wishlist',favShelf160:true,theme30:['Drama']}}},panels:new Set([reader,other,home]),app:{vault:{getAbstractFileByPath:p=>p===f.path?f:null}},openResource:async(f,o)=>{args.push([f.path,o]);return leaf},draw:p=>{restorePrefs30(core,p,[],[],p.skipPrefs30);delete p.skipPrefs30;Object.assign(p,shelfValues21([],p).out);drawn.push(p)},save(){}}
 await openThemeShelf321(core,m('Mangá','collection'),'Terror')
 eq(args,[['Phantasmagoria.md',{mode:'preview',forceMode:true}]])
 assert.equal(drawn[0],home);assert.equal(reader.path,'Obras/Ficticia.md');assert.equal(other.query9,'antiga')
 eq([home.shelf,home.query9,home.collection,home.sort8,home.status,home.format8,home.author126,home.favShelf160,home.theme30],['Mangás','#terror','Tenho','az','','','',false,[]])
 assert(matchesShelf21({format:'Mangá',owned:true},home));assert(!matchesShelf21({format:'Mangá',wishlist:true},home));assert(!matchesShelf21({format:'Livro',owned:true},home))
 assert(matchThemes30(m('Mangá').m,home.query9));assert(!matchThemes30({tags:['tema/drama']},home.query9))
 await openThemeShelf321(core,m('Anime'),'Curto');eq([home.shelf,home.collection,home.query9],['Anime','Todos','#curto'])
 // Reopening the home note must work even when the markdown processor is not yet mounted.
 core.panels.delete(home);setTimeout(()=>core.panels.add(home),100);await openThemeShelf321(core,m('Livro'),'Gótico');eq([home.shelf,home.collection,home.query9],['Livros','Tenho','#gotico'])
 assert.equal(notices.length,0);clearTimeout(core.prefTimer30)
 const result=selfCheck(),failed=result.filter(x=>!x[1]);assert.equal(failed.length,0,JSON.stringify(failed))
 console.log('PASS: navegação real para Início, painel correto, tipo e acervo, filtro de tema, sem filtros antigos, espera de montagem, '+result.length+'/'+result.length+' testes internos')
})()`,ctx))().catch(e=>{console.error(e);process.exitCode=1})

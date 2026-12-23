'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.341.js','utf8')
const notices=[]
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{constructor(s){notices.push(s)}},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,notices})
vm.runInContext(src,ctx)
;(async()=>{await vm.runInContext(`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const f={path:'Phantasmagoria.md',extension:'md'}
 const makeLeaf=()=>{const key={};return {key,view:{file:f,containerEl:{contains:el=>el.key===key}}}}
 const left=makeLeaf(),right=makeLeaf(),makePanel=l=>({el:{key:l.key,isConnected:true,getClientRects:()=>[{}]},tab:'Início',stack:[],sub:'Visão Geral'})
 const a=makePanel(left),b=makePanel(right)
 const conf={shelf:'Livros',authorShelf1712:'Mangás',collectionShelf252:'Quadrinhos',mediaTabs21:true,profiles18:{Estante:{Livros:{sort8:'creator',collection:'Tenho'},Mangás:{sort8:'old',collection:'Wishlist',format8:'Mangá',favShelf160:true}},Autores:{Mangás:{order160:'Mais Obras'}},Coleções:{Quadrinhos:{co9:'Nota'}}}}
 const core={app:{vault:{getAbstractFileByPath:p=>p===f.path?f:null},workspace:{getLeavesOfType:()=>[left,right]}},size:24,settings:{filters630:conf,viewPrefs30:{'Estante|Livros':{query9:'velha busca',collection:'Wishlist'},'Estante|Mangás':{query9:'outra',collection:'Wishlist',sort8:'az',favShelf160:true,theme30:['Comédia']},'Autores|Mangás':{authorQ160:'velho',order160:'A – Z'},'Coleções|Quadrinhos':{cg9:'velho',co9:'A – Z'}},lastMedia30:{Estante:'Jogos',Autores:'Livros'},viewSearch319:{Estante:'antiga',Autores:'antiga'}},panels:new Set([a,b]),save(){},openResource:async()=>left,draw(p){restoreHomeRoute341(this,p);restorePrefs30(this,p,[],[],p.skipPrefs30);delete p.skipPrefs30;this.last=p;this.draws=(this.draws||0)+1}}
 const initial=(p,tab)=>{clearHomeRoute341(core,p);initialDashboard341(core,p,tab,[],[]);core.draw(p)}
 // Top-level navigation never restores last visited media or temporary filters.
 initial(a,'Estante');assert.equal(a.shelf,'Livros');assert.equal(a.collection,'Tenho');assert.equal(a.sort8,'creator');assert.equal(a.query9,'');eq(a.theme30,[])
 a.shelf='Jogos';a.query9='zelda';a.status=states[0];savePrefs30(core,a,[],[])
 initial(a,'Autores');assert.equal(a.authorShelf1712,'Mangás');assert.equal(a.order160,'Mais Obras');assert.equal(a.authorQ160,'')
 initial(a,'Coleções');assert.equal(a.collectionShelf252,'Quadrinhos');assert.equal(a.co9,'Nota');assert.equal(a.cg9,'')
 initial(a,'Estante');assert.equal(a.shelf,'Livros');assert.equal(a.query9,'')
 // Within a tab the current search is carried to the next medium, not reset.
 a.query9='#terror';savePrefs30(core,a,[],[])
 const query=a.query9;Object.assign(a,preset630('Estante',[],{...conf,shelf:'Mangás'}),{query9:query});core.draw(a)
 assert.equal(a.query9,'#terror');assert.equal(a.shelf,'Mangás');assert.equal(a.collection,'Wishlist')
 // Tag click takes precedence over configured initial tab, temporary filters and stock.
 const manga={f:{path:'Obras/Volume.md'},m:{type:'work',format:'Mangá',tags:[tag30('Terror')],owned:true}}
 await openThemeShelf321(core,manga,'Terror')
 assert.equal(a.tab,'Estante');assert.equal(a.shelf,'Mangás');assert.equal(a.query9,'#terror');assert.equal(a.collection,'Tenho');assert.equal(a.sort8,'old');assert.equal(a.favShelf160,false);eq(a.theme30,[]);assert.equal(b.tab,'Início')
 assert(matchThemes30(manga.m,a.query9,a.theme30)&&matchesShelf21(manga.m,a))
 assert(!matchesShelf21({...manga.m,owned:false,wishlist:true},a))
 // Re-created code-block panel may omit ctx.sourcePath; only the matching leaf qualifies.
 a.el.isConnected=false;core.panels.delete(a)
 const c=makePanel(left);core.panels.add(c);core.draw(c)
 assert.equal(c.tab,'Estante');assert.equal(c.query9,'#terror');assert.equal(c.collection,'Tenho')
 c.query9='#grotesco';savePrefs30(core,c,[],[]);c.el.isConnected=false;core.panels.delete(c)
 const d=makePanel(left);core.panels.add(d);core.draw(d);assert.equal(d.query9,'#grotesco')
 // New tag changes route; film media is not filtered as physical stock, accented tags normalize.
 const film={m:{type:'work',format:'Filme',tags:[tag30('Mistério')]}}
 await openThemeShelf321(core,film,'Mistério');assert.equal(d.shelf,'Filmes');assert.equal(d.collection,'Todos');assert.equal(d.query9,'#misterio');assert(matchThemes30(film.m,d.query9))
 // When there are multiple renders of the same page, the last visible instance is selected.
 const hidden=makePanel(left);hidden.el.getClientRects=()=>[];core.panels.add(hidden)
 await openThemeShelf321(core,manga,'Terror');assert.equal(d.query9,'#terror');assert.equal(hidden.tab,'Início')
 initial(d,'Autores');assert.equal(d.authorShelf1712,'Mangás');assert.equal(d.authorQ160,'')
 const next=makePanel(left);core.draw(next);assert.equal(next.tab,'Início') // old tag route cannot revive after main nav
 // Rapid clicks and asynchronous open: only the latest tag is applied.
 let release;core.openResource=()=>new Promise(resolve=>{release=resolve})
 const stale=openThemeShelf321(core,manga,'Terror'),oldRelease=release
 const fresh=openThemeShelf321(core,film,'Mistério'),newRelease=release
 newRelease(left);await fresh;oldRelease(left);await stale
 assert.equal(d.shelf,'Filmes');assert.equal(d.query9,'#misterio')
 clearTimeout(core.prefTimer30);assert.equal(notices.length,0)
 const results=selfCheck();assert.equal(results.filter(x=>!x[1]).length,0)
 console.log('PASS navegação principal, busca entre mídias, temas no acervo, remount, aba correta, cliques concorrentes; '+results.length+'/'+results.length+' funções internas')
})()`,ctx)})().catch(e=>{console.error(e);process.exitCode=1})

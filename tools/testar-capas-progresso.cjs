const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(require.resolve('../core/main.js'),'utf8')
const {collectionArt1715:choose,seasonFront976:season,collectionFront1026:front,bindArt1026:bind}=new Function('require','module',src+'\nreturn {collectionArt1715,seasonFront976,collectionFront1026,bindArt1026}')(name=>name==='obsidian'?new Proxy({},{get:()=>class {}}):require(name),{})
const past='2020-01-01',future='2999-01-01',done='Concluído',pending='Pendente',active='Em andamento'
const work=(volume,status=done,more={})=>({f:{path:'w'+volume},m:{type:'work',format:'Mangá',volume,status,release:past,cover:volume+'.jpg',...more}})
const pick=(vs,more={})=>choose({f:{path:'g'},m:{type:'collection',collectionMode:'serial',...more}},vs,vs[0],x=>!!x.m.cover,'2026-12-31').m.volume
const books=Array.from({length:24},(_,i)=>work(i+1,i<11?done:pending,{wishlist:i>=11}))
assert.equal(pick(books),11)
books[11].m.wishlist=false
assert.equal(pick(books),12)
books[11].m.status=done
assert.equal(pick(books),12)
assert.equal(pick(books.slice(0,12)),1)
assert.equal(pick(books.slice(0,12),{publication222:'ongoing'}),12)
assert.equal(pick(books.slice(0,12),{total:13}),12)
assert.equal(pick([work(1),work(3)]),3)
assert.equal(pick([work(1),work(2),work(3,pending,{release:future})]),2)
assert.equal(pick([work(1,pending),work(2,active)]),2)
assert.equal(pick([work(1,pending),work(2,active,{wishlist:true})]),1)
assert.equal(pick([work(1,pending),work(2,active)],{coverMember273:'w1'}),1)
assert.equal(pick([work(1,pending,{release:future})]),1)
assert.equal(pick([work(1,pending,{wishlist:true})]),1)
assert.equal(pick([work(1,pending,{release:'',releaseStatus:'announced'})]),1)
assert.equal(pick([work(1,pending,{cover:''}),work(2,pending)]),2)
assert.equal(pick([work(1,pending),work(2,done,{format:'Jogo',platinum:true})]),2)
const indie={collectionMode:'independent'}
const pair=[work(1),work(2)]
const event=(s,d)=>'### 2024-01-0'+d+' · Concluído\n<!-- ph6 '+JSON.stringify({season:s,time:'12:15',n:1})+' -->\n'
pair[0].body=event(1,4);pair[1].body=event(1,3)
assert.equal(pick(pair,indie),1)
const app={metadataCache:{getFirstLinkpathDest:p=>({path:p,extension:'jpg'})}}
const show=more=>season(app,{...work(1),body:event(1,2)+event(2,4)+event(3,1),m:{format:'Série',season:1,seasons:{1:2,2:2,3:2},seasonReleases320:{1:past,2:past,3:past},seasonPositions:{1:2,2:2,3:2},showSeasonCovers976:true,seasonCovers976:{1:'a.jpg',2:'b.jpg',3:'c.jpg'},...more}}).seasonArt976
assert.equal(show({}),1)
assert.equal(show({semanticMode:'individual'}),2)
assert.equal(show({format:'Anime',seasonPositions:{1:2,2:0,3:1}}),3)
assert.equal(show({seasonPositions:{1:2,2:0,3:2}}),2)
assert.equal(show({seasonPositions:{1:2,2:2,3:0},seasonReleases320:{3:future}}),2)
assert.equal(show({showSeasonCovers976:false}),undefined)
const rows=[work(1),work(2)]
let draws=0
bind({draw(){draws++}},{el:{isConnected:true}},rows,async f=>event(1,f===rows[0].f?5:1),new AbortController().signal)
pick(rows,indie)
setImmediate(()=>{assert.equal(draws,1);assert.equal(pick(rows,indie),1);console.log('Capas por progresso OK')})
const seriesOnly=work(1,done,{format:'Anime',cover:'',showSeasonCovers976:true,seasons:{1:2},seasonCovers976:{1:'t1.jpg'}})
const group={f:{path:'group'},m:{type:'collection',collectionMode:'serial'}}
assert.equal(front(app,group,[seriesOnly,work(2)],seriesOnly).seasonArt976,1)
assert.equal(front(app,{...group,m:{...group.m,cover:'custom.jpg'}},[seriesOnly],seriesOnly).m.cover,'custom.jpg')
assert.equal(show({seasonPositions:{1:2,2:2,3:0},seasonReleases320:{},seasonReleaseStatus320:{3:'announced'}}),2)

// O filtro de posse e lançamento não deve deixar uma coleção com imagens sem capa.
const wishlist=Array.from({length:8},(_,i)=>work(i+1,done,{wishlist:true,owned:false})).reverse()
assert.equal(pick(wishlist,{total:8,publication222:'ended'}),1)
assert.equal(pick(wishlist,{coverMember273:'w6'}),6)
assert.equal(pick([work(2,pending,{release:future}),work(1,pending,{release:future})]),1)
assert.equal(pick([work(1,pending,{release:future}),work(2,pending,{wishlist:true})]),2)
assert.equal(pick([work(1,pending,{wishlist:true}),work(2,pending)]),2)
assert.equal(pick([work(1,pending,{cover:'',wishlist:true}),work(2,pending,{wishlist:true})]),2)
assert.equal(pick([work(1,pending,{cover:''})]),undefined)
const upcoming={seasonPositions:{},seasonReleases320:{1:future,2:future,3:future}}
assert.equal(show(upcoming),1)
assert.equal(show({...upcoming,format:'Anime',seasonCovers976:{2:'b.jpg'}}),2)
assert.equal(show({...upcoming,seasonReleases320:{1:future,2:past,3:future}}),2)

'use strict'
// Diagnóstico real em vault isolado. A camada HTTP só recebe dados sintéticos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
const stub=String.raw`
// O ciclo é acionado manualmente neste teste, sem temporizador nem dependência de rede.
startDiagnostic995=()=>{}
const store987=new Map(),hits987=[]
// O impresso de teste já tem idioma de edição e precisa consultar o original.
request552=async ({url})=>{
 const q=new URL(url)
 if(q.hostname!=='query.wikidata.org'||!q.searchParams.get('query')?.includes('wdt:P212'))throw Error('Consulta não prevista')
 hits987.push('ISBN · idioma original')
 return {json:{results:{bindings:[]}}}
}
fixtureApp.loadLocalStorage=k=>store987.get(k)
fixtureApp.saveLocalStorage=(k,v)=>store987.set(k,v)
add('tv987','work','Série Exemplo',{format:'Série',language:'pt',tv174:2345,seasons:{1:2},episodeReleaseLocks320:{1:{2:true}}})
add('a987','ph-author','Autoria Exemplo',{personId202:'Q123456'})
const initial987=JSON.stringify([...docs])
d.save=async()=>true
d.rows=()=>[...docs.values()].filter(x=>x.m.type==='work')
d.meta=f=>docs.get(f.path)?.m
fetchCoverURL=async url=>{
 hits987.push(url)
 if(url==='https://api.tvmaze.com/shows/2345')return {id:2345,name:'Série Exemplo',premiered:'2021-01-31'}
 if(url==='https://api.tvmaze.com/shows/2345/seasons')return [{number:1,premiereDate:'2021-01-31',episodeOrder:2}]
 if(url==='https://api.tvmaze.com/shows/2345/episodes')return [{number:1,season:1,airdate:'2021-01-31'},{number:2,season:1,airdate:'2021-02-07'}]
 throw Error('Rota não prevista')
}
items22=async(ids,props)=>{
 hits987.push(ids.join('-')+' '+props)
 const claim=value=>({rank:'normal',mainsnak:{datavalue:{value}}})
 return {Q123456:{id:'Q123456',claims:{P31:[claim({id:'Q5'})],P569:[claim({time:'+1975-01-02T00:00:00Z',precision:11})]}}}
}
Object.assign(window.fixture,{
 tick:()=>cycle987(d),
 async duplicates(seasons,episodes){
  const load=fetchCoverURL
  try{
   fetchCoverURL=async url=>{
    if(url==='https://api.tvmaze.com/shows/2345/seasons')return seasons
    if(url==='https://api.tvmaze.com/shows/2345/episodes')return episodes
    if(url==='https://api.tvmaze.com/shows/2345')return {id:2345,name:'Série Exemplo'}
    throw Error('Rota não prevista')
   }
   const m={type:'work',title:'Série Exemplo',format:'Série',tv174:2345,season:1,
    seasons:{1:4,2:1,3:1},knownEpisodes320:{1:4,2:1,3:1},episodeNames:{1:{4:'Local'}}}
   const data=await episodes174(m)
   const {changes}=await lookup987({m,kind:'tv'},()=>true)
   m.seasonReleases320={1:'2018-01-01'}
   m.episodeReleases={1:{1:'2018-01-01',2:'2018-01-02'}}
   apply174(m,data,true)
   return {data,changes:changes.filter(c=>c.s).map(c=>[c.s,c.e,c.d]),
    season:m.seasonReleases320,episode:m.episodeReleases}
  }finally{fetchCoverURL=load}
 },
 async animeDuplicates(data){
  const load=fetchCoverURL,search=catalog
  const m={type:'work',format:'Anime',title:'Teste',studio174:'Estúdio',count174:3,mal174:123,
   season:1,seasons:{1:3},knownEpisodes320:{1:3},episodeNames:{1:{3:'Local'}}}
  try{
   catalog=async key=>key==='ani31'?[{meta:{title:m.title,mal174:m.mal174}}]:[]
   fetchCoverURL=async url=>{
    if(url!=='https://api.jikan.moe/v4/anime/123/episodes?page=1')throw Error('Rota não prevista')
    return {data}
   }
   return [await episodes174(m),await lookup550(m)]
  }finally{fetchCoverURL=load;catalog=search}
 },
 async interrupt(){
  const before=hits987.length
  await lookup987({m:docs.get('Obras/tv987.md').m,kind:'tv'},()=>hits987.length===before)
  return hits987.slice(before)
 },
 state:()=>({q:queueRead987(d),hits:hits987,tv:Object.values(d.settings.dates550||{}).find(x=>x.evidence987),author:d.settings.life540?.Q123456,untouched:initial987===JSON.stringify([...docs])}),
 plan:async()=>{const raw=await read(docs.get('Obras/tv987.md').f),item=Object.values(d.settings.dates550)[0]
  const plan=plan550(raw,item)
  const changed=raw.replace('"tv174":2345','"tv174":2345,"release":"2098-11-12"')
  if(plan550(changed,item))throw Error('Aceitou revisão obsoleta')
  const conflict=plan550(changed,{...item,revision821:key550(splitDoc(changed).m),changes:[{s:0,e:0,old:'2098-11-12',d:'2098-12-31'}]})
  return {release:plan&&splitDoc(plan.after).m.release,manual:conflict?.manual,held:conflict?.before===conflict?.after}
 }
})
`
const source=program.replace('Object.assign(window.fixture,{inspect:',stub+'\nObject.assign(window.fixture,{inspect:')
async function duplicates(p){
 const a='2021-01-01',b='2021-01-02',c='2021-01-03'
 const seasons=[
  {number:1,premiereDate:a,episodeOrder:4},{number:1,premiereDate:a,episodeOrder:4},
  {number:1,premiereDate:b},{number:2,premiereDate:c,episodeOrder:1},
  {number:2,premiereDate:c,episodeOrder:2},{number:3,episodeOrder:1}
 ]
 const episode=(number,airdate,name,runtime)=>({season:1,number,airdate,name,runtime})
 const episodes=[
  episode(1,a,'Piloto',42),episode(1,a,'Piloto',42),episode(1,b,'Piloto',42),
  episode(2,b,'Dois',30),episode(2,b,'Outro',31),episode(3,c,'Três',35),
  {...episode(3,b,'Especial',2),type:'special'},episode(4,c,'Local'),episode(4,c,'Outro'),
  {season:3,number:1,airdate:c}
 ]
 const test=()=>p.evaluate(([ss,eps])=>fixture.duplicates(ss,eps),[seasons,episodes])
 const result=await test()
 seasons.reverse()
 episodes.reverse()
 assert.deepEqual(await test(),result)
 const {data,changes,season,episode:dates}=result
 assert.deepEqual(data.seasons,{1:4,3:1})
 assert.deepEqual(data.seasonReleases320,{2:c})
 assert.deepEqual(data.episodeReleases,{1:{2:b,3:c},3:{1:c}})
 assert.deepEqual(data.episodeNames,{1:{1:'Piloto',3:'Três'}})
 assert.deepEqual(data.episodeDurations440,{1:{1:{minutes:42,estimated:true},3:{minutes:35,estimated:true}}})
 assert.deepEqual(changes,[[1,2,b],[1,3,c],[2,0,c],[3,1,c]])
 assert.deepEqual(season,{1:'2018-01-01',2:c})
 assert.deepEqual(dates,{1:{1:'2018-01-01',2:'2018-01-02',3:c},3:{1:c}})
 const ep=(mal_id,title,aired)=>({mal_id,title,aired})
 const anime=[ep(1,'Piloto',a),ep(1,'Piloto',a),ep(1,'Piloto',b),
  ep(2,'Dois',c),ep(2,'Dois',c),ep(3,'Local',c),ep(3,'Outro',c)]
 for(const items of [anime,anime.slice().reverse()]){
  const sources=await p.evaluate(xs=>fixture.animeDuplicates(xs),items)
  for(const source of sources){
   assert.deepEqual(source.episodeNames,{1:{1:'Piloto',2:'Dois'}})
   assert.deepEqual(source.episodeReleases,{1:{2:c}})
  }
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:768,height:950}})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.abort())
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await p.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
  await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  await p.evaluate(()=>fixture.inspect())
  const diag=p.locator('.diag230')
  for(const width of [768,1024,390,320]){
   await p.setViewportSize({width,height:850})
   assert.equal(await diag.locator('.auto987,.about988').count(),0)
   assert.doesNotMatch(await diag.innerText(),/Consultas Automáticas/i)
   const sizes=await diag.locator('.dates542').evaluateAll(rows=>rows.map(r=>[r.scrollWidth-r.clientWidth,r.querySelector('button').getBoundingClientRect().height]))
   assert(sizes.length&&sizes.every(([overflow,height])=>overflow<=2&&height>=44),JSON.stringify({width,sizes}))
  }
  assert.deepEqual(await p.evaluate(()=>fixture.state().hits),[])
  assert.equal(await p.evaluate(()=>fixture.state().q.enabled),true)
  await p.evaluate(()=>fixture.tick())
  await p.evaluate(()=>fixture.tick())
  await p.evaluate(()=>fixture.tick())
  const s=await p.evaluate(()=>fixture.state())
  assert.equal(s.q.enabled,true)
  assert(Object.values(s.q.jobs).some(j=>j.kind==='metadata'&&j.state==='checked'))
  assert.deepEqual(s.hits.sort(),['ISBN · idioma original','Q123456 claims','https://api.tvmaze.com/shows/2345','https://api.tvmaze.com/shows/2345/episodes','https://api.tvmaze.com/shows/2345/seasons'])
  assert(s.untouched)
  assert.equal(s.tv.evidence987.fields['release/0/0'],'identified')
  assert.equal(s.tv.evidence987.fields['release/1/0'],'identified')
  assert.equal(s.tv.evidence987.fields['release/1/1'],'identified')
  assert(!s.tv.changes.some(c=>c.e===2),'Verificar o bloqueio manual de episódio')
  assert.equal(s.author.evidence987.fields.born,'identified')
  assert.equal(s.author.born,'1975-01-02')
  assert.deepEqual(await p.evaluate(()=>fixture.plan()),{release:'2021-01-31',manual:true,held:true})
  assert.deepEqual(await p.evaluate(()=>fixture.interrupt()),['https://api.tvmaze.com/shows/2345'])
  await duplicates(p)
  assert.deepEqual(errors,[])
  console.log('Diagnóstico silencioso, toque 320–1024px, TVmaze, Wikidata, prévia, proteção e cancelamento OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

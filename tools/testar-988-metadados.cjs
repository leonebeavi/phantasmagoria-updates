'use strict'
// Dados controlados, identificadores públicos de referência e nenhuma chamada externa.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
const mock=String.raw`
const storage988=new Map(),hits988=[]
fixtureApp.loadLocalStorage=k=>storage988.get(k)
fixtureApp.saveLocalStorage=(k,v)=>storage988.set(k,v)
d.rows=()=>[...docs.values()].filter(x=>x.m.type==='work')
d.meta=f=>docs.get(f.path)?.m
d.save=async()=>true
add('paper','work','Gleipnir Vol. 1',{format:'Mangá',isbn:'9781632367631',creator:'Sun Takeda',status:'Lido',partner240:true,rating:4})
add('novel','work','Casas estranhas',{format:'Livro',isbn:'9788551013137'})
add('pc','work','Exemplo Steam',{format:'Jogo',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/12345/']})
add('movie','work','Filme de teste',{format:'Filme',imdb22:'tt1234567',release:'2020-05-10'})
add('tv','work','Teste do idioma',{format:'Minissérie',tv174:100,release:'2021-01-01'})
add('announced','work','Teste futuro',{format:'Filme',imdb22:'tt1234568',releaseStatus:'announced',release:'2095-03-10'})
add('est','work','Duração estimada',{format:'Filme',imdb22:'tt1234569',release:'2019-02-22',language:'pt',durationEstimated:true})
const snap988=JSON.stringify([...docs])
fetchCoverURL=async url=>{
 hits988.push(url)
 if(url==='https://api.tvmaze.com/shows/100')return {id:100,name:'Teste do idioma',language:'French'}
 throw Error('Rota não prevista')
}
wikiFields988=async(m,source)=>{
 hits988.push(source.property)
 return {fields:{durationMinutes:100,language:'en',rating:5,creator:'Outro',release:'2022',publisher:'Errada'},qid:'Q4111'}
}
Object.assign(window.fixture,{
 start988:async()=>{
  const oldJob={version:1,enabled:true,jobs:{legacy:{state:'checked',due:Date.now()+9000,tries:0}}}
  queueWrite987(d,oldJob)
  for(let n=0;n<3;n++)await cycle987(d)
  const q=queueRead987(d)
  const raw=await read(docs.get('Obras/paper.md').f),m=splitDoc(raw).m
  const plans=proposals988(raw,m,q)
  const asJob=p=>({history460:{change:{path:'Obras/paper.md',...p}}})
  const part=plans.filter(p=>['language','total'].includes(p.key)).map(asJob)
  const [only]=batch501(part),[all]=batch501(plans.map(asJob))
  const other=proposals988(raw,{...m,language:'ja'},q)
  const changed={...m,creator:'Outra pessoa'}
  const wrong=localFields988(changed)
  const [link]=proposals988(await read(docs.get('Obras/pc.md').f),docs.get('Obras/pc.md').m,q)
  const movie=docs.get('Obras/movie.md'),screen=proposals988(await read(movie.f),movie.m,q)
  const tv=docs.get('Obras/tv.md'),language=proposals988(await read(tv.f),tv.m,q)
  const revised=[{originalRelease:'2018-02-01'},{idioma:'en'},{originalLanguage:'fr'},{languageCode:'es'},{durationEstimated:true}]
  for(const edit of revised)if(proposals988(await read(movie.f),{...movie.m,...edit},q).length)throw Error('Revisão incompleta')
  const locked=proposals988(await read(movie.f),{...movie.m,durationUnknown:true},q)
  let repeated=false,conflict=false
  try{batch501([...part,part[0]])}catch{repeated=true}
  try{batch501([...part,asJob({...plans[0],before:raw+'x'})])}catch{conflict=true}
  return {coverage:q.coverage989,enabled:q.enabled,review:totals988(q).review,hits:hits988,summary:totals988(q),privateData:/Texto privado|Nota privada|Obras\/|tt1234567|Sun Takeda|Gleipnir|partner240|shopLinks639/i.test(JSON.stringify(q)),
   untouched:snap988===JSON.stringify([...docs]),fields:plans.map(x=>x.key).sort(),only:splitDoc(only.after).m,all:splitDoc(all.after).m,
   other:other.length,wrong,link:link?.meta988.value,screen:screen.map(x=>x.key).sort(),lang:language[0]?.meta988.value,locked:locked.length,repeated,conflict}
 }
})
`
const source=program.replace('Object.assign(window.fixture,{inspect:',mock+'\nObject.assign(window.fixture,{inspect:')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:840}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.abort())
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  await p.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
  await p.evaluate(({source,icons})=>new Function('icons','touch',source)(icons,true),{source,icons})
  const s=await p.evaluate(()=>fixture.start988())
  assert(s.enabled&&s.untouched&&!s.privateData)
  assert.deepEqual(s.hits.sort(),['P212','P345','https://api.tvmaze.com/shows/100'])
  assert.equal(s.review,5)
  assert.deepEqual(s.coverage['Wikidata/durationMinutes'],{eligible:1,checked:1,proposed:1})
  assert.equal(s.coverage['TVmaze/language'].proposed,1)
  assert.deepEqual([s.summary.ok,s.summary.n],[6,6])
  assert.deepEqual(s.fields,['language','publisher','release','total'])
  assert.equal(s.only.publisher,undefined)
  assert.equal(s.only.release,undefined)
  assert.equal(s.only.total,192)
  assert.equal(s.only.language,'en')
  assert.equal(s.only.languageAuto222,'en')
  assert.equal(s.all.publisher,'Kodansha')
  assert.equal(s.all.rating,4)
  assert.equal(s.all.release,'2019-03-19')
  assert(s.all.partner240)
  assert.equal(s.other,0)
  assert.deepEqual(s.wrong,{})
  assert(s.repeated&&s.conflict)
  assert.equal(s.link,'12345')
  assert.deepEqual(s.screen,['language'])
  assert.equal(s.lang,'fr')
  assert.equal(s.locked,0)
  await p.evaluate(()=>fixture.inspect())
  const diag=p.locator('.diag230')
  assert.match(await diag.innerText(),/Kodansha/)
  assert.doesNotMatch(await diag.innerText(),/100 min/)
  assert.equal(await diag.locator('.about988, .queue988').count(),0)
  assert.equal(await diag.locator('.auto987').count(),0)
  assert.doesNotMatch(await diag.innerText(),/Consultas Automáticas|5\/5 Verificadas/i)
  assert.deepEqual(errors,[])
  console.log('9.8.8 · fila, 5 fichas, prévia, seleção por campo, lote e proteção de conflitos OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

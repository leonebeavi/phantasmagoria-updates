'use strict'
// Diagnóstico real em vault isolado. A camada HTTP só recebe dados sintéticos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fixture=fs.readFileSync(path.join(__dirname,'testar-822-diagnostico.cjs'),'utf8')
const base=fixture.slice(0,fixture.indexOf(';(async()=>'))
const {program,icons,css}=Function('require','__dirname',base+'\nreturn {program,icons,css}')(require,__dirname)
const stub=String.raw`
const store987=new Map(),hits987=[]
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
  const row=p.locator('.diag230 .auto987'),action=row.locator('button[aria-pressed]')
  assert.equal(await action.innerText(),'Ativar')
  for(const width of [768,1024,390,320]){
   await p.setViewportSize({width,height:850})
   const size=await row.evaluate(r=>[r.scrollWidth-r.clientWidth,Math.min(...Array.from(r.querySelectorAll('button'),b=>b.offsetHeight))])
   assert(size[0]<=2&&size[1]>=44,JSON.stringify({width,size}))
  }
  assert.deepEqual(await p.evaluate(()=>fixture.state().hits),[])
  await action.tap()
  await p.waitForFunction(()=>fixture.state().tv||fixture.state().author)
  await p.evaluate(()=>fixture.tick())
  const s=await p.evaluate(()=>fixture.state())
  assert.equal(s.q.enabled,true)
  assert.deepEqual(s.hits.sort(),['Q123456 claims','https://api.tvmaze.com/shows/2345','https://api.tvmaze.com/shows/2345/episodes','https://api.tvmaze.com/shows/2345/seasons'])
  assert(s.untouched)
  assert.equal(s.tv.evidence987.fields['release/0/0'],'identified')
  assert.equal(s.tv.evidence987.fields['release/1/0'],'identified')
  assert.equal(s.tv.evidence987.fields['release/1/1'],'identified')
  assert(!s.tv.changes.some(c=>c.e===2),'Verificar o bloqueio manual de episódio')
  assert.equal(s.author.evidence987.fields.born,'identified')
  assert.equal(s.author.born,'1975-01-02')
  assert.deepEqual(await p.evaluate(()=>fixture.plan()),{release:'2021-01-31',manual:true,held:true})
  await action.tap()
  assert.equal(await p.evaluate(()=>fixture.state().q.enabled),false)
  assert.equal(await action.innerText(),'Ativar')
  assert.deepEqual(await p.evaluate(()=>fixture.interrupt()),['https://api.tvmaze.com/shows/2345'])
  assert.deepEqual(errors,[])
  console.log('9.8.7 · Diagnóstico, toque 320–1024px, TVmaze, Wikidata, prévia, proteção e pausa OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

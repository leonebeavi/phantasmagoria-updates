'use strict'
// Ações reais do editor em cofre de memória. Nenhuma busca externa.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-811-editor.cjs'),'utf8')
const {program,icons,css}=Function('require','__dirname',setup.slice(0,setup.indexOf(';(async()=>'))+'\nreturn {program,icons,css}')(require,__dirname)
const mock=String.raw`
const sample9811='Uma detetive investiga um desaparecimento durante uma viagem no tempo que altera o futuro da humanidade.'
const example9811={name:'Viagem no Tempo',definition:'Mudança temporal que altera o futuro ou o passado.',aliases:['Deslocamento temporal']}
reg.temporal=example9811
for(const i of [0,1,2,4]){
 const x=rows[i]
 x.m.summary=sample9811
 files.set(x.f.path,'---\n'+JSON.stringify(x.m)+'\n---\n')
}
const original9811=JSON.stringify([...files])
window.demo9811={
 themes:s=>themes9811(s).map(x=>x.id),
 tags:(s,extra={})=>tags9811(s,{temporal:example9811,...extra}).map(x=>x.id),
 sample:sample9811,
 manual:(format,title)=>{
  while(opened.length)opened.at(-1).close()
  storage.clear()
  const e=new Entry(d,'obra')
  e.seed1516={format,title}
  e.open()
 },
 clean:()=>JSON.stringify([...files])===original9811,
 open:async i=>{while(opened.length)opened.at(-1).close();await openTags814(d,rows[i].f)}
}
window.fixture.edit(0)
`
const source=program.replace('window.fixture.edit(0)',mock)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1024,320]){
  const p=await browser.newPage({viewport:{width,height:900},hasTouch:width===320})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4000)
  await p.route('**/*',r=>r.abort())
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({source,icons,touch})=>new Function('icons','touch',source)(icons,touch),{source,icons,touch:width===320})
  const query=await p.evaluate(()=>{
   const {themes,tags,sample}=demo9811
   return [themes(sample),tags(sample),themes('A detetive não investiga mais nenhum desaparecimento na sua cidade.'),
    tags('A obra foi escrita sem o recurso da viagem no tempo para alterar o futuro.'),
    tags('O deslocamento temporal de uma família altera o futuro de todos os habitantes.'),
    tags(sample,{outra:{name:'Viagem no Tempo',definition:'Uma mudança no futuro.'}}),
    tags('A viagem no tempo aparece em um trecho breve desta antologia.'),
    tags('A manipulação temporal de uma família altera o passado da cidade.',{antiga:{name:'Manipulação Temporal',mergedInto:'temporal'}})]
  })
  assert.deepEqual(query,[['Mistério','Sci-Fi'],['temporal'],[],[],['temporal'],[],[],['temporal']])
  const modal=p.locator('.modal').last()
  await modal.locator('.themeEditor30 button').first().click()
  const proof=modal.locator('details.suggest9811')
  await proof.locator('summary').click()
  assert.match(await proof.innerText(),/detetive investiga/)
  await proof.getByRole('button',{name:'Selecionar Mistério'}).click()
  assert.equal(await proof.getByRole('button',{name:'Selecionar Mistério'}).count(),0)
  await modal.getByRole('button',{name:'Cancelar',exact:true}).click()
  await p.evaluate(()=>demo9811.open(0))
  await proof.locator('summary').click()
  await proof.getByRole('button',{name:/Selecionar Viagem No Tempo/i}).click()
  assert.match(await modal.locator('.picked811').innerText(),/viagem no tempo/i)
  assert(await p.evaluate(()=>demo9811.clean()))
  await p.evaluate(()=>demo9811.open(1))
  assert.equal(await modal.locator('.suggest9811:visible').count(),0)
  await p.evaluate(()=>demo9811.open(4))
  assert.equal(await p.locator('.suggest9811:visible').count(),0)
  assert(await p.evaluate(()=>demo9811.clean()))
  for(const [format,title,provider] of [['Jogo','Hollow Knight','IGDB'],['Filme','Parasita','TMDB'],['Livro','Hollow Knight',null]]){
   await p.evaluate(([f,t])=>demo9811.manual(f,t),[format,title])
   await modal.locator('.complete121:not(.paste132)').first().click()
   await modal.locator('.meta121').waitFor()
   if(provider){
    await modal.getByRole('button',{name:'Consultar '+provider,exact:true}).waitFor()
    assert.equal(await modal.locator('.source984').count(),1)
   }else assert.equal(await modal.locator('.source984').count(),0)
  }
  assert(await p.evaluate(()=>demo9811.clean()))
  assert.deepEqual(errors,[])
  await p.close()
  console.log('PASS '+width+' · Evidência, herança, negação, aliases, prévia e cancelamento')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

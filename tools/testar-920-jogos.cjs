'use strict'
// CHROME=/caminho/do/chromium node tools/testar-920-jogos.cjs main.js [phantasmagoria.css]
// Cenários sintéticos, sem dados do vault e sem acesso à rede.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
function pick(start,end,after=0){
 const i=source.indexOf(start,after),j=source.indexOf(end,i)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const css=pick('results.createEl(\'style\',{text:`',' const poster158=',source.indexOf('const posters1517='))
const footer=pick(" const foot=card.createDiv({cls:'foot158'})",' return card\n }',source.indexOf('const poster158='))
const resume=pick(' const r=gray160(scrollKey24(dest.createDiv(),\'resume\'', " defer291(r,'resume'")
const hero=pick(" const state=info.createDiv({cls:'p11-state'})"," if(m.date)state.title")
const fixture=`
const results=document.body.createDiv({cls:'ph-home'})
${css}
const grid=results.createDiv({cls:'ph-grid'})
const noop=()=>{},title=x=>x.m.title,cover=noop,markedTitle240=noop,display674=x=>x,scrollKey24=x=>x,gray160=x=>x
const day='2026-01-01'
const taste={evaluate:()=>({score:70,rankScore:70,qualifies:true})}
window.testGame=(changes={},second={},group={},single=false)=>{
 grid.replaceChildren()
 const g={f:{path:'g'},m:{type:'collection',format:'Jogo',collectionMode:'serial',total:2,...group}}
 const item=(n,over)=>({f:{path:String(n)},m:{type:'work',format:g.m.format,title:'Obra '+n,owned:true,collection:'g',volume:n,status:states[2],...over}})
 const x=item(1,{status:states[1],platinum:true,position:67,...changes})
 const rows=single?[x]:[x,item(2,second)],groups=single?[]:[g]
 if(single)delete x.m.collection
 const before=JSON.stringify(rows)
 const m=x.m,target=x,card=grid.createEl('button',{cls:'ph-card poster158'})
 card.style.width=(innerWidth<500?124:148)+'px'
 const plan=homePlan290(rows,groups,()=>false,day,()=>70)
 const dest=results.createDiv(),suggested290=new Map(plan.resume.map(r=>[r.x.f.path,r.reason]))
 const info=results.createDiv(),pr=progress(m)
 { ${footer} }
 { ${resume} }
 { ${hero} }
 const paths=xs=>xs.map(x=>x.f.path)
 const rec=recommendRows370(rows,groups,taste,()=>false,day)
 const next=nextVolume201(rows,day,g.m)
 const row=card.querySelector('.line158'),value=card.querySelector('.pct158')
 return {
   label:row.querySelector('.p7-state').textContent,percent:value?.textContent,tip:value?.title,
   fill:card.querySelector('.track158>div')?.style.width,overflow:row.scrollWidth>row.clientWidth+1||
    !!value&&Math.abs(value.getBoundingClientRect().top-row.querySelector('.p7-state').getBoundingClientRect().top)>7,
   hero:info.textContent,resume:dest.querySelector('.copy650')?.textContent,
   bar:dest.querySelector('.track650>i')?.style.width,
   next:next?.f.path,queue:paths(plan.resume.map(r=>r.x)),buy:paths(plan.buy.map(r=>r.x)),
   recommendations:paths(rec.map(r=>r.x)),oracle:paths(oracle201(rows,day,new Map(groups.map(g=>['g',g.m])))),
   count:collection209(g.m,rows,day).done,ratio:ratio126(m),
   intact:JSON.stringify(rows)===before
 }
}
window.art=()=>{
 const vs=[1,2,3].map(n=>({f:{path:String(n)},m:{type:'work',format:'Jogo',volume:n,status:states[1],platinum:true,position:n===2?67:100}}))
 const group={m:{type:'collection',format:'Jogo'}}
 const current=()=>collectionArt1715(group,vs,vs[0],()=>true,day).f.path
 const first=current()
 vs[2].m.status=states[0]
 return [first,current()]
}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n;(()=>{\n'+fixture+'\n})()})()'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 for(const width of [1100,820,390]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<1000})
  if(process.argv[3])await page.addStyleTag({content:fs.readFileSync(process.argv[3],'utf8')})
  await page.evaluate(({program,touch})=>Function('icons','touch',program)({},touch),{program,touch:width<1000})
  const run=async(...args)=>{
   const r=await page.evaluate(a=>window.testGame(...a),args)
   assert.equal(r.intact,true)
   return r
  }
  for(const n of [67,0,1,99,100,99]){
   const r=await run({position:n})
   assert.equal(r.percent,n+'%')
   assert.equal(r.fill,n+'%')
   assert.equal(r.tip,'Platina · '+n+'%')
   assert.equal(r.label,'Concluído')
   assert.equal(r.overflow,false)
   assert.equal(r.ratio,n/100)
   assert.equal(r.count,1)
   assert(r.hero.includes('Platina · '+n+'%'))
   const target=n===100?'2':'1'
   assert.equal(r.next,target)
   for(const key of ['queue','oracle','recommendations'])assert.deepEqual(r[key],[target],key)
   if(n<100){
    assert.equal(r.bar,n+'%')
    assert(r.resume.includes('Platina')&&r.resume.includes(n+'%'))
   }
  }
  assert.deepEqual(await page.evaluate(()=>window.art()),['2','3'])
  for(const position of [null,'',-1,101]){
   const r=await run({position})
   assert.equal(r.percent,undefined)
   assert.deepEqual(r.queue,['1'])
  }
  assert.deepEqual((await run({position:null,completionPercent:100})).queue,['1'])
  const legacy=await run({position:null,completionPercent:43,platinum:false})
  assert.equal(legacy.percent,'43%')
  assert.deepEqual(legacy.queue,['2'])
  const noGoal=await run({platinum:false,position:null})
  assert.equal(noGoal.percent,undefined)
  assert.deepEqual(noGoal.queue,['2'])
  const campaign=await run({platinum:false})
  assert.equal(campaign.percent,'67%')
  assert.deepEqual(campaign.queue,['2'])
  for(const status of ['Pausado','Abandonado','Pendente']){
   const r=await run({status})
   assert(!r.queue.includes('1'),status)
  }
  assert.equal((await run({status:'Em andamento',position:100})).next,'1')
  assert.deepEqual((await run({}, {owned:false,wishlist:true})).buy,[])
  assert.deepEqual((await run({position:100},{owned:false,wishlist:true})).buy,['2'])
  assert.deepEqual((await run({wishlist:true,owned:false})).queue,[])
  assert.deepEqual((await run({},{},{},true)).queue,['1'])
  assert.deepEqual((await run({position:100},{},{},true)).queue,[])
  assert.equal((await run({},{status:'Em andamento'})).next,'2')
  assert((await run({},{},{collectionMode:'independent'})).oracle.includes('2'))
  const movie=await run({platinum:false,position:null},{},{format:'Filme'})
  assert.deepEqual(movie.queue,['2'])
  const book=await run({platinum:false,position:67,total:120},{},{format:'Livro'})
  assert.equal(book.percent,'100%')
  assert.deepEqual(book.queue,['2'])
  console.log(width,'OK')
  await page.close()
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

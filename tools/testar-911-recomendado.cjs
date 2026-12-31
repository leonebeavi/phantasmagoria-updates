'use strict'
// node tools/testar-911-recomendado.cjs main.js [styles.css]
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
const start=source.indexOf(" if(tab==='Recomendado'){\n const modes=")
const part=source.slice(start,source.indexOf(' // As dates pass',start))
assert(start>0&&part.includes('allRows.sort'))
assert.equal(part.match(/choose9\(controls,/g).length,2)
assert(!part.includes('recommendOrder914'))
const recommendationStyle=part.indexOf(" if(!hasPanelStyle1030(root.ownerDocument,'recommend370'))")
assert(recommendationStyle>part.indexOf('  if(!curationFilterStates904'),'Estilo compartilhado do Recomendado ausente')
const body=part.slice(part.indexOf(' const buyTaste1001='),part.indexOf('  if(!curationFilterStates904'))+'\n }\n'+part.slice(recommendationStyle)
const startCSS=source.indexOf('const activityStyle252=')
const endCSS=source.indexOf('`)',startCSS)
assert(startCSS>0&&endCSS>startCSS,'Estilo compartilhado das atividades ausente')
const activity=source.slice(startCSS,endCSS+2)
const setup=`
const root=document.body.createDiv({cls:'ph-home'})
root.createEl('style',{text:curationCSS900})
${activity}
activityStyle252()
const item=(format,path)=>({m:{format,title:path},f:{path}})
const book=item('Livro','A'),toy=item('LEGO','B'),comic=item('Mangá','C'),fig=item('Figures','D')
const p={recommendMode370:'Todos',curationFilter904:'off',recommendBand372:'Afinidades'},q={},exportButton580={}
let selected580
const works=[],groups=[],today370=date(),scope240={},editions700=[],favorite=()=>false,taste={evaluate:x=>({score:4.2})}
const sequence962=sequenceFilter962(scope240,editions700)
const recommendRows370=()=>[{x:book,score:2.8,reason:'Obras semelhantes',mode:'Comprar'}]
const curationContext900=()=>({map:new Map()}),rarityContext904=()=>({map:new Map([toy,comic,fig].map(x=>[x.f.path,{x}]))})
const cover=()=>{},markedTitle240=()=>{},title=x=>x.m.title,display674=()=>'',action=(host,key)=>{const b=host.createEl('button',{cls:'ph-action'});setIcon(b.createSpan({cls:'ph-icon'}),key);return b},scrollKey24=x=>x,localScroll24=(r,fn)=>fn(),fits=()=>true
`
const checks=`
const saved={filters630:{recommendOrder914:'Maior Preço',profiles18:{Recomendado:{Todas:{recommendBand372:'Alta',recommendOrder914:'Menor Preço'}}}},viewPrefs30:{'Recomendado|Livros':{recommendOrder914:'Menor Preço'}}}
mergeRecommendationPrefs916(saved)
if(saved.filters630.recommendBand372!=='Maior Preço'||saved.filters630.profiles18.Recomendado.Todas.recommendBand372!=='Alta'||saved.viewPrefs30['Recomendado|Livros'].recommendBand372!=='Menor Preço'||JSON.stringify(saved).includes('recommendOrder914'))throw Error('Preferências de Recomendado')
window.prices=(order,state='off')=>{
 for(const [x,price] of [[book,200],[comic,0],[toy,100]])cur900.map.set(x.f.path,{x,offers:[{price,store:'Teste'}]})
 p.recommendBand372=order;p.curationFilter904=state;paint()
 return [...root.querySelectorAll('.recommend370 strong')].map(e=>e.textContent).join('')
}
window.stars=state=>{
 for(const x of [book,comic,toy])cur900.map.set(x.f.path,{x,offers:[{price:100,store:'Teste'}]})
 p.recommendBand372='Afinidades';p.curationFilter904=state;paint()
 return [...root.querySelectorAll('.curationShine900')].map(mark=>{
  const g=mark.querySelector('linearGradient'),fill=mark.querySelector('path').getAttribute('fill')
  if(!g)return getComputedStyle(mark).color==='rgb(225, 183, 103)'?'gold':getComputedStyle(mark).color==='rgb(169, 138, 224)'?'purple':'invalid'
  const colors=[...g.children].map(s=>s.getAttribute('stop-color')).join(',')
  return document.getElementById(g.id)===g&&fill==='url(#'+g.id+')'&&colors==='#e1b767,#e1b767,#a98ae0,#a98ae0'?'both':'invalid'
 })
}
window.smart=()=>{
 for(const [x,opportunity] of [[book,40],[comic,10],[toy,20]]){
  cur900.map.set(x.f.path,{x,id:x.f.path,opportunity,offers:[{price:100}]})
 }
 const rows=curationOrder900(cur900,{bands:[],media:[],themes:[],deferred:[]},buyTaste1001,[])
 const list=(band,state)=>{
  p.recommendBand372=band;p.curationFilter904=state;paint()
  return [...root.querySelectorAll('.recommend370 strong')].map(e=>e.textContent).join('')
 }
 return [rows.map(r=>r.x.f.path).join(''),list('Inteligente','off'),list('Inteligente','rarity'),list('Afinidades','off')]
}
window.check=(band,state)=>{
 p.recommendBand372=band;p.curationFilter904=state;paint()
 return [...root.querySelectorAll('.recommend370>div')].map(el=>[el.querySelector('strong').textContent,getComputedStyle(el.querySelector('.recommendReason370')).color,!!el.querySelector('.recommendScore370')])
}
return [recommendBands911,matchesBand911(NaN,'Sem Afinidade'),matchesBand911(undefined,'Sem Afinidade'),curationMatches904('both',true,false)]
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\nreturn (()=>{\n'+setup+body+checks+'\n})()})()'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 for(const width of [1100,820,390]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<1000})
  if(process.argv[3])await page.addStyleTag({content:fs.readFileSync(process.argv[3],'utf8')})
  const options=await page.evaluate(({program,touch})=>Function('icons','touch',program)({},touch),{program,touch:width<1000})
  assert.deepEqual(options,[['Afinidades','Muito Alta','Alta','Moderada','Baixa','Sem Afinidade','Inteligente','Maior Preço','Menor Preço'],true,true,true])
  const check=(band,state)=>page.evaluate(([b,s])=>window.check(b,s),[band,state])
  const all=await check('Afinidades','off')
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.recommend370>div')].map(row=>{
   const icon=row.querySelector('.other918'),bag=row.querySelector('.buyAction290')
   if(!icon)return !!row.querySelector('.recommendScore370')
   const a=icon.getBoundingClientRect(),b=bag.getBoundingClientRect()
   const styleOf=host=>getComputedStyle(host.querySelector('svg'))
   const shape=styleOf(icon),purchase=styleOf(bag)
   return ['width','height','strokeWidth'].every(k=>shape[k]===purchase[k])&&
    shape.width==='15px'&&parseFloat(shape.strokeWidth)===1.6&&!row.querySelector('.recommendScore370')&&icon.dataset.icon==='shapes'&&icon.getAttribute('aria-hidden')==='true'&&
    getComputedStyle(icon).pointerEvents==='none'&&getComputedStyle(icon).color===getComputedStyle(bag).color&&
    a.bottom<=b.top&&Math.abs(a.left+a.width/2-b.left-b.width/2)<1
  })),[true,true,true,true])
  assert.equal(await page.locator('.other918').count(),2)
  assert.deepEqual(all,[['C','rgb(239, 128, 173)',true],['A','rgb(181, 138, 249)',true],['B','rgb(180, 167, 201)',false],['D','rgb(180, 167, 201)',false]])
  for(const state of ['off','both','rarity'])assert.deepEqual(await check('Sem Afinidade',state),all.slice(2))
  assert.deepEqual(await check('Sem Afinidade','curation'),[])
  assert.deepEqual(await check('Muito Alta','rarity'),[all[0]])
  assert.deepEqual(await check('Alta','rarity'),[])
  assert.deepEqual(await check('Baixa','off'),[all[1]])
  for(const state of ['off','both','curation','rarity']){
   const stars=await page.evaluate(state=>window.stars(state),state)
   const expected=['both','gold','both','purple']
   assert.deepEqual(stars,state==='curation'?expected.slice(0,3):state==='rarity'?[expected[0],...expected.slice(2)]:expected)
  }
  assert.equal(await page.evaluate(()=>window.prices('Menor Preço')),'CBAD')
  assert.equal(await page.evaluate(()=>window.prices('Maior Preço')),'ABCD')
  assert.equal(await page.evaluate(()=>window.prices('Maior Preço','rarity')),'BCD')
  // O mangá incluído pela Raridade (4,2) deve preceder o livro da lista inicial (2,8).
  for(const state of ['off','both','curation','rarity']){
   const ids=await page.evaluate(s=>window.prices('Afinidades',s),state)
   assert.equal(ids,({off:'CABD',both:'CABD',curation:'CAB',rarity:'CBD'})[state])
  }
  assert.deepEqual(await page.evaluate(()=>window.smart()),['ABC','ABCD','BCD','CABD'])
  await page.close()
  console.log(width,'OK')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Estatísticas com fichas e históricos inteiramente sintéticos, sem rede nem vault.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const css=fs.readFileSync(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'),'utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const harness=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn harness')(source,require)
const start=source.indexOf('.ph-home .stats31{display:grid;'),end=source.indexOf('`)',start)
assert(start>0&&end>start)
const test=async ()=>{
 const fixture=(title,format,events,extra={})=>{
  const f={path:title+'.md',body:'---\n{}\n---\n'+events.map(([day,status,meta={},repeat=false])=>
   '### '+day+' · '+(repeat?'Revisita · ':'')+status+'\n<!-- ph6 '+JSON.stringify(meta)+' -->\n').join('\n')}
  return {f,m:{id:title,title,type:'work',status:events.at(-1)?.[1]||'Pendente',format,owned:true,...extra}}
 }
 const first=fixture('A','Livro',[['2026-12-10','Abandonado'],['2027-01-02','Concluído'],['2027-01-08','Concluído',{},true]],{language:'pt',work700:'livro',hub700:true})
 const rows=[
  first,first,fixture('A2','Livro',[],{work700:'livro',hub700:false,status:'Concluído',language:'en'}),
  fixture('B','Jogo',[['2027-01-03','Abandonado'],['2027-01-04','Abandonado',{},true]]),
  fixture('C','Filme',[['2027-01-10','Abandonado'],['2027-03-10','Concluído']]),
  fixture('D','Jogo',[['2027-01-10','Concluído',{id:'platina-teste',u:'%'}]]),
  fixture('E','Livro',[['2027-01-02','Avaliação',{kind:'rating'}]],{status:'Pendente',language:'en',work700:'outro',hub700:true}),
  fixture('F','Série',[],{status:'Abandonado',emptyHistory:true,consumo261:true,date:'2027-01-01'}),
  fixture('G','LEGO',[['2027-01-05','Abandonado']]),
  fixture('H','Mangá',[['2027-01-07','Abandonado']]),
  fixture('I','Quadrinho',[['2027-01-09','Concluído']]),
  fixture('J','Anime',[['2027-01-17','Concluído',{n:12,u:'Episódios'}]]),
  fixture('K','Livro',[['2027-01-18','Pausado']]),
  fixture('L','Jogo',[['2027-01-19','Abandonado',{registration700:true}]])
 ]
 const read=async f=>f.body,ids=xs=>xs.map(x=>x.m.title).sort().join('')
 const compute=async opts=>{
  const data=await statsSummary31(rows,[],{read,...opts})
  return [ids(data.completed),ids(data.abandoned),data.unreadable]
 }
 const host=document.querySelector('.stats31')
 const sample=[...new Set(rows)]
 const render=async (view,period='2027')=>{
  host.empty()
  const p={statsView31:view,period,statsStock31:'Acervo'}
  await statsUI31(host,{app:{},p,core:{settings:{}},rows:sample,works:sample,groups:[],read,open(){},redraw(){},today:'2027-03-17',icon(){}})
  const find=sel=>[...host.querySelectorAll(sel)]
  return {labels:find('.statLabel31').map(x=>x.textContent),outcomes:find('.statOutcome1040').map(x=>[x.firstChild.textContent,x.lastChild.textContent]),
   totals:find('.statOutcome1040>strong').map(el=>{
    const rect=el.getBoundingClientRect(),style=getComputedStyle(el)
    const right=el.parentElement.getBoundingClientRect().right
    const legend=el.parentElement.nextElementSibling?.nextElementSibling
    const sum=legend?.matches('.statLegend31')?[...legend.querySelectorAll('strong')].reduce((n,x)=>n+Number(x.textContent.replaceAll('.','')),0):0
    return {color:style.color,fill:style.webkitTextFillColor,aligned:Math.abs(rect.right-right)<0.5,consistent:el.textContent===sum.toLocaleString('pt-BR')}
   }),
   actions:find('.statOutcome1040 + .statBand31 button').map(x=>x.getAttribute('aria-label')),
   overflow:find('.statOutcome1040,.statOutcome1040 + .statBand31,.statOutcome1040 + .statBand31 + .statLegend31 button').some(x=>x.scrollWidth>x.clientWidth+1)}
 }
 window.renderStats1040=render
 return {
  january:await compute({range:'2027-01'}),year:await compute({range:'2027'}),all:await compute({}),
  custom:await compute({range:'custom',since:'2026-12',until:'2027-01',registrations:true}),
  languages:['pt','en','pt-BR','ja','', 'Inglês'].map(language=>statLanguage1040({format:'Livro',language}))
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
  await page.setContent('<body class="theme-dark"><main class="ph-home"><div class="stats31"></div></main></body>')
  await page.addStyleTag({content:'*{box-sizing:border-box}body{font:14px sans-serif;background:#100f0f;color:#cecdc3}'+css+'\n'+source.slice(start,end)})
  // Reproduz um tema que dá cor de destaque ao texto forte no iPad.
  await page.addStyleTag({content:'.ph-home h4 strong{color:#b58af9!important;-webkit-text-fill-color:#b58af9!important}'})
  const program=harness+'\nobs.parseYaml=JSON.parse;\n;return (async()=>{\n'+source+'\n;return ('+test.toString()+')()})();'
  const data=await page.evaluate(code=>Function('icons','touch',code)({},true),program)
  assert.deepEqual(data.january,['AIJ','BCH',0])
  assert.deepEqual(data.year,['ACIJ','BCH',0])
  assert.deepEqual(data.all,['ACIJ','ABCFH',0])
  assert.deepEqual(data.custom,['AIJ','ABCH',0])
  assert.deepEqual(data.languages,['Português','Inglês','Português','Japonês','Não informado','Inglês'])
  const render=(view,period)=>page.evaluate(([v,p])=>window.renderStats1040(v,p),[view,period])
  for(const width of [640,390,320]){
   await page.setViewportSize({width,height:1100})
   const checkTotals=({totals},n)=>{
    assert.equal(totals.length,n)
    for(const t of totals)assert.deepEqual(t,{color:'rgb(255, 255, 255)',fill:'rgb(255, 255, 255)',aligned:true,consistent:true})
   }
   const activity=await render('Atividade')
   checkTotals(activity,3)
   assert.deepEqual(activity.outcomes,[['Mídias · Atividade','9'],['Concluídas por Mídia','4'],['Abandonadas por Mídia','3']])
   assert(!activity.overflow)
   assert(activity.labels.includes('Janeiro')&&activity.labels.includes('Março')&&!activity.labels.includes('01/2027'))
   assert(activity.actions.includes('Abandonadas · Jogos · 1 de 3'))
   assert(activity.actions.includes('Concluídas · Filmes · 1 de 4'))
   const overview=await render('Visão Geral')
   checkTotals(overview,2)
   assert.deepEqual(overview.outcomes,[['Mídias · Atividade','9'],['Concluídas por Mídia','4']])
   assert(!overview.overflow)
   const empty=await render('Atividade','2024')
   checkTotals(empty,3)
   assert.deepEqual(empty.outcomes,[['Mídias · Atividade','0'],['Concluídas por Mídia','0'],['Abandonadas por Mídia','0']])
   assert.equal(empty.actions.length,0)
   const month=await render('Visão Geral','2027-01')
   checkTotals(month,2)
   assert.equal(month.outcomes[1][1],'3')
   const stock=await render('Acervo')
   assert(stock.labels.includes('Português')&&stock.labels.includes('Inglês')&&!stock.labels.includes('en'))
  }
  console.log('Estatísticas OK · períodos, edições, revisitas, desfechos, idiomas, cor e alinhamento dos totais em três larguras')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

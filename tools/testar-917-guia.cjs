'use strict'
// node tools/testar-917-guia.cjs main.js [styles.css]
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
const start=source.indexOf('const guide917=this.settings.')
const end=source.indexOf('finishLocalScroll24(p,scrollTicket));',start)
assert(start>0&&end>start)
const home=source.slice(start,end)+'finishLocalScroll24(p,scrollTicket));'
const fixture=`
const root=document.body.createDiv({cls:'ph-home'}),p={md:{}},scope240={full:new Set(['partner'])}
const notes=Array.from({length:12},(_,i)=>({f:{path:'note'+i},m:{date:'2025-01-01'}}))
const groups=[{m:{type:'collection',format:'Mangá',collectionMode:'serial'},f:{path:'group'}}]
const work=(path,at,m={})=>({f:{path,basename:path},m:{type:'work',title:path,format:'Livro',rating:4,date:'2020-01-01',ratedAt625:Date.parse(at),...m}})
const works=[work('old','2026-12-30'),work('early','2026-12-29'),work('late','2020-01-01'),work('partner','2026-12-31'),work('one','2026-12-28',{format:'Mangá',collection:'group',volume:1}),work('two','2026-12-27',{format:'Mangá',collection:'group',volume:2}),work('fallback','2026-12-01',{rating:2}),work('show','2021-01-01',{format:'Série',rating:3.4})]
const rating=(date,time,value=4)=>ratingBlock450(date,time,null,value)
const bodies={old:rating('2019-01-01','18:01'),early:rating('2026-12-01','08:02'),late:rating('2026-12-01','08:03')+rating('2018-01-01','10:00'),partner:rating('2026-12-30','08:02'),one:rating('2026-12-02','18:01'),two:rating('2026-12-03','18:01'),show:ratingBlock450('2026-12-01','08:00',null,3.5,1)}
const title=x=>x.f.path,cover=()=>{},open=()=>{},go=()=>{},recentMore452=()=>{},activityCard252=()=>{},deferScroll24=()=>{},yield24=async()=>{}
const cached=async f=>'---\\n{}\\n---\\n'+(bodies[f.path]||'')
const before=JSON.stringify(works)
const render=()=>new Promise(resolve=>{
 root.empty()
 const finishLocalScroll24=()=>resolve()
 ;(function(){
`+home+`
 }).call({settings:{}})
})
const names=n=>[...root.querySelectorAll('[data-rating447="'+n+'"] .ratingArt447')].map(x=>x.getAttribute('data-theme-tip443'))
await render()
const first=names(4),legacy=names(2),seriesNames=names(3.5)
bodies.old=rating('2026-12-04','10:00')
await render()
return [first,legacy,seriesNames,names(4),before===JSON.stringify(works)]
`
const program=harness+'\nobs.parseYaml=JSON.parse;return (async()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\nreturn (async()=>{\n'+fixture+'\n})()})()'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 for(const width of [1100,820,390]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<1000})
  if(process.argv[3])await page.addStyleTag({content:fs.readFileSync(process.argv[3],'utf8')})
  const actual=await page.evaluate(({program,touch})=>Function('icons','touch',program)({},touch),{program,touch:width<1000})
  assert.deepEqual(actual,[['two','late','early'],['fallback'],['show'],['old','two','late'],true])
  await page.close()
  console.log(width,'OK')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

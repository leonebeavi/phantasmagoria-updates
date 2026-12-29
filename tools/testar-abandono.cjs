// Regressão das fichas em Chromium. Usa apenas exemplos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
function pick(start,end,after=0){
 const i=source.indexOf(start,after),j=source.indexOf(end,i)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const fixture=`
const results=document.body.createDiv({cls:'ph-home'}),root=results
${pick("results.createEl('style',{text:`",' const poster158=',source.indexOf('const posters1517='))}
const G='#72bfad',B='#bbb',stamp=d=>d,noop=()=>{},lookup=noop,hoverThemes30=noop,cover=noop,face160=noop,reveal=noop,scrollKey24=x=>x
${pick('const icon=(e,key,color)=>',' const action=(bar,key,label,fn)=>')}
${pick('const gray160=','const toggle160=')}
${pick('const field=(host,key,text,color,fn,ic)=>','const cards207=')}
const hasX=el=>!!el.querySelector('[data-icon="x"][aria-hidden="true"] svg')
const hasArc=el=>!!el.querySelector('.p7-arc')
const color=el=>getComputedStyle(el).color
const red='rgb(237, 129, 149)'
const test=(ok,msg)=>{if(!ok)throw Error(msg)}
function book(status,editions=false){
 const m={type:'work',format:'Livro',status,total:200,position:50},x={m},set700=editions,f={path:'sample'}
 const entry=status=>({status,date:'2025-01-01',data:{status,u:'Páginas',n:50,total:200,edition700:'A'}})
 const rows=[entry('Em andamento'),entry('Abandonado')]
 if(editions){m.edition700='A';m.work700='set';delete m.position}
 const sym='book',col='#aaa'
 ${pick(" const hero=root.createDiv({cls:'ph-hero workHero520'})"," caption(info);")}
 ${pick(" const meta=info.createDiv({cls:'p7-fields'}),pr=progress(m);"," if(durationField30(meta,m,field")}
 ${pick(' if(pageValue704){',' if(!rows.length&&!m.started')}
 const value=meta.querySelectorAll('.p7-value')[1],other=gray160(root.createDiv(),x)
 const isDrop=status==='Abandonado'
 test(!hero.querySelector('.wish160'),'capa da ficha')
 test(other.classList.contains('wish160')===isDrop,'outras páginas')
 test(value.textContent.trim()==='50 / 200','quantidade')
 test(hasX(value)===isDrop&&hasArc(value)!==isDrop,'ícone de progresso')
 test((color(value)===red)===isDrop,'cor do progresso')
 if(isDrop){
  const cross=value.querySelector('[data-icon="x"]')
  test(color(cross)===red&&cross.offsetWidth>0&&cross.offsetHeight>0,'X visível')
  test(cross.getBoundingClientRect().right<=value.querySelector('span:not(.ph-icon)').getBoundingClientRect().left+1,'ordem do X')
 }
 const holder=root.createDiv({cls:'ph-events'})
 for(const rec of rows){
  ${pick(" const card=scrollKey24(holder.createDiv({cls:'ph-event'}),'history'", " action(header,'pencil',ratingEvent450(rec)")}
  const dropped=rec.status==='Abandonado'
  test(hasX(row)===dropped&&hasArc(row)!==dropped,'histórico independente da situação atual')
  test(row.lastElementChild.textContent==='p. 50 / 200','progresso do registro')
  test((color(row.lastElementChild)===red)===dropped,'cor do registro')
  if(dropped)test(color(row.querySelector('strong'))===red,'cor do abandono')
 }
}
book('Abandonado')
book('Em andamento')
book('Abandonado',true)
book('Pausado')
{
 const a={m:{died:'2000-01-01'}},card=root.createDiv()
 ${pick('const inactive543=a=>',' const avatar160=')}
 ${pick(" if(inactive543(a))card.classList.add("," card.onclick=fn;card.style.setProperty('--hue',G)")}
 ${pick(" const hero=root.createDiv({cls:'bio160'})"," const side=hero.createDiv()")}
 test(card.classList.contains('wish160')&&!portrait35.classList.contains('wish160'),'retrato')
}
{
 const hero=root.createDiv(),info209={status:'Abandonado',shade:1}
 ${pick(" const art=hero.createDiv({cls:'ph-art'})"," cover(art,collectionArt1715")}
 test(!art.classList.contains('wish160'),'coleção')
}
`
const program=harness+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n;(()=>{\n'+fixture+'\n})()})()'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [1100,820,390]){
   const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<1000})
   await page.addStyleTag({content:fs.readFileSync(process.argv[3]||'phantasmagoria.css','utf8')})
   await page.evaluate(({program,touch})=>Function('icons','touch',program)({x:[['path',{d:'M6 6l12 12M6 18L18 6'}]]},touch),{program,touch:width<1000})
   await page.close()
  }
  console.log('OK · Fichas, capas externas, edições, retomada e histórico')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

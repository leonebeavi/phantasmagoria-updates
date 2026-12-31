'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const {chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
assert(!source.includes("Histórico da Mídia"))
assert(source.includes("['Autoria',result.contributions.authors]"))
const start=source.indexOf('function affinitySettings400(')
const end=source.indexOf('\n}\n',start)+3
assert(start>=0&&end>start)
const renderer=source.slice(start,end)
function structural(){
 const element=(tag='div',o={})=>({tag,text:o.text,cls:o.cls||'',children:[],ownerDocument:{createElementNS:(ns,tag)=>element(tag)},setAttribute(k,v){this[k]=v},appendChild(child){this.children.push(child)},createEl(tag,o){const e=element(tag,o);this.children.push(e);return e},createDiv(o){return this.createEl('div',o)},addClass(...cs){this.cls+=' '+cs.join(' ')}})
 let called=0
 const button=(h,text,cb)=>{const e=h.createEl('button',{text});e.click=cb;return e}
 const fn=new Function('button','predictorData400','affinityLab400','predictionSettings400','return '+renderer)(button,()=>({samples:{me:Array(148),partner:Array(8)}}),()=>called++,()=>({}))
 for(const show of [true,false]){
  const host=element()
  fn(host,{settings:{}},null,[],[],{},show)
  const panel=host.children[0]
  assert.equal(panel.children.length,2)
  assert.equal(panel.children[0].children.length,show?2:1)
  assert.equal(panel.children[0].children[0].children[2].children[0].text,'148')
  if(show)assert.equal(panel.children[0].children[1].children[2].children[0].text,'8')
  assert(panel.children[0].children[0].cls.includes('moon9815'))
  if(show)assert(panel.children[0].children[1].cls.includes('sun9815'))
  assert.equal(panel.children[1].text,'Diagnóstico Preditivo')
  panel.children[1].click()
 }
 assert.equal(called,2)
 assert(css.includes('color:#cfb6ff!important;-webkit-text-fill-color:#cfb6ff!important'))
 assert(css.includes('@media(max-width:520px){.affinitySettings971{grid-template-columns:minmax(0,1fr)}'))
 console.log('OK: estrutura, ação, dois perfis, regras de contraste e responsividade.')
}
async function main(){
 structural()
 if(process.env.STRUCTURAL_ONLY971==='1')return
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [700,521,375,320,290]){
  const page=await b.newPage({viewport:{width,height:240}})
  await page.setContent('<style>:root{--background-primary:#111;--background-modifier-border:#383838;--text-muted:#aaa;--text-normal:#ddd}body{background:#111;color:#ddd;font:13px Arial;margin:16px}button{background:#171717;color:#999;border:1px solid #333;box-sizing:border-box}#host{max-width:640px;margin:auto}'+css+'</style><div id="host"></div>')
  await page.evaluate(renderer=>{
   HTMLElement.prototype.createEl=function(tag,o={}){const e=document.createElement(tag);if(o.cls)e.className=o.cls;if(o.text!=null)e.textContent=o.text;this.append(e);return e}
   HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
   HTMLElement.prototype.addClass=function(...cs){this.classList.add(...cs)}
   const button=(h,title,cb)=>{const e=h.createEl('button',{text:title});e.addEventListener('click',cb);return e}
   const predictorData400=()=>({samples:{me:Array(148),partner:Array(8)}})
   const affinityLab400=()=>{window.opened=true}
   const predictionSettings400=()=>({})
   new Function('button','predictorData400','affinityLab400','predictionSettings400','return '+renderer)(button,predictorData400,affinityLab400,predictionSettings400)(document.getElementById('host'),{settings:{}},null,[],[],{},true)
  },renderer)
  const panel=page.locator('.affinitySettings971')
  assert.equal(await panel.locator('.affinitySample971').count(),2)
  assert.equal(await panel.locator('.affinitySampleValue971 strong').allTextContents().then(x=>x.join(',')),'148,8')
  assert.equal(await panel.locator('.affinityAutoBadge970').count(),0)
  const r=await panel.boundingBox(),host=await page.locator('#host').boundingBox()
  const end=await panel.locator('.affinityDiagnostic971').boundingBox()
  assert(Math.abs(r.x-host.x)<1&&Math.abs(r.width-host.width)<1)
  assert(Math.abs((end.x+end.width)-(host.x+host.width))<1)
  if(width>520){
   assert.equal(r.height,44,'Manter os dois perfis e a ação na mesma faixa compacta')
  }
  const profiles=await panel.locator('.affinitySample971').evaluateAll(cards=>cards.map(el=>{
   const read=q=>getComputedStyle(el.querySelector(q))
   const label=read('.affinitySampleLabel971'),num=read('strong'),suffix=read('.affinitySampleValue971 span')
   const icon=el.querySelector('svg')
   const surface=getComputedStyle(el)
   return {bg:surface.backgroundColor,border:surface.borderColor,borderWidth:surface.borderWidth,colors:[read('svg').stroke,label.color,num.color,suffix.color],
    fonts:[label.fontSize,num.fontSize,suffix.fontSize],symbol:icon.querySelector('path').getAttribute('d'),
    decorative:icon.getAttribute('aria-hidden'),clipped:el.scrollWidth>el.clientWidth+1}
  }))
  assert.notEqual(profiles[0].symbol,profiles[1].symbol)
  for(const [i,p] of profiles.entries()){
   assert.equal(p.clipped,false)
   assert.equal(p.decorative,'true')
   assert.equal(p.bg,i?'rgb(36, 28, 19)':'rgb(31, 25, 41)')
   assert.equal(p.border,i?'rgb(105, 77, 45)':'rgb(88, 67, 111)')
   assert.equal(p.borderWidth,'1px')
   assert.deepEqual(p.fonts,['12px','12px','12px'])
   const vivid=i?'rgb(247, 194, 124)':'rgb(202, 172, 255)'
   const soft=i?'rgb(198, 164, 122)':'rgb(178, 155, 204)'
   assert.deepEqual(p.colors,[vivid,vivid,soft,soft])
  }
  const d=panel.getByRole('button',{name:'Diagnóstico Preditivo'})
  assert.equal(await d.evaluate(e=>getComputedStyle(e).color),'rgb(207, 182, 255)')
  assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth))
  const positions=await page.evaluate(()=>[...document.querySelectorAll('.affinitySample971,.affinityDiagnostic971')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}))
  for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){const [a,b,c,d]=positions[i],[e,f,g,h]=positions[j];assert(c<=e||g<=a||d<=f||h<=b,'Elementos se sobrepõem')}
  await d.click();assert(await page.evaluate(()=>window.opened))
  if(process.env.SCREENSHOT971)await panel.screenshot({path:process.env.SCREENSHOT971+'-'+width+'.png'})
  const details=source.slice(source.indexOf('function affinityDetails400('),source.indexOf('function affinityReport401('))
  const helpers=source.slice(source.indexOf('function affinityStyles400('),source.indexOf('function table600('))
  const rendered=await page.evaluate(({details,helpers})=>{
   document.body.replaceChildren()
   class Modal{
    constructor(){this.modalEl=document.body;this.titleEl={setText(){}};this.contentEl=document.body.createDiv()}
    open(){}
   }
   const show=new Function('Modal','utility618','explainSemantic810','percent420',helpers+details+';return affinityDetails400')(Modal,()=>{},()=>{},()=> '5%')
   show({}, {m:{title:'Teste'}},{score:4.5,engine:'unified',base:3.5,confidence:'Alta',similar:4,samples:20,
    entries:[{kind:'pair',label:'Drama + Existencial',delta:-.004,n:8},{kind:'pair',label:'Longo + Sci-Fi',delta:.003,n:18},{kind:'pair',label:'Curto + Drama',delta:-.02,n:26},{kind:'pair',label:'Curto + Existencial',delta:.03,n:16}],
    contributions:{authors:.003,favoriteAuthors:-.004,themes:.7,neighbors:.07,recent:-.15},
    discovery1010:{delta:.53,reference:'Jurassic Park',count:2,mean:5,similarity:.57},
    continuity1000:{delta:.1,n:2,mean:4.5,weight:.2},
    interest600:-.15,penalty:.24,purchaseRisk600:.05,risk600:.05,rankPriority:4.06})
   const detailsRows=[...document.querySelectorAll('.affinityContribution401')].map(row=>{
    const detail=row.querySelector('.affinityContributionDetail401'),label=row.querySelector(':scope > span'),value=row.querySelector(':scope > strong')
    return {name:label.textContent,value:value.textContent,color:value.style.color,fill:!!row.querySelector('.affinityAxis401 span'),
      detail:detail?.textContent||'',gap:detail?detail.getBoundingClientRect().top-label.getBoundingClientRect().bottom:null}
   })
   const pairs=[...document.querySelectorAll('.affinityError401')].filter(row=>row.querySelector(':scope > div > small')).map(row=>({value:row.querySelector(':scope > strong').textContent,color:row.querySelector(':scope > strong').style.color}))
   const precision=new Function(helpers+';return [affinityInk401(.002,3),affinityInk401(-.002,3),affinityInk401(.0002,3),affinityInk401(-.0002,3)]')()
   return {blocks:[...document.querySelectorAll('.affinityBlock401')].map(e=>e.innerText),text:document.body.innerText,fits:document.body.scrollWidth<=innerWidth,detailsRows,pairs,precision}
  },{details,helpers})
  assert(rendered.fits)
  assert(!rendered.blocks[0].includes('Interesses Recentes'))
  assert.match(rendered.blocks[1],/Ajustes de Prioridade.*Interesses Recentes.*Pendências do Acervo.*Risco de Insatisfação/s)
  assert(rendered.text.includes('4.06')&&rendered.text.includes('Prioridade Final'))
  for(const name of ['Autoria','Autores Favoritos']){
   const r=rendered.detailsRows.find(r=>r.name===name)
   assert.equal(r.value,'0.00');assert.equal(r.color,'var(--text-muted)');assert(!r.fill)
  }
  assert.deepEqual(rendered.pairs.slice(0,2),[{value:'0.00',color:'var(--text-muted)'},{value:'0.00',color:'var(--text-muted)'}])
  assert.equal(rendered.pairs[2].value,'-0.02');assert.equal(rendered.pairs[2].color,'rgb(217, 132, 155)')
  assert.equal(rendered.pairs[3].value,'+0.03');assert.equal(rendered.pairs[3].color,'rgb(131, 187, 174)')
  assert.deepEqual(rendered.precision,['#83bbae','#d9849b','var(--text-muted)','var(--text-muted)'])
  const related=rendered.detailsRows.filter(r=>r.name==='Obras Semelhantes')
  assert.equal(related.length,2);assert.equal(related[0].detail,'')
  assert.match(related[1].detail,/Jurassic Park.*57% de similaridade/)
  const history=rendered.detailsRows.find(r=>r.name==='Histórico da Coleção')
  assert.match(history.detail,/2 volumes anteriores/)
  for(const row of [related[1],history])assert(row.gap>=-1&&row.gap<=3,'Subtítulo afastado do indicador: '+row.gap)

  await page.close()
 }
 console.log('OK: Afinidades, contraste, ação, dois perfis e layout responsivo.')
 }finally{await b.close()}
}
function detailLogic(){
 const details=source.slice(source.indexOf('function affinityDetails400('),source.indexOf('function affinityReport401('))
 const helpers=source.slice(source.indexOf('function affinityStyles400('),source.indexOf('function table600('))
 function element(tag='div',o={}){
  return {tag,text:o.text||'',cls:o.cls||'',children:[],style:{setProperty(){}},addClass(c){this.cls+=' '+c},createEl(t,x){const e=element(t,x);this.children.push(e);return e},createDiv(x){return this.createEl('div',x)}}
 }
 const body=element()
 class Modal{constructor(){this.modalEl=element();this.titleEl={setText(){}};this.contentEl=body}open(){}}
 const show=new Function('Modal','utility618','explainSemantic810','percent420',helpers+details+';return affinityDetails400')(Modal,()=>{},()=>{},()=> '5%')
 show({}, {m:{title:'Teste'}},{score:4.5,engine:'unified',base:3.5,confidence:'Alta',similar:4,samples:20,
  entries:[{kind:'pair',label:'Drama + Existencial',delta:-.004,n:8},{kind:'pair',label:'Longo + Sci-Fi',delta:.003,n:18},{kind:'pair',label:'Curto + Drama',delta:-.02,n:26},{kind:'pair',label:'Curto + Existencial',delta:.03,n:16}],
  contributions:{authors:.003,favoriteAuthors:-.004,themes:.7,neighbors:.07,recent:-.15},
  discovery1010:{delta:.53,reference:'Jurassic Park',count:2,mean:5,similarity:.57},continuity1000:{delta:.1,n:2,mean:4.5,weight:.2},
  interest600:-.15,penalty:.24,purchaseRisk600:.05,risk600:.05,rankPriority:4.06})
 const walk=e=>[e,...e.children.flatMap(walk)],all=walk(body),rows=all.filter(e=>e.cls==='affinityContribution401'),get=(name)=>rows.filter(r=>r.children[0].text===name)
 for(const name of ['Autoria','Autores Favoritos']){
  const r=get(name)[0];assert.equal(r.children[2].text,'0.00');assert.equal(r.children[2].style.color,'var(--text-muted)');assert.equal(r.children[1].children.length,0)
 }
 const pairs=all.filter(e=>e.cls==='affinityError401').map(r=>r.children[1])
 assert.deepEqual(pairs.map(e=>[e.text,e.style.color]),[['0.00','var(--text-muted)'],['0.00','var(--text-muted)'],['-0.02','#d9849b'],['+0.03','#83bbae']])
 const reference=get('Obras Semelhantes')
 assert.equal(reference.length,2);assert.equal(reference[0].children.length,3);assert.match(reference[1].children[3].text,/Jurassic Park.*57% de similaridade/)
 assert.match(get('Histórico da Coleção')[0].children[3].text,/2 volumes anteriores/)
 for(const r of [reference[1],get('Histórico da Coleção')[0]])assert.equal(r.children[3].cls,'affinityContributionDetail401')
 const values=new Function(helpers+';return [affinityInk401(.002,3),affinityInk401(-.002,3),affinityInk401(.0002,3),affinityInk401(-.0002,3)]')()
 assert.deepEqual(values,['#83bbae','#d9849b','var(--text-muted)','var(--text-muted)'])
 assert(all.some(e=>e.text==='4.5')&&all.some(e=>e.text==='4.06'))
 assert.match(css,/affinityContribution401\{[^}]*row-gap:1px/)
 assert.match(css,/affinityContribution401>\.affinityContributionDetail401\{grid-column:1\/-1;/)
 console.log('OK: zero visual em duas e três casas, subtítulos vinculados e métricas preservadas.')
}
detailLogic()
if(!process.argv.includes('--logic-only'))main().catch(e=>{console.error(e);process.exitCode=1})

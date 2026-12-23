const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.313.js','utf8')
class El{
 constructor(tag='div',o={}){this.tag=tag;this.text=o.text||'';this.value=o.value??'';this.children=[];this.parentElement=null;this.attrs={...o.attr};this.style={setProperty:(k,v)=>this.style[k]=v,removeProperty:k=>delete this.style[k]};this.classes=new Set((o.cls||'').split(' ').filter(Boolean));this.classList={add:(...x)=>x.forEach(k=>this.classes.add(k)),toggle:(x,y)=>y?this.classes.add(x):this.classes.delete(x),contains:x=>this.classes.has(x),remove:(...x)=>x.forEach(k=>this.classes.delete(k))};this.isConnected=true}
 get options(){return this.children.filter(e=>e.tag==='option')}get childElementCount(){return this.children.length}
 get textContent(){return this.text+this.children.map(e=>e.textContent).join('')}set textContent(v){this.text=v;this.empty(false)}
 createEl(t,o){const e=new El(t,o);this.children.push(e);e.parentElement=this;return e}createDiv(o){return this.createEl('div',o)}createSpan(o){return this.createEl('span',o)}
 addClass(...x){this.classList.add(...x)}removeClass(x){this.classList.remove(x)}setText(t){this.textContent=t}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
 disconnect(){this.isConnected=false;for(const c of this.children)c.disconnect()} empty(clear=true){for(const c of this.children)c.disconnect();this.children=[];if(clear)this.text=''}
 remove(){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.disconnect()}
 all(fn){return [...(fn(this)?[this]:[]),...this.children.flatMap(x=>x.all(fn))]}querySelectorAll(s){return this.all(e=>e.classes.has(s.slice(1)))}
 closest(s){for(let x=this;x;x=x.parentElement)if(s.split(',').some(v=>x.classes.has(v.trim().slice(1))))return x;return null}
 addEventListener(){} removeEventListener(){}
}
let modal;const home=new El('div',{cls:'ph-home'}),stub={Plugin:class{},Modal:class{constructor(){this.modalEl=new El('div',{cls:'modal'});this.titleEl=this.modalEl.createEl('h3');this.contentEl=this.modalEl.createDiv({cls:'modal-content'});modal=this}open(){this.opened=true}close(){this.opened=false}},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{},setIcon:()=>{}}
const errors=[],ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console:{error:(...x)=>errors.push(x.map(String).join(' ')),log:console.log},TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,home,assert})
vm.runInContext(src,ctx)
const start=src.indexOf("if(tab==='Estatísticas'){\n const stats="),end=src.indexOf(" if(tab==='Início'){",start)
assert(start>=0&&end>start)
const view=src.slice(start,end),cs=src.indexOf('const activityStyle252=()=>'),ce=src.indexOf('const launches121=',cs),cardSource=src.slice(cs,ce)
vm.runInContext(`
 const formats=['Livro','Mangá','Quadrinho','Filme','Anime','Jogo','Série'],taggings=[['Terror','Gótico'],['Grotesco','Existencial'],['Aventura','Fantasia'],['Sci-Fi','Distopia'],['Drama','Romance'],['Terror','Mistério'],['Ciência']]
 const store=new Map(),works=[]
 for(let i=0;i<84;i++){
  const m={type:'work',title:'Obra Fictícia '+i,creator:'Autor '+i%14,format:formats[i%7],status:i<62?states[1]:states[2],rating:i<62?4+(i%3)*.5:undefined,partner240:i%4===0,owned:i<78,tags:taggings[i%7].map(tag30),total:230,durationMinutes:140,finished:'2026-12-20'},f={path:'Obra'+i+'.md',basename:m.title};works.push({m,f})
  const body=i<62?'### 2026-12-20 · Concluído\\n<!-- ph6 '+JSON.stringify({u:'Páginas',n:230,total:230})+' -->\\n':''
  store.set(f.path,'---\\n'+JSON.stringify(m)+'\\n---\\n'+body)
 }
 const root=home,p={tab:'Estatísticas',period:'',year7:'2026'},core={size:60,app:{},settings:{filters630:{mediaTabs21:true},viewPrefs30:{},themeFavorites30:['Terror','Gótico'],themeFavoritesPartner31:['Aventura']},save(){}},groups=[],idx177={key:folded},people=new Map(),tab='Estatísticas',scope240={include:true}
 const icon=(e,k,c)=>{const i=e.createSpan({cls:'ph-icon',text:'•'});i.style.color=c},open=x=>mock.opened.push(x.f.path),cached=async f=>store.get(f.path),themeButton30=host=>button(host,'Filtrar Temas',()=>{p.theme30=['Terror'];redraw()}),clear175=host=>{host.addClass('filterWide313');button(host,'Restaurar Filtros',()=>{resetFilters313(core,p,works,groups);redraw()})},matches30=x=>matchThemes30(x.m,'',p.theme30)
 const redraw=()=>mock.render()
 themePicker30=(app,selected,done,opts)=>{mock.preferred.push([opts.title,selected]);done(['Drama'])}
 const render=Function('root','p','tab','scope240','works','groups','people','idx177','icon','open','cached','themeButton30','clear175','matches30','redraw',${JSON.stringify(view)})
 globalThis.mock={p,core,scope240,opened:[],preferred:[],render(){home.empty();render.call(core,root,p,tab,scope240,scope240.include?works:works.filter(x=>!x.m.partner240),groups,people,idx177,icon,open,cached,themeButton30,clear175,matches30,redraw)},chronology(){
  root.empty();const title=x=>x.m.title,stamp=d=>d.split('-').reverse().join('/'),gray160=()=>{},markedTitle240=()=>{},locate=()=>{},lookup=()=>null,workMark668=()=>{},Y='#e1b767',kinds={work:['book-open','#b58af9','Obra']}
  const build=Function('root','title','stamp','gray160','markedTitle240','locate','lookup','workMark668','Y','kinds','icon','rows',${JSON.stringify(cardSource)}+
   "activityStyle252();const day=root.createDiv({cls:'p9-day'});const lane=day.createDiv({cls:'updates650'});const long='Comentário completo com *asteriscos* e _subscritos_.\\\\n'.repeat(15);activityCard252(lane,{x:rows[0],d:'2026-12-20',time:'21:38',rec:{status:'Concluído',data:{n:160,total:160,u:'Páginas'},text:long}},null,true);activityCard252(lane,{x:rows[1],d:'2026-12-20',time:'10:16',rec:{status:'Em Andamento',data:{n:15,total:160,u:'Páginas'},text:''}},null,true);")
  build(root,title,stamp,gray160,markedTitle240,locate,lookup,workMark668,Y,kinds,icon,works)
 }}
`,ctx)
const btn=name=>home.all(e=>e.tag==='button'&&e.text===name)[0]
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
 for(const name of ['Visão Geral','Atividade','Acervo','Afinidade']){
  vm.runInContext('mock.p.statsView31='+JSON.stringify(name)+';mock.p.statsOwner31="both";mock.render()',ctx);await sleep(30)
  assert.equal(errors.length,0,errors.join(';'));assert(home.querySelectorAll('.statCard31').length);assert.equal(home.querySelectorAll('.statMore31').length,0)
  assert.equal(home.querySelectorAll('.statOwners31')[0].children.length,3)
  assert(home.querySelectorAll('.filterWide313').length)
  assert.equal(home.querySelectorAll('.statControls313')[0].children.filter(e=>e.tag==='div').length,3)
  if(name==='Visão Geral'){
   const cell=home.all(e=>e.classes.has('statHeat31')&&e.tag==='button')[0];assert(cell);cell.onclick();assert(modal.opened)
   const items=modal.contentEl.querySelectorAll('.statDrillItem313');assert(items.length>1);assert(items.every(e=>e.style['--drillInk313']&&e.children.length===2))
   assert.equal(modal.titleEl.querySelectorAll('.statDrillCount313').length,0,'calendar duplicated count')
   items[0].onclick();assert(vm.runInContext('mock.opened.length',ctx))
   const kpi=home.querySelectorAll('.statNumber31').filter(e=>e.tag==='button')[0];kpi.onclick();assert(modal.titleEl.querySelectorAll('.statDrillCount313').length===1)
  }
  if(name==='Acervo'){const cards=home.all(e=>e.tag==='button'&&e.text==='Wishlist');cards.at(-1).onclick();assert.equal(vm.runInContext('mock.p.statsStock31',ctx),'Wishlist')}
  if(name==='Afinidade'){
   assert(home.querySelectorAll('.statCompare313').length);btn('Meus Temas').onclick();btn('Temas Dela').onclick();assert.equal(vm.runInContext('mock.preferred.length',ctx),2)
   assert.equal(vm.runInContext('mock.core.settings.themeFavoritesPartner31[0]',ctx),'Drama')
   btn('Meu Perfil').onclick();assert(home.querySelectorAll('.statTasteRow31').length)
   btn('Filtrar Temas').onclick();btn('Restaurar Filtros').onclick();assert.equal(vm.runInContext('mock.p.theme30.length',ctx),0);assert.equal(vm.runInContext('mock.p.statsOwner31',ctx),'both')
   vm.runInContext('mock.scope240.include=false;mock.render()',ctx);assert.equal(home.querySelectorAll('.statOwners31').length,0)
  }
  console.log('PASS simulated interactive DOM',name)
 }
 vm.runInContext('mock.chronology()',ctx)
 const comments=home.querySelectorAll('.activityComment313')
 assert.equal(comments.length,1);assert(comments[0].textContent.length>650);assert(comments[0].textContent.includes('*asteriscos* e _subscritos_'))
 assert(src.includes('--oracleStep313:26px')&&!src.includes('focusActionStep311'))
 assert(src.includes('grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:60dvh'))
 console.log('PASS complete chronology comments, corrected Oracle spacing and responsive colored modal rules')
})().catch(e=>{console.error(e);process.exitCode=1})

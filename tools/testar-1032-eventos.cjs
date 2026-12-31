'use strict'
// Baralhos de eventos e ações de expansão com dados exclusivamente sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},TFile:class{},setIcon(){},normalizePath:p=>p}
const sandbox={module:{exports:{}},exports:{},require:id=>id==='obsidian'?obs:require(id),console,setTimeout,clearTimeout,queueMicrotask,URL,URLSearchParams,TextEncoder,TextDecoder,performance,structuredClone,document:{},window:{matchMedia:()=>({matches:false})},navigator:{userAgent:''}}
vm.createContext(sandbox)
vm.runInContext(source+'\n;globalThis.api={activityDecks1032,activityOrder1032,activityRecent1032,ratingText450,timelineExcerpt451,timelinePreview451};',sandbox)
const {activityDecks1032,activityOrder1032,activityRecent1032,ratingText450,timelineExcerpt451,timelinePreview451}=sandbox.api
const day='2025-12-21',g={f:{path:'Coleções/Exemplo.md',basename:'Exemplo'},m:{type:'collection',title:'Exemplo',format:'Mangá'}}
const event=(i,opts={})=>{
 const {d=day,time='15:00',status='Pendente',text='',data={},m={},path='Obras/'+i+'.md'}=opts
 const x={f:{path,basename:'Volume '+i},m:{type:'work',title:'Volume '+i,format:'Mangá',collection:g.f.path,volume:i,date:d,status,...m}}
 return {x,d,time,rec:{date:d,status,text,data:{id:'r'+i,time,...data}}}
}
const batch=Array.from({length:14},(_,i)=>event(i+1,{time:i===0?'15:17':'15:00',data:{initial:true}}))
const lookup=p=>p===g.f.path?g:undefined,profile=m=>!!m.partner240
const pack=rows=>activityDecks1032(rows,lookup,profile)
const deck=pack(batch)[0]
assert.equal(deck.rows.length,14);assert.equal(deck.time,'15:00–15:17');assert.equal(pack(batch).length,1)
assert.equal(pack([event(1),event(2)]).length,2,'Inferência exige três')
assert.equal(pack([event(1,{data:{batchId:'a'}}),event(2,{data:{batchId:'a'}})]).length,1,'Identificação explícita exige dois')
for(const last of [event(3,{time:'14:29'}),event(3,{d:'2025-12-20'}),event(3,{text:'Comentário'}),event(3,{m:{partner240:true}}),event(3,{m:{collection:'outra'}}),event(3,{time:''}),event(3,{data:{heading:'Anotação'}})]){
 assert.equal(pack([event(1),event(2),last]).length,3,'Não ocultar evento incompatível')
}
const noTimes=batch.slice(0,3).map(e=>({...e,time:''}))
assert.equal(pack(noTimes).length,3)
const done=event(30,{path:'obra.md',status:'Concluído',time:'20:00'}),rated=event(31,{path:'obra.md',status:'Avaliação',time:'20:01',data:{kind:'rating',rating:4.5}})
rated.rec.text=ratingText450(rated.rec.data)
assert.equal(pack([rated,done])[0].type,'pair')
assert.equal(pack([rated,{...done,rec:{...done.rec,text:'Uma resenha pessoal'}}]).length,2)
const eps=[13,12,11].map(n=>event(n,{path:'serie.md',status:n===13?'Concluído':'Em andamento',m:{format:'Série',collection:''},data:{season:1,n,total:13,u:'Episódios',episode530:n}}))
assert.equal(pack(eps)[0].type,'episode')
const seasons=[3,2,1].map(season=>event(season,{path:'serie.md',status:'Concluído',m:{format:'Série',collection:''},data:{season}}))
assert.equal(pack(seasons)[0].type,'season')
const editions=[3,2,1].map(i=>event(i,{m:{format:'Livro',collection:'',work700:'w',edition700:'edition-'+i}}))
assert.equal(pack(editions)[0].type,'edition')
const ratings=[3,2,1].map(i=>event(i,{status:'Avaliação',data:{kind:'rating',rating:4}}))
assert.equal(pack(ratings)[0].kind,'rating')
const old=Array.from({length:30},(_,i)=>event(i+100,{d:'2025-12-20',m:{collection:''}}))
assert.equal(activityRecent1032(pack([...batch,...old]),24).length,24,'Agrupamento antes da paginação')
assert.equal(activityRecent1032(pack([...batch,...old]),24)[0].rows.length,14)
assert.equal(activityRecent1032([event(1),event(1),event(2)],24).length,2)
assert.equal(activityOrder1032(batch[0],batch[1])<0,true)
const before=JSON.stringify(batch);pack(batch);assert.equal(JSON.stringify(batch),before,'Projeção não altera dados')
const flattened=pack([...batch,...old]).flatMap(e=>e.deck1032?e.rows:[e])
assert.equal(flattened.length,batch.length+old.length);for(let i=0;i<flattened.length;i++)assert.equal(flattened[i],[...batch,...old][i])

// Exercita a função real que renderiza o card com uma DOM mínima, sem navegador.
function node(kind='div',parent=null,opts={}){
 const el={kind,parent,children:[],classes:new Set(),attrs:{},text:opts.text||'',style:{setProperty(){}},
  classList:{toggle(k,on){on?el.classes.add(k):el.classes.delete(k)}},
  addClass(k){this.classes.add(k)},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null},removeAttribute(k){delete this.attrs[k]},
  createEl(t,o={}){return node(t,this,o)},createDiv(o){return this.createEl('div',o)},
  remove(){const i=this.parent.children.indexOf(this);if(i>=0)this.parent.children.splice(i,1)},
  after(other){other.remove();this.parent.children.splice(this.parent.children.indexOf(this)+1,0,other)}
 };if(opts.cls)el.classes.add(opts.cls);if(parent)parent.children.push(el);return el
}
const section=source.slice(source.indexOf('const activityDeckCard1032='),source.indexOf('const launches121='))
const owner={},root=node(),panel={md:owner},cards=[]
const quietCode=source.slice(source.indexOf('let labelId657=0'),source.indexOf('function button(el,text,fn'))
const quiet657=new Function(quietCode+';return quiet657')()
const themeCode=source.split('\n').find(line=>line.includes('const hoverThemes30=(el,x)=>'))
const hoverThemes30=new Function('groupThemes30',themeCode+';return hoverThemes30')(x=>x===g?['Terror','Longo']:['Drama'])
const env={root,p:panel,Y:'#gold',states:['Em andamento','Concluído','Pendente','Pausado','Abandonado'],
 activityCard252:(out,e)=>{const row=out.createEl('button',{text:e.x.m.title});cards.push({row,event:e});return row},
 scrollKey24:e=>e,icon:(row,name)=>row.createEl('span',{text:name}),title:x=>x.m.title,
 mediaTone213:()=>['book','#pink'],kinds:{},ratingEvent450:e=>e?.data.kind==='rating',
 quiet657,hoverThemes30,tone:()=> '#color',eventTone921:()=> '#color',stamp:d=>d,localScroll24:(_root,fn)=>fn(),
 eventLabel921:(_m,r)=>r.status,ratingText450,autoEp530:d=>d.episode530?{ep:d.episode530,on:true}:null
}
const render=new Function(...Object.keys(env),section+';return activityDeckCard1032')(...Object.values(env))
const out=node(),head=render(out,deck,owner,true),later=out.createEl('button',{text:'Evento seguinte'})
assert.equal(out.children.length,2);assert.equal(head.attrs['aria-expanded'],'false')
assert.equal(head.classes.has('activityDeck1032'),true);assert.equal(head.children.some(e=>e.text.includes('chevron')),false)
assert.equal(head.children[0].classes.has('eventDeckBack1032'),true);assert.equal(head.children[0].attrs['aria-hidden'],'true')
assert.equal(head.children[1].classes.has('eventDeckFace1040'),true);assert.equal(head.children[1].attrs['aria-hidden'],'true')
head.onclick();assert.equal(head.attrs['aria-expanded'],'true');assert.equal(out.children.length,16)
assert.equal(out.children.at(-1),later);cards.forEach((c,i)=>assert.equal(c.event,batch[i]))
head.onclick();assert.equal(head.attrs['aria-expanded'],'false');assert.deepEqual(out.children,[head,later])
panel.md={};head.onclick();assert.equal(out.children.length,2,'Painel desmontado não recebe eventos')
const pairDeck=render(node(),pack([rated,done])[0],panel.md)
assert.equal(head.attrs['aria-label'],undefined,'Sem dica nativa redundante')
assert.equal(head.attrs['title'],undefined)
assert.equal(head.attrs['data-theme-tip443'],'Terror · Longo')
assert.equal(head.attrs['data-theme-tip-kind902'],'themes')
assert.equal(pairDeck.attrs['aria-label'],undefined)
assert.equal(pairDeck.attrs['data-theme-tip443'],'Drama')
assert.match(pairDeck.children.find(c=>c.id===pairDeck.attrs['aria-labelledby']).text,/Concluído.*4\.5/)
assert(source.includes('--deckHoverBase1039:color-mix(in srgb,var(--ink650) 10%,#111012)'))
assert(source.includes('background-image:linear-gradient(105deg,color-mix(in srgb,var(--ink650) 10%,var(--deckHoverBase1039)),var(--deckHoverBase1039) 80%)!important'))
assert(!source.includes('button.activityDeck1032:not(.eventDeckOpen1032):hover{--deckShift1032'),'As cartas traseiras permanecem estáticas')
assert(source.includes('isolation:isolate;transform:none!important;filter:none!important;--deckShift1032:12px'))
assert(source.includes('>.eventDeckBack1032{z-index:0;transform:'))
assert(source.includes('>.eventDeckFace1040{'))
assert(source.includes('position:absolute;inset:-1px;box-sizing:border-box;z-index:1;pointer-events:none;'))
assert(source.includes('background-image:inherit!important;background-color:#111012!important;'))
assert(source.includes('>:is(.ph-icon,.copy650){position:relative;z-index:2}'))
assert(source.includes('activityRecent1032(activityDecks1032(events,lookup,identities240(all)),recentLimit312)'))
assert(source.includes('grouped1032.slice(0,p.limit)'))
assert(source.includes('button.activityDeck1032{position:relative;overflow:visible!important'))
assert(!section.includes('chevron'))
console.log('Baralhos · lotes, datas, perfis, comentários, sessões, edições, avaliações, paginação, expansão e recolhimento: OK')

const tables='| A | B |\n| --- | ---: |\n| Um | 1 |\n| Dois | 2 |\n\n---\n\n| C | D |\n| :---: | --- |\n| Três | 3 |'
const only=timelineExcerpt451(tables)
assert.equal(only.text,'');assert.deepEqual(Array.from(only.labels),['2 tabelas'])
assert.deepEqual(Array.from(timelineExcerpt451('| Uma |\n| --- |\n| Linha |').labels),['1 tabela'])
const host={children:[],createEl(tag,o){this.children.push(o);return o}}
timelinePreview451(host,tables,()=>assert.fail('Tabelas completas não devem ser renderizadas na Cronologia'))
assert.equal(host.children.length,1);assert.equal(host.children[0].text,'2 tabelas');assert.match(host.children[0].cls,/timelineCompact1036/)
timelinePreview451(host,'Comentário curto');assert.equal(host.children.at(-1).text,'Comentário curto')
const mixed=timelineExcerpt451('**Resumo**\n\n'+tables+'\n\nOutra linha\nMais uma linha')
assert.equal(mixed.text,'**Resumo**\nOutra linha');assert.equal(mixed.formatted,true);assert.equal(mixed.omitted,true);assert.deepEqual(Array.from(mixed.labels),['2 tabelas'])
const code=timelineExcerpt451('```js\nconst x=1\n```\n![[foto.png]]\nTexto simples')
assert.equal(code.text,'Texto simples');assert.deepEqual(Array.from(code.labels),['1 bloco de código','1 anexo'])
const css=fs.readFileSync(path.join(__dirname,'../core/phantasmagoria.css'),'utf8')
assert.match(css,/button\.activityRow452\.p9-event\{align-items:start!important\}/);assert.match(css,/button\.activityRow452\.p9-event>\.ph-icon\{align-self:start!important/);assert.match(css,/-webkit-line-clamp:2;max-height:2\.8em/)
function previewNode(){return {children:[],textContent:'',createEl(tag,o){const n=previewNode();n.textContent=o.text||'';this.children.push(n);return n},createDiv(o){return this.createEl('div',o)},querySelectorAll(){return []},setText(t){this.textContent=t},empty(){this.children=[];this.textContent=''},append(t){this.textContent+=t}}}
;(async()=>{
 const rich=previewNode();await timelinePreview451(rich,'**Resumo**',async(target,excerpt)=>{assert.equal(excerpt,'**Resumo**');target.setText('Resumo')})
 assert.equal(rich.children[0].children[0].textContent,'Resumo')
 const failure=previewNode();await timelinePreview451(failure,'**Falha**',()=>Promise.reject(Error('simulação')))
 assert.equal(failure.children[0].children[0].textContent,'Abra a entrada para ler o texto formatado.')
 console.log('Cronologia · tabelas resumidas, prosa formatada e compacta, código/anexos, falha segura e alinhamento superior: OK')
})().catch(e=>{console.error(e);process.exitCode=1})

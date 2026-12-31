'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const fragment=source.slice(source.indexOf('function creditNames1030('),source.indexOf('function memberTitle707('))
const jobs=[]
class El{
 constructor(doc,width=200){this.ownerDocument=doc;this.clientWidth=width;this.children=[];this.dataset={};this.hidden=false;this.isConnected=true;this.handlers={};this.attrs={};this.style={setProperty(){}};this.classes=new Set();this.classList={contains:k=>this.classes.has(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};this.textContent='';this.title=''}
 addClass(k){this.classes.add(k)}
 addEventListener(n,fn){this.handlers[n]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 getAttribute(k){return this.attrs[k]??null}
 createDiv(){const e=new El(this.ownerDocument);e.parentElement=this;this.children.push(e);return e}
 empty(){this.children=[];this.image=null}
 querySelector(s){return s==='img'?this.image:s==='.ph-art'?this.children[0]:null}
 animate(){return {currentTime:280,playState:'running',finished:new Promise(()=>{}),cancel(){}}}
 getBoundingClientRect(){return {width:this.clientWidth}}
 remove(){this.isConnected=false}
}
let resize
const doc={hidden:false,addEventListener(){},removeEventListener(){},createElement:()=>({getContext:()=>({measureText:s=>({width:s.length*7})})}),defaultView:{
 getComputedStyle:()=>({fontStyle:'normal',fontWeight:'400',fontSize:'11px',fontFamily:'Arial',letterSpacing:'0px'}),
 ResizeObserver:class{constructor(fn){resize=fn}observe(){}unobserve(){}},matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),requestAnimationFrame:fn=>fn(),addEventListener(){},removeEventListener(){}
}}
const ctx=vm.createContext({El,doc,jobs,assert,setTimeout:fn=>(jobs.push(fn),jobs.length),clearTimeout(){},product570:format=>format==="LEGO",artShape270:()=>'',coverFile281:(_a,x)=>x.cover===false?null:{path:x.f.path},console})
const authors=source.match(/function authorsOf\(s\)\{[^\n]+\}/)[0]
vm.runInContext(authors+'\n'+fragment+String.raw`
const row=(id,creator,publisher,type='work')=>({f:{path:id},m:Object.freeze({type,creator,publisher,format:'Filme'})})
const g=row('group','Autoria da Coleção','Estúdio Geral','collection')
const a=row('one','Diretor Um; Diretor Dois','Estúdio Um / Estúdio Dois')
const b=row('two','Diretor Três','Estúdio Três')
const c=row('three','','')
const current=JSON.stringify([g,a,b,c])
assert.deepEqual(Array.from(creditNames1030('Ana; Bia; Ana')),['Ana','Bia'])
assert.deepEqual(Array.from(creditNames1030('A / B',undefined,true)),['A','B'])
const measure=x=>x.length
assert.equal(fitCredits1030(['Ana','Bia','Caio'],50,measure),'Ana · Bia · Caio')
assert.equal(fitCredits1030(['Ana','Bia','Caio'],10,measure),'Ana +2')
assert.equal(fitCredits1030(['Ana','Bia','Caio'],13,measure),'Ana · Bia +1')
assert.equal(fitCredits1030(['Pessoa Muito Longa'],5,measure),'+1')
assert.equal(fitCredits1030([],0,measure),'')
assert.deepEqual(Array.from(collectionCredit1030(g,[a,b],a,x=>x).authors),['Diretor Um','Diretor Dois'])
assert.deepEqual(Array.from(collectionCredit1030(g,[a,b],b,x=>x).publishers),['Estúdio Três'])
assert.deepEqual(Array.from(collectionCredit1030(g,[a,b],c,x=>x).authors),['Autoria da Coleção'])
assert.deepEqual(Array.from(collectionCredit1030(row('g','','','collection'),[a,b],c,x=>x).authors),[])
const single=new El(doc,78),set=creditLine1030(single,['Ana','Bia','Caio'])
assert.equal(single.textContent,'Ana +2')
assert.equal(single.title,'','Sem caixa nativa para o crédito abreviado')
assert.equal(single.getAttribute('aria-label'),'Ana · Bia · Caio')
single.clientWidth=200;set(['Ana','Bia','Caio'])
assert.equal(single.textContent,'Ana · Bia · Caio')
assert.equal(single.title,'')
assert.equal(single.getAttribute('aria-label'),null,'Crédito completo não repete a autoria')
single.handlers.pointerdown({pointerType:'touch'})
single.handlers.click({preventDefault(){assert.fail('Um crédito completo deve deixar o toque abrir a obra')}})
single.scrollWidth=208
single.handlers.pointerover()
assert.equal(single.getAttribute('aria-label'),'Ana · Bia · Caio','Recorte físico sem +N')
single.scrollWidth=200
single.handlers.pointerover()
assert.equal(single.getAttribute('aria-label'),null)
const trigger=new El(doc),caption=new El(doc)
caption.textContent='Gótico'
overflowHint1031(trigger,'Gótico',()=>caption)
trigger.handlers.pointerover()
assert.equal(trigger.getAttribute('aria-label'),null)
caption.textContent='Gót.'
trigger.handlers.focus()
assert.equal(trigger.getAttribute('aria-label'),'Gótico')
caption.textContent='Gótico'
caption.hidden=true
trigger.handlers.pointerover()
assert.equal(trigger.getAttribute('aria-label'),'Gótico')
caption.hidden=false
trigger.handlers.pointerover()
assert.equal(trigger.getAttribute('aria-label'),null)
const holder=new El(doc,220),author=new El(doc),publisher=new El(doc)
const change=creditPair1030(holder,author,publisher,collectionCredit1030(g,[a,b],a,x=>x))
assert.equal(author.attrs['aria-label'],'Diretor Um · Diretor Dois')
assert.equal(publisher.attrs['aria-label'],'Estúdio Um / Estúdio Dois')
assert.match(publisher.textContent,/^Estúdio Um( \+1)?$/)
assert.equal(holder.classList.contains('creditStack1031'),false)
holder.clientWidth=420;change(collectionCredit1030(g,[a,b],a,x=>x))
assert.equal(holder.classList.contains('creditStack1031'),false)
assert.equal(publisher.textContent,'Estúdio Um / Estúdio Dois')
assert.equal(publisher.getAttribute('aria-label'),null)
assert.equal(author.getAttribute('aria-label'),null)
holder.clientWidth=175;change({authors:['Steven Spielberg'],publishers:['Universal Pictures','Amblin Entertainment']})
assert.equal(holder.classList.contains('creditStack1031'),true)
assert.equal(author.textContent,'Steven Spielberg')
assert.equal(publisher.textContent,'Universal Pictures +1')
assert.equal(author.getAttribute('aria-label'),null)
assert.equal(publisher.getAttribute('aria-label'),'Universal Pictures / Amblin Entertainment')
assert.equal(publisher.title,'')
holder.clientWidth=45;change({authors:['Nome Extremamente Longo'],publishers:['Universal Pictures','Amblin Entertainment']})
assert.equal(publisher.textContent,'Universal Pictures +1')
assert.equal(publisher.classList.contains('creditWrap1031'),true)
assert.equal(author.textContent,'Nome Extremamente Longo')
holder.clientWidth=220;
change(collectionCredit1030(g,[a,b],b,x=>x))
assert.equal(author.textContent,'Diretor Três')
assert.equal(publisher.textContent,'Estúdio Três')
const card=new El(doc),pile=card.createDiv(),first=pile.createDiv()
function cover(el,item){el.dataset.id=item.f.path;el.image={src:'data:image/png;base64,test',naturalWidth:1,decode:async()=>{}}}
// Busca de coleção: a frente continua sendo a capa representativa mesmo que
// apenas outro membro passe no filtro. Não pode haver camada vazia em flex.
for(const [label,front,hit,count,product] of [
 ['mesma frente',a,a,1,false],
 ['outro volume',a,b,2,false],
 ['placeholder',a,{...b,cover:false},2,false],
 ['produto',{...a,m:{...a.m,format:'LEGO'}},{...b,m:{...b.m,format:'LEGO'}},2,true]
]){
 const c=new El(doc),p=c.createDiv(),layer=p.createDiv()
 cover(layer,front)
 deck700({app:{},settings:{}},c,p,front,[hit],false,cover,undefined,undefined,()=>{})
 assert.equal(p.children.length,count,label+' · número de camadas')
 assert.equal(p.children.filter(l=>l.image).length,count,label+' · todas as capas renderizadas')
 assert.equal(p.classList.contains('stack162'),count>1,label+' · sobreposição')
 assert.equal(p.classList.contains('productStack574'),product,label+' · apresentação de produto')
 assert.equal(layer.dataset.id,front.f.path,label+' · frente preservada')
}
cover(first,a)
const seen=[]
deck700({app:{},settings:{}},card,pile,a,[a,b],false,cover,undefined,undefined,()=>{},item=>seen.push(item.f.path))
assert.equal(seen.at(-1),'one')
card.handlers.pointerenter({pointerType:'mouse'})
globalThis.done=(async()=>{
 await jobs.shift()()
 assert.equal(seen.at(-1),'two','foreground callback follows deck rotation')
 card.handlers.pointerleave()
 assert.equal(seen.at(-1),'one','original foreground restored on exit')
 assert.equal(JSON.stringify([g,a,b,c]),current,'no catalog writes')
})()
`,ctx)
ctx.done.then(()=>console.log('PASS créditos contextuais, +N exato, largura, produtor, troca e restauração do baralho, dados intactos')).catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Integration test with strict DOM/event and Obsidian API doubles in Node.
// The actual editor, handlers, validation, saving and history logic run unchanged.
// Synthetic in-memory vault only. No browser or network dependency.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'main.372.js','utf8')
assert.equal([...source.matchAll(/type\s*[:=]\s*['"]checkbox['"]/g)].length,1,'All checkbox creation must use check343')
assert(source.includes('sheet.textContent+=checkboxCSS343'),'Global checkbox stylesheet not registered')
assert(!source.includes('Afinidade não é a média de estrelas.'),'obsolete affinity footer removed')
// Minimal strict DOM implementation for editor integration tests. Plain objects
// representing logical form fields do not get DOM methods. Missing events/methods fail.
class TestEvent {
 constructor(type,opts={}){this.type=type;this.bubbles=!!opts.bubbles;this.cancelable=true;this.defaultPrevented=false;Object.assign(this,opts)}
 preventDefault(){this.defaultPrevented=true} stopPropagation(){this.stopped=true} stopImmediatePropagation(){this.stopped=true;this.immediate=true}
}
const splitSelectors=s=>s.split(/,(?![^\[]*\])/).map(x=>x.trim())
function selectorMatch(node,selector){
 if(!selector)return false
 // simple compound selectors, including tag, ID, class and attribute; support descendants.
 const parts=selector.trim().split(/\s+(?![^\[]*\])/)
 if(parts.length>1){let cur=node;if(!selectorMatch(cur,parts.pop()))return false;while(parts.length){const part=parts.pop();cur=cur.parentElement;while(cur&&!selectorMatch(cur,part))cur=cur.parentElement;if(!cur)return false}return true}
 if(selector.startsWith(':scope'))return true
 if(selector===':checked')return !!node.checked
 const not=selector.match(/:not\(([^)]+)\)/);if(not){if(selectorMatch(node,not[1]))return false;selector=selector.replace(not[0],'')}
 const pseudo=selector.match(/:(first-child|last-child|checked|disabled)$/);if(pseudo){if(pseudo[1]==='checked'&&!node.checked||pseudo[1]==='disabled'&&!node.disabled||pseudo[1]==='first-child'&&node.parentElement?.firstElementChild!==node||pseudo[1]==='last-child'&&node.parentElement?.lastElementChild!==node)return false;selector=selector.replace(pseudo[0],'')}
 for(const m of selector.matchAll(/\[([^\]=]+)(?:=['"]?([^\]"']+)['"]?)?\]/g)){const actual=node.getAttribute(m[1]);if(actual===null||m[2]!==undefined&&actual!==m[2])return false}
 selector=selector.replace(/\[[^\]]*\]/g,'')
 const tag=selector.match(/^[a-z][\w-]*/i)?.[0];if(tag&&node.tagName!==tag.toUpperCase())return false
 for(const [,c] of selector.matchAll(/\.([\w-]+)/g))if(!node.classList.contains(c))return false
 for(const [,c] of selector.matchAll(/#([\w-]+)/g))if(node.id!==c)return false
 return true
}
function cssName(n){return n.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())}
class TestStyle{
 constructor(){this.props=new Map();this.priorities=new Map()}
 setProperty(k,v,p){this.props.set(k,String(v));this.priorities.set(k,p||'')}
 getPropertyValue(k){return this.props.get(k)||''}
 removeProperty(k){const v=this.getPropertyValue(k);this.props.delete(k);return v}
 get cssText(){return [...this.props].map(([k,v])=>k+':'+v).join(';')}
 set cssText(s){this.props.clear();for(const d of s.split(';')){const i=d.indexOf(':');if(i>0)this.setProperty(d.slice(0,i).trim(),d.slice(i+1).trim())}}
}
class TestElement{
 constructor(doc,tag){this.ownerDocument=doc;this.tagName=tag.toUpperCase();this.children=[];this.parentElement=null;this._text='';this.attrs=new Map();this.dataset={};this._class=new Set();this.classList={add:(...cs)=>cs.forEach(c=>this._class.add(c)),remove:(...cs)=>cs.forEach(c=>this._class.delete(c)),contains:c=>this._class.has(c),toggle:(c,v)=>{if(v===undefined)v=!this._class.has(c);v?this._class.add(c):this._class.delete(c);return v}};this.style=new Proxy(new TestStyle(),{get:(o,k)=>k in o?typeof o[k]==='function'?o[k].bind(o):o[k]:o.getPropertyValue(cssName(k)),set:(o,k,v)=>{if(k in o)o[k]=v;else o.setProperty(cssName(k),v);return true}});this._value='';this._selected=false;this._listeners=new Map();this.hidden=false;this.disabled=false;this.checked=false;this.type=tag==='input'?'text':'';this.scrollTop=0}
 get className(){return [...this._class].join(' ')} set className(c){this._class.clear();this.classList.add(...String(c).split(/\s+/).filter(Boolean))}
 get firstElementChild(){return this.children[0]||null}get lastElementChild(){return this.children.at(-1)||null}get childElementCount(){return this.children.length}get childNodes(){return this.children}get firstChild(){return this.firstElementChild}get lastChild(){return this.lastElementChild}
 get parentNode(){return this.parentElement}get nextElementSibling(){return this.parentElement?.children[this.parentElement.children.indexOf(this)+1]||null}get previousElementSibling(){return this.parentElement?.children[this.parentElement.children.indexOf(this)-1]||null}
 get isConnected(){return this===this.ownerDocument.body||this.ownerDocument.body.contains(this)}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}set textContent(t){this.empty();this._text=String(t??'')}
 get innerText(){return this.textContent}set innerText(t){this.textContent=t}
 get options(){return this.tagName==='SELECT'?this.querySelectorAll('option'):undefined}
 get selectedOptions(){return this.options?.filter(o=>o.value===this.value)||[]}
 get selectedIndex(){return this.options?.findIndex(o=>o.value===this.value)??-1}
 set selectedIndex(i){this.value=this.options?.[i]?.value??''}
 get value(){if(this.tagName==='SELECT'){const opts=this.options;return opts.find(e=>e._selected)?.value??opts[0]?.value??''}if(this.tagName==='OPTION')return this.attrs.get('value')??(this._valueSet?this._value:this.textContent);return this._value}
 set value(v){const val=String(v??'');if(this.tagName==='SELECT'){for(const o of this.options)o._selected=o.value===val}else {this._value=val;this._valueSet=true}}
 get validity(){const n=Number(this.value);return {valid:this.type!=='number'||!this.value||Number.isFinite(n)&&(!this.min||n>=Number(this.min))&&(!this.max||n<=Number(this.max))}}
 getAttribute(k){if(k==='class')return this.className||null;if(k==='type'&&this.type)return this.type;if(k==='value'&&this.tagName==='OPTION')return this.value;if(k.startsWith('data-'))return this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]??null;return this.attrs.get(k)??null}
 setAttribute(k,v){if(k==='class')this.className=v;else if(k==='type')this.type=String(v);else if(k==='value')this.value=v;else if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=String(v);else this.attrs.set(k,String(v))}
 removeAttribute(k){this.attrs.delete(k)}
 hasAttribute(k){return this.getAttribute(k)!==null}
 appendChild(n){if(!(n instanceof TestElement))throw Error('appendChild expected node');n.remove();this.children.push(n);n.parentElement=this;return n}
 append(...nodes){for(let n of nodes){if(typeof n==='string'){const x=this.ownerDocument.createElement('span');x.textContent=n;n=x}this.appendChild(n)}}
 prepend(...nodes){for(const n of nodes.reverse()){n.remove();this.children.unshift(n);n.parentElement=this}}
 insertBefore(n,b){if(!b)return this.appendChild(n);n.remove();const i=this.children.indexOf(b);if(i<0)throw Error('insertBefore expected child');this.children.splice(i,0,n);n.parentElement=this;return n}
 replaceChildren(...ns){this.empty();this.append(...ns)}replaceWith(n){this.parentElement?.insertBefore(n,this);this.remove()}
 remove(){if(this.parentElement){const p=this.parentElement;p.children.splice(p.children.indexOf(this),1);this.parentElement=null}}
 after(n){const p=this.parentElement;if(p)p.insertBefore(n,this.nextElementSibling)}before(n){this.parentElement?.insertBefore(n,this)}
 empty(){for(const n of this.children)n.parentElement=null;this.children=[];this._text=''}
 contains(n){for(let p=n;p;p=p.parentElement)if(p===this)return true;return false}
 matches(s){return splitSelectors(s).some(sel=>selectorMatch(this,sel))}
 closest(s){for(let p=this;p;p=p.parentElement)if(p.matches(s))return p;return null}
 querySelectorAll(s){const result=[];const rec=n=>{for(const c of n.children){if(c.matches(s))result.push(c);rec(c)}};rec(this);return result}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 createEl(tag,opts={},cb){if(typeof opts==='string')opts={cls:opts};const n=this.ownerDocument.createElement(tag);if(opts.cls)n.addClass(...(Array.isArray(opts.cls)?opts.cls:opts.cls.split(/\s+/).filter(Boolean)));if(opts.text!==undefined)n.textContent=opts.text;for(const [k,v] of Object.entries(opts.attr||{}))n.setAttribute(k,v);for(const k of ['type','value','href','title'])if(opts[k]!==undefined)n[k]=opts[k];this.appendChild(n);cb?.(n);return n}
 createDiv(opts,cb){return this.createEl('div',opts,cb)}createSpan(opts,cb){return this.createEl('span',opts,cb)}
 addClass(...c){this.classList.add(...c)}removeClass(...c){this.classList.remove(...c)}toggleClass(c,v){this.classList.toggle(c,v)}addClasses(c){this.classList.add(...c)}setText(t){this.textContent=t}setAttr(k,v){this.setAttribute(k,v)}setAttrs(vals){for(const [k,v] of Object.entries(vals))this.setAttribute(k,v)}detach(){this.remove()}show(){this.style.display=''}hide(){this.style.display='none'}
 addEventListener(t,fn,opts={}){if(typeof fn!=='function')throw Error('Invalid event listener '+t);let list=this._listeners.get(t);if(!list)this._listeners.set(t,list=[]);list.push({fn,once:opts.once})}
 removeEventListener(t,fn){this._listeners.set(t,(this._listeners.get(t)||[]).filter(x=>x.fn!==fn))}
 dispatchEvent(e){e.target??=this;e.currentTarget=this;const handler=this['on'+e.type];if(typeof handler==='function'){const result=handler.call(this,e);if(result?.then)result.catch(x=>this.ownerDocument.errors.push(x.message))}for(const {fn,once} of [...(this._listeners.get(e.type)||[])]){if(e.immediate)break;const result=fn.call(this,e);if(result?.then)result.catch(x=>this.ownerDocument.errors.push(x.message));if(once)this.removeEventListener(e.type,fn)}if(e.bubbles&&!e.stopped)this.parentElement?.dispatchEvent(e);return !e.defaultPrevented}
 click(){if(this.disabled)return;if(this.type==='checkbox'){this.checked=!this.checked;this.dispatchEvent(new TestEvent('change',{bubbles:true}))}return this.dispatchEvent(new TestEvent('click',{bubbles:true}))}
 focus(){this.ownerDocument.activeElement=this}blur(){this.ownerDocument.activeElement=null}select(){this.setSelectionRange(0,this.value.length)}setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}
 scrollIntoView(){}getBoundingClientRect(){return {left:0,top:0,width:640,height:30,bottom:30,right:640}}getClientRects(){return this.isConnected&&!this.hidden?[this.getBoundingClientRect()]:[]}
}
function createDoc(){const doc={errors:[],createElement(tag){return new TestElement(doc,tag)},createElementNS(ns,tag){return new TestElement(doc,tag)},querySelector(s){return doc.body.querySelector(s)},querySelectorAll(s){return doc.body.querySelectorAll(s)},defaultView:{matchMedia:()=>({matches:false}),getComputedStyle:()=>({})},activeElement:null};doc.body=doc.createElement('body');return doc}

const document=createDoc(),notices=[],modalList=[],clipboard={text:null,blocked:false,async writeText(text){if(this.blocked)throw Error('clipboard blocked');this.text=text}}
class Modal{
 constructor(app){this.app=app;this.modalEl=document.createElement('div');this.modalEl.className='modal';this.titleEl=this.modalEl.createDiv({cls:'modal-title'});this.contentEl=this.modalEl.createDiv({cls:'modal-content'});this.scope={register(){}}}
 open(){document.body.append(this.modalEl);modalList.push(this);this.ready=Promise.resolve(this.onOpen?.());return this.ready}
 close(){this.onClose?.();this.modalEl.remove()}
}
const menus=[]
class Menu{
 constructor(){this.entries=[]}
 addItem(fn){const obj={},item={setTitle:t=>{obj.title=t;return item},setIcon:i=>{obj.icon=i;return item},onClick:f=>{obj.click=f;return item}};fn(item);this.entries.push(obj);return this}
 showAtPosition(){menus.push(this)}
}
document.addEventListener=(...args)=>document.body.addEventListener(...args)
document.removeEventListener=(...args)=>document.body.removeEventListener(...args)
const obs={Modal,Menu,Plugin:class{},Component:class{load(){}unload(){}},MarkdownRenderChild:class{},Notice:class{constructor(t){notices.push(String(t))}},setIcon(el,key){el.dataset.icon=key},parseYaml:JSON.parse,stringifyYaml:m=>JSON.stringify(m,null,2)+'\n',Platform:{isDesktop:true},MarkdownRenderer:{render:async()=>{}},requestUrl:async()=>{throw Error('network disabled in fixture')}}
const storage=new Map()
const fixtures={}
const captureFixture=(name,root,scope)=>{
 const serialize=n=>({
  tag:n.tagName.toLowerCase(),type:n.type,classes:n.className,attributes:Object.fromEntries(n.attrs),
  dataset:n.dataset,style:[...n.style.props].map(([k,v])=>[k,v,n.style.priorities.get(k)||'']),
  text:n._text,hidden:n.hidden,disabled:n.disabled,value:n.value,selected:n._selected,
  children:n.children.map(serialize)
 })
 if(process.env.PH_LAYOUT_FIXTURE)fixtures[name]={
  styles:[...root.querySelectorAll('style')].map(n=>n.textContent),
  node:serialize(scope)
 }
}

const ctx=vm.createContext({require:n=>n==='obsidian'?obs:require(n),module:{exports:{}},console,document,navigator:{clipboard},captureFixture,AbortController,HTMLElement:TestElement,Element:TestElement,Event:TestEvent,notices,modalList,menus,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},requestAnimationFrame:fn=>setTimeout(fn,0),getComputedStyle:()=>({})})
ctx.window=ctx;ctx.globalThis=ctx
vm.runInContext(source+'\n;globalThis.phTest={Entry,editSeason20,openProgress200,Review,writeDoc,splitDoc,block,history,states,themeContext330,resolveThemes330,manualThemes30,format124,media,platforms15,seasonStats174,selfCheck,check343,checkboxCSS343,removeSeason344,seasonFields344,apply174,series260,seasonDate320,Diary:module.exports};',ctx)
;(async()=>{
 const report=await vm.runInContext((async()=>{

  const {Entry,editSeason20,openProgress200,Review,Diary,writeDoc,splitDoc,block,history,states,themeContext330,resolveThemes330,manualThemes30,media,platforms15,check343,checkboxCSS343,removeSeason344,seasonFields344,apply174,series260,seasonDate320,seasonStats174}=phTest
  const tests=[],assert=(c,msg)=>{if(!c)throw Error(msg)},eq=(a,b,msg)=>assert(JSON.stringify(a)===JSON.stringify(b),msg+' '+JSON.stringify(a)+' != '+JSON.stringify(b))
  const wait=async(fn,msg)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,10))}throw Error(msg+' · notices: '+notices.join(' | '))}
  const store=new Map(),dirs=new Set(['Obras','Coleções','Autores','Diário','Diário/_Annotations'])
  const add=(path,m,body='')=>{const name=path.split('/').pop(),f={path,name,basename:name.replace(/\.md$/,''),extension:'md',stat:{mtime:1,size:10},parent:{path:path.split('/').slice(0,-1).join('/')}};store.set(path,{f,raw:writeDoc(m,body)});return f}
  const get=f=>store.get(f.path),read=async f=>get(f).raw
  const vault={getName:()=> 'Synthetic fixture',getMarkdownFiles:()=>[...store.values()].map(r=>r.f),getFiles:()=>[...store.values()].map(r=>r.f),getAbstractFileByPath:p=>store.get(p)?.f||(dirs.has(p)?{path:p,children:[]}:null),read,cachedRead:read,process:async(f,fn)=>{const o=get(f);o.raw=fn(o.raw);f.stat.mtime++;f.stat.size=o.raw.length},create:async(path,raw)=>{const d=splitDoc(raw),f=add(path,d.m,d.body);get(f).raw=raw;return f},createFolder:async p=>dirs.add(p),adapter:{exists:async p=>store.has(p)||dirs.has(p)},getResourcePath:()=> 'data:image/png;base64,',getConfig:()=>false}
  const app={vault,metadataCache:{getFileCache:f=>({frontmatter:splitDoc(get(f).raw).m}),getFirstLinkpathDest:()=>null},fileManager:{processFrontMatter:async(f,fn)=>vault.process(f,s=>{const d=splitDoc(s);fn(d.m);return writeDoc(d.m,d.body)}),renameFile:async()=>{}},workspace:{getLeavesOfType:()=>[],getActiveFile:()=>null}}
  const core={app,size:24,settings:{},rows:()=>{const rows=[...store.values()].map(({f,raw})=>({f,m:splitDoc(raw).m}));const ctx=themeContext330(rows);for(const x of rows)resolveThemes330(x.m,ctx);return rows},meta:f=>splitDoc(get(f).raw).m,refresh(){},save:async()=>{},openNative:async()=>{},panels:new Set()}
  const input=(modal,name)=>{const ls=[...modal.contentEl.querySelectorAll('label')];const found=ls.find(l=>l.firstElementChild?.textContent===name||l.firstElementChild?.textContent.startsWith(name+' ·')||l.firstElementChild?.textContent.startsWith(name)&&l.firstElementChild?.textContent.endsWith('Encurtar'));if(!found)throw Error('Missing '+name+' in '+ls.map(l=>l.firstElementChild?.textContent).join('|'));return found.querySelector('input,select,textarea')}
  const clicked=(modal,text)=>[...modal.contentEl.querySelectorAll('button')].find(b=>b.textContent.trim()===text)
  const change=(el,value)=>{assert(el,'field missing');el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
  const test=async(name,fn)=>{await fn();tests.push(name)}
  const checkGeometry=box=>{
   assert(box.classList.contains('ph-checkbox343'),'native checkbox not standardized')
   for(const prop of ['width','min-width','max-width','height','min-height','max-height','inline-size','min-inline-size','max-inline-size','block-size','min-block-size','max-block-size'])eq(box.style.getPropertyValue(prop),'var(--ph-checkSize343,16px)',prop)
   eq(box.style.getPropertyValue('flex'),'0 0 var(--ph-checkSize343,16px)','flex');eq(box.style.getPropertyValue('padding'),'0','padding');eq(box.style.getPropertyValue('margin'),'0','margin')
  }
  const checkAll=e=>{for(const box of e.contentEl.querySelectorAll('input[type=checkbox]'))checkGeometry(box)}
  await test('Controle compartilhado: geometria fixa, estados nativos e regras de foco/toque',async()=>{
   const label=document.body.createEl('label'),box=check343(label,{cls:'existing',value:'field'});checkGeometry(box);assert(box.classList.contains('existing')&&box.value==='field','factory options')
   let changes=0;box.onchange=()=>changes++;box.click();assert(box.checked&&changes===1,'click checked');box.click();assert(!box.checked&&changes===2,'click unchecked');box.disabled=true;box.click();assert(changes===2,'disabled accepted click')
   box.indeterminate=true;assert(box.indeterminate,'partial state')
   for(const required of [':checked',':indeterminate',':disabled',':focus-visible','-webkit-appearance:none!important','@media(pointer:coarse)','--ph-checkSize343:18px','::after','grid-template-columns:minmax(0,1fr) max-content!important'])assert(checkboxCSS343.includes(required),'missing style '+required)
   label.remove()
  })
  const checkOpen=async(kind,f,parent=null,record=null)=>{
   const e=new Entry(core,kind,f,parent,record);await e.open();assert(e.modalEl.isConnected,'Failed to open '+kind+' '+f?.path+' · '+notices.join(' | '));assert(clicked(e,'Salvar')||clicked(e,'Registrar'),'No submit: '+kind);checkAll(e);return e
  }
  const save=async(e,text='Salvar')=>{const n=notices.length;clicked(e,text).click();await wait(()=>!e.modalEl.isConnected||notices.length>n,'form submit timeout');assert(!e.modalEl.isConnected,'Failed to save '+e.titleEl.textContent+' · '+notices.slice(n).join(' | '))}
  const hist='## Histórico\n\n'+block('2025-01-01',states[0],'Registro original',{id:'fixture-id',time:'12:00',n:7,total:13,u:'Episódios',season:1,checked22:[1,2,3,4,5,6,7]})
  const base={type:'work',title:'Fixture',format:'Anime',creator:'',publisher:'Estúdio',status:states[0],date:'2025-01-01',release:'2024-12-31',position:7,total:13,season:1,seasons:{1:13},seasonPositions:{1:7},checked22:{1:[1,2,3,4,5,6,7]},seasonRatings230:{1:5},rating:5,episodeNames:{1:{1:'Primeiro',2:'Segundo'}},episodeReleases:{1:Object.fromEntries(Array.from({length:13},(_,i)=>[i+1,new Date(Date.UTC(2024,11,31+i*7)).toISOString().slice(0,10)]))},seasonReleases320:{1:'2024-12-31'},summary:'Original',tags:['tema/fantasia','pessoal'],durationMinutes:312,phExample161:true}
  const a=add('Obras/Fixture.md',base,hist)
  await test('Anime: editar resumo e salvar, preservando história, progresso, episódios e avaliação',async()=>{
   const before=splitDoc(get(a).raw);const e=await checkOpen('obra',a)
   assert(e.contentEl.querySelector('.ph-identifiers330').style.display==='none','ISBN visible for anime')
   change(input(e,'Resumo'),'Resumo revisado');await save(e)
   const after=splitDoc(get(a).raw);eq(after.m.position,before.m.position,'progress');eq(after.m.rating,before.m.rating,'rating');eq(after.m.episodeReleases,before.m.episodeReleases,'episode dates');eq(after.m.seasonReleases320,before.m.seasonReleases320,'season dates');eq(history(after.body),history(before.body),'history');eq(after.m.tags.filter(t=>!t.startsWith('tema/')),['pessoal'],'non-theme');eq(after.m.summary,'Resumo revisado','summary')
  })
  await test('Todas as mídias: abrir e salvar fichas existentes',async()=>{
   for(const format of [...media,'Graphic novel','Jogo de tabuleiro','EP']){
    const x=add('Obras/Mídia '+format+'.md',{type:'work',title:'Mídia '+format,format,creator:'',date:'2025-01-01',status:states[2],summary:'antes',...(format==='Jogo'?{platform:'Steam'}:{}),phExample161:true},'## Histórico')
    const e=await checkOpen('obra',x),before=splitDoc(get(x).raw);change(input(e,'Resumo'),'depois');await save(e)
    const after=splitDoc(get(x).raw);eq(after.m.format,format,'format');eq(after.m.summary,'depois','summary');eq(history(after.body),history(before.body),'history');if(format==='Jogo')eq(after.m.platform,'Steam','platform')
   }
  })
  await test('Registro Rápido: alternância de mídia, ISBN/ISSN, plataforma, visibilidade dos campos',async()=>{
   const e=await checkOpen('quick',null),select=input(e,'Formato'),ids=e.contentEl.querySelector('.ph-identifiers330')
   for(const value of ['Livro','Mangá','Anime','Steam','Nintendo','Filme','Livro']){
    change(select,value);assert(ids.style.display===(['Livro','Mangá'].includes(value)?'':'none'),'visibility '+value)
   }
   const noISBN=[...ids.querySelectorAll('label')].find(l=>l.textContent.trim()==='Sem ISBN').querySelector('input');change(input(e,'ISBN'),'9788583621171');noISBN.click();assert(input(e,'ISBN').disabled&&input(e,'ISBN').value==='','Sem ISBN');change(input(e,'ISSN'),'1679-8929');change(input(e,'Título'),'Teste rápido');change(input(e,'Total de Páginas'),'128');await save(e);const result=store.get('Obras/Teste rápido.md');assert(result,'quick save missing');const m=splitDoc(result.raw).m;assert(m.isbnUnavailable&&m.issn==='1679-8929'&&m.total===128,'quick save identifiers or total');assert(m.addedAt360>0,'quick entry creation timestamp')
  })
  await test('Obra impressa: gravar ISSN, Sem ISBN, histórico e acervo',async()=>{
   const x=add('Obras/Impresso.md',{type:'work',title:'Impresso',format:'Mangá',date:'2025-01-01',status:states[2],owned:true,total:200,phExample161:true},'## Histórico')
   const e=await checkOpen('work',x),ids=e.contentEl.querySelector('.ph-identifiers330'),noISBN=[...ids.querySelectorAll('label')].find(l=>l.textContent.trim()==='Sem ISBN').querySelector('input');noISBN.click();change(input(e,'ISSN'),'1679-8929');await save(e);const after=splitDoc(get(x).raw).m;assert(after.isbnUnavailable&&after.issn==='1679-8929'&&after.owned,'ISSN saved')
  })
  await test('Coleção: modo temático e edição sem destruir os componentes',async()=>{
   const g=add('Coleções/Serial.md',{type:'collection',title:'Serial',format:'Mangá',date:'2025-01-01',total:1,themeMode:'shared',tags:['tema/terror'],phExample161:true},'## Coleção\n\nConteúdo')
   const w=add('Obras/Serial Vol. 1.md',{type:'work',title:'Serial Vol. 1',format:'Mangá',date:'2025-01-01',status:states[2],collection:g.path,volume:'1',tags:['tema/comedia'],phExample161:true},'## Histórico')
   const before=get(w).raw,e=await checkOpen('collection',g)
   change(input(e,'Resumo'),'Coleção revisada');change(input(e,'Composição'),'independent');captureFixture('composition352',e.contentEl,e.contentEl.querySelector('.compositionRow352'));await save(e);eq(splitDoc(get(g).raw).m.collectionMode,'independent','composition');eq(get(w).raw,before,'component was changed');eq(splitDoc(get(g).raw).m.themeMode,'shared','mode')
   const child=await checkOpen('work',w);assert(child.contentEl.querySelector('.themeEditor30 button').disabled,'Inherited editor active');child.close()
   const automatic=await checkOpen('collection',g);change(input(automatic,'Composição'),'');await save(automatic);assert(!Object.hasOwn(splitDoc(get(g).raw).m,'collectionMode'),'auto persisted as explicit');eq(get(w).raw,before,'component changed');eq(splitDoc(get(g).raw).m.themeMode,'shared','theme mode changed')
  })
  await test('Temporadas e episódios: editar nome/data e salvar histórico sem alteração',async()=>{
   const before=splitDoc(get(a).raw);await editSeason20(core,a,1);const e=modalList.at(-1);assert(e.modalEl.isConnected,'season editor missing · '+notices.join(' | '))
   change(input(e,'Nome da Temporada'),'Temporada Revisada');change(e.contentEl.querySelector('[aria-label="Lançamento do episódio 2"]'),'08/01/2025');await save(e)
   const after=splitDoc(get(a).raw);eq(after.m.episodeReleases['1']['2'],'2025-01-08','episode date');eq(after.m.position,before.m.position,'position');eq(after.m.rating,before.m.rating,'rating');eq(history(after.body),history(before.body),'history')
  })
  await test('Excluir temporada sem consumo: confirmação, cancelamento, metadados e histórico preservados',async()=>{
   const x=add('Obras/Temporadas sintéticas.md',{...base,phExample161:false,seasons:{1:13,2:2},seasonPositions:{1:7,2:0},knownEpisodes320:{1:13,2:2},seasonTitles20:{1:'Original',2:'Anúncio'},episodeNames:{1:{1:'Original'},2:{1:'Anúncio'}},episodeReleases:{...base.episodeReleases,2:{1:'2099-01-06'}},seasonReleases320:{1:'2024-12-31',2:'2099-01-06'},seasonReleaseStatus320:{2:'announced'},episodeReleaseStatus320:{2:{1:'announced'}},episodeReleaseLocks320:{2:{1:true}},manualNames20:{2:{1:true}},manualTotals20:{2:true},imported174:{2:2},seasonReleaseLocks320:{2:true}},hist)
   const before=get(x).raw,old=splitDoc(before)
   await editSeason20(core,x,2);const editor=modalList.at(-1),trash=editor.contentEl.querySelector('.seasonTrash344');assert(trash,'delete button missing');trash.click()
   await wait(()=>modalList.at(-1)!==editor,'confirmation missing');let confirm=modalList.at(-1);clicked(confirm,'Voltar').click();await wait(()=>!trash.disabled,'cancel timeout');eq(get(x).raw,before,'cancel modified note')
   trash.click();await wait(()=>modalList.at(-1)!==confirm,'second confirmation missing');confirm=modalList.at(-1);clicked(confirm,'Confirmar').click();await wait(()=>!editor.modalEl.isConnected,'delete failed')
   const {m,body}=splitDoc(get(x).raw)
   eq(body,old.body,'history bytes');eq(m.rating,old.m.rating,'rating');eq(m.position,old.m.position,'progress');eq(m.season,1,'current season')
   eq(seasonStats174(m).rows.map(r=>r.id),[1],'removed season remains')
   for(const key of seasonFields344)assert(!Object.hasOwn(m[key]||{},2),'orphaned '+key)
   assert(m.excludedSeasons344[2],'catalog suppression')
   apply174(m,{seasons:{1:13,2:2,3:1},knownEpisodes320:{2:2,3:1},episodeNames:{2:{1:'Retorno'},3:{1:'Novo'}},episodeReleases:{2:{1:'2099-01-06'}},seasonReleases320:{2:'2099-01-06',3:'2099-02-01'}},true)
   eq(seasonStats174(m).rows.map(r=>r.id),[1,3],'catalog re-created removed season');assert(!seasonDate320(m,2),'catalog re-created dates')
   assert(series260(m,[{number:2,title:'Restaurada',release:'2099-01-06',episodes:[{number:1,release:'2099-01-06'}]}],true),'explicit restore failed');assert(!m.excludedSeasons344?.[2]&&seasonStats174(m).rows.some(r=>r.id===2),'explicit restore not visible')
  })
  await test('Excluir temporada: notas, progresso, histórico e última temporada protegidos',async()=>{
   const p={...base,seasons:{1:13,2:1},seasonPositions:{1:7,2:0},seasonRatings230:{1:5},seasonTitles20:{2:'Extra'}}
   for(const item of [
    {m:p,entries:history(hist),id:1},
    {m:{...p,seasonRatings230:{1:5,2:3}},entries:[],id:2},
    {m:p,entries:[{data:{season:2,n:0,u:'Episódios'}}],id:2},
    {m:{...p,seasonPositions:{1:7,2:1}},entries:[],id:2},
    {m:base,entries:[],id:1}
   ]){let failed=false;try{removeSeason344(item.m,item.entries,item.id)}catch{failed=true}assert(failed,'protected season removed')}
   const q={type:'work',format:'Anime',status:states[2],season:2,total:2,position:null,seasons:{1:1,2:2},seasonTitles20:{2:'Extra'}}
   const next=removeSeason344(q,[],2);eq(next.season,1,'current fallback');eq(next.total,1,'fallback total')
   const y=add('Obras/Concorrência temporada.md',{...p,phExample161:true},hist),raw=get(y).raw
   await editSeason20(core,y,2);const edit=modalList.at(-1),trash=edit.contentEl.querySelector('.seasonTrash344');trash.click()
   await wait(()=>modalList.at(-1)!==edit,'confirmation missing');get(y).raw=raw+'\nAlteração concorrente';const n=notices.length;clicked(modalList.at(-1),'Confirmar').click();await wait(()=>notices.length>n,'conflict not detected');assert(edit.modalEl.isConnected&&get(y).raw===raw+'\nAlteração concorrente','concurrent edit lost');edit.close()
  })
  await test('Títulos de coleção: posição não modifica título, inclusive livros, mangás e anime',async()=>{
   for(const [title,vol,anime] of [['Obra Avulsa',74,false],['Outra Obra',8,false],['Mangá Vol. 4',4,false],['Anime',3,true]])eq(posterTitle21(title,vol,anime),title,'title')
   const group=add('Coleções/Editora Teste.md',{type:'collection',title:'Editora Teste',format:'Livro',total:2,phExample161:true},'')
   add('Obras/Título independente.md',{type:'work',title:'Título Independente',format:'Livro',collection:group.path,volume:'1',status:states[2],phExample161:true},'')
   const root=document.body.createDiv(),p={el:root,native:true,path:group.path,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
   const d=Object.assign(Object.create(Diary.prototype),core);d.drawBody24(p)
   assert([...root.querySelectorAll('.copy158 strong')].some(x=>x.textContent==='Título Independente'),'card title not exact')
   assert(!root.textContent.includes('Título Independente · Vol.'),'card suffix persisted');root.remove()
  })
  await test('Excluir episódio excedente: confirmação, cancelar, salvar, isolamento e não recriação',async()=>{
   const x=add('Obras/Calendário sintético.md',{type:'work',title:'Calendário sintético',format:'Anime',status:states[2],season:1,total:10,seasons:{1:10},knownEpisodes320:{1:11,2:1},seasonTitles20:{1:'Primeira',2:'Segunda'},episodeNames:{1:{10:'Último'},2:{1:'Estreia'}},episodeReleases:{1:{11:'2099-01-06'},2:{1:'2099-01-06'}},episodeReleaseStatus320:{1:{11:'announced'}},episodeReleaseLocks320:{1:{11:true},2:{1:true}},manualNames20:{1:{11:true}},seasonReleases320:{2:'2099-01-06'}},'## Histórico')
   const before=get(x).raw,old=splitDoc(before)
   await editSeason20(core,x,1);let e=modalList.at(-1)
   const buttons=()=>[...e.contentEl.querySelectorAll('.episodeTrash345')]
   eq(buttons().length,11,'orphan inaccessible')
   for(const b of [buttons()[10],e.contentEl.querySelector('.seasonTrash344')]){
    assert(b.classList.contains('p9-trash')&&b.dataset.icon==='trash-2','shared trash icon')
    assert([...b.children].filter(c=>c.tagName==='SPAN').every(c=>c.hidden),'visible label on trash')
   }
   buttons()[10].click();await wait(()=>modalList.at(-1)!==e,'confirmation missing')
   const first=modalList.at(-1);clicked(first,'Voltar').click();await new Promise(r=>setTimeout(r,0));eq(buttons().length,11,'cancel changed draft')
   buttons()[10].click();await wait(()=>modalList.at(-1)!==first,'confirmation missing');clicked(modalList.at(-1),'Confirmar').click();await wait(()=>buttons().length===10,'draft row not removed')
   eq(get(x).raw,before,'draft wrote note');clicked(e,'Cancelar').click();eq(get(x).raw,before,'cancel wrote note')
   await editSeason20(core,x,1);e=modalList.at(-1);buttons()[10].click();await wait(()=>modalList.at(-1)!==e,'confirmation missing');clicked(modalList.at(-1),'Confirmar').click();await wait(()=>buttons().length===10,'draft row not removed')
   await save(e)
   const {m,body}=splitDoc(get(x).raw);eq(body,old.body,'history bytes');eq(m.total,10,'total');eq(m.knownEpisodes320[1],10,'extent')
   for(const k of ['episodeNames','episodeReleases','episodeReleaseStatus320','manualNames20','episodeReleaseLocks320'])assert(!Object.hasOwn(m[k]?.[1]||{},11),'orphan '+k)
   eq(m.episodeReleases[2],old.m.episodeReleases[2],'other season')
   eq(m.episodeLayout345[1],11,'exclusion marker')
   apply174(m,{seasons:{1:11,2:2},knownEpisodes320:{1:11,2:2},episodeNames:{1:{9:'Nono',11:'Retorno'},2:{2:'Novo'}},episodeReleases:{1:{11:'2099-01-06'},2:{2:'2099-01-13'}}},true)
   eq(seasonStats174(m).rows.find(r=>r.id===1).known,10,'resurrected episode');eq(m.episodeNames[1][9],'Nono','earlier updates blocked');eq(m.episodeNames[2][2],'Novo','other season blocked')
   assert(series260(m,[{number:1,total:11,episodes:[{number:11,title:'Restaurado',release:'2099-01-06'}]}],true),'explicit add failed');eq(m.episodeNames[1][11],'Restaurado','explicit title')
  })
  await test('Excluir episódio intermediário: proteger histórico e renumerar somente trecho sem consumo',async()=>{
   const x=add('Obras/Sequência sintética.md',{type:'work',title:'Sequência',format:'Anime',status:states[0],season:1,total:5,position:1,seasons:{1:5},seasonPositions:{1:1},checked22:{1:[1]},seasonRatings230:{1:4},rating:4,episodeNames:{1:{1:'Um',2:'Dois',3:'Três',4:'Quatro',5:'Cinco'}},episodeReleases:{1:{3:'2025-01-03',4:'2025-01-04',5:'2025-01-05'}},manualNames20:{1:{4:true,5:true}},episodeReleaseLocks320:{1:{4:true,5:true}},episodeReleaseStatus320:{1:{5:'released'}}},'## Histórico\n\n'+block('2025-01-01',states[0],'Original',{n:1,season:1,total:5,u:'Episódios',checked22:[1],time:'12:00'}))
   const before=splitDoc(get(x).raw)
   await editSeason20(core,x,1);const e=modalList.at(-1),buttons=()=>[...e.contentEl.querySelectorAll('.episodeTrash345')]
   const n=notices.length;buttons()[0].click();await wait(()=>notices.length>n,'history deletion not blocked');eq(buttons().length,5,'history row removed')
   buttons()[2].click();await wait(()=>modalList.at(-1)!==e,'confirmation missing');clicked(modalList.at(-1),'Confirmar').click();await wait(()=>buttons().length===4,'draft row not removed');await save(e)
   const {m,body}=splitDoc(get(x).raw);eq(body,before.body,'history bytes');eq(m.position,1,'position');eq(m.rating,4,'rating');eq(m.total,4,'total')
   eq(m.episodeNames[1],{1:'Um',2:'Dois',3:'Quatro',4:'Cinco'},'titles');eq(m.episodeReleases[1],{3:'2025-01-04',4:'2025-01-05'},'dates');eq(m.manualNames20[1],{3:true,4:true},'name locks');eq(m.episodeReleaseLocks320[1],{3:true,4:true},'date locks');eq(m.episodeReleaseStatus320[1],{4:'released'},'availability')
   eq(episodeProtectedThrough345({...m,checked22:{1:[4]}},[],1),4,'sparse watch not protected')
   eq(episodeProtectedThrough345(m,[{data:{u:'Episódios',season:1,n:0,heading:'Desmarcado · T1 Ep. 6'}}],1),6,'historical explicit episode not protected')
   apply174(m,{knownEpisodes320:{1:5},seasons:{1:5},episodeNames:{1:{3:'Três',5:'Cinco'}}},true);eq(m.episodeNames[1][3],'Quatro','shifted episode overwritten');eq(m.knownEpisodes320[1],4,'extent restored')
  })
  await test('Excluir último episódio sem consumo: total opcional e temporada preservada',async()=>{
   const x=add('Obras/Anúncio sintético.md',{type:'work',title:'Anúncio',format:'Anime',status:states[2],season:1,total:1,seasons:{1:1},episodeNames:{1:{1:'Anúncio'}},episodeReleases:{1:{1:'2099-01-06'}},knownEpisodes320:{1:1}},'## Histórico')
   await editSeason20(core,x,1);const e=modalList.at(-1);e.contentEl.querySelector('.episodeTrash345').click();await wait(()=>modalList.at(-1)!==e,'confirmation missing');clicked(modalList.at(-1),'Confirmar').click();await wait(()=>e.contentEl.querySelectorAll('.episodeTrash345').length===0,'last episode not removed');await save(e)
   const {m}=splitDoc(get(x).raw);eq(m.knownEpisodes320[1],0,'extent');eq(m.total,null,'total should be unknown');eq(seasonStats174(m).rows.length,1,'season removed')
   apply174(m,{seasons:{1:1},knownEpisodes320:{1:1},episodeNames:{1:{1:'Retorno'}}},true);eq(seasonStats174(m).rows[0].known,0,'last episode restored')
  })
  await test('Seleção cumulativa: identidade estável, Todas, perfis antigos e filtros compatíveis',async()=>{
   const combo='Quadrinhos,Mangás'
   eq(toggleMedia346('Todas','Mangás'),'Mangás','first selection')
   eq(toggleMedia346('Mangás','Quadrinhos'),combo,'union')
   eq(toggleMedia346('Quadrinhos','Mangás'),combo,'canonical order')
   eq(toggleMedia346(combo,'Mangás'),'Quadrinhos','remove one')
   eq(toggleMedia346('Quadrinhos','Quadrinhos'),'Todas','remove last')
   eq(toggleMedia346(combo,'Todas'),'Todas','all button')
   eq(mediaScope346(['Jogos','Anime','Anime']),'Anime,Jogos','array migration')
   eq(mediaScope346(authorSections203),'Todas','all canonical')
   const work=(format,extra={})=>({f:{path:'Fixture '+format},m:{type:'work',title:format,format,...extra}})
   const works=[work('Mangá',{owned:true}),work('Quadrinho',{owned:true}),work('Livro',{owned:true}),work('Anime'),work('Filme',{anime174:true}),work('Filme'),work('Jogo',{platform:'Steam'})]
   const conf={mediaTabs21:true,shelf:'Livros',authorShelf1712:'Quadrinhos',collectionShelf252:'Anime',profiles18:{Estante:{Todas:{sort8:'az'},Mangás:{collection:'Tenho',format8:'Mangá'},Quadrinhos:{collection:'Tenho',format8:'Quadrinho'}},Autores:{Quadrinhos:{order160:'Mais Obras'}},Coleções:{Anime:{co9:'Nota'}}}}
   let p=preset630('Estante',works,{...conf,shelf:combo})
   eq(p.shelf,combo,'initial scope');eq(p.collection,'Tenho','common stock');eq(p.format8,'','no restrictive format');eq(p.sort8,'az','general sort')
   eq(works.filter(w=>matchesShelf21(w.m,p)).map(w=>w.m.format),['Mangá','Quadrinho'],'works union')
   p=preset630('Estante',works,{...conf,shelf:'Anime,Quadrinhos'})
   eq(p.shelf,'Quadrinhos,Anime','canonical selection');eq(p.collection,'Todos','mixed stock neutral')
   eq(works.filter(w=>matchesShelf21(w.m,p)).map(w=>w.m.format),['Quadrinho','Anime','Filme'],'anime movie vs film')
   eq(preset630('Estante',works,conf).shelf,'Livros','legacy starting media')
   eq(preset630('Autores',works,conf).order160,'Mais Obras','legacy author profile')
   eq(preset630('Coleções',works,conf).co9,'Nota','legacy collection profile')
   conf.profiles18.Estante[combo]={sort8:'creator',collection:'Wishlist',format8:''}
   p=preset630('Estante',works,{...conf,shelf:'Quadrinhos,Mangás'})
   eq(p.sort8,'creator','combination profile');eq(p.collection,'Wishlist','combination stock')
   const formats=shelfFields21(works,{shelf:'Anime,Jogos',format8:'Jogo'});assert(formats.some(f=>f[0]==='platform15'),'platform filter missing')
   assert(formats.find(f=>f[0]==='format8')[2].some(o=>o[0]==='Filme de anime'),'anime film format missing')
   const group={f:{path:'Grupo'},m:{type:'collection',title:'Grupo'}}
   const members=works.map((w,i)=>({...w,m:{...w.m,collection:'Grupo',volume:String(i+1)}}))
   const partial=sectionGroups22(new Map([['Grupo',{group,vs:members}]]),{shelf:combo}).get('Grupo')
   eq(partial.vs.map(w=>w.m.format),['Mangá','Quadrinho'],'grouped shelf projection')
   const r=collectionRows252([group],members,preset630('Coleções',members,{collectionShelf252:combo}),()=>false,displayTitle252,n=>n,n=>n)
   eq(r.length,1,'mixed collection not deduplicated');eq(r[0].hits.length,2,'mixed collection hits')
   eq(prefKey30({tab:'Estante',shelf:'Quadrinhos,Mangás'}),prefKey30({tab:'Estante',shelf:combo}),'temporary combination key')
  })
  await test('4.3: ordem, separação de Séries, Anime, Outros e migração não destrutiva',async()=>{
   const order=['Livros','Quadrinhos','Mangás','Anime','Séries','Filmes','Jogos','Outros']
   eq(authorSections203,order,'media order')
   eq(Object.keys(oracleTypes206).slice(0,8),order,'home/oracle order')
   const examples=[['Livro','Livros'],['Quadrinho','Quadrinhos'],['Mangá','Mangás'],['Anime','Anime'],['Série','Séries'],['Minissérie','Séries'],['Filme','Filmes'],['Curta','Filmes'],['Documentário','Filmes'],['Jogo','Jogos'],['Podcast','Outros']]
   for(const [format,name] of examples)eq(authorSection203({format}),name,'format '+format)
   for(const format of ['Série','Minissérie','Filme','Curta'])eq(authorSection203({format,anime174:true}),'Anime','anime '+format)
   eq(authorSection203({format:'Série',mal174:100,anime174:false}),'Séries','explicit non-anime')
   eq(oracleType206({format:'Série'}),'Séries','predictive media')
   eq(oracleType206({format:'Filme'}),'Filmes','predictive media')
   eq(heading22({format:'Série'},[]),'Ordem para assistir','series collection heading')
   const s={filters630:{mediaTabs21:true,shelf:'Filmes',authorShelf1712:'Mangás,Quadrinhos',collectionShelf252:'Filmes',recommendShelf370:'Anime,Filmes',cat7:'Filmes',
    profiles18:{Estante:{Filmes:{sort8:'score',format8:'Série',status:states[2]},'Mangás,Quadrinhos':{sort8:'creator'}},Autores:{'Mangás,Quadrinhos':{order160:'Mais Obras'}},Coleções:{Filmes:{kind123:'Filme',co9:'Nota'}},Recomendado:{'Filmes,Anime':{recommendMode370:'Consumir'}}}},
    viewPrefs30:{'Estante|Filmes':{query9:'pesquisa',format8:'Série'},'Estante|Mangás,Quadrinhos':{sort8:'creator'},'Estatísticas|Todas':{cat7:'Filmes'}},lastMedia30:{Estante:'Filmes'},oracleMedia206:['Filmes'],home291:{buy:{media:['Séries']}}}
   assert(splitScreen430(s),'migration ran')
   eq([s.filters630.shelf,s.filters630.authorShelf1712,s.filters630.collectionShelf252,s.filters630.recommendShelf370],['Séries,Filmes','Quadrinhos,Mangás','Séries,Filmes','Anime,Séries,Filmes'],'migration scopes')
   eq(s.filters630.profiles18.Estante['Séries,Filmes'].format8,'Série','combined profile preserved')
   eq(s.filters630.profiles18.Estante['Séries'].format8,'Série','series retains compatible format')
   assert(!s.filters630.profiles18.Estante.Filmes.format8,'film incompatible format cleaned')
   eq(s.filters630.profiles18.Coleções.Filmes.kind123,'Filme','compatible film format')
   assert(!s.filters630.profiles18.Coleções['Séries'].kind123,'series incompatible format cleaned')
   eq(s.filters630.profiles18.Autores['Quadrinhos,Mangás'].order160,'Mais Obras','canonical profiles')
   eq(s.viewPrefs30['Estante|Séries,Filmes'].query9,'pesquisa','view prefs preserved')
   eq(s.viewPrefs30['Estante|Séries'].format8,'Série','series view format')
   assert(!s.viewPrefs30['Estante|Filmes'].format8,'film view format stripped')
   eq(s.lastMedia30.Estante,'Séries,Filmes','last media')
   eq(s.oracleMedia206,['Filmes'],'oracle not widened');eq(s.home291.buy.media,['Séries'],'home media unchanged')
   const serialized=JSON.stringify(s);assert(!splitScreen430(s),'migration idempotence');eq(JSON.stringify(s),serialized,'second run changes nothing')
   const work=(format,anime174)=>({f:{path:format+String(anime174)},m:{type:'work',format,anime174,title:format}})
   const works=[work('Série'),work('Minissérie'),work('Filme'),work('Curta'),work('Série',true),work('Filme',true),work('Podcast')]
   const shelf=medium=>works.filter(w=>matchesShelf21(w.m,preset630('Estante',works,{mediaTabs21:true,shelf:medium}))).map(w=>w.f.path)
   eq(shelf('Séries'),['Sérieundefined','Minissérieundefined'],'series only')
   eq(shelf('Filmes'),['Filmeundefined','Curtaundefined'],'films only')
   eq(shelf('Anime'),['Sérietrue','Filmetrue'],'anime only')
   const host=document.body.createDiv({cls:'ph-home'}),frame=host.createDiv({cls:'mediaFrame347'}),strip=frame.createDiv()
   let selected='Todas';const paint=()=>{strip.empty();mediaButtons346(strip,selected,s=>{selected=s;paint()})};paint()
   eq(strip.querySelectorAll('button').map(b=>b.getAttribute('data-media346')),['Todas',...order],'display order')
   const other=()=>strip.querySelector('[data-media346="Outros"]')
   assert(other().querySelector('[data-icon="shapes"]')&&other().getAttribute('title')==='Outros','other compact icon and title')
   assert(other().querySelectorAll('span').some(e=>e.hidden&&e.textContent==='Outros'&&e.id===other().getAttribute('aria-labelledby')),'other accessible label')
   other().click();eq(selected,'Outros','icon toggles media');eq(other().getAttribute('aria-pressed'),'true','active state')
   strip.querySelector('[data-media346="Séries"]').click();eq(selected,'Séries,Outros','cumulative series and other')
   strip.querySelector('[data-media346="Filmes"]').click();eq(selected,'Séries,Filmes,Outros','cumulative film and series')
   captureFixture('media430',host,frame);host.remove()
  })
  await test('Transição de mídias: preservar filtros válidos, limpar incompatíveis, não reaplicar perfis antigos',async()=>{
   const combo='Quadrinhos,Mangás',conf={mediaTabs21:true,shelf:'Mangás',authorShelf1712:'Mangás',collectionShelf252:'Mangás',profiles18:{
    Estante:{Mangás:{sort8:'old',collection:'Wishlist',format8:'Mangá',status:states[2],favShelf160:true},[combo]:{sort8:'az',collection:'Wishlist',format8:'Quadrinho',status:'',favShelf160:false},Anime:{sort8:'az',favShelf160:true}},
    Autores:{Mangás:{order160:'A – Z',favAuthors160:false},[combo]:{order160:'Favoritos Primeiro',favAuthors160:false}},
    Coleções:{Mangás:{co9:'Recentes',groupAcervo252:'Wishlist'},[combo]:{co9:'A – Z',groupAcervo252:'Wishlist'}}
   }}
   const d={...core,settings:{filters630:conf,groupShelf207:true,viewPrefs30:{['Estante|'+combo]:{sort8:'recent',collection:'Wishlist',format8:'Quadrinho',status:'',favShelf160:false,query9:'antiga'}}}}
   const works=['Mangá','Quadrinho','Livro','Anime','Filme','Jogo','Graphic novel','Jogo de tabuleiro'].map((format,i)=>({f:{path:'Fixture/'+i},m:{format,owned:true,platform:format==='Jogo'?'PC':undefined}}))
   works.push({f:{path:'Fixture/animefilm'},m:{format:'Filme',anime174:true}})
   const p={tab:'Estante',path:null,shelf:'Mangás',sort8:'score',collection:'Tenho',format8:'Mangá',status:states[1],favShelf160:true,query9:'terror',author126:'Autor Sintético',finished:'2026-12',theme30:['Terror'],limit:100}
   const move=(next)=>{assert(changeMedia346(d,p,works,[],next),'transition not executed');eq(p.prefKey30,prefKey30(p),'stale key')}
   move(combo)
   eq([p.shelf,p.sort8,p.collection,p.format8,p.status,p.favShelf160,p.query9,p.author126,p.finished,p.theme30],[combo,'score','Tenho','Mangá',states[1],true,'terror','Autor Sintético','2026-12',['Terror']],'compatible filters not retained')
   eq(d.settings.viewPrefs30['Estante|'+combo].format8,'Mangá','stale snapshot')
   move('Quadrinhos');eq(p.format8,'','removed medium must clear format');eq(p.collection,'Tenho','stock still compatible')
   move(combo);eq(p.format8,'','incompatible format resurrected');eq(p.sort8,'score','sort changed')
   move('Anime');eq(p.collection,'Todos','stock incompatible');eq(p.status,states[1],'status lost');eq(p.favShelf160,true,'favorite lost')
   move(combo);eq(p.collection,'Todos','stock resurrected from configured profile');eq(p.sort8,'score','sort restored incorrectly')
   // Explicitly cleared filters are as important as non-neutral selections.
   Object.assign(p,{favShelf160:false,status:'',format8:'',collection:'Todos',author126:'',finished:'',query9:'',theme30:[]})
   move('Mangás');eq([p.favShelf160,p.status,p.format8,p.collection,p.query9,p.theme30],[false,'','','Todos','',[]],'neutral filters replaced by saved defaults')
   // Film formats keep their meaning across scope changes.
   move('Anime');p.format8='Filme';move('Anime,Filmes');eq(p.format8,'Filme de anime','anime film label');eq(works.filter(w=>matchesShelf21(w.m,p)).map(w=>w.f.path),['Fixture/animefilm'],'anime film semantics')
   move('Anime');eq(p.format8,'Filme','single Anime label')
   move('Filmes');eq(p.format8,'','anime film incompatible with live-action')
   p.format8='Filme';move('Anime');eq(p.format8,'','live-action film must not turn into anime')
   // Platform depends on the selected game format and scope.
   move('Jogos');Object.assign(p,{format8:'Jogo',platform15:'PC',collection:'Wishlist'});move('Jogos,Mangás');eq(p.platform15,'PC','compatible platform lost')
   move('Mangás');eq([p.platform15,p.format8,p.collection],['','','Wishlist'],'game-specific filters not cleared')
   move('Jogos');eq([p.platform15,p.format8],['',''],'platform resurrected')
   // Re-entering the main tab or using reset still uses configured preferences.
   initialDashboard341(d,p,'Estante',works,[])
   eq([p.shelf,p.sort8,p.collection,p.format8,p.status,p.favShelf160,p.query9,p.theme30],['Mangás','old','Wishlist','Mangá',states[2],true,'',[]],'initial defaults changed')
   Object.assign(p,{sort8:'score',collection:'Tenho',format8:'',query9:'different'})
   resetFilters313(d,p,works,[]);eq([p.sort8,p.collection,p.format8,p.query9],['old','Wishlist','Mangá',''],'restore defaults broken')
   eq(d.settings.filters630,conf,'configured preferences overwritten')
   clearTimeout(d.prefTimer30)
  })
  await test('Transição de mídias: autores e coleções preservam critérios e removem apenas opções incompatíveis',async()=>{
   const conf={mediaTabs21:true,authorShelf1712:'Mangás',collectionShelf252:'Mangás',profiles18:{Autores:{'Quadrinhos,Mangás':{order160:'A – Z',favAuthors160:false}},Coleções:{'Quadrinhos,Mangás':{co9:'A – Z',groupAcervo252:'Wishlist',groupStatus209:'Situação',favGroups160:false}}}}
   const d={...core,settings:{filters630:conf,groupShelf207:true}}
   const works=[{m:{format:'Mangá'}},{m:{format:'Quadrinho'}},{m:{format:'Jogo',platform:'PC'}},{m:{format:'Anime'}}]
   const a={tab:'Autores',authorShelf1712:'Mangás',order160:'Melhor Avaliação',favAuthors160:true,authorQ160:'Autor',theme30:['Terror']}
   changeMedia346(d,a,works,[],'Quadrinhos,Mangás')
   eq([a.order160,a.favAuthors160,a.authorQ160,a.theme30],['Melhor Avaliação',true,'Autor',['Terror']],'authors filters reset')
   changeMedia346(d,a,works,[],'Todas');eq([a.order160,a.favAuthors160],['Melhor Avaliação',true],'authors All filters reset')
   const c={tab:'Coleções',collectionShelf252:'Mangás',co9:'Mais Completas',groupAcervo252:'Tenho',kind123:'Mangá',groupPlatform252:'',groupStatus209:states[0],favGroups160:true,groupAuthor252:'Autoria',cg9:'Coleção',theme30:['Terror']}
   changeMedia346(d,c,works,[],'Quadrinhos,Mangás')
   eq([c.co9,c.groupAcervo252,c.kind123,c.groupStatus209,c.favGroups160,c.groupAuthor252,c.cg9,c.theme30],['Mais Completas','Tenho','Mangá',states[0],true,'Autoria','Coleção',['Terror']],'collection filters reset')
   changeMedia346(d,c,works,[],'Anime')
   eq([c.co9,c.groupAcervo252,c.kind123,c.groupStatus209,c.favGroups160,c.groupAuthor252,c.cg9,c.theme30],['Adicionados Recentemente','Todos','Todos os Tipos',states[0],true,'Autoria','Coleção',['Terror']],'incompatible collection criteria')
   changeMedia346(d,c,works,[],'Jogos')
   eq([c.co9,c.groupAcervo252,c.kind123],['Adicionados Recentemente','Todos','Todos os Tipos'],'criteria resurrected')
   Object.assign(c,{kind123:'Jogo',groupPlatform252:'PC',groupAcervo252:'Tenho'})
   changeMedia346(d,c,works,[],'Jogos,Quadrinhos')
   eq([c.kind123,c.groupPlatform252,c.groupAcervo252],['Jogo','PC','Tenho'],'collection platform reset')
   clearTimeout(d.prefTimer30)
  })
  await test('Sub-abas reais: clique cumulativo, cores próprias, busca e união de cards',async()=>{
   const stash=core.settings
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{size:100,settings:{groupShelf207:false,filters630:{mediaTabs21:true,shelf:'Todas',authorShelf1712:'Todas',collectionShelf252:'Todas',profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   const defs=[['Mangá','Mangá Sintético','Autoria Mista','Coleção Mangá'],['Quadrinho','HQ Sintética','Autoria Mista','Coleção HQ'],['Livro','Livro Sintético','Autoria Livro','Coleção Livro']]
   for(const [format,title,creator,g] of defs){
    const group=add('Coleções/'+g+'.md',{type:'collection',format,title:g,total:1,phExample161:true},'')
    add('Obras/'+title+'.md',{type:'work',format,title,creator,collection:group.path,volume:'1',status:states[2],owned:true,tags:['tema/terror'],phExample161:true},'')
   }
   const select=name=>{const b=root.querySelector('.authorShelves1713 [data-media346="'+name+'"]');assert(b,'media button missing '+name);b.click()}
   const active=()=>[...root.querySelectorAll('.authorShelves1713 button[data-media346]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.getAttribute('data-media346'))
   const nav=name=>{const b=[...root.querySelectorAll('.ph-nav button')].find(b=>b.textContent===name);assert(b,'tab missing '+name);b.click()}
   const titles=()=>[...root.querySelectorAll('.copy158 strong')].map(x=>x.textContent)
   d.drawBody24(p)
   eq(active(),['Todas'],'All initial')
   select('Mangás');eq(active(),['Mangás'],'first selected');assert(titles().includes('Mangá Sintético')&&!titles().includes('HQ Sintética'),'single shelf')
   const search=root.querySelector('input.p9-search');change(search,'sintétic')
   change(root.querySelector('select.p8-Ordem'),'score');change(root.querySelector('select.p8-Acervo'),'Tenho');change([...root.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')),states[2]);select('Quadrinhos')
   eq([p.sort8,p.collection,p.status],['score','Tenho',states[2]],'shelf controls reset on click')
   eq([root.querySelector('select.p8-Ordem').value,root.querySelector('select.p8-Acervo').value,[...root.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')).value],['score','Tenho',states[2]],'shelf controls not synchronized')
   eq(active(),['Quadrinhos','Mangás'],'two pressed');captureFixture('shelf',root,root.querySelector('.mediaFrame347'));eq(p.query9,'sintétic','search reset')
   assert(titles().includes('Mangá Sintético')&&titles().includes('HQ Sintética')&&!titles().includes('Livro Sintético'),'shelf union')
   p.theme30=['Terror'];select('Mangás');eq(active(),['Quadrinhos'],'one removed');eq(p.theme30,['Terror'],'themes reset')
   assert(titles().includes('HQ Sintética')&&!titles().includes('Mangá Sintético'),'remove media results')
   select('Quadrinhos');eq(active(),['Todas'],'empty returns All')
   nav('Autores');select('Mangás');change(root.querySelector('.authorTools330 select'),'Mais Obras');select('Quadrinhos');eq(p.order160,'Mais Obras','author sort click lost');eq(active(),['Quadrinhos','Mangás'],'author union');eq(titles().filter(t=>t==='Autoria Mista').length,1,'author duplicated');assert(!titles().includes('Autoria Livro'),'unselected author visible')
   const ink=(name)=>root.querySelector('.authorShelves1713 [data-media346="'+name+'"]').style.getPropertyValue('color')
   eq(ink('Mangás'),oracleTypes206['Mangás'][1],'manga color');eq(ink('Quadrinhos'),oracleTypes206.Quadrinhos[1],'comic color')
   nav('Coleções');select('Quadrinhos');change(root.querySelector('select.p8-Ordem'),'Nota');change(root.querySelector('select.p8-Acervo'),'Tenho');select('Mangás');eq([p.co9,p.groupAcervo252],['Nota','Tenho'],'collection control click lost');eq(active(),['Quadrinhos','Mangás'],'collection union')
   const cards=[...root.querySelectorAll('.p9-group')].map(x=>x.textContent)
   assert(cards.some(t=>t.includes('Coleção Mangá'))&&cards.some(t=>t.includes('Coleção HQ'))&&!cards.some(t=>t.includes('Coleção Livro')),'collections union')
   clearTimeout(d.prefTimer30);root.remove()
  })
  await test('4.5.4: busca exata na Estante precede resultados parciais e mantém a ordem escolhida',async()=>{
   const selections=[]
   const fixture=(name,at,rating,creator='')=>{const f=add('Obras/Busca exata '+name+'.md',{type:'work',format:'Filme',title:name,creator,status:states[2],owned:true,addedAt360:at,rating},'');selections.push(f);return f}
   const exact=fixture('Us',100,1,'Fixture')
   const partial=fixture('Hush',300,5,'Fixture')
   const meta=fixture('Outro Filme',200,4,'Augustus Fixture')
   const unrelated=fixture('Um Filme',400,3,'Fixture')
   const see=()=>core.rows().filter(x=>selections.includes(x.f))
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{rows:see,size:100,settings:{groupShelf207:false,filters630:{mediaTabs21:true,shelf:'Filmes'}}})
   d.draw=p=>d.drawBody24(p);d.drawBody24(p)
   const names=()=>[...root.querySelectorAll('.copy158 strong')].map(x=>x.textContent)
   const q=()=>root.querySelector('input.p9-search'),sort=value=>change(root.querySelector('select.p8-Ordem'),value)
   sort('addedRecent');eq(names(),['Um Filme','Hush','Outro Filme','Us'],'unsearched order unchanged')
   change(q(),'uS');eq(names(),['Us','Hush','Outro Filme'],'exact title first, even if old')
   eq(p.sort8,'addedRecent','preference preserved')
   sort('score');eq(names(),['Us','Hush','Outro Filme'],'exact title survives alternate sorting')
   sort('addedOld');eq(names(),['Us','Outro Filme','Hush'],'remaining results respect order')
   change(q(),'h');eq(names(),['Hush'],'partial matching still works')
   change(q(),'');eq(names(),['Us','Outro Filme','Hush','Um Filme'],'clear returns selected order')
   clearTimeout(d.prefTimer30);root.remove();for(const f of selections)store.delete(f.path)
  })
  await test('4.5.4: exactness ignores case, diacritics and padding; grouped matching member promotes its collection',async()=>{
   const w=(path,title,at,collection)=>({f:{path},m:{title,type:'work',format:'Livro',collection,addedAt360:at}})
   const group={f:{path:'g'},m:{title:'Série Exemplo',type:'collection',addedAt360:1}}
   const member=w('m','Órbita',1,'g'),otherMember=w('m2','Órbita Dois',9,'g'),partial=w('p','Órbita Maior',100),own=w('e','Órbita',2)
   const index=new Map([['g',{group,vs:[otherMember,member]}]])
   const order=(q,rows)=>shelfRows207(rows,index,'addedRecent',()=>false,x=>x.m.title,x=>x,index,undefined,q).map(x=>x.f.path)
   eq(order('  ORBITA  ',[otherMember,partial,member,own]),['e','g','p'],'displayed exact before grouped exact and partial')
   eq(order('  ORBITA  ',[otherMember,partial,own]),['e','p','g'],'filtered member does not promote collection')
   eq(order('',[otherMember,partial,member,own]),shelfRows207([otherMember,partial,member,own],index,'addedRecent',()=>false,x=>x.m.title).map(x=>x.f.path),'empty query unchanged')
  })
  await test('Ordenações reais: datas distintas, seleção, busca, grupos e atividade assíncrona',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{size:100,settings:{groupShelf207:false,filters630:{mediaTabs21:true,shelf:'Livros',collectionShelf252:'Livros',profiles18:{Estante:{Livros:{sort8:'addedRecent'}},Coleções:{Livros:{co9:'Recentes'}}}}}})
   d.draw=p=>d.drawBody24(p)
   const rows=[['A',100,'2025-01','2024-01-01'],['B',300,'2024','2023-01-01'],['C',200,'2023','2025-01-01'],['D',null,'','']]
   for(const [code,addedAt360,release,consumed] of rows){
    const title='Sort Fixture '+code,g=add('Coleções/'+title+'.md',{type:'collection',format:'Livro',title:'Coleção '+title,total:1,addedAt360,release},'')
    add('Obras/'+title+'.md',{type:'work',format:'Livro',title,collection:g.path,volume:1,status:consumed?states[1]:states[2],owned:true,addedAt360,release,date:'2030-01-01'},'## Histórico\n\n'+(consumed?block(consumed,states[1],'',{n:50,time:'12:00'}):block('2030-01-01',states[2],'',{initial:true})))
   }
   d.drawBody24(p)
   change(root.querySelector('input.p9-search'),'Sort Fixture')
   const names=()=>[...root.querySelectorAll('.copy158 strong')].map(x=>x.textContent).filter(t=>t.startsWith('Sort Fixture')).map(t=>t.at(-1).toUpperCase())
   const sort=value=>change(root.querySelector('select.p8-Ordem'),value)
   const wanted={addedRecent:['B','C','A','D'],addedOld:['A','C','B','D'],releaseRecent:['A','B','C','D'],releaseOld:['C','B','A','D'],recent:['C','A','B','D'],old:['B','A','C','D']}
   for(const [value,order] of Object.entries(wanted)){sort(value);await wait(()=>names().length===4,'activity loading not resolved');eq(names(),order,value);eq(p.query9,'Sort Fixture','search reset')}
   sort('addedOld');captureFixture('sort360',root,root.querySelector('.p9-filters'))
   const nav=[...root.querySelectorAll('.ph-nav button')].find(b=>b.textContent==='Coleções');nav.click()
   change(root.querySelector('input.p9-search'),'Sort Fixture')
   await wait(()=>root.querySelectorAll('.p9-group').length===4,'collection activity loading')
   eq(p.co9,'Última Atividade','legacy selection')
   const groupNames=()=>[...root.querySelectorAll('.p9-group .p11-grouphead strong')].map(e=>e.textContent.at(-1).toUpperCase())
   eq(groupNames(),wanted.recent,'collection initial activity')
   for(const [value,label] of dateSort360){sort(label);await wait(()=>groupNames().length===4,'collection date loading');eq(groupNames(),wanted[value],label)}
   clearTimeout(d.prefTimer30);root.remove()
  })
  await test('Cronologia: período à direita da busca, seleção, cancelamento e filtros preservados',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Cronologia',sub:'Visão Geral',stack:[],limit:100,mode9:'Tudo',timelineQ:'Crono Fixture',kind9:'Todos'}
   const f=add('Obras/Crono Fixture.md',{type:'work',title:'Crono Fixture',format:'Livro',owned:true,status:states[1],date:'2025-02-01'},'## Histórico\n\n'+block('2025-01-01',states[0],'',{n:20,time:'12:00'})+'\n\n'+block('2025-02-01',states[1],'',{n:50,time:'12:00'}))
   const d=Object.assign(Object.create(Diary.prototype),core,{rows:()=>[{f,m:splitDoc(get(f).raw).m}],size:100,settings:{filters630:{mediaTabs21:true,profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   d.drawBody24(p)
   const period=()=>root.querySelector('.timelineSearch361 .p11-period'),q=()=>root.querySelector('.timelineSearch361 input.p9-search'),filter=root.querySelector('.p11-tools')
   assert(period()&&q(),'missing period/search');assert(period().parentElement===q().parentElement,'not in same row');assert(period().parentElement.children[0]===q()&&period().parentElement.children[2]===period(),'period not right of search')
   assert(!filter.querySelector('.p11-period')&&!filter.querySelector('input.p9-search')&&filter.querySelectorAll('select').length===3,'filters not separated')
   eq(period().getAttribute('aria-pressed'),'false','initial period');eq(q().value,'Crono Fixture','search')
   await wait(()=>root.querySelectorAll('.p9-day').length===2,'all timeline days')
   captureFixture('timeline361',root,period().parentElement)
   period().click();let modal=modalList.at(-1);eq(modal.titleEl.textContent,'Período','period dialog')
   clicked(modal,'Cancelar').click();eq(p.mode9,'Tudo','cancel changed period');eq(q().value,'Crono Fixture','cancel changed search')
   period().click();modal=modalList.at(-1);change(input(modal,'De'),'2025-01-01');change(input(modal,'Até'),'2025-01-31');clicked(modal,'Aplicar').click()
   await wait(()=>root.querySelectorAll('.p9-day').length===1,'range not applied')
   eq([p.mode9,p.date9,p.end9,p.timelineQ],['Intervalo','2025-01-01','2025-01-31','Crono Fixture'],'period state')
   eq(period().getAttribute('aria-pressed'),'true','active period');assert(period().getAttribute('aria-label').includes('01/01/2025 – 31/01/2025'),'full accessible date range');assert(period().querySelector('.periodCompact361'),'compact label missing')
   captureFixture('timelineRange361',root,period().parentElement)
   period().click();modal=modalList.at(-1);eq(input(modal,'De').value,'2025-01-01','range restored');eq(input(modal,'Até').value,'2025-01-31','range end restored')
   clicked(modal,'Tudo').click();await wait(()=>root.querySelectorAll('.p9-day').length===2,'reset not applied');eq(q().value,'Crono Fixture','search lost on reset')
   const today=date(),previous=new Date();previous.setDate(previous.getDate()-6)
   const week=[previous.getFullYear(),String(previous.getMonth()+1).padStart(2,'0'),String(previous.getDate()).padStart(2,'0')].join('-')
   const before=notices.length
   for(const [label,from,until] of [['Este Ano',today.slice(0,4)+'-01-01',today],['Este Mês',today.slice(0,8)+'01',today],['7 Dias',week,today],['Hoje',today,today],['Tudo','','']]){
    period().click();modal=modalList.at(-1);clicked(modal,label).click()
    eq([p.mode9,p.date9,p.end9],[!from?'Tudo':from===until?'Dia':'Intervalo',from,until],label)
    assert(!modal.modalEl.isConnected,label+' not closed');eq(q().value,'Crono Fixture','search preserved')
   }
   period().click();modal=modalList.at(-1);change(input(modal,'Ir para o Mês'),'2024-02');clicked(modal,'Abrir Mês').click();eq([p.date9,p.end9],['2024-02-01','2024-02-29'],'leap month')
   period().click();modal=modalList.at(-1);change(input(modal,'De'),'2025-01-01');clicked(modal,'Só Este Dia').click();eq([p.mode9,p.date9,p.end9],['Dia','2025-01-01','2025-01-01'],'single date')
   eq(notices.length,before,'valid presets must not error')
   period().click();modal=modalList.at(-1)
   for(const [a,b] of [['2025-01-01',''],['2025-02-30','2025-03-01'],['2025-02-01','2025-01-01'],['2025-01','2025-02-01']]){
    change(input(modal,'De'),a);change(input(modal,'Até'),b);const n=notices.length;clicked(modal,'Aplicar').click();assert(modal.modalEl.isConnected&&notices.length===n+1,'invalid period accepted');eq([p.date9,p.end9],['2025-01-01','2025-01-01'],'invalid changed saved range')
   }
   clicked(modal,'Cancelar').click();clearTimeout(d.prefTimer30);root.remove()
  })
  await test('Afinidade: selos, ponto decimal e faixas correspondem exatamente à nota exibida',async()=>{
   for(const [score,display,name,color] of [[5,'5.0','Muito Alta','#82cc72'],[4.3,'4.3','Muito Alta','#82cc72'],[4.29,'4.3','Muito Alta','#82cc72'],[4.24,'4.2','Alta','#b7d477'],[4,'4.0','Alta','#b7d477'],[3.96,'4.0','Alta','#b7d477'],[3.94,'3.9','Moderada','#e6b561'],[3.7,'3.7','Moderada','#e6b561'],[3.64,'3.6','Baixa','#e28288'],[0,'0.0','Baixa','#e28288']]){
    eq(affinityBand372(score),{text:display,name,color},'score '+score)
   }
   eq(preset630('Recomendado',[],{}).recommendBand372,'Afinidades','initial default')
   eq(preset630('Recomendado',[],{recommendBand372:'Alta'}).recommendBand372,'Alta','configured preference')
   eq(preset630('Recomendado',[],{recommendBand372:'invalid'}).recommendBand372,'Afinidades','invalid preference fallback')
  })
  await test('Recomendado: elegibilidade, ranking completo sem corte, ações, filtros, navegação e integridade',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Recomendado',sub:'Visão Geral',stack:[],limit:24}
   const added=[],today='2026-12-23',make=(name,meta={})=>{const f=add('Obras/Reco '+name+'.md',{type:'work',title:'Reco '+name,format:'Livro',status:states[2],owned:true,creator:'Autoria Sintética',release:'2020',tags:['tema/terror'],...meta},'## Histórico');added.push(f);return f}
   const group=(name,mode,meta={})=>{const f=add('Coleções/Reco '+name+'.md',{type:'collection',title:'Reco '+name,format:'Livro',collectionMode:mode,total:3,...meta},'');added.push(f);return f}
   const serial=group('Sequência','serial'),ind=group('Editorial','independent')
   make('Seq 1',{collection:serial.path,volume:1,status:states[1],rating:4})
   make('Seq 2',{collection:serial.path,volume:2,owned:false,wishlist:true})
   make('Seq 3',{collection:serial.path,volume:3,owned:true})
   make('Ind 1',{collection:ind.path,volume:1,owned:false,wishlist:true})
   make('Ind 2',{collection:ind.path,volume:2})
   make('Ind 3',{collection:ind.path,volume:3})
   make('Filme',{format:'Filme',owned:false,creator:'Outra Autoria'})
   make('Em Curso',{status:states[0],position:12,total:50})
   make('Pausado',{status:states[3]});make('Abandonado',{status:states[4]});make('Concluído',{status:states[1]})
   make('Futuro',{release:'2099-01-01'});make('Sem Acervo',{owned:false});make('Anunciado',{releaseStatus:'announced',release:''})
   make('Anime Espera',{format:'Anime',owned:false,release:'2025',seasons:{1:1},seasonPositions:{1:0},episodeReleases:{1:{1:'2099-01-01'}}})
   const purchased=make('Compra',{owned:false,wishlist:true,format:'Mangá'}),reading=make('Leitura',{total:180})
   for(let i=0;i<47;i++)make('Variação '+i,{owned:i%2===0,wishlist:i%2!==0,creator:i%2?'Outra Autoria':'Autoria Sintética'})
   const rows=()=>core.rows().filter(x=>added.some(f=>f.path===x.f.path))
   const settings={filters630:{mediaTabs21:true,recommendShelf370:'Todas',recommendMode370:'Todos',profiles18:{}},stars12:[['@autor/autoria sintetica','ph-author']],tasteWeights352:{favoriteAuthors:40,authors:30,themes:20,recent:10},home291:{buy:{media:['Mangás'],deferred:[{path:purchased.path,until:null}]}}}
   const d=Object.assign(Object.create(Diary.prototype),core,{rows,size:24,settings})
   d.draw=p=>d.drawBody24(p)
   const works=rows().filter(x=>x.m.type==='work'),groups=rows().filter(x=>x.m.type==='collection'),taste=tasteProfile400(works,groups,{today,favoriteAuthorOf:a=>a==='autoria sintetica'})
   const ranked=recommendRows370(works,groups,taste,()=>false,today)
   const paths=ranked.map(r=>r.x.f.path),names=ranked.map(r=>r.x.m.title),before=Object.fromEntries(added.map(f=>[f.path,get(f).raw]))
   assert(names.length>48,'full eligibility missing')
   for(const name of ['Seq 1','Seq 3','Pausado','Abandonado','Concluído','Futuro','Sem Acervo','Anunciado','Anime Espera'])assert(!names.includes('Reco '+name),'ineligible '+name)
   for(const name of ['Seq 2','Ind 1','Ind 2','Ind 3','Filme','Em Curso','Compra','Leitura'])assert(names.includes('Reco '+name),'missing '+name)
   assert(ranked.every((r,i)=>i===0||ranked[i-1].rankScore>=r.rankScore),'not descending')
   eq(recommendRows370([...works].reverse(),[...groups].reverse(),taste,()=>false,today).map(r=>r.x.f.path),paths,'stable tie order')
   d.drawBody24(p)
   const nav=()=>root.querySelectorAll('.ph-nav button')
   // Strict DOM double supports descendant selectors, not the child combinator.
   const host=()=>root.querySelector('.recommend370'),visible=()=>host()?.children.filter(e=>e.tagName==='DIV')||[]
   const find=n=>visible().find(e=>e.querySelector('strong')?.textContent==='Reco '+n)
   eq(visible().length,24,'first page')
   assert(nav().some(b=>b.textContent==='Recomendado')&&nav().some(b=>b.textContent==='Cronologia'&&b.querySelector('.ph-icon')?.dataset.icon==='clock'),'navigation clock and text')
   captureFixture('recommend370',root,root)
   while(root.querySelector('.recommendResults370 button.more254'))root.querySelector('.recommendResults370 button.more254').click()
   eq(visible().length,ranked.length,'all results available')
   assert(!root.querySelector('.recommendMeta370')&&!root.querySelector('.recommendCount370'),'redundant line remains')
   const band=()=>root.querySelector('.recommendBand372')
   const allCards=visible().map(e=>({title:e.querySelector('strong').textContent,score:e.querySelector('.recommendScore370').textContent,band:e.querySelector('.recommendScore370').getAttribute('data-affinity372'),color:e.querySelector('.recommendScore370').style.getPropertyValue('--score370')}))
   assert(allCards.every(r=>/^\d\.\d$/.test(r.score)&&r.color===affinityBand372(Number(r.score)).color&&r.band===affinityBand372(Number(r.score)).name),'badge label or color differs from visible score')
   for(const name of affinityOptions372.slice(1)){
    change(band(),name)
    while(root.querySelector('.recommendResults370 button.more254'))root.querySelector('.recommendResults370 button.more254').click()
    eq(visible().map(e=>e.querySelector('strong').textContent),allCards.filter(r=>r.band===name).map(r=>r.title),'band membership and order '+name)
    eq(p.recommendBand372,name,'filter state')
   }
   change(band(),'Afinidades')
   while(root.querySelector('.recommendResults370 button.more254'))root.querySelector('.recommendResults370 button.more254').click()
   eq(visible().length,ranked.length,'all restored after band filter')

   assert(find('Compra')?.querySelector('.buyAction290')&&find('Filme')?.querySelectorAll('button.ph-action')[0].textContent.includes('Registrar Progresso')&&find('Leitura')?.querySelectorAll('button.ph-action')[0].textContent.includes('Registrar Progresso'),'context actions')
   assert(find('Compra').querySelector('.recommendReason370').textContent==='Autor Favorito','explicit favorite reason')
   find('Compra').querySelector('.recommendScore370').click();await wait(()=>modalList.at(-1)?.modalEl.isConnected,'affinity detail opens');assert(modalList.at(-1).contentEl.textContent.includes('Confiança'));modalList.at(-1).close()
   find('Compra').querySelector('.buyAction290').click();await wait(()=>menus.length>0,'buy menu');eq(menus.at(-1).entries.map(e=>e.title),['Marcar como Tenho','Comprar na Amazon BR'],'purchase menu actions')
   const q=()=>root.querySelector('input.p9-search'),mode=()=>root.querySelector('.recommendControls370 select')
   change(q(),'Reco Leitura');eq(visible().length,1,'search');find('Leitura').querySelector('button.ph-action').click();await wait(()=>modalList.at(-1)?.modalEl.isConnected,'record modal');modalList.at(-1).close()
   change(q(),'');change(mode(),'Comprar');assert(visible().length>0&&visible().every(e=>e.querySelector('.buyAction290')),'buy filter')
   const purchasedBand=find('Compra').querySelector('.recommendScore370').getAttribute('data-affinity372')
   change(band(),purchasedBand)
   assert(visible().every(e=>e.querySelector('.buyAction290')&&e.querySelector('.recommendScore370').getAttribute('data-affinity372')===purchasedBand),'combined purpose and affinity filter')
   const manga=root.querySelectorAll('.mediaFrame347 button').find(b=>b.textContent.trim()==='Mangás');manga.click();eq(p.recommendMode370,'Comprar','mode lost on media change');eq(p.recommendBand372,purchasedBand,'band lost on media change')
   eq(visible().length,1,'media filter');assert(find('Compra'),'home snooze removed full result')
   change(q(),'#comedia');eq(visible().length,0,'theme search mismatch')
   const reset=root.querySelectorAll('.recommendControls370 button').find(b=>b.textContent==='Restaurar Filtros');reset.click();eq(p.recommendMode370,'Todos','mode reset');eq(p.recommendBand372,'Afinidades','affinity reset');eq(q().value,'','search reset')
   nav().find(b=>b.textContent==='Cronologia').click();eq(p.tab,'Cronologia','clock route')
   nav().find(b=>b.textContent==='Recomendado').click();eq(p.tab,'Recomendado','tab route');eq(p.recommendShelf370,'Todas','initial preference')
   eq(Object.fromEntries(added.map(f=>[f.path,get(f).raw])),before,'personal records changed')
   await menus.at(-1).entries[0].click();const owned=splitDoc(get(purchased).raw);assert(owned.m.owned&&!owned.m.wishlist&&owned.body===splitDoc(before[purchased.path]).body,'explicit acervo action');d.drawBody24(p);change(root.querySelector('input.p9-search'),'Reco Compra');assert(find('Compra')&&!find('Compra').querySelector('.buyAction290')&&find('Compra').querySelector('button.ph-action').textContent.includes('Registrar Progresso'),'action updated after purchase')
   assert(!d.settings.buyRotation325,'rotation modified')
   clearTimeout(d.prefTimer30);clearTimeout(p.homeTimer291);p.filterAbort313?.abort();root.remove();for(const f of added)store.delete(f.path)
  })
  await test('4.2.1: + abre o menu Adicionar idêntico em todas as nove abas',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
   const d=Object.assign(Object.create(Diary.prototype),core,{settings:{filters630:{mediaTabs21:true,profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   const expected=['Obra','Registro Rápido','Coleção','Autor','Pensamento','Ideia']
   for(const tab of ['Início','Estante','Autores','Coleções','Diário','Recomendado','Cronologia','Estatísticas','Sistema']){
    p.tab=tab;d.drawBody24(p)
    const plus=root.querySelectorAll('.ph-nav button').find(b=>b.querySelector('.ph-icon')?.dataset.icon==='plus')
    assert(plus,'+ ausente em '+tab);plus.click()
    const box=modalList.at(-1);eq(box.titleEl.textContent,'Adicionar','menu de '+tab)
    const labels=[...box.contentEl.querySelectorAll('.add201 button')].map(b=>b.querySelector('strong')?.textContent)
    eq(labels,expected,'opções em '+tab);box.close()
   }
   clearTimeout(d.prefTimer30);clearTimeout(p.homeTimer291);p.filterAbort313?.abort();root.remove()
  })
  await test('4.6.0: nota e abandono, pausa ou progresso parcial são independentes',async()=>{
   const today='2026-12-26',m={type:'work',title:'Fixture retroativa',format:'Filme',release:'2019-04-05',status:states[2],rating:4,ratedAt625:Date.parse('2026-12-24T13:00:00')}
   const rating=block('2026-12-24','Avaliação','4.0 ★',{kind:'rating',rating:4,time:'13:00',id:'rating-retro'})
   const raw=writeDoc(m,'## Histórico\n\n'+rating),p=historyPlan460(raw,today),d=splitDoc(p.after)
   eq(d.m.status,states[1],'pending work corrected');eq(d.m.date,'2019-04-05','modern launch fallback');eq(d.m.rating,4,'unchanged score');eq(d.m.ratedAt625,m.ratedAt625,'unchanged timestamp')
   eq(history(d.body).length,1,'one completion');eq(ratingsInHistory450(d.body)[0].data.id,'rating-retro','rating retained');eq(historyPlan460(p.after,today).after,p.after,'idempotent')
   const older=splitDoc(historyPlan460(writeDoc({...m,release:'1992-01-01'},'## Histórico'),today).after).m
   assert(older.date>='2015-01-01'&&older.date<='2025-12-31','older release date range')
   for(const status of [states[0],states[3],states[4]]){
    const event=block('2024-06-03',status,'Preservar comentário',{id:'progress-retro',n:30,total:100,u:'%',time:'18:30'})
    const work={...m,format:'Jogo',status,date:'2024-06-03',position:30}
    const original=writeDoc(work,'## Histórico\n\n'+event+'\n'+rating)
    eq(historyPlan460(original,today).after,original,'no flag for valid '+status)
    if(status!==states[0]){const change={...work,rating:2};eq(completeRated455({...work,rating:null},change,splitDoc(original).body),[],'first rating does not override '+status);eq(completeRated455(work,change,splitDoc(original).body),[],'rating change does not override '+status)}
   }
   const season={type:'work',title:'Fixture parcial',format:'Anime',status:states[0],season:1,total:13,position:4,date:'2026-03-01',seasons:{1:13},seasonPositions:{1:4},seasonRatings230:{1:4},rating:4}
   const e=block('2026-03-01',states[0],'',{season:1,n:4,total:13,u:'Episódios',id:'partial'})
   const r=block('2026-03-01','Avaliação','',{kind:'rating',season:1,rating:4,id:'season-rating'})
   const partial=writeDoc(season,'## Histórico\n\n'+e+'\n'+r)
   eq(historyPlan460(partial,today).after,partial,'partial rated season does not flag')
   const pendingSeries=writeDoc({...season,status:states[2],position:0,seasonPositions:{1:0}},'## Histórico\n\n'+r)
   eq(historyPlan460(pendingSeries,today).after,pendingSeries,'no invented episodes in retrospective repair')
  })
  await test('4.6.0: integridade detecta avaliação divergente, data futura e ID duplicado sem alterar fichas',async()=>{
   const today='2026-12-26',m={type:'work',title:'Fixture divergente',format:'Filme',status:states[2],rating:3}
   const note=block('2026-12-24','Avaliação','',{kind:'rating',rating:4,id:'duplicate'})
   const raw=writeDoc(m,'## Histórico\n\n'+note)
   assert(historyIntegrity460(m,splitDoc(raw).body,today).includes('Avaliação divergente do histórico'),'real mismatch')
   eq(historyPlan460(raw,today).after,raw,'do not override grade or history')
   const future=writeDoc({...m,rating:4},'## Histórico\n\n'+block('2099-01-01','Avaliação','',{kind:'rating',rating:4}))
   assert(historyIntegrity460(splitDoc(future).m,splitDoc(future).body,today).includes('Data futura no histórico'),'future event')
   eq(historyPlan460(future,today).after,future,'no speculative fix')
   const dup=writeDoc({...m,rating:4},'## Histórico\n\n'+note+'\n'+block('2026-12-25',states[2],'',{id:'duplicate'}))
   eq(historyPlan460(dup,today).after,dup,'duplicate rating/consumption ID not rewritten')
  })
  await test('4.6.0: diagnóstico comum lista e resolve histórico com seleção, prévia e desfazer',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   const note=(n,season=null)=>block('2024-06-02','Avaliação','',{kind:'rating',rating:n,...(season?{season}:{})})
   const film={type:'work',format:'Filme',release:'2020-01-01',durationMinutes:95,rating:4,summary:'Fixture',status:states[2]}
   const a=add('Obras/Fixture Pendência.md',{...film,title:'Fixture Pendência'},'## Histórico\n\n'+note(4))
   const b=add('Obras/Fixture Histórico Ausente.md',{...film,title:'Fixture Histórico Ausente',status:states[1],date:'2022-01-01'},'## Histórico\n\n'+note(4))
   const c=add('Obras/Fixture Abandonado.md',{type:'work',title:'Fixture Abandonado',format:'Jogo',status:states[4],date:'2024-06-01',rating:1,position:30},'## Histórico\n\n'+block('2024-06-01',states[4],'',{n:30,total:100,u:'%'})+'\n'+note(1))
   const d=add('Obras/Fixture Temporada Parcial.md',{type:'work',title:'Fixture Temporada Parcial',format:'Anime',status:states[0],date:'2024-06-01',rating:4,seasonRatings230:{1:4},season:1,total:13,position:4,seasons:{1:13},seasonPositions:{1:4}},'## Histórico\n\n'+block('2024-06-01',states[0],'',{season:1,n:4,total:13,u:'Episódios'})+'\n'+note(4,1))
   const language=add('Obras/Fixture Idioma.md',{type:'work',title:'Fixture Idioma',format:'Filme',creator:'Fixture Autor',cover:'[[Anexos/Capas/fixture.jpg]]',durationMinutes:80,summary:'Fixture',status:states[2]},'## Histórico')
   const announced=add('Obras/Fixture Anunciada.md',{type:'work',title:'Fixture Anunciada',format:'Filme',release:'2099-12-31',releaseStatus:'announced',status:states[2]},'## Histórico')
   const before=[a,b,c,d].map(f=>get(f).raw)
   try{
    await inspectVault(core,()=>{},null,{mode:'Histórico'})
    const dlg=modalList.at(-1)
    const alerts=[...dlg.contentEl.querySelectorAll('.diag-alert')].filter(row=>!row.hidden)
    eq(alerts.length,2,'one common alert per genuine pending record, no false positives')
    assert(alerts.every(row=>row.textContent.includes('Histórico · registros ausentes')),'common history cards')
    assert(alerts.some(row=>row.textContent.includes('Pendente → Concluído')),'preview in same card')
    assert(!clicked(dlg,'Corrigir Históricos')&&!clicked(dlg,'Corrigir Conclusões por Nota'),'no nested diagnostic tools')
    const filter=dlg.contentEl.querySelector('.tools200 select');assert(filter,'ordinary filter')
    change(filter,'Tudo')
    const all=[...dlg.contentEl.querySelectorAll('.diag-alert')].filter(row=>!row.hidden)
    assert(all.some(row=>row.textContent.includes('Fixture Idioma')&&row.textContent.includes('Falta preencher · idioma')),'language review visible in main list')
    assert(!all.some(row=>row.textContent.includes('Fixture Anunciada')),'no metadata alerts for an announced title')
    assert(dlg.contentEl.querySelector('.diag-top230').textContent.includes('revisão de idioma'),'count includes language review')
    change(filter,'Idiomas')
    assert([...dlg.contentEl.querySelectorAll('.diag-alert')].filter(row=>!row.hidden).some(row=>row.textContent.includes('Fixture Idioma')),'language filter works')
    change(filter,'Histórico')
    eq([a,b,c,d].map(f=>get(f).raw),before,'opening diagnosis never writes')
    for(const row of alerts){const chk=row.querySelector('input[type=checkbox]');checkGeometry(chk);chk.click()}
    const solve=clicked(dlg,'Resolver Seleção');assert(solve&&!solve.disabled,'standard batch button')
    solve.click();await wait(()=>modalList.at(-1)!==dlg,'confirmation')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(a).raw).m.status===states[1]&&history(splitDoc(get(b).raw).body).length===1,'history batch commit')
    await wait(()=>!core.lock150,'batch unlocked')
    eq(get(c).raw,before[2],'abandoned preserved');eq(get(d).raw,before[3],'partial preserved')
    eq(await undo260(core),2,'both corrections in one undo');eq([a,b,c,d].map(f=>get(f).raw),before,'byte exact restore')
   }finally{
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('4.5.5: avaliação importada sem situação cria conclusão editável',async()=>{
   const m={type:'work',title:'Fixture importada',format:'Filme',status:states[2],date:'',addedAt360:1},r={m,before:null,f:{path:'Obras/Fixture importada.md'},changed:[]}
   detalheConsumo261(core,r,{rating:3.5},[],[])
   eq(m.rating,3.5,'rating');assert(m.ratedAt625>0,'rating registration timestamp');eq(m.date,date(),'ordinary completion date');eq(m.status,states[1],'completed');eq(history(r.history261).length,1,'completion event');assert(!m.affinityRatedAt312,'prospective affinity unchanged');eq(ratingsInHistory450(r.history261).length,1,'normal rating event in imported history')
  })
  await test('4.5.5: avaliação conclui obra, não duplica nem desfaz consumo',async()=>{
   const f=add('Obras/Fixture concluir por nota.md',{type:'work',title:'Fixture concluir por nota',format:'Livro',status:states[0],total:240,position:80},'## Histórico')
   const rate=async(index)=>{
    rate625(core,f,splitDoc(get(f).raw).m,false,null,'Fixture')
    const modal=modalList.at(-1)
    modal.contentEl.querySelectorAll('.ph-stars button')[index].click();await save(modal)
   }
   await rate(3)
   let d=splitDoc(get(f).raw)
   eq(d.m.status,states[1],'completed');eq(d.m.position,240,'full pages');eq(history(d.body).length,1,'normal completion');eq(ratingsInHistory450(d.body).length,1,'rating')
   const id=history(d.body)[0].data.id
   await rate(4);d=splitDoc(get(f).raw);eq(history(d.body).length,1,'no duplicate');eq(history(d.body)[0].data.id,id,'preserved ID')
   const before={...d.m};d.m.rating=null;eq(completeRated455(before,d.m,d.body),[],'removing rating does not reopen')
   store.delete(f.path)
  })
  await test('4.6.0: avaliar temporada parcial preserva episódios e nota; temporada não iniciada pode concluir',async()=>{
   const today=date(),m={type:'work',title:'Fixture temporadas',format:'Série',status:states[0],season:1,total:3,position:1,seasons:{1:3,2:4,3:2},seasonPositions:{1:1,2:0},seasonRatings230:{},episodeReleases:{3:{1:'2099-01-01',2:'2099-01-08'}}}
   const first=block(today,states[0],'Progresso original',{season:1,n:1,total:3,u:'Episódios'})
   const body='## Histórico\n\n'+first,f=add('Obras/Fixture temporadas concluídas.md',m,body)
   rateSeasons230(core,f,splitDoc(get(f).raw).m,1)
   const modal=modalList.at(-1);modal.contentEl.querySelectorAll('.ph-stars button')[3].click();await save(modal)
   let d=splitDoc(get(f).raw),rows=seasonStats174(d.m).rows
   eq(rows.map(r=>r.n),[1,0,0],'partial season not completed');eq(d.m.status,states[0],'still in progress');eq(history(d.body).length,1,'original event only');eq(ratingsInHistory450(d.body).length,1,'season rating saved')
   const previous=JSON.parse(JSON.stringify(d.m));putRatings230(d.m,[[2,4]])
   const completion=completeRated455(previous,d.m,d.body)
   eq(completion.length,1,'wholly released untouched season completion');eq(seasonStats174(d.m).rows.map(r=>r.n),[1,4,0],'other seasons preserved');eq(d.m.status,states[0],'other season unfinished')
   const prior=JSON.parse(JSON.stringify(d.m));putRatings230(d.m,[[3,4]])
   eq(completeRated455(prior,d.m,d.body),[],'future season not filled')
   store.delete(f.path)
  })
  await test('4.5.5: jogo concluído sem artificialmente completar 100% e situação explícita respeitada',async()=>{
   const m={type:'work',title:'Fixture jogo',format:'Jogo',status:states[0],position:40,rating:4}
   const lines=completeRated455({...m,rating:null},m,'## Histórico')
   eq(m.status,states[1],'game finished');eq(m.position,40,'game progress preserved');eq(history(lines[0])[0].data.n,40,'editable history')
   const a={type:'work',title:'Fixture explícita',format:'Filme',status:states[2],date:''},r={m:a,before:null,f:{path:'Obras/Fixture explícita.md'},changed:[]}
   detalheConsumo261(core,r,{rating:3.5,status:'pending'},[],[])
   eq(a.status,states[2],'explicit import status honored');eq(history(r.history261).length,0,'no contradictory event')
  })
  await test('4.5.0: conclusão com data normal, ano, lançamento, janela histórica e episódios',async()=>{
   const today='2026-12-24',w={title:'Fixture',format:'Filme',status:'completed',release:'2019-04-05'}
   eq(timeline262(w,today).map(e=>e.date),['2019-04-05'],'modern launch date')
   const old=timeline262({...w,release:'1990-09-01'},today)[0].date
   assert(old>='2015-01-01'&&old<='2025-12-31','historic random window')
   eq(timeline262({...w,release:'1990-09-01'},today)[0].date,old,'stable date')
   const year=timeline262({...w,consumedYear:2024},today)[0].date
   assert(year.startsWith('2024-'),'personally reported year takes precedence')
   eq(timeline262({...w,finished:'2023-02-01'},today)[0].date,'2023-02-01','personally reported exact date')
   const season={title:'Fixture TV',format:'Série',status:'completed',release:'2020-01-01',seasons:[{number:1,total:2,releaseStatus:'released',episodes:[{number:1,release:'2020-01-01'},{number:2,release:'2020-02-01'}]}]}
   const event=timeline262(season,today)[0];eq(event.n,2,'proper episode aggregate');assert(event.date>='2020-02-01','completion after last episode release')
   eq(timeline262({...w,status:'pending'},today),[],'pending not converted to consumption')
   const m={type:'work',title:'Fixture antiga',format:'Filme',status:states[1],release:'2001-04-12',consumedYear:2020,rating:4,date:'',emptyHistory:true,consumo261:true,review:'PRESERVAR'}
   const raw=writeDoc(m,'## Histórico'),result=repairWorkHistory450(raw,today),d=splitDoc(result.after)
   eq(result.completion,1,'one missing completion');eq(result.ratingCount,1,'one existing assessment')
   eq(history(d.body).length,1,'rating is not a progress record');eq(history(d.body,true).length,2,'completion and rating are visible')
   assert(d.m.date.startsWith('2020-')&&!d.m.emptyHistory&&!d.m.consumo261&&!d.m.consumedYear,'ordinary date, no shadow legacy status')
   eq(d.m.rating,4,'rating unchanged');eq(d.m.review,'PRESERVAR','review retained')
   eq(repairWorkHistory450(result.after,today).after,result.after,'idempotent repair')
   const existing=writeDoc({...m,date:'2020-04-03'},'## Histórico\n\n'+block('2020-04-03',states[1],'Sessão original',{id:'session-preserved'}))
   const fixed=repairWorkHistory450(existing,today)
   eq(history(splitDoc(fixed.after).body).map(e=>[e.date,e.status,e.text,e.data]),history(splitDoc(existing).body).map(e=>[e.date,e.status,e.text,e.data]),'existing progress ID and text preserved')
  })
  await test('4.5.0: avaliar, alterar, editar e preservar eventos sem modificar consumo',async()=>{
   const f=add('Obras/Fixture nota editável.md',{type:'work',title:'Fixture nota editável',format:'Filme',status:states[1],date:'2024-05-02',rating:null},'## Histórico\n\n'+block('2024-05-02',states[1],'Sessão original',{id:'original'}))
   const prior=history(splitDoc(get(f).raw).body)[0]
   let m=splitDoc(get(f).raw).m
   rate625(core,f,m,false,null,m.title)
   let modal=modalList.at(-1);modal.contentEl.querySelectorAll('.ph-stars button')[3].click();await save(modal)
   m=splitDoc(get(f).raw).m;eq(m.rating,4,'initial grade')
   rate625(core,f,m,false,null,m.title)
   modal=modalList.at(-1);modal.contentEl.querySelectorAll('.ph-stars button')[4].click();await save(modal)
   let d=splitDoc(get(f).raw),rated=ratingsInHistory450(d.body);eq(rated.map(e=>[e.data.previousRating,e.data.rating]),[[null,4],[4,5]],'assessment and change separately logged');eq(d.m.rating,5,'latest grade')
   eq(history(d.body)[0].data.id,prior.data.id,'original consumption separate');eq(d.m.date,'2024-05-02','rating does not change consumption date')
   editRatingEvent450(core,f,rated[1]);modal=modalList.at(-1)
   assert(modal.contentEl.querySelector('.ratingDates451'),'paired date/time')
   eq(modal.contentEl.querySelectorAll('.ratingPanel451').length,2,'paired rating panels')
   assert(clicked(modal,'Excluir').classList.contains('ratingDelete451'),'separate destructive action')
   captureFixture('ratingModal451',modal.contentEl,modal.contentEl)
   change(input(modal,'Data'),'2024-05-03')
   modal.contentEl.querySelectorAll('.ph-stars')[1].querySelectorAll('button')[2].click()
   await save(modal)
   d=splitDoc(get(f).raw);rated=ratingsInHistory450(d.body)
   eq(rated[1].data.rating,3,'event grade editable');eq(rated[1].date,'2024-05-03','event date editable')
   eq(d.m.rating,4,'latest chronological assessment governs current grade')
   eq(history(d.body)[0].data.id,prior.data.id,'consumption preserved')
   const rewritten=historyPersonal280({f},d.m,d.body,history(d.body),{mode:'clear'},new Map())
   eq(ratingsInHistory450(rewritten.body).map(e=>e.data.id),rated.map(e=>e.data.id),'history change keeps rating events')
   store.delete(f.path)
  })
  await test('4.5.1: notas visuais e alterações de avaliação com estrelas, inclusive meias',async()=>{
   const host=document.body.createDiv({cls:'ratingLog451'})
   for(const [d,label,counts] of [
    [{previousRating:null,rating:3.5},'Avaliação',[1,0]],
    [{previousRating:4.5,rating:3},'Avaliação alterada',[2,1]],
    [{previousRating:3,rating:null},'Avaliação removida',[1,1]]
   ]){
    const rail=ratingHistory451(host,d)
    eq(ratingEventLabel451(d),label,'label')
    eq(rail.querySelectorAll('.ph-stars').length,counts[0],'stars groups')
    eq(rail.querySelectorAll('.ratingArrow451').length,counts[1],'arrow shown only on change')
    for(const starRow of rail.querySelectorAll('.ph-stars'))eq(starRow.querySelectorAll('span').length,5,'five stars')
    if(d.rating===3.5)eq(rail.querySelectorAll('.ph-stars span')[3].style.getPropertyValue('--fill'),'50%','half star')
   }
   captureFixture('ratingEvents451',host,host);host.remove()
  })
  await test('4.5.1: Cronologia sem repetição de episódios e sem perder ações diferentes',async()=>{
   const rec={data:{heading:'Assistido · T1 Ep. 13',season:1,n:13,u:'Episódios'},text:'Comentário meu'}
   eq(episodeTimeline451(rec),{inline:'',preview:''},'ordinary duplicate hidden')
   eq(episodeTimeline451({...rec,data:{...rec.data,n:12}}),{inline:'Assistido · T1 Ep. 13',preview:''},'out of order episode remains explicit')
   eq(episodeTimeline451({...rec,data:{...rec.data,heading:'Desmarcado · T1 Ep. 13'}}),{inline:'Desmarcado · T1 Ep. 13',preview:''},'removal remains explicit')
   eq(episodeTimeline451({...rec,data:{...rec.data,heading:'Maratona em família'}}),{inline:'',preview:'Maratona em família'},'custom heading retained')
   eq(rec.text,'Comentário meu','comment preserved')
   const host=document.body.createDiv({cls:'timelineLine451'})
   timelinePreview451(host,'Comentário meu')
   const inline=host.querySelector('.timelineComment451')
   assert(inline.tagName==='SPAN','short comments remain inline')
   eq(inline.textContent,' · Comentário meu','comment preserved in rendered output')
   timelinePreview451(host,'   ');eq(host.querySelectorAll('.timelineComment451').length,1,'no empty row')
   host.remove()
  })
  await test('4.5.2: Ver Mais no Início abre a Cronologia, sem expandir',async()=>{
   const host=document.body.createDiv(),routes=[]
   const more=recentMore452(host,tab=>routes.push(tab))
   eq(more.textContent,'Ver Mais','label')
   assert(more.classList.contains('more254'),'same visual control')
   eq(more.getAttribute('aria-expanded'),null,'navigation is not an expandable list')
   more.click();eq(routes,['Cronologia'],'direct navigation')
   host.remove()
  })
  await test('4.4.7: guia de estrelinhas, notas exatas, exemplos pessoais, ordenação e preferências',async()=>{
   const added=[],fixture=(name,meta)=>{const f=add('Obras/Guia '+name+'.md',{type:'work',format:'Filme',title:'Guia '+name,status:states[1],...meta},'## Histórico');added.push(f);return f}
   const partnerGroup=add('Coleções/Guia Dela.md',{type:'collection',format:'Filme',title:'Guia Dela',partner240:true},'');added.push(partnerGroup)
   const now=Date.now()
   const a=fixture('Mais recente',{rating:4.5,ratedAt625:now-1000,creator:'Guia Autoria Melhor'})
   const b=fixture('Segundo',{rating:4.5,ratedAt625:now-2000,creator:'Guia Autoria Melhor'})
   fixture('Terceiro',{rating:4.5,ratedAt625:now-3000})
   fixture('Sem Data',{rating:4.5,finished:'2026-12-23'})
   fixture('Dela',{rating:4.5,ratedAt625:now,partner240:true})
   fixture('Dela por coleção',{rating:4.5,ratedAt625:now,collection:partnerGroup.path})
   fixture('Demonstração',{rating:4.5,ratedAt625:now,phExample161:true})
   fixture('Sem nota',{rating:0,ratedAt625:now})
   fixture('Média Fracionária',{rating:4.25,ratedAt625:now})
   const low=fixture('Nota mínima',{rating:0.5,creator:'Guia Autoria Menor'})
   fixture('Fim antigo',{rating:2.5,finished:'2023-01-01'})
   fixture('Fim novo',{rating:2.5,finished:'2025-01-01'})
   fixture('Sem data antiga',{rating:2.5})
   const rows=()=>core.rows().filter(x=>added.some(f=>f.path===x.f.path))
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Início',sub:'Visão Geral',stack:[],limit:24},opened=[]
   const d=Object.assign(Object.create(Diary.prototype),core,{rows,panels:new Set([p]),settings:{includePartner240:true,filters630:{mediaTabs21:true,authorGroups204:true,showEchoes253:false}},openNative:async f=>opened.push(f.path),queue24:panel=>d.drawBody24(panel)})
   d.draw=q=>d.drawBody24(q)
   const panel=()=>root.querySelector('.ratingGuide447')
   const tier=score=>root.querySelector('[data-rating447="'+score+'"]')
   const names=score=>tier(score).querySelectorAll('button.ratingExample447').map(e=>e.querySelector('.ratingArt447').getAttribute('data-theme-tip443'))
   d.drawBody24(p)
   assert(panel(),'visible by default')
   eq(root.querySelectorAll('.ratingTier447').map(n=>+n.getAttribute('data-rating447')),[5,4.5,4,3.5,3,2.5,2,1.5,1,.5],'ten tiers ordered')
   assert(panel().previousElementSibling.textContent==='GUIA DE ESTRELINHAS','own section title')
   eq(panel().nextElementSibling.textContent,'ATUALIZAÇÕES RECENTES','position before updates')
   assert(!root.querySelector('.echo-duo'),'guide independent of echoes')
   eq(names(4.5),['Guia Mais Recente','Guia Segundo','Guia Terceiro'],'three most recent personal ratings, partner and fictional rows excluded')
   eq(names(0.5),['Guia Nota Mínima'],'minimum rating')
   eq(names(2.5),['Guia Fim Novo','Guia Fim Antigo','Guia sem Data Antiga'],'known completion fallback')
   eq(names(4),[],'fractional mean is not an exact four')
   eq(names(5),[],'empty tiers remain')
   eq(tier(4.5).querySelector('.ph-stars').children.map(e=>e.style.getPropertyValue('--fill')),['100%','100%','100%','100%','50%'],'real half stars')
   assert(!panel().querySelector('.ratingGuideIntro447'),'intro removed')
   const layout=panel().querySelector('style').textContent
   assert(layout.includes('grid-template-columns:minmax(0,1fr);gap:19px'),'one column at all widths')
   assert(layout.includes('color:color-mix(in srgb,var(--ratingTone447) 86%,var(--text-muted))'),'tinted descriptions')
   assert(layout.includes('height:0;min-width:0;overflow:visible'),'popout rail')
   assert(layout.includes('--ratingCover448:52px')&&layout.includes('min-height:60px;padding:7px 12px'),'larger covers and cards')
   for(const [score,label,description,tone] of ratingScale447){
    const line=tier(score),rail=line.querySelector('.ratingExamples447')
    assert(rail&&line.children[0].classList.contains('ratingCopy448')&&line.children[1]===rail,'right-side cover rail')
    eq(line.querySelector('.ratingLabel447').textContent,label,'retained label')
    eq(line.querySelector('.ratingDescription447').textContent,description,'retained description')
    eq(line.style.getPropertyValue('--ratingTone447'),tone,'tier color')
    for(const star of line.querySelector('.ph-stars').children)eq(star.style.getPropertyValue('background'),'linear-gradient(90deg,#f7c226 var(--fill),#594e34 var(--fill))','ordinary rating star colors')
    const head=line.querySelector('.ratingHead447');eq(head.children.map(x=>x.className),['ratingNumber447','ph-stars','ratingLabel447'],'label immediately after stars')
    for(const example of rail.querySelectorAll('button.ratingExample447')){
     const art=example.querySelector('.ratingArt447'),name=art.getAttribute('data-theme-tip443')
     const accessible=example.children.find(e=>e.id===example.getAttribute('aria-labelledby'))
     assert(art.querySelector('img')&&accessible?.hidden&&accessible.textContent==='Abrir '+name,'cover only with visually hidden accessible name')
     assert(!example.getAttribute('aria-label')&&!example.getAttribute('title'),'no redundant native/Obsidian tooltip on button')
     eq(art.getAttribute('title'),name,'hover shows title');eq(art.getAttribute('data-theme-tip443'),name,'iPad/long press tooltip shows title')
    }
   }
   eq(tier(5).style.getPropertyValue('--ratingTone447'),'#82cc72','green high')
   eq(tier(2.5).style.getPropertyValue('--ratingTone447'),'#e6b561','middle yellow')
   eq(tier(3).style.getPropertyValue('--ratingTone447'),'#e6b561','middle yellow')
   eq(tier(4).style.getPropertyValue('--ratingTone447'),'#b7d477','affinity light green')
   assert(layout.includes('--ratingHeadGap4412:6px;--ratingHeadHeight4412:16px')&&layout.includes('align-items:center;gap:var(--ratingHeadGap4412)'),'shared symmetrical gaps and vertical axis')
   assert(layout.includes('height:var(--ratingHeadHeight4412)!important;min-height:var(--ratingHeadHeight4412)!important;background:none!important;transform:none!important'),'star row explicit height and optical alignment')
   assert(layout.includes('ratingLabel447::before{content:"";display:block;width:4px;height:4px;flex:0 0 4px;border-radius:50%;background:currentColor;opacity:.85}'),'larger centered circular separator')
   eq(tier(4).querySelector('.ratingLabel447').textContent,'Ótima','updated four star label')
   assert(!layout.includes('margin-inline-start:auto;text-align:right'),'no pushed label')
   assert(layout.includes('ratingExamples447{display:flex;justify-content:flex-end;'),'covers stay on right for one, two or three works')
   assert(layout.includes('width:calc(3 * var(--ratingCover448) + 2 * var(--ratingCoverGap448))'),'rail has space for three actual covers')
   assert(layout.includes('ratingNumber447{display:inline-flex!important;align-items:center!important;align-self:center!important;min-height:var(--ratingHeadHeight4412)')&&layout.includes('ratingLabel447{display:inline-flex!important;align-items:center!important;align-self:center!important;'),'all heading groups centered in shared box')
   assert(layout.includes('ratingTier447:is(:hover,:focus-within){transform:scale(1.012)}')&&layout.includes('ratingTier447:is(:hover,:focus-within)::before{opacity:1}')&&layout.includes('pointer-events:none;z-index:-1;opacity:0;background:linear-gradient'),'whole card glass hover with subtle scale')
   assert(layout.includes('animation:sway629 680ms ease-in-out -340ms infinite alternate')&&layout.includes('(prefers-reduced-motion:no-preference) and (any-pointer:fine)'),'same cover sway and motion preference')
   eq(ratingScale447.map(r=>r[3]),[0,0,1,1,2,2,3,3,3,3].map(i=>affinityBands372[i][2]),'shared exact affinity palette')
   eq(tier(.5).style.getPropertyValue('--ratingTone447'),'#e28288','red low')
   assert(tier(5).textContent.includes('Uma experiência extraordinária, profundamente recompensadora.'),'approved text')
   assert(tier(.5).textContent.includes('Detestei a experiência. Preferia não ter consumido a obra.'),'approved minimum text')
   tier(4.5).querySelector('button.ratingExample447').click();eq(opened,[a.path],'opens example')
   captureFixture('rating447',root,panel())
   await app.fileManager.processFrontMatter(a,m=>{m.rating=4;m.ratedAt625=now})
   d.drawBody24(p);eq(names(4),['Guia Mais Recente'],'examples reflect changes');eq(names(4.5),['Guia Segundo','Guia Terceiro','Guia sem Data'],'replacement next most recent')
   const serial=add('Coleções/Guia Série.md',{type:'collection',format:'Mangá',title:'Guia Série',collectionMode:'serial'},'');added.push(serial)
   const v1=fixture('Série Vol. 1',{format:'Mangá',collection:serial.path,volume:1,rating:5,ratedAt625:now-2})
   const v2=fixture('Série Vol. 2',{format:'Mangá',collection:serial.path,volume:2,rating:5,ratedAt625:now-1})
   fixture('Avulsa',{rating:5,ratedAt625:now-5})
   d.drawBody24(p);eq(names(5),['Guia Série Vol. 2','Guia Avulsa'],'one member per serialized collection; free slot filled by another work')
   await app.fileManager.processFrontMatter(v2,m=>{m.rating=3.5;m.ratedAt625=now})
   d.drawBody24(p);eq(names(5),['Guia Avulsa'],'older serial volume cannot appear in another score');eq(names(3.5),['Guia Série Vol. 2'],'latest serial volume appears at exact new rating')
   await app.fileManager.processFrontMatter(v1,m=>{m.rating=5;m.ratedAt625=now+1})
   d.drawBody24(p);eq(names(5),['Guia Série Vol. 1','Guia Avulsa'],'recency selects re-rated earlier volume, not largest number');eq(names(3.5),[],'former representative removed')
   const settingsRoot=document.body.createDiv({cls:'ph-home'})
   preferences630(d,rows().filter(x=>x.m.type==='work'),settingsRoot,rows().filter(x=>x.m.type==='collection'))
   const tab=settingsRoot.querySelector('.prefs211 select');change(tab,'Início')
   const pref=label=>settingsRoot.querySelectorAll('label').find(l=>l.firstElementChild?.textContent===label).querySelector('select')
   change(pref('Guia de Estrelinhas'),'false');eq(d.settings.filters630.showRatingGuide447,false,'visibility preference saved');assert(!panel(),'guide hidden');assert(!root.querySelector('.echo-duo'),'echoes undisturbed');assert(root.querySelector('.updates650'),'updates still present')
   change(pref('Ecos'),'true');assert(root.querySelector('.echo-duo')&&!panel(),'echoes shown independently')
   change(pref('Guia de Estrelinhas'),'true');assert(panel()&&root.querySelector('.echo-duo'),'both visible')
   // The real Authors screen uses the new default, while favorite ordering is still selectable.
   initialDashboard341(d,p,'Autores',rows().filter(x=>x.m.type==='work'),[rows().find(x=>x.m.type==='collection')]);d.drawBody24(p);eq(p.order160,'Melhor Avaliação','author default')
   const authorSort=root.querySelectorAll('select').find(e=>e.options.some(o=>o.value==='Melhor Avaliação'));assert(authorSort&&authorSort.value==='Melhor Avaliação','displayed author order')
   change(authorSort,'Favoritos Primeiro');eq(p.order160,'Favoritos Primeiro','alternate sort remains')
   clearTimeout(d.prefTimer30);clearTimeout(p.homeTimer291);p.filterAbort313?.abort();root.remove();settingsRoot.remove();for(const f of added)store.delete(f.path)
  })
  await test('Guia de Estrelinhas: composição e isolamento global de coleções',async()=>{
   const group=(path,mode)=>({f:{path,basename:path},m:{type:'collection',title:path,format:'Mangá',...(mode?{collectionMode:mode}:{})}})
   const work=(path,rating,at,meta={})=>({f:{path,basename:path},m:{type:'work',format:'Mangá',title:path,rating,ratedAt625:at,...meta}})
   const groups=[group('S','serial'),group('I','independent'),group('T'),group('L','serial'),group('A','serial')]
   const personal=[
    work('Antigo',5,1,{collection:'S',volume:2}),
    work('Novo',4,2,{collection:'S',volume:1}),
    work('Não avaliado',null,5,{collection:'S',volume:3}),
    work('Da parceira',5,6,{collection:'S',volume:4}),
    work('Exemplo',5,7,{collection:'S',phExample161:true}),
    work('Independente 1',3.5,8,{collection:'I'}),
    work('Independente 2',3.5,9,{collection:'I'}),
    work('Saga Vol. 1',2,3,{collection:'T',volume:1}),
    work('Saga Vol. 2',2,4,{collection:'T',volume:2}),
    work('Legado 1',1.5,0,{collection:'L',finished:'2023-01-01'}),
    work('Legado 2',1,0,{collection:'L',finished:'2025-01-01'}),
    work('Complementar antigo',.5,3,{additionalCollections22:[{path:'A',volume:1}]}),
    work('Complementar recente',3,4,{additionalCollections22:[{path:'A',volume:2}]})
   ]
   const list=ratingExamples447(personal,groups,new Set(['Da parceira']))
   const names=n=>list.get(n).map(x=>x.f.path)
   eq(names(5),[],'older serial member and partner do not appear')
   eq(names(4),['Novo'],'newer rating, even lower volume number')
   eq(names(3.5),['Independente 2','Independente 1'],'independent members can both appear')
   eq(names(2),['Saga Vol. 2'],'inferred serial mode')
   eq(names(1.5),[],'legacy member deduplicated across notes')
   eq(names(1),['Legado 2'],'legacy completion fallback')
   eq(names(.5),[],'additional serial memberships recognized')
   eq(names(3),['Complementar recente'],'additional membership representative')
   const full=ratingExamples447([...personal,work('Outros A',4,13),work('Outros B',4,12),work('Outros C',4,11)],groups,new Set(['Da parceira']))
   eq(full.get(4).map(x=>x.f.path),['Outros A','Outros B','Outros C'],'maximum three examples')
   eq(full.get(5),[],'older volume must not replace latest member excluded by score limit')
  })
  await test('Autores: cor dos corações independente do falecimento e médias preservadas',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Autores',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{size:100,settings:{filters630:{mediaTabs21:true,authorShelf1712:'Livros',profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   const samples=[['Autor Fixture Falecido','2001-01-01',false,4.5],['Autor Fixture Vivo','',false,4.5],['Estúdio Fixture Encerrado','2001-01-01',true,4.5],['Autor Fixture Sem Nota','2001-01-01',false,null]]
   for(const [title,died,organization,rating] of samples){
    add('Autores/'+title+'.md',{type:'ph-author',title,died,organization,country:'Brasil'},'')
    add('Obras/Obra de '+title+'.md',{type:'work',format:'Livro',title:'Obra de '+title,creator:title,status:states[1],owned:true,total:250,...(rating?{rating}:{})},'')
   }
   d.drawBody24(p)
   const find=name=>root.querySelectorAll('.poster158').find(c=>c.querySelector('.copy158 strong')?.textContent===name)
   for(const [title,died,organization,rating] of samples){
    const card=find(title);assert(card,'missing '+title)
    const inactive=!!died&&!organization
    eq(card.classList.contains('deceasedAuthor350'),inactive,'specific shade class for '+title)
    eq(card.classList.contains('wish160'),inactive,'touch shade retained '+title)
    const hearts=card.querySelector('.ph-stars')
    if(!rating){assert(!hearts,'unrated should have no hearts');continue}
    assert(hearts,'hearts missing '+title)
    eq(hearts.children.length,5,'heart count '+title)
    eq([...hearts.children].map(e=>e.style.getPropertyValue('--fill')),['100%','100%','100%','100%','50%'],'rating changed '+title)
    assert(hearts.children.every(e=>e.style.getPropertyValue('background').includes('#ff535f')),'heart gradient '+title)
   }
   captureFixture('authors350',root,root.querySelector('.ph-grid'))
   clearTimeout(d.prefTimer30);root.remove()
  })
  await test('Acinzentamento: obras, coleções e obra em foco usam camadas independentes',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:500}
   const group=add('Coleções/Coleção Fixture Cinza.md',{type:'collection',format:'Livro',title:'Coleção Fixture Cinza',total:2},'')
   const cases=[['Fixture Pausada',states[3],true,.5],['Fixture Wishlist',states[2],false,1],['Fixture Abandonada',states[4],true,1],['Fixture Normal',states[1],true,0],['Fixture Pendente',states[2],true,.2]]
   let focus
   for(const [title,status,owned,shade] of cases){
    const f=add('Obras/'+title+'.md',{type:'work',title,format:'Livro',creator:'Teste Visual',status,owned,wishlist:!owned,rating:4.5,total:200,position:100,release:'2020-01-01'},'')
    if(title==='Fixture Pausada')focus=f
   }
   for(let n=1;n<=2;n++)add('Obras/Fixture Volume '+n+'.md',{type:'work',title:'Fixture Volume '+n,format:'Livro',creator:'Teste Visual',collection:group.path,volume:n,status:states[3],owned:true,rating:4.5,total:200,position:100},'')
   const d=Object.assign(Object.create(Diary.prototype),core,{size:500,settings:{groupShelf207:false,focus9:focus.path,filters630:{mediaTabs21:true,shelf:'Todas',collectionShelf252:'Todas',profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   d.drawBody24(p)
   const find=name=>root.querySelectorAll('.poster158').find(c=>c.querySelector('.copy158 strong')?.textContent===name)
   for(const [title,status,owned,shade] of cases){
    const card=find(title);assert(card,'missing '+title);assert(card.classList.contains('shadeParts351'),'missing layer '+title)
    eq(card.classList.contains('wish160'),shade===1,'full shade '+title)
    eq(card.classList.contains('half206'),shade>0&&shade<1,'partial shade '+title)
    const stars=card.querySelector('.ph-stars');assert(stars,'missing stars '+title)
    eq([...stars.children].map(e=>e.style.getPropertyValue('--fill')),['100%','100%','100%','100%','50%'],'rating '+title)
   }
   captureFixture('works351',root,root.querySelector('.ph-grid'))
   const nav=name=>{const b=[...root.querySelectorAll('.ph-nav button')].find(b=>b.textContent===name);assert(b,'missing '+name);b.click()}
   root.querySelector('.group207').click()
   assert(find('Coleção Fixture Cinza')?.classList.contains('shadeParts351'),'grouped collection layer')
   captureFixture('grouped351',root,root.querySelector('.ph-grid'))
   nav('Coleções')
   const collection=[...root.querySelectorAll('.p9-group')].find(c=>c.querySelector('.p11-grouphead strong')?.textContent==='Coleção Fixture Cinza')
   assert(collection?.classList.contains('shadeParts351'),'collection layer')
   assert(collection.querySelector('.ph-stars'),'collection rating')
   captureFixture('collections351',root,root.querySelector('.p9-groups'))
   nav('Início')
   const featured=root.querySelector('.p11-feature');assert(featured?.classList.contains('mutedFocus206'),'focus shade')
   captureFixture('focus351',root,featured)
   clearTimeout(d.prefTimer30);root.remove()
  })
  await test('Preferências reais: mídias iniciais múltiplas, perfil separado por combinação e reentrada',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),d={...core,settings:{filters630:{mediaTabs21:true,shelf:'Livros',authorShelf1712:'Mangás',collectionShelf252:'Quadrinhos',profiles18:{Estante:{Livros:{sort8:'az'}},Autores:{Mangás:{order160:'Mais Obras'}}}}},panels:new Set()}
   preferences630(d,core.rows().filter(x=>x.m.type==='work'),root,core.rows().filter(x=>x.m.type==='collection'))
   const click=(cls,n)=>{const b=root.querySelector('.'+cls+' [data-media346="'+n+'"]');assert(b,'missing '+cls+' '+n);b.click()}
   const pressed=cls=>[...root.querySelectorAll('.'+cls+' [data-media346]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.getAttribute('data-media346'))
   eq(pressed('initialMedia346'),['Livros'],'legacy choice retained')
   click('initialMedia346','Mangás');click('initialMedia346','Livros');click('initialMedia346','Quadrinhos')
   eq(d.settings.filters630.shelf,'Quadrinhos,Mangás','saved start')
   const strips=[...root.querySelectorAll('.mediaToggles346')]
   eq(strips.length,2,'two media preference rows')
   for(const strip of strips){
    assert(strip.parentElement.classList.contains('mediaFrame347'),'responsive container missing')
    const all=strip.querySelector('[data-media346="Todas"]')
    assert(all.classList.contains('ph-action')&&all.querySelector('[data-icon="layout-grid"]'),'inconsistent All button')
    assert([...all.querySelectorAll('span')].some(l=>l.id===all.getAttribute('aria-labelledby')&&l.hidden&&l.textContent==='Todas'),'accessible All name')
   }
   captureFixture('preferences',root,root.querySelector('.prefs211'))

   const order=[...root.querySelectorAll('label')].find(l=>l.firstElementChild?.textContent==='Ordem').querySelector('select')
   change(order,'creator')
   eq(d.settings.filters630.profiles18.Estante['Quadrinhos,Mangás'].sort8,'creator','combo preference')
   eq(d.settings.filters630.profiles18.Estante.Livros.sort8,'az','old profile lost')
   click('profileMedia346','Mangás');eq(pressed('profileMedia346'),['Quadrinhos'],'profile scope')
   eq(pressed('initialMedia346'),['Quadrinhos','Mangás'],'initial scope changed accidentally')
   const p={tab:'Estante',stack:[]};initialDashboard341(d,p,'Estante',[],[])
   eq(p.shelf,'Quadrinhos,Mangás','reentry scope');eq(p.sort8,'creator','reentry order')
   const tab=root.querySelector('.prefs211 select');change(tab,'Autores');eq(pressed('initialMedia346'),['Mangás'],'separate author prefs')
   click('initialMedia346','Quadrinhos')
   eq(d.settings.filters630.authorShelf1712,'Quadrinhos,Mangás','author preferences persisted')
   initialDashboard341(d,p,'Autores',[],[]);eq(p.authorShelf1712,'Quadrinhos,Mangás','author reentry')
   eq(d.settings.filters630.shelf,'Quadrinhos,Mangás','shelf prefs retained')
   root.remove()
  })
  await test('4.4.6: restaurar somente a aba selecionada, incluindo todas as mídias',async()=>{
   const configured={
    Estante:{shelf:'Livros,Mangás',sort8:'creator',collection:'Tenho',format8:'Jogo',platform15:'Steam',status:'Pausado',category:'legado',favShelf160:true},
    Autores:{authorShelf1712:'Anime',order160:'Mais Obras',favAuthors160:true},
    Coleções:{collectionShelf252:'Filmes',co9:'Nota',groupAcervo252:'Tenho',kind123:'Jogo',groupPlatform252:'Steam',groupStatus209:'Pausado',favGroups160:true},
    Recomendado:{recommendShelf370:'Jogos',recommendMode370:'Comprar',recommendBand372:affinityOptions372[1]},
    Diário:{dt9:'Resenha',diaryFormat:'Sem Obra',diaryOrder:'Mais Antigos',onlyFav:true},
    Cronologia:{kind9:'Comentário',span630:'Hoje',timelineFormat:'Sem Obra',timelineOrder:'Mais Antigos',favTimeline160:true},
    Estatísticas:{period:'Este Ano',cat7:'Jogos',registrations:true},
    Início:{showEchoes253:false,showRatingGuide447:false}
   }
   const tabs=Object.keys(configured),profiles18=Object.fromEntries(tabs.filter(t=>scope18(t)).map(t=>[t,{Todas:configured[t],Livros:configured[t],'Quadrinhos,Mangás':configured[t]}]))
   const initialSettings={filters630:{mediaTabs21:true,authorGroups204:true,...Object.assign({},...Object.values(configured)),profiles18,unrelatedPreference:'preservar'},
    viewPrefs30:Object.fromEntries(tabs.flatMap(t=>[[t+'|Todas',{test:t}],[t+'|Quadrinhos,Mangás',{test:t}]])),
    viewSearch319:Object.fromEntries(tabs.map(t=>[t,'busca '+t])),lastMedia30:Object.fromEntries(tabs.map(t=>[t,'Anime'])),
    themeFavorites30:['Terror'],themeAvoided315:['Comédia'],tasteWeights352:{themes:50},subtitle:'Identidade',order12:'A – Z',stars12:[['exemplo','work']],groupShelf207:false,includePartner240:true}
   for(const target of tabs){
    const root=document.body.createDiv({cls:'ph-home'}),panels=tabs.map(tab=>({tab,stack:[],query9:'Teste',theme30:['Terror'],...configured[tab]}))
    const second={...panels.find(p=>p.tab===target)},native={tab:target,path:'Obras/exemplo.md',native:true,query9:'não alterar'},otherSystem={tab:'Sistema',el:document.body}
    const route={synthetic:true},routes=new WeakMap([[native,route]]),queued=[],saved=[];let succeeds=true
    const d={...core,settings:structuredClone(initialSettings),panels:new Set([...panels,second,native,otherSystem]),homeRoutes341:routes,save:async()=>{saved.push(structuredClone(d.settings));return succeeds},queue24:p=>queued.push(p)}
    preferences630(d,[],root,[])
    const reset=root.querySelector('.prefsReset444'),tab=root.querySelector('.prefs211 select')
    assert(reset&&reset.getAttribute('aria-label')==='Restaurar Preferências da Aba Selecionada')
    assert(reset.parentElement===tab.parentElement.parentElement,'reset and selector in same row')
    assert(reset.querySelector('[data-icon="rotate-ccw"]'),'reset icon')
    const icon=reset.querySelector('.prefsResetIcon445'),label=reset.querySelector('.prefsResetText445')
    assert(icon&&label&&label.textContent==='Restaurar Aba','button label and alignment')
    for(const el of [reset,icon,label]){eq(el.style.getPropertyValue('align-items'),'center','alignment');eq(el.style.getPropertyValue('justify-content'),'center','centering')}
    change(tab,target)
    const choose=text=>modalList.at(-1).contentEl.querySelectorAll('button').find(b=>b.textContent===text).click()
    const beforePanels=structuredClone(panels)
    reset.click();assert(reset.disabled);assert(modalList.at(-1).titleEl.textContent.includes(target),'confirm names selected tab')
    choose('Voltar');await wait(()=>!reset.disabled,'cancel')
    eq(d.settings,initialSettings,'cancel leaves data untouched '+target);eq(saved.length,0,'cancel does not save')
    succeeds=false;reset.click();choose('Confirmar');await wait(()=>!reset.disabled,'failed save can retry')
    eq(d.settings,initialSettings,'failed save restores settings '+target);eq(queued.length,0,'no redraw on failed save')
    succeeds=true;reset.click();choose('Confirmar');await wait(()=>!reset.disabled,'confirm reset')
    const expected=structuredClone(initialSettings)
    for(const k of Object.keys(configured[target]))delete expected.filters630[k]
    delete expected.filters630.profiles18[target]
    for(const key of Object.keys(expected.viewPrefs30))if(key.startsWith(target+'|'))delete expected.viewPrefs30[key]
    delete expected.viewSearch319[target];delete expected.lastMedia30[target]
    eq(d.settings,expected,'exact reset scope '+target)
    const defaults=preset630(target,[],d.settings.filters630,undefined,[])
    for(const panel of [panels.find(p=>p.tab===target),second]){for(const k of Object.keys(defaults))eq(panel[k],defaults[k],target+' '+k);assert(queued.includes(panel),'refresh '+panel.tab)}
    for(let i=0;i<panels.length;i++)if(panels[i].tab!==target){eq(panels[i],beforePanels[i],'untouched panel '+panels[i].tab);assert(!queued.includes(panels[i]),'no refresh others')}
    assert(d.homeRoutes341===routes&&routes.get(native)===route,'unrelated route preserved')
    assert(!queued.includes(native));eq(native.query9,'não alterar','native work untouched');assert(queued.includes(otherSystem),'other system panels refreshed')
    eq(tab.value,target,'selected preference tab retained')
    if(scope18(target))eq([...root.querySelectorAll('.initialMedia346 [data-media346]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.getAttribute('data-media346')),['Todas'],'default visible immediately')
    root.remove()
   }
  })
  await test('4.4.5: a ordenação recente continua padrão e a ordem personalizada é preservada',async()=>{
   for(const scope of ['Todas',...authorSections203,'Quadrinhos,Mangás']){
    eq(preset630('Estante',[],{mediaTabs21:true,shelf:scope}).sort8,'addedRecent','shelf default '+scope)
    eq(preset630('Coleções',[],{collectionShelf252:scope}).co9,'Adicionados Recentemente','collection default '+scope)
   }
   eq(preset630('Estante',[],{sort8:'fav'}).sort8,'fav','saved favorite order')
   eq(preset630('Coleções',[],{co9:'Favoritos Primeiro'}).co9,'Favoritos Primeiro','saved collection favorite order')
   eq(preset630('Autores',[],{}).order160,'Melhor Avaliação','new author default')
   eq(preset630('Autores',[],{order160:'Favoritos Primeiro'}).order160,'Favoritos Primeiro','saved author order')
   for(const scope of ['Todas',...authorSections203,'Quadrinhos,Mangás'])eq(preset630('Autores',[],{authorShelf1712:scope}).order160,'Melhor Avaliação','author default '+scope)
  })
  await test('4.0.3: cópia completa, exportação e fallback de clipboard',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),works=Array.from({length:10},(_,i)=>({f:{path:'Diagnostico/'+i+'.md',basename:'Teste '+i},m:{type:'work',title:'Teste '+i,format:'Livro',creator:'Autor '+i,rating:3+i%3,finished:'2026-11-'+String(i+1).padStart(2,'0'),status:states[1],tags:[tag30('Terror')]}}))
   works.push({f:{path:'PRIVATE_PARTNER_PATH.md',basename:'PRIVATE_PARTNER_TITLE'},m:{type:'work',title:'PRIVATE_PARTNER_TITLE',format:'Livro',creator:'PRIVATE_PARTNER_AUTHOR',rating:5,finished:'2026-10-12',status:states[1],partner240:true,tags:[tag30('Romance')]}});const exports=new Map(),folders=new Set(),exportVault={getAbstractFileByPath:path=>folders.has(path)||exports.has(path),adapter:{exists:async path=>folders.has(path)||exports.has(path)},createFolder:async path=>folders.add(path),create:async(path,json)=>exports.set(path,json)},d={...core,app:{...core.app,vault:exportVault},settings:{},panels:[],save:async()=>true},opts={today:'2026-12-23'}
   affinitySettings400(root,d,{},works,[],opts,true,()=>{})
   assert(!root.querySelector('.tasteWeightPanel352'),'automatic hides manual tuning');captureFixture('affinityAuto402',root,root.querySelector('.affinityPanel401'))
   root.querySelectorAll('button').find(b=>b.textContent==='Manual').click();await wait(()=>d.settings.tasteMode400==='manual','manual selection')
   root.empty();affinitySettings400(root,d,{},works,[],opts,true,()=>{})
   assert(root.querySelector('.tasteWeightPanel352'),'manual panel visible');captureFixture('affinityManual402',root,root.querySelector('.affinityPanel401'))
   root.querySelectorAll('button').find(b=>b.textContent==='Diagnóstico Preditivo').click()
   const box=modalList.at(-1);assert(box.contentEl.textContent.includes('Amostras Independentes'));assert(!box.contentEl.querySelector('details'),'no accordion');assert(!box.contentEl.textContent.includes('Como o teste é realizado'));assert(box.contentEl.querySelector('.affinityActions402').textContent.includes('Exportar JSON'));captureFixture('affinityLab402',box.modalEl,box.modalEl)
   const copyButton=box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Copiar JSON');assert(copyButton,'copy action');navigator.clipboard.text=null;copyButton.click();await wait(()=>navigator.clipboard.text&&!copyButton.disabled,'copy automatically runs both methods without saving');assert(!exports.size,'copy does not save to vault');const copied=JSON.parse(navigator.clipboard.text);eq(copied.validation.grouped.n,10,'grouped copied');eq(copied.validation.chronological.n,5,'chronological copied');assert(!navigator.clipboard.text.includes('\n'),'compact payload');await wait(()=>box.contentEl.textContent.includes('10 Previsões Retrospectivas'),'group validation completes')
   assert(box.contentEl.textContent.includes('Erro Absoluto Médio'));captureFixture('affinityReport402',box.modalEl,box.modalEl)
   const exportButton=box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Exportar JSON');exportButton.click();await wait(()=>exports.size===1&&!exportButton.disabled,'export both methods')
   const [exportPath,exportText]=[...exports][0],payload=JSON.parse(exportText)
   assert(exportPath.startsWith('Sistema/Exportações/Phantasmagoria Diagnóstico Preditivo Meu Perfil ')&&exportPath.endsWith('.json'),'export path');eq(payload.schema,'phantasmagoria/affinity-diagnostic/1','schema');eq(payload.profile,'me','selected profile');eq(payload.version,'4.6.0','version');delete copied.generatedAt;delete payload.generatedAt;eq(copied,payload,'copy and export have identical diagnostic content')
   eq(payload.samples.length,10,'only personal samples');eq(payload.validation.grouped.n,10,'complete grouped validation');eq(payload.validation.chronological.n,5,'automatic chronological validation')
   const sampleIds=new Set(payload.samples.map(s=>s.id));assert(payload.validation.grouped.items.every(r=>sampleIds.has(r.sample)&&Number.isInteger(r.fold)&&r.fold>=0&&r.fold<5),'linked folds');assert(payload.validation.chronological.items.every(r=>sampleIds.has(r.sample)&&r.day),'linked chronological items')
   assert(payload.validation.grouped.byMedia.length&&payload.validation.grouped.byTheme.length&&payload.model.coefficients.length,'diagnostic evidence')
   assert(payload.samples.every(s=>s.rows.every(r=>r.authors.every(a=>/^A[0-9]+$/.test(a)))),'pseudonymized authors')
   for(const token of ['Teste 0','Diagnostico/','Autor 0','PRIVATE_PARTNER'])assert(!exportText.includes(token),'private data leaked: '+token)
   exportButton.click();await wait(()=>exports.size===2&&!exportButton.disabled,'second export cannot overwrite')
   navigator.clipboard.blocked=true;copyButton.click();await wait(()=>modalList.at(-1)!==box&&!copyButton.disabled,'manual fallback opens');const fallback=modalList.at(-1),area=fallback.contentEl.querySelector('textarea');assert(area.readOnly&&JSON.parse(area.value).validation.grouped.n===10,'fallback contains full JSON');eq(area.selectionStart,0,'selection starts');eq(area.selectionEnd,area.value.length,'full JSON selected');assert(!fallback.contentEl.querySelector('p'),'no redundant help');fallback.close();navigator.clipboard.blocked=false
   box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Cronológico').click()
   box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Executar Validação').click()
   await wait(()=>box.contentEl.textContent.includes('5 Previsões Retrospectivas')&&!box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Executar Validação').disabled,'chronological validation completes');box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Por Amostras').click();assert(box.contentEl.textContent.includes('10 Previsões Retrospectivas'),'cached report retained');box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Perfil Dela').click();assert(!box.contentEl.textContent.includes('10 Previsões Retrospectivas'),'separate profile validation')
   box.close();root.remove()
  })
  await test('4.0.3: mapa alinhado, perfil único e busca',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),stats=root.createDiv({cls:'stats31'}),d={...core,settings:{themeFavorites30:['Mitologia'],themeFavoritesPartner31:['Ciência']}},p={statsView31:'Afinidade',statsOwner31:'me'}
   const r=(name,score,synergy)=>({name,score,n:6,mediaN:6,mean:4,mediaMean:4,...(synergy===undefined?{}:{synergy})})
   const personal={baseline:{n:42,mean:4.2},phase:[],themes:[r('Terror',4.5)],authors:[r('Émilia Única',4.9),...Array.from({length:15},(_,i)=>r('Autor '+i,4.8-i*.05))],combinations:[r('Grotesco + Terror',4.8,.45),r('Gótico + Terror',3.8,-.3),r('Grotesco + Gótico',4,.02),...['Ação','Aventura','Ciência','Drama','Fantasia','Histórico','Mistério','Romance'].map(t=>r([t,'Terror'].sort().join(' + '),4,.1))]}
   const partner={baseline:{n:13,mean:3.1},phase:[],themes:[r('Romance',4)],authors:[r('Autora Exclusiva Dela',4)],combinations:[r('Grotesco + Terror',3.2,-.2),r('Romance + Terror',4.2,.19)]}
   const taste={profile:id=>id==='me'?personal:partner,owner:()=>'',tags:()=>[]},icon=(h,g)=>{h.createEl('span',{cls:'ph-icon'}).dataset.icon=g}
   const render=()=>{stats.empty();statsUI31(stats,{app,p,core:d,rows:[],works:[],groups:[],read:async()=>'',open:()=>{},redraw:render,taste,icon,showPartner:true})}
   const btn=label=>stats.querySelectorAll('button').find(b=>b.textContent===label),input=()=>stats.querySelector('.affinitySearch401')
   const list=()=>stats.querySelector('.affinityAuthorList401')
   render();assert(!stats.querySelector('.favoriteOwners314'),'duplicated profile control')
   eq(stats.querySelectorAll('.affinityPreferenceProfile401').length,1,'single profile preferences');assert(stats.querySelector('.affinityPreferenceProfile401').textContent.includes('Mitologia'));assert(!stats.querySelector('.affinityPreferenceProfile401').textContent.includes('Ciência'))
   eq(list().querySelectorAll('.statTasteRow31').length,8,'author initial window');assert(!list().textContent.includes('Autora Exclusiva Dela'),'profile leaked')
   btn('Ver Mais').click();eq(list().querySelectorAll('.statTasteRow31').length,16,'expand');assert(!btn('Recolher')&&!btn('Ver Mais'),'no redundant control')
   change(input(),'emilia unica');eq(list().querySelectorAll('.statTasteRow31').length,1,'accent insensitive author search');assert(list().textContent.includes('Émilia Única'))
   change(input(),'não existe');assert(list().textContent.includes('Nenhuma Autoria Encontrada'))
   change(input(),'');eq(list().querySelectorAll('.statTasteRow31').length,8,'search cleared')
   const matrix=()=>stats.querySelector('.affinityMap401');assert(stats.querySelectorAll('style').some(e=>e.textContent.includes('affinityMapRowLabel402{text-align:left')&&e.textContent.includes('--mapAxis402:clamp(64px,11%,70px)')),'compact left-aligned label gutter')
   eq(matrix().querySelectorAll('.affinityMapRow402').length,manualNames30.length+1,'all theme rows and header');eq(matrix().querySelectorAll('.affinityMapDiagonal401').length,manualNames30.length,'diagonal');eq(matrix().querySelectorAll('.affinityMapCell401').length,manualNames30.length*(manualNames30.length-1),'all off-diagonal cells');assert(!stats.querySelector('.affinityMapScroll401')&&!stats.querySelector('.affinityMapSelect401'),'no lateral scroll or theme selector')
   const cell=matrix().querySelectorAll('button').find(b=>b.getAttribute('aria-label').includes('Grotesco + Terror'))
   assert(cell&&cell.textContent===''&&cell.getAttribute('aria-label').includes('+0.45'),'color only, numeric accessible label')
   const inverse=matrix().querySelectorAll('button').find(b=>b.getAttribute('aria-label').includes('Terror + Grotesco'));assert(inverse&&inverse.style.getPropertyValue('--affCell402')===cell.style.getPropertyValue('--affCell402'),'symmetry');assert(matrix().querySelectorAll('.affinityMapCell401').every(b=>!b.textContent),'all cells contain no text')
   assert(matrix().querySelectorAll('.affinityMapMissing401').length,'missing evidence distinguished')
   cell.click();const detail=modalList.at(-1);assert(detail.contentEl.textContent.includes('Sinergia')&&detail.contentEl.textContent.includes('Amostras Independentes')&&detail.contentEl.textContent.includes('+0.45')&&!detail.contentEl.textContent.includes('Coeficiente da interação'),'pair detail');detail.close()
   captureFixture('affinityStats402',root,stats)
   p.theme30=['Terror'];p.affinityMapThemes401=['Terror'];render();eq(matrix().querySelectorAll('.affinityMapDiagonal401').length,manualNames30.length,'full map ignores old axis/brush filtering')
   p.theme30=[];p.statsOwner31='partner';render();assert(!stats.querySelector('.favoriteOwners314'));assert(list().textContent.includes('Autora Exclusiva Dela')&&!list().textContent.includes('Émilia Única'));assert(stats.querySelector('.affinityPreferenceProfile401').textContent.includes('Ciência'))
   p.statsOwner31='both';render();eq(stats.querySelectorAll('.affinityPreferenceProfile401').length,2,'both profiles clearly identified');assert(!stats.querySelector('.favoriteOwners314'))
   const comparison=matrix().querySelectorAll('button').find(b=>b.getAttribute('aria-label').includes('Grotesco + Terror'));assert(comparison.getAttribute('aria-label').includes('+0.45')&&comparison.getAttribute('aria-label').includes('-0.20')&&!comparison.textContent,'both coefficients accessible');const reverse=matrix().querySelectorAll('button').find(b=>b.getAttribute('aria-label').includes('Terror + Grotesco'));assert(reverse.style.getPropertyValue('--affCell402')!==comparison.style.getPropertyValue('--affCell402'),'comparison uses opposite triangles');comparison.click();const pair=modalList.at(-1);assert(pair.contentEl.textContent.includes('Meu Perfil')&&pair.contentEl.textContent.includes('Perfil Dela'));pair.close()
   captureFixture('affinityStatsBoth402',root,stats);root.remove()
  })
  await test('Preferências: barra única, passos de 1%, soma invariável, limites, persistência e restauração',async()=>{
   const root=document.body.createDiv({cls:'ph-home'}),other={tab:'Início'},queued=[],d={...core,settings:{},panels:new Set([other]),save:async()=>true,queue24:p=>queued.push(p)}
   const panel=tasteWeightsPanel352(root,d,{}),fields=[...panel.querySelectorAll('input')],buttons=[...panel.querySelectorAll('button')],saveButton=buttons.find(b=>b.textContent==='Salvar'),restore=buttons.find(b=>b.getAttribute('aria-label')==='Restaurar Padrão')
   const vals=()=>[...panel.querySelectorAll('.weightNumber353')].map(e=>e.textContent)
   const checkTotal=()=>{eq(vals().map(Number).reduce((a,b)=>a+b,0),100,'sum');assert(!panel.querySelector('.weightTotal352'),'no redundant total display');assert(vals().every(v=>Number.isInteger(+v)&&+v>=0&&+v<=100),'valid weights')}
   assert(restore&&restore.dataset.icon==='refresh-cw'&&!restore.textContent,'icon-only refresh with accessible label');eq(fields.map(e=>e.value),['15','40','90'],'initial dividers');eq(vals(),['15','25','50','10'],'initial weights');assert(saveButton.disabled);assert(fields.every(e=>e.type==='range'&&e.getAttribute('step')==='1'));eq(panel.querySelectorAll('.weightHandle354').length,3,'three knobs');eq(panel.querySelectorAll('.weightCard354 input').length,0,'no individual sliders');eq([...panel.querySelectorAll('.weightLabel352')].map(e=>e.textContent),['Autores Favoritos','Avaliações Autorais','Temas','Interesses Recentes'],'Title Case')
   change(fields[0],'16');eq(vals(),['16','24','50','10'],'1% neighbor');checkTotal();assert(!saveButton.disabled)
   change(fields[0],'81');eq(vals(),['81','0','9','10'],'push forward');checkTotal();eq(fields.map(e=>e.value),['81','81','90'],'dividers moved together')
   change(fields[0],'100');eq(vals(),['100','0','0','0'],'push all to end');checkTotal()
   change(fields[2],'0');eq(vals(),['0','0','0','100'],'push all to start');checkTotal()
   change(fields[1],'33');eq(vals(),['0','33','0','67'],'restore from zero');checkTotal()
   saveButton.click();await wait(()=>saveButton.disabled,'weights not saved');eq(d.settings.tasteWeights352,{favoriteAuthors:0,authors:33,themes:0,recent:67},'persisted');eq(queued.length,1,'home refresh')
   restore.click();eq(fields.map(e=>e.value),['15','40','90'],'reset dividers');eq(vals(),['15','25','50','10'],'reset visible values');assert(!saveButton.disabled);captureFixture('weights352',root,panel)
   d.save=async()=>false;saveButton.click();await wait(()=>!saveButton.disabled,'failed save can retry');eq(d.settings.tasteWeights352,{favoriteAuthors:0,authors:33,themes:0,recent:67},'failure rolls back')
   d.save=async()=>true;saveButton.click();await wait(()=>saveButton.disabled,'default persistence');eq(d.settings.tasteWeights352,{favoriteAuthors:15,authors:25,themes:50,recent:10},'reset persisted');root.remove()
   const legacyRoot=document.body.createDiv({cls:'ph-home'}),legacy={favoriteAuthors:42,authors:33,themes:18,recent:7},legacyD={...d,settings:{tasteWeights352:legacy}},legacyPanel=tasteWeightsPanel352(legacyRoot,legacyD,{})
   eq([...legacyPanel.querySelectorAll('input')].map(e=>e.value),['42','75','93'],'preserve arbitrary integer weights');eq(legacyD.settings.tasteWeights352,legacy,'opening does not mutate settings');assert([...legacyPanel.querySelectorAll('button')].find(b=>b.textContent==='Salvar').disabled)
   legacyRoot.remove()
   for(let a=0;a<=100;a+=10)for(let b=a;b<=100;b+=10)for(let c=b;c<=100;c+=10)for(let i=0;i<3;i++)for(const x of [-20,0,1,12.7,33,51,78,99,100,120]){
    const moved=moveWeightBoundary354([a,b,c],i,x),weights=weightsFromBounds354(moved)
    assert(validWeights352(weights),'always valid: '+JSON.stringify(weights));assert(moved[0]<=moved[1]&&moved[1]<=moved[2],'ordered boundaries')
    const continuous=moveWeightBoundary354([a,b,c],i,x,false);assert(validWeights352(weightsFromBounds354(continuous.map(Math.round))),'rounded continuous always valid')
   }
  })
  await test('Exportação do acervo: ambos os perfis, temas efetivos, datas, wishlist, TXT local e privacidade',async()=>{
   const group={f:{path:'SyntheticPrivate/Group.md',basename:'Grupo'},m:{type:'collection',title:'Grupo Fixture',format:'Mangá',partner240:true,themeMode:'shared',collectionMode:'serial',tags:['tema/terror']}}
   const rows=[group,{f:{path:'SyntheticPrivate/Owned.md',basename:'Propria'},m:{type:'work',title:'Livro Fixture',format:'Livro',creator:'Autora Fixture',total:250,position:100,rating:4,owned:true,release:'2025-01',status:states[0],tags:['tema/gotico'],review:'PRIVATE_REVIEW',summary:'PRIVATE_SUMMARY'}},{f:{path:'SyntheticPrivate/Wish.md',basename:'Wish'},m:{type:'work',title:'Mangá Fixture',format:'Mangá',creator:'Autora Fixture',collection:group.f.path,volume:1,wishlist:true,total:120,issn:'1679-8929',isbnUnavailable:true,release:'2099-01-06',status:states[2],tags:['tema/comedia']}},{f:{path:'SyntheticPrivate/Show.md',basename:'Show'},m:{type:'work',title:'Anime Fixture',format:'Anime',status:states[0],seasons:{1:3},seasonPositions:{1:1},season:1,position:1,total:3,seasonReleases320:{1:'2025-01-01'},episodeReleases:{1:{1:'2025-01-01',2:'2025-01-08',3:'2099-01-06'}}}},{f:{path:'SyntheticPrivate/Diary.md',basename:'Diary'},m:{type:'note',title:'PRIVATE_DIARY'}},{f:{path:'SyntheticPrivate/Example.md',basename:'Example'},m:{type:'work',title:'EXAMPLE_NOT_INCLUDED',phExample161:true}}]
   const before=JSON.stringify(rows),settings={includePartner240:false,stars12:[['SyntheticPrivate/Owned.md','work']]},now=new Date(2026,11,23,15,12,0),result=catalogSnapshot352(rows,settings,now)
   eq(result.count,3,'all works');eq(result.collections,1,'collection count');eq(result.day,'2026-12-23','local date')
   assert(result.text.includes('PERFIL DELA · 1 obras')&&result.text.includes('MEU PERFIL · 2 obras'),'profile scope')
   for(const expected of ['Livro Fixture','Mangá Fixture','Anime Fixture','Acervo: Wishlist','Acervo: Tenho','ISSN: 1679-8929','Nota: 4/5','Temas: Terror, Curto','Ep. 3 em 2099-01-06','1/2 episódios disponíveis','Favorita','2025-01','Anunciado'])assert(result.text.includes(expected),'missing '+expected+' in '+result.text)
   for(const privateText of ['SyntheticPrivate','PRIVATE_REVIEW','PRIVATE_DIARY','PRIVATE_SUMMARY','EXAMPLE_NOT_INCLUDED'])assert(!result.text.includes(privateText),'private field '+privateText)
   const structured=JSON.parse(result.json);eq(structured.schema,'phantasmagoria/catalog-snapshot/1','snapshot schema');eq(structured.works.length,3,'json count');eq(structured.collections.length,1,'json groups')
   const manga=structured.works.find(x=>x.title==='Mangá Fixture'),anime=structured.works.find(x=>x.title==='Anime Fixture');eq(manga.owner,'partner','json profile');eq(manga.collections[0].id,structured.collections[0].id,'json link');eq(manga.stock,'wishlist','json wishlist');eq(anime.seasons[0].episodes.map(x=>[x.number,x.available,x.consumed]),[[1,true,true],[2,true,false],[3,false,false]],'json episode availability');assert(!result.json.includes('SyntheticPrivate')&&!result.json.includes('PRIVATE_REVIEW')&&!result.json.includes('PRIVATE_DIARY'))
   eq(JSON.stringify(rows),before,'input mutation')
   const saved=new Map(),folders=new Set(),v={getAbstractFileByPath:p=>folders.has(p)||saved.has(p),adapter:{exists:async p=>folders.has(p)||saved.has(p)},createFolder:async p=>folders.add(p),create:async(p,t)=>saved.set(p,t)}
   const first=await saveCatalogSnapshot352(v,result),second=await saveCatalogSnapshot352(v,result);assert(first!==second);assert(first.endsWith('2026-12-23 15-12-00.txt'));eq(saved.get(first),result.text,'snapshot saved');eq(saved.get(second),result.text,'no overwrite')
   const modal=exportCatalog352({...core,app:{...core.app,vault:v},rows:()=>rows,settings});assert(modal.contentEl.querySelector('textarea').value.includes('Mangá Fixture'));captureFixture('export352',modal.contentEl,modal.contentEl);clicked(modal,'Salvar JSON').click();await wait(()=>saved.size===3,'export modal json save');assert([...saved.keys()].some(x=>x.endsWith('.json')));clicked(modal,'TXT').click();assert(modal.contentEl.querySelector('textarea').value.startsWith('PHANTASMAGORIA'));clicked(modal,'Salvar TXT').click();await wait(()=>saved.size===4,'export modal txt save');modal.close()
  })
  await test('Histórico: abrir e editar comentário existente',async()=>{
   const before=splitDoc(get(a).raw),r=history(before.body)[0],e=await checkOpen('log',a,null,r)
   change(input(e,'Comentário'),'Comentário revisado');await save(e);const after=splitDoc(get(a).raw);eq(history(after.body)[0].text,'Comentário revisado','comment');eq(after.m.position,before.m.position,'progress');eq(after.m.rating,before.m.rating,'rating')
  })
  await test('Diário: abrir e salvar pensamento, anotação e citação',async()=>{
   for(const kind of ['thought','idea','note','quote']){
    const x=add('Diário/_Annotations/'+kind+'.md',{type:kind,title:kind,date:'2025-01-01',phExample161:true},'Texto original')
    const e=await checkOpen(kind,x);change(input(e,kind==='quote'?'Trecho':'Texto'),'Texto revisado');await save(e);assert(splitDoc(get(x).raw).body.includes('Texto revisado'),'note content')
   }
  })
  await test('Criação manual e rascunho: preservar pesquisa de formato, total, resumo, ISSN e Sem ISBN',async()=>{
   let e=await checkOpen('obra',null)
   change(input(e,'Título'),'Manual sintético');change(input(e,'Total de Páginas'),'240')
   change(input(e,'Formato'),'Mangá');eq(input(e,'Total de Páginas').value,'240','same-unit total')
   const ids=e.contentEl.querySelector('.ph-identifiers330'),noISBN=[...ids.querySelectorAll('label')].find(l=>l.textContent.trim()==='Sem ISBN').querySelector('input');noISBN.click()
   change(input(e,'ISSN'),'1679-8929');change(input(e,'Resumo'),'Rascunho')
   e.close();e=await checkOpen('obra',null);eq(input(e,'Título').value,'Manual sintético','draft title');eq(input(e,'Formato').value,'Mangá','draft media');eq(input(e,'Total de Páginas').value,'240','draft total');assert(input(e,'ISBN').disabled,'draft ISBN')
   await save(e);assert(store.has('Obras/Manual sintético.md'),'manual save missing');const stored=store.get('Obras/Manual sintético.md'),created=splitDoc(stored.raw).m.addedAt360;assert(created>0,'manual creation timestamp');const again=await checkOpen('obra',stored.f);change(input(again,'Resumo'),'Editado');await save(again);eq(splitDoc(stored.raw).m.addedAt360,created,'editing preserves date added');assert(!notices.some(n=>n.includes('rascunho mudou em outra janela')),'false draft conflict')
  })
  await test('Validação e concorrência: ISBN inválido e edição de ficha alterada não escrevem dados',async()=>{
   const x=add('Obras/Validação.md',{type:'work',title:'Validação',format:'Livro',date:'2025-01-01',status:states[2],total:50,phExample161:true},'## Histórico')
   const before=get(x).raw,e=await checkOpen('obra',x);change(input(e,'ISBN'),'9771679892000');let n=notices.length;clicked(e,'Salvar').click();await wait(()=>notices.length>n,'validation missing');assert(e.modalEl.isConnected&&get(x).raw===before,'invalid ISBN mutated work')
   change(input(e,'ISBN'),'');get(x).raw=before+'\nAlteração concorrente';n=notices.length;clicked(e,'Salvar').click();await wait(()=>notices.length>n,'concurrency missing');assert(e.modalEl.isConnected&&get(x).raw===before+'\nAlteração concorrente','concurrent modification lost');e.close()
  })
  await test('Resenha: salvar sem alterar o histórico de consumo',async()=>{
   const before=splitDoc(get(a).raw);const e=new Review(core,a);await e.open();assert(e.modalEl.isConnected,'review not open');change(e.contentEl.querySelector('textarea'),'Resenha sintética');await save(e)
   const after=splitDoc(get(a).raw);eq(after.m.review,'Resenha sintética','review');eq(history(after.body),history(before.body),'review history')
  })
  await test('Novo registro de progresso de anime: episódio seguinte e histórico',async()=>{
   const before=splitDoc(get(a).raw);openProgress200(core,a,before.m);const e=modalList.at(-1);await e.ready;assert(e.modalEl.isConnected,'progress modal failed');change(input(e,'Episódio'),'8');change(input(e,'Comentário'),'Novo registro');await save(e,'Registrar')
   const after=splitDoc(get(a).raw);assert(history(after.body).some(x=>x.text==='Novo registro'&&x.data.n===8),'progress missing');eq(after.m.position,8,'updated progress');eq(after.m.rating,before.m.rating,'rating retained')
  })
  await test('Autor: abrir a ficha, clicar no editor e salvar biografia e dados',async()=>{
   const f=add('Autores/Autoria Teste.md',{type:'ph-author',title:'Autoria Teste',creatorKey:'autoria teste',country:'Brasil',born:'1980',summary:'Biografia antiga',portraitUnknown200:true},'')
   const root=document.body.createDiv(),p={el:root,native:true,path:f.path,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
   const d=Object.assign(Object.create(Diary.prototype),core)
   d.drawBody24(p)
   const edit=[...root.querySelectorAll('button')].find(b=>b.querySelector('[data-icon="sliders-horizontal"]'))
   assert(edit,'author edit action missing')
   edit.click();await wait(()=>modalList.at(-1)?.titleEl.textContent.includes('Editar Autor'),'author dialog missing');const e=modalList.at(-1)
   checkAll(e)
   const unknown=e.contentEl.querySelectorAll('.birth669 input')[0],photo=e.contentEl.querySelectorAll('.birth669 input')[1]
   assert(unknown&&photo,'author flags missing');checkGeometry(unknown);checkGeometry(photo)
   const born=input(e,'Nascimento');change(born,'');unknown.click();assert(unknown.checked&&born.disabled,'unknown birth did not disable date');unknown.click();assert(!unknown.checked&&!born.disabled,'date not restored');unknown.click()
   assert(photo.checked,'Sem Retrato initial selection');photo.click();assert(!photo.checked,'portrait flag toggle');photo.click();assert(photo.checked,'portrait flag restored')
   const org=e.contentEl.querySelector('.role200 input');checkGeometry(org);org.click();assert(org.checked&&e.contentEl.querySelectorAll('.birth669')[0].textContent.includes('Fundação'),'organization labels');org.click();assert(!org.checked&&e.contentEl.querySelectorAll('.birth669')[0].textContent.includes('Nascimento'),'author labels')
   change(input(e,'Resumo'),'Biografia revisada');await save(e);const after=splitDoc(get(f).raw).m;eq(after.summary,'Biografia revisada','author summary');assert(after.birthUnknown&&after.portraitUnknown200,'author flags saved');root.remove()
  })
  return {tests,notices}
 }).toString().replace(/^async\s*\(\)\s*=>/,'async()=>').replace(/^async\(\)=>/,'async()=>').replace(/^/,'(')+')()',ctx)
 console.log(report.tests.map(t=>'PASS '+t).join('\n'));console.log('Notices: '+report.notices.join(' · '))
 assert.equal(document.errors.length,0,document.errors.join('\n'))
 if(process.env.PH_LAYOUT_FIXTURE)fs.writeFileSync(process.env.PH_LAYOUT_FIXTURE,JSON.stringify(fixtures))
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})

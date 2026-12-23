const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
let now='2026-12-23T12:00:00'
class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return +new Date(now)}}
class El{
 constructor(tag='div',o={}){this.tag=tag;this.text=o.text||'';this.value=o.value??'';this.children=[];this.parentElement=null;this.attrs={...o.attr};this.dataset={};this.style={setProperty:(k,v)=>this.style[k]=v,removeProperty:k=>delete this.style[k]};this.classes=new Set((o.cls||'').split(' ').filter(Boolean));this.classList={add:(...x)=>x.forEach(k=>this.classes.add(k)),toggle:(x,y)=>y?this.classes.add(x):this.classes.delete(x),contains:x=>this.classes.has(x),remove:(...x)=>x.forEach(k=>this.classes.delete(k))};this.isConnected=true}
 get options(){return this.children.filter(e=>e.tag==='option')}get childElementCount(){return this.children.length}
 get textContent(){return this.text+this.children.map(e=>e.textContent).join('')}set textContent(v){this.text=v;this.empty(false)}
 createEl(t,o){const e=new El(t,o);this.children.push(e);e.parentElement=this;return e}createDiv(o){return this.createEl('div',o)}createSpan(o){return this.createEl('span',o)}
 addClass(...x){this.classList.add(...x)}removeClass(x){this.classList.remove(x)}setText(t){this.textContent=t}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}removeAttribute(k){delete this.attrs[k]}querySelector(s){return this.querySelectorAll(s)[0]||null}appendChild(e){if(e.parentElement)e.parentElement.children=e.parentElement.children.filter(c=>c!==e);this.children.push(e);e.parentElement=this;e.isConnected=true;return e}get lastElementChild(){return this.children.at(-1)}
 disconnect(){this.isConnected=false;for(const c of this.children)c.disconnect()} empty(clear=true){for(const c of this.children)c.disconnect();this.children=[];if(clear)this.text=''}
 remove(){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.disconnect()}
 all(fn){return [...(fn(this)?[this]:[]),...this.children.flatMap(x=>x.all(fn))]}querySelectorAll(s){return this.all(e=>e.classes.has(s.slice(1)))}
 closest(s){for(let x=this;x;x=x.parentElement)if(s.split(',').some(v=>x.classes.has(v.trim().slice(1))))return x;return null}
 addEventListener(){} removeEventListener(){}
}

let modal;const notices=[];const stub={Plugin:class{},Modal:class{constructor(){this.modalEl=new El('div',{cls:'modal'});this.titleEl=this.modalEl.createEl('h3');this.contentEl=this.modalEl.createDiv();modal=this}open(){this.opened=true}close(){this.opened=false}},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{},Notice:class{constructor(s){notices.push(s)}},setIcon:()=>{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date:FakeDate,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,El,getModal:()=>modal,notices,setNow:s=>{now=s}})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.322.js','utf8'),ctx)
;(async()=>await vm.runInContext(String.raw`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const f={path:'Obras/Fixture.md',basename:'Fixture'}
 // Dates are a synthetic presentation fixture, not a claim about the real broadcast schedule.
 const m={type:'work',format:'Anime',title:'Série de Teste',creator:'Autoria de Teste',status:states[2],season:1,position:0,total:11,seasons:{1:11},knownEpisodes320:{2:0},seasonReleases320:{1:'2026-10-07',2:'2027-01-06'},seasonReleaseStatus320:{2:'announced'},episodeReleases:{1:{1:'2026-10-07',8:'2026-11-25',9:'2026-12-02',10:'2026-12-09',11:'2027-01-06'}},episodeNames:{1:{1:'Título de Teste',8:'Outro Título'}}}
 const book={f:{path:'Obras/Livro Fictício.md'},m:{type:'work',format:'Livro',title:'Livro Fictício',wishlist:true,status:states[2],release:'2026-12-17'}}
 const releases=internalLaunches320([{f,m},book],'2026-12-23'),clusters=launchGroups322(releases)
 assert.equal(clusters.length,2);assert.equal(clusters[0].x.f.path,book.f.path);assert.equal(clusters[1].events.length,5)
 const group=clusters[1],days=launchDateGroups322(group.events)
 assert.equal(days.length,4);eq(days.at(-1).events.map(launchEventLabel322),['T1 · Ep. 11','Temporada 2']) // tested below by set
 const last=days.at(-1);eq(last.events.map(x=>queueIdentity320(x)).sort(),[f.path+'#ph-launch:T1E11',f.path+'#ph-launch:T2'])
 const host=new El(),calls=[],actions=[]
 renderLaunchGroup322(host,group,{title:x=>x.m.title,cover:el=>{el.createDiv({cls:'mockCover'})},open:x=>calls.push(x.f.path),markTitle:()=>{},author:x=>x.m.creator,tint:mediaTone213(m)[1],hover:()=>{},icon:()=>{},actions:(el,x)=>{actions.push(queueIdentity320(x));button(el,'Adiar',()=>calls.push(queueIdentity320(x)))}})
 assert.equal(host.all(e=>e.classes.has('mockCover')).length,1)
 assert.equal(host.all(e=>e.classes.has('launchDay322')).length,4)
 assert.equal(host.all(e=>e.classes.has('launchEvent322')).length,5)
 eq(actions,group.events.map(queueIdentity320))
 host.all(e=>e.classes.has('launchHead322'))[0].onclick();eq(calls,[f.path])
 host.all(e=>e.tag==='button'&&e.text==='Adiar')[4].onclick();assert.equal(calls[1],queueIdentity320(group.events[4]))
 const hide=queueVisible291(releases,{deferred:[{path:f.path+'#ph-launch:T1E11'}],themes:[],media:[]})
 const hidden=launchGroups322(hide).find(g=>g.x.f.path===f.path);assert.equal(hidden.events.length,4)
 assert(!hidden.events.some(x=>queueIdentity320(x)===f.path+'#ph-launch:T1E11'))
 // A season card with no total and no availability has no invented count. Date is a distinct aligned cell.
 const root=new El(),core={open22:new WeakMap()}
 await panel174(root,core,f,m,async()=> '---\n'+JSON.stringify(m)+'\n---\n')
 await Promise.resolve();await Promise.resolve()
 const cards=root.all(e=>e.classes.has('season17'));assert.equal(cards.length,2,root.textContent)
 assert.equal(cards[1].all(e=>e.classes.has('seasonCount322')).length,0)
 assert.equal(cards[1].all(e=>e.classes.has('seasonPremiere322'))[0].textContent,'06/01/2027')
 cards[0].open=true;cards[0].ontoggle()
 const episodes=cards[0].all(e=>e.classes.has('ep17'))
 assert.equal(episodes.length,11)
 assert.equal(episodes[0].children[0].textContent,'Ep. 01');assert.equal(episodes[0].children[1].textContent,'Título de Teste');assert.equal(episodes[0].children[2].tag,'time')
 assert.equal(episodes[1].all(e=>e.tag==='time').length,0)
 assert(episodes[10].classes.has('announced322'));assert(episodes[10].all(e=>e.tag==='button')[0].disabled)
 assert(!episodes[0].all(e=>e.tag==='button')[0].disabled)
 assert.equal(root.all(e=>e.classes.has('seasons17'))[0].style['--media322'],'#65c9e6')
 const result=selfCheck(),failed=result.filter(x=>!x[1]);assert.equal(failed.length,0,JSON.stringify(failed))
 console.log('PASS agrupamento por obra e data, capa única, ações independentes, adiamento individual, temporada sem total, coluna de datas, episódio futuro bloqueado; '+result.length+'/'+result.length+' testes internos')
})()`,ctx))().catch(e=>{console.error(e);process.exitCode=1})

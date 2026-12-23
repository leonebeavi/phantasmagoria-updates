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
 addEventListener(){} removeEventListener(){} focus(){}
}

let modal;const notices=[];const stub={Plugin:class{},Modal:class{constructor(){this.modalEl=new El('div',{cls:'modal'});this.titleEl=this.modalEl.createEl('h3');this.contentEl=this.modalEl.createDiv();modal=this}open(){this.opened=true}close(){this.opened=false}},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{},Notice:class{constructor(s){notices.push(s)}},setIcon:()=>{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date:FakeDate,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,El,getModal:()=>modal,notices,setNow:s=>{now=s}})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.323.js','utf8'),ctx)
;(async()=>await vm.runInContext(String.raw`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const f={path:'Obras/Fixture.md',basename:'Fixture'}
 // Synthetic schedule used only to test the display, not published as real release metadata.
 const m={type:'work',format:'Anime',title:'Série de Teste',status:states[2],season:1,position:0,total:11,seasons:{1:11},knownEpisodes320:{2:0},seasonReleases320:{1:'2026-10-07',2:'2027-01-06'},seasonReleaseStatus320:{2:'announced'},episodeReleases:{1:{1:'2026-10-07',8:'2026-11-25',9:'2026-12-02',10:'2026-12-09',11:'2027-01-06'}},episodeNames:{1:{1:'Título de Teste'}}}
 const before=JSON.stringify(m),run=(v,day='2026-12-23')=>internalLaunches320([{f,m:v}],day)
 eq(run(m).map(x=>x.launch320.key),['T2']);eq(JSON.stringify(m),before)
 eq(run(m,'2027-01-06').map(x=>x.launch320.key),['T2'])
 const prior={...m,seasonReleases320:{1:'2026-10-07'},seasonReleaseStatus320:{},knownEpisodes320:{},seasons:{1:13},total:13,episodeReleases:{1:{8:'2026-11-25',9:'2026-12-02',10:'2026-12-09',11:'2027-01-06',12:'2027-01-13',13:'2027-01-20'}}}
 eq(run(prior).map(x=>x.launch320.key),['T1E11'])
 eq(run(prior,'2027-01-06').map(x=>x.launch320.key),['T1E11'])
 eq(run(prior,'2027-01-07').map(x=>x.launch320.key),['T1E12'])
 eq(run(prior,'2027-01-21').map(x=>x.launch320.key),[])
 const two={...m,seasons:{1:13},total:13,episodeReleases:{...m.episodeReleases,1:{...m.episodeReleases[1],12:'2027-01-13'},2:{1:'2027-01-06',2:'2027-01-13'}}}
 eq(run(two).map(x=>x.launch320.key),['T1E11','T2'])
 const premiere={...prior,seasons:{1:2},total:2,seasonReleases320:{1:'2027-01-06'},episodeReleases:{1:{1:'2027-01-06',2:'2027-01-13'}}}
 eq(run(premiere).map(x=>x.launch320.key),['T1'])
 const base={...premiere,release:'2027-01-06'}
 assert(!run(base)[0].launch320);assert.equal(run(base).length,1)
 const noSchedule={type:'work',format:'Anime',title:'Estreia sem programação',status:states[2],release:'2026-12-21',total:10}
 assert.equal(run(noSchedule).length,1)
 const book={type:'work',format:'Livro',title:'Livro Fictício',wishlist:true,status:states[2],release:'2026-12-17'}
 assert.equal(run(book).length,1)
 assert.equal(queueVisible291(run(m),{deferred:[{path:f.path+'#ph-launch:T2'}],media:[],themes:[]}).length,0)
 // Actual season editor, in simulated DOM: no pagination visible for 11 episodes.
 let raw='---\n'+JSON.stringify(m)+'\n---\n\nTexto fictício.\n'
 const core={app:{vault:{read:async()=>raw,process:async(f,fn)=>{raw=fn(raw)}}},refresh(){}}
 await editSeason20(core,f,1)
 let dialog=getModal();assert(dialog.opened,notices.join('; '))
 const find=(fn)=>dialog.contentEl.all(fn)
 const label=n=>find(e=>e.tag==='label'&&e.children[0]?.text===n)[0]?.children[1]
 assert.equal(label('Temporada'),undefined);assert(label('Nome da Temporada'))
 assert.equal(find(e=>e.classes.has('episodeRange323')).length,0)
 assert.equal(find(e=>e.tag==='button'&&['‹','›'].includes(e.text)).length,0)
 assert.equal(find(e=>e.classes.has('episodeEdit320')).length,11)
 eq(find(e=>e.classes.has('episodeHeader323'))[0].children.map(e=>e.text),['Ep.','Título','Lançamento','Disponibilidade'])
 assert.equal(dialog.modalEl.style['--seasonInk323'],'#65c9e6')
 // Only long lists get an explicit range chooser.
 const count=label('Total de Episódios');count.value='30';count.oninput()
 let select=find(e=>e.classes.has('episodeRange323'))[0];assert(select)
 eq(select.children.map(e=>[e.value,e.text]),[['1','Ep. 1–25'],['26','Ep. 26–30']])
 assert.equal(find(e=>e.classes.has('episodeEdit320')).length,25)
 select.value='26';select.onchange();assert.equal(find(e=>e.classes.has('episodeEdit320')).length,5)
 const input=find(e=>e.attrs['aria-label']==='Lançamento do episódio 26')[0];assert(input);input.value='02/02/2027';input.oninput()
 select=find(e=>e.classes.has('episodeRange323'))[0];select.value='1';select.onchange()
 select=find(e=>e.classes.has('episodeRange323'))[0];select.value='26';select.onchange()
 assert.equal(find(e=>e.attrs['aria-label']==='Lançamento do episódio 26')[0].value,'02/02/2027')
 const add=find(e=>e.tag==='button'&&e.text==='+ Episódio')[0];add.onclick()
 assert.equal(count.value,'31');assert.equal(find(e=>e.classes.has('episodeEdit320')).length,6)
 const saved=find(e=>e.tag==='button'&&e.text==='Salvar')[0];await saved.onclick()
 assert(!dialog.opened,notices.join('; '));assert.equal(splitDoc(raw).m.episodeReleases[1][26],'2027-02-02');assert(splitDoc(raw).body.includes('Texto fictício.'))
 // A season with unspecified total accepts an episode without inventing a total.
 await editSeason20(core,f,2);dialog=getModal();assert.equal(label('Total de Episódios').value,'')
 find(e=>e.tag==='button'&&e.text==='+ Episódio')[0].onclick()
 assert.equal(label('Total de Episódios').value,'')
 await find(e=>e.tag==='button'&&e.text==='Salvar')[0].onclick()
 const savedMeta=splitDoc(raw).m;assert.equal(savedMeta.knownEpisodes320[2],1);assert(!savedMeta.seasons[2])
 const results=selfCheck();assert.equal(results.filter(x=>!x[1]).length,0)
 console.log('PASS lançamento único por temporada, ausência de episódios antigos, conflito de estreia, datas independentes, estreia original, adiamento; editor sem setas, intervalos apenas quando necessários, edição/persistência e total opcional; '+results.length+'/'+results.length+' testes internos')
})()`,ctx))().catch(e=>{console.error(e);process.exitCode=1})

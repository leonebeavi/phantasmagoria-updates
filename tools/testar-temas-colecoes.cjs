const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2],'utf8')
class El{
 constructor(tag='div',opts={}){this.tag=tag;this.text=opts.text||'';this.attrs=opts.attr||{};this.children=[];this.parentElement=null;this.classes=new Set((opts.cls||'').split(' ').filter(Boolean));this.style={setProperty:(k,v)=>this.style[k]=v};this.classList={add:(...xs)=>xs.forEach(x=>this.classes.add(x)),toggle:(x,yes)=>yes?this.classes.add(x):this.classes.delete(x)}}
 createEl(t,o){const e=new El(t,o);e.parentElement=this;this.children.push(e);return e}createDiv(o){return this.createEl('div',o)}addClass(c){this.classes.add(c)}setText(t){this.text=t}setAttribute(k,v){this.attrs[k]=v}empty(){this.children=[]}
 find(fn){if(fn(this))return this;for(const c of this.children){const f=c.find(fn);if(f)return f}}
 all(fn){return [...(fn(this)?[this]:[]),...this.children.flatMap(x=>x.all(fn))]}
}
let modal,notices=[]
class Modal{constructor(app){this.app=app;this.modalEl=new El();this.titleEl=new El();this.contentEl=new El();modal=this}open(){this.opened=true}close(){this.opened=false}}
const stub={Plugin:class{},Modal,Notice:class{constructor(t){notices.push(t)}},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto})
vm.runInContext(src,ctx)
const batch=vm.runInContext('batchThemes30',ctx),picker=vm.runInContext('themePicker30',ctx)
const row=(path,type,tags)=>({f:{path,basename:path},m:{type,title:path,format:'Filme',durationMinutes:140,tags}})
const setup=(current=[])=>{const group=row('Coleção fictícia','collection',current),works=[row('Obra A','work',['tema/terror','tema/gotico','tema/longo','custom']),row('Obra B','work',['tema/terror','tema/sci-fi','tema/longo']),row('Obra C','work',['tema/sci-fi','tema/longo'])],all=[group,...works],writes=[]
 const core={app:{fileManager:{processFrontMatter:async(f,fn)=>{writes.push(f.path);fn(all.find(x=>x.f===f).m)}}}};return {group,works,core,writes}}
const byText=(tag,t)=>modal.contentEl.find(e=>e.tag===tag&&e.text===t)
const byClass=t=>modal.contentEl.find(e=>e.classes.has(t))
const theme=t=>modal.contentEl.find(e=>e.classes.has('themeOption302')&&e.children.some(x=>x.text===t))
const buttons=t=>modal.contentEl.all(e=>e.tag==='button'&&e.text===t)
;(async()=>{
 let s=setup(['tema/terror','tag-pessoal'])
 batch(s.core,s.group,s.works,()=>{})
 assert(modal.opened);assert(modal.contentEl.classes.has('ph-util618'))
 assert(buttons('Aplicar às Obras').at(-1).disabled)
 const list=byClass('themeList302');assert.equal(list.children.length,3)
 const w=list.children[0].children[0];w.checked=true;w.onchange()
 assert(!buttons('Aplicar às Obras').at(-1).disabled)
 await buttons('Aplicar às Obras').at(-1).onclick()
 assert.deepEqual(s.writes,['Obra A']);assert.equal(s.works[0].m.tags.join(','),'custom,tema/terror,tema/longo')
 assert(s.works[1].m.tags.includes('tema/sci-fi'))
 console.log('PASS coleção → obras: seleção explícita, tags pessoais e metatema preservados')
 s=setup(['tag-pessoal']);batch(s.core,s.group,s.works,()=>{})
 const original=modal;buttons('Aplicar à Coleção')[0].onclick();assert.equal(modal,original)
 assert.equal(theme('Terror').attrs['aria-pressed'],'true');assert.equal(theme('Sci-Fi').attrs['aria-pressed'],'true');assert.equal(theme('Terror').children[1].text,'2/3')
 assert.equal(theme('Gótico').children[1].text,'1/3');assert(!theme('Longo'));assert(!byClass('themeList302'))
 theme('Gótico').onclick()
 await buttons('Aplicar à Coleção').at(-1).onclick()
 assert.deepEqual(s.writes,['Coleção fictícia']);assert.equal(s.group.m.tags.join(','),'tag-pessoal,tema/sci-fi,tema/terror');assert(s.works[0].m.tags.includes('tema/gotico'))
 console.log('PASS obras → coleção: mesma janela, frequência, personalização, sem alterar obras')
 s=setup(['tema/aventura']);batch(s.core,s.group,s.works,()=>{});buttons('Aplicar à Coleção')[0].onclick()
 assert.equal(theme('Aventura').attrs['aria-pressed'],'true');assert.equal(theme('Aventura').children[1].text,'0/3');assert.equal(theme('Terror').attrs['aria-pressed'],'false')
 console.log('PASS temas manuais da coleção preservados até confirmação')
 let applied;picker({},['Terror'],ts=>applied=Array.from(ts),{meta:false,max:4})
 assert(modal.contentEl.classes.has('ph-util618'));assert(theme('Terror'));assert(!theme('Curto'));theme('Gótico').onclick();byText('button','Aplicar').onclick();assert.deepEqual(applied,['Gótico','Terror'])
 console.log('PASS seletor compartilhado com as mesmas cores e controles')
 assert(src.includes('grid-template-columns:repeat(8,minmax(0,1fr));min-width:0;gap:4px;border-top'))
 assert(src.includes('.ph-home .profileTabs21{grid-template-columns:repeat(4,minmax(0,1fr))!important}'))
 assert(src.includes('.ph-home .profileTabs21{grid-template-columns:repeat(2,minmax(0,1fr))!important}'))
 assert(!src.includes('.profileTabs21>button:first-child{grid-area'))
 console.log('PASS grade de preferências: 8, 4×2 e 2×4; sem célula especial nem item órfão')
})().catch(e=>{console.error(e);process.exitCode=1})

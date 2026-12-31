'use strict'
// Regressão de desempenho 10.3.0 · dados sintéticos, sem rede e sem vault pessoal.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')

const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','core','main.js'),'utf8')

// 1. Confere compatibilidade com extratores legados de CSS (testar-abandono.cjs e testar-976-capas.cjs).
{
 const start=source.indexOf("results.createEl('style',{text:`",source.indexOf('const posters1517='))
 const end=source.indexOf(' const poster158=',start)
 assert(start>0&&end>start,'Marcador de posters1517 preservado')
 const markerIdx=source.indexOf('.ph-home .seasons17{display:grid')
 const sStart=source.lastIndexOf("root.createEl('style'",markerIdx)
 const sEnd=source.indexOf('\n`})',markerIdx)
 assert(sStart>0&&sEnd>sStart,'Marcador de seasons17 preservado')
 const extracted=source.slice(sStart,sEnd).split('`')[1]
 assert(extracted&&extracted.includes('.ph-home .seasons17{display:grid'),'CSS de seasons17 extraível')
}

// 2. Ambiente DOM/Obsidian mínimo em VM para validar VaultIndex.derived1030, mountPanelStyle1030, options630 e active-leaf-change.
function makeEl(tag,doc){
 const el={
  tagName:tag.toUpperCase(),
  ownerDocument:doc,
  children:[],
  dataset:{},
  style:{setProperty(){},removeProperty(){}},
  classList:{_s:new Set(),add(...c){c.forEach(x=>this._s.add(x))},remove(...c){c.forEach(x=>this._s.delete(x))},toggle(c,v){v===undefined?(this._s.has(c)?this._s.delete(c):this._s.add(c)):(v?this._s.add(c):this._s.delete(c))},contains(c){return this._s.has(c)}},
  isConnected:true,
  textContent:'',
  parentElement:null,
  get lastElementChild(){return this.children[this.children.length-1]||null},
  appendChild(child){
   if(child.parentElement){
    const idx=child.parentElement.children.indexOf(child)
    if(idx>=0)child.parentElement.children.splice(idx,1)
   }
   child.parentElement=this
   child.isConnected=true
   this.children.push(child)
   return child
  },
  remove(){
   if(this.parentElement){
    const idx=this.parentElement.children.indexOf(this)
    if(idx>=0)this.parentElement.children.splice(idx,1)
    this.parentElement=null
   }
   this.isConnected=false
  },
  createEl(t,opts={}){const c=makeEl(t,doc);if(opts.text)c.textContent=opts.text;this.appendChild(c);return c},
  createDiv(opts={}){return this.createEl('div',opts)},
  addClass(c){this.classList.add(c)},
  setAttribute(){},removeAttribute(){},getAttribute(){return null},
  empty(){for(const c of this.children){c.parentElement=null;c.isConnected=false}this.children.length=0},
  querySelectorAll(){return []},
  querySelector(){return null},
  addEventListener(){},removeEventListener(){},
 }
 return el
}

const doc={createElement(t){return makeEl(t,doc)},defaultView:{queueMicrotask}}
doc.head=makeEl('head',doc)
doc.body=makeEl('body',doc)

class Plugin{register(){}registerEvent(){}}
class Modal{}
class Component{load(){}unload(){}}
class Notice{}
class TFile{}
const obs={Plugin,Modal,Component,Notice,TFile,MarkdownRenderer:{},setIcon(){},normalizePath:p=>p,requestUrl:async()=>({status:200,text:''})}
const sandbox={
 module:{exports:{}},
 exports:{},
 require:id=>id==='obsidian'?obs:require(id),
 console,setTimeout,clearTimeout,queueMicrotask,URL,URLSearchParams,TextEncoder,TextDecoder,
 document:doc,window:{document:doc,innerWidth:1280,innerHeight:900,matchMedia:()=>({matches:false})},
 navigator:{userAgent:''},
 performance,structuredClone,
}
vm.createContext(sandbox)
vm.runInContext(source+'\n;globalThis.__exp1030={VaultIndex,mountPanelStyle1030,hasPanelStyle1030,adoptLastStyle1030,options630,localScroll24,restorePoint24};',sandbox)
const Diary=sandbox.module.exports
const {VaultIndex,mountPanelStyle1030,hasPanelStyle1030,adoptLastStyle1030,options630,localScroll24,restorePoint24}=sandbox.__exp1030

// 2a. mountPanelStyle1030 monta uma única vez no head e limpa no unload.
const coreMock={mountedStyles1030:new Set()}
const s1=mountPanelStyle1030(coreMock,doc,'core',{text:'.a{color:red}'})
const s2=mountPanelStyle1030(coreMock,doc,'core',{text:'.a{color:blue}'})
assert.strictEqual(s1,s2,'Segundo mountPanelStyle1030 reutiliza o mesmo nó <style>')
assert.equal(hasPanelStyle1030(doc,'core'),true)
assert.equal(doc.head.children.length,1)

const host=makeEl('div',doc)
host.createEl('style',{text:'.b{color:green}'})
const adopted=adoptLastStyle1030(coreMock,doc,'posters1517',host)
assert.equal(host.children.length,0,'adoptLastStyle1030 move o <style> para fora do container')
assert.equal(doc.head.children.length,2)
assert.strictEqual(adopted,doc.head.children[1])

// 2b. VaultIndex.derived1030 cacheia por (rowGeneration1030, includePartner240, today) e invalida corretamente.
const files=[]
const frontmatters=new Map()
function addFile(p,m){
 const f={path:p,basename:p.split('/').pop().replace(/\.md$/,''),name:p.split('/').pop(),extension:'md',stat:{mtime:1710000000000+files.length,ctime:1710000000000,size:300}}
 files.push(f);frontmatters.set(f,{frontmatter:m});return f
}
addFile('Autores/Autor A.md',{type:'ph-author',title:'Autor A',creatorKey:'autor a'})
addFile('Coleções/Série 1.md',{type:'collection',title:'Série 1',creator:'Autor A',format:'Livro',date:'2026-01-01',count:2})
addFile('Obras/Livro 1.md',{type:'work',title:'Livro 1',creator:'Autor A',format:'Livro',collection:'Coleções/Série 1.md',volume:1,status:'Concluído',owned:true,date:'2026-01-02',themes:['Fantasia']})
addFile('Obras/Livro 2.md',{type:'work',title:'Livro 2',creator:'Autor A',format:'Livro',partner240:true,status:'Pendente',date:'2026-01-03',themes:['Terror']})

const vaultListeners=new Map()
const cacheListeners=new Map()
const wsListeners=new Map()
const app={
 vault:{
  getMarkdownFiles:()=>files,
  on:(ev,fn)=>{(vaultListeners.get(ev)||vaultListeners.set(ev,[]).get(ev)).push(fn);return ev},
 },
 metadataCache:{
  getFileCache:f=>frontmatters.get(f),
  on:(ev,fn)=>{(cacheListeners.get(ev)||cacheListeners.set(ev,[]).get(ev)).push(fn);return ev},
 },
 workspace:{
  on:(ev,fn)=>{(wsListeners.get(ev)||wsListeners.set(ev,[]).get(ev)).push(fn);return ev},
 }
}
const diary=new Diary()
diary.app=app
diary.settings={includePartner240:false}
diary.panels=new Set()
diary.vaultIndex=new VaultIndex(diary)

const d1=diary.vaultIndex.derived1030('2026-06-01')
const d2=diary.vaultIndex.derived1030('2026-06-01')
assert.strictEqual(d1,d2,'derived1030 deve reutilizar o mesmo objeto sem recalcular')
assert.equal(d1.works.length,1,'Sem partner, apenas 1 obra visível')
assert.equal(d1.records160.length,1,'Autores extraídos do snapshot')

diary.settings.includePartner240=true
const d3=diary.vaultIndex.derived1030('2026-06-01')
assert.notStrictEqual(d3,d1,'Trocar includePartner240 deve invalidar o cache derivado')
assert.equal(d3.works.length,2,'Com partner, ambas as obras visíveis')

const genBefore=diary.vaultIndex.rowGeneration1030
diary.vaultIndex.invalidate(files[2])
assert(diary.vaultIndex.rowGeneration1030>genBefore,'invalidate() deve incrementar rowGeneration1030')
const d4=diary.vaultIndex.derived1030('2026-06-01')
assert.notStrictEqual(d4,d3,'invalidate() deve limpar derivedCache1030')

// 2c. rowsReadOnly vs rows (cópia defensiva preservada em rows())
const ro=diary.vaultIndex.rowsReadOnly()
const cloned=diary.vaultIndex.rows()
assert.equal(ro.length,cloned.length)
cloned[0].m.themes.push('Mutado')
assert(!diary.vaultIndex.rowsReadOnly()[0].m.themes.includes('Mutado'),'rows() continua isolado do cache')

// 2d. options630(works, d, collections, onlyTab) bate exatamente com options630 completo.
const fullOpts=options630(d4.works,{},d4.groups)
for(const tab of Object.keys(fullOpts)){
 const single=options630(d4.works,{},d4.groups,tab)
 assert.deepEqual(single[tab],fullOpts[tab],'options630 lazy diverge na aba '+tab)
}

// 2e. localScroll24 sem anchor não chama querySelectorAll('[data-scroll-key24]') nem scrollHeight quando y===0.
let queried=0,readHeight=0
const sc={
 isConnected:true,
 scrollTop:0,
 get scrollHeight(){readHeight++;return 1000},
 get clientHeight(){return 500},
 getBoundingClientRect(){return {top:0,bottom:500}}
}
const rootEl={
 style:{overflowAnchor:''},
 closest(){return sc},
 querySelectorAll(){queried++;return []},
 getBoundingClientRect(){return {top:0,bottom:500}}
}
localScroll24(rootEl,()=>{})
assert.equal(queried,0,'localScroll24 sem anchor não deve varrer [data-scroll-key24]')
assert.equal(readHeight,0,'restorePoint24 no topo não deve forçar leitura de scrollHeight')

console.log('PASS 10.3.0 desempenho: estilos únicos, VaultIndex.derived1030, options630 lazy e localScroll24')

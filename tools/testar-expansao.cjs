// Teste isolado da expansão local do Início, sem acessar um vault real.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const sandbox={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),
 module:{exports:{}},crypto:require('node:crypto').webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(sandbox)
vm.runInContext(source+'\nglobalThis.expand=homeQueue292;',sandbox)
class Node{
 constructor(parent=null,text=''){this.parent=parent;this.children=[];this.text=text;this.attrs={};this.classes=new Set();this.classList={add:k=>this.classes.add(k)}}
 createEl(tag,opts={}){const el=new Node(this,opts.text);el.tag=tag;this.children.push(el);return el}
 addClass(k){this.classes.add(k)}
 setAttribute(k,v){this.attrs[k]=v}
 setText(t){this.text=t}
 get lastElementChild(){return this.children.at(-1)}
 remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
}
const panel={}
function view(kind,count){
 const root=new Node(),host=root.createEl('div'),rows=Array.from({length:count},(_,n)=>String(n+1))
 const more=sandbox.expand(root,host,rows,x=>host.createEl('div',{text:x}),panel,kind)
 return {root,host,rows,more}
}
for(const count of [0,1,5,6]){
 const v=view('resume',count);assert.equal(v.more,undefined);assert.equal(v.host.children.length,count);assert.equal(v.root.children.length,1)
}
const a=view('resume',9),b=view('buy',21)
for(const v of [a,b]){
 assert.equal(v.host.children.length,6);assert.equal(v.more.text,'Ver Mais');assert.equal(v.more.attrs['aria-expanded'],'false');assert(v.more.classes.has('more254'))
}
a.more.onclick();assert.equal(a.host.children.length,9);assert.equal(b.host.children.length,6);assert.equal(a.more.text,'Ver Menos')
b.more.onclick();assert.equal(b.host.children.length,21);assert.equal(a.host.children.length,9)
assert.equal(a.more.attrs['aria-expanded'],'true')
for(let i=0;i<4;i++){
 a.more.onclick();assert.equal(a.host.children.length,6);assert.deepEqual(a.host.children.map(x=>x.text),a.rows.slice(0,6));assert.equal(a.more.text,'Ver Mais')
 a.more.onclick();assert.deepEqual(a.host.children.map(x=>x.text),a.rows)
}
assert.equal(view('resume',10).host.children.length,10)
assert.equal(view('buy',3).more,undefined)
assert.equal(view('buy',21).host.children.length,6)
assert(!source.includes("button(bar(),'Ver Wishlist'"))
assert(!source.includes("button(bar(),'Explorar Estante'"))
assert(!/\.more254[^{\n]*::after/.test(source))
console.log('OK: 0–6 sem botão, expansão, recolhimento, ordem, sem duplicações, filas independentes, redesenho e filtros; setas removidas.')

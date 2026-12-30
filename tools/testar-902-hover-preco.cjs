'use strict'
// Node · dados sintéticos, DOM mínimo com eventos reais de temporização. A interface no iPadOS deve ser conferida no aparelho.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api=Function('require','module',source+'\nreturn {themeTipPosition902,themeTipParts902,themePalette30,watchThemeHold443,parseCurationMax902,curationMax902,curationPriceLimit902,curationContext900,curationMode900,visibleOffers914}')((n)=>n==='obsidian'?obs:require(n),{exports:{}})
for(const [s,n] of [['',null],['100',10000],['100,50',10050],['100.50',10050],['R$ 1.234,56',123456],['0',0]])assert.equal(api.parseCurationMax902(s),n)
for(const bad of ['-10','10,123','foo','10000000','NaN'])assert.throws(()=>api.parseCurationMax902(bad))
const now=Date.now(),time=new Date(now).toISOString(),offer=(price)=>({price,checkedAt:time,url:'https://www.amazon.com.br/dp/1234567890'})
const row={reason:'deal',offers:[offer(10001),offer(10000),offer(9999)]}
assert.deepEqual(api.curationPriceLimit902(row,{curationMax902:10000},now).map(o=>o.price),[10000,9999])
assert.equal(api.curationPriceLimit902(row,{},now).length,3)
assert.equal(api.curationPriceLimit902({...row,reason:'rare'},{curationMax902:100},now).length,3)
for(const reason of ['rare','restock','preorder','deal','lowPrice','used'])assert.equal(api.curationPriceLimit902({...row,reason},{curationMax902:100,curationRareExempt974:false},now,true).length,0)
for(const reason of ['restock','preorder'])assert.equal(api.curationPriceLimit902({...row,reason},{curationMax902:100},now).length,0)
assert.equal(api.curationPriceLimit902(row,{curationMax902:100},now,true).length,3)
assert.equal(api.visibleOffers914(row,{curationMax902:100,curationRareExempt974:false},'Recomendado',now,true).length,3)
for(const reason of ['deal','lowPrice','used'])assert.equal(api.curationPriceLimit902({...row,reason},{curationMax902:100},now).length,0)
assert.equal(api.curationPriceLimit902(row,{},now+36*3600000).length,0)
const doc={generatedAt:time,profiles:{me:{rows:[{id:'work1',...row}]},partner:{rows:[{id:'work2',...row,reason:'rare'}]}}}
const one={f:{path:'Obras/1.md'},m:{type:'work',format:'Livro',wishlist:true}},two={f:{path:'Obras/2.md'},m:{type:'work',format:'Livro',wishlist:true}}
const core={settings:{curation900:true,curationMax902:100,syncIds800:{'Obras/1.md':'work1','Obras/2.md':'work2'}},sync800:{curation900:doc}}
core.sync800.links917={schema:'phantasmagoria/links/1',generatedAt:core.sync800.curation900.generatedAt,profiles:Object.fromEntries(Object.entries(core.sync800.curation900.profiles).map(([profile,group])=>[profile,Object.fromEntries(group.rows.map(row=>[row.id,row.offers.map(o=>o.url)]))]))}
const scope={include:true,full:new Set(['Obras/2.md'])}
assert.equal(api.curationContext900(core,scope,[one,two],now).map.size,1)
core.settings.curationRareExempt974=false
assert.equal(api.curationContext900(core,scope,[one,two],now).map.size,0)
assert.equal(api.curationContext900(core,scope,[one,two],now,'Recomendado').map.size,2)
delete core.settings.curationRareExempt974
assert.equal(api.curationContext900(core,{...scope,include:false},[one,two],now).map.size,0)
assert.equal(api.curationContext900(core,{...scope,include:false},[one,two],now).active,true)
const rec=api.curationContext900(core,scope,[one,two],now,'Recomendado')
assert.equal(rec.map.size,2)
const hit=rec.map.get(one.f.path)
assert.equal(hit.offers.length,3)
assert.equal(api.visibleOffers914(row,core.settings,hit.view914,now).length,3)
assert.equal(api.visibleOffers914(row,core.settings,'Início',now).length,0)
assert.equal(api.visibleOffers914(row,core.settings,hit.view914,now+36*3600000).length,0)
assert.equal(api.curationContext900(core,{...scope,include:false},[one,two],now,'Recomendado').map.size,1)
assert.deepEqual(api.themeTipPosition902({left:100,width:180,top:60,bottom:300},{width:200,height:30},800,600),{left:90,top:308})
assert.deepEqual(api.themeTipPosition902({left:100,width:180,top:480,bottom:590},{width:200,height:30},800,600),{left:90,top:442})
assert.equal(api.themeTipParts902('Terror · Gótico · Curto','themes')[0].color,api.themePalette30.Terror)
assert.equal(api.themeTipParts902('Terror','title')[0].color,null)
assert(!source.includes("if(!ipad443(el.ownerDocument?.defaultView))el.setAttribute('title',text)"))
assert(!source.includes("card.title=themeNames30.filter"))
assert(source.includes("card.setAttribute('data-theme-tip-live902',layers[0]?.getAttribute('data-theme-tip443')||'')"))
class Target{constructor(){this.handlers={}}addEventListener(t,f){(this.handlers[t]??=[]).push(f)}fire(t,e){for(const f of this.handlers[t]||[])f(e)}}
class El extends Target{
 constructor(tag,doc,cls=''){super();this.tag=tag;this.ownerDocument=doc;this.className=cls;this.attrs={};this.style={};this.children=[];this.classList={toggle(){}};this.rect={left:100,width:180,top:60,bottom:300,height:240}}
 matches(s){return s.split(',').some(k=>{k=k.trim();return k==='[data-theme-tip443]'?this.attrs['data-theme-tip443']!==undefined:k.startsWith('.')?this.className.split(' ').includes(k.slice(1)):k===this.tag})}
 closest(s){for(let n=this;n;n=n.parentElement)if(n.matches(s))return n;return null}
 contains(e){for(let n=e;n;n=n.parentElement)if(n===this)return true;return false}
 querySelector(s){for(const x of this.children){if(x.matches(s))return x;const y=x.querySelector(s);if(y)return y}return null}
 appendChild(e){e.parentElement=this;this.children.push(e);return e}
 replaceChildren(){for(const e of this.children)e.parentElement=null;this.children=[]}
 remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(e=>e!==this);this.parentElement=null}}
 get isConnected(){return this.ownerDocument.body.contains(this)}
 getAttribute(k){return this.attrs[k]??null}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getBoundingClientRect(){return this.className==='ph-theme-tip443'?{width:200,height:30}:this.rect}
}
const win=new Target(),document=new Target();Object.assign(win,{innerWidth:800,innerHeight:600,navigator:{platform:'MacIntel',userAgent:'test',maxTouchPoints:0}})
let observe
win.MutationObserver=class{constructor(f){observe=f}observe(){}disconnect(){observe=null}}
document.defaultView=win;document.createElement=t=>new El(t,document);document.body=document.createElement('body')
const root=document.body.appendChild(new El('div',document,'ph-home')),card=root.appendChild(new El('button',document,'ph-card')),cover=card.appendChild(new El('div',document,'ph-art')),photo=cover.appendChild(new El('img',document))
card.setAttribute('data-theme-tip443','Terror · Gótico');card.setAttribute('data-theme-tip-kind902','themes')
const ctl=new AbortController()
api.watchThemeHold443(root,ctl.signal)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const tips=()=>document.body.children.filter(x=>x.className==='ph-theme-tip443')
;(async()=>{
 root.fire('pointerover',{target:photo,relatedTarget:null,pointerType:'mouse',clientX:180,clientY:150})
 await wait(470)
 assert.equal(tips().length,1);const tip=tips()[0];assert.equal(tip.style.top,'308px');assert.equal(tip.style.left,'90px');assert.equal(tip.children[0].style.color,api.themePalette30.Terror)
 root.fire('pointerout',{target:photo,relatedTarget:cover,pointerType:'mouse'});root.fire('pointerover',{target:cover,relatedTarget:photo,pointerType:'mouse',clientX:250,clientY:240})
 await wait(30);assert.equal(tips().length,1);assert.equal(tips()[0],tip)
 card.setAttribute('data-theme-tip-live902','Drama · Existencial');observe();assert.equal(tip.children[0].textContent,'Drama');assert.equal(tip.children[0].style.color,api.themePalette30.Drama);assert.equal(tip.style.left,'90px');assert.equal(tip.style.top,'308px')
 root.fire('pointerout',{target:cover,relatedTarget:root,pointerType:'mouse'});assert.equal(tips().length,0)
 card.setAttribute('data-theme-tip-live902','Terror')
 root.fire('pointerover',{target:photo,relatedTarget:root,pointerType:'mouse',clientX:105,clientY:70})
 await wait(470);assert.equal(tips().length,1);assert.equal(tips()[0].style.left,'90px');assert.equal(tips()[0].style.top,'308px')
 // Abort is explicit in the mock, since Target does not implement the DOM's signal removal.
 ctl.abort();assert.equal(tips().length,0)
 console.log('9.0.2 · preço máximo, raridade, perfis, posição ancorada, paleta, frente dinâmica e tooltip único OK')
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-910-cobertura.cjs main.js — núcleo real, dados sintéticos, sem rede.
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const {coverage910,diagnoseCoverage910,refreshSync800,validateCuration900,validateRarity904}=Function('require','module',src+'\nreturn {coverage910,diagnoseCoverage910,refreshSync800,validateCuration900,validateRarity904}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const now=Date.parse('2026-05-12T03:07:00Z'),doc=(type,when,me,partner)=>({
 schema:'phantasmagoria/'+type+'/1',sourceRevision:'a'.repeat(40),generatedAt:new Date(when).toISOString(),
 profiles:Object.fromEntries([['me',me],['partner',partner]].map(([k,[checked,eligible]])=>[k,{checked,eligible,complete:checked===eligible,rows:[]}]))
})
const sync={configured:true,curation900:validateCuration900(doc('curation',now-9*60000,[5,7],[0,0]),now),rarity904:validateRarity904(doc('rarity',now,[6,6],[0,1]),now)}
const core={settings:{curation900:true},sync800:sync}
const result=()=>coverage910(core,now)
assert.equal(result()[0].stamp,'11/05/2026')
assert.equal(result()[0].status,'Data anterior')
assert.equal(result()[1].stamp,'12/05/2026')
assert.deepEqual(result().map(x=>[x.checked,x.eligible,x.percent,x.note]),[[5,7,71.4,'2 itens pendentes'],[6,7,85.7,'1 item pendente']])
const combined=(a,b)=>coverage910({...core,sync800:{curation900:doc('curation',now,a,b)}},now)[0]
assert.equal(combined([0,0],[0,0]).percent,null)
assert.equal(combined([0,10],[0,1]).percent,0)
assert.equal(combined([7,7],[1,1]).percent,100)
assert.equal(combined([9999,10000],[0,0]).percent,99.9)
assert.equal(combined([14,909],[2,8]).percent,1.7)
assert.equal(coverage910(core,now+36*3600000)[0].status,'Expirado')
assert.equal(coverage910(core,now+45*86400000)[1].status,'Expirado')
assert.equal(coverage910(core,Date.parse('2026-06-01T02:59:59Z'))[1].status,'')
assert.equal(coverage910(core,Date.parse('2026-06-01T03:00:00Z'))[1].status,'Mês anterior')
sync.rarityError904=true
assert.equal(result()[1].status,'Em cache')
core.settings.curation900=false
assert.deepEqual(result().map(x=>x.name),['Raridade'])
core.settings.curation900=true
class Element {
 constructor({text='',cls=''}={}){this.text=text;this.cls=cls;this.children=[];this.dataset={};this.style={};this.ownerDocument={createElementNS:()=>new Element}}
 createEl(tag,opt){const child=new Element(opt);this.children.push(child);return child}
 createDiv(opt){return this.createEl('div',opt)}
 appendChild(c){this.children.push(c)}
 empty(){this.children=[]}
 setAttribute(k,v){this[k]=v}
}
let closes=0
const root=new Element,box={onClose(){closes++}}
diagnoseCoverage910(core,root,box)
const panel=root.children[0],card=()=>panel.children[0],count=()=>card().children[1].children[0].children[0]
assert.equal(panel.children.length,2)
assert.equal(card().children[0].children[1].text,'11/05/2026')
assert.equal(card().children[1].children[1].text,'71,4%')
assert.equal(card().children.at(-1).children[0].style.width,'71.4%')
assert.equal(count().text,'5 / 7')
sync.curation900=validateCuration900(doc('curation',now,[1,7],[2,2]),now)
refreshSync800(core)
assert.equal(count().text,'3 / 9')
assert.match(card()['aria-label'],/6 itens pendentes/)
sync.curation900=null;sync.curationError900=true
refreshSync800(core)
assert.equal(count().text,'—')
assert.match(card()['aria-label'],/Falha na leitura/)
box.onClose()
assert.equal(closes,1)
sync.curation900=validateCuration900(doc('curation',now,[7,7],[2,2]),now)
refreshSync800(core)
assert.equal(count().text,'—')
assert.match(src,/diagnoseCoverage910\(core,root,box\)\s+diagnose700\(core,root,rows,refresh\)/)
console.log('9.1.2 · cobertura agregada, São Paulo, expiração, cache, troca de dia e ciclo do Diagnóstico OK')

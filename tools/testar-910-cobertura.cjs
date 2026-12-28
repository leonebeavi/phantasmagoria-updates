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
assert.deepEqual(result().map(x=>x.cells.map(c=>c.text)),[['5 / 7','0 / 0'],['6 / 6','0 / 1']])
assert.deepEqual(result().map(x=>x.cells.map(c=>c.note)),[['2 itens pendentes','Sem itens elegíveis'],['Cobertura completa','1 item pendente']])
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
 constructor({text='',cls=''}={}){this.text=text;this.cls=cls;this.children=[];this.dataset={}}
 createEl(tag,opt){const child=new Element(opt);this.children.push(child);return child}
 createDiv(opt){return this.createEl('div',opt)}
 empty(){this.children=[]}
 setAttribute(k,v){this[k]=v}
}
let closes=0
const root=new Element,box={onClose(){closes++}}
diagnoseCoverage910(core,root,box)
const panel=root.children[0],count=()=>panel.children[1].children[1]
assert.equal(count().text,'5 / 7')
sync.curation900=validateCuration900(doc('curation',now,[1,7],[2,2]),now)
refreshSync800(core)
assert.equal(count().text,'1 / 7')
assert.match(count()['aria-label'],/6 itens pendentes/)
sync.curation900=null;sync.curationError900=true
refreshSync800(core)
assert.equal(count().text,'—')
assert.match(count()['aria-label'],/Falha na leitura/)
box.onClose()
assert.equal(closes,1)
sync.curation900=validateCuration900(doc('curation',now,[7,7],[2,2]),now)
refreshSync800(core)
assert.equal(count().text,'—')
assert.match(src,/diagnoseCoverage910\(core,root,box\)\s+diagnose700\(core,root,rows,refresh\)/)
console.log('9.1.0 · cobertura por perfil, São Paulo, expiração, cache, troca de dia e ciclo do Diagnóstico OK')

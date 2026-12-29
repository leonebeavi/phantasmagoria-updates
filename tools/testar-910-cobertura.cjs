'use strict'
// node tools/testar-910-cobertura.cjs main.js — núcleo real, dados sintéticos, sem rede.
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const {coverage910,diagnoseCoverage910,refreshSync800,validateCuration900,validateRarity904,summarizeQueue9111,GitHub800}=Function('require','module',src+'\nreturn {coverage910,diagnoseCoverage910,refreshSync800,validateCuration900,validateRarity904,summarizeQueue9111,GitHub800}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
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
assert.deepEqual(result().map(x=>[x.checked,x.eligible,x.percent,x.note]),[[5,7,75,'2 itens pendentes'],[6,7,85.7,'1 item pendente']])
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
const panel=root.children[0],card=()=>panel.children.find(c=>c.cls==='check912'),percent=()=>card().children[0].children[1].text
const parts=()=>card().children.find(c=>c.cls==='track912').children
const label=el=>{
 assert.equal(el['aria-label'],undefined)
 assert.equal(el.title,undefined)
 const ref=el.children.find(c=>c.id&&c.id===el['aria-labelledby'])
 assert.ok(ref?.hidden)
 return ref.text
}
assert.equal(panel.children.filter(c=>c.cls==='check912').length,2)
assert.equal(label(panel),'Cobertura da wishlist')
assert.match(label(parts()[0]),/Curadoria · Cobertura · 6 de 8 · 5 concluídos · 1 fora da rodada/)
assert.equal(card().children[1].children[0].text,'11/05/2026')
assert.equal(percent(),'75%')
assert.equal(parts()[0].style.width,6*100/8+'%')
assert.equal(parts()[1].dataset.key,'pending')
assert.ok(!card().children.some(c=>c.cls==='count912'))
sync.curation900=validateCuration900(doc('curation',now,[1,7],[2,2]),now)
refreshSync800(core)
assert.equal(percent(),'33,3%')
assert.match(label(card()),/6 itens pendentes/)
sync.curation900=null;sync.curationError900=true
refreshSync800(core)
assert.equal(percent(),'—')
assert.match(label(card()),/Falha na leitura/)
box.onClose()
assert.equal(closes,1)
sync.curation900=validateCuration900(doc('curation',now,[7,7],[2,2]),now)
refreshSync800(core)
assert.equal(percent(),'—')
assert.match(src,/diagnoseCoverage910\(core,root,box\)\s+diagnose700\(core,root,rows,refresh\)/)

const daily=doc('curation',now,[3,4],[1,1]),rare=doc('rarity',now,[8,8],[1,1])
const verified={status:'verified'},closed={status:'notFound',closed:true,outcome:'noMatch'}
const queue={schema:'phantasmagoria/queue/1',sourceRevision:daily.sourceRevision,kind:'daily',
 profiles:{me:{checked:3,eligible:4,closed:1},partner:{checked:1,eligible:1}},
 entries:{'me/a':verified,'me/b':closed,'me/c':verified,'me/d':{status:'blocked'},'partner/a':verified}}
const hash='e'.repeat(40)
const saved=summarizeQueue9111(queue,daily,'daily',hash)
assert.equal(saved.me.closed,1)
assert.ok(!JSON.stringify(saved).includes('me/a'))
assert.equal(summarizeQueue9111({...queue,kind:'rarity'},daily,'daily',hash),null)
assert.equal(summarizeQueue9111({...queue,entries:{...queue.entries,'me/b':{status:'notFound'}}},daily,'daily',hash),null)
Object.assign(sync,{curation900:daily,rarity904:rare,dailyBreakdown9111:saved})
const a=result()[0]
assert.deepEqual([a.total,a.skipped,a.closed,a.remaining,a.percent],[9,4,1,1,77.8])
assert.deepEqual(a.segments.map(x=>x.count),[7,1,1])
assert.equal(a.segments[0].title,'Cobertura · 7 de 9')
assert.equal(a.segments[0].extra,'3 verificados · 4 fora da rodada')
assert.equal(a.segments[2].title,'Sem resultado seguro · 1 de 9')
assert.equal(a.checked,4)
assert.equal(a.segments.reduce((n,x)=>n+x.count,0),a.total)
assert.equal(result()[1].percent,100)
sync.dailyBreakdown9111={...saved,at:'2001-11-11T00:00:00.000Z'}
assert.equal(result()[0].closed,0)
assert.equal(result()[0].segments[0].extra,'4 concluídos · 4 fora da rodada')
// 9.5.0 · Cobertura adaptativa por Tier: itens em dia entram na cobertura sólida e não como pendentes.
const adaptiveSaved=summarizeQueue9111({...queue,adaptiveFresh:{me:1,partner:0}},daily,'daily',hash)
assert.equal(adaptiveSaved.me.fresh,1)
sync.dailyBreakdown9111=adaptiveSaved
const ad=result()[0]
assert.deepEqual([ad.fresh,ad.remaining,ad.note,ad.percent],[1,0,'Cobertura em dia',88.9])
assert.equal(ad.segments[0].title,'Cobertura · 8 de 9')
assert.equal(ad.segments[0].extra,'3 verificados hoje · 1 em dia no ciclo · 4 fora da rodada')
sync.dailyBreakdown9111=saved
const crypto=require('node:crypto'),tree='a'.repeat(40),folder='b'.repeat(40)
const blob=(path,o)=>{
 const bytes=JSON.stringify(o),size=Buffer.byteLength(bytes)
 const sha=crypto.createHash('sha1').update('blob '+size+'\0'+bytes).digest('hex')
 return {path,sha,bytes,meta:{type:'blob',mode:'100644',path,size,sha}}
}
const file=blob('daily.json',daily),side=blob('queue-daily.json',queue)
let sideReads=0,broken=false
const request=async p=>{
 const path=p.url.split('/git/')[1]
 if(path==='trees/'+tree)return {status:200,json:{sha:tree,truncated:false,tree:[{path:'curation',type:'tree',mode:'040000',sha:folder}]}}
 if(path==='trees/'+folder)return {status:200,json:{sha:folder,truncated:false,tree:[file.meta,side.meta]}}
 if(path==='blobs/'+file.sha)return {status:200,text:file.bytes}
 if(path==='blobs/'+side.sha){sideReads++;return {status:200,text:broken?'{}':side.bytes}}
 throw Error('Unexpected request')
}
;(async()=>{
 const api=new GitHub800('synthetic-credential',request),progress={}
 assert.deepEqual(await api.readCuration900(tree,'daily',progress),daily)
 assert.equal(progress.next.me.closed,1)
 const cached={previous:progress.next}
 await api.readCuration900(tree,'daily',cached)
 assert.equal(sideReads,1)
 assert.equal(cached.next,progress.next)
 broken=true
 const invalid={}
 assert.deepEqual(await api.readCuration900(tree,'daily',invalid),daily)
 assert.equal(invalid.next,undefined)
 console.log('OK · cobertura, perfis, datas, fila, cache e integridade')
})().catch(e=>{console.error(e);process.exitCode=1})

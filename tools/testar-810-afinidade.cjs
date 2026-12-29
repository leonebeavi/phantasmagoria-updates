'use strict'
// node tools/testar-810-afinidade.cjs caminho/main.js
// Dados exclusivamente sintéticos. Sem rede e sem credenciais.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {derive800,predictionSettings400,tasteProfile400,semanticEvidence810,semanticSummary815,tag30,applyThemes330,predictionRow800,affinityDiagnosticSnapshot402,advanceLearning410,learningKey410}=new Function('require','module',code+'\nreturn {derive800,predictionSettings400,tasteProfile400,semanticEvidence810,semanticSummary815,tag30,applyThemes330,predictionRow800,affinityDiagnosticSnapshot402,advanceLearning410,learningKey410}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const day='2026-12-27'
const defs={a:{name:'Alfa',definition:'Primeiro conceito sintético.'},b:{name:'Beta',definition:'Segundo conceito sintético.'},c:{name:'Gama',definition:'Terceiro conceito sintético.'},d:{name:'Delta',definition:'Quarto conceito sintético.'}}
const settings={semantic810:defs}
const row=(id,ids,m={})=>({id,f:{path:'Obras/'+id+'.md'},m:{type:'work',title:id,format:'Livro',status:'Pendente',tags:[tag30('Terror')],semanticIds:ids,...m}})
const story=(n,owner=false)=>row((owner?'p':'w')+n,[n%2?'a':'b'],{status:'Concluído',rating:owner?(n%2?1:5):(n%2?5:1),partner240:owner,finished:'2026-09-10'})
const fixture=[...Array.from({length:64},(_,i)=>story(i)),...Array.from({length:64},(_,i)=>story(i,true)),
 row('focus',['a']),row('opposite',['b']),row('other',['a'],{partner240:true}),row('none',[]),row('missing',['c'])]
function model(rows,opts=settings){
 const all=applyThemes330(structuredClone(rows))
 return tasteProfile400(all.filter(x=>x.m.type==='work'),all.filter(x=>x.m.type==='collection'),{...predictionSettings400(opts),today:day})
}
;(async()=>{
 const m=model(fixture),info=semanticSummary815(m.models.me,predictionSettings400(settings),'me')
 assert.equal(info.engine,'unified');assert(info.supportedTags>=2&&info.weight>0)
 const diagnostic=JSON.parse(affinityDiagnosticSnapshot402(m.data,'me',predictionSettings400(settings),new Map()).json)
 assert.equal(diagnostic.engine,'9.7')
 assert.doesNotMatch(JSON.stringify(diagnostic),/Alfa|Beta|Gama|sintético|Obras\//)
 assert.equal(semanticEvidence810(m.models.me).get('a').n,32)
 const effects=await derive800(fixture,settings,day),base=await derive800(fixture,{},day)
 const {affinity_me:me,affinity_partner:partner}=effects
 assert(me.focus.score>base.affinity_me.focus.score);assert(me.opposite.score<base.affinity_me.opposite.score)
 assert(partner.other.score<base.affinity_partner.other.score)
 assert(me.focus.components.semantic810>0&&me.opposite.components.semantic810<0)
 assert.equal(me.focus.algorithm,'9.7');assert.equal(me.focus.engine,'unified')
 assert(Math.abs(me.none.score-base.affinity_me.none.score)<.25)
 assert.equal(me.missing.components.semantic810,undefined)
 assert.doesNotMatch(JSON.stringify(effects),/Alfa|Beta|Gama|sintético|Obras\//)
 const changed=structuredClone(fixture);changed[0].m.rating=4.5
 const diff=await derive800(changed,settings,day)
 assert.deepEqual(diff.affinity_me.w0,me.w0,'A própria nota não deve alterar a previsão')
 assert.deepEqual(diff.affinity_partner,partner)
 const retagged=structuredClone(fixture)
 retagged.find(x=>x.id==='focus').m.semanticIds=['b']
 assert.deepEqual((await derive800(retagged,settings,day)).affinity_me.focus,me.opposite)
 // Propagação suave de ancestrais (parents): tag 'c' herda evidência quando 'a' declara c como pai.
 const rel=structuredClone(settings)
 rel.semantic810.a.parents={c:'Relação de teste.'}
 const withParent=await derive800(fixture,rel,day)
 assert(withParent.affinity_me.missing.score>me.missing.score)
 // Redirecionamento mergedInto preserva equivalência exata.
 const redirected=structuredClone(settings)
 redirected.semantic810.old={name:'Anterior',definition:'Nome anterior do primeiro conceito.',mergedInto:'a'}
 const aliased=structuredClone(fixture)
 aliased.find(x=>x.id==='focus').m.semanticIds=['a','old']
 assert.deepEqual((await derive800(aliased,redirected,day)).affinity_me.focus,me.focus)
 // Diário prospectivo com motor unificado 9.7.
 const captured=Date.parse('2026-12-27T10:00:00Z')
 const prior=advanceLearning410(m.data,null,predictionSettings400(settings),captured)
 const pendingOf=(ledger,id='focus')=>ledger.profiles.me.pending.find(r=>r.work===learningKey410('me','Obras/'+id+'.md'))
 const original=pendingOf(prior)
 assert(original&&original.active==='unified')
 const edited=structuredClone(fixture)
 edited[0].m.semanticIds=['a']
 const next=advanceLearning410(model(edited).data,prior,predictionSettings400(settings),captured+1000)
 assert.equal(pendingOf(next).capturedAt,captured+1000)
 assert.equal(pendingOf(next,'none').capturedAt,captured)
 assert.deepEqual(next.profiles.partner.pending,prior.profiles.partner.pending)
 const rated=edited.find(x=>x.id==='focus')
 rated.m.affinityRatedAt312=captured+1500
 rated.m.rating=4
 const resolved=advanceLearning410(model(edited).data,next,predictionSettings400(settings),captured+2000)
 assert.equal(resolved.profiles.me.resolved.at(-1).displayed,pendingOf(next).displayed)
 assert.equal(resolved.profiles.me.resolved.at(-1).capturedAt,captured+1000)
 // Independência de série: 22 volumes de uma mesma coleção contam como 1 amostra independente.
 const g=row('group',['a'],{type:'collection',collectionMode:'serial',semanticMode:'shared'})
 const series=Array.from({length:22},(_,i)=>row('part'+i,[],{volume:i+1,collection:g.f.path,status:'Concluído',rating:4}))
 const seriesModel=model([g,...series,row('probe',['a'])])
 assert.equal(seriesModel.models.me.samples.length,1)
 assert.equal(semanticEvidence810(seriesModel.models.me).get('a').n,1)
 console.log('Afinidade 9.7 · Integração conjunta de tags TF-IDF, herança, isolamento e prospectivo OK.')
})().catch(e=>{console.error(e);process.exitCode=1})

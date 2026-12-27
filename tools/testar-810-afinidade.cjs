'use strict'
// node tools/testar-810-afinidade.cjs caminho/main.js
// Dados exclusivamente sintéticos. Sem rede e sem credenciais.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {derive800,predictionSettings400,tasteProfile400,semanticEvidence810,semanticCalibration810,tag30,applyThemes330,selectStrength810,predictionRow800,affinityDiagnosticSnapshot402,advanceLearning410,learningKey410}=new Function('require','module',code+'\nreturn {derive800,predictionSettings400,tasteProfile400,semanticEvidence810,semanticCalibration810,tag30,applyThemes330,selectStrength810,predictionRow800,affinityDiagnosticSnapshot402,advanceLearning410,learningKey410}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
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
 const m=model(fixture),cal=semanticCalibration810(m.models.me).adaptive
 assert(cal.strength>0&&cal.strength<=1);assert(cal.mae<cal.base)
 const diagnostic=JSON.parse(affinityDiagnosticSnapshot402(m.data,'me',predictionSettings400(settings),new Map()).json)
 assert.equal(diagnostic.engine,'8.1')
 assert.deepEqual(diagnostic.calibration810,cal)
 assert.doesNotMatch(JSON.stringify(diagnostic),/Alfa|Beta|Gama|sintético|Obras\//)
 assert.equal(cal.n,64);assert.equal(semanticEvidence810(m.models.me).get('a').n,32)
 const effects=await derive800(fixture,settings,day),base=await derive800(fixture,{},day)
 const {affinity_me:me,affinity_partner:partner}=effects
 assert(me.focus.score>base.affinity_me.focus.score);assert(me.opposite.score<base.affinity_me.opposite.score)
 assert(partner.other.score<base.affinity_partner.other.score)
 assert(me.focus.components.semantic810>0&&me.opposite.components.semantic810<0)
 assert.equal(me.focus.algorithm,'8.1')
 assert.deepEqual(me.none,base.affinity_me.none);assert.deepEqual(me.missing,base.affinity_me.missing)
 assert.doesNotMatch(JSON.stringify(effects),/Alfa|Beta|Gama|sintético|Obras\//)
 const changed=structuredClone(fixture);changed[0].m.rating=4.5
 const diff=await derive800(changed,settings,day)
 assert.deepEqual(diff.affinity_me.w0,me.w0,'A própria nota não deve alterar a previsão')
 assert.deepEqual(diff.affinity_partner,partner)
 const retagged=structuredClone(fixture)
 retagged.find(x=>x.id==='focus').m.semanticIds=['b']
 assert.deepEqual((await derive800(retagged,settings,day)).affinity_me.focus,me.opposite)
 const rel=structuredClone(settings)
 rel.semantic810.a.parents={c:'Relação de teste.'}
 rel.semantic810.a.related={b:'Associação de teste.'}
 assert.deepEqual(await derive800(fixture,rel,day),effects)
 const redirected=structuredClone(settings)
 redirected.semantic810.old={name:'Anterior',definition:'Nome anterior do primeiro conceito.',mergedInto:'a'}
 const aliased=structuredClone(fixture)
 aliased.find(x=>x.id==='focus').m.semanticIds=['a','old']
 assert.deepEqual((await derive800(aliased,redirected,day)).affinity_me.focus,me.focus)
 const manual={tasteMode400:'manual',tasteWeights352:{favoriteAuthors:10,authors:25,themes:60,recent:5}}
 assert.deepEqual(await derive800(fixture,{...settings,...manual},day),await derive800(fixture,manual,day))
 const captured=Date.parse('2026-12-27T10:00:00Z')
 const prior=advanceLearning410(m.data,null,predictionSettings400(settings),captured)
 const pendingOf=(ledger,id='focus')=>ledger.profiles.me.pending.find(r=>r.work===learningKey410('me','Obras/'+id+'.md'))
 const original=pendingOf(prior)
 assert(original)
 const manualAlt=pendingOf(advanceLearning410(m.data,null,predictionSettings400({...settings,...manual}),captured))
 assert.deepEqual(manualAlt.predictions,original.predictions)
 assert.equal(manualAlt.displayed,model(fixture,{...settings,...manual}).evaluate(fixture.find(x=>x.id==='focus')).score)
 const altSettings={...settings,affinityLearning410:{v:1,profiles:{me:{generation600:6,active:'ridge'}}}}
 const alt=(await derive800(fixture,altSettings,day)).affinity_me.focus
 assert.equal(alt.engine,'ridge')
 assert(Math.abs(alt.score-original.predictions.ridge.score)<1e-6)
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
 const small=fixture.slice(0,8).concat(fixture.slice(-5))
 assert.deepEqual(await derive800(small,settings,day),await derive800(small,{},day))
 const g=row('group',['a'],{type:'collection',collectionMode:'serial',semanticMode:'shared'})
 const series=Array.from({length:22},(_,i)=>row('part'+i,[],{volume:i+1,collection:g.f.path,status:'Concluído',rating:4}))
 const seq=model([g,...series,...fixture])
 assert.equal(semanticEvidence810(seq.models.me).get('a').n,33)
 const varied=structuredClone(series);varied[0].m.rating=2
 assert.deepEqual(model([g,...varied,...fixture]).evaluate(varied[1]).score,seq.evaluate(series[1]).score)
 const same=fixture.map(x=>({...x,m:{...x.m,semanticIds:x.m.semanticIds.includes('a')?['a','c']:x.m.semanticIds}}))
 assert.equal((await derive800(same,settings,day)).affinity_me.focus.score,me.focus.score)
 const bad=Array.from({length:20},(_,i)=>({x:-1,fold:i%5,pred:{adaptive:2},y:4}))
 assert.equal(selectStrength810(bad,'adaptive').strength,0)
 const oneFold=bad.map(r=>({...r,x:r.fold?0:1}))
 assert.equal(selectStrength810(oneFold,'adaptive').strength,0)
 for(const x of fixture){
  const result=m.evaluate(x),expected=predictionRow800(result,day)
  assert.deepEqual(effects['affinity_'+result.owner][x.id],expected)
 }
 console.log('8.1 · Afinidade, regularização, efeito nulo, isolamento, séries e sincronização OK.')
})().catch(e=>{console.error(e);process.exitCode=1})

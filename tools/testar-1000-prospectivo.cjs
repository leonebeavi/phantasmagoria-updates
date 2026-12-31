'use strict'
// Somente amostras sintéticas. Uso: node tools/testar-1000-prospectivo.cjs core/main.js
const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {advanceLearning410,renameLearning410,prospective410,comparison1000,predictorData400,applyThemes330,tag30,learningKey410}=
 new Function('require','module',code+'\nreturn {advanceLearning410,renameLearning410,prospective410,comparison1000,predictorData400,applyThemes330,tag30,learningKey410}')(
  n=>{if(n==='obsidian')return obs;throw Error(n)},{exports:{}})
const path=id=>'Obras/'+id+'.md',key=(id,o='me')=>learningKey410(o,path(id))
const day=n=>'2026-01-'+String(n).padStart(2,'0'),time=n=>Date.parse(day(n)+'T12:00:00Z')
const item=(id,m={})=>({id,f:{path:path(id),basename:id},m:{type:'work',format:'Livro',title:'Privado '+id,tags:[tag30('Drama')],status:'Pendente',...m}})
const serial=item('s',{type:'collection',collectionMode:'serial'})
const vol=(n,m={})=>item('v'+n,{collection:serial.f.path,volume:n,...m})
const rated=(n,rating)=>({rating,status:'Concluído',finished:day(n),affinityRatedAt312:time(n)})
const pending=(l,id,o='me')=>l.profiles[o].pending.find(r=>r.work===key(id,o))
const report=(l,o='me')=>prospective410(l,o).comparison1000
function advance(list,n,prior=null){
 const options={today:day(n)}
 const [g,...rows]=applyThemes330(structuredClone([serial,...list]))
 const d=predictorData400(rows,[g],options),snapshot=structuredClone(prior)
 const next=advanceLearning410(d,prior,options,time(n)+1)
 assert.deepEqual(prior,snapshot,'Sem mutação de estado anterior')
 return next
}
const s0=advance([vol(1),vol(2),vol(3),item('p',{partner240:true})],1)
assert.equal(report(s0).pending,3)
assert.equal(report(s0,'partner').pending,1)
assert.equal(report(s0).all.mae,null)
assert(!pending(s0,'v2').validation1000.continuation)
assert.deepEqual(advance([vol(1),vol(2),vol(3),item('p',{partner240:true})],2,s0),s0)
const s1=advance([vol(1,rated(3,5)),vol(2),vol(3),item('p',{partner240:true,...rated(2,1)})],3,s0)
const q1=report(s1)
assert.equal(q1.novas.n,1)
assert.equal(q1.novas.excellent.actual,1)
assert.equal(q1.continuacoes.n,0)
assert.equal(report(s1,'partner').novas.low.actual,1)
const v2=pending(s1,'v2')
assert.equal(v2.validation1000.continuation,true,'Recaptura antes do início')
assert.equal(v2.validation1000.fixed,(5+v2.validation1000.before)/2)
assert.notEqual(v2.capturedAt,pending(s0,'v2').capturedAt)
assert(!JSON.stringify(s1).includes('Privado'))
const s2=advance([vol(1,rated(3,5)),vol(2,{status:'Em andamento',started:day(4)}),vol(3)],4,s1)
const s3=advance([vol(1,rated(5,1)),vol(2,{status:'Pausado',started:day(4)}),vol(3)],5,s2)
assert.equal(pending(s3,'v2').capturedAt,v2.capturedAt)
assert.equal(pending(s3,'v2').displayed,v2.displayed)
assert.notEqual(pending(s3,'v3').capturedAt,pending(s1,'v3').capturedAt)
assert.equal(s3.profiles.me.resolved[0].actual,5)
const s4=advance([vol(1,rated(5,1)),vol(2,{...rated(6,4.5),started:day(4)}),vol(3)],6,s3)
const q4=report(s4)
assert.equal(q4.continuacoes.n,1)
assert.equal(q4.all.n,2)
assert.equal(q4.continuacoes.mae,Math.abs(4.5-v2.displayed))
assert.equal(q4.continuacoes.fixed,Math.abs(4.5-v2.validation1000.fixed))
assert.equal(q4.continuacoes.before,Math.abs(4.5-v2.validation1000.before))
const s5=advance([vol(1,rated(5,1)),vol(2),vol(3)],7,s4)
assert(!pending(s5,'v2'))
assert.equal(report(advance([vol(2,rated(8,1))],8,s5)).all.n,2)
assert.equal(report(advance([vol(2,rated(1,4))],2,s0)).all.n,0)
const started=advance([item('already',{status:'Em andamento'}),item('old',{started:day(1)})],2)
assert(!pending(started,'already')&&!pending(started,'old'))
const late=advance([item('a')],8)
assert.equal(report(advance([item('a',{...rated(10,5),started:day(7)})],10,late)).all.n,0)
assert(renameLearning410(late,path('a'),path('renamed')))
assert.equal(report(advance([item('renamed',rated(10,1))],10,late)).novas.low.actual,1)
// Manter o resultado histórico, sem inventar previsões de controle para o passado.
const old=structuredClone(s4)
for(const r of old.profiles.me.resolved)delete r.validation1000
assert.equal(prospective410(old,'me').validated,2)
assert.equal(report(old).all.n,0)
const archived=advance([item('rated',rated(1,3))],3)
delete archived.profiles.me.seen1000
assert(!pending(advance([item('rated')],4,archived),'rated'))
const fallback=advance([item('a',{rating:4,ratedAt625:time(4)})],5,advance([item('a')],3))
assert.equal(report(fallback).novas.n,1)
const synthetic=comparison1000([{actual:5,score:4.5,before:4,fixed:4.5,confidence:'Alta',continuation:false},
 {actual:2,score:4.5,before:3,fixed:3,confidence:'Alta',continuation:true},
 {actual:3,score:2.5,before:3,fixed:3,confidence:'Moderada',continuation:true},
 {actual:1,score:2.5,before:3,fixed:3,confidence:'Limitada',continuation:true}])
assert.deepEqual(synthetic.all.excellent,{actual:1,predicted:2,tp:1,fp:1,fn:0})
assert.deepEqual(synthetic.all.low,{actual:2,predicted:2,tp:1,fp:1,fn:1})
assert.deepEqual(synthetic.all.confidence.Alta,{n:2,mae:1.5,hit:1})
assert.equal(synthetic.all.controls.before.excellent.tp,0)
assert.equal(synthetic.all.controls.fixed.excellent.tp,1)
console.log('OK · Comparação prospectiva local, perfis, cronologia, séries, extremos e confiança')

// 10.1 · Os três controles usam o mesmo instante e nunca persistem o título.
const trio=q1.novas.discovery1010
assert.equal(trio.n,1)
for(const k of ['original','bidirectional','multidimensional'])assert(Number.isFinite(trio[k].mae))
assert.equal(q1.continuacoes.n,0)
assert(!v2.validation1000.discovery1010)
assert.equal(comparison1000([{continuation:false,actual:4,before:4,fixed:4,score:4}]).novas.discovery1010.n,0)
const source=item('a',{...rated(1,5),creator:['X']})
const candidate=item('b',{creator:['X']})
const pair1010=(...rows)=>pending(advance([...rows,candidate],3),'b')
const captured1010=pair1010(source,item('other',{partner240:true,...rated(1,1),creator:['X']}))
const variants1010=captured1010.validation1000.discovery1010
assert.equal(variants1010.bidirectional,(variants1010.original+5)/2)
assert.equal(captured1010.displayed,variants1010.bidirectional)
assert(!JSON.stringify(variants1010).includes('Privado'))
for(const q of [pair1010(item('bad',{...rated(2,2),creator:['X']})),pair1010(source,item('tie',{...rated(2,3),creator:['X']}))]){
 assert.equal(q.displayed,q.validation1000.discovery1010.original)
}

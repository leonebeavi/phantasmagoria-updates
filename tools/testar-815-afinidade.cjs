'use strict'
// node tools/testar-815-afinidade.cjs main.js
// Combinações sintéticas, sem vault nem rede.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {semanticSignal810,semanticEffect815,semanticSummary815,predictorData400,tasteProfile400,predictionSettings400,
 crossvalidate400,backtest400,prospective410,advanceLearning410,tag30,applyThemes330,summarizePairs815}=new Function('require','module',code+
 '\nreturn {semanticSignal810,semanticEffect815,semanticSummary815,predictorData400,tasteProfile400,predictionSettings400,crossvalidate400,backtest400,prospective410,advanceLearning410,tag30,applyThemes330,summarizePairs815}')(n=>n==='obsidian'?obs:require(n),{exports:{}})
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,String(a)+' != '+b)
const part=ids=>({concepts810:[...ids]}),unit=(ids,n=1)=>({rating:4,rows:Array.from({length:n},()=>part(ids))})
const model=(ids,residual)=>({samples:ids.map(t=>unit(t)),residual})
// Cada tag isolada tem média residual zero. Só o conjunto distingue as preferências.
const groups=['ab','cd','ac','bd'],r=[1,1,-1,-1]
const m=model(groups,r)
close(semanticSignal810(m,part('a')).value,0)
const v=semanticSignal810(m,part('ab'))
close(v.value,7/20)
close(v.mass,1+2/9)
close(semanticSignal810(m,part('ac')).value,-v.value)
close(semanticSignal810(m,part('aabbZ')).value,v.value)
const copy=semanticSignal810(model(['aeb','cd','aec','bd'],r),part('abe'))
close(copy.value,v.value)
close(copy.parts.reduce((s,p)=>s+p.delta,0),copy.value)
const sat=semanticEffect815(4.96,copy,.85)
close(sat.delta,.04)
close(sat.parts.reduce((s,p)=>s+p.delta,0),sat.delta)
assert.equal(semanticEffect815(5,copy,1),null)
assert.equal(semanticEffect815(2,copy,0),null)
const series={samples:[unit('a',10000),unit('a')],residual:[1,0]}
close(semanticSignal810(series,part('a')).value,1/3)
const rare={samples:[unit('x',10000),unit('a')],residual:[1,0]}
rare.samples[0].rows[0]=part('a')
close(semanticSignal810(rare,part('a')).value,.0001/2.0001)
assert.equal(semanticSignal810({samples:[unit('a',10000)],residual:[1]},part('a')).value,0)
const reg=Object.fromEntries([...'abcd'].map(id=>[id,{name:'Tag '+id,definition:'Conceito de teste '+id}]))
const day=n=>new Date(Date.UTC(2026,0,n)).toISOString().slice(0,10)
const row=(id,ids,rating,n,extra={})=>({id,f:{path:'Obras/'+id+'.md',basename:id},m:{type:'work',format:'Livro',title:id,semanticIds:[...ids],tags:[tag30('Drama')],...(rating?{status:'Concluído',finished:day(n),rating}:{status:'Pendente'}),...extra}})
const works=Array.from({length:64},(_,i)=>row('w'+i,groups[i%4],3+2*r[i%4],i+1))
const opt={...predictionSettings400({semantic810:reg}),today:day(100)}
const manual={...opt,mode:'manual',manualWeights:{...opt.manualWeights,tags:75}}
const candidate=row('alvo','ab'),input=[...works,candidate]
;(async()=>{
 const taste=tasteProfile400(input,[],opt)
 const info=semanticSummary815(taste.models.me,opt,'me')
 assert(info.weight>0&&info.supportedTags===4)
 assert(taste.evaluate(candidate).semantic810.delta>0)
 assert.equal(semanticSummary815(taste.models.partner,opt,'partner').weight,0)
 const result=await crossvalidate400(input,[],opt)
 const g=result.tags815
 assert.equal(g.n,64);assert.equal(g.runs,5);assert.equal(g.affected,64)
 assert(g.gain>0&&g.aucWith>g.aucWithout)
 assert(g.improved+g.worsened<=64)
 close(g.gain,g.maeWithout-g.maeWith)
 const altered=structuredClone(works)
 altered[3].m.rating=5
 const other=await crossvalidate400(altered,[],opt)
 const find=(report,title)=>report.items.find(t=>t.title===title).lab.tags815
 assert.deepEqual(find(result,'w3'),find(other,'w3'),'A nota retida não pode afetar o próprio ajuste.')
 const off=await crossvalidate400(input,[],{...manual,manualWeights:{...manual.manualWeights,tags:0}})
 assert.equal(off.tags815.affected,0);assert.equal(off.tags815.gain,0)
 const on=await crossvalidate400(input,[],manual)
 assert.equal(on.tags815.engine,'manual');close(on.tags815.maeWithout,off.tags815.maeWith)
 assert(on.tags815.gain>0)
 assert.equal(await crossvalidate400(input,[],opt,'me',()=>false),null)
 assert.equal((await backtest400(input,[],opt,'partner')).tags815,null)
 // A série começa antes de uma nota intermediária e termina depois dela.
 const group=row('arco','ab',0,0,{type:'collection',collectionMode:'serial',semanticMode:'shared'})
 const volumes=[0,1].map(i=>row('vol'+i,'',4,i?30:14,{volume:i+1,collection:group.f.path}))
 const temporal=async rating=>{
  const all=applyThemes330(structuredClone([group,...works.slice(0,12),...volumes,row('meio','cd',rating,20)]))
  const test=await backtest400(all.slice(1),[all[0]],manual)
  const target=test.items.find(x=>x.title.startsWith('vol'))
  assert(target);assert.equal(target.day,day(14))
  return target.lab.tags815
 }
 assert.deepEqual(await temporal(1),await temporal(5))
 // O registro prospectivo deve comparar os valores gravados antes da nota.
 const now=Date.parse(day(100)+'T12:00:00Z')
 const ledger=advanceLearning410(predictorData400(input,[],manual),null,manual,now)
 const old=structuredClone(ledger);delete old.profiles.me.pending[0].tagPair815
 const rated=structuredClone(input)
 Object.assign(rated.at(-1).m,{rating:5,affinityRatedAt312:now+1})
 const resolve=prior=>prospective410(advanceLearning410(predictorData400(rated,[],opt),prior,opt,now+2),'me')
 assert.equal(resolve(old).tags815,null)
 const real=resolve(ledger).tags815
 assert.equal(real.engine,'manual');assert.equal(real.n,1);assert.equal(real.improved,1)
 assert.equal(real.se,null);assert.equal(real.aucWith,null)
 close(real.maeWith,5-ledger.profiles.me.pending[0].displayed)
 assert.equal(summarizePairs815([[]]),null)
 console.log('8.1.5 · Combinações, evidência, exclusão, cronologia, validação e pares reais OK')
})().catch(e=>{console.error(e);process.exitCode=1})

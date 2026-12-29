'use strict'
// node tools/testar-815-afinidade.cjs main.js
// Combinações sintéticas, sem vault nem rede.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {tagVector970,semanticSummary815,predictorData400,tasteProfile400,predictionSettings400,
 crossvalidate400,backtest400,prospective410,advanceLearning410,learningKey410,tag30,applyThemes330,summarizePairs815}=new Function('require','module',code+
 '\nreturn {tagVector970,semanticSummary815,predictorData400,tasteProfile400,predictionSettings400,crossvalidate400,backtest400,prospective410,advanceLearning410,learningKey410,tag30,applyThemes330,summarizePairs815}')(n=>n==='obsidian'?obs:require(n),{exports:{}})
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,String(a)+' != '+b)
// Vetor TF-IDF de tags: normalizado em L2, filtra tags com suporte < 2 e propaga ancestrais suaves.
const df=new Map([['a',4],['b',10],['p',5],['rare',1]])
const reg={a:{name:'A',parents:{p:'Pai'}},b:{name:'B'},p:{name:'P'},rare:{name:'Rara'}}
const vec=new Map(tagVector970(['a','b','rare'],df,20,reg))
assert(vec.has('a')&&vec.has('b')&&vec.has('p')&&!vec.has('rare'))
assert(vec.get('a')>vec.get('b'),'Tag mais específica (menor DF) deve ter maior peso IDF')
assert(vec.get('p')<vec.get('a'),'Ancestral propagado deve ter peso menor que tag direta')
const norm=Math.hypot(...vec.values())
close(norm,1)
const day=n=>new Date(Date.UTC(2026,0,n)).toISOString().slice(0,10)
const row=(id,ids,rating,n,extra={})=>({id,f:{path:'Obras/'+id+'.md',basename:id},m:{type:'work',format:'Livro',title:id,semanticIds:[...ids],tags:[tag30('Drama')],...(rating?{status:'Concluído',finished:day(n),rating}:{status:'Pendente'}),...extra}})
const reg4=Object.fromEntries([...'abcd'].map(id=>[id,{name:'Tag '+id,definition:'Conceito de teste '+id}]))
const works=Array.from({length:64},(_,i)=>row('w'+i,i%2?['a','c']:['b','d'],i%2?5:1,i+1))
const opt={...predictionSettings400({semantic810:reg4}),today:day(100)}
const candidate=row('alvo',['a','c']),input=[...works,candidate]
;(async()=>{
 const taste=tasteProfile400(input,[],opt)
 const info=semanticSummary815(taste.models.me,opt,'me')
 assert(info.weight>0&&info.supportedTags===4&&info.engine==='unified')
 assert(taste.evaluate(candidate).semantic810.delta>0)
 assert.equal(semanticSummary815(taste.models.partner,opt,'partner').weight,0)
 // Validação cruzada pareada com e sem tags (sem vazamento).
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
 assert.equal(await crossvalidate400(input,[],opt,'me',()=>false),null)
 assert.equal((await backtest400(input,[],opt,'partner')).tags815,null)
 // Validação cronológica: série começa antes de nota intermediária e não pode vazar futuro.
 const group=row('arco',['a','c'],0,0,{type:'collection',collectionMode:'serial',semanticMode:'shared'})
 const volumes=[0,1].map(i=>row('vol'+i,[],4,i?30:14,{volume:i+1,collection:group.f.path}))
 const temporal=async rating=>{
  const all=applyThemes330(structuredClone([group,...works.slice(0,12),...volumes,row('meio',['b','d'],rating,20)]))
  const test=await backtest400(all.slice(1),[all[0]],opt)
  const target=test.items.find(x=>x.title.startsWith('vol'))
  assert(target);assert.equal(target.day,day(14))
  return target.lab.tags815
 }
 assert.deepEqual(await temporal(1),await temporal(5))
 // Prospectivo: grava e resolve pares com/sem tags.
 const now=Date.parse(day(100)+'T12:00:00Z')
 const ledger=advanceLearning410(predictorData400(input,[],opt),null,opt,now)
 const item=ledger.profiles.me.pending.find(r=>r.work===learningKey410('me','Obras/alvo.md'))
 assert(item&&item.tagPair815&&item.displayed>item.tagPair815.without)
 const rated=structuredClone(input)
 Object.assign(rated.at(-1).m,{rating:5,status:'Concluído',finished:day(101),affinityRatedAt312:now+3600000})
 const next=advanceLearning410(predictorData400(rated,[],opt),ledger,opt,now+7200000)
 const summary=prospective410(next,'me')
 assert.equal(summary.validated,1)
 assert(summary.tags815&&summary.tags815.gain>0)
 console.log('Afinidade 9.7 · Validação pareada de tags, ausência de vazamento e prospectivo OK.')
})().catch(e=>{console.error(e);process.exitCode=1})

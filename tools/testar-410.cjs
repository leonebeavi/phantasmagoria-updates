'use strict'
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.js','utf8'),ctx)
vm.runInContext(`(async()=>{
 const now=Date.parse('2027-01-01T12:00:00Z'),today='2027-01-01',options={today},day=86400000
 const work=(name,themes=['Terror'],rating=null,extra={})=>({f:{path:'PRIVATE/'+name+'.md',basename:name},m:{type:'work',title:name,creator:'PRIVATE_AUTHOR',format:'Livro',tags:themes.map(tag30),status:rating?states[1]:states[2],...(rating?{rating}:{}),...extra}})
 const group={f:{path:'PRIVATE/Serie',basename:'Serie'},m:{type:'collection',format:'Mangá',collectionMode:'serial',title:'Serie'}}
 const vol=(n,rating=null,extra={})=>work('v'+n,['Terror'],rating,{format:'Mangá',collection:group.f.path,volume:n,...extra})
 const history=Array.from({length:12},(_,i)=>work('h'+i,i%2?['Terror']:['Comédia'],i%2?5:2,{finished:'2026-12-01',creator:'Autor '+i}))
 const x=work('x'),y=work('y'),p=work('partner',['Terror'],null,{partner240:true}),a=vol(1),b=vol(2),future=work('future',[],null,{release:'2028-01-01'})
 const original=[...history,x,y,p,a,b,future]
 const data=works=>predictorData400(works,[group],options)
 const first=advanceLearning410(data(original),null,options,now)
 assert.equal(first.profiles.me.pending.length,4);assert.equal(first.profiles.partner.pending.length,1)
 assert.equal(first.profiles.me.total,0);assert.equal(first.profiles.me.seen.length,12)
 const json=JSON.stringify(first);assert(!json.includes('PRIVATE'));assert.equal(JSON.stringify(advanceLearning410(data(original),first,options,now+100)),json,'unchanged pending forecasts are not rewritten')
 const candidate=first.profiles.me.pending.find(r=>r.work===learningKey410('me',x.f.path));assert(candidate)
 const next=original.map(r=>r===x?work('x',['Terror'],5,{affinityRatedAt312:now+1000}):r===y?work('y',['Terror'],3,{finished:'2019-01-01'}):r===p?work('partner',['Terror'],4,{partner240:true,affinityRatedAt312:now+1000}):r===a?vol(1,4,{affinityRatedAt312:now+1000}):r===b?vol(2,5,{affinityRatedAt312:now+2000}):r)
 const second=advanceLearning410(data(next),first,options,now+3000)
 assert.equal(second.profiles.me.total,2,'one sequence + one standalone, not historical import or second volume');assert.equal(second.profiles.partner.total,1)
 const resolved=second.profiles.me.resolved.find(r=>r.work===candidate.work);assert.equal(resolved.actual,5);assert.equal(resolved.capturedAt,now);assert.equal(JSON.stringify(resolved.predictions),JSON.stringify(candidate.predictions))
 const edited=next.map(r=>r.f.path===x.f.path?work('x',['Terror'],2,{affinityRatedAt312:now+5000}):r)
 const third=advanceLearning410(data(edited),second,options,now+6000);assert.equal(third.profiles.me.total,2);assert.equal(third.profiles.me.resolved.find(r=>r.work===candidate.work).actual,5,'re-rating does not alter prospective score')
 const late=advanceLearning410(data(original),first,options,now+31*day);assert(late.profiles.me.pending.every(r=>r.capturedAt===now+31*day));assert.equal(late.profiles.me.total,0)
 const changed=advanceLearning410(data(original),first,{...options,preferred:['Terror']},now+1000);assert(changed.profiles.me.pending.find(r=>r.work===candidate.work).capturedAt===now+1000)
 const copy=JSON.parse(JSON.stringify(first)),newpath='PRIVATE/Renamed.md';assert(renameLearning410(copy,x.f.path,newpath));assert(copy.profiles.me.pending.some(r=>r.work===learningKey410('me',newpath)))
 const outcome=(i,winner)=>{const actual=i%2?5:2,other=i%2?3:4,forecast=(k)=>({score:k===winner?actual:other,rank:k===winner?actual:other});return {capturedAt:now+i,actual,predictions:Object.fromEntries(Object.keys(candidates410).map(k=>[k,forecast(k)]))}}
 const synthetic=Array.from({length:36},(_,i)=>outcome(i,'ridge')),state={active:'hybrid',total:35,checkpoint:0,resolved:synthetic.slice(0,35),changes:[]}
 calibration410(state,now);assert.equal(state.active,'hybrid');state.total=36;state.resolved=synthetic;calibration410(state,now);assert.equal(state.active,'ridge');assert.equal(state.changes.length,1);assert.equal(state.checkpoint,36)
 const contradiction={active:'hybrid',total:36,checkpoint:0,resolved:[...synthetic.slice(0,24),...Array.from({length:12},(_,i)=>outcome(i,'hybrid'))],changes:[]};calibration410(contradiction,now);assert.equal(contradiction.active,'hybrid','recent holdout rejects candidate')
 const skew={active:'hybrid',total:36,checkpoint:0,resolved:synthetic.map(r=>({...r,actual:5})),changes:[]};calibration410(skew,now);assert.equal(skew.checkpoint,0,'requires both classes')
 const structural=fit400(data(original).samples.me),desc=data(original).describe(x)
 assert.equal(predict410(structural,desc,{mode:'manual'}).score,predict400(structural,desc,{mode:'manual'}).score)
 const hybrid=predict410(structural,desc,options);assert(Number.isFinite(hybrid.rankScore));assert.equal(hybrid.engine,'hybrid');assert(hybrid.contributions.neighbors!==undefined)
 const calibrated=predict410(structural,desc,{learning410:{profiles:{me:{active:'ridge'}}}});assert.equal(calibrated.score,predict400(structural,desc).score);assert.equal(calibrated.rankScore,calibrated.score)
 assert.equal(predict410(fit400([]),desc).score,predict400(fit400([]),desc).score)
 const exported=prospective410(second,'me');assert.equal(exported.validated,2);assert.equal(exported.items.length,2);assert(!JSON.stringify(exported).includes(candidate.work));assert(!JSON.stringify(exported).includes('PRIVATE'));assert(!JSON.stringify(exported).includes(candidate.signature))
 const report=await crossvalidate400(original,[group],options);assert(report.new.auc!==null);assert(report.previous);assert(report.items.every(r=>Number.isFinite(r.rank)&&Number.isFinite(r.previous)))
 console.log('PASS 4.1: prospective capture, renewal, independent sequences, imports/re-ratings excluded, profile isolation, rename, privacy, calibration gate and fresh holdout, cold start, manual parity, ranking and retrospective comparison')
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1})

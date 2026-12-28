'use strict'
const assert=require('node:assert/strict')
const {makePlan,apply,verifySnapshot,parseLegacy,reconcileLegacy,cycle}=require('./curadoria-910.cjs')
const revision='1'.repeat(40),now='2026-12-28T11:00:00Z',next='2026-12-28T11:10:00Z'
const a={profile:'me',id:'wA',priority:1,identity:'a',defaults:[]}
const b={...a,id:'wB',priority:10,identity:'b'}
const c={...a,id:'wC',profile:'partner',identity:'c'}
const items=[a,b,c]
const url='https://panini.com.br/exemplo'
const src={url,signal:'normal',exact:true,official:true}
const base=({profile,id,identity},status='verified',checkedAt=now)=>({profile,id,identity,status,checkedAt})
const ok=i=>({...base(i),evidence:[src],verdict:'common'})
const empty=n=>({eligible:n,checked:0,complete:false,rows:[]})
const doc={schema:'phantasmagoria/rarity/1',profiles:{me:empty(2),partner:empty(1)},generatedAt:now,sourceRevision:revision}
const header={schema:'phantasmagoria-audit-checkpoint/1',type:'checkpoint',publishedRarityCommit:revision,eligible:{me:2,partner:1},verified:{me:0,partner:0},rare:{me:0,partner:0}}
const raw=items.map(({profile,id})=>({id,profile,status:'unverified',candidates:[{exact:true}]}))
const legacy=[header,...raw].map(x=>JSON.stringify(x)).join('\n')
const input={now,kind:'rarity',published:doc,revision,items,legacy}
const p=makePlan(input)
assert.deepEqual(p.ready,[b,a,c])
{
  const state=structuredClone(p.queue)
  state.excludedGames=[state.entries['me/wA'].fp]
  const game={...a,media:'Jogo'}, opts={...input,state,items:[game,b,c]}
  const filtered=makePlan(opts)
  assert.deepEqual(filtered.ready,[b,c])
  assert.equal(filtered.queue.profiles.me.eligible,1)
  assert.equal(filtered.queue.profiles.partner.eligible,1)
  assert.deepEqual(filtered.queue.excludedGames,state.excludedGames)
  assert.deepEqual(makePlan({...opts,state:filtered.queue}).ready,[b,c])
  assert.deepEqual(makePlan({...opts,items:[{...game,identity:'new'},b,c]}).ready.map(x=>x.id).sort(),['wA','wB','wC'])
  assert.deepEqual(makePlan({...opts,items:[{...game,media:'Livro'},b,c]}).ready.map(x=>x.id).sort(),['wA','wB','wC'])
}
assert.equal(p.queue.profiles.me.checked,0)
assert.throws(()=>parseLegacy(legacy,doc,[a,c],now))
assert.throws(()=>parseLegacy(legacy+'\n'+JSON.stringify(raw[0]),doc,items,now))
assert.throws(()=>apply(p,[ok(a),ok(a)]))
assert.throws(()=>apply(p,[{...ok(a),profile:'partner'}]))
assert.throws(()=>apply(p,[{...ok(a),identity:'wrong'}]))
assert.throws(()=>apply(p,[{...ok(a),checkedAt:next}]))
assert.throws(()=>apply(p,[{...ok(a),verdict:'rare'}]))
const fail=apply(p,[base(a,'blocked'),base(b,'inconclusive'),base(c,'notFound')])
assert.deepEqual(Object.keys(fail),['curation/queue-rarity.json'])
const q=fail['curation/queue-rarity.json']
assert.equal(q.profiles.me.blocked,1)
assert.equal(q.profiles.partner.notFound,1)
assert.equal(q.profiles.me.inconclusive,1)
assert.equal(makePlan({...input,state:q,now:next}).ready.length,0)
assert.equal(makePlan({...input,state:q,now:'2026-12-28T12:00:00Z'}).ready.length,3)
const rare={...ok(a),verdict:'rare',evidence:[{...src,signal:'outOfPrint'}],row:{id:a.id,sources:[url],reason:'outOfPrint',checkedAt:now}}
const initial=apply(p,[rare,ok(c)])
const published=initial['curation/rarity.json'], state=initial['curation/queue-rarity.json']
verifySnapshot(state,published)
assert.deepEqual(published.profiles.me.rows,[rare.row])
assert.equal(state.profiles.partner.complete,true)
assert.equal(state.profiles.me.checked,1)
const resume={...input,now:next,published,state}, r=makePlan(resume)
assert.deepEqual(r.ready,[b])
assert.throws(()=>apply(r,[ok(c)]))
assert.throws(()=>makePlan({...resume,published:doc}))
assert.throws(()=>verifySnapshot({...state,profiles:q.profiles},published))
assert.equal(apply(r,[ok(b)])['curation/rarity.json'].profiles.me.complete,true)
const changed=makePlan({...resume,items:[{...a,identity:'changed'},b]})
assert.equal(changed.queue.profiles.partner.eligible,0)
assert.equal(changed.ready.length,2)
const changedState=apply(changed,[base(b,'blocked',next)])['curation/queue-rarity.json']
const reloaded=makePlan({...resume,items:[{...a,identity:'changed'},b],state:changedState})
assert.equal(apply(reloaded,[ok({...a,identity:'changed'})])['curation/rarity.json'].profiles.me.rows.length,0)
assert.equal(makePlan({...resume,now:'2026-12-31T23:00:00Z'}).ready.length,1)
const jan='2027-01-01T03:10:00Z',janP=makePlan({...resume,now:jan})
assert.equal(janP.ready.length,3)
assert.equal(apply(janP,[{...ok(c),checkedAt:jan}])['curation/rarity.json'].profiles.me.rows[0].checkedAt,now)
assert.equal(apply(janP,[{...ok(a),checkedAt:jan}])['curation/rarity.json'].profiles.me.rows.length,0)
const feb='2027-02-28T11:00:00Z'
assert.equal(apply(makePlan({...resume,now:feb}),[{...ok(b),checkedAt:feb}])['curation/rarity.json'].profiles.me.rows.length,0)
// Uma rodada antiga confirma B enquanto a nova confirma A e C.
const extra={...raw[1],status:'notRare',verified:{status:'notRare',checkedAt:now,sources:[url]}}
const moved=[{...header,verified:{me:1,partner:0},publishedRarityCommit:'2'.repeat(40)},raw[0],extra,raw[2]].map(x=>JSON.stringify(x)).join('\n')
const prior=structuredClone(doc);prior.profiles.me.checked=1
const merged=reconcileLegacy(r,moved,prior,items,next)
const mergedState=merged['curation/queue-rarity.json'],result=merged['curation/rarity.json']
assert.equal(mergedState.profiles.me.checked,2)
assert.equal(mergedState.profiles.partner.checked,1)
assert.equal(result.profiles.me.rows.length,1)
verifySnapshot(mergedState,result)
assert.deepEqual(makePlan({...resume,state:mergedState,published:result}).ready,[])
const obs={schema:'phantasmagoria/curation-observations/1',rows:[],coverage:{me:{},partner:{}},notified:[],defaultChecks:{me:{},partner:{}}}
const di={...input,kind:'daily',published:{...doc,schema:'phantasmagoria/curation/1'},obs}
const daily=i=>({...base(i),defaultChecks:[],evidence:[src],observations:[{url,store:'Panini',available:true,price:1299,condition:'new',checkedAt:now}]})
const dx=apply(makePlan(di),[daily(a),base(b,'blocked'),base(c,'inconclusive')])
const ds=dx['curation/queue-daily.json'],dd=dx['curation/daily.json'],o=dx['curation/observations.json']
verifySnapshot(ds,dd,o)
assert.equal(dd.profiles.me.checked,1)
assert.equal(dd.profiles.partner.checked,0)
assert.equal(o.rows.length,1)
assert.deepEqual(o.attempts.profiles.me.verified,[a.id])
assert.deepEqual(o.attempts.profiles.me.blocked,[b.id])
assert.deepEqual(o.attempts.profiles.partner.attempted,[c.id])
const di2={...di,state:ds,published:dd,obs:o}
assert.equal(makePlan({...di2,now:'2026-12-29T02:59:59Z'}).queue.profiles.me.checked,1)
assert.equal(makePlan({...di2,now:'2026-12-29T03:00:00Z'}).queue.profiles.me.checked,0)
assert.equal(cycle('daily','2026-12-29T02:59:59Z'),'2026-12-28')
assert.equal(makePlan({...di2,items:[{...a,defaults:[url]},b,c]}).queue.profiles.me.checked,0)
assert.throws(()=>apply(makePlan(di),[{...daily(a),untrusted:'no'}]))
assert.equal(apply(makePlan(di),[base(a,'blocked')])['curation/daily.json'],undefined)
assert.equal(makePlan({...di,published:dd,obs:o}).queue.profiles.me.checked,1)
console.log('OK · retomada, falhas, publicação, migração concorrente, elegibilidade, edição, viradas de ciclo e integridade')
const {inspect}=require('./rodada-910.cjs')
const inputs={'curation/queue-rarity.json':state,'curation/queue-daily.json':ds,
  'curation/rarity.json':published,'curation/daily.json':dd,'curation/observations.json':o}
const files=name=>inputs[name]
assert.equal(inspect(files,next)[0].kind,'daily')
assert.equal(inspect(files,'2026-12-29T09:00:00Z').find(j=>j.kind==='daily').action,'aguardar-ciclo')
assert.equal(inspect(files,'2026-12-29T11:00:00Z').find(j=>j.kind==='daily').action,'pesquisar')
assert.equal(inspect(files,'2027-01-01T06:59:59Z').find(j=>j.kind==='rarity').action,'aguardar-ciclo')
assert.equal(inspect(files,'2027-01-01T07:00:00Z').find(j=>j.kind==='rarity').action,'pesquisar')
inputs['curation/queue-rarity.json']={...state,managed:undefined}
assert.deepEqual(inspect(files,next),[{action:'aguardar-legado'}])
assert.equal(inspect(files,'2026-12-28T12:31:00Z')[0].action,'pesquisar')
inputs['curation/rarity.json']=doc
assert.equal(inspect(files,'2026-12-28T12:31:00Z')[0].action,'reconciliar')
console.log('OK · espera, reconciliação e prioridade dos ciclos automáticos em São Paulo')
const onlyC=makePlan({...resume,items:[c]})
const refreshed=apply(onlyC,[],true)
assert.equal(refreshed['curation/rarity.json'].profiles.me.eligible,0)
assert.equal(refreshed['curation/rarity.json'].generatedAt,now)
assert.throws(()=>apply(r,[],true))

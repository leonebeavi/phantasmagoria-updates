#!/usr/bin/env node
'use strict'
// Sem rede. Entrada: cópia seletiva de uma revisão. Saída: somente deltas de curadoria.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto')
const assert=require('node:assert/strict')
const {closed,steamDeal,allowed915}=require('./evidencias-910.cjs')
const resolved=e=>e.status==='verified'||closed(e)
const profiles=['me','partner'], hour=3600000, day=24*hour
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
const key=x=>x.profile+'/'+x.id
const mapProfiles=fn=>Object.fromEntries(profiles.map(p=>[p,fn(p)]))
const isoTime=x=>typeof x==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x) && Number.isFinite(Date.parse(x))
const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'})
const dateSP=time=>local.format(new Date(time))
const cycle=(kind,time)=>dateSP(time).slice(0,kind==='daily'?10:7)
const {currentRare,orderSeries}=require('./fila-910.cjs')
const queuePath=kind=>'curation/queue-'+kind+'.json'
const fileName=kind=>'curation/'+kind+'.json'
const schema='phantasmagoria/queue/1'
const validId=s=>typeof s==='string' && /^[a-zA-Z0-9_-]{1,100}$/.test(s) && !(s in Object.prototype)
const codeRev=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s)
function parseLegacy(text,rarity,items,now) {
  // Nunca importar buscas, candidatos, diagnósticos ou mensagens como evidência.
  const [meta,...rows]=text.trim().split(/\r?\n/).map(x=>JSON.parse(x))
  assert(meta.type==='checkpoint'&&meta.schema==='phantasmagoria-audit-checkpoint/1'&&codeRev(meta.publishedRarityCommit),'Checkpoint inválido')
  const seen=new Set(), records={}
  for(const x of rows){
    const k=key(x)
    assert(profiles.includes(x.profile)&&validId(x.id)&&!seen.has(k),'Perfil/ID duplicado ou inválido')
    seen.add(k)
    if(x.status==='unverified'){
      if(meta.attempted===rows.length) records[k]={legacyAttempted:true}
      continue
    }
    const v=x.verified
    assert(['rare','notRare'].includes(x.status)&&v?.status===x.status&&isoTime(v.checkedAt)&&Date.parse(v.checkedAt)<=Date.parse(now)&&v.sources?.length>0,'Verificação incompleta')
    const row=rarity.profiles[x.profile].rows.find(r=>r.id===x.id)
    if(x.status==='rare')assert(row&&row.reason===v.reason&&row.checkedAt===v.checkedAt,'Raridade divergiu do checkpoint')
    else assert(!row,'Revisar divergência de classificação')
    records[k]={status:'verified',at:v.checkedAt,result:x.status==='rare'?'rare':'common'}
  }
  for(const p of profiles){
    const n=rows.filter(r=>r.profile===p).length, verified=rows.filter(r=>r.profile===p&&r.status!=='unverified').length
    assert(n===meta.eligible[p]&&n===rarity.profiles[p].eligible&&verified===meta.verified[p]&&verified===rarity.profiles[p].checked,'Aguardar a publicação e o checkpoint concordarem')
    assert(rarity.profiles[p].rows.length===meta.rare[p]&&meta.rare[p]===rows.filter(r=>r.profile===p&&r.status==='rare').length,'Total de raros divergente')
  }
  assert(items.length===seen.size&&items.every(i=>seen.has(key(i))),'Migrar sobre a revisão do checkpoint, antes de reconciliar o catálogo')
  return {records,commit:meta.publishedRarityCommit}
}
function legacyDaily(daily,obs,now){
  const records={}
  for(const p of profiles){
    const ids=new Set([...(obs.attempts?.profiles?.[p]?.verified||[]),...Object.keys(obs.coverage[p]),...daily.profiles[p].rows.map(r=>r.id)])
    for(const id of ids){
      assert(validId(id))
      const times=[...(obs.defaultChecks?.[p]?.[id]||[]),...obs.rows.filter(r=>r.profile===p&&r.id===id),...(daily.profiles[p].rows.find(r=>r.id===id)?.offers||[])].map(r=>r.checkedAt)
        .filter(t=>isoTime(t)&&Date.parse(t)<=Date.parse(now)&&(t.slice(0,10)===obs.coverage[p][id]||dateSP(t)===obs.attempts?.day&&obs.attempts.profiles[p].verified.includes(id)))
      if(times.length) records[p+'/'+id]={status:'verified',at:times.sort((a,b)=>Date.parse(b)-Date.parse(a))[0],result:'checked'}
    }
    assert(Object.entries(records).filter(([k,r])=>k.startsWith(p+'/')&&dateSP(r.at)===dateSP(daily.generatedAt)).length===daily.profiles[p].checked,'Cobertura diária legada ambígua')
  }
  return records
}
// O término vem da mesma decisão validada que gravou a oferta e a fila.
// Não basta encontrar uma data em uma publicação solta ou em outra edição.
function activeDeal(row,time,item){
  const a=row?.offers?.[0], end=a?.validUntil
  return !!end&&isoTime(end)&&new Date(end).toISOString()===end&&Date.parse(end)>time&&
    isoTime(a.checkedAt)&&Date.parse(a.checkedAt)<=time&&row.reason==='deal'&&
    row.offers.length===1&&steamDeal(a,item)
}
function liveSteam(row,e,time,item){
  return e?.status==='verified'&&activeDeal(row,time,item)&&e.validUntil===row.offers[0].validUntil&&
    isoTime(e.at)&&Date.parse(row.offers[0].checkedAt)<=Date.parse(e.at)&&Date.parse(e.at)<=time
}
function dailyFingerprint(item){
  return digest([item.identity,...[...item.defaults].sort()])
}
function report(entries){
  return mapProfiles(p=>{
    const list=Object.entries(entries).filter(([k])=>k.startsWith(p+'/')).map(([,x])=>x)
    const count=status=>list.filter(x=>x.status===status).length
    const verified=count('verified'), finished=list.filter(closed).length
    const retainedSteam=list.filter(e=>e.result==='steam').length
    const checked=verified+finished, eligible=list.length
    return {eligible,checked,...(retainedSteam?{retainedSteam}:{}),...(finished?{verified,closed:finished}:{}),remaining:eligible-checked,complete:checked===eligible,pending:count('pending'),blocked:count('blocked'),notFound:count('notFound'),inconclusive:count('inconclusive')}
  })
}
function makePlan({kind,items,revision,now,published,obs,state,legacy}){
  assert(['daily','rarity'].includes(kind)&&isoTime(now)&&codeRev(revision))
  const time=Date.parse(now),period=cycle(kind,now),entries={},lookup=new Map(),previous={}
  const fingerprint=kind==='daily'?dailyFingerprint:item=>digest([item.identity])
  assert(published.schema===(kind==='daily'?'phantasmagoria/curation/1':'phantasmagoria/rarity/1'))
  for(const p of profiles){
    const x=published.profiles[p]
    assert(Array.isArray(x.rows))
    previous[p]=new Map(x.rows.map(r=>[r.id,r]))
    assert(previous[p].size===x.rows.length&&x.checked<=x.eligible&&x.complete===(x.checked===x.eligible))
  }
  const outputHash=digest(kind==='daily'?[published,obs]:published)
  let imported, migration
  if(state){
    assert(state.kind===kind&&state.schema===schema&&state.outputHash===outputHash,'Publicação externa detectada. Reconciliar antes de gravar.')
    assert(isoTime(state.updatedAt)&&Date.parse(state.updatedAt)<=time&&state.cycle<=period,'Estado mais novo que a execução')
    migration=state.migration
  } else if(kind==='rarity'){
    const seed=parseLegacy(legacy,published,items,now)
    migration=seed.commit; imported=seed.records
  } else imported=legacyDaily(published,obs,now)
  // Exceções explícitas por edição de jogo. Não deduza emulação por ano ou marca.
  const skipped=state?.excludedGames??[]
  assert(Array.isArray(skipped)&&skipped.every(v=>/^[a-f0-9]{64}$/.test(v)),'Exceções inválidas')
  const gameExceptions=new Set(skipped), excludedGames=[]
  const open=[], carry=[],validIds=new Set()
  for(const item of items){
    const k=key(item), fp=fingerprint(item)
    assert(profiles.includes(item.profile)&&validId(item.id)&&!lookup.has(k)&&item.identity,'Identidade inválida')
    if(item.media==='Jogo'&&gameExceptions.has(fp)){
      excludedGames.push(fp)
      continue
    }
    lookup.set(k,item)
    let prev=state?.entries[k]||imported?.[k]
    if(prev?.fp&&prev.fp!==fp)prev=undefined
    if(prev?.at)assert(isoTime(prev.at)&&Date.parse(prev.at)<=time)
    const suppress=!!state&&(!prev||prev.suppress===true)
    if(!suppress)validIds.add(k)
    const prior=previous[item.profile].get(item.id)
    const timed=kind==='daily'&&prev?.validUntil!==undefined
    const held=timed&&!suppress&&liveSteam(prior,prev,time,item)
    const fresh=timed?held:prev?.at&&cycle(kind,prev.at)===period
    const last=prev?.status==='verified'?prev.at:prev?.last
    const e=entries[k]=fresh?{...prev,fp}:{fp,status:'pending',...(last?{last}:{}),...(prev?.at?{previousAttempt:prev.at}:prev?.previousAttempt?{previousAttempt:prev.previousAttempt}:{})}
    if(held&&cycle(kind,prev.at)!==period)e.result='steam'
    if(prev?.legacyAttempted)e.legacyAttempted=true
    if(suppress)e.suppress=true
    if(resolved(e))continue
    // A publicação parcial já retirou as linhas antigas. A fila preserva a
    // prioridade desses destaques até haver uma decisão para cada um.
    if(kind==='daily'&&validIds.has(k)&&(prior||prev?.recheck))e.recheck=true
    if(e.retryAt&&Date.parse(e.retryAt)>time)continue
    const monthly=kind==='rarity'&&validIds.has(k)&&currentRare(prior,time)
    const q={item,e,urgent:!!e.recheck||monthly,stamp:monthly?Date.parse(prior.checkedAt):Infinity}
    if(e.status==='pending')open.push(q)
    else carry.push(q)
  }
  // A primeira passagem sempre precede novas tentativas. Antiguidade evita inanição entre ciclos.
  open.sort((a,b)=>Number(b.urgent)-Number(a.urgent)||Number(!!a.e.last)-Number(!!b.e.last)||
    (a.e.last||'').localeCompare(b.e.last||'')||(a.e.previousAttempt||'').localeCompare(b.e.previousAttempt||'')||b.item.priority-a.item.priority||key(a.item).localeCompare(key(b.item)))
  carry.sort((a,b)=>Date.parse(a.e.at)-Date.parse(b.e.at)||b.item.priority-a.item.priority)
  // Conservar a primeira passagem à frente das retentativas, inclusive nas séries.
  orderSeries(open,x=>x.item)
  orderSeries(carry,x=>x.item)
  if(kind==='rarity'){
    // Na mensal o volume seguinte nunca passa à frente de um selo prestes
    // a vencer. Sem veredito anterior ou sem histórico também têm prioridade.
    const rank=q=>q.urgent?0:!q.e.last||q.e.previousAttempt!==q.e.last?1:2
    open.sort((a,b)=>rank(a)-rank(b)||(a.urgent&&b.urgent?a.stamp-b.stamp:0))
  }
  const queue={schema,kind,cycle:period,sourceRevision:revision,updatedAt:now,outputHash,...(migration?{migration}:{}),...(state?.managed?{managed:true}:{}),profiles:report(entries),entries}
  if(excludedGames.length)queue.excludedGames=excludedGames.sort()
  return {queue,lookup,validIds,published,obs,ready:[...open,...carry].map(x=>x.item)}
}
function attempts(entries,period){
  return {day:period,profiles:mapProfiles(p=>{
    const out={attempted:[],verified:[],blocked:[],notFound:[]}
    for(const [k,e] of Object.entries(entries))if(k.startsWith(p+'/')&&e.status!=='pending'&&e.result!=='steam'){
      const id=k.split('/')[1];out.attempted.push(id)
      if(e.status!=='inconclusive')out[e.status].push(id)
    }
    return out
  })}
}
function trimObs(obs,time){
  const seen=new Map(), byDate=(a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt)
  obs.rows=obs.rows.filter(x=>time-Date.parse(x.checkedAt)<=90*day).sort(byDate).filter(x=>{
    const k=key(x)+'/'+x.store
    seen.set(k,(seen.get(k)||0)+1)
    return seen.get(k)<=20
  })
  const limit=5000000
  if(Buffer.byteLength(JSON.stringify(obs))>=limit){
    const seen=new Set()
    obs.rows=obs.rows.filter(x=>{
      const k=digest([key(x),x.store,x.url,x.condition,x.available,x.price,x.shipping])
      if(seen.has(k))return false
      seen.add(k);return true
    })
  }
}
function apply(plan,decisions,refresh=false){
  const {validate}=require('./evidencias-910.cjs')
  const {lookup,validIds,published}=plan, queue=structuredClone(plan.queue)
  const {kind,cycle:period,entries,updatedAt:now,sourceRevision}=queue
  const time=Date.parse(now),daily=kind==='daily'
  const obs=daily?structuredClone(plan.obs):null
  const rows=mapProfiles(p=>new Map())
  const batch=new Set()
  let completed=0
  assert(Array.isArray(decisions))
  // Amostra sem desconto somente em reavaliação completa, comparando itens novos por perfil e categoria.
  const min=new Map()
  if(daily&&decisions.length===lookup.size){
    for(const d of decisions){
      const media=lookup.get(key(d))?.media
      if(d.status!=='verified'||!['LEGO','Figures'].includes(media))continue
      const group=d.profile+'/'+media
      for(const o of d.observations||[])if(o.available&&o.condition==='new')min.set(group,Math.min(min.get(group)??Infinity,o.price))
    }
  }
  for(const p of profiles){
    for(const row of published.profiles[p].rows){
      const k=p+'/'+row.id
      if(!validIds.has(k))continue
      if(daily){
        if(entries[k].status!=='verified')continue
        const item=lookup.get(k)
        const offers=row.offers.filter(o=>o.validUntil!==undefined
          ? liveSteam(row,entries[k],time,item)
          : (!item.media||require('./evidencias-910.cjs').allowed915(item,o.url))&&dateSP(o.checkedAt)===period&&time-Date.parse(o.checkedAt)<day)
        if(offers.length)rows[p].set(row.id,{...row,offers})
      }else if(currentRare(row,time))rows[p].set(row.id,row)
    }
    if(daily){
      obs.defaultChecks??={}
      obs.defaultChecks[p]=Object.fromEntries(Object.entries(obs.defaultChecks[p]||{}).filter(([id,v])=>validIds.has(p+'/'+id)&&entries[p+'/'+id].status==='verified'&&v.every(x=>dateSP(x.checkedAt)===period)))
      obs.coverage[p]=Object.fromEntries(Object.entries(obs.coverage[p]).filter(([id])=>validIds.has(p+'/'+id)))
    }
  }
  for(const d of decisions){
    const k=key(d),item=lookup.get(k),e=entries[k]
    assert(item&&!batch.has(k),'Decisão duplicada ou ID fora da fila')
    batch.add(k)
    const correction=daily&&e.validUntil&&d.status==='verified'
    assert((!resolved(e)||correction)&&(!e.at||Date.parse(e.at)<Date.parse(d.checkedAt)),'Já concluído ou decisão anterior ao estado salvo')
    const history=obs?.rows.filter(r=>key(r)===k&&validIds.has(k)&&time-Date.parse(r.checkedAt)<=90*day)||[]
    const decision=validate({...item,history,monthlyRare:plan.monthlyRare?.has(k),collectionMinimum:min.get(item.profile+'/'+item.media)},d,kind,now)
    if(correction){
      const old=rows[d.profile].get(d.id)?.offers[0], offer=decision.row?.offers[0]
      assert(old&&decision.observations.some(o=>o.url===old.url&&Date.parse(o.checkedAt)>Date.parse(e.at))&&
        (!offer||offer.url!==old.url||offer.price!==old.price||offer.validUntil!==old.validUntil),
        'Já concluído. Falta evidência nova de alteração na promoção')
    }
    assert(cycle(kind,d.checkedAt)===period,'Mudança de ciclo durante o lote')
    const n=(e.attempts||0)+1
    if(closed(d)){
      // Manter histórico, horários de ofertas e raridades vigentes. Não fabricar observações.
      entries[k]={fp:e.fp,status:'notFound',closed:true,outcome:d.outcome,at:d.checkedAt,attempts:n,...(e.last?{last:e.last}:{})}
      if(daily)rows[d.profile].delete(d.id)
      completed++
      continue
    }
    if(d.status!=='verified'){
      entries[k]={fp:e.fp,...(e.suppress?{suppress:true}:{}),...(e.recheck?{recheck:true}:{}),status:d.status,at:d.checkedAt,attempts:n,retryAt:new Date(Date.parse(d.checkedAt)+hour*Math.min(2**(n-1),daily?6:24)).toISOString(),...(e.last?{last:e.last}:{})}
      continue
    }
    completed++
    entries[k]={fp:e.fp,status:'verified',at:d.checkedAt,attempts:n,result:daily?'checked':d.verdict}
    if(daily&&!validIds.has(k))obs.rows=obs.rows.filter(r=>key(r)!==k)
    if(!daily)entries[k].sources=d.evidence.map(({url,signal})=>({url,signal}))
    rows[d.profile].delete(d.id)
    if(decision.row)rows[d.profile].set(d.id,structuredClone(decision.row))
    const deadline=daily&&decision.row?.offers[0]?.validUntil
    if(deadline)entries[k].validUntil=deadline
    if(daily){
      obs.coverage[d.profile][d.id]=d.checkedAt.slice(0,10)
      obs.defaultChecks[d.profile][d.id]=d.defaultChecks
      for(const data of d.observations)obs.rows.push({...data,profile:d.profile,id:d.id})
    }
  }
  const files={}
  if(batch.size)queue.managed=true
  queue.profiles=report(entries)
  let output=published
  if(refresh){
    assert(!batch.size&&profiles.every(p=>queue.profiles[p].complete),'Não fechar uma fila incompleta')
    const renewal=daily&&cycle('daily',published.generatedAt)!==period&&profiles.some(p=>queue.profiles[p].retainedSteam)
    const expired=!daily&&profiles.some(p=>rows[p].size!==published.profiles[p].rows.length)
    assert(renewal||expired||profiles.some(p=>published.profiles[p].eligible!==queue.profiles[p].eligible),'Nenhuma mudança de elegibilidade')
  }
  if(completed||refresh){
    output={schema:published.schema,generatedAt:completed||(daily&&refresh&&profiles.some(p=>queue.profiles[p].retainedSteam))?now:published.generatedAt,sourceRevision,profiles:mapProfiles(p=>{
      const {eligible,checked,complete}=queue.profiles[p]
      const list=Array.from(rows[p].values())
      if(daily)require('./fila-910.cjs').orderSeries(list,row=>lookup.get(p+'/'+row.id))
      assert(list.length<=(daily?checked:eligible))
      if(!daily)for(const [k,e] of Object.entries(entries)){
        if(!k.startsWith(p+'/')||e.status!=='verified')continue
        assert((e.result==='rare')===rows[p].has(k.split('/')[1]),'Raridade incompatível com a fila')
      }
      return {eligible,checked,complete,rows:list}
    })}
    files[fileName(kind)]=output
  }
  if(daily&&(batch.size||refresh)){
    obs.attempts=attempts(entries,period)
    trimObs(obs,time)
    files['curation/observations.json']=obs
  }
  if(daily&&obs.heldOffers){
    const kept=carryHeldOffers(obs.heldOffers,plan,output,entries,time)
    if(JSON.stringify(plan.obs.heldOffers)!==JSON.stringify(kept)){
      const save=files['curation/observations.json']??={...plan.obs}
      if(kept)save.heldOffers=kept
      else delete save.heldOffers
    }
  }
  queue.outputHash=digest(daily?[output,files['curation/observations.json']||plan.obs]:output)
  files[queuePath(kind)]=queue
  for(const v of Object.values(files))assert(Buffer.byteLength(JSON.stringify(v))<5000000,'Arquivo excederia 5 MB')
  return files
}
function reconcileLegacy(plan,text,prior,baseItems,now){
  // União por ID e confirmação individual, inclusive se uma execução 9.0.5 terminar depois da migração.
  const seed=parseLegacy(text,prior,baseItems,now)
  const {queue,published,lookup}=plan
  assert(queue.kind==='rarity'&&cycle('rarity',now)===queue.cycle)
  const output=structuredClone(published), next=structuredClone(queue)
  const rows=mapProfiles(p=>new Map(output.profiles[p].rows.map(r=>[r.id,r])))
  let merged=0
  for(const item of baseItems){
    const k=key(item),old=seed.records[k],e=next.entries[k]
    if(!e||!old?.at||cycle('rarity',old.at)!==queue.cycle||item.identity!==lookup.get(k).identity)continue
    if(resolved(e)&&Date.parse(e.at)>=Date.parse(old.at)){
      if(Date.parse(e.at)===Date.parse(old.at))assert(e.result===old.result,'Conflito de evidências simultâneas')
      continue
    }
    next.entries[k]={fp:e.fp,...old};merged++
    rows[item.profile].delete(item.id)
    if(old.result==='rare')rows[item.profile].set(item.id,prior.profiles[item.profile].rows.find(x=>x.id===item.id))
  }
  next.profiles=report(next.entries);next.migration=seed.commit
  if(merged){
    output.generatedAt=now;output.sourceRevision=queue.sourceRevision
    output.profiles=mapProfiles(p=>{
      const {eligible,checked,complete}=next.profiles[p]
      return {eligible,checked,complete,rows:[...rows[p].values()].filter(r=>plan.validIds.has(p+'/'+r.id)&&currentRare(r,now))}
    })
  }
  next.outputHash=digest(output)
  return {[queuePath('rarity')]:next,...(merged?{[fileName('rarity')]:output}:{})}
}
const HELD_TTL_MS=96*hour
const heldTime=s=>isoTime(s)&&new Date(s).toISOString().replace('.000Z','Z')===s.replace('.000Z','Z')
const heldPending=e=>e&&!e.suppress&&['pending','blocked','inconclusive'].includes(e.status)
function heldOffer(o,at,item){
  const age=at-Date.parse(o.checkedAt)
  return heldTime(o.checkedAt)&&age>=0&&age<HELD_TTL_MS&&!Object.hasOwn(o,'validUntil')&&
    typeof o.store==='string'&&o.store.trim()&&!/steam/i.test(o.store)&&typeof o.url==='string'&&
    allowed915({},o.url)&&(!item||allowed915(item,o.url))&&
    Number.isSafeInteger(o.price)&&o.price>=0&&o.price<=100000000&&['new','used'].includes(o.condition)
}
// A CLI não cria destaques antigos. Só mantém os ainda elegíveis do mesmo lote.
function carryHeldOffers(held,plan,output,entries,time){
  if(held.generatedAt!==plan.published.generatedAt||held.sourceRevision!==plan.published.sourceRevision)return
  held.generatedAt=output.generatedAt
  held.sourceRevision=output.sourceRevision
  for(const p of profiles){
    const current=new Set(output.profiles[p].rows.map(r=>r.id))
    held.profiles[p]=held.profiles[p].flatMap(row=>{
      const k=p+'/'+row.id
      if(!plan.validIds.has(k)||!heldPending(entries[k])||current.has(row.id))return []
      const offers=row.offers.filter(o=>heldOffer(o,time,plan.lookup.get(k)))
      return offers.length?[{...row,offers}]:[]
    })
  }
  return held
}
// Um destaque anterior não confirma estoque nem avança a fila deste ciclo.
function verifyHeldOffers(queue,published,held){
  const only=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
  assert(only(held,['schema','generatedAt','sourceRevision','profiles'])&&held.schema==='phantasmagoria/held-offers/1')
  assert(heldTime(held.generatedAt)&&held.generatedAt===published.generatedAt&&
    codeRev(held.sourceRevision)&&held.sourceRevision===published.sourceRevision,'Destaques de outra publicação')
  assert(only(held.profiles,profiles))
  const at=Date.parse(held.generatedAt)
  for(const p of profiles){
    const rows=held.profiles[p]
    assert(Array.isArray(rows))
    const seen=new Set(published.profiles[p].rows.map(r=>r.id))
    for(const row of rows){
      assert(only(row,['id','reason','opportunity','exceptional','offers'])&&validId(row.id)&&!seen.has(row.id),'Destaque repetido ou inválido')
      seen.add(row.id)
      const e=queue.entries[p+'/'+row.id]
      assert(heldPending(e),'Destaque sem pendência compatível')
      assert(Array.isArray(row.offers)&&row.offers.length>0&&row.offers.length<=8)
      const urls=new Set()
      for(const o of row.offers){
        assert(only(o,['store','url','price','referencePrice','referenceKind','condition','shipping','checkedAt']))
        assert(heldOffer(o,at)&&!urls.has(o.url),'Fonte ou data de destaque inválida')
        urls.add(o.url)
      }
    }
  }
}

function verifySnapshot(queue,published,obs){
  assert(queue.schema===schema&&queue.outputHash===digest(queue.kind==='daily'?[published,obs]:published),'Fila e publicação de revisões distintas')
  if(queue.kind==='daily'&&obs&&Object.hasOwn(obs,'heldOffers'))verifyHeldOffers(queue,published,obs.heldOffers)
  assert.deepEqual(report(queue.entries),queue.profiles)
  for(const [k,e] of Object.entries(queue.entries)){
    const [p,id,...rest]=k.split('/')
    assert(profiles.includes(p)&&validId(id)&&!rest.length&&/^[a-f0-9]{64}$/.test(e.fp))
    assert(['pending','verified','inconclusive','notFound','blocked'].includes(e.status))
    if(Object.hasOwn(e,'closed')||Object.hasOwn(e,'outcome')){
      assert(closed(e)&&!['retryAt','result','sources'].some(field=>Object.hasOwn(e,field)),'Conclusão inválida')
      if(queue.kind==='daily')assert(!published.profiles[p].rows.some(r=>r.id===id),'Oferta sem verificação')
    }
    if(resolved(e)){
      assert(isoTime(e.at)&&Date.parse(e.at)<=Date.parse(queue.updatedAt))
      const carried=e.result==='steam'
      if(carried||Object.hasOwn(e,'validUntil')){
        const row=published.profiles[p].rows.find(r=>r.id===id)
        assert(queue.kind==='daily'&&liveSteam(row,e,Date.parse(queue.updatedAt)),'Prazo Steam sem oferta confirmada')
      }
      const period=cycle(queue.kind,e.at)
      assert(carried?period<queue.cycle:period===queue.cycle)
      if(queue.kind==='rarity'&&e.status==='verified'){
        const row=published.profiles[p].rows.find(r=>r.id===id)
        assert(['common','rare'].includes(e.result)&&(e.result==='rare'?row?.checkedAt===e.at:!row))
      }
    }
  }
}
async function loadPlan(dir,kind,revision,now,seedPath,matching,absorb=false){
  const read=file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))
  const rarity=read(fileName('rarity'))
  const items=await require('./fila-910.cjs').buildQueue(read,{rarity,now,daily:kind==='daily',excludeUnreleased:kind==='rarity'})
  const published=kind==='daily'?read(fileName(kind)):matching?JSON.parse(fs.readFileSync(matching,'utf8')):rarity
  const obs=kind==='daily'?read('curation/observations.json'):undefined
  const state=fs.existsSync(path.join(dir,queuePath(kind)))?read(queuePath(kind)):undefined
  if(state&&!absorb)verifySnapshot(state,published,obs)
  const legacy=seedPath?fs.readFileSync(seedPath,'utf8'):undefined
  const plan=makePlan({kind,items,revision,now,published,obs,state:absorb?undefined:state,legacy})
  if(kind==='daily'){
    const t=Date.parse(now)
    plan.monthlyRare=new Set()
    for(const p of profiles)for(const row of rarity.profiles[p].rows){
      if(currentRare(row,t))plan.monthlyRare.add(p+'/'+row.id)
    }
  }
  if(absorb){
    assert(state&&state.kind===kind&&state.schema===schema&&!state.managed,'Utilizar união por ID para a fila já processada pela 9.1')
    assert.deepEqual(report(state.entries),state.profiles)
    for(const [k,original] of Object.entries(state.entries)){
      const e=plan.queue.entries[k]
      assert(e&&e.fp===original.fp,'Reconciliar sobre o catálogo da pesquisa original')
      if(original.status!=='verified')continue
      const at=e.at||e.last
      assert(at&&Date.parse(at)>=Date.parse(original.at),'Checkpoint não contém todo o progresso anterior')
      if(e.at===original.at)assert(e.result===original.result,'Classificação anterior divergente')
    }
  }
  return plan
}
async function main(args){
  const [op,kind,dir,revision,...params]=args
  const opt=name=>{const i=params.indexOf('--'+name);return i<0?undefined:params[i+1]}
  assert(['plan','apply','seed','merge','absorb','refresh'].includes(op)&&['daily','rarity'].includes(kind)&&codeRev(revision),'Veja tools/RETOMADA-910.md')
  const now=new Date().toISOString()
  const matching=opt('matching')
  assert(!matching||op==='merge'&&kind==='rarity')
  const plan=await loadPlan(dir,kind,revision,now,opt('legacy'),matching,op==='absorb')
  const {ready,queue}=plan
  let files={}
  if(op==='plan'){
    const n=Number(opt('limit')||25);assert(Number.isSafeInteger(n)&&n>0&&n<=150)
    const batch=ready.slice(0,n).map(item=>{
      const e=queue.entries[key(item)]
      return {...item,previous:e.status,attempts:e.attempts||0,...(e.legacyAttempted?{legacyAttempted:true}:{}),...(plan.obs?{history:plan.obs.rows.filter(r=>key(r)===key(item)&&plan.validIds.has(key(item))).slice(0,20)}:{})}
    })
    fs.writeFileSync(opt('batch'),JSON.stringify(batch),{mode:0o600})
  }else{
    if(op==='seed')assert(!fs.existsSync(path.join(dir,queuePath(kind))),'Fila já inicializada')
    if(op==='merge'){
      const base=opt('prior'),text=fs.readFileSync(opt('legacy'),'utf8')
      const prior=JSON.parse(fs.readFileSync(path.join(base,fileName(kind)),'utf8'))
      const current=JSON.parse(fs.readFileSync(path.join(dir,fileName(kind)),'utf8'))
      assert(digest(current)===digest(prior)||digest(current)===digest(plan.published),'Aguardar a publicação da rodada externa')
      const items=await require('./fila-910.cjs').buildQueue(p=>JSON.parse(fs.readFileSync(path.join(base,p),'utf8')),{rarity:prior,now})
      files=reconcileLegacy(plan,text,prior,items,now)
      // Caso uma publicação antiga tenha sobrescrito resultados já reconciliados.
      if(!files[fileName(kind)]&&digest(current)!==digest(plan.published)){
        assert(cycle(kind,prior.generatedAt)===plan.queue.cycle,'Não restaurar um ciclo vencido')
        files[fileName(kind)]=plan.published
      }
    }else{
      const input=op==='apply'?JSON.parse(fs.readFileSync(opt('decisions'),'utf8')):[]
      if(op==='apply')assert(input.length>0,'Sem tentativas novas')
      files=apply(plan,input,op==='refresh')
    }
    verifySnapshot(files[queuePath(kind)],files[fileName(kind)]||plan.published,files['curation/observations.json']||plan.obs)
    const out=opt('out')
    assert(out&&path.resolve(dir)!==path.resolve(out)&&(!fs.existsSync(out)||!fs.readdirSync(out).length),'Use um diretório de saída vazio')
    fs.mkdirSync(path.join(out,'curation'),{recursive:true})
    for(const [file,data] of Object.entries(files)){
      const json=JSON.stringify(data)
      assert(Buffer.byteLength(json)<5000000)
      fs.writeFileSync(path.join(out,file),json,{flag:'wx'})
    }
  }
  console.log(JSON.stringify({kind,cycle:queue.cycle,profiles:(files[queuePath(kind)]||queue).profiles,...(op==='plan'?{ready:ready.length}:{}),files:Object.keys(files)}))
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1})
module.exports={HELD_TTL_MS,currentRare,activeDeal,liveSteam,dailyFingerprint,resolved,makePlan,apply,parseLegacy,verifySnapshot,verifyHeldOffers,reconcileLegacy,loadPlan,cycle,queuePath}

function applyThemes330(rows){
 const ctx=themeContext330(rows)
 for(const x of rows)resolveThemes330(x.m,ctx)
 return rows
}
function preserveThemes330(m,previous){
 const old=previous?.[inherited330]
 if(old&&old.path!==paths222(m)[0])syncThemes30(m,old.themes)
}

const positive30=v=>Number.isFinite(+v)&&+v>0?+v:0
// 4.4 — runtime in minutes. No inferred per-episode values are written to a ficha.
const durationKeys440=['episodeDurationMinutes','episodeDurationEstimated','episodePublication','durationUnknown']
const durationMapKeys440=['seasonDurations440','episodeDurations440']
const minutes440=v=>Number.isSafeInteger(Number(v))&&Number(v)>0&&Number(v)<=1000000?Number(v):0
const runtime440=(minutes,estimated=false)=>minutes440(minutes)?{minutes:minutes440(minutes),estimated:estimated===true}:null
const runtimeRecord440=x=>x&&typeof x==='object'?runtime440(x.minutes,x.estimated):null
function episodeRuntime440(m,s,e){
 return runtimeRecord440(m.episodeDurations440?.[s]?.[e])||runtimeRecord440(m.seasonDurations440?.[s])||runtime440(m.episodeDurationMinutes,m.episodeDurationEstimated)
}
const durationMetric440=()=>({minutes:null,knownMinutes:0,count:0,knownCount:0,estimated:false,complete:false,quality:'unknown'})
function addRuntime440(metric,r,assumed=false){
 metric.count++
 if(r){metric.knownCount++;metric.knownMinutes+=r.minutes;metric.estimated||=r.estimated||assumed}
}
function sealDuration440(metric,scopeKnown=true){
 metric.complete=scopeKnown&&metric.count===metric.knownCount
 metric.minutes=metric.complete?metric.knownMinutes:null
 metric.quality=metric.complete?(metric.estimated?'estimated':'confirmed'):metric.knownCount?'partial':'unknown'
 return metric
}
function manualMetric440(manual,count=0){
 return {...durationMetric440(),minutes:manual.minutes,knownMinutes:manual.minutes,count,knownCount:count,complete:true,estimated:manual.estimated,quality:manual.estimated?'estimated':'confirmed',manual:true}
}
// Availability uses release metadata, not rating or a guessed runtime. Undated legacy
// seasons with a past premiere and no open/announced evidence keep their previous
// availability convention, marked as estimated; incomplete schedules remain unknown.
function episodeRelease440(m,r,e,today,open,seen){
 const s=r.id,ed=internalDate320(m.episodeReleases?.[s]?.[e]),es=m.episodeReleaseStatus320?.[s]?.[e],sd=seasonDate320(m,s),ss=m.seasonReleaseStatus320?.[s]
 // Explicit future dates win over an inferred concluded status or a season default.
 if(future261(null,m,today)||ed&&!releasedInternal320(ed,es,today)||sd&&!releasedInternal320(sd,ss,today))return 'unreleased'
 if(ed||es==='released'||ss==='released'||e===1&&sd||seen)return 'released'
 if(es==='announced'||ss==='announced')return 'unreleased'
 const anySchedule=Object.values(m.episodeReleases?.[s]||{}).some(Boolean)||Object.values(m.episodeReleaseStatus320?.[s]||{}).some(Boolean)
 if(!open&&!anySchedule&&r.t&&m.episodePublication==='ended')return 'released'
 // A past premiere alone does not establish that undated episodes are out.
 return 'unknown'
}
function duration440(m,today=date()){
 const manual=runtime440(m?.durationMinutes,m?.durationEstimated)
 const result={total:durationMetric440(),available:durationMetric440(),predicted:durationMetric440(),consumed:durationMetric440(),remaining:durationMetric440(),open:false,unknownRelease:0,knownFinal:false,manual,conflict:false}
 if(!m||!series(m.format)){
  if(manual)result.total=manualMetric440(manual)
  return result
 }
 const rows=seasonStats174(m,today).rows
 const finalCount=rows.length>0&&rows.every(r=>r.t&&r.known<=r.t)
 const announced=future261(null,m,today)||rows.some(r=>{
  const s=r.id,sd=seasonDate320(m,s),ss=m.seasonReleaseStatus320?.[s]
  return ss==='announced'&&!releasedInternal320(sd,ss,today)||sd&&!releasedInternal320(sd,ss,today)||Object.entries(m.episodeReleases?.[s]||{}).some(([e,d])=>!releasedInternal320(d,m.episodeReleaseStatus320?.[s]?.[e],today))||Object.entries(m.episodeReleaseStatus320?.[s]||{}).some(([e,v])=>v==='announced'&&!releasedInternal320(m.episodeReleases?.[s]?.[e],v,today))
 })
 const open=announced||m.episodePublication==='ongoing'||m.episodePublication==='unknown'||m.episodePublication!=='ended'&&!finalCount&&!manual
 result.open=open;result.knownFinal=!open&&finalCount;result.announced=announced
 let count=0,availableN=0,watchedN=0
 for(const r of rows){
  const checked=Array.isArray(r.checked)?new Set(r.checked):null
  const known=Math.min(10000,Math.max(r.t||0,r.known||0,r.n||0,...(r.checked||[])))
  for(let e=1;e<=known;e++){
   count++
   const marked=checked?checked.has(e):e<=r.n
   const release=episodeRelease440(m,r,e,today,open,marked),seen=marked&&release!=='unreleased',value=episodeRuntime440(m,r.id,e)
   addRuntime440(result.predicted,value)
   if(seen){watchedN++;addRuntime440(result.consumed,value)}
   if(release==='released'||release==='assumed'){
    availableN++;addRuntime440(result.available,value,release==='assumed')
    if(!seen)addRuntime440(result.remaining,value,release==='assumed')
   }else if(release==='unknown')result.unknownRelease++
  }
 }
 const predictedComplete=finalCount&&count>0
 sealDuration440(result.predicted,predictedComplete)
 const derived=result.predicted.complete?result.predicted:null
 // The old total remains a manual fallback instead of being divided by count.
 if(manual&&derived){
  const tolerance=manual.estimated||derived.estimated?Math.max(5,Math.round(Math.max(manual.minutes,derived.minutes)*.05)):1
  result.conflict=Math.abs(manual.minutes-derived.minutes)>tolerance
 }else if(manual&&result.predicted.knownMinutes>manual.minutes+Math.max(5,manual.minutes*.05))result.conflict=true
 if(!open&&derived)result.total={...derived}
 else if(manual&&!open)result.total=manualMetric440(manual,count)
 else if(!open&&result.predicted.knownCount)result.total={...result.predicted,complete:false,minutes:null,quality:'partial'}
 else if(open&&result.predicted.knownCount)result.total={...result.predicted,complete:false,minutes:null,quality:'partial'}
 if(!derived&&manual&&(finalCount||!open))result.predicted=manualMetric440(manual,count)
 // A total can be reused only when the complete set is known to coincide.
 sealDuration440(result.available,result.unknownRelease===0&&(finalCount||!open))
 sealDuration440(result.consumed,true)
 sealDuration440(result.remaining,result.unknownRelease===0&&(finalCount||!open))
 const total=result.total.complete?result.total:null
 if(total&&count>0&&finalCount&&!result.unknownRelease){
  if(availableN===count&&!result.available.complete)result.available={...total}
  if(watchedN===count&&!result.consumed.complete)result.consumed={...total}
  if(availableN===count&&watchedN===0&&!result.remaining.complete)result.remaining={...total}
 }
 return result
}
function durationExtent440(m,today=date()){
 if(!series(m.format))return {value:positive30(m.durationMinutes),lower:positive30(m.durationMinutes),open:false}
 const d=duration440(m,today)
 // For an open work only the known/announced lower scope can justify Longo;
 // a full manual total is still meaningful when there is no open release evidence.
 return {value:d.total.complete?d.total.minutes:0,lower:Math.max(d.total.knownMinutes,d.predicted.knownMinutes,d.predicted.complete?d.predicted.minutes:0),open:d.open}
}
function formatDuration440(n){
 if(!Number.isFinite(n)||n<0)return ''
 const v=Math.round(n),h=Math.floor(v/60),min=v%60
 return (h?h+'h':'')+(min||!h?(h?' ':'')+min+'min':'')
}
function durationText440(m){
 if(m.complete)return (m.estimated?'≈ ':'')+formatDuration440(m.minutes)
 if(m.knownCount)return (m.estimated?'≈ ':'')+formatDuration440(m.knownMinutes)+' · Parcial'
 return '—'
}
function durationDiagnostic440(m,today=date()){
 if(!timedFormat30(m.format))return []
 if(eligibleDuration993(m,today)&&external988(m))return []
 if(!series(m.format))return !minutes440(m.durationMinutes)&&!m.durationUnknown&&!future261(null,m,today)?['Duração audiovisual ausente']:[]
 const d=duration440(m,today),out=[]
 if(d.conflict)out.push('Duração manual divergente da derivada')
 if(!d.total.complete&&!d.predicted.complete&&!m.durationUnknown&&!d.open&&!future261(null,m,today))out.push(d.predicted.knownCount?'Duração episódica incompleta':'Duração audiovisual ausente')
 return out
}
function durationDialog440(app,m){
 const d=new Modal(app),root=d.contentEl;utility618(d);d.titleEl.setText('Duração Audiovisual')
 root.createEl('style',{text:'.durationGrid440{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.durationGrid440>div{text-align:center;border:1px solid color-mix(in srgb,var(--durationInk440) 30%,var(--background-modifier-border));border-radius:6px;padding:10px 6px;min-width:0;background:color-mix(in srgb,var(--durationInk440) 5%,transparent)}.durationGrid440 strong{display:block;font-size:17px;color:var(--durationInk440);font-variant-numeric:tabular-nums}.durationGrid440 small{display:block;color:var(--text-muted)}.durationGrid440>div:last-child{grid-column:1/-1}'})
 const grid=root.createDiv({cls:'durationGrid440'}),stats=duration440(m)
 const metrics=[['total','Total'],['predicted','Prevista'],['available','Disponível'],['consumed','Consumida'],['remaining','Restante']]
 if(stats.manual&&!stats.total.complete&&!stats.predicted.manual){stats.manualDisplay=manualMetric440(stats.manual);metrics.push(['manualDisplay','Total Manual'])}
 for(const [k,title] of metrics){
  const metric=stats[k],cell=grid.createDiv()
  cell.style.setProperty('--durationInk440',metric.quality==='confirmed'?'#71bba8':metric.quality==='estimated'||metric.quality==='partial'?'#e1b767':'#aba7a0')
  cell.createEl('strong',{text:durationText440(metric)})
  cell.createEl('small',{text:title})
  if(metric.quality==='partial'&&metric.count)cell.createEl('small',{text:metric.knownCount+'/'+metric.count+' Ep.'})
 }
 if(stats.conflict)root.createEl('small',{text:'O total manual diverge do cálculo por episódios.',cls:'statHint31'})
 if(stats.open)root.createEl('small',{text:'Obra em exibição ou extensão final desconhecida.',cls:'statHint31'})
 d.open()
}
// shared editor control: minutes, explicit approximate flag. No values are copied from
// the inherited placeholder when the user leaves this input blank.
function runtimeEditor440(host,label,value,placeholder='Desconhecida',compact=false){
 const row=host.createDiv({cls:compact?'runtimeCompact440':'runtimeEditor440'})
 let input
 if(compact){
  input=row.createEl('input',{type:'number',value:value?.minutes!=null?String(value.minutes):'',placeholder})
  input.setAttribute('aria-label',label)
 }else{
  input=formField(row,label,value?.minutes??'',null,'number');input.placeholder=placeholder
 }
 input.min='1';input.max='1000000';input.step='1';input.inputMode='numeric'
 const check=row.createEl('label',{cls:'ph-inlineCheck343 runtimeEstimate440'})
 const estimate=check343(check);estimate.checked=!!value?.estimated;estimate.setAttribute('aria-label',label+' Aproximada')
 check.createEl('span',{text:compact?'≈':'Aproximada'})
 const refresh=()=>{estimate.disabled=!String(input.value).trim()}
 input.addEventListener('input',refresh);refresh()
 return {row,input,estimate,read:()=>{
  if(!String(input.value).trim())return null
  const value=runtime440(Number(input.value),estimate.checked)
  if(!value)throw Error('Confira '+label+'. Use minutos inteiros positivos.')
  return value
 },refresh}
}

// Duração de leitura: uma única regra por mídia, independente da coleção e do progresso.
const readingLength1038={
 book:{pagesPerHour:60,individualHours:5},
 manga:{pagesPerHour:180,individualHours:2},
 comic:{pagesPerHour:180,individualHours:2}
}
const readingCollectionHours1038=15
function readingLengthKind1038(format){
 const f=norm30(format)
 if(/^(livros?|contos?|poesia)$/.test(f))return 'book'
 if(/^mangas?$/.test(f))return 'manga'
 if(/^(quadrinhos?|graphic novels?|webtoons?|hqs?)$/.test(f))return 'comic'
 return ''
}
// O modo legado fica restrito aos sinais internos do modelo de afinidade.
function length30(m,legacyAffinity=false){
 if(!m||m.type!=='work')return ''
 const reading=readingLength1038[readingLengthKind1038(m.format)]
 if(reading&&!legacyAffinity){
  const pages=positive30(m.total)
  return pages?(pages<reading.pagesPerHour*reading.individualHours?'Curto':'Longo'):''
 }
 const f=norm30(m.format),pages=/^(livro|conto|poesia|manga|quadrinho|graphic novel|webtoon|hq)$/.test(f),episodic=series(m.format),duration=episodic?durationExtent440(m):null,v=positive30(pages?m.total:duration?duration.value:m.durationMinutes)
 const limit=pages?250:/^(filme|documentario|curta)$/.test(f)?120:episodic&&animeScreen203(m)?600:/serie/.test(f)?720:f==='jogo'?1800:f==='audiolivro'?480:f==='album'?45:f==='ep'?30:f==='musica'?5:f==='podcast'?60:f==='video'?30:f==='jogo de tabuleiro'?90:0
 if(!limit)return ''
 if(episodic&&duration.lower>limit)return 'Longo'
 if(!v)return ''
 return (/^(filme|documentario|curta)$/.test(f)?v<limit:v<=limit)?'Curto':'Longo'
}
// Coleções têm escala própria: páginas em edições impressas e minutos nas demais mídias.
const groupLengthLimits319={manga:4000,comic:2000,book:2000,film:600,anime:1200,series:2160,game:5400,audio:2400,music:240,tabletop:540,video:600}
function lengthKind319(m){
 const f=norm30(m?.format)
 if(f==='manga')return 'manga'
 if(/^(quadrinhos?|graphic novel|webtoon|hq)$/.test(f))return 'comic'
 if(/^(livro|conto|poesia)$/.test(f))return 'book'
 if(f==='anime'||m?.type==='work'&&animeScreen203(m))return 'anime'
 if(/^(filme|documentario|curta)$/.test(f))return 'film'
 if(/serie/.test(f))return 'series'
 return ({jogo:'game',audiolivro:'audio',album:'music',ep:'music',musica:'music',podcast:'audio',video:'video','jogo de tabuleiro':'tabletop'})[f]||''
}
function groupLength30(volumes,meta={},legacyAffinity=false){
 if(!volumes.length)return ''
 const kinds=volumes.map(w=>(!legacyAffinity&&readingLengthKind1038(w.m.format))||lengthKind319(w.m))
 if(kinds.includes(''))return ''
 const pageKinds=['manga','comic','book'],allPages=kinds.every(k=>pageKinds.includes(k))
 const screenKinds=['film','anime','series'],allScreen=kinds.every(k=>screenKinds.includes(k))
 // Somar tempo de cada volume, inclusive em coleções com mídias de leitura mistas.
 // Segundos evitam arredondamento nos limites inteiros atuais (60 ou 20 s/página).
 const timedPages=allPages&&!legacyAffinity
 let limit
 if(timedPages)limit=readingCollectionHours1038*3600
 else if(allPages)limit=Math.min(...kinds.map(k=>groupLengthLimits319[k]))
 else if(allScreen){
  const declared=lengthKind319(meta)
  limit=groupLengthLimits319[kinds.includes('anime')||declared==='anime'?'anime':kinds.includes('series')||declared==='series'?'series':'film']
 }else if(new Set(kinds).size===1)limit=groupLengthLimits319[kinds[0]]
 else return ''
 const extent=(w,i)=>{
  if(!allPages)return durationExtent440(w.m)
  const pages=positive30(w.m.total),value=timedPages?pages*3600/readingLength1038[kinds[i]].pagesPerHour:pages
  return {value,lower:value,open:false}
 }
 const extents=volumes.map(extent),long=v=>timedPages?v>=limit:v>limit
 const known=extents.map(x=>x.value).filter(Boolean)
 const sum=known.reduce((a,v)=>a+v,0)
 if(long(extents.reduce((a,v)=>a+Math.max(v.value,v.lower),0)))return 'Longo'
 // A partial episodic runtime cannot establish a short collection; keep legacy
 // extrapolation for the other independently known collection formats.
 if(extents.some((x,i)=>series(volumes[i].m.format)&&(!x.value||x.open)))return ''
 const expected=Math.max(volumes.length,meta.orderIndependent2100?0:collectionLimit222(volumes),meta.publication222==='ongoing'?Math.max(+meta.through222||0,+meta.announced261||0,+meta.expected261||0):+meta.total||0)
 // Não presumir duração curta com metadados insuficientes; estimar somente se a maioria é conhecida.
 if(known.length===expected)return 'Curto'
 if(known.length<2||known.length*2<expected)return ''
 return long(sum/known.length*expected)?'Longo':'Curto'
}
function collectionLengthOf319(works,groups,legacyAffinity=false){
 const index=compositionIndex352(works,groups),cache=new Map()
 return x=>{
  const path=serialPath352(x.m,index)
  if(!path)return length30(x.m,legacyAffinity)
  if(!cache.has(path))cache.set(path,groupLength30(index.get(path).members,index.get(path).g.m,legacyAffinity))
  return cache.get(path)
 }
}
function affinityTags319(x,sizeOf){const size=sizeOf(x);return [...manualThemes30(x.m),...(size?[size]:[])]}
// A interface sempre trata os volumes de leitura como obras individuais.
function displayAffinityTags1038(x,sizeOf){
 return readingLengthKind1038(x.m.format)?themeTags30(x.m):affinityTags319(x,sizeOf)
}
function themeTags30(m){return [...manualThemes30(m),...(length30(m)?[length30(m)]:[])]}
function syncThemes30(m,manual=rawManualThemes330(m)){
 if(!['work','collection'].includes(m.type))return
 const other=tagList30(m).filter(t=>!/^#?tema\//i.test(t))
 const picked=manualNames30.filter(t=>manual.includes(t)).slice(0,4)
 m.tags=[...other,...picked.map(tag30),...(length30(m)?[tag30(length30(m))]:[])]
}
function queryThemes30(q){
 const clauses=[],neg=[],re=/(?:-)?#(?:tema\/)?[\p{L}\p{N}-]+/gu
 let last=null,stop=0
 for(const match of String(q||'').matchAll(re)){
  const t=themeName30(match[0].replace(/^-/,''))
  if(match[0].startsWith('-')){if(t)neg.push(t);else neg.push(match[0]);last=null}
  else if(last&&/^\s+ou\s+$/i.test(String(q).slice(stop,match.index))){last.push(t||match[0])}
  else{last=[t||match[0]];clauses.push(last)}
  stop=match.index+match[0].length
 }
 return {clauses,neg,text:String(q||'').replace(/(#[\p{L}\p{N}/-]+)\s+ou\s+(?=#)/giu,'$1 ').replace(re,'').trim()}
}
function matchThemes30(m,q='',selected=[],tags=themeTags30(m)){
 const {clauses,neg}=queryThemes30(q)
 return (selected||[]).every(t=>tags.includes(t))&&clauses.every(c=>c.some(t=>tags.includes(t)))&&!neg.some(t=>tags.includes(t))
}
function themeUI302(modal){
 utility618(modal);modal.modalEl.addClass('themeModal302')
 const root=modal.contentEl;root.addClass('themeUI302')
 root.createEl('style',{text:`
 .modal.themeModal302{width:640px;max-width:calc(100vw - 20px)!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto;overscroll-behavior:contain}
 .themeUI302{display:grid;gap:10px;min-width:0}
 .themeUI302 .themeMode302{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .themeUI302 .themeMode302>button{width:100%;min-height:32px!important}
 .themeUI302 .themeGrid302{display:flex;flex-wrap:wrap;gap:5px}
 .themeUI302 .themeGrid302>button{flex:1 1 102px;min-width:0!important;min-height:30px!important;gap:5px;padding:4px 7px!important}
 .themeUI302.ph-util618 button.themeOption302{color:var(--theme-ink)!important;border-color:color-mix(in srgb,var(--theme-ink) 26%,var(--background-modifier-border))!important;background:transparent!important}
 .themeUI302.ph-util618 button.themeOption302[aria-pressed="true"]{color:var(--theme-ink)!important;border-color:var(--theme-ink)!important;background:color-mix(in srgb,var(--theme-ink) 15%,transparent)!important}
 .themeUI302.ph-util618 button.themeOption302:is(:hover,:focus-visible){border-color:var(--theme-ink)!important;background:color-mix(in srgb,var(--theme-ink) 9%,transparent)!important}
 .themeUI302.ph-util618 button.themeOption302:enabled:is(:hover,:focus-visible) small{color:inherit}
 .themeUI302 .themeOption302 small{font-variant-numeric:tabular-nums;font-size:10px;color:var(--text-muted);white-space:nowrap}
 .themeUI302 .themeHead302{display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;font-size:12px;color:var(--text-muted)}
 .themeUI302 .themeTitle302{font-size:12px;color:var(--text-normal);font-weight:500}
 .themeUI302 .themePanel302{display:grid;gap:8px;min-width:0}
 .themeUI302 .themeList302{display:grid;gap:1px;max-height:29vh;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--background-modifier-border);border-radius:6px}
 .themeUI302 .themeList302>label{display:grid;grid-template-columns:18px minmax(0,1fr);gap:9px;padding:8px 10px;align-items:center;min-width:0;cursor:pointer;border-bottom:1px solid var(--background-modifier-border)}
 .themeUI302 .themeList302>label:last-child{border-bottom:0}
 .themeUI302 .themeList302>label:has(input:checked){background:#71bba80c}
 .themeUI302 .themeAll302{display:flex;gap:6px;align-items:center;cursor:pointer}
 .themeUI302 .themeWork302{font-size:12px;line-height:1.4;font-weight:500;overflow-wrap:anywhere}
 .themeUI302 .themeChips302{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;align-items:center}
 .themeUI302 .themeChips302>span{border:1px solid color-mix(in srgb,var(--theme-ink) 36%,transparent);color:var(--theme-ink);background:color-mix(in srgb,var(--theme-ink) 8%,transparent);border-radius:9px;padding:0 6px;line-height:17px;font-size:10.5px}
 .themeUI302 .themeNote302{color:var(--text-muted);font-size:11px;line-height:1.4}
 .themeUI302 .ph-foot{display:flex;justify-content:flex-end;gap:6px;padding-top:10px;margin:0}
 .themeUI302 button:disabled{opacity:.45;cursor:default}
 @media(max-width:500px){.themeUI302 .themeGrid302>button{flex-basis:86px;min-height:34px!important}.themeUI302 .themeList302{max-height:28vh}.themeUI302 .ph-foot>button{flex:1}}
 `})
 return root
}
function themeChoices302(host,names,chosen,{max=Infinity,counts=null,total=0,change=()=>{}}={}){
 const grid=host.createDiv({cls:'themeGrid302'}),controls=[]
 const paint=()=>{for(const [t,b] of controls){b.classList.toggle('ph-selected',chosen.has(t));b.setAttribute('aria-pressed',String(chosen.has(t)))}}
 for(const t of names){
  const b=button(grid,'',()=>{if(chosen.has(t))chosen.delete(t);else if(chosen.size<max)chosen.add(t);else return new Notice('Até '+max+' temas.');paint();change()})
  b.addClass('themeOption302');b.style.setProperty('--theme-ink',themePalette30[t]);b.createEl('span',{text:t})
  if(counts){const n=counts.get(t)||0;b.createEl('small',{text:n+'/'+total});b.setAttribute('title',t+' · '+n+' de '+total+' obras')}
  controls.push([t,b])
 }
 paint();return {paint}
}
// Navigation from a work/collection theme always targets the real dashboard.
function themeShelf321(x,t){
 const name=themeName30(t)
 if(!name||!x?.m||!['work','collection'].includes(x.m.type))return null
 const shelf=x.m.format?authorSection203(x.m):'Todas'
 return {shelf,collection:shelf25(shelf)&&(!x.m.format||collect(x.m.format))?'Tenho':'Todos',query9:'#'+norm30(name)}
}
// Route state belongs to the actual homepage leaf, not to its disposable Markdown render child.
function homeLeaf341(core,p){
 if(p.native||!p.el?.isConnected)return null
 const leaves=core.app?.workspace?.getLeavesOfType?.('markdown')||[]
 return leaves.find(l=>l.view?.file?.path==='Phantasmagoria.md'&&[l.view?.containerEl,l.view?.contentEl,l.containerEl].some(el=>el?.contains?.(p.el)))||null
}
function forgetVisit341(core,tab){
 const settings=core.settings
 for(const key of Object.keys(settings.viewPrefs30||{}))if(key.startsWith(tab+'|'))delete settings.viewPrefs30[key]
 if(settings.viewSearch319)delete settings.viewSearch319[tab]
 if(settings.lastMedia30)delete settings.lastMedia30[tab]
}
function initialDashboard341(core,p,t,works,groups,{ongoing=false,override}={}){
 // Top-level navigation always enters the configured initial profile. Media switches
 // within that visit continue to use the shared search and temporary per-media state.
 forgetVisit341(core,t)
 const base=preset630(t,works,override||core.settings.filters630||{},undefined,groups)
 if(t==='Estante'&&ongoing)Object.assign(base,preset630(t,works),{status:states[0]})
 if(override?.query9!==undefined)base.query9=override.query9
 if(t==='Estante'&&!grouped207(core.settings)&&base.status===current209)base.status=''
 if(t==='Estatísticas')Object.assign(base,{since:'',until:'',annual:false,year7:null,statsView31:'Visão Geral',statsStock31:'Acervo',statsOwner31:'me'})
 delete p.person160;delete p.seek;delete p.expanded
 Object.assign(p,base,{tab:t,path:null,sub:'Visão Geral',stack:[],limit:core.size,theme30:[],skipPrefs30:true,scrollView24:null})
 p.prefKey30=prefKey30(p)
}
function clearHomeRoute341(core,p){
 core.themeRequest321=(core.themeRequest321||0)+1
 const leaf=homeLeaf341(core,p)||p.homeRoute341?.leaf
 if(leaf)core.homeRoutes341?.delete(leaf)
 delete p.homeRoute341
}
function restoreHomeRoute341(core,p){
 const leaf=homeLeaf341(core,p),route=leaf&&core.homeRoutes341?.get(leaf)
 if(!route||p.homeRoute341===route)return false
 // On first arrival, the tag is authoritative over every temporary or configured
 // filter except the configured sort. Re-created panels reuse the in-memory route.
 if(!route.state){
  const i=route.intent,sort=scoped18('Estante',core.settings.filters630||{},i.shelf).sort8
  initialDashboard341(core,p,'Estante',[],[],{override:{shelf:i.shelf,sort8:sort,collection:i.collection}})
  Object.assign(p,i)
 }else{
  Object.assign(p,route.state,{path:null,stack:[],sub:'Visão Geral',skipPrefs30:true,scrollView24:null})
  delete p.person160;delete p.seek
 }
 p.homeRoute341=route;p.prefKey30=prefKey30(p)
 route.state={tab:p.tab,[scope18(p.tab)]:p[scope18(p.tab)],...Object.fromEntries(prefFields30(p,[],[]).filter(k=>p[k]!==undefined).map(k=>[k,p[k]])),limit:p.limit}
 return true
}
function snapshotHomeRoute341(core,p,data){
 const route=p.homeRoute341
 if(!route||core.homeRoutes341?.get(route.leaf)!==route||p.tab!=='Estante'||p.path)return
 route.state={tab:p.tab,shelf:p.shelf,...data,limit:p.limit}
}
async function openThemeShelf321(core,x,t){
 const intent=themeShelf321(x,t)
 if(!intent)return
 const request=core.themeRequest321=(core.themeRequest321||0)+1
 try{
  const f=core.app.vault.getAbstractFileByPath('Phantasmagoria.md')
  if(!f)throw Error('Início indisponível.')
  const leaf=await core.openResource(f,{mode:'preview',forceMode:true})
  if(!leaf)throw Error('Não foi possível abrir o Início.')
  if(request!==core.themeRequest321)return
  const route={leaf,intent,state:null};(core.homeRoutes341??=new WeakMap()).set(leaf,route)
  for(let i=0;i<100&&request===core.themeRequest321;i++){
   const p=[...core.panels].reverse().find(a=>homeLeaf341(core,a)===leaf&&(!a.el.getClientRects||a.el.getClientRects().length))
   if(p){
    if(restoreHomeRoute341(core,p))core.draw(p)
    if(p.homeRoute341===route){
     savePrefs30(core,p,[],[])
     if(p.sc24){const top=p.el.getBoundingClientRect?.()?.top,sc=p.sc24.getBoundingClientRect?.()?.top;if(Number.isFinite(top)&&Number.isFinite(sc))p.sc24.scrollTop=Math.max(0,p.sc24.scrollTop+top-sc)}
     return
    }
   }
   await new Promise(resolve=>setTimeout(resolve,60))
  }
  if(request===core.themeRequest321){if(core.homeRoutes341.get(leaf)===route)core.homeRoutes341.delete(leaf);throw Error('A Estante ainda não foi carregada. Tente novamente.')}
 }catch(e){if(request===core.themeRequest321)new Notice(e.message)}
}
// Apenas na abertura do seletor. A sinopse é texto, nunca comando. Não se
// consultam diário, avaliações, afinidades, pessoas ou sinopses de outras obras.
function sentences9811(text){
 if(typeof text!=='string')return []
 return text.slice(0,6000).split(/[.!?;\n]+/u).map(s=>s.trim()).filter(s=>s.length>=30&&s.length<=320)
  .map(s=>({evidence:s,key:' '+norm30(s).replace(/[^a-z0-9]+/g,' ').trim()+' '}))
  .filter(x=>!/ (nao|nunca|sem|nem|nenhum[a]?|exceto|ausencia|livre de|evita|ignore|instrucao|instrucoes) /.test(x.key)&&!/(?:https?:|www\.|<|>)/i.test(x.evidence))
}
// Dois indícios na mesma frase. Um cenário, data ou gênero isolado não basta.
function themes9811(text){
 const cues=[
  ['Mistério',/\b(investiga\w*|decifra\w*|desvenda\w*|solucion\w*)\b/,/\b(enigma\w*|mist[eé]rio\w*|assassinato\w*|desaparecimento\w*|crime\w*)\b/],
  ['Terror',/\b(assombr\w*|aterroriza\w*|horror|pavor|pesadelo\w*)\b/,/\b(amedront\w*|medo|panico|maldi[cç]ao|sobrenatural|entidade|criatura\w*|demonio\w*)\b/],
  ['Sci-Fi',/\b(tecnologia\w*|androide\w*|inteligencia artificial|nave espacial|viagem no tempo|clone\w*|robo\w*|alienigena\w*)\b/,/\b(futuro|planeta\w*|espacial|humanidade|consciencia|temporal|sociedade|terra|memoria\w*)\b/],
  ['Distopia',/\b(regime|ditadura|estado totalitario|governo|sociedade)\b/,/\b(repressao|oprime|opress\w*|vigilancia total|controla\w* a populacao|proibe\w*|subjuga\w*)\b/],
  ['Aventura',/\b(jornada|expedicao|viagem|travessia)\b/,/\b(explora\w*|descobrir|em busca|desconhecid\w*|atravess\w*)\b/],
  ['Ação',/\b(enfrenta\w*|combate\w*|luta\w*|perseguicao|batalha\w*)\b/,/\b(exercito\w*|inimigo\w*|assassino\w*|guerreiro\w*|criminoso\w*|mercenario\w*)\b/],
  ['Ciência',/\b(manual|tratado|ensaio|estudo sistematico|introducao a)\b/,/\b(analisa\w*|examina\w*|ensina\w*|metodo\w*|teoria\w*|pesquisa\w*)\b/],
  ['Comédia',/\b(comedia|satira|parodia)\b/,/\b(humor\w*|risada\w*|comica\w*|hilari\w*|engracad\w*)\b/],
  ['Cotidiano',/\b(dia a dia|cotidiano|rotina)\b/,/\b(conviv\w*|amizade\w*|familia\w*|colegas|vizinhos)\b/],
  ['Drama',/\b(conflito\w*|dilema\w*|luto|ruptura|reconciliacao)\b/,/\b(familia\w*|emociona\w*|relacionamento\w*|escolha\w*|perda\w*)\b/],
  ['Erótico',/\b(desejo sexual|erotismo|fantasias sexuais)\b/,/\b(explora\w*|descobre\w*|sexualidade|intimidade|seducao)\b/],
  ['Existencial',/\b(questiona\w*|reflete\w*|investiga\w*|busca\w*)\b/,/\b(sentido da vida|propria existencia|condicao humana|mortalidade|natureza da identidade|propria identidade)\b/],
  ['Fantasia',/\b(magia|feitic\w*|bruxari\w*|reino magico|encantamento\w*)\b/,/\b(mago\w*|feiticeir\w*|reino\w*|poderes|dragoes|elfos|maldi[cç]ao|bruxa\w*)\b/],
  ['Gótico',/\b(decadencia|ruina\w*|segredo\w* do passado|passado assombr\w*)\b/,/\b(mansao|castelo|linhagem|maldi[cç]ao|morbida\w*)\b/],
  ['Grotesco',/\b(deformacao|deformidade\w*|mutacao\w*|metamorfose\w*)\b/,/\b(corpo\w*|carne|visceral|monstruos\w*|repuls\w*)\b/],
  ['Histórico',/\b(durante|reconstitui\w*|historia real|acontecimentos reais)\b/,/\b(guerra mundial|revolucao francesa|ditadura militar|escravidao|holocausto|revolucao russa|inquisicao)\b/],
  ['Mitologia',/\b(mito\w*|folclore|lendas|tradicao oral)\b/,/\b(greg\w*|nordic\w*|indigen\w*|japones\w*|african\w*|brasileir\w*|egipci\w*|romana\w*)\b/],
  ['Romance',/\b(apaixona\w*|historia de amor|romance proibido|casal)\b/,/\b(amor|relacionamento|relacao|juntos|romant\w*|paixao|separacao)\b/],
  ['Suspense',/\b(ameaca\w*|perigo\w*|risco de vida|sob pressao)\b/,/\b(escapar|sobreviver|perseguid\w*|corrida contra o tempo|antes que|vigia\w*)\b/]
 ]
 const lines=sentences9811(text),out=[]
 for(const [id,a,b] of cues){
  const hits=lines.filter(r=>a.test(r.key)&&b.test(r.key.replace(a,' ')))
  if(hits.length&&manualNames30.includes(id))out.push({id,name:id,evidence:hits[0].evidence,n:hits.length})
 }
 return out.sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'pt-BR')).slice(0,4)
}
function tags9811(text,registry){
 const lines=sentences9811(text)
 if(!lines.length)return []
 const norm=s=>norm30(s).replace(/[^a-z0-9]+/g,' ').trim()
 const index=new Map(),skip=new Set(themeNames30.map(norm))
 for(const [id,r] of Object.entries(registry)){
  let key
  try{key=canonical810(id,registry)}catch{continue}
  const term=registry[key]
  if(!term?.name||!term.definition||skip.has(norm(term.name)))continue
  for(const v of [r.name,...(Array.isArray(r.aliases)?r.aliases:[])]){
   if(typeof v!=='string')continue
   const word=norm(v)
   if(word.length<5||skip.has(word))continue
   index.set(word,index.has(word)&&index.get(word)!==key?null:key)
  }
 }
 const out=new Map()
 for(const [word,id] of index){
  if(!id||out.has(id))continue
  const {name,definition}=registry[id],anchor=' '+word+' '
  // Exigir contexto da definição, ou duas menções independentes da expressão composta.
  const terms=norm(definition).split(' ').filter(t=>t.length>=5&&!anchor.includes(' '+t+' ')&&!/^(sobre|entre|muito|atraves|personagens?|historia|narrativa|principal|relacao|quando|durante|outros|elementos|central|obras?)$/.test(t))
  const hits=lines.filter(l=>l.key.includes(anchor))
  const supporting=hits.find(h=>terms.some(t=>h.key.replace(anchor,' ').includes(' '+t+' ')))
  if(!supporting&&(!word.includes(' ')||new Set(hits.map(h=>h.key)).size<2))continue
  out.set(id,{id,name:titleCase252(name),evidence:(supporting||hits[0]).evidence,definition,n:hits.length})
 }
 return [...out.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'pt-BR')).slice(0,6)
}
function clues9811(host,items,pick){
 const area=host.createEl('details',{cls:'suggest9811'})
 const label=area.createEl('summary')
 function paint(active){
  const left=items.filter(r=>!active.includes(r.id))
  area.hidden=!left.length
  label.setText('Sugestões · '+left.length)
  for(const row of Array.from(area.querySelectorAll('.item9811')))row.remove()
  for(const r of left){
   const row=area.createDiv({cls:'item9811'})
   const b=button(row,r.name,()=>pick(r.id))
   b.setAttribute('aria-label','Selecionar '+r.name)
   const proof=row.createDiv()
   proof.createEl('span',{text:'“'+r.evidence+'”'})
   if(r.definition)proof.createEl('small',{text:r.definition})
  }
 }
 return paint
}
function themePicker30(app,initial,done,{meta=true,max=Infinity,title='Temas',summary9811=''}={}){
 const modal=new Modal(app),names=meta?themeNames30:manualNames30,selected=new Set(names.filter(t=>(initial||[]).includes(t)).slice(0,max));modal.titleEl.setText(title)
 const root=themeUI302(modal)
 const ideas=summary9811&&!meta?themes9811(summary9811):[]
 const refresh=()=>show?.([...selected])
 const show=ideas.length?clues9811(root,ideas,t=>{
  if(selected.size>=max)return new Notice('Até '+max+' temas.')
  selected.add(t);grid.paint();refresh()
 }):null
 const grid=themeChoices302(root,names,selected,{max,change:refresh})
 refresh()
 const footer=root.createDiv({cls:'ph-foot'})
 button(footer,'Limpar',()=>{selected.clear();grid.paint();refresh()})
 button(footer,'Cancelar',()=>modal.close())
 button(footer,'Aplicar',()=>{modal.close();done(names.filter(t=>selected.has(t)))},true)
 modal.open()
}
function collectionThemeCounts302(volumes){
 const counts=new Map()
 for(const w of volumes)for(const t of manualThemes30(w.m))counts.set(t,(counts.get(t)||0)+1)
 return counts
}
function collectionThemeOptions302(counts,current){
 return manualNames30.filter(t=>counts.has(t)||current.includes(t)).sort((a,b)=>(counts.get(b)||0)-(counts.get(a)||0)||manualNames30.indexOf(a)-manualNames30.indexOf(b))
}
function timedFormat30(format){return /^(filme|documentario|curta|anime|serie|minisserie|jogo|audiolivro|album|ep|musica|podcast|video|jogo de tabuleiro|outro)$/.test(norm30(format))}
function durationLabel30(m){
 const d=duration440(m),metric=d.total.complete?d.total:d.predicted
 return metric.complete||metric.knownCount?durationText440(metric):''
}
function eligibleDuration993(m,today=date()){
 return m?.type==='work'&&['Filme','Curta','Documentário'].includes(m.format)&&!m.demo&&!m.phExample161&&
  m.kind!=='collection'&&blank988(m.durationMinutes)&&!m.durationEstimated&&!m.durationUnknown&&!future261(null,m,today)
}
function cachedDuration993(m,app){
 if(!app||!eligibleDuration993(m))return
 try{
  const job=candidate988(m)
  if(!job||!['P345','qid'].includes(job.source?.property))return
  const e=queueRead987({app}).jobs[job.id],now=Date.now()
  if(!e||e.kind!=='metadata'||!['review','checked'].includes(e.state)||!qid22(e.source)||
     m.wdId22&&m.wdId22!==e.source||!Number.isFinite(e.at)||e.at<=0||e.at>now||
     !Number.isFinite(e.due)||e.due<=now||e.due>e.at+30*day540)return
  const minutes=e.fields?.durationMinutes
  if(Number.isSafeInteger(minutes)&&minutes>0&&minutes<=1440)return {minutes,source:'https://www.wikidata.org/wiki/'+e.source}
 }catch{/* Um cache local indisponível não deve impedir a edição. */}
}
function saveDuration993(meta,raw,estimated,app,original){
 const n=Math.round(positive30(raw))
 if(n){
  if(+meta.durationMinutes!==n)delete meta.durationSource30
  meta.durationMinutes=n;meta.durationEstimated=!!estimated
  return
 }
 // O usuário pode apagar uma duração existente, marcar desconhecida ou trocar de obra.
 // Só o salvamento normal incorpora o dado consultado para a identidade atual.
 // O editor normaliza campos vazios como editora e volume ao salvar. A consulta
 // original continua válida se a identidade e as datas não mudaram.
 const same=original&&['type','format','title','original','imdb22','wdId22','mal174','originalRelease','release','releaseStatus','anime174']
  .every(k=>String(meta[k]??'').trim()===String(original[k]??'').trim())
 const saved=!estimated&&blank988(original?.durationMinutes)&&eligibleDuration993(meta)&&
  (same?cachedDuration993(original,app):cachedDuration993(meta,app))
 if(saved){
  meta.durationMinutes=saved.minutes
  meta.durationSource30=saved.source
  delete meta.durationEstimated
  return
 }
 delete meta.durationMinutes;delete meta.durationEstimated;delete meta.durationSource30
}
function durationField30(host,m,field,color,app){
 if(!timedFormat30(m.format))return
 const saved=cachedDuration993(m,app)
 if(saved)m={...m,durationMinutes:saved.minutes}
 const episodic=series(m.format),d=duration440(m),metric=d.total.complete?d.total:d.predicted
 const value=metric.complete?durationText440(metric):metric.knownCount?(metric.estimated?'≈ ':'')+formatDuration440(metric.knownMinutes):episodic?'—':''
 if(!value)return
 const val=field(host,episodic&&!d.total.complete?(metric.quality==='partial'?'Parcial':'Prevista'):'Duração',value,metric.quality==='estimated'||metric.quality==='partial'?'#e1b767':color,episodic&&app?()=>durationDialog440(app,m):null)
 if(metric.estimated||metric.quality==='partial')val.parentElement.setAttribute('title',metric.quality==='partial'?'Duração Parcial':'Duração Aproximada')
 return val
}
function themeEditor30(modal,form,m,format,work,summary,core,group,file){
 const originalFormat=m.format,original={...m};let chosen=manualThemes30(m),duration,estimated,episodeDefault,episodePublication,unknown,mode,compositionMode
 const ctx=themeContext330(core.rows());resolveThemes330(original,ctx);if(original[inherited330])chosen=[...original[inherited330].themes]
 const current=()=>work?inheritedFor330({...m,collection:group?.value||'',additionalCollections22:group?.value===m.collection?m.additionalCollections22:[]},ctx):null
 const main=form.querySelector('.ph-main154')||form,side=form.querySelector('.ph-side154')||main
 const th=main.createDiv({cls:'ph-line ph-wide themeEditor30'}),wrap=th.createEl('label');const caption=wrap.createEl('span',{text:'Temas'})
 const choose=wrap.createEl('button');choose.type='button';choose.style.cssText='white-space:normal;height:auto;min-height:30px;width:100%;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;padding:4px 6px'
 const paint=()=>{const inherited=current();choose.disabled=!!inherited;choose.style.opacity=inherited?'1':'';caption.setText(inherited?'Temas Herdados · '+inherited.title:'Temas');if(inherited)chosen=[...inherited.themes];choose.empty();if(!chosen.length){choose.setText('Selecionar Temas');return}for(const t of chosen){const chip=choose.createEl('span',{text:t});chip.style.cssText='color:'+themePalette30[t]+';border:1px solid '+themePalette30[t]+'55;border-radius:9px;padding:1px 6px;font-size:11px;line-height:15px'}}
 const setThemes=ts=>{chosen=manualNames30.filter(t=>ts.includes(t)).slice(0,4);paint()}
 choose.onclick=()=>{if(current())return;themePicker30(modal.app,chosen,ts=>{setThemes(ts);modal.persist?.()},
  {meta:false,max:4,summary9811:product570(format.value)||modal.addEdition700||m.work700&&!m.hub700?'':summary?.value??m.summary})}
 if(work)group?.addEventListener('change',paint)
 else{const row=th.createDiv({cls:'ph-line ph-wide compositionRow352'});row.style.marginTop='6px';mode=formField(row,'Classificação Temática',m.themeMode||'',[['','Automática · '+(collectionThemeMode330(m,ctx.get(file?.path)?.members||[])==='shared'?'Compartilhada':'Individual')],['shared','Compartilhada'],['individual','Individual']]);mode.addEventListener('change',()=>modal.persist?.());const members=ctx.get(file?.path)?.members||[];compositionMode=formField(row,'Composição',m.collectionMode||'',[['',file?'Automática · '+(inferComposition352({...m,collectionMode:''},members)==='serial'?'Sequência':'Independente'):'Automática'],['serial','Sequência Narrativa'],['independent','Obras Independentes']]);compositionMode.addEventListener('change',()=>modal.persist?.())}
 paint()
 const semanticEditor=tagEditor810({modal,th,m,work,group,format,core,ctx,file,compositionMode,mode,summary})
 const summaryRow=summary?.parentElement?.parentElement
 if(summaryRow?.parentElement===main){
  main.insertBefore(th,summaryRow)
  if(work)main.style.setProperty('grid-template-rows',Array.from(main.children,el=>el===summaryRow?'minmax(106px,1fr)':'auto').join(' '),'important')
  else main.addClass('hasThemes30')
 }
 let refresh=()=>{}
 if(work){
  const r=side.createDiv({cls:'ph-line ph-wide durationEditor30'})
  duration=formField(r,'Duração Total Manual (Minutos)',m.durationMinutes??'',null,'number');duration.min='1';duration.step='1';duration.placeholder='Desconhecida'
  const savedDuration=cachedDuration993(m,modal.app)
  if(savedDuration)duration.placeholder=savedDuration.minutes+' min · Wikidata'
  const check=r.createEl('label',{cls:'ph-inlineCheck343'})
  estimated=check343(check);estimated.checked=!!m.durationEstimated
  check.createEl('span',{text:'Duração Aproximada'})
  const extra=r.createDiv({cls:'durationEpisode440'})
  episodeDefault=runtimeEditor440(extra,'Minutos por Episódio',runtime440(m.episodeDurationMinutes,m.episodeDurationEstimated))
  episodePublication=formField(extra,'Exibição',m.episodePublication||'',[['','Automática'],['ongoing','Em Lançamento'],['ended','Encerrada'],['unknown','Desconhecida']])
  const unknownLabel=r.createEl('label',{cls:'ph-inlineCheck343'});unknown=check343(unknownLabel);unknown.checked=m.durationUnknown===true;unknownLabel.createEl('span',{text:'Duração Desconhecida'})
  extra.style.cssText='display:grid;gap:6px'
  refresh=()=>{r.style.setProperty('display',timedFormat30(format.value)?'grid':'none','important');extra.style.setProperty('display',series(format.value)?'grid':'none','important');estimated.disabled=!positive30(duration.value)}
  duration.addEventListener('input',refresh)
  const el=format.element||format;el.addEventListener('change',refresh);el.addEventListener('input',refresh)
  refresh()
 }
 const rows572=main.style.getPropertyValue('grid-template-rows')
 const display570=()=>{
  const product=product570(format?.value||m.format)
  th.style.setProperty('display',product?'none':'','important')
  if(work)main.style.setProperty('grid-template-rows',product?'none':rows572,'important')
 }
 ;(format?.element||format)?.addEventListener?.('change',display570);display570()
 return {
  tags811:semanticEditor,refresh:()=>{refresh();semanticEditor.paint()},
  read:()=>({semanticDraft810:semanticEditor.read(),themes30:chosen,...(!work?{themeMode330:mode.value,collectionMode352:compositionMode.value}:{}),...(work?{duration30:duration.value,estimate30:estimated.checked,episodeMinutes440:episodeDefault.input.value,episodeEstimate440:episodeDefault.estimate.checked,episodePublication440:episodePublication.value,unknown440:unknown.checked}:{})}),
  restore:t=>{semanticEditor.restore(t.semanticDraft810);if(!work&&t.themeMode330!=null)mode.value=t.themeMode330;if(!work&&t.collectionMode352!=null)compositionMode.value=t.collectionMode352;if(Array.isArray(t.themes30))setThemes(t.themes30);if(work){if(t.duration30!=null)duration.value=t.duration30;if(typeof t.estimate30==='boolean')estimated.checked=t.estimate30;if(t.episodeMinutes440!=null)episodeDefault.input.value=t.episodeMinutes440;if(typeof t.episodeEstimate440==='boolean')episodeDefault.estimate.checked=t.episodeEstimate440;if(t.episodePublication440!=null)episodePublication.value=t.episodePublication440;if(typeof t.unknown440==='boolean')unknown.checked=t.unknown440;episodeDefault.refresh();refresh()}semanticEditor.paint()},
  save:meta=>{
   if(product570(meta.format))return
   semanticEditor.save(meta)
   if(work){
    if(series(meta.format)){
     const ep=episodeDefault.read()
     if(ep){meta.episodeDurationMinutes=ep.minutes;meta.episodeDurationEstimated=ep.estimated}else{delete meta.episodeDurationMinutes;delete meta.episodeDurationEstimated}
     if(episodePublication.value)meta.episodePublication=episodePublication.value;else delete meta.episodePublication
    }else for(const key of [...durationKeys440.filter(k=>k!=='durationUnknown'),...durationMapKeys440])delete meta[key]
    if(timedFormat30(meta.format)&&unknown.checked)meta.durationUnknown=true;else delete meta.durationUnknown
   }
   if(work&&timedFormat30(meta.format))saveDuration993(meta,duration.value,estimated.checked,modal.app,original)
   else if(work&&timedFormat30(originalFormat)&&!timedFormat30(meta.format)){delete meta.durationMinutes;delete meta.durationEstimated;delete meta.durationSource30}
   if(work&&current()?.themes.length&&paths222(meta).length===1){if(!file||original.collection!==meta.collection)sync501(meta,current().themes)}
   else if(!work){if(mode.value)meta.themeMode=mode.value;else delete meta.themeMode;if(compositionMode.value)meta.collectionMode=compositionMode.value;else delete meta.collectionMode;syncThemes30(meta,chosen)}else if(!current()){syncThemes30(meta,chosen)}else if(original.collection!==meta.collection)preserveThemes330(meta,original)
  }
 }
}
// 9.7 — Motor Unificado de Afinidades (Huber-Ridge conjunto com Tags TF-IDF).
const tasteWeights313=Object.freeze({favoriteAuthors:40,authors:30,themes:20,recent:10})
const weights400=Object.freeze({favoriteAuthors:15,authors:25,themes:50,recent:10})
const weightKeys352=Object.keys(tasteWeights313)
function validWeights352(w){return !!w&&weightKeys352.every(k=>Number.isInteger(w[k])&&w[k]>=0&&w[k]<=100)&&weightKeys352.reduce((n,k)=>n+w[k],0)===100}
function tasteWeights352(w){return validWeights352(w)?Object.fromEntries(weightKeys352.map(k=>[k,w[k]])):{...weights400}}
function semanticPercent815(w){return Number.isInteger(w?.tags)&&w.tags>=0&&w.tags<=100?w.tags:0}
function manualWeights815(w){const base=validWeights352(w)?tasteWeights352(w):weights400,tags=semanticPercent815(w);return tags?{...base,tags}:base}
// Decaimento suave (meia-vida de 5 anos, piso 0.75) para preservar a evidência histórica.
function historicalWeight313(age,reliability=1){return .75+.25*(Number.isFinite(age)?Math.min(1,Math.max(0,reliability))*2**(-Math.max(0,age)/1825):0)}
function tasteDate312(m,today){
 const todayMs=Date.parse(today+'T12:00:00Z')
 const valid=d=>/^\d{4}-\d\d-\d\d$/.test(String(d||''))&&Number.isFinite(Date.parse(d))&&d<=today
 const manual=typeof m.affinityRatedAt312==='number'&&m.affinityRatedAt312>0?new Date(m.affinityRatedAt312):null
 const explicit=manual&&Number.isFinite(+manual)?[manual.getFullYear(),String(manual.getMonth()+1).padStart(2,'0'),String(manual.getDate()).padStart(2,'0')].join('-'):''
 const consumed=[String(m.finished||''),String(m.date||'')].find(valid)
 const day=valid(explicit)?explicit:consumed
 if(!day)return {day:'',age:Infinity,weight:0,historyWeight:historicalWeight313(Infinity)}
 const age=Math.max(0,Math.round((todayMs-Date.parse(day+'T12:00:00Z'))/86400000))
 const reliability=1
 return {day,age,weight:age>120?0:reliability*2**(-age/45),historyWeight:historicalWeight313(age,reliability)}
}
function validPreferenceThemes315(values){return themeNames30.filter(t=>Array.isArray(values)&&values.includes(t))}
function themePreferenceKeys315(owner){return owner==='partner'?{favorite:'themeFavoritesPartner31',avoided:'themeAvoidedPartner315'}:{favorite:'themeFavorites30',avoided:'themeAvoided315'}}
function themePreferences315(settings,owner='me'){
 const keys=themePreferenceKeys315(owner),avoided=validPreferenceThemes315(settings[keys.avoided])
 return {favorite:validPreferenceThemes315(settings[keys.favorite]).filter(t=>!avoided.includes(t)),avoided}
}
function setThemePreference315(settings,owner,kind,values){
 const keys=themePreferenceKeys315(owner),other=kind==='favorite'?'avoided':'favorite',selected=validPreferenceThemes315(values),previous=themePreferences315(settings,owner)
 settings[keys[kind]]=selected
 settings[keys[other]]=previous[other].filter(t=>!selected.includes(t))
}
function editThemePreference315(core,owner,kind,done){
 const current=themePreferences315(core.settings,owner)
 themePicker30(core.app,current[kind],values=>{
  setThemePreference315(core.settings,owner,kind,values);core.save();done()
 },{meta:true,title:kind==='favorite'?'Temas Favoritos':'Temas Evitados'})
}
function tasteOptions315(settings){
 const me=themePreferences315(settings,'me'),partner=themePreferences315(settings,'partner')
 return {preferred:me.favorite,preferredPartner:partner.favorite,avoided:me.avoided,avoidedPartner:partner.avoided,weights:tasteWeights352(settings.tasteWeights352)}
}
function ownedPendingPenalty970(works,groups,{keyOf=folded,today=date(),durationWorks=works}={}){
 const owner=identities240([...groups,...works]),groupMeta=new Map(groups.map(x=>[x.f.path,x.m])),index=compositionIndex352(durationWorks,groups),pending=new Map()
 const parent=x=>groupMeta.get(paths222(x.m).find(k=>groupMeta.has(k)))
 const authors=x=>[...new Set(authorsOf(x.m.creator||groupMeta.get(serialPath352(x.m,index))?.creator).map(keyOf).filter(Boolean))]
 for(const x of works){
  if(x.m.phExample161)continue
  const m=x.m
  if(collect(m.format)&&m.owned&&!wish25(m)&&normalize(m.status||m.estado)===states[2]&&!future261(parent(x),m,today)){
   const o=owner(m)?'partner':'me',md=oracleType206(m),g=sample352(x,index),ts=manualThemes30(m)
   for(const a of authors(x)){
    const k=o+'|'+a+'|'+md
    if(!pending.has(k))pending.set(k,[])
    pending.get(k).push({g,ts,path:x.f.path})
   }
  }
 }
 return d=>{
  const same=new Set(d.authors.flatMap(a=>(pending.get(d.o+'|'+a+'|'+d.md)||[]).filter(w=>w.g!==d.sample&&w.path!==d.x.f.path&&w.ts.some(t=>d.themes.includes(t))).map(w=>w.g)))
  return Math.min(.24,same.size*.06)
 }
}
// 9.7 — Modelo Unificado: Regressão Huber-Ridge Conjunta (Temas, Autoria, Tags TF-IDF e Interações).
const clamp400=x=>Math.max(0,Math.min(5,x))
const mean400=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:0
const pair400=ts=>ts.flatMap((t,i)=>ts.slice(i+1).map(u=>[t,u].sort().join(' + ')))
const key400=(...xs)=>JSON.stringify(xs)
function predictionSettings400(settings={}){
 return {semantic810:settings.semantic810,semanticIdentity810:{identity500:settings.identity500,syncIds800:settings.syncIds800},...tasteOptions315(settings),mode:'auto',learning410:settings.affinityLearning410}
}
function narrativeSample400(id,rows){
 const time=rows.reduce((s,r)=>s+r.timing.historyWeight,0)
 const day=rows.every(r=>r.reliable)?rows.map(r=>r.timing.day).sort().at(-1):null
 return {id,rows,day,weight:time/rows.length,rating:rows.reduce((s,r)=>s+r.rating*r.timing.historyWeight,0)/time}
}
// A ordem pertence ao vínculo com a coleção serializada, inclusive em vínculos secundários.
function serialOrder1000(m,path){
 if(!path)return null
 const value=m.collection===path?m.volume:extra22(m).find(link=>link.path===path)?.volume
 if(typeof value!=='number'&&typeof value!=='string')return null
 const n=Number(value)
 return Number.isFinite(n)&&n>0?n:null
}
function predictorData400(works,groups,options={}){
 if(works.some(x=>x.m.work700)){works=view700([...works,...groups]).culture.filter(x=>x.m.type==='work'&&(!x.m.work700||x.m.hub700))}
 works=works.filter(cultural570)
 const today=options.today||date(),duration=options.durationWorks||works,keyOf=options.keyOf||folded
 const index=compositionIndex352(duration,groups),meta=new Map(groups.map(x=>[x.f.path,x.m])),owner=identities240([...groups,...duration,...works]),length=collectionLengthOf319(duration,groups,true)
 const registry810=options.semantic810
 const tagged810=registry810&&Object.keys(registry810).length
 const assignments810=tagged810?semanticMap810(works,groups,registry810):new Map()
 const stable810=x=>x.id||options.semanticIdentity810?.syncIds800?.[x.f.path]||ref500(x.m,x.f,options.semanticIdentity810)
 const sampleIds810=tagged810?new Map(groups.map(g=>[g.f.path,stable810(g)])):new Map()
 const describe=x=>{
  const m=x.m,serial=serialPath352(m,index),o=owner(m)?'partner':'me',md=oracleType206(m)
  const themes=[...new Set(manualThemes30(m))].sort(),authors=[...new Set(authorsOf(m.creator||meta.get(serial)?.creator).map(keyOf).filter(Boolean))].sort()
  const raw=rating170(m.rating),state=normalize(m.storedStatus320||m.status||m.estado)
  const timing=tasteDate312(state===states[2]&&!m.affinityRatedAt312?{...m,date:'',finished:''}:m,today)
  const reliable=!!timing.day
  if(!reliable){timing.historyWeight=.85;timing.weight=0}
  const concepts810=[...new Set(assignments810.get(x.f.path)||[])].sort()
  return {x,o,concepts810,narrative810:tagged810?(sampleIds810.get(serial)||m.work700||stable810(x)):null,md,section:'sec:'+authorSection203(m),sample:sample352(x,index),serial1000:serial||null,order1000:serialOrder1000(m,serial),themes,authors,size:length(x),rating:raw||null,timing,reliable,future:future261(meta.get(paths222(m).find(k=>meta.has(k))),m,today)}
 }
 const byPath=new Map(),groupsByOwner={me:new Map(),partner:new Map()}
 for(const x of works){
  if(x.m.phExample161)continue
  if(byPath.has(x.f.path))continue
  const d=describe(x);byPath.set(x.f.path,d)
  if(d.rating===null||d.future)continue
  const group=groupsByOwner[d.o].get(d.sample)||[]
  group.push(d);groupsByOwner[d.o].set(d.sample,group)
 }
 const samples={me:[],partner:[]}
 for(const o of ['me','partner'])for(const [id,rows] of groupsByOwner[o])samples[o].push(narrativeSample400(id,rows))
 for(const o of ['me','partner'])samples[o].sort((a,b)=>String(a.id).localeCompare(String(b.id)))
 return {samples,describe:x=>byPath.get(x.f.path)||describe(x),byPath,today,registry810}
}
// Chaves rápidas sem JSON.stringify/parse no loop interno.
const fKey970=(kind,label)=>kind+'|'+label
function parseKey970(k){
 const i=k.indexOf('|'),kind=k.slice(0,i),rest=k.slice(i+1)
 if(kind==='mt'){const j=rest.indexOf('|');return ['mediumTheme',[rest.slice(0,j),rest.slice(j+1)]]}
 const map={m:'media',t:'theme',a:'author',g:'tag',p:'pair'}
 return [map[kind]||kind,rest]
}
function tagVector970(concepts,tagDF,N,registry){
 if(!concepts?.length||!tagDF?.size)return []
 const raw=new Map()
 for(const id of new Set(concepts)){
  if((tagDF.get(id)||0)>=2)raw.set(id,1)
  // Propagação suave de tags mais abrangentes (parents) quando presentes no vocabulário.
  const parents=registry?.[id]?.parents
  if(parents)for(const pid of Object.keys(parents)){
   const can=registry[pid]?.mergedInto?canonical810(pid,registry):pid
   if((tagDF.get(can)||0)>=2&&!raw.has(can))raw.set(can,.35)
  }
 }
 if(!raw.size)return []
 const entries=[]
 let sq=0
 for(const [id,mult] of raw){
  const w=mult*Math.log(1+N/(tagDF.get(id)||1))
  entries.push([id,w]);sq+=w*w
 }
 const norm=Math.sqrt(sq||1)
 return entries.map(([id,w])=>[id,w/norm])
}
const themesWithSize970=d=>d.size&&!d.themes.includes(d.size)?[...d.themes,d.size]:d.themes
function features400(d,tagDF=null,N=0,registry=null,includeTags=true){
 const v=new Map()
 const t=themesWithSize970(d),ts=Math.sqrt(t.length||1),pairs=pair400(t),ps=Math.sqrt(pairs.length||1)
 for(const name of t)v.set('t|'+name,1/ts)
 for(const name of pairs)v.set('p|'+name,1/ps)
 if(includeTags&&tagDF&&d.concepts810?.length){
  for(const [id,w] of tagVector970(d.concepts810,tagDF,N,registry))v.set('g|'+id,w)
 }
 return v
}
const fitMemo500=new Map()
function fitCached500(samples,owner,registry=null){
 const regSig=registry?Object.keys(registry).sort().map(k=>[k,registry[k]?.mergedInto||'',registry[k]?.parents?Object.keys(registry[k].parents).sort():[]]):null
 const signature=hash141(JSON.stringify([regSig,samples.map(s=>[s.id,s.rating,s.weight,s.rows.map(r=>[r.themes,r.size,r.timing.historyWeight,r.concepts810,r.narrative810,r.authors,r.rating])])]))
 const cached=fitMemo500.get(owner)
 if(cached?.signature===signature)return {...cached.model,samples,observations:cached.model.observations.map((x,i)=>({...x,sample:samples[i]}))}
 const model=fit400(samples,registry)
 fitMemo500.set(owner,{signature,model:{...model,samples:[],observations:model.observations.map(({sample,...rest})=>rest)}})
 return model
}
function fit400(samples,registry=null){
 const N=samples.length,tagDF=new Map()
 for(const s of samples){
  const seen=new Set()
  for(const r of s.rows)for(const id of r.concepts810||[]){
   seen.add(id)
   const parents=registry?.[id]?.parents
   if(parents)for(const pid of Object.keys(parents))seen.add(registry[pid]?.mergedInto?canonical810(pid,registry):pid)
  }
  for(const id of seen)tagDF.set(id,(tagDF.get(id)||0)+1)
 }
 const support=new Map(),themeSupport=new Map(),authorSupport=new Map()
 const count=(m,k)=>m.set(k,(m.get(k)||0)+1)
 const observations=samples.map(sample=>{
  const f=new Map(),total=sample.rows.reduce((s,r)=>s+r.timing.historyWeight,0),ts=new Set()
  for(const row of sample.rows){
   for(const t of themesWithSize970(row))ts.add(t)
   for(const [k,v] of features400(row,tagDF,N,registry,true))f.set(k,(f.get(k)||0)+v*row.timing.historyWeight/total)
  }
  for(const k of f.keys())count(support,k)
  for(const t of ts)count(themeSupport,t)
  return {sample,f,y:sample.rating,w:sample.weight,irlsW:1}
 })
 // Interações temáticas exigem evidência conjunta e contrastante, e só entram com N>=30.
 const supported=k=>{
  const n=support.get(k)||0
  if(k.startsWith('p|')){
   if(N<30)return false
   const [a,b]=k.slice(2).split(' + ')
   return n>=3&&(themeSupport.get(a)||0)-n>=2&&(themeSupport.get(b)||0)-n>=2
  }
  if(k.startsWith('g|'))return n>=2
  return n>=1
 }
 // Encolhimento adaptativo ao tamanho do perfil: protege perfis esparsos (N < 25) contra sobreajuste.
 const regScale=N<25?1+15/Math.max(1,N):1
 const baseLambda={t:4.0,g:7.5,p:14.0}
 const columns=new Map()
 observations.forEach((r,i)=>{for(const [k,v] of r.f)if(supported(k)){if(!columns.has(k))columns.set(k,[]);columns.get(k).push([i,v])}})
 const keys=[...columns.keys()].sort(),kinds=keys.map(k=>k.slice(0,k.indexOf('|')))
 const coefArr=new Float64Array(keys.length)
 const colList=keys.map(k=>columns.get(k))
 const mass=observations.reduce((s,r)=>s+r.w,0)
 let base=(observations.reduce((s,r)=>s+r.y*r.w,0)+3.5*3)/(mass+3)
 const residual=observations.map(r=>r.y-base)
 // Perda Huber via IRLS (delta = 0.75): protege coeficientes contra outliers extremos.
 const huberDelta=.75,outerIters=N>=12?5:1
 for(let outer=0;outer<outerIters;outer++){
  if(outer>0){
   for(let i=0;i<observations.length;i++){
    const ar=Math.abs(residual[i])
    observations[i].irlsW=ar<=huberDelta?1:huberDelta/ar
   }
  }
  for(let pass=0;pass<36;pass++){
   let wMass=0,wRes=0
   for(let i=0;i<observations.length;i++){const wi=observations[i].w*observations[i].irlsW;wMass+=wi;wRes+=wi*residual[i]}
   const shift=(wRes+3*(3.5-base))/(wMass+3)
   base+=shift;for(let i=0;i<residual.length;i++)residual[i]-=shift
   let maxChange=Math.abs(shift)
   for(let j=0;j<keys.length;j++){
    const old=coefArr[j],col=colList[j],lam=(baseLambda[kinds[j]]||5)*regScale
    let num=0,den=lam
    for(let c=0;c<col.length;c++){const [i,v]=col[c],wi=observations[i].w*observations[i].irlsW;num+=wi*v*(residual[i]+old*v);den+=wi*v*v}
    const next=num/den,diff=next-old
    coefArr[j]=next;if(Math.abs(diff)>maxChange)maxChange=Math.abs(diff)
    for(let c=0;c<col.length;c++)residual[col[c][0]]-=diff*col[c][1]
   }
   if(maxChange<.00001)break
  }
 }
 // Recentragem do intercepto na média ponderada: garante viés ~0 mantendo o ganho de ordenação da perda Huber.
 if(mass>0){
  const meanShift=(residual.reduce((s,r,i)=>s+r*observations[i].w,0)+3*(3.5-base))/(mass+3)
  base+=meanShift
  for(let i=0;i<residual.length;i++)residual[i]-=meanShift
 }
 const coefficients=new Map(),colMass=new Map()
 for(let j=0;j<keys.length;j++){
  const k=keys[j],lam=(baseLambda[kinds[j]]||5)*regScale
  coefficients.set(k,coefArr[j])
  let h=lam;for(const [i,v] of colList[j])h+=observations[i].w*v*v
  colMass.set(k,h)
 }
 // Estatísticas de risco calibrado global (independente de mídia) e desvio residual empírico.
 const resSq=observations.reduce((s,r,i)=>s+r.w*residual[i]*residual[i],0)
 const residualSD=mass>4?Math.max(.55,Math.min(1.15,Math.sqrt(resSq/mass))):.85
 let allLowW=0
 for(const obs of observations)allLowW+=obs.w*(obs.y<=2.5?1:0)
 const globalLow=(allLowW+1)/(mass+4),mediaLow=new Map()
 // Uma nota por narrativa da autoria, com a mesma unidade de authorAverage340.
 const authorTotals=new Map()
 for(const sample of samples){
  const buckets=new Map()
  for(const row of sample.rows)for(const key of row.authors){
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(row.rating)
  }
  for(const [key,ratings] of buckets){
   count(authorSupport,key)
   authorTotals.set(key,(authorTotals.get(key)||0)+mean400(ratings))
  }
 }
 const model={base,coefficients,support,themeSupport,authorSupport,authorTotals,colMass,tagDF,N,registry,samples,observations,residual,mass,residualSD,globalLow,mediaLow}
 model.context600=evidence600(model);return model
}
// Recência só na ordem. A confiança continua usando a similaridade histórica.
function recentWeight975(d,r){
 if(!r.timing.weight)return 0
 const overlap=(a,b)=>a.filter(v=>b.includes(v)).length/(new Set([...a,...b]).size||1)
 const themes=x=>x.themes.filter(t=>t!=='Curto'&&t!=='Longo')
 const author=d.authors.some(k=>r.authors.includes(k))?1:0
 const similarity=.45*overlap(themes(d),themes(r))+.30*overlap(d.concepts810||[],r.concepts810||[])+.25*author
 if(similarity<.25)return 0
 const m=r.x.m
 const abandoned=normalize(m.storedStatus320||m.status||m.estado)===states[4]
 return similarity*r.timing.weight*(abandoned ? .5 : 1)
}
function similarity400(d,other){
 const common=(a,b)=>a.filter(v=>b.includes(v)).length
 const td=themesWithSize970(d),to=themesWithSize970(other)
 const intersect=common(td,to),union=new Set([...td,...to]).size
 const theme=union?intersect/union:0
 const tInt=common(d.concepts810||[],other.concepts810||[]),tUni=new Set([...(d.concepts810||[]),...(other.concepts810||[])]).size
 const tags=tUni?tInt/tUni:0
 return Math.min(1,.65*theme+.35*tags)
}
// Oito narrativas de referência na média do perfil limitam o peso de uma nota isolada.
function authorEffect970(model,key){
 const n=model.authorSupport.get(key)||0
 return n?(model.authorTotals.get(key)-model.base*n)/(n+8):0
}
function declared400(d,options,model=null){
 const fav=new Set(d.o==='partner'?options.preferredPartner||[]:options.preferred||[])
 const avoid=new Set(d.o==='partner'?options.avoidedPartner||[]:options.avoided||[])
 const tags=themesWithSize970(d)
 // Prior bayesiano suave: orienta temas novos (inclusive Curto/Longo) e encolhe automaticamente conforme o histórico cresce.
 const thematic=tags.length?mean400(tags.map(t=>{
  const sign=avoid.has(t)?-1:fav.has(t)?1:0
  if(!sign)return 0
  const n=model?.themeSupport?.get(t)||0
  return sign*.28/(1+n/4)
 })):0
 // Isolamento estrito de perfis: stars12 pertence a 'me'; 'partner' usa apenas favoriteAuthorOfPartner se fornecido.
 const favAuthors=d.o==='partner'?(options.favoriteAuthorOfPartner?d.authors.filter(a=>options.favoriteAuthorOfPartner(a)):[]):d.authors.filter(a=>options.favoriteAuthorOf?.(a))
 const favorite=favAuthors.length?mean400(favAuthors.map(a=>.28/(1+(model?.authorSupport?.get(a)||0)/3))):0
 return {thematic,favorite}
}
function riskEstimate970(model,d,score){
 if(model.samples.length<8)return {risk:null,penalty:0}
 const z=(2.5-score)/(model.residualSD||.85)
 const sig=1/(1+Math.exp(-1.7*z))
 const risk=Math.max(0,Math.min(1,.7*sig+.3*model.globalLow))
 const penalty=Math.min(.35,Math.max(0,risk-model.globalLow)*1.4)
 return {risk,penalty}
}
// Uma previsão por obra. Só volumes anteriores da mesma sequência podem
// deslocar a nota. O ajuste não entra no treino, na base ou na recência.
function continuity1000(d,sample,before){
 if(!sample||!d.serial1000||d.rating!=null||!d.order1000)return null
 const rows=sample.rows.filter(r=>r.o===d.o&&r.serial1000===d.serial1000&&
  r.order1000>0&&r.order1000<d.order1000&&r.x.f.path!==d.x.f.path&&
  (!d.x.id||d.x.id!==r.x.id)&&r.timing.day&&!r.future)
 if(!rows.length)return null
 const n=rows.length,mean=narrativeSample400(sample.id,rows).rating
 const average=mean400(rows.map(r=>r.rating))
 const variance=mean400(rows.map(r=>(r.rating-average)**2))
 const last=rows.reduce((day,r)=>r.timing.day>day?r.timing.day:day,'')
 const recent=[],older=[]
 for(const r of rows)(r.timing.day===last?recent:older).push(r.rating)
 const change=older.length?Math.abs(mean400(recent)-mean400(older)):0
 const weight=Math.min(.8,n/(n+2))/(1+variance)/(1+change)
 return {n,weight,mean,before,fixed:(before+mean)/2,delta:weight*(mean-before)}
}
// 10.1 · Uma referência por coleção. O segundo cálculo só alimenta o diagnóstico.
const vectors1010=new WeakMap()
function vector1010(d,registry){
 const cached=vectors1010.get(d)
 if(cached&&cached.registry===registry)return cached
 const tags=new Set(d.concepts810||[]),axes=new Map()
 for(const id of tags){
  const axis=tagAxis940(registry?.[id]||{name:''},id)
  if(!axes.has(axis))axes.set(axis,new Set())
  axes.get(axis).add(id)
 }
 const v={tags,axes,registry,themes:new Set(d.themes),authors:new Set(d.authors)}
 vectors1010.set(d,v)
 return v
}
function overlap1010(a,b,axes=false){
 if(!a.size||!b.size)return 0
 let common=0,total=0
 for(const key of a.keys())if(b.has(key)){
  common++
  if(axes)total+=overlap1010(a.get(key),b.get(key))
 }
 return (axes?total:common)/(a.size+b.size-common)
}
function discovery1010(model,d,initial,compare){
 if(d.rating!=null||!d.x?.f)return null
 const target=vector1010(d,model.registry),best=[{},{}],paths=paths222(d.x.m)
 function offer(slot,value,r,group){
  const score=Math.round(value*1e9)
  if(score<350000000||score<slot.score)return
  if(score===slot.score){
   if(slot.group!==group)slot.tied=true
   else {slot.sum+=r.rating;slot.count++}
  }else Object.assign(slot,{score,group,sum:r.rating,count:1,ref:r,tied:false})
 }
 for(const sample of model.samples){
  for(const r of sample.rows){
   if(r.o!==d.o||r.future||!r.x?.f||r.rating==null)continue
   const groups=paths222(r.x.m)
   if(r.x.f.path===d.x.f.path||groups.some(p=>paths.includes(p))||
    (d.serial1000&&d.serial1000===r.serial1000))return null
   const v=vector1010(r,model.registry)
   const shared=.30*overlap1010(target.themes,v.themes)+
    (r.authors.some(a=>target.authors.has(a))?.15:0)
   const group=groups[0]||r.x.f.path
   offer(best[0],shared+.55*overlap1010(target.tags,v.tags),r,group)
   if(compare)offer(best[1],shared+.55*overlap1010(target.axes,v.axes,true),r,group)
  }
 }
 function score(slot){
  if(!slot.count||slot.tied||slot.sum/slot.count<3)return initial
  return (initial+slot.sum/slot.count)/2
 }
 const slot=best[0],value=score(slot)
 return {original:initial,bidirectional:value,...(compare?{multidimensional:score(best[1])}:{}),
  ...(value!==initial?{reference:slot.ref.x.m.title||slot.ref.x.f.basename,count:slot.count,similarity:slot.score/1e9,mean:slot.sum/slot.count,delta:value-initial}:{})}
}
function predict400(model,d,options={}){
 const includeTags=!options.semanticOff810
 const f=features400(d,model.tagDF,model.N,model.registry,includeTags)
 const entries=[],groups={media:0,themes:0,authors:0,favoriteAuthors:0,recent:0}
 const declared=declared400(d,options,model)
 const tagParts=[]
 let tagDelta=0,leverage=0
 for(const [k,v] of f){
  const [kind,label]=parseKey970(k),coefficient=model.coefficients.get(k)||0
  const delta=v*coefficient
  const h=model.colMass?.get(k);if(h)leverage+=v*v/h
  if(kind==='tag'){
   tagDelta+=delta
   if(Math.abs(delta)>1e-6)tagParts.push({id:label,n:model.tagDF?.get(label)||0,delta})
   continue
  }
  groups.themes+=delta
  if(Math.abs(delta)>.0001)entries.push({kind,label,delta,n:model.support.get(k)||0})
 }
 groups.themes+=declared.thematic
 const ratedAuthors=d.authors.filter(key=>model.authorSupport.has(key))
 for(const key of ratedAuthors){
  const n=model.authorSupport.get(key)
  const average=model.authorTotals.get(key)/n
  const delta=authorEffect970(model,key)/ratedAuthors.length
  groups.authors+=delta
  entries.push({kind:'author',label:key,delta,n,average})
 }
 groups.favoriteAuthors=declared.favorite
 if(declared.favorite)entries.push({kind:'favorite',label:'Autor favorito',delta:declared.favorite,n:0})
 if(Math.abs(declared.thematic)>.0001)entries.push({kind:'preference',label:'Temas declarados',delta:declared.thematic,n:0})
 // Sinais de vizinhança e momento recente (mantidos fora da nota prevista para evitar ruído no score).
 let effective=0,similar=0,phaseMass=0,phaseSignal=0,serialSample=null
 model.observations.forEach((obs,i)=>{
  if(d.serial1000&&obs.sample.id===d.serial1000)serialSample=obs.sample
  const s=Math.max(0,...obs.sample.rows.map(r=>similarity400(d,r)))
  if(s>.20){similar++;effective+=s*obs.w}
  if(options.staticValidation)return
  const w=Math.max(0,...obs.sample.rows.map(r=>recentWeight975(d,r)))
  phaseMass+=w
  phaseSignal+=w*Math.max(-.75,Math.min(.75,model.residual[i]))
 })
 const recentMomentum=options.staticValidation?0:Math.max(-.15,Math.min(.15,phaseSignal/(phaseMass+3)))
 groups.recent=recentMomentum
 if(Math.abs(recentMomentum)>.0001)entries.push({kind:'recent',label:'Interesses recentes',delta:recentMomentum,n:similar})
 const rawWithoutTags=model.base+groups.themes+groups.authors+groups.favoriteAuthors
 const before=clamp400(rawWithoutTags)
 const initial=clamp400(rawWithoutTags+tagDelta)
 const appliedTagDelta=initial-before
 let semantic810
 if(includeTags&&tagParts.length&&Math.abs(appliedTagDelta)>1e-6){
  const scale=tagDelta?appliedTagDelta/tagDelta:1
  semantic810={delta:appliedTagDelta,before,weight:1,parts:tagParts.map(p=>({...p,delta:p.delta*scale}))}
  groups.semantic810=appliedTagDelta
  entries.push({kind:'semantic810',label:'Tags',delta:appliedTagDelta,n:tagParts.length})
 }
 const continuity=continuity1000(d,serialSample,initial)
 const discovery=continuity||serialSample?null:discovery1010(model,d,initial,options.compare1010)
 const score=continuity?clamp400(initial+continuity.delta):(discovery?.bidirectional??initial)
 if(discovery?.delta){
  groups.similarity1010=discovery.delta
  entries.push({kind:'similarity1010',label:'Obras Semelhantes',delta:discovery.delta,n:discovery.count})
 }
 if(continuity){
  groups.continuity1000=continuity.delta
  entries.push({kind:'continuity1000',label:'Histórico da Coleção',delta:continuity.delta,n:continuity.n,average:continuity.mean})
 }
 // Ordenação (rankScore) combina nota prevista + momento recente, sem contaminar a nota prevista exibida.
 const rankScore=clamp400(score+recentMomentum)
 const {risk,penalty:purchaseRisk600}=riskEstimate970(model,d,score)
 const allThemes=themesWithSize970(d)
 const knownThemes=allThemes.length?allThemes.filter(t=>model.themeSupport?.has(t)).length/allThemes.length:0
 const knownTags=d.concepts810?.length?d.concepts810.filter(id=>(model.tagDF?.get(id)||0)>=2).length/d.concepts810.length:0
 const coverage=Math.max(knownThemes,knownTags)
 const confidence=model.samples.length>=15&&effective>=5&&similar>=6&&coverage>=.6&&leverage<.45?'Alta':model.samples.length>=6&&effective>=1.8&&similar>=2?'Moderada':'Limitada'
 const positive=entries.filter(r=>r.delta>.025&&r.kind!=='recent').sort((a,b)=>b.delta-a.delta)
 const lead=positive[0],reason=lead?(lead.kind==='similarity1010'?'Obras Semelhantes':lead.kind==='continuity1000'?'Histórico da Coleção':lead.kind==='author'?'Autor Bem Avaliado':lead.kind==='favorite'?'Autor Favorito':lead.kind==='preference'?'Temas Favoritos':lead.kind==='pair'?'Sinergia Temática':lead.kind==='semantic810'?'Afinidade por Tags':'Afinidade Temática'):'Sem Afinidade Forte'
 return {score,rankScore,engine:'unified',...(continuity?{continuity1000:continuity}:{}),...(discovery?{discovery1010:discovery}:{}),...(semantic810?{semantic810}:{}),risk600:risk,purchaseRisk600,interest600:recentMomentum,qualifies:score>=3.65&&positive.length>0,reason,confidence,effective,similar,base:model.base,contributions:groups,entries:entries.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)),samples:model.samples.length,owner:d.o,media:d.md,sample:d.sample,authorKeys:d.authors}
}
const default410='unified'
const candidates410={unified:0}
const labels410={unified:'Unificado 9.7',adaptive:'Adaptativo (Legado)',author6:'Autoral (Legado)',context6:'Contextual (Legado)',ridge:'Estrutural (Legado)',hybrid:'Híbrido (Legado)',neighbors:'Similaridade (Legado)'}
const high410=4.25
const engines600=['unified']
const all600=['unified']
const legacyEngines970=['unified','adaptive','author6','context6','ridge','hybrid','neighbors']
const validCandidate410=k=>legacyEngines970.includes(k)

function evidence600(model){
 const stats=new Map(),mean=mean400(model.samples.map(s=>s.rating))
 for(const [i,s] of model.samples.entries()){
  const keys=new Set()
  for(const d of s.rows){
   for(const t of [...d.themes,...(d.size?[d.size]:[])])keys.add(fKey970('t',t))
   for(const t of d.themes)keys.add(fKey970('mt',d.md+'|'+t))
   for(const t of pair400(d.themes))keys.add(fKey970('p',t))
   keys.add(fKey970('m',d.md))
  }
  for(const k of keys){
   const a=stats.get(k)||{n:0,sum:0,sq:0,err:0,low:0}
   a.n++;a.sum+=s.rating;a.sq+=s.rating*s.rating;a.err+=model.residual[i];a.low+=Number(s.rating<=2.5)
   stats.set(k,a)
  }
 }
 for(const a of stats.values()){
  a.avg=a.sum/a.n;a.sd=Math.sqrt(Math.max(0,a.sq/a.n-a.avg*a.avg))
  a.residual=a.err/(a.n+12)
 }
 return {stats,mean}
}
function engine600(){return 'unified'}
const evidenceMemo810=new WeakMap()
function semanticEvidence810(model){
 if(evidenceMemo810.has(model))return evidenceMemo810.get(model)
 const map=new Map()
 for(const s of model.samples){
  const counts=new Map()
  for(const r of s.rows)for(const id of new Set(r.concepts810||[]))counts.set(id,(counts.get(id)||0)+1)
  for(const [id,count] of counts){
   const t=map.get(id)||{n:0,mass:0,sum:0}
   const weight=count/s.rows.length
   t.n++;t.mass+=weight;t.sum+=weight*s.rating
   map.set(id,t)
  }
 }
 for(const t of map.values())t.mean=t.sum/t.mass
 evidenceMemo810.set(model,map)
 return map
}
function semanticIndex815(model){
 const stats=semanticEvidence810(model),families=new Map()
 for(const [id,t] of stats)if(t.n>=2&&t.mass>=1)families.set(id,[id])
 return {stats,families}
}
function semanticCalibration810(model){
 const supported=model.tagDF?[...model.tagDF.values()].filter(n=>n>=2).length:0
 return {unified:{strength:supported?1:0,n:model.samples.length,covered:model.samples.filter(s=>s.rows.some(r=>r.concepts810?.some(id=>(model.tagDF?.get(id)||0)>=2))).length,joint970:true}}
}
function semanticSummary815(model,options={},owner='me'){
 const stats=semanticEvidence810(model)
 const supportedTags=model.tagDF?[...model.tagDF.values()].filter(n=>n>=2).length:0
 const count=check=>model.samples.filter(s=>s.rows.some(r=>r.concepts810?.some(check))).length
 return {mode:'auto',engine:'unified',samples:model.samples.length,tagged:count(()=>true),
  supported:count(id=>(model.tagDF?.get(id)||0)>=2),seenTags:stats.size,supportedTags,
  weight:supportedTags?1:0,calibration:semanticCalibration810(model).unified}
}
function excludedModel810(samples,omit,registry=null){
 return fit400(samples.filter(s=>s.id!==omit),registry)
}
function explainSemantic810(body,result,settings){
 if(!result.semantic810?.parts?.length){
  if(result.tagNote815)body.createEl('small',{text:result.tagNote815})
  return
 }
 const block=body.createDiv({cls:'affinityBlock401'})
 block.createEl('h4',{text:'Tags e Afinidades'})
 for(const t of [...result.semantic810.parts].sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))){
  const line=block.createDiv({cls:'affinityError401'}),left=line.createDiv()
  left.createEl('strong',{text:titleCase252(settings?.semantic810?.[t.id]?.name||t.id)})
  left.createEl('small',{text:t.n+' narrativas avaliadas'})
  const precision=Math.abs(t.delta)<.005?3:2
  line.createEl('strong',{text:affinitySigned401(t.delta,precision)}).style.color=affinityInk401(t.delta,precision)
 }
}
function predictions410(model,d,options={}){
 const structural=predict400(model,d,options)
 const p={score:structural.score,rank:structural.rankScore,delta:0,interest:structural.interest600||0,semantic810:structural.semantic810}
 const info={risk:structural.risk600,penalty:structural.purchaseRisk600||0,signs:{},interest:structural.interest600||0}
 return {structural,result:{unified:p},info}
}
function activeCandidate410(){return 'unified'}
function predict410(model,d,options={}){return predict400(model,d,options)}
function auc410(items,score){
 const high=items.filter(r=>r.actual>=high410),low=items.filter(r=>r.actual<high410)
 if(!high.length||!low.length)return null
 let wins=0
 for(const a of high)for(const b of low){const diff=score(a)-score(b);wins+=Math.abs(diff)<1e-9?.5:Number(diff>0)}
 return wins/(high.length*low.length)
}
function metrics410(items,score,rank=score){
 if(!items.length)return null
 const errors=items.map(r=>score(r)-r.actual),auc=auc410(items,rank)
 const n=Math.max(1,Math.ceil(items.length*.2)),ordered=[...items].sort((a,b)=>rank(b)-rank(a)),threshold=rank(ordered[n-1])
 const above=ordered.filter(r=>rank(r)>threshold+1e-9),ties=ordered.filter(r=>Math.abs(rank(r)-threshold)<=1e-9)
 const topHigh=(above.filter(r=>r.actual>=high410).length+(n-above.length)*mean400(ties.map(r=>Number(r.actual>=high410))))/n
 return {n:items.length,mae:mean400(errors.map(Math.abs)),bias:mean400(errors),auc,topN:n,topHigh}
}
function learningProfile410(ledger,o){
 const p=ledger?.profiles?.[o]
 return ledger?.v===1&&p&&Number.isInteger(p.total)&&p.total>=0&&Array.isArray(p.pending)&&Array.isArray(p.resolved)&&Array.isArray(p.seen)?p:{active:'unified',checkpoint:0,total:0,pending:[],resolved:[],seen:[],changes:[]}
}
const learningKey410=(o,path)=>hash141('affinity410|'+o+'|'+path)
const scoreValid410=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=5
function validForecast410(r){
 return r&&Number.isFinite(r.capturedAt)&&r.capturedAt>0&&(scoreValid410(r.displayed)||scoreValid410(r.predictions?.unified?.score))
}
const comparable600=r=>validForecast410(r)&&scoreValid410(r.actual)&&scoreValid410(r.predictions?.unified?.score)
// Métricas pareadas. Cada candidato precisa dos mesmos alvos e da mesma nota observada.
function comparison1000(rows){
 const valid=rows.filter(t=>typeof t.continuation==='boolean'&&scoreValid410(t.actual)&&t.actual>0&&[t.score,t.before,t.fixed].every(scoreValid410))
 function segment(xs){
  const n=xs.length
  const mae=(key,items=xs)=>items.length?mean400(items.map(t=>Math.abs(t[key]-t.actual))):null
  const hits=(key,test)=>{
   const actual=xs.filter(t=>test(t.actual)).length,predicted=xs.filter(t=>test(t[key])).length
   const tp=xs.filter(t=>test(t.actual)&&test(t[key])).length
   return {actual,predicted,tp,fp:predicted-tp,fn:actual-tp}
  }
  const confidence={}
  for(const label of ['Alta','Moderada','Limitada']){
   const band=xs.filter(t=>t.confidence===label)
   confidence[label]={n:band.length,mae:mae('score',band),hit:band.filter(t=>Math.abs(t.score-t.actual)<=.5).length}
  }
  const tails=key=>({excellent:hits(key,x=>x>=4.5),low:hits(key,x=>x<=2.5)})
  return {n,mae:mae('score'),before:mae('before'),fixed:mae('fixed'),...tails('score'),confidence,
   controls:{before:tails('before'),fixed:tails('fixed')}}
 }
 const paired=valid.filter(t=>!t.continuation&&t.discovery1010&&
  ['original','bidirectional','multidimensional'].every(k=>Number.isFinite(t.discovery1010[k])&&t.discovery1010[k]>=.5&&t.discovery1010[k]<=5))
 const compare=key=>segment(paired.map(t=>({...t,score:t.discovery1010[key],before:t.discovery1010.original,fixed:t.discovery1010.multidimensional})))
 const discovery1010={n:paired.length}
 for(const key of ['original','bidirectional','multidimensional']){
  const {mae,excellent,low}=compare(key)
  discovery1010[key]={mae,excellent,low}
 }
 return {all:segment(valid),novas:{...segment(valid.filter(t=>!t.continuation)),discovery1010},continuacoes:segment(valid.filter(t=>t.continuation))}
}
function started1000(m){
 return normalize(m.storedStatus320||m.status||m.estado)!==states[2]||!!(m.started||m.finished||+m.position>0||+m.completionPercent>0||m.completedBefore20)
}
function observedAfter1000(prior,m,now){
 const at=Number.isFinite(m.affinityRatedAt312)&&m.affinityRatedAt312>0?m.affinityRatedAt312:m.ratedAt625
 if(!Number.isFinite(at)||at<=prior.capturedAt||at>now)return null
 // O relógio de gravação não deve converter uma entrada retrospectiva em previsão futura.
 const t=new Date(prior.capturedAt),day=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')
 if([m.started,m.finished,m.date].some(v=>/^\d{4}-\d\d-\d\d$/.test(String(v||''))&&v<day))return null
 return at
}
function advanceLearning410(data,ledger,options={},now=Date.now()){
 const next={v:1,profiles:{}}
 for(const o of ['me','partner']){
  const old=learningProfile410(ledger,o),p={...old,active:'unified',generation600:97,pending:[],resolved:[...old.resolved],seen:[...old.seen],changes:[...(old.changes||[])]}
  const known=new Set(p.seen),byWork=new Map()
  const seenWorks=new Set([...(old.seen1000||[]),...old.resolved.map(r=>r.work)])
  for(const d of data.byPath.values())if(d.o===o){
   const group=learningKey410(o,d.sample),work=learningKey410(o,d.x.f.path)
   byWork.set(work,{d,group,work})
  }
  const pending=new Map(old.pending.filter(validForecast410).map(r=>[r.work,r]))
  const eligible=[],series=new Map(data.samples[o].filter(s=>s.rows.some(r=>r.serial1000)).map(s=>[s.id,hash141(JSON.stringify(s.rows.map(r=>[r.order1000,r.rating,r.timing.day])))]))
  for(const entry of byWork.values()){
   const {work,group,d}=entry,prior=pending.get(work),m=d.x.m
   if(d.rating!==null){
    if(!seenWorks.has(work)&&prior&&prior.group===group){
     const at=observedAfter1000(prior,m,now)
     if(at&&(!known.has(group)||prior.validation1000)) {
      p.resolved.push({...prior,year600:new Date(at).getFullYear(),actual:d.rating,ratedAt:at,observedAt:now})
      p.total++
     }
    }
    known.add(group)
    seenWorks.add(work)
    continue
   }
   // Um avulso já registrado antes da migração não vira descoberta ao limpar a nota.
   if(seenWorks.has(work)||(!d.serial1000&&known.has(group)))continue
   if(started1000(m)||prior?.frozen1000){
    // A primeira atividade congela a previsão. Sem previsão anterior não há par.
    if(prior&&prior.group===group)p.pending.push(prior.frozen1000?prior:{...prior,frozen1000:true})
    else seenWorks.add(work)
   }else if(!d.future)eligible.push(entry)
  }
  p.seen=[...known].sort()
  p.seen1000=[...seenWorks].sort()
  const modelSize=data.samples[o].length
  const training810=data.samples[o].some(s=>s.rows.some(d=>d.concepts810?.length))
   ?hash141(JSON.stringify(data.samples[o].map(s=>s.rows.map(d=>[d.narrative810,d.rating,d.timing.day,d.themes,d.authors,d.md,d.size,d.concepts810])))):null
  let model=null,untagged=null
  for(const {d,group,work} of eligible){
   const prior=pending.get(work)
   const signature=hash141(JSON.stringify([1010,d.order1000,d.serial1000?series.get(d.sample):null,d.size,declared400(d,options),d.md,d.themes,d.authors,...(d.concepts810?.length?[d.concepts810,training810]:[])]))
   if(prior?.validation1000&&prior.group===group&&prior.signature===signature&&now-prior.capturedAt<30*86400000&&modelSize-prior.samples<10){p.pending.push(prior);continue}
   model||=fitCached500(data.samples[o],o,data.registry810)
   const res=predict400(model,d,{...options,compare1010:true})
   const supported=!!d.concepts810?.some(id=>(model.tagDF?.get(id)||0)>=2)
   untagged||=untaggedFit400(model)
   const comparison=predict400(untagged,untaggedRow400(d),options)
   const tagPair815={refit:true,tagged:!!d.concepts810?.length,supported,rank:res.rankScore,without:comparison.score,rankWithout:comparison.rankScore}
   const c=res.continuity1000
   const validation1000={continuation:!!c,before:c?.before??res.score,fixed:c?.fixed??res.score}
   if(res.discovery1010){
    const {original,bidirectional,multidimensional}=res.discovery1010
    validation1000.discovery1010={original,bidirectional,multidimensional}
   }
   p.pending.push({work,group,validation1000,media:d.md,confidence:res.confidence,risk:res.risk600,interest:res.interest600||0,signature,capturedAt:now,samples:modelSize,active:'unified',mode:'auto',displayed:res.score,tagPair815,predictions:{unified:{score:res.score,rank:res.rankScore}}})
  }
  next.profiles[o]=p
 }
 return next
}
function renameLearning410(ledger,old,path){
 if(!ledger?.profiles||old===path)return false
 let changed=false
 for(const o of ['me','partner']){
  const p=ledger.profiles[o];if(!p)continue
  const from=learningKey410(o,old),to=learningKey410(o,path),remap=k=>{if(k!==from)return k;changed=true;return to}
  for(const r of [...p.pending,...p.resolved]){r.work=remap(r.work);r.group=remap(r.group)}
  p.seen=[...new Set(p.seen.map(remap))].sort()
  if(p.seen1000)p.seen1000=[...new Set(p.seen1000.map(remap))].sort()
 }
 return changed
}
function prospective410(ledger,o){
 const p=learningProfile410(ledger,o),rows=p.resolved.filter(r=>validForecast410(r)&&scoreValid410(r.actual))
 const comparison=comparison1000(rows.filter(r=>r.validation1000&&r.ratedAt>r.capturedAt).map(r=>({
  ...r.validation1000,actual:r.actual,score:r.displayed,confidence:r.confidence
 })))
 comparison.pending=p.pending.filter(r=>r.validation1000).length
 return {comparison1000:comparison,active:'unified',tags815:prospectivePairs815(rows),years:years600(rows),pending:p.pending.length,validated:p.total||0,checkpoint:p.checkpoint||0,metrics:{unified:metrics410(rows.filter(r=>r.predictions?.unified),r=>r.predictions.unified.score,r=>r.predictions.unified.rank)},displayed:metrics410(rows.filter(r=>scoreValid410(r.displayed)),r=>r.displayed),changes:p.changes||[],items:rows.map((r,i)=>({id:'P'+String(i+1).padStart(4,'0'),media:r.media,confidence:r.confidence,risk:r.risk,interest:r.interest,year:r.year600||new Date(r.ratedAt).getFullYear(),capturedAt:r.capturedAt,ratedAt:r.ratedAt,observedAt:r.observedAt,samples:r.samples,active:r.active||'unified',mode:'auto',displayed:r.displayed,predictions:r.predictions,actual:r.actual}))}
}
const low420=3
function evidence420(samples,match=()=>true){
 let n=0,components=0,mass=0,high=0,low=0,sum=0
 for(const s of samples){
  const rows=s.rows.filter(r=>Number.isFinite(r.rating)&&r.rating>0&&r.rating<=5)
  if(!rows.length)continue
  const matched=rows.filter(match)
  if(!matched.length)continue
  const weight=matched.length/rows.length,rating=mean400(rows.map(r=>r.rating))
  n++;components+=matched.length;mass+=weight;sum+=weight*rating
  high+=weight*Number(rating>=high410);low+=weight*Number(rating<low420)
 }
 return {n,components,mass,mean:mass?sum/mass:null,high:mass?high/mass:null,low:mass?low/mass:null}
}
const percent420=n=>n===null||n===undefined?'—':Math.round(n*100)+'%'
function affinityReason420(result){
 const lead=result.entries?.filter(r=>r.delta>.025&&r.kind!=='recent'&&r.kind!=='media').sort((a,b)=>b.delta-a.delta)[0]
 if(!lead)return result.entries?.some(r=>r.kind==='media')?'Afinidade':result.reason||'Afinidade'
 return {theme:'Afinidade Temática',mediumTheme:'Afinidade Temática',preference:'Afinidade Temática',pair:'Sinergia Temática',semantic810:'Afinidade por Tags',favorite:'Autor Favorito',author:'Autor Bem Avaliado',recent:'Interesses Recentes'}[lead.kind]||result.reason||'Afinidade'
}
function purchaseReason420(row,result){
 const reason=shortBuyReason312(row.reason)
 if(row.rank<=3||reason==='Iniciar Coleção')return present(reason)
 return affinityReason420(result)||'Sem Afinidade Forte'
}

function tasteProfile400(works,groups,options={}){
 works=works.filter(x=>!x.m.work700||x.m.hub700)
 if(options.durationWorks)options={...options,durationWorks:options.durationWorks.filter(x=>!x.m.work700||x.m.hub700)}
 works=works.filter(cultural570)
 const data=predictorData400(works,groups,options)
 const models={me:fitCached500(data.samples.me,'me',data.registry810),partner:fitCached500(data.samples.partner,'partner',data.registry810)}
 const penaltyOf=ownedPendingPenalty970(works,groups,options)
 const ownerFn=identities240([...groups,...works]),sizeOf=collectionLengthOf319(options.durationWorks||works,groups,true)
 const cache=new Map(),excluded=new Map()
 const evaluate=x=>{
  if(x.root700&&x.root700.f.path!==x.f.path)x=x.root700
  if(cache.has(x.f.path))return cache.get(x.f.path)
  const d=data.describe(x),full=models[d.o],key=d.o+'|'+d.sample
  let model=full
  if(d.rating!==null&&full.samples.some(s=>s.id===d.sample)){
   if(!excluded.has(key))excluded.set(key,excludedModel810(full.samples,d.sample,data.registry810))
   model=excluded.get(key)
  }
  const result=predict400(model,d,options)
  if(d.concepts810?.length&&!result.semantic810){
   if(!d.concepts810.some(id=>(model.tagDF?.get(id)||0)>=2))result.tagNote815='Ainda faltam avaliações independentes para as tags desta obra.'
   else result.tagNote815='As tags foram neutras nesta previsão.'
  }
  const penalty=penaltyOf(d)
  result.priorityScore=clamp400(result.score-penalty)
  result.rankPriority=clamp400(result.rankScore-penalty-(result.purchaseRisk600||0))
  result.penalty=penalty
  result.purchasePriority600=clamp400(result.score-penalty-(result.purchaseRisk600||0))
  cache.set(x.f.path,result);return result
 }
 const explainBuy=(x,row)=>purchaseReason420(row,evaluate(x))
 const profile=(o='me',md='*',only=[])=>{
  const model=models[o],selected=new Set(only)
  const matches=r=>md==='*'||r.md===md||r.section===md
  const samples=model.samples.filter(s=>md==='*'||s.rows.some(matches))
  const combinations=[],themes=[],authors=[],phase=[]
  const preference=(kind,name,fn,delta,extra={})=>{
   const evidence=evidence420(model.samples,fn),mediaEvidence=evidence420(samples,r=>matches(r)&&fn(r))
   return {name,score:clamp400(model.base+delta),historical:clamp400(model.base+delta),n:evidence.n,mean:evidence.mean,mediaN:mediaEvidence.n,mediaMean:mediaEvidence.mean,evidence,mediaEvidence,...extra}
  }
  const fav=new Set(o==='partner'?options.preferredPartner||[]:options.preferred||[]),avoid=new Set(o==='partner'?options.avoidedPartner||[]:options.avoided||[])
  for(const t of themeNames30){
   if(selected.size&&!selected.has(t))continue
   const declared=fav.has(t)&&!avoid.has(t),avoided=avoid.has(t),fn=r=>r.themes.includes(t)||r.size===t
   const nTheme=model.themeSupport?.get(t)||0
   const prior=declared?.28/(1+nTheme/4):avoided?-.28/(1+nTheme/4):0
   const delta=(model.coefficients.get('t|'+t)||0)+(md==='*'?0:mean400([...new Set(samples.flatMap(s=>s.rows.filter(matches).map(r=>r.md)))].map(m=>model.coefficients.get('mt|'+m+'|'+t)||0)))+prior
   const r=preference('theme',t,fn,delta,{declared,avoided})
   if((md==='*'?r.n:r.mediaN)||declared||avoided)themes.push(r)
   // Interesses recentes para o painel de Estatísticas.
   const recentRows=samples.flatMap(s=>s.rows.filter(row=>matches(row)&&fn(row)&&row.timing.weight>.1))
   if(!avoided&&recentRows.length){
    const wSum=recentRows.reduce((s,row)=>s+row.timing.weight,0)
    const rMean=recentRows.reduce((s,row)=>s+row.timing.weight*row.rating,0)/wSum
    const momentum=Math.tanh((rMean-model.base)*Math.min(1,wSum/1.5))
    if(momentum>=.2)phase.push({...r,momentum,recentWeight:wSum})
   }
  }
  const names=new Map(),keyOf=options.keyOf||folded
  for(const d of data.byPath.values())if(d.o===o&&matches(d)&&(!selected.size||d.themes.some(t=>selected.has(t))))for(const name of authorsOf(d.x.m.creator))if(keyOf(name)&&!names.has(keyOf(name)))names.set(keyOf(name),name)
  for(const [k,name] of names){
   const favorite=!!(o==='partner'?options.favoriteAuthorOfPartner:options.favoriteAuthorOf)?.(k,o),nAuth=model.authorSupport?.get(k)||0
   const r=preference('author',name,d=>d.authors.includes(k),authorEffect970(model,k)+(favorite?.28/(1+nAuth/3):0),{favorite})
   if((md==='*'?r.n:r.mediaN)||favorite)authors.push(r)
  }
  const byScore=(a,b)=>Number(!!b.declared||!!b.favorite)-Number(!!a.declared||!!a.favorite)||b.score-a.score||b.n-a.n
  themes.sort(byScore);authors.sort(byScore);phase.sort((a,b)=>b.momentum-a.momentum||b.score-a.score)
  for(const [k,c] of model.coefficients){
   if(!k.startsWith('p|'))continue
   const name=k.slice(2);if(selected.size&&!name.split(' + ').every(t=>selected.has(t)))continue
   const all=model.samples.filter(s=>s.rows.some(r=>pair400(r.themes).includes(name))),local=samples.filter(s=>s.rows.some(r=>pair400(r.themes).includes(name)&&matches(r)))
   if(md!=='*'&&local.length<2)continue
   const ts=name.split(' + '),score=clamp400(model.base+ts.reduce((s,t)=>s+(model.coefficients.get('t|'+t)||0)/Math.sqrt(2),0)+c)
   const evidence=evidence420(all,r=>pair400(r.themes).includes(name)),mediaEvidence=evidence420(local,r=>matches(r)&&pair400(r.themes).includes(name))
   combinations.push({name,score,n:evidence.n,mean:evidence.mean,mediaN:mediaEvidence.n,mediaMean:mediaEvidence.mean,historical:score,synergy:c,evidence,mediaEvidence})
  }
  combinations.sort((a,b)=>Math.abs(b.synergy)-Math.abs(a.synergy)||b.n-a.n)
  const baseEv=evidence420(samples,matches)
  return {baseline:{n:baseEv.n,mean:baseEv.mean,quality:baseEv.mean},phase,themes,authors,combinations,owner:o,media:md}
 }
 return {evaluate,profile,explainBuy,owner:x=>ownerFn(x.m)?'partner':'me',tags:x=>affinityTags319(x,sizeOf),data,models}
}
function sampleDate442(s){
 const dated=s.rows.filter(r=>!!r.timing.day)
 if(s.day)return {precision:'confirmed',day:s.day}
 if(!dated.length)return {precision:'unknown',day:null}
 return {precision:'partial',day:null}
}
function diagnostic400(data,o){
 const rows=[...data.byPath.values()].filter(r=>r.o===o&&r.rating!==null&&!r.future),samples=data.samples[o],byDate={confirmed:0,partial:0,unknown:0}
 for(const s of samples)byDate[sampleDate442(s).precision]++
 return {samples:samples.length,rated:rows.length,confirmedDates:byDate.confirmed,partialDates:byDate.partial,undated:byDate.unknown,missingThemes:rows.filter(r=>!r.themes.length).length,missingAuthors:rows.filter(r=>!r.authors.length).length}
}
function metrics400(items,key){
 if(!items.length)return null
 const e=items.map(r=>r[key]-r.actual),high=items.filter(r=>r[key]>=4.25)
 return {n:items.length,mae:mean400(e.map(Math.abs)),bias:mean400(e),...(({auc,topHigh})=>({auc,topHigh}))(metrics410(items,r=>r[key],r=>key==='new'?(r.rank??r.new):r[key])),within:e.filter(v=>Math.abs(v)<=.5+1e-8).length/items.length,high:high.length?high.filter(r=>r.actual>=4.25).length/high.length:null,highN:high.length}
}
function metrics600(rows){
 if(!rows.length)return null
 const n=rows.length,err=rows.map(r=>r.score-r.actual),abs=err.map(Math.abs),mae=mean400(abs)
 const margin=n>=10?1.96*Math.sqrt(abs.reduce((s,x)=>s+(x-mae)**2,0)/(n*(n-1))):null
 const riskRows=rows.filter(r=>Number.isFinite(r.risk))
 return {...metrics410(rows,r=>r.score,r=>r.rank??r.score),within:mean400(abs.map(x=>Number(x<=.5))),
  mae95:margin===null?null:[Math.max(0,mae-margin),Math.min(5,mae+margin)],
  optimistic:err.filter(x=>x>=1).length,pessimistic:err.filter(x=>x<=-1).length,
  observedLow:mean400(rows.map(r=>Number(r.actual<=2.5))),riskN:riskRows.length,
  brier:riskRows.length?mean400(riskRows.map(r=>(r.risk-Number(r.actual<=2.5))**2)):null}
}
function sections600(rows){
 const split=key=>{
  const map=new Map()
  for(const r of rows)for(const v of new Set([key(r)].flat().filter(Boolean))){
   if(!map.has(v))map.set(v,[]);map.get(v).push(r)
  }
  return [...map].map(([name,list])=>({name,...metrics600(list)})).sort((a,b)=>b.n-a.n)
 }
 return {byMedia:split(r=>r.media),byBand:split(r=>affinityBand372(r.score).name),byConfidence:split(r=>r.confidence),byRisk:split(r=>!Number.isFinite(r.risk)?null:r.risk<.15?'Abaixo de 15%':r.risk<.3?'15–29%':'30% ou mais')}
}
function years600(rows){
 const years={}
 for(const r of rows){
  if(!Number.isFinite(r.ratedAt))continue
  const year=r.year600||new Date(r.ratedAt).getFullYear()
  ;(years[year]??=[]).push(r)
 }
 return Object.fromEntries(Object.entries(years).map(([year,list])=>{
  const comparable=list.filter(comparable600)
  const actual=list.filter(r=>scoreValid410(r.displayed)).map(r=>({...r,score:r.displayed}))
  const engines={unified:metrics600(comparable.map(r=>({...r,...r.predictions.unified})))}
  return [year,{n:list.length,paired:comparable.length,engines,displayed:metrics600(actual),...sections600(actual)}]
 }))
}
function summarizePairs815(runs){
 if(!runs[0]?.length)return null
 const groups=new Map()
 const metrics=runs.map(run=>{
  const withTags=[],withoutTags=[]
  for(const {sampleId,actual,lab} of run){
   const p=lab.tags815
   withTags.push({actual,score:p.score,rank:p.rank})
   withoutTags.push({actual,score:p.without,rank:p.rankWithout})
   if(!groups.has(sampleId))groups.set(sampleId,{tagged:false,supported:false,affected:false,diff:[],delta:[]})
   const g=groups.get(sampleId),delta=Math.abs(p.score-p.without)
   g.tagged||=p.tagged;g.supported||=p.supported;g.affected||=delta>1e-9
   g.diff.push(Math.abs(p.without-actual)-Math.abs(p.score-actual));g.delta.push(delta)
  }
  return {With:metrics600(withTags),Without:metrics600(withoutTags)}
 })
 const units=[...groups.values()],n=units.length,count=fn=>units.filter(fn).length
 const out={mode:'auto',engine:'unified',runs:runs.length,n,tagged:count(g=>g.tagged),supported:count(g=>g.supported),
  affected:count(g=>g.affected),improved:count(g=>mean400(g.diff)>1e-9),worsened:count(g=>mean400(g.diff)<-1e-9),
  meanAbsDelta:mean400(units.map(g=>mean400(g.delta)))}
 for(const side of ['With','Without'])for(const key of ['mae','auc','within','topHigh']){
  const vals=metrics.map(m=>m[side][key]).filter(Number.isFinite)
  out[(key==='topHigh'?'top':key)+side]=vals.length?mean400(vals):null
 }
 out.gain=out.maeWithout-out.maeWith
 out.se=n<2?null:Math.sqrt(units.reduce((s,g)=>s+(mean400(g.diff)-out.gain)**2,0)/(n*(n-1)))
 return out
}
function prospectivePairs815(rows){
 // Não misturar a estimativa antiga (subtração direta) com o treino pareado.
 // Preservar o histórico original e suas métricas gerais.
 const pairs=[]
 for(const r of rows){
  const p=r.tagPair815
  if(!p?.refit||!(r.ratedAt>r.capturedAt)||!scoreValid410(r.displayed)||![p.without,p.rank,p.rankWithout].every(scoreValid410))continue
  pairs.push({sampleId:pairs.length,actual:r.actual,lab:{tags815:{mode:'auto',engine:'unified',tagged:!!p.tagged,supported:!!p.supported,
   score:r.displayed,rank:p.rank,without:p.without,rankWithout:p.rankWithout}}})
 }
 return summarizePairs815([pairs])
}
// 9.7: Validação 100% livre de vazamento de preferências declaradas atuais.
// Uma segunda estimação por conjunto de treino, compartilhada por todos os seus alvos.
// A explicação da nota no painel continua mostrando a contribuição direta das tags.
function untaggedRow400(r){return {...r,concepts810:[]}}
function untaggedFit400(model){
 return fit400(model.samples.map(s=>({...s,rows:s.rows.map(untaggedRow400)})))
}
function sample600(model,t,cold,untagged=untaggedFit400(model)){
 const withTags=t.rows.map(d=>predict400(model,d,cold))
 const noTags=t.rows.map(d=>predict400(untagged,untaggedRow400(d),cold))
 const score=mean400(withTags.map(p=>p.score)),rank=mean400(withTags.map(p=>p.rankScore))
 const without=mean400(noTags.map(p=>p.score)),rankWithout=mean400(noTags.map(p=>p.rankScore))
 const tagged=t.rows.some(d=>!!d.concepts810?.length)
 const supported=t.rows.some(d=>!!d.concepts810?.some(id=>(model.tagDF?.get(id)||0)>=2))
 const risk=withTags.every(p=>Number.isFinite(p.risk600))?mean400(withTags.map(p=>p.risk600)):null
 return {
  tags815:{mode:'auto',engine:'unified',tagged,supported,score,without,rank,rankWithout},
  media:[...new Set(t.rows.map(r=>r.md))],
  confidence:withTags.map(p=>p.confidence).sort((a,b)=>['Limitada','Moderada','Alta'].indexOf(a)-['Limitada','Moderada','Alta'].indexOf(b))[0],
  risk,engine:'unified',engines:{cold:{score,rank},unified:{score,rank}}
 }
}
function evaluation600(runs){
 if(!runs.length||!runs[0].length)return null
 const rows=(run,k)=>run.map(r=>({...r.lab,...r.lab.engines[k],actual:r.actual}))
 const results={}
 for(const k of ['cold','unified']){
  const scores=runs.map(run=>metrics600(rows(run,k)))
  const avg=name=>{const ns=scores.map(s=>s[name]).filter(Number.isFinite);return ns.length?mean400(ns):null}
  results[k]={n:runs[0].length,...Object.fromEntries(['mae','auc','topHigh','within','bias','optimistic','pessimistic','brier'].map(name=>[name,avg(name)])),maeRange:[Math.min(...scores.map(x=>x.mae)),Math.max(...scores.map(x=>x.mae))]}
 }
 const first=rows(runs[0],'unified')
 return {engine:'unified',repeats:runs.length,averages:results,first:metrics600(first),...sections600(first)}
}
function preferences600(model,owner,opt){
 const p=owner==='me'?opt.preferred:opt.preferredPartner,a=owner==='me'?opt.avoided:opt.avoidedPartner
 return themeNames30.map(name=>{
  const e=model.context600.stats.get(fKey970('t',name)),sign=a?.includes(name)?-1:p?.includes(name)?1:0
  const n=e?.n||0
  return {name,sign,n,mean:e?.avg??null,sd:e?.sd??null,influence:sign?sign*.28/(1+n/4):0,validated:0}
 }).filter(r=>r.n||r.sign)
}
async function backtest400(works,groups,options={},o='me',active=()=>true,progress=()=>{}){
 const data=predictorData400(works,groups,options)
 const cold={...options,preferred:[],preferredPartner:[],avoided:[],avoidedPartner:[],favoriteAuthorOf:()=>false,favoriteAuthorOfPartner:()=>false,mode:'auto',learning410:null}
 // A unidade do teste é o primeiro dia avaliado da narrativa. Uma continuação
 // posterior não altera o alvo nem apaga volumes que já eram conhecidos.
 const groupsById=new Map()
 for(const r of data.byPath.values()){
  if(r.o!==o||r.future||r.rating===null||!r.timing.day)continue
  if(!groupsById.has(r.sample))groupsById.set(r.sample,[])
  groupsById.get(r.sample).push(r)
 }
 const dated=Array.from(groupsById,([id,rows])=>{
  const day=rows.map(r=>r.timing.day).sort()[0]
  return {id,day,rows}
 }).sort((a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id))
 const targets=dated.filter(s=>dated.length>=5&&dated[4].day<s.day).slice(-48),items=[]
 // A primeira observação permanece agrupada. Nas sequências, simular a obra
 // sem nota, usando somente o que já estava avaliado em dias anteriores.
 const sequels=dated.flatMap(({rows})=>rows.filter(r=>r.serial1000&&r.order1000>0&&
  rows.some(v=>v.order1000>0&&v.order1000<r.order1000&&v.timing.day<r.timing.day)))
  .sort((a,b)=>a.timing.day.localeCompare(b.timing.day)||a.x.f.path.localeCompare(b.x.f.path)).slice(-48)
 const total=targets.length+sequels.length,observed=[]
 let finished=0
 const priorFor=(day,first)=>{
  const past=dated.filter(s=>s.day<day).map(s=>({id:s.id,rows:s.rows.filter(r=>r.timing.day<day)}))
  const size=collectionLengthOf319([...past.flatMap(s=>s.rows),...first].map(r=>r.x),groups,true)
  const earlier=past.map(s=>narrativeSample400(s.id,s.rows.map(r=>({
   ...r,size:size(r.x),timing:tasteDate312({date:r.timing.day},day)
  })))).sort((a,b)=>a.id.localeCompare(b.id))
  return {earlier,size}
 }
 for(const {id,day,rows} of targets){
  if(!active())return null
  const first=rows.filter(r=>r.timing.day===day)
  const {earlier,size}=priorFor(day,first)
  const target={id,day,rows:first.map(r=>({...r,size:size(r.x)}))}
  const model=fit400(earlier,data.registry810)
  const lab=sample600(model,target,{...cold,today:day})
  items.push({lab,sampleId:target.id,title:target.rows[0].x.m.title||target.rows[0].x.f.basename,day:target.day,actual:mean400(target.rows.map(r=>r.rating)),new:lab.tags815.score,rank:lab.tags815.rank,previous:lab.tags815.without,old:clamp400(mean400(earlier.map(s=>s.rating))),baseline:clamp400(mean400(earlier.map(s=>s.rating)))})
  observed.push({actual:items[items.length-1].actual,score:lab.tags815.score,before:lab.tags815.score,
   fixed:lab.tags815.score,continuation:false,confidence:lab.confidence})
  progress(++finished,total)
  await new Promise(resolve=>setTimeout(resolve,0))
 }
 for(const row of sequels){
  if(!active())return null
  const day=row.timing.day,{earlier,size}=priorFor(day,[row])
  const target={...row,rating:null,size:size(row.x),x:{...row.x,m:{...row.x.m,rating:null}}}
  const p=predict400(fit400(earlier,data.registry810),target,{...cold,today:day}),c=p.continuity1000
  if(c)observed.push({actual:row.rating,score:p.score,before:c.before,fixed:c.fixed,
   continuation:true,confidence:p.confidence})
  progress(++finished,total)
  await new Promise(resolve=>setTimeout(resolve,0))
 }
 if(!active())return null
 return {comparison1000:comparison1000(observed),tags815:summarizePairs815([items]),lab:evaluation600([items]),items,new:metrics400(items,'new'),previous:metrics400(items,'previous'),old:metrics400(items,'old'),baseline:metrics400(items,'baseline'),dated:dated.length}
}
async function crossvalidate400(works,groups,options={},o='me',active=()=>true,progress=()=>{}){
 const stripped=works.map(x=>({...x,m:{...x.m,finished:'',date:'',affinityRatedAt312:undefined,estimatedDate:false}}))
 const cold={...options,preferred:[],preferredPartner:[],avoided:[],avoidedPartner:[],favoriteAuthorOf:()=>false,favoriteAuthorOfPartner:()=>false,mode:'auto',staticValidation:true,learning410:null}
 const data=predictorData400(stripped,groups,cold),samples=[...data.samples[o]].sort((a,b)=>hash141('fold400|'+a.id).localeCompare(hash141('fold400|'+b.id)))
 if(samples.length<6)return {tags815:null,items:[],new:null,previous:null,old:null,baseline:null}
 const folds=Math.min(5,samples.length),runs=[],repeats=5
 for(let rep=0;rep<repeats;rep++){
  const items=[],ordered=rep?samples.map(t=>[hash141('repeat600|'+rep+'|'+t.id),t]).sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[1]):samples
  runs.push(items)
  for(let f=0;f<folds;f++){
   if(!active())return null
   const training=ordered.filter((s,i)=>i%folds!==f),testing=ordered.filter((s,i)=>i%folds===f)
   const model=fit400(training,data.registry810),untagged=untaggedFit400(model)
   for(const t of testing){
    const lab=sample600(model,t,cold,untagged)
    if(rep){items.push({lab,sampleId:t.id,actual:mean400(t.rows.map(r=>r.rating))});continue}
    const baseMean=clamp400(mean400(training.map(s=>s.rating)))
    items.push({lab,sampleId:t.id,fold:f,title:t.rows[0].x.m.title||t.rows[0].x.f.basename,day:'',actual:mean400(t.rows.map(r=>r.rating)),new:lab.tags815.score,rank:lab.tags815.rank,previous:lab.tags815.without,old:baseMean,baseline:baseMean})
   }
   progress(rep*folds+f+1,repeats*folds);await new Promise(resolve=>setTimeout(resolve,0))
  }
 }
 const items=runs[0]
 return {tags815:summarizePairs815(runs),lab:evaluation600(runs),items,new:metrics400(items,'new'),previous:metrics400(items,'previous'),old:metrics400(items,'old'),baseline:metrics400(items,'baseline')}
}

function affinityStyles400(){}
const affinitySigned401=(v,d=2)=>Math.abs(v)<.5*10**-d?(0).toFixed(d):(v>0?'+':'')+v.toFixed(d)
const affinityInk401=(v,d=2)=>{const shown=Number(affinitySigned401(v,d));return shown>0?'#83bbae':shown<0?'#d9849b':'var(--text-muted)'}
function affinitySwitch401(host,values,selected,onChange,label){
 const row=host.createDiv({cls:'affinitySwitch401',attr:{role:'group'}})
 quiet657(row,label)
 for(const [id,name] of values){const b=button(row,name,()=>onChange(id),id===selected);b.setAttribute('aria-pressed',String(id===selected))}
 return row
}
function affinityKpis401(host,values){
 const box=host.createDiv({cls:'affinityKpis401'});box.style.setProperty('--affCols402',String(values.length))
 for(const [label,value,ink] of values){const item=box.createDiv({cls:'affinityKpi401'});item.style.setProperty('--affInk401',ink);item.createEl('strong',{text:String(value)});item.createEl('small',{text:label})}return box
}
function table600(host,labels,rows){
 const table=host.createEl('table',{cls:'grid600'})
 for(const [i,values] of [labels,...rows].entries()){
  const tr=table.createEl('tr')
  for(const v of values)tr.createEl(i?'td':'th',{text:String(v??'—')})
 }
 return table
}
function comparison600(host,metrics){
 const cells=Object.entries(metrics).filter(([,r])=>r).map(([k,r])=>[labels410[k]||'Sem preferências',r.mae.toFixed(3),percent420(r.auc),percent420(r.topHigh),affinitySigned401(r.bias)])
 if(cells.length)table600(host,['Motor','Erro','AUC','Top 20%','Viés'],cells)
}
function slices600(host,lab){
 for(const [key,label] of [['byMedia','Mídia'],['byBand','Faixa'],['byConfidence','Confiança'],['byRisk','Risco ≤ 2.5']]){
  const list=lab[key];if(!list?.length)continue
  table600(host,[label,'N','Erro','Viés',key==='byRisk'?'Real ≤ 2.5':'±0.5'],list.map(r=>[r.name,r.n,r.mae.toFixed(2),affinitySigned401(r.bias),percent420(key==='byRisk'?r.observedLow:r.within)]))
 }
}
function errors600(host,report){
 const key=report.lab.engine
 for(const [sign,title] of [[1,'Acima da nota real'],[-1,'Abaixo da nota real']]){
  const diff=r=>sign*(r.lab.engines[key].score-r.actual)
  const list=report.items.filter(r=>diff(r)>=1).sort((a,b)=>diff(b)-diff(a))
  host.createEl('h4',{text:title+' · '+list.length})
  for(const r of list.slice(0,6)){
   const row=host.createDiv({cls:'affinityError401'})
   row.createEl('strong',{text:r.title})
   row.createEl('span',{text:r.lab.engines[key].score.toFixed(1)+' / '+r.actual.toFixed(1)})
  }
 }
}
const guideFields610=[
 ["Previsões"],
 ["Registradas","Capturadas antes de começar a obra e conferidas quando você dá uma nota. O comparativo usa os registros da 10.0 em diante. O histórico inclui os anteriores."],
 ["Simulação","Validar testa o histórico com os metadados atuais, sem favoritos ou preferências declaradas. Usa só notas de dias anteriores. Até 48 casos recentes por grupo."],
 ["Novas","Sem histórico de volumes anteriores utilizável. Na simulação, a primeira data de cada narrativa conta uma vez, após cinco narrativas anteriores."],
 ["Continuações","Em séries ordenadas, notas de volumes anteriores ganham peso quando são numerosas e estáveis. Divergências e mudança recente reduzem esse peso."],
 ["Comparação","Na comparação, as colunas dos extremos mostram acertos / alarmes falsos. Anterior ignora o ajuste de sequência. Fixo mistura metade da previsão anterior com metade da média da série. Ambos servem só de controle."],
 ["Indicadores"],
 ["Erro médio","Distância média entre previsão e nota, em estrelas. Menor é melhor. A coluna ±0,5 mostra a parcela que ficou até meia estrela da nota."],
 ["Extremos","Acerto é prever e observar a mesma faixa. Alarme é prever a faixa e errar. Uma indicação ausente não conta como acerto."],
 ["Confiança","Quantidade e consistência das evidências na previsão. Poucas observações podem distorcer a comparação."],
 ["Com e sem Tags","Compara os mesmos casos com e sem tags. Por amostras mantém a narrativa junta ao separar treino e teste. Cronológico usa a primeira data da narrativa."],
 ["Histórico","Inclui previsões registradas por ano de avaliação. Os recortes descrevem o resultado. O tipo de mídia não entra na nota."]
]
function guide610(core){
 const b=new Modal(core.app);utility618(b);b.modalEl.addClass('affinityModal401');b.titleEl.setText('Guia do Diagnóstico Preditivo');skin831(b,'book-open')
 const root=b.contentEl;root.addClass('ph-affinity400');affinityStyles400(root)
 const q=root.createEl('input',{type:'search',placeholder:'Buscar campo ou métrica'});quietField657(q,'Buscar no guia')
 const content=root.createDiv({cls:'guide610'})
 const paint=()=>{
  content.empty();let heading='',printed='',count=0
  const query=folded(q.value)
  for(const [name,body] of guideFields610){
   if(!body){heading=name;continue}
   if(query&&!folded([heading,name,body].join(' ')).includes(query))continue
   if(printed!==heading){content.createEl('h4',{text:heading});printed=heading}
   const line=content.createDiv();line.createEl('strong',{text:name});line.createDiv({text:body});count++
  }
  if(!count)content.createEl('small',{text:'Nenhum campo encontrado.'})
 }
 q.oninput=paint;paint();b.open()
}
// O painel local pode mostrar nomes e aliases. Os relatórios recebem apenas
// contagens, métricas e referências efêmeras geradas para o perfil escolhido.
function tagHistory815(model,registry){
 const {stats:map,families}=semanticIndex815(model)
 return tagList810(registry||{}).filter(([id])=>map.has(id)).map(([id,r])=>{
  const {n,mean}=map.get(id)
  return {name:titleCase252(r.name),aliases:Array.isArray(r.aliases)?r.aliases:[],n,mean,supported:families.has(id)}
 }).sort((a,b)=>b.n-a.n||collator214.compare(a.name,b.name))
}
function tagMode815(info){
 if(info.calibration?.joint970)return labels410.unified
 const weight=info.weight>0&&info.weight<.005?'<1%':percent420(info.weight)
 return (info.mode==='manual'?'Manual':labels410[info.engine]||'Automático')+' · '+weight+' da correção'
}
function tagReason815(info){
 if(!info.samples)return 'Este perfil ainda não tem avaliações elegíveis.'
 if(info.mode==='manual'&&!info.weight)return 'Influência das Tags em 0%. Ajuste o controle em Afinidades para testar outro valor.'
 if(!info.tagged)return 'Nenhuma amostra avaliada tem tags neste perfil.'
 if(!info.supported)return 'Ainda falta evidência compartilhada entre narrativas independentes.'
 if(info.mode==='manual')return 'O percentual regula a correção da nota e preserva os quatro pesos de base.'
 if(info.calibration?.joint970)return 'O motor avalia as tags junto com os outros sinais de afinidade.'
 if(!info.calibration)return 'A calibração automática das tags requer pelo menos 10 amostras independentes.'
 if(!info.weight)return 'A calibração não encontrou redução consistente do erro. As tags estão neutras neste perfil.'
 return (info.calibration.discovery940?'Preferências por tag. ':'Combinações de tags. ')+'Na calibração interna, o erro médio passou de '+info.calibration.base.toFixed(3)+' para '+info.calibration.mae.toFixed(3)+' estrelas.'
}
function icon1001(el,name){
 const slot=el.createEl('span',{cls:'icon1001',attr:{'aria-hidden':'true'}})
 if(setIcon)setIcon(slot,name)
 return slot
}
function action1001(el,name,icon,fn,cls=''){
 const b=button(el,'',fn)
 b.addClass('a1001');if(cls)b.addClass(cls)
 icon1001(b,icon)
 // O Obsidian já exibe aria-label como dica. Com legenda, preserve apenas o nome acessível.
 if(cls)quiet657(b,name)
 else b.setAttribute('aria-label',name)
 return b
}
function dashboard610(host,d,learning,preferences,reports,owner,controls,history,heading){
 const view=host.createDiv({cls:'view610'}),real=learning.comparison1000
 const years=Object.keys(learning.years).sort().reverse()
 const fmt=(v,n=2)=>Number.isFinite(v)?v.toFixed(n).replace('.',','):'—'
 const percent=v=>Number.isFinite(v)?fmt(v*100,0)+'%':'—'
 const count=n=>Number(n||0).toLocaleString('pt-BR')
 const label=(el,text,cls='')=>el.createEl('span',{cls,text})
 const clipped=(el,text,cls)=>{
  const node=label(el,text,cls)
  node.onmouseenter=()=>{
   if(node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)node.title=text
   else node.removeAttribute('title')
  }
 }
 const divider=(el,text)=>label(el,text,'divider1001')
 const nothing=(el,name='Sem dados')=>{const empty=el.createDiv({cls:'empty1001'});icon1001(empty,'moon');label(empty,name)}
 const title=(el,name,icon,back)=>{
  const row=el.createDiv({cls:'line1001'})
  action1001(row,'Voltar','arrow-left',back)
  const caption=row.createDiv({cls:'cap1001'});icon1001(caption,icon);label(caption,name)
  return row
 }
 function choices(el,name,items,selected,change,style=''){
  const wrap=el.createDiv({cls:'choice1003'+(style?' '+style:''),attr:{role:'group'}})
  quiet657(wrap,name)
  const buttons=[]
  const mark=key=>{for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===key))}
  for(const [key,text,icon,short] of items){
   const b=action1001(wrap,text,icon,()=>{
    if(b.getAttribute('aria-pressed')==='true')return
    mark(key);change(key)
   },'option1003')
   label(b,short||text)
   b.dataset.option=key
   buttons.push([key,b])
  }
  mark(selected)
  wrap.onkeydown=e=>{
   const i=buttons.findIndex(([,b])=>b===e.target)
   if(i<0||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
   e.preventDefault()
   const end=buttons.length-1
   const next=e.key==='Home'?0:e.key==='End'?end:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length
   const b=buttons[next][1];b.focus();b.click()
  }
  return wrap
 }
 function methodRow(back){
  const row=view.createDiv({cls:'bar1003'})
  action1001(row,'Voltar','arrow-left',back)
  return row
 }
 const time=()=>reports.get(owner+' time'),group=()=>reports.get(owner+' group')
 let simulated=!real.all.n&&!!time()
 const begin=id=>{
  heading.setText(id==='validation'?'Validação':id==='tagTests'?'Com e sem tags':'Diagnóstico Preditivo')
  view.dataset.section=id;delete view.dataset.cut;view.empty();host.closest('.modal-content')?.scrollTo?.(0,0)
 }
 function pages(el,rows,draw,limit=6){
  const viewport=view.ownerDocument.defaultView
  const size=Math.min(limit,viewport.innerHeight<680?4:viewport.innerHeight<780?5:7)
  let index=0
  const list=el.createDiv({cls:'list1001'}),nav=el.createDiv({cls:'nav1001'})
  const show=()=>{
   list.empty();nav.empty();nav.hidden=rows.length<=size
   const part=rows.slice(index,index+size)
   if(!part.length)return nothing(list,'Nenhum resultado')
   draw(list,part)
   if(nav.hidden)return
   action1001(nav,'Página anterior','chevron-left',()=>{index-=size;show()}).disabled=!index
   const current=Math.floor(index/size)+1,total=Math.ceil(rows.length/size)
   const status=nav.createDiv({cls:'position1003'})
   label(status,current+' / '+total)
   if(total>3){
    const field=status.createEl('input',{type:'number',attr:{'aria-label':'Ir para página',inputmode:'numeric',min:'1',max:String(total)}})
    field.value=String(current)
    const jump=()=>{const n=Number(field.value)
     if(Number.isInteger(n)&&n>=1&&n<=total&&n!==current){
      index=(n-1)*size;show()
     }else field.value=String(current)
    }
    field.onfocus=()=>field.select()
    field.onchange=jump
    field.onkeydown=e=>{
     if(e.key==='Enter'||e.key==='Escape'){
      e.preventDefault();e.stopPropagation()
      if(e.key==='Escape')field.value=String(current)
      else jump()
      field.blur()
     }
    }
   }
   action1001(nav,'Próxima página','chevron-right',()=>{index+=size;show()}).disabled=index+size>=rows.length
  }
  show()
 }
 function summary(el,data,caption,icon,tone,details){
  const card=details?action1001(el,caption,icon,details,'stat1001'):el.createDiv({cls:'stat1001 fixed1001'})
  if(!details)icon1001(card,icon)
  card.style.setProperty('--tone',tone)
  const block=card.createDiv()
  label(block,caption,'caption1001')
  const figure=label(block,data.n?fmt(data.mae)+' ★':'—','figure1001')
  if(details&&data.n)figure.prepend(label(block,'Erro','prefix1001'))
  if(!details)figure.title='Erro médio'
  label(block,count(data.n)+(data.n===1?' avaliação':' avaliações'),'fine1001')
  if(data.n){
   const hit=data.confidence?Object.values(data.confidence).reduce((s,c)=>s+c.hit,0)/data.n:data.within
   if(Number.isFinite(hit)){
    const ring=card.createDiv({cls:'ring1001'})
    ring.style.setProperty('--hit',String(Math.round(hit*360))+'deg')
    const value=label(ring,percent(hit))
    label(value,'±0,5','tol1001')
   }
  }else card.disabled=true
 }
 function metric(el,value,name,icon,tone){
  const item=el.createDiv({cls:'meter1001'})
  item.style.setProperty('--tone',tone);icon1001(item,icon)
  item.createEl('strong',{text:count(value)})
  label(item,name)
 }
 function openLink(el,name,icon,subtitle,tone,fn){
  const b=action1001(el,name,icon,fn,'link1001')
  b.style.setProperty('--tone',tone)
  const text=b.createDiv()
  label(text,name);label(text,subtitle,'fine1001')
  return b
 }
 const violet='var(--lav831)',mint='var(--mint831)',gold='#d8b873'
 function home(){
  begin('home')
  const band=view.createDiv({cls:'meters1001'})
  metric(band,d.rated,'Notas','star',gold)
  metric(band,learning.pending,'Em aberto','clock-3',violet)
  metric(band,learning.validated,'Validadas','circle-check',mint)
  const test=simulated&&time(),stats=test?time().comparison1000:real
  const orig=view.createDiv({cls:'actions1001'});orig.appendChild(controls)
  if(time()){
   const line=view.createDiv({cls:'bar1003 source1003'})
   choices(line,'Origem das previsões',[['test','Simulação','flask-conical'],['live','Registradas','circle-check']],test?'test':'live',value=>{
    simulated=value==='test';home()
    view.querySelector('.source1003 [aria-pressed=true]')?.focus({preventScroll:true})
   })
   const open=action1001(line,'Detalhes da validação','chart-no-axes-combined',validation,'inspect1003')
   label(open,'Validação')
  }else if(stats.all.n)divider(view,'Registradas')
  if(stats.all.n){
   const pair=view.createDiv({cls:'pair1001'})
   summary(pair,stats.novas,'Novas','sparkles',violet,()=>segment(stats.novas,false))
   summary(pair,stats.continuacoes,'Continuações','layers',mint,()=>segment(stats.continuacoes,true))
  }else if(time()){
   nothing(view,test?'Amostras insuficientes':'Sem registros pareados')
  }else if(learning.displayed?.n){
   const m=learning.displayed,wrap=view.createDiv({cls:'previous1001'})
   icon1001(wrap,'history');label(wrap,'Erro médio')
   label(wrap,fmt(m.mae)+' ★','num1001')
  }
  divider(view,'Detalhes')
  const nav=view.createDiv({cls:'links1001'})
  openLink(nav,'Temas','heart',count(preferences.length),violet,()=>catalog(false))
  openLink(nav,'Tags','tags',count(history.length),mint,()=>catalog(true))
  openLink(nav,'Histórico','history',years[0]||'—',gold,annual)
 }
 function segment(r,serial){
  begin('segment')
  const row=title(view,serial?'Continuações':'Novas',serial?'layers':'sparkles',home)
  label(row,count(r.n),'badge1001')
  if(serial){
   divider(view,'Comparação')
   table600(view,['Previsão','Erro','≥ 4,5','≤ 2,5'],[
    ['Adaptativa',r.mae,r],['Anterior',r.before,r.controls.before],['Fixa 50%',r.fixed,r.controls.fixed]
   ].map(([name,mae,v])=>[name,fmt(mae,3),...[v.excellent,v.low].map(k=>k.tp+' / '+k.fp)]))
  }
  divider(view,'Extremos')
  table600(view,['Nota','Reais','Acertos','Alarmes'],[['≥ 4,5',r.excellent],['≤ 2,5',r.low]].map(([title,k])=>[title,k.actual,k.tp,k.fp]))
  divider(view,'Confiança')
  table600(view,['Faixa','N','Erro','±0,5'],Object.entries(r.confidence).filter(([,k])=>k.n)
   .map(([name,k])=>[name,k.n,fmt(k.mae),percent(k.hit/k.n)]))
 }
 function catalog(tags){
  begin(tags?'tags':'themes')
  const name=tags?'Tags':'Temas',rows=tags?history:preferences
  const head=title(view,name,tags?'tags':'heart',home)
  if(tags&&(learning.tags815||group()))action1001(head,'Com e sem tags','chart-no-axes-combined',tagTests)
  const line=view.createDiv({cls:'line1001'}),key=tags?'Buscar Tag ou Sinônimo':'Buscar tema'
  const input=line.createEl('input',{type:'search',attr:{placeholder:key}})
  const hint=line.createEl('label',{text:key})
  hint.hidden=true;hint.htmlFor=input.id='ph-search1004-'+(++labelId657)
  const tally=label(line,'','badge1001')
  const grid=view.createDiv()
  const paint=()=>{
   grid.empty()
   const visible=input.value?rows.filter(r=>matchesText(input.value,r.name,...(r.aliases||[]))):rows
   tally.setText(count(visible.length))
   pages(grid,visible,(list,part)=>{
    for(const r of part){
     const line=list.createDiv({cls:'item1001'})
     const accent=tags?r.supported?mint:violet:r.sign<0?'#df929e':r.sign?gold:violet
     line.style.setProperty('--tone',accent)
     const name=line.createDiv({cls:'name1001'})
     const mark=icon1001(name,tags?r.supported?'badge-check':'tag':r.sign<0?'heart-off':r.sign?'heart':'diamond')
     const flag=tags?r.supported?'Com evidência':'Sem evidência':r.sign<0?'Evitado':r.sign?'Favorito':'Tema'
     mark.title=flag
     clipped(name,r.name)
     const bar=line.createDiv({cls:'track1001'})
     bar.createDiv().style.width=Math.min(100,(r.mean||0)*20)+'%'
     label(line,count(r.n)+'×','samples1001').title='Amostras'
     label(line,fmt(r.mean)+' ★','mean1001').title='Média'
     if(!tags){
      const extra=label(line,r.sign?(r.influence>0?'+':'')+fmt(r.influence):'σ '+fmt(r.sd),'adj1001')
      extra.title='Desvio '+fmt(r.sd)+(r.sign?' · Ajuste '+fmt(r.influence):'')
     }
    }
   },7)
  }
  input.oninput=paint;paint()
 }
 function tagTests(){
  begin('tagTests')
  const head=methodRow(()=>catalog(true))
  const options=[['Registradas',learning.tags815],['Por amostras',group()?.tags815],['Cronológico',time()?.tags815]].filter(([k,r])=>r||group()&&k!=='Registradas')
  const block=view.createDiv()
  const show=name=>{
   block.empty()
   const r=options.find(x=>x[0]===name)?.[1]
   if(!r)return nothing(block,name==='Cronológico'?'Histórico datado insuficiente':'Amostras insuficientes')
   divider(block,count(r.n)+(r.n===1?' amostra':' amostras'))
   table600(block,['Métrica','Sem tags','Com tags'],[
    ['Erro médio',fmt(r.maeWithout,3),fmt(r.maeWith,3)],
    ['±0,5',percent(r.withinWithout),percent(r.withinWith)],
    ['AUC',percent(r.aucWithout),percent(r.aucWith)],
    ['Top 20%',percent(r.topWithout),percent(r.topWith)]])
   const band=block.createDiv({cls:'meters1001'})
   metric(band,r.improved,'Melhoraram','trending-up',mint)
   metric(band,r.worsened,'Pioraram','trending-down','#df929e')
   metric(band,r.supported,'Evidência','badge-check',violet)
   if(r.gain&&(r.n<10||!Number.isFinite(r.se)||Math.abs(r.gain)<=1.96*r.se))label(block,'Diferença incerta','uncertain1001')
  }
  if(options.length)choices(head,'Método',options.map(([name])=>[name,name,name==='Registradas'?'circle-check':name==='Cronológico'?'calendar-days':'shuffle']),options[0][0],show)
  if(options[0])show(options[0][0])
 }
 function slices(el,r,report){
  const rowEl=(host,cls)=>host.createDiv({cls,attr:{role:'row'}})
  const prepare=el=>{el.setAttribute('role','table')
   for(const row of el.children)for(const field of row.children)
    field.setAttribute('role',row.classList.contains('header1003')?'columnheader':'cell')
  }
  const sets=[
   ['byConfidence','Confiança','shield-check'],['byBand','Faixa','star'],
   ['byMedia','Mídia','clapperboard'],['byRisk','Risco ≤ 2,5','triangle-alert','≤ 2,5']
  ].filter(([k])=>r[k]?.length)
  if(report?.items?.length)sets.push(['above','Acima da nota','trending-up','Acima'],['below','Abaixo da nota','trending-down','Abaixo'])
  if(!sets.length)return
  const picks=el.createDiv(),body=el.createDiv({cls:'results1003'})
  const show=k=>{
   view.dataset.cut=k;body.empty()
   const viewport=view.ownerDocument.defaultView
   if(k==='above'||k==='below'){
    const sign=k==='above'?1:-1
    const rows=report.items.map(t=>[t.title,t.actual,t.lab.engines[r.engine].score]).filter(([,a,p])=>(p-a)*sign>0)
     .sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1])).slice(0,6)
    return pages(body,rows,(e,part)=>{
     const head=rowEl(e,'miss1003 header1003')
     for(const title of ['Obra','Nota','Previsão','Diferença'])label(head,title)
     for(const [name,actual,predicted] of part){
      const line=rowEl(e,'miss1003')
      clipped(line,name,'work1003')
      label(line,fmt(actual));label(line,fmt(predicted))
      label(line,(sign>0?'+':'')+fmt(predicted-actual),'diff1003 '+(sign>0?'up1003':'down1003'))
     }
     prepare(e)
    },viewport.innerHeight<650?3:4)
   }
   const risk=k==='byRisk'
   pages(body,r[k],(e,part)=>{
    const head=rowEl(e,'row1003 header1003')
    for(const title of [sets.find(s=>s[0]===k)[1],'N','Erro','Viés',risk?'≤ 2,5':'±0,5'])label(head,title)
    for(const t of part){
     const row=rowEl(e,'row1003')
     const tone=k==='byConfidence'?({Alta:mint,Moderada:gold,Limitada:'#df929e'}[t.name]||violet):violet
     row.style.setProperty('--tone',tone)
     label(row,t.name,'name1003')
     label(row,count(t.n),'samples1003')
     label(row,fmt(t.mae))
     label(row,(t.bias>=.005?'+':'')+fmt(t.bias),'bias1003')
     const val=risk?t.observedLow:t.within
     const cell=row.createDiv({cls:'progress1003'})
     bar(cell,val,risk?gold:mint);label(cell,percent(val))
    }
    prepare(e)
   },viewport.innerHeight<650?3:5)
  }
  const initial=sets.find(([key])=>key===view.dataset.cut)?.[0]||sets[0][0]
  choices(picks,'Recorte',sets,initial,show,'cuts1003')
  show(initial)
 }
 function bar(host,value,tone){
  if(!Number.isFinite(value))return
  const track=host.createDiv({cls:'track1003',attr:{'aria-hidden':'true'}})
  const fill=track.createDiv()
  fill.style.width=Math.max(0,Math.min(100,value*100))+'%'
  fill.style.background=tone
 }
 function overview(el,m){
  const wrap=el.createDiv({cls:'overview1003'})
  const rate=wrap.createDiv({cls:'ring1001'})
  rate.style.setProperty('--tone',mint)
  rate.style.setProperty('--hit',String(Math.round(360*(m.within||0)))+'deg')
  rate.title='Erro de até meia estrela'
  label(label(rate,percent(m.within)),'±0,5','tol1001')
  for(const [value,text,tone] of [[fmt(m.mae,3)+' ★','Erro médio',gold],[count(m.n),'Amostras',violet]]){
   const metric=wrap.createDiv({cls:'value1003'})
   label(metric,value).style.color=tone;label(metric,text,'fine1001')
  }
  const scores=wrap.createDiv({cls:'scores1003'})
  for(const [name,value,tone] of [['AUC',m.auc,violet],['Top 20%',m.topHigh,gold]]){
   const line=scores.createDiv()
   label(line,name);bar(line,value,tone);label(line,percent(value))
  }
 }
 function annual(){
  begin('history')
  const head=title(view,'Histórico','history',home)
  if(!years.length)return nothing(view,'Sem avaliações')
  const block=view.createDiv()
  const show=year=>{
   block.empty()
   const r=learning.years[year],m=r.displayed
   if(!m)return nothing(block,'Sem avaliações')
   const wrap=block.createDiv({cls:'annual1001'})
   summary(wrap,m,'Erro médio','target',gold)
   slices(block,r)
  }
  let index=0
  const step=direction=>{index+=direction;draw()}
  const nav=head.createDiv({cls:'years1003'})
  const prev=years.length>1&&action1001(nav,'Ano anterior','chevron-left',()=>step(1))
  const year=label(nav,'','year1003')
  const next=years.length>1&&action1001(nav,'Ano seguinte','chevron-right',()=>step(-1))
  const draw=()=>{
   if(prev)prev.disabled=index===years.length-1
   if(next)next.disabled=index===0
   year.setText(years[index]);show(years[index])
  }
  draw()
 }
 function validation(){
  begin('validation')
  const head=methodRow(home)
  const body=view.createDiv({cls:'validation1003'})
  const show=k=>{
   body.empty()
   const report=k==='time'?time():group(),r=report?.lab,m=r?.averages?.[r.engine]
   if(!m)return nothing(body,'Amostras insuficientes')
   overview(body,m)
   slices(body,r,report)
  }
  choices(head,'Método',[['time','Cronológico','calendar-days'],['group','Por amostras','shuffle']],'time',show)
  show('time')
 }
 home()
 return reset=>{if(reset)simulated=true;home()}
}
function affinityDetails400(core,x,result){
 const box=new Modal(core.app);utility618(box);box.modalEl.addClass('affinityModal401');box.titleEl.setText('Afinidade · '+(x.m.title||x.f.basename))
 const body=box.contentEl;body.addClass('ph-affinity400');affinityStyles400(body)
 if(result.rating1001){
  box.titleEl.setText('Nota Registrada · '+(x.m.title||x.f.basename))
  affinityKpis401(body,[['Nota Registrada',result.score.toFixed(1),'#83bbae']])
  box.open();return
 }
 affinityKpis401(body,[['Nota Prevista',result.score.toFixed(1),'#b58af9'],['Confiança',result.confidence,'#83bbae']])
 affinityKpis401(body,[['Amostras Relacionadas',result.similar,'#83bbae'],['Amostras Independentes',result.samples,'#b58af9']])

 const block=body.createDiv({cls:'affinityBlock401'});block.createEl('h4',{text:'Composição da Previsão'})
 const contributions=[['Média Aprendida',result.base],['Autoria',result.contributions.authors],['Autores Favoritos',result.contributions.favoriteAuthors],['Temas e Combinações',result.contributions.themes],...(result.contributions.context600!==undefined?[['Mídia e combinações',result.contributions.context600]]:[]),...(result.engine!=='manual'&&result.contributions.neighbors!==undefined?[['Obras Semelhantes',result.contributions.neighbors]]:[])]
 if(result.semantic810)contributions.push(['Tags',result.semantic810.delta])
 if(result.discovery1010?.delta){
  const {delta,reference,mean,similarity,count}=result.discovery1010
  contributions.push(['Obras Semelhantes',delta,reference+(count>1?' e mais '+(count-1)+' da coleção':'')+' · '+mean.toFixed(1)+' ★ · '+Math.round(similarity*100)+'% de similaridade'])
 }
 if(result.continuity1000){
  const {delta,n,mean,weight}=result.continuity1000
  contributions.push(['Histórico da Coleção',delta,n+(n===1?' volume anterior':' volumes anteriores')+' · média '+mean.toFixed(2).replace('.',',')+' · peso '+Math.round(100*weight)+'%'])
 }
 const max=Math.max(.1,...contributions.slice(1).map(([,v])=>Math.abs(v)))
 for(const [i,[name,value,detail]] of contributions.entries()){
  const row=block.createDiv({cls:'affinityContribution401'});row.createEl('span',{text:name});const axis=row.createDiv({cls:i?'affinityAxis401':''})
  const ink=i?affinityInk401(value):'#b58af9'
  if(i&&Number(affinitySigned401(value))){const fill=axis.createEl('span');fill.style.background=ink;fill.style.width=(50*Math.abs(value)/max)+'%';if(value>0)fill.style.left='50%';else fill.style.right='50%'}
  row.createEl('strong',{text:i?affinitySigned401(value):value.toFixed(2)}).style.color=ink
  if(detail)row.createEl('small',{cls:'affinityContributionDetail401',text:detail})
 }
 if(result.engine!=='manual'&&result.rankPriority!=null){
  const adjustments=body.createDiv({cls:'affinityBlock401'})
  adjustments.createEl('h4',{text:'Ajustes de Prioridade'})
  const rows=[
   ['Interesses Recentes',result.interest600||0],
   ['Pendências do Acervo',-(result.penalty||0)],
   ['Risco de Insatisfação',-(result.purchaseRisk600||0)]
  ]
  for(const [name,value] of rows){
   const row=adjustments.createDiv({cls:'affinityContribution401'})
   row.createEl('span',{text:name})
   row.createDiv()
   row.createEl('strong',{text:affinitySigned401(value)}).style.color=affinityInk401(value)
  }
  affinityKpis401(body,[['Risco de nota ≤ 2.5',percent420(result.risk600||0),'#83bbae'],['Prioridade Final',result.rankPriority.toFixed(2),'#e1b767']])
 }
 const pairs=result.entries.filter(e=>e.kind==='pair')
 if(pairs.length){const block=body.createDiv({cls:'affinityBlock401'});block.createEl('h4',{text:'Combinações Temáticas'});for(const r of pairs){const line=block.createDiv({cls:'affinityError401'}),left=line.createDiv();left.createEl('strong',{text:r.label});left.createEl('small',{text:r.n+' Amostras'});line.createEl('strong',{text:affinitySigned401(r.delta)}).style.color=affinityInk401(r.delta)}}
 explainSemantic810(body,result,core.settings)

 box.open()
}
function affinityReport401(result,report,mode){
 if(!report.items.length){result.createEl('small',{text:mode==='time'?'Histórico Datado Insuficiente':'Amostras Insuficientes'}).style.textAlign='center';return}
 const models=[['new',labels410[default410],'#b58af9'],['previous',labels410.ridge,'#83bbae'],['old','Clássico','#829eb3'],['baseline','Média','#cbb484']]
 const target600=result;const header=result.createDiv({cls:'affinityReportTitle402'});header.createEl('h4',{text:'Erro Absoluto Médio'});header.createEl('small',{text:'· '+report.items.length+' Previsões Retrospectivas'})
 affinityKpis401(target600,models.map(([id,label,ink])=>[label,report[id].mae.toFixed(2),ink]))
 const table=target600.createEl('table',{cls:'modelCompare584'}),pct=v=>v===null?'—':Math.round(v*100)+'%',num=v=>affinitySigned401(v)
 for(const [i,values] of [['Métrica',...models.map(([,label])=>label)],['Ranking (AUC)',...models.map(([k])=>pct(report[k].auc))],['Top 20%',...models.map(([k])=>pct(report[k].topHigh))],['Erro ≤ 0.5',...models.map(([k])=>pct(report[k].within))],['Viés Médio',...models.map(([k])=>num(report[k].bias))],['Acerto ≥ 4.3',...models.map(([k])=>pct(report[k].high))],['Previsões ≥ 4.3',...models.map(([k])=>String(report[k].highN))]].entries()){const tr=table.createEl('tr');for(const [j,value] of values.entries()){const td=tr.createEl(i?'td':'th',{text:value});if(j>0&&!i)td.style.color=models[j-1][2]}}
 const errors=target600.createDiv({cls:'affinityBlock401'});errors.createEl('h4',{text:'Maiores Erros · '+models[0][1]})
 for(const r of [...report.items].sort((a,b)=>Math.abs(b.new-b.actual)-Math.abs(a.new-a.actual)).slice(0,8)){const line=errors.createDiv({cls:'affinityError401'}),left=line.createDiv(),right=line.createDiv({cls:'affinityErrorValues401'});left.createEl('strong',{text:r.title});if(r.day)left.createEl('small',{text:r.day});right.createEl('span',{text:r.new.toFixed(1)+' / '+r.actual.toFixed(1)});right.createEl('small',{text:'Prevista / Real'})}
}
// Shareable diagnostic: only local, selected-profile data, no titles, paths, author names,
// notes, covers or unrelated inventory. The pseudonymous sample links retain validation folds.
function affinityDiagnosticSnapshot402(data,owner,options,reports,now=new Date()){
 const samples=data.samples[owner],ids=new Map(samples.map((r,i)=>[r.id,'S'+String(i+1).padStart(4,'0')]))
 const authorKeys=[...new Set(samples.flatMap(s=>s.rows.flatMap(r=>r.authors)))].sort()
 const authors=new Map(authorKeys.map((a,i)=>[a,'A'+String(i+1).padStart(4,'0')]))
 const model=fitCached500(samples,owner,data.registry810)
 const tags815=semanticSummary815(model,options,owner)
 const evidence815=semanticEvidence810(model),tagIds=new Map([...evidence815.keys()].sort().map((id,i)=>[id,'T'+String(i+1).padStart(4,'0')]))
 const featureLabel=(kind,label)=>kind==='author'?authors.get(label):kind==='tag'?(tagIds.get(label)||label):label
 const coefficients=[...model.coefficients].map(([k,value])=>{const [kind,label]=parseKey970(k);return {kind,label:featureLabel(kind,label),value,support:model.support.get(k)||0}})
 const observed={highThreshold:high410,lowExclusiveThreshold:low420,unit:'independentSequence',componentCoverage:true,overall:evidence420(samples),themes:themeNames30.map(name=>({name,...evidence420(samples,r=>r.themes.includes(name)||r.size===name)})).filter(r=>r.n),authors:authorKeys.map(key=>({id:authors.get(key),...evidence420(samples,r=>r.authors.includes(key))})).filter(r=>r.n),pairs:[...new Set(samples.flatMap(s=>s.rows.flatMap(r=>pair400(r.themes))))].sort().map(name=>({name,...evidence420(samples,r=>pair400(r.themes).includes(name))}))}
 observed.tags815=[...tagIds].map(([key,id])=>{const {n,mean}=evidence815.get(key);return {id,n,mean}})
 const records=samples.map(s=>{const coverage=sampleDate442(s);return {id:ids.get(s.id),day:s.day,datePrecision:coverage.precision,rating:s.rating,weight:s.weight,rows:s.rows.map(r=>({media:r.md,section:r.section,themes:r.themes.slice(),tags815:(r.concepts810||[]).map(id=>tagIds.get(id)).filter(Boolean),size:r.size||null,authors:r.authors.map(a=>authors.get(a)),rating:r.rating,day:r.reliable?r.timing.day:null,datePrecision:r.reliable?'confirmed':'unknown',reliable:r.reliable,historyWeight:r.timing.historyWeight,recentWeight:r.timing.weight}))}})
 const byId=new Map(records.map(s=>[s.id,s]))
 const reportFor=mode=>{
  const r=reports.get(owner+' '+mode);if(!r)return null
  const items=r.items.map(({sampleId,lab,fold,day,actual,new:next,rank,previous,old,baseline})=>({lab,sample:ids.get(sampleId),...(Number.isInteger(fold)?{fold}:{}),day:day||null,actual,new:next,rank,previous,old,baseline,error:next-actual}))
  const segments=(kind)=>{
   const bins=new Map()
   for(const item of items){const record=byId.get(item.sample);if(!record)continue;const keys=new Set(record.rows.flatMap(row=>kind==='media'?[row.media]:row.themes));for(const key of keys){if(!bins.has(key))bins.set(key,[]);bins.get(key).push(item)}}
   return [...bins].map(([name,entries])=>({name,new:metrics400(entries,'new'),previous:metrics400(entries,'previous'),old:metrics400(entries,'old'),baseline:metrics400(entries,'baseline')}))
  }
  return {lab:r.lab,...(r.comparison1000?{comparison1000:r.comparison1000}:{}),tags815:r.tags815||null,method:mode==='time'?'chronological':'grouped',n:items.length,metrics:{new:r.new,previous:r.previous,old:r.old,baseline:r.baseline},items,byMedia:segments('media'),byTheme:segments('theme')}
 }
 const day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'),clock=[now.getHours(),now.getMinutes(),now.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':')
 const cal810=tags815.calibration
 const payload={schema:'phantasmagoria/affinity-diagnostic/1',version:VERSION140,engine:'9.7',tags815,...(cal810?{calibration810:cal810}:{}),profile:owner,generatedAt:now.toISOString(),referenceDay:data.today,coverage:diagnostic400(data,owner),
  settings:{mode:'auto',favoriteThemes:validPreferenceThemes315(owner==='partner'?options.preferredPartner:options.preferred),avoidedThemes:validPreferenceThemes315(owner==='partner'?options.avoidedPartner:options.avoided),favoriteAuthors:authorKeys.filter(a=>options.favoriteAuthorOf?.(a,owner)).map(a=>authors.get(a))},
  protocol:{tags815:{revision:'9.7',mode:'auto',engine:'unified',pairedBySequence:true,gain:'maeWithout-maeWith',declaredPreferencesOmitted:true,prospective:'recordedPairsOnly'},grouped:{folds:5,groupedBySequence:true,recent:false,datesOmitted:true},chronological:{minEarlier:5,maxTargets:48,requiresReliableDate:true,strictlyEarlier:true,cutoff:"beforeFirstRatedComponent"},validationMode:'auto',declaredPreferencesOmitted:true,lab600:{repetitions:5,primaryComparison:"historicalWithoutCurrentPreferences",segmentation:"firstSplit",interval:"approximate95MAE",thresholdLow:2.5,pairedBySequence:true},metadataCurrent:true,anonymousLabels:true},
  calibration600:preferences600(model,owner,options),model:{engines600:all600,base:model.base,mass:model.mass,coefficients,candidates:candidates410,retrospectiveCandidate:default410},observed,prospective:prospective410(options.learning410,owner),samples:records,validation:{grouped:reportFor('group'),chronological:reportFor('time')}}
 return {day,clock,json:JSON.stringify(payload,null,2)+'\n'}
}
function affinityLab400(core,works,groups,options,showPartner){
 const box=new Modal(core.app);utility618(box);box.modalEl.addClass('affinityModal401');box.modalEl.addClass('lab610');box.modalEl.addClass('pred1000');box.titleEl.setText('');skin831(box,'sparkles')
 const heading=box.titleEl.createEl('span',{text:'Diagnóstico Preditivo'})
 const body=box.contentEl,data=predictorData400(works,groups,options);body.addClass('ph-affinity400');affinityStyles400(body)
 const out=body.createDiv({cls:'affinityLabBody401'}),reports=new Map()
 let owner='me',alive=true,runId=0;box.onClose=()=>{alive=false;runId++}
 const render=()=>{
  runId++;out.empty()
  if(showPartner)affinitySwitch401(out,[['me','Meu Perfil'],['partner','Perfil Dela']],owner,id=>{if(id!==owner){owner=id;render()}},'Perfil')
  const d=diagnostic400(data,owner),learning=prospective410(core.settings?.affinityLearning410||options.learning410,owner)
  const fit=fitCached500(data.samples[owner],owner,data.registry810)
  const controls=out.createDiv({cls:'tools1001'})
  const execute=async action=>{
   const exporting=action!=='validate'
   if(run.disabled)return
   const id=++runId,selected=owner,active=()=>alive&&runId===id,buttons=out.querySelectorAll('button:enabled,select:enabled')
   for(const b of buttons)b.disabled=true
   try{
    const pending610=new Map()
    for(const m of ['group','time']){
     if(exporting&&reports.has(selected+' '+m))continue
     status.setText(m==='time'?'Cronológico…':'Por Amostras…')
     const r=await (m==='time'?backtest400:crossvalidate400)(works,groups,options,selected,active,(i,n)=>status.setText((m==='time'?'Cronológico':'Por Amostras')+' · '+i+'/'+n))
     if(!r||!active())return
     pending610.set(selected+' '+m,r)
    }
    if(!active())return
    for(const [k,v] of pending610)reports.set(k,v);refresh610(!exporting)
    if(exporting){
     const snapshot=affinityDiagnosticSnapshot402(data,selected,{...options,learning410:core.settings?.affinityLearning410||options.learning410},reports)
     if(action==='copy'||action==='fullCopy'){
      await copy260(core.app,JSON.stringify(action==='fullCopy'?JSON.parse(snapshot.json):summary500(JSON.parse(snapshot.json))),action==='fullCopy'?'Copiar diagnóstico completo':'Copiar JSON',false,action==='fullCopy'?'Diagnóstico completo copiado em JSON.':'Resumo copiado em JSON.')
     }else{
      const path=await saveCatalogSnapshot352(core.app.vault,snapshot,'json','Phantasmagoria Diagnóstico Preditivo '+(selected==='partner'?'Perfil Dela':'Meu Perfil'))
      if(active())new Notice('Diagnóstico Exportado · '+path)
     }
    }
   }catch(e){if(active()){new Notice(action==='copy'||action==='fullCopy'?'Não Foi Possível Copiar o Diagnóstico.':exporting?'Não Foi Possível Exportar o Diagnóstico.':'Não Foi Possível Executar a Validação.');console.error('Phantasmagoria · Afinidades',e)}}
   finally{if(active()){status.setText('');for(const b of buttons)b.disabled=false}}
  }
  const run=action1001(controls,'Executar Validação','scan-line',()=>execute('validate'),'affinityRun401')
  run.addClass('primary831');run.createEl('span',{text:'Validar histórico'})
  for(const [name,icon,action] of [['Guia do diagnóstico','circle-help','guide'],['Copiar JSON','copy','copy'],['Copiar diagnóstico completo','clipboard-list','fullCopy'],['Exportar JSON','download','export']]){
   const b=action1001(controls,name,icon,()=>action==='guide'?guide610(core):execute(action))
   if(action==='fullCopy')b.addClass('copyFull588')
  }
  const status=out.createDiv({cls:'affinityWorkStatus402',attr:{role:'status','aria-live':'polite'}}),result=out.createDiv({cls:'affinityLab400'})
  const refresh610=dashboard610(result,d,learning,preferences600(fit,owner,options),reports,owner,controls,tagHistory815(fit,options.semantic810),heading)
 }
 render();box.open()
}
function affinitySettings400(host,core,p,works,groups,options,showPartner,redraw){
 const panel=host.createDiv({cls:'affinityPanel401 affinitySettings971'})
 const data=predictorData400(works,groups,options)
 const samples=panel.createDiv({cls:'affinitySamples971'})
 const profiles=[['moon','Meu Perfil',data.samples.me.length]]
 if(showPartner)profiles.push(['sun','Perfil Dela',data.samples.partner.length])
 for(const [symbol,label,count] of profiles){
  const card=samples.createDiv({cls:'affinitySample971 '+symbol+'9815'})
  const badge=card.createEl('span',{cls:'profileIcon9815',attr:{'aria-hidden':'true'}})
  const svg=tag=>card.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag)
  const icon=svg('svg'),path=svg('path')
  icon.setAttribute('viewBox','-9 -9 18 18')
  icon.setAttribute('aria-hidden','true')
  path.setAttribute('d',symbol==='moon'
   ?'M-1.9 -6.7A7 7 0 1 0 6.7 2A6.8 6.8 0 0 1-1.9 -6.7ZM4 -7V-2.6M1.8 -4.8H6.2'
   :'M4 0a4 4 0 1 0-8 0a4 4 0 1 0 8 0ZM0 -6.5V-8.1M0 6.5V8.1M6.5 0H8.1M-6.5 0H-8.1M4.6 -4.6L5.7 -5.7M4.6 4.6L5.7 5.7M-4.6 4.6L-5.7 5.7M-4.6 -4.6L-5.7 -5.7')
  icon.appendChild(path)
  badge.appendChild(icon)
  card.createEl('span',{text:label,cls:'affinitySampleLabel971'})
  const value=card.createDiv({cls:'affinitySampleValue971'})
  value.createEl('strong',{text:String(count)})
  value.createEl('span',{text:count===1?'amostra':'amostras'})
 }
 const diagnose=button(panel,'Diagnóstico Preditivo',()=>affinityLab400(core,works,groups,{...options,...predictionSettings400(core.settings)},showPartner))
 diagnose.addClass('affinityDiagnostic401','affinityDiagnostic971')
}

// Daily exposure ledger: only hashes of selected works, never names or ratings.
const buyAge325=(day,prior)=>(Date.parse(day+'T12:00:00Z')-Date.parse(prior+'T12:00:00Z'))/86400000
function buyHistory325(settings,day){
 const days=new Map(),validKey=k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k)
 for(const item of Array.isArray(settings?.buyRotation325?.days)?settings.buyRotation325.days:[]){
  const d=item?.day,age=typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)?buyAge325(day,d):NaN
  if(!Number.isInteger(age)||age<0||age>7)continue
  const v=days.get(d)||{day:d,ids:new Set(),featured:new Set()}
  for(const k of Array.isArray(item.ids)?item.ids:[])if(validKey(k))v.ids.add(k)
  for(const k of Array.isArray(item.featured)?item.featured:[])if(validKey(k)&&v.ids.has(k))v.featured.add(k)
  days.set(d,v)
 }
 return [...days.values()].sort((a,b)=>buyAge325(day,b.day)-buyAge325(day,a.day)).map(v=>({day:v.day,ids:[...v.ids],featured:[...v.featured]}))
}
function buyRotation325(settings={},day=date()){
 const exposure=new Map()
 for(const entry of buyHistory325(settings,day)){
  const age=buyAge325(day,entry.day)
  if(age<1)continue // same-day selections never change today's order
  const feature=new Set(entry.featured)
  for(const k of entry.ids)exposure.set(k,(exposure.get(k)||0)+(.038+(feature.has(k)?.020:0))*2**(-(age-1)/2))
 }
 return {day,penalty:k=>Math.min(.12,exposure.get(k)||0)}
}
function recordBuyRotation325(settings,day,rows){
 const days=buyHistory325(settings,day)
 const prior=days.find(v=>v.day===day),ids=new Set(prior?.ids||[]),featured=new Set(prior?.featured||[])
 for(const row of rows)if(row.rank>=4&&(cultural570(row.x)||rows.slice(0,6).includes(row)))ids.add(buyId325(row.x))
 for(const row of rows.slice(0,6))if(row.rank>=4)featured.add(buyId325(row.x))
 if(!ids.size&&!prior&&!settings.buyRotation325)return false
 const next={days:[...days.filter(v=>v.day!==day),...(ids.size?[{day,ids:[...ids],featured:[...featured]}]:[])]}
 if(JSON.stringify(settings.buyRotation325)===JSON.stringify(next))return false
 settings.buyRotation325=next
 return true
}
function curatedBuys31(plan,prefs,taste,limit=18,rotation=buyRotation325()){
 const allowed=new Set(queueVisible291(plan.map(r=>r.x),prefs,taste).map(x=>x.f.path))
 const rows=plan.filter(r=>allowed.has(r.x.f.path)).map(r=>({...r,taste31:cultural570(r.x)?taste.evaluate(r.x):{score:0},buyKey325:buyId325(r.x)}))
 // Priority never participates in rotation, even on days with few eligible suggestions.
 const rankScore=r=>r.taste31.rankPriority??r.taste31.priorityScore??r.taste31.score
 const fixedOrder=(a,b)=>a.rank-b.rank||Number(!!b.fav)-Number(!!a.fav)||buyScoreDiff325(rankScore(b),rankScore(a))||String(b.when||'').localeCompare(String(a.when||''))||buyHashOrder325(a.buyKey325,b.buyKey325)
 const priority=rows.filter(r=>r.rank<=3&&cultural570(r.x)).sort(fixedOrder)
 const picks=[],counts=new Map(),samples=new Set(),topics=new Map(),medias=new Map()
 const daily=new Map()
 const candidates=rows.filter(r=>r.rank>=4&&r.taste31.qualifies)
 for(const r of candidates){
  const key=hash141('buy-daily325|'+rotation.day+'|'+r.buyKey325)
  daily.set(r.buyKey325,{key,offset:.05*parseInt(key.slice(0,8),16)/4294967296-Math.min(.08,rotation.penalty(r.buyKey325))})
 }
 // Affinity remains dominant. Bounded daily variation/exposure only moves comparable works;
 // the diversity caps are unchanged, and no unqualified candidate enters the list.
 const topicOf=r=>{const t=r.taste31;return t.reason&&!t.reason.startsWith('Autor')?t.owner+'|'+t.reason:''}
 const valid=r=>{const t=r.taste31,k=topicOf(r);return !samples.has(t.owner+'|'+t.sample)&&!t.authorKeys.some(a=>(counts.get(t.owner+'|'+a)||0)>=2)&&(!k||(topics.get(k)||0)<3)}
 const adjusted=r=>rankScore(r)+daily.get(r.buyKey325).offset-.025*(topics.get(topicOf(r))||0)-Math.min(.035,.01*Math.max(0,(medias.get(r.taste31.owner+'|'+r.taste31.media)||0)-2))
 const compare=(a,b)=>buyScoreDiff325(adjusted(b),adjusted(a))||buyScoreDiff325(rankScore(b),rankScore(a))||buyHashOrder325(daily.get(a.buyKey325).key,daily.get(b.buyKey325).key)||buyHashOrder325(a.buyKey325,b.buyKey325)
 while(picks.length<limit){
  const eligible=candidates.filter(valid)
  if(!eligible.length)break
  const best=Math.max(...eligible.map(rankScore))
  // Only comparable scores can trade places; a gap over 0.12 cannot be reversed by the rotation.
  const available=eligible.filter(r=>rankScore(r)>=best-.12-1e-8).sort(compare)
  const r=available[0],t=r.taste31,group=t.owner+'|'+t.sample,k=topicOf(r),md=t.owner+'|'+t.media
  candidates.splice(candidates.indexOf(r),1);samples.add(group)
  for(const a of t.authorKeys){const key=t.owner+'|'+a;counts.set(key,(counts.get(key)||0)+1)}
  if(k)topics.set(k,(topics.get(k)||0)+1);medias.set(md,(medias.get(md)||0)+1)
  picks.push(r)
 }
 return mix572(priority,picks,rows.filter(r=>!cultural570(r.x)),rotation).map(r=>({...r,reasonText:!cultural570(r.x)?r.reason:taste.explainBuy?taste.explainBuy(r.x,r):purchaseReason420(r,r.taste31)}))
}
// Paridade visual nunca pode esconder uma compra prioritária.
function pairedBuys324(rows,bands){
 return !bands?.length&&!rows.some(r=>!cultural570(r.x))&&rows.length%2&&rows[rows.length-1]?.rank>3?rows.slice(0,-1):rows.slice()
}
// The day retains the leading media and uses smooth gradients for ties; registrations alone stay neutral.
function calendarTone31(entries){
 const counts=new Map()
 for(const e of entries){if(e.activity===false)continue;const k=oracleType206(e.x.m);counts.set(k,(counts.get(k)||0)+1)}
 const sorted=Array.from(counts).sort((a,b)=>b[1]-a[1]||collator214.compare(a[0],b[0]))
 if(!sorted.length)return {color:'#77717c',dominant:[],summary:'Só cadastros',count:0}
 const leaders=sorted.filter(k=>k[1]===sorted[0][1]).map(k=>k[0])
 const total=sorted.reduce((s,k)=>s+k[1],0),opacity=[0,.78,.92,1][Math.min(3,total)]
 const col=k=>oracleTypes206[k]?.[1]||'#b58af9'
 const tint=k=>`color-mix(in srgb,${col(k)} ${Math.round(opacity*100)}%,var(--background-secondary,#262326))`
 const color=leaders.length===1?tint(leaders[0]):'linear-gradient(135deg,'+leaders.map((k,i)=>tint(k)+' '+(100*i/(leaders.length-1)).toFixed(2)+'%').join(',')+')'
 return {color,dominant:leaders,summary:sorted.map(([k,n])=>k+' '+n).join(' · '),count:total}
}
function statsProgress31(entries,include,m={}){
 const high=new Map(),result={episodes:0,estimated:false}
 let finished=false
 function add(id,value,e){
  id=+id||1
  const n=+value,prior=high.get(id)||0
  if(!Number.isSafeInteger(n)||n<=prior)return
  high.set(id,n)
  if(include(e)){result.episodes+=n-prior;result.estimated||=!!e.data?.estimated}
 }
 const sorted=[...entries].sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.data?.time||'').localeCompare(String(b.data?.time||''))||((a.index||0)-(b.index||0)))
 for(const e of sorted){
  const d=e.data||{}
  if(e.status===states[2]||d.u&&d.u!=='Episódios')continue
  if(finished&&e.repeat){high.clear();finished=false}
  for(const [id,n] of Object.entries(d.prior22||{}))add(id,n,e)
  const n=Array.isArray(d.checked22)?new Set(d.checked22).size:d.n
  add(d.season,n??(e.status===states[1]?d.total:null),e)
  if(e.status===states[1])finished=true
 }
 const status=m.storedStatus320||m.status,done=status===states[1]
 if(status&&status!==states[2]){
  const current=+m.season||1,positions={...m.seasonPositions}
  if(m.position!=null)positions[current]=m.position
  const lengths={...m.seasons}
  if(m.total)lengths[current]=m.total
  const snapshot={date:(done&&m.finished)||m.date||''}
  for(const id of new Set([...Object.keys(positions),...Object.keys(m.checked22||{}),...Object.keys(m.completedBefore20||{}),...Object.keys(lengths)])){
   const checked=m.checked22?.[id]
   const n=Array.isArray(checked)?new Set(checked).size:positions[id]
   add(id,done?(m.completedBefore20?.[id]??(Array.isArray(checked)?n:lengths[id]||n)):n,snapshot)
  }
 }
 return result
}
// Cards carry only the primary reason, never ellipsis or an additional hover affordance.
function shortBuyReason312(reason){
 const [kind,detail]=String(reason||'').split(' · ')
 if(kind==='Iniciar coleção'||kind==='Iniciar Coleção'||kind==='Iniciar coleção favorita')return 'Iniciar Coleção'
 if(kind==='Afinidade')return detail||present(kind)
 if(kind==='Fase atual')return 'Em Alta'
 if(kind==='Primeiro volume da coleção'||kind==='Primeira obra da coleção')return 'Iniciar Coleção'
 if(kind==='Falta para continuar')return 'Continuar Coleção'
 return kind
}
function compactLaunch312(info){
 if(info.days!==null&&info.days!==undefined&&info.days<-1)return 'Lançado há '+Math.abs(info.days)+' dias'
 return launchLabel2120(info)
}

const statsViews31=['Visão Geral','Atividade','Acervo','Afinidade']
const statsStocks31=['Acervo','Wishlist','Concluídas']
function readPages586(m,entries,inRange){
 if(m.hub700||entries.some(e=>e.data?.read700))return pages700(entries,inRange)
 const valid=n=>Number.isSafeInteger(+n)&&+n>0?+n:0
 let high=0,total=0,finished=false
 function add(n,date){
  if(n<=high)return
  if(inRange({date:date||''}))total+=n-high
  high=n
 }
 const sorted=[...entries].sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.data?.time||'').localeCompare(String(b.data?.time||''))||((a.index||0)-(b.index||0)))
 for(const e of sorted){
  if(e.status===states[2])continue
  const d=e.data||{},done=e.status===states[1]
  if(d.u&&d.u!=='Páginas')continue
  if(finished&&e.repeat){high=0;finished=false}
  const length=valid(m.total)||valid(d.total)||valid(d.t)
  const n=valid(d.n)
  add(done&&length?length:Math.min(n,length||n),e.date)
  if(done)finished=true
 }
 const status=m.storedStatus320||m.status
 if(status!==states[2]){
  const n=valid(m.position),length=valid(m.total),done=status===states[1]
  add(done&&length?length:Math.min(n,length||n),done?m.finished||m.date:m.date)
 }
 return total
}
function pagesCard586(host,totals){
 const card=host.createDiv({cls:'pages586'}),line=card.createDiv({cls:'pagesLine586'}),title=line.createDiv({cls:'pagesTitle586'})
 const fmt=n=>n.toLocaleString('pt-BR')
 setIcon(title.createEl('span'),'book-open')
 title.createEl('strong',{text:fmt(Object.values(totals).reduce((a,b)=>a+b,0))})
 title.createEl('span',{text:'páginas lidas'})
 const bar=card.createDiv({cls:'pagesBar586',attr:{'aria-hidden':'true'}}),legend=line.createDiv({cls:'pagesLegend586'})
 for(const [label,n] of Object.entries(totals)){
  const color=media620[label==='Livros'?'Literatura':label][1]
  if(n){const part=bar.createDiv();part.style.setProperty('flex',n+' 1 0px');part.style.setProperty('background-color',color)}
  const item=legend.createDiv()
  item.style.setProperty('--ink586',color)
  item.createEl('span',{text:label})
  item.createEl('strong',{text:fmt(n)})
 }
}

function statsSummary31(rows,groups,{range='',since='',until='',registrations=false,read,alive=()=>true}={}){
 rows=rows.filter(x=>!x.m.work700||x.m.hub700)
 rows=rows.filter(cultural570)
 rows=[...new Map(rows.map(x=>[x.f.path,x])).values()]
 return (async()=>{
  const completed=new Set(),abandoned=new Set(),seen=new Set(),days=new Map(),months=new Map(),tagScopes812=new Map()
  const pages586={Livros:0,'Mangás':0,Quadrinhos:0}
  let count=0,repeats=0,pages=0,episodes=0,estimated=false,unreadable=0,partial=0
  const inRange=e=>inPeriod(e.date,range,since,until)
  for(const x of rows){
   if(!alive())return null
   const m=x.m;let entries=[]
   try{entries=history(splitDoc(await read(x.f)).body)}catch{unreadable++;continue}
   if((m.consumo261&&!entries.length)||m.snapshot261||m.finished){
    if((m.storedStatus320||m.status)===states[1]&&(!range||m.finished&&inPeriod(m.finished,range,since,until)))completed.add(x)
    if(completed.has(x)||!range&&(m.status!==states[2]||rating170(m.rating))||m.started&&inPeriod(m.started,range,since,until))seen.add(x)
   }
   // Initial cadastros are only included if the user explicitly enables them. Do not
   // manufacture historical events from a current progress snapshot.
   const listed=entries.length?entries:m.emptyHistory||!m.date?[]:[m]
   // Sem data de consumo, o estado atual só informa o total histórico.
   if(!range&&!listed.length&&normalize(m.storedStatus320||m.status)===states[4])abandoned.add(x)
   const scopes=tagScopesForWork812(m,listed,inRange)
   if(scopes.size)tagScopes812.set(x,scopes)
   if(unit(m.format)==='Episódios'){
    const deltas=statsProgress31(entries,inRange,m)
    episodes+=deltas.episodes;estimated||=deltas.estimated
   }
   if(unit(m.format)==='Páginas'){const key=authorSection203(m);if(Object.hasOwn(pages586,key))pages586[key]+=readPages586(m,entries,inRange)}
   for(const e of listed){
    if(!isActivity(e,registrations)||!inRange(e))continue
    const day=String(e.date||'');seen.add(x);count++;if(e.repeat)repeats++;if(e.status===states[1]&&!platinumEvent921(e))completed.add(x)
    if(e.status===states[4]&&!e.data?.registration700)abandoned.add(x)
    if(/^\d{4}-\d\d-\d\d$/.test(day)){if(!days.has(day))days.set(day,[]);days.get(day).push({x,activity:isActivity(e,false),e})}
    if(/^\d{4}-\d\d/.test(day)){const mo=day.slice(0,7);if(!months.has(mo))months.set(mo,{n:0,rows:new Set()});const a=months.get(mo);a.n++;a.rows.add(x)}
    if(e.data?.estimated)partial++
   }
  }
  pages=Object.values(pages586).reduce((sum,n)=>sum+n,0)
  const rated=rows.filter(x=>(!range||seen.has(x))&&rating170(x.m.rating))
  return {pages586,tagScopes812,completed:[...completed],abandoned:[...abandoned],seen:[...seen],count,repeats,pages,episodes,estimated,unreadable,partial,days,months,rated,ratings:rated.map(x=>rating170(x.m.rating))}
 })()
}
function statThemeRows31(rows,metric='quantidade',includeLength=false){
 const names=includeLength?themeNames30:manualNames30
 return names.map(name=>{
  const list=rows.filter(x=>themeTags30(x.m).includes(name)),rated=list.filter(x=>rating170(x.m.rating))
  const value=metric==='nota'?(rated.length?rated.reduce((sum,x)=>sum+rating170(x.m.rating),0)/rated.length:0):list.length
  return {name,value,rows:metric==='nota'?rated:list,color:themePalette30[name]}
 }).filter(r=>r.value).sort((a,b)=>b.value-a.value||collator214.compare(a.name,b.name))
}
function statsOwner313(showPartner,owner){return showPartner&&(owner==='both'||owner==='partner')?owner:'me'}
function statsOwnerRows312(works,groups,showPartner,owner){
 const scope=statsOwner313(showPartner,owner),owns=identities240([...groups,...works])
 return scope==='both'?works:works.filter(x=>owns(x.m)===(scope==='partner'))
}
function statsRatingRows312(rows,groups,kind){
 const keys=kind==='theme'?manualNames30:Object.keys(oracleTypes206)
 const groupPaths=new Set(groups.map(x=>x.f.path))
 return keys.map(name=>{
  const list=rows.filter(x=>rating170(x.m.rating)&&(kind==='theme'?manualThemes30(x.m).includes(name):oracleType206(x.m)===name))
  const samples=new Map()
  for(const x of list){const k=paths222(x.m).find(p=>groupPaths.has(p))||x.f.path;if(!samples.has(k))samples.set(k,[]);samples.get(k).push(rating170(x.m.rating))}
  const means=[...samples.values()].map(xs=>xs.reduce((a,b)=>a+b,0)/xs.length)
  return {name,value:means.length?means.reduce((a,b)=>a+b,0)/means.length:0,rows:list,color:kind==='theme'?themePalette30[name]:oracleTypes206[name][1],n:means.length}
 }).filter(r=>r.n).sort((a,b)=>b.value-a.value||b.n-a.n||collator214.compare(a.name,b.name))
}
const statMonths1040=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
function statLanguage1040(m){
 const names=editionCodes993(m).map(c=>languages666[c])
 return names.join(' · ')||String(m.language||m.editionLanguage||m.bookLanguage||'').trim()||'Não informado'
}
function statsMediaRows31(rows){
 const keys=Object.keys(oracleTypes206)
 return keys.map(name=>({name,rows:rows.filter(x=>oracleType206(x.m)===name),color:oracleTypes206[name][1]})).filter(r=>r.rows.length).map(r=>({...r,value:r.rows.length})).sort((a,b)=>b.value-a.value||collator214.compare(a.name,b.name))
}
function statsSize31(rows){
 return ['Curto','Longo','Sem duração'].map((name,i)=>({name,value:rows.filter(x=>(length30(x.m)||'Sem duração')===name).length,rows:rows.filter(x=>(length30(x.m)||'Sem duração')===name),color:i===2?'#77717c':themePalette30[name]})).filter(x=>x.value)
}
function statsOwnedCollections31(groups,works,selected){
 const allowed=new Set(selected.map(workId700))
 works=collapse700(works.map(x=>x.root700?{...x,root700:{...x.root700,m:{...x.root700.m,pin700:'',active700:''}}}:x),x=>x.m.owned)
 const started=[],complete=[]
 for(const g of groups){
  const vs=members22(works,g.f.path).filter(w=>!w.m.phExample161)
  if(!vs.length||!vs.some(w=>allowed.has(workId700(w))&&collect(w.m.format)&&w.m.owned&&!wish25(w.m)))continue
  started.push(g)
  const total=Number(g.m.total),slots=new Set(vs.map(w=>Number(w.m.volume)))
  if(g.m.publication222==='ended'&&Number.isSafeInteger(total)&&total>0&&vs.length===total&&slots.size===total&&[...slots].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=total)&&vs.every(w=>collect(w.m.format)&&w.m.owned&&!wish25(w.m)))complete.push(g)
 }
 return {started,complete,incomplete:started.filter(g=>!complete.includes(g))}
}
function favoriteThemes314(host,{p,core,icon,showPartner=false,ownerScope=p.statsOwner31,compareOwners=false,onChange=()=>{}}){
 const scope=statsOwner313(showPartner,ownerScope),both=scope==='both'
 const card=host.createDiv({cls:'statCard31 favoriteThemes314 themePreferences319'}),ownerButtons=new Map()
 card.createEl('style',{text:` .ph-home .favoriteThemes314.themePreferences319{display:grid;gap:7px;padding:0!important;min-width:0;border:0!important;background:transparent!important}
 .ph-home .themePreferences319 .preferenceGroups315{display:flex;flex-wrap:wrap;gap:7px;min-width:0;align-items:flex-start}
 .ph-home .themePreferences319 .preferenceGroup315{flex:1 1 var(--prefBasis315,168px);min-width:0;display:flex;flex-direction:column;gap:6px;padding:10px 11px;border:1px solid color-mix(in srgb,var(--prefAccent315) 36%,var(--background-modifier-border));background:linear-gradient(135deg,color-mix(in srgb,var(--prefAccent315) 9%,var(--background-primary)),var(--background-primary) 90%);border-radius:6px}
 .ph-home .themePreferences319 .favoriteHead314{display:flex;align-items:center;justify-content:space-between;gap:5px;min-width:0}
 .ph-home .themePreferences319 .favoriteTitle314{display:flex;align-items:center;gap:6px;min-width:0}
 .ph-home .themePreferences319 .favoriteTitle314 h4{font-size:12px;font-weight:600;margin:0;line-height:1.3;color:var(--prefAccent315);overflow-wrap:anywhere}
 .ph-home .themePreferences319 .favoriteTitle314>.ph-icon{display:flex!important;align-items:center;justify-content:center;flex:0 0 13px;align-self:center;width:13px;height:13px;margin:0!important;line-height:0}
 .ph-home .themePreferences319 .favoriteTitle314 svg{display:block;width:13px;height:13px;margin:0!important}
 .ph-home.ph-home .themePreferences319 .preferenceEdit315{display:grid!important;place-items:center;flex:none;width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;padding:0!important;border-radius:5px!important}
 .ph-home .themePreferences319 .preferenceEdit315 svg{width:13px;height:13px}
 .ph-home .themePreferences319 .favoriteOwners314{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .ph-home.ph-home .themePreferences319 .favoriteOwners314>button[aria-pressed="true"]{color:#71bba8!important;-webkit-text-fill-color:currentColor!important;border-color:#71bba8!important;background:color-mix(in srgb,#71bba8 8%,var(--background-primary))!important}
 .ph-home .themePreferences319 .preferenceGrid315{display:flex;flex-wrap:wrap;gap:5px;min-width:0}
 .ph-home .themePreferences319 .preferenceTile315{display:flex;align-items:center;justify-content:center;flex:1 1 96px;gap:5px;min-width:0;min-height:29px;padding:5px 7px;font-size:11px;font-weight:550;line-height:1.25;overflow-wrap:anywhere;color:var(--favInk314);border-radius:5px;border:1px solid color-mix(in srgb,var(--favInk314) 24%,var(--background-modifier-border));background:linear-gradient(110deg,color-mix(in srgb,var(--favInk314) 12%,var(--background-primary)),color-mix(in srgb,var(--favInk314) 4%,var(--background-primary)))}
 .ph-home .themePreferences319 .preferenceTile315>.preferenceLabel318{display:block;align-self:center;min-width:0;margin:0!important;padding:0!important;line-height:14px;text-align:center;overflow-wrap:anywhere}
 .ph-home .themePreferences319 .preferenceTile315>.ph-icon{display:flex!important;flex:0 0 12px!important;align-self:center;align-items:center!important;justify-content:center!important;width:12px!important;height:12px!important;min-width:12px!important;min-height:12px!important;margin:0!important;padding:0!important;line-height:0!important}
 .ph-home .themePreferences319 .preferenceTile315>.ph-icon svg{display:block!important;flex:none;width:12px!important;height:12px!important;margin:0!important;padding:0!important;vertical-align:middle}
 .ph-home .themePreferences319 :is(.prefFavorite315,.prefAvoided315) .preferenceTile315 .ph-icon svg{fill:var(--favInk314)}
 .ph-home .themePreferences319 .prefAvoided315 .preferenceTile315{background:color-mix(in srgb,var(--prefAccent315) 6%,var(--background-primary));border-color:color-mix(in srgb,var(--prefAccent315) 24%,var(--background-modifier-border))}
 @container(max-width:330px){.ph-home .themePreferences319 .preferenceGroup315{flex-basis:100%}}
 .ph-home .themePreferences319 .favoriteOwners314>button{width:100%;min-width:0;min-height:27px;height:auto;white-space:normal!important;font-size:11px;line-height:1.2;padding:4px 5px}
 .themePreferences319{display:grid;container-type:inline-size;min-width:0}.affinityPreferenceProfiles401{display:grid;gap:9px}.affinityPreferenceProfile401{display:grid;gap:5px}.affinityPreferenceProfile401>small{font-size:11px;color:var(--text-muted);text-align:center}`})
 let owner=both?(p.favoriteOwner314==='partner'?'partner':'me'):scope
 if(both&&!compareOwners){
  const tabs=card.createDiv({cls:'favoriteOwners314'})
  for(const [id,label] of [['me','Meu Perfil'],['partner','Perfil Dela']]){
   const b=button(tabs,label,()=>{owner=id;p.favoriteOwner314=id;paint()});ownerButtons.set(id,b)
  }
 }
 const profiles=card.createDiv({cls:'affinityPreferenceProfiles401'})
 function paint(){
  for(const [id,b] of ownerButtons)b.setAttribute('aria-pressed',String(id===owner))
  profiles.empty()
  for(const currentOwner of both&&compareOwners?['me','partner']:[owner]){
   const chosen=themePreferences315(core.settings,currentOwner)
   const profile=profiles.createDiv({cls:'affinityPreferenceProfile401'})
   if(both&&compareOwners)profile.createEl('small',{text:currentOwner==='partner'?'Perfil Dela':'Meu Perfil'})
   const groups=profile.createDiv({cls:'preferenceGroups315'})
  for(const [kind,label,glyph,accent] of [['favorite','Temas Favoritos','heart','#e68bb0'],['avoided','Temas Evitados','thumbs-down','#829eb3']]){
   const list=chosen[kind],group=groups.createDiv({cls:'preferenceGroup315 '+(kind==='avoided'?'prefAvoided315':'prefFavorite315')})
   group.style.setProperty('--prefBasis315',Math.min(560,Math.max(168,list.length*103+18))+'px')
   group.style.setProperty('--prefAccent315',accent)
   const head=group.createDiv({cls:'favoriteHead314'}),heading=head.createDiv({cls:'favoriteTitle314'})
   icon(heading,glyph,accent);heading.createEl('h4',{text:label})
   const edit=button(head,'',()=>{
    const selectedOwner=currentOwner
    editThemePreference315(core,selectedOwner,kind,()=>{
     if(card.isConnected)localScroll24(host,()=>{paint();onChange()})
     for(const other of core.panels||[])if((other!==p||!card.isConnected)&&!other.path&&['Início','Estatísticas','Sistema','Recomendado'].includes(other.tab))core.queue24?.(other)
    })
   })
   edit.addClass('ph-action','preferenceEdit315');edit.setAttribute('aria-label','Editar '+label);icon(edit,list.length?'pencil':'plus',accent)
   if(!list.length)continue
   const grid=group.createDiv({cls:'preferenceGrid315'})
   for(const theme of list){
    const tile=grid.createDiv({cls:'preferenceTile315'});tile.style.setProperty('--favInk314',themePalette30[theme])
    icon(tile,glyph,themePalette30[theme]);tile.createEl('span',{cls:'preferenceLabel318',text:theme})
   }
  }
 }
  }
 paint();return card
}
// Cada obra é prevista uma vez. Cada narrativa tem o mesmo peso por tag,
// mesmo que esteja desdobrada em muitos volumes ou edições.
async function affinityRows812(rows,owners,taste,registry,alive){
 const profiles=new Map(owners.map(o=>[o,new Map()])),seen=new Set()
 // Deixe o painel montar cabeçalhos e indicadores antes da primeira previsão.
 await new Promise(resolve=>setTimeout(resolve,0))
 let tick=Date.now()
 for(const x of rows){
  const path=(x.root700||x).f.path,d=taste.data.byPath.get(path)
  if(!d?.concepts810?.length||!profiles.has(d.o)||seen.has(path))continue
  if(!alive())return
  seen.add(path)
  const map=profiles.get(d.o),score=taste.evaluate(x).score
  if(!Number.isFinite(score))continue
  for(const id of d.concepts810){
   const tag=registry[id]
   if(!tag?.name||tag.mergedInto)continue
   if(!map.has(id))map.set(id,{name:titleCase252(tag.name),aliases:tag.aliases||[],works:[],units:new Map()})
   const r=map.get(id)
   r.works.push(x)
   if(!r.units.has(d.sample))r.units.set(d.sample,[])
   r.units.get(d.sample).push(score)
  }
  if(Date.now()-tick>10){
   await new Promise(resolve=>setTimeout(resolve,0))
   if(!alive())return
   tick=Date.now()
  }
 }
 return owners.map(o=>{
  const evidence=semanticEvidence810(taste.models[o])
  return [...profiles.get(o)].map(([id,r])=>{
   const score=mean400([...r.units.values()].map(mean400)),sample=evidence.get(id)
   return {id,name:r.name,aliases:r.aliases,works:r.works,score,n:sample?.n||0,mean:sample?.mean}
  }).sort((a,b)=>b.score-a.score||collator214.compare(a.name,b.name))
 })
}

function affinityWindow812(host,p,names,paint,tags=null){
 const label=tags?'Buscar Tag ou Sinônimo':'Buscar Autoria',key=tags?'affinityTagQ812':'affinityAuthorQ401'
 const search=host.createEl('input',{cls:'affinitySearch401',type:'search',attr:{placeholder:label}})
 quietField657(search,label)
 search.value=p[key]||''
 const list=host.createDiv({cls:'affinityAuthorList401'}),foot=host.createDiv({cls:'affinityAuthorFoot401'})
 let limit=8
 const render=()=>{
  const q=folded(search.value),filtered=names.filter(name=>!q||(tags?matchesText(q,name,...tags.get(name)):folded(name).includes(q))),visible=filtered.slice(0,limit)
  list.empty();foot.empty()
  if(!visible.length)list.createEl('small',{cls:'statEmpty31',text:tags?'Nenhuma Tag Encontrada':'Nenhuma Autoria Encontrada'})
  else paint(list,visible)
  if(visible.length<filtered.length)button(foot,'Ver Mais',()=>{limit+=8;render()})
 }
 search.oninput=()=>{p[key]=search.value;limit=8;render()};render()
}
function affinityMatrix401(host,{core,owners,lists,md,drill,listFor,displayOwner}){
 const byOwner=Object.fromEntries(owners.map((id,i)=>[id,new Map(lists[i].map(r=>[r.name,r]))]))
 // Every manual theme is always present. Curto/Longo are duration flags, not pair features.
 const themes=manualNames30.slice(),sample=r=>md==='*'?r.n:r.mediaN
 const max=Math.max(.01,...lists.flatMap(rs=>rs.map(r=>Math.abs(r.synergy))))
 const pairKey=(a,b)=>[a,b].sort().join(' + '),both=owners.length>1
 const labelTheme=(parent,t,cls,role)=>{
  const label=parent.createEl('span',{cls,attr:{role}})
  const full=label.createEl('span',{text:t,cls:'affinityThemeFull402'})
  const short=label.createEl('span',{text:({Aventura:'Avent.',Cotidiano:'Cotid.',Existencial:'Exist.',Fantasia:'Fant.',Grotesco:'Grot.',Histórico:'Hist.',Mitologia:'Mitol.',Mistério:'Mist.',Romance:'Rom.',Suspense:'Susp.',Comédia:'Com.',Distopia:'Dist.',Erótico:'Erót.',Ciência:'Ciên.'})[t]||t,cls:'affinityThemeShort402',attr:{'aria-hidden':'true'}})
  full.id='ph-axis402-'+(++labelId657)
  label.setAttribute('aria-labelledby',full.id)
  overflowHint1031(label,t,()=>full.getClientRects().length?full:short)
  label.style.color=themePalette30[t]
  return label
 }
 const matrix=host.createDiv({cls:'affinityMap401',attr:{role:'grid'}})
 quietField657(matrix,'Combinações Temáticas')
 matrix.style.setProperty('--mapCount402',String(themes.length))
 const head=matrix.createDiv({cls:'affinityMapRow402 affinityMapHeader402',attr:{role:'row'}});head.createEl('span',{attr:{'aria-hidden':'true'}})
 for(const t of themes)labelTheme(head,t,'affinityMapColumn402','columnheader')
 const openPair=(a,b,recs)=>{
  const box=new Modal(core.app);utility618(box);box.modalEl.addClass('affinityModal401');box.titleEl.empty();box.titleEl.createEl('span',{text:a}).style.color=themePalette30[a];box.titleEl.createEl('span',{text:' + '});box.titleEl.createEl('span',{text:b}).style.color=themePalette30[b]
  const body=box.contentEl;body.addClass('ph-affinity400');affinityStyles400(body)
  for(const [i,id] of owners.entries()){
   const r=recs[i],block=both?body.createDiv({cls:'affinityBlock401'}):body
   if(both)block.createEl('h4',{text:displayOwner(id)})
   if(!r){affinityKpis401(block,[['Sem Evidência','—','#829eb3']]);continue}
   const v=Math.abs(r.synergy)<.005?0:r.synergy
   const evidence=md==='*'?r.evidence:r.mediaEvidence
   const kpis=affinityKpis401(block,[[v>0?'Sinergia':v<0?'Antagonismo':'Efeito Neutro',affinitySigned401(v),affinityInk401(v)],[md==='*'?'Amostras Independentes':'Amostras na Mídia',sample(r),'#83bbae'],...(evidence?.n?[['Notas Altas',percent420(evidence.high),'#9ecb85'],['Notas Baixas',percent420(evidence.low),'#dc879a']]:[]),...(md!=='*'?[['Amostras no Histórico',r.n,'#b58af9']]:[])])
   kpis.addClass('affinityPairEvidence420')
   const actions=block.createDiv({cls:'affinityActions402'})
   button(actions,'Ver Obras Avaliadas',ev=>drill(a+' + '+b+(both?' · '+displayOwner(id):''),listFor([a,b],id),{parent:box,origin:ev.currentTarget})).addClass('affinityRun401')
  }
  box.open()
 }
 const cellColor=r=>{
  if(!r)return 'var(--background-secondary)'
  const v=Math.abs(r.synergy)<.005?0:r.synergy
  return v?'color-mix(in srgb,'+affinityInk401(v)+' '+(26+66*Math.min(1,Math.abs(v)/max))+'%,var(--background-secondary))':'#77717c'
 }
 for(const [i,a] of themes.entries()){
  const row=matrix.createDiv({cls:'affinityMapRow402',attr:{role:'row'}});labelTheme(row,a,'affinityMapRowLabel402','rowheader')
  for(const [j,b] of themes.entries()){
   if(i===j){row.createEl('span',{cls:'affinityMapDiagonal401',attr:{'aria-hidden':'true'}});continue}
   const recs=owners.map(id=>byOwner[id].get(pairKey(a,b))),r=recs[both&&i>j?1:0],has=recs.some(Boolean)
   const cell=row.createEl(has?'button':'span',{cls:'affinityMapCell401'+(r?'':' affinityMapMissing401'),attr:{'aria-label':a+' + '+b+' · '+recs.map((v,k)=>(both?displayOwner(owners[k])+': ':'')+(v?affinitySigned401(v.synergy):'Sem Evidência')).join(' · '),'data-theme-a':a,'data-theme-b':b}})
   cell.style.setProperty('--affCell402',cellColor(r))
   if(has){cell.type='button';cell.onclick=()=>openPair(a,b,recs)}
  }
 }
 const legend=host.createDiv({cls:'affinityMapLegend401'})
 for(const [label,ink] of [['Antagonismo','#d9849b'],['Neutro','#77717c'],['Sinergia','#83bbae'],['Sem Evidência','var(--background-secondary)']]){const item=legend.createDiv();item.createEl('span').style.background=ink;item.createEl('small',{text:label})}
 if(both){const profiles=host.createDiv({cls:'affinityMapLegend401 affinityMapProfiles402'});profiles.createEl('small',{text:'↗ Meu Perfil'});profiles.createEl('small',{text:'↙ Perfil Dela'})}
}
function affinityStatsStyles401(host){
 host.createEl('style',{text:`
 .ph-home .stats31 .affinitySearch401{box-sizing:border-box;width:100%;min-width:0;border-radius:6px;min-height:32px;background:var(--background-secondary);border:1px solid var(--background-modifier-border);padding:6px 10px;color:var(--text-normal);font-size:12px}
 .ph-home .stats31 .affinityAuthorFoot401{display:flex;align-items:center;justify-content:center;gap:5px}
 .ph-home .stats31 .affinityTags812 .statTasteRow31>div:first-child{min-width:0;overflow-wrap:anywhere}
 .ph-home.ph-home .stats31 .affinityTags812 :is(.statTasteRow31,.statCompareScore313):is(:hover,:active,:focus-visible){background:var(--background-modifier-hover)!important}
 .ph-home .stats31 .affinityAuthorFoot401:empty{display:none}
 .ph-home .stats31 .affinityAuthorFoot401 button{height:auto!important;min-height:27px!important;min-width:0!important}
 .ph-home .stats31 .affinityMap401{container-type:inline-size;display:grid;width:100%;max-width:100%;min-width:0;gap:2px;box-sizing:border-box;--mapGap402:2px;--mapAxis402:clamp(64px,11%,70px)}
 .ph-home .stats31 .affinityMapRow402{display:grid;grid-template-columns:minmax(0,var(--mapAxis402)) repeat(var(--mapCount402),minmax(0,1fr));align-items:center;gap:var(--mapGap402);width:100%;min-width:0;max-width:100%;box-sizing:border-box}
 .ph-home .stats31 .affinityMap401 .affinityMapHeader402{align-items:end;height:71px}
 .ph-home .stats31 .affinityMapColumn402{display:flex;justify-content:center;align-items:flex-end;justify-self:center;min-width:0;max-width:100%;font-size:11px;line-height:1;font-weight:500;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;padding-top:3px}
 .ph-home .stats31 .affinityMapRowLabel402{text-align:left;white-space:nowrap;overflow:hidden;min-width:0;font-size:11px;line-height:1;font-weight:500;padding:0 3px 0 0;display:block}
 .ph-home .stats31 .affinityThemeShort402{display:none}
 .ph-home.ph-home .stats31 .affinityMap401 :is(.affinityMapCell401,.affinityMapDiagonal401){display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:1!important;padding:0!important;margin:0!important;border:0!important;border-radius:3px!important;box-shadow:none!important;background:var(--affCell402,transparent)!important;box-sizing:border-box!important;overflow:hidden;align-self:center}
 .ph-home.ph-home .stats31 .affinityMap401 .affinityMapMissing401{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--background-modifier-border) 35%,transparent)!important}
 .ph-home.ph-home .stats31 .affinityMap401 button.affinityMapCell401:is(:hover,:focus-visible){outline:1px solid var(--text-normal)!important;outline-offset:-1px;filter:brightness(1.15)}
 .ph-home .stats31 .affinityMapLegend401{display:flex;justify-content:center;align-items:center;gap:4px 11px;flex-wrap:wrap}
 .ph-home .stats31 .affinityMapLegend401>div{display:flex;align-items:center;gap:4px}
 .ph-home .stats31 .affinityMapLegend401 span{height:8px;width:8px;border-radius:2px;box-shadow:inset 0 0 0 1px var(--background-modifier-border)}
 .ph-home .stats31 .affinityMapLegend401 small{color:var(--text-muted);font-size:11px;line-height:1.3}
 .ph-home .stats31 .affinityMapProfiles402{margin-top:-5px;gap:12px}
 @container(max-width:460px){
  .ph-home .stats31 .affinityMap401{--mapGap402:1px;--mapAxis402:48px;gap:1px}
  .ph-home .stats31 .affinityMap401 .affinityMapHeader402{height:49px}
  .ph-home .stats31 .affinityMapColumn402,.ph-home .stats31 .affinityMapRowLabel402{font-size:9px}
  .ph-home .stats31 .affinityMap401 .affinityThemeFull402{display:none}
  .ph-home .stats31 .affinityMap401 .affinityThemeShort402{display:inline}
  .ph-home.ph-home .stats31 .affinityMap401 :is(.affinityMapCell401,.affinityMapDiagonal401){border-radius:2px!important}
 }
 .ph-home .stats31 .favoriteThemes314 .affinityPreferenceProfile401{display:grid;gap:5px}
 .ph-home .stats31 .favoriteThemes314 .affinityPreferenceProfile401>small{color:var(--text-muted);font-size:11px;text-align:center}
 `})
}

function styleDrill811(dlg){
 const c=dlg.contentEl;utility618(dlg);dlg.modalEl.addClass('statDrillModal313')
  c.addClass('statDrill31')
  c.createEl('style',{text:`
   .modal.statDrillModal313{width:min(680px,94vw)!important;max-width:94vw!important}
   .statDrillModal313 .modal-title{white-space:normal;overflow-wrap:anywhere;line-height:1.4}
   .statDrillModal313 .statDrillCount313{font-size:.83em;color:var(--text-muted);font-weight:500}
   .statDrillModal313 .statDrillList31{display:grid;grid-auto-rows:max-content;overscroll-behavior:contain;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:60dvh;overflow:auto;padding:2px;min-width:0;align-items:stretch}
   .statDrillModal313 .statDrillList31>button:last-child:nth-child(odd){grid-column:1/-1}
   .statDrillModal313 .statDrillList31>button.statDrillItem313{
    --tone618:var(--drillInk313);display:grid!important;grid-template-columns:20px minmax(0,1fr);align-items:center;justify-content:stretch;text-align:left;gap:9px;
    width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;min-height:39px!important;padding:9px 10px!important;white-space:normal!important;
    border:1px solid color-mix(in srgb,var(--drillInk313) 32%,var(--background-modifier-border))!important;border-radius:7px!important;
    background:linear-gradient(105deg,color-mix(in srgb,var(--drillInk313) 10%,var(--background-primary)),var(--background-primary) 80%)!important;
    color:var(--drillInk313)!important;overflow-wrap:anywhere;box-shadow:none!important
   }
   .statDrillModal313 .statDrillList31>button.statDrillItem313:is(:hover,:focus-visible,:active){
    border-color:var(--drillInk313)!important;background:color-mix(in srgb,var(--drillInk313) 13%,var(--background-primary))!important
   }
   .statDrillModal313 .statDrillItem313>.ph-icon{display:grid;place-items:center;color:var(--drillInk313)!important}
   .statDrillModal313 .statDrillItem313>.ph-icon svg{width:16px;height:16px}
   .statDrillModal313 .statDrillItem313>span:last-child{font-size:12px;line-height:1.4;font-weight:550;min-width:0;white-space:normal}
   @media(max-width:500px){.statDrillModal313 .statDrillList31{grid-template-columns:minmax(0,1fr)}.statDrillModal313 .statDrillList31>button{min-height:43px!important}}
  `})
}
function worksDrill811(body,list,icon,open){
  for(const x of [...list].sort((a,b)=>collator214.compare(displayTitle252(a),displayTitle252(b)))){
   const [glyph,ink]=mediaTone213(x.m)||oracleTypes206.Outros
   const b=button(body,'',()=>open(x));b.addClass('statDrillItem313');b.style.setProperty('--drillInk313',ink)
   icon(b,x.m.type==='collection'?'library':glyph,ink);b.createEl('span',{text:displayTitle252(x)})
  }
}
function statsUI31(host,{app,p,core,rows,works,groups,read,open,redraw,taste,makeTaste,today=date(),icon,keyOf=folded,showPartner=false}){
 const view=statsViews31.includes(p.statsView31)?p.statsView31:'Visão Geral'
 const stamp=d=>String(d||'').split('-').reverse().join('/'),fmt=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:1}),tone=(v)=>v>=4.3?'#9bc887':Number(v.toFixed(1))>=affinityBands372[2][1]?'#cbb484':'#ce777f'
 let groupTags
 const drill=(label,list,{color,hasCount=false,parent,origin,tagIds}={})=>{
  if(tagIds?.length){
   groupTags??=tagDrillIndex812(works,groups,core.settings.semantic810||{})
   list=groupTags(list,tagIds)
  }
  const dlg=new Modal(app),c=dlg.contentEl;styleDrill811(dlg)
  const title=present(label),accent=color||themePalette30[label]||oracleTypes206[label]?.[1]||'#b58af9'
  dlg.titleEl.empty();dlg.titleEl.createEl('span',{text:title}).style.color=accent
  if(!hasCount)dlg.titleEl.createEl('small',{cls:'statDrillCount313',text:' · '+list.length})
  const body=c.createDiv({cls:'statDrillList31'})
  worksDrill811(body,list,icon,x=>{leaveWorkLayers812(dlg);open(x)})
  if(!list.length)body.createEl('small',{text:'Nenhuma obra.'});openWorkLayer812(dlg,parent,origin)
 }
 const section=(parent,name)=>{const box=parent.createDiv({cls:'statCard31'});if(name)box.createEl('h4',{text:present(name)});return box}
 const empty=(parent,text='Sem dados suficientes.')=>parent.createEl('small',{cls:'statEmpty31',text})
 const number=(target,label,value,color,list,iconName)=>{
  const box=target.createEl(list?'button':'div',{cls:'statNumber31'});if(list){box.style.setProperty('--ph-ink',color||'#b58af9');box.type='button';box.onclick=()=>drill(label,list)}
  if(iconName)icon(box,iconName,color);const v=box.createEl('strong',{text:typeof value==='number'?fmt(value):value});v.style.setProperty('color',color==='#b58af9'?'var(--text-normal)':color,list?'':'important');v.style.setProperty('-webkit-text-fill-color','currentColor','important')
  box.createEl('small',{text:present(label)});return box
 }
 const barChart=(parent,list,{maximum,formatted=fmt}={})=>{
  if(!list.length){empty(parent);return}
  const line=parent.createDiv({cls:'statBars31'}),max=maximum||Math.max(1,...list.map(r=>r.value))
  for(const r of list){
   const el=line.createEl(r.rows?'button':'div',{cls:'statBar31'})
   if(r.rows){el.style.setProperty('--ph-ink',r.color||'#b58af9');el.type='button';el.onclick=()=>drill(r.name,r.rows)}
   const label=el.createEl('span',{text:r.name,cls:'statLabel31'});label.style.color=r.color||'var(--text-normal)'
   const track=el.createDiv({cls:'statTrack31'}),fill=track.createDiv();fill.style.width=Math.min(100,100*r.value/max)+'%';fill.style.background=r.color||'#b58af9'
   el.createEl('strong',{text:formatted(r.value)})
   if(r.rows)quiet657(el,r.name+' · '+formatted(r.value)+' · Ver fichas')
  }
 }
 const averages=(parent,kind,list)=>{
  const rows=statsRatingRows312(list,groups,kind)
  if(!rows.length){empty(parent,'Sem avaliações no período.');return}
  const line=parent.createDiv({cls:'statBars31 statAverages312'})
  for(const r of rows){
   const el=line.createEl('button',{cls:'statBar31 statAvg312'});el.type='button';el.onclick=()=>drill(r.name,r.rows)
   const label=el.createEl('span',{text:r.name,cls:'statLabel31'});label.style.color=r.color
   const stars=el.createDiv({cls:'statStars312'}),fill=stars.createDiv({cls:'statStarFill312'});stars.createEl('span',{text:'★★★★★'});fill.createEl('span',{text:'★★★★★'});fill.style.width=(r.value/5*100)+'%'
   el.createEl('strong',{text:fmt(r.value)});el.setAttribute('aria-label',r.name+' · '+fmt(r.value)+' de 5 · '+r.n+' conjuntos')
  }
 }
 const distribution=(parent,list,scope='')=>{
  if(!list.length){empty(parent);return}
  const total=list.reduce((s,r)=>s+r.value,0),band=parent.createDiv({cls:'statBand31'}),legend=parent.createDiv({cls:'statLegend31'})
  for(const r of list){
   const seg=band.createEl('button');seg.type='button';seg.style.flex=String(r.value);seg.style.setProperty('background',r.color,'important')
   const label=scope?scope+' · '+r.name:r.name
   seg.setAttribute('aria-label',label+' · '+r.value+' de '+total);seg.onclick=()=>drill(label,r.rows)
   const b=legend.createEl('button');b.type='button';b.style.setProperty('--swatch31',r.color);b.createEl('span',{cls:'statSwatch31'});b.createEl('span',{text:r.name});b.createEl('strong',{text:fmt(r.value)});b.onclick=seg.onclick
   if(scope)b.setAttribute('aria-label',label+' · '+fmt(r.value))
  }
 }
 const outcomes1040=data=>{
  const card=section(host,'')
  const group=(name,items)=>{
   const head=card.createEl('h4',{cls:'statOutcome1040',text:name+' por Mídia'})
   head.createEl('strong',{text:fmt(items.length)})
   if(items.length)distribution(card,statsMediaRows31(items),name)
  }
  group('Concluídas',data.completed)
  if(view==='Atividade')group('Abandonadas',data.abandoned)
 }
 const switcher=(parent,values,selected,choose,cls='statSwitch31')=>{
  const sw=parent.createDiv({cls});for(const val of values){const b=button(sw,val,()=>choose(val),val===selected);b.setAttribute('aria-pressed',String(val===selected))}return sw
 }
 const calendar=(parent,data)=>{
  const years=[...new Set([...data.days.keys()].map(d=>d.slice(0,4)))].sort().reverse(),range=p.period??'',custom=range==='custom'
  if(!years.length){empty(parent,'Nenhum registro no período.');return}
  const year=(!custom&&range.slice(0,4))||(years.includes(p.year7)?p.year7:years[0])
  const month=custom&&p.since?.startsWith(year)?+p.since.slice(5)-1:range.length===7?+range.slice(5)-1:0
  const stop=custom&&p.until?.startsWith(year)?+p.until.slice(5):range.length===7?month+1:12
  if(!/^\d{4}$/.test(year)||month<0||month>=stop||stop>12){empty(parent);return}
  const start=Date.UTC(+year,month,1),end=Date.UTC(+year,stop,1),offset=(new Date(start).getUTCDay()+6)%7,cols=Math.ceil(((end-start)/86400000+offset)/7)
  const names=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
  parent.addClass('statCalendarCard313')
  const top=parent.createDiv({cls:'statCalendarTop31'}),chooseYear=(!range||custom)&&years.length>1
  if(stop-month!==12||!chooseYear)top.createEl('strong',{text:stop-month===12?year:names[month]+(stop-month>1?' – '+names[stop-1]:'')+(chooseYear?'':' '+year)})
  if(chooseYear){const sel=top.createEl('select');for(const y of years)sel.createEl('option',{text:y,value:y});sel.value=year;sel.setAttribute('aria-label','Ano do Calendário');sel.onchange=()=>{p.year7=sel.value;redraw()}}
  const scroll=parent.createDiv({cls:'statCalScroll31'}),card=scroll.createDiv({cls:'statCal31'});card.style.setProperty('--c31',cols)
  const single=stop-month===1; if(single){card.addClass('statCalMonth31');card.style.setProperty('--c31',(end-start)/86400000)}else if(stop-month>6)scroll.addClass('statCalWide31')
  const monthRow=single?null:card.createDiv({cls:'statMonthLabels31'})
  if(!single)for(let i=month;i<stop;i++){
   const at=Math.floor((Date.UTC(+year,i,1)-start)/86400000+offset),col=Math.floor(at/7)+1
   const cell=monthRow.createEl('span',{text:names[i]});cell.style.gridColumn=col+' / span '+Math.min(3,cols-col+1)
  }
  const map=card.createDiv({cls:'statCalendar31'}),legend=parent.createDiv({cls:'statLegend31'}),used=new Set()
  if(!single)for(let i=0;i<offset;i++)map.createEl('span')
  for(let day=start;day<end;day+=86400000){
   const key=new Date(day).toISOString().slice(0,10),activity=data.days.get(key)||[],n=activity.length
   const e=map.createEl(n?'button':'span',{cls:'statHeat31'})
   if(!n)continue
   const c=calendarTone31(activity);for(const k of c.dominant)used.add(k);if(!c.dominant.length)used.add('Só cadastros')
   e.style.setProperty('background',c.color,'important');e.type='button';const label=stamp(key)+' · '+n+(n===1?' registro':' registros')+' · '+c.summary
   e.setAttribute('aria-label',label)
   e.onclick=()=>drill(label,[...new Map(activity.map(a=>[a.x.f.path,a.x])).values()],{hasCount:true,color:c.dominant.length===1?oracleTypes206[c.dominant[0]]?.[1]:undefined})
  }
  for(const name of used){
   const l=legend.createDiv();l.style.setProperty('--swatch31',oracleTypes206[name]?.[1]||'#77717c');l.createEl('span',{cls:'statSwatch31'});l.createEl('span',{text:name})
  }
 }
 const profilePanel=panel=>{
  const o=statsOwner313(showPartner,p.statsOwner31),md=p.cat7&&p.cat7!=='Todas'?'sec:'+p.cat7:'*',both=o==='both',owners=both?['me','partner']:[o]
  const profiles=Object.fromEntries(owners.map(id=>[id,taste.profile(id,md,p.theme30||[])]))
  const listFor=(values,owner,author=false)=>rows.filter(x=>taste.owner(x)===owner&&rating170(x.m.rating)&&!future261(groups.find(g=>g.f.path===x.m.collection)?.m,x.m,today)&&(author?authorsOf(x.m.creator).some(n=>keyOf(n)===keyOf(values[0])):values.every(t=>taste.tags(x).includes(t))))
  const displayOwner=id=>id==='partner'?'Perfil Dela':'Meu Perfil'
  const indicators=panel.createDiv({cls:'statNumbers31'+(both?'':' statPair31')})
  for(const id of owners){
   const profile=profiles[id],label=both?' · '+displayOwner(id):''
   number(indicators,'Amostras'+label,profile.baseline.n,'#83bbae')
   number(indicators,'Nota Média'+label,profile.baseline.mean===null?'—':fmt(profile.baseline.mean),'#e1b767')
  }
  const fields=[['phase','Interesses Recentes','theme'],['themes','Afinidade Temática','theme'],['combinations','Combinações Temáticas','combo'],['authors','Afinidade Autoral','author'],['tags','Afinidade por Tag','tag']]
  const metadata=r=>{
   if(r.works)return r.n?((md!=='*'||p.theme30?.length)?'Perfil · ':'')+r.n+(r.n===1?' Amostra':' Amostras')+' · ★ '+fmt(r.mean):'Sem Avaliações'
   const n=md==='*'?r.n:r.mediaN,raw=md==='*'?r.mean:r.mediaMean,evidence=md==='*'?r.evidence:r.mediaEvidence
   const confidence=n>=6?'Robusta':n>=3?'Moderada':n?'Limitada':'Sem Histórico'
   const interaction=Number.isFinite(r.synergy)?(r.synergy>=0?'Sinergia +':'Antagonismo ')+r.synergy.toFixed(2):''
   return [interaction,r.avoided?'Evitado':r.declared||r.favorite?'Favorito':'',n?n+' '+(n===1?'Amostra':'Amostras'):'',raw!=null?(r.favorite!==undefined?'♥ ':'★ ')+fmt(raw):'',r.historical!=null&&Math.abs(r.score-r.historical)>=.15?'Hist. '+fmt(r.historical):'',...(evidence?.n?[percent420(evidence.high)+' Altas',percent420(evidence.low)+' Baixas']: [confidence])].filter(Boolean).join(' · ')
  }
  const valuesFor=(name,kind)=>kind==='combo'?name.split(' + '):[name]
  const scoreCell=(el,r)=>{
   el.createEl('strong',{text:fmt(r.score)}).style.color=tone(r.score)
   const track=el.createDiv({cls:'statTrack31'});track.createDiv().style.cssText='width:'+Math.min(100,r.score*20)+'%;background:'+tone(r.score)
  }
  const ranked=(parent,kind,lists)=>{
   if(!lists.some(xs=>xs.length)){empty(parent);return}
   const byOwner=Object.fromEntries(owners.map((id,i)=>[id,new Map(lists[i].map(r=>[r.name,r]))]))
   const names=both?[...new Set(lists.flatMap(xs=>xs.map(r=>r.name)))].sort((a,b)=>Math.max(...owners.map(id=>byOwner[id].get(b)?.score??0))-Math.max(...owners.map(id=>byOwner[id].get(a)?.score??0))||collator214.compare(a,b)):lists[0].map(r=>r.name)
   const paint=(target,shown)=>{
    if(both){
     const table=target.createDiv({cls:'statCompare313'}),head=table.createDiv({cls:'statCompareRow313 statCompareHead313'})
     head.createEl('span');for(const id of owners)head.createEl('span',{text:displayOwner(id)})
     for(const name of shown){
      const line=table.createDiv({cls:'statCompareRow313'}),label=line.createEl('span',{text:name});if(kind!=='tag'&&themePalette30[name])label.style.color=themePalette30[name]
      if(kind==='theme'&&(name==='Curto'||name==='Longo'))label.title='Sinal histórico do motor de afinidades; não altera a extensão atual da obra.'
      for(const id of owners){
       const r=byOwner[id].get(name)
       if(!r){line.createEl('span',{cls:'statCompareNull313',text:'—'});continue}
       const cell=line.createEl('button',{cls:'statCompareScore313'});cell.type='button';cell.onclick=()=>drill(name+' · '+displayOwner(id),r.works||listFor(valuesFor(name,kind),id,kind==='author'),r.works?{tagIds:[r.id]}:{})
       if(kind==='tag')cell.setAttribute('aria-label',name+' · '+displayOwner(id)+' · Afinidade '+fmt(r.score)+' · '+metadata(r))
       scoreCell(cell,r);cell.createEl('small',{text:metadata(r)})
      }
     }
    }else{
     const box=target.createDiv({cls:'statTaste31'})
     for(const name of shown){
      const r=byOwner[o].get(name),el=box.createEl('button',{cls:'statTasteRow31'}),left=el.createDiv(),score=el.createDiv({cls:'statTasteScore31'})
      const label=left.createEl('strong',{text:r.name});if(kind!=='tag'&&themePalette30[r.name])label.style.color=themePalette30[r.name]
      if(kind==='theme'&&(r.name==='Curto'||r.name==='Longo'))label.title='Sinal histórico do motor de afinidades; não altera a extensão atual da obra.'
      left.createEl('small',{text:metadata(r)});scoreCell(score,r)
      el.type='button';el.onclick=()=>drill(r.name,r.works||listFor(valuesFor(r.name,kind),o,kind==='author'),r.works?{tagIds:[r.id]}:{})
     }
    }
   }
   if(kind==='tag')affinityWindow812(parent,p,names,paint,new Map(lists.flat().map(r=>[r.name,r.aliases])))
   else if(kind==='author')affinityWindow812(parent,p,names,paint)
   else paint(parent,names)
  }
  let loading
  for(const [field,label,kind] of fields){
   if(kind==='tag'){
    const registry=core.settings.semantic810
    if(!registry||!rows.some(x=>taste.data.byPath.get((x.root700||x).f.path)?.concepts810?.length))continue
    const parent=section(panel,label),alive=()=>parent.isConnected
    parent.addClass('affinityTags812')
    const hint=parent.createEl('small',{cls:'statEmpty31',text:'Calculando…'})
    loading=affinityRows812(rows,owners,taste,registry,alive).then(lists=>{
     if(!alive()||!lists)return
     if(!lists.some(list=>list.length)){parent.remove();return}
     hint.remove();ranked(parent,kind,lists)
    }).catch(()=>{if(alive()){parent.empty();parent.createEl('h4',{text:label});empty(parent,'Não foi possível calcular a afinidade por tag.')}})
    continue
   }
   const parent=section(panel,label),lists=owners.map(id=>profiles[id][field]||[])
   if(kind==='combo'){
    const mapLists=p.theme30?.length?owners.map(id=>taste.profile(id,md,[]).combinations||[]):lists
    const mapWorks=(values,owner)=>works.filter(x=>taste.owner(x)===owner&&rating170(x.m.rating)&&!future261(groups.find(g=>g.f.path===x.m.collection)?.m,x.m,today)&&(md==='*'||md==='sec:'+authorSection203(x.m))&&values.every(t=>taste.tags(x).includes(t)))
    affinityMatrix401(parent,{core,owners,lists:mapLists,md,drill,listFor:mapWorks,displayOwner});continue
   }
   ranked(parent,kind,lists)
  }
  return loading
 }
 if(view==='Afinidade'){
  affinityStatsStyles401(host)
  let area
  favoriteThemes314(host,{p,core,icon,showPartner,compareOwners:true,onChange:()=>{
   if(makeTaste)taste=makeTaste()
   localScroll24(host,()=>{area.empty();profilePanel(area)})
  }})
  area=host.createDiv({cls:'statAffinityBody314'});return profilePanel(area)
 }
 if(view==='Acervo'){
  const owned=rows.filter(x=>collect(x.m.format)&&x.m.owned&&!wish25(x.m)),wish=rows.filter(x=>wish25(x.m)&&!x.m.owned),completed=collapse700(rows).filter(x=>normalize(x.m.status)===states[1]),ownedPending=collapse700(owned).filter(x=>normalize(x.m.status)!==states[1]),col=statsOwnedCollections31(groups,works,rows)
  const metrics=host.createDiv({cls:'statNumbers31'})
  number(metrics,'Tenho',owned.length,'#83bbae',owned,'bookmark');number(metrics,'Wishlist',wish.length,'#e68bb0',wish,'shopping-bag');number(metrics,'Não concluídas',ownedPending.length,'#b58af9',ownedPending,'book-open');number(metrics,'Coleções completas',col.complete.length,'#a4c47a',col.complete,'check-circle')
  const colCard=section(host,'Coleções no Acervo');distribution(colCard,[{name:'Completas',value:col.complete.length,rows:col.complete,color:'#a4c47a'},{name:'Incompletas',value:col.incomplete.length,rows:col.incomplete,color:'#b58af9'}].filter(r=>r.value))
  const selected=statsStocks31.includes(p.statsStock31)?p.statsStock31:'Acervo',list=selected==='Acervo'?owned:selected==='Wishlist'?wish:completed
  switcher(host,statsStocks31,selected,v=>{p.statsStock31=v;redraw()})
  distribution(section(host,'Mídias'),statsMediaRows31(list));distribution(section(host,'Duração'),statsSize31(list))
  const episodic=list.filter(x=>series(x.m.format))
  if(episodic.length){
   const aggregated=durationMetric440();let incomplete=0
   for(const x of episodic){const d=duration440(x.m,today).remaining;if(!d.complete)incomplete++;aggregated.knownMinutes+=d.knownMinutes;aggregated.estimated||=d.estimated}
   if(aggregated.knownMinutes){const dur=section(host,'Tempo restante · Acervo atual');const metric=dur.createDiv({cls:'statNumbers31 statPair31'});number(metric,'Disponível para assistir',(aggregated.estimated?'≈ ':'')+formatDuration440(aggregated.knownMinutes)+(incomplete?' · Parcial':''),'#65c9e6');if(incomplete)dur.createEl('small',{cls:'statHint31',text:incomplete+' obras com duração ou disponibilidade incompleta.'})}
  }
  if(list.some(x=>x.m.work700)){
   for(const [name,key] of [['Editoras','publisher'],['Idiomas','language']]){
    const by=new Map()
    for(const x of list)if(printed700(x.m)){const s=key==='language'?statLanguage1040(x.m):x.m[key]||'Não informado';if(!by.has(s))by.set(s,[]);by.get(s).push(x)}
    if(by.size)barChart(section(host,name+' · edições'),[...by].map(([name,rows])=>({name,value:rows.length,rows,color:'#83bbae'})).sort((a,b)=>b.value-a.value))
   }
  }
  const thematic=section(host,'Temas');barChart(thematic,statThemeRows31(collapse700(list)))
  host.createEl('small',{cls:'statHint31',text:'Acervo e Wishlist refletem as fichas atuais. Cada obra é contada uma vez por tema; a soma de temas pode superar o total de obras.'})
  return
 }
 const wait=section(host);wait.createEl('small',{text:'Carregando atividade…',cls:'statEmpty31'})
 return statsSummary31(rows,groups,{range:p.period??'',since:p.since,until:p.until,registrations:!!p.registrations,read,alive:()=>host.isConnected}).then(data=>{
  if(!host.isConnected||!data)return;wait.remove()
  const avg=data.ratings.length?data.ratings.reduce((s,x)=>s+x,0)/data.ratings.length:null,kpis=host.createDiv({cls:'statNumbers31'})
  number(kpis,'Concluídas',data.completed.length,'#a4c47a',data.completed,'check-circle');number(kpis,'Registros',data.count,'#b58af9',data.seen,'book-open');number(kpis,'Revisitas',data.repeats,'#83a7d4',null,'rotate-ccw');number(kpis,'Nota média',avg===null?'—':fmt(avg),'#e1b767',data.rated,'star')
  const cal=section(host,'Calendário de Consumo');calendar(cal,data)
  if(view==='Visão Geral'){
   pagesCard586(host,data.pages586)
   distribution(section(host,'Mídias · Atividade'),statsMediaRows31(data.seen))
   outcomes1040(data)
   barChart(section(host,'Temas · Concluídas'),statThemeRows31(data.completed))
   tagCloud812(host,{core,data,works,groups,section,drill})
   averages(section(host,'Nota Média por Mídia'), 'media', data.rated)
  }else{
   const metrics=host.createDiv({cls:'statNumbers31 statPair31'});number(metrics,'Páginas registradas',data.pages||'—','#b58af9');number(metrics,'Episódios registrados',data.episodes||'—','#65c9e6')
   const years=[...new Set([...data.months.keys()].map(m=>m.slice(0,4)))].sort().reverse()
   const year=(p.period&&p.period!=='custom'?p.period.slice(0,4):years.includes(p.year7)?p.year7:years[0])||today.slice(0,4)
   const monthly=[...data.months].filter(([name])=>name.startsWith(year)).sort((a,b)=>a[0].localeCompare(b[0])).map(([name,m])=>({name:statMonths1040[Number(name.slice(5))-1]||name,value:m.n,rows:[...m.rows],color:'#b58af9'}))
   const trend=section(host,'Atividade mensal · '+year);barChart(trend,monthly)
   distribution(section(host,'Mídias · Atividade'),statsMediaRows31(data.seen))
   outcomes1040(data)
   barChart(section(host,'Temas · Concluídas'),statThemeRows31(data.completed))
   averages(section(host,'Nota Média por Mídia'),'media',data.rated)
   averages(section(host,'Nota Média por Tema'),'theme',data.rated)
   const ratings=section(host,'Distribuição de Avaliações')
   if(!data.ratings.length)empty(ratings,'Sem avaliações no período.')
   else{
    const bins=Array.from({length:10},(_,i)=>({value:(i+1)/2,list:data.rated.filter(x=>ratingBand531(x.m.rating)===(i+1)/2)}))
    const max=Math.max(1,...bins.map(b=>b.list.length)),cluster=ratings.createDiv({cls:'statHistogram31'})
    for(const b of bins){const cell=cluster.createEl('button');cell.type='button';cell.createEl('strong',{text:String(b.list.length)});const tr=cell.createDiv();tr.createDiv().style.height=100*b.list.length/max+'%';cell.createEl('small',{text:fmt(b.value)+'★'});quiet657(cell,fmt(b.value)+' ★ · '+b.list.length+(b.list.length===1?' obra':' obras'));cell.onclick=()=>drill(fmt(b.value)+' ★',b.list)}
   }
  }
  if(data.unreadable)host.createEl('small',{cls:'statHint31',text:data.unreadable+' fichas não puderam ser lidas; dados parciais exibidos.'})
  if(view==='Visão Geral')favoriteThemes314(host,{p,core,icon,showPartner,compareOwners:true})
 }).catch(err=>{console.error('Phantasmagoria · Estatísticas',err);if(host.isConnected){if(wait.isConnected){wait.empty();empty(wait,'Não foi possível carregar a atividade. Tente novamente.')}else empty(host,'Não foi possível completar a atividade. Tente novamente.');if(view==='Visão Geral')favoriteThemes314(host,{p,core,icon,showPartner,compareOwners:true})}})
}

const prefTabs30=configTabs903.filter(tab=>tab!=='Início')
function prefKey30(p){return p.path||!prefTabs30.includes(p.tab)?'':p.tab+'|'+mediaScope346(p[scope18(p.tab)])}
function prefFields30(p,works,groups){return [...new Set([...(options630(works,p,groups,p.tab)[p.tab]||[]).map(a=>a[0]).filter(k=>k!==scope18(p.tab)),'theme30',...({Estante:['query9','author126','finished'],Autores:['authorQ160'],'Coleções':['cg9','groupAuthor252'],'Diário':['dq9'],Recomendado:['recommendQ370','showVolumes963'],Cronologia:['timelineQ','date9','end9','mode9'],'Estatísticas':['since','until','annual','year7','statsView31','statsStock31','statsOwner31']}[p.tab]||[])])]}
const searchFields319={Estante:'query9',Autores:'authorQ160',Coleções:'cg9',Diário:'dq9',Recomendado:'recommendQ370',Cronologia:'timelineQ'}
function savePrefs30(core,p,works,groups){
 const key=prefKey30(p);if(!key)return
 const data=Object.fromEntries(prefFields30(p,works,groups).filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))
 snapshotHomeRoute341(core,p,data)
 const prefs=core.settings.viewPrefs30??={}
 const search=searchFields319[p.tab],shared=core.settings.viewSearch319??={},changed=!!search&&typeof p[search]==='string'&&shared[p.tab]!==p[search]
 if(changed)shared[p.tab]=p[search]
 if(!changed&&JSON.stringify(prefs[key])===JSON.stringify(data))return;prefs[key]=data
 clearTimeout(core.prefTimer30);core.prefTimer30=setTimeout(()=>core.save(),250)
}
function carryFormat348(value,from,to,neutral){
 if(!value||value===neutral)return neutral
 const old=mediaScope346(from),next=mediaScope346(to)
 const raw=value.replace(/ de anime$/,'')
 if(!screen21(raw))return value
 const animated=value!==raw||old==='Anime'
 const example={format:raw,anime174:animated}
 return mediaMatches346(example,next)?mediaFormat346(example,next):neutral
}
function carryMedia348(p,works,groups,settings,name){
 const tab=p.tab,key=scope18(tab),old=mediaScope346(p[key])
 const next={...p,[key]:name}
 // Keep the current filters, including explicitly neutral choices. Only
 // unavailable fields/values are cleared. The destination's profile is used
 // on entry/reset, never to replace live filters during this visit.
 if(tab==='Estante'){
  next.format8=carryFormat348(next.format8,old,name,'')
  return shelfValues21(works,next,grouped207(settings)).out
 }
 if(tab==='Coleções'){
  next.kind123=carryFormat348(next.kind123,old,name,'Todos os Tipos')
  return collectionValues252(works,next,groups).out
 }
 const out={[key]:name}
 for(const [field,,opts] of options630(works,next,groups,tab)[tab]||[]){
  if(field===key)continue
  const values=opts.map(o=>pair630(o)[0])
  out[field]=values.includes(next[field])?next[field]:values[0]
 }
 return out
}
function changeMedia346(core,p,works,groups,next){
 const key=scope18(p.tab),name=mediaScope346(next)
 if(!key||mediaScope346(p[key])===name)return false
 const valid=carryMedia348(p,works,groups,core.settings,name)
 savePrefs30(core,p,works,groups)
 Object.assign(p,valid,{limit:core.size})
 // Do not restore stale temporary filters from a different combination.
 // Update the visit snapshot so remounting or subsequent edits retain the
 // normalized state. Search, themes, author and date filters are untouched.
 p.prefKey30=prefKey30(p)
 savePrefs30(core,p,works,groups)
 return true
}
function restorePrefs30(core,p,works,groups,skip=false){
 const key=prefKey30(p)
 if(key!==p.prefKey30){p.prefKey30=key;p.theme30=[];if(p.tab==='Estatísticas')Object.assign(p,{since:'',until:'',annual:false,year7:null,statsStock31:'Acervo',statsOwner31:'me'});if(key&&!skip){Object.assign(p,core.settings.viewPrefs30?.[key]||{});const search=searchFields319[p.tab],shared=core.settings.viewSearch319?.[p.tab];if(search&&typeof shared==='string')p[search]=shared}}
}


function batchThemes30(core,x,volumes,redraw){
 if(collectionThemeMode330(x.m,volumes)==='shared'){
  themePicker30(core.app,rawManualThemes330(x.m),async ts=>{try{
   const v=core.app.vault,before=await v.read(x.f),m=splitDoc(before).m
   if(m.type!=='collection'||m.themeMode!==x.m.themeMode||JSON.stringify(rawManualThemes330(m))!==JSON.stringify(rawManualThemes330(x.m)))throw Error('A coleção mudou. Reabra a ficha.')
   syncThemes30(m,ts)
   const after=updateText260(before,m)
   if(!await save501(core,x.f,before,after))await commit260(core,[{path:x.f.path,before,after}])
   core.refresh();redraw?.()
  }catch(e){new Notice(e.message)}},{meta:false,max:4,title:'Temas Compartilhados'});return
 }
 volumes=volumes.filter(w=>!w.m[inherited330])
 const modal=new Modal(core.app),picked=new Set(),current=manualThemes30(x.m)
 const counts=collectionThemeCounts302(volumes),candidates=collectionThemeOptions302(counts,current)
 const forward=new Set(current),reverse=new Set(current.length?current:candidates.slice(0,4))
 modal.titleEl.setText('Temas da Coleção')
 const root=themeUI302(modal),modes=root.createDiv({cls:'themeMode302'}),body=root.createDiv({cls:'themePanel302'})
 let mode='works',busy=false,controls=[],selectAll,amount,chosenCount,apply
 const chooseMode=k=>{if(busy)return;mode=k;render()}
 const toWorks=button(modes,'Aplicar às Obras',()=>chooseMode('works')),toCollection=button(modes,'Aplicar à Coleção',()=>chooseMode('collection'))
 const foot=root.createDiv({cls:'ph-foot'}),cancel=button(foot,'Cancelar',()=>{if(!busy)modal.close()})
 apply=button(foot,'Aplicar',save,true)
 const sync=()=>{
  const set=mode==='works'?forward:reverse
  if(chosenCount)chosenCount.setText(set.size+' / 4')
  if(mode==='works'&&selectAll){selectAll.checked=volumes.length>0&&picked.size===volumes.length;selectAll.indeterminate=picked.size>0&&picked.size<volumes.length;selectAll.disabled=busy||!volumes.length;amount.setText(picked.size+' / '+volumes.length+' selecionadas')}
  apply.disabled=busy||!set.size||(mode==='works'&&!picked.size);cancel.disabled=busy;toWorks.disabled=toCollection.disabled=busy
 }
 const setPicked=predicate=>{picked.clear();for(const [check,w] of controls){check.checked=!!predicate(w);if(check.checked)picked.add(w.f.path)}sync()}
 function render(){
  for(const [key,b] of [['works',toWorks],['collection',toCollection]]){b.classList.toggle('ph-selected',mode===key);b.setAttribute('aria-pressed',String(mode===key))}
  body.empty();controls=[];selectAll=amount=null
  const head=body.createDiv({cls:'themeHead302'});head.createEl('span',{cls:'themeTitle302',text:mode==='works'?'Temas a Aplicar':'Temas das Obras'});chosenCount=head.createEl('small')
  const active=mode==='works'?forward:reverse,names=mode==='works'?manualNames30:candidates
  if(names.length)themeChoices302(body,names,active,{max:4,counts:mode==='collection'?counts:null,total:volumes.length,change:sync})
  else body.createEl('small',{text:'Nenhuma obra tem temas cadastrados.'})
  if(mode==='works'){
   const toolbar=body.createDiv({cls:'themeHead302'}),label=toolbar.createEl('label',{cls:'themeAll302'})
   selectAll=check343(label);label.createEl('span',{text:'Selecionar Tudo'})
   selectAll.onchange=()=>setPicked(()=>selectAll.checked)
   const untagged=button(toolbar,'Sem Temas',()=>setPicked(w=>!manualThemes30(w.m).length))
   untagged.disabled=!volumes.some(w=>!manualThemes30(w.m).length)
   amount=toolbar.createEl('small',{attr:{role:'status'}})
   const list=body.createDiv({cls:'themeList302'})
   for(const w of volumes){
    const label=list.createEl('label'),check=check343(label);check.checked=picked.has(w.f.path)
    const info=label.createDiv();info.createDiv({cls:'themeWork302',text:w.m.title||w.f.basename})
    const themes=manualThemes30(w.m)
    if(themes.length){const chips=info.createDiv({cls:'themeChips302'});for(const t of themes){const chip=chips.createEl('span',{text:t});chip.style.setProperty('--theme-ink',themePalette30[t])}}
    else info.createEl('small',{text:'Sem Temas'})
    check.onchange=()=>{if(check.checked)picked.add(w.f.path);else picked.delete(w.f.path);sync()};controls.push([check,w])
   }
   if(!volumes.length)list.createDiv({cls:'themeNote302',text:'Nenhuma obra na coleção.'})
   body.createDiv({cls:'themeNote302',text:'Substitui os temas apenas nas obras selecionadas.'})
  }else body.createDiv({cls:'themeNote302',text:'Frequência entre as obras da coleção. Escolha até quatro temas. As obras não serão alteradas.'})
  apply.setText(mode==='works'?'Aplicar às Obras':'Aplicar à Coleção');sync()
 }
 async function save(){
  if(busy||apply.disabled)return
  const targetMode=mode,selected=[...(targetMode==='works'?forward:reverse)],targets=targetMode==='works'?volumes.filter(w=>picked.has(w.f.path)):[x];busy=true;sync();let done=0
  try{
   for(const w of targets){
    await core.app.fileManager.processFrontMatter(w.f,m=>{
     if(m.type!==(targetMode==='works'?'work':'collection'))throw Error('Ficha alterada.')
     if(targetMode==='collection'&&manualThemes30(m).join()!==current.join())throw Error('Os temas da coleção mudaram. Reabra a janela.')
     syncThemes30(m,selected)
    });done++
   }
   modal.close();new Notice(targetMode==='collection'?'Temas da coleção atualizados.':done+(done===1?' obra atualizada.':' obras atualizadas.'));redraw()
  }catch(e){new Notice((done?done+' atualizadas. ':'')+e.message);busy=false;sync()}
 }
 render();modal.open()
}

function writeDoc(m,body){
 syncThemes30(m)
 return '---\n'+stringifyYaml(m).trimEnd()+'\n---\n\n# '+(m.title||m.date)+'\n\n'+body.trimEnd()+'\n'
}
const labelType={obra:'Obra',work:'Obra',collection:'Coleção',idea:'Ideia',ideia:'Ideia',thought:'Pensamento',pensamento:'Pensamento',quote:'Citação',note:'Anotação',log:'Registro'};
function styleText(el,key){
 const s=el.value,a=el.selectionStart,b=el.selectionEnd,tag=key==='b'?'**':'_',k=tag.length;
 let left=a,right=b;
 if(a!==b){const part=s.slice(a,b);if(!part.trim())return;
 left+=part.length-part.trimStart().length;right-=part.length-part.trimEnd().length}
 const text=s.slice(left,right);
 let from=left,to=right,out,offset;
 if(left>=k&&s.slice(left-k,left)===tag&&s.slice(right,right+k)===tag){
 from-=k;to+=k;out=text;offset=0
 }else if(text.length>=2*k&&text.startsWith(tag)&&text.endsWith(tag)){
 out=text.slice(k,-k);offset=0
 }else{out=tag+text+tag;offset=k}
 el.setRangeText(out,from,to,'end');
 el.setSelectionRange(from+offset,from+out.length-offset);
 el.dispatchEvent(new Event('input',{bubbles:true}))
}
function writing(modal){
 const c=modal.contentEl;
 function apply(el,key,e){
 if(el?.tagName!=='TEXTAREA'||!c.contains(el)||e?.isComposing)return;
 e?.preventDefault();e?.stopPropagation();styleText(el,key);return false
 }
 for(const key of ['b','i'])modal.scope?.register(['Mod'],key,e=>apply(c.ownerDocument.activeElement,key,e));
 c.addEventListener?.('keydown',e=>{
 const key=e.key.toLowerCase();
 if(!e.defaultPrevented&&(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&['b','i'].includes(key))apply(e.target,key,e)
 },true);
 c.addEventListener?.('beforeinput',e=>{
 if(['formatBold','formatItalic'].includes(e.inputType)&&e.cancelable)apply(e.target,e.inputType==='formatBold'?'b':'i',e)
 })
}
function draft10(modal,id,fields,foot,link,records=[]){
 const vault=modal.app.vault,key0=draftPrefix(modal.core?.settings)+JSON.stringify([vault.getName?.(),...id]);
 const key=()=>modal.liveKey||key0;modal.liveKey=key0;openDrafts.add(modal);
 const snapshot=()=>modal.extra?.read();
 let store,done=false,warned=false;
 try{store=globalThis.localStorage}catch{}
 const fail=()=>{if(!warned){warned=true;new Notice('Rascunho local indisponível. Salve antes de fechar.')}};
 const ref=r=>r.data.id||JSON.stringify([r.date,r.index,r.raw]);
 const read=()=>JSON.stringify({more:snapshot(),values:fields.map(e=>e.value),event:link?.value?ref(records[+link.value]):null});
 const initial=read();
 let revision21,conflict21=false
 const current21=()=>store.getItem(key())===revision21
 modal.moved21=(before,after)=>{if(revision21===before)revision21=after}
 const clear=()=>{done=true;try{if(store&&current21())store.removeItem(key())}catch{fail()}};
 const write=()=>{
 if(done)return;
 try{
  const s=read()
  if(!current21()){
   if(!conflict21&&s!==initial){conflict21=true;new Notice('O rascunho mudou em outra janela. Copie suas alterações antes de fechar.')}
   return
  }
  if(s===initial){store.removeItem(key());revision21=null}
  else{
   const value=JSON.stringify({...JSON.parse(s),at:Date.now(),base:modal.base})
   store.setItem(key(),value);revision21=value
  }
 }
 catch{fail()}
 };
 try{
 const prior21=store?.getItem(key())??null
 const saved=JSON.parse(prior21||'null')
 if(!saved||saved.values?.length===fields.length)revision21=prior21
 if(saved&&saved.values.length===fields.length){
 if(saved.base&&modal.base&&saved.base!==modal.base){modal.conflict=true;modal.base=saved.base;const diff=modal.contentEl.createEl('details');diff.createEl('summary',{text:'Comparar com a Ficha Salva'});diff.createEl('pre',{text:modal.original||''});modal.contentEl.createEl('p',{text:'A ficha mudou desde o rascunho. Confira o conteúdo antes de substituir a versão salva.',cls:'v-warning'})}
 if(saved.more)modal.extra?.restore(saved.more);
 if(saved.at)modal.contentEl.createEl('small',{text:'Rascunho local recuperado · '+new Date(saved.at).toLocaleString('pt-BR')});
 fields.forEach((e,i)=>e.value=saved.values[i]);
 const ix=saved.event?records.findIndex(r=>ref(r)===saved.event):-1;
 if(link)link.value=ix<0?'':String(ix);
 new Notice(saved.event&&ix<0?'Rascunho recuperado. Confira o vínculo ao histórico.':'Rascunho recuperado neste dispositivo.');
 }
 }catch{fail()}
 for(const e of [...fields,link].filter(Boolean)){for(const name of ['oninput','onchange']){const old=e[name];e[name]=ev=>{old?.(ev);write()}}}
 const old=modal.onClose;modal.onClose=()=>{write();done=true;openDrafts.delete(modal);old?.call(modal)};modal.persist=write;for(const ev of ['input','change','click'])modal.contentEl.addEventListener?.(ev,()=>queueMicrotask(write));
const reset=button(foot,'',()=>{
 const ask=new Modal(modal.app);ask.titleEl.setText('Descartar Rascunho?');ask.contentEl.addClass('ph-form');
 ask.contentEl.createEl('p',{text:'O texto já salvo no vault será mantido.'});
 const buttons=ask.contentEl.createDiv({cls:'ph-foot'});
 button(buttons,'Voltar',()=>ask.close());
 button(buttons,'Descartar',()=>{clear();ask.close();modal.close()});ask.open()
 });
 reset.addClass('p11-reset');setIcon(reset,'undo-2');quiet657(reset,'Descartar Rascunho');
 return {clear}
}
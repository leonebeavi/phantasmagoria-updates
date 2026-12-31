// Preferências declaradas, separadas da configuração compartilhada do modelo.
// A lista fechada também vale para os componentes derivados, inclusive aninhados.
function assertModel800(valid){
 if(!valid)throw Object.assign(Error('GitHub Sync · Confira as preferências, os perfis e os dados de afinidade.'),{code:'integrity'})
}
function modelKeys800(value,allowed){
 assertModel800(value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>allowed.includes(k)))
}
const modelWeights800=['favoriteAuthors','authors','themes','recent']
function publicWeights800(weights){
 assertModel800(validWeights352(weights))
 return Object.fromEntries(modelWeights800.map(k=>[k,weights[k]]))
}
function preferences800(settings){
 const prefs={me:{},partner:{},common:{}}
 for(const owner of ['me','partner']){
  const keys=themePreferenceKeys315(owner)
  for(const key of ['favorite','avoided']){
   const value=settings[keys[key]]
   if(value===undefined)continue
   assertModel800(Array.isArray(value)&&value.every(t=>themeNames30.includes(t)))
   prefs[owner][key]=validPreferenceThemes315(value)
  }
  assertModel800(!prefs[owner].favorite?.some(t=>prefs[owner].avoided?.includes(t)))
 }
 if(settings.tasteMode400!==undefined){
  assertModel800(['manual','auto'].includes(settings.tasteMode400))
  prefs.common.mode=settings.tasteMode400
 }
 if(settings.tasteWeights352!==undefined){
  const weights=settings.tasteWeights352
  assertModel800(weights&&typeof weights==='object'&&!Array.isArray(weights))
  if(modelWeights800.some(k=>Object.prototype.hasOwnProperty.call(weights,k)))prefs.common.weights=publicWeights800(weights)
 }
 return prefs
}
function applyPrefs800(settings,prefs){
 modelKeys800(prefs,['me','partner','common'])
 const writes={}
 for(const owner of ['me','partner']){
  const keys=themePreferenceKeys315(owner),row=prefs[owner]
  modelKeys800(row,['favorite','avoided'])
  for(const key of ['favorite','avoided']){
   const values=row[key]
   if(values!==undefined)assertModel800(Array.isArray(values)&&values.length===validPreferenceThemes315(values).length)
   writes[keys[key]]=values===undefined?undefined:validPreferenceThemes315(values)
  }
  assertModel800(!row.favorite?.some(t=>row.avoided?.includes(t)))
 }
 modelKeys800(prefs.common,['mode','weights'])
 const {mode,weights}=prefs.common
 if(mode!==undefined)assertModel800(['manual','auto'].includes(mode))
 const local={...settings.tasteWeights352}
 for(const k of modelWeights800)delete local[k]
 if(weights!==undefined){
  modelKeys800(weights,modelWeights800)
  Object.assign(local,publicWeights800(weights))
 }
 writes.tasteMode400=mode
 writes.tasteWeights352=Object.keys(local).length?local:undefined
 for(const [k,v] of Object.entries(writes)){
  if(v===undefined)delete settings[k]
  else settings[k]=v
 }
}
function axes800(values){
 if(values===undefined)return
 assertModel800(Array.isArray(values)&&values.length===8&&Array.from(values).every(x=>x===-1||x===0||x===1))
 return Array.from(values)
}
function readTraits800(settings,owner,path){
 assertModel800((owner==='me'||owner==='partner')&&path)
 return axes800(settings.traits600?.[learningKey410(owner,path)])
}
function setTraits800(settings,owner,path,values){
 assertModel800((owner==='me'||owner==='partner')&&path)
 const key=learningKey410(owner,path),traits=axes800(values)
 if(!traits&&!settings.traits600?.[key])return
 const next={...settings.traits600}
 if(traits)next[key]=traits
 else delete next[key]
 settings.traits600=next
}
const contributionKeys800=['media','themes','authors','favoriteAuthors','recent','neighbors','context600','semantic810']
function predictionRow800(result,day){
 const number=n=>{assertModel800(Number.isFinite(n));return Math.round(n*1e6)/1e6}
 const {owner,engine,confidence}=result
 assertModel800(['me','partner'].includes(owner)&&(engine==='manual'||validCandidate410(engine))&&['Alta','Moderada','Limitada'].includes(confidence))
 const components={}
 for(const key of contributionKeys800)if(result.contributions[key]!==undefined)components[key]=number(result.contributions[key])
 const row={profile:owner,algorithm:'9.7',engine,day,score:number(result.score),rank:number(result.rankScore),base:number(result.base),components,
  confidence,samples:number(result.samples),effective:number(result.effective),similar:number(result.similar)}
 if(result.risk600!=null)row.risk=number(result.risk600)
 if(result.interest600!=null)row.interest=number(result.interest600)
 return row
}
// Só memoriza assinaturas e resultados públicos, nunca fichas ou o diário de aprendizado.
const predictionCache800=new Map()
async function derive800(rows,settings,day=date()){
 assertModel800(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day))
 const authors=authors177(rows.filter(x=>x.m.type==='ph-author'&&!x.m.phExample161))
 const favorites=new Set()
 for(const item of settings.stars12||[]){
  if(!Array.isArray(item)||item[1]!=='ph-author'||typeof item[0]!=='string'||!item[0].startsWith('@autor/'))continue
  favorites.add(authors.key(item[0].slice(7)))
 }
 const source=rows.filter(x=>!x.m.phExample161&&['work','obra','collection'].includes(x.m.type))
 // Mesma leitura do painel, mas aplicada ao estado proposto, antes de gravar o vault.
 const seen=new Set(),paths=new Set()
 for(const x of source){
  assertModel800(typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x.id)&&!(x.id in Object.prototype)&&x.id!=='prototype'&&!seen.has(x.id))
  assertModel800(typeof x.f.path==='string'&&x.f.path&&!paths.has(x.f.path))
  seen.add(x.id);paths.add(x.f.path)
 }
 const meta=new Map(source.map(x=>[x.f,x.m]))
 const reader={app:{metadataCache:{getFileCache:f=>({frontmatter:meta.get(f)})}}}
 const normals=applyThemes330(source.map(x=>({...x,m:module.exports.prototype.rawMeta330.call(reader,x.f)})))
 const editionView=view700(normals)
 assertModel800(!editionView.bad.size)
 const works=editionView.culture.filter(x=>x.m.type==='work'),groups=normals.filter(x=>x.m.type==='collection')
 const options={...predictionSettings400(settings),durationWorks:works,keyOf:authors.key,favoriteAuthorOf:k=>favorites.has(k),today:day}
 const data=predictorData400(works,groups,options),tables={affinity_me:{},affinity_partner:{}}
 // Limite de memória: ajusta e libera um modelo de exclusão por narrativa,
 // com a mesma exclusão usada por tasteProfile400.evaluate em obras avaliadas.
 let turn=Date.now()
 for(const owner of ['me','partner']){
  const samples=data.samples[owner],table=tables['affinity_'+owner],old=predictionCache800.get(owner)
  const input=d=>[d.md,d.themes,d.authors,d.size,d.rating,d.timing.weight,d.timing.historyWeight,d.concepts810,d.narrative810,
   d.serial1000,d.order1000,d.timing.day]
  const modelKey=hash141(JSON.stringify(['9.7',day,options.semantic810,activeCandidate410(options,owner),
   samples.map(s=>[s.id,s.rating,s.weight,s.rows.map(input)])]))
  const cached=old?.modelKey===modelKey?old.rows:null,next=new Map(),training=new Set(samples.map(s=>s.id)),batches=new Map()
  for(const d of data.byPath.values()){
   if(d.o!==owner)continue
   const id=d.x.id
   const omit=d.rating!==null&&training.has(d.sample)?d.sample:null
   const key=hash141(JSON.stringify([input(d),omit,declared400(d,options),
    owner==='me'?options.preferred:options.preferredPartner,owner==='me'?options.avoided:options.avoidedPartner]))
   const hit=cached?.get(id),entry={key}
   next.set(id,entry)
   if(hit?.key===key){entry.value=hit.value;continue}
   if(!batches.has(omit))batches.set(omit,[])
   batches.get(omit).push({d,entry})
  }
  for(const [omit,batch] of batches){
   const model=omit===null?fitCached500(samples,owner,data.registry810):excludedModel810(samples,omit,data.registry810)
   for(const {d,entry} of batch){
    entry.value=predictionRow800(predict410(model,d,options),day)
    if(Date.now()-turn>=16){await new Promise(resolve=>setTimeout(resolve,0));turn=Date.now()}
   }
  }
  // A ordem das linhas não depende dos acertos de cache. O chamador recebe
  // cópias sem referência para os valores que serão reutilizados.
  for(const id of [...next.keys()].sort()){
   const {value}=next.get(id)
   table[id]={...value,components:{...value.components}}
  }
  predictionCache800.set(owner,{modelKey,rows:next})
 }
 return tables
}

// 8.0 · Esta é a única fronteira entre o Markdown privado e o modelo público.
// Campos novos, inclusive dentro de objetos aninhados, exigem um contrato explícito.
const own800=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const obj800=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)
const clone800=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x))
const eq800=(a,b)=>a===b||!!(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own800(b,k)&&eq800(a[k],b[k])))
const id800=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s)&&!(s in Object.prototype)&&s!=='prototype'&&!private800(s)
function require800(ok,message='Dados inválidos. Confira o último lote em sync/.',code='integrity'){
 if(!ok)throw Object.assign(new Error(message),{code})
}
const types800={works:'work',collections:'collection',authors:'ph-author'}
const paths800={works:'Obras',collections:'Coleções',authors:'Autores'}
const file800=p=>typeof p==='string'&&/^(Obras|Coleções|Autores)\/[^/\\\x00-\x1f]+\.md$/u.test(p)&&!p.includes('/.')
const field800=(names,test)=>Object.fromEntries(names.split(' ').map(k=>[k,test]))
const string800=s=>typeof s==='string'&&s.length<=4096&&!/[\x00-\x1f\x7f]|<!--|-->/.test(s)&&!private800(s)&&!/(?:https?:|file:|data:image|obsidian:)\/|\[\[|!\[/i.test(s)
const private800=s=>/\.(?:webp|jpe?g|png|gif|svg|avif|bmp|heic|tiff?)(?:\b|$)|(?:^|[\/\\])(?:anexos|retratos|capas|originais)[\/\\]|(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{16,}|data:image|<img\b|<svg\b|\bBearer\s+[\w.-]+/i.test(s)
const url800=s=>{
 try{
  const u=new URL(s)
  return public571(s)&&!private800(decodeURIComponent(s))&&!u.hash&&!/(?:^|\.)(?:images?|img|i|cdn|media|covers?|photos?|avatars?|upload|m\.media-amazon)\./i.test(u.hostname)&&!/(?:\/|[?&])(?:img|images?|file|thumb|covers?|portraits?|photos?|attachments?|avatars?|artwork|token|password|secret|auth|access_token|api[_-]?key|signature|sig|x-amz-[^=]+)(?:[\/=&]|$)/i.test(decodeURIComponent(s))&&![...u.searchParams.values()].some(v=>/:\/\//.test(v))
 }catch{return false}
}
const synopsis800=s=>typeof s==='string'&&s.length<=20000&&string800(s.replace(/[\r\n\t]/g,' ').slice(0,4096))&&!private800(s)&&!/https?:|file:|obsidian:|\[\[|!\[|<!--/i.test(s)
const bool800=x=>typeof x==='boolean'
const num800=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000000
const score800=x=>Number.isFinite(x)&&x>=0.5&&x<=5
const nullable800=test=>v=>v===null||test(v)
const list800=test=>v=>Array.isArray(v)&&v.length<=20000&&v.every(test)
const map800=(test,key=k=>/^(?:0|[1-9]\d{0,4})$/.test(k))=>v=>obj800(v)&&Object.keys(v).every(k=>key(k)&&test(v[k]))
const choice800=(...values)=>v=>values.includes(v)
const release800=s=>typeof s==='string'&&(s===''||/^\d{4}(?:-\d\d(?:-\d\d)?)?$/.test(s)&&validLaunch(s))
const day800=s=>s===''||release800(s)&&s.length===10&&s<=date()
const duration800=v=>obj800(v)&&num800(v.minutes)&&Object.keys(v).every(k=>k==='minutes'||k==='estimated'&&bool800(v[k]))
const grade800=v=>obj800(v)&&Object.keys(v).every(k=>({base:nullable800(score800),custom:map800(nullable800(score800)),through:num800,ids:map800(bool800)})[k]?.(v[k])===true)
const themes800=v=>list800(t=>manualNames30.includes(t))(v)&&v.length<=4&&new Set(v).size===v.length
const code800=v=>num800(v)||string800(v)
const common800={
 semanticIds:list800(id800),semanticMode:choice800('shared','individual'),semanticParts:map800(list800(id800),k=>/^s[1-9]\d*(?:e[1-9]\d*)?$/.test(k)),
 ...field800('title original subtitle publisher category language languageAuto222 originalLanguage originalAuthor22 editionLanguage bookLanguage audioLanguage narrationLanguage textLanguage studio174',string800),
 format:choice800('',...Object.values(categories).flat()),aliases:list800(string800),summary:synopsis800,
 release:release800,originalRelease:release800,releaseStatus:choice800('announced','released','scheduled','unknown','preorder',''),
 total:num800,themes:themes800,publication222:string800,
 ...field800('anime174 animeAuto21 short22',bool800),
 ...field800('imdb22 wdId22 tv174 mal174 audioId22 steamAppId',code800),
 ...field800('source durationSource30 externalUrl',url800)
}
const productLink102=v=>obj800(v)&&Object.keys(v).every(k=>['url','title','preferred'].includes(k))&&url800(v.url)&&string800(v.title)&&bool800(v.preferred)
const purchaseBox102=v=>obj800(v)&&Object.keys(v).every(k=>['id','title','isbn','members','links','price','asin','owned','wishlist'].includes(k))&&/^b[a-f0-9]{32}$/.test(v.id)&&(v.asin===undefined||!!asin571(v.asin))&&(v.owned===undefined||bool800(v.owned))&&(v.wishlist===undefined||bool800(v.wishlist))&&!(v.owned&&v.wishlist)&&string800(v.title)&&string800(v.isbn)&&list800(id800)(v.members)&&list800(productLink102)(v.links)&&(v.price===undefined||Number.isSafeInteger(v.price)&&v.price>0&&v.price<=100000000)
const meta800={
 authors:{...field800('title creatorKey country born died birthday personId202',string800),summary:synopsis800,organization:bool800,birthUnknown:bool800,aliases:list800(string800),source:url800},
 collections:{...common800,purchaseBoxes102:list800(purchaseBox102),boxMode102:choice800('auto','box','single'),...field800('through222 expected261 announced261',num800),orderIndependent2100:bool800,releaseHints2100:list800(id800),releaseKnown2100:list800(id800),themeMode:choice800('shared','individual'),collectionMode:choice800('serial','independent')},
 works:{...common800,linkLabels102:list800(productLink102),
  ...field800('role isbn issn platform edition productCode translation700 credits700 priorVolume22 episodePublication',string800),
  asin:v=>typeof v==='string'&&(!v||!!asin571(v)),shopLinks639:list800(url800),platforms:list800(string800),
  ...field800('isbnUnavailable durationEstimated durationUnknown episodeDurationEstimated expansion editionPending200',bool800),
  ...field800('durationMinutes episodeDurationMinutes',num800),
  volume:code800,watchOrder:v=>num800(v)||map800(num800)(v),
  ...field800('seasons knownEpisodes320 imported174 episodeLayout345',map800(nullable800(num800))),
  ...field800('manualTotals20 seasonReleaseLocks320 excludedSeasons344',map800(bool800)),
  ...field800('manualNames20 episodeReleaseLocks320',map800(map800(bool800))),
  seasonTitles20:map800(string800),episodeNames:map800(map800(string800)),
  seasonReleases320:map800(release800),episodeReleases:map800(map800(release800)),
  seasonReleaseStatus320:map800(string800),episodeReleaseStatus320:map800(map800(string800)),
  seasonDurations440:map800(duration800),episodeDurations440:map800(map800(duration800))
 }
}
const edition800={...field800('work700 edition700 rev700 solo700',id800),hub700:list800(id800)}
const personal800={
 ...field800('owned wishlist platinum emptyHistory consumo261 estimatedDate favorite',bool800),
 ...field800('addedAt360 ratedAt625 affinityRatedAt312',v=>Number.isSafeInteger(v)&&v>=0),
 ...field800('season position consumedYear completionPercent progress261',num800),
 ...field800('started finished date',day800),status:choice800(...states),storedStatus320:choice800(...states),rating:score800,
 ...field800('seasonPositions completedBefore20',map800(num800)),checked22:map800(list800(num800)),wantedSeasons:list800(num800),
 seasonRatings230:map800(nullable800(score800)),episodeRatings530:map800(grade800),
 positions700:map800(nullable800(num800),id800),active700:v=>v===''||id800(v),used700:list800(id800),
 traits:v=>!!axes800(v)
}
// Só o abandono é declarado na coleção. Os demais estados vêm dos volumes.
const collectionPersonal800={favorite:bool800,date:day800,addedAt360:personal800.addedAt360,status:choice800(states[4])}
function collectionProfile800(m,id){
 const {status,...fields}=m
 if(dropped209(m))fields.status=states[4]
 return pick800(fields,collectionPersonal800,id)
}
const data800={
 markedEpisode:num800,markedOn:bool800,
 ...field800('initial registration700 pin',bool800),...field800('n total season episode530',num800),
 u:choice800('','Páginas','Episódios','Capítulos','Faixas','Partes','%','Minutos','Horas','Itens'),
 time:s=>emptyHistoryTime835(s)||validHistoryTime835(s),
 kind:choice800('rating'),rating:score800,previousRating:score800,prior22:map800(num800),checked22:list800(num800),
 ...field800('read700 edition700 origin700',id800),with700:list800(id800)
}
function pick800(m,schema,label,strict=false){
 require800(obj800(m))
 const out={}
 if(strict)for(const k of Object.keys(m))require800(own800(schema,k),label+' · Campo fora do schema. Confira a revisão.','schema')
 for(const k of Object.keys(schema))if(own800(m,k)){
  const value=m[k]
  const optional=['rating','previousRating','n','season','total','position','edition700','started','finished','date','release','originalRelease','progress261','time']
  const valid=value===null?optional.includes(k):schema[k](value)
  if(!valid&&k==='u')require800(false,label+' · Unidade inválida no histórico. Use o nome completo da unidade, como Páginas.')
  require800(valid,label+' · Confira o campo '+k+'.')
  out[k]=value
 }
 return out
}
const tomb800={deleted:true}
function eventRows800(r){
 const map={}
 for(const e of r.events){
  const id=e.data.id
  require800(id800(id)&&!own800(map,id),r.id+' · Registro sem identidade ou ID repetido. Confira o histórico.','duplicate')
  const item=map[id]={...pick800(e.data,data800,r.id),day:e.date,status:e.status,repeat:e.repeat}
  const mark=!e.data.episode530&&autoEp530(e.data)
  if(mark){item.markedEpisode=mark.ep;item.markedOn=mark.on}
 }
 return map
}
function favoritePath800(r){return r.m.type==='ph-author'?'@autor/'+folded(r.m.creatorKey||r.m.title):r.f.path}
// O registro pertence ao modelo público. Nenhum outro campo de settings entra aqui.
const syncFields810=['semanticIds','semanticMode','semanticParts']
function publicRegistry810(registry={}){
 const graph={}
 const fields={name:string800,definition:string800,aliases:list800(string800),parents:map800(string800,id800),related:map800(string800,id800),mergedInto:id800}
 require800(obj800(registry),'Vocabulário inválido.')
 for(const [id,value] of Object.entries(registry)){
  require800(id800(id)&&obj800(value),'ID ou registro de tag inválido.')
  for(const [k,v] of Object.entries(value))require800(own800(fields,k)&&fields[k](v),'Campo inválido no vocabulário de tags · '+id+'.','schema')
  graph[id]=clone800(value)
 }
 try{validateRegistry810(graph)}
 catch(e){require800(false,'Vocabulário inválido. Confira as definições, nomes e relações no gerenciador de tags.')}
 return graph
}
function validateSemanticGraph810(g){
 const registry=publicRegistry810(g.concepts)
 for(const c of Object.values(g.cards))if(c.table!=='authors'&&syncFields810.some(k=>own800(c.meta,k))){
  try{validateRefs810({...c.meta,type:types800[c.table]},registry)}
  catch{require800(false,'Revise os vínculos de tags de '+c.meta.title+'.')}
 }
}
// Uma fusão concorrente pode invalidar um vínculo que era válido nos dois lados.
// Conserve os conjuntos originais até a escolha e deixe os outros campos avançarem.
function semanticConflicts810(result,local,remote,prior,choices){
 const key='semantic810',old=prior.find(c=>c.key===key)
 if(!old)try{validateSemanticGraph810(result.local);validateSemanticGraph810(result.remote);return result}catch{}
 const info=graph=>{
  const links=[]
  for(const [id,c] of Object.entries(graph.cards))if(syncFields810.some(k=>own800(c.meta,k)))links.push([id,...syncFields810.map(k=>c.meta[k])])
  const concepts=graph.concepts||{}
  links.sort(([a],[b])=>a<b?-1:a>b?1:0)
  const snapshot=JSON.stringify([concepts,links],(_,v)=>obj800(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
  return {sum:hash141(snapshot),label:Object.keys(concepts).length+' tags · '+links.length+' fichas · '+Object.values(concepts).map(x=>x.name).join(', ')}
 }
 const l=info(local),r=info(remote)
 const answer=old&&old.left810===l.sum&&old.right810===r.sum&&choices[key]
 const selected=answer==='local'?local:answer==='remote'?remote:null
 const replace=(target,source)=>{
  const cards={}
  for(const [id,c] of Object.entries(target.cards)){
   const meta={...c.meta},src=source.cards[id]?.meta
   for(const k of syncFields810){
    if(src&&own800(src,k))meta[k]=src[k]
    else delete meta[k]
   }
   cards[id]={...c,meta}
  }
  return {...target,cards,concepts:source.concepts||{}}
 }
 result.local=replace(result.local,selected||local)
 result.remote=replace(result.remote,selected||remote)
 result.conflicts=result.conflicts.filter(c=>c.path[0]!=='concepts'&&!syncFields810.includes(c.path[3]))
 if(!selected&&l.sum!==r.sum)result.conflicts.push({key,path:['semantic810'],label:'Vocabulário e vínculos',field:'Relações incompatíveis',local:l.label,remote:r.label,left810:l.sum,right810:r.sum})
 return result
}
// Mantenha um lote anterior de outro tipo sem encadear cópias de todo o acervo.
function rememberSemantic810(tx,previous){
 if(!previous)return tx
 if(!!tx.semantic810===!!previous.semantic810)return previous.prior810?{...tx,prior810:previous.prior810}:tx
 const {prior810,...prior}=previous
 return {...tx,prior810:prior}
}
// Se a ficha ganhou uma resenha ou novo progresso após o lote, reverta somente
// os campos da classificação. Uma mudança posterior nas tags exige revisão.
async function rebaseSemanticUndo810(sync,tx){
 const delta=tx.settings.find(d=>d.key==='semantic810'),registry=publicRegistry810(delta?delta.after:sync.core.settings.semantic810)
 for(let i=0;i<tx.changes.length;i+=12){
  await Promise.all(tx.changes.slice(i,i+12).map(async c=>{
   local800(file800(c.path)&&typeof c.before==='string'&&typeof c.after==='string')
   const f=sync.v.getAbstractFileByPath(c.path)
   local800(f&&f.path===c.path,'Uma ficha do lote foi movida ou removida.')
   const raw=await sync.v.read(f)
   if(raw===c.before)return
   const m=splitDoc(raw).m,expected=splitDoc(c.before).m,original=splitDoc(c.after).m
   local800(m.type===expected.type&&syncFields810.every(k=>eq800(m[k],expected[k])),'A classificação mudou após o lote. Confira a ficha antes de desfazer.')
   for(const k of syncFields810)if(own800(original,k))m[k]=original[k];else delete m[k]
   validateRefs810(m,registry)
   c.before=raw;c.after=updateText260(raw,m)
  }))
 }
}
async function verifySemanticRemoval810(sync,tx){
 const delta=tx.settings.find(d=>d.key==='semantic810')
 if(!delta||!Object.keys(delta.before||{}).some(id=>!own800(delta.after||{},id)))return
 const registry=publicRegistry810(delta.after),changes=new Map(tx.changes.map(c=>[c.path,c.after]))
 const files=sync.v.getMarkdownFiles().filter(f=>file800(f.path)&&!f.path.startsWith('Autores/'))
 for(let i=0;i<files.length;i+=12){
  await Promise.all(files.slice(i,i+12).map(async f=>{
   const raw=changes.has(f.path)?changes.get(f.path):await sync.v.read(f)
   if(!raw||!raw.includes('semantic'))return
   const header=header230(raw),m=header&&parseYaml(header[1])
   if(m&&syncFields810.some(k=>own800(m,k)))validateRefs810(m,registry)
  }))
 }
}
async function commitSemantic810(core,registry,edits=[],expected){
 const sync=core.sync800
 local800(sync&&!sync.busy&&!sync.stopped&&!core.lock150&&!core.updating&&!core.restart140,'Aguarde o fim da operação em andamento.')
 sync.busy=true;sync.notify()
 try{
  if(!sync.ready)await sync.load()
  await sync.recover()
  local800(!await pending260(core),'Conclua a importação antes de alterar as tags.')
  const before=clone800(core.settings.semantic810),after=publicRegistry810(registry)
  if(arguments.length>3)local800(eq800(before||{},expected||{}),'O vocabulário mudou. Reabra a prévia.')
  const settings=eq800(before||{},after)?[]:[{key:'semantic810',before,after}]
  const changes=[],seen=new Set()
  for(const edit of edits){
   const {path,before,after:next,label}=edit
   local800(file800(path)&&!path.startsWith('Autores/')&&typeof before==='string'&&typeof next==='string')
   if(before===next)continue
   const a=header230(before),b=header230(next)
   local800(a&&b&&before.slice(a[0].length)===next.slice(b[0].length),'O texto da ficha mudou. Reabra a prévia.')
   const old=parseYaml(a[1]),m=parseYaml(b[1])
   validateRefs810(m,after)
   for(const k of syncFields810){delete old[k];delete m[k]}
   local800(['work','obra','collection'].includes(m.type)&&eq800(old,m),'O lote de tags alteraria outros campos.')
   const change={path,before,after:next,label:label||m.title}
   txRecord260(change,seen)
   changes.push(change)
  }
  if(!settings.length&&!changes.length)return false
  const tx={semantic810:true,changes,settings}
  await verifySemanticRemoval810(sync,tx)
  local800(!sync.stopped&&eq800(before,core.settings.semantic810),'O vocabulário mudou. Reabra a prévia.')
  await sync.commit(sync.state,tx)
  sync.needsScan=true;sync.dirty()
  return true
 }finally{sync.busy=false;sync.notify()}
}

// Um pseudônimo ambíguo nunca escolhe o primeiro resultado nem remove um vínculo já confirmado.
function credit982(index,name,previous){
 const hit=index.resolve(name)
 if(hit.row)return {id:hit.row.id}
 if(hit.candidates.length&&previous){
  const matches=hit.candidates.filter(r=>previous.some(c=>c.id===r.id))
  if(matches.length===1)return {id:matches[0].id}
 }
 return {name}
}
function project800(rows,settings,prior){
 const concepts=publicRegistry810(settings.semantic810),active=!!Object.keys(concepts).length
 const people=authors177(rows.filter(x=>x.table==='authors')),ownerOf=identities240(rows),paths=new Map(rows.map(x=>[x.f.path,x.id]))
 const cards={},favorites=new Set((settings.stars12||[]).filter(x=>Array.isArray(x)&&['work','collection','ph-author'].includes(x[1])).map(x=>x[1]==='ph-author'&&x[0].startsWith('@autor/')?'@autor/'+people.key(x[0].slice(7)):x[0]))
 for(const r of rows){
  const {m,id,table}=r
  require800(id800(id)&&!own800(cards,id),'Identificador repetido. Confira a cópia local da ficha.','duplicate')
  const ref=p=>{
   const path=p.replace(/^\[\[|\]\]$/g,'').split('|')[0]
   const key=paths.get(path)||paths.get(path+'.md')||paths.get(path.normalize('NFC'))||paths.get(path.normalize('NFC')+'.md')
   require800(!!key,id+' · Vínculo local ausente. Revise a ficha.')
   return key
  }
  const meta=pick800({...m,...(table==='authors'?{}:{themes:rawManualThemes330(m)})},meta800[table],id)
  if(table!=='authors'){
   if(!active&&!meta.semanticIds?.length&&!Object.values(meta.semanticParts||{}).some(v=>v.length))for(const k of syncFields810)delete meta[k]
   meta.owner=ownerOf(m)?'partner':'me'
   const names982=authorsOf(m.creator),before982=prior?.cards?.[id]?.meta
   if(names982.length)meta.credits=names982.map(n=>credit982(people,n,before982?.owner===meta.owner?before982.credits:null))
   const themes=rawManualThemes330(m)
   if(themes.length)meta.themes=themes
   else delete meta.themes
   if(m.collection)meta.collection=ref(m.collection)
   if(extra22(m).length)meta.memberships=extra22(m).map(a=>({id:ref(a.path),volume:a.volume??''}))
   for(const k of ['baseGame','relatedSeries'])if(m[k])meta[k]=ref(m[k])
   if(m.expansions?.length)meta.expansions=m.expansions.map(ref)
  }
  const profile=table==='works'?pick800(m,personal800,id):table==='collections'?collectionProfile800(m,id):{}
  if(favorites.has(favoritePath800(r)))profile.favorite=true
  else delete profile.favorite
  if(table==='works'){
   delete profile.traits
   const traits=readTraits800(settings,meta.owner,r.f.path)
   if(traits)profile.traits=traits
   else delete profile.traits
  }
  cards[id]={table,meta,profile,edition:table==='works'?pick800(m,edition800,id):{},events:table==='works'?eventRows800(r):{}}
 }
 return {cards,concepts,preferences:preferences800(settings)}
}
function flatten800(graph,prior={}){
 const data={works:{},collections:{},authors:{},editions:{},me:{},partner:{},history_me:{},history_partner:{},preferences:{},concepts:publicRegistry810(graph.concepts)}
 for(const [id,c] of Object.entries(graph.cards)){
  data[c.table][id]=c.meta
  const owner=c.meta.owner||'me'
  if(Object.keys(c.profile).length)data[owner][id]=c.profile
  if(Object.keys(c.edition).length)data.editions[id]=c.edition
  for(const [key,event] of Object.entries(c.events)){
   const target=data['history_'+owner]
   require800(validHistoryTime835(event.time),'Horário ausente ou inválido no histórico.')
   require800(!own800(target,key),'ID de histórico repetido em '+id+'.','duplicate')
   target[key]={...event,work:id}
  }
 }
 for(const [k,v] of Object.entries(graph.preferences))data.preferences[k]={v:1,...v}
 for(const t of Object.keys(data))for(const id of Object.keys(prior[t]||{}))if(!own800(data[t],id))data[t][id]=tomb800
 return data
}
function expand800(data){
 const cards={},preferences={},deleted=new Set()
 for(const table of Object.keys(types800))for(const [id,meta] of Object.entries(data[table])){
  if(meta.deleted){require800(!own800(cards,id)&&!deleted.has(id),'Identidade de exclusão repetida.','duplicate');deleted.add(id);continue}
  require800(!deleted.has(id),'Identidade já excluída em outra tabela.','duplicate')
  require800(!own800(cards,id),'ID repetido entre entidades.','duplicate')
  cards[id]={table,meta,profile:{},edition:{},events:{}}
 }
 for(const [id,row] of Object.entries(data.editions)){
  if(row.deleted||deleted.has(id))continue
  require800(cards[id]?.table==='works',id+' · Edição sem obra.')
  cards[id].edition=row
 }
 for(const owner of ['me','partner']){
  for(const [id,row] of Object.entries(data[owner])){
   if(row.deleted||deleted.has(id))continue
   require800(cards[id]&&(cards[id].meta.owner||'me')===owner,id+' · Perfil incompatível.')
   cards[id].profile=row
  }
  for(const [key,{work,...event}] of Object.entries(data['history_'+owner])){
   if(event.deleted||deleted.has(work))continue
   require800(id800(work)&&cards[work]?.table==='works'&&cards[work].meta.owner===owner,key+' · Histórico sem obra do perfil.')
   cards[work].events[key]=event
  }
 }
 for(const [owner,{v,...row}] of Object.entries(data.preferences)){
  require800(v===1&&['me','partner','common'].includes(owner),'Preferências incompatíveis.','schema')
  preferences[owner]=row
 }
 const concepts=Object.fromEntries(Object.entries(data.concepts||{}).filter(([,row])=>!row.deleted))
 return {cards,preferences,concepts:publicRegistry810(concepts)}
}

// Base comum por campo. Cada lado conserva seu valor até uma decisão explícita.
const grouped821={
 lifeDates821:['born','died','birthUnknown'],
 inventory821:['owned','wishlist'],
 span821:['started','finished']
}
function merge800(base,local,remote,previous=[],choices={},uncertain=new Set()){
 const conflicts=[],known=new Map(previous.map(c=>[c.key,c]))
 const equal=x=>[x,x]
 const walk=(b,l,r,path)=>{
  const key=JSON.stringify(path),old=known.get(key)
  if(old)b=old.base
  const card=path.length===2&&path[0]==='cards'
  const force=card&&uncertain.has(path[1])&&l===undefined&&r!==undefined
  if(eq800(l,r))return equal(l)
  const sub=previous.some(c=>c.path.length>path.length&&path.every((k,i)=>k===c.path[i]))
  if(!force&&!sub){
   if(eq800(l,b))return equal(r)
   if(eq800(r,b))return equal(l)
  }
  if(!old&&path[0]==='cards'&&path[2]==='meta'&&(path[3]==='semanticIds'||path[3]==='semanticParts'&&path.length===5)&&Array.isArray(l)&&Array.isArray(r)&&(!b||Array.isArray(b))){
   const orig=new Set(b||[]),a=new Set(l),z=new Set(r)
   return equal([...new Set([...l,...r])].filter(id=>!orig.has(id)||a.has(id)&&z.has(id)).sort())
  }
  const transfer=card&&b&&l&&r&&(l.meta.owner!==b.meta.owner||r.meta.owner!==b.meta.owner)
  const crossed=path.length===2&&path[0]==='preferences'&&[...(l?.favorite||[]),...(r?.favorite||[])].some(t=>l?.avoided?.includes(t)||r?.avoided?.includes(t))
  const coupled=crossed||path[0]==='preferences'&&path[2]==='weights'||path[0]==='cards'&&path.length===4&&own800(grouped821,path[3])
  if(!force&&!transfer&&!coupled&&obj800(l)&&obj800(r)&&(obj800(b)||b===undefined)){
   const a={},z={},start821=conflicts.length
   for(const k of new Set([...Object.keys(b||{}),...Object.keys(l),...Object.keys(r)])){
    require800(!(k in Object.prototype)&&k!=='prototype')
    const [u,v]=walk(b?.[k],l[k],r[k],[...path,k])
    if(u!==undefined)a[k]=u
    if(v!==undefined)z[k]=v
   }
   // As duas origens são válidas. Isole o menor conjunto que a mescla tornou impossível.
   if(path.length===3&&path[0]==='cards'){
    const pair=(key,invalid)=>{
     const fields=grouped821[key],groupPath=[...path,key]
     if(!invalid(a)&&!invalid(z)&&!known.has(JSON.stringify(groupPath)))return
     const group=m=>Object.fromEntries(fields.filter(k=>m&&own800(m,k)).map(k=>[k,m[k]]))
     for(let i=conflicts.length-1;i>=start821;i--)if(fields.includes(conflicts[i].path[3]))conflicts.splice(i,1)
     const [u,v]=walk(group(b),group(l),group(r),groupPath)
     for(const k of fields){delete a[k];delete z[k]}
     Object.assign(a,u);Object.assign(z,v)
    }
    if(path[2]==='meta'&&local.cards[path[1]]?.table==='authors')pair('lifeDates821',m=>!validLife821(m))
    if(path[2]==='profile'){
     pair('inventory821',p=>p.owned&&p.wishlist)
     pair('span821',p=>p.started&&p.finished&&p.started>p.finished)
    }
   }
   return [a,z]
  }
  if(old&&eq800(old.local,l)&&eq800(old.remote,r)&&own800(choices,key)){
   require800(['local','remote'].includes(choices[key]))
   return equal(choices[key]==='remote'?r:l)
  }
  const id=path[1],label=path[0]==='concepts'?'Tag · '+(local.concepts?.[id]?.name||remote.concepts?.[id]?.name||id):local.cards[id]?.meta.title||remote.cards[id]?.meta.title||base.cards[id]?.meta.title||'Preferências · '+id
  conflicts.push({key,path,label,field:force?'Ausência local sem exclusão confirmada':fieldLabel800(path,local.cards[id]?.meta.organization||remote.cards[id]?.meta.organization),base:b,local:l,remote:r})
  return [l,r]
 }
 // Não pular conflitos antigos quando a revisão avançou em outro campo.
 const result=[]
 for(const section of ['cards','preferences','concepts']){
  const parts=[{},{}]
  for(const key of new Set([...Object.keys(base[section]||{}),...Object.keys(local[section]||{}),...Object.keys(remote[section]||{})])){
   const values=walk(base[section]?.[key],local[section]?.[key],remote[section]?.[key],[section,key])
   values.forEach((v,i)=>{if(v!==undefined)parts[i][key]=v})
  }
  parts.forEach((v,i)=>{(result[i]??={})[section]=v})
 }
 return semanticConflicts810({local:result[0],remote:result[1],conflicts},local,remote,previous,choices)
}
// Datas de pessoas e organizações admitem ano ou mês. O aniversário
// sem ano é independente (inclusive 29/02) e nunca completa uma data.

function validLife821(meta){
 const {born='',died='',birthday=''}=meta
 if(![born,died,birthday].every(v=>typeof v==='string'))return false
 if(birthday&&(!/^\d{1,2}\/\d{1,2}$/.test(birthday)||!validLaunch(launch(birthday+'/2000'))))return false
 const a=launch(born),b=launch(died)
 if(born&&(!a||meta.birthUnknown)||died&&!b)return false
 if(!validLaunch(a)||!validLaunch(b)||a>date()||b>date())return false
 return !a||!b||a<=b||a.startsWith(b)
}
// Reconciliar só uma edição comprovada e suas autorias, antes da mescla.
function links823(snapshot,base,incoming,remote,prev,removed){
 const local=snapshot.graph.cards,other=incoming.cards
 const missing=snapshot.rows.filter(r=>r.table==='works'&&!other[r.id]&&!base.cards[r.id]&&isbnBR(r.m.isbn))
 if(!missing.length)return []
 const byISBN=new Map(),pairs=new Map(),targets=new Map()
 const key=m=>JSON.stringify([m.owner,m.format,isbnBR(m.isbn)])
 for(const [id,c] of Object.entries(other))if(c.table==='works'&&isbnBR(c.meta.isbn)){
  const k=key(c.meta)
  byISBN.set(k,byISBN.has(k)?null:id)
 }
 const source=new Map(snapshot.rows.map(r=>[r.id,r]))
 const same=(a,b,keys)=>keys.every(k=>String(a[k]??'').trim().normalize('NFC')===String(b[k]??'').trim().normalize('NFC'))
 const allowed=(from,to)=>{
  const row=source.get(from),prior=base.cards[to]
  return row&&other[to]?.table===row.table&&!local[to]&&!other[from]&&!base.cards[from]&&
   !Object.keys(types800).some(t=>remote.rows[t]?.[from]||prev.cache?.rows[t]?.[from])&&
   !removed.includes(row.f.path)&&(!prior||prev.paths?.[to]===row.f.path)&&
   !prev.conflicts?.some(c=>c.path?.[0]==='cards'&&[from,to].includes(c.path[1]))
 }
 const add=(from,to)=>{
  if(pairs.has(from)&&pairs.get(from).to!==to||targets.has(to)&&targets.get(to)!==from)
   require800(false,'Vínculos ambíguos. Confira as autorias no Diagnóstico.','duplicate')
  const row=source.get(from)
  pairs.set(from,{from,to,path:row.f.path,title:row.m.title})
  targets.set(to,from)
 }
 for(const row of missing){
  const a=local[row.id],m=a.meta,to=byISBN.get(key(m))
  if(!to||!allowed(row.id,to))continue
  const b=other[to],n=b.meta
  if(!m.publisher||!same(m,n,['title','publisher','edition','volume','language','original','total','release','collection'])||
     !eq800(a.edition,b.edition)||!m.credits?.length||m.credits.length!==n.credits?.length)continue
  const authors=[]
  if(!m.credits.every(({id},i)=>{
   const dest=n.credits[i].id
   if(!id||!dest)return false
   if(id===dest)return true
   const x=local[id].meta,y=other[dest].meta
   if(!allowed(id,dest)||!same(x,y,['title','country','born','died'])||!!x.organization!==!!y.organization||
      folded(x.creatorKey||x.title)!==folded(y.creatorKey||y.title))return false
   authors.push([id,dest]);return true
  }))continue
  add(row.id,to)
  for(const [id,dest] of authors)add(id,dest)
 }
 return [...pairs.values()]
}
function preview823(app,links){
 return ask(app,'Restaurar vínculos do GitHub?',links.map(p=>p.title+' · '+p.from+' → '+p.to).join('\n')+
  '\n\nConfirmar vincula o grupo inteiro, mantém os arquivos locais e continua a sincronização. Para desfazer, use Recuperar. Voltar mantém a fila pendente.')
}
// Guarda de saída, separada da leitura do protocolo. Só bloqueia um novo
// erro nos campos editados localmente, se chegaram à versão a publicar.
// Um valor legado, remoto ou sem base comparável continua no Diagnóstico.
function checkLocalCatalog982(base,local,incoming,outgoing,today=date()){
 for(const [id,card] of Object.entries(outgoing.cards)){
  if(card.table!=='works')continue
  const before=base.cards[id]?.meta,edit=local.cards[id]?.meta,remote=incoming.cards[id]?.meta
  if(!before||!edit||!remote||edit===before)continue
  for(const rule of violations981(edit,today,before,catalogRules982)){
   if(rule.invalid(before)||rule.invalid(remote))continue
   if(rule.fields.every(k=>card.meta[k]===edit[k]&&remote[k]===before[k])){
    require800(false,id+' · '+rule.message+' Confira o Diagnóstico.')
   }
  }
 }
}
function validate800(g,prior,legacyTime=false){
 let completeTimes=true
 validateSemanticGraph810(g)
 const {cards}=g,unique=new Map(),eventIds=new Set(),editions=new Map(),today981=date()
 applyPrefs800({},g.preferences)
 for(const [id,c] of Object.entries(cards)){
  const {table,meta,profile,edition,events}=c
  const check=(ok,s)=>require800(ok,id+' · '+s)
  check(id800(id)&&own800(types800,table)&&(!prior?.cards[id]||prior.cards[id].table===table),'Tipo de ficha incompatível.')
  const author=table==='authors',work=table==='works'
  const exists=(ref,t)=>id800(ref)&&cards[ref]?.table===t&&ref!==id&&(t==='authors'||cards[ref].meta.owner===meta.owner)
  const group=ref=>exists(ref,'collections'),title=meta.title
  const rel={
   owner:choice800('me','partner'),
   credits:list800(a=>obj800(a)&&Object.keys(a).length===1&&(exists(a.id,'authors')||string800(a.name)&&!!a.name.trim()&&!a.name.includes(';'))),
   ...(work?{collection:group,memberships:list800(a=>obj800(a)&&Object.keys(a).length===2&&group(a.id)&&code800(a.volume)),
    baseGame:r=>exists(r,'works'),relatedSeries:r=>exists(r,'works'),expansions:list800(r=>exists(r,'works'))}:{})
  }
  pick800(meta,{...meta800[table],...(!author?rel:{})},id,true)
  check(typeof title==='string'&&clean(title)&&title.length<=350&&(!work||!!meta.format),'Título ou mídia ausente.')
  if(author)check(validLife821(meta),meta.organization?'Confira as datas de fundação e encerramento.':'Confira nascimento, aniversário e falecimento.')
  check(author||['me','partner'].includes(meta.owner),'Identifique o perfil.')
  if(meta.memberships){
   const a=[meta.collection,...meta.memberships.map(x=>x.id)].filter(Boolean)
   check(new Set(a).size===a.length,'Coleção repetida.')
  }
  if(work&&profile.owned===null)check(false,'Aquisição sem estado definido.')
  if(work)for(const rule of violations981({...profile,format:meta.format},today981))check(false,rule.message)
  if(work&&profile.episodeRatings530)for(const group of Object.values(profile.episodeRatings530))check(Object.values(group.custom||{}).every(v=>v==null||Number.isInteger(v*2)),'Nota de episódio inválida.')
  if(meta.credits)check(!meta.credits.some(x=>x.id&&cards[x.id].meta.title.includes(';')),'Nome de autoria ambíguo.')
  if(work&&product570(meta.format))check(!checkProduct570({...meta,creator:(meta.credits||[]).map(a=>a.name||cards[a.id].meta.title).join('; ')}),'Confira o colecionável.')
  pick800(profile,work?personal800:author?{favorite:bool800}:collectionPersonal800,id,true)
  check(!(profile.owned&&profile.wishlist),'Aquisição e wishlist incompatíveis.')
  pick800(edition,work?edition800:{},id,true)
  if(edition.edition700){
   check(!editions.has(edition.edition700),'Edição repetida.')
   editions.set(edition.edition700,edition.work700)
  }
  if(edition.work700)check(edition.edition700&&edition.rev700,'Identidade incompleta da edição.')
  if(edition.hub700)check(edition.hub700.includes(edition.edition700),'Edição principal ausente.')
  for(const [event,e] of Object.entries(events)){
   check(id800(event)&&!eventIds.has(event)&&work,'ID de registro repetido ou inválido.')
   eventIds.add(event)
   if(e.markedEpisode!==undefined||e.markedOn!==undefined)check(e.markedEpisode>0&&bool800(e.markedOn)&&e.u==='Episódios'&&e.season>0&&!e.episode530,'Identificação de episódio incompleta.')
   pick800(e,{...data800,day:day800,status:choice800(...states,'Avaliação'),repeat:bool800},id,true)
   check(e.day&&!!e.status&&bool800(e.repeat)&&(e.status==='Avaliação')===(e.kind==='rating'),'Data ou estado do registro inválido.')
   if(!validHistoryTime835(e.time)){
    check(legacyTime&&emptyHistoryTime835(e.time),'Horário ausente ou inválido no histórico.')
    completeTimes=false
   }
  }
  const mark=(key)=>{
   const k=[meta.owner,table,key].join('|'),other=unique.get(k)
   if(other)require800(false,'Possível duplicata entre '+other+' e '+id+'. Confira a identidade.','duplicate')
   unique.set(k,id)
  }
  mark(identityKey981(meta,table))
 }
 for(const [id,c] of Object.entries(cards))if(c.edition.work700){
  const p=c.profile,refs=[p.active700,...(p.used700||[]),...Object.keys(p.positions700||{})]
  for(const e of Object.values(c.events))refs.push(e.edition700,...(e.with700||[]))
  require800(refs.filter(Boolean).every(k=>editions.get(k)===c.edition.work700),id+' · Histórico aponta para uma edição ausente.')
 }
 return completeTimes
}
// A base não muda durante uma reconciliação. A fusão e a normalização criam
// novos objetos. Só reaproveite uma validação integral de conteúdo equivalente.
function validationPass800(base){
 const checked=[]
 return (graph,legacyTime=false)=>{
  if(checked.some(c=>(legacyTime||c.completeTimes)&&eq800(c.graph,graph)))return
  const completeTimes=validate800(graph,base,legacyTime)
  checked.push({graph,completeTimes})
 }
}
function read800(f,raw,settings){
 const head=header230(raw)
 if(!head)return null
 const m=parseYaml(head[1])
 if(!m||m.phExample161||m.demo)return null
 const table=Object.keys(types800).find(k=>types800[k]===(m.type==='obra'?'work':m.type))
 if(!table||!f.path.startsWith(paths800[table]+'/'))return null
 const id=assetId820(f,m,settings)
 const body=raw.slice(head[0].length)
 return {m,f:{path:f.path,stat:f.stat},id,table,raw,body,events:table==='works'?history(body,true):[]}
}
function localEvent800(data,prior={}){
 const {markedEpisode,markedOn,...out}=data
 if(markedEpisode)out.heading=(markedOn?'Assistido':'Desmarcado')+' · T'+data.season+' Ep. '+markedEpisode
 else if(!prior.episode530&&autoEp530(prior))out.heading=''
 return out
}
function reviseEvents800(r,events,old){
 const {body}=r
 if(eq800(events,old))return body
 let out='',i=0,retained=[]
 const seen=new Set()
 for(const e of r.events){
  const id=e.data.id,v=events[id]
  out+=body.slice(i,e.index);i=e.end
  if(!v){
   // Move a anotação para antes do primeiro registro, fora da sequência de consumo.
   const text=e.raw.replace(/^<!-- ph6 [^\r\n]+ -->/,'').trim()
   const heading=typeof e.data.heading==='string'&&!autoEp530(e.data)?e.data.heading:''
   if(text||heading)retained.push([heading,text].filter(Boolean).join('\n\n').replace(/^### /gm,'#### '))
   continue
  }
  seen.add(id)
  if(eq800(old[id],v)){out+=body.slice(e.index,e.end);continue}
  const {day,status,repeat,...data}=v
  const saved={...e.data}
  for(const k of Object.keys(data800))delete saved[k]
  const tail=body.slice(e.start,e.end).replace(/^(\s*)<!-- ph6 [^\r\n]+ -->/,'')
  out+='### '+day+' · '+(repeat?'Revisita · ':'')+status+'\n<!-- ph6 '+JSON.stringify({...saved,...localEvent800(data,e.data),id,v:1})+' -->'+tail
 }
 out+=body.slice(i)
 for(const [id,e] of Object.entries(events))if(!seen.has(id)){
  const {day,status,repeat,...d}=e
  out+='\n\n'+block(day,(repeat?'Revisita · ':'')+status,d.kind==='rating'?ratingText450(d):'',{...localEvent800(d),id})
 }
 if(retained.length){
  const at=history(out,true)[0]?.index??out.length
  out=out.slice(0,at)+'\n\n## Anotações locais\n\n'+retained.join('\n\n')+'\n\n'+out.slice(at)
 }
 return out
}
function patchFields800(m,fields,a,b){
 for(const k of Object.keys(fields))if(!['favorite','traits','themes'].includes(k)&&!eq800(a?.[k],b?.[k])){
  if(b?.[k]===undefined)delete m[k]
  else m[k]=clone800(b[k])
 }
}
function materialize800(snapshot,g,settings,v){
 const source=new Map(snapshot.rows.map(r=>[r.id,r])),paths=new Map(),occupied=new Set(snapshot.rows.map(r=>r.f.path.normalize('NFC').toLowerCase()))
 const prefs=clone800(settings),changes=[],rows=[],before=snapshot.graph.cards,stars=new Map()
 const setFavorite=(p,on,type)=>stars.set(p,{on,type})
 applyPrefs800(prefs,g.preferences)
 if(Object.keys(g.concepts||{}).length||prefs.semantic810!==undefined)prefs.semantic810=clone800(g.concepts||{})
 for(const [id,c] of Object.entries(g.cards)){
  let path=source.get(id)?.f.path
  if(!path){
   const stem=paths800[c.table]+'/'+clean(c.meta.title)
   path=stem+'.md'
   for(let n=2;v.getAbstractFileByPath(path)||occupied.has(path.normalize('NFC').toLowerCase());n++)path=stem+' ('+n+').md'
   occupied.add(path.normalize('NFC').toLowerCase())
  }
  require800(file800(path))
  paths.set(id,path)
 }
 for(const [id,r] of source)if(!paths.has(id)){
  changes.push({path:r.f.path,before:r.raw,after:null,label:'Retirar · '+r.m.title})
  setFavorite(favoritePath800(r),false,r.m.type)
  for(const k of ['identity500','syncIds800'])if(prefs[k])delete prefs[k][r.f.path]
  if(r.table==='works')setTraits800(prefs,before[id].meta.owner,r.f.path,undefined)
 }
 const editionSource=new Map(Object.entries(g.cards).filter(([,c])=>c.edition.edition700).map(([id,c])=>[c.edition.edition700,source.get(id)?.m]))
 const link=ref=>'[['+paths.get(ref).slice(0,-3)+']]'
 for(const [id,c] of Object.entries(g.cards)){
  const a=before[id],r=source.get(id),path=paths.get(id),{table,meta,profile,edition}=c
  const m=r?{...r.m}:{type:types800[table]}
  const changed=k=>!eq800(a?.meta[k],meta[k])
  patchFields800(m,meta800[table],a?.meta,meta)
  if(table!=='authors'){
   if(changed('owner')||changed('memberships')||changed('collection'))m.partner240=meta.owner==='partner'
   if(changed('collection'))m.collection=paths.get(meta.collection)||''
   if(changed('memberships'))m.additionalCollections22=(meta.memberships||[]).map(x=>({path:paths.get(x.id),volume:x.volume}))
   if(changed('credits')||meta.credits?.some(x=>x.id&&before[x.id]?.meta.title!==g.cards[x.id].meta.title))m.creator=(meta.credits||[]).map(x=>x.id?g.cards[x.id].meta.title:x.name).join('; ')
   for(const k of ['baseGame','relatedSeries'])if(changed(k)){if(meta[k])m[k]=link(meta[k]);else delete m[k]}
   if(changed('expansions'))m.expansions=(meta.expansions||[]).map(link)
   if(changed('themes')||changed('total')||changed('format'))syncThemes30(m,meta.themes||[])
  }
  if(table==='collections'){
   patchFields800(m,collectionPersonal800,a?.profile,profile)
   if(a?.profile?.status===states[4]&&!profile.status&&normalize(m.estado)===states[4])delete m.estado
  }
  if(table==='works'){
   patchFields800(m,edition800,a?.edition,edition)
   if(edition.hub700&&!eq800(edition.hub700,a?.edition.hub700)){
    m.origins700={...m.origins700}
    for(const key of edition.hub700)if(!m.origins700[key]&&editionSource.get(key))
     m.origins700[key]=copy700({},editionSource.get(key),shared700.concat(['position']))
   }
   patchFields800(m,personal800,a?.profile,profile)
   if(a?.meta.owner&&changed('owner'))setTraits800(prefs,a.meta.owner,path,undefined)
   setTraits800(prefs,meta.owner,path,profile.traits)
   if(!eq800(a?.events,c.events))delete m.snapshot261
  }
  const row={id,table,m,f:r?.f||{path,stat:{ctime:0,mtime:0}}}
  const type=types800[table],favKey=favoritePath800(row)
  if(r&&favoritePath800(r)!==favKey)setFavorite(favoritePath800(r),false,type)
  if(!!a?.profile.favorite!==!!profile.favorite||profile.favorite&&r&&favoritePath800(r)!==favKey)setFavorite(favKey,!!profile.favorite,type)
  const expected=table==='authors'?'a':table==='works'?'w':'c'
  if(id.startsWith(expected)&&/^[0-9a-f]{16}$/.test(id.slice(1)))(prefs.identity500??={})[path]=id.slice(1)
  else { (prefs.syncIds800??={})[path]=id; (prefs.identity500??={})[path]??=hash141('ph8:ref|'+id).slice(0,16) }
  const changedEvents=!eq800(a?.events||{},c.events)
  if(!r||!eq800(m,r.m)||changedEvents){
   let after
   if(!r){
    const body=reviseEvents800({body:table==='works'?'## Histórico':'',events:[]},c.events,{})
    after=writeDoc(m,body)
   }else{
    let body=reviseEvents800(r,c.events,a.events)
    if(changed('title'))body=body.replace(/^(\s*# )([^\r\n]*)/,(all,p,t)=>t===r.m.title?p+m.title:all)
    after=updateText260(header230(r.raw)[0]+body,m)
   }
   changes.push({path,before:r?.raw??null,after,label:(r?'Atualizar':'Criar')+' · '+meta.title})
   row.events=history(after.slice(header230(after)[0].length),true)
  }else row.events=r.events
  rows.push(row)
 }
 if(stars.size){
  prefs.stars12=(prefs.stars12||[]).filter(([p,k])=>stars.get(p)?.type!==k)
  for(const [p,{type,on}] of stars)if(on)prefs.stars12.push([p,type])
 }
 require800(!index700(rows).bad.size,'Vínculo de edições incompleto. Confira a obra principal, o perfil e os membros.')
 return {rows,prefs,changes}
}

function fieldLabel800(path,studio=false){
 const names={name:'Nome',definition:'Definição',aliases:'Sinônimos',parents:'Hierarquia',related:'Associações',mergedInto:'Fusão',semanticIds:'Tags',semanticParts:'Tags por parte',semanticMode:'Herança de tags',meta:'Catálogo',profile:'Perfil',edition:'Edição',title:'Título',rating:'Avaliação',release:'Lançamento',
  born:studio?'Fundação':'Nascimento',died:studio?'Encerramento':'Falecimento',birthday:'Aniversário',birthUnknown:studio?'Fundação Desconhecida':'Nascimento Desconhecido',lifeDates821:studio?'Fundação e Encerramento':'Nascimento e Falecimento',personId202:'Identificador do Wikidata',
  originalRelease:'Lançamento Original',releaseStatus:'Situação de Lançamento',seasonReleases320:'Lançamentos por Temporada',episodeReleases:'Lançamentos por Episódio',seasonReleaseStatus320:'Situação por Temporada',episodeReleaseStatus320:'Situação por Episódio',seasonReleaseLocks320:'Datas Fixadas por Temporada',episodeReleaseLocks320:'Datas Fixadas por Episódio',
  publisher:'Editora ou produtora',credits:'Autoria',summary:'Sinopse',events:'Histórico',day:'Data',position:'Progresso',
  themes:'Temas',volume:'Volume',collection:'Coleção',status:'Situação',owned:'Tenho',favorite:'Favorito',avoided:'Evitados',
  format:'Mídia',owner:'Perfil',language:'Idioma',weights:'Pesos',wishlist:'Wishlist',traits:'Características',inventory821:'Aquisição',span821:'Período de Consumo',started:'Início',finished:'Conclusão'}
 return path.slice(2).map(k=>names[k]||k).join(' · ')||(path[0]==='preferences'?'Preferências':'Ficha inteira')
}
// Mantém heranças e médias derivadas coerentes sem criar sessões ou notas de episódios.
function normalize800(graph,baseline,today=date()){
 const cards={...graph.cards}
 for(const [id,c] of Object.entries(cards)){
  if(c.table!=='works')continue
  const a=baseline.cards[id],group=cards[c.meta.collection]?.meta,old=baseline.cards[c.meta.collection]?.meta
  let meta=c.meta,profile=c.profile
  // Normalize after the three-way merge so a postponed release is not overridden
  // by the status derived from an obsolete local date. Do not touch availability,
  // history, dates, or explicit scheduled/unknown status.
  const releaseStatus=effectiveReleaseStatus971(meta,today)
  if(releaseStatus!==meta.releaseStatus)meta={...meta,releaseStatus}
  if(group?.themeMode==='shared'&&!meta.memberships?.length&&(!a||a.meta.collection!==meta.collection||old?.themeMode!=='shared'||!eq800(group.themes,old?.themes))){
   if(a&&!eq800(a.meta.themes,meta.themes)&&!eq800(group.themes,meta.themes))require800(false,id+' · Confira os temas compartilhados da coleção.')
   meta={...meta}
   if(group.themes?.length)meta.themes=group.themes
   else delete meta.themes
  }
  if(series(meta.format)&&(!eq800(profile.episodeRatings530,a?.profile.episodeRatings530)||!eq800(profile.seasonRatings230,a?.profile.seasonRatings230))){
   const m={...meta,...profile,type:'work'}
   if(m.episodeRatings530)roll530(m)
   else migrateRatings230(m)
   profile={...profile}
   if(m.seasonRatings230)profile.seasonRatings230=m.seasonRatings230
   if(m.rating!==undefined)profile.rating=m.rating
  }
  const events=normalizeEventTimes835(c.events,a?.events)
  if(meta!==c.meta||profile!==c.profile||events!==c.events)cards[id]={...c,meta,profile,events}
 }
 return {...graph,cards}
}
function checkPlan800(plan,graph){
 const projection=project800(plan.rows,plan.prefs,graph)
 require800(eq800(projection.concepts,graph.concepts||{}),'Vocabulário divergente na gravação.')
 const identity=c=>[...syncFields810.map(k=>c.meta[k]),c.meta.owner,c.meta.collection,c.meta.memberships,c.meta.credits?.map(x=>x.id||x.name),c.edition,Object.keys(c.events).sort()]
 for(const [id,c] of Object.entries(graph.cards)){
  const result=projection.cards[id]
  require800(result&&eq800(identity(c),identity(result)),id+' · A identidade ou o vínculo mudaria ao gravar. Confira o perfil, a autoria e as coleções.')
 }
}

// Fila independente do instalador e do Desfazer do Registro Rápido.
// O cache contém apenas a revisão recebida. Não é usado para exibir o catálogo.
const stateKeys800=['semantic810','identity500','syncIds800','stars12','traits600','themeFavorites30','themeAvoided315','themeFavoritesPartner31','themeAvoidedPartner315','tasteMode400','tasteWeights352']
const prefs800=s=>Object.fromEntries(stateKeys800.filter(k=>s[k]!==undefined).map(k=>[k,clone800(s[k])]))
const empty800=()=>({cards:{},concepts:{},preferences:{me:{},partner:{},common:{}}})
const secret800='phantasmagoria-github-sync'
const session800=new WeakMap()
const safeError800=e=>['integrity','auth','network','rate','revision','duplicate','schema','local'].includes(e?.code)?e.message:'Operação incompleta. Confira as fichas e o espaço livre e tente novamente.'
function state800(data){
 const text=JSON.stringify(data)
 return JSON.stringify({v:1,sum:hash141(text),data})
}
function parseState800(raw){
 const obj=JSON.parse(raw)
 require800(obj.v===1,'Estado local incompatível. Atualize o painel.','schema')
 require800(obj.sum===hash141(JSON.stringify(obj.data)),'Cópia local incompleta. Confira a recuperação.','local')
 return obj.data
}
function settingsDelta800(before,after){
 return stateKeys800.filter(k=>!eq800(before[k],after[k])).map(key=>({key,before:before[key],after:after[key]}))
}
const local800=(ok,msg='Alteração local durante a sincronização. Tentando novamente.')=>require800(ok,msg,'local')
function inverse800(tx){
 const flip=({before,after,...item})=>({...item,before:after,after:before})
 return {changes:tx.changes.map(flip).reverse(),settings:tx.settings.map(flip)}
}
const stampFile821=f=>[f.stat?.ctime,f.stat?.mtime,f.stat?.size].join('|')
// Espera automática. Uma ação manual continua disponível durante o intervalo.
function retryDelay930(code,failures,retryAfter){
 const exponential=Math.min(900000,10000*2**failures)
 const delay=code==='revision'?Math.min(300000,2500*2**(failures-1)):
  code==='auth'?900000:['schema','integrity','duplicate'].includes(code)?Math.max(300000,exponential):exponential
 return Math.max(delay,Number.isFinite(retryAfter)?retryAfter*1000:0)
}
class Sync800{
 constructor(core){
  this.core=core;this.v=core.app.vault;this.ad=this.v.adapter
  this.state={seq:0,conflicts:[]};this.queue={pending:0,removed:[],auto:false}
  this.needsScan=true;this.memory=new Map();this.tick=0;this.failures=0;this.busy=false;this.error='';this.configured=false
  this.curation900=null;this.curationError900=false;this.rarity904=null;this.rarityError904=false;this.links917=null;this.linksTree917=null
  this.observations957=null
  this.manualPrices968=null;this.manualPriceTree968=null;this.manualPriceTarget968=null;this.manualPriceBusy968=false
 }
 path(key){return root140(this.core)+'/phantasmagoria-sync-800-'+key+'.json'}
 get auto(){return !!this.queue.auto}
 get pending(){return this.queue.pending}
 get last(){return this.checked||this.state.last||0}
 get conflicts(){return this.state.conflicts}
 get canUndo(){return !!this.state.undo}
 get undoLabels(){
  const tx=this.state.undo
  return tx?[...(tx.links823||[]).map(t=>"Vínculo · "+t),...tx.changes.map(c=>c.label),...(tx.settings.some(x=>x.key==='semantic810')?['Vocabulário de tags']:[]),...(tx.settings.some(x=>!['identity500','syncIds800','semantic810'].includes(x.key))?['Preferências e favoritos']:[])]:[]
 }
 notify(){if(!this.stopped)refreshSync800(this.core)}
 secret(){
  const s=this.core.app.secretStorage
  return s?.setSecret&&s?.getSecret?s.getSecret(secret800):session800.get(this)
 }
 async setToken(token){
  local800(!this.busy)
  try{
   const s=this.core.app.secretStorage
   if(s?.setSecret&&s?.getSecret)await s.setSecret(secret800,token)
   else if(token)session800.set(this,token)
   else session800.delete(this)
   this.configured=!!this.secret()
  }catch{require800(false,'Não foi possível atualizar o segredo no Obsidian.','auth')}
  this.error='';this.failures=0;this.retryAt=0;this.failureCode=''
  if(!token){this.queue.auto=false;clearTimeout(this.timer)}else migrateLife821(this.core.settings)
  await this.persistQueue();this.notify()
 }
 async setAuto(flag){
  local800(!this.busy)
  this.queue.auto=!!flag&&this.configured
  clearTimeout(this.timer);await this.persistQueue()
  this.notify();this.schedule(150)
 }
 async check(){
  try{await new GitHub800(this.secret()).check();this.error='';this.retryAt=0;this.failures=0;this.failureCode='';this.schedule(200)}
  catch(e){this.error=safeError800(e);throw Error(this.error)}
  finally{this.notify()}
 }
 persistQueue(){
  const write=()=>verified140(this.ad,this.path('fila'),state800(this.queue))
  const job=this.writing?this.writing.then(write,write):write()
  this.writing=job
  return job.catch(()=>{this.error='Fila não gravada. Confira o espaço livre.';this.notify()})
 }
 dirty(path,deleted=false){
  if(path)this.memory.delete(path)
  if(this.stopped||!this.configured&&!this.state.cache)return
  if(this.applying&&(!path||this.writingPath821===path))return
  this.tick++
  const changed=deleted&&path&&!this.queue.removed.includes(path)
  if(changed)this.queue.removed.push(path)
  const first=!this.pending;this.queue.pending=1
  if(changed||first)this.persistQueue()
  this.notify();this.schedule(15000)
 }
 onSave(snapshot){
  const s=JSON.stringify([snapshot.semantic810,snapshot.stars12?.filter(x=>['work','collection','ph-author'].includes(x[1])),snapshot.traits600,snapshot.tasteMode400,snapshot.tasteWeights352,snapshot.themeFavorites30,snapshot.themeAvoided315,snapshot.themeFavoritesPartner31,snapshot.themeAvoidedPartner315,snapshot.affinityLearning410?.profiles?.me?.active,snapshot.affinityLearning410?.profiles?.partner?.active])
  if(this.prefSig!==undefined&&s!==this.prefSig)this.dirty()
  this.prefSig=s
 }
 get updatePaused(){return !!this.updateHolds}
 pauseForUpdate(){
  this.updateHolds=(this.updateHolds||0)+1
  clearTimeout(this.timer)
  this.cycle800?.interrupt()
  this.notify()
  let released=false
  return ()=>{
   if(released)return
   released=true
   if(--this.updateHolds)return
   this.notify()
   if(!this.core.restart140)this.schedule(800)
  }
 }
 whenIdleForUpdate(){
  if(!this.busy)return Promise.resolve()
  return new Promise(resolve=>(this.updateWaiters??=[]).push(resolve))
 }
 finishBusy800(){
  this.busy=false
  for(const done of this.updateWaiters||[])done()
  this.updateWaiters=[]
  this.notify()
 }
 beginCycle800(){
  let interrupt
  const stop=new Promise(resolve=>{interrupt=resolve})
  const cycle={
   interrupted:false,writing:false,
   interrupt(){
    if(this.writing||this.interrupted)return
    this.interrupted=true;interrupt()
   },
   check(){if(this.interrupted)throw Error('Sincronização pausada para atualização.')},
   async wait(task){
    const result=await Promise.race([task,stop])
    cycle.check()
    return result
   },
   request:p=>{
    cycle.check()
    // Não abandone o avanço de main já enviado. As leituras tardias são descartadas.
    if(p.method==='PATCH'){cycle.writing=true;return requestUrl(p)}
    return cycle.wait(requestUrl(p))
   }
  }
  return cycle
 }
 schedule(delay){
  if(this.stopped||this.updatePaused||this.core.restart140||!this.auto||!this.configured||!this.ready)return
  clearTimeout(this.timer)
  this.timer=setTimeout(()=>{
   if(!this.auto||this.stopped||this.updatePaused||globalThis.document?.hidden)return
   if(this.core.restart140)return
   if(this.busy||this.core.lock150||this.core.updating||this.core.cards230){this.schedule(15000);return}
   this.run().catch(()=>{})
  },Math.min(2147483647,Math.max(delay,(this.retryAt||0)-Date.now())))
 }
 async load(){
  const q=await file140(this.ad,this.path('fila'))
  if(q)try{this.queue=parseState800(q)}catch(e){if(e.code==='schema')throw e;this.queue={auto:false,pending:1,removed:[]}}
  local800(Array.isArray(this.queue.removed)&&this.queue.removed.every(file800))
  this.configured=!!this.secret()
  const saved=[]
  let unreadable=false
  for(const slot of [0,1]){
   const raw=await file140(this.ad,this.path(slot))
   if(raw)try{
    const history=parseState800(raw)
    local800(Number.isSafeInteger(history.seq)&&history.seq>0&&Array.isArray(history.conflicts))
    saved.push(history)
   }catch(e){if(e.code==='schema')throw e;unreadable=true}
  }
  local800(saved.length||!unreadable,'Cópias de sincronização danificadas. Restaure a última cópia local válida.')
  if(saved.length)this.state=saved.sort((a,b)=>b.seq-a.seq)[0]
  await this.recover()
  if(this.configured||this.state.cache)migrateLife821(this.core.settings)
  this.onSave(this.core.settings)
  try{const saved=await file140(this.ad,this.path('links917'));if(saved)this.links917=validateLinks917(JSON.parse(saved))}
  catch{this.links917=null}
  try{const saved=await file140(this.ad,this.path('referencias968'));if(saved)this.manualPrices968=manualPriceCache968(JSON.parse(saved))}
  catch{this.manualPrices968=null}
  try{
   const path=this.path('precos9819')
   if(!((await this.ad.stat?.(path))?.size>priceLimit9819))
    this.observations957=restorePrices9819(await file140(this.ad,path))
  }catch{} // Não depender do cache para abrir o acervo.
  try{const saved=await file140(this.ad,this.path('curadoria900'));if(saved)this.curation900=validateCuration900(JSON.parse(saved))}
  catch{this.curation900=null;this.curationError900=true}
  try{const saved=await file140(this.ad,this.path('raridade904'));if(saved)this.rarity904=validateRarity904(JSON.parse(saved))}
  catch{this.rarity904=null;this.rarityError904=true}
  for(const [kind,doc] of [['daily',this.curation900],['rarity',this.rarity904]]){
   if(!doc)continue
   const key=kind+'Breakdown9111'
   try{
    const saved=await file140(this.ad,this.path(key))
    if(saved){
     const summary=JSON.parse(saved)
     if(validBreakdown9111(summary,doc,kind))this[key]=summary
    }
   }catch{}
  }
  this.ready=true
 }
 async start(){
  const core=this.core
  try{await this.load()}catch(e){this.error=safeError800(e)}
  if(this.stopped)return
  // Foco/visibilidade podem ocorrer juntos ao retomar o iPad. Respeitar a espera
  // inclusive durante uma tentativa e após falhas de validação ou autenticação.
  const resume=()=>{if(!document.hidden&&!this.busy)this.schedule(800)}
  core.registerDomEvent(document,'visibilitychange',resume)
  core.registerDomEvent(window,'online',()=>{
   if(this.failureCode==='network')this.retryAt=0
   resume()
  })
  core.registerDomEvent(window,'focus',resume)
  for(const evt of ['create','modify','delete','rename'])core.registerEvent(this.v.on(evt,(f,old)=>{
   if(file800(old))this.dirty(old)
   if(file800(f.path))this.dirty(f.path,evt==='delete')
  }))
  if(!this.configured&&this.auto)this.error='Reconecte o GitHub para retomar a sincronização automática.'
  this.notify();this.schedule(1300)
 }
 stop(){this.stopped=true;clearTimeout(this.timer);session800.delete(this);this.memory.clear()}
 async scan(prior,cycle){
  const rows=[],settings=prefs800(this.core.settings)
  const files=this.v.getMarkdownFiles().filter(f=>file800(f.path))
  const keys=new Set(files.map(f=>f.path))
  for(const p of this.memory.keys())if(!keys.has(p))this.memory.delete(p)
  for(let i=0;i<files.length;i+=12){
   cycle?.check()
   const batch=await Promise.all(files.slice(i,i+12).map(async f=>{
    const path=f.path,key=[f.stat?.ctime,f.stat?.mtime,f.stat?.size,settings.identity500?.[path],settings.syncIds800?.[path]].join('|')
    const prior=this.memory.get(path)
    if(prior?.key===key)return prior.row
    const raw=await this.v.read(f)
    local800(path===f.path)
    let row
    try{row=read800(f,raw,settings)}catch{require800(false,'Propriedades ou histórico inválidos em '+path+'.')}
    if(row)this.memory.set(path,{key,row,...(prior?.stamp821===stampFile821(f)?{verified821:row.m,stamp821:prior.stamp821}:{})})
    return row
   }))
   rows.push(...batch.filter(Boolean))
   if(this.stopped)throw Error()
   if(i%120===108)await new Promise(resolve=>setTimeout(resolve,0))
  }
  return {rows,graph:project800(rows,settings,prior),settings}
 }
 async apply(tx,recovering=false,begin){
  const v=this.v,core=this.core,seen=new Set()
  const items=tx.changes.map(c=>{local800(file800(c.path));return txRecord260(c,seen)})
  for(const item of items){
   const state=await txState260(v,item)
   local800(recovering||state==='before','Uma ficha mudou após a prévia. Compare a cópia local antes de continuar.')
  }
  for(const {key,before,after} of tx.settings)local800(stateKeys800.includes(key)&&(eq800(core.settings[key],before)||recovering&&eq800(core.settings[key],after)),'Preferências alteradas após a prévia. Confira a última cópia local.')
  begin?.()
  this.applying=new Set(items.map(x=>x.path))
  try{
   for(const [i,item] of items.entries()){
    const {path,before}=item,{after}=tx.changes[i]
    this.memory.delete(path)
    this.writingPath821=path
    if(await txState260(v,item)==='after'){this.writingPath821=null;continue}
    const file=v.getAbstractFileByPath(path)
    if(before===null){
     const dir=path.split('/')[0]
     if(!await this.ad.exists(dir))await v.createFolder(dir)
     await v.create(path,after)
    }else if(after===null)await v.trash(file,false)
    else await v.process(file,raw=>{local800(file.path===path&&raw===before);return after})
    local800(await txState260(v,item)==='after','Falha ao verificar as fichas. Use a recuperação local.')
    this.writingPath821=null
    // A leitura verificada já está disponível, mesmo se o índice do Obsidian ainda for antigo.
    const current=after!==null&&v.getAbstractFileByPath(path)
    if(current)this.memory.set(path,{verified821:splitDoc(after).m,stamp821:stampFile821(current)})
   }
   if(tx.settings.length){
    for(const {key,before,after} of tx.settings)local800(eq800(core.settings[key],before)||recovering&&eq800(core.settings[key],after))
    for(const {key,after} of tx.settings)if(after===undefined)delete core.settings[key];else core.settings[key]=clone800(after)
    local800(await core.save()!==false,'Preferências não gravadas. Confira o espaço livre.')
   }
  }finally{this.writingPath821=null;this.applying=null}
 }
 async recover(){
  const path=this.path('pendente'),raw=await file140(this.ad,path)
  if(!raw)return
  const tx=parseState800(raw)
  if(tx.seq>this.state.seq){
   await txRun260(this.core,()=>this.apply(inverse800(tx),true))
   if(this.configured||this.state.cache)this.queue.pending=1
   this.needsScan=true
  }
  await verified140(this.ad,path,null)
 }
 async commit(next,tx,undo=false){
  const seq=this.state.seq+1,pending=this.path('pendente'),slot=this.path(seq%2)
  const changed=!!(tx.changes.length||tx.settings.length)
  const save=async()=>{
   if(changed){
    const journal=state800({seq,...tx})
    await txStage260(this.ad,pending,journal)
    // Uma remoção nunca depende só do último Desfazer.
    if(tx.changes.some(c=>c.before!==null&&(c.after===null||history(c.before,true).some(e=>e.data.id&&!c.after.includes(e.data.id)))))
     await verified140(this.ad,this.path('arquivo-'+Date.now()+'-'+seq),journal)
   }
   const visible=tx.links823?.length||tx.changes.length||tx.settings.some(d=>!['identity500','syncIds800'].includes(d.key))
   const previous=this.state.undo
   const entry=visible&&!undo?rememberSemantic810(tx,previous):previous
   const data={...next,seq,undo:undo?previous?.prior810||null:entry||null}
   let began=false
   try{
    if(changed)await this.apply(tx,false,()=>{began=true})
    await verified140(this.ad,slot,state800(data))
    this.state=data
   }catch(e){
    try{
     await verified140(this.ad,slot,null)
     if(changed){if(began)await this.apply(inverse800(tx),true);await verified140(this.ad,pending,null)}
    }catch{require800(false,'Lote interrompido. Confira as fichas e tente novamente para recuperar a cópia local.','local')}
    throw e
   }
   if(changed)await verified140(this.ad,pending,null)
  }
  if(changed)await txRun260(this.core,save)
  else await save()
 }
 async undo(){
  local800(!this.busy&&!this.updatePaused&&this.canUndo,'Nenhum lote disponível para desfazer.')
  this.busy=true;this.notify()
  try{
   await this.recover()
   const tx=inverse800(this.state.undo)
   if(this.state.undo.semantic810)await rebaseSemanticUndo810(this,tx)
   if(tx.settings.some(d=>d.key==='semantic810'))await verifySemanticRemoval810(this,tx)
   txRefs260(this.core,tx.changes.filter(c=>c.after===null).map(c=>({path:c.path,before:null})))
   await this.commit(this.state,tx,true)
   for(const c of tx.changes)if(c.after===null)this.dirty(c.path,true)
   this.dirty();this.error=''
  }catch(e){this.error=safeError800(e);throw Error(this.error)}
  finally{this.finishBusy800()}
 }
 resolve(choices){return this.run(choices)}
 async refreshLinks917(api,tree){
  if(this.linksTree917===tree)return
  try{
   const parsed=await api.readCuration900(tree,'links')
   if(this.cycle800?.interrupted)return
   if(JSON.stringify(parsed)!==JSON.stringify(this.links917)){
    await verified140(this.ad,this.path('links917'),parsed===null?null:JSON.stringify(parsed))
    this.links917=parsed;redrawCuration900(this.core)
   }
   this.linksTree917=tree
  }catch{
   if(this.cycle800?.interrupted)return
   // Preserve somente o cache ainda vigente. Sem comprovação, oferecer pesquisa.
   if(!curationFresh900(this.links917))this.links917=null
  }
 }
 // Cache opcional, em segundo plano. Erros não alteram resultados ou estado do Sync/Curadoria.
 async refreshManualPrices968(api,tree){
  if(this.stopped||this.updatePaused||this.manualPriceTree968===tree)return
  this.manualPriceTarget968={api,tree}
  if(this.manualPriceBusy968)return
  this.manualPriceBusy968=true
  try{
   while(this.manualPriceTarget968&&!this.stopped&&!this.updatePaused){
    const target=this.manualPriceTarget968;this.manualPriceTarget968=null
    if(this.manualPriceTree968===target.tree)continue
    try{
     const previous=this.manualPrices968
     const parsed=await target.api.readManualPrices968(target.tree,previous)
     if(this.stopped||this.updatePaused||this.manualPriceTarget968&&this.manualPriceTarget968.tree!==target.tree)continue
     if(parsed!==previous){
      await verified140(this.ad,this.path('referencias968'),parsed===null?null:JSON.stringify({blob:parsed.blob,document:parsed.document}))
      if(this.stopped)continue
      this.manualPrices968=parsed
      redrawCuration900(this.core)
     }
     this.manualPriceTree968=target.tree
    }catch{/* Referências opcionais não bloqueiam a sincronização. */}
   }
  }finally{this.manualPriceBusy968=false}
 }
 async refreshCuration900(api,tree){
  if(!curationMode900(this.core.settings)||this.curationTree900===tree)return
  try{
   const progress={previous:this.dailyBreakdown9111,prices:this.observations957}
   const parsed=await api.readCuration900(tree,'daily',progress)
   if(this.cycle800?.interrupted)return
   const changed=JSON.stringify(parsed)!==JSON.stringify(this.curation900)
   // Se apenas a diária nova chegou, preserve o último par íntegro até a próxima tentativa.
   const prior=this.observations957?.held
   if(changed&&progress.retryPrices9819&&prior&&this.curation900?.generatedAt===prior.generatedAt&&
      this.curation900.sourceRevision===prior.sourceRevision){
    this.curationError900=true
    return
   }
   if(changed){
    await verified140(this.ad,this.path('curadoria900'),parsed===null?null:JSON.stringify(parsed))
    this.curation900=parsed
   }
   const prices=mergePrices9819(this.observations957,progress.observations)
   const updated=prices!==this.observations957
   if(updated){
    this.observations957=prices
    try{await verified140(this.ad,this.path('precos9819'),compactPrices9819(prices))}
    catch{/* O histórico em memória continua disponível mesmo sem espaço local. */}
   }
   if(changed||updated){
    redrawCuration900(this.core)
   }
   await rememberBreakdown9111(this,'daily',progress.next)
   if(!progress.retryPrices9819)this.curationTree900=tree
   this.curationError900=false
  }catch{if(!this.cycle800?.interrupted)this.curationError900=true}
 }
 async refreshRarity904(api,tree){
  if(this.rarityTree904===tree)return
  try{
   const progress={previous:this.rarityBreakdown9111}
   const parsed=await api.readCuration900(tree,'rarity',progress)
   if(this.cycle800?.interrupted)return
   if(JSON.stringify(parsed)!==JSON.stringify(this.rarity904)){
    await verified140(this.ad,this.path('raridade904'),parsed===null?null:JSON.stringify(parsed))
    this.rarity904=parsed;redrawCuration900(this.core)
   }
   await rememberBreakdown9111(this,'rarity',progress.next)
   this.rarityTree904=tree;this.rarityError904=false
  }catch{if(!this.cycle800?.interrupted)this.rarityError904=true}
 }
 async reconcile(choices,approve823,cycle){
  if(!this.ready)await this.load()
  cycle?.check()
  await this.recover()
  cycle?.check()
  const core=this.core,prev=this.state,api=new GitHub800(this.secret(),cycle?.request)
  const available=()=>!this.stopped&&!core.lock150&&!core.cards230&&!core.updating&&!core.restart140
  local800(available(),'Conclua a operação em andamento antes de sincronizar.')
  local800(!await pending260(core),'Conclua ou desfaça a importação antes de sincronizar.')
  const remote=await api.read(prev.cache)
  cycle?.check()
  await this.refreshLinks917(api,remote.tree)
  cycle?.check()
  await this.refreshCuration900(api,remote.tree)
  cycle?.check()
  await this.refreshRarity904(api,remote.tree)
  cycle?.check()
  void this.refreshManualPrices968(api,remote.tree)
  if(this.timeAudit835&&remote===prev.cache&&!this.pending&&!this.conflicts.length&&!this.needsScan&&prev.day===date()&&!['history_me','history_partner'].some(t=>Object.values(remote.rows?.[t]||{}).some(e=>!e.deleted&&emptyHistoryTime835(e.time)))){
   this.checked=Date.now();return
  }
  const base=prev.cache?expand800(prev.cache.rows):empty800()
  const incoming=remote.files['manifest.json']?expand800(remote.rows):empty800()
  const tick=this.tick,snapshot=await this.scan(base,cycle)
  cycle?.check()
  const validate=validationPass800(base)
  validate(snapshot.graph,true);validate(incoming,true)
  const links=links823(snapshot,base,incoming,remote,prev,this.queue.removed)
  let effective=core.settings
  if(links.length){
   const paused='Vínculos divergentes em '+links[0].title+'. Toque em Sincronizar Agora para revisar.'
   require800(approve823&&await (cycle?cycle.wait(approve823(links)):approve823(links)),paused,'duplicate')
   const changed='A prévia mudou. Sincronize novamente para revisar.'
   local800((await api.read(remote)).head===remote.head,changed)
   this.memory.clear()
   const fresh=await this.scan(base,cycle)
  cycle?.check()
   local800(tick===this.tick&&available()&&eq800(snapshot.settings,fresh.settings)&&eq800(snapshot.graph,fresh.graph)&&
    eq800(links,links823(fresh,base,incoming,remote,prev,this.queue.removed)),changed)
   effective={...core.settings,syncIds800:{...core.settings.syncIds800},identity500:{...core.settings.identity500}}
   for(const {path,to} of links){
    effective.syncIds800[path]=to
    if(/^[aw][0-9a-f]{16}$/.test(to))effective.identity500[path]=to.slice(1)
   }
   snapshot.rows=fresh.rows.map(r=>({...r,id:assetId820(r.f,r.m,effective)}))
   snapshot.graph=project800(snapshot.rows,effective,base)
   validate(snapshot.graph,true)
  }
  const uncertain=new Set()
  for(const id of Object.keys(base.cards))if(!snapshot.graph.cards[id]&&!this.queue.removed.includes(prev.paths?.[id]))uncertain.add(id)
  const merged=merge800(base,snapshot.graph,incoming,prev.conflicts,choices,uncertain)
  validate(merged.local,true);validate(merged.remote,true)
  merged.local=normalize800(merged.local,snapshot.graph)
  merged.remote=normalize800(merged.remote,snapshot.graph)
  validate(merged.local);validate(merged.remote)
  const materialize=g=>{
   const result=materialize800(snapshot,g,effective,this.v)
   if(result.changes.length)checkPlan800(result,g)
   return result
  }
  const plan=materialize(merged.local)
  const target=merged.conflicts.length?materialize(merged.remote):plan
  const day=date()
  checkLocalCatalog982(base,snapshot.graph,incoming,merged.remote,day)
  const publicRows=flatten800(merged.remote,remote.rows)
  Object.assign(publicRows,await derive800(target.rows,target.prefs,day))
  cycle?.check()
  const stable=()=>available()&&tick===this.tick&&eq800(snapshot.settings,prefs800(core.settings))
  // Uma importação interrompida pode ter deixado um diário durante a leitura do Git.
  const guard=async()=>{
   local800(!await pending260(core),'Conclua ou desfaça a importação antes de sincronizar.')
   local800(stable())
  }
  await guard()
  cycle?.check()
  const cache=await api.write(remote,publicRows)
  await guard()
  cycle?.check()
  const paths=Object.fromEntries(plan.rows.map(r=>[r.id,r.f.path]))
  const next={cache,paths,last:Date.now(),conflicts:merged.conflicts,day}
  const tx={changes:plan.changes,settings:settingsDelta800(snapshot.settings,prefs800(plan.prefs))}
  if(links.length)tx.links823=links.map(p=>p.title)
  // A partir daqui a transação local deve terminar ou ser revertida por inteiro.
  if(cycle)cycle.writing=true
  if(cache!==prev.cache||tx.changes.length||tx.settings.length||!eq800(prev.conflicts,next.conflicts)||prev.day!==day)await this.commit(next,tx)
  this.checked=next.last;this.needsScan=false;this.timeAudit835=true
  if(this.tick===tick){this.queue.pending=0;this.queue.removed=[]}
  await this.persistQueue()
 }
 async run(choices={},approve823){
  local800(!this.updatePaused&&!this.core.restart140,'Sincronização pausada para atualização.')
  local800(!this.busy,'A sincronização já está em andamento.')
  const cycle=this.cycle800=this.beginCycle800()
  this.busy=true;this.notify();clearTimeout(this.timer)
  let delay=300000
  try{
   await this.reconcile(choices,approve823,cycle)
   this.error='';this.failures=0;this.retryAt=0;this.failureCode=''
   if(this.pending)delay=15000
  }catch(e){
   if(cycle.interrupted){this.needsScan=true;delay=800;return false}
   this.error=safeError800(e);this.needsScan=true
   this.failures=this.failureCode===e.code?Math.min(this.failures+1,8):1
   this.failureCode=e.code
   delay=retryDelay930(e.code,this.failures,e.retryAfter)
   this.retryAt=Date.now()+delay
   throw Error(this.error)
  }finally{this.cycle800=null;this.finishBusy800();this.schedule(delay)}
 }
}

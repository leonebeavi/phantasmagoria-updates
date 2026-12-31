// BEGIN TRANSPORT800
// Camada de transporte. Só recebe a projeção pública validada pelo adaptador.
// 9.0 · Remote buying curation. A read-only sibling of sync/ preserves older clients.
const curationSchema900='phantasmagoria/curation/1',curationTTL900=36*60*60*1000,curationDay935=24*60*60*1000,linksTTL950=7*24*60*60*1000
const heldTTL9819=96*60*60*1000,heldTag9819=Symbol('oferta-retida')
const curationReasons900={deal:'Boa Oferta',rare:'Edição Rara',restock:'Disponível Novamente',preorder:'Pré-Venda',used:'Edição Usada',lowPrice:'Preço Vantajoso'}
const curationProfiles900=['me','partner']
const curationObject900=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const curationKeys900=(x,keys)=>curationObject900(x)&&Object.keys(x).every(k=>keys.includes(k))
const curationTime900=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x)&&Number.isFinite(Date.parse(x))?Date.parse(x):NaN
const curationMoney900=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000
const curationText900=(x,max)=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[\u0000-\u001f\u007f<>]/.test(x)
function curationURL900(value){
 if(!curationText900(value,2048)||/\b(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{20,}/.test(value))return false
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&/\./.test(u.hostname)&&!/(?:^|\.)(?:localhost|local|internal)$/.test(u.hostname)&&!/^\d+(?:\.\d+){3}$/.test(u.hostname)&&!u.hostname.includes(':')&&!/\.(?:jpg|jpeg|png|webp|gif|svg)(?:$|\/)/i.test(u.pathname)&&![...u.searchParams.keys()].some(k=>/token|secret|password|credential|signature|session|authorization|api.?key/i.test(k))}catch{return false}
}
// O fim confirmado vale apenas para a promoção daquela página da Steam Brasil.
function steamDealApp935(raw){
 try{
  const id=steamId202(raw.match(/^https:\/\/store\.steampowered\.com\/app\/([1-9]\d{0,9})(?:\/[^/?#\\\s]+)?\/?(?:\?[^#\s]*)?$/)?.[1])
  if(!id||!curationURL900(raw)||steamProduct917(raw)!==id)return ''
  const u=new URL(raw)
  if(/[\\/]/.test(decodeURIComponent(u.pathname.split('/')[3]||'')))return ''
  for(const [k,v] of u.searchParams)if(k.toLowerCase()==='cc'&&v.toLowerCase()!=='br')return ''
  return id
 }catch{return ''}
}
function offerEnd935(row,o){
 const checked=curationTime900(o.checkedAt)
 if(!Object.hasOwn(o,'validUntil'))return checked+(row?.[heldTag9819]?heldTTL9819:curationDay935)
 const end=curationTime900(o.validUntil)
 return row.reason==='deal'&&row.offers.length===1&&o.store==='Steam'&&o.condition==='new'&&
  (o.shipping===undefined||o.shipping===0)&&o.referenceKind==='verifiedComparison'&&
  curationMoney900(o.price)&&curationMoney900(o.referencePrice)&&o.referencePrice>o.price&&
  end>checked&&new Date(end).toISOString()===o.validUntil&&
  new Date(checked).toISOString().replace('.000Z','Z')===o.checkedAt.replace('.000Z','Z')&&
  steamDealApp935(o.url)?end:NaN
}
function validateCuration900(s,now=Date.now()){
 return validateSelection9819(s,now,false)
}
function heldOffers9819(raw,now=Date.now()){
 try{return validateSelection9819(raw,now,true)}catch{return null}
}
function validateSelection9819(s,now,held){
 const schema=held?'phantasmagoria/held-offers/1':curationSchema900
 const ok=v=>{if(!v)throw Error('Curadoria inválida. A última seleção válida foi preservada.')}
 ok(curationKeys900(s,['schema','generatedAt','sourceRevision','profiles'])&&s.schema===schema&&typeof s.sourceRevision==='string'&&/^[a-f0-9]{40}$/.test(s.sourceRevision))
 const at=curationTime900(s.generatedAt)
 ok(Number.isFinite(at)&&at<=now+300000&&curationKeys900(s.profiles,curationProfiles900)&&curationProfiles900.every(p=>Object.hasOwn(s.profiles,p)))
 for(const p of curationProfiles900){
  const v=s.profiles[p]
  if(held)ok(Array.isArray(v))
  else ok(curationKeys900(v,['eligible','checked','complete','rows'])&&Number.isSafeInteger(v.eligible)&&v.eligible>=0&&Number.isSafeInteger(v.checked)&&v.checked>=0&&v.checked<=v.eligible&&v.complete===(v.checked===v.eligible)&&Array.isArray(v.rows)&&v.rows.length<=v.checked)
  const seen=new Set()
  for(const r of held?v:v.rows){
   ok(curationKeys900(r,['id','reason','opportunity','exceptional','offers'])&&typeof r.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(r.id)&&!['__proto__','prototype','constructor'].includes(r.id)&&!seen.has(r.id)&&Object.hasOwn(curationReasons900,r.reason)&&Number.isSafeInteger(r.opportunity)&&r.opportunity>=0&&r.opportunity<=100&&typeof r.exceptional==='boolean'&&Array.isArray(r.offers)&&r.offers.length>0&&r.offers.length<=8)
   seen.add(r.id)
   const urls=new Set()
   for(const a of r.offers){
    ok(curationKeys900(a,['store','url','price','referencePrice','referenceKind','condition','shipping','checkedAt','validUntil'])&&curationText900(a.store,80)&&curationURL900(a.url)&&!urls.has(a.url)&&curationMoney900(a.price)&&['new','used'].includes(a.condition)&&Number.isFinite(curationTime900(a.checkedAt))&&curationTime900(a.checkedAt)<=at+300000)
    // Documentos anteriores continuam legíveis. A exibição aplica o limite diário por oferta.
    ok(Object.hasOwn(a,'validUntil')?offerEnd935(r,a)>at:
      held?curationTime900(a.checkedAt)>at-heldTTL9819:curationTime900(a.checkedAt)>=at-curationTTL900)
    ok(a.shipping===undefined||curationMoney900(a.shipping))
    ok(a.referencePrice===undefined?a.referenceKind===undefined:curationMoney900(a.referencePrice)&&a.referencePrice>a.price&&['observed','verifiedComparison'].includes(a.referenceKind))
    urls.add(a.url)
   }
  }
 }
 return s
}
function validateLinks917(s,now=Date.now()){
 const check=x=>{if(!x)throw Error('Links de compra inválidos.')}
 check(curationKeys900(s,['schema','generatedAt','profiles'])&&s.schema==='phantasmagoria/links/1')
 check(curationTime900(s.generatedAt)<=now+300000&&curationKeys900(s.profiles,curationProfiles900))
 for(const key of curationProfiles900){
  const group=s.profiles[key]
  check(group&&typeof group==='object'&&!Array.isArray(group))
  for(const [id,urls] of Object.entries(group)){
   check(/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&!['__proto__','prototype','constructor'].includes(id)&&Array.isArray(urls)&&urls.length>0&&urls.length<=12)
   for(const url of urls){
    check(curationURL900(url)&&store915(url))
    const u=new URL(url)
    check(!u.port&&u.pathname!=='/'&&!search571(u))
    if(store915(url)==='steam')check(steamProduct917(url))
    if(store915(url)==='amazon.com.br')check(amazon571(u))
   }
  }
 }
 return s
}
function curationFresh900(s,now=Date.now()){
 const at=curationTime900(s?.generatedAt)
 return Number.isFinite(at)&&at<=now+300000&&now<at+(s.schema===curationSchema900?curationDay935:s.schema==='phantasmagoria/links/1'?linksTTL950:curationTTL900)
}
function curationMode900(settings){const v=settings?.curation900;return typeof v==='boolean'?v:v?.me===true||v?.partner===true}
function curationMax902(settings){const n=settings?.curationMax902;return curationMoney900(n)?n:null}
function curationRareExempt974(settings){return settings?.curationRareExempt974!==false}
function parseCurationMax902(raw){
 let v=String(raw??'').trim().replace(/^R\$\s*/i,'').replace(/\s/g,'')
 if(!v)return null
 if(/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(v))v=v.replace(/\./g,'').replace(',','.')
 else if(/^\d+(?:[,.]\d{1,2})?$/.test(v))v=v.replace(',','.')
 else throw Error('Informe um valor válido em reais ou deixe em branco.')
 const [whole,fraction='']=v.split('.'),n=Number(whole)*100+Number(fraction.padEnd(2,'0'))
 if(!curationMoney900(n))throw Error('Informe um preço válido.')
 return n
}
// Curadoria usa somente fontes comerciais previamente aprovadas; não limita os links manuais da ficha.
const curationStores903=new Set(['amazon.com.br','mercadolivre.com.br','estantevirtual.com.br','shopee.com.br','magazineluiza.com.br','rihappy.com.br','lego.com','lego.com.br','store.steampowered.com','gog.com','store.playstation.com','xbox.com','nintendo.com','store.epicgames.com','nuuvem.com','pipocaenanquim.com.br','darksidebooks.com.br','panini.com.br','editorajbc.com.br','jbc.com.br','lojanewpop.com.br','newpop.com.br','devir.com.br','comix.com.br','travessa.com.br','livrariadavila.com.br'])
function store915(url){
 try{
  const u=new URL(url),host=u.hostname
  if(!public571(url))return ''
  if(host==='store.steampowered.com')return 'steam'
  return ['amazon.com.br','mercadolivre.com.br','shopee.com.br','estantevirtual.com.br'].find(d=>host===d||host.endsWith('.'+d))||''
 }catch{return ''}
}
function allowed915(m,url){
 const shop=store915(url)
 if(!shop)return false
 if(m.format!=='Jogo')return shop!=='steam'
 if(shop==='steam')return true
 return !steamId202(m.steamAppId)&&!pc202(m)
}
function unique915(m,items,existing=[]){
 const key=url=>store915(url)==='steam'?'steam':curationShopKey903(url)
 const seen=new Set(existing.map(x=>key(x.url)))
 return items.filter(x=>{
  if(!allowed915(m,x.url))return false
  const k=key(x.url)
  if(seen.has(k))return false
  seen.add(k);return true
 })
}
function series915(scope,editions){
 const index=compositionIndex352(editions,(scope.rows||[]).filter(x=>x.m.type==='collection'))
 const groups=new Map()
 function group(x){
  const m=x.root700?.m||x.m
  if(['LEGO','Figures'].includes(m.format))return
  const path=serialPath352(m,index)
  if(!path)return
  const k=(scope.full.has(x.f.path)?'partner/':'me/')+path
  if(!groups.has(k))groups.set(k,{max:0,owned:new Set()})
  return groups.get(k)
 }
 const volume=x=>Number((x.root700?.m||x.m).volume)
 for(const x of editions){
  if(!x?.f||!x.m?.owned||x.m.phExample161)continue
  const g=group(x),v=volume(x)
  if(g&&Number.isSafeInteger(v)&&v>0){g.owned.add(v);g.max=Math.max(g.max,v)}
 }
 return x=>{
  const g=group(x),v=volume(x)
  return !g||!Number.isSafeInteger(v)||v<1||(!g.owned.has(v)&&v<=g.max+1)
 }
}
// Optional presentation filter: never remove ongoing/next consumption or owned works.
function sequenceFilter962(scope,editions){
 let eligible
 return (x,mode)=>{
  if(mode==='resume'||mode==='Consumir'||x.m.owned||mode==='launch'&&!collect(x.m.format))return true
  eligible??=series915(scope,editions)
  return eligible(x)
 }
}
function samples915(rows){
 const best=new Map()
 for(const r of rows){
  const k=r.x.m.format
  if(!['LEGO','Figures'].includes(k))continue
  const old=best.get(k)
  if(!old||r.offers[0].price<old.offers[0].price)best.set(k,r)
 }
 return rows.filter(r=>r.rare915||!best.has(r.x.m.format)||best.get(r.x.m.format)===r)
}
function curationTrusted903(raw){
 try{
  if(!public571(raw))return false
  const host=new URL(raw).hostname.toLowerCase()
  return [...curationStores903].some(domain=>host===domain||host.endsWith('.'+domain))
 }catch{return false}
}
function curationShopKey903(raw){
 try{
  if(!public571(raw))return raw
  const u=new URL(clean571(new URL(raw)))
  u.hash=''
  const app=u.hostname==='store.steampowered.com'&&u.pathname.match(/^\/app\/(\d+)(?:\/[^/]+)?\/?$/i)
  if(app){u.pathname='/app/'+app[1];u.searchParams.delete('l');if(u.searchParams.get('cc')==='br')u.searchParams.delete('cc')}
  const host=u.hostname.replace(/^(www|m)\./,'')
  if(curationTrusted903(u.href)&&!host.endsWith('steampowered.com'))u.hostname=host
  u.pathname=u.pathname.replace(/\/+$/,'')||'/'
  u.searchParams.sort()
  return u.href
 }catch{return raw}
}
function curationPriceLimit902(row,settings,now=Date.now(),rare=false){
 const max=curationMax902(settings),exempt=curationRareExempt974(settings)&&(rare||row.reason==='rare')
 return row.offers.filter(o=>store915(o.url)&&now<offerEnd935(row,o)&&(exempt||max===null||o.price<=max))
}
function visibleOffers914(row,settings,view,now=Date.now(),rare=false){
 return curationPriceLimit902(row,view==='Recomendado'?{}:settings,now,rare)
}
// Os dois documentos são validados na leitura. Não alterar o daily nem o
// complemento persistido. Só as cópias de exibição têm a janela adaptativa.
function selectionRows9819(sync,profile){
 const daily=sync?.curation900,held=sync?.observations957?.held
 const rows=daily?.profiles?.[profile]?.rows||[]
 if(!daily||!held||held.generatedAt!==daily.generatedAt||held.sourceRevision!==daily.sourceRevision||
    held.schema!=='phantasmagoria/held-offers/1'||!held.profiles?.[profile]?.length)return rows
 const ids=new Set(rows.map(r=>r.id))
 return rows.concat(held.profiles[profile].filter(r=>!ids.has(r.id)).map(r=>({...r,[heldTag9819]:true})))
}
function boxCommerceMeta1025(b,g){
 return {format:g?.m?.format||'Livro',asin:b.asin||'',isbn:b.isbn||'',shopLinks639:(b.links||[]).map(l=>l?.url).filter(Boolean)}
}
function curationContext900(core,scope,editions,now=Date.now(),view='Início',priceSettings=core.settings){
 const data=core.sync800?.curation900,enabled=curationMode900(core.settings)?curationProfiles900.filter(p=>p==='me'||scope.include):[]
 const at=curationTime900(data?.generatedAt),current=enabled.length>0&&now<at+curationDay935&&at<=now+300000
 const map=new Map(),boxMap=new Map()
 let rareExpiry936=Infinity
 const selection=Object.fromEntries(enabled.map(p=>[p,selectionRows9819(core.sync800,p)]))
 // Após o ciclo, percorrer o acervo apenas se ainda existir uma oferta no prazo.
 if(current||at<=now+300000&&enabled.some(p=>selection[p].some(r=>r.offers.some(o=>now<offerEnd935(r,o))))){
  const byOwner=Object.fromEntries(enabled.map(p=>[p,new Map(selection[p].map(r=>[r.id,r]))]))
  const eligible=series915(scope,editions),rareCtx=rarityContext904(core,scope,editions,now),rare=rareCtx.map,boxRare=rareCtx.boxMap
  for(const x of editions){
   if(!x?.f||!x.m||x.m.type!=='work'||x.m.phExample161||!wish25(x.m)||x.m.owned)continue
   const p=scope.full.has(x.f.path)?'partner':'me'
   const id=assetId820(x.f,x.m,core.settings)
   const hit=byOwner[p]?.get(id),rare915=rare.has(x.f.path)
   if(hit&&(rare915||eligible(x))){
    const offers=verifiedOffers917(hit,core,view,destinations917(core,p,id,x.m,now),now,x.m,p,rare915,priceSettings)
    if(offers.length){
     map.set(x.f.path,{...hit,offers,x,profile:p,view914:view,rare915})
     // O fim do selo pode alterar a sequência de volumes e a seleção do Início.
     if(rare915)rareExpiry936=Math.min(rareExpiry936,curationTime900(rare.get(x.f.path).checkedAt)+rarityTTL904)
    }
   }
  }
  for(const g of (scope.rows||[])){
   if(!g?.f||g.m?.type!=='collection'||!g.m.purchaseBoxes102?.length)continue
   const p=scope.full.has(g.f.path)?'partner':'me'
   for(const b of g.m.purchaseBoxes102){
    if(!b?.id||b.owned||b.wishlist===false)continue
    const hit=byOwner[p]?.get(b.id),rare915=boxRare.has(b.id)
    if(!hit)continue
    const bm=boxCommerceMeta1025(b,g)
    const offers=verifiedOffers917(hit,core,view,destinations917(core,p,b.id,bm,now),now,bm,p,rare915,priceSettings)
    if(offers.length){
     boxMap.set(b.id,{...hit,offers,box:b,group:g,profile:p,view914:view,rare915})
     if(rare915)rareExpiry936=Math.min(rareExpiry936,curationTime900(boxRare.get(b.id).checkedAt)+rarityTTL904)
    }
   }
  }
 }
 const active=current||map.size>0||boxMap.size>0
 const expires=active?Math.min(
  curationFresh900(core.sync800?.links917,now)?curationTime900(core.sync800.links917.generatedAt)+linksTTL950:Infinity,
  current?at+curationDay935:Infinity,rareExpiry936,
  ...[...map.values(),...boxMap.values()].flatMap(r=>r.offers.map(o=>offerEnd935(r,o)))
 ):null
 return {active,map,boxMap,expires,enabled}
}
const raritySchema904='phantasmagoria/rarity/1',rarityTTL904=45*24*60*60*1000
const rarityReasons904={outOfPrint:'Fora de Catálogo',limitedAvailability:'Disponibilidade Limitada',discontinued:'Descontinuada',limitedEdition:'Edição Limitada',importScarcity:'Importação Difícil'}
const rarityImportDomains953=new Set(['superanius.com','walmart.com','ebay.com','amazon.com','jazwarespokemon.fandom.com','kodansha.us'])
function rarityImportSource953(raw){
 try{const host=new URL(raw).hostname.replace(/^www\./,'');return [...rarityImportDomains953].some(d=>host===d||host.endsWith('.'+d))}catch{return false}
}
function validateRarity904(doc,now=Date.now()){
 const ok=v=>{if(!v)throw Error('Avaliação de raridade inválida. A última avaliação válida foi preservada.')}
 ok(curationKeys900(doc,['schema','generatedAt','sourceRevision','profiles'])&&doc.schema===raritySchema904&&/^[a-f0-9]{40}$/.test(doc.sourceRevision))
 const at=curationTime900(doc.generatedAt)
 ok(Number.isFinite(at)&&at<=now+300000&&curationKeys900(doc.profiles,curationProfiles900)&&curationProfiles900.every(p=>Object.hasOwn(doc.profiles,p)))
 for(const p of curationProfiles900){
  const v=doc.profiles[p]
  ok(curationKeys900(v,['eligible','checked','complete','rows'])&&Number.isSafeInteger(v.eligible)&&v.eligible>=0&&Number.isSafeInteger(v.checked)&&v.checked>=0&&v.checked<=v.eligible&&v.complete===(v.checked===v.eligible)&&Array.isArray(v.rows)&&v.rows.length<=v.eligible)
  const seen=new Set()
  for(const r of v.rows){
   ok(curationKeys900(r,['id','reason','checkedAt','sources'])&&typeof r.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(r.id)&&!['__proto__','prototype','constructor'].includes(r.id)&&!seen.has(r.id)&&Object.hasOwn(rarityReasons904,r.reason)&&Number.isFinite(curationTime900(r.checkedAt))&&curationTime900(r.checkedAt)<=at+300000&&Array.isArray(r.sources)&&r.sources.length>=1&&r.sources.length<=8)
   const urls=new Set()
   for(const v of r.sources){ok(curationURL900(v)&&(curationTrusted903(v)||(r.reason==='importScarcity'&&rarityImportSource953(v)))&&!urls.has(v));urls.add(v)}
   seen.add(r.id)
  }
 }
 return doc
}
function rarityContext904(core,scope,editions,now=Date.now()){
 const data=core.sync800?.rarity904,map=new Map(),boxMap=new Map()
 const profiles=curationProfiles900.filter(p=>p==='me'||scope.include)
 const byOwner=Object.fromEntries(profiles.map(p=>[p,new Map((data?.profiles?.[p]?.rows||[]).filter(r=>now<curationTime900(r.checkedAt)+rarityTTL904).map(r=>[r.id,r]))]))
 for(const x of editions){
  if(!x?.f||!x.m||x.m.type!=='work'||x.m.phExample161||!wish25(x.m)||x.m.owned)continue
  const p=scope.full.has(x.f.path)?'partner':'me',id=assetId820(x.f,x.m,core.settings),hit=byOwner[p]?.get(id)
  if(hit)map.set(x.f.path,{...hit,x,profile:p})
 }
 for(const g of (scope.rows||[])){
  if(!g?.f||g.m?.type!=='collection'||!g.m.purchaseBoxes102?.length)continue
  const p=scope.full.has(g.f.path)?'partner':'me'
  for(const b of g.m.purchaseBoxes102){
   if(!b?.id||b.owned||b.wishlist===false)continue
   const hit=byOwner[p]?.get(b.id)
   if(hit)boxMap.set(b.id,{...hit,box:b,group:g,profile:p})
  }
 }
 const all=[...map.values(),...boxMap.values()]
 return {map,boxMap,expires:all.length?Math.min(...all.map(r=>curationTime900(r.checkedAt)+rarityTTL904)):null}
}
const curationFilterStates904=['off','curation','rarity','both']
const curationFilterLabels904={off:'Sem Filtro Inteligente',curation:'Somente Curadoria',rarity:'Difíceis de Encontrar',both:'Curadoria ou Raridade'}
function curationNext904(state){return curationFilterStates904[(curationFilterStates904.indexOf(state)+1)%4]}
function curationMatches904(state,curated,rare){return state==='curation'?!!curated:state==='rarity'?!!rare:state==='both'?!!(curated||rare):true}
function paintCurationFilter904(b,state){
 b.dataset.filter904=state
 b.setAttribute('aria-label',curationFilterLabels904[state])
 b.setAttribute('title',curationFilterLabels904[state])
 b.setAttribute('aria-pressed',String(state!=='off'))
 b.replaceChildren()
 curationShine900(b,state)
}
// A janela e o Início usam as mesmas ofertas verificadas, antes do teto local.
function buySelection979(base,rarity,prefs,settings,plan,taste,rotation,priceOf){
  const max=curationMax902(settings),exempt=curationRareExempt974(settings)
  const isRare=x=>rarity.has(x.f.path)||base.map.get(x.f.path)?.reason==='rare'
  const filters={...prefs,exemptRare:exempt?isRare:null}
  if(base.active){
    let ctx=base
    if(max!==null){
      const map=new Map()
      for(const [path,row] of base.map){
        const offers=exempt&&isRare(row.x)?row.offers:row.offers.filter(o=>o.price<=max)
        if(offers.length)map.set(path,{...row,offers})
      }
      ctx={...base,map}
    }
    const rows=curationOrder900(ctx,filters,taste,plan)
    return {ctx,recommended:[],paired:[],items:rows.map(r=>r.x)}
  }
  // No modo Dinâmico, preços desconhecidos não eliminam uma sugestão.
  const candidates=max===null?plan:plan.filter(({x})=>exempt&&isRare(x)||(priceOf(x)??0)<=max)
  const recommended=curatedBuys31(candidates,filters,taste,18,rotation)
  const paired=pairedBuys324(recommended,prefs.bands)
  return {ctx:base,recommended,paired,items:paired.map(r=>r.x)}
}
function curationOrder900(ctx,prefs,taste,plan){
 const allowed=new Set(queueVisible291([...ctx.map.values()].map(r=>r.x),prefs,taste).map(x=>x.f.path))
 const priorities=new Map(plan.map(r=>[r.x.f.path,r]))
 const candidates=[...ctx.map.values()].filter(r=>allowed.has(r.x.f.path)).map(r=>{
  const cultural=cultural570(r.x)
  return {r,cultural,score:cultural?taste.evaluate(r.x.root700||r.x).score:null}
 })
 const scores=candidates.filter(c=>c.cultural&&Number.isFinite(c.score)).map(c=>c.score)
 const neutral=scores.length?scores.reduce((sum,score)=>sum+score,0)/scores.length:2.5
 // A média é apenas um mérito virtual de ordenação no Início; não muda a afinidade real.
 const merit=({r,cultural,score})=>{
  const p=priorities.get(r.x.f.path),sequence=p?.rank<=3?(4-p.rank)/4:0,bonus=p?.fav?1:0
  const a=cultural?score:neutral,acquisition=Math.max(sequence,bonus*.5)*10
  return {...r,rank:(Number.isFinite(a)?a:0)*8+r.opportunity*.5+acquisition,affinity:Number.isFinite(a)?a:-1}
 }
 return samples915(candidates.map(merit).sort(compareIntelligent1013))
}
function curationReason900(row){return row.reason==='lowPrice'&&row.offers?.[0]?.referencePrice===undefined?'Menor Preço':curationReasons900[row.reason]||'Curadoria'}
function curationPrice900(value){return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100)}

// Preços observados são informativos. Não entram nas ofertas, filtros ou pontuações.
function productKey957(url){
 if(!curationURL900(url))return ''
 const store=store915(url)
 if(!store)return ''
 const u=new URL(url)
 if(u.pathname==='/'||search571(u))return ''
 if(store==='steam'){
  const app=steamProduct917(url)
  return app?'steam:'+app:''
 }
 const asin=amazon571(u)
 return asin?'asin:'+asin:'url:'+curationShopKey903(url)
}
function observations957(raw,now=Date.now()){
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
 if(!object(raw))return null
 const checks={me:new Map(),partner:new Map()},items=new Map()
 function record(map,id,url,checkedAt,available,price,condition){
  const at=curationTime900(checkedAt)
  if(typeof available!=='boolean'||!Number.isFinite(at)||at>now+300000)return
  if(new Date(at).toISOString().slice(0,19)!==checkedAt.slice(0,19))return
  if(available&&(!Number.isSafeInteger(price)||price<=0))return
  const key=productKey957(url)
  if(!key)return
  if(map===items){
   if(/^(asin|steam):/i.test(id)&&id.toLowerCase()!==key.toLowerCase())return
   id=key
  }
  const prev=map.get(id)
  if(prev&&(prev.at>at||prev.at===at&&prev.available))return
  map.set(id,{url,checkedAt,at,available,price:available?price:null,used:condition==='used',condition:condition==='used'||condition==='new'?condition:null})
 }
 for(const profile of curationProfiles900){
  const group=raw.defaultChecks?.[profile]
  if(!object(group))continue
  for(const [id,rows] of Object.entries(group)){
   if(!Array.isArray(rows))continue
   for(const r of rows){
    if(r?.status!=='available'&&r?.status!=='unavailable')continue
    record(checks[profile],id,r.url,r.checkedAt,r.status==='available',r.price,r.condition)
   }
  }
 }
 const history=raw.adaptive?.items
 if(object(history))for(const [key,r] of Object.entries(history)){
  if(object(r))record(items,key,r.lastUrl,r.lastCheckedAt,r.lastAvailable,r.lastPrice,r.lastCondition)
 }
 return checks.me.size||checks.partner.size||items.size?{checks,items}:null
}
// Somente preços, condições e chaves de produto. O cache local não guarda
// o documento de coleta, as tentativas de consulta nem os dados das fichas.
const priceLimit9819=512*1024
function safeHeld9819(value){
 try{return value?heldOffers9819(value):null}catch{return null}
}
function priceSource9819(raw,blob){
 const held=safeHeld9819(raw?.heldOffers)
 return {blob,index:observations957(raw),held}
}
function mergePrices9819(previous,next){
 if(!next||next===previous)return previous
 if(!previous?.index)return next
 const old=previous.index,fresh=next.index
 if(!fresh)return {...next,index:old}
 // Uma falha em parte das lojas não é evidência de indisponibilidade.
 function latest(before,after){
  const copy=new Map(after)
  for(const [key,prior] of before){
   const incoming=copy.get(key)
   if(!incoming||prior.at>incoming.at&&productKey957(prior.url)===productKey957(incoming.url))
    copy.set(key,prior)
  }
  return copy
 }
 return {...next,index:{items:latest(old.items,fresh.items),checks:{
  me:latest(old.checks.me,fresh.checks.me),partner:latest(old.checks.partner,fresh.checks.partner)
 }}}
}
function productURL9819(key){
 if(typeof key!=='string'||key.length>2052)return ''
 if(/^asin:[A-Z0-9]{10}$/.test(key))return 'https://www.amazon.com.br/dp/'+key.slice(5)
 if(/^steam:[1-9]\d{0,9}$/.test(key))return 'https://store.steampowered.com/app/'+key.slice(6)+'/'
 if(key.startsWith('url:')&&!key.includes('?')&&productKey957(key.slice(4))===key)return key.slice(4)
 return ''
}
function compactPrices9819(value){
 const utf=new TextEncoder(),bytes=s=>utf.encode(s).length
 const out={v:1,blob:value.blob,held:value.held||null,partial:false,rows:[]}
 let room=priceLimit9819-bytes(JSON.stringify(out))
 if(room<0){out.held=null;out.partial=true;room=priceLimit9819-bytes(JSON.stringify(out))}
 const entries=[]
 for(const profile of curationProfiles900)for(const [id,row] of value.index?.checks[profile]||[]){
  if(/^[A-Za-z0-9:_-]{1,128}$/.test(id))entries.push([profile,id,row])
 }
 for(const row of value.index?.items.values()||[])entries.push(['','',row])
 entries.sort((a,b)=>b[2].at-a[2].at)
 for(const [profile,id,r] of entries){
  const key=productKey957(r.url)
  if(!productURL9819(key)){out.partial=true;continue}
  const row=[profile,id,key,r.at,r.available?r.price:null,r.condition]
  room-=bytes(JSON.stringify(row))+1
  if(room<0){out.partial=true;break}
  out.rows.push(row)
 }
 return JSON.stringify(out)
}
function restorePrices9819(text,now=Date.now()){
 if(typeof text!=='string'||text.length>priceLimit9819||new TextEncoder().encode(text).length>priceLimit9819)return null
 let data
 try{data=JSON.parse(text)}catch{return null}
 if(data?.v!==1||!Array.isArray(data.rows)||typeof data.partial!=='boolean'||
    typeof data.blob!=='string'||!/^[a-f0-9]{40}$/.test(data.blob))return null
 const held=safeHeld9819(data.held),checks={me:new Map(),partner:new Map()},items=new Map()
 for(const tuple of data.rows){
  if(!Array.isArray(tuple)||tuple.length!==6)return null
  const [profile,id,key,at,price,condition]=tuple,url=productURL9819(key)
  if(!url||productKey957(url)!==key||!Number.isSafeInteger(at)||at<0||at>now+300000||
     price!==null&&(!Number.isSafeInteger(price)||price<=0)||![null,'new','used'].includes(condition))return null
  if(profile===''?id!=='':!curationProfiles900.includes(profile)||typeof id!=='string'||!/^[A-Za-z0-9:_-]{1,128}$/.test(id))return null
  const map=profile?checks[profile]:items,k=profile?id:key
  if(map.has(k))return null
  map.set(k,{url,checkedAt:new Date(at).toISOString(),at,available:price!==null,price,used:condition==='used',condition})
 }
 if(!held&&!data.rows.length)return null
 // Recupere o arquivo completo no próximo Sync se a cópia foi reduzida.
 return {blob:data.partial||data.held&&!held?null:data.blob,index:data.rows.length?{checks,items}:null,held}
}
function observedPrice960(index,profile,id,m,links=()=>[]){
 if(!index||!id||!curationProfiles900.includes(profile))return null
 // Uma indisponibilidade confirmada também tem precedência sobre o histórico.
 const direct=index.checks[profile].get(id)
 if(direct){
  if(!allowed915(m,direct.url))return null
  const key=productKey957(direct.url),asin=asin571(m.asin),app=steamId202(m.steamAppId)
  if(asin&&key.startsWith('asin:')&&key!=='asin:'+asin||app&&key.startsWith('steam:')&&key!=='steam:'+app)return null
  const latest=index.items.get(key)
  if(direct.available&&latest&&!latest.available&&latest.at>direct.at)return latest
  return direct
 }
 let hit=null
 if(index.items.size){
  const keys=new Set(),asin=asin571(m.asin),app=steamId202(m.steamAppId)
  if(asin)keys.add('asin:'+asin)
  if(app)keys.add('steam:'+app)
  for(const url of [...urls639(m),m.url,...links()]){
   const key=productKey957(url)
   if(!key)continue
   if(asin&&key.startsWith('asin:')&&key!=='asin:'+asin)continue
   if(app&&key.startsWith('steam:')&&key!=='steam:'+app)continue
   keys.add(key)
  }
  for(const key of keys){
   const row=index.items.get(key)
   if(!row||!allowed915(m,row.url))continue
   if(!hit||row.at>hit.at||row.at===hit.at&&row.available&&!hit.available)hit=row
  }
 }
 return hit
}
function regularPrice957(index,profile,id,m,links=()=>[]){
 const row=observedPrice960(index,profile,id,m,links)
 return row?.available?row:null
}
function workObservation960(core,scope,x,detail=false){
 const sync=core.sync800,index=sync?.observations957?.index,m=x.m
 if(!index||!curationMode900(core.settings)||!wish25(m)||m.owned||m.phExample161)return null
 const profile=scope.full.has(x.f.path)?'partner':'me',id=assetId820(x.f,m,core.settings)
 if(!id||detail&&selectionRows9819(sync,profile).some(r=>r.id===id))return null
 const links=()=>[...destinations917(core,profile,id,m).values()].map(o=>o.url)
 return observedPrice960(index,profile,id,m,links)
}
function regularWorkPrice9510(core,scope,x,detail=false){
 const row=workObservation960(core,scope,x,detail)
 return row?.available?row:null
}
// Referências de orçamento somente para exibição; nunca entram nas observações ou na ordenação.
function manualPriceCache968(value){
 if(!value||typeof value.blob!=='string'||! /^[a-f0-9]{40}$/.test(value.blob))throw Error('Referências inválidas')
 const doc=value.document,groups=doc?.profiles
 if(doc?.schema!=='phantasmagoria/manual-price-references/1'||doc.currency!=='BRL'||doc.unit!=='centavos'||!groups||typeof groups!=='object'||Array.isArray(groups)||Object.keys(groups).some(p=>!curationProfiles900.includes(p)))throw Error('Referências inválidas')
 if(typeof doc.researchDate!=='string'||! /^\d{4}-\d{2}-\d{2}$/.test(doc.researchDate))throw Error('Data das referências inválida')
 const index={me:new Map(),partner:new Map()}
 for(const profile of curationProfiles900){
  const rows=groups[profile]?.rows??[]
  if(!Array.isArray(rows)||rows.length>10000)throw Error('Referências inválidas')
  for(const row of rows){
   if(!row||typeof row.id!=='string'||! /^[a-zA-Z0-9:_-]{1,128}$/.test(row.id)||index[profile].has(row.id)||!['historical','reference','estimate'].includes(row.kind)||!Number.isSafeInteger(row.price)||row.price<=0)throw Error('Referência inválida')
   if(row.condition!==undefined&&!['new','used'].includes(row.condition))throw Error('Condição inválida')
   index[profile].set(row.id,{price:row.price,kind:row.kind,condition:row.condition,checkedAt:typeof row.checkedAt==='string'?row.checkedAt:null,method:typeof row.method==='string'?row.method.slice(0,500):null,researchDate:doc.researchDate})
  }
 }
 return {blob:value.blob,document:doc,index}
}
function manualWorkPrice968(core,scope,x,detail=false){
 const sync=core.sync800,m=x.m
 if(!curationMode900(core.settings)||!wish25(m)||m.owned||m.phExample161)return null
 const profile=scope.full.has(x.f.path)?'partner':'me',id=assetId820(x.f,m,core.settings)
 if(!id||detail&&selectionRows9819(sync,profile).some(r=>r.id===id))return null
 return sync?.manualPrices968?.index[profile]?.get(id)??null
}
function manualPriceText968(row){return '≈ '+curationPrice900(row.price)}
function manualPriceTip968(row){
 const kind=row.kind==='historical'?'Preço histórico':row.kind==='reference'?'Preço de referência':'Preço estimado'
 const at=row.checkedAt?curationTime900(row.checkedAt):Date.parse(row.researchDate+'T12:00:00')
 const date=Number.isFinite(at)?new Date(at).toLocaleDateString('pt-BR'):''
 return [kind,row.condition==='used'?'Usado':row.condition==='new'?'Novo':'',date,row.method,'Não é uma oferta atual'].filter(Boolean).join(' · ')
}
function regularPriceLine957(host,core,scope,x,detail=false){
 const row=regularWorkPrice9510(core,scope,x,detail)
 if(!row){
  const manual=manualWorkPrice968(core,scope,x,detail)
  if(!manual)return
  const text=manualPriceText968(manual),tip=manualPriceTip968(manual)
  const line=host.createEl('small',{cls:(detail?'regularPrice957 detail957':'regularPrice957')+' manualPrice968',text})
  line.setAttribute('data-theme-tip443',tip)
  line.setAttribute('data-theme-tip-kind902','title')
  quiet657(line,text+' · '+tip)
  return
 }
 const store=store915(row.url),name=store==='amazon.com.br'?'Amazon':storeNames917[store]
 const text=curationPrice900(row.price)+' · '+name+(row.used?' · Usado':'')
 const tip='Verificado em '+new Date(row.at).toLocaleDateString('pt-BR')
 const line=host.createEl('small',{cls:detail?'regularPrice957 detail957':'regularPrice957',text})
 line.setAttribute('data-theme-tip443',tip)
 line.setAttribute('data-theme-tip-kind902','title')
 quiet657(line,text+' · '+tip)
}
function boxObservation1025(core,scope,b,g){
 const sync=core.sync800,index=sync?.observations957?.index
 if(!index||!curationMode900(core.settings)||!b?.id||b.owned||b.wishlist===false)return null
 const profile=scope.full.has(g.f.path)?'partner':'me',bm=boxCommerceMeta1025(b,g)
 const links=()=>[...destinations917(core,profile,b.id,bm).values()].map(o=>o.url)
 return observedPrice960(index,profile,b.id,bm,links)
}
function regularBoxPrice1025(core,scope,b,g){
 const row=boxObservation1025(core,scope,b,g)
 return row?.available?row:null
}
function regularBoxPriceLine1025(host,row){
 if(!row)return
 const store=store915(row.url),name=store==='amazon.com.br'?'Amazon':storeNames917[store]
 const text=curationPrice900(row.price)+(name?' · '+name:'')+(row.used?' · Usado':'')
 const tip='Verificado em '+new Date(row.at).toLocaleDateString('pt-BR')
 const line=host.createEl('small',{cls:'regularPrice957',text})
 line.setAttribute('data-theme-tip443',tip)
 line.setAttribute('data-theme-tip-kind902','title')
 quiet657(line,text+' · '+tip)
}
const shinePath900='M12 1 C14.7 1 14.2 6.4 16.2 8.1 C18 9.9 23 9.3 23 12 C23 14.7 18 14.1 16.2 15.9 C14.2 17.6 14.7 23 12 23 C9.3 23 9.8 17.6 7.8 15.9 C6 14.1 1 14.7 1 12 C1 9.3 6 9.9 7.8 8.1 C9.8 6.4 9.3 1 12 1Z'
let shineId904=0
function curationShine900(host,state='curation'){
 const svg=host.ownerDocument.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const path=host.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',shinePath900);path.setAttribute('fill','currentColor')
 if(state==='both'){
  const make=t=>host.ownerDocument.createElementNS('http://www.w3.org/2000/svg',t),defs=make('defs'),gradient=make('linearGradient'),id='ph-shine904-'+(++shineId904)
  gradient.setAttribute('id',id);gradient.setAttribute('x1','0%');gradient.setAttribute('y1','0%');gradient.setAttribute('x2','100%');gradient.setAttribute('y2','0%')
  for(const [offset,color] of [['0%','#e1b767'],['40%','#e1b767'],['60%','#a98ae0'],['100%','#a98ae0']]){const stop=make('stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color',color);gradient.appendChild(stop)}
  defs.appendChild(gradient);svg.appendChild(defs);path.setAttribute('fill','url(#'+id+')')
 }
 svg.appendChild(path);host.appendChild(svg)
}
function curationCardMark959(row,flag900,rare){
 if(!flag900&&!rare)return
 row.addClass('curationHighlight900')
 const mark=row.createSpan({cls:'curationShine900'})
 mark.dataset.rarity904=String(!flag900&&!!rare)
 mark.setAttribute('aria-label',[flag900?'Na Curadoria':'',rare?'Difícil de Encontrar · '+rarityReasons904[rare.reason]:''].filter(Boolean).join(' · '))
 curationShine900(mark,flag900&&rare?'both':rare?'rarity':'curation')
}
function curationPriceLine900(host,row){
 const offer=row.offers[0],line=host.createEl('small',{cls:'buyReason290 curationPrice900'})
 if(offer.referencePrice!==undefined)line.createEl('s',{text:curationPrice900(offer.referencePrice)})
 line.createSpan({cls:'curationCurrent900',text:curationPrice900(offer.price)})
 if(offer.referencePrice===undefined||row.reason!=='deal'&&row.reason!=='lowPrice'){
  line.createSpan({cls:'curationReason900',text:curationReason900(row)})
 }
 const verified=row[heldTag9819]?'Verificado em '+new Date(offer.checkedAt).toLocaleDateString('pt-BR'):''
 line.setAttribute('title',[curationReason900(row),offer.store,verified,offer.condition==='used'?'Usado':'Novo',curationPrice900(offer.price),offer.referencePrice!==undefined?'Referência '+curationPrice900(offer.referencePrice):'',offer.shipping!==undefined?'Frete '+curationPrice900(offer.shipping):''].filter(Boolean).join(' · '))
}
// Projeção da página de obra: consulta os mesmos insumos já validados, sem pesquisar nem gravar.
function workCommerce960(core,scope,editions,x,now=Date.now()){
 const m=x.m
 if(m.type!=='work'||!wish25(m)||m.owned||m.phExample161)return null
 const profile=scope.full.has(x.f.path)?'partner':'me',id=assetId820(x.f,m,core.settings)
 if(!id)return null
 const rarity=rarityContext904(core,scope,[x],now),rare=rarity.map.get(x.f.path)
 // Só resolve o contexto completo quando existe um destaque candidato para esta edição.
 const candidate=selectionRows9819(core.sync800,profile).some(r=>r.id===id)
 const context=candidate&&curationMode900(core.settings)?curationContext900(core,scope,editions,now,'Recomendado'):null
 const flag=context?.map.get(x.f.path),offer=flag?.offers[0]
 const observation=offer?null:workObservation960(core,scope,x)
 const manual=offer||observation?.available===true?null:manualWorkPrice968(core,scope,x)
 if(!offer&&!observation&&!rare&&!manual)return null
 const expires=Math.min(flag?context.expires??Infinity:Infinity,rarity.expires??Infinity)
 return {profile,id,flag,offer,observation,rare,manual,expires:Number.isFinite(expires)?expires:null}
}
let workPriceId960=0
function workPriceStrip960(host,core,x,data,signal){
 if(!data)return null
 const {flag,offer,observation,rare,profile,id}=data
 const row=offer||observation,available=!!offer||observation?.available===true
 const manual=available?null:data.manual
 const storeKey=row?store915(row.url):null
 const store=storeKey==='amazon.com.br'?'Amazon':storeNames917[storeKey]||offer?.store||''
 const used=offer?offer.condition==='used':observation?.used===true
 const strip=host.createDiv({cls:'workPriceStrip960'})
 const line=strip.createEl('button',{cls:'workPriceLine960'})
 line.type='button'
 if(flag||rare){
  const mark=line.createSpan({cls:'workPriceStar960'})
  mark.dataset.rarity=String(!flag&&!!rare)
  mark.setAttribute('aria-hidden','true')
  curationShine900(mark,flag&&rare?'both':rare?'rarity':'curation')
 }
 const reference=offer&&Number.isFinite(offer.referencePrice)&&offer.referencePrice>offer.price
 if(reference)line.createEl('s',{text:curationPrice900(offer.referencePrice)})
 if(available)line.createSpan({cls:'workPriceAmount960'+(flag?' promoted960':''),text:curationPrice900(row.price)})
 else if(observation)line.createSpan({cls:'workPriceUnavailable960',text:'Indisponível'})
 if(manual)line.createSpan({cls:'workPriceAmount960 workPriceManual968',text:manualPriceText968(manual)})
 if(store)line.createSpan({cls:'workPriceStore960',text:store+(available&&used?' · Usado':'')})
 if(rare)line.createSpan({cls:'workPriceRare960',text:'Edição Rara'})
 const label=[...line.children].map(el=>el.textContent.trim()).filter(Boolean).join(' · ')
 quiet657(line,label+' · Ver detalhes de preço e disponibilidade')
 const panel=strip.createDiv({cls:'workPriceDetails960'})
 panel.id='ph-work-price-'+(++workPriceId960)
 panel.hidden=true;panel.setAttribute('role','region');quiet657(panel,'Detalhes de preço e disponibilidade')
 line.setAttribute('aria-expanded','false');line.setAttribute('aria-controls',panel.id)
 const day=value=>{const at=typeof value==='number'?value:curationTime900(value);return Number.isFinite(at)?new Date(at).toLocaleDateString('pt-BR'):''}
 const condition=offer?.condition||observation?.condition
 if(store)panel.createEl('strong',{text:store+(available&&['new','used'].includes(condition)?' · '+(condition==='used'?'Usado':'Novo'):'')})
 if(observation&&!available)panel.createEl('span',{text:'Indisponível na loja verificada'})
 if(manual)panel.createEl('span',{text:manualPriceTip968(manual)})
 if(row){
  const checked=day(offer?offer.checkedAt:observation.at)
  if(checked)panel.createEl('span',{text:'Verificado em '+checked})
 }
 if(flag)panel.createEl('span',{cls:'workPriceCurated960',text:'Curadoria · '+curationReason900(flag)})
 if(reference)panel.createEl('span',{text:'Referência: '+curationPrice900(offer.referencePrice)})
 if(Number.isSafeInteger(offer?.shipping))panel.createEl('span',{text:'Frete: '+curationPrice900(offer.shipping)})
 if(rare){
  panel.createEl('span',{cls:'workPriceRare960',text:'Raridade · '+rarityReasons904[rare.reason]})
  const checked=day(rare.checkedAt)
  if(checked)panel.createEl('span',{text:'Raridade verificada em '+checked})
 }
 const close=()=>{panel.hidden=true;line.setAttribute('aria-expanded','false')}
 line.onclick=()=>{const open=panel.hidden;panel.hidden=!open;line.setAttribute('aria-expanded',String(open))}
 if(available&&(flag||destinations917(core,profile,id,x.m).get(curationShopKey903(row.url))?.url===row.url)){
  const shop=panel.createEl('button',{cls:'workPriceShop960',text:'Ver Oferta'})
  shop.type='button';shop.onclick=e=>{e.stopPropagation();close();void openShop919(core,x.f,x.m,row.url,flag)}
 }
 strip.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();close();line.focus()}})
 if(signal)strip.ownerDocument.addEventListener('pointerdown',e=>{if(!panel.hidden&&!strip.contains(e.target))close()},{signal})
 return strip
}
const curationCSS900=`
.ph-home .resume650>div.curationHighlight900{position:relative;overflow:visible}
.ph-home .resume650.recommend370>div.curationHighlight900{box-shadow:0 0 20px color-mix(in srgb,var(--ink650) 18%,transparent)!important}
.ph-home .resume650 .curationShine900{position:absolute;z-index:3;left:-12px;top:-12px;width:24px;height:24px;color:#e1b767;display:grid;place-items:center;pointer-events:none;filter:drop-shadow(0 1.5px 2px #0009)}
.ph-home .resume650 .curationShine900 svg{width:24px;height:24px;display:block;fill:currentColor}
.ph-home.ph-home .resume650 .copy650>small.curationPrice900{display:flex!important;align-items:center!important;min-width:0;max-width:100%;gap:.5em!important;white-space:nowrap!important;overflow:hidden!important;line-height:1.25!important}
.ph-home.ph-home .resume650 .copy650>small.curationPrice900>s,.ph-home.ph-home .resume650 .copy650>small.curationPrice900>span{font-size:inherit!important;font-family:inherit!important;line-height:inherit!important;margin:0!important;padding:0!important;align-self:center!important}
.ph-home .resume650 .curationPrice900 s{color:var(--text-muted)!important;font-weight:400;flex:none;text-decoration-line:line-through}
.ph-home .resume650 .curationPrice900 .curationCurrent900{color:#71bba8!important;font-weight:600;flex:none}
.ph-home .resume650 .curationPrice900 .curationReason900{min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--ink650);font-weight:500}
.ph-home .resume650 .curationShine900[data-rarity904="true"]{color:#a98ae0}
.ph-home .recommendControls370 .curationFilter900[data-filter904="curation"]{color:#e1b767!important;border-color:#e1b767!important}
.ph-home .recommendControls370 .curationFilter900[data-filter904="rarity"]{color:#a98ae0!important;border-color:#a98ae0!important}
.ph-home .recommendControls370 .curationFilter900[data-filter904="both"]{color:#a98ae0!important;border-color:transparent!important;background:linear-gradient(var(--background-primary,#111),var(--background-primary,#111)) padding-box,linear-gradient(90deg,#e1b767 0%,#e1b767 40%,#a98ae0 60%,#a98ae0 100%) border-box!important}
.ph-home .recommendControls370 .curationFilter900 svg{width:15px;height:15px}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313{display:grid!important;grid-template-columns:repeat(2,var(--recommendTool370)) minmax(0,1fr) minmax(92px,110px) minmax(122px,132px) repeat(2,var(--recommendTool370))!important;align-items:center;gap:5px!important;margin-block:5px 8px!important;--recommendTool370:26px}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.curationTools900.filterWide313{grid-template-columns:repeat(2,var(--recommendTool370)) minmax(0,1fr) minmax(92px,110px) minmax(122px,132px) repeat(3,var(--recommendTool370))!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>input.p9-search,.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>select,.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>button.ph-action{width:100%!important;min-width:0!important;max-width:none!important;height:var(--recommendTool370)!important;min-height:var(--recommendTool370)!important;max-height:none!important;margin:0!important;grid-area:auto!important;box-sizing:border-box}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>input.p9-search{grid-column:3!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>button.ph-action{display:grid!important;place-items:center;padding:0!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>select{padding-inline:6px 20px!important;font-size:12px!important}
@container(max-width:500px){
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313{--recommendTool370:36px;grid-template-columns:repeat(2,var(--recommendTool370)) minmax(0,1fr) minmax(0,1fr) repeat(2,var(--recommendTool370))!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.curationTools900.filterWide313{grid-template-columns:repeat(2,var(--recommendTool370)) minmax(0,1fr) minmax(0,1fr) repeat(3,var(--recommendTool370))!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>input.p9-search{grid-column:3/5!important;grid-row:1!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>button.ph-action{grid-row:1!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>select{grid-column:1/4!important;grid-row:2!important}
.ph-home.ph-home.ph-home .ph-bar.recommendControls370.filterWide313>select.recommendBand372{grid-column:4/-1!important}
}
`
function redrawCuration900(core){
 for(const p of core.panels||[])if(p.path?p.pricePage957:['Início','Recomendado'].includes(p.tab))core.queue24(p)
}

const GitHub800 = (()=>{
 const repo='leonebeavi/phantasmagoria-updates',schema='phantasmagoria/sync/1'
 const shards={works:8,authors:4,collections:2,editions:2,me:4,partner:2,history_me:4,history_partner:2,preferences:1,affinity_me:4,affinity_partner:2,concepts:4}
 const tables=Object.keys(shards),has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const fresh=()=>Object.fromEntries(tables.map(t=>[t,{}]))
 const legacy=tables.filter(t=>t!=='concepts')
 function fail(code,message,retryAfter=0){throw Object.assign(new Error(message),{code,retryAfter})}
 function guard(ok,message='Dados incompletos no GitHub. Confira a última revisão de sync/.'){
  if(!ok)fail('integrity',message)
 }
 function version(ok){if(!ok)fail('schema','Formato de sync/ incompatível. Confira a versão do painel e o manifesto.')}
 function sha(s){guard(typeof s==='string'&&/^[0-9a-f]{40}$/.test(s));return s}
 const safeKey=k=>k.length>0&&k.length<=192&&k!=='prototype'&&!has(Object.prototype,k)&&!/[\x00-\x1f\x7f]/.test(k)
 function stable(id){guard(typeof id==='string'&&safeKey(id)&&/^[a-zA-Z0-9_-]{1,100}$/.test(id),'Identificador de sincronização inválido.')}
 function validValue(v,depth=0){
  guard(depth<24)
  if(Array.isArray(v)){for(const x of v)validValue(x,depth+1)}
  else if(object(v)){for(const k of Object.keys(v)){guard(safeKey(k));validValue(v[k],depth+1)}}
  else guard(v===null||typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))
 }
 function validRecord(row,t,legacyTime=false){
  guard(object(row)&&!has(row,'$id')&&(t==='preferences'||Object.keys(row).length>0))
  if(has(row,'deleted'))guard(row.deleted===true&&Object.keys(row).length===1,'Uma exclusão deve conter apenas deleted igual a true.')
  if(t.startsWith('history_')&&!row.deleted)guard(validHistoryTime835(row.time)||legacyTime&&emptyHistoryTime835(row.time),'Horário ausente ou inválido no histórico. Confira o registro.')
  validValue(row)
 }
 function slot(t,id){
  let h=2166136261
  for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619)
  return (h>>>0)%shards[t]
 }
 const file=(t,n)=>t+'/'+n+'.json'
 const paths=new Set(['manifest.json','index.json'])
 for(const t of tables)for(let n=0;n<shards[t];n++)paths.add(file(t,n))
 function partition(rows,validate){
  guard(object(rows));version(Object.keys(rows).every(t=>has(shards,t)))
  const parts={}
  for(const t of tables){
   const data=rows[t]===undefined?{}:rows[t];guard(object(data))
   for(const id of Object.keys(data).sort()){
    stable(id)
    if(validate)validRecord(data[id],t)
    const path=file(t,slot(t,id))
    ;(parts[path]||(parts[path]={}))[id]=data[id]
   }
  }
  return parts
 }
 function keepIds(previous,next){
  if(!previous)return
  for(const t of tables)if(!t.startsWith('affinity_')){
   for(const id of Object.keys(previous[t]||{}))guard(has(next[t]||{},id),'Registro ausente em '+t+' ('+id+'). Restaure a linha ou marque sua exclusão.')
  }
 }
 // null na matriz = coluna ausente. Um null explícito também consta em nulls.
 function columns(keys,rows,nulls={}){
  return '{"columns":'+JSON.stringify(keys)+',"rows":[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]'+(Object.keys(nulls).length?',"nulls":'+JSON.stringify(nulls):'')+'}\n'
 }
 function canonical(v){
  if(Array.isArray(v))return v.map(canonical)
  if(!object(v))return v
  return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]))
 }
 function encode(data){
  const keys=[...new Set(Object.values(data).flatMap(r=>Object.keys(r)))].sort(),nulls={}
  guard(keys.length<=511)
  const records=Object.keys(data).sort().map(id=>{
   const r=data[id]
   return [id,...keys.map(k=>{
    if(!has(r,k))return null
    if(r[k]===null)(nulls[id]||(nulls[id]=[])).push(k)
    return canonical(r[k])
   })]
  })
  return columns(['$id',...keys],records,nulls)
 }
 function decode(raw,t,n,count){
  guard(object(raw));version(Object.keys(raw).every(k=>['columns','rows','nulls'].includes(k)))
  const {columns:keys,rows,nulls={}}=raw
  guard(Array.isArray(keys)&&keys.length>=(t==='preferences'?1:2)&&keys.length<=512&&keys[0]==='$id'&&keys.every(k=>typeof k==='string'&&safeKey(k))&&new Set(keys).size===keys.length)
  guard(Array.isArray(rows)&&rows.length===count&&object(nulls),'Contagem incorreta em '+file(t,n)+'. Confira o manifesto.')
  const data={}
  for(const row of rows){
   guard(Array.isArray(row)&&row.length===keys.length,'Linha incompleta em '+file(t,n)+'.')
   const id=row[0];stable(id)
   if(has(data,id))fail('duplicate','Identificador repetido em '+file(t,n)+'.')
   guard(slot(t,id)===n,'Identificador no arquivo errado em '+file(t,n)+'.')
   const obj={},explicit=has(nulls,id)?nulls[id]:[]
   guard(Array.isArray(explicit)&&explicit.every(k=>k!=='$id'&&keys.includes(k)&&row[keys.indexOf(k)]===null))
   for(let i=1;i<keys.length;i++)if(row[i]!==null||explicit.includes(keys[i]))obj[keys[i]]=row[i]
   validRecord(obj,t,true);data[id]=obj
  }
  guard(Object.keys(nulls).every(id=>has(data,id)))
  return data
 }
 function index(rows){
  const all=[]
  for(const t of ['works','authors','collections','editions','concepts'])for(const id of Object.keys(rows[t]||{}).sort()){
   const r=rows[t][id];if(r.deleted)continue
   const work=t==='editions'?rows.works?.[id]:undefined
   const title=r.title??r.name??work?.title??'',format=r.format??work?.format??''
   guard(typeof title==='string'&&typeof format==='string')
   all.push([t,id,slot(t,id),title,format])
  }
  return columns(['table','$id','bucket','title','format'],all)
 }
 function manifest(parts){
  const tagged=Object.keys(parts).some(p=>p.startsWith('concepts/'))
  return {schema,minor:tagged?2:1,tables:Object.fromEntries((tagged?tables:legacy).map(t=>[t,Array.from({length:shards[t]},(_,n)=>Object.keys(parts[file(t,n)]||{}).length)]))}
 }
 function checkManifest(m,files){
  version(object(m)&&m.schema===schema&&object(m.tables)&&Object.keys(m).every(k=>['schema','tables','minor'].includes(k))&&(!has(m,'minor')||[0,1,2].includes(m.minor)))
  const expected=m.minor===2?tables:legacy
  version(Object.keys(m.tables).length===expected.length)
  if(m.minor!==2)version(!Object.keys(files).some(p=>p.startsWith('concepts/')))
  for(const t of expected){
   const counts=m.tables[t];version(Array.isArray(counts)&&counts.length===shards[t])
   counts.forEach((count,n)=>{
    const path=file(t,n)
    guard(Number.isSafeInteger(count)&&count>=0&&count<=100000&&has(files,path)===(count>0),'Arquivo divergente em sync/'+path+'. Confira o manifesto e restaure a revisão completa.')
   })
  }
 }
 function parse(text){try{return JSON.parse(text)}catch{fail('integrity','JSON inválido em sync/. Confira a última edição remota.')}}
 function bytes(text){return new TextEncoder().encode(text).length}
 // Um blob Git começa com o tipo e o tamanho em bytes, seguidos de um único byte NUL.
 async function verifyBlob(f,text){
  guard(typeof text==='string')
  const encoder=new TextEncoder(),body=encoder.encode(text)
  guard(body.length===f.size,'Tamanho de arquivo divergente no GitHub.')
  const header=encoder.encode('blob '+body.length)
  const input=new Uint8Array(header.length+1+body.length)
  input.set(header)
  input[header.length]=0
  input.set(body,header.length+1)
  let digest
  try{digest=await globalThis.crypto.subtle.digest('SHA-1',input)}
  catch{fail('integrity','Verificação de integridade indisponível. Reinicie ou atualize o Obsidian.')}
  const id=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  guard(id===f.sha,'Conteúdo divergente da revisão Git. Consulte novamente o GitHub.')
 }
 function contentLimit(size){guard(size<=5000000,'Arquivo de sincronização acima de 5 MB.')}
 function apiError(response,path){
  const s=response.status,h={}
  for(const [k,v] of Object.entries(response.headers||{}))h[k.toLowerCase()]=String(v)
  if(s===429||s===403&&(h['retry-after']||h['x-ratelimit-remaining']==='0'||/rate limit/i.test(response.text||''))){
   const wait=Number(h['retry-after'])||(h['x-ratelimit-remaining']==='0'?Number(h['x-ratelimit-reset'])-Date.now()/1000:0)
   fail('rate','Limite de requisições do GitHub. A sincronização será retomada.',Math.ceil(Math.max(1,wait||60)))
  }
  if(s===401||s===403||s===404&&(path===''||path==='/branches/main'))fail('auth','Confira o token e o acesso de leitura e escrita ao conteúdo do repositório.')
  if(s===409||s===422&&path==='/git/refs/heads/main')fail('revision','A revisão mudou ou a branch recusou a gravação. Consulte novamente o GitHub.')
  if(s===404||s===422||s===413)fail('integrity','Objeto ausente ou gravação recusada pelo GitHub. Verifique sync/ na revisão atual.')
  fail('network','Falha de conexão com o GitHub. O estado anterior foi mantido.')
 }
 return class GitHub800 {
  #call
  constructor(token,request=requestUrl){
   if(typeof token!=='string'||!token.trim()||/[\s\x00-\x1f]/.test(token))fail('auth','Configure o token do GitHub.')
   // Não persistir o token nem repassar mensagens ou corpos de erro da API.
   this.#call=async(path,method='GET',data,raw=false)=>{
    const headers={'User-Agent':'Phantasmagoria-Obsidian/8.0',Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2026-03-10','Cache-Control':'no-cache'}
    const p={method,headers,url:'https://api.github.com/repos/'+repo+path,throw:false}
    if(data!==undefined){
     p.contentType='application/json';p.body=JSON.stringify(data)
     if((token.length>=8&&p.body.includes(token))||/\b(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{20,}/.test(p.body))fail('integrity','Possível credencial nos dados. Revise os campos públicos.')
    }
    let response,timer
    try{
     response=await Promise.race([request(p),new Promise((_,reject)=>{timer=setTimeout(reject,45000)})])
    }catch{apiError({status:0},path)}
    finally{clearTimeout(timer)}
    if(![200,201].includes(response?.status))apiError(response||{status:0},path)
    try{
     if(raw)return response.arrayBuffer?new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(response.arrayBuffer):response.text
     return response.json
    }catch{fail('integrity','Resposta inválida do GitHub.')}
   }
  }
  async check(){
   const r=await this.#call('')
   if(r?.id!==1503218229||r.full_name!==repo||r.archived||r.permissions?.push===false)fail('auth','Confira o acesso de escrita a '+repo+'.')
   return true
  }
  async filesAt(tree){
   const get=async(id,sub)=>{
    const result=await this.#call('/git/trees/'+sha(id)+(sub?'?recursive=1':''))
    guard(result?.sha===id&&result.truncated===false&&Array.isArray(result.tree),'Árvore Git incompleta. Tente novamente.')
    return result.tree
   }
   const root=(await get(tree,false)).find(f=>f.path==='sync')
   if(!root)return {}
   guard(root.type==='tree'&&root.mode==='040000')
   const files={};let total=0
   for(const f of await get(root.sha,true)){
    if(f.type==='tree'&&f.mode==='040000'&&has(shards,f.path))continue
    version(paths.has(f.path))
    guard(f.mode==='100644'&&f.type==='blob'&&!has(files,f.path)&&Number.isSafeInteger(f.size)&&f.size>0)
    contentLimit(f.size);total+=f.size
    files[f.path]={sha:sha(f.sha),size:f.size}
   }
   guard(has(files,'manifest.json')&&total<=50000000)
   return files
  }
  // Leitura independente de um arquivo de consulta da interface; não consulta o motor.
  async readManualPrices968(tree,previous){
   const root=await this.#call('/git/trees/'+sha(tree))
   guard(root?.sha===tree&&root.truncated===false&&Array.isArray(root.tree))
   const folder=root.tree.find(f=>f.path==='references')
   if(!folder)return null
   guard(folder.type==='tree'&&folder.mode==='040000')
   const sub=await this.#call('/git/trees/'+sha(folder.sha))
   guard(sub?.sha===folder.sha&&sub.truncated===false&&Array.isArray(sub.tree))
   const f=sub.tree.find(f=>f.path==='manual-prices.json')
   if(!f)return null
   guard(f.type==='blob'&&f.mode==='100644'&&Number.isSafeInteger(f.size)&&f.size>0)
   contentLimit(f.size)
   const blob=sha(f.sha)
   if(previous?.blob===blob)return previous
   const raw=await this.#call('/git/blobs/'+blob,'GET',undefined,true)
   await verifyBlob({sha:blob,size:f.size},raw)
   return manualPriceCache968({blob,document:JSON.parse(raw.replace(/^\uFEFF/,''))})
  }
  async readCuration900(tree,kind="daily",progress=null){
   guard(kind==="daily"||kind==="rarity"||kind==="links")
   const root=await this.#call('/git/trees/'+sha(tree))
   guard(root?.sha===tree&&root.truncated===false&&Array.isArray(root.tree))
   const folder=root.tree.find(f=>f.path==='curation')
   if(!folder)return null
   guard(folder.type==='tree'&&folder.mode==='040000')
   const sub=await this.#call('/git/trees/'+sha(folder.sha))
   guard(sub?.sha===folder.sha&&sub.truncated===false&&Array.isArray(sub.tree))
   // A mesma árvore da seleção diária, mesmo quando ainda não há daily.json.
   if(kind==='daily'&&progress)try{
    const file=sub.tree.find(f=>f.path==='observations.json')
    if(file?.type==='blob'&&file.mode==='100644'&&Number.isSafeInteger(file.size)&&file.size>0){
     contentLimit(file.size)
     const blob=sha(file.sha)
     if(progress.prices?.blob===blob)progress.observations=progress.prices
     else{
      const raw=await this.#call('/git/blobs/'+blob,'GET',undefined,true)
      await verifyBlob({sha:blob,size:file.size},raw)
      progress.observations=priceSource9819(JSON.parse(raw.replace(/^\uFEFF/,'')),blob)
     }
    }
   }catch{progress.retryPrices9819=true} // Uma falha no histórico não invalida os destaques.
   const f=sub.tree.find(f=>f.path===kind+'.json')
   if(!f)return null
   guard(f.type==='blob'&&f.mode==='100644'&&Number.isSafeInteger(f.size)&&f.size>0)
   contentLimit(f.size)
   const text=await this.#call('/git/blobs/'+sha(f.sha),'GET',undefined,true)
   await verifyBlob({sha:f.sha,size:f.size},text)
   const doc=(kind==='daily'?validateCuration900:kind==='links'?validateLinks917:validateRarity904)(parse(text.charCodeAt(0)===0xfeff?text.slice(1):text))
   // Mesmo snapshot. Um erro na contagem opcional nunca invalida a seleção nem dispara nova pesquisa.
   if(progress&&kind!=='links')try{
    const file=sub.tree.find(x=>x.path==='queue-'+kind+'.json')
    if(file?.type==='blob'&&file.mode==='100644'&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=2000000){
     const tag=sha(file.sha)
     if(progress.previous?.blob===tag&&validBreakdown9111(progress.previous,doc,kind)&&(kind!=='rarity'||Object.hasOwn(progress.previous,'monthly936')))progress.next=progress.previous
     else{
      const raw=await this.#call('/git/blobs/'+tag,'GET',undefined,true)
      await verifyBlob({sha:tag,size:file.size},raw)
      progress.next=summarizeQueue9111(parse(raw.charCodeAt(0)===0xfeff?raw.slice(1):raw),doc,kind,tag)
     }
    }
   }catch{}
   return doc
  }
  async read(previous=null){
   const b=await this.#call('/branches/main')
   guard(b?.name==='main')
   const head=sha(b.commit?.sha),tree=sha(b.commit?.commit?.tree?.sha)
   if(previous?.head===head&&previous.tree===tree&&previous.rows?.concepts)return previous
   await this.check() // Impede aceitar um repositório substituído ou redirecionado.
   const files=await this.filesAt(tree),rows=fresh()
   if(!Object.keys(files).length){
    guard(!previous||!Object.keys(previous.files).length,'O diretório sync/ desapareceu. Restaure a última versão válida.')
    return {head,tree,files,rows}
   }
   const old=partition(previous?.rows||{},false)
   const same=p=>files[p]&&previous?.files?.[p]?.sha===files[p].sha
   const blob=async p=>{
    const f=files[p],text=await this.#call('/git/blobs/'+sha(f.sha),'GET',undefined,true)
    await verifyBlob(f,text)
    // O BOM faz parte do objeto Git, mas não do JSON.
    return text.charCodeAt(0)===0xfeff?text.slice(1):text
   }
   const m=same('manifest.json')?manifest(old):parse(await blob('manifest.json'))
   checkManifest(m,files)
   const todo=[]
   for(const t of tables)(m.tables[t]||[]).forEach((count,n)=>{
    if(!count)return
    const path=file(t,n)
    if(same(path)){
     guard(old[path]&&Object.keys(old[path]).length===count)
     Object.assign(rows[t],old[path])
    }else todo.push(async()=>Object.assign(rows[t],decode(parse(await blob(path)),t,n,count)))
   })
   // Limite de duas leituras simultâneas, sem enfileirar novas após erro.
   for(let i=0;i<todo.length;i+=2)await Promise.all(todo.slice(i,i+2).map(fn=>fn()))
   keepIds(previous?.rows,rows)
   if(m.minor!==2)for(const t of ['works','collections'])for(const r of Object.values(rows[t]))
    version(!['semanticIds','semanticMode','semanticParts'].some(k=>has(r,k)))
   const dirtyIndex=!files['index.json']||(same('index.json')?!!previous.dirtyIndex||index(previous.rows)!==index(rows):await blob('index.json')!==index(rows))
   return {head,tree,files,rows,dirtyIndex,migrate:!m.minor}
  }
  async write(remote,rows){
   const base_tree=sha(remote.tree),parent=sha(remote.head),old=partition(remote.rows,false),next=partition(rows,true)
   keepIds(remote.rows,rows)
   const changes=[],sizes={}
   const change=(path,content)=>{
    guard(paths.has(path))
    if(content!==null){sizes[path]=bytes(content);contentLimit(sizes[path])}
    changes.push({path:'sync/'+path,mode:'100644',type:'blob',...(content===null?{sha:null}:{content})})
   }
   for(const path of new Set([...Object.keys(old),...Object.keys(next)])){
    if(!next[path])change(path,null)
    else{
     const text=encode(next[path])
     if(!old[path]||encode(old[path])!==text)change(path,text)
    }
   }
   const m=manifest(next)
   if(remote.migrate||!remote.files['manifest.json']||JSON.stringify(m)!==JSON.stringify(manifest(old)))change('manifest.json',JSON.stringify(m,null,2)+'\n')
   if(!remote.files['index.json']||remote.dirtyIndex||index(remote.rows)!==index(rows))change('index.json',index(rows))
   if(!changes.length)return remote
   await this.check()
   // A branch só muda quando a atualização final da referência é aceita.
   let tree=base_tree,group=[],size=0
   const flush=async()=>{
    const result=await this.#call('/git/trees','POST',{base_tree:tree,tree:group})
    tree=sha(result?.sha);group=[];size=0
   }
   for(const c of changes){
    const len=bytes(JSON.stringify(c))
    if(size+len>4000000&&group.length)await flush()
    group.push(c);size+=len
   }
   if(group.length)await flush()
   const files=await this.filesAt(tree)
   checkManifest(m,files)
   for(const [p,f] of Object.entries(files))guard(has(sizes,p)?f.size===sizes[p]:remote.files[p]?.sha===f.sha)
   for(const p of Object.keys(sizes))guard(has(files,p))
   for(const c of changes)if(c.content!==undefined)await verifyBlob(files[c.path.slice(5)],c.content)
   const author={name:'Phantasmagoria',email:'sync@phantasmagoria.invalid'}
   const commit=await this.#call('/git/commits','POST',{tree,parents:[parent],message:'Phantasmagoria · Sincronizar acervo',author,committer:author})
   const head=sha(commit?.sha);guard(commit.tree?.sha===tree&&commit.parents?.length===1&&commit.parents[0].sha===parent)
   const result=await this.#call('/git/refs/heads/main','PATCH',{sha:head,force:false})
   guard(result?.ref==='refs/heads/main'&&result.object?.sha===head,'Resposta incompleta ao confirmar a revisão. Consulte novamente o GitHub.')
   return {head,tree,files,rows:{...fresh(),...rows}}
  }
 }
})()

// END TRANSPORT800
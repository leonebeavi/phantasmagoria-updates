#!/usr/bin/env node
'use strict'
// Gera apenas os destinos conferidos. A coleta e a avaliação de edição e vendedor precedem este passo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {allowed915,steamOnly}=require('./evidencias-910.cjs')
const {cycle,activeDeal,liveSteam,dailyFingerprint}=require('./curadoria-910.cjs')
const k=x=>x.profile+'/'+x.id
// Protocolo local 2. Resultado por loja, sem enviar consultas ou motivos ao plugin.
const sources={'amazon.com.br':'amazon','mercadolivre.com.br':'ml','shopee.com.br':'shopee','estantevirtual.com.br':'ev'}
const outcomes=new Set(['confirmed','noMatch','unavailable','noReliableOffer','notReleased','insufficientEvidence','blocked'])
const current=(at,now)=>typeof at==='string'&&at.endsWith('Z')&&Date.parse(at)<=Date.parse(now)&&cycle('daily',at)===cycle('daily',now)
function product(u){
 const h=u.hostname,p=u.pathname
 if(h==='store.steampowered.com')return 'steam'
 const d=Object.keys(sources).find(x=>h===x||h.endsWith('.'+x))
 const store=sources[d]
 const pattern={
  amazon:/\/(?:dp|gp\/product|gp\/aw\/d)\/[A-Z0-9]{10}(?:\/|$)/i,
  ml:/\/(?:p\/MLB\d+|up\/MLBU\d+|MLB-?\d+)(?:[-/]|$)/i,
  shopee:/(?:-i\.|\/product\/)\d+[./]\d+\/?$/,
  ev:/^\/(?:livro|pdp|produto)\/[^/]+\/?$/
 }[store]
 assert(pattern?.test(p),'Exige uma página de produto')
 return store
}
function checkCoverage(catalog,profiles,now,{checks=[],previous}){
 const seen=new Set()
 for(const row of checks){
  const id=k(row),t=catalog.get(id)
  assert(t&&t.identity===row.identity&&!seen.has(id)&&current(row.checkedAt,now),'Auditoria duplicada, vencida ou de outra edição')
  seen.add(id)
  const digital=steamOnly(t)
  const required=digital?['steam']:Object.values(sources)
  const stores=row.stores
  assert(stores&&Object.keys(stores).length===required.length&&required.every(s=>Object.hasOwn(stores,s)),'Lojas incompletas para a edição')
  const confirmed=new Set((profiles[t.profile][t.id]||[]).map(url=>product(new URL(url))))
  for(const name of required){
   const r=stores[name]
   assert(r&&outcomes.has(r.outcome)&&typeof r.query==='string'&&r.query.trim()&&typeof r.reason==='string'&&r.reason.trim(),'Pesquisa sem consulta específica ou motivo')
   assert((r.outcome==='confirmed')===confirmed.has(name),'Destino confirmado e comprovantes divergem')
  }
  assert(required.some(s=>stores[s].outcome!=='blocked'),'Só houve bloqueios. Retomar a pesquisa')
 }
 for(const [id,t] of catalog){
  const urls=profiles[t.profile][t.id]||[]
  const retained=urls.some(url=>!previous||previous.profiles[t.profile][t.id]?.includes(url))
  assert(retained||seen.has(id),'Falta pesquisa por loja para destino ausente ou substituído')
 }
}
function build(items,receipts,daily,now,options={}){
 const excluded=new Set(options.excludedGames||[])
 items=items.filter(t=>t.media!=='Jogo'||!excluded.has(createHash('sha256').update(JSON.stringify([t.identity])).digest('hex')))
 const catalog=new Map(items.map(t=>[k(t),t]))
 const profiles={me:{},partner:{}}
 for(const r of receipts){
  const t=catalog.get(k(r))
  assert(t&&t.identity===r.identity&&Object.hasOwn(profiles,r.profile)&&/^[\w-]{1,100}$/.test(r.id)&&!['__proto__','prototype','constructor'].includes(r.id),'Vínculo inválido')
  if(r.status!=='confirmed')continue
  assert(r.exact===true&&r.public===true&&r.success===true&&r.available!==false,'Destino sem confirmação')
  assert(current(r.checkedAt,now),'Verificação fora do ciclo')
  const u=new URL(r.url)
  product(u)
  assert(allowed915(t,r.url)&&u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash,'Loja inválida')
  assert(!/^(?:lista|busca|search)\./.test(u.hostname)&&u.pathname!=='/'&&!/^\/(?:s|search|busca|login)(?:\/|$)/i.test(u.pathname))
  assert(![...u.searchParams.keys()].some(x=>/token|secret|signature|session|credential|^utm_|^(?:ref|q|tag|email|password|key|gclid|fbclid)$/i.test(x)))
  if(u.hostname==='store.steampowered.com'){
   const app=u.pathname.match(/^\/app\/(\d+)(?:\/[^/]*)?\/?$/)?.[1]
   assert(app&&(!t.identifiers.steamAppId||String(t.identifiers.steamAppId)===app))
  }else{
   if(t.media==='Jogo')assert(r.physical===true)
   if(/(^|\.)amazon\.com\.br$/i.test(u.hostname)){
    const asin=u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1]?.toUpperCase()
    assert(asin&&(t.identifiers.asin?asin===t.identifiers.asin.toUpperCase():!t.identifiers.isbn||t.defaults.some(x=>x.includes('/'+asin))))
   }
  }
  const urls=profiles[r.profile][r.id]??=[]
  if(!urls.includes(r.url))urls.push(r.url)
  assert(urls.length<=12)
 }
 // Conserva somente o mesmo link já conferido para o mesmo destaque.
 // Uma checagem nova (inclusive negativa) sempre impede a reutilização.
 const touched=new Set([...receipts,...(options.checks||[])].map(k))
 for(const p of Object.keys(profiles))for(const row of daily.profiles[p].rows){
  const id=p+'/'+row.id, t=catalog.get(id), offer=row.offers[0]
  if(!offer?.validUntil)continue
  assert(t&&activeDeal(row,Date.parse(now),t),'Prazo inválido ou vencido')
  if(current(offer.checkedAt,now)||touched.has(id))continue
  const entry=options.previousQueue?.entries?.[id]
  const original=options.previousDaily?.profiles[p].rows.find(r=>r.id===row.id)
  const fp=dailyFingerprint({...t,defaults:t.defaults.filter(url=>allowed915({media:t.media,identifiers:t.identifiers},url))})
  assert(entry?.fp===fp&&liveSteam(original,entry,Date.parse(now),t)&&
   options.previous?.profiles[p][row.id]?.includes(offer.url),'Falta destino anterior da Steam para a mesma edição')
  assert.deepEqual(row,original,'Oferta Steam alterada sem nova confirmação')
  profiles[p][row.id]=[offer.url]
 }
 checkCoverage(catalog,profiles,now,options)
 for(const p of Object.keys(profiles))for(const row of daily.profiles[p].rows)for(const offer of row.offers){
  assert(profiles[p][row.id]?.includes(offer.url),'Oferta sem verificação do destino')
 }
 return {schema:'phantasmagoria/links/1',generatedAt:now,profiles}
}
module.exports={build}
if(require.main===module)(async()=>{
 const [dir,receipts,daily,out,checks]=process.argv.slice(2)
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),readRepo=f=>read(path.join(dir,f))
 const now=new Date().toISOString()
 const items=await require('./fila-910.cjs').buildQueue(readRepo,{daily:false,now,rarity:readRepo('curation/rarity.json')})
 const previous=fs.existsSync(path.join(dir,'curation/links.json'))?readRepo('curation/links.json'):{profiles:{me:{},partner:{}}}
 const excludedGames=readRepo('curation/queue-rarity.json').excludedGames
 const links=build(items,read(receipts),read(daily),now,{previous,excludedGames,checks:checks?read(checks):[],
  previousQueue:readRepo('curation/queue-daily.json'),previousDaily:readRepo('curation/daily.json')})
 fs.writeFileSync(out,JSON.stringify(links)+'\n',{flag:'wx'})
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})

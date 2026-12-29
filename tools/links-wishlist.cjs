#!/usr/bin/env node
'use strict'
// Gera apenas os destinos conferidos. A coleta e a avaliação de edição e vendedor precedem este passo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {allowed915}=require('./evidencias-910.cjs')
const {cycle}=require('./curadoria-910.cjs')
const k=x=>x.profile+'/'+x.id
function build(items,receipts,daily,now){
 const catalog=new Map(items.map(t=>[k(t),t]))
 const profiles={me:{},partner:{}}
 for(const r of receipts){
  const t=catalog.get(k(r))
  assert(t&&t.identity===r.identity&&Object.hasOwn(profiles,r.profile)&&/^[\w-]{1,100}$/.test(r.id)&&!['__proto__','prototype','constructor'].includes(r.id),'Vínculo inválido')
  if(r.status!=='confirmed')continue
  assert(r.exact===true&&r.public===true&&r.success===true&&r.available!==false,'Destino sem confirmação')
  assert(Date.parse(r.checkedAt)<=Date.parse(now)&&cycle('daily',r.checkedAt)===cycle('daily',now),'Verificação fora do ciclo')
  const u=new URL(r.url)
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
 for(const p of Object.keys(profiles))for(const row of daily.profiles[p].rows)for(const offer of row.offers){
  assert(profiles[p][row.id]?.includes(offer.url),'Oferta sem verificação do destino')
 }
 return {schema:'phantasmagoria/links/1',generatedAt:now,profiles}
}
module.exports={build}
if(require.main===module)(async()=>{
 const [dir,receipts,daily,out]=process.argv.slice(2)
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),readRepo=f=>read(path.join(dir,f))
 const now=new Date().toISOString()
 const items=await require('./fila-910.cjs').buildQueue(readRepo,{daily:false,now,rarity:readRepo('curation/rarity.json')})
 const links=build(items,read(receipts),read(daily),now)
 fs.writeFileSync(out,JSON.stringify(links)+'\n',{flag:'wx'})
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})

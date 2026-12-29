// Phantasmagoria 9.1.1 · leitor de fila para Node.js, sem dependências externas.
// read(path) deve ler JSON da mesma árvore Git verificada, fixada pelo chamador.
// O retorno contém metadados de trabalho. Nunca publique o retorno integral.
'use strict'
const {createHash}=require('node:crypto')

const shards={works:8,authors:4,collections:2,editions:2,me:4,partner:2,history_me:4,history_partner:2,preferences:1,affinity_me:4,affinity_partner:2,concepts:4}
const profiles=['me','partner']
const select={
  works:'owner title original subtitle format language volume publisher platform platforms asin isbn issn productCode steamAppId shopLinks639 collection release releaseStatus credits edition editionLanguage translation700 imdb22 mal174 audioId22 wdId22 expansion',
  collections:'owner title collectionMode',
  editions:'edition700 work700',
  preferences:'v',
  person:'wishlist owned favorite',
  prediction:'profile interest rank'
}
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const stable=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&id!=='prototype'&&!Object.hasOwn(Object.prototype,id)
function check(ok,where) {
  if(!ok)throw Error('Fila interrompida por inconsistência em '+where)
}
function slot(id,table) {
  let h=2166136261
  for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)
  return (h>>>0)%shards[table]
}
function manifest(m) {
  const path='sync/manifest.json'
  check(object(m)&&m.schema==='phantasmagoria/sync/1'&&(!('minor'in m)||[0,1,2].includes(m.minor))&&object(m.tables),path)
  const names=Object.keys(shards).filter(t=>m.minor===2||t!=='concepts')
  check(Object.keys(m.tables).length===names.length,path)
  for(const t of names) {
    const a=m.tables[t]
    check(Array.isArray(a)&&a.length===shards[t]&&a.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100000),path+' ('+t+')')
  }
  return m.tables
}
async function table(read,counts,name,ids) {
  const result=new Map(),wanted=ids&&new Set(Array.from(ids,id=>slot(id,name)))
  const fields=new Set((select[name]||select[profiles.includes(name)?'person':'prediction']).split(' '))
  for(const [n,count] of counts[name].entries()) {
    if(!count||wanted&&!wanted.has(n))continue
    const path='sync/'+name+'/'+n+'.json'
    const b=await read(path)
    check(object(b),path)
    const {columns,rows,nulls={}}=b
    check(Array.isArray(columns)&&columns[0]==='$id'&&columns.length<=512&&columns.every(k=>typeof k==='string')&&new Set(columns).size===columns.length,path)
    check(Array.isArray(rows)&&rows.length===count&&object(nulls),path)
    const positions=columns.flatMap((key,i)=>fields.has(key)?[[key,i]]:[])
    const seen=new Set(),deletion=columns.indexOf('deleted')
    for(const row of rows) {
      check(Array.isArray(row)&&row.length===columns.length,path)
      const id=row[0],explicit=Object.hasOwn(nulls,id)?nulls[id]:[]
      check(stable(id)&&slot(id,name)===n&&!seen.has(id),path)
      seen.add(id)
      check(Array.isArray(explicit)&&explicit.every(k=>columns.indexOf(k)>0&&row[columns.indexOf(k)]===null),path)
      if(deletion>=0&&row[deletion]!==null) {
        check(row[deletion]===true&&row.every((v,j)=>!j||j===deletion||v===null)&&!explicit.length,path)
        continue
      }
      if(ids&&!ids.has(id))continue
      const out={}
      for(const [key,i] of positions)if(row[i]!==null||explicit.includes(key))out[key]=row[i]
      result.set(id,out)
    }
    check(Object.keys(nulls).every(id=>seen.has(id)),path)
  }
  return result
}
function amazonCode(w) {
  if(typeof w.asin==='string'&&/^[A-Z0-9]{10}$/i.test(w.asin))return w.asin.toUpperCase()
  const isbn=String(w.isbn||'').replace(/[.\s-]/g,'').toUpperCase()
  // Mesmo mapeamento comercial de automatic639 do painel para o ISBN não conversível.
  if(isbn==='9798888770429')return 'B0C1YHD6QL'
  if(/^\d{9}[\dX]$/.test(isbn))return [...isbn].reduce((s,c,i)=>s+(c==='X'?10:+c)*(10-i),0)%11?'':isbn
  if(!/^978\d{10}$/.test(isbn)||[...isbn].reduce((s,c,i)=>s+c*(i%2?3:1),0)%10)return ''
  const base=isbn.slice(3,12),d=(11-[...base].reduce((s,c,i)=>s+c*(10-i),0)%11)%11
  return base+(d===10?'X':d)
}
function specific(raw) {
  if(typeof raw!=='string'||/\s/.test(raw))return
  let u
  try{u=new URL(raw)}catch{return}
  if(u.protocol!=='https:'||u.port||u.username||u.password||!u.hostname.includes('.')||u.pathname==='/'||
    /(?:^|\/)(?:search|s|s\.html|busca|buscar|pesquisa|sch|resultados)(?:\/|$)/i.test(u.pathname))return
  u.hash=''
  for(const k of [...u.searchParams.keys()]) {
    if(/token|password|secret|signature|session|credential|^sig$|^auth$|api[_-]?key/i.test(k))return
    if(/^utm_|^(fbclid|gclid|msclkid)$/i.test(k))u.searchParams.delete(k)
  }
  const a=/^(?:(?:www|m|smile)\.)?amazon\.com\.br$/i.test(u.hostname)&&u.pathname.match(/^\/(?:[^/]+\/)?(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})(?:\/|$)/i)
  return a?'https://www.amazon.com.br/dp/'+a[1].toUpperCase():u.href
}
function defaults(w) {
  const manual=(w.shopLinks639||[]).map(specific).filter(Boolean)
  const amazon=manual.find(x=>x.startsWith('https://www.amazon.com.br/dp/'))
  const code=amazonCode(w),automatic=code&&'https://www.amazon.com.br/dp/'+code
  let primary=amazon||automatic
  if(w.format==='Jogo') {
    const direct=manual.find(x=>/^https:\/\/store\.steampowered\.com\/app\/[1-9]\d*(?:\/|$)/.test(x))
    const app=/^[1-9]\d{0,9}$/.test(w.steamAppId)&&+w.steamAppId<=4294967295
    primary=direct||amazon||manual[0]||(app?'https://store.steampowered.com/app/'+w.steamAppId+'/':automatic)
  }
  return [...new Set([primary,...manual].filter(Boolean))]
}
function collectionInfo(profile,person,works,collections) {
  const out=new Map()
  for(const [id,x] of person) {
    const w=works.get(id)
    if(!w?.collection||w.owner!==profile)continue
    const c=collections.get(w.collection)
    if(!c||c.owner!==profile)continue
    if(!out.has(w.collection))out.set(w.collection,{owned:false,volumes:new Map(),wanted:new Set(),title:c.title})
    const info=out.get(w.collection)
    if(x.owned)info.owned=true
    const serial=c.collectionMode==='serial'||(!c.collectionMode&&['Livro','Mangá','Quadrinho','Graphic novel'].includes(w.format))
    if(!serial||['Figures','LEGO'].includes(w.format)||!/^\d+$/.test(w.volume))continue
    const v=Number(w.volume)
    if(!Number.isSafeInteger(v)||v<1)continue
    if(x.wishlist&&!x.owned)info.wanted.add(v)
    info.volumes.set(v,!!x.owned||info.volumes.get(v)||false)
  }
  for(const info of out.values()) {
    const volumes=[...info.wanted].sort((a,b)=>a-b)
    info.next=volumes.find(v=>!info.volumes.get(v))
    info.maxOwned=Math.max(0,...Array.from(info.volumes).filter(([,owned])=>owned).map(([v])=>v))
  }
  return out
}
// Reordena apenas as posições da mesma série, sem comparar títulos nem cruzar perfis.
// A exceção exige retirada explícita ou restrição corroborada por três grupos distintos.
function exceptional(row) {
  if(!row)return false
  if(['outOfPrint','discontinued'].includes(row.reason))return true
  const groups=new Set()
  for(const url of row.sources||[]) {
    let host
    try{host=new URL(url).hostname.replace(/^www\./,'')}catch{continue}
    const group=['magazineluiza.com.br','estantevirtual.com.br','jbc.com.br','editorajbc.com.br','newpop.com.br','lojanewpop.com.br','lego.com.br','lego.com','amazon.com.br','mercadolivre.com.br','panini.com.br','devir.com.br','darksidebooks.com.br','pipocaenanquim.com.br','comix.com.br','travessa.com.br','livrariadavila.com.br','shopee.com.br'].find(d=>host===d||host.endsWith('.'+d))
    if(group)groups.add(({'estantevirtual.com.br':'magazineluiza.com.br','editorajbc.com.br':'jbc.com.br','lojanewpop.com.br':'newpop.com.br','lego.com.br':'lego.com'})[group]||group)
  }
  return groups.size>=3
}
// O prazo pertence à edição, nunca à geração do lote ou ao início do mês.
function currentRare(row,now){
  const checked=row?.checkedAt
  if(typeof checked!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(checked))return false
  const at=Date.parse(checked),age=(typeof now==='string'?Date.parse(now):now)-at
  return age>=0&&age<45*86400000&&new Date(at).toISOString()===checked.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')
}
function orderSeries(rows,get=x=>x){
  const groups=new Map()
  rows.forEach((row,i)=>{
    const x=get(row)
    if(!x?.seriesKey)return
    const key=x.profile+'/'+x.seriesKey
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(i)
  })
  for(const indices of groups.values()){
    const ordered=indices.map(i=>rows[i]).sort((a,b)=>{
      const x=get(a),y=get(b)
      return y.seriesPriority-x.seriesPriority||Number(x.identifiers.volume)-Number(y.identifiers.volume)
    })
    indices.forEach((idx,i)=>{rows[idx]=ordered[i]})
  }
  return rows
}
function isUnreleased(w,nowMs) {
  if(w?.releaseStatus==='announced')return true
  if(typeof w?.release!=='string'||!w.release.trim())return false
  const s=w.release.trim()
  let target=NaN
  if(/^\d{4}-\d{2}-\d{2}$/.test(s))target=Date.parse(s+'T00:00:00-03:00')
  else if(/^\d{4}-\d{2}$/.test(s))target=Date.parse(s+'-01T00:00:00-03:00')
  else if(/^\d{4}$/.test(s))target=Date.parse(s+'-01-01T00:00:00-03:00')
  return Number.isFinite(target)&&target>nowMs
}
async function buildQueue(read,options={}) {
  const counts=manifest(await read('sync/manifest.json'))
  const now=new Date(options.now??Date.now()).getTime()
  check(Number.isFinite(now),'data da fila')
  const [me,partner,prefs]=await Promise.all(['me','partner','preferences'].map(n=>table(read,counts,n)))
  check(prefs.size===3&&[...profiles,'common'].every(k=>prefs.get(k)?.v===1),'sync/preferences')
  const people={me,partner},ids=new Set(),eligible={me:new Set(),partner:new Set()}
  for(const p of profiles)for(const [id,x] of people[p]) {
    check(['wishlist','owned','favorite'].every(k=>x[k]==null||typeof x[k]==='boolean'),'sync/'+p)
    if(x.owned)ids.add(id)
    if(x.wishlist===true&&x.owned!==true){ids.add(id);eligible[p].add(id)}
  }
  const all=new Set([...eligible.me,...eligible.partner])
  const [works,editions,a,b]=await Promise.all([table(read,counts,'works',ids),table(read,counts,'editions',all),
    table(read,counts,'affinity_me',eligible.me),table(read,counts,'affinity_partner',eligible.partner)])
  const collections=await table(read,counts,'collections',new Set([...works.values()].map(x=>x.collection).filter(Boolean)))
  const queue=[]
  for(const profile of profiles) {
    const person=people[profile],scores=profile==='me'?a:b
    const groups=collectionInfo(profile,person,works,collections)
    const rare=new Map((options.rarity?.profiles?.[profile]?.rows||[]).filter(x=>currentRare(x,now)).map(x=>[x.id,x]))
    for(const id of eligible[profile]) {
      const w=works.get(id),x=person.get(id),e=editions.get(id)
      check(w?.owner===profile&&typeof w.title==='string'&&w.title.trim()&&typeof w.format==='string'&&w.format.trim(),'sync/works (vínculo do perfil)')
      // Regra global de compra do motor 9.1.1. Não muda a lista de desejos.
      if (['Filme','Série','Anime'].includes(w.format)) continue
      // Obras ainda não lançadas não entram na auditoria de raridade.
      if (options.excludeUnreleased && isUnreleased(w, now)) continue
      const group=groups.get(w.collection)
      check(!w.collection||group,'sync/collections (vínculo do perfil)')
      check(!e||stable(e.edition700)&&stable(e.work700),'sync/editions')
      const prediction=scores.get(id)
      check(!prediction||prediction.profile===profile,'sync/affinity_'+profile)
      const identifiers={}
      for(const k of ['isbn','issn','asin','steamAppId','productCode','platform','volume','publisher','language','edition','editionLanguage','imdb22','mal174','audioId22','wdId22']) {
        if(w[k]!=null&&String(w[k]).trim())identifiers[k]=String(w[k]).trim()
      }
      if(e)identifiers.editionId=e.edition700
      if(w.platforms?.length)identifiers.platforms=[...w.platforms].sort().join(', ')
      const credits=(w.credits||[]).map(c=>c.id).filter(stable).sort()
      const key=[profile,id,w.format,w.title,identifiers,e?.work700,credits,w.collection,w.release?.slice(0,4),w.subtitle,w.translation700,w.expansion]
      const identity=createHash('sha256').update(JSON.stringify(key)).digest('hex')
      // rank já incorpora o interesse recente. Nunca estimar afinidade ausente.
      const rank=prediction?.rank
      const serial=group?.wanted.has(Number(w.volume))&&/^\d+$/.test(w.volume)
      const next=serial&&Number(w.volume)===group.next
      if(options.daily&&serial&&!rare.has(id)&&(group.volumes.get(Number(w.volume))||Number(w.volume)>group.maxOwned+1))continue
      const seriesPriority=serial?(exceptional(rare.get(id))?3:next?2:group.volumes.get(Number(w.volume))?0:1):0
      const priority=(rare.has(id)&&(!serial||seriesPriority>=2)?1000:0)+(x.favorite?200:0)+(next?150:0)+(group?.owned?40:0)+
        (Number.isFinite(rank)&&!['LEGO','Figures'].includes(w.format)?Math.round(100*rank):0)
      queue.push({profile,id,identity,priority,...(serial?{seriesKey:w.collection,seriesPriority}:{}),media:w.format,title:w.title,identifiers,defaults:options.daily?defaults(w).filter(url=>require('./evidencias-910.cjs').allowed915({media:w.format,identifiers},url)):defaults(w),
        ...(w.subtitle?{subtitle:w.subtitle}:{}),...(w.original?{original:w.original}:{}),
        ...(group?{collection:group.title}:{}),...(w.release?{release:w.release}:{}),...(w.releaseStatus?{releaseStatus:w.releaseStatus}:{})})
    }
  }
  return orderSeries(queue.sort((x,y)=>y.priority-x.priority||x.profile.localeCompare(y.profile)||x.id.localeCompare(y.id)))
}
module.exports={buildQueue,orderSeries,currentRare,isUnreleased}

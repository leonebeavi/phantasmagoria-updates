const inflight552=new Map(),next552=new Map()
const intervals552=new Map([['www.wikidata.org',1000],['openlibrary.org',1050],['itunes.apple.com',3050],['api.tvmaze.com',550],['api.jikan.moe',550],['graphql.anilist.co',2100],['query.wikidata.org',1000],['www.googleapis.com',1000]])
async function request552(req,ms=15000,active993=null){
 const host=new URL(req.url).hostname
 // Nunca serializar cabeçalhos privados no índice de consultas em voo.
 const key=active993?Symbol('individual'):JSON.stringify([req.method||'GET',req.url,req.body,req.headers,ms])
 if(inflight552.has(key))return inflight552.get(key)
 const run=async()=>{
  const paused=()=>coverPause.get(host)>Date.now()
  if(paused())throw Object.assign(Error('Fonte em pausa · 429'),{retryAt558:coverPause.get(host)})
  const step=intervals552.get(host)
  if(step){
   const now=Date.now(),start=Math.max(now,next552.get(host)||0)
   if(start-now>ms/2)throw Error('Limite de consulta · tente novamente')
   next552.set(host,start+step)
   if(start>now)await new Promise(ok=>setTimeout(ok,start-now))
   if(paused())throw Object.assign(Error('Fonte em pausa · 429'),{retryAt558:coverPause.get(host)})
   ms-=start-now
  }
  let timer
  try{
   if(active993&&!active993())throw Error('Consulta interrompida.')
 const res=await Promise.race([requestUrl(req),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('A busca demorou a responder. Tente novamente.')),ms)})])
   if(res.status===429||res.status===503){
    const value=res.headers?.['retry-after']??res.headers?.['Retry-After']
    const now=Date.now(),until=/^\d+$/.test(value)?now+Number(value)*1000:Date.parse(value)
    if(res.status===429||Number.isFinite(until))coverPause.set(host,Math.max(coverPause.get(host)||0,Number.isFinite(until)?Math.max(until,now+1000):now+60000))
   }
   if(res.status<200||res.status>=300)throw Object.assign(Error('Serviço indisponível · '+res.status),{status560:res.status,retryAt558:coverPause.get(host)})
   return res
  }finally{clearTimeout(timer)}
 }
 const job=run()
 inflight552.set(key,job)
 try{return await job}finally{inflight552.delete(key)}
}
function json552(res){
 return typeof res.text==='string'&&res.text.trim()?JSON.parse(res.text):JSON.parse(JSON.stringify(res.json))
}
// Somente consultas públicas do catálogo. O transporte compartilhado continua
// responsável por requisições simultâneas, intervalos e pausas por serviço.
const publicJSON983=new Map()
let publicBytes983=0
function publicLookup983(u){
 if(u.hash||u.href.length>2048||coverPause.get(u.hostname)>Date.now())return false
 const p=u.pathname,q=u.searchParams
 const only=names=>{
  const allowed=names.split(' ')
  for(const [key,value] of q)if(!allowed.includes(key)||q.getAll(key).length!==1||/@|https?:\/\/|(?:token|password|secret|api[-_]?key|authorization)\s*[:=]|\bbearer\s/i.test(value))return false
  return true
 }
 switch(u.hostname){
 case 'brasilapi.com.br':return !u.search&&/^\/api\/isbn\/v1\/(?:\d{9}[\dX]|\d{13})$/i.test(p)
 case 'openlibrary.org':
  if(/^\/isbn\/(?:\d{9}[\dX]|\d{13})\.json$/i.test(p))return !u.search
  return /^\/search(?:\/authors)?\.json$/.test(p)&&q.has('q')&&only('q lang fields limit')
 case 'api.tvmaze.com':
  if(/^\/shows\/\d+\/(?:crew|seasons|episodes)$/.test(p))return !u.search
  return /^\/search\/(?:shows|people)$/.test(p)&&q.has('q')&&only('q')
 case 'www.wikidata.org':
  return p==='/w/api.php'&&['wbsearchentities','wbgetentities'].includes(q.get('action'))&&only('action format origin search language languages props ids uselang limit')
 case 'pt.wikipedia.org':case 'en.wikipedia.org':
  if(p==='/w/rest.php/v1/search/page')return q.has('q')&&only('q limit')
  return p==='/w/api.php'&&q.get('action')==='query'&&only('action format formatversion origin generator gsrnamespace gsrlimit gsrsearch prop exintro explaintext titles exlimit exchars lllang redirects')
 default:return false
 }
}
function freshUntil983(headers,now){
 const h=Object.fromEntries(Object.entries(headers||{}).map(([k,v])=>[k.toLowerCase(),String(v).trim()]))
 const cc=h['cache-control']||''
 if('set-cookie' in h||/\b(?:private|no-store|no-cache)\b/i.test(cc+' '+h.pragma)||/\*|authorization|cookie/i.test(h.vary))return 0
 const date=h.date?Date.parse(h.date):now,age=Number(h.age||0)*1000
 if(!Number.isFinite(date)||!Number.isFinite(age)||age<0)return 0
 let ttl=300000
 if(/\bmax-age\b/i.test(cc)){
  const max=cc.match(/(?:^|,)\s*max-age\s*=\s*"?(\d+)"?\s*(?:,|$)/i)
  if(!max||(cc.match(/\bmax-age\b/ig)||[]).length!==1)return 0
  ttl=Number(max[1])*1000
 }else if(h.expires)ttl=Date.parse(h.expires)-date
 return now+Math.min(300000,ttl-Math.max(age,now-date))
}
function rememberPublic983(key,res,value){
 if(res.status!==200||!value||typeof value!=='object'||value.error||value.errors||value.warnings||value.success===false||value.missing!==undefined)return
 const now=Date.now(),until=freshUntil983(res.headers,now)
 if(!(until>now)||res.text?.length>131072)return
 const payload=Array.isArray(value)?value:value.docs??value.search??value.entities??value.query?.pages??value.pages
 if(payload){
  if(!Object.values(payload).some(item=>item&&typeof item==='object'&&item.missing===undefined&&!item.error&&Object.keys(item).length))return
 }else if(!value.title&&!value.isbn&&!value.name)return
 const json=JSON.stringify(value)
 if(json.length>131072||/"(?:password|(?:refresh[-_]?|access[-_]?)?token|api[-_]?key|authorization|cookie|(?:client[-_]?)?secret|email|session|credentials)"\s*:/i.test(json))return
 const size=new TextEncoder().encode(key+json).length
 if(size>131072)return
 for(const [id,item] of publicJSON983)if(id===key||item.until<=now){
  publicBytes983-=item.size;publicJSON983.delete(id)
 }
 while(publicJSON983.size>=64||publicBytes983+size>2097152){
  const id=publicJSON983.keys().next().value
  publicBytes983-=publicJSON983.get(id).size;publicJSON983.delete(id)
 }
 publicJSON983.set(key,{json,size,until});publicBytes983+=size
}
async function fetchCoverURL(raw,asJSON=false){
 const u=new URL(raw)
 if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)||/\.(local|internal|localhost)$/.test(u.hostname))throw Error('Informe um endereço HTTPS público.')
 if(asJSON===true&&u.origin==='https://www.googleapis.com'&&u.pathname==='/books/v1/volumes'){
  const q=u.searchParams.get('q')||'',app=getCatalogApp993()
  if(!app||!/^isbn:\d{13}$/.test(q)||!isbnBR(q.slice(5)))return {items:[]}
  return googleBooks993(app,q)
 }
 const reuse=asJSON===true&&publicLookup983(u)
 const hit=reuse&&publicJSON983.get(u.href)
 if(hit&&hit.until>Date.now())return JSON.parse(hit.json)
 const res=await request552({url:u.href,throw:false,...(u.hostname==='www.wikidata.org'?{headers:{'Api-User-Agent':'Phantasmagoria/'+VERSION140+' (https://github.com/leonebeavi/phantasmagoria-updates)'}}:{})},asJSON?15000:11000)
 if(asJSON==="html")return res.text
 if(asJSON){
  const value=json552(res)
  if(reuse)rememberPublic983(u.href,res,value)
  return value
 }
 const data=res.arrayBuffer
 if(!data||data.byteLength>20971520)throw Error('Imagem ausente ou acima de 20 MB.')
 const sig=String.fromCharCode(...new Uint8Array(data,0,Math.min(data.byteLength,16)))
 const kind=sig.startsWith('ÿØÿ')?'jpeg':sig.slice(1,4)==='PNG'?'png':sig.startsWith('GIF8')?'gif':sig.slice(8,12)==='WEBP'?'webp':sig.slice(4,12)==='ftypavif'?'avif':''
 if(!kind)throw Error('Use o endereço direto de uma imagem, sem a página da loja.')
 return new Blob([data],{type:'image/'+kind})
}
const coverPause=new Map()
// Original credits keyed by MyAnimeList ID. Alternative titles are for discovery only.
const credits34=[[202, 2003, false, "Keiko Nobumoto", ["Wolf’s Rain", "Wolf's Rain"]], [156, 2001, false, "CLAMP", ["X", "X (TV)"]], [440, 1997, false, "Be-Papas", ["Revolutionary Girl Utena", "Shoujo Kakumei Utena"]], [41006, 2020, false, "Ryukishi07", ["Higurashi no Naku Koro ni Gou", "Higurashi: When They Cry - GOU"]], [52967, 2025, true, "Riyoko Ikeda", ["A Rosa de Versalhes", "The Rose of Versailles", "Versailles no Bara Movie"]], [205, 2004, false, "Shinichiro Watanabe", ["Samurai Champloo"]], [54250, 2026, true, "Akihito Tsukushi", ["Made in Abyss Awakening Mystery", "Made in Abyss: Mezameru Shinpi"]], [50594, 2022, true, "Makoto Shinkai", ["Suzume", "Suzume no Tojimari"]], [13601, 2012, false, "Gen Urobuchi", ["Psycho-Pass", "PSYCHO-PASS"]], [57555, 2025, true, "Tatsuki Fujimoto", ["Chainsaw Man O Filme — Arco da Reze", "Chainsaw Man – The Movie: Reze Arc", "Chainsaw Man: Reze-hen"]], [621, 1998, false, "Ayana Itsuki", ["Nightwalker The Midnight Detective", "Nightwalker: The Midnight Detective", "Night Walker: Mayonaka no Tantei"]], [28223, 2015, false, "Yuzuru Tachikawa", ["Death Parade"]], [43299, 2021, false, "Shinji Nojima", ["Wonder Egg Priority", "WONDER EGG PRIORITY"]], [48488, 2021, false, "Ryukishi07", ["Higurashi no Naku Koro ni Sotsu", "Higurashi: When They Cry - SOTSU"]], [12355, 2012, true, "Mamoru Hosoda", ["Crianças Lobo", "Wolf Children", "Ookami Kodomo no Ame to Yuki"]], [28851, 2016, true, "Yoshitoki Oima", ["A Voz do Silêncio", "A Silent Voice", "Koe no Katachi"]], [58913, 2025, false, "Mokumokuren", ["O Verão em que Hikaru Morreu", "The Summer Hikaru Died", "Hikaru ga Shinda Natsu"]], [15037, 2013, false, "Makoto Kedouin", ["Corpse Party Tortured Souls", "Corpse Party", "Corpse Party: Tortured Souls - Bougyakusareta Tamashii no Jukyou"]], [32281, 2016, true, "Makoto Shinkai", ["Your Name", "Your Name.", "Kimi no Na wa."]], [326, 1999, false, "Matsuri Akino", ["Pet Shop of Horrors", "Petshop of Horrors"]], [11061, 2011, false, "Yoshihiro Togashi", ["Hunter × Hunter", "Hunter x Hunter (2011)", "HUNTER×HUNTER (2011)"]], [52991, 2023, false, "Kanehito Yamada", ["Frieren e a Jornada para o Além", "Frieren: Beyond Journey’s End", "Sousou no Frieren"]], [53393, 2023, false, "Masakazu Ishiguro", ["Heavenly Delusion", "Tengoku Daimakyo", "Tengoku Daimakyou"]], [543, 2000, true, "Hideyuki Kikuchi", ["Vampire Hunter D Bloodlust", "Vampire Hunter D: Bloodlust", "Vampire Hunter D (2000)"]], [437, 1998, true, "Yoshikazu Takeuchi", ["Perfect Blue", "PERFECT BLUE"]], [136, 1999, false, "Yoshihiro Togashi", ["Hunter x Hunter", "HUNTER×HUNTER"]], [155, 1996, true, "CLAMP", ["X"]], [338, 1979, false, "Riyoko Ikeda", ["A Rosa de Versalhes", "Lady Oscar: The Rose of Versailles", "Versailles no Bara"]]]
function animeTerm34(s){
 return String(s||'').normalize('NFKC').replace(/×/g,' x ').replace(/[’‘]/g,"'").replace(/\s*\((?:19\d\d|20\d\d|TV)\)\s*$/i,'').replace(/\s+/g,' ').trim()
}
const animeKey34=s=>words1710(animeTerm34(s)).replace(/ /g,'')
function known34(title){return credits34.filter(r=>r[4].some(n=>animeKey34(n)===animeKey34(title)))}
// A mesma obra pode aparecer traduzida, com campos complementares em catálogos diferentes.
const avFormat22=f=>['Filme','Curta','Documentário','Anime','Série','Minissérie','Jogo'].includes(f)
const avNames22=h=>[h.title,h.original,...[h.names33,h.aliases].flatMap(a=>Array.isArray(a)?a:[])].filter(t=>typeof t==='string'&&t.trim())
const avName22=(t,game)=>game?gameKey202(t):words1710(animeTerm34(t))
const avYear22=h=>launch(h.release).match(/^(?:18|19|20)\d{2}\b/)?.[0]||String(h.title||'').match(/\(((?:18|19|20)\d{2})\)\s*$/)?.[1]||''
function avIds22(h){
 return [steamId202(h.steamAppId),/^tt[0-9]+$/.test(h.imdb22)?h.imdb22:'',+h.tv174||0,+h.mal174||0,h.wdId22||'']
}
function avTitle22(a,b){
 const game=a.format==='Jogo',names=new Set(avNames22(a).map(n=>avName22(n,game)).filter(Boolean))
 return avNames22(b).some(n=>names.has(avName22(n,game)))
}
function avRelation22(a,b){
 const other=avIds22(b),y=avYear22(a),z=avYear22(b)
 if(y&&z&&y!==z)return -1
 let id=false
 for(const [i,k] of avIds22(a).entries())if(k&&other[i]){
  if(k!==other[i])return -1
  id=true
 }
 if(id)return 2
 if(!avTitle22(a,b))return -1
 return y&&z?1:0
}
function avCredits22(a,b,existing=false){
 const norm=x=>authorsOf(x).map(n=>words1710(n).split(' ').sort().join(' ')).filter(Boolean)
 const A=norm(a),B=norm(b)
 return A.every(n=>B.includes(n))||!existing&&B.every(n=>A.includes(n))
}
function avSame22(a,b){
 if(a.format!==b.format||avRelation22(a,b)<1)return false
 if(a.short22!=null&&b.short22!=null&&a.short22!==b.short22)return false
 if(a.anime174&&b.anime174===false||b.anime174&&a.anime174===false)return false
 // Para uma adaptação de anime, o crédito da obra original prevalece sobre o da direção.
 return !!(a.original31!==b.original31&&(a.anime174||b.anime174))||avCredits22(a.author,b.author)
}
function sourceLanguage222(value){
 const raw=[value].flat(Infinity).filter(v=>v!=null&&(typeof v!=='string'||v.trim()))
 if(!raw.length)return {}
 const codes=new Set(raw.map(v=>langCode222(typeof v?.key==='string'?v.key.replace(/^\/languages\//,''):v)))
 const language=[...codes][0]
 return codes.size===1&&language&&language!=='other'?{language}:{language:'',languageAmbiguous222:true}
}
function mergeLanguage222(rows){
 if(rows.some(x=>x?.languageAmbiguous222))return {language:'',languageAmbiguous222:true}
 return sourceLanguage222(rows.map(x=>x?.language))
}
function wikiLanguage222(e){
 // P364 se refere ao idioma original. Um valor ausente declarado também pode
 // indicar uma obra sem falas. Nesse caso, não assumir o idioma de outro catálogo.
 const claims=(e.claims?.P364||[]).filter(c=>c.rank!=='deprecated')
 const iso={Q5146:'pt',Q750553:'pt',Q1860:'en',Q1321:'es',Q5287:'ja',Q150:'fr',Q188:'de',Q652:'it',Q9176:'ko',Q7850:'zh',Q9192:'zh',Q727694:'zh',
  Q13955:'ar',Q9610:'bn',Q7918:'bg',Q7026:'ca',Q6654:'hr',Q9035:'da',Q9058:'sk',Q9063:'sl',Q1412:'fi',Q9129:'el',Q9288:'he',Q1568:'hi',Q9067:'hu',
  Q9240:'id',Q9142:'ga',Q294:'is',Q397:'la',Q9237:'ms',Q7411:'nl',Q9043:'no',Q25167:'no',Q25164:'no',Q9168:'fa',Q809:'pl',Q9110:'ro',Q7737:'ru',
  Q9299:'sr',Q9027:'sv',Q9217:'th',Q5885:'ta',Q9056:'cs',Q256:'tr',Q8798:'uk',Q1617:'ur',Q9199:'vi'}
 const values=claims.map(c=>iso[c.mainsnak?.datavalue?.value?.id]||'und')
 const out=sourceLanguage222(values)
 // P364 pode trazer vários idiomas originais. Não usar país, áudio dublado ou legendas.
 if(values.length&&values.every(x=>x!=='und'))out.originalLanguage=[...new Set(values)].join(',')
 return out
}
function avMerge22(out,a,b){
 Object.assign(out,mergeLanguage222([a,b]))
 for(const k of ['imdb22','steamAppId','wdId22','short22','tv174','mal174'])out[k]=a[k]??b[k]
 out.names33=[...new Set([...avNames22(a),...avNames22(b)])]
 if(!a.release&&b.release)out.release=b.release
 const anime=out.anime174||out.format==='Anime'
 const source=[a,b].filter(x=>x.author&&(!anime||x.original31)).sort((x,y)=>authorsOf(y.author).length-authorsOf(x.author).length)[0]
 out.author=source?.author||''
 if(anime)out.original31=!!source
 // Uma capa alternativa só é útil se for diferente da principal.
 out.alt=[a.alt,b.url,b.alt].find(x=>x&&x!==out.url)
}
function audioHits22(m,rows,authors){
 const audio=m.format==='Audiolivro'
 const name=words1710(m.title),authorKey=v=>authorsOf(v).map(words1710).sort().join(';')
 const mine=authorKey(authors),title=t=>words1710(audio?String(t||'').replace(/\s*\((?:unabridged|integral)\)$/i,''):t)
 const exact=rows.filter(h=>h.format===m.format&&title(h.title)===name)
 const credits=exact.filter(h=>{
  const a=authorKey(h.author)
  return a&&a!==name&&!['various artists','vários artistas','varios artistas','unknown','desconhecido'].includes(a)&&(!mine||mine===a)
 })
 if(!name||!credits.length)return []
 if(!audio){
  // Um homônimo sem autoria não basta. Confirmar o mesmo crédito em outro catálogo.
  const candidates=credits.filter(h=>{
   if(mine)return true
   const a=authorKey(h.author)
   return a.length>=6&&a.includes(' ')&&exact.some(other=>other.source!==h.source&&
    (authorKey(other.author)===a||(' '+words1710(other.podcastNote22)+' ').includes(' '+a+' ')))
  })
  if(candidates.length===1)return candidates
  return []
 }
 const date=launch(m.release)
 if(date&&!validLaunch(date))return []
 const editions=credits.filter(h=>!date||h.release===date||h.release?.startsWith(date+'-'))
 const sameCredit=items=>new Set(items.map(h=>authorKey(h.author))).size===1
 if(date&&editions.length===1)return editions
 if(!editions.length)return []
 const shared=editions
 if(!sameCredit(shared))return []
 // Edições distintas podem confirmar a autoria, nunca a capa de outra gravação.
 if(!date&&new Set(shared.map(h=>h.source)).size<2&&new Set(shared.map(h=>h.audioId22).filter(Boolean)).size<2)return []
 if(mine)throw Error('Confira a gravação em Completar para selecionar a capa.')
 return [{title:m.title,format:m.format,author:shared[0].author}]
}
function avSafe22(m,h,authors=authorsOf(m.creator)){
 if(m.format!==h.format||!avTitle22(m,h))return false
 if(m.format==='Jogo'&&steamId202(m.steamAppId)&&!steamId202(h.steamAppId))return false
 const y=avYear22(m),tag=String(m.title||'').match(/\(((?:18|19|20)\d{2})\)\s*$/)?.[1]
 if(y&&tag&&tag!==y)return false
 const rel=avRelation22(m,h)
 if(rel<0||m.anime174===false&&h.anime174===true)return false
 if(animeScreen203(m)&&!h.anime174&&!h.original31)return false
 if(authors.length&&h.author&&!avCredits22(authors,h.author,true))return false
 if(rel>0)return true
 return !!(authors.length&&h.author||h.original31&&avYear22(h)&&animeKey34(m.title).length>3)
}
async function avLookup22(key,t,seed){
 const app=steamId202(seed.steamAppId)
 if(key==='game'&&app&&seed.format==='Jogo'){
  return [{fromId22:true,meta:{title:t,steamAppId:app},url:'https://cdn.cloudflare.steamstatic.com/steam/apps/'+app+'/library_600x900.jpg'}]
 }
 if(key==='ani31'&&Number.isSafeInteger(+seed.mal174)&&+seed.mal174>0){
  const rows=await catalog(key,t,+seed.mal174)
  return rows.filter(x=>x.meta.mal174===+seed.mal174)
 }
 return catalog(key,t)
}
function steamDate22(date){
 const p=String(date||'').replace(/,/g,'').split(/\s+/)
 if(p.length!==3)return ''
 const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
 const n=month.indexOf(p[0])+1||month.indexOf(p[1])+1
 const value=[p[2],String(n).padStart(2,'0'),String(month.includes(p[0])?p[1]:p[0]).padStart(2,'0')].join('-')
 return validLaunch(value)?value:''
}
async function avDetails22(rows,key,term,seed,cache){
 if(!['tv','game','film','imdbFilm'].includes(key))return
 const names=[term,seed.original].filter(Boolean).map(t=>avName22(t,key==='game'))
 const y=avYear22(seed)
 const wanted=rows.filter(x=>{
  const h=x.meta
  if(!h||y&&avYear22(h)&&y!==avYear22(h))return false
  if(key==='tv'&&(h.anime174||seed.format==='Anime'||seed.anime174))return false
  if(key==='imdbFilm'&&seed.format==='Curta'&&!h.short22)return false
  return [h.title,...(x.names||[])].some(n=>names.includes(avName22(n,key==='game')))
 }).slice(0,2)
 const get=url=>{
  if(!cache.has(url))cache.set(url,fetchCoverURL(url,true))
  return cache.get(url)
 }
 const join=names=>[...new Set(names.filter(s=>typeof s==='string'&&s.trim()).map(s=>s.trim()))].join('; ')
 await Promise.allSettled(wanted.map(async x=>{
  const h=x.meta,id=steamId202(h.steamAppId)
  if(key==='game'&&id){
   if(seed.steamAppId&&steamId202(seed.steamAppId)!==id)return
   const data=await get('https://store.steampowered.com/api/appdetails?appids='+id+'&l=english&cc=BR')
   const game=data?.[id]?.data
   if(!game||steamId202(game.steam_appid)!==id)return
   if(game.type!=='game'||!names.includes(gameKey202(game.name))){x.invalid22=true;return}
   x.fromId22=false
   h.author=join(game.developers||[])
   h.release=steamDate22(game.release_date?.date)||month550(game.release_date?.date)||internalDate320(game.release_date?.date)
  }else if(key==='tv'&&Number.isSafeInteger(h.tv174)&&h.tv174>0){
   const crew=await get('https://api.tvmaze.com/shows/'+h.tv174+'/crew')
   h.author=join(crew.filter(c=>c.type==='Creator').map(c=>c.person?.name))
  }else if((key==='film'||key==='imdbFilm')&&/^tt\d+$/.test(h.imdb22)){
   const {meta}=await get('https://v3-cinemeta.strem.io/meta/movie/'+h.imdb22+'.json')
   const year=String(meta?.releaseInfo||meta?.year||'').slice(0,4)
   if(meta?.id!==h.imdb22||meta.type!=='movie'||avYear22(h)&&avYear22(h)!==year)return
   if(!h.release&&year&&validLaunch(year))h.release=year
   Object.assign(h,mergeLanguage222([h,sourceLanguage222(meta.language)]))
   h.author=join([meta.director].flat())
   if(meta.name)x.names=[...new Set([...(x.names||[]),h.title,meta.name])]
  }
 }))
}

async function catalog(key,value,mal34=0){
 const q=encodeURIComponent(value.trim()),api=url=>{
 return fetchCoverURL(url,true)
 }
 if(key==='jwBR')key='tmdbBR' // Compatibilidade com a seleção anterior.
 if(filmProviders1711[key])return films1711(key,value,api)
 if(key.startsWith('wd'))return wd1710(key,value,api)
 if(key==='url')return [{name:'Imagem',url:value}]
 if(['olPeople','jikanPeople','tvPeople'].includes(key)){
 const norm=s=>folded(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(' ').sort().join(' ')
 const same=s=>!!norm(value)&&norm(s)===norm(value)
 if(key==='olPeople'){
 const data=await api('https://openlibrary.org/search/authors.json?q='+q+'&limit=10')
 return (data.docs||[]).filter(a=>/^OL\d+A$/.test(a.key)&&[a.name,...(a.alternate_names||[])].some(same)).slice(0,3).map(a=>({url:'https://covers.openlibrary.org/a/olid/'+a.key+'-L.jpg?default=false',name:a.name,source:'Open Library',credit:'https://openlibrary.org/authors/'+a.key,rank:75}))
 }
 if(key==='tvPeople'){
 const data=await api('https://api.tvmaze.com/search/people?q='+q)
 return data.map(r=>r.person).filter(a=>same(a.name)&&a.image?.original?.startsWith('https://static.tvmaze.com/')).slice(0,3).map(a=>({url:a.image.original,name:a.name,source:'TVmaze',credit:a.url,rank:65}))
 }
 const people=await api('https://api.jikan.moe/v4/people?q='+q+'&limit=10')
 const a=people.data?.find(a=>[a.name,...(a.alternative_names||[]),(a.family_name||'')+(a.given_name||'')].some(same))
 if(!a)return []
 const pics=[a.images]
 if(Number.isInteger(a.mal_id))try{pics.push(...(await api('https://api.jikan.moe/v4/people/'+a.mal_id+'/pictures')).data)}catch{}
 return pics.map(i=>i?.jpg?.image_url).filter(u=>u?.startsWith('https://cdn.myanimelist.net/')&&!u.includes('questionmark')).slice(0,15).map(url=>({url,name:a.name,source:'MyAnimeList · Jikan',credit:a.url,rank:80}))
 }
 if(key==='portraits'){
 const data=await api('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url%7Cmime%7Csize&iiurlwidth=960&gsrsearch='+q)
 return Object.values(data.query?.pages||{}).flatMap(page=>{
 const i=page.imageinfo?.[0]
 if(!i||!['image/jpeg','image/png','image/webp'].includes(i.mime)||!i.url.startsWith('https://upload.wikimedia.org/')||/logo|signature|autograph|book cover|assinatura/i.test(page.title))return []
 return [{name:page.title.replace(/^File:/,'').replace(/\.[^.]+$/,''),url:i.thumburl||i.url,alt:i.url,credit:i.descriptionurl,source:'Wikimedia Commons',rank:(i.height>=i.width?60:30)-page.index}]
 })
 }
 if(key==='isbnBrasil'){
 const code=isbnBR(value)
 if(!code)return []
 const b=await api('https://brasilapi.com.br/api/isbn/v1/'+code)
 if(!b.cover_url||isbnBR(b.isbn)!==code)return []
 return [{source:'BrasilAPI',rank:660,name:[b.title,b.publisher,code].filter(Boolean).join(' · '),url:b.cover_url,meta:brasil220(b,code)}]
 }
 if(key==='books'){
 const code=value.replace(/[\s-]/g,'')
 if(/^(?:\d{9}[0-9X]|\d{13})$/i.test(code))return [{name:'ISBN '+code,url:'https://covers.openlibrary.org/b/isbn/'+code+'-L.jpg?default=false'}]
 const res=await api('https://openlibrary.org/search.json?q='+q+'&lang=pt&fields=title,cover_i,author_name,editions&limit=12')
 return res.docs.flatMap(b=>{
 const ed=b.editions?.docs?.[0],ids=[...new Set([ed?.cover_i,b.cover_i].filter(Boolean))]
 return ids.map(id=>({br:id===ed?.cover_i&&ed.language?.includes("por"),meta:{...(id===ed?.cover_i?sourceLanguage222(ed.language):{}),title:id===ed?.cover_i?ed.title:b.title,author:b.author_name?.join("; ")},name:[id===ed?.cover_i?ed.title:b.title,b.author_name?.[0],id===ed?.cover_i?ed.language?.join(' '):''].filter(Boolean).join(' · '),url:'https://covers.openlibrary.org/b/id/'+id+'-L.jpg?default=false',alt:'https://covers.openlibrary.org/b/id/'+id+'-M.jpg?default=false'}))
 })
 }
 if(key==='boardPT'||key==='boardEN'){
 const rows=await api('https://'+key.slice(-2).toLowerCase()+'.wikipedia.org/w/rest.php/v1/search/page?q='+q+'&limit=8')
 return rows.pages.filter(b=>/board game|jogo de tabuleiro/i.test(b.description)).map(b=>({meta:{title:b.title},name:b.title,url:b.thumbnail?.url?.replace(/^\/\//,'https://').replace('/60px-','/500px-')}))
 }
 if(key==='libri'){
 const r=await api('https://librivox.org/api/feed/audiobooks/?format=json&title='+q)
 return (r.books||[]).map(b=>({br:b.language==='Portuguese',name:b.title,meta:{audioId22:'libri:'+b.id,...sourceLanguage222(b.language),title:b.title,author:(b.authors||[]).map(a=>[a.first_name,a.last_name].filter(Boolean).join(' ')).join('; '),publisher:'LibriVox',release:b.catalog_date?.slice(0,10)},url:b.coverart_jpg}))
 }
 if(key==='game'){
 const res=await api('https://store.steampowered.com/api/storesearch/?term='+q+'&l=portuguese&cc=BR')
 return res.items.filter(b=>b.type==='app'&&steamId202(b.id)&&typeof b.name==='string').map(b=>({meta:{title:b.name,steamAppId:steamId202(b.id)},name:b.name,url:'https://cdn.cloudflare.steamstatic.com/steam/apps/'+b.id+'/library_600x900.jpg',alt:b.tiny_image}))
 }
 const label=(...v)=>v.filter(Boolean).join(' · ')
 if(key==='ani31'){
 const record34=known34(value)[0]
 const term34=animeTerm34(record34?.[4][1]||value)
 const query=(mal34?'query($title:Int){Page(perPage:1){media(idMal:$title,type:ANIME){':'query($title:String){Page(perPage:12){media(search:$title,type:ANIME){')+"title{romaji english native} synonyms startDate{year month day} episodes coverImage{large} source format idMal studios(isMain:true){nodes{name}} relations{edges{relationType node{type format staff(perPage:8){edges{role node{name{full}}}}}}} staff(perPage:15,sort:RELEVANCE){edges{role node{name{full}}}}}}}"
 const response=await request552({url:'https://graphql.anilist.co',method:'POST',contentType:'application/json',body:JSON.stringify({query,variables:{title:mal34||term34}}),throw:false})
 const result552=json552(response)
 if(result552?.errors?.length||!Array.isArray(result552?.data?.Page?.media))throw Error('AniList indisponível')
 return result552.data.Page.media.filter(b=>['TV','TV_SHORT','ONA','OVA','SPECIAL','MOVIE'].includes(b.format)).map(b=>{
 const row34=credits34.find(r=>r[0]===b.idMal)
 const names=[...new Set([...Object.values(b.title),...(b.synonyms||[]),...(row34?.[4]||[])].filter(Boolean))]
 const names31=(edges,role)=>[...new Set(edges.filter(e=>role.test(e.role?.trim())).map(e=>e.node?.name?.full).filter(Boolean))]
 const credits31=names31(b.staff.edges,/^(Original Creator|Original Story|Original Work)$/i)
 const works31=(b.relations?.edges||[]).filter(e=>e.relationType==='ADAPTATION'&&e.node?.type==='MANGA'&&e.node.format===(b.source==='LIGHT_NOVEL'?'NOVEL':b.source))
 const author=row34?.[3]||(credits31.length?credits31:b.source!=='ORIGINAL'&&works31.length===1?names31(works31[0].node.staff?.edges||[],/^(Story|Story & Art|Original Story)$/i):[]).join('; ')
 const studio174=[...new Set(b.studios.nodes.map(x=>x.name==='bones'?'Bones':x.name==='MADHOUSE'?'Madhouse':x.name).filter(Boolean))].join('; ')
 const {year,month,day}=b.startDate
 const release=year?String(year)+(month?'-'+String(month).padStart(2,'0')+(day?'-'+String(day).padStart(2,'0'):''):''):''
 return {names,url:b.coverImage?.large,meta:{movie34:b.format==='MOVIE',title:b.title.english||names[0],release,author:author.trim(),original31:!!author,anime174:true,mal174:b.idMal,studio174,publisher:studio174,count174:b.episodes}}
 })
 }
 if(key==='anime174'){
 const r=await api('https://api.jikan.moe/v4/anime?type=tv&limit=15&q='+q)
 return r.data.map(b=>{
 const studio174=[...new Set((b.studios||[]).map(s=>s.name).filter(Boolean))].join('; ')
 return {meta:{mal174:b.mal_id,title:b.title,release:b.aired?.from?.slice(0,10)||String(b.year||''),studio174,publisher:studio174,count174:Number.isSafeInteger(b.episodes)&&b.episodes>0?b.episodes:null},names:[b.title,b.title_english,b.title_japanese,...(b.titles||[]).map(x=>x.title)].filter(Boolean),url:b.images?.jpg?.large_image_url,name:b.title}
 })
 }
 if(key==='tv'){
 const r=await api('https://api.tvmaze.com/search/shows?q='+q)
 return r.map(({show:b})=>({meta:{tv174:b.id,imdb22:b.externals?.imdb,...sourceLanguage222(b.language),animation174:b.type==='Animation',anime174:b.type==='Animation'&&b.language==='Japanese',title:b.name,release:b.premiered},name:label(b.name,b.premiered?.slice(0,4)),url:b.image?.original,alt:b.image?.medium}))
 }
 if(key==='film'||key==='shows'){
 const r=await api('https://v3-cinemeta.strem.io/catalog/'+(key==='film'?'movie':'series')+'/top/search='+q+'.json')
 return r.metas.map(b=>({meta:{title:b.name,imdb22:b.imdb_id||b.id,...sourceLanguage222(b.language),author:key==='film'?[b.director].flat().filter(Boolean).join('; '):'',release:String(b.releaseInfo||b.released||'').slice(0,4)},name:label(b.name,b.releaseInfo),url:b.poster?.replace('/small/','/medium/'),alt:b.poster}))
 }
 if(key==='manga'){
 const r=await api('https://api.mangadex.org/manga?title='+q+'&includes[]=cover_art&includes[]=author&limit=5')
 return r.data.filter(b=>['safe','suggestive'].includes(b.attributes.contentRating)).map(b=>{
 const cover=b.relationships.find(x=>x.type==='cover_art')?.attributes,t=b.attributes.title
 const preferred=[...Object.values(t),...(b.attributes.altTitles||[]).flatMap(x=>Object.values(x))].find(n=>words1710(n)===words1710(value))
 const actual=preferred||t['pt-br']||t.en||Object.values(t)[0]
 const url=cover?.fileName&&'https://uploads.mangadex.org/covers/'+b.id+'/'+cover.fileName
 return {br:!!t['pt-br'],meta:{title:actual,release:String(b.attributes.year||''),publication222:b.attributes.status==='ongoing'?'ongoing':b.attributes.status==='completed'?'ended':'',count634:b.attributes.status==='completed'?countPub222(b.attributes.lastVolume):0,latest222:countPub222(cover?.volume),author:b.relationships.find(x=>x.type==='author')?.attributes?.name},name:label(actual,cover?.volume&&'Vol. '+cover.volume),url:url&&url+'.512.jpg',alt:url}
 })
 }
 if(key.startsWith('dz')){
 const r=await api('https://api.deezer.com/search'+({dzalbum:'/album',dzpod:'/podcast',dzsong:''})[key]+'?q='+q+'&limit=6')
 return r.data.map((b,i)=>({order30:i,pop30:b.rank,meta:{...(key==='dzpod'?{podcastNote22:String(b.description||'').slice(0,1200),audioId22:'deezer:'+b.id}:{}),title:b.title,author:b.artist?.name,release:key==='dzpod'?'':b.release_date},name:label(b.title,b.artist?.name),url:b.cover_xl||b.album?.cover_xl||b.picture_xl,alt:b.cover_big||b.album?.cover_big||b.picture_big}))
 }
 if(key.startsWith('wiki')){
 const r=await api('https://'+key.slice(4)+'.wikipedia.org/w/rest.php/v1/search/page?q='+q+'&limit=8')
 return r.pages.filter(b=>b.thumbnail?.url&&brMatch(b.title,value)).map(b=>{
 const alt=b.thumbnail.url.replace(/^\/\//,'https://').split('?')[0],url=alt.replace('/thumb/','/').replace(/\/\d+px-[^/]+$/,'')
 return {name:b.title,url,alt:alt.replace('/60px-','/500px-')}
 })
 }
 const res=await api('https://itunes.apple.com/search?term='+q+(key==='audioUS'?'&country=us&entity=audiobook':'&country=br&'+(key==='ebook'?'media=ebook':'entity='+key))+'&limit=20')
 return res.results.filter(b=>b.artworkUrl100||mediaSources1710[key]).map((b,i)=>({order30:i,br:key!=='audioUS',meta:{...(['audioUS','audiobook','podcast'].includes(key)&&b.collectionId?{audioId22:'apple:'+b.collectionId}:{}),title:b.trackName||b.collectionName,author:b.artistName,release:key==='podcast'?'':b.releaseDate?.slice(0,10)},name:label(b.trackName||b.collectionName,b.artistName),url:b.artworkUrl100?.replace('100x100','600x600'),alt:b.artworkUrl600||b.artworkUrl100}))
}
const filmProviders1711={tmdbBR:'TMDB',adoroBR:'AdoroCinema',wpBR:'Wikipédia',imdbFilm:'IMDb',localFilm:'Catálogo local'}
const filmIndex1711=[
 ['O Farol','The Lighthouse',2019,'Robert Eggers','tt7984734'],
 ['A Bruxa','The Witch',2015,'Robert Eggers','tt4263482'],
 ['O Homem do Norte','The Northman',2022,'Robert Eggers','tt11138512'],
 ['Nosferatu','Nosferatu',2024,'Robert Eggers','tt5040012'],
 ['Nosferatu','Nosferatu, eine Symphonie des Grauens',1922,'F. W. Murnau','tt0013442'],
 ['Corra!','Get Out',2017,'Jordan Peele','tt5052448'],
 ['Nós','Us',2019,'Jordan Peele','tt6857112'],
 ['Não! Não Olhe!','Nope',2022,'Jordan Peele','tt10954984'],
 ['Hereditário','Hereditary',2018,'Ari Aster','tt7784604'],
 ['Midsommar: O Mal Não Espera a Noite','Midsommar',2019,'Ari Aster','tt8772262'],
 ['O Enigma de Outro Mundo','The Thing',1982,'John Carpenter','tt0084787'],
 ['Drácula de Bram Stoker',"Bram Stoker's Dracula",1992,'Francis Ford Coppola','tt0103874'],
 ['O Iluminado','The Shining',1980,'Stanley Kubrick','tt0081505'],
 ['Alien, o Oitavo Passageiro','Alien',1979,'Ridley Scott','tt0078748'],
 ['O Silêncio dos Inocentes','The Silence of the Lambs',1991,'Jonathan Demme','tt0102926'],
 ['Pecadores','Sinners',2025,'Ryan Coogler','tt31193180'],
 ['Casamento Sangrento','Ready or Not',2019,'Matt Bettinelli-Olpin; Tyler Gillett','tt7798634'],
 ['A Viagem de Chihiro','Spirited Away',2001,'Hayao Miyazaki','tt0245429'],
 ['Parasita','Parasite',2019,'Bong Joon-ho','tt6751668'],
 ['Cidade de Deus','City of God',2002,'Fernando Meirelles; Kátia Lund','tt0317248']
]
// A busca interativa e a escolha da capa podem pedir o mesmo título ao mesmo tempo.
// Compartilhar apenas o pedido em curso, no mesmo aplicativo e com o mesmo acesso.
const movieJobs993=new WeakMap()
async function filmSearch993(value,row,television=false){
 const title=clean983(value),app=getCatalogApp993()
 if(!app||!title||/^(?:www\.|data:|file:|obsidian:)/i.test(title))return []
 const auth=readAccess986(app,'TMDB')
 if(!auth)return []
 const active=()=>getCatalogApp993()===app&&sameAccess986(app,'TMDB',auth)
 const key=(television?'tv:':'movie:')+title.normalize('NFC').toLowerCase()
 const job=movieJobs993.get(app)
 if(job?.key===key&&job.active())return job.promise
 const promise=(async()=>{
  const url='https://api.themoviedb.org/3/search/'+(television?'tv?language=pt-BR':'movie?language=pt-BR&region=BR')+'&include_adult=false&query='+encodeURIComponent(title)
  const data=await privateRequest983({method:'GET',url,headers:{Authorization:'Bearer '+auth.token,Accept:'application/json'}},active)
  if(!active()||!Array.isArray(data?.results))return []
  const seen=new Set(),hits=[]
  for(const item of data.results.slice(0,20)){
   if(!Number.isSafeInteger(item?.id)||item.id<=0||seen.has(item.id)||item.adult||item.media_type&&item.media_type!==(television?'tv':'movie'))continue
   const original=clean983(television?item.original_name:item.original_title),name=clean983(television?item.name:item.title)||original
   if(!name)continue
   seen.add(item.id)
   const image=item.poster_path
   const poster=typeof image==='string'&&/^\/[A-Za-z0-9_-]{1,128}\.(?:jpg|png|webp)$/i.test(image)?'https://image.tmdb.org/t/p/w500'+image:undefined
   // O ano ajuda a separar homônimos. A data de cinema depende da consulta detalhada.
   const hit={...row(name,original,day983(television?item.first_air_date:item.release_date).slice(0,4),'',poster),name,source:'TMDB'}
   const language=languageCodes993(item.original_language)
   if(language.length&&hit.meta)hit.meta.originalLanguage=language.join(',')
   hits.push(hit)
  }
  return hits
 })()
 movieJobs993.set(app,{key,promise,active})
 try{return await promise}
 finally{if(movieJobs993.get(app)?.promise===promise)movieJobs993.delete(app)}
}
async function films1711(key,value,api){
 const q=encodeURIComponent(value.trim())
 const row=(title,original,release,author,url,imdb22,short22)=>({br:key!=='imdbFilm',names:[title,original].filter(Boolean),meta:{title,release:String(release||''),author:author||'',imdb22,short22},url:/^https:\/\//i.test(url)?url:undefined})
 if(key==='localFilm')return filmIndex1711.map(([t,o,y,d,id])=>row(t,o,y,d,'https://images.metahub.space/poster/medium/'+id+'/img',id))
 if(key==='tmdbBR'||key==='jwBR')return filmSearch993(value,row)
 if(key==='imdbFilm'){
 const letter=folded(value).match(/[a-z0-9]/)?.[0]||'a'
 const r=await api('https://v3.sg.media-imdb.com/suggestion/'+letter+'/'+q+'.json')
 return (r.d||[]).filter(x=>/^tt\d+$/.test(x.id)&&/^(movie|feature|short|tvMovie|tv movie|video)$/i.test(x.qid||x.q)).map(x=>row(x.l,x.aka,x.y,'',x.i?.imageUrl,x.id,(x.qid||x.q)==='short'))
 }
 if(key==='adoroBR'){
 const html=await fetchCoverURL('https://www.adorocinema.com/pesquisar/?q='+q,'html')
 const template=document.createElement('template')
 template.innerHTML=html
 const found=[]
 for(const a of template.content.querySelectorAll('a.meta-title-link[href*="/filmes/filme-"],a[href*="/filmes/filme-"].entity-card-title')){
 const card=a.closest('.card,.entity-card,.item,.movie-card')||a.parentElement.parentElement
 const text=s=>card.querySelector(s)?.textContent?.trim()||''
 const year=text('.meta-body-item').match(/\b(?:18|19|20)\d\d\b/)?.[0]
 const director=[...card.querySelectorAll('.meta-body-direction a,.meta-body-direction .blue-link')].map(n=>n.textContent.trim()).join('; ')
 const img=card.querySelector('img'),url=img?.getAttribute('data-src')||img?.getAttribute('src')
 const result=row(a.textContent.trim(),text('.meta-body-original-title').replace(/^Título original\s*:?\s*/i,''),year,director,url)
 const link=new URL(a.getAttribute('href'),'https://www.adorocinema.com')
 if(link.origin==='https://www.adorocinema.com'&&/^\/filmes\/filme-\d+\/?$/.test(link.pathname)){
  result.brDate554=cinemaDate554(text('.meta-body-item'))
  result.brLink554=link.origin+link.pathname
 }
 found.push(result)
 }
 return found
 }
 const data=await api('https://pt.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrnamespace=0&gsrlimit=8&gsrsearch='+q+'%20filme&prop=extracts%7Clanglinks&exintro=1&explaintext=1&exlimit=8&exchars=550&lllang=en')
 const found=[]
 for(const p of data.query?.pages||[]){
 const intro=p.extract||''
 if(!/\b(?:filme|longa-metragem|curta-metragem|documentário)\b/i.test(intro)||/^(lista de |filmografia )/i.test(p.title))continue
 // Um ano citado no verbete pode se referir à produção, à biografia ou à trilha sonora.
 const year=intro.match(/(?:^|\s)é um(?:a)? (?:filme|longa-metragem|curta-metragem|documentário)\b[^.;]{0,90}?\bde ((?:18|19|20)\d{2})\b/i)?.[1]
 if(!year)continue
 const clean=t=>t?.replace(/\s*\([^()]*\)$/,'').trim()
 const director=intro.match(/(?:dirigid[oa] por|direção de)\s+([\p{Lu}][\p{L}.-]+(?:\s+(?:de |da |van |von )?[\p{Lu}][\p{L}.-]+){0,4})/u)?.[1]
 found.push(row(clean(p.title),clean(p.langlinks?.[0]?.title),year,director?.replace(/\.$/,'')))
 }
 return found
}

const coverNames={ani31:'AniList',audioUS:'Apple Books · EUA',libri:'LibriVox',boardPT:'Wikipédia',boardEN:'Wikipedia',anime174:'MyAnimeList · Jikan',...filmProviders1711,wdFilm:'Wikidata',wdSeries:'Wikidata',wdGame:'Wikidata',musicVideo:'Apple Music',game:'Steam',books:'Open Library',ebook:'Apple Books',manga:'MangaDex',film:'Cinemeta',shows:'Cinemeta',tv:'TVmaze',movie:'Apple TV',tvSeason:'Apple TV',podcast:'Apple Podcasts',audiobook:'Apple Books',album:'Apple Music',song:'Apple Music',dzpod:'Deezer',dzalbum:'Deezer',dzsong:'Deezer',wikipt:'Wikipédia',wikien:'Wikipedia',url:'Imagem'}
function coverPlan(format,term){
 if(/^https?:/i.test(term))return ['url']
 if(/^(?:\d{9}[0-9X]|\d{13})$/i.test(term.replace(/[\s-]/g,'')))return ['books','ebook']
 if(format==='Jogo de tabuleiro')return ['boardPT','boardEN']
 if(format==='EP')return ['album','dzalbum']
 if(format==='Vídeo')return ['musicVideo']
 if(game(format))return ['game','wikipt','wikien']
 if(format==='Anime')return ['anime174','tv','shows']
 if(series(format))return ['tv','shows','tvSeason']
 if(categoryOf(format)==='Cinema')return ['tmdbBR','film','movie','wikipt']
 if(shelf(format)==='Cinemateca')return ['film','movie','wikipt']
 return ({'Podcast':['podcast','dzpod'],'Música':['dzsong','song'],'Álbum':['dzalbum','album'],'Audiolivro':['audiobook','audioUS','libri'],'Mangá':['manga','books','ebook'],'Webtoon':['manga','books','ebook']})[format]||['books','ebook']
}
function pastePhoto(row,input,use,url){
 const supported=t=>/^image\/(jpeg|png|webp|avif)$/i.test(t)
 const pasteHost675=input.closest?.('.modal')||input
 pasteHost675.addEventListener('paste',e=>{
 if(e.defaultPrevented||e.target!==input&&e.target?.closest?.('input,textarea,[contenteditable=true]'))return
 const file=Array.from(e.clipboardData?.files||[]).find(f=>supported(f.type))
 if(file){e.preventDefault();e.stopPropagation();use(file);return}
 try{if(url?.(e.clipboardData?.getData('text/plain')||''))e.preventDefault()}catch{}
 })
 const b=coverTool(row,'Colar Imagem','clipboard',async()=>{
 if(b.disabled)return
 b.disabled=true
 try{
 const cap=globalThis.Capacitor
 if(cap?.getPlatform?.()==='ios'&&cap.isPluginAvailable?.('Clipboard')&&typeof cap.Plugins?.Clipboard?.read==='function'){
  let result
  try{result=await cap.Plugins.Clipboard.read()}catch(error){
   if(!['UNIMPLEMENTED','UNAVAILABLE'].includes(error?.code))throw error
  }
  if(!input.isConnected)return
  if(result){
   const value=String(result.value||'').trim()
   const data=value.match(/^data:(image\/(?:jpeg|png|webp|avif));base64,/i)
   if(data||result.type==='image'||supported(result.type)){
    const raw=atob(value.slice(data?.[0].length||0))
    const type=data?.[1]||(supported(result.type)?result.type:raw.startsWith('\x89PNG')?'image/png':raw.startsWith('\xff\xd8')?'image/jpeg':raw.slice(8,12)==='WEBP'?'image/webp':raw.slice(4,12)==='ftypavif'?'image/avif':'')
    if(type&&raw.length){
     const bytes=new Uint8Array(raw.length)
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
     use(new Blob([bytes],{type}));return
    }
   }
   if(url?.(value))return
   new Notice('Copie uma imagem antes de colar.');return
  }
 }
 const items=Array.from(await navigator.clipboard.read())
 for(const item of items){
 const type=item.types.find(supported)
 if(type){const blob=await item.getType(type);if(input.isConnected)use(blob);return}
 }
 const link=url&&items.find(i=>i.types.includes('text/plain'))
 if(link){
 const text=await (await link.getType('text/plain')).text()
 if(!input.isConnected||url(text))return
 }
 }catch{}finally{b.disabled=false}
 if(input.isConnected)new Notice('Não foi possível ler a imagem. Você também pode colar no campo de busca.')
 })
}
// Apenas na busca de capa aberta pelo usuário. Nunca propagar a URL ao Sync.
function coverRoute994(info,term){
 if(info.portrait||!term||/^https?:/i.test(term))return ''
 const format=info.format,code=isbnBR(term)
 if(code)return print222(format)&&format!=='Audiolivro'?'editionCover994':''
 if(format==='Jogo')return 'gameCover994'
 if(['Série','Minissérie'].includes(format))return 'seriesCover994'
 if(format==='Anime')return 'aniCover994'
 // A capa de uma série de mangá não identifica a edição ou o volume.
 if(format==='Mangá'&&!info.volume&&!volume220(term).volume&&!isbnBR(info.fields?.isbn?.value||info.isbn))return 'aniCover994'
 return print222(format)&&format!=='Audiolivro'?'bookTitle994':''
}
function coverRoutes994(info,term){
 const route=coverRoute994(info,term)
 if(!route)return []
 return route==='aniCover994'&&info.format==='Mangá'?[route,'bookTitle994']:[route]
}
async function nativeCover994(info,term,active=()=>true,route=coverRoute994(info,term)){
 const app=getCatalogApp993()
 if(!route||!app||!active())return []
 const current=()=>active()&&getCatalogApp993()===app
 if(route==='bookTitle994'){
  const isbn=isbnBR(info.fields?.isbn?.value||info.isbn)
  const seed={format:info.format,title:title131(term,info),volume:info.volume,isbn}
  const rows=await googleRows994(app,seed,current,true)
  if(!current())return []
  return rows.filter(item=>item.url&&(!isbn||isbnBR(item.meta.isbn)===isbn)).map(({meta,url})=>({
   meta,url,name:[meta.title,meta.publisher].filter(Boolean).join(' · '),rank:isbn?500:0
  }))
 }
 if(route==='editionCover994'){
  const isbn=isbnBR(term),bound=isbnBR(info.fields?.isbn?.value||info.isbn)
  if(bound&&bound!==isbn)return []
  const seed={format:info.format,isbn,title:info.fields?.title?.value||info.name||'',volume:info.volume}
  const hit=await googleEdition994(app,seed,current,true)
  if(!current()||!hit?.cover||isbnBR(hit.isbn)!==isbn)return []
  return [{name:hit.title||'Capa',meta:{title:hit.title,isbn},url:hit.cover,rank:500}]
 }
 const title=clean983(term)
 if(!title)return []
 let hits=[]
 if(route==='seriesCover994'){
  hits=await filmSearch993(title,(name,original,release,author,url)=>({name,meta:{title:name,release},url}),true)
 }else if(route==='aniCover994'){
  hits=await aniChoices993({format:info.format,title,covers994:true})
 }else if(route==='gameCover994'){
  const auth=readAccess986(app,'IGDB')
  if(!auth)return []
  const allowed=()=>current()&&sameAccess986(app,'IGDB',auth)
  hits=await igdb983({format:'Jogo',title,covers994:true},auth,opts=>{
   if(!allowed())throw Error('Consulta interrompida.')
   if(auth.worker){
    if(opts.workerTitle!==title)throw Error('Consulta inválida.')
    return accessCall986('IGDB',auth,title,allowed)
   }
   return privateRequest983(opts,allowed)
  })
  if(!allowed())return []
 }
 return current()?hits.filter(item=>item.url):[]
}
function online(app,info,done){
 const box=new Modal(app),root=box.contentEl
 const portrait=info.portrait;box.titleEl.setText(info.logo202?'Buscar Logotipo':portrait?'Buscar Retrato':'Buscar Capa');root.addClass('v-online')
 const act=root.createDiv({cls:'v-query'}),query=act.createEl('input')
 query.value=(!portrait&&isbnBR(info.fields?.isbn?.value||info.isbn))||info.name||'';query.enterKeyHint='search';query.autocomplete='off'
 query.placeholder=info.logo202?'Nome da empresa ou URL da imagem':portrait?'Nome do autor ou URL da foto':'Título, ISBN ou Endereço HTTPS da Imagem'
 const msg=root.createEl('small',{cls:'v-caption'}),grid=root.createDiv({cls:'v-results'})
 msg.setAttribute('role','status')
 const more=button(root,info.logo202?'Mais Logotipos':portrait?'Mais Retratos':'Mais Capas',()=>{});more.addClass('v-more');more.hidden=true
 query.oninput=()=>{more.hidden=true}
 let serial=0,urls=[]
 function clear(){more.hidden=true;more.onclick=null;serial++;urls.forEach(url=>URL.revokeObjectURL(url));urls=[];grid.empty()}
 box.onClose=clear
 const run=async()=>{
 clear();const n=serial,term=query.value.trim()
 if(!term)return msg.setText('Preencha a busca.')
 const plan=portrait&&!/^https?:/i.test(term)?info.logo202?['wikipt','wikien']:['preset','portraits','wikipt','wikien','olPeople','jikanPeople','tvPeople']:coverPlan(info.format,term),direct=plan[0]==='url'
 const code=portrait?'':isbnBR(term)
 if(!portrait&&!code&&isbnShape130(term))return msg.setText('ISBN inválido. Confira os dígitos.')
 const native=coverRoutes994(info,term)
 const reserve=[],seen=new Set(),queue=[],active=new Set(),busy=new Map()
 let ok=0,answered=0,reason=''
 msg.setText('Buscando imagens…')
 async function load(item,key){
 for(const link of new Set([item.url,item.alt].filter(Boolean))){
 if(n!==serial)return
 let src
 try{
 const blob=await fetchCoverURL(link)
 if(n!==serial)return
 const img=panelImage()
 src=URL.createObjectURL(blob);urls.push(src);img.src=src;await img.decode()
 if(n!==serial)return
 if(img.naturalWidth<10)throw Error('Imagem indisponível.')
 const review261=portrait?null:quality261(link,img,info.format)
 if(review261)selectedArt261.set(blob,{warning:review261.warning,link})
 const b=button(grid,'',()=>crop(app,blob,info,(f,raw)=>{if(portrait)done(f,raw,item.credit||link);else done(f);box.close()}))
 img.alt='';b.append(img);vivid155(img)
const rank=(item.rank||(item.br?100:0))+(review261?.score||0);b.dataset.rank=String(rank)
 const first=[...grid.children].find(e=>+e.dataset.rank<rank);if(first)grid.insertBefore(b,first)
 b.createEl('small',{text:item.name||term})
 b.createEl('small',{cls:'v-source',text:img.naturalWidth+'×'+img.naturalHeight})
 if(review261?.warning){
  const note=b.createEl('small',{text:review261.warning})
  note.style.color='#e1b870'
 }
 ok++;msg.setText(info.logo202?'Confira o logotipo e toque para ajustar.':portrait?'Confira a pessoa e toque para recortar.':'Toque em uma capa para ajustar o corte.')
 if(!review261?.warning&&img.naturalWidth>=440||portrait)return
 }catch(e){if(src)URL.revokeObjectURL(src);reason=e.message}
 }
 }
 function pump(){
 while(queue.length&&active.size<3&&n===serial){
 const i=queue.findIndex(([,k])=>(busy.get(k)||0)<2)
 if(i<0)return
 const [item,k]=queue.splice(i,1)[0]
 busy.set(k,(busy.get(k)||0)+1)
 const job=load(item,k).finally(()=>{busy.set(k,busy.get(k)-1);active.delete(job);pump()})
 active.add(job)
 }}
 async function batch(keys){
 await Promise.allSettled(keys.map(async key=>{
 const maruo=key==='preset'&&['suehiro maruo','maruo suehiro','丸尾末広','丸尾末廣'].includes(folded(term).replace(/[,、]/g,'').replace(/ +/g,' '))
 const known=key==='preset'&&info.preset(maruo?'Suehiro Maruo':term)
 const oshimi=key==='preset'&&['shuzooshimi','oshimishuzo','shuuzouoshimi','oshimishuuzou','押見修造'].includes(folded(term).replace(/[\s,、]+/g,''))
 if(key==='preset'&&!known?.photo&&!oshimi)return
 const items=known?[{url:known.photo,name:term,source:known.photoLabel||'Retrato',credit:known.credit,rank:100}]:oshimi?[]:native.includes(key)?await nativeCover994(info,term,()=>n===serial&&query.value.trim()===term,key):await catalog(key,code||(plan.includes('books')?title131(term,info):term));answered++
 if(oshimi)for(const [url,source,credit] of [
 ['https://img.cinematoday.jp/a/Wf92Qwu_tEku/_size_640x/_v_1530872424/main.jpg','Cinema Today','https://www.cinematoday.jp/news/N0102079'],
 ['https://www.crank-in.net/img/db/1479485_1200.jpg','Crank-in! · NHK','https://www.crank-in.net/gallery/news/90511/8'],
 ['https://img.huffingtonpost.com/asset/5c639f9a360000fa0a6aba30.jpeg?ops=1200_630','HuffPost Japão','https://www.huffingtonpost.jp/entry/oshimi-syuzo-redon_jp_5c5d7c43e4b0974f75b31819']
 ])items.push({url,source,credit,name:'Shūzō Oshimi',rank:95})
 if(maruo&&known){
 for(const file of ['_C0A1319_re0627_B.jpg','_C0A1646_re0627.jpg'])items.push({...items[0],url:'https://wpb.shueisha.co.jp/news/entertainment/2023/images/'+file,rank:95})
 items.push({name:term,url:'https://phantasmic.com/cdn/shop/collections/marup_2000x.jpg?v=1665004766',source:'Phantasmic',credit:'https://phantasmic.com/collections/suehiro-maruo-1/illustration',rank:90})
 }
 if(n!==serial)return
 let count=0
 for(const item of items){
 if(!item.url||seen.has(item.url))continue
 if(code&&item.meta?.isbn&&isbnBR(item.meta.isbn)!==code)continue
 if(!portrait&&info.volume&&item.meta?.title&&unit(info.format)==='Páginas'){
  const found=volume220(item.meta.title).volume
  if(found&&+found!==+info.volume)continue
 }
 if(!code&&['books','ebook','manga','audiobook'].includes(key)&&!brMatch(item.meta?.title||item.name,title131(term,info))&&!credit179(item.meta?.title,item.meta?.author,term))continue
 seen.add(item.url)
 const target=count<(key==='books'?4:key==='game'?8:5)?queue:reserve
 target.push([item,key,count++])
 }
 queue.sort((a,b)=>a[2]-b[2]);pump()
 }))
 while(active.size&&n===serial)await Promise.allSettled([...active])
 }
 let countBR=0
 if(code){
  for(const url of alternatives261(code)){
   if(seen.has(url))continue
   seen.add(url)
   queue.push([{url,name:'ISBN '+code,meta:{isbn:code},rank:500},'isbn',0])
  }
  pump()
 }
 await Promise.all([batch([...(code?['isbnBrasil','books']:plan),...native]),!direct&&(code||plan.includes('books'))?lookupBR(title131(term,info),info.format,()=>n===serial,item=>{
 if(seen.has(item.url)||code&&isbnBR(item.meta?.isbn)!==code)return
 const num=volume220(item.meta?.title||'').volume
 if(info.volume&&num&&+num!==+info.volume)return
 seen.add(item.url)
 const target=countBR++<10||item.rank>=600&&countBR<=20?queue:reserve
 target.push([item,'br',-item.rank]);target.sort((a,b)=>a[2]-b[2]);pump()
 }).then(c=>answered+=c):null])
 while(active.size&&n===serial)await Promise.allSettled([...active])
 if(n!==serial)return
 const extra=code?[]:['wikipt','wikien'].filter(k=>!plan.includes(k))
 if(!direct&&ok<2)await batch(extra.splice(0))
 if(n!==serial)return
 if(!direct&&(reserve.length||extra.length)&&term===query.value.trim()){
 more.hidden=false
 more.onclick=async()=>{
 if(n!==serial||term!==query.value.trim())return
 more.hidden=true;msg.setText(info.logo202?'Procurando mais logotipos…':portrait?'Procurando mais retratos…':'Procurando mais capas…')
 const before=ok
 queue.push(...reserve.splice(0,12));pump()
 await batch(extra.splice(0))
 if(n!==serial)return
 more.hidden=!reserve.length||term!==query.value.trim()
 msg.setText(ok>before?ok+' imagens disponíveis. Toque para ajustar o corte.':'Nenhuma imagem nova nesta rodada.')
 }
 }
 if(n!==serial)return
 msg.setText(ok?ok+(ok===1?' imagem disponível.':' imagens disponíveis.')+' Toque para ajustar o corte.':direct?reason||'Imagem indisponível.':!answered?'Os catálogos não responderam. Confira a conexão ou importe uma imagem local.':portrait?'Abra o Google Imagens, copie uma foto e volte para colar aqui.':'Nenhuma capa disponível. Experimente o título original ou cole o endereço HTTPS de uma imagem.')
 }
 coverTool(act,'Buscar','search',run)
 {
 act.addClass('portrait-query')
 root.createEl('style',{text:`
 .v-online .v-query.portrait-query{gap:6px;padding:0;border:0;background:transparent;box-shadow:none}
 .v-online .v-query.portrait-query input{
 height:34px!important;box-sizing:border-box;padding:0 9px!important;border-radius:6px!important;
 border:1px solid var(--background-modifier-border)!important;background:var(--background-primary)!important}
 .v-online .v-query.portrait-query input:focus{border-color:#b58af9aa!important}
 .v-online .v-query.portrait-query button.pd-control{
 --tone:#85c7b5;display:inline-flex!important;align-items:center;justify-content:center;
 flex:0 0 34px!important;width:34px!important;min-width:34px!important;min-height:34px!important;
 margin:0!important;padding:0!important;border:1px solid color-mix(in srgb,var(--tone) 42%,transparent)!important;border-radius:6px!important;box-shadow:none!important;
 color:var(--tone)!important;background:color-mix(in srgb,var(--tone) 6%,transparent)!important
 }
 .v-online .portrait-query button.pd-control+button.pd-control{--tone:#bb9de9}
 .v-online .v-query.portrait-query button.pd-control:is(:hover,:active,:focus-visible){
 background:color-mix(in srgb,var(--tone) 19%,transparent)!important
 }`})
 coverTool(act,'Google Imagens','external-link',()=>{
 const name=query.value.trim()||info.name||''
 if(!name||/^(https?:|data:)/i.test(name))return new Notice(portrait?'Digite o nome do autor.':'Digite o título ou ISBN.')
 window.open('https://www.google.com/search?tbm=isch&q='+encodeURIComponent(portrait?name:name+' capa'),'_blank','noopener,noreferrer')
 })

 const use=blob=>crop(app,blob,info,(f,raw)=>{done(f,raw,'');box.close()})
 const pasteURL=s=>{
 if(!/^https:\/\//i.test(s.trim()))return false
 const u=new URL(s.trim())
 query.value=(/(^|\.)google\.(com|com\.br)$/i.test(u.hostname)&&u.pathname==='/imgres'&&u.searchParams.get('imgurl'))||u.href
 run();return true
 }
 pastePhoto(act,query,use,pasteURL)
 }
 query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run()}}
 msg.setText(portrait?'Busque pelo nome ou cole o endereço HTTPS da foto.':'A lupa pesquisa só o texto acima. Aceita título, ISBN ou URL de imagem.')
 box.open()
 if(portrait&&query.value.trim())run()
}
function name177(name){return folded(name).replace(/[,、\s]+/g,' ').trim()}
function reverse177(name){
 const parts=name177(name).split(' ')
 return parts.length===2&&parts.every(s=>/^\p{L}[\p{L}’'-]+$/u.test(s))?parts.reverse().join(' '):''
}
function japanese177(m){
 const country=folded(m.country)
 return country?['jp','jpn','japan','japao','japones','japonesa','日本'].includes(country):[m.title,m.creatorKey].some(n=>[name177(n),reverse177(n)].includes('suehiro maruo'))
}
function pair177(a,b){
 const id=personId202
 if(id(a)&&id(b)&&id(a)!==id(b))return false
 for(const k of ['born','died']){
 const x=String(a[k]||''),y=String(b[k]||'')
 if(x&&y&&!x.startsWith(y)&&!y.startsWith(x))return false
 }
 if(a.country&&!japanese177(a)||b.country&&!japanese177(b))return false
 return japanese177(a)||japanese177(b)||!!(id(a)&&id(a)===id(b))
}
// Uma grafia pode representar várias pessoas. Retrato e biografia não distinguem homônimos.
function incompatibleAuthor982(a,b){
 if(personId202(a)&&personId202(b)&&personId202(a)!==personId202(b))return true
 if(a.organization!=null&&b.organization!=null&&a.organization!==b.organization)return true
 return ['born','died'].some(field=>{
  const x=String(a[field]||''),y=String(b[field]||'')
  return x&&y&&x!==y&&!x.startsWith(y+'-')&&!y.startsWith(x+'-')
 })
}
function authors177(records){
 const exact=new Map(),alternate=new Map(),primary=new Map()
 function add(map,name,r){
  const k=name177(name)
  if(!k)return
  if(!map.has(k))map.set(k,new Set())
  map.get(k).add(r)
 }
 // A preferência de apresentação legada só é aplicada se a inversão já for inequívoca.
 const rank=m=>8*!!m.portrait+4*!!m.summary+2*!!m.born+Number(m.title!==m.title.toUpperCase())
 const sorted=records.filter(r=>r.m.title).sort((a,b)=>rank(b.m)-rank(a.m)||a.f.path.localeCompare(b.f.path))
 for(const r of sorted){
  for(const n of [r.m.title,r.m.creatorKey])add(exact,n,r)
  if(Array.isArray(r.m.aliases))for(const n of r.m.aliases)if(typeof n==='string')add(alternate,n,r)
 }
 // Preserva a inversão japonesa conhecida somente entre grafias sem disputa.
 for(const r of sorted){
  if(primary.has(r))continue
  primary.set(r,r)
  const k=name177(r.m.title),rev=reverse177(k),matches=exact.get(rev)
  if(!rev||exact.get(k)?.size!==1||matches?.size!==1||alternate.has(k)||alternate.has(rev))continue
  const [other]=matches
  if(other===r||primary.has(other)||reverse177(other.m.title)!==k)continue
  if(!incompatibleAuthor982(r.m,other.m)&&pair177(r.m,other.m))primary.set(other,r)
 }
 const direct=new Map()
 for(const [k,rows] of exact)for(const r of rows){
  const best=primary.get(r)
  add(direct,k,best)
  const rev=reverse177(k)
  if(rev&&!exact.has(rev)&&japanese177(best.m))add(direct,rev,best)
 }
 const lookup=new Map()
 for(const k of new Set([...direct.keys(),...alternate.keys()])){
  const rows=new Set(direct.get(k))
  for(const r of alternate.get(k)||[])rows.add(primary.get(r))
  const candidates=[...rows]
  const state=candidates.length>1?'ambiguous':direct.has(k)?'direct':'alias'
  lookup.set(k,{state,candidates,row:state==='direct'?candidates[0]:undefined})
 }
 const absent={state:'missing',candidates:[]}
 const resolve=(n,evidence)=>{
  const hit=lookup.get(name177(n))||absent
  if(!evidence||hit===absent)return hit
  const id=personId202(evidence)
  const matched=id?hit.candidates.filter(r=>personId202(r.m)===id):[]
  if(matched.length===1&&!incompatibleAuthor982(matched[0].m,evidence))
   return {...hit,state:'identified',row:matched[0]}
  if(hit.row&&incompatibleAuthor982(hit.row.m,evidence))return {...hit,state:'conflict',row:undefined}
  return hit
 }
 const find=n=>resolve(n).row
 const key=n=>{
  if(review(n))return folded(n)
  const m=find(n)?.m
  return m?folded(m.creatorKey||m.title):name177(n)==='maruo suehiro'||name177(n)==='suehiro maruo'?'suehiro maruo':folded(n)
 }
 const review=n=>['ambiguous','alias'].includes(resolve(n).state)
 return {key,find,resolve,review,main:r=>primary.get(r)||r,display:n=>find(n)?.m.title||(key(n)==='suehiro maruo'?'Suehiro Maruo':n)}
}
function matchAuthor982(index,a){
 const hit=index.resolve(a.title,a)
 if(hit.state==='missing')return
 // Um ID inequívoco ainda precisa de um crédito que possa ser relido sem ambiguidade.
 if(!hit.row||index.find(hit.row.m.title)!==hit.row)throw Error(a.title+' · Confira a identidade desta autoria antes de vincular.')
 return hit.row
}
function files177(core){
 return core.app.vault.getMarkdownFiles().filter(f=>f.path.startsWith('Autores/')).map(f=>({f,m:core.meta(f)})).filter(x=>x.m.type==='ph-author'&&x.m.title&&!x.m.phExample161)
}
function people177(records,works,index){
 const people=new Map()
 for(const r of records)if(index.main(r)===r){
  const n=index.review(r.m.title)?r.m.creatorKey:r.m.title
  if(n&&!index.review(n))people.set(index.key(n),{...r,name:r.m.title,books:[]})
 }
 for(const x of works)for(const name of authorsOf(x.m.creator)){
 const k=index.key(name)
 if(!people.has(k))people.set(k,{name:index.display(name),books:[]})
 const a=people.get(k)
 if(!a.books.includes(x))a.books.push(x)
 }
 return people
}
function authorsOf(s){if(Array.isArray(s))return s.flatMap(authorsOf);return String(s||'').split(/;|\n/).map(t=>t.trim()).filter(Boolean)}
const presets160=new Map([
 ['agustina bazterrica',{born:'1974',country:'Argentina',source:'https://www.wikidata.org/wiki/Q93736537',credit:'https://commons.wikimedia.org/wiki/File:Agustina_Bazterrica_1110937.jpg',photo:'https://upload.wikimedia.org/wikipedia/commons/9/92/Agustina_Bazterrica_1110937.jpg',photoLabel:'Sizzlipedia · CC BY-SA 4.0',summary:'Escritora argentina de Buenos Aires. Em Saboroso Cadáver e nos contos de Dezenove Garras e um Pássaro Preto, explora a violência que se torna cotidiana.'}],
 ['suehiro maruo',{born:'1956-01-28',country:'Japão',source:'https://www.wikidata.org/wiki/Q1388268',credit:'https://wpb.shueisha.co.jp/news/entertainment/20230630-119885/',photo:'https://wpb.shueisha.co.jp/news/entertainment/2023/images/_C0A1076_re0627.jpg',photoLabel:'グレート・ザ・歌舞伎町 · Shueisha',summary:'Mangaká e ilustrador japonês nascido em Nagasaki. Seu traço detalhado aproxima o belo e o grotesco em obras como A Lagarta e O Vampiro que Ri.'}]
])
function birthControl669(side,born,m){
 const label=side.createEl('label',{cls:'birth669 ph-inlineCheck343'})
 const check=check343(label)
 label.createEl('span',{text:m.organization?'Data de Fundação Desconhecida':'Data de Nascimento Desconhecida'})
 check.checked=m.birthUnknown===true&&!born.value.trim()
 const hint=born.placeholder
 check.onchange=()=>{
 born.disabled=check.checked
 born.placeholder=check.checked?'Desconhecida':hint
 }
 born.oninput=()=>{check.disabled=!!born.value.trim()}
 born.oninput();check.onchange()
 return check
}
// O editor grava o caminho. Fichas locais também podem conter um link do
// Obsidian, com marcador de incorporação e tamanho ou legenda opcionais.
function portraitFile984(v,value,short=true){
 if(typeof value!=='string'||!value.trim())return
 const raw=value.trim(),link=raw.match(/^!?\[\[([^\]\n|]+)(?:\|[^\]\n]*)?\]\]$/)
 const path=link?link[1].trim():raw
 if(!path||/^(?:[a-z]+:|\/)|(?:^|\/)\.\.(?:\/|$)/i.test(path))return
 const file=v.getAbstractFileByPath(path)
 if(imageFile(file))return file
 if(!short||!link||!v.getFiles||!path.includes('.')||path.startsWith('./'))return
 // Um nome abreviado só identifica a imagem se ela for única no vault.
 const matches=v.getFiles().filter(f=>imageFile(f)&&f.path.endsWith('/'+path))
 if(matches.length===1)return matches[0]
}
function missing666(v,m){
 const missing=[]
 for(const [key,label] of [['summary','biografia'],['country','nacionalidade'],['born','nascimento']])if(!(key==='born'&&m.birthUnknown===true)&&!String(m[key]??'').trim())missing.push(label)
 if(m.portrait?!portraitFile984(v,m.portrait):!m.portraitUnknown200&&!(m.presetPhoto&&presets160.has(name177(m.title)==='maruo suehiro'?'suehiro maruo':folded(m.creatorKey||m.title))))missing.push('retrato')
 return missing
}
// Keep each field tied to a single human Wikidata item. A page hit alone is not proof of identity.
const datesMatch22=(saved,date)=>!saved||!date||date.startsWith(saved)||String(saved).startsWith(date)
const human22=e=>e?.claims?.P31?.some(c=>c.rank!=='deprecated'&&c.mainsnak?.datavalue?.value?.id==='Q5')
const claim22=(e,k)=>{
 const live=(e?.claims?.[k]||[]).filter(c=>c.rank!=='deprecated'&&c.mainsnak?.datavalue)
 return (live.find(c=>c.rank==='preferred')||live[0])?.mainsnak.datavalue.value
}
const label22=e=>e?.labels?.pt?.value||e?.labels?.en?.value||e?.labels?.mul?.value||''
const qid22=s=>/^Q[1-9]\d*$/.test(s)
const slug22=s=>encodeURIComponent(s.trim().replace(/ /g,'_'))
const wiki22='https://www.wikidata.org'
const api22=args=>{
 if(coverPause.get('www.wikidata.org')>Date.now())throw Error('Consulta de autoria em pausa.')
 return fetchCoverURL(wiki22+'/w/api.php?format=json&origin=*&'+args,true).then(data=>{
  if(data?.error){
   if(['ratelimited','maxlag'].includes(data.error.code))coverPause.set('www.wikidata.org',Date.now()+60000)
   throw Error('Consulta indisponível.')
  }
  return data
 })
}
async function items22(ids,props){
 const out=await api22('action=wbgetentities&languages=pt%7Cen&props='+encodeURIComponent(props)+'&ids='+encodeURIComponent(ids.join('|')))
 if(!out?.entities)throw Error('A consulta de autoria falhou.')
 return out.entities
}
function date22(t){
 const s=t?.time?.startsWith('+')&&t.precision>=9?t.time.slice(1,t.precision>=11?11:t.precision===10?8:5):''
 return validLaunch(s)?s:''
}
async function article22(name){
 const p=await fetchCoverURL('https://pt.wikipedia.org/api/rest_v1/page/summary/'+slug22(name),true)
 if(p?.type==='standard'&&qid22(p.wikibase_item)&&p.namespace?.id===0)return p
}
async function profile22(id){
 if(!qid22(id))return
 const data=await fetchCoverURL(wiki22+'/wiki/Special:EntityData/'+id+'.json',true)
 const e=data?.entities?.[id]
 if(e?.id===id&&human22(e))return e
}
function nameMatch22(e,name){
 return name177(e.sitelinks?.ptwiki?.title)===name177(name)&&!!String(name||'').trim()||['pt','en','mul'].some(k=>[e.labels?.[k],...(e.aliases?.[k]||[])].some(a=>a?.value&&name177(a.value)===name177(name)))
}
async function authors22(term,auto=false,known='',strict540=false,studio=false,active=()=>true){
 if(!active())return []
 let failed=false,multiple=false
 try{
 const search=async lang=>(await api22('action=wbsearchentities&language='+lang+(auto?'&limit=10':'&uselang=pt&limit=8')+'&search='+encodeURIComponent(term))).search
 let hits=known?[{id:known}]:await search('pt')
 const exact=h=>[h.label,h.match?.text,...h.aliases||[]].some(s=>s&&name177(s)===name177(term))
 if(auto&&!known)hits=hits.filter(exact)
 if(!active())return []
 if(!hits.length&&!known){hits=await search('en');if(auto)hits=hits.filter(exact)}
 const ids=[...new Set(hits.map(h=>h.id).filter(qid22))]
 if(ids.length){
 multiple=auto&&ids.length>1
 if(!active())return []
 const data=await items22(ids,auto?(strict540?'claims|labels|aliases|sitelinks':'claims|labels|descriptions|sitelinks'):'claims|labels|descriptions')
 const people=ids.map(id=>data[id]).filter(e=>e&&ids.includes(e.id)&&(studio?studioEntity543(e):human22(e)))
 if(people.length||auto&&!known)return people.map(e=>({e,display:hits.find(h=>h.id===e.id)?.label}))
 if(ids.every(id=>data[id]?.claims?.P31))return []
 }
 }catch(err){if(strict540)throw err;failed=true}
 if(multiple)return null
 if(strict540)return []
 // Only offer a fallback from a matching article, never a disambiguation or a logo.
 if(known){
 const e=await profile22(known)
 return e?[{e}]:[]
 }
 let page
 try{page=await article22(term)}catch(err){if(failed)throw err;return []}
 if(!page||name177(page.title)!==name177(term))return []
 const e=await profile22(page.wikibase_item)
 if(!e||!nameMatch22(e,term)||e.sitelinks?.ptwiki?.title!==page.title)return []
 return [{e,page}]
}
async function countries22(rows){
 const labels={Q17:'Japão',Q30:'Estados Unidos',Q145:'Reino Unido',Q189:'Islândia',Q155:'Brasil',Q142:'França',Q183:'Alemanha',Q16:'Canadá',Q38:'Itália',Q29:'Espanha',Q45:'Portugal',Q414:'Argentina',Q96:'México',Q884:'Coreia do Sul'}
 const ids=[...new Set(rows.map(({e})=>claim22(e,'P27')?.id).filter(id=>qid22(id)&&!labels[id]))]
 if(ids.length){
 const others=await items22(ids,'labels').catch(()=>({}))
 for(const id of ids)labels[id]=label22(others[id])
 }
 return labels
}
async function bio22(e,page,display=''){
 const name=e.sitelinks?.ptwiki?.title||label22(e)||display
 if(!name)return ''
 try{
 page=page||await article22(name)
 if(page?.wikibase_item===e.id)return clean625(page.extract)
 }catch{}
 if(coverPause.get('pt.wikipedia.org')>Date.now())return ''
 const info=await fetchCoverURL('https://pt.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=extracts%7Cpageprops&exintro=1&explaintext=1&titles='+encodeURIComponent(name),true)
 const p=info?.query?.pages?.[0]
 return p?.pageprops?.wikibase_item===e.id&&p.pageprops.disambiguation==null?clean625(p.extract):''
}
async function portrait22(pic,page){
 if(!pic||typeof pic!=='string'||!/[.](?:jpe?g|png|webp)$/i.test(pic))return
 const image=async link=>{
 const blob=await fetchCoverURL(link)
 if(!['image/jpeg','image/png','image/webp'].includes(blob.type)||!blob.size||blob.size>20971520)throw Error('Retrato inválido.')
 return blob
 }
 // Wikipedia's first image can be a signature, an unrelated portrait or a book cover.
 if(page?.thumbnail?.source)try{
 const u=new URL(page.thumbnail.source)
 const parts=u.pathname.split('/')
 if(['upload.wikimedia.org','thumb.wikimedia.org'].includes(u.hostname)&&u.pathname.startsWith('/wikipedia/commons/thumb/')&&decodeURIComponent(parts.at(-2)).replaceAll('_',' ')===pic.replaceAll('_',' '))return await image(u.href)
 }catch{}
 try{return await image('https://commons.wikimedia.org/wiki/Special:FilePath/'+slug22(pic)+'?width=600')}catch{}
 if(coverPause.get('commons.wikimedia.org')>Date.now())return
 const info=await fetchCoverURL('https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url&iiurlwidth=600&titles='+encodeURIComponent('File:'+pic),true)
 const link=Object.values(info.query.pages)[0]?.imageinfo?.[0]?.thumburl
 if(link&&['upload.wikimedia.org','thumb.wikimedia.org'].includes(new URL(link).hostname))return image(link)
}
// A single result from a direct article may have namesakes. Require a known id,
// a matching full birth date or independent evidence from a linked work.
async function corroborate22(e,m,works,active=()=>true){
 const born=date22(claim22(e,'P569'))
 if(m.born&&born===String(m.born)&&born.length===10)return true
 const titles=new Set(works.map(t=>folded(t).replaceAll('_',' ')).filter(t=>t.length>=6))
 if(!titles.size)return false
 for(const lang of ['en','pt']){
  if(!active())return false
 const name=e.sitelinks?.[lang+'wiki']?.title
 if(!name)continue
 const html=await fetchCoverURL('https://'+lang+'.wikipedia.org/wiki/'+slug22(name),'html').catch(()=>'')
 // Read links in the introduction only, without rendering external HTML.
 const intro=html.split(/<h2\s+id/i)[0].slice(0,320000)
 const paragraphs=intro.match(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/gi)||[]
 for(const text of paragraphs.slice(0,7))for(const link of text.matchAll(/href="(?:\.\/|(?:https:\/\/(?:en|pt)\.wikipedia\.org)?\/wiki\/)([^"#?]{1,320})"/gi)){
 try{
 const key=folded(decodeURIComponent(link[1]).replaceAll('_',' ')).replace(/\s+\([^()]*\)$/,'')
 if(titles.has(key))return true
 }catch{}
 }
 }
 return false
}
async function lookup666(name,m,report={},works=()=>[]){
 if(m.organization)return {}
 const preset=presets160.get(name177(name)==='maruo suehiro'?'suehiro maruo':folded(name))
 const known=personId202(m)
 if(preset&&(!m.source&&!m.personId202||personId202(preset)===known))return {...preset,presetPhoto:true}
 try{
 const deadline=Date.now()+19300
 const optional=async job=>{
 let timer
 try{return await Promise.race([job,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),Math.max(0,deadline-Date.now()))})])}
 catch{return null}finally{clearTimeout(timer)}
 }
 const rows=await authors22(name,true,known)
 if(!rows||rows.length>1){report.ambiguous=true;return {}}
 if(!rows.length)return {}
 const {e,page}=rows[0]
 const born=date22(claim22(e,'P569')),died=date22(claim22(e,'P570'))
 if(!datesMatch22(m.born,born)||!datesMatch22(m.died,died)){report.ambiguous=true;return {}}
 if(!known){
 const description=folded([e.descriptions?.pt?.value,e.descriptions?.en?.value].join(' '))
 if(!/writer|author|manga|comic|artist|illustrator|novelist|director|poet|musician|singer|composer|escritor|autor|ilustrador|roteirista|cineasta|quadrinista|desenhista|romancista|jornalista|diretor|cantor|musico|artista|compositor|animador/.test(description))return {}
 }
 const pic=claim22(e,'P18')
 const [ok,labels,summary,blob]=await Promise.all([
 page?optional(corroborate22(e,m,works())):true,
 m.country?{}:optional(countries22(rows)),
 String(m.summary||'').trim()?null:optional(bio22(e,page)),
 m.portrait||m.portraitUnknown200?null:optional(portrait22(pic,page))
 ])
 if(!ok){if(ok===null)report.failed=true;else report.ambiguous=true;return {}}
 return {source:wiki22+'/wiki/'+e.id,born,died,country:labels?.[claim22(e,'P27')?.id],summary,blob}
 }catch{report.failed=true;return {}}
}
async function complete666(core,name,file,active=()=>true,report={}){
 const v=core.app.vault
 let key=folded(name)
 const path='Autores/'+clean(name)+'.md'
 if(!clean(name))throw Error('Confira o nome.')
 let index982
 if(!file){
 index982=authors177(files177(core))
 if(index982.review(name))throw Error('Confira a autoria antes de completar esta ficha.')
 const match177=index982.find(name)
 if(match177){file=match177.f;key=folded(match177.m.creatorKey||match177.m.title)}else file=v.getAbstractFileByPath(path)
 if(!file){
 if(!await v.adapter.exists('Autores'))await v.createFolder('Autores')
 file=await v.create(path,writeDoc({type:'ph-author',title:name,creatorKey:key,...((report.product570||core.rows?.().some(x=>product570(x.m.format)&&folded(x.m.creator)===key))?{organization:true}:{})},''))
 }
 }
 const m=v.read?splitDoc(await v.read(file)).m:core.meta(file)
 if(m.type!=='ph-author'||m.phExample161||folded(m.creatorKey||m.title)!==key)throw Error('Confira a ficha de autoria.')
 // A chave local pode ser única mesmo quando o nome consultado pertence a duas pessoas.
 if(!personId202(m)&&(index982||authors177(files177(core))).review(m.title||name))throw Error('Confira a autoria antes de completar esta ficha.')
 if(report.queued540&&changes540(m,core.settings.life540?.[key540(m)]).length)report.preserveDates540=true
 if(!missing666(v,m).length)return []
 report.before=missing666(v,m)
 if(m.organization)return report.before
 const data=await lookup666(m.title||name,m,report,()=>v.getMarkdownFiles().map(f=>core.meta(f)).filter(w=>w?.type==='work'&&!w.phExample161&&authorsOf(w.creator).some(a=>[key,folded(m.title)].includes(folded(a)))).map(w=>w.title).filter(Boolean))
 if(report.hidden981?.size)respectDelays981(data,report.hidden981)
 if(report.preserveDates540){delete data.born;delete data.died}
 if(data.born&&(!validLaunch(data.born)||m.birthUnknown===true))delete data.born
 if(data.blob&&active()&&!m.portraitUnknown200)try{
 const jpg=await crop(core.app,data.blob,{portrait:true,auto150:true})
 if(jpg&&active()){
 for(const dir of ['Anexos','Anexos/Retratos'])if(!await v.adapter.exists(dir))await v.createFolder(dir)
 const path='Anexos/Retratos/'+clean(name)+'-'+Date.now()+'.jpg'
 await v.createBinary(path,await (await auto830(v,jpg,true,false,!!(m.organization||m.logo200))).arrayBuffer())
 data.portrait=path
 }
 }catch{}
 if(!active()||!['summary','country','born','died','source','portrait','presetPhoto'].some(k=>!(k==='born'&&m.birthUnknown===true)&&data[k]&&!String(m[k]??'').trim()))return missing666(v,m)
 let remaining
 await core.app.fileManager.processFrontMatter(file,current=>{
 if(!active()||current.type!=='ph-author'||current.organization||current.phExample161||current.title!==m.title||current.born!==m.born||current.died!==m.died||personId202(current)!==personId202(m)||folded(current.creatorKey||current.title)!==key)throw Error('A ficha mudou. Reverifique.')
 if(!personId202(current)&&personId202(data))current.personId202=personId202(data)
 for(const k of ['country','born','died','summary'])if(!(k==='born'&&current.birthUnknown===true)&&data[k]&&!String(current[k]??'').trim())current[k]=data[k]
 if(!current.portrait&&!current.presetPhoto&&!current.portraitUnknown200&&(data.portrait||data.presetPhoto)){
 if(data.portrait)current.portrait=data.portrait
 else{current.presetPhoto=true;current.photoLabel=data.photoLabel}
 }
 remaining=missing666(v,current)
 })
 return remaining
}
function queue666(core,m,file){
 if(m.phExample161)return
 const jobs=core.authorJobs666??=new Set()
 const idx=authors177(files177(core))
 for(const raw177 of file?[m.creatorKey||m.title]:authorsOf(m.creator)){
 if(idx.review(raw177)||(file&&!personId202(m)&&idx.review(m.title)))continue
 const name=file?raw177:idx.display(raw177)
 const key=folded(name)
 if(!key||jobs.has(key))continue
 jobs.add(key)
 core.authorTask666=(core.authorTask666||Promise.resolve()).then(()=>complete666(core,name,file,()=>true,{queued540:true,product570:product570(m.format),preserveDates540:!!file})).then(()=>core.refresh()).catch(()=>{}).finally(()=>jobs.delete(key))
 }
}

function validLaunch(s){
 if(s==null||s==='')return true
 if(typeof s!=='string')return false
 if(!/^[1-9]\d{3}(-(?:0[1-9]|1[0-2])(-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(s))return false
 if(s.length<10)return true
 const [y,m,d]=s.split('-').map(Number)
 const leap=y%4===0&&(y%100!==0||y%400===0)
 return d<=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1]
}
function launch(s){
 const t=String(s||'').trim()
 return /^\d{1,2}(\/\d{1,2})?\/\d{4}$/.test(t)?t.split('/').reverse().map(n=>n.padStart(2,'0')).join('-'):t
}
function isActivity(e,include){return include||!((e.data?.initial&&e.status!==states[1]||e.status===states[2])&&!e.text&&!e.data?.n)}
function ranges(a){
 const out=[]
 for(let i=0;i<a.length;i++){const first=a[i];while(a[i+1]===a[i]+1)i++;out.push(first===a[i]?first:first+'-'+a[i])}
 return out.join(', ')
}
function parseVolumes(s){
 const nums=new Set()
 for(const part of s.split(',')){
 const match=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
 if(!match)throw Error('Confira os números.')
 const a=+match[1],b=+(match[2]||a)
 if(!a||b<a||b>10000||b-a>=50)throw Error('Intervalo inválido ou muito grande.')
 for(let n=a;n<=b;n++)nums.add(n)
 }
 if(nums.size>50)throw Error('Máximo de 50 volumes.')
 return [...nums].sort((a,b)=>a-b)
}
function inventory(m,vs){
 const map=new Map();let conflict=false
 for(const x of vs){const n=Number(x.m.volume)
 if(!Number.isInteger(n)||n<1||n>10000){conflict=true;continue}
 if(map.has(n)){conflict=true;if(map.get(n).m.owned)continue}
 map.set(n,x)}
 const end=Math.min(10000,Math.max(+m.total||0,latest222(m),announced261(m),...map.keys())),blank=[],gaps=[]
 const next=collection209(m,vs).status===states[4]?undefined:nextVolume201(vs,date(),m)
 for(let i=1;i<=end;i++){
 const x=map.get(i)
 if(!x)blank.push(i)
 if(!x||collect(x.m.format||'Livro')&&!x.m.owned)gaps.push(i)
 }
 return {end,blank,gaps,next,conflict:conflict||!!m.total&&+m.total!==end}
}
function assist(app,info,item,blob,done){
 if(!info.fields||!item.meta)return crop(app,blob,info,done)
 const d=new Modal(app),c=d.contentEl;c.addClass('echo-box');utility618(d);d.titleEl.setText('Cadastro Assistido')
 c.createEl('small',{text:'Confira a edição. Marque apenas os dados que quer usar.'})
 if(item.preview&&blob){
 const url=URL.createObjectURL(blob),img=panelImage(c)
 img.src=url;img.alt='Prévia da Capa';img.style.cssText='display:block;max-height:120px;max-width:100%;margin:8px auto';vivid155(img)
 d.onClose=()=>URL.revokeObjectURL(url)
 }else if(item.preview&&item.meta.isbn)c.createEl('small',{text:' Capa indisponível para este ISBN.'})
 const warning261=blob&&selectedArt261.get(blob)?.warning
 if(warning261)c.createEl('small',{text:warning261+' Marque Capa apenas se quiser usar ou ajustar a imagem.'})
 const choices=[]
 const original993=info.fields.language?.canApplyOriginal993&&item.meta.originalLanguage
 if(item.optional983)c.createEl('small',{text:'Fonte · '+item.optional983+' · Selecione os campos vazios que deseja preencher.'})
 else item={...item,meta:import178({...item.meta,format:type150(item.meta)})}
 const [credit32,company32]=labels32(info.fields.format?.value||info.format||item.meta.format)
 if(original993&&info.fields.language.canApplyOriginal993(original993)){
  const l=c.createEl('label',{cls:'echo-check'}),b=check343(l)
  l.createEl('span',{text:'Idioma Original · '+languageCodes993(original993).map(x=>languages666[x]).join(' · ')})
  choices.push({key:'originalLanguage',b,value:original993})
 }
 if(item.meta.isbnUnavailable===true&&info.markISBNUnavailable330&&!info.isbnUnavailable?.()&&!info.fields.isbn?.value){
  const l=c.createEl('label',{cls:'echo-check'}),b=check343(l);l.createEl('span',{text:'Sem ISBN'});choices.push({key:'isbnUnavailable',b,value:true})
 }
 for(const [key,label] of Object.entries({title:'Título',format:'Formato',author:credit32,release:'Lançamento',publisher:company32,isbn:'ISBN',issn:'ISSN',language:'Idioma',total:'Páginas',art:'Capa'})){
 if(key==='isbn'&&(info.isbnUnavailable?.()||item.meta.isbnUnavailable===true))continue
 if(key==='art'&&!blob)continue;const value=key==='art'?'Ajustar Imagem':item.meta[key],input=info.fields[key]
 if(key==='total'&&unit(info.format)!=='Páginas')continue
 if(key==='language'&&(original993&&!print222(info.format)||!input||input.value||!languages666[value]||item.meta.languageAmbiguous222))continue
 if(item.optional983&&(!['title','author','release'].includes(key)||String(input?.value??'').trim()))continue
 if(!value||key!=='art'&&!input||key==='release'&&!validLaunch(value))continue
 const l=c.createEl('label',{cls:'echo-check'}),b=check343(l);b.checked=!item.optional983&&(key==='art'?!info.hasCover&&!warning261:!String(input.value??'').trim()||key==='release'&&precise29(input.value,value))
 l.createEl('span',{text:label+' · '+(key==='language'?languages666[value]:value)+(key==='author'&&item.meta.original31?' (obra original)':'')+(input?.value?'   /   Atual · '+input.value:'')})
 choices.push({key,b,input,value})
 }
 button(c,'Aplicar Seleção',()=>{
 if(item.valid994&&!item.valid994())return new Notice('A ficha mudou. Refaça a consulta.')
 const use=choices.filter(e=>e.b.checked)
 if(item.optional983&&use.some(e=>String(e.input?.value??'').trim()))return new Notice('A ficha mudou. Refaça a consulta.')
 if(!use.length)return new Notice('Marque ao menos um campo para aplicar.')
 if(use.some(e=>e.key==='format'&&unit(e.value)!=='Páginas')&&use.some(e=>e.key==='total'))return new Notice('Desmarque as páginas para mudar de formato.')
 const orig=use.find(e=>e.key==='originalLanguage')
 if(orig&&!info.fields.language?.canApplyOriginal993?.(orig.value))return new Notice('O idioma foi alterado. Refaça a consulta.')
 const lang=use.find(e=>e.key==='language')
 const oldISBN=info.fields.isbn?.value?.trim()
 if(use.some(e=>e.key==='art')&&oldISBN&&item.meta.isbn&&!use.some(e=>e.key==='isbn')&&isbnBR(oldISBN)!==isbnBR(item.meta.isbn))return new Notice('A capa pertence a outra edição. Confira o ISBN.')
 if(lang&&oldISBN&&!use.some(e=>e.key==='isbn')&&(!isbnBR(oldISBN)||isbnBR(oldISBN)!==isbnBR(item.meta.isbn)))return new Notice('O idioma pertence a outra edição. Confira o ISBN ou desmarque o idioma.')
 const apply=f=>{if(use.some(e=>e.key==='isbnUnavailable'))info.markISBNUnavailable330?.();for(const e of use)if(e.input&&e.key!=='language')e.input.value=e.key==='release'?String(e.value).split('-').reverse().join('/'):e.value;if(use.some(e=>e.key==='format')){
 const prev=unit(info.format)===unit(info.fields.format.value)?info.fields.currentTotal?.value:null
 info.fields.format.onchange?.()
 if(info.fields.currentTotal)info.fields.currentTotal.value=use.find(e=>e.key==='total')?.value??prev??''
 }
 if(!item.optional983&&use.some(e=>e.key!=='art'))info.selectedScreen21?.(item.meta)
 if(use.some(e=>e.key!=='art'))info.selectedGame202?.(item.meta)
 const input=info.fields.language
 if(orig)input.applyOriginal993(orig.value)
 if(!input?.value){
  if(lang)input?.apply222?.(lang.value)
  else if(item.meta.languageAmbiguous222&&use.some(e=>e.key!=='art'))input?.apply222?.('',true)
 }
 info.persist()
 if(item.optional983){
  const applied=use.filter(e=>e.key==='originalLanguage'||String(e.input?.value??'').trim()).length
  if(applied)sourceEvent9818(app,item.meta.format,'applied',applied)
 }
 d.close();done(f)}
 if(use.some(e=>e.key==='art'))crop(app,blob,{...info,name:use.find(e=>e.key==='title')?.value||info.name},apply)
 else apply()
 },true);d.open()
}
function originalFor(v,f){return v.getFiles().find(x=>x.path.startsWith('Anexos/Originais/'+f.name+'.')&&!x.path.slice(('Anexos/Originais/'+f.name+'.').length).includes('.'))}
async function remember(v,f,blob){
 if(originalFor(v,f))return
 const dir='Anexos/Originais'
 if(!v.getAbstractFileByPath(dir)&&!await v.adapter.exists(dir))await v.createFolder(dir)
 const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','image/gif':'gif'})[blob.type.split(';')[0]]
 if(!ext)return
 const path=dir+'/'+f.name+'.'+ext
 if(!await v.adapter.exists(path))await v.createBinary(path,await blob.arrayBuffer())
}

const casas171={title:'Casas estranhas',author:'Uketsu',publisher:'Intrínseca',total:176,isbn:'9788551013137',release:'2025'}
async function waitSearch22(jobs,alive,report,ms=18000){
 let deadline,poll
 try{
  await Promise.race([
   Promise.all(jobs),
   new Promise(done=>{
    deadline=setTimeout(()=>{report.timeout=true;done()},ms)
    poll=setInterval(()=>{if(!alive()){report.cancelled=true;done()}},150)
   })
  ])
 }finally{clearTimeout(deadline);clearInterval(poll)}
}
function searchFailure22(report,error){
 report.failed=true
 if(error?.status560===429||/429|em pausa/i.test(String(error)))report.limited=true
}
function emptySearch22(report,normal){
 if(report.excluded)return 'Confira o ISBN e o formato. Os dados da edição não conferem.'
 if(report.timeout)return 'Alguns catálogos demoraram demais. Tente novamente.'
 if(report.limited)return 'Limite temporário de consultas. Tente novamente em instantes.'
 if(report.failed)return 'Alguns catálogos estão indisponíveis. Tente novamente mais tarde.'
 return normal
}
function firstVolume22(term,title){
 const parse=typeof volume220==='function'?volume220:volume150
 if(!term||parse(term).volume)return 0
 const v=parse(title)
 if(!v.volume||brWords(v.collection)!==brWords(term))return 0
 return +v.volume===1?32:1/(+v.volume||1)
}
// FONTES983_START
// A rota de consulta autenticada não usa
// as chaves de deduplicação da rede pública e nunca envia o objeto da ficha.
const gates983=new Map()
async function privateRequest983(opts,active,send=requestUrl){
 const api=new URL(opts.url),host=api.hostname
 const tm=api.origin==='https://api.themoviedb.org'&&/^\/3\/(?:search\/(?:movie|tv)|(?:movie|tv)\/\d+)$/.test(api.pathname)
 const game=opts.url==='https://api.igdb.com/v4/games'
 if(!tm&&!game||api.username||api.password||!active())throw Error('Consulta inválida.')
 const now=Date.now(),gate=gates983.get(host)
 if(gate?.busy||gate?.after>now)throw Error('Aguarde antes de consultar a fonte novamente.')
 const state={busy:true,after:now+(tm?200:350)}
 gates983.set(host,state)
 let timer,network
 try{
  network=Promise.resolve(send({...opts,throw:false}))
  const res=await Promise.race([network,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),12000)})])
  if(!active())throw Error()
  if(res.status===429||res.status===503){
   const wait=res.headers?.['retry-after']??res.headers?.['Retry-After']
   const until=/^\d+$/.test(wait)?Date.now()+Number(wait)*1000:Date.parse(wait)
   state.after=Math.max(Date.now()+1000,Number.isFinite(until)?until:Date.now()+60000)
  }
  if(res.status!==200)throw Error()
  return json552(res)
 }catch{
  throw Error('Serviço indisponível. Confira o acesso e tente mais tarde.')
 }finally{
  clearTimeout(timer)
  // Não abrir outra consulta se o limite de espera venceu com a anterior em andamento.
  const release=()=>{state.busy=false}
  if(network)network.then(release,release)
  else release()
 }
}
function clean983(value,n=180){
 return typeof value==='string'&&value.length<=n&&!/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]|\[\[|\]\]|https?:\/\//i.test(value)?value.trim():''
}
function day983(value){
 const s=String(value||'').split('T')[0]
 return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)?s:''
}
function cinema983(list){
 const dates=[]
 for(const row of Array.isArray(list)?list:[]){
  if(row?.iso_3166_1!=='BR'||!Array.isArray(row.release_dates))continue
  for(const event of row.release_dates){
   if(![2,3].includes(event?.type))continue
   const date=day983(event.release_date)
   if(date)dates.push(date)
  }
 }
 return dates.sort()[0]||''
}
function title983(s){
 return String(s||'').normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ')
}
async function tmdb983(query,auth,request){
 const title=clean983(query?.title),token=auth?.token
 const film=query?.format==='Filme'
 if(!title||!film&&!['Série','Minissérie'].includes(query?.format)||!token||!/^[a-zA-Z0-9._~-]{8,2048}$/.test(token))return []
 if(/\b(?:s\d{1,3}(?:e\d+)?|(?:temporada|season|episódio|episode)\s*\d+|\d+\s*[ªaº]?\s*temporada)\b/i.test(title))return []
 const type=film?'movie':'tv',field=film?'title':'name',original='original_'+field
 const call=path=>request({method:'GET',url:'https://api.themoviedb.org/3/'+path,headers:{Authorization:'Bearer '+token,Accept:'application/json'}})
 const data=await call('search/'+type+'?language=pt-BR&include_adult=false&query='+encodeURIComponent(title))
 if(!Array.isArray(data?.results))throw Error('Resposta inválida do TMDB.')
 const wanted=[title,query.original].filter(Boolean).map(title983)
 const matches=r=>r&&Number.isSafeInteger(r.id)&&r.id>0&&!r.adult&&wanted.every(k=>[r[field],r[original]].some(t=>title983(clean983(t))===k))
 const unique=new Map()
 for(const row of data.results){
  if(!matches(row))continue
  const previous=unique.get(row.id)
  // Uma repetição não é um homônimo. Metadados incompatíveis exigem revisão.
  if(previous&&(previous.original_language!==row.original_language||
     title983(previous[original])!==title983(row[original])))return []
  unique.set(row.id,row)
 }
 const candidates=[...unique.values()]
 // Não escolher por popularidade nem consultar uma lista inteira de homônimos.
 if(candidates.length>3||data.total_pages>1&&candidates.length>1)return []
 const out=[]
 for(const row of candidates){
  const item=await call(type+'/'+row.id+'?language=pt-BR'+(film?'&append_to_response=credits,release_dates':''))
  if(!matches(item)||item.id!==row.id||item.original_language!==row.original_language||!/[a-z]/.test(item.original_language||'')||!/^[a-z]{2}$/.test(item.original_language)||!clean983(item[original])||title983(row[original])!==title983(item[original]))continue
  const countries=item.origin_country
  if(!Array.isArray(countries)||!countries.length||countries.some(v=>typeof v!=='string'||!/^[A-Z]{2}$/.test(v)))continue
  if(!film){
   const mini=['miniseries','minissérie','limited series'].includes(title983(item.type))
   if(!item.type||mini!==(query.format==='Minissérie'))continue
  }
  const release=film?cinema983(item.release_dates?.results):countries.length===1&&countries[0]==='BR'?day983(item.first_air_date):''
  const ref=day983(film?item.release_date:item.first_air_date)
  if(query.release&&!(release||ref).startsWith(query.release))continue
  const crew=film?item.credits?.crew:item.created_by
  const people=Array.isArray(crew)?crew.filter(p=>!film||p?.job==='Director').map(p=>clean983(p?.name,100)):[]
  const names=[...new Set([item[field],item[original]].map(t=>clean983(t)).filter(Boolean))]
  const meta={title:names[0]}
  if(!meta.title||!people.every(Boolean))continue
  if(people.length&&people.length<=10)meta.author=[...new Set(people)].join(', ')
  if(query.creator&&(!meta.author||!avCredits22(authorsOf(query.creator),meta.author,true)))continue
  if(release)meta.release=release
  const image=query.covers994&&(item.poster_path||row.poster_path)
  const url=typeof image==='string'&&/^\/[A-Za-z0-9_-]{1,128}\.(?:jpg|png|webp)$/i.test(image)?'https://image.tmdb.org/t/p/w500'+image:''
  out.push({name:meta.title,names,source:'TMDB',meta,...(query.dates997?{dateId997:item.id,imdb997:item.imdb_id}:{}),...(url?{url}:{}),primary993:item.original_language,context:[item[original],ref.slice(0,4),countries.join('/'),item.original_language.toUpperCase()].filter(Boolean).join(' · ')})
 }
 return out
}

// IGDB983_START
// Pesquisa manual de candidatos. Uma consulta limitada, sem imagens, persistência ou aplicação direta.
// https://api-docs.igdb.com/#game · autenticação e controle de taxa na sessão do painel.
function gameKey9816(s){
 return s.replace(/[™®©]/g,'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
}
async function igdb983(query,auth,request){
 const clean=(s,n=180)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/u.test(s)?s.trim():''
 const title=clean(query?.title),clientId=auth?.clientId,token=auth?.token
 const credential=x=>typeof x==='string'&&/^[a-zA-Z0-9._~-]{1,512}$/.test(x)
 if(!title||query.format!=='Jogo'||!auth?.worker&&!credential(clientId)||!credential(token)||typeof request!=='function')return []
 if(/["\\]|https?:\/\/|\[\[|\]\]/i.test(title))return []
 const arr=a=>Array.isArray(a)?a:[]
 const key=s=>gameKey9816(clean(s))
 if(!key(title))return []
 const steam=x=>/^[1-9]\d{0,9}$/.test(String(x))&&Number(x)<=4294967295?String(x):''
 const known=steam(query.steamAppId),year=String(query.release||'').trim()
 if(query.steamAppId&&!known||year&&!/^\d{4}(?:-\d\d(?:-\d\d)?)?$/.test(year))return []
 const aliases=new Map([['pc (microsoft windows)','pc'],['windows','pc'],['steam','pc'],['win','pc'],['macos','mac'],['os x','mac'],['playstation','ps1'],['ps','ps1'],['nintendo switch','switch'],['nintendo switch 2','switch 2']])
 function platform(s){
  const p=key(s).replace(/^playstation ([1-5])$/,'ps$1')
  return aliases.get(p)||p
 }
 const wanted=platform(query.platform)
 if(query.platform&&!wanted)return []
 const scoped=wanted&&wanted!=='outra'
 const fields=[
  'name','alternative_names.name','game_type.type','version_parent','parent_game','cover.image_id',
  'platforms.name','platforms.abbreviation','websites.url',
  'involved_companies.company.name','involved_companies.developer','involved_companies.porting','involved_companies.supporting',
  'release_dates.platform','release_dates.y','release_dates.date','release_dates.date_format.format',
  'release_dates.release_region.region','release_dates.status.name'
 ]
 let games
 try{
  games=auth?.worker?await request({workerTitle:title}):await request({
   url:'https://api.igdb.com/v4/games',method:'POST',
   headers:{'Client-ID':clientId,Authorization:'Bearer '+token,'Content-Type':'text/plain',Accept:'application/json'},
   body:'search '+JSON.stringify(title)+'; fields '+fields.join(',')+'; limit 20;'
  })
 }catch{throw Error('IGDB indisponível. Confira a sessão e tente novamente.')}
 if(!Array.isArray(games))throw Error('Resposta inválida da IGDB.')
 function releaseFor(game,platformIds){
  const regional=[[],[]]
  for(const d of arr(game.release_dates)){
   if(!d||scoped&&!platformIds.has(d.platform)||d.status&&!['full release','released'].includes(key(d.status.name)))continue
   const region=key(d.release_region?.region)
   if(!['brazil','worldwide'].includes(region)||!Number.isInteger(d.y)||d.y<1950||d.y>2100)continue
   const fmt=key(d.date_format?.format).replace(/[\s./_-]/g,'')
   if(fmt==='tbd')continue
   let value=String(d.y)
   if(Number.isInteger(d.date)&&d.date>0&&d.date<4200000000){
    const iso=new Date(d.date*1000).toISOString().slice(0,10)
    if(!iso.startsWith(value+'-'))continue
    if(['yyyymmmmdd','yyyymmdd'].includes(fmt))value=iso
    else if(['yyyymmmm','yyyymm'].includes(fmt))value=iso.slice(0,7)
   }
   regional[region==='brazil'?0:1].push(value)
  }
  const dates=regional[0].length?regional[0]:regional[1]
  if(!dates.length)return ''
  // Várias plataformas podem ter datas distintas. Manter somente a precisão comum.
  for(const length of [10,7,4])if(dates.every(d=>d.length>=length&&d.slice(0,length)===dates[0].slice(0,length)))return dates[0].slice(0,length)
  return ''
 }
 const results=[],seen=new Set()
 for(const g of games.slice(0,20)){
  if(!g||!Number.isSafeInteger(g.id)||g.id<1||seen.has(g.id)||g.parent_game||g.version_parent)continue
  if(key(g.game_type?.type).replace(/_/g,' ')!=='main game'||!clean(g.name))continue
  const names=[...new Set([g.name,...arr(g.alternative_names).map(a=>a?.name)].map(t=>clean(t)).filter(Boolean))]
  const same=s=>names.some(t=>key(t)===key(s))
  if(!same(title)||query.original&&!same(query.original))continue
  const ids=new Set(arr(g.platforms).filter(p=>Number.isInteger(p?.id)&&[p.name,p.abbreviation].some(s=>platform(s)===wanted)).map(p=>p.id))
  if(scoped&&!ids.size)continue
  const pc=!scoped||['pc','mac','linux'].includes(wanted)
  const apps=new Set(arr(g.websites).map(w=>steam(clean(w?.url,500).match(/^https:\/\/store\.steampowered\.com\/app\/(\d+)(?:\/[^?#]*)?(?:[?#].*)?$/i)?.[1])).filter(Boolean))
  const appId=pc&&apps.size===1?[...apps][0]:''
  if(known&&known!==appId)continue
  const authors=[...new Set(arr(g.involved_companies).filter(c=>c?.developer===true&&!c.porting&&!c.supporting).map(c=>clean(c.company?.name)).filter(Boolean))]
  if(query.creator&&!authors.some(t=>key(t)===key(query.creator))&&key(authors.join(', '))!==key(query.creator))continue
  const release=releaseFor(g,ids)
  if(year&&(!release||!year.startsWith(release)&&!release.startsWith(year)))continue
  const meta={title:names[0]}
  if(authors.length)meta.author=authors.join(', ')
  if(release)meta.release=release
  if(appId)meta.steamAppId=appId
  seen.add(g.id)
  const image=g.cover?.image_id
  const url=query.covers994&&typeof image==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(image)?'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/'+image+'.jpg':''
  results.push({name:meta.title,names,source:'IGDB',meta,...(url?{url}:{})})
 }
 return results
}
// IGDB983_END
// LOGO986_START
const logoJobs986=new WeakMap(),logoKey986='phantasmagoria.tmdb.logo.1'
const brandSites986=['www.themoviedb.org','developer.themoviedb.org','media.themoviedb.org']
function brandSource986(url,docs=false){
 return url.protocol==='https:'&&(brandSites986.includes(url.hostname)||docs&&url.hostname==='files.readme.io'&&/(tmdb|themoviedb)/i.test(url.pathname)&&/logo/i.test(url.pathname))&&!url.username&&!url.password&&!url.port&&!url.search&&!url.hash
}
function brandChoices986(html,page){
 const candidates=new Map()
 const docs=new URL(page).hostname==='developer.themoviedb.org'
 for(const [tag] of html.matchAll(/<(?:img|a|source|meta)\s[^<>]{1,4096}>/gi)){
  if(/^<meta/i.test(tag)&&(!docs||!/(?:og|twitter):image\b/i.test(tag)))continue
  const src=tag.match(/\s(?:src|href|content)\s*=\s*["']([^"'<>]+)["']/i)?.[1]
  if(!src)continue
  let u
  try{u=new URL(src,page)}catch{continue}
  if(!brandSource986(u,docs)||!/\.(svg|png)$/i.test(u.pathname))continue
  if(!/\/logos?\//i.test(u.pathname)&&!/(?:tmdb|themoviedb).*logo|logo.*(?:tmdb|themoviedb)/i.test(u.pathname))continue
  if(/(?:social|facebook|twitter|instagram|appstore|google|partner|favicon)/i.test(u.pathname))continue
  const rank=(/short|horizontal|long/i.test(u.pathname)?4:0)+(/blue|green/i.test(u.pathname)?2:0)+(/\.svg$/i.test(u.pathname)?1:0)
  candidates.set(u.href,rank)
 }
 return [...candidates.keys()].sort((a,b)=>candidates.get(b)-candidates.get(a)).slice(0,3)
}
async function brandBlob986(bytes){
 if(!bytes.length||bytes.length>1048576)throw Error()
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const png=bytes.length>=33&&view.getUint32(0)===0x89504e47&&view.getUint32(4)===0x0d0a1a0a
 if(png){
  const w=view.getUint32(16),h=view.getUint32(20)
  if(view.getUint32(12)!==0x49484452||!w||!h||w>4096||h>4096||w*h>4194304)throw Error()
 }else{
  // Só formas e gradientes estáticos. O SVG nunca entra como marcação no DOM.
  const svg=new TextDecoder('utf-8',{fatal:true}).decode(bytes).trim().replace(/^<\?xml\s[^<>]*\?>\s*/i,'').replace(/<!--[\s\S]*?-->/g,'').trim()
  if(!/^<svg\s/i.test(svg)||!/<\/svg>$/i.test(svg)||/<(?!\/?(?:svg|title|desc|defs|style|linearGradient|radialGradient|stop|g|path|rect|circle|ellipse|polygon|polyline|line|clipPath|mask|use|symbol)(?=[\s/>]))/i.test(svg))throw Error()
  const attrs=svg.replace(/\burl\(\s*["']?#[\w.-]+["']?\s*\)/gi,'').replace(/\b(?:xlink:)?href\s*=\s*["']#[\w.-]+["']/gi,'')
  if(/[\u0000&\\@]|\s(?:on[\w.-]*|xml:base)\s*=|\bhref\s*=|url\s*\(|\/\*|(?:javascript|data|blob):/i.test(attrs))throw Error()
 }
 const blob=new Blob([bytes],{type:png?'image/png':'image/svg+xml'}),url=URL.createObjectURL(blob)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  if(!img.naturalWidth||!img.naturalHeight)throw Error()
 }finally{URL.revokeObjectURL(url)}
 return blob
}
async function logoTMDB986(app){
 if(logoJobs986.has(app))return logoJobs986.get(app)
 const load=async()=>{
  try{
   const raw=app.loadLocalStorage(logoKey986)
   if(typeof raw==='string'&&raw.length<=1398104&&raw){
    const decoded=atob(raw)
    if(btoa(decoded)===raw)return await brandBlob986(Uint8Array.from(decoded,c=>c.charCodeAt(0)))
   }
  }catch{}
  const get=async url=>{
   let timer
   try{
    const res=await Promise.race([requestUrl({url,method:'GET',throw:false}),new Promise((_,reject)=>{timer=setTimeout(reject,6000)})])
    if(res.status!==200||res.url&&(!brandSource986(new URL(res.url),true)||new URL(res.url).hostname!==new URL(url).hostname))throw Error()
    return res
   }finally{clearTimeout(timer)}
  }
  const seen=new Set()
  for(const page of ['https://www.themoviedb.org/about/logos-attribution','https://www.themoviedb.org/','https://developer.themoviedb.org/']){
   try{
    const html=(await get(page)).text
    if(!html||html.length>2000000)continue
    for(const url of brandChoices986(html,page)){
     if(seen.has(url))continue
     seen.add(url)
     try{
      const bytes=new Uint8Array((await get(url)).arrayBuffer),blob=await brandBlob986(bytes)
      try{
       let data=''
       for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192))
       await app.saveLocalStorage(logoKey986,btoa(data))
      }catch{}
      return blob
     }catch{}
    }
   }catch{}
  }
  throw Error('Não foi possível carregar o logotipo oficial do TMDB.')
 }
 const job=load()
 logoJobs986.set(app,job)
 try{return await job}finally{logoJobs986.delete(app)}
}
// LOGO986_END

// ACESSO986_START
// Configuração por vault. O plugin nunca grava as chaves nas notas, preferências,
// relatórios, logs, URLs, cache público ou no GitHub Sync.
let catalogApp993=null
function getCatalogApp993(){return catalogApp993}
const sourceSecrets986={'Google Books':'phantasmagoria-google-books',TMDB:'phantasmagoria-tmdb-api',IGDB:'phantasmagoria-igdb-api'}
const volatile986=new WeakMap(),saving986=new WeakSet()
function secretStore986(app){
 const s=app.secretStorage
 return typeof s?.getSecret==='function'&&typeof s?.setSecret==='function'?s:null
}
function forget983(app){volatile986.delete(app)}
function workerURL986(value){
 if(typeof value!=='string'||!/^https:\/\/[a-z0-9][a-z0-9-]{0,62}\.[a-z0-9][a-z0-9-]{0,62}\.workers\.dev\/?$/i.test(value))return ''
 return new URL(value).origin+'/'
}
function credential986(source,obj){
 if(!obj||typeof obj.token!=='string')return
 const token=obj.token
 if(source==='Google Books'&&/^[A-Za-z0-9_-]{20,160}$/.test(token))return {token}
 if(source==='TMDB'&&/^[A-Za-z0-9._~-]{8,2048}$/.test(token))return {token}
 if(source!=='IGDB')return
 if(obj.worker){
  const worker=workerURL986(obj.worker)
  if(worker&&/^[A-Za-z0-9_-]{32,128}$/.test(token))return {worker,token}
 }else if(typeof obj.clientId==='string'&&/^[A-Za-z0-9._~-]{1,512}$/.test(obj.clientId)&&/^[A-Za-z0-9._~-]{8,512}$/.test(token))return {clientId:obj.clientId,token}
}
function readAccess986(app,source){
 const key=sourceSecrets986[source]
 if(!key)throw Error('Fonte inválida.')
 const store=secretStore986(app)
 try{
  const raw=store?store.getSecret(key):volatile986.get(app)?.[source]
  if(!raw)return
  const value=JSON.parse(raw)
  if(value.v!==1||value.source!==source)throw Error()
  const auth=credential986(source,value)
  if(!auth)throw Error()
  return auth
 }catch{throw Error('Confira o segredo '+key+' no Obsidian.')}
}
function sameAccess986(app,source,expected){
 try{return JSON.stringify(readAccess986(app,source))===JSON.stringify(expected)}catch{return false}
}
async function writeAccess986(app,source,auth,expected){
 const next=auth&&credential986(source,auth),key=sourceSecrets986[source]
 if(!key||auth&&!next||saving986.has(app)||!sameAccess986(app,source,expected))throw Error('O acesso mudou. Abra a configuração novamente.')
 const value=next?JSON.stringify({v:1,source,...next}):''
 const store=secretStore986(app)
 if(!store){
  const temp=volatile986.get(app)||{}
  if(next)temp[source]=value
  else delete temp[source]
  volatile986.set(app,temp)
  return
 }
 saving986.add(app)
 let before
 try{
  before=store.getSecret(key)||''
  await store.setSecret(key,value)
  if((store.getSecret(key)||'')!==value)throw Error()
 }catch{
  try{if(before!==undefined&&(store.getSecret(key)||'')===value)await store.setSecret(key,before)}catch{}
  throw Error('O Obsidian não confirmou a gravação. Confira o cofre de chaves.')
 }finally{saving986.delete(app)}
}
function sourceError986(label){return Object.assign(Error(label),{source986:true})}
async function accessCall986(source,auth,body,active,send=requestUrl){
 const access=credential986(source,auth)
 if(!access||!active())throw sourceError986('Confira o acesso.')
 const {token,worker,clientId}=access
 if(source==='Google Books')return googleRequest993('isbn:9780140328721',access,active,send,true)
 const opts=worker?{url:worker,method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body?{title:body}:{check:true})}
 :source==='TMDB'?{url:'https://api.themoviedb.org/3/authentication',method:'GET',headers:{Authorization:'Bearer '+token}}
 :{url:'https://id.twitch.tv/oauth2/validate',method:'GET',headers:{Authorization:'OAuth '+token}}
 let timer,res,data
 try{
  res=await Promise.race([send({...opts,throw:false}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),15000)})])
  if(!active())throw Error()
  if(res.status===401||res.status===403)throw sourceError986(source==='IGDB'&&!worker?'Token da Twitch inválido ou expirado. Atualize em Sistema → APIs.':'Acesso recusado. Confira a chave.')
  if(res.status===429)throw sourceError986('Limite temporário. Tente mais tarde.')
  if(res.status!==200)throw Error()
  data=json552(res)
 }catch(e){
  if(e?.source986)throw e
  throw sourceError986('Fonte indisponível. Tente novamente.')
 }finally{clearTimeout(timer)}
 if(worker){
  if(body&&Array.isArray(data))return data
  if(!body&&data?.ok===true)return
 }else if(source==='TMDB'){
  if(data?.success===true)return
 }else if(data?.client_id===clientId&&!data.user_id&&!data.login&&Number.isFinite(data.expires_in)&&data.expires_in>0)return
 throw sourceError986('Confira as credenciais de '+source+'.')
}
// ACESSO986_END

function credits986(app,body,source){
 let url='',closed=false,job
 const disclosure=body.createEl('details',{cls:'credits9813'})
 disclosure.createEl('summary',{text:'Créditos'})
 const area=disclosure.createDiv({cls:'credit983'})
 if(source==='Google Books'){
  area.createEl('small',{text:'Dados bibliográficos e capas do Google Books.'})
  return {ready:async()=>true,close(){}}
 }
 const link=area.createEl('a',{text:source==='IGDB'?'IGDB · Acesso e termos':'Créditos · TMDB'})
 link.href=source==='IGDB'?'https://api-docs.igdb.com/':'https://developer.themoviedb.org/docs/faq'
 link.target='_blank';link.rel='noopener noreferrer'
 if(source!=='TMDB')return {ready:async()=>true,close(){}}
 const logo=area.createEl('img')
 logo.alt='TMDB';logo.hidden=true
 area.createEl('small',{text:'This product uses the TMDB API but is not endorsed or certified by TMDB.'})
 const ready=async()=>{
  if(closed)return false
  if(job)return job
  if(url)return true
  if(!job)job=logoTMDB986(app).then(async blob=>{
   if(closed)return false
   url=URL.createObjectURL(blob)
   logo.src=url
   try{await logo.decode()}catch{URL.revokeObjectURL(url);url='';return false}
   if(!closed)logo.hidden=false
   return !closed
  }).catch(()=>false).finally(()=>{job=null})
  return job
 }
 ready()
 return {ready,close(){closed=true;if(url)URL.revokeObjectURL(url);url='';logo.removeAttribute('src')}}
}
function setup986(app,source,done=()=>{}){
 const modal=new Modal(app),body=modal.contentEl,game=source==='IGDB'
 modal.titleEl.setText(source)
 body.addClass('setup986')
 let previous
 try{previous=readAccess986(app,source)}catch(e){new Notice(e.message);return}
 const entry=body.createDiv({cls:'access983'})
 const field=(name,text,type='password')=>{
  const label=entry.createEl('label')
  const title=label.createEl('span',{text})
  const input=label.createEl('input')
  input.name=name;input.type=type;input.autocomplete='off';input.spellcheck=false
  input.setAttribute('autocapitalize','none')
  input.setAttribute('autocorrect','off')
  return {title,input}
 }
 let method
 if(game){
  method=entry.createEl('select')
  method.setAttribute('aria-label','Tipo de conexão')
  method.createEl('option',{value:'direct',text:'Token da Twitch'})
  method.createEl('option',{value:'worker',text:'Renovação automática · Worker pessoal'})
  method.value=previous?.worker?'worker':'direct'
 }
 const client=game?field('client983','Client ID da Twitch'):null
 const secret=field('token983',game?'Token de aplicativo da Twitch':source==='Google Books'?'Chave da API Google Books':'Token de leitura da API do TMDB')
 const worker=()=>method?.value==='worker'
 const generate=game?button(entry,'Gerar e copiar chave',async()=>{
  if(!worker()||closed||busy)return
  if(secret.input.value&&!await ask(app,'Gerar outra chave?','A chave deste formulário será substituída.'))return
  if(!worker()||closed||busy)return
  try{
   const bytes=globalThis.crypto.getRandomValues(new Uint8Array(32))
   const key=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
   await navigator.clipboard.writeText(key)
   if(!closed&&worker()&&!busy){
    secret.input.value=key
    msg.setText('Chave copiada · cole em CHAVE_PAINEL no Worker.')
   }
  }catch{msg.setText('Use uma chave de 32 a 128 letras e números.')}
 }):null
 const paint=()=>{
  if(!game)return
  generate.hidden=!worker()
  client.title.setText(worker()?'Endereço do Worker pessoal':'Client ID da Twitch')
  secret.title.setText(worker()?'Chave do painel':'Token de aplicativo da Twitch')
  client.input.value='';secret.input.value=''
  client.input.placeholder=previous&&!!previous.worker===worker()?'Manter atual':''
 }
 if(method){method.onchange=()=>{paint();msg.setText('')};paint()}
 const persistent=!!secretStore986(app)
 const controls=body.createDiv({cls:'controls983'})
 const msg=body.createEl('small')
 msg.setAttribute('role','status')
 if(!persistent)msg.setText('Atualize o Obsidian para salvar o acesso.')
 const guide=body.createEl('a',{text:'Como configurar'})
 guide.href='https://github.com/leonebeavi/phantasmagoria-updates/blob/main/docs/fontes/CONFIGURAR.md'
 guide.target='_blank';guide.rel='noopener noreferrer'
 const credit=credits986(app,body,source)
 let closed=false,busy=false,remove
 const toggle=value=>{
  busy=value
  for(const el of [secret.input,client?.input,method,save,remove,generate])if(el)el.disabled=value
 }
 const save=button(controls,persistent?'Salvar acesso':'Usar nesta sessão',async()=>{
  if(closed||busy)return
  const token=secret.input.value.trim().replace(/^Bearer\s+/i,'')
  const id=client?.input.value.trim()||(worker()?previous?.worker:previous?.clientId)
  const auth=credential986(source,worker()?{worker:id,token}:{clientId:id,token})
  if(!auth||!!auth.worker!==worker()){msg.setText('Confira os dados de acesso.');return}
  toggle(true);msg.setText('Verificando…')
  try{
   await accessCall986(source,auth,null,()=>!closed)
   if(closed)return
   await writeAccess986(app,source,auth,previous)
   if(!closed){modal.close();done(true)}
  }catch(e){if(!closed)msg.setText(e.source986?e.message:'Não foi possível salvar o acesso no Obsidian.')}
  finally{if(!closed)toggle(false)}
 },true)
 save.addClass('save986')
 if(previous){
  remove=button(controls,'Remover acesso',async()=>{
   if(closed||busy)return
   toggle(true)
   try{
    if(!await ask(app,'Remover acesso ao '+source+'?','Somente neste aparelho.')||closed)return
    await writeAccess986(app,source,null,previous)
    modal.close();done(false)
   }catch{if(!closed)msg.setText('Não foi possível remover o acesso.')}
   finally{if(!closed)toggle(false)}
  })
  remove.addClass('reset983')
 }
 modal.onClose=()=>{
  closed=true;credit.close();secret.input.value=''
  if(client)client.input.value=''
  previous=undefined
 }
 modal.open()
 return modal
}
// O acesso a volumes fica limitado a este endpoint. Nenhum segredo no URL, no Sync ou no cache público.
async function googleRequest993(term,auth,active,send=requestUrl,check=false){
 const key=credential986('Google Books',auth)?.token
 if(!key||!active())throw sourceError986('Confira a chave do Google Books.')
 const base='https://www.googleapis.com/books/v1/volumes'
 const params=new URLSearchParams()
 params.set('q',term);params.set('maxResults',check?'1':'15')
 params.set('fields',check?'totalItems':'totalItems,items(id,volumeInfo(title,authors,publisher,publishedDate,language,pageCount,industryIdentifiers,imageLinks))')
 const req={url:base+'?'+params.toString(),method:'GET',headers:{'X-Goog-Api-Key':key,Accept:'application/json'},throw:false}
 try{
  const res=send===requestUrl?await request552(req,15000,active):await send(req)
  if(!active())throw Error()
  if(res.status!==200)throw {status560:res.status}
  const data=json552(res)
  if(!Number.isSafeInteger(data?.totalItems)||data.totalItems<0||data.error||
    !check&&data.totalItems>0&&!Array.isArray(data.items))throw Error()
  return check?true:data
 }catch(e){
  const status=e?.status560
  const reason=status===429?'Cota do Google Books atingida. Tente depois.':
   [400,401,403].includes(status)?'Acesso recusado. Confira a chave, a ativação e a cota da Books API.':'Google Books indisponível. Tente novamente.'
  const failure=sourceError986(reason)
  if(Number.isInteger(status))failure.status560=status
  if(Number.isFinite(e?.retryAt558))failure.retryAt558=e.retryAt558
  throw failure
 }
}
async function googleBooks993(app,term,active=()=>true){
 const auth=readAccess986(app,'Google Books')
 if(!auth)return {totalItems:0,items:[]}
 const current=()=>active()&&sameAccess986(app,'Google Books',auth)
 const data=await googleRequest993(term,auth,current)
 if(!current())throw sourceError986('A consulta mudou.')
 return data
}
function bookFields993(row,code){
 const b=row?.volumeInfo
 if(!b||typeof b.title!=='string'||!b.title.trim()||!/^[a-zA-Z0-9_-]{1,128}$/.test(row.id||''))return
 const identifiers=Array.isArray(b.industryIdentifiers)?b.industryIdentifiers:[]
 const ids=identifiers.filter(x=>['ISBN_10','ISBN_13'].includes(x?.type)).map(x=>isbnBR(x.identifier)).filter(Boolean)
 if(new Set(ids).size>1||code&&!ids.includes(code))return
 const isbn=code||ids.find(x=>x.length===13)||ids[0]||''
 const clean=x=>typeof x==='string'?clean983(x,220):''
 if(!clean(b.title))return
 const author=(Array.isArray(b.authors)?b.authors:[]).map(clean).filter(Boolean).slice(0,10).join('; ')
 const total=Number.isInteger(b.pageCount)&&b.pageCount>0&&b.pageCount<=50000?String(b.pageCount):''
 const release=typeof b.publishedDate==='string'&&/^\d{4}(-\d\d(-\d\d)?)?$/.test(b.publishedDate)&&validLaunch(b.publishedDate)?b.publishedDate:''
 return {title:clean(b.title),author,isbn,publisher:clean(b.publisher),total,release,language:sourceLanguage222(b.language).language||''}
}
// Somente metadados da edição. Endereços de imagens são transitórios.
function bookCover994(b,id){
 const links=b?.imageLinks
 for(const k of ['large','medium','thumbnail','smallThumbnail']){
  try{
   const u=new URL(links?.[k])
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||
      !['books.google.com','books.googleusercontent.com'].includes(u.hostname)||
      u.pathname!=='/books/content'||u.searchParams.get('id')!==id||u.searchParams.get('printsec')!=='frontcover')continue
   u.protocol='https:'
   for(const key of [...u.searchParams.keys()])if(!['id','printsec','img','zoom'].includes(key))u.searchParams.delete(key)
   return u.href
  }catch{}
 }
 return ''
}
async function googleRows994(app,seed,active=()=>true,cover=false){
 if(!app||!active()||product570(seed.format)||seed.format==='Audiolivro')return []
 const code=isbnBR(seed.isbn),term=clean983(seed.title||'',180)
 if(seed.isbn&&!code||!code&&(!term||/^https?:/i.test(term)||isbnShape130(term)))return []
 const data=await googleBooks993(app,code?'isbn:'+code:term,active)
 if(!active())return []
 const found=new Map(),excluded=new Set()
 for(const row of (data.items||[]).slice(0,15)){
  const m=bookFields993(row,code)
  if(!m?.isbn||excluded.has(m.isbn))continue
  if(!code&&!brMatch(m.title,term)&&!credit179(m.title,m.author,term))continue
  const wanted=Number(seed.volume||volume220(term).volume),volume=Number(volume220(m.title).volume)
  if(wanted&&volume&&wanted!==volume||!validPrint220(seed,m))continue
  const old=found.get(m.isbn)
  if(old){
   const a=old.meta
   if(!samePrint220(a.title,m.title)||['total','language','publisher','author','release'].some(k=>a[k]&&m[k]&&folded(String(a[k]))!==folded(String(m[k])))){
    found.delete(m.isbn);excluded.add(m.isbn);continue
   }
   for(const k of ['author','publisher','total','release','language'])if(!a[k]&&m[k])a[k]=m[k]
   if(cover&&!old.url)old.url=bookCover994(row.volumeInfo,row.id)
   continue
  }
  found.set(m.isbn,{meta:m,source:'Google Books',...(cover?{url:bookCover994(row.volumeInfo,row.id)}:{})})
 }
 return [...found.values()]
}
async function googleEdition994(app,seed,active=()=>true,cover=false){
 if(!isbnBR(seed?.isbn))return null
 const [row]=await googleRows994(app,seed,active,cover)
 if(!row)return null
 const {total,...meta}=row.meta
 return {...meta,...(total?{total:Number(total)}:{}),...(cover?{cover:row.url||''}:{})}
}
function apiSettings986(app){
 const modal=new Modal(app),body=modal.contentEl
 modal.titleEl.setText('APIs')
 body.addClass('providers986')
 function paint(){
  body.empty()
  for(const source of ['TMDB','IGDB','Google Books']){
   const row=body.createDiv()
   let auth,error=false
   try{auth=readAccess986(app,source)}catch{error=true}
   const name=row.createDiv()
   name.createEl('strong',{text:source})
   const status=error?'Confira o cofre':!auth?'Sem acesso':!secretStore986(app)?'Nesta sessão':auth.worker?'Automático':'Salvo'
   name.createEl('small',{text:status})
    button(row,auth?'Alterar':'Configurar',()=>setup986(app,source,paint))
  }
  const ani=body.createDiv(),name=ani.createDiv()
  name.createEl('strong',{text:'AniList'})
  name.createEl('small',{text:'Anime e Mangá'})
  ani.createEl('small',{text:'Sem chave'})
 }
 paint()
 modal.open()
}
// Contadores da sessão por mídia. Sem termos de busca, perfis ou identificadores.
// A consulta e a prévia devem reconhecer as mesmas variantes de um título.
// Só diferencia homônimos na prévia. O identificador não é um campo a aplicar.
// Consulta de metadados no cadastro, na ficha e no Diagnóstico.
// Uma chave removida durante a busca invalida o resultado daquele aparelho.
async function nativeRows994(app,query,active=()=>true){
 const {format}=query||{},ani=format==='Anime'||format==='Mangá',game=format==='Jogo'
 if(!app||!active()||!ani&&!game&&!['Filme','Série','Minissérie'].includes(format))return []
 const title=clean983(query.title)
 if(!title||/^https?:/i.test(title))return []
 if(ani){
  const rows=await aniChoices993({...query,title},req=>{if(!active())throw Error('Consulta interrompida.');return request552(req,15000,active)})
  return active()?rows:[]
 }
 const source=game?'IGDB':'TMDB',auth=readAccess986(app,source)
 if(!auth)return []
 const valid=()=>active()&&sameAccess986(app,source,auth)
 const request=async opts=>{
  if(!valid())throw Error('Consulta interrompida.')
  if(game&&auth.worker){
   if(opts.workerTitle!==title)throw Error('Título inválido.')
   return accessCall986(source,auth,title,valid)
  }
  if(game)await accessCall986(source,auth,null,valid)
  const delay=(gates983.get(new URL(opts.url).hostname)?.after||0)-Date.now()
  if(delay>0&&delay<=400)await new Promise(ok=>setTimeout(ok,delay+1))
  if(!valid())throw Error('Consulta interrompida.')
  return privateRequest983(opts,valid)
 }
 const rows=await (game?igdb983:tmdb983)({...query,title},auth,request)
 return valid()?rows:[]
}
function gameChoices9816(rows,existing){
 const title=gameKey9816(existing||'')
 if(existing){
  if(!title)return []
  rows=rows.filter(row=>row.names.some(n=>gameKey9816(n)===title))
 }
 if(rows.length<2)return rows
 const used=new Set()
 const choices=[]
 for(const row of rows){
  const {author,release,steamAppId}=row.meta
  const context=steamAppId?'Steam '+steamAppId:''
  const key=JSON.stringify([gameKey9816(row.name),title983(author),release,context])
  if(used.has(key))throw sourceError986('Jogos indistinguíveis. Confira a plataforma, a autoria ou o lançamento.')
  used.add(key)
  choices.push({...row,context})
 }
 return choices
}
// Pesquisa individual, limitada e sem armazenamento de respostas do AniList.
async function aniListRequest993(query,variables,request=request552){
 const opts={url:'https://graphql.anilist.co',method:'POST',contentType:'application/json',body:JSON.stringify({query,variables}),throw:false}
 const res=await request(opts)
 const payload=json552(res),media=payload?.data?.Page?.media
 if(payload?.errors?.length||!Array.isArray(media))throw Error('AniList indisponível')
 return media.filter(r=>r&&typeof r.title==='object'&&r.title).slice(0,12)
}
function aniName993(title,manga){
 const raw=clean983(title)
 return manga?raw.replace(/\s*(?:[-–—,:]\s*)?(?:vol(?:ume)?\.?|n[º°]|#)\s*\d{1,4}\s*$/iu,'').trim():raw
}
async function aniChoices993(query,request=request552){
 const manga=query.format==='Mangá'
 const title=aniName993(query.title,manga)
 if(!title||!manga&&query.format!=='Anime'||!animeKey34(title)||isbnBR(title))return []
 const kind=manga?'MANGA':'ANIME'
 const document='query($title:String!){Page(page:1,perPage:12){media(search:$title,type:'+kind+'){id idMal type format '+(query.covers994?'coverImage{extraLarge large} ':'')+'title{romaji english native} synonyms startDate{year month day} staff(perPage:20,sort:RELEVANCE){edges{role node{name{full}}}} studios(isMain:true){nodes{name}}}}}'
 const media=await aniListRequest993(document,{title},request)
 const wanted=[title,aniName993(query.original,manga)].filter(Boolean).map(animeKey34)
 const rows=[],ids=new Set()
 for(const b of media){
  if(!Number.isSafeInteger(b.id)||b.id<=0||ids.has(b.id)||b.type!==kind)continue
  if(!(manga?['MANGA','ONE_SHOT']:['TV','TV_SHORT','ONA','OVA','SPECIAL']).includes(b.format))continue
  const names=[...new Set([b.title.romaji,b.title.english,b.title.native,...(Array.isArray(b.synonyms)?b.synonyms:[])].map(x=>clean983(x)).filter(Boolean))]
  if(!names.some(x=>wanted.includes(animeKey34(x))))continue
  const name=names[0],year=b.startDate?.year,month=b.startDate?.month,day=b.startDate?.day
  const release=Number.isInteger(year)&&year>=1850&&year<2200?String(year)+(Number.isInteger(month)&&month>=1&&month<=12?'-'+String(month).padStart(2,'0')+(Number.isInteger(day)&&day>=1&&day<=31?'-'+String(day).padStart(2,'0'):''):''):''
  if(!manga&&query.release&&(!release||!release.startsWith(query.release)))continue
  const role=manga?/^(?:story|story\s*(?:&|and)\s*art|storyboard & story|original story|original creator|original work)$/i:/^(?:director|series director)$/i
  const people=[...new Set((Array.isArray(b.staff?.edges)?b.staff.edges:[]).filter(x=>role.test(x?.role?.trim?.())).map(x=>clean983(x.node?.name?.full,100)).filter(Boolean))]
  const studios=(Array.isArray(b.studios?.nodes)?b.studios.nodes:[]).map(x=>clean983(x?.name,100)).filter(Boolean)
  const meta={title:name}
  if(people.length&&people.length<=8)meta.author=people.join('; ')
  if(query.creator&&(!meta.author||!avCredits22(authorsOf(query.creator),meta.author,true)))continue
  // A estreia da obra japonesa não data a edição impressa.
  if(!manga&&release&&validLaunch(release))meta.release=release
  ids.add(b.id)
  const image=query.covers994&&[b.coverImage?.extraLarge,b.coverImage?.large].find(x=>typeof x==='string'&&/^https:\/\/s[0-9]+\.anilist\.co\/file\/anilistcdn\/media\/(?:anime|manga)\/cover\/[a-z]+\/[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp)$/i.test(x))
  rows.push({name,names,source:'AniList',meta,...(query.dates997?{dateId997:b.id}:{}),...(Number.isSafeInteger(b.idMal)&&b.idMal>0?{mal994:b.idMal}:{}),...(image?{url:image}:{}),context:[b.format,year||'',manga?'':studios[0]].filter(Boolean).join(' · ')})
 }
 return rows
}
function sources983(app,h,info,q,finish){
 const ani=['Anime','Mangá'].includes(info.format)
 const game=info.format==='Jogo',source=ani?'AniList':game?'IGDB':'TMDB'
 if(!ani&&!game&&!['Filme','Série','Minissérie'].includes(info.format))return ()=>{}
 const accessOK=auth=>ani||sameAccess986(app,source,auth)
 let dialog,disposed=false
 const trigger=button(q.parentElement||h,source,open984)
 trigger.addClass('source984')
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-label','Consultar '+source)
 function open984(){
 if(disposed||dialog?.contentEl?.isConnected)return
 let auth
 try{auth=ani?{}:readAccess986(app,source)}catch(e){new Notice(e.message);return}
 if(!auth){
  dialog=setup986(app,source,saved=>{dialog=null;if(saved)open984()})
  return
 }
 const modal=dialog=new Modal(app)
 modal.titleEl.setText(source)
 const body=modal.contentEl
 body.addClass('sources983')
 const term=body.createEl('input',{type:'search'})
 term.placeholder='Título'
 term.setAttribute('aria-label','Título para '+source)
 term.value=ani&&info.fields.title?.value?info.fields.title.value:q.value
 const controls=body.createDiv({cls:'controls983'}),msg=body.createEl('small'),results=body.createDiv({cls:'results983'})
 msg.setAttribute('role','status')
 const credits=ani?{ready:async()=>true,close(){}}:credits986(app,body,source)
 let seq=0,closed=false
 const clear=()=>{seq++;results.empty();msg.setText('');go.disabled=false}
 const go=button(controls,'Consultar',search,true)
 go.addClass('query983')
 term.addEventListener('input',clear)
 async function search(){
  if(closed||go.disabled)return
  clear()
  const title=clean983(term.value)
  if(!title)return msg.setText('Informe o título.')
  if(!accessOK(auth))return msg.setText('O acesso mudou. Reabra a consulta.')
  const fields=info.fields,existing=fields.title?.value.trim(),id=seq
  // A prévia exibe dia/mês/ano. As fontes comparam ano, ano-mês ou data ISO.
  const release=launch(fields.release?.value)
  if(!validLaunch(release))return msg.setText('Confira a data de lançamento da ficha.')
  const query={title,format:info.format,release,creator:fields.author?.value.trim(),platform:info.platform983,steamAppId:info.steam983,original:info.original983}
  const active=()=>!closed&&seq===id&&title===clean983(term.value)&&accessOK(auth)
  go.disabled=true;msg.setText('Consultando '+source+'…')
  sourceEvent9818(app,query.format,'search')
  try{
   if(!await credits.ready())throw sourceError986('Créditos do TMDB indisponíveis. Tente novamente.')
   if(!active())return
   let serviceError
   const request=async opts=>{
    try{
     if(!active())throw Error()
     if(game&&auth.worker){
      if(!opts.workerTitle||opts.workerTitle!==title)throw Error()
      return await accessCall986(source,auth,opts.workerTitle,active)
     }
     if(game)await accessCall986(source,auth,null,active)
     const gate=gates983.get(new URL(opts.url).hostname)
     const delay=(gate?.after||0)-Date.now()
     if(delay>0&&delay<=400)await new Promise(ok=>setTimeout(ok,delay+1))
     return await privateRequest983(opts,active)
    }catch(e){if(e.source986)serviceError=e;throw e}
   }
   let rows
   try{rows=ani?await aniChoices993(query):await (game?igdb983:tmdb983)(query,auth,request)}
   catch(e){throw serviceError||e}
   if(!active())return

   let count=0
   const choices=game?gameChoices9816(rows,existing):rows
   for(const row of choices){
    if(!game&&existing&&!row.names.some(n=>ani?animeKey34(n)===animeKey34(aniName993(existing,info.format==='Mangá')):title983(n)===title983(existing)))continue
    const m=row.meta,meta={title:existing||m.title,format:info.format}
    if(!query.creator&&m.author)meta.author=m.author
    if(!query.release&&m.release)meta.release=m.release
    if(row.primary993&&fields.language?.canApplyOriginal993?.(row.primary993))meta.originalLanguage=row.primary993
    if(existing&&!meta.author&&!meta.release&&!meta.originalLanguage)continue
    const pick=button(results,[row.name,row.context,m.author,m.release].filter(Boolean).join(' · '),()=>{
     if(!active())return
     // Os identificadores externos usados na conferência não são gravados.
     assist(app,info,{meta,preview:true,optional983:source},null,()=>{
      if(!closed){modal.close();finish()}
     })
    })
    pick.addClass('pick983')
    count++
   }
   sourceEvent9818(app,query.format,count?'found':'empty')
   msg.setText(count?'':'Sem novos campos confirmados.')
  }catch(e){
   if(active()){
    sourceEvent9818(app,query.format,'error')
    msg.setText(e.source986?e.message:ani?'AniList indisponível. Tente novamente em instantes.':'Consulta indisponível. Confira o acesso em Sistema → APIs.')
   }
  }finally{
   if(!closed&&seq===id){
    go.disabled=false
    if(!accessOK(auth))msg.setText('O acesso mudou. Reabra a consulta.')
   }
  }
 }
 term.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();search()}
 })
 modal.onClose=()=>{
  closed=true;clear();credits.close();auth=undefined
  term.removeEventListener('input',clear)
  dialog=null
 }
 modal.open()
 }
 return ()=>{disposed=true;dialog?.close();trigger.remove()}
}
// FONTES983_END

function metadata121(app,info,booksOnly=false){
 const d=new Modal(app),h=d.contentEl
 d.titleEl.setText(booksOnly?'Buscar ISBN':'Completar Dados')
 h.addClass('meta121')
 const line=h.createDiv(),q=line.createEl('input')
 q.placeholder='Título ou ISBN';q.value=info.query132||info.fields.isbn.value.trim()||info.fields.title.value.trim()
 q.enterKeyHint='search';master(q,'input')
 const find=button(line,'',search);setIcon(find,'search');quiet657(find,'Buscar Dados')
 const close983=booksOnly?null:sources983(app,h,info,q,()=>d.close())
 const msg=h.createEl('small'),out=h.createDiv()
 let seq=0
 d.onClose=()=>{seq++;close983?.()}
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();search()}}
 q.oninput=()=>{seq++;out.empty();msg.setText('Toque na lupa para pesquisar.')}
 async function search(){
 const raw=q.value.trim(),term=booksOnly||coverPlan(info.format,raw).includes('books')?title131(raw,info):raw,id=++seq,code=isbnBR(term)
 out.empty()
 if(!term){msg.setText('Digite o título da obra ou o ISBN.');q.focus();return}
 msg.setText('Procurando edições…')
 if(/^https?:/i.test(term)||!code&&isbnShape130(term))return msg.setText('Confira o título ou o ISBN de 10 ou 13 dígitos.')
 const print220=new Map()
 const seen=new Map(),excluded30=new Set(),report22={}
 let waiting22=true
 const active22=()=>waiting22&&seq===id
 let choosing=false
 async function choose(key){
 if(choosing||seq!==id)return
 choosing=true
 const row=seen.get(key),m=row.meta
 const valid=()=>seq===id&&(!row.snapshot994||row.snapshot994===JSON.stringify([info.fields.title?.value,info.fields.isbn?.value,info.format,info.volume]))
 if(!valid()){choosing=false;return msg.setText('A ficha mudou. Refaça a consulta.')}
 const verifying220=!code&&m.isbn&&(m.total||!m.language&&!m.languageAmbiguous222)?checkPages220(m.isbn):null
 let blob
 if(row.links.length)msg.setText('Carregando a capa da edição…')
 if(row.links.length)try{blob=await preferred261(row.links,{format:info.format,isbn:m.isbn},()=>seq===id,true)}catch{}
 if(verifying220)await comparePages220(seen.get(key)?.meta,verifying220,4500)
 if(seq!==id)return
 choosing=false
 msg.setText('Escolha a edição para conferir os campos.')
 if(!valid())return msg.setText('A ficha mudou. Refaça a consulta.')
 if(!seen.has(key))return msg.setText('A edição diverge entre os catálogos. Confira o ISBN.')
 assist(app,info,{meta:seen.get(key).meta,preview:true,valid994:valid},blob,f=>{info.setCover?.(f);d.close()})
 }
 function add(m,provider,item={}){
 if(!active22()||!m?.title)return
 if(info.format==='Anime'&&m.movie34)return
 if(info.format==='Anime')m={...m,format:'Anime',publisher:m.studio174||m.publisher||''}
 m=import178(m)
 const isbn=isbnBR(m.isbn)
 if(booksOnly&&!isbn&&!issn330(m.issn)&&!info.isbnUnavailable?.()||code&&isbn!==code)return
 if(!code&&book&&!item.br&&!brMatch(m.title,term)&&!credit179(m.title,m.author,term))return
 const requested=volume220(term).volume||info.volume
 const found=volume220(m.title).volume
 if(book&&+requested&&found&&+requested!==+found)return
 const key=isbn||item.identity29||[m.title,m.author,m.release,m.publisher].map(x=>folded(String(x||''))).join('|')
 if(isbn&&book&&!code){
 if(edition30(info.format,m.title,term)<0){
 excluded30.add(isbn)
 seen.get(key)?.b.remove()
 seen.delete(key)
 return
 }
 if(excluded30.has(isbn))return
 }
 let bookData220
 if(book||code){
  if(isbn&&excluded30.has(isbn))return
  const list=isbn?print220.get(isbn)||[]:[]
  if(isbn)print220.set(isbn,list)
  bookData220=reconcile220(list,bookCandidate220(m,provider),{format:info.format,volume:requested})
  if(!bookData220){
   if(isbn)excluded30.add(isbn)
   seen.get(key)?.b.remove();seen.delete(key);return
  }
  Object.assign(m,bookData220)
 }
 const old=seen.get(key)
 const author=info.fields.author?.value.trim(),publisher=info.fields.publisher?.value.trim()
 const match30=book&&!code?edition30(info.format,m.title,term)+(info.format==='Webtoon'&&provider==='MangaDex'&&brWords(m.title)===brWords(term)?300:0):0
 const rank=match30+(book&&!code&&!requested?firstVolume22(term,m.title)*5:0)+(item.rank||Math.min(5,brMatch(m.title,term)||1)*100+(/^978(65|85)/.test(isbn)?10:0))+(book&&author&&credit179('',m.author,author)?120:0)+(book&&publisher&&m.publisher&&folded(case178(publisher,'publisher'))===folded(m.publisher)?30:0)+(book&&found&&+requested===+found?100:0)
 const better=!old||rank>old.rank||item.identity29&&rank===old.rank
 const meta={...m,isbn}
 if(old){
 const merge=better?old.meta:meta,base=better?meta:old.meta
 if(isbn&&precise29(base.release,merge.release))base.release=merge.release
 Object.assign(base,mergeLanguage222([base,merge]))
 for(const k of Object.keys(merge))if(k!=='language'&&!base[k]&&merge[k])base[k]=merge[k]
 }
 const links=[item.url,item.alt].filter(u=>typeof u==='string'&&u.startsWith('https://'))
 const all=[...new Set([...(better?links:[]),...(old?.links||[]),...links,isbn?'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false':null].filter(Boolean))]
 const row=better?{meta,rank,provider}:old
 if(item.snapshot994||old?.snapshot994)row.snapshot994=item.snapshot994||old.snapshot994
 if(bookData220)Object.assign(row.meta,bookData220)
 row.links=all
 seen.set(key,row)
 const b=row.b=old?.b||button(out,'',()=>choose(key))
 b.empty();b.dataset.rank=String(row.rank)
 b.createEl('strong',{text:row.meta.title})
 b.createEl('small',{text:[...new Set([row.meta.author,row.meta.publisher,languages666[row.meta.language],row.meta.release,+row.meta.total>0&&unit(info.format)==='Páginas'?row.meta.total+' págs.':'',isbn].filter(Boolean))].join(' · ')})
 if(better){
 const first=[...out.children].find(e=>+e.dataset.rank<row.rank)
 if(first)out.insertBefore(b,first)
 }
 if(!choosing)msg.setText('Escolha a edição para conferir os campos.')
 }
 const jobs=[]
 if(/^\d{13}$/.test(code))jobs.push(fetchCoverURL('https://brasilapi.com.br/api/isbn/v1/'+code,true).then(b=>isbnBR(b.isbn)===code&&add(brasil220(b,code),'BrasilAPI',{url:b.cover_url})))
 const book=booksOnly||print222(info.format)&&info.format!=='Audiolivro'||coverPlan(info.format,term).includes('books')
 if(book||code){
 const f=info.fields,bound=isbnBR(f.isbn?.value)
 const snapshot=()=>JSON.stringify([f.title?.value,f.isbn?.value,info.format,info.volume])
 const initial=snapshot()
 const activeBook=()=>active22()&&snapshot()===initial
 if((!code||!bound||code===bound)&&(!f.isbn?.value.trim()||bound)){
  const seed={isbn:code||bound,title:code||bound?f.title?.value:term,volume:info.volume,format:info.format,publisher:f.publisher?.value}
  jobs.push(googleRows994(app,seed,activeBook,true).then(rows=>{
   for(const item of rows)if(activeBook())add(item.meta,item.source,{...item,snapshot994:initial})
  }))
 }
 if(!booksOnly&&info.format==='Mangá'&&!f.author?.value.trim()){
  const title=code?f.title?.value:term
  if(title)jobs.push(nativeRows994(app,{title,format:info.format},activeBook).then(rows=>{
   if(!activeBook()||rows.length!==1||!rows[0].meta.author)return
   const meta={title:f.title?.value||term,format:info.format,author:rows[0].meta.author}
   const b=button(out,'',()=>{
    if(seq===id&&initial===snapshot())assist(app,info,{meta,preview:true,optional983:'AniList',valid994:()=>seq===id&&initial===snapshot()},null,()=>d.close())
   })
   b.createEl('strong',{text:meta.title});b.createEl('small',{text:meta.author+' · AniList'})
   msg.setText('Escolha a edição para conferir os campos.')
  }))
 }
 if(code)jobs.push(isbnLibrary220(code).then(rows=>rows.forEach(x=>add(x.meta,x.source,x))))
 jobs.push(lookupBR(term,info.format,active22,item=>add(item.meta,item.source,item)).then(n=>{if(!n)throw Error('Catálogos indisponíveis')}))
 const query=encodeURIComponent(code||term)
 const to13=isbnBR
 // Edições brasileiras verificadas em rocco.com.br/produto/
 // Edição impressa conferida no catálogo da Intrínseca.
 if(code===casas171.isbn||!code&&brMatch(casas171.title,term)>=3||!code&&brWords(term)==='casas estranhas 1')add(casas171,'Intrínseca',{rank:780,br:true})
 const local=[['Jogos Vorazes','9786555321449'],['Em Chamas','9786555321456'],['A Esperança','9786555320756']]
 for(const [title,isbn] of local)if(!code&&brMatch(title,term)||code===isbn)
 add({title,isbn,author:'Suzanne Collins',publisher:'Rocco'},'Catálogo local · Rocco')
 const readEdition=(e,w)=>{
 const ids=[e.isbn_13,e.isbn,e.isbn_10].flat().map(isbnBR).filter(Boolean)
 const isbn=ids.find(i=>/^978(?:85|65)/.test(i))||ids[0]
 if(!isbn||/^\d{13}$/.test(code)&&!ids.includes(code))return
 const one=v=>Array.isArray(v)?v[0]:v
 add({...sourceLanguage222(e.languages??e.language),title:e.title||w.title,author:w.author_name?.join('; '),isbn:ids.includes(code)?code:isbn,publisher:one(e.publishers||e.publisher),release:String(one(e.publish_date)||'').match(/\b\d{4}\b/)?.[0],total:e.number_of_pages},'Open Library')
 }
 jobs.push(fetchCoverURL('https://openlibrary.org/search.json?lang=pt&limit=8&fields=key,title,author_name,editions,editions.key,editions.title,editions.isbn,editions.language,editions.publisher,editions.publish_date&q='+query,true).then(async res=>{
 const extra=[]
 for(const w of res.docs||[]){
 const docs=w.editions?.docs||[]
 for(const e of docs)readEdition(e,w)
 if(extra.length<2&&/^\/works\/OL\d+W$/.test(w.key)&&!docs.some(e=>e.isbn?.length))extra.push(w)
 }
 for(const w of extra){
 if(!active22()||seen.size>=12)return
 const data=await fetchCoverURL('https://openlibrary.org'+w.key+'/editions.json?limit=100',true)
 for(const e of data.entries||[])if(e.languages?.some(l=>l.key==='/languages/por')||brMatch(e.title,term)||/^\d{13}$/.test(code))readEdition(e,w)
 }
 }))
 }
 const family=info.format==='EP'?'Álbum':series(info.format)?'Série':categoryOf(info.format)==='Cinema'?'Filme':info.format
 if(!book&&!code&&Object.values(mediaSources1710).includes(family)){
 const collect=hits=>hits.forEach(hit=>add(hit,hit.source,{...hit,identity29:hit,rank:hit.score}))
 jobs.push(search150({title:term,format:info.format,anime174:info.anime174,steamAppId:info.steam983,platform:info.platform983,release:words1710(term)===words1710(info.fields.title?.value)?info.fields.release?.value:'',author:info.fields.author?.value.trim()},false,active22,false,true,collect,report22,true).then(collect))
 }else if(!booksOnly&&!code)for(const k of coverPlan(info.format,term).filter(k=>!['url','books'].includes(k)))jobs.push(catalog(k,term).then(items=>items.forEach(e=>add(e.meta,coverNames[k],e))))
 await waitSearch22(jobs.map(p=>p.catch(e=>{if(active22())searchFailure22(report22,e)})),active22,report22,20000)
 waiting22=false
 if(seq===id&&!seen.size&&!out.childElementCount){
 if(code&&excluded30.has(code))report22.excluded=true
 const empty=!book&&!code?'Nenhum resultado disponível. Tente o título original ou inclua o ano.':booksOnly?'Nenhuma edição com ISBN encontrado. Tente outro título.':'Nenhuma edição encontrada. Tente outro título ou ISBN.'
 msg.setText(emptySearch22(report22,empty))
 }
 }
 d.open();search()
}


const brHosts={
 dark:['DarkSide','www.darksidebooks.com.br','v'],cia:['Companhia das Letras','www.companhiadasletras.com.br','v'],
 mart:['Martins Fontes Paulista','www.martinsfontespaulista.com.br','v'],cur:['Livrarias Curitiba','www.livrariascuritiba.com.br','v'],
 ant:['Antofágica','www.antofagica.com.br','w'],ro:['Rocco','rocco.com.br','w'],draco:['Draco','editoradraco.com','w'],faro:['Faro Editorial','faroeditorial.com.br','w'],
 rec:['Grupo Record','www.record.com.br','s'],harp:['HarperCollins Brasil','harpercollins.com.br','s'],ale:['Aleph','aleph.com.br','s'],sex:['Sextante','sextante.com.br','s'],ven:['Veneta','veneta.com.br','s'],
 pn:['Pipoca & Nanquim','pipocaenanquim.com.br','h'],pan:['Panini','panini.com.br','h'],intr:['Intrínseca','intrinseca.com.br','h'],
 pop:['NewPOP','www.newpop.com.br','h'],jbc:['JBC','editorajbc.com.br','h']
}
function issn330(value){
 if(typeof value!=='string')return ''
 const n=value.trim().toUpperCase().replace(/[\s-]/g,'')
 if(!/^\d{7}[\dX]$/.test(n)||n==='00000000'||[...n].reduce((a,c,i)=>a+(c==='X'?10:+c)*(8-i),0)%11)return ''
 return n.slice(0,4)+'-'+n.slice(4)
}
function isbnBR(value){
 const n=String(value||'').replace(/[\s.\-]/g,'').toUpperCase()
 if(!n.startsWith('9790')&&/^97[89]\d{10}$/.test(n)&&[...n].reduce((a,v,i)=>a+v*(i%2?3:1),0)%10===0)return n
 if(!/^\d{9}[\dX]$/.test(n)||[...n].reduce((a,v,i)=>a+(v==='X'?10:+v)*(10-i),0)%11)return ''
 const p='978'+n.slice(0,9)
 return p+(10-[...p].reduce((a,v,i)=>a+v*(i%2?3:1),0)%10)%10
}
const brWords=t=>folded(t).replace(/\bvol\s+\.(?=\s*\d)/g,'vol.').replace(/\bvol(?:ume)?\.?\s*(?=\d)/g,' ').replace(/\b0+(?=\d)/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function related171(a,b){
 const clean=x=>brWords(x).replace(/^(?:a|o|os|as|the|an) /,'').replace(/ (?:edicao (?:especial|de luxo|ilustrada)|capa dura|com brinde)$/,'')
 const x=clean(a),y=clean(b)
 if(!x||!y)return false
 if(x===y)return true
 if(String(x.match(/\d+/g))!==String(y.match(/\d+/g)))return false
 const base=t=>clean(folded(t).split(/:|\s+[-–—]\s+/)[0])
 return x.length>=4&&x===base(b)||y.length>=4&&y===base(a)
}
function credit179(title,author,query,terms){
 if(!author||!query)return 0
 const tokens=v=>folded(v).replace(/\bvol(?:ume)?\.?\s*(?=\d)/g,' ').replace(/\b0+(?=\d)/g,'').match(/[\p{L}\p{N}]+/gu)||[]
 terms=terms||tokens(query)
 const by=new Set(tokens(author))
 if(!terms.some(w=>by.has(w)&&!/^(a|o|da|de|do|dos|das|e|por|the|of|and)$/.test(w)))return 0
 const book=new Set(tokens(title))
 return terms.every(w=>by.has(w)||book.has(w)||/^(a|o|as|os|da|de|do|dos|das|e|por)$/.test(w))?4:0
}

// Compara edições e créditos apenas durante a consulta. Nenhum dado auxiliar vai para a ficha.
function volume220(raw){
 const title=String(raw||'').replace(/\s*\((?:manwha|manhwa|webtoon|mangá)\)\s*/gi,' ').trim()
 const v=volume150(title)
 if(v.volume)return v
 const a=title.match(/^(.+?)\s*(?:[–—,:-]\s*)?(?:\bvol(?:ume)?\.?\s*|#|\s+)(\d{1,3})\s*[–—,:-]\s*(.+)$/i)
 if(!a||!+a[2])return {}
 const suffix=a[3].replace(/\s*[:–—-]\s*edição brasileira$/i,'').trim()
 return {collection:a[1].trim()+(/^edição brasileira$/i.test(suffix)?'':' - '+suffix),volume:String(+a[2])}
}
function imprint220(value){
 const key=signature30(case178(String(value||'').replace(/\s*\*+$/,'').trim(),'publisher').replace(/^editora\s+|\s+editora$/gi,''))
 return ({japoramaeditoraecomunicacao:'jbc',jbcdobrasil:'jbc',paninicomics:'panini',quadrinhosnacia:'companhiadasletras'})[key]||key
}
function credit220(value,publisher,flat=false){
 const pieces=authorsOf(value).flatMap(n=>n.split(/\s*[|]\s*/))
 const names=[]
 for(let piece of pieces){
  piece=brText(piece).replace(/\s*(?:[–—-]|,|\/)\s*(?:tradução|tradutor(?:a|es)?|ilustraç(?:ão|ões)|ilustrador(?:a|es)?|prefácio)\s*(?:de\s+|:\s*).+$/i,'').replace(/^(?:autor(?:es|a)?|writer)\s*:\s*/i,'').trim()
  if(!piece||!/[\p{L}]/u.test(piece))continue
  if(/\b(traducao|tradutores?|tradutoras?|tradutor|translator|translated by|ilustrador(?:a|es)?|ilustracao|ilustracoes|revisao|revisor|diagramacao|preparacao|adaptacao|organizador(?:a|es)?|prefacio|editora|editorial|publisher|ltda|varios autores|diversos|autores diversos)\b/.test(folded(piece))||/\b(?:trad|ilust|org|ed)\.(?:\s|\)|$)/i.test(piece))continue
  if(imprint220(piece)===imprint220(publisher)||brands30.has(signature30(piece)))continue
  const n=case178(piece,'author')
  if(!names.some(o=>signature30(o)===signature30(n)))names.push(n)
 }
 // Uma lista agregada de colaboradores não discrimina quem escreveu a obra.
 return flat&&pieces.length>1?'':names.join('; ')
}
function brasil220(b,id){
 return {...sourceLanguage222([b.language,b.idioma]),title:b.title,isbn:id,publisher:b.publisher,author:credit220(b.authors,b.publisher,true),release:String(b.year||''),total:b.page_count,categories:b.subjects}
}
function bookstoreCredit220(x,shop){
 const values=v=>[v].flat().filter(t=>typeof t==='string').join('; ')
 const names=values(x['Autor 1'])||values(x.Autor)||values(x['Autor para link'])
 const identity=t=>brWords(t).split(' ').sort().join(' ')
 const translators=new Set(authorsOf(credit30(values(x.Tradutor)||values(x['Tradutor para link']))).map(identity))
 return authorsOf(shop==='mart'?credit30(names):names).filter(n=>!translators.has(identity(n))).join('; ')
}
async function isbnLibrary220(id){
 const b=await fetchCoverURL('https://openlibrary.org/isbn/'+id+'.json',true)
 if(!b?.title||![b.isbn_13,b.isbn_10].flat().some(x=>isbnBR(x)===id))return []
 const pages=Number(b.number_of_pages),total=Number.isSafeInteger(pages)&&pages>0&&pages<=99999?pages:undefined
 const lang=sourceLanguage222(b.languages??b.language)
 const release=published552(b.publish_date)
 if(!total&&!lang.language&&!lang.languageAmbiguous222&&!release)return []
 return [{source:'Open Library',meta:{title:b.title,isbn:id,publisher:b.publishers?.[0],total,...lang,...(release?{release}:{})}}]
}
function checkPages220(id){
 // A edição descoberta pelo título pode reunir reimpressões com paginações diferentes.
 return isbnLibrary220(id).then(rows=>rows[0]?.meta).catch(()=>null)
}
async function comparePages220(m,job,limit){
 let timer
 try{
  const b=await Promise.race([job,new Promise(r=>timer=setTimeout(r,limit))])
  if(b&&m&&isbnBR(m.isbn)===b.isbn&&samePrint220(b.title,m.title)){
   if(b.total&&Number(m.total)!==b.total)m.total=undefined
   Object.assign(m,mergeLanguage222([m,b]))
  }
 }finally{clearTimeout(timer)}
}
function proseMismatch220(fmt,m){
 return ['Livro','Poesia','Conto'].includes(fmt)&&(/\b(em quadrinhos|graphic novels?|adaptacao em manga|em manga|comic books?|manhwa|manwha)\b/.test(brWords(m.title))||/\b(quadrinhos?|graphic novels?|mangas?|manhwa|manwha|webtoon|comics?)\b/.test(brWords([m.subtitle,m.categories].flat().join(' ')))||['Quadrinho','Graphic novel','Mangá','Webtoon'].includes(m.format))
}
function samePrint220(a,b){
 const x=volume220(a),y=volume220(b)
 if(x.volume&&y.volume&&x.volume!==y.volume)return false
 return related171(x.collection||a,y.collection||b)
}
function validPrint220(seed,m){
 const fmt=seed.format
 if(proseMismatch220(fmt,m))return false
 const expected=Number(seed.volume||volume220(seed.title).volume),found=Number(m.volume||volume220(m.title).volume)
 if(expected&&found&&expected!==found)return false
 if(seed.isbn&&seed.title&&!samePrint220(seed.title,m.title))return false
 if(seed.publisher&&m.publisher&&imprint220(seed.publisher)!==imprint220(m.publisher))return false
 return true
}
function bookCandidate220(m,source){
 const flat=['BrasilAPI','Google Books','Open Library'].includes(source)
 const weight=flat?0:source==='Livrarias Curitiba'?1:source==='Martins Fontes Paulista'?2:3
 const author=credit220(m.author,m.publisher,flat)
 const total=/^[1-9]\d{0,4}$/.test(m.total)?+m.total:undefined
 const title=String(m.title||'').replace(/\s+[–—-]\s+(?:tradução|ilustrações|prefácio)\s+(?:de|por)\s+.+$/i,'').trim()
 return {...m,title,author,total,source,weight}
}
function reconcile220(bucket,candidate,seed){
 // Cada origem contribui uma vez, ainda que sua resposta esteja também em cache.
 if(!bucket.some(x=>x.source===candidate.source&&['title','publisher','author','total','release','language','languageAmbiguous222'].every(k=>x[k]===candidate[k])))bucket.push(candidate)
 const ordered=bucket.slice().sort((x,y)=>y.weight-x.weight||Number(!!y.author)-Number(!!x.author)||String(x.source).localeCompare(String(y.source)))
 const best=ordered[0]
 if(ordered.some(x=>proseMismatch220(seed.format,x)))return null
 const numbered=new Set(ordered.map(x=>Number(x.volume||volume220(x.title).volume)).filter(Boolean))
 if(numbered.size>1||!validPrint220(seed,best))return null
 const sources=ordered.filter(x=>x.weight>0)
 if(sources.some(x=>!samePrint220(x.title,best.title)))return null
 const publishers=new Set(sources.map(x=>imprint220(x.publisher)).filter(Boolean))
 if(publishers.size>1)return null
 const publisher=ordered.find(x=>x.publisher)?.publisher||''
 const candidates=ordered.map(x=>({...x,author:credit220(x.author,publisher)})).filter(x=>x.author)
 const key=n=>brWords(n).split(' ').filter(v=>!['da','de','do','dos','das'].includes(v)).sort().join(' ')
 let author=candidates[0]?.author||''
 const by=new Set(authorsOf(author).map(key))
 if(candidates.some(x=>x.weight===candidates[0].weight&&authorsOf(x.author).some(n=>!by.has(key(n)))))author=''
 // Recupera partículas do nome por extenso só se os demais componentes coincidirem.
 if(author&&by.size===1){
  const full=ordered.map(x=>x.title?.split(/\s+[–—-]\s+/).at(-1)).find(x=>x&&by.has(key(x))&&x.length>author.length&&/\b(das?|dos?|de)\b/i.test(x))
  if(full)author=full
 }
 const counts=new Map()
 for(const x of ordered)if(x.total){
  if(!counts.has(x.total))counts.set(x.total,new Set())
  counts.get(x.total).add(x.source)
 }
 const agreed=[...counts].filter(([,set])=>set.size>=2)
 const total=counts.size===1?[...counts.keys()][0]:agreed.length===1&&ordered.filter(x=>x.total&&x.total!==agreed[0][0]).every(x=>!x.weight)?agreed[0][0]:undefined
 const dates=ordered.map(x=>x.release).filter(x=>x&&validLaunch(x)).sort((a,b)=>b.length-a.length)
 const release=dates.every(x=>dates[0].startsWith(x))?dates[0]||'':''
 return {title:best.title,author,publisher,total,release,...mergeLanguage222(ordered.filter(x=>x===best||samePrint220(x.title,best.title)))}
}


const printSources220=new WeakMap()
function jbcCredit220(html){
 const list=html.match(/<strong>\s*Autoria:\s*<\/strong>\s*<span>([\s\S]*?)<\/span>/i)?.[1]||''
 const authors=[]
 const rest=list.replace(/<a\b[^>]*href="(?:https:\/\/editorajbc\.com\.br)?\/perfil\/[^"]+"[^>]*>([^<]+)<\/a>/gi,(_,name)=>{
  authors.push(brText(name))
  return ''
 })
 if(!authors.length||brText(rest).replace(/\be\b|[\s,;&]/gi,''))return ''
 return credit220(authors,'JBC')
}
// Na ausência da edição, a autoria é o único dado compartilhável.
function sharedPrintCredit220(m,results){
 if(!m.title||m.isbn||m.creator&&authorsOf(m.creator).length||m.type!=='work')return ''
 const v=volume220(m.title),base=brWords(v.collection||m.title),n=Number(m.volume||v.volume||0)
 if(base.length<5||!/[a-z]/.test(base)||v.volume&&+v.volume!==n)return ''
 const exact=results.filter(h=>{
  const w=volume220(h.title)
  return brWords(w.collection||h.title)===base&&Number(w.volume||h.volume||0)===n&&
   (!w.volume||!h.volume||Number(h.volume)===+w.volume)&&!proseMismatch220(m.format,h)&&release25(h)<=0
 })
 const signature=name=>authorsOf(name).map(a=>folded(a).split(/\s+/).filter(p=>!['de','das','dos','da','do'].includes(p)).join(' ')).sort().join(';')
 const print=exact.filter(h=>isbnBR(h.isbn)&&h.publisher&&h.author&&h.source&&credit220(h.author,h.publisher)===h.author)
 if(m.format==='Mangá'&&imprint220(m.publisher)==='jbc'){
  const publisher=exact.filter(h=>h.source==='JBC'&&imprint220(h.publisher)==='jbc'&&h.format==='Mangá'&&h.author)
  return publisher.length&&[...publisher,...print].every(h=>signature(h.author)===signature(publisher[0].author))?publisher[0].author:''
 }
 if(!['Poesia','Conto','Livro'].includes(m.format)||n)return ''
 if(print.some(h=>h.format&&h.format!=='Livro'&&h.format!==m.format||authorsOf(h.author).length!==1||/[&|]/.test(h.author)||!signature(h.author)))return ''
 const origins=print.flatMap(h=>printSources220.get(h)?.filter(x=>x.author&&signature(x.author)===signature(h.author)&&x.source).map(x=>x.source)||[h.source])
 if(new Set(print.map(h=>isbnBR(h.isbn))).size<3||new Set(print.map(h=>imprint220(h.publisher))).size<3||new Set(origins).size<2)return ''
 if(new Set(print.map(h=>signature(h.author))).size!==1)return ''
 const votes=new Map()
 for(const h of print)votes.set(h.author,(votes.get(h.author)||0)+1)
 return [...votes].sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length)[0][0]
}

function credit30(raw){
 return brText(raw).split(/[;|]/).map(a=>{
 const m=a.trim().match(/^([^,/&|]+),\s*([^,/&|]+)$/)
 return m&&!/^(?:jr\.?|filho|neto|iii?|iv)$/i.test(m[2])?m[2].trim()+' '+m[1].trim():a.trim()
 }).join('; ')
}
function edition30(format,title,q){
 const t=brWords(title)
 if(['Conto','Poesia','Livro'].includes(format)&&/\b(em quadrinhos|graphic novel|adaptacao em manga)\b/.test(t)&&!/(quadrinho|graphic novel|manga)/.test(brWords(q)))return -400
 return t===brWords(q)?190:0
}
function brMatch(title,term){
 const a=brWords(title),b=brWords(term)
 if(!a||!b)return 0
 if(a===b)return 6
 const t=' '+a+' '
 if(t.includes(' '+b+' '))return a.startsWith(b+' ')?5:4
 const words=b.split(' ').filter(w=>!['a','o','as','os','e','do','de','da','dos','das'].includes(w))
 return words.length&&words.every(w=>t.includes(' '+w+' '))?3:related171(title,term)?2:0
}
const brText=x=>String(x??'').replace(/<[^>]*>/g,' ').replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(Math.min(1114111,parseInt(n.replace(/^x/i,''),/^x/i.test(n)?16:10)))).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()
const brCache=new Map()
async function brazil130(k,term){
 const key=k+'|'+term
 const hit=brCache.get(key)
 if(hit&&hit.until>Date.now())return hit.job
 const job=source130(k,term)
 brCache.set(key,{until:Date.now()+300000,job})
 if(brCache.size>80)brCache.delete(brCache.keys().next().value)
 try{const rows=await job,entry=brCache.get(key);if(entry?.job===job)entry.rows=rows;return rows}catch(e){brCache.delete(key);throw e}
}
async function source130(k,term){
 const [label,host,kind]=brHosts[k],base='https://'+host
 if(coverPause.get(host)>Date.now())throw Error('Em pausa')
 const code=isbnBR(term),q=encodeURIComponent(code||term),items=[]
 const get=(path,mode=true)=>fetchCoverURL(base+path,mode)
 function put(title,url,id,author,publisher,year,total,alt,verifiedMatch=0,detail220={}){
  title=brText(title).replace(/\s*\+\s*brindes? exclusivos?.*$/i,'')
  const isbn=isbnBR(id),match=code?Number(isbn===code)*7:verifiedMatch||brMatch(title,term)||credit179(title,author,term)
  if(!title||!match||!url)return
  const multi=k==='mart'||k==='cur'
  if(multi&&isbn&&!/^978(65|85)/.test(isbn))return
  const src=new URL(url,base)
  if(src.protocol!=='https:')return
  const release=launch(String(year||'').replace(/\./g,'/'))
  const meta={title,isbn,...detail220,author:credit220(author,publisher||(!multi?label:'')),publisher:case178(brText(publisher||(!multi?label:'')),'publisher'),release:release&&validLaunch(release)?release:'',total:/^[1-9]\d{0,4}$/.test(total)?Number(total):undefined}
  items.push({meta,br:true,source:label,name:[title,meta.publisher!==label?meta.publisher:'',isbn].filter(Boolean).join(' · '),url:src.href,alt,rank:match*100+(multi?0:30)+(isbn?15:0)+(meta.author?3:0)+(meta.total?2:0)})
 }
 if(kind==='v'){
  const endpoint='/api/catalog_system/pub/products/search?'
  let rows=await get(endpoint+'ft='+q)
  if(code&&['mart','dark'].includes(k)&&!rows.some(x=>(isbnBR(x.items?.[0]?.ean)||isbnBR(x.ISBN?.[0]))===code)){
   try{rows=rows.concat(await get(endpoint+'fq=alternateIds_Ean:'+code))}catch{}
  }
  if(!code&&k==='dark'&&!rows.length){
   const short=brWords(term).split(' ').filter(w=>w.length>=4).slice(0,2).join(' ')
   if(short&&short!==term)try{rows=await get(endpoint+'ft='+encodeURIComponent(short))}catch{}
  }
  for(const x of rows){
   const field=n=>x[n]?.[0],sku=x.items?.[0],id=isbnBR(sku?.ean)||isbnBR(field('ISBN'))
   if(!id&&k==='dark'||/importado/i.test(field('Tipo item')||'')||isbnBR(field('ISBN'))&&isbnBR(sku?.ean)&&isbnBR(field('ISBN'))!==isbnBR(sku.ean))continue
   put(x.productName,sku?.images?.[0]?.imageUrl,id,bookstoreCredit220(x,k),
    k==='dark'?label:k==='cur'?field('Editora')?.replace(/ LV$/,''):x.brand,
    publication552(x),field('Páginas')||field('Número de páginas')||field('Número de Páginas'),null,0,{subtitle:field('Subtítulo'),categories:x.categories,...sourceLanguage222([x.Idioma,x['Idioma da edição'],x['Idioma do livro']])})
  }
 }else if(kind==='w'){
  const rows=await get('/wp-json/wc/store/v1/products?'+(code?'sku=':'search=')+q)
  for(const x of rows){
   const field=n=>x.attributes?.find(a=>a.name===n)?.terms?.[0]?.name
   put(x.name,x.images?.[0]?.src,isbnBR(x.sku)||field('ISBN'),field('Autor'),field('Selo editorial'),field('Data de publicação'),field('Quantidade de páginas'),null,0,sourceLanguage222(x.attributes?.filter(a=>/^idioma(?: da edição| do livro)?$/i.test(a.name)).flatMap(a=>a.terms?.map(t=>t.name)||[])))
  }
 }else if(kind==='s'){
  const rows=(await get('/search/suggest.json?q='+q)).resources.results.products
  for(const x of rows.filter(x=>code||brMatch(x.title,term)).slice(0,4)){
   let id=isbnBR(x.image?.match(/(?:^|\D)(97[89]\d{10})(?!\d)/)?.[1])
   const path=x.url?.split('?')[0]
   if(!id&&/^\/products\/[\w-]+$/.test(path)&&items.length<2)try{
    const v=(await get(path+'.js')).variants||[]
    const ids=[...new Set(v.map(i=>isbnBR(i.barcode)||isbnBR(i.sku)).filter(Boolean))]
    if(ids.length===1)id=ids[0]
   }catch{}
   put(x.title,x.image,id)
  }
 }else{
  const attr=(t,n)=>brText(t.match(new RegExp('(?:^|\\s)'+n+'="([^"]*)"','i'))?.[1])
  const meta=(s,n)=>attr(s.match(new RegExp('<meta[^>]*property="og:'+n+'"[^>]*>','i'))?.[0]||'','content')
  const page=path=>get(path,'html')
  if(k==='jbc'){
   const slug=brWords(term).replace(/ /g,'-'),vol=slug.match(/-(?:vol(?:ume)?-)?(\d+)$/)
   if(!code&&slug){
    const name=vol?slug.slice(0,vol.index):slug
    const s=await page('/mangas/colecao/'+name+'/vol/'+name+'-'+(vol?.[1]||'1').padStart(2,'0')+'/')
    put(meta(s,'title').replace(/ - Mangás JBC.*/i,''),meta(s,'image'),s.match(/ISBN:<\/strong>\s*<span>([^<]+)/)?.[1],jbcCredit220(s),label,null,null,null,0,{format:'Mangá'})
   }
  }else if(k==='pop'){
   const s=await page('/?s='+encodeURIComponent(term.replace(/\s+(?:vol(?:ume)?\.?\s*)?\d+$/i,'')))
   for(const m of [...s.matchAll(/class="artigo-titulo"><a href="https:\/\/www\.newpop\.com\.br(\/[\w-]+\/)">([^<]+)/g)].filter(m=>brMatch(brText(m[2]),term)).slice(0,2)){
    try{const t=await page(m[1]);put(m[2],t.match(/<img src="(https:\/\/www\.newpop\.com\.br\/wp-content\/uploads\/[^"]+)"/)?.[1],t.match(/ISBN:\s*([\d -]+)/)?.[1])}catch{}
   }
  }else{
   const s=await page((k==='intr'?'/?s=':'/catalogsearch/result/?q=')+q)
   const pnDetails=html=>({
 author:brText(html.match(/class="p_autor">([\s\S]*?)<\/div>/)?.[1]).replace(/^por\s+/i,'').replace(/,\s+/g,'; '),
 pages:brText(html.match(/class="p_ficha_tecnica">([\s\S]*?)<\/div>/)?.[1]).match(/(\d+)\s+páginas/i)?.[1],
 id:isbnBR(html.match(/itemprop="sku">([^<]+)/)?.[1])
 })
 let budget=3
 if(k==='pn'&&meta(s,'title')){
    const id=isbnBR(s.match(/itemprop="sku">([^<]+)/)?.[1])
    const detail=pnDetails(s)
    put(meta(s,'title'),id?base+'/media/catalog/product/9/7/'+id+'.main.jpg':meta(s,'image'),id,detail.author,null,null,detail.pages,meta(s,'image'),detail.author&&brMatch(meta(s,'title')+' '+detail.author,term))
   }
   for(const m of s.matchAll(/<img\s[^>]{0,5000}>/gi)){
    const t=m[0],url=attr(t,'src'),title=attr(t,'alt')
    if(k==='intr'){if(url.includes('/uploads/')&&t.includes('attachment-full'))put(title,url);continue}
    if(!t.includes('product-image-photo'))continue
    if(k==='pan'){put(title,attr(t,'srcset').split(' ')[0]||url,null,null,null,null,null,url);continue}
    const part=s.slice(m.index,m.index+6000).split('product-image-photo')[1]?.split('product-item-info')[0]||''
    let id=isbnBR(part.match(/data-product-sku="(\d+)"/)?.[1])
    const match=brMatch(title,term)
    let detail={}
    const path=part.match(/class="product-item-link"[^>]*href="https:\/\/pipocaenanquim\.com\.br(\/[\w/-]+\.html)"/)?.[1]
    if(!code&&path&&budget>0&&(match||brMatch(term,title))){
     budget--
     try{
      const html=await page(path),d=pnDetails(html)
      if(d.id&&(!id||id===d.id)&&brWords(meta(html,'title'))===brWords(title)){detail=d;id=d.id}
     }catch{}
    }
    const byline=detail.author&&brMatch(title+' '+detail.author,term)
    put(title,id?base+'/media/catalog/product/9/7/'+id+'.main.jpg':url,id,detail.author,null,null,detail.pages,url,match||byline)
   }
  }
 }
 return items.sort((a,b)=>b.rank-a.rank)
}
function title131(term,info){
 const full=brWords(term),name=brWords(info.name)
 const creator=info.fields?.author?.value||info.creator||''
 if(name&&name!==full&&creator.split(';').some(v=>{
 const a=brWords(v)
 return a&&(full===name+' '+a||full===a+' '+name)
 }))return info.name.trim()
 return term
}
async function lookupBR(term,format,alive,receive){
 for(const hit of index132(term))if(alive())receive(hit)
 const code=isbnBR(term)
 if(code)for(const entry of brCache.values()){
  if(entry.until>Date.now()&&entry.rows)for(const item of entry.rows)if(item.meta.isbn===code&&alive())receive({...item,rank:700+item.rank%100})
 }
 const comics=['Mangá','Quadrinho','Webtoon'].includes(format)
 const sources=code?'dark cia mart cur ant ro pn rec harp ale sex faro draco ven':comics?'pn mart cur pan pop jbc ven dark cia ro ant draco':'dark cia mart cur ant ro pn rec harp ale intr sex faro draco ven'
 const keys=sources.split(' ')
 let answered=0
 async function worker(){
  while(keys.length&&alive()){
   const k=keys.shift()
   let results
   try{results=await brazil130(k,term);answered++}catch{continue}
   if(!alive())return
   for(const item of results)receive(item)
  }
 }
 await Promise.all(Array.from({length:4},worker))
 return answered
}

function isbnShape130(t){return /^(?:\d{9}[\dxX]|\d{13})$/.test(t.replace(/[\s.-]/g,''))}

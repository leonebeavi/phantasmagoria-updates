const VERSION140='10.3.17',DEFAULT140='leonebeavi/phantasmagoria-updates'
let local132=[],editions132=new Map(),names132=[]
const root140=d=>d.app.vault.configDir
const cat140=d=>root140(d)+'/phantasmagoria-catalogo.json'
const core140=d=>root140(d)+'/plugins/phantasmagoria-core/'
const file140=async(ad,p)=>await ad.exists(p)?ad.read(p):null
async function verified140(ad,p,s){
 if(s===null){if(await ad.exists(p))await ad.remove(p)}else await ad.write(p,s)
 if(await file140(ad,p)!==s)throw Error('Falha ao conferir '+p)
}
function valid140(x){
 if(!x||x.schema!==1||!Array.isArray(x.rows)||!x.rows.length)throw Error('Índice vazio ou incompatível.')
 const seen=new Set()
 for(const r of x.rows){
 if(!Array.isArray(r)||!r[0]||!r[2]||!/^https:\/\//.test(r[3])||!r[1]||isbnBR(r[1])!==r[1]||seen.has(r[1])||r.some(v=>!['string','number'].includes(typeof v)))throw Error('Registro inválido no catálogo.')
 seen.add(r[1])
 }
 return x
}
function use140(d,data){
 valid140(data)
 const rows=data.rows.map(([title,isbn,publisher,url,author,release,total,alt,format])=>({
 meta:{title,isbn,publisher,author,release,total,format:media.includes(format)?format:undefined},norm:brWords(title),url,alt,br:true,source:publisher+' · Índice BR',name:title+' · '+isbn
 }))
 local132=rows;editions132=new Map(rows.map(x=>[x.meta.isbn,x]));delete data.art
 names132=[...new Set(rows.map(x=>brWords(x.meta.publisher)).concat(['dark side','editora darkside','pipoca e nanquim','record','veneta','aleph','harpercollins']))].filter(Boolean).sort((a,b)=>b.length-a.length)
 d.catalog140=data;brCache.clear()
}
function extract140(js){
 const start='const records132=',a=js.indexOf(start),b=js.indexOf('\nconst garBytes132=',a)
 if(a<0||b<0)return
 const rows=JSON.parse(js.slice(a+start.length,b))
 const url=js.match(/const pnLagURL='([^']+)'/)?.[1]
 if(url){
 rows.push(['A Lagarta','9786554481977','Pipoca & Nanquim',url,'Suehiro Maruo; Ranpo Edogawa','',148])
 }
 return valid140({schema:1,rows})
}
async function backups140(d){
 const dir=root140(d)
 return (await d.app.vault.adapter.list(dir)).files.filter(p=>p.startsWith(dir+'/')&&/^phantasmagoria-backup-\d+\.json$/.test(p.slice(dir.length+1))).sort().reverse()
}
async function load140(d){
 const ad=d.app.vault.adapter,p=cat140(d)
 const raw=await file140(ad,p)
 if(raw!==null){try{use140(d,JSON.parse(raw));return}catch{
 const safe=valid140(JSON.parse(await ad.read(p+'.bak')))
 await verified140(ad,p+'.danificado',raw)
 await verified140(ad,p,JSON.stringify(safe));use140(d,safe);new Notice('Catálogo recuperado do backup.');return
 }}
 let seed
 const copy=await file140(ad,p+'.bak')
 if(copy)try{seed=valid140(JSON.parse(copy))}catch{}
 if(!seed) for(const path of await backups140(d)){
 try{const js=JSON.parse(await ad.read(path)).find(x=>x.path===core140(d)+'main.js')?.before
 if(js&&(seed=extract140(js)))break}catch{}
 }
 if(!seed){
 const note=await file140(ad,'Phantasmagoria-1.4.0-Instalador.md')
 if(note)seed=extract140(JSON.parse(note.split('phantasmagoria-update\n')[1].split('\n```')[0]).files.find(x=>x.path===core140(d)+'main.js').before)
 }

 if(!seed)throw Error('Mantenha a nota de instalação na raiz e reinicie para importar o catálogo.')
 const data=JSON.stringify(seed)
 await verified140(ad,p+'.bak',data)
 await verified140(ad,p,data);use140(d,seed)
}
const feeds140=['dark','pn','ro','ant','rec','harp','ale','sex','ven']
function page140(k,n){
 const [,host,kind]=brHosts[k],site='https://'+host
 if(kind==='v')return site+'/api/catalog_system/pub/products/search?O=OrderByReleaseDateDESC&_from='+((n-1)*50)+'&_to='+(n*50-1)
 if(kind==='w')return site+'/wp-json/wc/store/v1/products?per_page=100&orderby=date&order=desc&page='+n
 if(kind==='s')return site+'/products.json?limit=250&page='+n
 return site+'/'+(n%2?'mangas':'quadrinhos')+'.html?p='+Math.ceil(n/2)
}
function date143(year){
 const value=launch(String(year||'').replace(/\./g,'/').split('T')[0])
 return validLaunch(value)?value:value.match(/\b(?:19|20)\d\d\b/)?.[0]||''
}
function publication552(x){
 const ds=[]
 for(const name of ['Lançamento','Data de publicação','Publicação','Ano de publicação']){
  const v=Array.isArray(x[name])?x[name][0]:x[name]
  const d=internalDate320(String(v||'').replace(/\./g,'/').split('T')[0])
  if(d)ds.push(d)
 }
 const best=ds.sort((a,b)=>b.length-a.length)[0]
 return best&&ds.every(d=>best.startsWith(d))?best:''
}
function parse140(k,data){
 const [label,host,kind]=brHosts[k],rows=[]
 function add(t,i,url,author='',publisher='',year='',pages='',alt=''){
 const title=brText(t).replace(/\s*\+\s*brindes?\b.*/i,''),isbn=isbnBR(i)
 if(!title||!/^978(65|85)/.test(isbn)||!url||/^(brinde|caderno|marcador)\b/i.test(title))return
 let u;try{u=new URL(url,'https://'+host)}catch{return}
 if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^[\d.]+$/.test(u.hostname))return
 rows.push([title,isbn,brText(publisher)||label,u.href,brText(author),date143(year),/^[1-9]\d{0,3}$/.test(pages)?+pages:'',alt])
 }
 if(kind==='h'){
 for(const part of data.split('product-image-photo').slice(1)){
 const id=part.match(/data-product-sku="(\d+)"/)?.[1]
 add(part.match(/class="product-item-link"[^>]*>([^<]+)/)?.[1],id,'https://'+host+'/media/catalog/product/9/7/'+id+'.main.jpg','','','','',part.match(/\bsrc="(https:\/\/pipocaenanquim\.com\.br\/[^"]+)"/)?.[1]||'')
 }
 }else for(const x of kind==='s'?data.products:data){
 if(kind==='v'){
 const sku=x.items?.[0]
 if(isbnBR(x.ISBN?.[0])&&isbnBR(sku?.ean)&&isbnBR(x.ISBN[0])!==isbnBR(sku.ean))continue
 add(x.productName,isbnBR(x.ISBN?.[0])||sku?.ean,sku?.images?.[0]?.imageUrl,bookstoreCredit220(x,k),'',publication552(x),x['Páginas']?.[0])
 }else if(kind==='w'){
 const attr=n=>x.attributes?.find(a=>a.name===n)?.terms?.[0]?.name
 add(x.name,isbnBR(attr('ISBN'))||x.sku,x.images?.[0]?.src,attr('Autor'),attr('Selo editorial'),attr('Data de publicação'),attr('Quantidade de páginas'))
 }else{
 const url=x.images?.[0]?.src,id=url?.match(/(?:^|\D)(978(?:65|85)\d{8})(?!\d)/)?.[1]
 const sku=isbnBR(x.variants?.[0]?.barcode)||isbnBR(x.variants?.[0]?.sku)
 if(id&&sku&&id!==sku)continue
 add(x.title,sku||id,url,'',['rec','sex'].includes(k)?label:x.vendor)
 }
 }
 return rows
}
async function save140(d,data,old){
 const ad=d.app.vault.adapter,p=cat140(d),s=JSON.stringify(valid140(data))
 if(await file140(ad,p)!==old)throw Error('Catálogo alterado. Reinicie e tente novamente.')
 if(old!==null){const prev=valid140(JSON.parse(old));if(JSON.stringify(prev.rows)!==JSON.stringify(data.rows)||!await ad.exists(p+'.bak'))await verified140(ad,p+'.bak',old)}
 if(await file140(ad,p)!==old)throw Error('Catálogo alterado durante a cópia.')
 try{await verified140(ad,p,s)}catch(e){await verified140(ad,p,old);throw e}
 use140(d,data)
}
const count140=n=>n===1?'1 nova edição':n+' novas edições'
function supplement143(data){
 const seen=new Set()
 if(data?.schema!==1||!Number.isSafeInteger(data.revision)||data.revision<1||!Array.isArray(data.editions)||data.editions.length>4000)throw Error('Catálogo complementar incompatível.')
 function url(v){
 const u=new URL(v)
 if(u.protocol!=='https:'||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal|localhost)$/.test(u.hostname))throw Error('URL inválida.')
 return u.href
 }
 for(const x of data.editions){
 if(typeof x.isbn!=='string'||!/^978(65|85)/.test(x.isbn)||isbnBR(x.isbn)!==x.isbn||seen.has(x.isbn))throw Error('ISBN inválido ou repetido.')
 seen.add(x.isbn)
 for(const k of ['title','publisher','author'])if(x[k]!=null&&(typeof x[k]!=='string'||!x[k].trim()||x[k].length>600||/[<>]/.test(x[k])))throw Error('Texto inválido.')
 if(!validLaunch(x.release)||x.pages!=null&&(!Number.isInteger(x.pages)||x.pages<1||x.pages>9999))throw Error('Data ou paginação inválida.')
 url(x.source);if(x.cover)url(x.cover)
 }
 return data
}
function merge143(map,r,curated=false){
 const old=map.get(r[1])
 if(!old){if(r[0]&&r[2]&&r[3])map.set(r[1],r.map(v=>v||''));return}
 const next=old.slice()
 for(const i of [0,2,3,4,5,6,7,8]){
 if(!r[i]||old[i]===r[i])continue
 if(i===5&&old[i]&&String(old[i]).length>String(r[i]).length)continue
 if(!curated&&i===4&&old[i]&&authorsOf(old[i]).length>authorsOf(r[i]).length)continue
 if(!curated&&i===2&&old[i]&&feeds140.some(k=>brHosts[k][0]===r[i])&&old[i]!==r[i])continue
 while(next.length<i)next.push('')
 next[i]=r[i]
 }
 map.set(r[1],next)
}
async function refresh140(d,report,stop=()=>false,get=fetchCoverURL,download=remote141){
 const raw=await file140(d.app.vault.adapter,cat140(d))
 const base=raw===null?{schema:1,rows:[]}:valid140(JSON.parse(raw))
 const map=new Map(base.rows.map(r=>[r[1],r])),pending=[...feeds140],summary=[],results={}
 let overlay=base.overlay,remoteOK=false,ok=0
 try{
 report('Consultando catálogo complementar…')
 const next=supplement143(JSON.parse(await download('catalogo.json',950000)))
 if(next.revision<(overlay?.revision||0))throw Error()
 overlay=next;remoteOK=true
 }catch{}
 const caps={pn:20,dark:26,ro:10,ant:6,rec:9,harp:9,sex:8,ale:5,ven:5}
 async function worker(){
 while(pending.length&&!stop()){
 const k=pending.shift(),label=brHosts[k][0],ids=new Map(),finished=new Set()
 let fails=0
 for(let n=1;n<=caps[k];n++){
 if(stop())return
 if(k==='pn'&&finished.has(n%2))continue
 report(label+' · Página '+n)
 try{
 const data=await get(page140(k,n),k==='pn'?'html':true)
 if(k!=='pn'&&(data.products||data).length===0)break
 const rows=parse140(k,data)
 if(k==='pn')for(const r of rows)r[8]=n%2?'Mangá':'Quadrinho'
 if(!rows.length&&k!=='pn'&&k!=='dark')throw Error()
 const size=ids.size
 for(const r of rows)if(!ids.has(r[1]))ids.set(r[1],r)
 if(k==='pn'){
 if(!rows.length||ids.size===size||data.split('product-image-photo').length<25)finished.add(n%2)
 if(!rows.length&&!data.includes('product-image-photo'))fails++
 if(finished.size===2)break
 }else if((data.products||data).length<({v:50,w:100,s:250}[brHosts[k][2]]))break
 }catch{fails++;if(k!=='pn')break;finished.add(n%2)}
 }
 results[k]={ids,fails,label}
 }
 }
 await Promise.all([worker(),worker()])
 if(stop())return 'Cancelado. Catálogo preservado.'
 for(const k of feeds140){
 const {ids,fails,label}=results[k]
 if(ids.size)ok++
 for(const r of ids.values())merge143(map,r)
 summary.push(label+' · '+(ids.size?ids.size+' ISBNs'+(fails?' (parcial)':''):'sem dados válidos'))
 }
 if(overlay)for(const x of supplement143(overlay).editions)merge143(map,[x.title,x.isbn,x.publisher,x.cover,x.author,x.release,x.pages,"",media.includes(x.format)?x.format:""],true)
 summary.unshift('Catálogo Complementar · '+(overlay?'Revisão '+overlay.revision+(remoteOK?'':' (cópia local)'):'indisponível'))
 const changed=base.rows.filter(r=>JSON.stringify(r)!==JSON.stringify(map.get(r[1]))).length
 const headline=(feeds140.some(k=>results[k].fails||!results[k].ids.size)||!remoteOK?'Consulta parcial · ':'')+count140(map.size-base.rows.length)+' · '+changed+(changed===1?' atualizada':' atualizadas')+' · '+map.size+' no catálogo'
 const success=!!(ok||remoteOK)&&map.size>0
 if(success){
 const now=new Date().toISOString()
 const data={...base,rows:[...map.values()],overlay,date:now,summary:[headline,...summary],auto143:now,retry143:!remoteOK||!ok,partial552:feeds140.filter(k=>results[k].fails||!results[k].ids.size)}
 delete data.art
 await save140(d,data,raw)
 }
 return (success?headline:'Nenhuma edição válida encontrada. Catálogo preservado.')+'\n'+summary.join('\n')
}
const periods143={'Diária':1,'Semanal':7,'Mensal':30,'Manual':0}
function due143(d,now){
 const days=periods143[d.settings.period143]??7
 const last=Date.parse(d.catalog140?.auto143||'')
 return days>0&&(!Number.isFinite(last)||now-last>=(d.catalog140?.retry143?6:days*24)*3600000)&&now>=(d.next143||0)
}
// Independent of catalog updates. The scheduler only writes a local comparison cache.
// INICIO DECISOES 989
// Dados locais e separados do Sync. O recibo original permanece inalterado.
const ledgerKey989='phantasmagoria.decisions.989'
function read989(core){
 const raw=core.app.loadLocalStorage?.(ledgerKey989)
 if(raw==null)return {version:1,counts:{},fields:{},kept:{}}
 const data=JSON.parse(raw)
 if(data?.version!==1||!data.counts||!data.fields||!data.kept)throw Error('Registro de revisão incompatível')
 return data
}
function write989(core,update){
 if(!core.app?.loadLocalStorage||!core.app.saveLocalStorage)return
 try{
  const data=read989(core)
  if(update(data))core.app.saveLocalStorage(ledgerKey989,JSON.stringify(data))
 }catch{
  // O registro auxiliar nunca reverte uma edição ou um desfazer confirmado.
  if(!core.ledgerWarning989){
   core.ledgerWarning989=true
   try{new Notice('O Diagnóstico não conseguiu registrar a origem desta revisão no dispositivo.')}catch{}
  }
 }
}
function descriptor989(t){
 if(!t||typeof t.source!=='string'||typeof t.field!=='string'||!Number.isFinite(t.at)||t.at<=0)return
 const providers=['Fuji TV','allcinema','Catálogo local','Link da LEGO','Título da ficha','Wikidata','TVmaze','Steam','Open Library','Google Books','BrasilAPI','MyAnimeList','Apple','AdoroCinema','Editora']
 const source=providers.includes(t.source)?t.source:null
 if(!source||!(/^(?:language|total|publisher|durationMinutes|steamAppId|isbn|imdb22|productCode|born|died|release(?:\/\d{1,5}\/\d{1,5})?)$/.test(t.field)))return
 return {source,field:t.field,at:t.at}
}
function count989(data,t,decision){
 const [name,s,e]=t.field.split('/')
 const field=+e?'episode':+s?'season':name
 const row=data.counts[t.source+'/'+field]??={applied:0,undone:0,kept:0,reopened:0}
 row[decision]=(row[decision]||0)+1
}
function record989(core,raw,changes,items){
 if(!items.length||!changes.some(c=>c.trace989?.length))return
 write989(core,data=>{
  const id=hash141(raw)
  if(data.last?.id===id)return false
  const committed=new Set(items.map(x=>x.path)),previous={},now=Date.now()
  for(const c of changes){
   if(!committed.has(c.path))continue
   for(const rawTrace of c.trace989||[]){
    const t=descriptor989(rawTrace)
    if(!t)continue
    const key=hash141(JSON.stringify([c.path,t.field]))
    if(Object.hasOwn(previous,key))continue
    previous[key]=data.fields[key]||null
    data.fields[key]={...t,appliedAt:now}
    count989(data,t,'applied')
   }
  }
  if(!Object.keys(previous).length)return false
  data.last={id,previous}
  return true
 })
}
function revert989(core,raw){
 write989(core,data=>{
  if(!data.last||data.last.id!==hash141(raw))return false
  for(const [key,prior] of Object.entries(data.last.previous)){
   const current=descriptor989(data.fields[key])
   if(current)count989(data,current,'undone')
   if(prior)data.fields[key]=prior
   else delete data.fields[key]
  }
  delete data.last
  return true
 })
}
function decision989(core,key,keep,prior,trace){
 write989(core,data=>{
  const keys=Array.isArray(key)?key:[key]
  if(keep){
   const t=descriptor989(trace)
   if(!t||!keys[0]||keys.some(k=>prior[k]))return false
   const id=hash141(keys[0])
   if(data.kept[id])return false
   data.kept[id]=t
   count989(data,t,'kept')
  }else{
   const found=keys.find(k=>prior[k]&&data.kept[hash141(k)])
   if(!found)return false
   const id=hash141(found),t=descriptor989(data.kept[id])
   if(!t)return false
   count989(data,t,'reopened')
   delete data.kept[id]
  }
  return true
 })
}
// FIM DECISOES 989
function provider989(url){
 let host
 try{host=new URL(url).hostname.replace(/^www\./,'')}catch{return ''}
 const known={'fujitv.co.jp':'Fuji TV','allcinema.net':'allcinema','tvmaze.com':'TVmaze','wikidata.org':'Wikidata','store.steampowered.com':'Steam','openlibrary.org':'Open Library','googleapis.com':'Google Books','books.google.com':'Google Books','brasilapi.com.br':'BrasilAPI','myanimelist.net':'MyAnimeList','music.apple.com':'Apple','books.apple.com':'Apple','itunes.apple.com':'Apple','adorocinema.com':'AdoroCinema','themoviedb.org':'TMDB','anilist.co':'AniList'}
 return known[host]||(['darksidebooks.com.br','companhiadasletras.com.br','antofagica.com.br','rocco.com.br','editoradraco.com','faroeditorial.com.br'].includes(host)?'Editora':'')
}
// Fotografia das lacunas elegíveis. Repetir a fila não soma outra amostra.
function coverage989(core,candidates,q,now){
 const result={}
 function add(source,field,current,suggested){
  const counts=result[source+'/'+field]??={eligible:0,checked:0,proposed:0}
  counts.eligible++
  if(current){counts.checked++;if(suggested)counts.proposed++}
 }
 for(const job of candidates.values()){
  const entry=q.jobs[job.id]
  if(!entry)continue
  const current=entry.due>now&&['review','checked'].includes(entry.state)
  if(job.kind==='metadata'){
   const channel=metadataChannel994(job,entry.source)
   const source=channel?.provider||(job.source.property==='local'?provider9811(job.m,job.identity9811):job.source.property==='tv'?'TVmaze':'Wikidata')
   const keys=channel?targets988(job.m).filter(k=>channel.keys.includes(k)):job.source.property==='local'?Object.keys(job.local):source==='TVmaze'?['language']:targets988(job.m).filter(k=>!['release','steamAppId','isbn','imdb22','productCode'].includes(k))
   for(const key of keys)add(source,key,current,Object.hasOwn(entry.fields||{},key))
  }else{
   const item=cache987(core,job),m=job.m
   if(job.kind==='author'){
    const proposed=new Set(current?changes540(m,item,now).map(x=>x.k):[])
    for(const key of ['born','died'])if(key!=='born'||!m.birthUnknown)add('Wikidata',key,current,proposed.has(key))
   }else{
    const proposed=new Set((item?.changes||[]).map(x=>x.s+'/'+x.e))
    for(const {s,e} of fields550(m))add(job.kind==='steam'?'Steam':'TVmaze',e?'episode':s?'season':'release',current,proposed.has(s+'/'+e))
   }
  }
 }
 return result
}
// INICIO METADADOS 988
// Referências incorporadas ao painel e links de compra já informados na própria obra.
// Um candidato não é confirmação de preenchimento. A revisão é refeita antes da aplicação.
// Código do fabricante, nunca o identificador da oferta ou o número de série.
// A proposta passa por revisão. Não busca URLs nem salva endereços.
function productHints9811(m){
 if(m?.type!=='work'||!product570(m.format)||m.kind==='collection'||m.phExample161||m.demo||
   typeof m.title!=='string'||!m.title.trim()||m.productCode!=null&&m.productCode!=='')return {}
 const lego=m.format==='LEGO',maker=maker570(m)
 if(!maker||maker.includes(';')||lego&&!/^(?:lego(?:®)?|the lego group|lego group)$/.test(maker))return {}
 const codes=new Set()
 if(lego)for(const raw of urls639(m)){
  if(!/^https:\/\/(?:www\.)?lego\.com\//i.test(raw))continue
  const link=raw.match(/^https:\/\/(?:www\.)?lego\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:product\/[a-z0-9]+(?:-[a-z0-9]+)*-|service\/buildinginstructions\/)([1-9]\d{3,5})\/?(?:\?utm_[a-z0-9_]+=[a-z0-9_-]+(?:&utm_[a-z0-9_]+=[a-z0-9_-]+)*)?$/i)
  if(!link)return {}
  codes.add(link[1])
 }
 // Exige rótulo inequívoco no fim do nome. Não interpretar o número do boneco,
 // a escala, o ano, o volume ou o SKU de uma loja como código do fabricante.
 const labels=m.title.match(/\b(?:MPN|c[oó]digo (?:do fabricante|de produto)|manufacturer part number)\s*[:=]/giu)
 if(labels){
  const part=m.title.match(/\b(?:MPN|c[oó]digo (?:do fabricante|de produto)|manufacturer part number)\s*[:=]\s*([a-z0-9]+(?:[-_.][a-z0-9]+)*)[)\]]?\s*$/iu)
  if(labels.length!==1||!part)return {}
  const value=part[1]
  if(lego?!/^[1-9]\d{3,5}(?:-[1-9]\d?)?$/.test(value):
    !/\d/.test(value)||value.length<3||value.length>40||/^\d{8,}$/.test(value)||/^(?:asin|ean|gtin|upc|isbn|sku|B0[a-z0-9]{8}$)/i.test(value))return {}
  codes.add(value)
 }
 const [code]=codes
 return codes.size===1&&code570(code,m.format)?{productCode:code}:{}
}

// A identificação local apenas propõe um ID. Não escolher o primeiro homônimo
// nem criar um vínculo para outra edição ou por semelhança de título.
function identityHints9811(m){
 if(m?.type!=='work'||!['Filme','Mangá','Livro'].includes(m.format)||m.kind==='collection'||
   m.demo||m.phExample161||m.work700||m.hub700||m.edition700||m.editionPending200||
   typeof m.title!=='string'||!m.title.trim())return {}
 const has=keys=>keys.some(k=>!blank988(m[k]))
 if(has(['edition','editionNote200','subtitle','isbn','isbn10','isbn13','isbn_10','isbn_13','issn',
   'audioId22','imdb22','imdb','imdbId','imdb_id','tmdb','tmdbId','tmdb_id','tv174','mal174','wdId22']))return {}
 const normalize=s=>[...new Set(authorsOf(s).map(brWords).filter(Boolean))].sort()
 const by=[m.creator,m.author].filter(s=>!blank988(s)).map(normalize)
 if(!by.length||by.some(a=>!a.length))return {}
 const credits=expected=>by.every(a=>a.length===expected.length&&a.every((v,i)=>v===expected[i]))
 const title=brWords(m.title)
 if(m.format==='Filme'){
  if(!blank988(m.volume))return {}
  const dates=[m.originalRelease,m.release,m.year].filter(x=>!blank988(x)).map(String)
  if(!dates.length||!dates.every(validLaunch))return {}
  const matches=filmIndex1711.filter(([pt,original,year,directors,id])=>{
   const aliases=[brWords(pt),brWords(original)]
   return aliases.includes(title)&&(blank988(m.original)||aliases.includes(brWords(m.original)))&&
    dates.every(x=>x.slice(0,4)===String(year))&&credits(normalize(directors))&&/^tt\d{7,10}$/.test(id)
  })
  return matches.length===1?{imdb22:matches[0][4]}:{}
 }
 if(m.isbnUnavailable||m.languageAmbiguous222||typeof m.publisher!=='string'||/\([^)]+\)/.test(m.title))return {}
 const publisher=brWords(m.publisher).replace(/^editora | editora$/g,'')
 const parsed=volume150(m.title),n=Number(parsed.volume||m.volume||0)
 if(!blank988(m.volume)&&(!/^[0-9]{1,3}$/.test(String(m.volume))||Number(m.volume)!==n))return {}
 const base=brWords(parsed.collection||m.title)
 let ref,language
 if(m.format==='Livro'&&title===brWords(casas171.title)&&blank988(m.volume)&&
    publisher===brWords(casas171.publisher)&&credits(['uketsu'])){
  ref=casas171;language='pt'
 }else if(m.format==='Mangá'&&n>0&&Number.isInteger(n)){
  if(base==='made in abyss'&&publisher==='newpop'&&(credits(['akihito tsukushi'])||credits(['tsukushi akihito']))){
   ref=book230(m);language='pt'
  }else if(base==='gleipnir'&&['kodansha','kodansha comics'].includes(publisher)&&
     (credits(['sun takeda'])||credits(['takeda sun']))){
   const g=gleipnir634[n-1]
   if(g)ref={isbn:g[0],release:g[1],total:Number(g[2])}
   language='en'
  }
 }
 if(!ref||isbnBR(ref.isbn)!==ref.isbn||Number(m.position||0)>ref.total||
   !blank988(m.total)&&Number(m.total)!==ref.total)return {}
 const langs=[m.language,m.languageAuto222,m.languageCode,m.editionLanguage,m.bookLanguage,m.idioma,m.textLanguage]
 if(langs.some(v=>!blank988(v)&&langCode222(v)!==language))return {}
 if(!blank988(m.release)){
  const s=String(m.release),refDate=String(ref.release||'')
  if(!validLaunch(s)||!refDate||!validLaunch(refDate)||!(s.startsWith(refDate)||refDate.startsWith(s)))return {}
 }
 return {isbn:ref.isbn}
}

// Novos identificadores nunca entram no conjunto de preenchimento automático.
const idFields9811=['isbn','imdb22','productCode']
function hints9811(m){
 if(!m||m.type!=='work'||m.kind==='collection'||m.work700||m.hub700||m.edition700||m.phExample161||m.demo||
    !m.title||typeof m.title!=='string')return {}
 if(product570(m.format))return productHints9811(m)
 if(m.format==='Filme'&&blank988(m.imdb22)||
    ['Livro','Mangá'].includes(m.format)&&blank988(m.isbn)&&!m.isbnUnavailable)return identityHints9811(m)
 return {}
}
// Bloquear colisões na preparação, na prévia e na transação. Coleções podem
// definir o perfil, inclusive quando o volume não tem uma marca própria.
function identityGuard9811(rows){
 const owner=identities240(rows),taken=new Map()
 const code=(m,k,v)=>JSON.stringify([owner(m),k,k==='productCode'?productKey570({...m,productCode:v}):k==='isbn'?isbnBR(v):v])
 for(const {m,f} of rows){
  if(!m||m.type!=='work'||m.demo||m.phExample161)continue
  const hints=hints9811(m)
  for(const k of idFields9811){
   const v=m[k]||hints[k]
   if(!v)continue
   const key=code(m,k,v)
   taken.set(key,taken.has(key)?null:f?.path)
  }
 }
 return (path,m,k,v)=>!!path&&taken.get(code(m,k,v))===path
}
function provider9811(m,k){
 if(k!=='productCode')return 'Catálogo local'
 return m.format==='LEGO'&&urls639(m).some(u=>/^https:\/\/(?:www\.)?lego\.com\//i.test(u))?'Link da LEGO':'Título da ficha'
}

function localFields988(m){
 const out={}
 if(!m||m.type!=='work'||m.demo||m.phExample161||typeof m.title!=='string'||!m.title.trim())return out
 const empty=k=>m[k]==null||typeof m[k]==='string'&&!m[k].trim()
 const suggest=(k,v)=>{if(empty(k)&&v)out[k]=v}
 const title=brWords(m.title),credits=authorsOf(m.creator||m.author).map(brWords).filter(Boolean)
 if(m.format==='Jogo'){
  if(m.platform!=='Steam'||!empty('steamAppId'))return out
  const ids=new Set()
  for(const raw of urls639(m)){
   if(!/^https:\/\/store\.steampowered\.com\/app\//i.test(raw))continue
   if(!/^https:\/\/store\.steampowered\.com\/app\/[1-9]\d{0,9}(?:\/[a-z0-9_-]+)?\/?(?:\?cc=br)?$/i.test(raw))return out
   const id=steamProduct917(raw)
   if(!id)return out
   ids.add(id)
  }
  if(ids.size===1)suggest('steamAppId',[...ids][0])
  return out
 }
 if(['Livro','Mangá'].includes(m.format)){
  const isbn=isbnBR(m.isbn)
  if(!isbn||m.isbnUnavailable||m.languageAmbiguous222||m.issn)return out
  const parsed=volume150(m.title),base=brWords(parsed.collection||m.title)
  const n=Number(m.volume||parsed.volume||0)
  if(parsed.volume&&+parsed.volume!==n)return out
  let ref
  if(m.format==='Livro'&&isbn===casas171.isbn&&title===brWords(casas171.title)&&!n&&empty('volume')){
   ref={...casas171,language:'pt',authors:['uketsu']}
  }else if(m.format==='Mangá'&&Number.isSafeInteger(n)&&n>0){
   if(base==='made in abyss'){
    const b=book230(m)
    if(b?.isbn===isbn)ref={...b,publisher:'NewPOP',language:'pt',authors:['akihito tsukushi','tsukushi akihito']}
   }else if(base==='gleipnir'){
    const b=gleipnir634[n-1]
    if(b?.[0]===isbn)ref={release:b[1],total:Number(b[2]),publisher:'Kodansha',language:'en',authors:['sun takeda','takeda sun']}
   }
  }
  if(!ref||credits.some(c=>!ref.authors.includes(c)))return out
  if(!empty('publisher')&&brWords(m.publisher).replace(/^editora | editora$/g,'')!==brWords(ref.publisher))return out
  if(!empty('language')&&langCode222(m.language)!==ref.language)return out
  if(!empty('total')&&Number(m.total)!==ref.total)return out
  if(!empty('release')&&(!validLaunch(m.release)||!(String(m.release).startsWith(ref.release)||ref.release.startsWith(String(m.release)))))return out
  if(!Number.isSafeInteger(ref.total)||ref.total<1||Number(m.position||0)>ref.total)return out
  suggest('total',ref.total)
  suggest('language',ref.language)
  suggest('publisher',ref.publisher)
  if(validLaunch(ref.release))suggest('release',ref.release)
  return out
 }
 if(!credits.length||!['Filme','Anime','Série','Minissérie','Curta'].includes(m.format))return out
 if(m.format==='Filme'&&!empty('imdb22')){
  const matches=filmIndex1711.filter(r=>r[4]===m.imdb22)
  if(matches.length!==1)return out
  const [pt,alt,year,by]=matches[0]
  if(![pt,alt].some(t=>title===brWords(t)))return out
  if(!empty('original')&&![pt,alt].some(t=>brWords(m.original)===brWords(t)))return out
  const directors=authorsOf(by).map(brWords)
  if(credits.some(c=>!directors.includes(c)))return out
  if([m.originalRelease,m.release].some(d=>d&&String(d).slice(0,4)!==String(year)))return out
 }
 if(!m.languageAmbiguous222)suggest('language',audioCode230(m))
 return out
}
// A consulta externa recebe somente um identificador público já presente na ficha.
function external988(m){
 if(m?.type!=='work'||m.phExample161||typeof m.title!=='string'||!m.title.trim())return null
 if(m.wdId22&&(typeof m.wdId22!=='string'||!/^Q[1-9]\d{0,12}$/.test(m.wdId22)))return null
 if(m.format==='Jogo'){
  const value=pc202(m)&&steamId202(m.steamAppId)
  return value?{property:'P1733',value}:null
 }
 if(unit(m.format)==='Páginas'){
  const value=!m.isbnUnavailable&&['string','number'].includes(typeof m.isbn)&&isbnBR(m.isbn)
  return value?{property:'P212',value}:null
 }
 if(!['Filme','Curta','Documentário','Anime','Série','Minissérie'].includes(m.format))return null
 if(m.imdb22)return typeof m.imdb22==='string'&&/^tt\d{7,10}$/.test(m.imdb22)?{property:'P345',value:m.imdb22}:null
 // P4086 identifica o anime. P4081 pertence a um catálogo de autores.
 if((m.format==='Anime'||m.anime174)&&m.mal174){
  return ['string','number'].includes(typeof m.mal174)&&/^[1-9]\d{0,8}$/.test(m.mal174)?{property:'P4086',value:String(m.mal174)}:null
 }
 return m.wdId22&&/^\d{4}(?:-|$)/.test(m.originalRelease||m.release||'')?{property:'qid',value:m.wdId22}:null
}
async function wikiFields988(m,source,active=()=>true){
 const empty={fields:{}},local=external988(m)
 if(!local||local.property!==source?.property||local.value!==source.value||!active())return empty
 const {property,value}=local,book=property==='P212',game=property==='P1733'
 const validId=id=>typeof id==='string'&&/^Q[1-9]\d{0,12}$/.test(id)
 let qid=value
 if(property!=='qid'){
  const keys=new Set([value])
  if(book){
   const original=String(m.isbn).trim()
   if(/^97[89](?:-\d+){3}-\d$/.test(original)&&original.replace(/-/g,'')===value)keys.add(original)
   // Os identificadores da agência brasileira têm prefixos de editora de tamanhos distintos.
   if(/^978(?:65|85)/.test(value))for(let i=6;i<12;i++)keys.add([value.slice(0,3),value.slice(3,5),value.slice(5,i),value.slice(i,12),value[12]].join('-'))
  }
  const query='SELECT DISTINCT ?item WHERE { VALUES ?id { '+[...keys].map(x=>JSON.stringify(x)).join(' ')+' } ?item wdt:'+property+' ?id . } LIMIT 2'
  const url='https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(query)
  const response=await request552({url,throw:false,headers:{Accept:'application/sparql-results+json','Api-User-Agent':'Phantasmagoria/'+VERSION140+' (https://github.com/leonebeavi/phantasmagoria-updates)'}})
  if(!active())return empty
  const rows=json552(response)?.results?.bindings
  if(!Array.isArray(rows))throw Error('Resposta incompleta do Wikidata.')
  if(rows.length!==1||rows[0]?.item?.type!=='uri')return empty
  qid=/^https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9]\d{0,12})$/.exec(rows[0].item.value)?.[1]
  if(!qid||m.wdId22&&qid!==m.wdId22)return empty
 }
 const entity=(await items22([qid],'claims|labels'))?.[qid]
 if(!active()||entity?.id!==qid||entity.type!=='item'||!entity.claims||'missing' in entity||entity.redirects)return empty
 const claims=k=>Array.isArray(entity.claims[k])?entity.claims[k].filter(c=>c?.rank!=='deprecated'):[]
 const read=c=>c?.mainsnak?.snaktype==='value'&&!Object.keys(c.qualifiers||{}).length?c.mainsnak.datavalue?.value:null
 const only=k=>{const list=claims(k);return list.length===1?read(list[0]):null}
 if(property!=='qid'){
  const original=only(property)
  if(typeof original!=='string'||(book?(!/^97[89][\d-]+$/.test(original)||original.replace(/-/g,'')!==value):original!==value))return empty
 }
 if(!book&&!game&&m.mal174&&(m.format==='Anime'||m.anime174)&&only('P4086')!==String(m.mal174))return empty
 const allowed=book?['Q3331189']:game?['Q7889']:({
  'Filme':['Q11424','Q24869','Q506240','Q202866','Q20650540'],
  'Documentário':['Q93204'],'Curta':['Q24862','Q110593113'],
  'Série':['Q5398426','Q581714'],'Minissérie':['Q1259759'],'Anime':['Q63952888','Q581714','Q5398426']
 })[m.format]
 const types=claims('P31').map(c=>read(c)?.id)
 if(!types.some(id=>allowed.includes(id))||types.some(id=>['Q21191270','Q3464665'].includes(id)))return empty
 if(property==='qid'){
  const d=only('P577'),year=String(m.originalRelease||m.release).slice(0,4)
  if(!d||!(d.precision>=9)||!String(d.time).startsWith('+'+year+'-'))return empty
 }
 const labels=e=>['pt','en'].map(lang=>e?.labels?.[lang]?.value).filter(x=>typeof x==='string'&&x.trim())
 const titles=[...labels(entity),...claims('P1476').map(c=>read(c)?.text)].filter(x=>typeof x==='string'&&x.trim()).map(title983)
 if(![m.title,...(book?[]:[m.original])].some(x=>typeof x==='string'&&titles.includes(title983(x))))return empty
 if(book){
  const volume=String(m.volume??'').trim(),part=only('P478')
  if(claims('P478').length&&(!volume||volume!==part))return empty
  if(volume&&!part&&!new RegExp('(?:^|\\s)(?:vol(?:ume)?\\.?|n[º°])\\s*0*'+(/^\d{1,5}$/.test(volume)?Number(volume):'(?!)')+'$','i').test(m.title.trim()))return empty
 }
 const fields={},missing=k=>!String(m[k]??'').trim()
 const languageList=raw=>{
  if(!raw.length||raw.some(c=>!validId(read(c)?.id)))return []
  const codes=wikiLanguage222({claims:{P364:raw}}).originalLanguage?.split(',')||[]
  return codes.every(code=>Object.hasOwn(languages666,code)&&code!=='other'&&code!=='zxx')?codes:[]
 }
 if(!game&&!m.languageAmbiguous222){
  const list=languageList(claims(book?'P407':'P364'))
  const hints=[m.language,m.idioma,m.languageCode,...(book?[m.editionLanguage,m.bookLanguage]:[m.originalLanguage,m.original_language])].filter(x=>String(x??'').trim())
  const conflict=list.length&&hints.some(x=>!languageCodes993(x).some(code=>list.includes(code)))
  if(conflict&&book)return empty
  if(!conflict&&list.length&&!hints.length){
   if(list.length===1)fields.language=list[0]
   else fields[book?'editionLanguage':'originalLanguage']=list.join(',')
  }
 }
 function amount(k,units){
  const v=only(k)
  if(!v||!units.includes(v.unit)||!/^\+?[1-9]\d{0,5}$/.test(v.amount))return 0
  return [v.lowerBound,v.upperBound].every(bound=>bound==null||Number(bound)===Number(v.amount))?Number(v.amount):0
 }
 if(book&&missing('total')){
  const pages=amount('P1104',['1'])
  if(pages)fields.total=pages
 }
 if(eligibleDuration993(m)&&!types.some(id=>['Q5398426','Q581714','Q1259759','Q63952888'].includes(id))){
  // P2047 da obra inteira. Durações de partes ou de episódios não são intercambiáveis.
  let minutes=0
  for(const claim of claims('P2047')){
   const v=read(claim)
   if(!v||!/^https?:\/\/www\.wikidata\.org\/entity\/Q7727$/.test(v.unit)||!/^\+?[1-9]\d{0,3}$/.test(v.amount))continue
   const n=Number(v.amount)
   if(n<=1440&&[v.lowerBound,v.upperBound].every(b=>b==null||Number(b)===n))minutes=Math.max(minutes,n)
  }
  if(minutes)fields.durationMinutes=minutes
 }
 const publisher=only('P123')?.id
 if((book||game)&&validId(publisher)&&publisher!==qid&&active()){
  const imprint=(await items22([publisher],'labels'))?.[publisher]
  if(!active())return empty
  if(imprint?.id===publisher&&imprint.type==='item'&&!('missing' in imprint)&&!imprint.redirects){
   const names=labels(imprint).map(s=>s.trim()).filter(s=>s.length<=140&&!/[\u0000-\u001f<>\[\]{}|]/.test(s)&&!/:\/\//.test(s)&&!validId(s))
   if(names.length&&missing('publisher'))fields.publisher=names[0]
   else if(names.length&&!names.some(x=>title983(x)===title983(m.publisher)))return empty
  }
 }
 // O idioma da edição (P407) não comprova o da obra. Seguir exclusivamente
 // o vínculo único da edição identificada por ISBN para a obra original.
 if(book&&missing('originalLanguage')&&missing('original_language')&&active()){
  const id=only('P629')?.id
  if(validId(id)&&id!==qid){
   try{
    const work=(await items22([id],'claims'))?.[id]
    if(work?.id===id&&work.type==='item'&&!('missing' in work)&&!work.redirects&&work.claims){
     const live=k=>(Array.isArray(work.claims[k])?work.claims[k]:[]).filter(c=>c?.rank!=='deprecated')
     if(!live('P629').length&&!live('P212').length&&!live('P957').length&&
        !live('P31').some(c=>read(c)?.id==='Q3331189')){
      const list=languageList(live('P407'))
      if(list.length)fields.originalLanguage=list.join(',')
     }
    }
   }catch(error){if(!Object.keys(fields).length)throw error}
  }
 }
 return active()?{qid,fields}:empty
}
// Propostas por campo. Nada desta fila integra as fichas ou o Sync sem seleção.
const labels988={originalLanguage:'Idioma Original',editionLanguage:'Idioma da Edição',mal174:'ID do MyAnimeList',language:'idioma',publisher:'editora',total:'total de páginas',release:'lançamento',durationMinutes:'duração',steamAppId:'ID da Steam',isbn:'ISBN',imdb22:'ID do IMDb',productCode:'Código de Produto'}
const blank988=v=>v==null||typeof v==='string'&&!v.trim()
// As APIs de catálogo só complementam a fila quando faltam dados locais e identificadores
// para os provedores prioritários. Data e autoria ficam no dispositivo para validar homônimos.
function nativeQuery994(m){
 if(!['Anime','Filme','Série','Minissérie','Jogo'].includes(m.format)||m.releaseStatus==='announced'||m.private||m.phPrivate)return
 const title=clean983(m.title),release=String(m.release||'').trim()
 const creators=authorsOf(m.creator||m.author)
 if(!title||!title983(title)||/[@\[\]{}\\]|www\.|:\/\/|(?:^|\s)\w+:\/|[^\s]+\.(?:md|pdf)$/i.test(title))return
 if(!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(release)||!validLaunch(release)||release>date()||!creators.length||
    creators.some(n=>!clean983(n)||!words1710(n)||/^(?:desconhecid[oa]|sem autoria|varios|diversos|unknown)$/i.test(words1710(n))))return
 const platform=m.platform||(Array.isArray(m.platforms)&&m.platforms.length===1?m.platforms[0]:'')
 if(m.format==='Jogo'&&(!pc202(m)||!clean983(platform)||creators.length!==1))return
 return {format:m.format,title,release,creator:creators.join('; '),original:clean983(m.original),platform:m.format==='Jogo'?platform:''}
}
function providerFields994(job){
 const {property}=job?.source||{}
 if(property==='tmdb994')return {provider:'TMDB',keys:['language'],host:'api.themoviedb.org'}
 if(property==='igdb994')return {provider:'IGDB',keys:['steamAppId'],host:'api.igdb.com'}
 if(property==='ani994')return {provider:'AniList',keys:['mal174'],host:'graphql.anilist.co'}
 return null
}
function nativeSource994(m,wanted,access={}){
 const property=m.format==='Anime'?'ani994':m.format==='Jogo'?'igdb994':['Filme','Série','Minissérie'].includes(m.format)?'tmdb994':''
 if(!property||m.wdId22||m.imdb22||m.tv174||m.mal174||m.steamAppId)return
 const {provider,keys}=providerFields994({source:{property}})
 if(!keys.some(key=>wanted.includes(key))||!nativeQuery994(m))return
 const app=getCatalogApp993()
 if(!app)return
 if(provider!=='AniList'){
  if(!Object.hasOwn(access,provider)){
   try{access[provider]=!!readAccess986(app,provider)}catch{access[provider]=false}
  }
  if(!access[provider])return
 }
 return {property}
}
async function nativeLookup994(job,active=()=>true){
 const query=nativeQuery994(job.m)
 const empty={fields:{}}
 if(!query||!active()||nativeSource994(job.m,targets988(job.m))?.property!==job.source.property)return empty
 const rows=await nativeRows994(getCatalogApp993(),query,active)
 if(!active()||rows.length!==1)return empty
 const row=rows[0],{provider}=providerFields994(job)
 if(row.source!==provider||!row.meta?.author||!avCredits22(authorsOf(query.creator),row.meta.author,true))return empty
 if(provider==='TMDB')return {fields:{language:row.primary993}}
 if(provider==='IGDB')return {fields:{steamAppId:row.meta.steamAppId}}
 return {fields:{mal174:row.mal994}}
}
function targets988(m){
 if(m?.type!=='work'||!m.title||m.phExample161||m.demo||m.kind==='collection')return []
 const out=[]
 const want=k=>{if(blank988(m[k]))out.push(k)}
 const identityHints=hints9811(m)
 if(Object.keys(identityHints).length)return Object.keys(identityHints)
 if(m.format==='Jogo'){
  if(pc202(m)){want('publisher');want('steamAppId')}
  return out
 }
 const print=m.format!=='Audiolivro'&&print222(m.format)
 if(print){
  if(m.issn||m.isbnUnavailable||m.editionPending200||!isbnBR(m.isbn))return []
  want('publisher');want('total');want('release')
 }else if(!['Filme','Documentário','Curta','Anime','Série','Minissérie'].includes(m.format))return []
 const hints=[m.idioma,m.languageCode,...(print?[m.editionLanguage,m.bookLanguage]:[m.originalLanguage,m.original_language])]
 if(print&&blank988(m.original_language))want('originalLanguage')
 if(!m.languageAmbiguous222&&!m.languageAuto222&&hints.every(blank988)&&blank988(m.language)){
  want('language')
  want(print?'editionLanguage':'originalLanguage')
 }
 if(m.format==='Anime'&&blank988(m.mal174)&&nativeQuery994(m))want('mal174')
 if(eligibleDuration993(m))want('durationMinutes')
 return out
}
function safe988(m,fields,local=false,provider994=''){
 const clean={}
 for(const k of targets988(m)){
  const value=fields?.[k]
  if(blank988(value))continue
  if(local&&idFields9811.includes(k)&&hints9811(m)[k]===value)clean[k]=value
  if(k==='language'&&typeof value==='string'&&candidate222(value)===value)clean[k]=value
  if(!local&&!provider994&&['originalLanguage','editionLanguage'].includes(k)&&typeof value==='string'){
   const codes=languageCodes993(value)
   if(codes.length&&codes.join(',')===value&&codes.every(c=>c!=='other'&&c!=='zxx')&&
      (k==='originalLanguage'&&print222(m.format)||blank988(fields.language)))clean[k]=value
  }
  if(k==='total'&&Number.isSafeInteger(value)&&value>0&&value<=50000&&value>=Number(m.position||0))clean[k]=value
  if(k==='publisher'&&typeof value==='string'&&value.length<=130&&value.trim()&&!/[\u0000-\u001f<>\[\]{}|]/u.test(value)&&!/(?:https?:|www\.)/i.test(value))clean[k]=value.trim()
  if(k==='durationMinutes'&&Number.isSafeInteger(value)&&value>0&&value<=1440)clean[k]=value
  if(local&&k==='release'&&typeof value==='string'&&validLaunch(value)&&value<=date()&&!m.releaseStatus)clean[k]=value
  if(provider994==='AniList'&&k==='mal174'&&m.format==='Anime'&&Number.isSafeInteger(value)&&value>0&&value<100000000)clean[k]=value
  if((local||provider994==='IGDB'&&m.format==='Jogo'&&pc202(m))&&k==='steamAppId'&&steamId202(value)&&String(value)===String(steamId202(value)))clean[k]=steamId202(value)
 }
 return clean
}
// Só consultar pelas credenciais deste aparelho. O cache da rodada guarda
// apenas a disponibilidade do acesso e nunca recebe a chave.
function googleEligible994(m,access){
 if(!print222(m.format)||m.format==='Audiolivro'||m.issn||m.isbnUnavailable||m.editionPending200||!isbnBR(m.isbn))return false
 if(access.books===undefined){
  const app=getCatalogApp993()
  try{access.books=!!app&&!!readAccess986(app,'Google Books')}catch{access.books=false}
 }
 return access.books
}
function metadataChannel994(job,origin){
 if(!job?.source||job.kind!=='metadata')return
 if(job.source.property==='isbn'){
  if(qid22(origin))return
  return {provider:'Google Books',keys:['language','publisher','total'],host:'www.googleapis.com'}
 }
 return providerFields994(job,origin)
}
function allowedFields994(job,fields,channel){
 const checked=safe988(job.m,fields,false,channel.provider)
 return Object.fromEntries(Object.entries(checked).filter(([k])=>channel.keys.includes(k)))
}
async function googleFields994(job,active=()=>true){
 const {m,source}=job,empty={fields:{}}
 if(!active()||!googleEligible994(m,{})||source.value!==isbnBR(m.isbn))return empty
 const b=await googleEdition994(getCatalogApp993(),m,active)
 if(!active())return empty
 if(!b){
  const other=external988(m)
  return other?.property==='P212'&&other.value===source.value?wikiFields988(m,other,active):empty
 }
 if(isbnBR(b.isbn)!==source.value||!b.title||!validPrint220(m,b))return empty
 const volume=Number(m.volume||volume220(m.title).volume||0)
 if(volume!==Number(b.volume||volume220(b.title).volume||0))return empty
 if(m.release&&b.release&&!String(m.release).startsWith(b.release)&&!String(b.release).startsWith(m.release))return empty
 if(m.total&&b.total&&Number(m.total)!==Number(b.total)||Number(b.total)<Number(m.position||0))return empty
 const edition=languageCodes993([m.language,m.editionLanguage,m.bookLanguage,m.idioma,m.languageCode].filter(Boolean).join(','))
 if(edition.length&&b.language&&!edition.includes(b.language))return empty
 const credited=authorsOf(m.creator||m.author).map(brWords)
 if(credited.length&&b.author&&!authorsOf(b.author).map(brWords).some(x=>credited.includes(x)))return empty
 return {fields:{publisher:b.publisher,total:Number(b.total),language:b.language}}
}
function candidate988(m,access994={}){
 const wanted=targets988(m)
 if(!wanted.length)return
 const identity9811=wanted.find(k=>idFields9811.includes(k))
 const announced=m.releaseStatus==='announced'&&future261(null,m,date())
 if(announced&&!identity9811&&m.format!=='Jogo')return
 const local=identity9811?hints9811(m):safe988(m,localFields988(m),true)
 if(announced&&!identity9811&&!local.steamAppId)return
 let source
 if(Object.keys(local).length)source={property:'local'}
 else if(wanted.some(k=>['language','publisher','total'].includes(k))&&googleEligible994(m,access994))source={property:'isbn',value:isbnBR(m.isbn)}
 else if(series(m.format)&&wanted.includes('language')&&Number.isSafeInteger(+m.tv174)&&+m.tv174>0)source={property:'tv',value:+m.tv174}
 else if(wanted.some(k=>!['steamAppId','release'].includes(k)))source=external988(m)
 if(!source)source=nativeSource994(m,wanted,access994)
 if(!source)return
 const revision=hash141(JSON.stringify([m.title,m.original,m.format,m.creator,m.author,m.volume,m.platform,m.isbn,m.imdb22,m.mal174,m.tv174,m.wdId22,m.position,m.language,m.languageAuto222,m.languageAmbiguous222,m.durationUnknown,m.durationMinutes,m.publisher,m.total,m.release,m.releaseStatus,m.steamAppId,m.platforms,m.anime174,m.originalRelease,m.durationEstimated,m.idioma,m.languageCode,m.editionLanguage,m.bookLanguage,m.originalLanguage,m.original_language,m.isbnUnavailable,m.issn,m.editionPending200,source,local,wanted]))
 return {kind:'metadata',key:revision,id:'m'+revision,revision,source,local,m,identity9811}
}
// Uma edição pode ser encontrada no Google ou no catálogo local sem que
// se encontre o idioma da obra. A segunda consulta tem cache e prova próprios.
function originalJob9910(m,base){
 if(!base||base.identity9811||!['isbn','local'].includes(base.source.property)||!print222(m.format)||
    !blank988(m.originalLanguage)||!blank988(m.original_language)||m.releaseStatus==='announced')return
 if(base.source.property==='local'&&!editionCodes993(m).length)return
 const source=external988(m)
 if(source?.property!=='P212'||m.issn||m.editionPending200)return
 const revision=hash141(JSON.stringify(['originalLanguage',base.revision,source]))
 return {kind:'metadata',key:revision,id:'m'+revision,revision,source,m,originalOnly9910:true}
}
function sameJob9910(m,job){
 const base=candidate988(m)
 return (job.originalOnly9910?originalJob9910(m,base):base)?.id===job.id
}
async function lookup988(job,active){
 const {m,source}=job
 if(source.property==='isbn')return googleFields994(job,active)
 if(source.property==='tv'){
  const show=await fetchCoverURL('https://api.tvmaze.com/shows/'+source.value,true)
  if(show?.id!==source.value||m.imdb22&&m.imdb22!==show.externals?.imdb||!avTitle22(m,{title:show.name}))return {fields:{}}
  return {fields:sourceLanguage222(show.language)}
 }
 if(providerFields994(job))return nativeLookup994(job,active)
 return wikiFields988(m,source,active)
}
function metadataResult988(job,found,at){
 const local=job.source.property==='local',tv=job.source.property==='tv'
 const qid=qid22(found?.qid)?found.qid:''
 const channel=metadataChannel994(job,qid)
 const fields=channel?allowedFields994(job,found?.fields,channel):safe988(job.m,local?job.local:tv?{language:found?.fields?.language}:qid?found.fields:{},local)
 if(job.originalOnly9910)for(const key of Object.keys(fields))if(key!=='originalLanguage')delete fields[key]
 const has=Object.keys(fields).length>0
 return {state:Object.keys(fields).some(k=>k!=='durationMinutes')?'review':'checked',at,due:at+(has?30:7)*day540,tries:0,kind:'metadata',
  ...(has?{fields,proof995:true,source:channel?.provider||(local?'local':tv?'tv':qid)}:{})}
}
function applyField988(m,k,v){
 if(!Object.hasOwn(labels988,k)||!blank988(m[k])||!targets988(m).includes(k))throw Error('O campo mudou. Refaça o Diagnóstico.')
 if(k==='language')saveLanguage222(m,'',v)
 else if(k==='originalLanguage'||k==='editionLanguage'){
  const codes=languageCodes993(v)
  if(!codes.length||codes.join(',')!==v)throw Error('Idioma inválido. Refaça o Diagnóstico.')
  if((k==='editionLanguage')===print222(m.format)&&blank988(m.language))saveLanguage222(m,'',codes[0])
  m[k]=v
 }else m[k]=v
 if(m[k]!==v)throw Error('Não foi possível confirmar o campo.')
}
// 9.8.10 — Somente edições conferidas por ISBN. Uma edição nova começa em revisão.
// Os grupos são validados de novo no teste com a referência externa congelada.
const checkedBooks9810={
 '9781632367631':[0,1,192],
 '9781632367648':[0,2,192],
 '9781632367914':[0,3,null],
 '9781632368355':[0,4,192],
 '9781632368362':[0,5,192],
 '9781632369093':[0,6,192],
 '9781646510146':[0,7,192],
 '9781646510429':[0,8,192],
 '9781646511990':[0,9,192],
 '9781646513598':[0,10,176],
 '9781646513970':[0,11,192],
 '9781646516377':[0,12,176],
 '9781646516964':[0,13,192],
 '9798888770429':[0,14,192],
 '9788583622246':[1,1,168],
 '9788583622253':[1,2,168],
 '9788583622260':[1,3,168],
 '9788583622277':[1,4,168],
 '9788583622284':[1,5,168],
 '9788583622291':[1,6,168],
 '9788583622307':[1,7,168],
 '9786586799101':[1,8,168],
 '9786586799781':[1,9,160],
 '9788583623106':[1,10,160],
 '9788583624790':[1,11,148],
 '9788583627319':[1,12,144],
 '9788583627302':[1,13,128],
 '9788551013137':[2,0,176]
}
function verified9810(m,local){
 if(!m||m.type!=='work'||m.kind==='collection'||m.demo||m.phExample161||m.releaseStatus==='announced'||m.work700||m.hub700)return {}
 if(m.format==='Jogo'){
  // O valor é copiado do link que a pessoa já vinculou. Nunca procurar outro jogo pelo nome.
  const id=local.steamAppId,links=urls639(m).filter(x=>/steampowered\.com|steamcommunity\.com/i.test(x))
  if(!id||links.length!==1||m.platform!=='Steam')return {}
  const match=links[0].match(/^https:\/\/store\.steampowered\.com\/app\/([1-9]\d*)\/([a-z0-9_-]+)\/?(?:\?cc=br)?$/i)
  if(!match||match[1]!==id)return {}
  const fold=t=>brWords(t.replace(/[_-]/g,' '))
  const title=fold(m.title)
  if(!title||title!==fold(match[2])||/\b(dlc|demo|soundtrack|playtest|expansion|bundle|pack|prologue)\b/.test(title))return {}
  return {steamAppId:id}
 }
 if(!['Livro','Mangá'].includes(m.format)||m.issn||m.isbnUnavailable||m.languageAmbiguous222)return {}
 const info=checkedBooks9810[isbnBR(m.isbn)]
 if(!info||!authorsOf(m.creator||m.author).length)return {}
 const [group,volume,pages]=info
 const [base,language,publisher,authors]=[
  ['Gleipnir','en','Kodansha',['sun takeda','takeda sun']],
  ['Made in Abyss','pt','NewPOP',['akihito tsukushi','tsukushi akihito']],
  ['Casas estranhas','pt','Intrínseca',['uketsu']]
 ][group]
 const parsed=volume150(m.title)
 if(m.format!==(volume?'Mangá':'Livro')||brWords(parsed.collection||m.title)!==brWords(base)||
  Number(parsed.volume||m.volume||0)!==volume||m.volume!=null&&m.volume!==''&&+m.volume!==volume)return {}
 const credits=[...authorsOf(m.creator),...authorsOf(m.author)].map(brWords)
 if(!credits.length||credits.some(c=>!authors.includes(c)))return {}
 const filled={}
 if(local.publisher===publisher)filled.publisher=publisher
 if(local.language===language&&!m.languageAuto222)filled.language=language
 if(pages&&local.total===pages&&!m.position&&m.status!==states[1])filled.total=pages
 return filled
}
function newFields9810(m){
 // Só novas fichas impressas. A fila não altera fichas existentes em segundo plano.
 if(!['Livro','Mangá'].includes(m?.format)||!m.isbn)return []
 const local=safe988(m,localFields988(m),true)
 const values=verified9810(m,local),keys=Object.keys(values)
 for(const k of keys)applyField988(m,k,values[k])
 return keys
}
function createdFields9810(core,path,keys){
 if(!keys.length||!path)return
 const at=Date.now()
 write989(core,data=>{
  for(const field of keys){
   const t={source:'Catálogo local',field,at}
   data.fields[hash141(JSON.stringify([path,field]))]={...t,appliedAt:at}
   count989(data,t,'created')
  }
  // A criação não substitui o recibo do último lote reversível.
  return true
 })
}
function validatePlans9810(core,changes){
 const q=queueRead987(core),plans=new Map()
 let guard
 for(const c of changes){
  const a=c.meta988
  if(!a)continue
  if(idFields9811.includes(a.key)){
   guard??=identityGuard9811(core.rows())
   if(!guard(c.path,splitDoc(c.before).m,a.key,a.value))throw Error('Identificador em conflito. Refaça o Diagnóstico.')
  }
  if(!plans.has(c.path))plans.set(c.path,proposals988(c.before,splitDoc(c.before).m,q))
  const b=plans.get(c.path).find(p=>p.key===a.key)?.meta988
  if(!b||b.provider!==a.provider||b.url!==a.url||b.at!==a.at||b.value!==a.value||a.verified9810&&!b.verified9810)
   throw Error('A consulta venceu ou mudou. Refaça o Diagnóstico.')
 }
}
function preview9810(list,footer=true){
 const lines=new Map()
 for(const j of list){
  const c=j.history460.change,a=c.meta988
  if(!lines.has(c.path))lines.set(c.path,[String(splitDoc(c.before).m.title).replace(/[\r\n]/g,' ')])
  const value=languagePreview9910(a.key,a.value)
  lines.get(c.path).push(((idFields9811.includes(a.key)||['editionLanguage','originalLanguage'].includes(a.key))?labels988[a.key]:a.key==='steamAppId'?'ID Steam':a.key==='total'?'Páginas':a.key==='publisher'?'Editora':'Idioma')+' · '+value+' · '+a.provider)
 }
 return [...lines.values()].map(row=>row.join('\n')).join('\n\n')+(footer?'\n\nSomente campos vazios. Você poderá desfazer este lote.':'')
}
// proposals988 vincula a entrada à revisão atual e validatePlans9810 refaz a leitura
// ao aplicar. Aqui separamos os campos comprovados das sugestões para revisão.
function safeProposal995(m,job,entry,key,value){
 if(!m||m.type!=='work'||m.demo||m.phExample161||m.kind==='collection'||m.hub700||m.work700||
    m.releaseStatus==='announced'||m.editionPending200||!blank988(m[key])||blank988(value))return false
 if(job?.kind!=='metadata'||job.identity9811||!job.source||entry?.kind!=='metadata'||
    !['review','checked'].includes(entry.state)||!entry.fields||!Object.hasOwn(entry.fields,key)||entry.fields[key]!==value)return false
 const now=Date.now()
 if(!Number.isFinite(entry.at)||entry.at<=0||entry.at>now||!Number.isFinite(entry.due)||
    entry.due<=now||entry.due>entry.at+30*day540)return false
 const {property,value:id}=job.source,origin=entry.source
 // Um identificador inferido pelo título, mesmo com data e crédito, não comprova identidade.
 if(!['language','total','publisher','durationMinutes','steamAppId'].includes(key))return false
 if(key==='language'&&(m.languageAmbiguous222||m.languageAuto222||value==='other'||value==='zxx'))return false
 if(key==='total'&&(Number(m.position||0)>0||m.status===states[1]))return false
 if(key==='publisher'&&(!/[\p{L}\p{N}]/u.test(value)||/^(?:desconhecid[ao]|unknown|n\/a|null|undefined|sem editora)$/i.test(value)))return false
 if(property==='local')return origin==='local'&&verified9810(m,job.local||{})[key]===value
 if(key==='steamAppId'||safe988(m,entry.fields)[key]!==value)return false
 if(property==='tv')return origin==='tv'&&key==='language'&&series(m.format)&&Number.isSafeInteger(id)&&id>0&&id===+m.tv174
 const wiki=typeof origin==='string'&&/^Q[1-9]\d{0,12}$/.test(origin)&&(!m.wdId22||origin===m.wdId22)
 if(property==='isbn'||property==='P212'){
  // Tanto a edição da API quanto a alternativa por P212 passaram pelas
  // verificações de ISBN, título, volume e divergências da edição.
  if(!print222(m.format)||m.format==='Audiolivro'||m.languageAmbiguous222||m.isbnUnavailable||m.issn||
     !id||isbnBR(m.isbn)!==id||!['publisher','total','language'].includes(key))return false
  return property==='isbn'&&origin==='Google Books'||wiki
 }
 if(!wiki)return false
 const source=external988(m)
 if(!source||source.property!==property||source.value!==id)return false
 if(key==='durationMinutes')return ['qid','P345'].includes(property)&&eligibleDuration993(m)&&blank988(m.durationSource30)
 if(key==='publisher')return property==='P1733'&&m.format==='Jogo'&&pc202(m)
 return key==='language'&&['P345','qid','P4086'].includes(property)
}
function languagePreview9910(key,value){
 return ['language','originalLanguage','editionLanguage'].includes(key)?
  languageCodes993(value).map(c=>languages666[c]).join(', ')||value:value
}
function proposals988(raw,m,q,releasePlan,access={}){
 if(!q||m?.type!=='work'||!raw)return []
 const base=candidate988(m,access)
 const plans=proposalsForJob9910(raw,m,q,releasePlan,base)
 const extra=originalJob9910(m,base)
 if(extra&&!plans.some(p=>p.key==='originalLanguage'))plans.push(...proposalsForJob9910(raw,m,q,releasePlan,extra))
 return plans
}
function proposalsForJob9910(raw,m,q,releasePlan,job){
 const entry=job&&q.jobs[job.id]
 if(!entry||entry.state!=='review'||!entry.fields||!Number.isFinite(entry.at)||entry.at<=0||entry.at>Date.now()||
  !Number.isFinite(entry.due)||entry.due<=Date.now()||entry.due>entry.at+30*day540)return []
 const local=entry.source==='local',tv=entry.source==='tv'
 const channel=metadataChannel994(job,entry.source)
 if(channel?entry.source!==channel.provider:local!==(job.source.property==='local')||tv!==(job.source.property==='tv')||!local&&!tv&&!qid22(entry.source))return []
 const fields=channel?allowedFields994(job,entry.fields,channel):safe988(m,entry.fields,local),plans=[]
  for(const [key,value] of Object.entries(fields)){
  if(key==='durationMinutes'||job.originalOnly9910&&key!=='originalLanguage')continue
  if(key==='release'&&releasePlan||local&&job.local[key]!==value||tv&&key!=='language')continue
  const copy=splitDoc(raw).m
  applyField988(copy,key,value)
  const primary=print222(m.format)?'editionLanguage':'originalLanguage'
  const label=key===primary?'idioma':key==='publisher'&&m.format==='Jogo'?'publicadora':labels988[key]
  const reason=key==='durationMinutes'?'Duração audiovisual ausente':'Falta preencher · '+(label==='idioma'?labels988[primary]:label)
  const display=key==='durationMinutes'?value+' min':languagePreview9910(key,value)
  const provider=channel?.provider||(local?provider9811(m,key):tv?'TVmaze':'Wikidata')
  const url=local||channel?'':tv?'https://www.tvmaze.com/shows/'+job.source.value:'https://www.wikidata.org/wiki/'+entry.source
  const meta988={key,value,provider,url,at:entry.at,...((local||entry.proof995===true)&&safeProposal995(m,job,entry,key,value)?{verified9810:true}:{})}
  plans.push({reason,label,key,meta988,before:raw,after:updateText260(raw,copy),
   details:[String(display),provider,new Date(entry.at).toLocaleDateString('pt-BR')]})
 }
 return plans
}
// O lote usa uma só versão de cada nota. Planos simultâneos de histórico e
// datas são compostos antes dos novos campos, cada um validado de novo.
function merge988(changes,patches){
 for(const c of patches){
  const prior=changes.get(c.path)
  if(prior&&prior.before!==c.before)throw Error('A ficha mudou. Refaça o Diagnóstico.')
  const base=prior?.after||c.before,m=splitDoc(base).m
  applyField988(m,c.meta988.key,c.meta988.value)
  changes.set(c.path,{...(prior||{path:c.path,before:c.before}),after:updateText260(base,m)})
 }
}
function totals988(q,now=Date.now()){
 const entries=Object.values(q.jobs),count=state=>entries.filter(x=>x.state===state).length
 const n=entries.length,ok=entries.filter(j=>['checked','review'].includes(j.state)&&j.due>now).length
 const next=entries.reduce((when,j)=>Math.min(when,j.due),Infinity)
 const review=entries.filter(j=>j.state==='review'&&j.due>now).length
 return {n,ok,review,next,retry:count('retry'),unavailable:count('unavailable')}
}
// INICIO FILA 987
// A preferência e a fila pertencem ao dispositivo. O cache normal do Diagnóstico
// guarda as propostas, nunca uma cópia da ficha ou da resposta da API.
const queueKey987='phantasmagoria.queue.987'
function queueRead987(core){
 const raw=core.app.loadLocalStorage?.(queueKey987)
 if(raw==null)return {version:1,enabled:true,jobs:{}}
 const q=JSON.parse(raw)
 if(q?.version!==1||typeof q.enabled!=='boolean'||!q.jobs||typeof q.jobs!=='object'||Array.isArray(q.jobs))throw Error('Fila incompatível')
 for(const [id,j] of Object.entries(q.jobs)){
  if(!j||!['pending','retry','unavailable','checked','review'].includes(j.state)||
     !Number.isFinite(j.due)||!Number.isInteger(j.tries)||j.tries<0)delete q.jobs[id]
 }
 return q
}
function queueWrite987(core,q){
 const raw=JSON.stringify(q)
 if(core.app.loadLocalStorage?.(queueKey987)===raw)return
 core.app.saveLocalStorage(queueKey987,raw)
 if(core.app.loadLocalStorage(queueKey987)!==raw)throw Error('Fila não gravada')
}
function awake987(core,scope){
 return !core.dead541&&!core.updating&&!core.restart140&&!core.cards230&&!core.scanning540&&!core.releaseState550?.scanning540&&
  !core.sync800?.applying&&globalThis.navigator?.onLine!==false&&(!!scope||!globalThis.document?.hidden)
}
function candidates987(core){
 return collect995(core.rows(),files177(core))
}
function collect995(rows,files){
 const step=scan995(rows)
 for(const item of rows)step.work(item)
 for(const item of lifeRows543(files,rows))step.author(item)
 return step.finish()
}
function scan995(rows){
 const access994={},list=new Map(),ambiguous=new Set()
 function add(m,kind,key,revision){
  const ref=kind+':'+key
  const id=hash141(JSON.stringify([ref,revision]))
  if(list.has(ref)&&list.get(ref).id!==id)ambiguous.add(ref)
  else list.set(ref,{m,kind,key,revision,id})
 }
 let guard
 function work({m,f}){
  if(m?.private||m?.phPrivate||m?.demo||m?.phExample161)return
  const metadata=candidate988(m,access994),k=metadata?.identity9811
  const original=metadata&&originalJob9910(m,metadata)
  if(original)list.set('metadata:'+original.key,original)
  if(metadata&&(!k||(guard??=identityGuard9811(rows))(f?.path,m,k,metadata.local[k])))list.set('metadata:'+metadata.key,metadata)
  if(m?.type==='work'&&m.format==='Jogo'&&m.title&&!m.demo&&!m.phExample161&&!m.isbn&&pc202(m)&&
    steamId202(m.steamAppId)&&future261(null,m,date())&&fields550(m).length){
   const key=key550(m)
   add(m,'steam',key,key)
  }
  if(!m||m.phExample161||m.type!=='work'||!m.title||!['Série','Minissérie'].includes(m.format)||m.isbn)return
  if(!Number.isSafeInteger(+m.tv174)||+m.tv174<=0||!fields550(m).length)return
  const key=key550(m)
  add(m,'tv',key,key)
 }
 function author({m}){
  if(!key540(m)||!qid22(personId202(m))||m.birthUnknown&&m.died)return
  add(m,'author',key540(m),lifeRevision821(m))
 }
 return {work,author,finish(){for(const ref of ambiguous)list.delete(ref);return list}}
}
function cache987(core,job){
 if(job.kind==='metadata')return null
 const item=core.settings[['tv','steam'].includes(job.kind)?'dates550':'life540']?.[job.key]
 return ['tv','steam'].includes(job.kind)||lifeCurrent821(job.m,item)?item:null
}
function needsReview987(job,item,now){
 return !!(['tv','steam'].includes(job.kind)?item.changes?.length:changes540(job.m,item,now).length)
}
function releaseFailed999(item,now=Date.now()){
 return !!item?.failed541&&Number.isFinite(item.next999)&&item.next999>now
}
function reconcile987(core,queue,candidates,now){
 const next={},due=[]
 for(const job of candidates.values()){
  const old=queue.jobs[job.id],item=cache987(core,job)
  if(job.kind==='author'&&verified551(job.m,item,now))continue
  let entry
  if(job.kind==='metadata'&&job.source.property==='local'){
   entry=metadataResult988(job,null,old?.at>0&&old.at<=now&&old.due>now?old.at:now)
  }else if(job.kind==='metadata'&&old?.due>now&&['review','checked'].includes(old.state)){
   entry=old
  }else if(releaseFailed999(item,now)){
   entry={state:'retry',due:item.next999,tries:item.attempts999||1}
  }else if(current541(item,now)){
   entry={state:needsReview987(job,item,now)?'review':'checked',due:item.at+(item.id?1:7)*day540,tries:0}
  }else if(old&&['retry','unavailable'].includes(old.state)&&Number.isFinite(old.due)&&Number.isInteger(old.tries)&&old.tries>=0){
   entry=old
  }else entry={state:'pending',due:now,tries:0}
  next[job.id]={...entry,kind:job.kind}
  if(entry.due<=now)due.push(job)
 }
 queue.jobs=next
 return due.sort((a,b)=>next[a.id].due-next[b.id].due)
}
// A fila não descobre entidades por nome nem usa credenciais. A busca de
// série permanece restrita ao ID do TVmaze e a autoria ao QID confirmado.
async function lookup987(job,active){
 const m=job.m
 if(!active()||!m)return job.kind==='metadata'?{fields:{}}:{id:'',changes:[]}
 if(job.kind==='metadata'){
  if(job.source?.property==='tv'&&(!Number.isSafeInteger(job.source.value)||job.source.value<=0||
     job.source.value!==+m.tv174||!series(m.format)))return {fields:{}}
  return lookup988(job,active)
 }
 if(job.kind==='steam'){
  const id=steamId202(m.steamAppId)
  if(!id||!pc202(m)||m.format!=='Jogo'||m.isbn||!active())return {id:'',changes:[]}
  const remote=await lookup550(m,active,true)
  if(!remote||remote.url!=='https://store.steampowered.com/app/'+id+'/')return {id:'',changes:[]}
  return compare550(m,remote)
 }
 if(job.kind==='tv'){
  // Uma alteração depois de montar a fila não deve iniciar uma busca por título ou ISBN.
  if(!['Série','Minissérie'].includes(m.format)||m.isbn||!Number.isSafeInteger(+m.tv174)||+m.tv174<=0)
   return {id:'',changes:[]}
  const remote=await lookup550(m,active)
  if(!remote||remote.url!=='https://www.tvmaze.com/shows/'+Number(m.tv174))return {id:'',changes:[]}
  return compare550(m,remote)
 }
 const id=personId202(m),data=await items22([id],'claims'),e=data?.[id]
 if(e&&Object.hasOwn(e,'missing'))return {}
 if(e?.id!==id||!e.claims)throw Error('Resposta incompleta')
 return record540(e,id,Date.now(),date(),!!m.organization)
}
function evidence987(job,item,now){
 const fields={}
 function field(key,old,d){
  fields[key]=old&&!d.startsWith(old)?'divergent':'identified'
 }
 if(['tv','steam'].includes(job.kind)){
  for(const {s,e,old,d} of item.changes||[])field('release/'+s+'/'+e,old,d)
 }else{
  for(const {k,prev,d} of changes540(job.m,item,now))field(k,prev,d)
 }
 return {source:job.kind==='steam'?'Steam':job.kind==='tv'?'TVmaze':'Wikidata',fields}
}
function defer987(entry,error,now,host){
 const permanent=permanent565(error)
 const tries=Math.min(16,entry.tries+1)
 const delay=permanent?7*day540:Math.min(day540,300000*2**(tries-1))
 const retry=Number.isFinite(error?.retryAt558)?error.retryAt558:0
 return {state:permanent?'unavailable':'retry',tries,due:Math.max(now+delay,retry,coverPause.get(host)||0)}
}
async function cycle987(core,lookup=lookup987,clock=()=>Date.now(),scope=null){
 if(core.running987||!awake987(core,scope))return
 const queue=scope?.queue||queueRead987(core)
 if(!queue.enabled)return
 const before=core.epoch987
 core.running987=true
 try{
  const now=clock(),candidates=scope?.candidates||candidates987(core)
  const due=scope?.due||reconcile987(core,queue,candidates,now)
  if(!scope){
   queue.coverage989=coverage989(core,candidates,queue,now)
   queueWrite987(core,queue)
  }
  const host=j=>j.kind==='metadata'&&metadataChannel994(j)?.host||(j.kind==='steam'?'store.steampowered.com':j.kind==='tv'||j.source?.property==='tv'?'api.tvmaze.com':j.kind==='metadata'&&j.source?.property!=='qid'?'query.wikidata.org':'www.wikidata.org')
  const job=due.find(j=>!(coverPause.get(host(j))>now)&&!(j.kind==='metadata'&&host(j)==='query.wikidata.org'&&coverPause.get('www.wikidata.org')>now))
  if(!job)return
  const entry=queue.jobs[job.id],prior=cache987(core,job)
  if(scope){scope.current=job;if(!scope.fresh(job)){scope.due.splice(scope.due.indexOf(job),1);return}}
  const active=()=>awake987(core,scope)&&core.epoch987===before&&(scope?scope.active():queueRead987(core).enabled)
  if(!active())return
  let found,error
  try{found=await lookup(job,active)}catch(e){error=e||Error('Consulta incompleta')}
  if(!active())return
  // Uma edição, remoção, sincronização ou consulta manual durante a requisição
  // invalida a resposta. Uma troca de origem também muda a revisão.
  const fresh=scope?scope.fresh(job):candidates987(core).get(job.kind+':'+job.key)
  if(fresh?.id!==job.id||cache987(core,fresh)!==prior){if(scope)scope.due.splice(scope.due.indexOf(job),1);return}
  const at=clock()
  if(error){
   queue.jobs[job.id]={...defer987(entry,error,at,host(job)),kind:job.kind}
  }else if(job.kind==='metadata'){
   queue.jobs[job.id]=metadataResult988(fresh,found,at)
  }else{
   const item={...found,at,revision821:job.revision}
   item.evidence987=evidence987(fresh,item,at)
   const name=['tv','steam'].includes(job.kind)?'dates550':'life540',old=core.settings[name]
   const updated={...old,[job.key]:item}
   core.settings[name]=updated
   let saved=false
   try{saved=await core.save()!==false}finally{
    if(!saved&&core.settings[name]===updated)core.settings[name]=old
   }
   if(!saved)throw Error('Falha ao salvar evidências')
   if(!active())return
   queue.jobs[job.id]={kind:job.kind,state:needsReview987(fresh,item,at)?'review':'checked',due:at+(item.id?1:7)*day540,tries:0}
   ;(job.kind==='tv'?core.releaseState550:core)?.lifeProgress540?.()
  }
  if(active()){
   queue.coverage989=coverage989(core,candidates,queue,at)
   queueWrite987(core,queue)
   if(scope)scope.due.splice(scope.due.indexOf(job),1)
   return job
  }
 }finally{core.running987=false}
}
// Uma sessão por janela. Sem temporizador na inicialização ou na Estante.
function startDiagnostic995(core,box,rows,people,free,present,progress=()=>{},armDates=()=>{}){
 if(!box.contentEl?.isConnected)return
 if(!core.app?.loadLocalStorage||!core.app?.saveLocalStorage){armDates();return}
 core.session995?.close()
 const root=box.contentEl,prior=box.onClose
 let timer=null,closed=false,stage=0,index=0,scheduled=false
 const scan=scan995(rows),refs=new Map(),local=[],session={close}
 const mounted=()=>!closed&&core.session995===session&&root.isConnected&&!core.dead541&&!core.restart140
 // O Diagnóstico aberto mantém a sessão mesmo quando a janela perde o foco ou fica oculta.
 const available=()=>mounted()&&!core.updating&&!core.sync800?.applying&&!core.sync800?.busy&&!core.lock150&&!core.cards230&&!core.scanning540&&!core.releaseState550?.scanning540&&free()
 const active=()=>available()&&globalThis.navigator?.onLine!==false
 function close(settled=false){
  if(closed)return
  if(settled&&mounted())armDates()
  closed=true
  clearTimeout(timer)
  globalThis.window?.removeEventListener?.('online',wake)
  if(core.session995===session){core.epoch987=(core.epoch987||0)+1;delete core.session995}
 }
 function wake(){
  if(!scheduled&&mounted())schedule(200)
 }
 function schedule(ms){
  clearTimeout(timer)
  if(!mounted()){close();return}
  timer=setTimeout(run,ms)
 }
 function remember(row){
  if(!row.f)return
  const f=row.f
  refs.set(row.m,{f,path:f.path,time:f.stat?.mtime,size:f.stat?.size})
 }
 function fresh(job){
  const r=refs.get(job.m)
  if(!r||r.path!==r.f.path||r.time!==r.f.stat?.mtime||r.size!==r.f.stat?.size)return
  if(core.app.vault?.getAbstractFileByPath&&core.app.vault.getAbstractFileByPath(r.path)!==r.f)return
  if(job.kind==='metadata'&&!sameJob9910(job.m,job))return
  if(job.kind==='author'&&lifeRevision821(job.m)!==job.revision)return
  if(['steam','tv'].includes(job.kind)&&key550(job.m)!==job.key)return
  return job
 }
 const scope={active,fresh}
 function paint(){
  // A rodada mede o que resta agora. Uma nova tentativa futura já foi tratada nesta rodada.
  if(mounted()&&scope.queue)progress(scope.total-scope.due.length,scope.total)
 }
 async function run(){
  if(!mounted()){close();return}
  if(!available()||core.running987){schedule(1500);return}
  scheduled=true
  try{
   if(stage===0){
    // Ceder o controle entre trechos da lista já lida pelo Diagnóstico.
    const until=Date.now()+6
    do{
     const row=rows[index++]
     if(row?.m?.type==='work'){remember(row);scan.work(row)}
    }while(index<rows.length&&Date.now()<until)
    if(index<rows.length){schedule(12);return}
    for(const row of people){remember(row);scan.author(row)}
    const candidates=scan.finish(),queue=queueRead987(core),now=Date.now()
    queue.enabled=true
    const due=reconcile987(core,queue,candidates,now)
    queue.coverage989=coverage989(core,candidates,queue,now)
    if(!mounted())return
    queueWrite987(core,queue)
    Object.assign(scope,{candidates,queue,due,total:Object.keys(queue.jobs).length})
    for(const job of candidates.values())if(job.kind==='metadata'&&job.source.property==='local'&&queue.jobs[job.id]?.state==='review')local.push(job)
    stage=1
   }
   paint()
   if(local.length){
    const batch=local.splice(0,6).filter(fresh)
    if(batch.length)await present(batch.map(job=>({job,f:refs.get(job.m).f})),scope.queue,available)
    if(local.length){schedule(35);return}
   }
   if(!scope.due.length){close(true);return}
   if(!active())return
   const before=scope.due.length
   scope.current=null
   const job=await cycle987(core,lookup987,()=>Date.now(),scope)
   if(!mounted())return
   paint()
   if(job&&scope.queue.jobs[job.id]?.state==='review'&&fresh(job)&&available())
    await present([{job,f:refs.get(job.m).f}],scope.queue,available)
   if(!scope.due.length||!scope.current&&scope.due.length===before){close(true);return}
   schedule(1800)
  }catch{
   // Preservar o cache e os comandos manuais se a fila local estiver indisponível.
   close(true)
  }finally{scheduled=false}
 }
 core.session995=session
 box.onClose=()=>{close();prior?.call(box)}
 globalThis.window?.addEventListener?.('online',wake)
 schedule(160)
}
// FIM FILA 987
const day540=86400000
function month550(value){
 const match=/^(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+([1-9]\d{3})$/i.exec(String(value||'').trim())
 if(!match)return ''
 const index='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(match[1].slice(0,3).toLowerCase())
 return index<0?'':match[2]+'-'+String(index+1).padStart(2,'0')
}
// Catálogo público por edição televisiva. Dias civis no Japão, sem interpolar intervalos.
// Fuji TV · índice e horários em allcinema.net/cinema/241179. A grade juntou 3 e 4.
// Os capítulos 19 e 20 não têm estreia televisiva original confirmada.
// WOWOW · sábados às 24h30. Dias conferidos em anilist.org/anime/tv/1255-kemonozume/episodes.
const broadcasts9910=new Map([
 [26,{name:'texhnolyze',year:2003,first:'2003-04-17',url:'https://www.fujitv.co.jp/b_hp/texhno/backnumber/list.html',
  days:['04-17','04-24','05-01','05-01','05-15','05-22','05-29','06-05','06-12','06-26','07-03',
   '07-17','07-24','07-31','08-14','08-21','09-04','09-11',null,null,'09-18','09-25']}],
 [1454,{name:'kemonozume',year:2006,first:'2006-08-05',url:'https://www.allcinema.net/cinema/325579',
  days:['08-06','08-13','08-20','08-27','09-10','09-17','09-24','10-01','10-08','10-15','10-22','10-29','11-05']}]
])
function broadcast9910(m){
 if(m.format!=='Anime'||m.tv174||m.imdb22||m.isbn||m.phExample161||m.private||m.phPrivate||m.demo)return
 const series=broadcasts9910.get(+m.mal174)
 if(!series||words1710(m.title)!==series.name||m.episodeLayout345&&Object.keys(m.episodeLayout345).length)return
 const first=series.year+'-'+series.days[0]
 if(![series.first,first].includes(m.release)||![series.first,first].includes(m.seasonReleases320?.[1]))return
 const rows=seasonStats174(m).rows
 if(rows.length!==1||rows[0].id!==1||rows[0].known!==series.days.length||rows[0].t!==series.days.length)return
 return series
}
function calendar9910(m,series){
 const dates={}
 series.days.forEach((day,index)=>{
  if(day&&!m.episodeReleases?.[1]?.[index+1]&&!m.episodeReleaseLocks320?.[1]?.[index+1])dates[index+1]=series.year+'-'+day
 })
 return {url:series.url,episodeReleases:{1:dates}}
}
function broadcastSnapshot9910(core,targets){
 // Usar o catálogo já na leitura local, sem aguardar a fila de consultas externas.
 const old=core.settings.dates550||{},now=Date.now()
 let snapshot=old
 for(const {m} of targets){
  const calendar=broadcast9910(m)
  if(!calendar)continue
  const key=key550(m),entry=old[key]
  if(entry&&!entry.failed541&&current541(entry,now)&&entry.revision821===key)continue
  if(snapshot===old)snapshot={...old}
  snapshot[key]={at:now,...compare550(m,calendar9910(m,calendar)),revision821:key}
 }
 if(snapshot!==old)core.settings.dates550=snapshot
 return snapshot
}
function key550(m){
 return (isbnBR(m.isbn)?'print563:'+edition563(m)+':':categoryOf(m.format)==='Cinema'?'br554:':'r')+hash141(JSON.stringify([m.format,m.title,m.original,m.creator,m.publisher,m.volume,m.platform,m.isbn,m.steamAppId,m.imdb22,m.tv174,m.mal174,...(m.format==='Anime'&&+m.mal174&&!m.tv174&&!m.imdb22?['episodes9910']:[]),...(m.audioId22?[m.audioId22]:[]),m.release,m.releaseStatus,m.seasons,m.seasonReleases320,m.seasonReleaseStatus320,m.episodeReleases,m.episodeReleaseStatus320,m.episodeNames,m.knownEpisodes320,m.season,m.total,...(!isbnBR(m.isbn)&&m.aliases?.length?[m.aliases]:[]),...(series(m.format)?[m.seasonReleaseLocks320,m.episodeReleaseLocks320,m.excludedSeasons344,m.episodeLayout345]:[])]))
}
function fields550(m,today=date()){
 if(m.type!=='work'||m.phExample161||!m.title)return []
 const out=[]
 const add=(s,e,value,status,seen)=>{
  const old=internalDate320(value)
  if(old.length<10||old>today||old===today&&status!=='released'&&!seen)out.push({s,e,old,seen:seen||status==='released'})
 }
 add(0,0,m.release,m.releaseStatus,m.started||m.finished||+m.position>0||m.status===states[1])
 if(series(m.format)){
  for(const r of seasonStats174(m,today).rows){
   const s=r.id
   if(!r.known&&!m.seasonReleases320?.[s]&&!m.seasonReleaseStatus320?.[s]&&!(s in (m.seasons||{})))continue
   if(!m.seasonReleaseLocks320?.[s])add(s,0,m.seasonReleases320?.[s],m.seasonReleaseStatus320?.[s],r.n||r.checked?.length)
   for(let e=1;e<=Math.min(10000,r.known);e++)if(!m.episodeReleaseLocks320?.[s]?.[e])add(s,e,m.episodeReleases?.[s]?.[e],m.episodeReleaseStatus320?.[s]?.[e],seenEpisode320(r,e))
  }
 }
 return out
}
function edition563(m){
 return hash141(JSON.stringify([isbnBR(m.isbn),m.format,m.title,m.volume,m.publisher,m.language,m.total,m.edition,m.creator]))
}
function matchesEdition563(m,b){
 if(!b.title||!validPrint220(m,b))return false
 const expected=Number(m.volume||volume220(m.title).volume),found=Number(b.volume||volume220(b.title).volume)
 if(expected&&expected!==found)return false
 if(!imprint220(b.publisher)||m.publisher&&imprint220(m.publisher)!==imprint220(b.publisher))return false
 const lang=sourceLanguage222(b.languages??b.language)
 if(m.language&&m.language!=='other'&&(lang.languageAmbiguous222||lang.language&&lang.language!==m.language))return false
 const pages=Number(b.pageCount||b.number_of_pages||b.page_count)
 if(pages&&+m.total&&pages!==+m.total)return false
 return true
}
// Older checks keyed the edition with its prior release. Rebuild that exact key,
// never infer a previous date from the title or from today's provider response.
function suspect564(key,item){
 if(!/^r[a-f0-9]{64}$/.test(key)||!item?.at||item.pending542||item.failed541||item.review||!Array.isArray(item.changes)||item.changes.length!==1)return
 const {s,e,old,d}=item.changes[0]||{}
 if(s!==0||e!==0||typeof old!=='string'||typeof d!=='string'||!old||!d||!validLaunch(old)||!validLaunch(d)||d.startsWith(old)||old.startsWith(d))return
 if(d>date().slice(0,d.length))return
 try{
  const u=new URL(item.id)
  if(u.protocol!=='https:'||u.username||u.password||u.port)return
  const id=u.hostname==='books.google.com'&&u.pathname==='/books'?u.searchParams.get('vid')?.match(/^ISBN(\d+)$/)?.[1]:
   u.hostname==='openlibrary.org'?u.pathname.match(/^\/isbn\/(\d+)$/)?.[1]:
   u.hostname==='brasilapi.com.br'?u.pathname.match(/^\/api\/isbn\/v1\/(\d+)$/)?.[1]:''
  const code=isbnBR(id)
  if(code)return {code,key,old,d,url:item.id}
 }catch{}
}
function index564(cache,rows){
 const candidates=new Map()
 for(const [key,item] of Object.entries(cache)){
  const c=suspect564(key,item)
  if(!c)continue
  const id=c.code+'/'+c.d
  if(!candidates.has(id))candidates.set(id,[])
  candidates.get(id).push(c)
 }
 if(!candidates.size)return new Map()
 const unique=new Map()
 for(const {m,f} of rows){
  if(m.type!=='work')continue
  const isbn=isbnBR(m.isbn)
  if(isbn)unique.set(isbn,unique.has(isbn)?null:f.path)
 }
 for(const list of candidates.values())for(const c of list)c.path=unique.get(c.code)
 return candidates
}
function restoreDate564(raw,m,path,index,kept){
 if(!index.size||unit(m.format)!=='Páginas')return
 const current=internalDate320(m.release),list=index.get(isbnBR(m.isbn)+'/'+current)
 if(!list)return
 const hits=list.filter(c=>c.path===path&&'r'+key550({...m,release:c.old}).slice(-64)===c.key)
 if(hits.length!==1)return
 const {old,url}=hits[0],key=dateKey561(path,m,'restore564',current,old,kept)
 if(kept?.(key,'Data atual '+displayDate320(current)+' · Anterior '+displayDate320(old)))return
 const before=splitDoc(raw).m
 if(internalDate320(before.release)!==current||key550(before)!==key550(m))return
 before.release=old
 return {before:raw,after:updateText260(raw,before),release550:url,restore564:true,
  keep561:[{key,name:'Obra'}],details:['Restaurar data anterior · '+displayDate320(current)+' → '+displayDate320(old)]}
}
function weakPrint561(m,old,d,proof,today){
 if(!isbnBR(m.isbn))return false
 if(proof?.edition563!==edition563(m))return true
 if(!old||d===old||d.startsWith(old))return false
 // A historical period identifies the registered edition or printing.
 if(old<=today.slice(0,old.length)||d.length<old.length)return true
 return !proof.publisher563
}
function dateKey561(path,m,field,old,d,kept){
 const legacy=hash141(JSON.stringify([path,m.type,m.title,m.format,m.isbn,m.volume,m.publisher,m.platform,m.imdb22,m.tv174,m.mal174,m.personId202,field,old,d]))
 return kept?.key981?.(legacy,field,old,d)||legacy
}
function compare550(m,remote,today=date()){
 if(categoryOf(m.format)==='Cinema'&&remote.region554!=='BR')return {id:'',changes:[]}
 const changes=[]
 let known=0
 for(const {s,e,old} of fields550(m,today)){
  const d=e?remote.episodeReleases?.[s]?.[e]:s?remote.seasonReleases320?.[s]:remote.release
  if(!d||!validLaunch(d)||!s&&weakPrint561(m,old,d,remote,today))continue
  if(e&&m.episodeNames?.[s]?.[e]&&remote.episodeNames?.[s]?.[e]&&words1710(m.episodeNames[s][e])!==words1710(remote.episodeNames[s][e]))continue
  known++
  if(!old.startsWith(d))changes.push({s,e,old,d})
 }
 return {...(known&&remote.edition563?{edition563:remote.edition563,publisher563:!!remote.publisher563}:{}),id:known?remote.url:'',changes,review:!!remote.review,...(remote.region554==='BR'?{region554:'BR'}:{})}
}
function plan550(raw,item,today=date(),path='',kept){
 const calendar=[...broadcasts9910.values()].find(x=>x.url===item?.id)
 if(!item?.changes?.length||!calendar&&!/^https:\/\/(?:www\.themoviedb\.org\/(?:movie|tv)(?=\/[1-9]\d*$)|anilist\.co\/anime(?=\/[1-9]\d*$)|www\.googleapis\.com|openlibrary\.org|store\.steampowered\.com|www\.adorocinema\.com|www\.wikidata\.org|www\.tvmaze\.com|myanimelist\.net|books\.google\.com|www\.darksidebooks\.com\.br|www\.companhiadasletras\.com\.br|www\.antofagica\.com\.br|rocco\.com\.br|editoradraco\.com|faroeditorial\.com\.br|brasilapi\.com\.br|(?:music|books|itunes)\.apple\.com)\//.test(item.id)||item.pending542||item.failed541||!current541(item,Date.now()))return
 const {m,body}=splitDoc(raw),fields=new Map(fields550(m,today).map(x=>[x.s+'/'+x.e,x]))
 if(item.revision821&&item.revision821!==key550(m))return
 if(calendar){
  if(broadcast9910(m)!==calendar)return
  const dates=calendar9910(m,calendar).episodeReleases[1]
  if(item.changes.some(({s,e,old,d})=>s!==1||old||!Number.isInteger(e)||!d||dates[e]!==d))return
 }
 if(item.id.startsWith('https://anilist.co/')&&m.format!=='Anime'||
    item.id.startsWith('https://www.themoviedb.org/movie/')&&m.format!=='Filme'||
    item.id.startsWith('https://www.themoviedb.org/tv/')&&!['Série','Minissérie'].includes(m.format))return
 if(categoryOf(m.format)==='Cinema'&&(item.region554!=='BR'||!/^https:\/\/www\.(?:adorocinema\.com\/filmes\/filme-\d+\/?|wikidata\.org\/wiki\/Q\d+|themoviedb\.org\/movie\/[1-9]\d*)$/.test(item.id)))return
 const details=[],keep561=[],trace989=[]
 let manual=false
 for(const {s,e,old,d} of item.changes){
  const f=fields.get(s+'/'+e)
  if(!f||old!==f.old||!d||!validLaunch(d)||old.startsWith(d)||!s&&weakPrint561(m,old,d,item,today))continue
  const trace={source:provider989(item.id),field:'release/'+s+'/'+e,at:item.at}
  const historical=!!old&&old<today&&d<today&&!d.startsWith(old)
  const label=!old?'Data encontrada':d.startsWith(old)?'Maior precisão':historical?'Datas divergentes':d<old?'Antecipação':'Adiamento'
  const name=!s?(item.region554==='BR'?'Brasil':'Obra'):'T'+s+(e?' Ep. '+e:'')
  if(old&&kept){
   const key=dateKey561(path,m,'release/'+s+'/'+e,old,d,kept)
   if(kept(key,name+' · '+displayDate320(old)+' mantida · Sugestão '+displayDate320(d)))continue
   keep561.push({key,name,trace})
  }
  const first=!s&&[m.started,m.finished,...history(body).filter(x=>x.status!==states[2]).map(x=>x.date)].filter(x=>x&&validLaunch(x)).sort()[0]
  const conflict=d.length<old.length||d>today&&f.seen||first&&d.slice(0,first.length)>first||item.review||!!(item.evidence987&&old&&!d.startsWith(old))
  trace989.push(trace)
  details.push(name+' · '+label+' · '+(old?displayDate320(old):'Sem data')+' → '+displayDate320(d)+(conflict?' (revisar)':''))
  if(conflict){manual=true;continue}
  if(e){m.episodeReleases??={};m.episodeReleases[s]??={};m.episodeReleases[s][e]=d}
  else if(s){m.seasonReleases320??={};m.seasonReleases320[s]=d}
  else m.release=d
 }
 if(details.length)return {release550:item.id,trace989,checked987:item.evidence987?item.at:0,keep561,before:raw,after:manual?raw:updateText260(raw,m),details,manual}
}
function published552(value){
 const d=String(value||'').trim()
 if(validLaunch(d))return d
 const match=/^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(d)||/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/i.exec(d)
 if(!match)return month550(d)
 const first=/^\d/.test(match[1]),month=month550(match[first?2:1]+' '+match[3])
 const iso=month+'-'+match[first?1:2].padStart(2,'0')
 return validLaunch(iso)?iso:''
}
// Só guardar códigos e nomes conhecidos. Nunca armazenar a URL nem a mensagem do serviço.
const releaseSources999=['TVmaze','Steam','AniList','Jikan','TMDB','IGDB','Wikidata','AdoroCinema','Apple','Google Books','Open Library','Editora']
function sourceError999(error,source){
 const e=error instanceof Error?error:Object.assign(Error('Consulta indisponível'),{status560:error?.status560,retryAt558:error?.retryAt558})
 if(!e.source999&&releaseSources999.includes(source))try{e.source999=source}catch{}
 return e
}
function releaseIssue999(error){
 const status=Number(error?.status560),message=String(error?.message||'')
 const issue999=status===429||/\b429\b|em pausa/i.test(message)?'limit':
  [401,403].includes(status)?'access':
  status===408||/demorou|timeout|timed out|tempo esgotado/i.test(message)?'timeout':
  status>=500||/indisponível/i.test(message)?'server':
  /offline|sem conexão/i.test(message)?'offline':
  /fetch|connection|network|conexão|load failed|ECONN|ETIMEDOUT/i.test(message)?'network':
  permanent565(error)?'invalid':'unknown'
 return {issue999,...(releaseSources999.includes(error?.source999)?{source999:error.source999}:{})}
}
function permanent565(error){
 const n=error?.status560
 return n>=400&&n<500&&![408,425,429].includes(n)||['SyntaxError','ReferenceError','RangeError'].includes(error?.name)||error?.name==='TypeError'&&!/fetch|network|load failed|connection/i.test(String(error))
}
function sources565(){
 let answered=false,failure
 return {
  ok(){answered=true},
  fail(e){
   if([404,410].includes(e?.status560)||/\b404$/.test(e?.message))answered=true
   else if(!failure||permanent565(failure)||!permanent565(e)&&(e?.retryAt558||0)>(failure?.retryAt558||0))failure=e
  },
  finish(inconclusive=false){
   if(failure&&(!answered||inconclusive&&!permanent565(failure)))throw failure
  }
 }
}
async function printDates552(m,code,get){
 if(!code||isbnBR(m.isbn)!==code)return
 const results=[],old=internalDate320(m.release),edition=edition563(m)
 const exact=ids=>{
  const codes=[ids].flat().map(isbnBR).filter(Boolean)
  return codes.length&&codes.every(id=>id===code)
 }
 const sources=sources565()
 const attempt=async(url,read)=>{
  try{
   const data=await get(url)
   if(!data||typeof data!=='object'||data.error||data.errors)throw SyntaxError('Resposta inválida')
   read(data);sources.ok()
  }catch(error){sources.fail(sourceError999(error,url.startsWith('https://www.googleapis.com/')?'Google Books':url.startsWith('https://openlibrary.org/')?'Open Library':'Editora'))}
 }
 const add=(meta,release,url,publisher563=false)=>{
  if(!release||!validLaunch(release)||!matchesEdition563(m,meta))return
  const candidate={release,url,edition563:edition,publisher563}
  if(!weakPrint561(m,old,release,candidate,date()))results.push(candidate)
 }
 const publisher=m.publisher&&['dark','cia','ant','ro','draco','faro'].find(k=>imprint220(brHosts[k][0])===imprint220(m.publisher))
 if(publisher){
  const [label,host,kind]=brHosts[publisher]
  const url='https://'+host+(kind==='v'?'/api/catalog_system/pub/products/search?ft=':'/wp-json/wc/store/v1/products?sku=')+code
  await attempt(url,rows=>{
   for(const x of rows){
    if(kind==='v'){
     const declared=isbnBR(x.ISBN?.[0])
     if(declared&&declared!==code||!exact(x.items?.map(i=>i.ean)))continue
     add({title:x.productName,publisher:x.brand||label},publication552(x),url,true)
    }else{
     const attr=n=>x.attributes?.find(a=>a.name===n)?.terms?.[0]?.name
     const declared=isbnBR(attr('ISBN')),sku=isbnBR(x.sku)
     if((declared||sku)!==code||sku&&sku!==code)continue
     add({title:x.name,publisher:attr('Selo editorial')||label},internalDate320(attr('Data de publicação')),url,true)
    }
   }
  })
 }
 if(results.length){
  const best=results.sort((a,b)=>b.release.length-a.release.length)[0]
  if(!results.every(x=>best.release.startsWith(x.release)))return
  if(best.release.length===10||old&&!best.release.startsWith(old))return best
 }
 await attempt('https://www.googleapis.com/books/v1/volumes?q=isbn%3A'+code,data=>{
  for(const {volumeInfo:b} of data.items||[])if(exact(b?.industryIdentifiers?.map(i=>i.identifier)))add(b,b.publishedDate,'https://books.google.com/books?vid=ISBN'+code)
 })
 if(!old||!results.some(x=>x.release.length===10&&!x.url.startsWith('https://books.google.com/'))){
  const link='https://openlibrary.org/isbn/'+code
  await attempt(link+'.json',b=>{
   if(!exact([b.isbn_10,b.isbn_13].flat()))return
   const d=b.publish_date
   add({...b,publisher:b.publishers?.[0]},published552(d),link)
  })
 }
 // Uma fonte vazia ou um único registro sem confirmação não encerram a
 // consulta se a outra fonte pediu uma nova tentativa.
 const best=results.filter(x=>!x.url.startsWith('https://books.google.com/')).sort((a,b)=>b.release.length-a.release.length)[0]
 if(!best)return sources.finish(true)
 if(!results.every(x=>best.release.startsWith(x.release)||x.release.startsWith(best.release)))return
 if(!old&&!best.publisher563){
  const agreeing=new Set(results.filter(x=>x.release.startsWith(best.release)).map(x=>new URL(x.url).hostname))
  if(agreeing.size<2){
   const publisher=results.find(x=>x.publisher563&&!x.url.startsWith('https://books.google.com/'))
   if(!publisher)return sources.finish(true)
   return publisher
  }
 }
 return best
}
async function audioDates552(m,get){
 const saved=/^apple:(\d+)$/.exec(m.audioId22)?.[1]
 const entity=({'Música':'song','Álbum':'album','EP':'album','Audiolivro':'audiobook'})[m.format]
 if(!entity||!saved&&!authorsOf(m.creator).length)return
 const url='https://itunes.apple.com/'+(saved?'lookup?id='+saved:'search?term='+encodeURIComponent(m.title)+'&entity='+entity+'&limit=20')+'&country=br'
 const {results}=await get(url),hits=new Map()
 for(const b of results){
  const track=entity==='song',id=track?b.trackId:b.collectionId
  if(!id||saved&&String(id)!==saved||!b.releaseDate)continue
  if(track?b.kind!=='song':entity==='album'?b.collectionType!=='Album':b.wrapperType!=='audiobook')continue
  const title=track?b.trackName:b.collectionName
  if(!title||words1710(m.title)!==words1710(title))continue
  if(authorsOf(m.creator).length&&(!b.artistName||!avCredits22(m.creator,b.artistName,true)))continue
  const link=track?b.trackViewUrl:b.collectionViewUrl
  if(!/^https:\/\/(?:music|books|itunes)\.apple\.com\//.test(link))continue
  const release=b.releaseDate.slice(0,10)
  if(release&&validLaunch(release))hits.set(id,{url:link,release,review:!saved})
 }
 if(hits.size===1)return [...hits.values()][0]
}
function target552(m){
 if(m.type!=='work'||m.private||m.phPrivate||m.phExample161||m.demo||!m.title)return false
 const supported=isbnBR(m.isbn)||categoryOf(m.format)==='Cinema'||series(m.format)||m.format==='Jogo'&&(pc202(m)||!m.platform&&steamId202(m.steamAppId))||['Música','Álbum','EP','Audiolivro'].includes(m.format)&&(/^apple:\d+$/.test(m.audioId22)||authorsOf(m.creator).length)
 return !!supported&&fields550(m).length>0
}
function cinemaDate554(text){
 const hit=words1710(text||'').match(/^(\d{1,2}) de ([a-z]+) de (\d{4}) (?:no cinema|nos cinemas)\b/)
 if(!hit)return ''
 const month='janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ').indexOf(hit[2])+1
 const d=hit[3]+'-'+String(month).padStart(2,'0')+'-'+hit[1].padStart(2,'0')
 return validLaunch(d)?d:''
}
function brazilClaim554(e){
 const hits=new Set()
 for(const c of e.claims?.P577||[]){
  const q=c.qualifiers||{},t=c.mainsnak?.datavalue?.value
  if(c.rank==='deprecated'||q.P291?.length!==1||q.P291[0].datavalue?.value?.id!=='Q155')continue
  if(Object.keys(q).some(k=>k!=='P291')||!t||t.precision!==11||t.before||t.after||t.calendarmodel&&!t.calendarmodel.endsWith('/Q1985727'))continue
  const d=date22(t)
  if(d)hits.add(d)
 }
 return hits.size===1?[...hits][0]:''
}
// Consultar só a obra. Os calendários de episódios continuam vinculados ao provedor original.
async function nativeDates997(m,active){
 if(!active()||m.private||m.phPrivate||m.phExample161||m.demo||m.kind==='collection')return
 const app=getCatalogApp993()
 if(!app)return
 const {format}=m,game=format==='Jogo',anime=format==='Anime',film=format==='Filme'
 if(!game&&!anime&&!film&&!['Série','Minissérie'].includes(format))return
 if(!game&&!fields550(m).some(f=>!f.s))return
 const title=clean983(m.title),original=clean983(m.original),creators=authorsOf(m.creator||m.author)
 if(!title||!title983(title)||[title,original].some(x=>/[@\[\]{}\\]|www\.|:\/\/|(?:^|\s)\w+:\/|[^\s]+\.(?:md|pdf)$/i.test(x)))return
 if(!creators.length||creators.some(n=>!clean983(n)||!words1710(n)||/^(?:desconhecid[oa]|sem autoria|varios|diversos|unknown)$/i.test(words1710(n))))return
 const platform=m.platform||(Array.isArray(m.platforms)&&m.platforms.length===1?m.platforms[0]:'')
 if(game&&(!pc202(m)||!clean983(platform)||creators.length!==1||m.steamAppId))return
 if(!film&&!game&&(m.tv174||m.imdb22))return
 const query={format,title,original,creator:creators.join('; '),platform:game?platform:'',dates997:true}
 // Uma fonte complementar indisponível não deve prender a consulta principal em novas tentativas.
 let rows
 try{rows=await nativeRows994(app,query,active)}catch{return}
 if(!active()||rows.length!==1)return
 const row=rows[0],meta=row.meta
 if(!meta?.author||!avCredits22(creators,meta.author,true)||!avTitle22(m,{...meta,names33:row.names}))return
 if(game)return row.source==='IGDB'?steamId202(meta.steamAppId):undefined
 const {dateId997:id}=row,release=meta.release
 if(!Number.isSafeInteger(id)||id<=0||!/^\d{4}-\d\d-\d\d$/.test(release)||!validLaunch(release))return
 const old=internalDate320(m.release)
 if(old&&!release.startsWith(old))return
 if(anime){
  if(row.source!=='AniList'||m.mal174&&+m.mal174!==row.mal994)return
  return {release,url:'https://anilist.co/anime/'+id}
 }
 // tmdb983 fornece exclusivamente cinema no Brasil (tipos 2/3) ou série de origem brasileira.
 if(row.source!=='TMDB'||m.imdb22&&m.imdb22!==row.imdb997)return
 return {release,url:'https://www.themoviedb.org/'+(film?'movie/':'tv/')+id,...(film?{region554:'BR'}:{})}
}
async function cinema554(m,search=catalog,active=()=>true){
 const title=x=>avTitle22(m,{...x.meta,names33:x.names})
 const director=x=>authorsOf(m.creator).length&&x.meta.author&&avCredits22(m.creator,x.meta.author,true)
 const sources=sources565()
 if(!active())return
 if(authorsOf(m.creator).length)try{
  const rows=(await search('adoroBR',m.title)).filter(x=>title(x)&&director(x))
  sources.ok()
  if(rows.length>1)return
  const r=rows[0]
  if(r?.brDate554&&r.brLink554)return {release:r.brDate554,url:r.brLink554,region554:'BR'}
 }catch(e){sources.fail(sourceError999(e,'AdoroCinema'))}
 if(!active())return
 try{
 const matches=(await search('wdFilm',m.title)).filter(x=>title(x)&&(m.imdb22?x.meta.imdb22===m.imdb22:director(x)))
 sources.ok()
 const film=matches[0]
 if(matches.length===1&&film.brDate554&&qid22(film.meta.wdId22))return {release:film.brDate554,url:wiki22+'/wiki/'+film.meta.wdId22,region554:'BR',review:true}
 }catch(e){sources.fail(sourceError999(e,'Wikidata'))}
 if(active()){
  const result=await nativeDates997(m,active)
  if(result)return result
 }
 sources.finish()
}
async function lookup550(m,active=()=>true,strictSteam=false){
 try{
  const remote=await releaseLookup998(m,active,strictSteam)
  return active()?remote:undefined
 }catch(error){
  // Uma sessão encerrada descarta a resposta sem consumir uma tentativa nem sinalizar erro de rede.
  if(active())throw error
 }
}
async function jikanEpisodes9910(m,mal,count,remote,get,active){
 const {jikan,checkNames}=episodeValues174(m)
 const names={},dates={}
 for(let page=1;page<=Math.min(10,Math.ceil(count/100));page++){
  if(page>1)await new Promise(r=>setTimeout(r,550))
  if(!active())return
  const result=await get('https://api.jikan.moe/v4/anime/'+mal+'/episodes?page='+page)
  if(!active())return
  if(!Array.isArray(result?.data)||result.error||result.errors||
     result.pagination?.current_page!=null&&Number(result.pagination.current_page)!==page)
   throw sourceError999(new SyntaxError('Resposta de episódios inválida'),'Jikan')
  for(const ep of result.data)if(ep&&ep.mal_id<=count)jikan(ep,names,dates)
  if(!result.pagination?.has_next_page)break
 }
 checkNames(1,names,dates)
 remote.episodeNames={1:names}
 remote.episodeReleases={1:dates}
 return remote
}
async function releaseLookup998(m,active,strictSteam){
 if(!active()||m.private||m.phPrivate||m.phExample161||m.demo)return
 const get=async url=>{
   if(!active())throw Error('Consulta interrompida.')
   let result
   try{result=await fetchCoverURL(url,true)}catch(error){
    const host=new URL(url).hostname
    const origin=({'api.tvmaze.com':'TVmaze','store.steampowered.com':'Steam','api.jikan.moe':'Jikan',
     'itunes.apple.com':'Apple','www.googleapis.com':'Google Books','openlibrary.org':'Open Library'})[host]
    throw sourceError999(error,origin||(isbnBR(m.isbn)?'Editora':''))
   }
   if(!active())throw Error('Consulta interrompida.')
   return result
 }
 const code=isbnBR(m.isbn),fmt=m.format
 if(fmt==='Anime'&&!code&&!m.tv174&&!m.imdb22&&Number.isSafeInteger(+m.mal174)&&+m.mal174>0){
  const calendar=broadcast9910(m)
  if(calendar)return calendar9910(m,calendar)
  const rows=seasonStats174(m).rows,fields=fields550(m)
  // Uma temporada conhecida, com a estreia já conferida. Validar a série por ID
  // e ler seus episódios sem repetir a busca geral de títulos e créditos.
  if(rows.length===1&&rows[0].id===1&&rows[0].known>0&&fields.length&&fields.every(f=>f.s===1&&f.e>0)){
   const mal=+m.mal174,info=await get('https://api.jikan.moe/v4/anime/'+mal)
   if(!active())return
   const hit=info?.data
   if(!hit||info.error||info.errors||!Number.isSafeInteger(hit.mal_id))throw sourceError999(new SyntaxError('Identificação de anime inválida'),'Jikan')
   const names=[hit.title_english,hit.title_japanese,...(Array.isArray(hit.titles)?hit.titles.map(x=>x?.title):[])].filter(Boolean)
   if(hit.mal_id!==mal||hit.type==='Movie'||!avTitle22(m,{title:hit.title,names33:names})||
      hit.episodes!=null&&rows[0].t&&hit.episodes!==rows[0].t||
      hit.year&&m.release&&String(m.release).slice(0,4)!==String(hit.year))return
   return jikanEpisodes9910(m,mal,rows[0].known,{url:'https://myanimelist.net/anime/'+mal},get,active)
  }
 }
 const title=t=>avTitle22(m,{title:t})
 const credit=a=>authorsOf(m.creator).length&&a&&avCredits22(m.creator,[a].flat().join('; '),true)
 if(code)return printDates552(m,code,get)
 if(['Música','Álbum','EP','Audiolivro'].includes(fmt))return audioDates552(m,get)
 let failed
 const match=async(key,filter=()=>true)=>{
  let rows
  try{rows=await catalog(key,m.title)}catch(error){
   failed=sourceError999(error,key==='game'?'Steam':'TVmaze')
   return
  }
  const hits=rows.filter(x=>x.meta&&filter(x.meta)&&avTitle22(m,{...x.meta,names33:x.names}))
  return hits.length===1?hits[0].meta:null
 }
 if(fmt==='Jogo'&&(pc202(m)||!m.platform&&m.steamAppId)){
  const saved=steamId202(m.steamAppId)
  let id=saved||steamId202((await match('game'))?.steamAppId)
  if(!id&&!strictSteam&&active())id=await nativeDates997(m,active)
  if(!id&&failed)throw failed
  if(!id)return
  const result=(await get('https://store.steampowered.com/api/appdetails?appids='+id+'&l=english&cc=BR'))?.[id]
  const x=result?.data
  if(strictSteam&&(!active()||result?.success!==true||!saved))return
  if(x?.type!=='game'||steamId202(x.steam_appid)!==id||!title(x.name)||!saved&&!credit(x.developers))return
  const d=x.release_date?.date
  const release=validLaunch(d)?d:steamDate22(d)||month550(d)
  if(strictSteam){
   const soon=x.release_date?.coming_soon,window=releaseWindow261({release},date())
   if(typeof soon!=='boolean'||!release||soon&&window==='out'||!soon&&window==='future')return
  }
  return {url:'https://store.steampowered.com/app/'+id+'/',release}
 }
 if(categoryOf(fmt)==='Cinema')return cinema554(m,catalog,active)
 if(!series(fmt))return
 const anime=fmt==='Anime'
 const id=+m.tv174||(anime&&m.mal174&&!m.imdb22?0:+(await match('tv',x=>(!m.imdb22||x.imdb22===m.imdb22)&&(!anime||x.animation174)))?.tv174)
 if(Number.isSafeInteger(id)&&id>0){
  const base='https://api.tvmaze.com/shows/'+id,x=await get(base)
  if(!active()||x.id!==id||!title(x.name)||m.imdb22&&x.externals?.imdb!==m.imdb22)return
  if(m.tv174||m.imdb22||credit((await get(base+'/crew')).filter(c=>c.type==='Creator').map(c=>c.person?.name))){
   let extra={}
   if(fields550(m).some(f=>f.s)){
    try{extra=await episodes174({...m,tv174:id,studio174:'TVMaze'},true)}catch(error){throw sourceError999(error,'TVmaze')}
   }
   return {...extra,url:'https://www.tvmaze.com/shows/'+id,release:x.premiered}
  }
 }
 if(!active())return
 if(anime){
  let matches=[]
  try{matches=await catalog('ani31',m.title,+m.mal174||0)}catch(error){
   failed=sourceError999(error,'AniList')
   // Se a consulta falhar, só usar a alternativa com o ID MyAnimeList já registrado.
   if(active()&&Number.isSafeInteger(+m.mal174)&&+m.mal174>0){
    try{matches=await catalog('anime174',m.title)}catch(other){failed=sourceError999(other,'Jikan')}
   }
  }
  const hits=matches.filter(x=>x.meta&&!x.meta.movie34&&+x.meta.mal174>0&&avTitle22(m,{...x.meta,names33:x.names})&&(m.mal174?+m.mal174===+x.meta.mal174:credit(x.meta.author)))
  if(hits.length===1){
   if(!active())return
   const h=hits[0].meta,mal=Number(h.mal174)
   const remote={url:'https://myanimelist.net/anime/'+mal,release:h.release}
   const rows=seasonStats174(m).rows
   if(+m.mal174===mal&&rows.length===1&&rows[0].id===1&&rows[0].known&&fields550(m).some(x=>x.s)){
    remote.seasonReleases320={1:h.release}
    return jikanEpisodes9910(m,mal,rows[0].known,remote,get,active)
   }
   return remote
  }
 }
 const fallback=failed?.source999==='AniList'?undefined:await nativeDates997(m,active)
 if(!fallback&&failed)throw failed
 return fallback
}
function backoff558(n,base=5000){
 return Math.min(900000,base*2**Math.min(9,Math.max(0,n-1)))
}
// Só o Diagnóstico aberto é dono das consultas. O cache indica o que falta ao reabrir.
function diagnosticDates997(core,box,targets,people,free){
 core.dateSession997?.close()
 const root=box.contentEl,previous=box.onClose,owned=new Set(),started=new Set()
 let closed=false,timer=null
 const session={arm,run,stop,close}
 const mounted=()=>!closed&&core.dateSession997===session&&root.isConnected&&!core.dead541&&!core.restart140&&!core.updating
 const state=releases=>releases?(core.releaseState550??={}):core
 function stop(releases){
  started.add(releases)
  if(owned.has(releases))state(releases).pause542=true
 }
 function close(){
  if(closed)return
  closed=true
  clearTimeout(timer)
  for(const releases of owned)stop(releases)
  if(core.dateSession997===session)delete core.dateSession997
 }
 async function run(releases,automatic=false){
  if(!mounted()||state(releases).scanning540)return
  started.add(releases)
  const now=Date.now()
  if(automatic&&(releases?!targets.some(x=>{
   const item=core.settings.dates550?.[key550(x.m)]
   return !current541(item,now)&&!releaseFailed999(item,now)
  }):
     !queue540(people,core.settings.life540||{},now).length))return
  owned.add(releases)
  try{
   if(releases)await consult550(core,targets,undefined,undefined,automatic,mounted)
   else await consult542(core,undefined,undefined,automatic,mounted)
  }finally{owned.delete(releases)}
 }
 function arm(){
  if(!mounted()||timer!==null)return
  // Começar após as verificações compartilhadas evita repetir consultas de séries, jogos e autorias.
  timer=setTimeout(()=>{
   timer=null
   if(!mounted())return
   if(!free()||globalThis.navigator?.onLine===false||core.running987||
      core.sync800?.applying||core.sync800?.busy||core.lock150||core.cards230){arm();return}
   for(const releases of [false,true]){
    if(started.has(releases))continue
    if(state(releases).scanning540){arm();continue}
    void run(releases,true)
   }
  },450)
 }
 core.dateSession997=session
 box.onClose=()=>{close();previous?.call(box)}
 return session
}
async function persist558(core,state,wait){
 for(let n=1;!core.dead541;n++){
  try{if(await core.save()!==false){state.wait556='';return true}}catch{}
  if(state.pause542||core.restart140||core.updating)return false
  state.wait556='Aguardando para salvar';state.lifeProgress540?.()
  for(let t=backoff558(n);t>0;t-=1000){
   if(core.dead541||state.pause542||core.restart140||core.updating)return false
   await wait(Math.min(1000,t))
  }
 }
 return false
}
function retryText558(ms){
 const s=Math.max(1,Math.ceil(ms/1000))
 return 'Nova tentativa automática em '+(s<60?s+' s':Math.floor(s/60)+' min '+s%60+' s')
}
async function consult550(core,rows,lookup=lookup550,wait=ms=>new Promise(r=>setTimeout(r,ms)),restore=false,mounted=()=>true){
 core.epoch987=(core.epoch987||0)+1
 const state=core.releaseState550??={}
 if(core.dead541||core.restart140||core.updating||state.scanning540)return
 const active=()=>mounted()&&!core.dead541&&!core.restart140&&!core.updating&&!state.pause542
 const all=new Map(rows.filter(({m})=>target552(m)).map(({m})=>[key550(m),m])),cache={...core.settings.dates550}
 for(const k of Object.keys(cache))if(!all.has(k)&&!current541(cache[k],Date.now())&&!suspect564(k,cache[k]))delete cache[k]
 const opened=Date.now()
 let todo=[...all].filter(([k])=>!current541(cache[k],opened)&&(!restore||!releaseFailed999(cache[k],opened)))
 if(restore&&!todo.length)return
 if(!todo.length){todo=[...all];for(const [k] of todo)cache[k]={...cache[k],pending542:true}}
 todo.sort(([a],[b])=>(cache[a]?.failed541||0)-(cache[b]?.failed541||0))
 Object.assign(state,{scanning540:true,pause542:false,retry540:false})
 let dirty=todo.some(([k])=>cache[k]?.pending542)?1:0
 const flush=async()=>{
  if(core.dead541||!dirty)return
  const old=core.settings.dates550
  core.settings.dates550={...cache}
  if(!await persist558(core,state,wait)){core.settings.dates550=old;throw Error()}
  dirty=0;state.lifeProgress540?.()
 }
 const queue=todo.map(([k,m])=>{
  const prior=cache[k]
  const resume=restore&&prior?.failed541>opened-900000&&!prior.next999
  return {k,m,attempt:resume&&[1,2].includes(prior.attempts999)?prior.attempts999:0,due:0}
 })
 const status=msg=>{if(state.wait556!==msg){state.wait556=msg;state.lifeProgress540?.()}}
 let clock=Date.now()
 const sleep=async ms=>{const start=clock;await wait(ms);clock=Math.max(start+ms,Date.now())}
 try{
  state.limited556=state.saveError556=false
  state.lifeProgress540?.()
  while(queue.length&&active()){
   clock=Math.max(clock,Date.now())
   const offline=navigator.onLine===false
   if(offline){
    await flush()
    status('Aguardando conexão')
    await sleep(1000);continue
   }
   const index=queue.findIndex(x=>x.due<=clock)
   if(index<0){
    await flush()
    const due=queue.reduce((t,x)=>Math.min(t,x.due),Infinity)
    status(retryText558(due-clock))
    await sleep(Math.min(1000,due-clock));continue
   }
   const job=queue.splice(index,1)[0],{k,m}=job
   status(job.attempt?'Tentativa '+(job.attempt+1):'')
   try{
    const remote=await lookup(m,active)
    if(!active())break
    cache[k]={at:Date.now(),...compare550(m,remote||{}),revision821:k}
   }catch(error){
    if(!active())break
    if(navigator.onLine===false){queue.unshift(job);continue}
    if([404,410].includes(error?.status560)){
     cache[k]={at:Date.now(),id:'',changes:[]}
    }else{
     const now=Math.max(clock,Date.now()),until=error?.retryAt558
     const issue=releaseIssue999(error),blocked=permanent565(error)
     const backoff=issue.issue999==='limit'?60000:1000*2**job.attempt
     job.due=Number.isFinite(until)&&until>now?until:now+backoff
     job.attempt++
     const deferred=blocked||job.attempt>=3||job.due-now>15000
     // Falhar não equivale a conferir. Preservar o prazo do serviço mesmo ao fechar e reabrir.
     cache[k]={failed541:Date.now(),attempts999:job.attempt,...issue,
      ...(blocked?{unavailable565:true}:{}),
      ...(deferred?{next999:Math.max(job.due,now+(blocked?day540:900000))}:{})}
     if(!deferred)queue.push(job)
    }
   }
   if(++dirty>=5||cache[k].changes?.length)await flush()
  }
  await flush()
  if(!active())state.pause542=true
 }catch{state.saveError556=state.retry540=true;new Notice('Não foi possível salvar a consulta de lançamentos.')}
 finally{state.wait556='';state.scanning540=false;state.lifeProgress540?.(true)}
}
// A chave de consulta continua sendo o QID. A evidência (também negativa)
// pertence à revisão consultada, inclusive se o Sync terminar antes da resposta.
function lifeRevision821(m){
 return hash141(JSON.stringify([key540(m),m.title,m.born||'',m.died||'',!!m.birthUnknown,m.birthday||'']))
}
function lifeCurrent821(m,item){
 return !item?.revision821||item.revision821===lifeRevision821(m)||verified551(m,item)
}
// Resultados antigos por QID sem revisão só são reutilizáveis se já
// comprovarem as duas datas completas. A migração não inicia buscas.
function migrateLife821(settings){
 for(const [k,item] of Object.entries(settings.life540||{})){
  if(/^(?:studio:)?Q[0-9]+$/.test(k)&&obj800(item)&&!item.revision821)item.revision821='legacy'
 }
}
function key540(m){
 if(m?.type!=='ph-author'||m.phExample161||m.private||m.phPrivate||m.demo||!String(m.title||'').trim())return ''
 const id=personId202(m)
 return (m.organization?'studio:':'')+(qid22(id)?id:'a'+hash141(JSON.stringify([m.title,m.born,m.died,m.birthUnknown])))
}
function fact540(e,k,today){
 const organization=k==='P571'||k==='P576'
 const claims=(e.claims?.[k]||[]).filter(c=>{
  if(c.rank==='deprecated')return false
  // P5168 restringe a data a um nome da organização. Separe esse
  // escopo antes de comparar a prioridade das datas da própria entidade.
  const names=organization&&c.qualifiers?.P5168
  return !(Array.isArray(names)&&names.length&&names.every(s=>{
   const v=s?.datavalue
   return s?.snaktype==='value'&&v?.type==='monolingualtext'&&
    typeof v.value?.text==='string'&&v.value.text.trim()&&v.value.language
  }))
 })
 const top=claims.some(c=>c.rank==='preferred')?claims.filter(c=>c.rank==='preferred'):claims
 let best=''
 for(const c of top){
  const t=c.mainsnak?.datavalue?.value
  if(!t||t.before||t.after||t.precision<9||t.precision>11||t.calendarmodel&&!t.calendarmodel.endsWith('/Q1985727')||Object.keys(c.qualifiers||{}).length)return ''
  const d=date22(t)
  if(!d||d>today||!datesMatch22(best,d))return ''
  if(d.length>best.length)best=d
 }
 return best
}
function record540(e,id,at=Date.now(),today=date(),studio=false){
 if(!qid22(id)||e?.id!==id||!(studio?studioEntity543(e):human22(e)))return {at}
 const born=fact540(e,studio?'P571':'P569',today),died=fact540(e,studio?'P576':'P570',today)
 if(born&&died&&born>died&&!datesMatch22(born,died))return {at}
 return {at,id,born,died,...(studio?{studio543:true}:{})}
}
function changes540(m,item,now=Date.now()){
 if(!key540(m)||!lifeCurrent821(m,item)||!!m.organization!==!!item?.studio543||!qid22(item?.id)||!(item.at>now-8*day540&&item.at<=now)||personId202(m)&&personId202(m)!==item.id)return []
 const changes=[]
 for(const k of ['born','died']){
  const prev=String(m[k]||'').trim(),d=item[k]
  if(!d||!validLaunch(d)||d>date()||k==='born'&&m.birthUnknown||prev===d||prev.startsWith(d))continue
  const manual=!!prev&&(!validLaunch(prev)||prev.length>d.length||!!item.evidence987&&!d.startsWith(prev))
  changes.push({k,d,prev,manual})
 }
 const born=changes.find(x=>x.k==='born')?.d||m.born,died=changes.find(x=>x.k==='died')?.d||m.died
 if(born&&died&&born>died&&!datesMatch22(born,died))return []
 return changes
}
function plan540(raw,item,path='',kept){
 const {m}=splitDoc(raw),keep561=[]
 const changes=changes540(m,item).filter(({k,prev,d})=>{
  if(!kept||!prev||!validLaunch(prev))return true
  const key=dateKey561(path,m,k,prev,d,kept)
  const name=m.organization?(k==='born'?'Fundação':'Encerramento'):(k==='born'?'Nascimento':'Falecimento')
  if(kept(key,name+' · '+displayDate320(prev)+' mantida · Sugestão '+displayDate320(d)))return false
  keep561.push({key,name,trace:{source:'Wikidata',field:k,at:item.at}})
  return true
 })
 if(!changes.length)return null
 const details=changes.map(({k,prev,d})=>(m.organization?(k==='born'?'Fundação':'Encerramento'):(k==='born'?'Nascimento':'Falecimento'))+' · '+(prev?displayDate320(prev):'sem data')+' → '+displayDate320(d))
 details.push('Consulta de '+new Date(item.at).toLocaleDateString('pt-BR'))
 const manual=changes.some(x=>x.manual)
 for(const {k,d} of changes)m[k]=d
 const conflict=m.born&&m.died&&m.born>m.died&&!datesMatch22(m.born,m.died)
 return {before:raw,after:manual||conflict?raw:updateText260(raw,m),details,life540:item.id,manual:manual||!!conflict,keep561,trace989:changes.map(({k})=>({source:'Wikidata',field:k,at:item.at}))}
}
async function discover540(m,titles,search=authors22,verify=corroborate22,workIds=new Set(),active=()=>true){
 // Never submit dates, work titles or personal metadata as search terms.
 if(!active())return
 const hits=await search(m.title,true,'',true,!!m.organization,active)
 if(!active())return
 if(!hits)throw Error('Busca indisponível.')
 if(hits?.length!==1)return
 const e=hits[0].e
 if(typeof e?.id!=='string'||!qid22(e.id)||personId202(m)&&personId202(m)!==e.id)return
 if(!(m.organization?studioEntity543(e):human22(e))||!nameMatch22(e,m.title))return
 const oldBirth=String(m.born||''),oldDeath=String(m.died||'')
 const born=fact540(e,m.organization?'P571':'P569',date()),died=fact540(e,m.organization?'P576':'P570',date())
 if(!datesMatch22(oldBirth,born)||!datesMatch22(oldDeath,died))return
 if(oldBirth.length===10&&oldBirth===born||oldDeath.length===10&&oldDeath===died)return e
 if(m.organization&&titles.length&&oldBirth.length===4&&born.startsWith(oldBirth))return e
 // Confirmar pelo vínculo explícito com uma obra já identificada, sem procurar títulos na rede.
 if(titles.length&&workIds.size&&Array.isArray(e.claims?.P800)&&e.claims.P800.some(c=>{
  const s=c?.mainsnak,v=s?.datavalue?.value
  return ['normal','preferred'].includes(c?.rank)&&s?.snaktype==='value'&&s.property==='P800'&&
   s.datavalue?.type==='wikibase-entityid'&&v?.['entity-type']==='item'&&typeof v.id==='string'&&
   /^Q[1-9]\d{0,12}$/.test(v.id)&&v.id!==e.id&&workIds.has(v.id)&&
   (v['numeric-id']==null||v['numeric-id']===Number(v.id.slice(1)))
 }))return e
 if(titles.length&&active()&&await verify(e,{...m,born:''},titles,active)&&active())return e
}
function current541(item,now){
 return !item?.pending542&&item?.at<=now&&item.at>now-(item.id?day540:7*day540)
}
function progress541(keys,cache,now=Date.now(),people){
 let checked=0,unknown=0,failed=0
 for(const [i,key] of keys.entries()){
  const item=cache[key]
  if(people&&!lifeCurrent821(people[i].m,item))continue
  if(current541(item,now)){checked++;if(!item.id)unknown++}
  else if(item?.failed541)failed++
 }
 return {checked,unknown,failed,total:keys.length}
}
function verified551(m,item,now=Date.now()){
 if(!item||!qid22(item.id)||item.failed541||item.pending542||!(item.at>0&&item.at<=now)||m.birthUnknown)return false
 if(!!m.organization!==!!item.studio543||personId202(m)&&personId202(m)!==item.id)return false
 const {born,died}=item
 return !!(born?.length===10&&died?.length===10&&validLaunch(born)&&validLaunch(died)&&born<=died&&died<=date()&&m.born===born&&m.died===died)
}
function remaining551(rows,cache){
 return rows.filter(({m})=>!verified551(m,cache[key540(m)]))
}
function queue540(rows,cache,now){
 const entries=new Map()
 for(const {m} of rows){
  const key=key540(m)
  if(!key||entries.has(key))continue
  const old=lifeCurrent821(m,cache[key])?cache[key]:undefined
  if(current541(old,now)||verified551(m,old,now))continue
  const id=personId202(m)||old?.id||''
  entries.set(key,{key,m,id:qid22(id)?id:'',retry:old?.failed541||0,revision821:lifeRevision821(m)})
 }
 return [...entries.values()].sort((a,b)=>a.retry-b.retry||Number(!!b.id)-Number(!!a.id)||(cache[a.key]?.at||0)-(cache[b.key]?.at||0))
}
async function scan540(core,rows,active,lookup=items22,discover=discover540,wait=ms=>new Promise(r=>setTimeout(r,ms))){
 const cache={...core.settings.life540},queue=queue540(rows,cache,Date.now())
 if(!queue.length)return
 const valid=new Set(rows.map(x=>key540(x.m)).filter(Boolean))
 for(const key of Object.keys(cache))if(!valid.has(key))delete cache[key]
 let dirty=0,books,failed=0,streak=0
 const flush=async()=>{
  if(!dirty||core.dead541)return
  const old=core.settings.life540
  core.settings.life540={...cache}
  if(!await persist558(core,core,wait)){
   core.settings.life540=old
   throw Object.assign(Error('Falha ao salvar a consulta de autores.'),{saveError556:true})
  }
  dirty=0;core.lifeProgress540?.()
 }
 const miss=r=>{
  cache[r.key]={...(lifeCurrent821(r.m,cache[r.key])?cache[r.key]:{}),revision821:r.revision821,failed541:Date.now()}
  failed++;dirty++
 }
 const accept=(r,e)=>{
  cache[r.key]={...record540(e,r.id||e?.id,Date.now(),date(),!!r.m.organization),revision821:r.revision821};dirty++
 }
 const limited=()=>coverPause.get('www.wikidata.org')>Date.now()
 async function checkIds(batch){
  if(!active()||limited())return
  const ids=[...new Set(batch.map(r=>r.id))]
  let data
  try{data=await lookup(ids,'claims')}catch{
   if(!active())return
   if(limited())throw Error('Limite do Wikidata.')
  }
  if(!active())return
  const missing=[]
  for(const r of batch){
   const e=data?.[r.id]
   if(e&&(e.id===r.id&&e.claims||Object.hasOwn(e,'missing')))accept(r,e)
   else missing.push(r)
  }
  if(!missing.length){streak=0;return}
  if(ids.length===1){for(const r of missing)miss(r);streak++;return}
  if(data&&missing.length<batch.length)streak=0
  // Retry only incomplete portions. Split oversized responses and isolate one bad entity.
  const mid=Math.ceil(missing.length/2)
  for(const part of [missing.slice(0,mid),missing.slice(mid)]){
   if(!part.length||!active()||limited())break
   if(streak>=3){part.forEach(miss);continue}
   await checkIds(part)
  }
 }
 try{
  while(queue.length&&active()&&streak<3){
   if(limited())throw Error('Limite do Wikidata.')
   const first=queue.shift()
   if(first.id){
    const batch=[first]
    while(batch.length<12&&queue[0]?.id)batch.push(queue.shift())
    await checkIds(batch)
   }else{
    if(!books){
     books=new Map()
     const index=authors177(rows)
     for(const x of core.rows())if(['work','collection'].includes(x.m.type)&&x.m.title)for(const n of authorsOf(x.m.creator)){
      const target=index.find(n)
      if(!target)continue
      const k=key540(target.m)
      if(!books.has(k))books.set(k,{titles:[],ids:new Set()})
      const links=books.get(k),id=x.m.wdId22
      links.titles.push(x.m.title)
      if(x.m.type!=='work'||x.m.phExample161||x.m.demo||typeof id!=='string'||!/^Q[1-9]\d{0,12}$/.test(id))continue
      const source=personId202(x.m)
      if((!source||source===id)&&index.find(target.m.title)===target)links.ids.add(id)
     }
    }
    let e,ok=true
    const links=books.get(first.key)
    try{e=await discover(first.m,links?.titles||[],undefined,undefined,links?.ids,active)}catch{ok=false}
    if(!active())return
    if(limited())throw Error('Limite do Wikidata.')
    if(ok){accept(first,e);streak=0}else{miss(first);streak++}
   }
   if(dirty>=5||first.id||!queue.length||changes540(first.m,cache[first.key]).length)await flush()
  }
  if(failed||limited())throw Error('Consulta parcial.')
 }finally{await flush()}
}
async function consult542(core,scan=scan540,wait=ms=>new Promise(r=>setTimeout(r,ms)),restore=false,mounted=()=>true){
 core.epoch987=(core.epoch987||0)+1
 if(core.dead541||core.restart140||core.updating||core.scanning540)return
 Object.assign(core,{scanning540:true,pause542:false,retry540:false,limited556:false,saveError556:false,wait556:''})
 const running=()=>mounted()&&!core.dead541&&!core.restart140&&!core.updating&&!core.pause542
 const status=msg=>{if(core.wait556!==msg){core.wait556=msg;core.lifeProgress540?.()}}
 const until=()=>coverPause.get('www.wikidata.org')||0
 try{
  const people=lifeRows543(files177(core),core.rows())
  const cache=core.settings.life540||{}
  const remaining=remaining551(people,cache)
  if(people.length&&!remaining.length||restore&&!queue540(remaining,cache,Date.now()).length)return
  if(remaining.length&&!queue540(remaining,cache,Date.now()).length){
   // A deliberate new round. Keep the previous evidence until each response arrives.
   const pending={...cache}
   for(const {m} of remaining){const k=key540(m);pending[k]={...cache[k],pending542:true}}
   core.settings.life540=pending
  }
  core.lifeProgress540?.()
  let resumeAt=0,blocks=0
  while(running()){
   const delay=Math.max(until(),resumeAt)-Date.now()
   if(navigator.onLine===false||delay>0){
    status(navigator.onLine===false?'Aguardando conexão':retryText558(delay))
    await wait(delay>0?Math.min(1000,delay):1000)
    continue
   }
   status('')
   let interrupted=false
   const active=()=>{
    if(navigator.onLine===false)interrupted=true
    return running()&&!interrupted
   }
   const before=queue540(people,core.settings.life540||{},Date.now()).length
   try{
    await scan(core,people,active)
    if(!running())break
    if(interrupted||!active()||until()>Date.now())continue
    break
   }catch(error){
    if(error?.saveError556)throw error
    if(!running())break
    if(interrupted||!active())continue
    const pending=queue540(people,core.settings.life540||{},Date.now())
    if(pending.length<before)blocks=0
    const limited=until()>Date.now()||/429|503|em pausa/i.test(String(error))
    const now=Date.now()
    resumeAt=until()>now?until():now+(limited?60000:Math.min(5000,backoff558(++blocks,1000)))
   }
  }
 }catch(error){core.retry540=true;core.saveError556=!!error?.saveError556;core.limited556=!core.saveError556}
 finally{core.wait556='';core.scanning540=false;core.lifeProgress540?.(true)}
}
function schedule143(d){
 let dead=false
 const tick=async()=>{
 if(dead||document.hidden||navigator.onLine===false||d.busy140||d.updating||d.restart140||d.sync143||d.sync800?.updatePaused||!due143(d,Date.now()))return
 d.next143=Date.now()+6*3600000
 const job=d.sync143={message:'Pesquisando…',cancel:false}
  let complete
  job.done=new Promise(resolve=>{complete=resolve})
 try{
 job.result=await refresh140(d,s=>job.message=s,()=>dead||job.cancel||d.restart140)
 }catch(e){job.result='Sincronização interrompida · '+e.message}
 finally{d.sync143=null;complete();job.finish?.(job.result)}
 }
 const timer=window.setTimeout(tick,15000)
 d.register(()=>{dead=true;window.clearTimeout(timer)})
 d.registerInterval(window.setInterval(tick,15*60000))
 d.registerDomEvent(document,'visibilitychange',tick)
 d.registerDomEvent(window,'online',tick)
}
async function clean143(d){
 const ad=d.app.vault.adapter,p=cat140(d)
 for(const path of [p+'.bak',p]){
 const old=await file140(ad,path)
 if(!old)continue
 const data=valid140(JSON.parse(old))
 if(!data.art)continue
 delete data.art
 if(await ad.read(path)!==old)throw Error('Catálogo alterado durante a migração.')
 try{await verified140(ad,path,JSON.stringify(data))}catch(e){await verified140(ad,path,old);throw e}
 }
}
const version140=v=>typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v)
function compare140(a,b){
 const x=a.split('.'),y=b.split('.')
 return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]
}
async function release153(){
 const repo=DEFAULT140,stamp=Date.now()+'-'+Math.random().toString(36).slice(2)
 const urls=['https://raw.githubusercontent.com/'+repo+'/main/version.json?t='+stamp,
 'https://api.github.com/repos/'+repo+'/contents/version.json?ref=main&t='+stamp]
 const checks=await Promise.allSettled(urls.map(async(url,i)=>{
 const r=await request552({url,throw:false,headers:{'Cache-Control':'no-cache',Pragma:'no-cache',Accept:i?'application/vnd.github+json':'text/plain'}})
 if(r.status!==200||!r.text||r.text.length>120000)throw Error('Resposta inválida')
 let data=JSON.parse(r.text)
 if(i&&data.encoding==='base64')data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0))))
 if(data?.id!=='phantasmagoria-core'||!version140(data.version)||!data.updates)throw Error('Manifesto inválido')
 return data
 }))
 const results=checks.filter(x=>x.status==='fulfilled').map(x=>x.value).sort((a,b)=>compare140(b.version,a.version))
 if(!results.length)throw Error('Não foi possível consultar o GitHub. Verifique sua conexão.')
 const release=results[0]
 if(compare140(release.version,VERSION140)<=0&&(results.length<2||results[1].version!==release.version))throw Error('Consulta parcial ou versões divergentes no GitHub. Tente novamente.')
 return release
}
async function remote141(path,limit){
 const suffix='?t='+Date.now(),site='https://raw.githubusercontent.com/'+DEFAULT140+'/main/'
 let text
 try{text=await fetchCoverURL(site+path+suffix,'html')}
 catch{
 const f=await fetchCoverURL('https://api.github.com/repos/'+DEFAULT140+'/contents/'+path+'?ref=main',true)
 if(f?.encoding!=='base64'||f.size>limit)throw Error('Arquivo indisponível ou muito grande.')
 text=new TextDecoder().decode(Uint8Array.from(atob(f.content),c=>c.charCodeAt(0)))
 }
 if(typeof text!=='string'||text.length>limit)throw Error('Resposta inesperada do GitHub.')
 return text
}
async function prepare141(d,release,download=remote141){
 const link=release?.updates?.[VERSION140]
 if(!link||!version140(link.to)||compare140(link.to,VERSION140)<=0||compare140(link.to,release.version)>0||!/^[a-f0-9]{64}$/.test(link.sha256))throw Error('Sem pacote compatível com esta versão.')
 const raw=await download('updates/'+VERSION140+'-'+link.to+'.json',900000)
 if(hash141(raw)!==link.sha256)throw Error('Integridade do pacote não confirmada.')
 const pkg=JSON.parse(raw)
 if(pkg.id!=='phantasmagoria-core'||pkg.from!==VERSION140||pkg.to!==link.to||!Array.isArray(pkg.files)||pkg.files.length>3)throw Error('Pacote incompatível.')
 const dir=core140(d),paths=new Map([['core',dir+'main.js'],['manifest',dir+'manifest.json'],['style',root140(d)+'/snippets/phantasmagoria.css']])
 const seen=new Set(),changes=[]
 for(const f of pkg.files){
 const path=paths.get(f.key)
 if(!path||seen.has(path)||!Array.isArray(f.edits)||!f.edits.length)throw Error('Arquivo não permitido.')
 seen.add(path)
 const before=await file140(d.app.vault.adapter,path)
 if(!before||hash141(before)!==f.before)throw Error('Arquivo local diferente em '+path+'. Nenhuma alteração.')
 let after=before
 for(const pair of f.edits){
 if(!Array.isArray(pair)||pair.length!==2||!pair[0]||pair.some(x=>typeof x!=='string'))throw Error('Edição inválida.')
 const [a,b]=pair,i=after.indexOf(a)
 if(i<0||i!==after.lastIndexOf(a))throw Error('Trecho ausente ou ambíguo.')
 after=after.slice(0,i)+b+after.slice(i+a.length)
 if(after.length>4000000)throw Error('Arquivo muito grande.')
 }
 if(!after||hash141(after)!==f.after)throw Error('Resultado inválido em '+path)
 if(f.key==='manifest'){
 const m=JSON.parse(after),old=JSON.parse(before)
 if(m.id!==pkg.id||m.version!==pkg.to||old.version!==pkg.from||old.id!==m.id)throw Error('Manifesto incompatível.')
 }
 changes.push({path,before,after})
 }
 if(!seen.has(paths.get('core'))||!seen.has(paths.get('manifest')))throw Error('Pacote incompleto.')
 changes.sort((a,b)=>Number(a.path===paths.get('manifest'))-Number(b.path===paths.get('manifest')))
 return {changes,to:pkg.to}
}
async function systemWrite821(d,write){
 if(d.sync800?.busy||d.lock150||d.updating||d.cards230||d.restart140)throw Error('Aguarde a conclusão da operação antes de trocar de versão.')
 d.updating=true
 try{return await write()}finally{d.updating=false}
}
async function apply141(d,plan){return systemWrite821(d,()=>install821(d,plan))}
async function install821(d,plan){
 if(d.restart140)throw Error('Reinicie antes de atualizar.')
 const ad=d.app.vault.adapter,done=[]
 async function unchanged(x){if(await file140(ad,x.path)!==x.before)throw Error('Arquivo alterado durante a atualização.')}
 for(const x of plan.changes)await unchanged(x)
 const backup=await snapshot140(d,plan.changes.map(({path,before})=>({path,before})))
 try{
 for(const x of plan.changes){
 await unchanged(x);done.push(x);await verified140(ad,x.path,x.after)
 }
 d.restart140=true
 }catch(e){
 let failed=false
 for(const x of done.reverse())try{await verified140(ad,x.path,x.before)}catch{failed=true}
 if(failed)d.restart140=true
 throw Error(failed?'Falha na recuperação. Preserve '+backup:e.message+' Versão anterior preservada.')
 }
}
function allowed140(d){
 const dir=root140(d),s=new Set([dir+'/snippets/phantasmagoria.css'])
 for(const p of ['core','compact-reading','navigation','reference-guard'])for(const k of ['main.js','styles.css','manifest.json'])s.add(dir+'/plugins/phantasmagoria-'+p+'/'+k)
 for(const k of ['Verificação','Guia de uso','Guia de estilo','Organização','Changelog','Testes e manutenção'])s.add('Sistema/'+k+'.md')
 return s
}
async function snapshot140(d,entries){
 const ad=d.app.vault.adapter
 let n=Date.now(),p
 do{p=root140(d)+'/phantasmagoria-backup-'+(n++)+'.json'}while(await ad.exists(p))
 await verified140(ad,p,JSON.stringify(entries))
 return p
}
async function retireRecent314(core){
 const ad=core.app.vault.adapter,path=root140(core)+'/plugins/phantasmagoria-navigation/main.js',before=await file140(ad,path)
 if(before===null)return
 const navigation=core.app.plugins?.plugins?.['phantasmagoria-navigation']
 const digest=hash141(before)
 if(digest!=="cccb3d8ee05c301a0c53f241546aa0774e8a53f67867a4a69175b4db10b7821b"&&digest!=="9a58bc36974aaaa6bc5ed7986f29a2a2b1618b109547ba5291e44d6b137d09a0")return
 // Stop the legacy instance's history writes immediately; the next load uses only previews.
 if(navigation&&typeof navigation.recent==='function'&&typeof navigation.persist==='function')navigation.persist=()=>{}
 if(digest==="9a58bc36974aaaa6bc5ed7986f29a2a2b1618b109547ba5291e44d6b137d09a0")return
 const after="const {Plugin}=require('obsidian');\nmodule.exports=class Navigation extends Plugin{\n async onload(){ this.registerDomEvent(document,'pointerover',e=>this.hover(e));this.registerDomEvent(document,'pointerout',e=>{if(this.anchor&&!this.anchor.contains(e.relatedTarget))this.clear();});this.registerDomEvent(document,'pointerdown',()=>this.clear());this.registerDomEvent(document,'scroll',()=>this.clear(),true);this.registerDomEvent(document,'keydown',e=>{if(e.key==='Escape')this.clear();});}\n clear(){clearTimeout(this.timer);this.anchor=null;this.tip?.remove();this.tip=null;}\n hover(e){if(e.pointerType==='touch')return;const anchor=e.target?.closest?.('[data-pd-path],a.internal-link,a[data-href],.internal-link[data-href]');if(!anchor||anchor===this.anchor)return;this.clear();const raw=anchor.dataset.pdPath??anchor.getAttribute('data-href')??anchor.getAttribute('href');if(!raw||/^(?:https?:|mailto:|obsidian:)/i.test(raw))return;const leaf=anchor.closest('.workspace-leaf');const view=this.app.workspace.getLeavesOfType('markdown').find(l=>l.view?.containerEl&&leaf?.contains(l.view.containerEl));const source=anchor.closest('[data-pd-source]')?.dataset.pdSource??view?.view?.file?.path??this.app.workspace.getActiveFile()?.path??'';const f=this.app.vault.getAbstractFileByPath(raw)??this.app.metadataCache.getFirstLinkpathDest(raw.split('#')[0],source);if(f?.extension!=='md')return;const fm=this.app.metadataCache.getFileCache(f)?.frontmatter??{};const overview=typeof (fm.summary??fm.resumo)==='string'?(fm.summary??fm.resumo).trim():'';this.anchor=anchor;this.timer=setTimeout(()=>{if(this.anchor!==anchor||!anchor.isConnected)return;const doc=anchor.ownerDocument;const tip=doc.body.createDiv();this.tip=tip;tip.setAttribute('role','tooltip');tip.style.cssText='position:fixed;z-index:9999;pointer-events:none;width:min(340px,calc(100vw - 24px));max-height:40vh;overflow:hidden;padding:10px 12px;border:1px solid var(--background-modifier-border);border-radius:6px;background:var(--background-primary);color:var(--text-normal);box-shadow:var(--shadow-s);font-size:var(--font-ui-small);line-height:1.45;';const title=tip.createDiv({text:f.basename});title.style.fontWeight='600';const description=tip.createDiv({text:overview||'Sem resumo.'});description.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;color:var(--text-muted);margin-top:5px';const r=anchor.getBoundingClientRect();const w=doc.defaultView.innerWidth,h=doc.defaultView.innerHeight;tip.style.left=Math.max(12,Math.min(r.left,w-tip.offsetWidth-12))+'px';tip.style.top=Math.max(12,r.bottom+tip.offsetHeight+10<h?r.bottom+6:r.top-tip.offsetHeight-6)+'px';},450);}\n onunload(){this.clear();}\n};\n"
 if(hash141(after)!=="9a58bc36974aaaa6bc5ed7986f29a2a2b1618b109547ba5291e44d6b137d09a0")throw Error('Migração de navegação inválida.')
 await snapshot140(core,[{path,before}])
 if(await file140(ad,path)!==before)throw Error('Plugin de navegação modificado.')
 try{await verified140(ad,path,after)}catch(err){await verified140(ad,path,before);throw err}
}
async function capture140(d){
 const ad=d.app.vault.adapter,entries=[]
 for(const path of allowed140(d))if(!path.startsWith('Sistema/')&&await ad.exists(path))entries.push({path,before:await ad.read(path)})
 await snapshot140(d,entries)
}
function skippedBackups21(skipped){
 if(!skipped?.length)return ''
 const first=skipped[0].file.split('/').pop()
 return (skipped.length===1?'Backup ignorado por JSON inválido. ':'Foram ignorados '+skipped.length+' backups com JSON inválido. O mais recente foi ')+first+'.\n'
}
async function plan140(d){
 const ad=d.app.vault.adapter,allowed=allowed140(d),dir=core140(d),skipped=[]
 for(const file of await backups140(d)){
 const raw=await ad.read(file)
 if(typeof raw!=='string')throw Error('Não foi possível ler o backup.')
 let entries
 try{entries=JSON.parse(raw)}
 catch(e){
  if(!(e instanceof SyntaxError))throw e
  skipped.push({file,hash:hash141(raw)})
  continue
 }
 if(!Array.isArray(entries))throw Error('Backup incompatível.')
 const seen=new Set(),changes=[]
 for(const item of entries){
  if(!item||!allowed.has(item.path)||seen.has(item.path)||!(item.before===null||typeof item.before==='string'&&item.before.length))throw Error('Backup incompatível.')
  seen.add(item.path)
 }
 const manifest=entries.find(e=>e.path===dir+'manifest.json')?.before
 if(!manifest)continue
 const m=JSON.parse(manifest)
 if(!version140(m?.version)||m.id!=='phantasmagoria-core')throw Error('Manifesto inválido no backup.')
 for(const {path,before} of entries){
 if(path.startsWith('Sistema/')||before===null)continue
 const current=await file140(ad,path)
 if(current!==before)changes.push({path,current,before})
 }
 if(changes.length)return {file,version:m.version,changes,...(skipped.length?{skipped}:{})}
 }
 if(skipped.length)throw Error(skippedBackups21(skipped)+'Nenhuma outra versão válida disponível para restaurar.')
 throw Error('Nenhuma versão anterior disponível.')
}
async function restore140(d,plan){return systemWrite821(d,()=>restoreVersion821(d,plan))}
async function restoreVersion821(d,plan){
 const ad=d.app.vault.adapter,done=[]
 if(JSON.stringify(await plan140(d))!==JSON.stringify(plan))throw Error('Backup ou arquivos alterados. Confira novamente.')
 await snapshot140(d,plan.changes.map(x=>({path:x.path,before:x.current})))
 try{
 for(const x of plan.changes){
 if(await file140(ad,x.path)!==x.current)throw Error('Arquivo alterado durante a recuperação.')
 done.push(x);await verified140(ad,x.path,x.before)
 }
 }catch(e){
 let failed=false
 for(const x of done.reverse())try{await verified140(ad,x.path,x.current)}catch{failed=true}
 throw Error(failed?'Falha na reversão. Use a cópia de emergência.':e.message+' Alterações desfeitas.')
 }
 d.restart140=true
}
function panel140(d,mode){
 const box=new Modal(d.app),body=box.contentEl
 box.titleEl.setText(mode)
 body.addClass('ph-home');body.addClass('p140')
 utility618(box);skin831(box,mode==='Atualizar Catálogo'?'book-open':mode==='Verificar Atualizações'?'refresh-cw':'archive-restore')
 body.addClass('system831')
 const catalog=mode==='Atualizar Catálogo',backup=mode==='Backup e Recuperação'
 const stats=body.createDiv()
 const paintStats=()=>metrics831(stats,catalog?[['Edições',local132.length.toLocaleString('pt-BR')],['Última consulta',d.catalog140?.date?new Date(d.catalog140.date).toLocaleDateString('pt-BR'):'Pendente']]:backup?[['Versão',VERSION140],['Edições',local132.length.toLocaleString('pt-BR')]]:[['Versão instalada',VERSION140]])
 paintStats()
 const isUpdate=mode==='Verificar Atualizações'
 let closed=false,installing=false,resumeSync
 box.onClose=()=>{closed=true;if(!installing)resumeSync?.()}
 const line=t=>body.createDiv({text:t,cls:'p140-msg'})
 const controls=()=>body.createDiv({cls:'ph-bar ph-options'})
 const msg=line(''),set=s=>{msg.setText(s);paintStats()}
 msg.setAttribute('role','status')
 const run=async fn=>{
 if(isUpdate&&closed)return
  if(d.updating||d.busy140||(!isUpdate&&d.sync143))return new Notice('Aguarde a operação atual.')
 if(d.restart140)return set('Reinicie o Obsidian para aplicar a versão.')
 d.busy140=true
 try{await fn()}catch(e){set(e.message||'Não foi possível concluir.')}finally{d.busy140=false}
 }
 const confirm=(title,description,fn)=>{
 const c=new Modal(d.app);utility618(c);c.titleEl.setText(title);c.contentEl.createEl('p',{text:description})
 const foot=c.contentEl.createDiv({cls:'ph-foot'});button(foot,'Cancelar',()=>c.close());button(foot,'Confirmar',()=>{c.close();run(fn)},true);c.open()
 }
 if(isUpdate){
  resumeSync=d.sync800?.pauseForUpdate?.()
  if(d.sync143)d.sync143.cancel=true
 }
 try{box.open()}catch(e){resumeSync?.();throw e}
 if(mode==='Atualizar Catálogo'){
 const pref=controls(),frequency=formField(pref,'Atualização Automática',d.settings.period143||'Semanal',Object.keys(periods143))
 frequency.parentElement.style.cssText='display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted)'
 master(frequency,'select');pref.addClass('schedule831')
 frequency.onchange=()=>{d.settings.period143=frequency.value;d.save();if(d.sync143&&frequency.value==='Manual')d.sync143.cancel=true}
 const automatic=d.sync143
 if(automatic){
 set('Atualização automática em andamento · '+automatic.message)
 automatic.finish=t=>{if(!closed)set(t)}
 button(pref,'Cancelar',()=>{automatic.cancel=true;set('Cancelando…')})
 return
 }
 const meter=body.createEl('progress'),bar=controls(),report=body.createDiv()
 let cancel=false
 const stop=button(bar,'Cancelar',()=>{cancel=true;stop.disabled=true;set('Cancelando…')})
 const start=()=>run(async()=>{
  cancel=false;stop.disabled=false;stop.hidden=false;reload.hidden=true;meter.hidden=false
  report.empty();set('Consultando editoras…')
  try{
   const result=await refresh140(d,s=>{if(!cancel)set(s)},()=>cancel||closed)
   if(!closed){const lines=String(result).split('\n');set(lines.filter(x=>!/ISBNs?$/.test(x)).join('\n'));inventory831(report,lines)}
  }finally{stop.hidden=true;reload.hidden=false;meter.hidden=true}
 })
 const reload=action831(bar,'Consultar Novamente',start)
 start()
 }else if(mode==='Verificar Atualizações'){
 const bar=controls()
 bar.style.cssText='display:grid!important;grid-template-columns:none!important;grid-auto-flow:column!important;grid-auto-columns:minmax(0,1fr)!important;gap:6px!important;align-items:stretch!important'
 let install
 const clearInstall=()=>{install?.remove();install=null}
 const updateButton=(text,fn,accent=false)=>{
 const el=button(bar,text,fn,accent)
 el.style.cssText='width:100%!important;min-width:0!important;max-width:none!important;min-height:28px!important;height:auto!important;max-height:none!important;white-space:normal!important;line-height:1.25!important;padding:5px 6px!important;margin:0!important;grid-column:auto!important'
 return el
 }
 const check=()=>run(async()=>{
 clearInstall();set('Versão '+VERSION140+' · Consultando GitHub…')
 try{
 const release=await release153()
 if(release?.id!=='phantasmagoria-core'||!version140(release.version))throw Error('Manifesto de versão inválido.')
 if(compare140(release.version,VERSION140)<=0){set('Versão '+VERSION140+' · '+(release.version===VERSION140?'Você está na versão mais recente.':'Versão local mais recente que a publicada.'));return}
 set('Versão '+release.version+' disponível. Conferindo pacote…')
 const plan=await prepare141(d,release)
 if(closed)return
 set('Versão '+VERSION140+' → '+plan.to+' · Pacote conferido.')
 install=updateButton('Instalar Atualização',()=>confirm('Instalar '+plan.to+'?', 'O sistema salvará um backup antes de atualizar. Mantenha o Obsidian aberto até concluir.\n'+plan.changes.map(x=>x.path).join('\n'),async()=>{
 clearInstall();installing=true
 try{
     if(d.sync800?.busy||d.sync143)set('Concluindo a gravação em andamento…')
     await Promise.all([d.sync800?.whenIdleForUpdate?.(),d.sync143?.done])
     set('Salvando backup e instalando…')
     await apply141(d,plan)
    }catch(e){if(closed)new Notice(e.message,10000);throw e}
    finally{installing=false;if(closed)resumeSync?.()}
 const message='Versão '+plan.to+' instalada. Feche o Obsidian por completo e reabra.'
 set(message);new Notice(message,9000)
 }),true)
 bar.prepend(install)
 bar.style.setProperty('direction','ltr','important')
 install.style.setProperty('grid-column','1','important')
 install.style.setProperty('grid-row','1','important')
 install.style.setProperty('order','-1','important')
 }catch(e){set('Atualização indisponível · '+e.message)}
 })
 updateButton('Verificar Novamente',check);check()
 }else{
 body.createEl('small',{text:'O backup inclui plugins e estilo. Para proteger fichas, imagens, preferências e o estado do Sync, copie o vault completo.'})
 body.createEl('small',{cls:'eyebrow831',text:'Sistema'})
 const bar=controls()
 action831(bar,'Criar Backup',()=>run(async()=>{await capture140(d);set('Backup do sistema criado e conferido.')}))
 button(bar,'Restaurar Versão',()=>run(async()=>{
 const plan=await plan140(d)
 confirm('Restaurar Versão '+plan.version+'?',skippedBackups21(plan.skipped)+plan.file+'\nUse somente backups confiáveis. Serão substituídos '+plan.changes.length+' arquivos do sistema. Uma cópia da versão atual será salva antes.',async()=>{
 await restore140(d,plan);set('Versão '+plan.version+' restaurada. Feche e reabra o Obsidian.')
 })
 }))
 button(bar,'Exportar ZIP',()=>run(async()=>{
 const ad=d.app.vault.adapter,files={}
 for(const path of allowed140(d)){
 if(path.startsWith('Sistema/'))continue
 const data=await file140(ad,path)
 if(data!==null)files[path.slice(root140(d).length+1)]=new TextEncoder().encode(data)
 }
 if(!files['plugins/phantasmagoria-core/main.js']||!files['plugins/phantasmagoria-core/manifest.json'])throw Error('Sistema incompleto.')
 const bytes=zip141.zipSync(files,{level:6})
 const name='Phantasmagoria-'+VERSION140+'-Backup-'+Date.now()+'.zip'
 if(await ad.exists(name))throw Error('Já existe uma cópia com este nome.')
 await d.app.vault.createBinary(name,bytes.slice().buffer)
 const saved=new Uint8Array(await ad.readBinary(name))
 if(hash141(saved)!==hash141(bytes))throw Error('Não foi possível conferir o ZIP.')
 set('ZIP salvo na raiz do vault · '+name+'\nInclui plugins e estilo. Não inclui fichas, capas, preferências ou catálogo.')
 }))
 body.createEl('small',{cls:'eyebrow831',text:'Recuperação de dados'})
 const recovery831=controls()
 button(recovery831,'Vínculos Locais',()=>localRecovery982(d))
 button(recovery831,'Desfazer Correções de Fichas',()=>run(async()=>{
  const ad=d.app.vault.adapter,{journal,marker}=storage230(d)
  if(d.cards230)throw Error('Aguarde o fim da atualização das fichas.')
  if(!await ad.exists(journal)||!await ad.exists(marker)){set('Não há correções de fichas disponíveis para desfazer.');return}
  const plan=readJournal230(await ad.read(journal))
  if(!plan.changes.length){set('Nenhuma ficha alterada na atualização.');return}
  confirm('Desfazer correções da 2.3.0?', 'As propriedades anteriores serão restauradas apenas nas fichas que não tiveram outras mudanças nesses campos. Anotações e histórico permanecem intactos.',async()=>{
   const r=await writeCards230(d,plan,true)
   set('Fichas restauradas · '+r.changed+' · Preservadas · '+r.skipped);d.refresh()
  })
 }))
 button(recovery831,'Restaurar Catálogo',()=>run(async()=>{
 const ad=d.app.vault.adapter,p=cat140(d),copy=valid140(JSON.parse(await ad.read(p+'.bak'))),old=await file140(ad,p)
 confirm('Restaurar Catálogo?',copy.rows.length+' edições no backup. Suas fichas permanecem intactas.',async()=>{
 if(old!==null){try{valid140(JSON.parse(old))}catch{
 await verified140(ad,p+'.danificado',old)
 if(await file140(ad,p)!==old)throw Error('Catálogo alterado.')
 await verified140(ad,p,JSON.stringify(copy));use140(d,copy);set('Catálogo recuperado.');return
 }}
 await save140(d,copy,old);d.settings.period143='Manual';d.save();set('Catálogo restaurado. Atualização automática pausada.')
 })
 }))

 }
}

function index132(term){
 const code=isbnBR(term)
 if(code){const row=editions132.get(code);return row?[{...row,rank:760}]:[]}
 let query=brWords(term)
 if(!query&&!/\p{L}/u.test(term))return []
 const pub=names132.find(p=>query.endsWith(' '+p)||query.startsWith(p+' '))
 if(pub)query=query.startsWith(pub+' ')?query.slice(pub.length+1):query.slice(0,-pub.length-1)
 const words=query.split(' ').filter(x=>x.length>2||/^\d+$/.test(x))
 const matches=[]
 const terms=folded(term).replace(/\bvol(?:ume)?\.?\s*(?=\d)/g,' ').replace(/\b0+(?=\d)/g,'').match(/[\p{L}\p{N}]+/gu)||[]
 for(const row of local132){
 const {norm,meta}=row
 const credit=credit179(meta.title,meta.author,term,terms)
 if(!credit&&norm!==query&&!norm.includes(words.find(w=>w!=='the')||query))continue
 let score=credit||brMatch(norm,query)||(!pub&&related171(meta.title,term)?2:0)
 if(!score&&meta.author&&query.includes(norm))score=brMatch(norm+' '+meta.author,query)
 if(!score)continue
 const preferred=pub&&brWords(meta.publisher).replace(/ /g,'').includes(pub.replace(/ /g,'').replace('pipocaenanquim','pipocananquim'))
 matches.push({...row,rank:score*100+35+(preferred?42:0)+(meta.author?3:0)})
 }
 return matches.sort((a,b)=>b.rank-a.rank||a.norm.length-b.norm.length).slice(0,32)
}
function parseEdition132(raw){
 const o=JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))
 if(!o||Array.isArray(o)||typeof o!=='object')throw Error('Cole uma edição por vez.')
 const read=(v,n=250)=>{if(v==null)return '';if(!['string','number'].includes(typeof v)||String(v).length>n)throw Error('Campo inválido ou muito longo.');return String(v).trim()}
 const isbn=isbnBR(o.isbn)
 if(o.isbn&&!isbn)throw Error('Confira o ISBN.')
 if(o.issn&&!issn330(o.issn))throw Error('Confira o ISSN.')
 if(o.isbnUnavailable===true&&isbn)throw Error('ISBN e Sem ISBN são incompatíveis.')
 const cached=editions132.get(isbn)
 const author=o.autoria??o.autores??o.author??o.autor
 const meta={...cached?.meta}
 const details21=seed150(o)
 if(details21.format)meta.format=details21.format
 if(details21.genre)meta.genre=details21.genre
 if(details21.anime174!=null)meta.anime174=details21.anime174
 const values={title:read(o.titulo??o.title),author:Array.isArray(author)?author.map(v=>read(v)).join('; '):read(author),publisher:read(o.editora??o.publisher??o.estudio??o['estúdio']),release:launch(read(o.lancamento??o.release??o.ano)),total:read(o.paginas??o.total),isbn,issn:issn330(o.issn),isbnUnavailable:o.isbnUnavailable===true}
 if(!validLaunch(values.release))throw Error('Confira a data de lançamento.')
 if(values.total&&!/^[1-9]\d{0,4}$/.test(values.total))throw Error('Confira a quantidade de páginas.')
 for(const [k,v] of Object.entries(values))if(v)meta[k]=v
 if(!meta.title&&!isbn)throw Error('Informe o título ou o ISBN.')
 const link=read(o.capa??o.cover,3000)
 if(link){
 const u=new URL(link)
 if(u.protocol!=='https:'||u.port||u.username||u.password||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal|localhost)$/i.test(u.hostname))throw Error('Use um link HTTPS público de imagem.')
 }
 return {meta:import178(meta),links:[...new Set([link,cached?.url,cached?.alt].filter(Boolean))]}
}
// Cadastro unificado · 1.5
const pn150=new Map()
for(const [fmt,list] of Object.entries({"Quadrinho": "9786554480017 9786554480086 9786554480147 9786554480161 9786554480369 9786554480468 9786554480475 9786554480512 9786554480529 9786554480611 9786554480666 9786554480758 9786554480796 9786554480819 9786554480826 9786554480864 9786554480918 9786554480925 9786554480932 9786554480994 9786554481014 9786554481045 9786554481083 9786554481137 9786554481168 9786554481267 9786554481311 9786554481359 9786554481403 9786554481427 9786554481496 9786554481519 9786554481571 9786554481601 9786554481632 9786554481656 9786554481755 9786554481816 9786554481830 9786554481847 9786554481915 9786554481922 9786554481991 9786554482011 9786554482059 9786554482073 9786554482110 9786554482134 9786554482219 9786554482233 9786554482318 9786554482349 9786554482363 9786554482455 9786554482554 9786554482608 9786554484787 9786554484855 9786554484923 9786554484978 9786554485029 9786554485104 9786554485135 9786586672046 9786586672121 9786586672541 9786586672725 9786586672763 9786586672848 9786586672886 9786586672961 9786589912002 9786589912132 9786589912330 9786589912903 9786589912972 9788593695025 9788593695209 9788593695216 9788593695599 9788593695636", "Mangá": "9786554480031 9786554480062 9786554480109 9786554480185 9786554480215 9786554480284 9786554480635 9786554480680 9786554480710 9786554480734 9786554480895 9786554480970 9786554481199 9786554481212 9786554481298 9786554481380 9786554481694 9786554481731 9786554481779 9786554481809 9786554481861 9786554481892 9786554481953 9786554481977 9786554482035 9786554482097 9786554482141 9786554482271 9786554482288 9786554482301 9786554482356 9786554482417 9786554482516 9786554482561 9786554482622 9786554482646 9786554484688 9786554484695 9786554484794 9786554484886 9786554484909 9786554484930 9786554484992 9786554485074 9786554485111 9786586672381 9786586672749 9786586672985 9786589912040 9786589912101 9786589912279 9786589912415 9786589912712 9786589912767 9786589912934"}))for(const id of list.split(' '))pn150.set(id,fmt)
function type150(m){
 const val=brWords(m.format||m.formato||m.tipo||'')
 const exact=Object.values(categories).flat().find(x=>brWords(x)===val)
 if(exact&&exact!=='Livro')return exact
 if(publicEdition250(m))return 'Mangá'
 const known=pn150.get(isbnBR(m.isbn))
 if(known)return known
 const words=brWords([val,m.genre,m.categories,m.title].filter(Boolean).join(' '))
 if(/\b(mangas?|manga japones|tankobon|made in abyss|drcl|gleipnir|o verao que hikaru morreu)\b/.test(words))return 'Mangá'
 if(/\b(graphic novels?|quadrinhos?|comics?|hq)\b/.test(words))return 'Quadrinho'
 return exact||({movie:'Filme',game:'Jogo',tv:'Série',ebook:'Livro',audiobook:'Audiolivro',song:'Música',music:'Música',series:'Série',book:'Livro'})[val]||''
}
function collectionLink622(info,m,parent,name,open,icon,works){
 const volume=String(m.volume??'').trim(),members=members22(works,parent.f.path)
 const total=Math.max(+parent.m.total||0,latest222(parent.m),announced261(parent.m),collectionLimit222(members))
 const position=volume&&+volume>0&&+volume<=total&&Number.isSafeInteger(total)?volume+'/'+total:volume
 const row=info.createDiv({cls:'series622'})
 const link=button(row,'',()=>open(parent))
 icon(link,'library','currentColor')
 const text=link.createEl('span')
 text.createEl('span',{cls:'seriesName622',text:name})
 if(position){
  text.createEl('span',{cls:'seriesDot240',text:' • '})
  text.createEl('span',{cls:'seriesPosition622',text:position})
 }
}
function volume150(title){
 const match=String(title||'').replace(/\bvol\s+\.(?=\s*\d)/gi,'Vol.').replace(/\s*\((?:de \d+|edição [^()]+|reimpressão)\)\s*$/i,'').match(/^(.+?)\s*(?:[–—,:-]\s*)?(?:\bvol(?:ume)?\.?\s*|#|[ \t]+)(\d{1,3})\s*$/i)
 return match&&+match[2]?{collection:match[1].trim(),volume:String(+match[2])}:{}
}
function table150(text){
 const s=text.replace(/^\uFEFF/,'').trim().replace(/^```json\s*/,'').replace(/^```\s*|\s*```$/g,'')
 if(!s)throw Error('Cole uma lista ou escolha um arquivo.')
 if(/^[\[{]/.test(s)){
 const x=JSON.parse(s),a=Array.isArray(x)?x:x.obras||x.books||x.editions||x.items||[x]
 if(!Array.isArray(a))throw Error('Confira a lista JSON.')
 return a.map(o=>typeof o==='string'?line150(o):o)
 }
 const head=s.split(/\r?\n/)[0],sep=['\t',';',','].find(c=>head.includes(c))
 if(!sep||!head.split(sep).some(x=>/^(titulo|title|isbn|isbn 13|nome|book title|obra|isbn13)$/.test(brWords(x))))return s.split(/\r?\n/).filter(x=>x.trim()).map(line150)
 const rows=[];let row=[],cell='',quoted=false
 for(let i=0;i<=s.length;i++){
 const c=s[i]||'\n'
 if(c==='"'){if(quoted&&s[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){row.push(cell.trim());cell='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
 else cell+=c
 }
 if(quoted)throw Error('Aspas abertas na planilha.')
 const keys=rows.shift()
 return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]||''])))
}
function line150(s){
 const [title,author]=s.trim().replace(/^[-*•]\s+/,'').replace(/^isbn(?:-1[03])?\s*:?\s*/i,'').split(/\s+[—–|]\s+/)
 return isbnShape130(title)?{isbn:title}:{title,author}
}
async function sheet150(file,redirect){
 if(file.size>5*1024*1024)throw Error('Use um arquivo de até 5 MB.')
 if(!/\.xlsx$/i.test(file.name)){
  const raw=await file.text()
  if(redirect&&redirect(raw))return null
  return table150(raw)
 }
 let bytes=0
 const parts=zip141.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{
 if(!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(f.name))return false
 if((bytes+=f.originalSize)>12000000)throw Error('Exporte a planilha em CSV.')
 return true}})
 const nodes=(n,k)=>Array.from(n.getElementsByTagName(k))
 const xml=k=>new DOMParser().parseFromString(new TextDecoder().decode(parts['xl/'+k+'.xml']||new Uint8Array()),'application/xml')
 const shared=nodes(xml('sharedStrings'),'si').map(n=>n.textContent)
 const rows=nodes(xml('worksheets/sheet1'),'row').map(r=>{
 const a=[]
 for(const c of nodes(r,'c')){
 const col=(c.getAttribute('r')||'').replace(/\d/g,'').split('').reduce((x,y)=>x*26+y.charCodeAt(0)-64,0)
 if(col<1||col>256)continue
 const t=c.getAttribute('t'),v=nodes(c,'v')[0]?.textContent
 a[col-1]=t==='s'?shared[+v]:t==='inlineStr'?c.textContent:v||''
 }
 return a
 }).filter(r=>r.some(Boolean))
 const keys=rows.shift()
 if(!keys)throw Error('Exporte a primeira aba em CSV.')
 return rows.map(r=>Object.fromEntries(Array.from(keys,(k,i)=>[k||'',r[i]])))
}
function platform21(value){
 const t=brWords(value)
 if(!t)return ''
 const known=platforms15.find(p=>brWords(p)===t)
 if(known)return known
 if(/^(?:ps[1-5]|playstation [1-5]|psp|ps vita)$/.test(t))return 'PlayStation'
 if(/^(?:switch(?: 2)?|nintendo switch(?: 2)?|3ds|wii(?: u)?|nes|snes)$/.test(t))return 'Nintendo'
 if(/^xbox /.test(t))return 'Xbox'
 if(/^(?:android|ios|ipad)$/.test(t))return 'Mobile'
 return t==='pc'?'PC':''
}
function seed150(o){
 if(!o||typeof o!=='object')throw Error('Linha inválida.')
 const data=new Map(Object.entries(o).map(([k,v])=>[brWords(k),String(Array.isArray(v)?v.join('; '):v??'').trim()]))
 const get=(...keys)=>keys.map(k=>data.get(k)).find(Boolean)||''
 const title=get('titulo','title','nome','obra','book title'),isbn=get('isbn13','isbn 13','isbn','isbn 10','isbn10','ean').replace(/[="]/g,'')
 const author=get('fabricante','autoria','autor','author','authors','autores','creator','autor a','diretor','direcao','desenvolvedora','designer','director','developer')
 const raw21=get('formato','format','tipo','type','media')
 const film21=({'filme de anime':'Filme','filme anime':'Filme','anime movie':'Filme','anime film':'Filme','curta de anime':'Curta'})[brWords(raw21)]
 const platform=platform21(get('plataforma','platform'))||platform21(raw21)
 const format=film21||(platform21(raw21)||!raw21&&platform?'Jogo':raw21),mark21=brWords(get('aba','anime','anime174'))
 const anime174=['filmes','series','false','nao','0'].includes(mark21)?false:film21||['anime','true','sim','1'].includes(mark21)?true:undefined
 const collection=get('colecao','serie','series','collection'),pub222=brWords(get('publicacao','publication','publication222'))
 const publication222=['ongoing','em publicacao'].includes(pub222)?'ongoing':['ended','encerrada','encerrado','completed'].includes(pub222)?'ended':'',groupTotal=publication222==='ongoing'?'':get('total final','total final de volumes','total final de titulos','total de volumes','total de titulos','collectiontotal','grouptotal')
 let release=get('lancamento','data de lancamento','release','ano','year','year published')
 if(/^\d{5}$/.test(release))release=new Date((+release-25569)*86400000).toISOString().slice(0,10)
 const language=langCode222(get('idioma','idioma da edicao','lingua','language','language code','languagecode','idioma original','original language'))
 return {title,...(product570(type150({format}))?{productCode:get('productcode','codigo de produto','codigo do produto')}:{}),isbn,issn:get('issn'),isbnUnavailable:['true','sim','1'].includes(brWords(get('isbnunavailable','isbn unavailable','sem isbn'))),author,format,summary:get('sinopse','resumo','summary'),...(language?{language}:{}),...(platform?{platform}:{}),...(anime174!=null?{anime174}:{}),collection,groupTotal,...(publication222?{publication222}:{}),volume:get('volume','vol','ordem'),publisher:case178(get('publisher','editora','estudio','studio','publicadora','produtora'),'publisher'),release:launch(release),total:brWords(format)==='outro'?get('total','partes','total de partes'):get('pecas','total de pecas','paginas','total','n de paginas','number of pages','pages','total de paginas','episodios','total de episodios','eps da temporada'),url:get('capa','cover','url da capa','cover url'),genre:get('genero','genre','categoria','category','tags'),acervo:/wishlist|desejo|to-read/i.test(get('acervo','exclusive shelf','estante'))?'Wishlist':get('acervo')==='Tenho'?'Tenho':''}
}
const mediaSources1710={ani31:'Anime',audiobook:'Audiolivro',audioUS:'Audiolivro',libri:'Audiolivro',boardPT:'Jogo de tabuleiro',boardEN:'Jogo de tabuleiro',anime174:'Anime',tmdbBR:'Filme',wpBR:'Filme',adoroBR:'Filme',imdbFilm:'Filme',localFilm:'Filme',film:'Filme',movie:'Filme',wdFilm:'Filme',tv:'Série',shows:'Série',tvSeason:'Série',wdSeries:'Série',game:'Jogo',wdGame:'Jogo',album:'Álbum',dzalbum:'Álbum',song:'Música',dzsong:'Música',podcast:'Podcast',dzpod:'Podcast',musicVideo:'Vídeo'}
const words1710=t=>folded(t||'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const movies203=new Map()
for(const [,year,movie,,names] of credits34)if(movie)for(const n of names){
 const key=animeKey34(n)
 if(!movies203.has(key))movies203.set(key,new Set())
 movies203.get(key).add(year)
}
async function wd1710(key,value,api,storeOnly=false){
 const call=args=>api('https://www.wikidata.org/w/api.php?format=json&origin=*&'+args)
 const entities=async(ids,props)=>ids.length?Object.values((await call('action=wbgetentities&languages=pt-br%7Cpt%7Cen&props='+encodeURIComponent(props)+'&ids='+encodeURIComponent(ids.join('|')))).entities||{}):[]
 const labels=e=>['pt-br','pt','en'].map(k=>e.labels?.[k]?.value).filter(Boolean)
 const vals=(e,p)=>(e.claims?.[p]||[]).filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
 const ids=(e,p)=>vals(e,p).map(x=>x.id).filter(x=>/^Q\d+$/.test(x))
 const rows=[]
 for(const lang of ['pt','en']){
 const data=await call('action=wbsearchentities&type=item&limit=12&language='+lang+'&search='+encodeURIComponent(value))
 const matches=(data.search||[]).map(x=>x.id).filter(x=>/^Q\d+$/.test(x))
 for(const e of await entities(matches,'labels|aliases|claims')){
 const kinds=ids(e,'P31'),imdb=vals(e,'P345').find(x=>/^tt\d+$/.test(x))
 const tv=kinds.some(x=>['Q5398426','Q1259759','Q581714','Q63952888'].includes(x))
 const videogame=kinds.includes('Q7889')
 const film=!tv&&!videogame&&(kinds.some(x=>['Q11424','Q24869','Q93204','Q202866','Q29168811'].includes(x))||imdb&&ids(e,'P57').length)
 if(!(key==='wdSeries'?tv:key==='wdGame'?videogame:film))continue
 // Subtítulos de sequências podem estar nos qualificadores, fora do título principal.
 const fullTitles22=(e.claims?.P1476||[]).filter(c=>c.rank!=='deprecated').map(c=>{
  const t=c.mainsnak?.datavalue?.value
  const sub=c.qualifiers?.P1680?.map(x=>x.datavalue?.value).find(x=>x?.text&&x.language===t?.language)
  return sub&&t?.text?t.text+': '+sub.text:t?.text
 })
 const label22=data.search?.find(x=>x.id===e.id)?.label
 const names=[...new Set([...labels(e),label22,...fullTitles22,...Object.values(e.aliases||{}).flat().map(a=>a.value)].filter(Boolean))]
 if(!names.length)continue
 const creators=videogame?ids(e,'P178'):tv?ids(e,'P170'):ids(e,'P57')
 const year=(tv&&vals(e,'P580').length?vals(e,'P580'):vals(e,'P577')).map(x=>x.time?.match(/^\+(\d{4})-/)?.[1]).filter(Boolean).sort()[0]
 const appIds=videogame?[...new Set(vals(e,'P1733').map(steamId202).filter(Boolean))]:[]
 const pc=videogame&&(appIds.length||ids(e,'P400').some(id=>['Q1406','Q388','Q14116','Q43627'].includes(id)))
 rows.push({names,creators,...(key==='wdFilm'?{brDate554:brazilClaim554(e)}:{}),based31:tv?ids(e,'P144'):[],meta:{...(videogame?{}:wikiLanguage222(e)),title:names[0],wdId22:e.id,imdb22:imdb,release:year,...(appIds.length===1?{steamAppId:appIds[0]}:{}),...(pc?{pc202:true}:{})},url:imdb&&!videogame?'https://images.metahub.space/poster/medium/'+imdb+'/img':undefined})
 }
 if(rows.length)break
 }
 if(storeOnly)return rows
 if(key==='wdSeries'){
 try{
 const originals=new Map((await entities([...new Set(rows.flatMap(r=>r.based31))].slice(0,20),'claims')).map(e=>[e.id,ids(e,'P50')]))
 for(const r of rows){
 const authors=[...new Set(r.based31.flatMap(id=>originals.get(id)||[]))]
 if(authors.length)r.originals22=authors
 }
 }catch{}
 }
 const credits=new Map()
 try{for(const e of await entities([...new Set(rows.flatMap(x=>x.creators.concat(x.originals22||[])))].slice(0,50),'labels'))credits.set(e.id,labels(e)[0])}catch{}
 for(const r of rows){
  const names=ids=>ids?.length&&ids.every(id=>credits.has(id))?ids.map(id=>credits.get(id)).join('; '):''
  r.meta.author=names(r.creators)
  if(r.originals22)r.meta.originalAuthor22=names(r.originals22)
 }
 return rows
}

const sources150={...mediaSources1710,audiobook:'Audiolivro',manga:'Mangá',ebook:'Livro',books:'Livro'}
// Keep search years for matching homonyms. Only project regional dates into registration.
function cinemaResult555(hit,evidence){
 if(categoryOf(hit.format)!=='Cinema')return hit
 const dates=new Set()
 for(const x of evidence){
  const h=x.meta
  if(!avTitle22(hit,{...h,names33:x.names})||!x.brDate554||!validLaunch(x.brDate554)||x.brDate554.length!==10)continue
  if(hit.imdb22&&h.imdb22&&hit.imdb22!==h.imdb22||hit.wdId22&&h.wdId22&&hit.wdId22!==h.wdId22)continue
  const id=hit.imdb22&&hit.imdb22===h.imdb22||hit.wdId22&&hit.wdId22===h.wdId22
  const sameDirector=authorsOf(hit.author).length&&authorsOf(h.author).length&&avCredits22(hit.author,h.author,true)&&avCredits22(h.author,hit.author,true)
  if(!id&&!sameDirector)continue
  const year=avYear22(hit)
  if(!id&&year&&Math.abs(+year-Number(x.brDate554.slice(0,4)))>1)continue
  dates.add(x.brDate554)
 }
 return {...hit,release:dates.size===1?[...dates][0]:''}
}
async function search150(seed,more,alive,cross=false,interactive=false,progress=null,report22={},registration555=false,external994=true){
 if(product570(seed.format))return []
 const evidence555=[]
 const display555=rows=>registration555?rows.map(h=>cinemaResult555(h,evidence555)):rows
 const id=isbnBR(seed.isbn),q=id||seed.title?.replace(/\s+\+\s+/g,' ')
 if(seed.isbn&&!id||!q||q.length>350||/^https?:/i.test(q))return []
 let guard220
 const local250=!more&&publicEdition250(seed)?.hit
 if(local250)return [local250]
 const fmt=type150(seed),hits=[],seen=new Set(),aliases=new Map(),excluded30=new Set(),print220=new Map()
 const dated=q.match(/^(.+?)\s+\(?((?:18|19|20)\d{2})\)?$/)
 const tasksAV22=new Map()
 const plain=dated?dated[1]:q
 function add(x,key){
 const m=import178(x.meta)
 if(!id&&mediaSources1710[key]){
 if(!m.title)return
 if(registration555&&x.brDate554&&(key==='adoroBR'&&x.brLink554||key==='wdFilm'&&qid22(m.wdId22)))evidence555.push(x)
 const names=(x.names||[m.title]).filter(n=>typeof n==='string'&&n.trim()),year=String(m.release||'').slice(0,4)
 const matches=t=>names.some(n=>words1710(n)===words1710(t)||key==='ani31'&&animeKey34(n)===animeKey34(t)&&!/[12]\d{3}\)$/.test(t))
 const literal=matches(q),term=!literal&&dated?dated[1]:q
 if(!literal&&dated&&dated[2]!==year)return
 const credit=names.some(n=>credit179(n,m.author,term))
 const music30=['Álbum','Música'].includes(mediaSources1710[key])
 const ep30=fmt==='EP'&&names.some(n=>/ - EP$/i.test(n)&&words1710(n.slice(0,-5))===words1710(term))
 if(ep30)names.push(term)
 const exact=matches(term)||ep30||music30&&names.some(n=>words1710(n.replace(/\s*[(\[].*(?:mix|remaster|deluxe).*$/i,''))===words1710(term))
 if(!credit&&!exact&&!names.some(n=>brMatch(n,term)))return
 const by=!seed.author||!!credit179('',m.author,seed.author)
 if(key==='ani31'&&['Filme','Curta'].includes(fmt)&&!m.movie34)return
 if(key==='ani31'&&m.movie34&&['Série','Minissérie'].includes(fmt))return
 if(x.invalid22||x.fromId22)return
 // O artista de uma temporada pode ser o canal, não o criador da série.
 if(key==='tvSeason')m.author=''
 if(key==='game'&&/\b(?:official soundtrack|original soundtrack|soundtrack|ost|demo|trilha sonora|artbook|dlc)\b/i.test(m.title)&&!literal)return
 const format=key==='ani31'&&m.movie34?(fmt==='Curta'?'Curta':'Filme'):(fmt==='Outro'?'':fmt)||(m.anime174?'Anime':mediaSources1710[key])
 if(avFormat22(format)){
  const wanted=avYear22(seed)
  if(wanted&&year&&year!==wanted)return
  if(seed.anime174===false&&m.anime174)return
  if(fmt==='Curta'&&m.short22===false||fmt==='Documentário'&&m.short22===true)return
  if(format==='Jogo'&&key==='wdGame'&&steamId202(m.steamAppId)&&!x.url)x.url='https://cdn.cloudflare.steamstatic.com/steam/apps/'+m.steamAppId+'/library_600x900.jpg'
  if(format==='Jogo'&&seed.steamAppId&&m.steamAppId&&steamId202(seed.steamAppId)!==steamId202(m.steamAppId))return
 }
 const anime22=format==='Anime'||screen21(format)&&(m.anime174||seed.anime174||animeScreen203({...m,format}))
 if(anime22){
 if(format==='Anime'&&!['ani31','anime174'].includes(key)&&!m.anime174&&!m.originalAuthor22)return
 if(key==='wdSeries'&&m.originalAuthor22){m.author=m.originalAuthor22;m.original31=true}
 if(!m.original31){
 const original=originalCredit200({...m,format,title:m.title||term})
 m.author=original||'';if(original)m.original31=true
 }
 m.publisher=m.studio174||m.publisher||''
 }
 const rankMusic221=music30&&['Música','Álbum','EP'].includes(fmt)
 const preference30=rankMusic221?Math.max(0,10-(x.order30??10))+Math.min(20,(Number(x.pop30)||0)/45000):0
 const avScore22=avFormat22(format)?(m.imdb22||m.tv174||m.steamAppId||m.mal174?6:0)+(m.author&&key!=='wpBR'?10:0)+(m.short22&&fmt==='Curta'?12:0)+(key==='tv'&&m.tv174?3:0)+(key==='game'&&m.steamAppId?4:0):0
 const audioScore22=rankMusic221&&exact&&year&&m.author?(avYear22(seed)===year?35:18):0
 const score=audioScore22+avScore22+preference30+(ep30?25:0)+(exact?100:credit?65:10)+(m.original31&&m.author?35:key==='anime174'?8:0)+(year?4:0)+(key==='localFilm'?1:0)+(by?20:0)+(x.br?5:0)+(m.author?3:0)+(x.url?2:0)
 const hit={...m,names33:names,format,url:x.url,alt:x.alt,source:x.source||coverNames[key],score,exact:literal&&by,original:names.find(n=>words1710(n)!==words1710(m.title))}
 const same=hit.audioId22?hits.find(h=>h.audioId22===hit.audioId22&&h.format===format&&avTitle22(h,hit)&&h.release===hit.release&&avCredits22(h.author,hit.author)):avFormat22(format)?hits.find(h=>avSame22(h,hit)):hits.find(h=>h.format===format&&year&&String(h.release).slice(0,4)===year&&names.some(n=>aliases.get(h)?.has(words1710(n)))&&(!m.author||!h.author||words1710(m.author)===words1710(h.author)))
 aliases.set(same||hit,new Set([...(aliases.get(same)||[]),...names.map(words1710)]))
 if(!same)hits.push(hit)
 else{
 const [best,extra]=score>same.score?[hit,{...same}]:[{...same},hit]
 Object.assign(same,best,{anime174:best.anime174||extra.anime174,movie34:best.movie34||extra.movie34,original:best.original||extra.original,mal174:best.mal174||extra.mal174,tv174:best.tv174||extra.tv174,studio174:best.studio174||extra.studio174,publisher:best.studio174||extra.studio174||best.publisher||extra.publisher,release:precise29(best.release,extra.release)?extra.release:best.release,count174:best.count174||extra.count174,original31:best.original31||extra.original31,author:best.original31&&best.author||extra.original31&&extra.author||best.author||extra.author,url:best.url||extra.url,alt:best.alt||extra.alt||extra.url})
 if(avFormat22(format))avMerge22(same,best,extra)
 else if(best.audioId22&&best.audioId22===extra.audioId22)Object.assign(same,mergeLanguage222([best,extra]))
 }
 return
 }
 const credit=!id&&credit179(m.title,m.author,q)
 if(!m.title||id&&isbnBR(m.isbn)!==id||!id&&!credit&&!brMatch(m.title,q))return
 const id30=isbnBR(m.isbn)
 if(proseMismatch220(fmt,m)||!id&&edition30(fmt,m.title,q)<0){
 if(id30){
 excluded30.add(id30)
 const i=hits.findIndex(h=>isbnBR(h.isbn)===id30)
 if(i>=0)hits.splice(i,1)
 }
 return
 }
 if(id30&&excluded30.has(id30))return
 const requested=Number(seed.volume||(!id&&volume220(q).volume)||0)
 const found=Number(volume220(m.title).volume||m.volume||0)
 if(requested&&(found&&requested!==found||!id&&!found))return
 if(!guard220&&!id&&id30&&(m.total||!m.language&&!m.languageAmbiguous222)&&brWords(q)===brWords(m.title))guard220={isbn:id30,job:checkPages220(id30)}
 const bucket=id30?print220.get(id30)||[]:[]
 if(id30)print220.set(id30,bucket)
 const bookData220=reconcile220(bucket,bookCandidate220(m,x.source||coverNames[key]),{...seed,format:fmt})
 if(!bookData220){
  if(id30){
   excluded30.add(id30)
   const index=hits.findIndex(h=>isbnBR(h.isbn)===id30)
   if(index>=0)hits.splice(index,1)
  }
  return
 }
 Object.assign(m,bookData220)
 const tag=isbnBR(m.isbn)||x.url||m.title+key
 if(seen.has(tag)){
 const saved=hits.find(h=>h.isbn&&isbnBR(h.isbn)===isbnBR(m.isbn))
 if(saved){
 Object.assign(saved,bookData220)
 if(!saved.url)saved.url=x.url
 else if(x.url&&x.url!==saved.url&&!saved.alt)saved.alt=x.url
 saved.more261=[...new Set([...(saved.more261||[]),x.url,x.alt].filter(link=>link&&link!==saved.url&&link!==saved.alt))].slice(0,4)
 if(!saved.format||saved.format==='Livro')saved.format=type150(m)||saved.format
 }
 return
 }
 seen.add(tag)
 m.format=type150(m)||sources150[key]||''
 const exact=id||brWords(q)===brWords(m.title)
 const author=!seed.author||brWords(m.author||'').includes(brWords(seed.author))
 hits.push({...m,url:x.url,alt:x.alt,source:x.source||coverNames[key],score:(!id&&!seed.volume?firstVolume22(q,m.title):0)+edition30(fmt,m.title,q)/10+(/^978(65|85)/.test(isbnBR(m.isbn))?6:0)+(m.publisher?2:0)+(exact?100:credit?45:0)+(author?20:0)+(m.isbn?8:0)+(x.br?3:0)+(fmt&&fmt===m.format?10:0),exact:!!exact&&author})
 if(id30)printSources220.set(hits.at(-1),bucket)
 }
 const books=!fmt||['Livro','Mangá','Quadrinho','Poesia','Conto','Webtoon','Outro','Graphic novel'].includes(fmt)
 const app994=getCatalogApp993()
 let manga994
 if(books||id)index132(q).forEach(x=>add(x,'books'))
 if(cross||more||interactive&&!fmt&&!id||!hits.some(x=>x.exact)){
 const family=fmt==='EP'?'Álbum':series(fmt)?'Série':categoryOf(fmt)==='Cinema'?'Filme':fmt
 const keys=id?['isbnBrasil','mart','cur','olEdition','cia']:fmt&&!books?Object.keys(sources150).filter(k=>sources150[k]===family):[...(!fmt?interactive?['localFilm','tmdbBR','movie','wpBR','adoroBR','wdFilm','imdbFilm']:['movie','wdFilm']:[]),'mart','ebook','dark','books','manga','pn',...(!fmt?['film','tv','game','album','podcast','song','shows']:[])]
 if(!id&&(fmt==='Anime'||seed.anime174&&series(fmt)))keys.unshift('ani31','anime174')
 else if(!id&&(['Filme','Curta'].includes(fmt)||!fmt&&(interactive||cross)))keys.unshift('ani31')
 if(!id&&fmt==='Outro')keys.push('film','tv','game','album','podcast','song','musicVideo')
 // O fluxo normal integra as fontes configuradas sem pedir que se escolha um serviço.
 // Em lote, não enviar títulos sem formato definido para todas as fontes.
 if(!external994||!interactive){
  for(let i=keys.length-1;i>=0;i--)if(keys[i]==='ani31'||keys[i]==='tmdbBR'&&(!external994||!fmt))keys.splice(i,1)
 }
 if(external994&&app994){
  if(id||books&&(fmt||interactive))keys.unshift('google994')
  if(!id&&['Série','Minissérie','Jogo'].includes(fmt))keys.unshift('detail994')
  if(!id&&fmt==='Mangá'&&interactive)keys.unshift('manga994')
 }
 const cinema=!id&&(family==='Filme'||!fmt&&interactive)
 if(cinema&&fmt!=='Filme'&&fmt&&keys.includes('localFilm'))keys.splice(keys.indexOf('localFilm'),1)
 if(cross&&!fmt&&!id)keys.unshift('film','game','tv','album','podcast')
 if(registration555&&!id&&(!fmt||fmt==='Outro'||fmt==='Anime')&&!keys.includes('adoroBR'))keys.push('adoroBR')
 if(cross)keys.splice(0,keys.length,...new Set(keys))
 if(!id&&fmt==='Mangá'&&volume220(q).volume&&!keys.includes('jbc'))keys.unshift('jbc')
 if(more&&books)keys.push(...Object.keys(brHosts).filter(k=>!keys.includes(k)))
 if(!keys.length)keys.push(/Anime|Minissérie/.test(fmt)?'tv':'film')
 let open=true
 let pivot=false
 const sorted=()=>hits.filter(h=>h.names33).sort((a,b)=>b.score-a.score)
 async function worker(){
 while(open&&keys.length&&alive()){
 const key=keys.shift()
 try{
 let a
 if(key==='google994'){
   const checked={...seed,format:fmt,isbn:id,title:id&&isbnBR(seed.title)?'':seed.title}
   a=await googleRows994(app994,checked,()=>open&&alive(),true)
 }else if(key==='detail994'||key==='manga994'){
   const valid=()=>open&&alive()
   const query={title:plain,format:fmt,covers994:key==='detail994',original:seed.original,creator:seed.author,release:seed.release||dated?.[2],steamAppId:seed.steamAppId,platform:seed.platform}
   const results=await nativeRows994(app994,query,valid)
   if(!valid())return
   if(key==='manga994'){
    if(results.length===1)manga994=results[0]
    continue
   }
   const game=fmt==='Jogo'
   for(const item of (game?gameChoices9816(results,plain):results)){
    const original=languageCodes993(item.primary993)
    const meta={...item.meta,...(original.length?{originalLanguage:original.join(',')}:{})}
    add({...item,meta,source:game?'IGDB':'TMDB'},game?'game':'tv')
   }
   continue
 }else if(key==='olEdition'){
 a=await isbnLibrary220(id)
 }else if(key==='isbnBrasil'){
 const b=await fetchCoverURL('https://brasilapi.com.br/api/isbn/v1/'+id,true)
 a=isbnBR(b.isbn)!==id?[]:[{br:true,source:'BrasilAPI',url:b.cover_url,meta:brasil220(b,id)}]
 }else if(mediaSources1710[key]){
 const direct=plain.replace(/\s+(?:do|da|de|por)\s+[\p{L}.-]+(?:\s+[\p{L}.-]+)?$/iu,'')
 const short=direct!==plain?direct:plain.replace(/\s+\S+$/,'')
 const shorter=short.replace(/\s+\S+$/,'')
 const terms=key==='tmdbBR'?[plain]:[...new Set([plain,...(dated?[q]:[]),...(key.startsWith('wd')?[short,shorter].filter(v=>v.length>=3):filmProviders1711[key]&&direct!==plain?[direct]:[])])]
 for(const t of terms){
 if(!open||!alive())return
 const before=hits.length
 const rows=await avLookup22(key,t,seed)
 if(!open||!alive())return
 await avDetails22(rows,key,t,seed,tasksAV22)
 if(!open||!alive())return
 for(const x of rows)add(x,key)
 if(progress&&hits.length>before)progress(registration555?sorted().filter(h=>categoryOf(h.format)!=='Cinema'):sorted())
 if(cinema&&interactive&&!pivot&&['wpBR','tmdbBR','wdFilm'].includes(key)){
 const match=rows.find(r=>r.names?.length>1&&words1710(r.meta.title)===words1710(plain)&&r.meta.release&&r.names.some(n=>typeof n==='string'&&words1710(n)!==words1710(plain)))
 if(match){
 const original=match.names.find(n=>typeof n==='string'&&words1710(n)!==words1710(plain))
 pivot=true
 const posters=await catalog('imdbFilm',original)
 if(!alive()||!open)return
 for(const p of posters)if(words1710(p.meta.title)===words1710(original)&&p.meta.release===match.meta.release&&p.url)add({...p,names:[match.meta.title,original],meta:{...p.meta,title:match.meta.title}},'imdbFilm')
 }
 }
 if(hits.length>before&&!dated)break
 }
 continue
 }else a=await (brHosts[key]?brazil130(key,q):catalog(key,q))
 if(open&&alive())for(const x of a)add(x,key)
 }catch(e){if(open&&alive())searchFailure22(report22,e)}
 }
 }
 try{await waitSearch22(Array.from({length:cinema&&interactive?8:more||id?5:4},worker),alive,report22)}
 finally{open=false}
 }
 if(guard220&&alive())await comparePages220(hits.find(h=>h.isbn===guard220.isbn),guard220.job,750)
 if(id&&excluded30.has(id))report22.excluded=true
 if(!id&&(!fmt||fmt==='Outro')){
  const signals=new Map()
  const group=h=>[h.format||type150(h)||(h.isbn?'Livro':''),brWords(h.title),brWords(h.author)].join('|')
  for(const h of hits){
   if(!h.exact||!h.author||!h.source)continue
   const tag=group(h)
   if(!signals.has(tag))signals.set(tag,new Set())
   signals.get(tag).add(h.source)
  }
  for(const h of hits){
   const count=signals.get(group(h))?.size||0
   if(h.exact&&count>1)h.score+=Math.min(24,(count-1)*8)
  }
 }
 if(!id&&!seed.release&&!seed.publisher){
  const today=date(),edition=h=>[brWords(h.title),brWords(h.author),h.format||'Livro'].join('|')
  const published=new Set(hits.filter(h=>h.exact&&h.author&&isbnBR(h.isbn)&&launch(h.release)&&validLaunch(launch(h.release))&&release25(h,today)<=0).map(edition))
  for(const h of hits)if(h.exact&&isbnBR(h.isbn)&&release25(h,today)>0&&published.has(edition(h)))h.score-=12
 }
 if(manga994?.meta.author){
  // A autoria é da obra. A edição conserva o próprio ISBN, idioma e lançamento.
  const names=manga994.names.map(animeKey34)
  for(const h of hits)if(!h.author&&names.includes(animeKey34(aniName993(h.title,true))))h.author=manga994.meta.author
 }
 return display555(hits.sort((a,b)=>b.score-a.score))
}
const brands30=new Map()
function signature30(v){
 return folded(v).replace(/&amp;|&|\be\b/g,'e').replace(/[^a-z0-9]/g,'')
}
for(const [name,...aliases] of [
 ['DarkSide','DarkSide Books','DarkSide Books Brasil','DarkSide Books - Graphic Novel','DarkSide Graphic Novel','DarkSide Books - Macabra','DarkSide Books - Medo Clássico','DarkSide Books - DarkLove'],
 ['NewPOP'],['JBC','Japan Brazil Communication'],['HarperCollins'],['HarperCollins Brasil'],['Pipoca & Nanquim'],
 ['Panini','Panini Brasil','Panini Books'],['Antofágica'],['Intrínseca'],['Companhia das Letras','Cia das Letras'],['Quadrinhos na Cia','Quadrinhos na Companhia'],
 ['Globo Livros'],['Rocco'],['Sextante'],['Aleph'],['Veneta'],['Tábula','Tabula Editora','Tábula Editora','Tabula'],['Suma','Suma de Letras'],['Penguin-Companhia'],['MAPPA'],['A24']
])for(const a of [name,...aliases])brands30.set(signature30(a),name)
function case178(raw,kind='title'){
 if(typeof raw!=='string')return raw
 if(kind==='author'&&raw.trim()==='CLAMP')return raw
 if(kind==='publisher'){
 raw=raw.normalize('NFC').replace(/\s+/g,' ').trim()
 const alias=raw.replace(/^(?:editora|ed\.)\s+/i,'').replace(/(?:[ ,.-]+(?:ltda|s\.?a|editora|livros? digitais)\.?)+$/i,'')
 const known=brands30.get(signature30(raw))||brands30.get(signature30(alias))
 if(known)return known
 }
 if(!/\p{Lu}/u.test(raw)||/\p{Ll}/u.test(raw))return raw
 const small=/^(?:a|o|as|os|de|do|da|dos|das|e|em|no|na|nos|nas|ao|aos|à|às|por|para|com|sem|que|ou|um|uma|uns|umas|the|of|and|in|to|on|for|von|van)$/i
 return raw.replace(/[\p{L}\p{M}\d]+/gu,(w,i)=>{
 if(/^(?:MADK|DRCL|GOTH|JBC|DC|HQ|HQS|HP|RPG|USA|BR|UK|BBC|DNA|ISBN|LGBTQIA|IT|DVD|TV|[IVX]+|[A-Z]+\d+[A-Z\d]*)$/.test(w))return w
 if(kind==='publisher'&&w.length<4&&!small.test(w))return w
 const before=raw.slice(0,i).trimEnd()
 if(small.test(w)&&before&&!/[:;–—\-(/&]$/.test(before))return w.toLowerCase()
 return w[0]+w.slice(1).toLowerCase()
 })
}
function import178(data){
 const out={...data}
 if(out.isbn)out.isbn=isbnBR(out.isbn)
 if(out.issn)out.issn=issn330(out.issn)
 if(typeof out.title==='string')out.title=out.title.replace(/\bvol\s*\.\s*(?=\d)/gi,w=>w.startsWith('VOL')?'VOL. ':'Vol. ')
 for(const k of ['title','publisher','collection'])if(out[k])out[k]=case178(out[k],k)
 if(typeof out.author==='string')out.author=out.author.split(/([;\n])/).map(x=>case178(x,'author')).join('')
 return out
}
function draft150(seed,hit={}){
 hit=import178(hit)
 const take=k=>seed[k]||hit[k]||''
 const jbc250hit=publicEdition250(hit)
 const own22=typeof seed.summary==='string'&&seed.summary.trim()?seed.summary:''
 const title=seed.title&&seed.isbn?seed.title:hit.title||seed.title||''
 const format=hit.movie34&&brWords(seed.format||'')==='anime'?'Filme':media.find(f=>brWords(f)===brWords(seed.format||''))||type150(hit)||type150(seed)||'Livro'
 const volume=unit(format)==='Páginas'?volume220(title):{}
 const matchedUnit22=unit(format)==='Páginas'||(unit(format)&&unit(format)===unit(hit.format)&&format!=='Outro')
 const total22=seed.total||(matchedUnit22?hit.total:'')||''
 const steamId=format==='Jogo'&&steamId202(take('steamAppId'))
 const screenMeta21={format}
 screenSave21(screenMeta21,screenChoice21(seed),screenEvidence21(seed)||screenEvidence21(hit))
 return {title,...(product570(format)?{productCode:seed.productCode||''}:{}),...(own22?{summary:own22}:{}),...(seed.originalLanguage?{originalLanguage:seed.originalLanguage}:!print222(format)&&hit.originalLanguage&&!product570(format)&&(!seed.language||languageCodes993(hit.originalLanguage).includes(langCode222(seed.language)))?{originalLanguage:hit.originalLanguage}:{}),...(seed.editionLanguage?{editionLanguage:seed.editionLanguage}:{}),...(seed.language?{language:seed.language}:hit.languageAmbiguous222?{languageAmbiguous222:true}:hit.language&&(!seed.isbn||isbnBR(seed.isbn)===isbnBR(hit.isbn))?{language:hit.language,languageAuto222:hit.language}:{}),...(steamId?{steamAppId:steamId}:{}),...screenMeta21,...(format==='Jogo'?{platform:platform21(take('platform'))||(steamId?'Steam':'Outra')}:{}),...(series(format)?{mal174:hit.mal174,original:hit.original,tv174:hit.tv174,studio174:hit.studio174,count174:hit.count174}:{}),author:take('author'),publisher:format==='Anime'?seed.publisher||hit.studio174||hit.publisher||'':take('publisher'),format,volume:take('volume')||volume.volume||'',collection:take('collection'),groupTotal:seed.groupTotal||'',...(!seed.groupTotal&&seed.publication222?{publication222:seed.publication222}:{}),suggest:jbc250hit?.group.name||volume.collection||'',release:launch(take('release')),total:String(total22),isbn:seed.isbnUnavailable===true?'':take('isbn'),issn:take('issn'),isbnUnavailable:seed.isbnUnavailable===true||!take('isbn')&&hit.isbnUnavailable===true,url:take('url'),alt:seed.url?'':hit.alt,explicit261:!!seed.url,more261:seed.url?[]:hit.more261,acervo:seed.acervo||'Tenho',status:states[2]}
}

function slot173(m){
 const n=Number(m.volume||(shelf(m.format)==='Biblioteca'?volume150(m.title).volume:0))
 return Number.isInteger(n)&&n>0&&n<=10000?n:0
}
function base173(t){return brWords(volume150(t).collection||t)}
function identities240(rows){
 const marked=new Map(rows.filter(r=>r.m.type==='collection').map(r=>[r.f.path,r.m.partner240===true]))
 return m=>{
  const path=paths222(m).find(p=>marked.has(p))
  return path?marked.get(path):m.partner240===true
 }
}
function targetGroups240(scope,name,format,on,target='',item){
 const same=g=>scope.full.has(g.f.path)===on
 if(target)return scope.source.filter(g=>g.m.type==='collection'&&g.f.path===target&&brWords(g.m.title||g.f.basename)===brWords(name))
 const exact=groupsByTitle22(scope.source,name,format).filter(same)
 if(!item||format==='Anime'||!animeScreen203(item)||exact.length)return exact
 return groupsByTitle22(scope.source,name,'Anime').filter(same)
}
function sameOwner240(rows,m){
 const of=identities240(rows),owner=of(m)
 return rows.filter(r=>of(r.m)===owner)
}
function blocked173(a,b){
 if(a.collection&&slot173(a)&&!b.collection&&!b.phExample161)return ''
 const match=match981(a,b)
 return match==='different'?'':match
}
function candidates173(rows,g,item,items=[]){
 const id=isbnBR(item.isbn),n=slot173(item),key=brWords(g.title)
 const author=brWords(item.author||g.creator),publisher=brWords(item.publisher||g.publisher)
 const found=[]
 for(const x of rows){
 const b=x.m
 if(b.type!=='work'||b.collection||extra22(b).length||b.phExample161||g.phExample161)continue
 const wanted22=format124(item.format||g.format||'')
 if(wanted22&&format124(b.format)!==wanted22)continue
 if(product570(wanted22)&&!sameProduct570(item,b))continue
 if(!wanted22&&!id)continue
 if(item.platform&&b.platform&&item.platform!=='Outra'&&b.platform!=='Outra'&&item.platform!==b.platform)continue
 if(item.anime174!=null&&screen21(item.format)&&animeScreen203(b)!==animeScreen203(item))continue
 const other=isbnBR(b.isbn),exact=!!id&&id===other,num=slot173(b)
 if(id&&other&&!exact)continue
 if(!exact){
 if(other&&items.some(i=>isbnBR(i.isbn)===other&&slot173(i)!==n))continue
 if(!key||brWords(b.title)!==key&&base173(b.title)!==key&&(!item.title||base173(b.title)!==base173(item.title)))continue
 if(num?num!==n:n!==1||b.volume)continue
 }
 const writer=brWords(b.creator),pub=brWords(b.publisher)
 const conflict=distinctEdition981(item,b)||b.language&&(item.language||g.language)&&b.language!==(item.language||g.language)||author&&writer&&author!==writer||publisher&&pub&&publisher!==pub||b.format&&(item.format||g.format)&&b.format!==(item.format||g.format)
 const safe=exact?!conflict&&(!num||num===n):!conflict&&num===n&&!!author&&author===writer&&volumes22({format:wanted22},[])
 found.push({x,safe,exact})
 }
 return found.some(a=>a.exact)?found.filter(a=>a.exact):found
}
async function choose173(d,rows,g,item,items=[]){
 const partner240=!!(g.partner240||item.partner240)
 const options=candidates173(rows.filter(r=>!!r.m.partner240===partner240),g,item,items)
 if(partner240&&!d.settings?.includePartner240&&options.length&&!(options.length===1&&options[0].safe))throw Error('Ative o coração para escolher a ficha existente.')
 if(!options.length)return null
 if(options.length===1&&options[0].safe)return options[0].x
 return new Promise(resolve=>{
 const box=new Modal(d.app),c=box.contentEl
 utility618(box);box.titleEl.setText('Vincular Obra Avulsa')
 c.createEl('p',{text:[g.title+(!volumes22(item,[])?' · Ordem ':' · Vol. ')+slot173(item),item.author||g.creator,item.publisher||g.publisher,item.isbn].filter(Boolean).join(' · ')})
 const pick=formField(c,'Ficha Existente','',[['','Escolher Obra'],...options.map(({x})=>[x.f.path,[x.m.title,x.m.creator,x.m.publisher,x.m.isbn,x.f.path].filter(Boolean).join(' · ')])])
 pick.style.width='100%'
 const foot=c.createDiv({cls:'ph-foot'})
 button(foot,!volumes22(item,[])?'Pular Título':'Pular Volume',()=>box.close())
 if(item.title||item.manual22)button(foot,'Criar Nova Ficha',()=>{item.separate22=true;resolve(null);box.close()})
 const yes=button(foot,'Vincular',()=>{
 const match=options.find(o=>o.x.f.path===pick.value)
 if(match){resolve(match.x);box.close()}
 },true)
 yes.disabled=true;pick.onchange=()=>yes.disabled=!pick.value
 box.onClose=()=>resolve(false);box.open()
 })
}
async function link173(d,x,group,n,log){
 const v=d.app.vault,path=group.f.path
 if(!n||!v.getAbstractFileByPath(path)||group.m.phExample161||(+group.m.total>0&&+group.m.total<n))throw Error('Confira a coleção e o volume.')
 if(members22(d.rows(),path).some(r=>slot173(r.m)===n))throw Error('Esse volume já está vinculado.')
 const current240=splitDoc(await v.read(v.getAbstractFileByPath(path))).m
 if(current240.type!=='collection'||!!current240.partner240!==!!group.m.partner240||!!x.m.partner240!==!!current240.partner240)throw Error('A obra ou a coleção mudou. Reabra a ficha.')
 const prior={path:x.f.path,group:path,n:String(n)}
 await d.app.fileManager.processFrontMatter(x.f,b=>{
 if(!['work','obra'].includes(b.type)||b.collection||extra22(b).length||b.phExample161||['title','creator','volume','isbn','publisher','format','partner240'].some(k=>JSON.stringify((k==='title'?b.title||b.titulo:k==='format'?format124(b.format||b.midia):b[k])??'')!==JSON.stringify(x.m[k]??'')))throw Error('A obra mudou. Confira a ficha.')
 prior.volume=b.volume;prior.collection=b.collection
 if(b.partner240===true){prior.partner240=true;delete b.partner240}
 b.collection=path;b.volume=String(n)
 })
 delete x.m.partner240
 Object.assign(x.m,{collection:path,volume:String(n)})
 if(log){
 log.links.push(prior)
 await verified140(v.adapter,log150(d),JSON.stringify(log))
 }
}
async function adopt173(d,f,m){
 if(m.phExample161||!brWords(m.title)||!m.format)return
 const rows=d.rows(),nums=new Set()
 for(const {m:b} of rows)if(b.type==='work'&&!b.collection&&!b.phExample161&&(brWords(b.title)===brWords(m.title)||base173(b.title)===brWords(m.title)))nums.add(slot173(b)||1)
 let count=0
 for(const n of nums){
 if(+m.total&&n>+m.total)continue
 const x=await choose173(d,rows,m,{volume:n})
 if(x){await link173(d,x,{f,m},n);count++}
 }
 if(count)new Notice(count===1?'1 obra vinculada.':count+' obras vinculadas.')
}
function duplicate150(a,b){
 return match981(a,b)!=='different'
}
function check150(m){
 if(product570(m.format)&&checkProduct570(m))return checkProduct570(m)
 if(m.quickDay677!=null&&(m.quickDay677.length!==10||!validLaunch(m.quickDay677)))return 'Confira a data de conclusão.'
 if(/[\r\n]/.test(m.title+m.collection)||!clean(m.title)||m.title.length>350)return 'Confira o título'
 if(!media.includes(m.format))return 'Confira o formato'
 if(m.isbn&&!isbnBR(m.isbn))return 'ISBN inválido'
 if(m.issn&&!issn330(m.issn))return 'ISSN inválido'
 if(m.isbn&&m.isbnUnavailable)return 'ISBN e Sem ISBN são incompatíveis'
 if(!validLaunch(launch(m.release)))return 'Confira o lançamento'
 if(m.total&&!/^[1-9]\d{0,5}$/.test(m.total))return 'Confira o total'
 if(m.collection&&m.groupTotal&&(!/^[1-9]\d{0,4}$/.test(m.groupTotal)||+m.groupTotal>10000||+m.volume>+m.groupTotal))return 'Confira o total da coleção'
 if(m.collection&&!clean(m.collection))return 'Confira a coleção'
 if(m.url)try{parseEdition132(JSON.stringify({title:'Capa',capa:m.url}))}catch{return 'Confira o link da capa'}
 return ''
}
const covers22=new Map(),pending22=[]
let loading22=0
function pumpCovers22(){
 while(loading22<4&&pending22.length){
  const job=pending22.shift()
  if(!job.users.some(active=>active())){
   covers22.delete(job.link);job.done(null);continue
  }
  loading22++
  job.users=null
  fetchCoverURL(job.link).catch(()=>null).then(blob=>{
   loading22--
   job.done(blob)
   if(!blob||blob.size>1500000)covers22.delete(job.link)
   else{
    job.ready=true
    const saved=[...covers22.values()].filter(x=>x.ready)
    if(saved.length>12){clearTimeout(saved[0].timer);covers22.delete(saved[0].link)}
    job.timer=setTimeout(()=>{if(covers22.get(job.link)===job)covers22.delete(job.link)},30000)
   }
   pumpCovers22()
  })
 }
}
function coverDownload22(link,active){
 const prior=covers22.get(link)
 if(prior){
  if(prior.users){
   prior.users.push(active||(()=>true))
   if(!active){pending22.splice(pending22.indexOf(prior),1);pending22.unshift(prior)}
  }
  return prior.promise
 }
 const job={link,users:[active||(()=>true)]}
 job.promise=new Promise(done=>{job.done=done})
 covers22.set(link,job)
 if(active)pending22.push(job)
 else pending22.unshift(job)
 pumpCovers22()
 return job.promise
}
const previews261=new WeakMap()
async function image150(m,active){
 const explicit=!!m.explicit261
 const links=[m.url,...(explicit?[]:[m.alt,...(m.more261||[])])]
 const key=JSON.stringify([m.format,m.isbn,explicit,links])
 const prior=previews261.get(m)
 if(prior?.key===key)return prior.blob
 const blob=await preferred261(links,m,active,!explicit)
 previews261.set(m,{key,blob})
 return blob
}
const log150=d=>root140(d)+'/phantasmagoria-lote.json'
async function undo150(d){
 if(d.lock150)return
 const v=d.app.vault,a=v.adapter,p=log150(d)
 d.lock150=true
 try{
 const journal=JSON.parse(await file140(a,p)||'null')
 if(!journal?.files?.length&&!journal?.links?.length)return new Notice('Nenhum lote para desfazer.')
 if(!await ask(d.app,'Desfazer lote antigo?',journal.when+' · '+journal.files.length+' arquivos. '+(journal.links?.length?journal.links.length+' vínculo(s) a desfazer. ':'')+'Fichas alteradas e anexos em uso serão preservados.'))return
 let count=0
 const pending=[],protected173=new Set(),restored173=new Map()
 let undone173=0
 for(const link of journal.links||[]){
 const f=v.getAbstractFileByPath(link.path)
 if(!f||!/^Obras\/[^/\\]+\.md$/.test(link.path)){protected173.add(link.group);continue}
 try{
 await d.app.fileManager.processFrontMatter(f,b=>{
 if(!['obra','work'].includes(b.type)||b.collection!==link.group||b.volume!==link.n||link.collection)throw Error('Vínculo alterado.')
 if(link.partner240===true)b.partner240=true
 for(const k of ['collection','volume'])if(link[k]===undefined)delete b[k];else b[k]=link[k]
 })
 restored173.set(link.path,link.group);undone173++
 }catch{protected173.add(link.group)}
 }
 journal.links=[]
 for(const {path,sum} of [...journal.files].reverse()){
 if(!/^(?:(?:Obras|Coleções)\/[^/\\]+\.md|Anexos\/Capas\/[^/\\]+\.jpg)$/.test(path))continue
 const f=v.getAbstractFileByPath(path)
 if(!f)continue
 try{
 const cache=d.app.metadataCache
 const used=Object.entries(cache.resolvedLinks||{}).some(([source,links])=>source!==path&&links[path]&&v.getAbstractFileByPath(source))
 if(protected173.has(path)||used||d.rows().some(x=>restored173.get(x.f.path)!==path&&x.f.path!==path&&[x.m.cover,x.m.collection,x.m.work].some(s=>s===path||s==='[['+path+']]')))continue
 const bytes=/\.(jpg|png)$/i.test(path)?new Uint8Array(await v.readBinary(f)):await v.read(f)
 if(hash141(bytes)!==sum)continue
 await v.trash(f,false);count++
 }catch{pending.unshift({path,sum})}
 }
 await verified140(a,p,pending.length?JSON.stringify({...journal,files:pending}):null)
 d.refresh();new Notice((undone173?undone173+' vínculo(s) desfeito(s) · ':'')+count+' arquivos na lixeira · '+(journal.files.length-count)+' preservados ou ausentes.')
 }catch(e){new Notice(e.message)}finally{d.lock150=false}
}
function partnerHeader240(host,title,on,label,toggle,cls){
 host.empty()
 host.style.cssText='display:flex;align-items:center;gap:6px;padding-inline-end:34px;white-space:normal;text-align:left'
 const line=host.createEl('span')
 line.style.cssText='display:inline-flex;align-items:center;min-width:0;max-width:100%'
 const caption=line.createEl('span',{text:title})
 caption.style.cssText='min-width:0;overflow-wrap:anywhere'
 const b=partnerButton240(line,on,label,toggle,cls)
 b.style.alignSelf='center'
 return b
}
// Obsidian can report a sync-created file before its frontmatter cache is refreshed.
// Reuse the scan or read only missing/changed records. No network dependency.
async function quickRows821(core){
 const sync=core.sync800,v=core.app.vault
 if(!sync?.configured&&!sync?.state?.cache)return core.rows()
 if(sync.applying)throw Error('O acervo está sendo atualizado. Confirme novamente em instantes.')
 const rows=new Map(core.rows().map(r=>[r.f.path,r])),files=()=>files260(v).filter(f=>!f.path.startsWith('Autores/'))
 const current=files(),stamp=stamp260(current),read=[]
 const recent=new Set((sync.state?.undo?.changes||[]).map(c=>c.path))
 const normalize=(m)=>({...m,type:m.type==='obra'?'work':m.type,title:m.title||m.titulo,format:format124(m.format||m.midia)})
 for(const f of current){
  const path=f.path,prior=sync.memory?.get(path),m=rows.get(path)?.m
  const key=[f.stat?.ctime,f.stat?.mtime,f.stat?.size,core.settings.identity500?.[path],core.settings.syncIds800?.[path]].join('|')
  if(prior?.key===key&&prior.row?.m)rows.set(path,{f,m:normalize(prior.row.m)})
  else if(!m||recent.has(path)||sync.memory?.size)read.push(f)
 }
 for(let i=0;i<read.length;i+=12){
  await Promise.all(read.slice(i,i+12).map(async f=>{
   const raw=await v.read(f),header=header230(raw)
   let m
   try{m=header&&parseYaml(header[1])}catch{throw Error('Confira as propriedades de '+f.path+' antes de cadastrar.')}
   if(m&&!m.phExample161&&['work','obra','collection'].includes(m.type))rows.set(f.path,{f,m:normalize(m)})
   else rows.delete(f.path)
  }))
 }
 if(sync.applying||stamp!==stamp260(files()))throw Error('O acervo mudou. Confira a ficha e confirme de novo.')
 return [...rows.values()]
}
async function commit150(d,items,batch,report,partner240=false,group240=false){
 if(d.lock150)throw Error('Outra operação em andamento.')
 d.lock150=true
 const v=d.app.vault,ad=v.adapter,log={when:new Date().toLocaleString('pt-BR'),files:[]}
 let skipped261=0,saved=0,missing=0,ignored=0,linked173=0,noSeasons21=0;log.links=[]
 try{
 const rows=!batch&&items.some(x=>x.quickDay677!=null)?await quickRows821(d):d.rows()
 const works=rows.filter(x=>x.m.type==='work').map(x=>x.m),groups=rows.filter(x=>x.m.type==='collection')
 const owner240=identities240(rows)
 const createdGroups22=new Map(),scope240=partnerScope240(d,rows)
 const key240=m=>JSON.stringify([brWords(m.collection),animeScreen203(m)?'Anime':format124(m.format)])
 async function create(folder,name,content){
 if(!await ad.exists(folder))await v.createFolder(folder)
 const binary=typeof content!=='string',stem=folder+'/'+clean(name),ext=binary?(new Uint8Array(content)[0]===137?'.png':'.jpg'):'.md'
 let path=stem+ext,n=1
 while(await ad.exists(path))path=stem+' ('+(++n)+')'+ext
 const sum=hash141(binary?new Uint8Array(content):content)
 if(binary)await v.createBinary(path,content);else await v.create(path,content)
 log.files.push({path,sum})
 if(batch)await verified140(ad,log150(d),JSON.stringify(log))
 return path
 }
 for(const item230 of items){
 const m={...item230};edition250(m);fillEdition230(m)
 if(check150(m))throw Error(check150(m))
 const n173=slot173(m)
 const joint22=!m.target22&&m.collection&&createdGroups22.get(key240(m))
 const candidates22=joint22?[joint22]:m.collection?targetGroups240(scope240,m.collection,m.format,partner240,m.target22,m):[]
 if(m.target22&&!candidates22.length)throw Error('A coleção mudou. Reabra a ficha.')
 if(candidates22.length>1)throw Error('Há mais de uma coleção desse formato com esse nome. Abra a coleção desejada.')
 report('Salvando '+(saved+ignored+linked173+1)+' de '+items.length+' · '+m.title)
 let group=candidates22[0]
 if(group?group.m.partner240:partner240)m.partner240=true
 else delete m.partner240
 const peers240=works.filter(x=>owner240(x)===!!m.partner240)
 if(product570(m.format)&&checkProduct570(m))throw Error(checkProduct570(m))
 if(peers240.some(x=>blocked173(m,x))){ignored++;continue}
 if(group?.m?.total&&n173>+group.m.total)throw Error('A posição ultrapassa o total da coleção · '+m.collection)
 if(group?.m?.total&&works.filter(x=>x.collection===group.f.path||extra22(x).some(a=>a.path===group.f.path)).length>=+group.m.total)throw Error('Coleção cheia · '+m.collection)
 if(group&&n173&&works.some(x=>x.collection===group.f.path&&slot173(x)===n173||extra22(x).some(a=>a.path===group.f.path&&+a.volume===+n173))){ignored++;continue}
 const found173=m.collection&&n173?await choose173(d,rows,group?.m||{title:m.collection},m,items.filter(i=>i.collection===m.collection)):null
 if(found173===false||!found173&&peers240.some(x=>duplicate150(m,x)&&!(m.separate22&&!x.collection))){ignored++;continue}
 if(m.collection&&!group){
 const meta={title:m.collection,type:'collection',addedAt360:Date.now(),date:date(),format:m.format,...(partner240?{partner240:true}:{})}
 const setPub222=items.filter(i=>!i.target22&&key240(i)===key240(m))
 const totalsPub222=new Set(setPub222.map(i=>countPub222(i.groupTotal)).filter(Boolean))
 const ongoingPub222=setPub222.some(i=>i.publication222==='ongoing')
 const endedPub222=totalsPub222.size||setPub222.some(i=>i.publication222==='ended')
 if(totalsPub222.size>1||ongoingPub222&&endedPub222)throw Error('Confira os dados de publicação de '+m.collection+'.')
 if(ongoingPub222)meta.publication222='ongoing'
 if(endedPub222)meta.publication222='ended'
 if(totalsPub222.size){
  meta.total=[...totalsPub222][0]
  if(setPub222.some(i=>slot173(i)>meta.total))throw Error('Há uma posição acima do total final de '+m.collection+'.')
 }
 const members222=setPub222.map(i=>({m:i}))
 if(setPub222.some(i=>i.format==='Anime'))meta.format='Anime'
 if(brWords(meta.title)==='made in abyss'&&members222.length&&members222.every(x=>book230(x.m))){
  if(!meta.publication222&&!meta.total)meta.publication222='ongoing'
 }
 const code222=group666(meta,members222)
 if(code222&&members222.every(x=>edition666(x.m)===code222))saveLanguage222(meta,'',code222)
 group={m:meta,f:{path:await create('Coleções',m.collection,writeDoc(meta,''))}};groups.push(group);createdGroups22.set(key240(m),group)
 }
 if(found173){await link173(d,found173,group,n173,batch?log:null);linked173++;continue}
 const language22=importLanguage222(m,rows,group)
 let art=m.art,cover=''
 if(!art&&m.url)try{
  const blob=await image150(m)
  if(!await acceptCover261(d.app,m.title,blob))skipped261++
  else{
   art=product570(m.format)||unit(m.format)==='Páginas'?await naturalCover261(blob):await crop(d.app,blob,{auto150:true,format:m.format})
   if(!(art instanceof Blob))throw Error()
  }
 }catch{missing++;art=null}
 const stem=volume150(m.title).volume===String(m.volume)?m.title:[m.title,m.volume].filter(Boolean).join(' - ')
 if(art){
 if(!await ad.exists('Anexos'))await v.createFolder('Anexos')
 cover='[['+await create('Anexos/Capas',stem,await (await auto830(v,art,false,false)).arrayBuffer())+']]'
 }
 const status=product570(m.format)?states[2]:collect(m.format)&&m.acervo==='Wishlist'?states[2]:m.status
 const x={...(unitArt270(m.coverShape267||art&&artShapes270.get(art))?{coverShape267:artShape270(m.coverShape267||art&&artShapes270.get(art))}:{}),...(partner240&&!group?{partner240:true}:{}),...(group?.m?.phExample161?{phExample161:true}:{}),type:'work',title:m.title,addedAt360:Date.now(),creator:m.author,publisher:m.publisher,format:m.format,category:categoryOf(m.format),volume:m.volume,collection:group?.f?.path||'',isbn:m.isbnUnavailable?'':isbnBR(m.isbn),...(issn330(m.issn)?{issn:issn330(m.issn)}:{}),...(m.isbnUnavailable===true?{isbnUnavailable:true}:{}),total:game(m.format)?100:+m.total||null,release:launch(m.release),date:m.quickDay677||date(),cover,status,...(collect(m.format)?{owned:m.acervo==='Tenho',wishlist:m.acervo==='Wishlist'}:{})}
 if(product570(m.format)){delete x.isbn;x.status=states[2];x.date='';x.emptyHistory=true;if(m.productCode)x.productCode=m.productCode;if(m.format==='Figures')delete x.total}
 if(series(m.format)){
 report('Buscando temporadas · '+m.title)
 const data=await episodes174(m)
 apply174(x,data)
 if(!data.seasons){if(items.length>1)noSeasons21++;else new Notice('Sem temporadas confirmadas · '+m.title)}
 }
 screenSave21(x,screenChoice21(m),m.animeAuto21)
 if(m.format==='Jogo'&&steamId202(m.steamAppId))x.steamAppId=steamId202(m.steamAppId)
 if(game(m.format))x.platform=platform21(m.platform)||'Outra'
 if(status===states[1])x.position=x.total
 const body=product570(m.format)?'## Histórico':'## Histórico\n\n'+block(x.date,status,'',{initial:true,time:clock(),n:x.position,total:x.total,u:unit(x.format)})
 saveLanguage222(x,marked222(m)?'':m.language,language22,m.languageAmbiguous222)
 const added9810=item230.isbn&&item230.releaseStatus!=='announced'?newFields9810(x):[]
 if(typeof m.summary==='string'&&m.summary.trim())x.summary=m.summary
 const path9810=await create('Obras',stem,writeDoc(x,body))
 createdFields9810(d,path9810,added9810)
 works.push(group?.m.partner240?{...x,partner240:true}:x);saved++
 queue666(d,x)
 }
 return saved+(saved===1?' ficha criada':' fichas criadas')+(linked173?' · '+linked173+(linked173===1?' obra vinculada':' obras vinculadas'):'')+(ignored?' · '+ignored+' repetida(s) ignorada(s)':'')+(skipped261?' · '+skipped261+' sem capa por escolha':'')+(missing?' · '+missing+' sem capa por falha no download':'')+(noSeasons21?' · '+noSeasons21+' sem dados de temporadas':'')
 }catch(e){throw Error(saved+' ficha(s) salva(s). '+e.message)}finally{d.lock150=false;if(partner240&&(saved||linked173))await partnerCreated240(d);d.refresh()}
}
// EAN-13 de livros, prefixo 9. Leitura local de linhas em ambas as orientações.
function bars150(line){
 const patterns=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112']
 let runs=[],last=0
 for(const dark of line){if(dark!==last){runs.push(0);last=dark}if(runs.length)runs[runs.length-1]++}
 for(let i=0;i+59<=runs.length;i+=2){
 const r=runs.slice(i,i+59),mod=r.reduce((a,b)=>a+b)/95
 if(mod<1||[0,1,2,27,28,29,30,31,56,57,58].some(k=>Math.abs(r[k]/mod-1)>.8))continue
 let code='9'
 for(let j=0;j<12;j++){
 const at=3+4*j+(j>=6?5:0),widths=r.slice(at,at+4),size=widths.reduce((a,b)=>a+b)/7
 if('LGGLGL'[j]==='G')widths.reverse()
 const digit=patterns.indexOf(widths.map(w=>Math.round(w/size)).join(''))
 if(digit<0)break
 code+=digit
 }
 if(code.length===13&&isbnBR(code))return code
 }
}
async function scan150(file){
 const img=new Image(),url=URL.createObjectURL(file)
 try{
 img.src=url;await img.decode()
 if(window.BarcodeDetector)try{
 const found=await new window.BarcodeDetector({formats:['ean_13']}).detect(img)
 for(const r of found)if(isbnBR(r.rawValue))return isbnBR(r.rawValue)
 }catch{}
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 const scale=Math.min(1,1900/Math.max(img.naturalWidth,img.naturalHeight))
 for(const turn of [false,true]){
 c.width=scale*(turn?img.naturalHeight:img.naturalWidth);c.height=scale*(turn?img.naturalWidth:img.naturalHeight)
 if(turn){ctx.translate(c.width,0);ctx.rotate(Math.PI/2)}
 ctx.drawImage(img,0,0,img.naturalWidth*scale,img.naturalHeight*scale)
 for(let y=0;y<c.height;y+=Math.max(1,Math.floor(c.height/64))){
 const l=ctx.getImageData(0,y,c.width,1).data.filter((v,i)=>i%4===1)
 const min=Math.min(...l),range=Math.max(...l)-min
 if(range<40)continue
 for(const pct of [.5,.35,.65]){
 const bits=l.map(v=>v<min+range*pct)
 const code=bars150(bits)||bars150(bits.reverse())
 if(code)return code
 }
 }
 }
 throw Error('Centralize o código na horizontal, sem inclinação, ou digite o ISBN.')
 }finally{URL.revokeObjectURL(url)}
}
function intake150(core,batch=false,other,pick155=null,query155='',rapid=false,seriesMode=false,size1517='',creator173='',partner240=false){
 let groupName=seriesMode?query155:'',groupSize=seriesMode?size1517:''
 if(seriesMode&&batch)query155=''
 const d=new Modal(core.app),c=d.contentEl
 let scope240=partnerScope240(core),rows=scope240.rows
 const destinations240=m=>targetGroups240(scope240,m.collection,m.format,partner240,m.target22,m)
 d.modalEl.addClass('ph-form-modal');c.addClass('ph-form')
 c.createEl('style',{text:'.ph-form .ph-hint151:empty,.ph-form .ph-results151:empty{display:none!important}'})
 const area=c.createDiv({cls:'ph-fields'}),foot=c.createDiv({cls:'ph-foot'})
 foot.style.flexWrap='wrap'
 let seq=0,closed=false,busy=false,urls=[],text=query155,filter='',list=[]
 d.onClose=()=>{closed=true;seq++;revoke()}
 function revoke(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 let changed240
 function reset(title,individual240=false){
 changed240=undefined
 seq++;revoke();area.empty();foot.empty();area.scrollTop=0;d.titleEl.style.cssText='';d.titleEl.setText(title)
 if(!pick155&&!individual240){
  partnerHeader240(d.titleEl,title,partner240,batch?'Lote da minha namorada':'Da minha namorada',value=>{partner240=value;changed240?.()},'partner-intake240')
 }

 }
 function row(host,cols='minmax(0,1fr) auto'){
 const line=host.createDiv({cls:'ph-line'});line.style.cssText='grid-template-columns:'+cols+'!important;align-items:center;gap:6px'
 return line
 }
 function small(host,msg,color='var(--dim)'){return el(host,'small',msg,'display:block;color:'+color+';font-size:12px;line-height:1.5;overflow-wrap:anywhere')}
 function icon(host,name,label,fn){
 const b=button(host,'',fn);setIcon(b,name);quiet657(b,label);b.style.cssText='width:32px!important;padding:0!important';return b
 }
 function select(host,label,opts,val){
 const x=host.createEl('select');quietField657(x,label)
 for(const v of opts)x.createEl('option',{text:v||'Automático',value:v})
 x.value=val;master(x,'select');return x
 }
 function preview(host,m,size=46){
 const img=panelImage(host);img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
 const shape=artShape270(m.coverShape267||m.art&&artShapes270.get(m.art))
 img.style.cssText='display:block;width:'+size+'px;height:'+Math.round(size*(unitArt270(shape)?1:1.4))+'px;object-fit:cover;border-radius:'+artRadius270(shape)+';background:#ffffff06'
 if(product570(m.format)){img.style.background='transparent';img.style.setProperty('object-fit','contain','important');img.style.boxShadow='none'}
 vivid155(img);if(m.art){const u=URL.createObjectURL(m.art);urls.push(u);img.src=u}
 else if(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//i.test(m.url||'')&&!/\.(local|internal|localhost)\//i.test(m.url)){
 const token=seq
 const preview261=async()=>{
 img.removeAttribute('src')
 try{
 const blob=await image150(m,()=>!closed&&token===seq&&img.isConnected)
 if(!closed&&token===seq&&img.isConnected){
  const u=URL.createObjectURL(blob);urls.push(u);img.src=u
  const hint=selectedArt261.get(blob)?.warning
  if(hint&&size===72)small(host,hint,'#e1b870')
 }
 }catch{img.alt='Sem capa'}
 }
 if(size===72)queueMicrotask(preview261)
 else {img.onerror=()=>{img.onerror=null;preview261()};img.src=m.url}
 }
 return img
 }
 function duplicateCheck240(){
  const vault=core.rows(),owner=identities240(vault)
  const same=vault.filter(x=>x.m.type==='work')
  return m=>{
   const matches=destinations240(m)
   const on=matches.length===1?!!matches[0].m.partner240:partner240
   let possible=false
   for(const r of same){
    if(owner(r.m)!==on)continue
    const match=blocked173(m,r.m)
    if(match==='same')return 'Esta obra já está na Estante.'
    if(match==='review')possible=true
   }
   return possible?'Possível duplicata. Confira autoria, edição e volume no cadastro completo.':''
  }
 }
 let authorIdx178
 function resolveGroup(m){
 if(m.author&&core.app.vault.getMarkdownFiles){
 const idx=authorIdx178??=authors177(files177(core))
 m.author=authorsOf(m.author).map(n=>case178(idx.find(n)?.m.title,'author')||n).join('; ')
 }
 if(creator173&&!m.author)m.author=creator173
 if(!m.collection&&m.suggest){
  const found=targetGroups240(scope240,m.suggest,m.format,partner240)
  if(found.length===1)m.collection=found[0].m.title
 }
 if(m.total)m.total=String(m.total)
 if(m.isbn)m.isbn=String(m.isbn)
 if(m.volume)m.volume=String(m.volume)
 return m
 }
 function redirect260(raw){
  if(!isPackage260(raw,rapid))return false
  if(!closed){d.close();open260(core,raw)}
  return true
 }
 function start(){
 reset(seriesMode?'Importação Inteligente · Coleção':batch?'Importar em Lote':pick155?'Buscar Edição':rapid?'Registro Rápido':'Importação Inteligente')
 if(batch){
 if(seriesMode){
 const top=row(area,'minmax(0,2fr) minmax(90px,1fr)')
 const name=formField(top,'Nome da Coleção',groupName),size=formField(top,'Total Final',groupSize)
 size.inputMode='numeric';size.placeholder='Opcional'
 name.oninput=()=>groupName=name.value.trim()
 size.oninput=()=>groupSize=size.value.trim()
 }
 const note=small(area,seriesMode?'Digite os volumes que você tem (1–3, 5), liste ISBNs ou cole o JSON da coleção.':'Títulos fora do catálogo serão buscados online. Revise antes de salvar.')
 note.style.cssText+=';font-size:11.5px;line-height:1.3;margin-bottom:-5px'
 }else if(!seriesMode){
 const tip=d.titleEl.createEl('span',{text:'Busque por título, autor, diretor, artista ou ISBN.'})
 tip.style.cssText='font-size:12px;line-height:1.3;font-weight:400;color:var(--text-muted);letter-spacing:normal;white-space:normal'
 d.titleEl.style.cssText='display:flex;align-items:baseline;flex-wrap:wrap;white-space:normal;padding-right:34px;text-align:left;row-gap:3px'
 d.titleEl.style.columnGap='12px'
 }
 const line=row(area,batch?'1fr':'minmax(0,1fr) minmax(90px,25%) auto auto')
 let online
 function showOnline(show){
 if(!online)return
 online.style.setProperty('display',show?'inline-flex':'none','important')
 if(phone29()){
 line.addClass('query29')
 line.style.setProperty('grid-template-columns','minmax(0,1fr) repeat('+(show?3:2)+',36px)','important')
 return
 }
 line.style.setProperty('grid-template-columns','minmax(0,1fr) minmax(90px,25%) auto auto'+(show?' auto':''),'important')
 }
 const input=line.createEl(batch?'textarea':'input')
 input.value=text;input.placeholder=seriesMode?(batch?'1-3, 5 ou um ISBN por linha':'Título da Coleção ou ISBN'):batch?'Um título ou ISBN por linha\nTítulo — Autor':'Título, Criador ou ISBN'
 input.oninput=()=>{text=input.value;seq++;showOnline(false);out.empty();msg.setText('')}
 if(batch){
 input.rows=5
 const bar=row(area,'auto 1fr')
 const file=bar.createEl('input');file.type='file';file.accept='.csv,.tsv,.txt,.json,.xlsx';file.style.display='none'
 button(bar,'Escolher Arquivo',()=>file.click())
 small(bar,'TXT · CSV · TSV · XLSX · JSON')
 file.onchange=async()=>{
  try{
   if(!file.files[0])return
   const result=await sheet150(file.files[0],redirect260)
   if(result&&!closed)run(result)
  }catch(e){msg.setText(e.message)}finally{file.value=''}
 }
 const help=area.createEl('details');help.createEl('summary',{text:'Como Preparar a Lista'})
 small(help,'Até 100 obras por lote. Na primeira aba, use Título ou ISBN. Campos opcionais: Autor, Editora, Formato, Coleção, Volume, Páginas, Lançamento, Capa (HTTPS), Sinopse, Acervo, Publicação (Em publicação) e Total final. Em JSON, use uma lista de objetos com os mesmos campos. Use ponto e vírgula entre autores.')
 if(seriesMode)button(foot,'Voltar',()=>{d.close();intake150(core,false,other,null,groupName,false,true,groupSize,creator173,partner240)})
 else button(foot,'Voltar',()=>{d.close();intake150(core,false,other,null,'',false,false,'',creator173,partner240)})
 button(foot,seriesMode?'Revisar Coleção':'Revisar Lote',()=>{try{
 if(redirect260(input.value))return
 const nums=input.value.trim().replace(/[–—]/g,'-')
 if(seriesMode&&/^\d{1,5}(?:\s*[-,]\s*\d{1,5})*$/.test(nums)&&!isbnShape130(nums)){
 if(!groupName)throw Error('Informe o nome da coleção.')
 run(parseVolumes(nums).map(n=>({titulo:groupName+' Vol. '+n,volume:n})))
 }else run(table150(input.value))
 }catch(e){msg.setText(e.message)}},true)
 }else{
 const fmt=select(line,'Formato',['',...media],filter);fmt.onchange=()=>{filter=fmt.value;input.oninput()}
 const camera=line.createEl('input');camera.type='file';camera.accept='image/*';camera.setAttribute('capture','environment');camera.style.display='none'
 icon(line,'camera','Ler ISBN por Foto',()=>camera.click())
 camera.onchange=async()=>{try{if(camera.files[0]){input.value=await scan150(camera.files[0]);input.oninput();await find()}}catch(e){msg.setText(e.message)}finally{camera.value=''}}
 icon(line,'search','Pesquisar',()=>find())
 online=icon(line,'globe','Buscar Online',()=>find(true))
 showOnline(false)
 input.enterKeyHint='search';input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();find()}}
 if(seriesMode){
 const current=()=>isbnShape130(text.trim())?'':volume150(text.trim()).collection||text.trim()
 button(foot,'Cadastro Manual',()=>manualSeries(current(),groupSize))
 button(foot,'Importar em Lote',()=>{d.close();intake150(core,true,other,null,current(),false,true,groupSize,creator173,partner240)})
 }else if(pick155)button(foot,'Voltar',()=>d.close())
 else{
 button(foot,'Cadastro Manual',()=>{d.close();manual1517(core,'obra',null,other,creator173,partner240)})
 button(foot,'Importar em Lote',()=>{d.close();intake150(core,true,other,null,'',false,false,'',creator173,partner240)},true)
 }
 }
 const msg=small(area,''),out=area.createDiv()
 msg.setAttribute('role','status')
 msg.addClass('ph-hint151');out.addClass('ph-results151')
 async function find(more=false){
 if(redirect260(input.value))return
 showOnline(false)
 const token=++seq,alive=()=>!closed&&token===seq
 out.empty()
 const seed=seed150(line150(input.value));seed.format=filter
 if(product570(filter))return edit(draft150({...seed,title:input.value.trim(),isbn:'',format:filter}))
 if(!seed.title&&!seed.isbn||seed.isbn&&!isbnBR(seed.isbn))return msg.setText('Confira o título ou o ISBN.')
 if(seriesMode)return seriesSearch(seed,more,alive,msg,out,showOnline)
 msg.setText('Buscando obras…')
 const report22={},cards22=new Map(),grid=out.createDiv()
 grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:8px;margin-bottom:10px'
 const hits=await search150(seed,more,alive,false,true,partial=>render1711(partial,true),report22,true)
 if(!alive())return
 render1711(hits,false)
 function render1711(hits,pending){
 if(!alive())return
 msg.setText(pending?'Buscando em mais catálogos…':hits.length?'Selecione a obra para revisar os dados.':emptySearch22(report22,'Nenhuma obra encontrada. Tente outro título, criador ou ISBN.'))
 for(const [hit,card] of cards22)if(!hits.includes(hit)){card.remove();cards22.delete(hit)}
 for(const [index,hit] of hits.entries()){
 const m=resolveGroup(draft150(seed,hit))
 const card=cards22.get(hit)||grid.createEl('div');card.tabIndex=0;card.setAttribute('role','button')
 cards22.set(hit,card)
 if(grid.children[index]!==card)grid.insertBefore(card,grid.children[index]||null)
 card.style.cssText='border:1px solid var(--line);border-radius:7px;padding:10px;text-align:center;cursor:pointer;overflow-wrap:anywhere'
 card.addClass('result1004')
 const key22=JSON.stringify([m.url,m.alt])
 if(card.dataset.cover22!==key22){
  card.empty();card.dataset.cover22=key22
  preview(card,m,86).style.margin='0 auto 8px'
  card.createDiv()
 }
 const details22=card.lastElementChild
 details22.empty()
 el(details22,'strong',m.title,'font-size:14px;color:var(--result-title,var(--ink))')
 if(hit.original)small(details22,hit.original)
 small(details22,m.author,'var(--mint)');small(details22,[m.format==='Outro'?screenLabel21({...m,format:hit.format||type150(hit)||(hit.isbn?'Livro':'Outro')}):screenLabel21(m),m.publisher,m.release].filter(Boolean).join(' · '))
 if(m.isbn)small(details22,m.isbn,'#b492e6')
 card.onclick=()=>{seq++;edit(resolveGroup(draft150(seed,hit)))};card.onkeydown=e=>{if(e.key==='Enter')card.click()}
 }
 if(pending)return
 showOnline(!more)
 }
 if(!hits.length&&!seriesMode)button(out,'Preencher Dados',()=>edit(resolveGroup(draft150(seed))))
 }
 function run(data){
 if(!data.length||data.length>100)throw Error('Use de 1 a 100 obras por lote.')
 const all=data.map(seed150),items=[],token=++seq,alive=()=>!closed&&token===seq
 if(seriesMode){
 const name=groupName||all.find(x=>x.collection)?.collection
 if(!name||!clean(name))throw Error('Informe o nome da coleção.')
 for(const x of all){
 if(x.collection&&brWords(x.collection)!==brWords(name))throw Error('Use uma coleção por vez.')
 x.collection=name;x.groupTotal=groupSize||x.groupTotal
 }
 }
 if(all.every(x=>!x.title&&!x.isbn))throw Error('Inclua uma coluna Título ou ISBN.')
 let i=0,done=0
 out.empty();button(out,'Parar Pesquisa',()=>{seq++;out.empty();msg.setText('Pesquisa interrompida. Nenhuma obra salva.')})
 async function worker(){
 while(i<all.length&&alive()){
 const n=i++,seed=all[n]
 msg.setText('Pesquisando · '+done+' de '+all.length)
 const hits=seed.url&&seed.title&&seed.format?[]:await search150(seed,false,alive,false,false,null,{},true)
 const sure=hits.filter(x=>x.exact),chosen=sure[0]||{},m=resolveGroup(draft150(seed,chosen))
 const selected=sure.length===1||!hits.length&&!!seed.title&&!!type150(seed)
 items[n]={m,seed,hits,selected,reason:selected?'':sure.length>1?'Escolha a edição':'Revisar dados'};done++
 }
 }
 Promise.all([worker(),worker()]).then(()=>{if(alive()){list=items;review()}}).catch(e=>{if(alive())msg.setText(e.message)})
 }
 }
 function manualSeries(name,size){
 d.close()
 const entry=new Entry(core,'collection')
 entry.seed1516={...(partner240?{partner240:true}:{}),title:name,total:size,...(filter?{format:filter}:{})};entry.other1517=other;entry.open()
 }
 async function seriesSearch(seed,more,alive,msg,out,showOnline){
 msg.setText('Buscando coleções…')
 const kod=/^gleipnir( (da )?kodansha( usa)?)?$/.test(brWords(volume150(seed.title).collection||seed.title))||gleipnir634.some(([id])=>id===isbnBR(seed.isbn))
 const premium=!more&&publicEdition250(seed)?.group
 const report22={},hits=kod||premium?[]:await search150(seed,more,alive,false,false,null,report22)
 if(!kod&&!premium&&alive()&&!hits.some(h=>h.publication222)){
 const name=seed.isbn?volume220(hits[0]?.title).collection:volume220(seed.title).collection||seed.title
 if(name&&(!seed.format||seed.format==='Mangá')&&(seed.isbn||!hits.some(h=>h.source==='MangaDex')))try{
 const extra=await catalog('manga',name)
 for(const x of extra)if(x.meta?.publication222&&brWords(x.meta.title)===brWords(name))hits.push(import178({...x.meta,url:x.url,format:'Mangá'}))
 }catch{}
 }
 if(!alive())return
 const found=premium?[premium]:kod?[{...kod634(1),name:'Gleipnir',count:14,kod:true,hits:[]}]:groups634(seed,hits)
 function results240(){
 if(!alive())return
 out.empty()
 msg.setText(found.length?'':emptySearch22(report22,'Nenhuma coleção identificada. Confira o título ou o ISBN.'))
 for(const g of found){
 const line=row(out,'70px minmax(0,1fr)')
 line.style.cssText+=';padding:12px 0;border-top:1px solid var(--background-modifier-border);gap:14px'
 if(g.url)preview(line,g,70);else line.createDiv()
 const info=line.createDiv()
 el(info,'strong',g.name,'font-size:16px;color:#ef80ad')
 small(info,[g.author,g.publisher,g.kod?'Impresso em Inglês':g.format].filter(Boolean).join(' · '),'var(--mint)')
 const match=()=>targetGroups240(partnerScope240(core),g.name,g.format,partner240)
 const existing=match()[0]
 const fields=row(info,'minmax(80px,1fr) auto')
 fields.style.marginTop='8px'
 const manual222=brWords(groupName)===brWords(g.name)?countPub222(groupSize):0
 const final222=existing?countPub222(existing.m.total)||g.kod&&g.count||0:g.kod?g.count:manual222||g.count||0
 const statePub222=existing&&!g.kod?existing.m.publication222:final222?'ended':g.publication222
 const prior222=existing?inventory(existing.m,members22(core.rows(),existing.f.path)).end:0
 const total=formField(fields,'Importar Até',String(final222||Math.max(g.max||0,prior222)||''))
 total.inputMode='numeric'
 const importAll=button(fields,existing?'Completar Wishlist':'Importar Coleção',async()=>{
 if(busy||!alive())return
 const size=countPub222(total.value)
 if(!size)return new Notice('Informe até qual volume importar.')
 if(g.kod&&size>gleipnir634.length)return new Notice('Confira a edição de Gleipnir.')
 if(final222&&size>final222)return new Notice('O último volume da coleção é o '+final222+'.')
 if(match().length>1||match()[0]?.f.path!==existing?.f.path)return new Notice('Confira as coleções com esse nome.')
 const linked=()=>existing?members22(core.rows(),existing.f.path):[]
 const vs=linked(),plan=inventory({total:Math.max(size,prior222)},vs)
 if(plan.conflict)return new Notice('Confira a numeração da coleção existente.')
 const missing222=plan.blank.filter(n=>n<=size)
 if(!missing222.length)return new Notice('Todos os volumes até o '+size+' já têm ficha.')
 const prior=vs.find(x=>x.m.owned&&x.m.format===g.format)?.m||vs.find(x=>x.m.format===g.format)?.m
 if(g.kod&&vs.some(x=>x.m.publisher&&!/kodansha/i.test(x.m.publisher)||isbnBR(x.m.isbn)&&isbnBR(x.m.isbn)!==gleipnir634[+x.m.volume-1]?.[0]))return new Notice('Já existe uma coleção Gleipnir de outra edição. Confira a editora.')
 const stamp=()=>JSON.stringify([match().map(x=>[x.f.path,x.m.total,x.m.publication222,x.m.through222]),linked().map(x=>[x.f.path,x.m.volume,x.m.isbn])])
 const before=stamp()
 busy=true;d.titleEl.inert=area.inert=foot.inert=true
 try{
 if(!await ask(core.app,'Importar '+g.name+'?', 'Adicionar à Wishlist os volumes '+ranges(missing222)+(g.publisher?' · '+g.publisher:'')+'? Obras avulsas reconhecidas serão vinculadas com o acervo atual. Sem edição confirmada, será criada uma ficha básica.'))return
 if(!alive())return
 const items=missing222.map(n=>({title:g.name+' Vol. '+n,volume:String(n),collection:g.name,target22:existing?.f.path,groupTotal:final222?String(final222):'',...(statePub222?{publication222:statePub222}:{}),format:prior?.format||g.format,author:prior?.creator||g.author,publisher:prior?.publisher||g.publisher,acervo:'Wishlist',status:states[2],isbn:'',url:'',total:'',...(g.kod?kod634(n):{})}))
 await enrich634(items,alive,()=>msg.setText('Buscando edições…'),g.hits)
 if(!alive())return
 if(stamp()!==before)throw Error('A coleção mudou. Faça a busca novamente.')
 const result=await commit150(core,items,true,t=>msg.setText(t),partner240,true)
 new Notice(result,7000);d.close()
 }catch(e){msg.setText(e.message)}finally{busy=false;d.titleEl.inert=area.inert=foot.inert=false}
 },true)
 for(const control of [total,importAll]){
 control.style.setProperty('box-sizing','border-box','important')
 control.style.setProperty('height','34px','important')
 control.style.setProperty('margin-block','0','important')
 }
 importAll.style.setProperty('align-self','end','important')
 total.parentElement.style.setProperty('padding-bottom','0','important')
 small(info,statePub222==='ended'?'Encerrada'+(final222?' · '+final222+(final222===1?' volume':' volumes'):''):statePub222==='ongoing'?'Em publicação':final222?'Total informado · '+final222:'Sem total final definido')
 }
 showOnline(!more&&!kod)
 }
 changed240=results240
 results240()
 }
 function review(){
 reset(seriesMode?'Revisar Coleção':'Revisar Lote')
 const head=row(area),count=small(head,'','var(--mint)')
 const all=select(head,'Acervo do Lote',['Acervo do Lote','Tenho','Wishlist'],'Acervo do Lote')
 if(!list.some(x=>collect(x.m.format)))all.style.setProperty('display','none','important')
 all.onchange=()=>{if(all.selectedIndex){for(const x of list)if(collect(x.m.format))x.m.acervo=all.value;review()}}
 const box=area.createDiv();box.style.cssText='display:grid;gap:6px'
 for(const x of list){
 const m=x.m,line=row(box,'24px 42px minmax(0,1fr) auto')
 line.style.cssText+=';border:1px solid var(--line);padding:7px;border-radius:6px'
 const check=check343(line);quietField657(check,'Incluir '+m.title)
 check.onchange=()=>{x.selected=check.checked;sync()};x.check=check
 preview(line,m,36)
 const detail=line.createDiv();detail.style.cursor='pointer';detail.onclick=()=>edit({...m},x)
 el(detail,'strong',m.title||m.isbn||'Sem Título','font-size:14px;overflow-wrap:anywhere')
 if(m.collection)small(detail,[m.collection,m.volume?(!volumes22(m,[])?'Ordem ':'Vol. ')+m.volume:'',m.groupTotal?'de '+m.groupTotal:''].filter(Boolean).join(' · '),'var(--mint)')
 small(detail,[screenLabel21(m),m.publisher,collect(m.format)&&m.acervo].filter(Boolean).join(' · '))
 x.note=small(detail,'','#e1b870');icon(line,'pencil','Revisar Obra',detail.onclick)
 }
 button(foot,'Voltar',start)
 const toggle=button(foot,'Selecionar Todas',()=>{const value=list.some(x=>!x.selected&&!x.check.disabled);for(const x of list)x.selected=value;sync()})
 const save=button(foot,'Importar Seleção',async()=>{
 const chosen=list.filter(x=>x.selected).map(x=>x.m)
 if(!chosen.length||busy)return
 if(!await ask(core.app,'Importar '+chosen.length+(chosen.length===1?' Obra?':' Obras?'),'Confira a seleção antes de salvar as fichas no vault.'))return
 await commit(chosen,false)
 },true)
 function sync(){
 const seen=[],duplicate240=duplicateCheck240()
 let n=0
 for(const x of list){
 const reason=check150(x.m)||(seriesMode&&(!x.m.collection||!x.m.volume)?'Informe a coleção e a posição da obra':'')||duplicate240(x.m)||(seen.some(b=>blocked173(x.m,b))?'Confira possível repetição no lote.':'')
 if(reason)x.selected=false
 x.check.disabled=!!reason;x.check.checked=x.selected;x.note.setText(reason||x.reason)
 if(x.selected){seen.push(x.m);n++}
 }
 toggle.setText(list.some(x=>!x.selected&&!x.check.disabled)?'Selecionar Todas':'Desmarcar Todas');count.setText(n+' de '+list.length+' selecionadas');save.disabled=!n
 }
 changed240=()=>{for(const x of list)if(x.check.disabled&&!x.reason)x.selected=true;sync()}
 sync()
 }
 async function commit(items,again){
 if(busy)return
 busy=true;d.titleEl.inert=area.inert=foot.inert=true
 const label=small(foot,'')
 try{
 const result=await commit150(core,items,batch||seriesMode,t=>label.setText(t),partner240,seriesMode)
 new Notice(result,7000)
 if(again&&!closed){text='';partner240=false;scope240=partnerScope240(core);rows=scope240.rows;start()}else d.close()
 }catch(e){new Notice(e.message,8000)}finally{d.titleEl.inert=area.inert=foot.inert=false;label.remove();busy=false}
 }
 function edit(m,x){
 if(pick155){d.close();Promise.resolve(pick155(m)).catch(e=>new Notice(e.message));return}
 reset('Revisar Obra',!!x)
 if(x?.hits.length){
 const options=['Escolher Edição',...x.hits.map((h,i)=>(i+1)+' · '+[h.title,h.publisher,h.isbn,h.release,h.format].filter(Boolean).join(' · '))]
 const choose=select(area,'Escolher Edição',options,options[0])
 choose.onchange=()=>{if(choose.selectedIndex)edit({...resolveGroup(draft150(x.seed,x.hits[choose.selectedIndex-1])),acervo:m.acervo},x)}
 }
 const top=row(area,'80px minmax(0,1fr)'),art=top.createDiv(),fields=top.createDiv()
 fields.style.cssText='display:grid;gap:8px'
 function field(host,key,label,opts){
 const f=formField(host,label,m[key]||'',opts)
 if(opts)master(f,'select')
 f.oninput=f.onchange=()=>{m[key]=f.value.trim()}
 return f
 }
 const title21=field(fields,'title','Título');const author174=field(fields,'author',labels32(m.format)[0])
 function draw(){
 art.empty();preview(art,m,72)
 if(m.url||m.art)button(art,'Ajustar',async()=>{try{await crop(core.app,m.url?await image150(m):m.art,{preview150:true,format:m.format,shape267:m.coverShape267},blob=>{m.art=blob;m.coverShape267=artShapes270.get(blob);draw()})}catch(e){new Notice(e.message)}})
 }
 draw()
 const a=row(area,'1fr 1fr'),fmt=field(a,'format','Formato',[...media]),publisher32=field(a,'publisher',labels32(m.format)[1])
 const linePlatform21=row(area,'1fr')
 const platformInput21=field(linePlatform21,'platform','Plataforma',[...platforms15,...(m.platform==='PC'?['PC']:[])])
 platformInput21.value=platform21(m.platform)||'Outra'
 const auto21=!!m.animeAuto21
 const picker21=screenPicker21(row(area,'1fr'),m,()=>({...m,release:launch(m.release),animeAuto21:auto21}))
 master(picker21,'select')
 const b=row(area,'1fr 1fr');const isbn222=field(b,'isbn','ISBN');m.release=String(m.release||'').split('-').reverse().join('/');field(b,'release',categoryOf(m.format)==='Cinema'?'Lançamento no Brasil':'Lançamento').placeholder='DD/MM/AAAA'
 const identifiers=row(area,'minmax(0,1fr) auto');identifiers.addClass('ph-identifierRow343');const serial=field(identifiers,'issn','ISSN');serial.placeholder='0000-0000'
 const productInput570=field(b,'productCode','Código de Produto');b.insertBefore(productInput570.parentElement,b.firstElementChild)
 const noISBN=identifiers.createEl('label',{cls:'ph-inlineCheck343 ph-isbnCheck343'})
 const flag=check343(noISBN);flag.checked=m.isbnUnavailable===true
 noISBN.createEl('span',{text:'Sem ISBN'})
 const paintIdentifiers=()=>{isbn222.disabled=flag.checked;identifiers.style.display=unit(fmt.value)==='Páginas'?'':'none'}
 flag.onchange=()=>{m.isbnUnavailable=flag.checked;if(flag.checked){isbn222.value=m.isbn=''}paintIdentifiers();update()}
 fmt.addEventListener('change',paintIdentifiers);paintIdentifiers()
 const r=row(area,'1fr 1fr'),total=field(r,'total','Total'),order215=field(r,'volume','Volume')
 const g=row(area,'1fr 1fr'),collection=field(g,'collection','Coleção'),ac=field(g,'acervo','Acervo',['Tenho','Wishlist'])
 const size215=seriesMode||m.groupTotal?field(row(area,'1fr'),'groupTotal','Total Final'):null
 if(size215)size215.inputMode='numeric'
 const datalist=area.createEl('datalist');datalist.id='ph-series-'+Date.now();collection.setAttribute('list',datalist.id);collection.placeholder='Avulso'
 const choices240=()=>{
  datalist.empty()
  const groups=scope240.source.filter(x=>x.m.type==='collection'&&scope240.full.has(x.f.path)===partner240).map(x=>x.m.title)
  for(const name of new Set([m.suggest,...groups].filter(Boolean)))datalist.createEl('option',{value:name})
 }
 choices240()
 if(m.suggest&&!m.collection)button(area,'Criar Coleção · '+m.suggest,()=>{collection.value=m.collection=m.suggest;update()})
 const z=row(area,'1fr 1fr'),state=field(z,'status','Situação',stateOrder125),link=field(z,'url','Capa · URL')
 link.oninput=()=>{m.url=link.value.trim();m.art=null;m.alt='';m.more261=[];m.explicit261=true};link.onchange=draw
 const read222=()=>{
  const found=destinations240(m)
  return {...m,type:'work',collection:m.target22||(found.length===1?found[0].f.path:'')}
 }
 const language222field=languageEditor222(row(area,'1fr'),m,read222,()=>partner240?scope240.source:rows)
 master(language222field,'select')
 for(const field of [title21,author174,publisher32,isbn222,fmt,collection,language222field])for(const event of ['input','change'])field.addEventListener(event,language222field.refresh222)
 const hint=small(area,'','var(--mint)')
 const heart240=d.titleEl.querySelector('.partner-intake240')
 const inherited240=()=>{
  if(!heart240)return
  const found=destinations240(m)
  heart240.disabled=!!m.target22&&found.length===1
  partnerPaint240(heart240,heart240.disabled?!!found[0].m.partner240:partner240)
 }
 changed240=()=>{choices240();update()}
 collection.addEventListener('input',inherited240)
 function update(){
 inherited240()
 language222field.refresh222()
 screenSave21(m,picker21.value,auto21)
 order215.parentElement.firstElementChild.setText(!volumes22(m,[])?'Ordem':'Volume')
 if(size215){size215.placeholder='Opcional';if(m.groupTotal)delete m.publication222}
 applyLabels32(m.format,author174,publisher32)
 const u=unit(m.format);total.parentElement.firstElementChild.setText(series(m.format)?'Episódios · T1':u?'Total · '+u:'Total')
 const physical=product570(m.format)
 for(const [f,hide] of [[productInput570,!physical],[isbn222,physical],[publisher32,physical],[total,m.format==='Figures'],[state,physical]])f.parentElement.style.setProperty('display',hide?'none':'','important')
 if(physical){m.status=state.value=states[2];delete m.quickDay677}

 total.disabled=!u||game(m.format)
 ac.parentElement.hidden=!collect(m.format)
 ac.parentElement.style.setProperty('display',collect(m.format)?'grid':'none','important')
 g.style.setProperty('grid-template-columns',collect(m.format)?'1fr 1fr':'1fr','important')
 state.disabled=collect(m.format)&&m.acervo==='Wishlist';if(state.disabled)m.status=state.value=states[2]
 linePlatform21.style.setProperty('display',m.format==='Jogo'?'grid':'none','important')
 if(m.format==='Jogo')m.platform=platformInput21.value
 else delete m.platform
 picker21.refresh21()
 hint.setText(authorSection203(m)+' · '+m.format+(m.collection&&!destinations240(m).length?' · Nova coleção ao salvar':''))
 }
 const original174=m.title
 for(const n of [fmt,ac,collection,picker21,publisher32,title21])n.addEventListener('change',update)
 update()
 button(foot,'Voltar',()=>x?review():start())
 async function save(again){
 language222field.save222(m)
 if(product570(m.format)){delete m.isbn;delete m.issn;delete m.isbnUnavailable;delete m.language;delete m.quickDay677;if(m.format==='Figures')delete m.total}
 else delete m.productCode
 if(gameKey202(m.title)!==gameKey202(original174))delete m.steamAppId
 if(m.title!==original174){if(!picker21.value&&words1710(m.title)!==words1710(original174))screenSave21(m,'',false);delete m.tv174;delete m.mal174;delete m.original;delete m.count174;delete m.studio174}
 m.release=launch(m.release)
 const reason=check150(m)
 if(reason)return new Notice(reason)
 if(x){Object.assign(x,{m,selected:true,reason:''});review();return}
 const duplicate981=duplicateCheck240()(m)
 if(duplicate981)return new Notice(duplicate981)
 await commit([m],again)
 }
 let previousUnit22=unit(m.format)
 fmt.addEventListener('change',()=>{
  const next=unit(m.format)
  if(total.disabled||next!==previousUnit22)m.total=total.value=''
  previousUnit22=next
 })
 if(!x)button(foot,'Salvar e Adicionar Outra',()=>save(true))
 button(foot,x?'Aplicar':'Salvar',()=>save(false),true)
 }
 let quickDay677=date()
 function rapid156(){
  reset('Registro Rápido')
  const line=row(area),input=line.createEl('input')
  input.type='text';input.placeholder='Título ou JSON do ChatGPT'
  quietField657(input,'Título ou JSON do ChatGPT')
  input.value=text;input.enterKeyHint='search'
  const go=button(line,'Buscar',()=>runQuick(),true)
  go.style.setProperty('height','34px','important')
  const msg=small(area,'');msg.addClass('ph-hint151');msg.setAttribute('role','status')
  foot.style.display='none'
  quickTools260(core,area,input,msg,()=>partner240,raw=>{if(!closed){d.close();open260(core,raw)}})
  input.onpaste=e=>{
   const raw=e.clipboardData?.getData('text/plain')
   if(raw&&isPackage260(raw,true)){e.preventDefault();redirect260(raw)}
  }
  const manual=()=>{
   d.close()
   const entry=new Entry(core,'quick')
   if(partner240)entry.seed1516={partner240:true}
   entry.prefill156=text.trim()
   entry.quickDay677=quickDay677
   entry.open()
  }
  input.oninput=()=>{
   text=input.value;seq++;go.disabled=false;msg.setText('');foot.empty();foot.style.display='none'
   go.setText(isPackage260(text,true)?'Revisar':'Buscar')
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();runQuick()}}
  requestAnimationFrame(()=>{if(input.isConnected)input.focus({preventScroll:true})})
  async function runQuick(){
   if(go.disabled)return
   text=input.value.trim()
   if(redirect260(text))return
   if(!clean(text)||text.length>350)return msg.setText('Confira o título.')
   const token=++seq,alive=()=>!closed&&seq===token
   go.disabled=true;foot.empty();foot.style.display='none';msg.setText('Buscando a obra…')
   const seed={title:text}
   let hits=[]
   const report22={}
   try{hits=await search150(seed,false,alive,true,false,null,report22,true)}catch(e){searchFailure22(report22,e)}
   if(!alive())return
   go.disabled=false;foot.style.removeProperty('display')
   if(!hits.length){
    msg.setText(emptySearch22(report22,'Não encontrei uma correspondência. Tente outro título ou complete os dados manualmente.'))
    button(foot,'Cadastro Manual',manual);return
   }
   reset('Confirmar Registro')
   const card=row(area,'auto minmax(0,1fr)')
   card.style.columnGap='16px'
   const art=card.createDiv(),info=card.createDiv()
   info.style.cssText='min-width:0;display:grid;gap:4px;overflow-wrap:anywhere'
   const options=hits.map((h,i)=>[i+1+' · '+h.title,h.format||'Livro',h.publisher||h.author,h.release,h.isbn].filter(Boolean).join(' · '))
   let picker
   if(hits.length>1){
    picker=select(area,'Escolher Edição',options,options[0])
    picker.style.cssText+=';width:100%;min-width:0;max-width:100%'
    picker.onchange=()=>render(picker.selectedIndex)
   }
   const when=document.createElement('div')
   when.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:2px 10px;min-width:0'
   small(when,'Concluído · Tenho','var(--mint)')
   const dateBox=when.createDiv({cls:'quick-date678'})
   dateBox.style.cssText='position:relative;display:inline-flex;align-items:center;gap:5px;color:var(--mint);font-size:12px;line-height:1.5;min-height:24px;white-space:nowrap;cursor:pointer;--icon-size:13px'
   const calendar=dateBox.createEl('span')
   calendar.style.cssText='display:flex;align-items:center'
   setIcon(calendar,'calendar-days')
   const value678=dateBox.createEl('span')
   const day=dateBox.createEl('input')
   day.type='date';day.required=true;day.value=quickDay677
   quietField657(day,'Data de Conclusão')
   day.style.cssText='position:absolute;inset:0;opacity:0;height:100%!important;cursor:pointer;padding:0!important;border:0'
   day.oninput=day.onchange=()=>{quickDay677=day.value;value678.setText(quickDay677?quickDay677.split('-').reverse().join('/'):'Escolher Data')}
   day.oninput()
   day.onclick=()=>{try{day.showPicker?.()}catch{}}
   when.createEl('style',{text:'.quick-date678:is(:hover,:focus-within){text-decoration:underline;text-underline-offset:3px}.quick-date678 svg{width:13px!important;height:13px!important}'})
   const alert=small(area,'');alert.addClass('ph-hint151')
   let current
   button(foot,'Voltar',rapid156)
   button(foot,'Cadastro Manual',manual)
   const save=button(foot,'Confirmar',()=>{if(save.disabled||busy)return
    const item={...current,quickDay677:day.value}
    const reason=check150(item)
    if(reason){alert.setText(reason);day.focus();return}
    return commit([item],false)},true)
   function render(i){
    seq++;revoke();art.empty();info.empty()
    const hit=hits[i],m=resolveGroup(draft150(seed,hit))
    m.status=states[1];m.acervo='Tenho'
    if(shelf(m.format)!=='Biblioteca'&&!hit.volume){m.volume='';m.collection=hit.collection||''}
    if(!validLaunch(m.release))m.release=String(m.release).match(/^\d{4}/)?.[0]||''
    if(m.isbn&&!isbnBR(m.isbn))m.isbn=''
    if(!/^[1-9]\d{0,5}$/.test(m.total))m.total=''
    if(!m.url&&m.alt)m.url=m.alt
    if(m.url&&check150(m)==='Confira o link da capa'){m.url='';m.alt=''}
    current=m
    if(m.url)preview(art,m,82)
    else small(art,'Sem capa')
    el(info,'strong',m.title,'font-size:16px;color:var(--ink);line-height:1.25')
    if(m.author)small(info,m.author,'var(--mint)')
    small(info,[screenLabel21(m),m.publisher,m.release?.split('-').reverse().join('/'),m.total&&unit(m.format)?m.total+' '+unit(m.format).toLowerCase():''].filter(Boolean).join(' · '))
    if(m.isbn)small(info,'ISBN '+m.isbn)
    if(m.collection)small(info,[m.collection,m.volume&&(!volumes22(m,[])?'Ordem ':'Vol. ')+m.volume].filter(Boolean).join(' · '))

    info.appendChild(when)
    changed240=()=>render(i)
    const repeated=duplicateCheck240()(m)
    const reason=check150(m)
    save.disabled=!!(reason||repeated)
    alert.setText(repeated||reason||(!hit.exact?'Título aproximado. Confira a obra antes de confirmar.':''))
   }
   render(0)
  }
 }
 if(rapid)rapid156();else start();d.open()
}

function paste132(app,info){
 const box=new Modal(app),root=box.contentEl
 utility618(box);box.titleEl.setText('Colar Edição')
 const text=root.createEl('textarea')
 text.placeholder='Cole aqui o JSON da edição';
 text.style.cssText='width:100%;min-height:9em;resize:vertical;font-size:14px'
 const status=root.createEl('small')
 status.style.cssText='display:block;margin:8px 0;color:var(--text-muted);overflow-wrap:anywhere'
 let serial=0
 box.onClose=()=>serial++
 function check(){
 serial++;go.disabled=false
 try{const {meta,links}=parseEdition132(text.value)
 status.setText([meta.title,meta.publisher,meta.isbn,links.length?'Capa em '+new URL(links[0]).hostname:'Sem link de capa'].filter(Boolean).join(' · '))}
 catch{status.setText('Cole os dados e confira antes de aplicar.')}
 }
 const go=button(root,'Conferir Edição',async()=>{
 const id=++serial
 try{
 const row=parseEdition132(text.value)
 if(!row.meta.title){box.close();metadata121(app,{...info,query132:row.meta.isbn},true);return}
 go.disabled=true;status.setText('Preparando prévia…')
 let blob
 if(row.links.length)try{blob=await preferred261(row.links,{format:info.format},()=>id===serial)}catch{}
 if(id!==serial)return
 if(row.links.length&&!blob)new Notice('Capa indisponível. Confira os dados da edição.')
 check()
 assist(app,info,{meta:row.meta,preview:true},blob,f=>{info.setCover?.(f);box.close()})
 }catch(e){go.disabled=false;status.setText(e instanceof SyntaxError?'JSON inválido. Copie o bloco inteiro.':e.message)}
 },true)
 text.oninput=check;check();box.open()
}

/*Copyright (c) 2014-2025 Chen, Yi-Cyuan

MIT License

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
function personId202(m){
 if(/^Q\d+$/.test(m?.personId202))return m.personId202
 return String(m?.source||'').match(/^https:\/\/(?:www\.)?wikidata\.org\/wiki\/(Q\d+)\/?$/)?.[1]||''
}
function cleanCard202(raw){
 const head=raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
 if(!head)return raw
 let m
 try{m=parseYaml(head[1])}catch{return raw}
 const person=['ph-author','ph-studio'].includes(m?.type)&&m.creatorKey
 if(!person&&!['work','collection','obra'].includes(m?.type))return raw
 const id=person&&personId202(m),nl=raw.includes('\r\n')?'\r\n':'\n'
 const changed=head[0].replace(/^(source|credit|coverSource200|summarySource200):[^\r\n]*(?:\r?\n|$)/gm,(line,k)=>{
  if(k==='source'||k==='credit'){
   if(!person||m[k]&&!/^https?:\/\/\S+$/i.test(m[k]))return line
   if(k==='source'&&id&&!m.personId202)return 'personId202: '+id+nl
  }
  if(!Object.hasOwn(m,k)||m[k]!=null&&typeof m[k]!=='string'||/[|>]\s*$/.test(line)||/\s+#/.test(line))return line
  return ''
 })
 if(changed===head[0])return raw
 try{
  const next=parseYaml(changed.replace(/^\uFEFF?---\r?\n/,'').replace(/\r?\n---(?:\r?\n|$)/,''))
  for(const k of Object.keys(m))if(!['credit','source','coverSource200','summarySource200'].includes(k)&&JSON.stringify(next[k])!==JSON.stringify(m[k]))return raw
 }catch{return raw}
 return changed+raw.slice(head[0].length)
}
async function cleanVault202(v){
 // A migração de notas só se aplica ao acervo revisado. Os demais recebem apenas a interface.
 if(!v.adapter||!v.getMarkdownFiles||!v.getAbstractFileByPath('Sistema/Auditoria 2.0.md'))return
 const stamp=v.configDir+'/phantasmagoria-2.0.2.json',ad=v.adapter
 if(await ad.exists(stamp))return
 const files=v.getMarkdownFiles().filter(f=>/^(?:Autores|Obras|Coleções|Sistema\/Estúdios)\/[^/]+\.md$/.test(f.path))
 if(!files.length)return
 const changes=[]
 for(const f of files){
  const raw=await v.read(f),next=cleanCard202(raw)
  if(next!==raw)changes.push({f,raw,next})
 }
 if(changes.length){
  const backup=v.configDir+'/phantasmagoria-notas-2.0.2-'+Date.now()+'.json'
  await verified140(ad,backup,JSON.stringify(changes.map(({f,raw})=>({path:f.path,before:raw}))))
  let conflict=false
  for(const {f,raw,next} of changes)await v.process(f,s=>{
   if(s===raw)return next
   conflict=true
   return s
  })
  if(conflict)return
 }
 await verified140(ad,stamp,JSON.stringify({version:'2.0.2',count:changes.length}))
}
async function audit202(v){
 const dir='Sistema/Auditoria/',old='Fontes da biblioteca',title='Edições da biblioteca'
 const path=n=>dir+n+'.md'
 // Os índices de parágrafo valem apenas para os arquivos originais identificados abaixo.
 const load=async(filePath,hash)=>{
  const file=v.getAbstractFileByPath(filePath)
  if(!file)return null
  const raw=await v.read(file),text=raw.replace(/\r\n/g,'\n')
  return {file,raw,text,original:hash141(text)===hash}
 }
 const save=async(doc,text)=>{
  if(!doc?.original||doc.text===text)return
  const modified=doc.raw.includes('\r\n')?text.replace(/\n/g,'\r\n'):text
  await v.process(doc.file,s=>s===doc.raw?modified:s)
 }
 const strip=s=>s.replace(/\[([^\]\n]+)\]\(https?:\/\/[^)\s]+\)/g,'$1')
 const filter=(text,fn)=>text.split('\n').map((line,i)=>fn(line,i+1)).join('\n').replace(/\n{3,}/g,'\n\n').trimEnd()+'\n'
 const cols=(line,n)=>{
  const cells=line.slice(1,-1).split(' | ').slice(0,n).map(x=>x.trim())
  if(n===3)cells[2]=cells[2].split(', ').filter(x=>!['fonte','crédito','fonte da capa'].includes(x)).join(', ')||'—'
  return '| '+cells.join(' | ')+' |'
 }
 const summary=await load('Sistema/Auditoria 2.0.md','82578009f6c6b32e9663d8c8c76e0313a4a8021ae78848dd02075adef3d6a812')
 const works=await load(path('Revisão das obras'),'c97ccc4ccfa33e17ea8cf19cacda614a6691d8f0b18bf26a7622fbf37238caec')
 const bookHash='e4bd86b5577081e65f02ef2f0bb0a3c3a68e8c89c43cd413671623123f4b81fd'
 const book=await load(path(old),bookHash)
 const blocked=[summary,works].some(d=>d&&!d.original&&d.text.includes(old))
 const destination=path(title)
 // Em caso de conflito o nome anterior permanece válido para os links já existentes.
 if(book?.original){
  const cleaned=filter(book.text,(line,n)=>{
   if(n===1)return '# '+title
   if(n===5)return 'As datas de leitura são independentes das datas de edição. A paginação pode variar entre tiragens.'
   if(n===7)return strip(line).split('. ')[0]+'.'
   if(n===9)return ''
   if(n===12)return '| --- | --- |'
   return line.startsWith('|')?cols(line,2):line
  })
  await save(book,cleaned)
 }
 const isClean=async p=>(await load(p,'05b58d82a2fc696503b799b073ace3f239da4ab73516fae8a58353aabe8d3761'))?.original
 // Retomar também se a atualização anterior foi interrompida antes ou logo após a renomeação.
 if(book&&!blocked&&v.rename&&await isClean(path(old))&&!v.getAbstractFileByPath(destination)){
  await v.rename(book.file,destination)
 }
 const moved=!v.getAbstractFileByPath(path(old))&&await isClean(destination)
 const link=s=>s.replace('fontes da biblioteca','edições da biblioteca').replace(old,moved?title:old)
 if(works?.original)await save(works,filter(works.text,(s,n)=>s.startsWith('|')?cols(s,3):n===5?s.replace(/ Links externos.*/,''):link(s)))
 if(summary?.original)await save(summary,filter(strip(summary.text),(s,n)=>{
  if(n===8)return '> Na ficha, abra a temporada para marcar os episódios. Use **Registrar Progresso** para incluir um comentário.'
  if(n===14||n===15||n===19||n===20)return link(s.split(' | ')[0])+' | '+({
   14:'Alterações por ficha e autoria atual',15:'Obras associadas e estúdios de produção',
   19:'Livros, mangás e ISBNs disponíveis',20:'Variantes, ilustrações, recortes e ajustes de contraste'
  })[n]+' |'
  if(n===57)return s.split(' | ')[0]+' | Cada temporada mostra o progresso por episódio | Confira os episódios na ficha |'
  if(n===58)return s.split(' | ')[0]+' | O Oráculo considera a disponibilidade e a ordem dos volumes | Confira a sugestão na coleção |'
  return s.replace('A fila e o diagnóstico consultam','A Estante e o diagnóstico consultam')
    .replace(/ Todos os perfis ativos têm fonte[^.]*\./,'')
    .replace(/A fonte confirma a autoria, mas não encontrei/,'Não encontrei')
    .replace(/ [^.]*sem fonte de origem[^.]*\./,'')
    .replace(', vínculos da obra original e rótulos de imagem',' e vínculos da obra original').replace('datas fornecidas pelas fontes','datas de exibição')
    .replace(' na fila',' no painel').replace('busca, fila, cancelamento','busca, cancelamento')
 }))
 const profiles=await load(path('Revisão dos perfis'),'d48fa15b31be663d4a8e5c0d9d09e230353a20936e27c6f0383dbc4dcd4ea1b8')
 if(profiles?.original)await save(profiles,filter(profiles.text,(s,n)=>s.startsWith('|')?cols(s,3):n===5?s.replace(/ A coluna de referência.*? disponível\./,''):s))
 const series=await load(path('Revisão das coleções'),'b748cf4729b4fe98b6382e85839bf0e6cc0919eb7b85f7a7bbf53552a4143daa')
 if(series?.original)await save(series,strip(series.text).replace(/ Ver capa\./g,'').replace(/Pré-cadastro na .*? com ISBN/g,'Pré-cadastro com ISBN'))
 const images=await load(path('Autoria e imagens'),'49a34108d8209d38ef4f05ff5ee04a938dfda9e5cc2487c1000c529d3a307407')
 if(images?.original)await save(images,filter(strip(images.text),(s,n)=>{
  if(n===14)return s.replace(/ constam de perfis.*/,' foram registradas. |')
  if(n===15)return s.replace(/ \| A .*?(\d{2}\/\d{2}\/\d{4}).*? A biografia/,' | Data registrada em $1. A biografia')
  if(n===27)return s.replace(/ O [^.]* informou que /,' ')
  if(n===28)return s.replace(/^- A .*? informa que /,'- ').replace(/ Os créditos de .*? confirmam a colaboração de (.*?) com a (.*?), sem detalhar.*$/,' $1 colaborou com a $2.')
  if(n===41)return s.replace(/ A ficha do arquivo.*? autora\./,'')
  if(n===54)return s.replace(/ apresentados pela .*?\. A ficha/,'. A ficha')
  if(n===63)return 'A conferência visual ajuda a detectar capas trocadas e problemas de recorte. A identificação de pessoas e tiragens ainda pode exigir revisão.'
  if(n>=68&&n<=71)return s.split(' — ')[0]+' — '+['Autorretrato','Ícone','Imagem de perfil','Retrato'][n-68]
  if(n===73)return 'As fichas abaixo conservaram a imagem local.'
  if(n===77)return ''
  return s.replace(', fonte e biografia',' e biografia').replace(/ Cada uma das .*?campo .*/,'').replace('As fontes locais','Os arquivos locais')
 }))
 const media=await load(path('Relatório por mídia'),'cdd57167d70727df68802833edd26498371655b609c980390025052852169aa3')
 if(media?.original)await save(media,filter(strip(media.text),(s,n)=>{
  if(n>=55&&n<=60)return cols(s,2)
  if(n===9)return s.replace(/foram cotejados.*? externas/,'foram conferidos').replace(/ nos catálogos da .*$/,'.')
  if(n===11)return s.replace('O projeto da editora informa','Foram registradas').replace(/ segue a [^.]*\.$/,' foi conferida.')
  if(n===18)return s.replace(/, conforme .*/,'.')
  if(n===25)return s.replace(/ Os (\d+) novos perfis de autoria têm fonte biográfica\./,' Foram criados $1 perfis de autoria.')
  if(n===27)return s.replace(/^- Nos créditos do .*?, /,'- ')
  if(n===44)return s.replace(/ segundo o .*? indique /,', com uma data alternativa em ')
  if(n===62)return s.replace(/ A revisão usou .*?\. (\*[^*]+\* manteve)/,' $1').replace(/mudança na programação da [^ ]+/,'mudança na programação')
  if(n===64)return s.replace(/, também indicada .*? A estreia brasileira.*? O .*? confirma a francesa de /,'. A estreia brasileira segue incerta. A data francesa é ')
  if(n===79)return s.replace(/a data acompanha a loja.*?\. Em /,'o lançamento corresponde à edição para PC. Em ').replace(/, a .*? identifica a /,', a ficha identifica a ')
  return s
 }))
}

async function alignLogos203(v){
 if(!v.getMarkdownFiles||!v.readBinary||!v.adapter)return
 // Reconhece somente pares conferidos de moldura e logotipo presentes no mesmo vault.
 const pairs=new Map([["f9fad61885e43799f165dc9d60a39cc532de5e7fe1d5ee564a24b42adfa94be0",["3938a414e1b09c951d6d1452e5f305980deb12703940260f54d833a8b9a68188","33cc001b6d2f20800fb58cab5bdac9781eec1bf24593881fd27a77455a691eb0","svg","dark"]],["2e669e83186ef0409f5a76fa945ad2444c9f78801de1bf0b3e791ba142142923",["dfe20df8687452239595ea93a82443489567c2bb4f0bdbaa04ff5df0a0316bcf","bdf9acc6bb0afb24d9e9f59aabb13b1345fd1a7cbf18836228b0be2c36ca1543","svg","light"]],["f6b7b9b0e3373583eb89caed745da3aea1a6a4a198c9e3451b8284747748b637",["e1ffe7a54551824baaa45e3bbef29b604ee4239321904c19e81eb76b09eb5612","814b277d1ad8317fee3373d31c896cfbabae5e9bed52bd44f586c0dfa43ac350","jpg","dark"]]])
 const pending=[]
 for(const file of v.getMarkdownFiles()){
  if(!file.path.startsWith('Autores/'))continue
  const pair=pairs.get(hash141(file.path))
  if(!pair)continue
  const [framed,original,ext,tone]=pair
  const raw=await v.read(file)
  let m
  try{m=splitDoc(raw).m}catch{continue}
  if(m.type!=='ph-author'||!m.organization||m.photoLabel!=='Logotipo'||m.logo200!=null||m.portraitFocus200)continue
  const path='Anexos/Retratos/'+file.basename
  if(typeof m.portrait!=='string'||!m.portrait.startsWith(path+'-')||!/-\d+\.jpg$/.test(m.portrait))continue
  const old=v.getAbstractFileByPath(m.portrait),logo=v.getAbstractFileByPath(path+'.'+ext)
  if(!old||!logo)continue
  const digest=async f=>hash141(new Uint8Array(await v.readBinary(f)))
  if(await digest(old)!==framed||await digest(logo)!==original)continue
  const next=raw.replace(/^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/,(_,start,yaml,end)=>{
   const nl=start.endsWith('\r\n')?'\r\n':'\n'
   const edit=yaml.replace(/^portrait:[ \t]*([^\r\n]+)$/m,(line,val)=>{
    const v=val.trim()
    if(![m.portrait,'"'+m.portrait+'"',"'"+m.portrait+"'"].includes(v))return line
    return 'portrait: '+logo.path+nl+'logo200: '+tone
   })
   return start+edit+end
  })
  if(raw!==next)pending.push({file,raw,next})
 }
 if(!pending.length)return
 const backup=v.configDir+'/phantasmagoria-notas-2.0.3-'+Date.now()+'.json'
 await verified140(v.adapter,backup,JSON.stringify(pending.map(({file,raw})=>({path:file.path,before:raw}))))
 for(const {file,raw,next} of pending)await v.process(file,s=>s===raw?next:s)
}
// Mudanças de propriedades limitadas ao cabeçalho, sem reescrever histórico ou comentários.
function cardData210(raw,path,rules,stock){
 const header=raw.match(/^(\uFEFF?---\r?\n)([\s\S]*?\r?\n)(---(?:\r?\n|$))/)
 if(!header)return raw
 let m
 try{m=parseYaml(header[2])}catch{return raw}
 if(!m||m.phExample161||!['work','ph-author'].includes(m.type))return raw
 const fields=new Set(),rule=rules.cards[hash141(path)]
 if(m.type==='work'&&typeof m.watchlist==='boolean')fields.add('watchlist')
 if(rule&&hash141(String(m.title))===rule[0]){
  for(const [key,id] of Object.entries(rule[1])){
   if(!Object.hasOwn(m,key)||hash141(String(m[key]))!==id)continue
   if(key==='cover'&&!stock(m.cover.slice(2,-2)))continue
   if(key==='release'&&m.editionPending200!==true)continue
   fields.add(key)
  }
 }
 if(!fields.size)return raw
 const expected={...m}
 const edited=header[2].replace(/^([A-Za-z0-9]+):([^\r\n]*)(\r?\n)/gm,(line,key,val,nl)=>{
  if(!fields.has(key)||/\s+#|^\s*[|>]/.test(val))return line
  if(key==='cover'||key==='release'){expected[key]='';return key+": ''"+nl}
  delete expected[key]
  return ''
 })
 try{if(JSON.stringify(parseYaml(edited))!==JSON.stringify(expected))return raw}catch{return raw}
 return header[1]+edited+raw.slice(header[1].length+header[2].length)
}
function auditData210(raw,ops){
 const lines=raw.split(/\r?\n/)
 for(const [n,search,replacement] of ops){
  if(search===undefined)lines[n-1]=null
  else if(!search)lines[n-1]=replacement
  else if(search===' Na **Estante**')lines[n-1]=lines[n-1].split(search)[0]
  else lines[n-1]=lines[n-1].replace(search,replacement)
 }
 return lines.filter(s=>s!==null).join(raw.includes('\r\n')?'\r\n':'\n')
}
async function migrateData210(core){
 const v=core.app.vault,ad=v.adapter
 if(!ad?.exists||!v.getFiles||!v.configDir)return
 const marker=v.configDir+'/phantasmagoria-2.1.0.json'
 if(await ad.exists(marker))return
 const rules={"cards":{"c7e20c5d5173a46c77271558eef3fc245b9d5e58851aa34c3032e562cc9fd13f":["64324792b8beb7661135d8fee1ef9cc077454b0e19835df0ec392657bddb06b7",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"80c07b3ae9778cc33faba5f7f07b42a8f5ae4d35b345aade75a6eb5a706e0d6f","coverLabel200":"bdd380015a28a99b6aaebdb358a8a8dc74ec3141872f77b5b7189da17eae07c3","release":"197313eb4a6bbaeab5bcfa1d971afb2aa0628216ef15cdb8b142fcf0dc993197"}],"7d8fe0c7f9011bed757c25ec294939b7547d852ae3e50a17634e3e4cccc667f9":["60cc17194f39abec59b138f8785a3b3bed7dfd85ae7be37098242dd7720d9ec2",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"a2b0623dd69868a8ee33f2bcfdd38f4ed3fee482b9f5f172a7bd7bed07bb64a2","coverLabel200":"b7a5a05493aa35fe4d2e75f79d06f0df625ecb57330670b8f2b36240b5077ee2","cover":"2d22c0c8270fa76f3aa60587b31a4fa246052565ed1538c2ce7d9e83739f69e7"}],"a66d31f4482893f70510074b6f03f181d1acd4379b48b821b109c91c2ae84c39":["600363ca9b91dd9034c55fc726eb871ad73f81255941e8cf06847e5434adc600",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"6d579caf0ec402531bfa5c1b7db3702cd9ba9d4158c766625d7524754c47bb22","coverLabel200":"b7a5a05493aa35fe4d2e75f79d06f0df625ecb57330670b8f2b36240b5077ee2","cover":"1c357e73dbaddca2388315625956dacc311c2fc9e150e342f862a10e9bd7174d"}],"a317792b2092be9080ad8db8381872a420be136cb3cc1ea56a1717d58162f5a2":["e50487c638b18c2ae645e82ac75cd76502ab59d63ac71671cde6979414d7b6c0",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"621b2f22d8cceec54b2e9790d084199c322b27d4dc006ca53ddfd9038f6149bf","coverLabel200":"b7a5a05493aa35fe4d2e75f79d06f0df625ecb57330670b8f2b36240b5077ee2","cover":"58d3c43b4a24ad7f48679bed82066b4f5408d4f8887cc781e7c50d86ffc53572"}],"9e7dd4592f6f5a00ff34542f7465df3d8b9647e36a8339c41ec3e8afff0cc34b":["b66496ce28150b19be7b1b2dc8832cb0b5dd0b1ea488e3a75c4e3e108acb3195",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"f50f0c87e3d040fb6ccc066b2b491f9d7ab1b19544161c46e92010055e262845","coverLabel200":"b7a5a05493aa35fe4d2e75f79d06f0df625ecb57330670b8f2b36240b5077ee2","cover":"548a5d532b374f816df3490cf0cf6f6167592fb6d74dd738678904d584a87d3a"}],"a30df2612a97977899501346df23ab7a5e35b6c6fb65189e84045245a0a41598":["6faf6846e022caa55345ecded4d3a3e8caf1623be06074372ced289a1fcbcc23",{"editionPending200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","editionNote200":"f50f0c87e3d040fb6ccc066b2b491f9d7ab1b19544161c46e92010055e262845","coverLabel200":"b7a5a05493aa35fe4d2e75f79d06f0df625ecb57330670b8f2b36240b5077ee2","cover":"d8827e774e435a41d8a080d62a2eac49ab5caa0ee81daed3f171ef1adbefd10a"}],"9accb4ebe8ac55508495a4aa084cbd08b0086f6337f92c2ce19f70e5946dd7eb":["74e127a0b07318c6c63ce06c5d963d9f9deab279ae4e740db97eb7928cf4bb30",{"portraitUnknown200":"b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b","photoLabel":"e8723c3e15acd97220c94804314e3f1a413fc45027183e922516bb316291ab5a"}]},"assets":{"c5da01e9ccc432bc9924e1f8bea167dda84d932004afe85af7d81247a32d6368":"a447b5b48397892cdcb681bd177614a4e6d9b32668fc85fed211bd010dc87971","87e947785efb5c0e9f689cba46750f69dcf923cf4d82e3c8f0dd48444c28f5a7":"f494f637b88f5334acef94a2828717d989aea5de7058996f105fac26385bd1d5","e0c50aad707a9653fd8de33af9c4f9315cc5fb5dc4917b92816fd56d36e552d8":"c00a704f7b9f229e70c7dc1881be56f5d2136b3a8b11f1027d9eb7843228f65d","e128619d74519cac85d00e4b0def8fb157dd269adaa2c80d7f225469acd39d25":"b2ec39bd413eb0e930401b809a59e0f8060b7cc23e9c40145240377453a8694b","73087bbcc8c85ae85c8dea73212865cc8a0a1210e2db44edb1817c1160335a63":"391338c2ab15d62cb13ad030bfa4a3a6b0bacdc37b2c775850af36a8a996705d"},"audit":{"a0ddda8a241e15d5ea1ca8900fb923542e383f400b6f6f0a2459e1b1ed70b5ca":[[5," e capa local.","."],[8," Na **Estante**",""],[43],[44],[45],[46],[47],[48],[49],[50],[51,"**Também mantive incertezas documentadas.**","**Alcance da revisão.**"],[68,"inclusão e remoção de Quero assistir, ",""],[68,", filtragem de alertas e abertura das pendências"," e filtragem de alertas"]],"7bb8723879d2d84e3bc03f0724a762ec1a2eb8c5b2ea6bac68daf9caa805adc9":[[61]],"d48984e9e62892f63af3fbacf632104380986cc450fd38f57fa75e82f0828378":[[40],[41],[44],[45]],"05b58d82a2fc696503b799b073ace3f239da4ab73516fae8a58353aabe8d3761":[[119,"| Pendente |","| — |"],[120,"| Pendente |","| — |"],[121,"| Pendente |","| — |"],[127,"| Pendente |","| — |"],[128,"| Pendente |","| — |"]],"1912b53cb8608ffc62249216505d21033987ce5f4aee5e7833255cef6e0ca3eb":[[9,"","- Os ISBNs das edições individuais e do box passaram na validação do dígito verificador."],[17]],"5cd5d8a0f66a5c9190a708ec44be39fa32355d5049f7c92576665efbd9b9f56d":[[22],[23],[24],[25],[26],[27],[28],[29],[30]],"bbcd9766e66752e0711d1fc84b97c119eeea97c677261a1b37eca9c9db70d66b":[[126,", identificação da capa, nota de edição, edição pendente",""],[127,", identificação da capa, nota de edição, edição pendente",""],[128,", identificação da capa, nota de edição, edição pendente",""],[129,", identificação da capa, nota de edição, edição pendente",""],[136,", identificação da capa, nota de edição, edição pendente",""],[137,", identificação da capa, nota de edição, edição pendente",""],[127,", capa |"," |"],[128,", capa |"," |"],[129,", capa |"," |"],[136,", capa |"," |"],[137,", capa |"," |"],[126,", lançamento, ISBN,",", ISBN,"]]},"tips":["00dcaef27a41ffdfb3b7d3688c4ca5584dd64c058bc9858c81474c79105c87c4","4d83751153797764653eee629ef6d518d27629d8d7567d0c7009674e4d3634cb"]}
 const dir=v.configDir+'/arquivo-2.1',files=v.getFiles(),changes=[],stock=new Set(),images=[]
 const normalize=s=>s.normalize('NFC').toLowerCase()
 const digest=async f=>hash141(new Uint8Array(await v.readBinary(f)))
 const note='Sistema/Quero assistir.md'
 for(const f of files){
  if(!f.path.startsWith('Anexos/Capas/'))continue
  const id=rules.assets[hash141(f.path)]
  if(id&&await digest(f)===id){
   stock.add(f.path)
   images.push({f,path:f.path,id,stem:normalize(f.path.split('/').pop().replace(/\.[^.]+$/,''))})
  }
 }
 const texts=files.filter(f=>/\.(?:md|canvas|base|json|txt|html|css|csv)$/i.test(f.path)&&!f.path.startsWith('.'))
 const readBatch=async(list,job)=>{
  for(let i=0;i<list.length;i+=8)await Promise.all(list.slice(i,i+8).map(job))
 }
 await readBatch(texts.filter(f=>/^(?:Obras|Autores)\/[^/]+\.md$/.test(f.path)||f.path.startsWith('Sistema/Auditoria')||f.path===note),async file=>{
  const path=file.path,before=await v.read(file)
  let next=before
  if(path.startsWith('Sistema/')){
   const hash=hash141(before.replace(/\r\n/g,'\n'))
   if(path===note&&rules.tips.includes(hash))next=null
   else if(rules.audit[hash])next=auditData210(before,rules.audit[hash])
  }else{
   if(!/^(?:watchlist|editionPending200|editionNote200|coverLabel200|portraitUnknown200|photoLabel):/m.test(before))return
   next=cardData210(before,path,rules,p=>stock.has(p)||!v.getAbstractFileByPath(p))
  }
  if(before!==next)changes.push({file,path,before,next})
 })
 const folder=async path=>{if(!await ad.exists(path))await ad.mkdir(path)}
 if(changes.length||images.length)await folder(dir)
 if(changes.length){
  const backup=dir+'/notas-'+Date.now()+'.json'
  if(await ad.exists(backup))throw Error('Já há uma cópia das notas neste instante.')
  await verified140(ad,backup,JSON.stringify(changes.map(({path,before})=>({path,before}))))
 }
 let concurrent=false
 for(const {file,path,before,next} of changes){
  if(file.path!==path){concurrent=true;continue}
  if(next===null){
   if(await v.read(file)===before&&file.path===path)await v.trash(file,false)
   else concurrent=true
  }else await v.process(file,current=>{
   if(current!==before||file.path!==path){concurrent=true;return current}
   return next
  })
 }
 if(concurrent)return
 let moved=0
 if(images.length){
  // Relê os arquivos após a gravação. O índice pode ainda apontar para uma capa retirada.
  const linked=new Set(),live=v.getFiles().filter(f=>/\.(?:md|canvas|base|json|txt|html|css|csv)$/i.test(f.path)&&!f.path.startsWith('.'))
  await readBatch(live,async file=>{
   const s=await v.read(file)
   let decoded=s
   try{decoded=decodeURIComponent(s.replace(/%(?![\da-f]{2})/ig,'%25'))}catch{}
   const text=normalize(decoded)
   for(const img of images)if(text.includes(img.stem))linked.add(img.path)
  })
  for(const {path,f,id} of images){
   if(linked.has(path)||f.path!==path||!await ad.exists(path))continue
   const target=dir+'/Capas/'+path.split('/').pop()
   if(await ad.exists(target))continue
   await folder(dir+'/Capas')
   if(await digest(f)!==id||f.path!==path)continue
   await ad.rename(path,target)
   if(hash141(new Uint8Array(await ad.readBinary(target)))!==id)throw Error('Confira a cópia da capa arquivada.')
   moved++
  }
 }
 await verified140(ad,marker,JSON.stringify({version:'2.1.0',notes:changes.length,images:moved}))
}
// Migração de metadados local. Nunca envia notas ou caminhos pela rede.
const blanks230=value=>value==null||typeof value==='string'&&!value.trim()
const validCard230=p=>typeof p==='string'&&/^(?:Coleções|Obras)\/[^/\\]+\.md$/u.test(p)
const header230=raw=>/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/.exec(raw)
function cardPatch230(m,rows,path,body=''){
 const patch={}
 const group=m.type==='collection'
 if(game(m.format)||m.phExample161||!group&&!['work','obra'].includes(m.type))return patch
 const hit=catalog230(m,rows,path)
 const members=group?members22(rows,path):[]
 const edition=hit.isbn
 if(edition){
  if(blanks230(m.isbn)&&!sameOwner240(rows,m).some(x=>x.f.path!==path&&x.m.type==='work'&&isbnBR(x.m.isbn)===edition))patch.isbn=edition
  if((blanks230(m.total)||m.total===0)&&Number.isSafeInteger(hit.total)&&hit.total>=Math.max(1,+m.position||0))patch.total=hit.total
  if(blanks230(m.release)&&hit.release&&validLaunch(hit.release)&&hit.release<=date())patch.release=hit.release
 }
 if(blanks230(m.language)&&!m.languageAmbiguous222){
  // Uma coleção só herda o idioma se todos os itens concordarem.
  const code=group?(members.length&&members.every(w=>!w.m.languageAmbiguous222&&w.m.language)&&group666(m,members)):hit.language&&detected222(m)
  if(code&&code!=='other'&&langCode222(code))patch.language=patch.languageAuto222=code
 }
 if(group&&hit.publication222==='ongoing'&&blanks230(m.publication222)&&!m.through222&&+m.total===14&&members.length===14&&new Set(members.map(x=>book230(x.m)?.volume)).size===14){
  patch.publication222='ongoing';patch.through222=14;patch.total=null
 }
 return patch
}
// Altera somente valores vazios reconhecidos. Texto, comentários, quebras de linha e campos externos permanecem intactos.
function alterHead230(head,m,patch){
 if(!Object.keys(patch).length)return head
 const nl=head.includes('\r\n')?'\r\n':'\n'
 const a=head.split(nl),end=a.pop()
 for(const [k,v] of Object.entries(patch)){
  const value=JSON.stringify(v)
  if(Object.hasOwn(m,k)){
   const i=a.findIndex(line=>line.startsWith(k+':'))
   if(i<0||/[#|>]/.test(a[i]))return head
   if(k==='total'&&v===null)a.splice(i,1)
   else a[i]=k+': '+value
  }else a.push(k+': '+value)
 }
 const next=[...a,end].join(nl),expected={...m,...patch}
 if(patch.total===null)delete expected.total
 try{
  const decoded=parseYaml(header230(next)[1])
  if(JSON.stringify(decoded)!==JSON.stringify(expected))return head
 }catch{return head}
 return next
}
function storage230(d){
 const key=root140(d)+'/phantasmagoria-fichas-2.3.0'
 return {journal:key+'.json',marker:key+'.ok'}
}
async function prepareCards230(d){
 const v=d.app.vault,rows=[],changes=[]
 const files=v.getMarkdownFiles().filter(f=>validCard230(f.path))
 const deferred=new Set((d.settings?.snoozed661||[]).filter(i=>i.until>Date.now()).map(i=>i.path))
 let skipped=0
 for(let i=0;i<files.length;i+=8)await Promise.all(files.slice(i,i+8).map(async f=>{
  const path=f.path,raw=await v.read(f),header=header230(raw)
  if(!header)return
  let m
  try{m=parseYaml(header[1])}catch{skipped++;return}
  if(!m?.title||!['collection','work','obra'].includes(m.type)||m.phExample161)return
  if(f.path!==path)throw Error('Uma ficha mudou de endereço.')
  rows.push({f,m,head:header[0],body:raw.slice(header[0].length)})
 }))
 for(const group of [false,true])for(const row of rows){
  const {f,m,head,body}=row,path=f.path
  if((m.type==='collection')!==group||deferred.has(path)||!validCard230(path))continue
  const patch=cardPatch230(m,rows,path,body)
  if(!Object.keys(patch).length)continue
  const after=alterHead230(head,m,patch)
  if(after===head){skipped++;continue}
  changes.push({path,before:head,after})
  row.m=parseYaml(header230(after)[1])
 }
 return {changes,skipped}
}
function readJournal230(text){
 const store=JSON.parse(text)
 if(store.v!==1||typeof store.data!=='string'||hash141(store.data)!==store.sha)throw Error('Cópia local inválida.')
 const plan=JSON.parse(store.data)
 const seen=new Set()
 if(!Array.isArray(plan.changes)||plan.changes.some(({path,before,after})=>{
  if(!validCard230(path)||seen.has(path)||[before,after].some(h=>typeof h!=='string'||!h||header230(h)?.[0]!==h))return true
  seen.add(path)
  const a=parseYaml(header230(before)[1]),b=parseYaml(header230(after)[1])
  const keys=new Set([...Object.keys(a),...Object.keys(b)])
  for(const k of keys)if(JSON.stringify(a[k])!==JSON.stringify(b[k])&&!['language','languageAuto222','summary','isbn','total','release','seasonRatings230','through222','publication222'].includes(k))return true
  return false
 }))throw Error('Confira a cópia local das fichas.')
 return plan
}
async function writeCards230(d,plan,undo=false){
 const v=d.app.vault,changed=[]
 let skipped=plan.skipped||0
 async function put(item,back){
  const {path}=item,from=back?item.after:item.before,to=back?item.before:item.after
  const f=v.getAbstractFileByPath(path)
  if(!f||f.path!==path)return -1
  const head=header230(await v.read(f))?.[0]
  if(head===to)return 0
  if(head!==from)return -1
  let applied=false
  await v.process(f,raw=>{
   if(f.path!==path||header230(raw)?.[0]!==from)return raw
   applied=true
   return to+raw.slice(from.length)
  })
  if(!applied)return -1
  if(header230(await v.read(f))?.[0]!==to)throw Error('Uma ficha mudou durante a gravação.')
  d.files1?.delete(path)
  return 1
 }
 let current
 try{
  for(const item of plan.changes){
   current=item
   const result=await put(item,undo)
   if(result>0)changed.push(item)
   else if(result<0)skipped++
   current=null
  }
 }catch(e){
  // Uma falha pode ocorrer depois da gravação. Só revertemos o que ainda coincide.
  if(current)changed.push(current)
  for(const item of changed.reverse())try{await put(item,!undo)}catch{}
  throw e
 }
 return {changed:changed.length,skipped}
}
// Retire legacy date estimates locally. Do not change a day, rating, session,
// progress, release, or audiovisual duration. No vault data leaves the device.
function clearDateFlags442(raw){
 const head=header230(raw)
 if(!head||!/(?:estimatedDate\s*:|"estimatedDate"\s*:|"estimated"\s*:)/.test(raw))return raw
 const m=parseYaml(head[1])
 if(!m||!['work','obra'].includes(m.type)||m.phExample161)return raw
 let prefix=head[0],body=raw.slice(prefix.length)
 if(Object.hasOwn(m,'estimatedDate')){
  const expected={...m};delete expected.estimatedDate
  const next=prefix.replace(/^(?:estimatedDate|["']estimatedDate["'])\s*:[^\r\n]*(?:\r?\n|$)/m,'')
  if(next===prefix||JSON.stringify(parseYaml(header230(next)[1]))!==JSON.stringify(expected))throw Error('Não foi possível retirar a marca de data sem alterar outras propriedades.')
  prefix=next
 }
 if(/"estimated"\s*:/.test(body)){
  const events=history(body),flagged=events.filter(e=>Object.hasOwn(e.data,'estimated'))
  for(const e of [...flagged].reverse()){
   const part=body.slice(e.start,e.end),match=/^(\s*<!-- ph6 )(.+)( -->)/.exec(part)
   if(!match)throw Error('Confira o registro antes de retirar a estimativa.')
   const data=JSON.parse(match[2]);delete data.estimated
   body=body.slice(0,e.start)+match[1]+JSON.stringify(data)+match[3]+part.slice(match[0].length)+body.slice(e.end)
  }
  const signature=(e)=>{const data={...e.data};delete data.estimated;return [e.date,e.status,e.repeat,e.text,data]}
  const next=history(body)
  if(JSON.stringify(next.map(signature))!==JSON.stringify(events.map(signature)))throw Error('O histórico mudou durante a retirada das estimativas.')
 }
 return prefix+body
}
async function migrateDateFlags442(d){
 const v=d.app.vault,ad=v.adapter
 if(!v.configDir||!v.getMarkdownFiles||!v.process||!ad?.exists)return
 const key=root140(d)+'/phantasmagoria-dates-4.4.2'
 if(await ad.exists(key+'.ok'))return
 const files=v.getMarkdownFiles().filter(f=>/^Obras\/[^\\]+\.md$/u.test(f.path)),changes=[]
 for(let i=0;i<files.length;i+=8)await Promise.all(files.slice(i,i+8).map(async f=>{
  const path=f.path,before=await v.read(f),after=clearDateFlags442(before)
  if(f.path!==path)throw Error('Uma ficha mudou de endereço.')
  if(after!==before)changes.push({path,before,after})
 }))
 // Write and verify a local recovery copy before the first modification.
 if(changes.length){
  const backup=key+'-'+Date.now()+'.json'
  await verified140(ad,backup,JSON.stringify({v:1,changes}))
  let changed=0,skipped=0
  for(const item of changes){
   const f=v.getAbstractFileByPath(item.path)
   if(!f){skipped++;continue}
   await v.process(f,raw=>f.path===item.path&&raw===item.before?item.after:raw)
   if(await v.read(f)===item.after){changed++;d.files1?.delete(item.path)}else skipped++
  }
  if(skipped)throw Error('Há fichas modificadas durante a atualização. Reabra o Obsidian para concluir.')
  d.refresh?.()
  new Notice('Datas definitivas · '+changed+' fichas atualizadas. Nenhuma data foi alterada.',8000)
 }
 await verified140(ad,key+'.ok',JSON.stringify({version:'4.4.2'}))
}

async function migrateCards230(d){
 const v=d.app.vault,ad=v.adapter
 if(!v.configDir||!v.getMarkdownFiles||!v.process||!ad?.exists)return
 const {journal,marker}=storage230(d)
 if(await ad.exists(marker))return
 if(!await ad.exists(journal)){
  const plan=await prepareCards230(d)
  const data=JSON.stringify(plan)
  if(await ad.exists(journal))return
  await verified140(ad,journal,JSON.stringify({v:1,sha:hash141(data),data}))
 }
 const plan=readJournal230(await ad.read(journal))
 const result=await writeCards230(d,plan)
 await verified140(ad,marker,JSON.stringify({...result,version:'2.3.0'}))
 if(result.changed||result.skipped){
  new Notice('Fichas atualizadas · '+result.changed+(result.skipped?' · Preservadas para revisão · '+result.skipped:''),8500)
  d.refresh?.()
 }
 return result
}
// Edições brasileiras da JBC. A quantidade de registros não representa o total final.
const jbc250=[
 {name:'xxxHolic',titles:/^xxx ?holic$/,books:[
  ['9788545716112',184,'2026-03-20','188737/cdl-9788545716112.jpg?v=639192112601470000'],
  ['9788545717072',192,'2026-06-18','188773/cdl-9788545717072.jpg?v=639192112630830000'],
  ['9788545717959',184,'2026-08-20','188787/cdl-9788545717959.jpg?v=639192112643370000'],
  ['9788545718857',184,'2026-12-01','220815/capa-9788545718857.jpg?v=639300289730470000'],
  ['9788545719496',184,'2027-01-08','220975/capa-9788545719496.jpg?v=639312193556000000']
 ]},
 {name:'Guerreiras Mágicas de Rayearth',titles:/^(?:as )?(?:guerreiras magicas de |magic knight )?rayearth$/,books:[
  ['9788545717898',202,'2026-08-13','188785/cdl-9788545717898.jpg?v=639192112642270000'],
  ['9788545719175',202,'2026-11-23','220734/capa-9788545719175.jpg?v=639269992352700000'],
  ['9788545719809',202,'2027-02-17','222144/capa-9788545719809.jpg?v=639330664893500000']
 ]}
]
const title250=g=>g.name+' — CLAMP Premium Collection'
const short250=(g,n)=>g.name+' Vol. '+n
const art250=id=>'https://cataventobr.com.br/capas/'+id+'.jpg'
const base250=t=>brWords(t).replace(/ edicao brasileira$/,'').replace(/ (?:clamp )?premium collection$/,'')
const premium250=(g,t)=>g.titles.test(base250(t))&&/ premium collection(?: edicao brasileira)?$/.test(brWords(t))
const isJBC250=t=>/^(?:editora )?jbc(?: editora)?$/.test(brWords(t))
const match250=m=>(!m.format||['Livro','Quadrinho','Mangá'].includes(m.format))&&(!m.publisher||isJBC250(m.publisher))&&(!m.creator&&!m.author||brWords(m.creator||m.author)==='clamp')&&(!m.language||langCode222(m.language)==='pt')&&!m.phExample161&&!m.demo
function volume250(g,m,n){
 const parsed=volume220(m.title)
 return n>0&&Number.isInteger(n)&&match250(m)&&(!m.volume||+m.volume===n)&&(!parsed.volume||+parsed.volume===n)&&g.titles.test(base250(parsed.collection||m.title))&&(!m.isbn||!!g.books[n-1]&&isbnBR(m.isbn)===g.books[n-1][0])
}
function publicEdition250(seed){
 if(!match250(seed))return
 const id=isbnBR(seed.isbn),title=volume220(seed.title).collection||seed.title
 if(seed.isbn&&!id)return
 const g=jbc250.find(g=>id?g.books.some(b=>b[0]===id):premium250(g,title))
 if(!g)return
 if(id&&title&&!g.titles.test(base250(title)))return
 const n=id?g.books.findIndex(b=>b[0]===id)+1:+(volume220(seed.title).volume||seed.volume)
 if(n&&seed.volume&&+seed.volume!==n||id&&volume220(seed.title).volume&&+volume220(seed.title).volume!==n)return
 const item=g.books[n-1]
 const base={author:'CLAMP',publisher:'JBC',format:'Mangá',language:'pt',publication222:'ongoing',source:'JBC'}
 const group={...base,name:title250(g),url:art250(g.books[0][0]),count:0,max:g.books.length,hits:[]}
 const hit=item?{...base,title:short250(g,n),volume:String(n),isbn:item[0],url:art250(item[0]),total:String(item[1]),release:item[2],exact:true,score:100}:null
 return {group,hit}
}
function edition250(m){
 const g=jbc250.find(g=>premium250(g,m.collection))
 const n=+m.volume
 if(!g||!volume250(g,m,n)||!isJBC250(m.publisher)&&!m.isbn)return
 Object.assign(m,{format:'Mangá',title:short250(g,n),author:'CLAMP',publisher:'JBC'})
 if(!g.books[n-1])return
 const [isbn,total,release]=g.books[n-1]
 Object.assign(m,{isbn,total:m.total||String(total),release:m.release||release,url:m.url||art250(isbn)})
 if(!m.language&&!m.languageAmbiguous222)saveLanguage222(m,'','pt')
}
// Textos editoriais fornecidos com esta correção. Não são usados nas buscas ou no cadastro.
const texts250=[
 [
  'Kimihiro Watanuki daria tudo para se livrar dos espíritos que o seguem. Yuko, dona de uma loja onde desejos se realizam, aceita o pedido. Enquanto paga a dívida trabalhando para ela, ele descobre o que leva os outros clientes a atravessar aquela porta.',
  'Fugindo de uma criatura que só ele consegue ver, Watanuki entra numa loja escondida entre os prédios de Tóquio. Yuko sabe seu nome, conhece seu problema e já tem em mente como ele pode pagar pela solução.',
  'Dois viajantes de outro mundo chegam à loja em busca de ajuda. Para Watanuki, porém, a tarefa mais difícil será passar uma noite na companhia de seu rival, Domeki, à luz das velas de um jogo de histórias de fantasmas.',
  'A pedido de Himawari, Watanuki vai investigar um jogo de invocação que se espalhou por uma escola. Em outro encontro com o sobrenatural, o cheiro de uma refeição o leva até uma barraca de comida muito peculiar.',
  'No Dia dos Namorados, uma garota aparece à procura de um chocolate que Domeki já comeu. Quando ela o leva mesmo assim, Watanuki precisa descobrir o que mais desapareceu com o doce.',
  'Em meio a uma chuva que parece não ter fim, uma menina entra na loja com um pedido para Watanuki. Na escola, ele tenta entender por que só ele consegue ver um par de asas nas costas de uma colega.'
 ],
 [
  'Hikaru, Umi e Fuu se conhecem na Torre de Tóquio instantes antes de serem levadas a Cefiro. Ali, a força de um desejo pode mudar o mundo. Para voltar para casa, as três terão de descobrir por que a princesa Esmeralda as chamou.',
  'Uma excursão escolar termina em pleno céu de Cefiro. Depois de uma queda impossível, Hikaru, Umi e Fuu encontram o mago Clef, que lhes entrega uma missão para a qual nenhuma delas se preparou.',
  'A caminho da Fonte Eterna, as três amigas entram na Floresta do Silêncio, onde seus feitiços deixam de funcionar. Um espadachim chamado Ferio oferece ajuda, mas também tem seus motivos para atravessar a mata.',
  'Para despertar os três Mashins, as guerreiras precisam provar sua determinação. O confronto de Hikaru com Rafaga faz surgir uma dúvida sobre as verdadeiras intenções de Zagato.'
 ]
]
async function cover250(book){
 const [isbn,,,tail]=book
 const decode=async(blob)=>{
  const url=URL.createObjectURL(blob),img=new Image()
  try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
 }
 try{
  const blob=await fetchCoverURL(art250(isbn)),img=await decode(blob)
  if(blob.type==='image/jpeg'&&img.naturalWidth>=400&&Math.abs(img.naturalWidth/img.naturalHeight-.7)<.06)return blob
 }catch{}
 const img=await decode(await fetchCoverURL('https://ciadasletras.vtexassets.com/arquivos/ids/'+tail))
 const size=img.naturalWidth
 if(size!==img.naturalHeight||size<900)throw Error('Imagem inesperada')
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(size*.53);canvas.height=Math.round(size*.742)
 canvas.getContext('2d').drawImage(img,size*.235,size*.129,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/jpeg',.96))
}
// Correção local única. Só atende o conjunto original completo e inequívoco.
// A cópia anterior fica no aparelho. A etapa de capas pode ser retomada sem refazer as fichas.
async function migrate244(d){
 const v=d.app.vault,ad=v.adapter
 if(!v.configDir||!v.getMarkdownFiles||!v.process||!ad?.exists)return
 const key=root140(d)+'/phantasmagoria-jbc-2.5.0'
 if(await ad.exists(key+'.ok'))return
 const done=async(result)=>{await verified140(ad,key+'.ok',JSON.stringify(result));return result}
 const roots=v.getMarkdownFiles().filter(f=>validCard230(f.path)),rows=[]
 async function read(f){
  const path=f.path,raw=await v.read(f),head=header230(raw)
  if(!head)return
  let m
  try{m=parseYaml(head[1])}catch{
   if(/xxx[ -]?holic|rayearth|978854571(?:6112|7072|7959|8857|9496|7898|9175|9809)/i.test(path+' '+head[1]))throw Error('Confira as propriedades da edição da JBC')
   return
  }
  if(!m||m.phExample161||m.demo||!['work','collection','obra'].includes(m.type))return
  if(f.path!==path)throw Error('Endereço alterado')
  const r={f,path,m,head:head[0],raw}
  rows.push(r);return r
 }
 async function scan(re){
  const files=roots.filter(f=>re.test(f.path))
  for(let i=0;i<files.length;i+=6)await Promise.all(files.slice(i,i+6).map(read))
 }
 const [x,y]=jbc250
 await scan(/^Coleções\//)
 const groups=rows.filter(r=>r.m.type==='collection'&&r.m.partner240===true)
 const selected=groups.filter(r=>premium250(x,r.m.title))
 if(selected.length!==1)return done({applied:false})
 const group=selected[0]
 await scan(/^Obras\//)
 const oneGroup=(r,g)=>r.m.collection===g.path&&!extra22(r.m).length
 const members=members22(rows,group.path)
 const valid=match250(group.m)&&members.length===x.books.length&&members.every((r,i)=>oneGroup(r,group)&&volume250(x,r.m,i+1)&&+r.m.volume===i+1&&
  isJBC250(r.m.publisher||group.m.publisher)&&brWords(r.m.creator||group.m.creator)==='clamp')
 const owner=identities240(rows)
 const same=rows.filter(r=>r.m.type!=='collection'&&owner(r.m))
 const conflict=same.some(r=>x.books.some(b=>b[0]===isbnBR(r.m.isbn))&&!members.includes(r))
 if(!valid||conflict){
  new Notice('Confira os volumes e os ISBNs de xxxHolic. A correção da JBC preservou as fichas em conflito.',9000)
  return {skipped:true}
 }
 const resumed=await ad.exists(key+'.json'),artOnly=await ad.exists(key+'.covers')
 const rayGroups=groups.filter(r=>y.titles.test(base250(r.m.title))&&(!r.m.format||['Livro','Mangá','Quadrinho'].includes(r.m.format)))
 const rayWorks=same.filter(r=>y.books.some(b=>b[0]===isbnBR(r.m.isbn))||y.titles.test(base250(volume220(r.m.title).collection||r.m.title))&&match250(r.m))
 const backup=resumed?JSON.parse(await ad.read(key+'.json')):null
 let ray=resumed&&backup.add&&rayGroups.length===1&&rayGroups[0].m.title===title250(y)&&match250(rayGroups[0].m)?rayGroups[0]:null
 const add=!artOnly&&(!resumed||backup.add)&&!rayGroups.length&&!rayWorks.length
 if(ray){
  const vs=members22(rows,ray.path)
  if(vs.length!==rayWorks.length||!vs.every((r,i)=>oneGroup(r,ray)&&r.m.isbn===y.books[i]?.[0]&&volume250(y,r.m,i+1)))ray=null
 }
 const props=g=>({title:title250(g),creator:'CLAMP',publisher:'JBC',format:'Mangá',language:'pt',languageAuto222:'pt',publication222:'ongoing',through222:g.books.length,release:g.books[0][2]})
 const book=(g,i)=>({title:short250(g,i+1),format:'Mangá',category:categoryOf('Mangá'),publisher:'JBC',creator:'CLAMP',language:'pt',languageAuto222:'pt',isbn:g.books[i][0],total:g.books[i][1],release:g.books[i][2]})
 async function create(folder,m,body=''){
  const stem=folder+'/'+clean(m.title)
  let path=stem+'.md',n=2
  while(await ad.exists(path)||v.getAbstractFileByPathInsensitive?.(path))path=stem+' ('+(n++)+').md'
  return read(await v.create(path,writeDoc(m,body)))
 }
 function prepare(r,patch){
  for(const k of Object.keys(patch))if(r.m[k]===patch[k])delete patch[k]
  const next=alterHead230(r.head,r.m,patch)
  if(next===r.head&&Object.keys(patch).length)throw Error('Propriedades personalizadas')
  let body=r.raw.slice(r.head.length)
  if(patch.title)body=body.replace(/^((?:\r?\n)+# )([^\r\n]+)(?=\r?\n|$)/,(h,p,t)=>t===r.m.title||premium250(x,t)&&r===group?p+patch.title:h)
  return {r,raw:next+body,head:next}
 }
 async function put({r,head,raw}){
  if(raw===r.raw)return
  await v.process(r.f,current=>{
   if(r.f.path!==r.path||current!==r.raw)throw Error('Ficha alterada')
   return raw
  })
  if(await v.read(r.f)!==raw)throw Error('Falha de gravação')
  d.files1?.delete(r.path)
  Object.assign(r,{raw,head,m:parseYaml(header230(head)[1])})
 }
 const batch=artOnly?[]:[group,...members].map((r,i)=>{
  const patch=i?book(x,i-1):props(x)
  if(!i&&Object.hasOwn(r.m,'total'))patch.total=null
  if(r.m.language&&!r.m.languageAuto222)delete patch.languageAuto222
  if(blanks230(r.m.summary))patch.summary=texts250[0][i]
  if(i&&+r.m.position>patch.total)throw Error('Progresso acima do total')
  return prepare(r,patch)
 })
 if(!resumed)await verified140(ad,key+'.json',JSON.stringify({add,before:batch.map(({r})=>[r.path,r.raw])}))
 for(const item of batch)await put(item)
 if(add)ray=await create('Coleções',{type:'collection',...props(y),date:date(),partner240:true,summary:texts250[1][0]})
 const tracks=[[x,group,members]]
 if(ray){
  const existing=members22(rows,ray.path)
  for(let i=existing.length;!artOnly&&i<y.books.length;i++){
   const m={type:'work',...book(y,i),collection:ray.path,volume:String(i+1),date:date(),status:states[2],owned:false,wishlist:true,summary:texts250[1][i+1]}
   existing.push(await create('Obras',m,'## Histórico\n\n'+block(m.date,m.status,'',{initial:true,time:clock(),total:m.total,u:unit(m.format)})))
  }
  tracks.push([y,ray,existing])
 }
 if(!artOnly)for(const r of members){
  if(!d.app.fileManager?.renameFile||!premium250(x,volume220(r.f.basename).collection))continue
  await syncPage671(d.app,r.f,r.m.title)
  r.path=r.f.path
 }
 if(!artOnly)await verified140(ad,key+'.covers','1')
 d.refresh?.()
 for(const folder of ['Anexos','Anexos/Capas'])if(!await ad.exists(folder))await v.createFolder(folder)
 const queue=[]
 for(const [g,parent,vs] of tracks)vs.forEach((r,i)=>{
  const targets=(i?[r]:[r,parent]).filter(t=>blanks230(t.m.cover)||/^!?\[\[Sistema\/Capas\//.test(t.m.cover))
  if(targets.length)queue.push({targets,b:g.books[i]})
 })
 let missing=0
 async function download(){
  while(queue.length){
   const {targets,b}=queue.shift()
   const path='Anexos/Capas/JBC '+b[0]+'.jpg'
   try{
    if(!await ad.exists(path)){
     const blob=await auto830(v,await cover250(b),false,false)
     await v.createBinary(path,await blob.arrayBuffer())
    }
    const bytes=await ad.readBinary(path)
    if(bytes.byteLength<2048||new Uint8Array(bytes)[0]!==255)throw Error('Arquivo incompleto')
    for(const r of targets)await put(prepare(r,{cover:'[['+path+']]'}))
   }catch{missing++}
  }
 }
 await Promise.all([download(),download(),download()])
 d.refresh?.()
 if(missing){
  new Notice('Fichas da JBC salvas. Capas pendentes · '+missing+'. Reabra o Obsidian com internet para tentar de novo.',9500)
  return {missing}
 }
 new Notice(ray?'JBC · xxxHolic e Guerreiras Mágicas de Rayearth atualizadas.':'JBC · xxxHolic atualizada. Rayearth já cadastrada foi preservada.')
 return done({applied:true,collections:tracks.length})
}

async function syncArt271(v){
 const dirs=['Sistema','Sistema/Capas','Sistema/Capas/Quadrado','Sistema/Capas/Círculo']
 for(const dir of dirs)if(!v.getAbstractFileByPath(dir)&&!await v.adapter.exists(dir))await v.createFolder(dir)
 const indexed=new Map(v.getFiles().map(f=>[f.path.normalize('NFC'),f]))
 for(const cat of Object.keys(defaultArt14))for(const [shape] of artOptions270){
  const path='Sistema/Capas/'+(shape==='circle'?'Círculo/':shape==='square'?'Quadrado/':'')+cat+'.svg'
  const tone=media620[cat]?.[1]||'#d6cebe',svg=placeholder271(cat,shape,tone)
  const file=indexed.get(path)||v.getAbstractFileByPath(path)
  if(file&&file.extension==='svg'){
   const previous=cat==='Quadrinhos'?oldComicArt213[shape]:null
   const replaceable=content=>hash141(content)===previous||shape==='rectangle'&&hash141(content)===oldArtHashes271[cat]
   if(replaceable(await v.read(file)))await v.process(file,prior=>replaceable(prior)?svg:prior)
  }else if(!file&&!await v.adapter.exists(path))await v.create(path,svg)
 }
}
function guides240(){
 const docs={"Changelog":["dd1b71a4cafcc2a4cd02221179d0e4b287a76d163b6602f5d1dd89ca230610df","# Histórico de versões\n\n## 2.13.1 · 22/12/2026\n\n- A grade de seleção de mídias em Continuar, Comprar, Lançamentos e Oráculo adapta a largura de Todas as Mídias à quantidade de opções realmente visíveis: ocupa uma célula quando o total incluindo essa opção é par e a linha inteira quando é ímpar. Não deixa células vazias na última linha de duas colunas.\n\n## 2.13.0 · 22/12/2026\n\n- Abas de mídia: Livros → Mangás → Quadrinhos → Filmes → Anime → Jogos → Outros em Estante, Autores e Coleções. Mangás mantêm rosa (#EF80AD); Quadrinhos (HQ, graphic novel e webtoon) usam magenta (#E36BCE); Anime usa ciano (#65C9E6), distinto de Séries (#71BBA8). Filmes de anime seguem a classificação de anime. Filtros do Oráculo, Continuar, Comprar e Lançamentos e estatísticas distinguem Mangás e Quadrinhos. As categorias persistidas e o protocolo phantasmagoria/1 permanecem compatíveis. Preferências antigas de filtros múltiplos em Quadrinhos passam a incluir ambas; filtros de aba com formato Mangá migram para Mangás, e seleções genéricas continuam em Quadrinhos. As abas reaproveitam preferências de ordenação e acervo e se adaptam à largura do painel. Os SVGs são gerados nas três formas e arquivos personalizados são preservados.\n\n## 2.13.0 · 22/12/2026\n\n- Abas de mídia: Livros → Mangás → Quadrinhos → Filmes → Anime → Jogos → Outros em Estante, Autores e Coleções. Mangás mantêm rosa (#EF80AD); Quadrinhos (HQ, graphic novel e webtoon) usam magenta (#E36BCE); Anime usa ciano (#65C9E6), distinto de Séries (#71BBA8). Filmes de anime seguem a classificação de anime. Filtros do Oráculo, Continuar, Comprar e Lançamentos e estatísticas distinguem Mangás e Quadrinhos. As categorias persistidas e o protocolo phantasmagoria/1 permanecem compatíveis. Preferências antigas de filtros múltiplos em Quadrinhos passam a incluir ambas; filtros de aba com formato Mangá migram para Mangás, e seleções genéricas continuam em Quadrinhos. As abas reaproveitam preferências de ordenação e acervo e se adaptam à largura do painel. Os SVGs são gerados nas três formas e arquivos personalizados são preservados.\n\n## 2.12.6 · 22/12/2026\n\n- Rolagem: preservação centralizada de posição e âncoras por ficha em atualizações, com proteção para o carregamento assíncrono de Início, Diário, Cronologia e Histórico. Atualizações automáticas aguardam o fim da rolagem e não interrompem a digitação. Ver Mais/Menos mantém a posição da seção.\n\n## 2.12.5 · 22/12/2026\n\n- Início: todas as capas de Lançamentos voltam a preservar as cores, inclusive as futuras; as regras de acinzentamento em outras abas ficam intactas.\n- Afinidade: os corações das autorias influenciam Comprar e Continuar, sem alterar fichas, acervo ou histórico.\n\n## 2.12.4 · 22/12/2026\n\n- Capas, retratos e logotipos: terceira forma Círculo, com recorte 1:1, centralização nos cards e máscara circular reversível. Disponível em Preencher e Fundo Desfocado, com SVGs próprios de ausência de capa. O modo Sem retrato conserva a forma das iniciais.\n\n## 2.12.3 · 22/12/2026\n\n- Fichas de autoria: opção Sem retrato ou Sem logotipo no editor e no Diagnóstico. A ausência intencional não gera aviso nem é substituída pelo preenchimento inteligente. O importador respeita portraitUnavailable. Imagens desvinculadas permanecem no vault.\n\n## 2.12.2 · 22/12/2026\n\n- Capas e retratos quadrados centralizados verticalmente no espaço de imagem dos cards, inclusive coleções empilhadas. A proporção 1:1 é preservada e os títulos permanecem alinhados aos cards retangulares.\n\n## 2.12.1 · 22/12/2026\n\n- Corrigida a referência fora do escopo que interrompia a renderização do Início em Lançamentos, ocultando também Atualizações Recentes. Os controles locais são passados explicitamente e falhas isoladas não interrompem a seção seguinte. Teste integrado de renderização reproduz o erro da versão anterior e confirma os controles, a expansão e o restante do painel.\n\n## 2.12.0 · 22/12/2026\n\n- Lançamentos: obras com data completa ficam até 30 dias após a estreia enquanto pendentes e, nas mídias de acervo, não adquiridas. Rótulos de hoje, ontem, última semana e último mês; futuros mantêm data e contagem regressiva. Datas parciais não ganham dia fictício; anúncios sem previsão continuam ocultos.\n- Lançamentos recebe filtro de mídias multicor, adiamento com relógio, compra ou registro conforme disponibilidade, expansão local e capas lançadas coloridas. Os três painéis funcionam de modo independente, inclusive quando recomendam a mesma obra.\n\n## 2.11.4 · 22/12/2026\n\n- Filtro de mídias em Comprar: Todas as Mídias ocupa uma célula normal quando houver um número ímpar de mídias disponíveis, equilibrando a grade de duas colunas. Quando houver um número par, ocupa a linha inteira.\n\n## 2.11.3 · 22/12/2026\n\n- Botões Ver Mais/Ver Menos mais compactos, com menos espaço vertical antes e depois. No Início, distância à próxima divisória reduzida, sem sobrepor as capas e com área de toque ampliada.\n\n## 2.11.2 · 22/12/2026\n\n- Início: Continuar e Comprar mostram seis recomendações inicialmente; Ver Mais expande a fila no próprio Início e Ver Menos recolhe. O botão não navega para a Estante. Todos os botões Ver Mais/Ver Menos usam somente texto, sem seta.\n\n## 2.11.1 · 22/12/2026\n\n- Início: botões e divisória dos cartões de Continuar e Comprar mais próximos da borda direita, sem reduzir a área de toque.\n\n## 2.11.0 · 22/12/2026\n\n- Registro Rápido: exclusão e substituição de fichas por JSON, com identidade exata, prévia, confirmação, proteção de vínculos compartilhados e recuperação local.\n- Comprar: primeiro volume ou obra de coleção que ainda não tem componentes adquiridos, após as continuações.\n\n## 2.10.7 · 22/12/2026\n\n- Início · Lançamentos só exibe obras com previsão válida de lançamento (dia, mês ou ano), conforme as regras de publicação existentes. Obras anunciadas sem data permanecem cadastradas e anunciadas, inclusive nas coleções, mas não aparecem nesse painel até receberem uma previsão.\n\n## 2.10.6 · 22/12/2026\n\n- Autorias · As avaliações voltam à paleta vermelha original em cartões, fichas e janelas de edição. Os corações de proprietário permanecem rosa e as estrelas das obras permanecem douradas.\n\n## 2.10.5 · 21/12/2026\n\n- Sistema · Conteúdo de demonstração e controle Mostrar/Ocultar Exemplos removidos. Ao abrir o vault atualizado, somente fichas Markdown de tipos reconhecidos com a propriedade phExample161: true são encaminhadas à lixeira local, inclusive exemplos antes ocultos. Fichas reais, anexos e registros não marcados são preservados.\n\n## 2.10.4 · 21/12/2026\n\n- Início · Obras em andamento sem progresso numérico apresentam “Em andamento” na terceira linha, na cor da mídia, em vez de deixar o cartão vazio. Quando há progresso mensurável, permanece apenas a barra e o percentual, com a contagem compacta quando aplicável.\n\n## 2.10.3 · 21/12/2026\n\n- Em modo automático, a capa da coleção é a primeira obra em andamento, já lançada, fora da Wishlist e com imagem válida, seguindo a ordem da coleção. Sem essa condição, usa a primeira capa válida de uma obra já lançada, mesmo que pendente, pausada ou concluída; só recorre a anúncios quando não há capa válida de obra lançada. Sem imagens válidas, usa o marcador da primeira obra em andamento elegível ou da primeira lançada, antes dos anúncios. Avaliações, data de edição da ficha e filtros não mudam essa ordem. A ficha, Estante agrupada, Autores e Coleções usam a mesma seleção. Capas personalizadas e capas escolhidas de componentes continuam prevalecendo.\n- A pilha de capas mantém a capa principal (automática ou manual) na frente, seguida pelas demais imagens disponíveis na ordem da coleção, sem duplicar a obra principal. Capas ausentes ou genéricas ficam atrás das reais. A ordem das capas secundárias independe dos filtros, notas e progresso.\n\n## 2.10.2 · 21/12/2026\n\n- Editor de obras · O campo Publicação integra a coluna de metadados, junto ao lançamento, sem deslocar os campos principais nem gerar espaços vazios, inclusive em obras anunciadas sem plataforma.\n\n## 2.10.1 · 21/12/2026\n\n- Coleções · Na lista de coleções, nomes extensos de autorias ocupam apenas o espaço restante após reservar a largura natural da publicadora. A publicadora só é abreviada quando seu próprio nome excede o espaço reservado.\n\n## 2.10.0 · 21/12/2026\n\n- Importação · Obras anunciadas e lançadas com metadados incompletos podem ter um estado editorial explícito. Anúncios sem data aparecem ao final de Lançamentos. Registro Rápido permite Corrigir Ordem com IDs, prévia e desfazer, além de acrescentar ou inserir explicitamente obras em coleções existentes. A ordenação deixa de determinar o estado editorial. Autoria compacta: reticências mais próximas; retratos recortados não recebem uma segunda moldura.\n\n## 2.9.5 · 21/12/2026\n\n- Coleções · A autoria com múltiplos nomes ocupa uma só linha, adaptada à largura disponível. Reticências discretas dão acesso à lista completa em uma janela, com os mesmos links para as fichas de autoria. Obras avulsas e coleções com uma única autoria mantêm o visual anterior.\n\n## 2.9.4 · 21/12/2026\n\n- Edição em lote · Janela ampla com seleção de obras à esquerda e alterações à direita, alternáveis em telas estreitas. Campos adicionais aparecem apenas quando necessários, intervalo padronizado, botões de revisão sempre acessíveis e ícone de prancheta com lápis diferente da ordenação. A lógica de correção, seleção e confirmação permanece intacta.\n\n## 2.9.3 · 21/12/2026\n\n- Início · Os relógios de adiamento nos cartões de Continuar e Comprar usam o roxo padrão do painel, independentemente da mídia. Os controles das divisórias continuam inalterados.\n\n## 2.9.2 · 21/12/2026\n\n- Início · Continuar, Comprar e Lançamentos exibem somente a autoria, sem a sigla de idioma. Idiomas continuam registrados e visíveis nos demais contextos.\n\n## 2.9.1 · 21/12/2026\n\n- Início · Comprar mantém as cores como Lançamentos. Continuar e Comprar ganham filtros independentes de mídia com o mesmo seletor do Oráculo, afinidade por autor calculada com avaliações de obras concluídas de cada proprietário (uma média por coleção), adiamento de 1, 7 ou 30 dias ou até reativar e lista de adiadas à direita do divisor. Afinidade prioriza recomendações da mesma categoria e acrescenta obras avulsas/primeiras obras de coleções disponíveis na Wishlist de autores com média ≥ 4, sem pular volumes; em Continuar, ordena as próximas obras sem inventar consumo. A ordem Por afinidade também está nas configurações. O foco continua editável no destaque, não nos cartões. Continuar, Comprar e Lançamentos não repetem o formato da obra. Os três cartões usam a mesma hierarquia de título, autoria, linha colorida por mídia e espaçamento; Continuar e Comprar usam autoria e o motivo colorido; durante o consumo, Continuar exibe apenas autoria, contagem compacta (quando aplicável), barra e percentual alinhados. Preferências ficam no vault, sem alterar fichas, histórico ou acervo.\n\n## 2.9.0 · 21/12/2026\n\n- Início · Continuar inclui a próxima obra pendente disponível na sequência de uma coleção já iniciada, sem pular lacunas nem mostrar itens da Wishlist. Comprar, abaixo de Continuar, recomenda primeiro o item que impede avançar, depois o seguinte à obra em andamento quando ainda não adquirido, o único item que falta para completar uma coleção encerrada e os favoritos avulsos ou início de coleção favorita. Até seis recomendações, sem duplicatas; respeita acervo, coração, ordem, lançamentos e pausas/abandono. Os botões reutilizam os links de compra e Marcar como Tenho, sem alterar consumo.\n\n## 2.8.4 · 21/12/2026\n\n- A média e o gráfico de avaliações passam a usar exclusivamente as obras presentes no recorte de atividade do período. Data de cadastro/edição da nota não torna um consumo antigo parte do período atual. Tudo mantém todas as avaliações do acervo e mídia selecionados; uma casa decimal.\n\n## 2.8.3 · 21/12/2026\n\n- A nota média volta a ter uma casa decimal; o cálculo e o filtro de proprietário permanecem corrigidos.\n\n## 2.8.2 · 21/12/2026\n\n- A pilha de capas segue a ordem da coleção: capa principal na frente, seguida das próximas imagens disponíveis em ordem crescente. Capas ausentes ou genéricas ficam atrás das reais. A pilha inteira é independente dos filtros, notas e progresso, e respeita a seleção manual da capa principal.\n- Estatísticas: a nota média e a distribuição das avaliações respeitam o coração e os filtros de mídia e período. Em Tudo, incluem todas as obras avaliadas do acervo visível, mesmo sem histórico; no período selecionado, incluem as que tiveram consumo ou receberam avaliação nesse período. A média tem duas casas decimais, sem modificar os registros de consumo.\n\n## 2.8.1 · 21/12/2026\n\n- Em modo automático, a capa da coleção é a primeira obra em sua ordem, ou a primeira seguinte com capa disponível se a anterior não tiver imagem válida. A ficha, a Estante (inclusive agrupada), Autores e Coleções usam a mesma seleção, independente de notas, progresso, datas ou filtros. Capas personalizadas e capas escolhidas de componentes continuam prevalecendo.\n\n## 2.8.0 · 21/12/2026\n\n- Correções pessoais por JSON e edição em lote em coleções: acervo, consumo, progresso, datas, notas, favoritos, proprietário e histórico. Prévia obrigatória, confirmação para remover registros e desfazer local. Avaliações coletivas preservam notas anteriores por padrão; a média continua automática. No Diário, a capa volta à coluna esquerda sem encobrir o comentário.\n\n## 2.7.6 · 21/12/2026\n\n- Cartões de Continuar e Lançamentos distribuem o espaço por linha, expandindo a última linha incompleta sem alterar capas ou ordem.\n\n## 2.7.5 · 21/12/2026\n\n- Removidos recados redundantes de acervo, numeração e fichas ausentes de todas as coleções. Contadores de acervo independentes de consumo, excluindo formatos sem acervo.\n\n## 2.7.4 · 21/12/2026\n\n- Progresso da ficha, círculo e janela de publicação sem obras abandonadas; coleções sem publicação definida e sem pendências passam a Concluídas. Em dia reservado à publicação em andamento.\n\n## 2.7.3 · 21/12/2026\n\n- Capa vinculada a uma obra da coleção, com seleção visual. Abandono resolve a pendência, mas não ocupa segmento na barra da coleção, mantendo o histórico individual.\n\n## 2.7.2 · 21/12/2026\n\n- Situação automática das coleções, abandono sem pendências, Em dia, lançamentos e vínculos adicionais revisados. Grade de edição de publicação sem espaço vazio. Diagnóstico permite mover autorias sem vínculo para a lixeira após confirmar e reverificar.\n\n## 2.7.1 · 21/12/2026\n\n- Artes SVG de ausência de capa redesenhadas em 5:7 e 1:1, com a composição e os símbolos das mídias preservados. O formato acompanha a ficha automaticamente.\n\n## 2.7.0 · 21/12/2026\n\n- Capas e retratos com proporções retangular 5:7 ou quadrada 1:1, enquadramento Preencher ou Fundo Desfocado, escolha persistida na ficha e renderização uniforme de arquivos existentes sem alterar os originais.\n\n## 2.6.6 · 21/12/2026\n\n- Coleções encerradas exibem Total Final em vez de três contagens redundantes. Coração, estrela e bolsinha alinhados de forma consistente nos cartões.\n\n## 2.6.5 · 21/12/2026\n\n- Painel de publicação e consumo com linhas equilibradas, métricas alinhadas, cores do acervo e sem rodapé redundante. Os campos continuam na edição da coleção.\n\n## 2.6.4 · 21/12/2026\n\n- Corrigida a sobreposição da quantidade de volumes e da situação de publicação no cabeçalho de coleção.\n\n## 2.6.3 · 21/12/2026\n\n- A situação e o acinzentamento das coleções não variam com os filtros de mídia ou formato.\n- As obras e coleções usam o mesmo cálculo para lançamentos com precisão mensal ou anual.\n- Uma coleção com todos os membros abandonados aparece como Abandonada.\n\n## 2.6.2 · 21/12/2026\n\n- O Registro Rápido grava o consumo no Histórico da obra. Frações viram páginas ou outras unidades da edição.\n- A prévia indica as datas estimadas e respeita o ano de consumo informado. Episódios seguem a ordem das temporadas.\n\n## 2.6.1 · 21/12/2026\n\n- Registro Rápido importa consumo informado, aceita pré-vendas e permite corrigir campos escolhidos. Capas com limitações ficam à sua escolha.\n- O Diagnóstico distingue pedido com IDs e relatório. As fichas agrupam autorias lado a lado.\n\n## 2.6.0 · 21/12/2026\n\n- **Registro Rápido** aceita pacotes do ChatGPT por arquivo ou colagem, com prévia e opção de desfazer. Em **Diagnóstico → Exportar**, copie um pedido de correção para as fichas selecionadas.\n\n## 2.5.4 · 21/12/2026\n\n- **Ver Mais** e **Ver Menos** ficam centralizados abaixo das listas e grades, com o mesmo tamanho e espaçamento em cada tipo de tela.\n\n## 2.5.3 · 21/12/2026\n\n- Em **Preferências**, selecione **Início** e escolha se quer mostrar ou ocultar **Ecos**.\n\n## 2.5.2 · 21/12/2026\n\n- Coleções ganha abas por mídia, busca por autoria, ordenação por nota média e filtros salvos por aba.\n- Cronologia usa os cartões de Atualizações Recentes, com a data ao lado de cada grupo e a hora à direita.\n- Estrela e coração usam a mesma moldura no topo das fichas.\n- Os títulos seguem o padrão de maiúsculas e minúsculas na exibição. As notas e os nomes dos arquivos permanecem como foram escritos.\n\n## 2.5.1 · 21/12/2026\n\n- Em **Início → Lançamentos**, todos os cartões ficam em cores, inclusive os da Wishlist.\n- O cabeçalho das coleções mostra a contagem do acervo sem a linha da Wishlist. A sacola continua nos cartões dos volumes.\n\n## 2.5.0 · 21/12/2026\n\n- Sinopses manuais em obras e coleções. O Diagnóstico permite escrever, adiar ou exportar as pendências. A atualização mantém os textos salvos.\n- Edições da JBC com capas por ISBN e títulos curtos nos volumes da CLAMP Premium Collection.\n\n## 2.4.3 · 21/12/2026\n\n- O coração rosa acompanha o tamanho e o alinhamento da estrela nos cartões, com ou sem a sacola.\n\n## 2.4.2 · 21/12/2026\n\n- O coração antes de **Início** alterna entre o seu acervo e os dois juntos. Marque o que é dela na ficha ou no cadastro.\n- Cada coleção pertence a uma pessoa. O coração da coleção vale para as obras atuais e futuras. **Da Estante** mostra só as obras do mesmo acervo. Autores em comum continuam visíveis.\n- Para mudar o coração de uma única obra, retire-a em **Organizar** e salve. A ficha conserva a marca até você alterá-la.\n- O filtro acompanha consultas, sorteios, textos e estatísticas. Para manter notas e resenhas diferentes do mesmo título, cadastre uma ficha por pessoa.\n- Na coleção, o **+** abre **Da Estante**, **Nova Obra** e **Em Lote**. A lista numerada à esquerda do **+** serve apenas para reordenar ou retirar obras. A posição aparece junto do nome da coleção, como **• 1/3**.\n- O cabeçalho da coleção dispensa o atalho **Próximo**. Para registrar um episódio, use o **+** da obra ou o círculo do episódio na temporada.\n- Os corações são rosa, inclusive nas avaliações de autoria. O idioma fica na ficha e sai dos cartões da Estante.\n- A documentação reúne o uso diário, a verificação e as novidades. Os atalhos estão no [[Sistema/Guia de uso|Guia de uso]].\n\n> [!abstract]- Versões anteriores\n> ## 2.3.0 · 21/12/2026\n>\n> - Toque nas estrelas acima de uma temporada para avaliá-la. A média da obra considera apenas as temporadas avaliadas, com o mesmo peso para cada uma. A nota antiga passa para as temporadas existentes.\n> - A primeira abertura aplica correções às fichas compatíveis no próprio aparelho. Uma cópia local das propriedades permite desfazer as correções em **Sistema → Backup e Recuperação**.\n> - O Diagnóstico usa dados locais de edição, idioma e sinopse antes da pesquisa online. O lote confere as obras antes das coleções, respeita os adiamentos e mantém as escolhas manuais.\n> - O botão **Idiomas** fica na linha da busca. A seleção de idiomas mostra também as fichas com outros campos ausentes.\n>\n> ## 2.2.2 · 21/12/2026\n>\n> - **Diagnóstico → Exportar** mostra uma prévia. Copie o texto ou salve um TXT no vault. Você pode limitar a lista aos avisos visíveis ou selecionados e omitir os títulos.\n> - Cada obra fica em uma coleção. Confira a origem e o destino antes de transferir. Na Estante, a obra aparece uma vez. Vínculos antigos ficam preservados até a sua escolha.\n> - Na ficha da coleção, **Da Estante**, **Organizar** e **Em Lote** dividem a mesma linha. O acervo distingue volumes na Wishlist de volumes sem ficha.\n> - **Publicação** separa o andamento editorial do seu progresso. **Importar até** define o intervalo a cadastrar. A coleção pode crescer até que você informe o total final ou ele seja confirmado.\n> - O idioma automático considera a edição para leitura e o idioma original para obras audiovisuais. **Diagnóstico → Idiomas** reúne as revisões. Jogos ficam fora dessa verificação.\n>\n> ## 2.2.1 · 21/12/2026\n>\n> - A prioridade de músicas e álbuns fica restrita às buscas desses formatos. Nas buscas gerais, resultados com título e autoria coincidentes em catálogos independentes ganham destaque. Entre edições equivalentes, a busca por título prioriza as já lançadas. Em **Outro**, confira o formato de origem no cartão antes de escolher.\n>\n> ## 2.2.0 · 21/12/2026\n>\n> - Em uma coleção, use **Adicionar da Estante** para buscar e selecionar várias obras existentes. A mesma ficha pode participar de coleções diferentes e manter um histórico único.\n> - **Organizar** permite mudar a ordem e retirar obras. O **+** da ficha também oferece cadastro individual e em lote.\n> - As coleções aceitam mídias diferentes. A Estante agrupa as obras nas abas correspondentes e calcula a porcentagem da seleção por mídia. A ficha mantém a visão completa.\n> - **Completar Wishlist** usa a coleção aberta. Uma adaptação em outro formato deixa de concorrer à vaga de um volume. Quando houver dúvida entre edições compatíveis, você pode vincular a existente, criar outra ficha ou pular.\n> - O cadastro e o Diagnóstico conferem melhor autoria, formato, edição, ano e plataforma. O lote distingue resultados completos e parciais e atualiza a contagem de avisos. A busca de sinopses prioriza a premissa e preserva texto pessoal.\n>\n> ## 2.1.1 · 21/12/2026\n>\n> - A seta circular limpa a busca e restaura a ordem e os filtros salvos para a aba atual. Os seletores ficam cinza sempre que o valor coincide com a preferência. Só as alterações temporárias ganham destaque.\n> - Em Preferências, quatro campos dividem a mesma linha no iPad e formam duas duplas quando a janela fica estreita. A busca do Diagnóstico voltou ao tamanho dos controles do painel.\n> - O seletor de autoria da Estante acompanha a busca, os favoritos, a situação e o agrupamento de coleções. Também considera os resultados das páginas seguintes.\n> - O Diagnóstico preserva a busca ao reverificar, adiar e reativar. Se a gravação falhar, o aviso mantém o estado anterior. As verificações incluem problemas no cabeçalho e nos dados de registros do histórico.\n> - O botão + de uma coleção aproveita os dados dela e sugere a primeira posição livre. A importação reconhece mais nomes de colunas e distingue números no título de jogos da numeração de volumes.\n> - A edição de episódios preserva o progresso anterior e atualiza os títulos automáticos. Um editor antigo preserva o rascunho mais recente. A recuperação identifica cópias com JSON danificado e informa quando existe outra versão disponível.\n>\n> ## 2.1.0 · 21/12/2026\n>\n> - A Estante e Autores usam as mesmas seis abas. Os filmes de anime ficam em Anime. As séries e minisséries das demais produções ficam em Filmes. A classificação vale também para novos cadastros.\n> - A Estante ganhou ordem por tipo, filtros que acompanham o formato e preferências independentes por aba. As fichas de anime mostram títulos completos sem acrescentar números de volume.\n> - O Diagnóstico mostra problemas que permitem correção. Os dados desconhecidos ficam em branco. O relógio adia avisos de obras e autores. A lua do Início abre a Cronologia de hoje.\n> - A situação da obra basta para acompanhar o que assistir. Saíram o botão e o filtro da lista adicional. A Wishlist de compras e os favoritos continuam independentes.\n>\n> ## 2.0.15 · 21/12/2026\n>\n> - Nas coleções de anime, o cabeçalho conta títulos e a seção **Ordem para assistir** reúne as obras na sequência cadastrada.\n> - As fichas individuais, a busca e a Estante preservam os títulos completos. O campo **Ordem** define a posição na coleção, independentemente dos episódios e das temporadas.\n>\n> ## 2.0.14 · 21/12/2026\n>\n> - A opção **Por Autoria** na Estante e em Coleções ordena pelo primeiro nome exibido no cartão, depois pelo título. Ao separar os volumes de uma mesma autoria, a Estante respeita a numeração da coleção.\n> - Para abrir uma aba nessa ordem, escolha **Por Autoria** em **Sistema → Preferências**. As escolhas já salvas continuam valendo.\n>\n> ## 2.0.13 · 21/12/2026\n>\n> - Os cartões de coleção mostram a autoria centralizada sob o título na Estante e em Autores. O marcador e a contagem do acervo saíram dos cartões.\n> - Na aba Coleções, cada cartão tem uma única barra de progresso. Para ver os volumes que você tem e os que faltam, abra a ficha da coleção.\n>\n> ## 2.0.12 · 21/12/2026\n>\n> - Obras e coleções pendentes ficam mais coloridas, com 20% de cinza. As pausadas mantêm 50%. Wishlist, lançamentos futuros e itens abandonados continuam em cinza total.\n>\n> ## 2.0.11 · 21/12/2026\n>\n> - As capas das coleções ocupam mais espaço no mesmo cartão. Os volumes de trás mantêm uma leve inclinação.\n> - O marcador ao lado da autoria mostra quantos volumes você tem. A barra continua indicando o progresso em porcentagem.\n> - As estrelas acima da capa mostram a média dos volumes avaliados. Abra a ficha para ver a nota em números.\n>\n> ## 2.0.10 · 21/12/2026\n>\n> - Na Estante e nas fichas de autores, os cartões de coleção mostram a autoria abaixo do título. Pendente fica centralizado, como nas obras avulsas.\n> - As barras de progresso mostram a porcentagem da coleção, incluindo volumes parcialmente lidos. A ficha preserva as contagens exatas. O acervo continua disponível na ficha e na aba Coleções.\n>\n> ## 2.0.9 · 21/12/2026\n>\n> - As coleções separam acervo e progresso. A barra considera a parte já lida de cada volume e a situação acompanha os registros, as pausas e os lançamentos. **Em dia** indica que a leitura alcançou a publicação.\n> - Na Estante agrupada, o filtro de situação considera a coleção inteira. A aba Coleções também aceita esse filtro.\n> - Com várias mídias selecionadas, o Oráculo exibe camadas com um degradê das cores escolhidas.\n>\n> ## 2.0.8 · 21/12/2026\n>\n> - O seletor de mídia fica mais perto da órbita. A grade de **Todas as Mídias** fica cinza e a órbita permanece dourada. Cada mídia mantém seu ícone e sua cor.\n> - O seletor, a janela do Oráculo e os atalhos do painel usam nomes acessíveis sem repetir os rótulos ao passar o ponteiro.\n>\n> ## 2.0.7 · 21/12/2026\n>\n> - A **Estante** agrupa os volumes de cada coleção no mesmo cartão usado em **Autores**. Toque no ícone de livros à esquerda de **Buscar Obra** para alternar entre coleções e volumes. A escolha fica salva.\n> - A busca e os filtros continuam encontrando volumes individuais. O botão **Ver Mais** conta cada coleção uma vez.\n>\n> ## 2.0.6 · 21/12/2026\n>\n> - O seletor à esquerda do Oráculo guarda as mídias escolhidas. Use a órbita para sortear entre elas. A opção **Todas as Mídias** restaura o sorteio geral.\n> - Fichas de estúdios, empresas e coletivos exibem um prédio. Fichas pessoais mantêm a silhueta.\n> - Obras pendentes e pausadas ficam com 50% de cinza. Obras abandonadas, na Wishlist ou com lançamento futuro ficam em cinza total. Obras em andamento e concluídas mantêm suas cores.\n>\n> ## 2.0.5 · 20/12/2026\n>\n> - Em **Autores**, pessoas falecidas aparecem em cinza na lista e na foto da ficha. O carregamento da imagem preserva o efeito.\n> - Empresas, estúdios e coletivos mantêm as cores da marca mesmo após o encerramento.\n>\n> ## 2.0.4 · 20/12/2026\n>\n> - Em **Autores**, **Quadrinhos** reúne mangás, quadrinhos, graphic novels e webtoons. **Jogos** vem antes de **Outros** e inclui jogos de tabuleiro.\n> - A busca e as contagens seguem a aba selecionada. Os formatos das obras e a organização da Estante permanecem iguais.\n>\n> ## 2.0.3 · 20/12/2026\n>\n> - Autores reúne Livros, Mangás, Quadrinhos, Filmes, Anime e Outros. Filmes de anime ficam em Anime. A pesquisa, as contagens e as preferências acompanham a aba selecionada.\n> - Três fichas de desenvolvedoras passam a usar os logotipos locais sem a moldura decorativa. O painel verifica as duas imagens antes da troca e mantém os anexos anteriores. Capas personalizadas permanecem como estão.\n>\n> ## 2.0.2 · 20/12/2026\n>\n> - A sacola da Wishlist mostra a loja antes de abrir o link. Jogos com versão para PC abrem na Steam, inclusive quando a ficha indica um console. Para os demais jogos, a Amazon BR pesquisa mídia física e plataforma. Os outros formatos continuam na Amazon BR.\n> - As fichas exibem a biografia logo abaixo das avaliações. A galeria mostra o título e a resolução de cada imagem.\n> - Os logotipos de desenvolvedoras aparecem inteiros, com margem e contraste ajustados à arte. As fotos pessoais conservam o enquadramento.\n> - O painel guarda uma cópia local das fichas afetadas antes de limpar campos automáticos antigos no acervo revisado. Os relatórios da versão 2.0 preservam os links internos e os ISBNs.\n>\n> ## 2.0.1 · 20/12/2026\n>\n> - O + do Início abre Adicionar com seis opções diretas. Nas abas especializadas, o mesmo botão mantém o atalho próprio de cada área.\n> - Os atalhos de registro passaram para o menu de criação.\n> - Na Obra em Foco, em Continuar e na ficha de uma série, o ✓ permite confirmar o primeiro episódio em aberto. O painel confere o progresso ao gravar e preserva o registro com comentário.\n> - Ajustes nos filtros de situação das obras.\n> - O Oráculo, o atalho de progresso e o botão Próximo da coleção compartilham a ordem dos volumes. Uma lacuna, uma edição indisponível ou um volume de compra pendente interrompe a sugestão.\n>\n> ## 2.0.0 · 20/12/2026\n>\n> - Acompanhamento de episódios e obras em andamento.\n> - O atalho para trocar o foco passa a ⌘ ⇧ L. A busca da Estante aceita títulos alternativos. O Oráculo evita estreias futuras, itens de compra e volumes posteriores ao primeiro ainda pendente.\n> - Sinopses automáticas mais curtas. O editor mostra a contagem de caracteres e permite encurtar ou desfazer antes de salvar.\n> - Diagnóstico com busca, filtros, seleção do que está visível e verificação de créditos, datas, ISBN, episódios e acervo. Sugestões armazenadas aguardam confirmação no relatório.\n> - As atualizações de episódios respeitam títulos já preenchidos. Os registros preservam a indicação de data estimada. A revisão de autoria aproveita vínculos inequívocos do próprio acervo.\n> - Empresas e coletivos usam rótulos de fundação e encerramento. A ficha distingue progresso de 100% e objetivo de platina.\n> - Ajustes para toque, contraste de marcas, teclado e redução de movimento. Os guias reconhecem versões anteriores conhecidas e preservam personalizações locais.\n>\n> ## 1.7.35\n>\n> - Cartões e retratos de autores falecidos em cinza, com cor ao passar o cursor, focar pelo teclado ou pressionar.\n>\n> ## 1.7.34\n>\n> - Autoria de animes e filmes de animação por créditos originais, títulos alternativos e versões.\n>\n> ## 1.7.33\n>\n> - Diagnóstico com seleção unificada, correções em lote e busca de autoria por mídia.\n>\n> ## 1.7.32\n>\n> - Rótulos de autoria e produção por formato no cadastro, edição, coleções e importação.\n>\n> ## 1.7.31\n>\n> - Autoria da obra original em animes e adaptações de séries.\n>\n> ## 1.7.30\n>\n> - Padronização de editoras e ajustes na busca por formato.\n>\n> ## 1.7.29\n>\n> - Ajustes de tela para celulares e melhorias no preenchimento inteligente.\n>\n> ## 1.7.28\n>\n> - Animes têm campos separados para Autor e Editora ou Estúdio. Atualizar episódios preserva a autoria.\n>\n> ## 1.7.27\n>\n> - Lançamentos mostra quantos dias faltam quando a data está completa.\n>\n> ## 1.7.26\n>\n> - Obras futuras recuperam a cor ao passar o cursor, receber foco pelo teclado ou pressionar o cartão.\n>\n> ## 1.7.25\n>\n> - Lançamentos com capas e datas para todas as mídias. Obras futuras em cinza fora da seção. Acervo restrito a livros, quadrinhos impressos e jogos.\n>\n> ## 1.7.24\n>\n> - Rolagem · atualizações adiadas durante a rolagem e em abas ocultas, carregamento incremental na Estante e em Autores e menos medições no Diário.\n>\n> ## 1.7.23\n>\n> - Filtros da Ludoteca alinhados à busca, com Favoritos e Limpar filtros na margem direita.\n>\n> ## 1.7.22\n>\n> - Marcação individual de episódios, engrenagem de edição e botão de nova temporada à direita. Preferências reorganizadas e indicadores centralizados.\n>\n> ## 1.7.21\n>\n> - Lápis acima do + na lateral da temporada. Toque no cabeçalho para expandir ou recolher.\n>\n> ## 1.7.20\n>\n> - Criação e edição de temporadas e nomes de episódios sem registrar progresso.\n>\n> ## 1.7.19\n>\n> - Foco e registro de progresso lado a lado com os dados da temporada, como em Continuar.\n>\n> ## 1.7.18\n>\n> - Preferências independentes por estante em Estante e Autores.\n> - Progresso total no título de Temporadas e registro pelo ícone de cada temporada.\n> - Resenha em toda a largura da ficha, com aba visível apenas quando há texto.\n>\n> ## 1.7.17\n>\n> - Temporadas em cartões expansíveis, aba Resenha e indicadores centralizados nas fichas.\n>\n> ## 1.7.16\n>\n> - Exemplos dos 19 formatos, seis plataformas e históricos vinculados.\n>\n> ## 1.7.15\n>\n> - Coleções concluídas usam a capa do primeiro volume por padrão.\n>\n> ## 1.7.14\n>\n> - Temporadas expansíveis, episódios, progresso global e avanço automático em séries, minisséries e animes. Autoria de anime por estúdio.\n>\n> ## 1.7.13\n>\n> - Corrigido o espaço dos filtros em Autores. Preferências de estante para Autores e formatos de Coleções sincronizados com as abas.\n>\n> ## 1.7.12\n>\n> - Filtros por estante na aba Autores.\n>\n> ## 1.7.11\n>\n> - Busca ampliada de filmes e resultados progressivos na Importação Inteligente. Cartões sem progresso mensurável mostram apenas a situação.\n>\n> ## 1.7.10\n>\n> - Importação com mais catálogos de filmes, séries, jogos e áudio, títulos alternativos e busca por criador e ano.\n>\n> ## 1.7.9\n>\n> - Busca por autor e título combinados, sinopses automáticas, Google Imagens em capas e ajuste no cadastro manual.\n>\n> ## 1.7.8\n>\n> - A importação ajusta títulos, autoria e editoras em caixa alta. O Diagnóstico acompanha prévias de sinopse por ficha.\n>\n> ## 1.7.7\n>\n> - Autores japoneses com nomes invertidos compartilham o mesmo cartão e a lista de obras.\n> - Sinopses em prévia podem ser salvas na ficha e aparecem separadas dos alertas.\n>\n> ## 1.7.6\n>\n> - Importação Inteligente de autores e editor único para Diário e Cronologia.\n> - Diagnóstico confere sinopses no arquivo. Recorte de capas exclusivas em JPEG mantém o mesmo arquivo.\n>\n> ## 1.7.5\n>\n> - Limpar Filtros disponível em todas as abas com filtros, sem alterar as preferências salvas.\n>\n> ## 1.7.4\n>\n> - O botão + da navegação acompanha a aba aberta. Foram removidos os botões repetidos nos filtros.\n>\n> ## 1.7.3\n>\n> - Vinculação de obras avulsas na criação, importação e inclusão em lote de volumes.\n> - Importação Inteligente por padrão em Adicionar Obra e Nova Obra.\n>\n> ## 1.7.2\n>\n> - Resolver busca e salva dados pendentes em um toque, sem formulário intermediário.\n>\n> ## 1.7.1\n>\n> - Escolha da edição no Diagnóstico antes de salvar dados pendentes.\n> - Busca mais flexível por título, subtítulo e volume.\n> - Remoção de Links de Compra dos Sistema. A Wishlist continua na Estante.\n>\n> ## 1.7.0\n>\n> - Diagnóstico com correção direta de campos, busca de dados, capas e alerta de volume repetido.\n> - Revisão da busca por autoria, de notas decimais e do progresso das coleções.\n> - Guias padrão atualizados com preservação de edições pessoais.\n>\n> ## 1.6.66\n>\n> - Autores recebem preenchimento automático. Diagnóstico identifica fichas ausentes e dados incompletos.\n> - Idioma compartilhado entre coleção e volumes, com opção individual. Sinopses em inglês quando faltar uma correspondência em português para edições em inglês.\n> - ⌘ ⇧ L troca a obra em foco. ⌘ ⇧ R considera a obra, a coleção ou o foco. O Início perdeu o filtro isolado de favoritos.\n> - Revisão dos guias e dos atalhos.\n>\n> ## Mudanças desde 1.4.0\n>\n> Importação Inteligente, perfis de autoria, links de compra, diagnóstico em lote com adiamento, situação Pendente e cartões compactos no Início e no Diário.\n>\n> ## 1.4.0\n>\n> Abra Preferências para usar os três controles de manutenção.\n>\n> - **Atualizar Catálogo** busca ISBNs brasileiros e links de capa de DarkSide, Pipoca & Nanquim, Antofágica, Rocco, Grupo Record, HarperCollins Brasil, Aleph, Sextante e Veneta. Acrescenta edições inéditas por ISBN. As consultas são manuais, sem calendário obrigatório. Uma consulta mensal é suficiente para uso casual. Fechar a janela durante a consulta cancela a coleta. A cobertura depende das páginas públicas consultadas e pode ser parcial. As imagens continuam dependendo da internet, exceto as duas capas já armazenadas. Nenhuma obra é cadastrada na Estante.\n> - **Verificar Atualizações** consulta o arquivo público main/version.json do GitHub. O campo aceita usuário/repositório. Se houver versão superior, abra as versões no GitHub. A publicação e a instalação dependem de ação manual. Nenhum código remoto é executado pela consulta.\n> - **Backup e Recuperação** permite criar uma cópia dos plugins e do estilo, restaurar o último conjunto diferente ou recuperar o catálogo anterior. Reinicie após restaurar o sistema. O instalador também salva os arquivos que substitui. Restaure apenas cópias confiáveis. Histórico de leitura, fichas, preferências e documentação ficam fora da restauração. Mantenha um backup separado do vault para proteger esses dados.\n>\n> O índice fica na pasta de configuração do vault em phantasmagoria-catalogo.json, com cópia .bak. No primeiro início, mantenha o instalador na raiz até a importação terminar.\n>\n> ## 1.3.4\n>\n> Na Visão Geral, a autoria aparece em verde-água acima dos dados da edição. Cada nome abre seu perfil. Uma linha vertical separa os nomes lado a lado.\n>\n> ## 1.3.3\n>\n> Cofre completo. Validação de datas por calendário, inclusive anos bissextos. O instalador preserva os guias locais divergentes e identifica quais foram mantidos. O código e a configuração de versão continuam sujeitos à verificação.\n>\n> ## 1.3.2\n>\n> Índice brasileiro local para busca por título ou ISBN. Colar Edição permite revisar dados recebidos em JSON. Filtragem de títulos em serviços internacionais e verificação da versão instalada em disco para atualizações futuras.\n>\n> ## 1.3.1\n>\n> Busca por título com autoria em capas e cadastro assistido. Conferência da ficha na Pipoca & Nanquim e filtro de resultados irrelevantes da Wikipédia. A edição de A Lagarta pode ser localizada mesmo sem conexão.\n>\n> ## 1.3.0\n>\n> Busca unificada com prioridade para edições brasileiras. O código de barras pesquisa pelo título ou valida ISBN-10 e ISBN-13. A seleção da edição oferece prévia e recorte quando há imagem disponível. O acervo permanece intacto.\n>\n> ## 1.2.9\n>\n> Cofre completo para o primeiro uso. Removida a criação automática de fichas. Rascunhos separados da fase de testes. Exclusões limpam as referências de foco, favoritos e recentes. Guias atualizados para o acervo vazio.\n>\n> ## 1.2.8\n>\n> Ações da faixa com fundo fixo e busca por autoria com lupa.\n>\n> ## 1.2.7\n>\n> O ícone de autoria também remove o filtro. A busca mostra o nome selecionado. Continuar mostra todas as obras em andamento. A capa ganha opacidade total no destaque e as ações acompanham o Oráculo.\n>\n> ## 1.2.6\n>\n> Filtro por autoria na Estante, ordenação por progresso e acervo, busca fixa na lista de autores e ajustes da faixa em foco.\n>\n> ## 1.2.5\n>\n> Situações unificadas para todas as mídias. Ajustes nos filtros, nas ações da faixa e nos favoritos do Diário.\n>\n> ## 1.2.4\n>\n> Ordenação por data e formato no Diário e na Cronologia. Botões da faixa no estilo do Oráculo. Padronização dos rótulos e tratamento de registros antigos de vídeo.\n>\n> ## 1.2.3\n>\n> Filtro e ordenação por formato em Coleções, Diário e Cronologia. Datas de lançamento na faixa e na ficha, datas discretas nos cartões, alinhamento de Coleções e ações no canto inferior direito.\n>\n> ## 1.2.2\n>\n> Oráculo fixo, lançamentos completos, preferências compactas, resumo abaixo das ações, contadores por obra e busca de ISBN por edição.\n>\n> ## 1.2.1\n>\n> Eco em largura completa, Oráculo direto, dados sem capa, lote compacto e novas fichas de teste. Estatísticas concentra a atividade.\n>\n> ## 1.2.0 · 19 de dezembro de 2026\n>\n> Ecos, Oráculo, Memórias do ano, lançamentos da Wishlist, autorias automáticas, favoritos, coleções em lote e cadastro assistido. Fichas de teste integradas ao acervo comum.\n>\n> ## 1.1.2 · 19 de dezembro de 2026\n>\n> - A aba Estante abre em Todas, sem filtros.\n>\n> ## 1.1.1 · 19 de dezembro de 2026\n>\n> - Lupa integrada, ações compactas e mais resultados na busca unificada. Plataformas diretamente no menu de formatos da Ludoteca. Moldura automática para imagens quadradas no ajuste da capa.\n>\n> ## 1.1.0 · 19 de dezembro de 2026\n>\n> - A busca de capas começa só com o título. A galeria agrupa imagens por formato e indica a resolução.\n> - Removidos Google Books e o menu de categorias do iTunes. Consultas independentes, pausa após limite do catálogo e descarte de respostas antigas.\n> - Mantidos recorte, importação local, exemplos e testes.\n>\n> ## 1.0.0 · 19 de dezembro de 2026\n>\n> - Busca de capas no vault, no dispositivo e em catálogos online. Enquadramento, zoom e arquivo JPEG local. Removido o link externo da obra.\n> - Progresso e situação preservados ao corrigir sessões anteriores. Proteção de subtítulos em comentários. Rascunhos ampliados e aviso de conflito.\n> - Busca no corpo das notas, resenhas na Cronologia e acesso à sessão. Filtros combinados, estados dos jogos, verificação de volumes e visitas recentes.\n> - Estatísticas pessoais por padrão. Exemplos preservados, cópia pessoal e diagnóstico com testes locais. Guias revisados.\n>\n> ## 0.16.2\n>\n> Removidos a linha lateral e o recuo das notas do Diário.\n>\n> ## 0.16.1\n>\n> A descrição da coleção segue o mesmo estilo centralizado e discreto do resumo de cada obra.\n>\n> ## 0.16.0\n>\n> Ações na borda inferior da faixa, resenha completa de exemplo no Diário e seis plataformas na Ludoteca.\n>\n> ## 0.15.0\n>\n> Resenhas no Diário, prévias expansíveis, ações alinhadas com o título e filtro de plataforma na Ludoteca.\n>\n> ## 0.14.0\n>\n> O Diário reúne anotações e registros comentados. A faixa abre a ficha e a lupa troca o foco. As capas padrão usam a paleta das Estatísticas.\n>\n> ## 0.13.0\n>\n> Histórico compacto, lápis alinhado, comentário direto e ajustes de proporção no calendário, nas ações do Início e nos emblemas.\n>\n> ## 0.12.0\n>\n> Ações em ícones no Início, lua em duas linhas, períodos com duração, coleções com emblemas, links coloridos no Diário e escrita direta no Histórico.\n>\n> ## 0.11.0 · 19/12/2026\n>\n> Busca na Cronologia, períodos com atalhos, seletor integrado ao destaque, calendário lunar, coleções compactas, ícones visuais, linha contínua e rodapés uniformes.\n>\n> ## 0.10.0 · 18/12/2026\n>\n> Início com capa íntegra, data e atualizações recentes. Coleções com ícones, dias mais distintos na Cronologia e rascunhos locais para notas e resenhas.\n>\n> ## 0.9.0 · 18/12/2026\n>\n> - Início com retomada, progresso rápido e entrada recente. Cabeçalho completo e foco pesquisável em todo o painel.\n> - Estantes com busca, ordenação e seletores cinza. Coleções com capas e dois indicadores.\n> - Diário filtrável em largura inteira e Cronologia por evento, dia ou intervalo.\n> - Exclusão com confirmação, botão Escrever Resenha e ajustes de contraste nas estatísticas.\n>\n> ## 0.8.0 · 18/12/2026\n>\n> - Barra da Estante com posições estáveis. Listas com fundo violeta e seta. Ordenação por título, nota e atividade nas estantes sem filtro de posse.\n> - Negrito e itálico em linha, atalhos de edição e cartões de anotação compactos.\n> - Resenha opcional na ficha. Anotações e citações permanecem na aba própria.\n> - Filtro por meses ou anos, gráficos em largura inteira e notas com precisão de meia estrela. Podcasts em laranja e Vídeos em vermelho.\n>\n> ## 0.7.0 · 18/12/2026\n>\n> - Estante dividida em Biblioteca, Cinemateca, Ludoteca e Fonoteca. Filtros de posse apenas em Biblioteca e Ludoteca.\n> - Fichas com ações na barra, títulos ao lado das capas, lápis sem moldura e dados em colunas. Estrelas centralizadas na borda, estados coloridos e arcos sem porcentagem interna.\n> - Acervo e Leitura por coleção. Temporadas com totais próprios, platina opcional e anotações vinculadas ao Histórico.\n> - Estatísticas por período e acervo, mapa de atividade e gráficos de distribuição.\n>\n> ## 0.6.0 · 18/12/2026\n>\n> - Título central no cabeçalho, ações quadradas na borda direita e resposta ao toque, foco e ponteiro.\n> - Histórico com hora, posição, comentário, revisita e fixação. Medidores circulares por obra e coleção.\n> - Registro Rápido na Home e estatísticas por período.\n>\n> ## 0.5.0 · 18/12/2026\n>\n> • Configurações na engrenagem, subtítulo livre, ações agrupadas e documentação ao final. Divisórias com o + junto ao título.\n> • O lápis e o título abrem o editor da ficha. O botão + registra progresso na visão geral e no histórico. Dentro de Anotações, ele cria anotação ou citação.\n> • Histórico com cartões em ordem decrescente e edição individual. A situação exibida acompanha o registro mais recente por data. A edição da ficha não cria eventos.\n> • Formulários compactos com colunas adaptáveis, rolagem vertical e ações fixas. Correção do título repetido. Novos atalhos e leitura das anotações em cartões.\n> • Atualização por nota a partir da 0.4.0. O próximo instalador pode reconhecer pacotes já aplicados após reinício.\n>\n> ## 0.4.0 · 18/12/2026\n>\n> Fichas passam a abrir em abas nativas reutilizáveis. A Home mantém suas abas internas e filtros. Corrigida a cor do texto ativo, antes bloqueada pelo estilo inline dos botões. Divisórias em maiúsculas, criação pelo + da seção, nove capas de reserva e filtro de situação. O símbolo permanece. Arquivo de Ecos é o subtítulo inicial, alterável em Sistema. Incluídos dois exemplos e leitor de notas instaladoras com teste local.\n>\n> ## 0.3.0 · 18/12/2026\n>\n> Adotado Title Case para os rótulos, preservando a grafia de obras e textos pessoais. Restaurado Minimal Flexoki escuro com moldura colorida e fundo #100F0F. Substituído o hexagrama por um olho geométrico lilás. Início volta a ser a tela principal. Nova navegação interna com sete abas, seletor de obra em foco e menu de criação.\n>\n> Fichas com Visão Geral, Histórico e Anotações. Citações junto às notas. Coleções com volumes individuais. Vídeos e Podcasts separados, mangás em Quadrinhos. Adicionados 18 arquivos Markdown de exemplo e dez capas vetoriais originais. Sistema inclui documentação e alternância reversível dos exemplos.\n>\n> Compatibilidade com as chaves de leitura da versão 0.1. O campo collection relaciona volumes e o campo work relaciona anotações. Dados antigos não recebem automaticamente coleções ou histórico retroativo.\n>\n> ## 0.2.0 · 18/12/2026\n>\n> Estante com capas, categorias, avaliações em meias estrelas, filtros Tenho e Wishlist. Propriedades em inglês, rótulos em português. Interface de teste sem conteúdo inicial. O tema padrão e o fundo azulado desta versão foram substituídos na 0.3.\n>\n> ## 0.1.0 · 18/12/2026\n>\n> Primeira separação do Pandemonium. Remoção dos dados de RPG na cópia. Criação do painel, registros simples, navegação, verificação de links e leitura compacta.\n"],"Organização":["5842b58ecf5bf9a5cdb025ba11c595a40e3504de2081ea45412aad279e027af9","# Organização · 2.11.0\n\nOs pacotes do ChatGPT usam `phantasmagoria/1`. As imagens são baixadas antes da gravação. Posse, pessoa e consumo são independentes. Sem dados de consumo, a obra começa Pendente. O consumo entra no Histórico. Você pode começar sem saber a posição. Para conclusões sem dia exato, a prévia indica datas estimadas. O ano informado prevalece. Sem ele, vale a data de lançamento a partir de 2015. Para lançamentos anteriores, a estimativa fica entre 2015 e 2025. A reimportação protege o histórico, as capas existentes e as escolhas pessoais. Em uma coleção em publicação, toque na quantidade publicada para ver as seis contagens. Anunciados inclui publicados. O lançamento não registra compra nem leitura. Transferências entre coleções do mesmo acervo exigem confirmação. A cópia de reversão fica em `.obsidian` no próprio aparelho.\n\nPara importar sinopses que você já escreveu, inclua a coluna **Sinopse** na planilha ou o campo `summary` em JSON. Se preferir escrever depois, deixe o campo vazio.\n\n## Arquivos\n\n- [[Phantasmagoria]] abre o painel. `Obras`, `Autores` e `Coleções` guardam as fichas. As anotações ficam em `Diário/_Annotations` e as imagens em `Anexos`.\n- Renomeie e mova fichas pelo Obsidian com o painel ativo. Preserve os marcadores `ph6` nas sessões do histórico. Eles identificam registros e guardam o progresso.\n- O coração da ficha usa `partner240`. O filtro geral usa `includePartner240` nas preferências. Cada coleção e todas as suas obras pertencem ao mesmo acervo. Ao sair da coleção, a obra conserva esse vínculo com a pessoa. Autores podem ter obras nos dois acervos.\n- Cada obra guarda a resenha em `review`, a nota em `rating` e as notas por temporada em `seasonRatings230`. Os vínculos usam `collection` na obra e `work` nas anotações.\n\n## Importação\n\nEscolha **Importar em Lote**. Para distinguir adaptações, indique o formato. Para um longa de anime, use **Filme de anime**. Em edições impressas, confira idioma, editora, volume e ISBN.\n\nSepare coautorias com ponto e vírgula. Em séries, use **Episódios** para a temporada. Em coletâneas de filmes ou jogos, use **Ordem** para a sequência. Reserve **Total final** para séries já encerradas.\n\nOs rascunhos ficam no aparelho até você salvar. Para incluir o conteúdo em uma cópia do vault, salve primeiro.\n\n[[Sistema/Guia de estilo|Padrão das fichas]] · [[Sistema/Guia de uso|Guia de uso]]\n"],"Guia de uso":["c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","# Guia de uso · 2.11.0\n\nEm autorias, marque **Sem retrato** (ou **Sem logotipo** para organizações) no editor ou no Diagnóstico quando não existir imagem identificável. Desmarque para reabrir a pendência; escolher uma imagem desvincula a marcação. Isso não apaga anexos.\n\n## Registro Rápido e ChatGPT\n\nEm **+ → Registro Rápido**, digite um título para registrar uma conclusão ou use **Copiar Pedido** para preparar fichas no ChatGPT. Cole o JSON recebido no mesmo campo ou toque em **Abrir JSON**. Você pode dizer “li este ano” ou “parei na metade”. Confira o acervo, a posição e as datas na prévia. Após importar, edite cada registro no **Histórico** da obra. Em capas com aviso, marque **Usar Esta Capa** se quiser guardá-la. Para trocar dados já preenchidos, use **Corrigir Fichas**. Selecione obras ou todos os volumes da coleção, escolha os campos e toque em **Gerar Pedido → Copiar Pedido**. Para desfazer o último pacote, use a seta no Registro Rápido. Se já editou as fichas, o painel protege suas mudanças.\n\nEscreva ou cole a sinopse no campo **Resumo** ao criar ou editar uma obra ou coleção. Pode deixar em branco. O Diagnóstico permite voltar a ela depois. A busca de dados de edição preserva o seu texto.\n\n## O coração\n\n- **Na ficha**, toque no coração ao lado da estrela para marcar uma obra avulsa ou uma coleção como dela. O coração fica rosa. A estrela continua indicando um favorito.\n- **No painel**, ligue o coração à esquerda de **Início** para ver os dois acervos juntos. Desligue para ver apenas o seu. Ao marcar uma ficha, o painel inclui os dois para você continuar de onde parou.\n- **Para desfazer**, ligue o coração do painel, abra a ficha e retire a marca. O histórico e a avaliação ficam na ficha.\n\nCada coleção pertence a uma só pessoa. Marque o coração na coleção inteira para indicar que é dela. As obras que já estão na coleção e as que você cadastrar nela seguem essa escolha. Ao desmarcar a coleção, todas passam para o seu acervo.\n\nPara dar notas diferentes ao mesmo título, cadastre uma ficha para cada pessoa em **Início → + → Obra**. Marque só a ficha dela. Cada uma guarda sua avaliação, resenha e histórico.\n\nAutores em comum continuam visíveis com o coração desligado. Na ficha de autoria, aparecem só os seus títulos. O filtro também vale para o Diário, o Oráculo e as estatísticas. As notas continuam acessíveis pelos arquivos do Obsidian.\n\n## Ecos no Início\n\nEm **Sistema → Preferências**, escolha **Início** em **Configurar Aba**. Em **Ecos**, selecione **Ocultar** para retirar a seção ou **Mostrar** para trazê-la de volta. A escolha fica salva e os textos continuam disponíveis no Diário.\n\n## Cadastrar e encontrar\n\n1. No **Início**, toque em **+ → Obra**. Busque pelo título ou ISBN. Confira a edição e o formato antes de salvar. Consulte o idioma na ficha. Para anotar uma conclusão passada, escolha **Registro Rápido**.\n2. Na **Estante**, o ícone de livros junto à busca alterna entre coleções e obras avulsas. A seta circular limpa a busca e recupera os filtros salvos em **Sistema → Preferências** para a aba aberta.\n3. Na ficha de uma obra, toque no nome da coleção para abri-la. O indicador **• 1/3** identifica o primeiro de três títulos.\n\n## Filtrar Coleções\n\nEm **Coleções**, escolha a mídia e busque pelo nome da coleção, da obra ou da autoria. A estrela filtra as coleções favoritas. A ordem **Nota** usa a média das obras avaliadas.\n\nUma coleção com mídias diferentes aparece uma vez em **Todas** e em cada aba correspondente. **Tenho** e **Wishlist** exigem pelo menos uma obra que combine com os filtros. A nota, a situação e o progresso valem para a coleção inteira.\n\nEm **Sistema → Preferências → Coleções**, escolha a aba inicial e ajuste cada mídia. A seta circular limpa a busca e a autoria e restaura os padrões da aba aberta.\n\n## Organizar uma coleção\n\nAbra a coleção e toque em **+** no canto superior direito para adicionar obras.\n\n- **Da Estante** mostra apenas obras da pessoa a quem a coleção pertence, mesmo com os dois acervos visíveis. Você pode reunir mídias diferentes. Para transferir uma obra de outra coleção, confirme a troca.\n- **Nova Obra** cria uma ficha ali mesmo. **Em Lote** cadastra um intervalo de volumes.\n\n**Organizar** é a lista numerada à esquerda do **+**. Use as setas para mudar a ordem. Para passar só uma obra de um acervo para o outro, retire-a em **Organizar** e salve. Ela continua na Estante com a marca anterior. Abra a ficha avulsa e mude o coração.\n\nPara uma série **Em publicação**, informe até onde ela já saiu. Ao terminar esses volumes, a leitura fica **Em dia**. Se a série estiver **Encerrada**, informe o total final. Depois do último volume, sem lacunas na leitura, a situação passa a **Concluído**.\n\n## Registrar e avaliar\n\n- A lupa muda a obra em foco. O botão à esquerda do Oráculo escolhe as mídias do sorteio.\n- Na ficha da obra, toque em **+** para registrar o progresso com data e comentário. A pena abre a resenha. As anotações ligadas à obra acompanham seu coração. Você pode marcar ideias e pensamentos avulsos no editor.\n- Em séries e animes, abra uma temporada e toque no círculo do episódio para marcar ou desmarcar. Toque nas estrelas para avaliar uma temporada ou em **Média** para editar várias. Todas as temporadas avaliadas têm o mesmo peso.\n- O **Diário** reúne os textos. A **Cronologia** mostra também as sessões sem comentário.\n\n## Atalhos\n\nPressione **⌘ ⇧ L** para trocar o foco, **⌘ ⇧ R** para registrar progresso ou **⌘ ⇧ E** para editar a ficha. Nos editores, use **⌘ Enter** para salvar e **⌘ B** ou **⌘ I** para aplicar negrito ou itálico. No Windows, use Ctrl no lugar de ⌘.\n\n[[Sistema/Verificação|Corrigir avisos]] · [[Sistema/Organização|Arquivos e importação]]\n\nUma obra abandonada conta como concluída para a situação e o progresso da coleção, sem mudar a situação ou o histórico individual. As obras abandonadas não ocupam segmentos da barra: seu preenchimento e porcentagem consideram somente os demais títulos. Uma coleção encerrada com todas as obras resolvidas fica Concluída; se todas estiverem abandonadas ou a coleção for abandonada manualmente, mantém Abandonada. Em dia exige que as obras disponíveis estejam concluídas, sem lacunas conhecidas de cadastro ou consumo. Pré-vendas e títulos futuros não impedem Em dia; a data de lançamento, quando definida, prevalece.\nNo Diagnóstico, autorias sem vínculo podem ser movidas para a lixeira com confirmação e conferência atualizada dos vínculos; retratos e logotipos são preservados.\n\nNa edição da coleção, o ícone de imagens permite escolher a capa de uma obra vinculada; acompanha mudanças na capa original, sem duplicar arquivos. Se a obra deixar a coleção, volta à apresentação automática.\n\nSem publicação definida, uma coleção fica Concluída quando todas as obras conhecidas estão resolvidas, sem lacunas de cadastro ou total final pendente. Em dia é exclusivo de coleções em publicação: todos os títulos disponíveis devem estar resolvidos; pré-vendas não impedem Em dia. Em coleções sem publicação definida ou encerradas, um título futuro conhecido ainda não resolvido mantém a pendência. Abandonos resolvem a situação, mas são excluídos do numerador e do denominador do progresso visual, inclusive do contador dentro da ficha. Publicação, acervo, cadastro e histórico individual mantêm seus totais. O indicador Concluídos da janela de publicação contabiliza apenas obras realmente concluídas.\n\nAs fichas e os cartões de coleções exibem apenas indicadores de acervo, situação e progresso, sem recados redundantes de itens fora do acervo, lacunas de cadastro ou numeração. A conferência de propriedades e vínculos continua no Diagnóstico e na organização/cadastro. Acervo é independente da situação de consumo: uma obra comprada continua no acervo ao ser abandonada; os formatos sem acervo não são contados como adquiridos.\n\nEm Início, os cartões de Continuar e Lançamentos repartem o espaço de cada linha conforme a largura disponível. Uma última linha incompleta ocupa toda a largura, sem aumentar as capas ou mudar a ordem. No celular, os cartões permanecem em coluna única.\n\nCorreções pessoais por JSON e edição em lote em coleções: acervo, consumo, progresso, datas, notas, favoritos, proprietário e histórico. Prévia obrigatória, confirmação para remover registros e desfazer local. Avaliações coletivas preservam notas anteriores por padrão; a média continua automática. No Diário, a capa volta à coluna esquerda sem encobrir o comentário.\n\nEm modo automático, a capa da coleção é a primeira obra em andamento, já lançada, fora da Wishlist e com imagem válida, seguindo a ordem da coleção. Sem essa condição, usa a primeira capa válida de uma obra já lançada, mesmo que pendente, pausada ou concluída; só recorre a anúncios quando não há capa válida de obra lançada. Sem imagens válidas, usa o marcador da primeira obra em andamento elegível ou da primeira lançada, antes dos anúncios. Avaliações, data de edição da ficha e filtros não mudam essa ordem. A ficha, Estante agrupada, Autores e Coleções usam a mesma seleção. Capas personalizadas e capas escolhidas de componentes continuam prevalecendo.\n\nA pilha de capas mantém a capa principal (automática ou manual) na frente, seguida pelas demais imagens disponíveis na ordem da coleção, sem duplicar a obra principal. Capas ausentes ou genéricas ficam atrás das reais. A ordem das capas secundárias independe dos filtros, notas e progresso.\n- Estatísticas: a nota média e a distribuição das avaliações respeitam o coração e os filtros de mídia e período. Em Tudo, incluem todas as obras avaliadas do acervo visível, mesmo sem histórico; no período selecionado, incluem somente as obras com atividade no período (incluindo cadastros apenas quando esse filtro estiver ativo); a data de edição da nota não interfere. A média tem uma casa decimal, sem modificar os registros de consumo.\n\nInício · Continuar inclui a próxima obra pendente disponível na sequência de uma coleção já iniciada, sem pular lacunas nem mostrar itens da Wishlist. Comprar, abaixo de Continuar, recomenda primeiro o item que impede avançar, depois o seguinte à obra em andamento quando ainda não adquirido, o único item que falta para completar uma coleção encerrada e os favoritos avulsos ou início de coleção favorita. Seis recomendações inicialmente, expansíveis com Ver Mais, sem duplicatas; respeita acervo, coração, ordem, lançamentos e pausas/abandono. Os botões reutilizam os links de compra e Marcar como Tenho, sem alterar consumo.\n\nInício · Comprar mantém as cores como Lançamentos. Continuar e Comprar ganham filtros independentes de mídia com o mesmo seletor do Oráculo, afinidade por autoria calculada com corações e avaliações de obras concluídas de cada proprietário (uma média por coleção), adiamento de 1, 7 ou 30 dias ou até reativar e lista de adiadas à direita do divisor. Afinidade prioriza recomendações da mesma categoria e acrescenta obras avulsas/primeiras obras de coleções disponíveis na Wishlist de autorias com afinidade ≥ 4, sem pular volumes; em Continuar, ordena as próximas obras sem inventar consumo. A ordem Por afinidade também está nas configurações. Afinidade considera os corações da ficha de autoria (70%) e a média de obras concluídas (30%), quando ambas existem. Sem uma das duas avaliações, a outra vale 100%. A média de consumo continua separada por proprietário e ponderada por coleção. O coração é a avaliação compartilhada da própria ficha de autoria. A afinidade é considerada a partir de 4, sem sobrepor a necessidade de continuar, a prioridade de completar coleções ou os favoritos. A ordem Por afinidade em Continuar mantém as obras em andamento primeiro. O foco continua editável no destaque, não nos cartões. Continuar, Comprar e Lançamentos não repetem o formato da obra. Os três cartões usam a mesma hierarquia de título, autoria, linha colorida por mídia e espaçamento; Continuar e Comprar usam autoria e o motivo colorido; durante o consumo, Continuar exibe apenas autoria, contagem compacta (quando aplicável), barra e percentual alinhados; quando não há progresso numérico, exibe “Em andamento” na linha colorida. Preferências ficam no vault, sem alterar fichas, histórico ou acervo.\n\nInício · Continuar, Comprar e Lançamentos exibem somente a autoria, sem a sigla de idioma. Idiomas continuam registrados e visíveis nos demais contextos.\n\nInício · Os relógios de adiamento nos cartões de Continuar e Comprar usam o roxo padrão do painel, independentemente da mídia. Os controles das divisórias continuam inalterados.\n\nEdição em lote · Janela ampla com seleção de obras à esquerda e alterações à direita, alternáveis em telas estreitas. Campos adicionais aparecem apenas quando necessários, intervalo padronizado, botões de revisão sempre acessíveis e ícone de prancheta com lápis diferente da ordenação. A lógica de correção, seleção e confirmação permanece intacta.\n\nColeções · A autoria com múltiplos nomes ocupa uma só linha, adaptada à largura disponível. Reticências discretas dão acesso à lista completa em uma janela, com os mesmos links para as fichas de autoria. Obras avulsas e coleções com uma única autoria mantêm o visual anterior.\n\nImportação · Obras anunciadas e lançadas com metadados incompletos podem ter um estado editorial explícito. Anúncios sem data permanecem nas fichas e coleções; Lançamentos requer uma previsão válida. Registro Rápido permite Corrigir Ordem com IDs, prévia e desfazer, além de acrescentar ou inserir explicitamente obras em coleções existentes. A ordenação deixa de determinar o estado editorial. Autoria compacta: reticências mais próximas; retratos recortados não recebem uma segunda moldura.\n\nColeções · Na lista de coleções, nomes extensos de autorias ocupam apenas o espaço restante após reservar a largura natural da publicadora. A publicadora só é abreviada quando seu próprio nome excede o espaço reservado.\n\nEditor de obras · O campo Publicação integra a coluna de metadados, junto ao lançamento, sem deslocar os campos principais nem gerar espaços vazios, inclusive em obras anunciadas sem plataforma.\n\nInício · Obras em andamento sem progresso numérico apresentam “Em andamento” na terceira linha, na cor da mídia, em vez de deixar o cartão vazio. Quando há progresso mensurável, permanece apenas a barra e o percentual, com a contagem compacta quando aplicável.\n\nSistema · Conteúdo de demonstração e controle Mostrar/Ocultar Exemplos removidos. Ao abrir o vault atualizado, somente fichas Markdown de tipos reconhecidos com a propriedade phExample161: true são encaminhadas à lixeira local, inclusive exemplos antes ocultos. Fichas reais, anexos e registros não marcados são preservados.\n\nAutorias · As avaliações voltam à paleta vermelha original em cartões, fichas e janelas de edição. Os corações de proprietário permanecem rosa e as estrelas das obras permanecem douradas.\n\nInício · Lançamentos só exibe obras com previsão válida de lançamento (dia, mês ou ano), conforme as regras de publicação existentes. Obras anunciadas sem data permanecem cadastradas e anunciadas, inclusive nas coleções, mas não aparecem nesse painel até receberem uma previsão.\n\n\n### Excluir ou Substituir Fichas\n\nNo Registro Rápido, selecione fichas e copie o pedido ou revise a exclusão. A cascata e a limpeza de órfãos são escolhas explícitas. A prévia identifica perdas e itens preservados; confirme antes de aplicar. Desfazer recupera os arquivos e preferências locais. Comprar também sugere a primeira obra lançada de uma coleção totalmente na Wishlist.\n\n\nA rolagem permanece na mesma obra ou seção durante atualizações, edições e filtros. O painel preserva temporariamente a altura enquanto carrega listas e históricos; a leitura manual tem prioridade sobre a restauração. Ver Mais/Menos não navega nem leva a outra seção. A mudança explícita de aba mantém a navegação normal.\n\n\nAbas de mídia: Livros → Mangás → Quadrinhos → Filmes → Anime → Jogos → Outros em Estante, Autores e Coleções. Mangás mantêm rosa (#EF80AD); Quadrinhos (HQ, graphic novel e webtoon) usam magenta (#E36BCE); Anime usa ciano (#65C9E6), distinto de Séries (#71BBA8). Filmes de anime seguem a classificação de anime. Filtros do Oráculo, Continuar, Comprar e Lançamentos e estatísticas distinguem Mangás e Quadrinhos. As categorias persistidas e o protocolo phantasmagoria/1 permanecem compatíveis. Preferências antigas de filtros múltiplos em Quadrinhos passam a incluir ambas; filtros de aba com formato Mangá migram para Mangás, e seleções genéricas continuam em Quadrinhos. As abas reaproveitam preferências de ordenação e acervo e se adaptam à largura do painel. Os SVGs são gerados nas três formas e arquivos personalizados são preservados.\n\n\nAbas de mídia: Livros → Mangás → Quadrinhos → Filmes → Anime → Jogos → Outros em Estante, Autores e Coleções. Mangás mantêm rosa (#EF80AD); Quadrinhos (HQ, graphic novel e webtoon) usam magenta (#E36BCE); Anime usa ciano (#65C9E6), distinto de Séries (#71BBA8). Filmes de anime seguem a classificação de anime. Filtros do Oráculo, Continuar, Comprar e Lançamentos e estatísticas distinguem Mangás e Quadrinhos. As categorias persistidas e o protocolo phantasmagoria/1 permanecem compatíveis. Preferências antigas de filtros múltiplos em Quadrinhos passam a incluir ambas; filtros de aba com formato Mangá migram para Mangás, e seleções genéricas continuam em Quadrinhos. As abas reaproveitam preferências de ordenação e acervo e se adaptam à largura do painel. Os SVGs são gerados nas três formas e arquivos personalizados são preservados.\n\n\nA grade de seleção de mídias em Continuar, Comprar, Lançamentos e Oráculo adapta a largura de Todas as Mídias à quantidade de opções realmente visíveis: ocupa uma célula quando o total incluindo essa opção é par e a linha inteira quando é ímpar. Não deixa células vazias na última linha de duas colunas.\n"],"Guia de estilo":["1b48d071d0e7e0eefb1957fe737e797402a4c69fcf31e112a3b16ea644e1f15a","# Guia de estilo · 2.11.0\n\n## Texto e imagem\n\nNos títulos, use iniciais maiúsculas nas palavras principais. Mantenha os conectivos internos em minúsculas, como em **Made in Abyss** e **O Íntimo de Mari**. Preserve grafias especiais e siglas como **xxxHolic** e **CLAMP**. Escreva uma ou duas frases sobre o conflito da obra, sem antecipar o desfecho. Em biografias, destaque uma contribuição da pessoa. Deixe vazios os dados desconhecidos.\n\nUse a capa da edição e o retrato da pessoa. O padrão retangular é 5:7; Quadrado e Círculo usam 1:1. Escolha a forma nas configurações ou no recorte, com Preencher ou Fundo Desfocado. O círculo é uma máscara reversível sobre a imagem quadrada; seus cantos são preservados no arquivo. As imagens de origem permanecem intactas na exibição. Para empresas e coletivos, preserve a marca inteira. No iPad, o tema Minimal escuro e o estilo `phantasmagoria` mantêm a apresentação prevista.\n\n## Cartões\n\n- O coração rosa no canto inferior esquerdo identifica a ficha dela. Na coleção, a marca vale para o conjunto inteiro. O idioma aparece na ficha, sem sigla nos cartões da Estante. A estrela do canto indica um favorito. As estrelas na borda superior mostram a nota da obra. Nas temporadas, as estrelas ficam à direita. A avaliação de autoria usa corações rosa.\n- As capas pendentes conservam a maior parte da cor. As pausadas perdem metade. Na Estante, itens da Wishlist, lançamentos futuros e obras abandonadas aparecem em cinza. Em **Início → Lançamentos**, todos os cartões preservam as cores da capa, do coração e da mídia. Pessoas falecidas também aparecem em cinza. Estúdios e empresas mantêm as cores.\n- A situação e o cinza da coleção são calculados pelo conjunto inteiro, mesmo com filtros de mídia ou formato. Se todos os membros estiverem abandonados, a coleção também fica abandonada. Para datas mensais ou anuais, uma pré-venda conhecida permanece futura até o término do intervalo ou a confirmação do lançamento.\n- A pilha identifica uma coleção. O cartão mantém a altura de uma obra avulsa. A porcentagem indica progresso de consumo.\n- Nos filtros, o cinza indica o padrão salvo. Preserve nomes para leitores de tela e áreas de toque separadas.\n\n[[Sistema/Guia de uso|Guia de uso]]\n\nAs capas padrão de cada mídia têm composição própria para retângulo, quadrado e círculo, escolhida automaticamente. Os SVGs estão em Sistema/Capas, Sistema/Capas/Quadrado e Sistema/Capas/Círculo.\n"],"Testes e manutenção":["1fff6f2f0e8a62bf940c95b71857f71e742249cafde8ff6f005586fed94cb2ed","# Testes e manutenção · 2.11.0\n\nOs testes locais incluem o formato de importação, a validação de temporadas, consumo, pré-vendas, capas, referências e correções. Eles usam exemplos em memória e dispensam conexão.\n\n## Se algo falhar\n\n- **Só aparece código.** Abra [[Phantasmagoria]] em modo de leitura. Confira se o plugin **Phantasmagoria · Diário** está ativo.\n- **Faltam obras.** Ligue o coração antes de **Início**. Confira a mídia, o acervo e as preferências da aba. Desative o agrupamento para ver volumes. Aguarde a indexação e use **Sistema → Verificar Links** se o problema persistir.\n- **A atualização parou.** Confira a conexão e a sincronização. Se o instalador indicar arquivos locais diferentes, preserve a cópia modificada antes de restaurar a versão. **Atualizar Catálogo** só renova o índice de edições.\n\n## Depois de atualizar\n\n1. Abra **Sistema → Diagnóstico → Testar Funções**. Os testes locais usam dados de exemplo em memória.\n2. Confira uma autoria em comum. Desligue o coração e confira se aparecem só as suas obras. Ligue de novo e abra uma coleção dela. Em **+ → Da Estante**, devem aparecer apenas títulos dela.\n3. Se o problema continuar, use **Exportar** e descreva como reproduzi-lo.\n\n[[Sistema/Verificação|Diagnóstico, atualização e backup]]\n"],"Verificação":["8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84","# Verificação · 2.11.0\n\nEm autorias, marque **Sem retrato** (ou **Sem logotipo** para organizações) no editor ou no Diagnóstico quando não existir imagem identificável. Desmarque para reabrir a pendência; escolher uma imagem desvincula a marcação. Isso não apaga anexos.\n\nEm **Diagnóstico → Exportar**, escolha o recorte, mantenha os títulos e os dados de edição ativados e use **Copiar Pedido**. Confira a prévia do pedido com IDs e cole no ChatGPT. **Copiar Relatório** e **Salvar TXT** geram só o texto descritivo. Abra a resposta JSON no **Registro Rápido**. Dados de edição e títulos são compartilhados quando você cola o texto. Os adiados, as notas pessoais e os avisos técnicos ficam fora. Se alterar uma ficha, gere um novo pedido para ela.\n\nEm **Sem sinopse**, toque em **Escrever** e cole ou digite o texto. Você também pode adiar ou exportar o aviso para pedir ajuda. A resolução em lote deixa as sinopses por sua conta.\n\n## Resolver avisos\n\nAbra **Sistema → Diagnóstico**. A conferência inclui as fichas ocultas pelo coração para proteger vínculos e detectar duplicatas. O primeiro exame preserva os arquivos.\n\nSe faltar um título em **Da Estante**, confira a quem pertencem a obra e a coleção. O seletor mostra apenas obras do mesmo acervo. Para mudar uma obra de acervo, siga o [[Sistema/Guia de uso#Organizar uma coleção|passo a passo da coleção]].\n\n1. Busque uma ficha ou filtre os avisos. **Idiomas** reúne todas as fichas sem idioma, inclusive as que têm outros campos vazios. Selecione **Tudo** para voltar.\n2. Use **Resolver** para buscar dados ausentes. Em lote, confira a quantidade na confirmação. A seleção tem prioridade sobre o filtro. **Parar** mantém o que já foi salvo.\n3. Para editar à mão, abra a ficha pela seta. Confira a edição pelo ISBN ou o audiovisual pelo título e ano. Em leituras, use o idioma da edição. Em filmes e séries, confira o áudio original.\n4. Se ainda faltar informação, deixe o campo vazio. Toque no relógio para **Adiar**. Para antecipar a revisão, abra **Avisos adiados → Reativar**.\n5. Toque em **Reverificar** depois de salvar. Limpe a busca e os filtros para conferir o resultado completo.\n\n## Pedir ajuda\n\nEm **Exportar**, confira o alcance na prévia. Desmarque **Títulos e dados de edição** se preferir omitir nomes e dados bibliográficos. O relatório deixa de fora resenhas, anotações e histórico de consumo.\n\nUse **Copiar** para colar o texto na conversa ou **Salvar TXT** para guardá-lo em `Sistema/Diagnósticos`. Inclua o que você fez e o que esperava. O painel não publica o relatório.\n\n## Atualizar e recuperar\n\nSalve os rascunhos e faça uma cópia do vault inteiro, incluindo `.obsidian` e os anexos. Aguarde a sincronização e feche o vault nos outros aparelhos.\n\nEm **Sistema → Verificar Atualizações**, escolha **Instalar Atualização** e confirme. Aguarde o término. Feche e reabra o Obsidian. Confira a versão em **Documentação**.\n\nEm **Backup e Recuperação**, **Restaurar Versão** recupera o painel. **Desfazer correções de fichas** revê as propriedades corrigidas pela 2.3.0 e preserva as fichas editadas depois. Para recuperar obras, anexos ou histórico, use a cópia completa do vault.\n\n[[Sistema/Testes e manutenção|Se o painel falhar]] · [[Sistema/Guia de uso|Guia de uso]]\n"]}
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.0.2 · 22/12/2026\n\n- Preferências: oito mídias alinhadas, em uma linha no desktop, quatro por linha em telas intermediárias e duas em telas estreitas.\n- Seletor temático único com a estética do painel. Nas coleções, a janela Temas da Coleção permite aplicar às obras escolhidas ou aplicar à coleção a partir dos temas das obras, com frequência e confirmação explícita. Sem herança automática.\n\n## 3.0.1 · 22/12/2026\n\n- Correção dos editores de obras, coleções e resenhas; duração integrada aos indicadores.\n\n## 3.0.0 · 22/12/2026\n\n- Taxonomia temática compartilhada, filtros, busca, afinidade, estatísticas e comprimento Curto/Longo automático.\n\n")
 docs['Guia de uso'][1]+="\n\n## Temas e duração · 3.0\n\nAs etiquetas nas fichas usam uma taxonomia compartilhada, com até quatro temas manuais e Curto ou Longo automático conforme páginas ou minutos. Os cartões mostram os temas por hover. Os filtros e a busca por #tema acompanham as preferências de cada aba e mídia.\n\nNa ficha da coleção, abra o ícone de etiquetas (Temas da Coleção). A mesma janela permite **Aplicar às Obras**, selecionando as fichas que receberão os temas, ou **Aplicar à Coleção**, selecionando até quatro temas provenientes das obras. A frequência indica quantas obras têm cada tema. Somente as fichas escolhidas são alteradas após clicar em Aplicar. Se a coleção já tem temas, eles começam selecionados; sem temas definidos, o sistema sugere os quatro mais frequentes. Os metatemas Curto e Longo são automáticos e não são transferidos.\n\nNas obras audiovisuais, a duração aparece junto à situação, avaliação e demais indicadores. Uma duração aproximada é indicada no hover. As fichas paginadas usam o número de páginas. No cadastro, o seletor de temas e o campo de duração são independentes.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.0 · 22/12/2026\n\n- Comprar: sugestões temáticas e autorais com evidência independente; continuidade, últimas faltas e favoritos mantêm prioridade. A lista selecionada é pequena, sem completar artificialmente; Ver Mais expande tudo. Filtros agem antes da seleção e adiamentos são preservados.\n- Estatísticas: quatro painéis compactos, filtros, gráficos navegáveis e calendário colorido pela mídia predominante do dia (empate em cores combinadas).\n- Afinidade: avaliações de concluídas, separadas por pessoa, com uma amostra por coleção ou obra avulsa; preferências, combinações e confiança visíveis. Nenhuma ficha pessoal é publicada.\n\n")
 docs['Guia de uso'][1]+="\n\n## Estatísticas e Comprar · 3.1\n\nVisão Geral concentra os indicadores e calendário; Atividade detalha registros, avaliações e progresso mensurável; Acervo alterna Tenho, Wishlist e Concluídas; Afinidade mostra temas, autoria e combinações com quantidade de amostras. Toque nos gráficos para abrir as obras. A cor de cada dia indica a mídia com mais registros de consumo; empates combinam cores e maior intensidade indica mais registros. Cadastros isolados são neutros.\n\nComprar conserva prioridades de continuidade, conclusão de coleção e favoritos. Entre sugestões discricionárias, usa afinidade com peso temático de 70% e autoral de 30% quando ambos têm evidência, ajustada por amostra, mídia, preferidos, histórico recente e pendências similares. No máximo 18 sugestões discricionárias, sem incluir prioridades nesse limite. Filtros de mídia e tema são aplicados antes da seleção. Ver Mais expande toda a seleção, sem ocultar ou remover obras da Wishlist. Adiadas continuam acessíveis. O cálculo é local, sem alterar fichas. Na área Afinidade, os perfis de cada pessoa não misturam avaliações; temas preferidos também são separados.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.1 · 22/12/2026\n\n- Painel de foco: botão de temas do Oráculo em azul, com estado selecionado distinto. Registro, anotação e resenha têm os mesmos intervalos visuais dos controles do Oráculo. Sem mudanças na lógica de recomendações.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.2 · 22/12/2026\n\n- Estatísticas: painéis de largura inteira, gráficos completos sem expandir, médias de estrelas, calendário com degradê suave nos empates.\n- Comprar e Afinidade: histórico e fase atual combinados; notas positivas, moderadas e negativas, decaimento de 45 dias e janela de 120 dias, com datas de consumo em vez de importações retroativas. Perfis individuais preservados em todas as estatísticas.\n- Início: motivos de recomendação resumidos sem truncamento, textos ajustados e até 12 atualizações recentes.\n\n")
 docs['Guia de uso'][1]+="\n\n## Fase atual · 3.1.2\n\nNotas 4–5 são positivas, 3–3,5 moderadas, até 2,5 negativas. O perfil usa a data efetiva de consumo (datas estimadas têm menor confiança) e novas avaliações manuais explicitamente registradas; não confunde o timestamp de uma importação com consumo recente. Cada coleção ou obra avulsa conta uma vez, e avaliações negativas de obras abandonadas também influenciam. O componente de fase atual usa até 120 dias, com meia-vida de 45 dias e peso de até 45% quando há evidência recente; combina-se ao histórico. Preferências e avaliações de cada pessoa permanecem separadas. Com o toggle dela ligado, as quatro abas de Estatísticas permitem selecionar Meu perfil ou Perfil dela; com ele desligado, mostram apenas o seu perfil. Os gráficos mostram as médias de estrelas reais, não a afinidade. Comprar mantém prioridades e filtros da 3.1. A linha dos cards contém um motivo breve; as fichas mantêm o título e dados integrais.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.3 · 22/12/2026\n\n- Estatísticas: Ambos, Meu Perfil e Perfil Dela; comparação de afinidades independentes, temas preferidos na barra de filtros e Interesses Recentes.\n- Interface: capitalização dos rótulos, motivos compactos de compra, botões de restaurar filtros e rolagem estável ao alterar filtros. Cronologia: comentários em linha própria, sem truncar textos. Filtros, ordenações e abas de perfil preenchem toda a largura em linhas compactas; valores neutros dos gráficos em branco, ano integrado ao título do calendário, listas detalhadas de estatísticas em cartões coloridos responsivos. O espaçamento do Oráculo segue o dos controles de registro, sem alterar os controles de registro.\n- Afinidade: 45% temas, 40% autoria e até 15% interesses recentes, decaimento contínuo das avaliações com meia-vida anual e piso de 25%.\n\n")
 docs['Guia de uso'][1]+="\n\n## Perfis, Filtros e Cronologia · 3.1.3\n\nCom o toggle da outra pessoa ativado, Ambos reúne os indicadores de consumo e acervo; a aba Afinidade compara os perfis lado a lado mantendo os cálculos independentes. Temas Favoritos são editados individualmente no painel de Afinidade ou de Visão Geral. Restaurar Filtros volta aos padrões configurados para a aba e mídia, limpa buscas e temas filtrados e salva o novo estado. A Cronologia mantém os comentários completos na largura disponível. As barras de filtros e ordenações ocupam a largura disponível. As janelas de detalhes dos gráficos usam cartões com ícone e cor da mídia, em duas colunas no desktop e uma em telas estreitas. Os três controles do Oráculo seguem o espaçamento original dos controles de registro. A afinidade usa 45% temática, 40% autoral e até 15% interesses recentes. A nota histórica recebe peso 25% + 75% × 2^(-idade em dias/365); datas estimadas reduzem o componente temporal e datas desconhecidas usam o piso. Os corações atribuídos manualmente têm 60% do componente autoral quando há avaliações inferidas. Os pesos são redistribuídos proporcionalmente quando falta evidência, e a fase recente mantém a janela de 120 dias e meia-vida de 45 dias. As prioridades das coleções são preservadas.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.4 · 22/12/2026\n\n- Temas Favoritos em cartões coloridos, no topo de Afinidade e no final de Visão Geral; seleção independente por perfil e afinidade atualizada na hora.\n- Estatísticas: períodos e filtros em linhas compactas de largura inteira.\n- Removidas Últimas Fichas Abertas e a coleta de navegação, preservando as Atualizações Recentes e os registros de consumo.\n\n")
 docs['Guia de uso'][1]+="\n\n## Temas Favoritos · 3.1.4\n\nEscolha os temas favoritos no painel no topo de Afinidade ou no final de Visão Geral. A escolha é compartilhada pelas duas telas, mas independente por perfil. Ambos permite alternar o perfil editado. Os favoritos reforçam a afinidade sem substituir avaliações e autoria. Os filtros de gráficos não alteram os favoritos. Os períodos e filtros têm linhas próprias de largura inteira. Últimas Fichas Abertas foi retirada; Atualizações Recentes, históricos de consumo e demais fichas permanecem.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.5 · 22/12/2026\n\n- Preferências minimalistas: apenas temas escolhidos, cartões que ajustam a largura ao número de itens, edição em seletor separado, sem textos instrutivos.\n- Temas Evitados: preferência negativa independente por perfil; exclusão mútua com favoritos e recálculo de afinidades e recomendações.\n\n")
 docs['Guia de uso'][1]+="\n\n## Temas Favoritos e Evitados · 3.1.5\n\nOs painéis de preferências exibem somente os temas selecionados. Cada tema pode ser favorito, evitado ou neutro; mudar de grupo remove a marcação oposta. A declaração explícita tem peso de 65% no componente temático, em direção a 5 para favoritos ou a 0 para evitados, e 35% do histórico quando existente. Evitados não contam como justificativa positiva nem recebem bônus de combinação; não são um filtro de exclusão de obras. As prioridades de continuidade e os pesos gerais (45/40/15) permanecem. As avaliações e médias reais não são alteradas.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.6 · 23/12/2026\n\n- Contraste visual entre Favoritos (rosa) e Evitados (vermelho-terra), com títulos, contornos e fundos distintos; ícones e títulos dos temas individuais usam sempre a respectiva cor.\n- Curto e Longo nos seletores de preferência, com classificação automática pela duração; afinidade de duração só entra com marcação explícita.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.7 · 23/12/2026\n\n- Temas Evitados: azul acinzentado nos títulos e contornos do painel, com coração partido em vez do sinal de menos. As cores dos temas individuais são preservadas.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.8 · 23/12/2026\n\n- Temas Evitados: polegar para baixo, vazado no cabeçalho e preenchido nos cartões selecionados, sem alterar a orientação ou as cores dos temas.\n- Comparação de afinidade: colunas e barras de largura constante, mesmo com metadados de comprimentos distintos ou dados ausentes.\n- Ícones e nomes dos temas centralizados no mesmo eixo vertical.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.1.9 · 23/12/2026\n\n- Pesquisa compartilhada entre as abas de mídia da mesma tela, preservando os demais filtros por mídia. Restaurar filtros limpa a busca.\n- Curto e Longo em coleções: limites próprios de páginas e minutos por mídia, independentes da duração de uma obra individual; filtros de cartões agrupados e afinidade respeitam a coleção completa.\n- Sistema: seção Temas com os mesmos cartões de favoritos e evitados das estatísticas, seleção por perfil e atualização das demais telas.\n- Calendário de consumo: 78% de intensidade com uma atividade, 92% com duas e 100% com três ou mais, preservando a neutralidade dos cadastros.\n\n")
 docs['Guia de uso'][1]+="\n\n## Extensão de Coleções · 3.1.9\n\nCurto em coleções: mangás até 4.000 páginas; livros e quadrinhos até 2.000 páginas; filmes 10h; anime 20h; séries 36h; jogos 90h. Audiolivros e podcasts 40h, música 4h, jogos de tabuleiro 9h, vídeo 10h. Acima do limite, Longo. A soma considera todos os integrantes, não apenas os que aparecem no filtro. Quando faltam medidas, estima pela média somente com pelo menos dois valores e metade dos integrantes previstos; se insuficiente, não classifica, exceto se a soma conhecida já exceder o limite. Coleções em publicação usam o total conhecido ou previsto. A classificação individual não muda; afinidade e sugestões consideram a duração da coleção ao avaliar seus componentes, enquanto os indicadores gerais de consumo continuam por obra. Em Sistema → Temas, favoritos e evitados usam os mesmos cartões de Afinidade.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.0 · 23/12/2026\n\n- Datas opcionais de temporadas e episódios, com precisão de ano, mês ou dia e edição individual; datas ausentes não geram pendências.\n- Lançamentos inclui estreias e episódios, sem novas fichas ou duplicação da estreia; Continuar e progresso se baseiam no conteúdo disponível.\n- Importação phantasmagoria/1 aceita temporadas e episódios parciais por número, correções e remoções explícitas de datas, sem sobrescrever histórico e notas.\n\n")
 docs['Guia de uso'][1]+="\n\n## Lançamentos Internos · 3.2.0\n\nEm anime, série ou minissérie, use a engrenagem da temporada para editar estreia, total opcional, lançamento e disponibilidade por episódio. Datas podem ter precisão de ano, mês ou dia; deixe vazias quando desconhecidas. A estreia usa a data do primeiro episódio quando não informada. Anunciados sem data ficam fora de Lançamentos. Episódios futuros não podem ser registrados como consumidos. Para uma temporada anunciada, só a estreia e episódios com data já atingida ou disponibilidade confirmada ficam disponíveis; não se presume periodicidade. Datas parciais no período atual exigem confirmação de lançamento. O histórico e as notas são preservados e Continuar volta a sugerir conteúdo quando houver novo episódio disponível.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.1 · 23/12/2026\n\n- Tags de fichas de obras e coleções abrem a Estante real, na mídia correspondente, pesquisando o tema e selecionando Tenho quando aplicável. Cartões agrupados também podem corresponder aos temas da própria coleção.\n\n")
 docs['Guia de uso'][1]+="\n\n## Navegação por Temas · 3.2.1\n\nClique no tema de uma obra ou coleção para abrir a Estante da mídia correspondente, pesquisando a tag e selecionando Tenho nas mídias com acervo. Nas demais, a Estante mostra as obras cadastradas. Outros filtros não bloqueiam essa navegação; a ordenação configurada permanece.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.2 · 23/12/2026\n\n- Lançamentos de temporadas e episódios são apresentados em um cartão por obra, com capa única, datas alinhadas e eventos agrupados por dia, mantendo contagens e ações individuais.\n- Temporadas e episódios adotam a cor da mídia, títulos legíveis, datas alinhadas e layout responsivo; o progresso e as ações de consumo permanecem independentes.\n\n")
 docs['Guia de uso'][1]+="\n\n## Apresentação de Lançamentos e Temporadas · 3.2.2\n\nEventos internos da mesma obra aparecem juntos em Lançamentos; eventos na mesma data compartilham a data visualmente, mas continuam distintos para adiamento e registro. Os filtros e a ordem de prioridade dos lançamentos são mantidos, a posição do cartão segue seu primeiro evento visível. Nas fichas, datas de episódios são alinhadas em coluna separada e aparecem abaixo do título em telas estreitas. Ausência de data ou total não produz espaço ou contagem fictícia.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.3 · 23/12/2026\n\n- Lançamentos retorna aos cartões compactos: apenas o próximo episódio datado por temporada ou a estreia relevante, sem listar episódios antigos. A estreia nova prevalece sobre a última posição da temporada anterior quando ambas têm a mesma data.\n- Editor de temporadas mais compacto, com colunas de Título, Lançamento e Disponibilidade; seleção de intervalos aparece apenas acima de 25 episódios, sem setas redundantes.\n\n")
 docs['Guia de uso'][1]+="\n\n## Lançamentos e edição de temporadas · 3.2.3\n\nA fila Lançamentos exibe a próxima estreia ou próximo episódio datado por temporada (hoje ou futuro). Episódios anteriores não reaparecem nessa fila; o histórico e Continuar permanecem intactos. Uma estreia recente sem outros episódios disponíveis pode aparecer enquanto estiver na janela de lançamentos recentes. Quando a estreia de uma temporada nova coincide exatamente com o último episódio cadastrado da temporada imediatamente anterior, a apresentação privilegia a estreia sem alterar nenhuma data armazenada. O editor de temporada tem colunas alinhadas e, acima de 25 episódios, seletor de intervalo.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.4 · 23/12/2026\n\n- Comprar apresenta sempre uma quantidade par de recomendações, inclusive após filtros, adiamentos e ao expandir a fila. Se o total for ímpar, a última sugestão pela ordem existente fica fora da apresentação, sem alterar a afinidade, inserir sugestões fracas ou modificar o acervo.\n\n")
 docs['Guia de uso'][1]+="\n\n## Comprar · 3.2.4\n\nA fila Comprar apresenta pares de cartões quando há espaço para duas colunas. Após aplicar filtros e ordenar as recomendações, se a quantidade for ímpar, somente a última fica fora da fila. A seleção original permanece intacta e o filtro de mídias informa a quantidade exibida. Se houver apenas uma sugestão elegível, não há par para exibir; a obra permanece na Estante.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.2.5 · 23/12/2026\n\n- Comprar: até 18 sugestões por afinidade e compras prioritárias fixas, com rodízio diário ponderado pela afinidade, histórico local de exposição de até sete dias e nenhuma ordenação alfabética. Mantém o limite por autoria, tema e coleção. A paridade não esconde compras prioritárias.\n- Afinidade: o filtro Curto/Longo usa a extensão da coleção; obras futuras já marcadas como Tenho não reduzem a afinidade por acervo pendente, e a resolução de autoria da coleção é indexada. Pesos e critérios de qualificação preservados.\n\n")
 docs['Guia de uso'][1]+="\n\n## Comprar Dinâmico · 3.2.5\n\nCompras prioritárias (continuar, completar e favoritos de obra individual) ficam antes do rodízio. Até 18 recomendações qualificadas por afinidade são selecionadas diariamente, sem ordem alfabética: o desempate utiliza identificadores dispersos e uma variação estável durante o dia. Recomendações dos últimos sete dias perdem até 0,12 ponto temporariamente; a variação diária é de até 0,09 ponto e não altera a afinidade real. O limite de dois títulos por autor, três por motivo temático e um por coleção continua valendo nas sugestões dinâmicas. As seis primeiras são exibidas inicialmente. Quando há uma quantidade ímpar, descarta-se a última sugestão dinâmica; se todas forem prioritárias, nenhuma é removida. Curto/Longo acompanha a extensão da coleção. O registro de exposição permanece nas configurações locais, com identificadores dispersos, sem fichas independentes ou alterações no acervo.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.3.0 · 23/12/2026\n\n- ISSN e Sem ISBN, inclusive Diagnóstico e importação.\n- Coleções com classificação temática compartilhada ou individual.\n- Autores: busca e filtros compactos.\n\n')
 docs['Guia de uso'][1]+="\n\n## Identificadores e temas · 3.3.0\n\nEm edições impressas, ISSN é opcional e pode se repetir. Sem ISBN indica ausência confirmada. Na coleção, Classificação Temática define se os temas são compartilhados ou individuais. Compartilhado grava os temas da coleção em cada volume. Para fichas antigas use Diagnóstico → Resolver Seleção. Individual permite editar cada volume a partir dos temas gravados. Curto e Longo permanecem automáticos."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.0 · 23/12/2026\n\n- Autores têm corações automáticos, calculados pela média de obras e coleções avaliadas. Favoritos continuam controlados pela estrela.\n- Comprar: 40% favoritos de autoria, 30% avaliações autorais, 20% temas e 10% interesses recentes. Prioridades e rodízio diário mantidos; notas manuais antigas de autores não influenciam o ranking.\n\n')
 docs['Guia de uso'][1]+="\n\n## Autores e Comprar · 3.4.0\n\nOs corações de um autor representam a média das avaliações das obras e coleções visíveis, cada coleção como uma amostra independente, sem edição manual. A estrela é a preferência explícita; notas antigas de coração são preservadas nos metadados, mas não afetam o ranking. A afinidade de Comprar combina 40% favoritos de autoria, 30% histórico avaliado do autor, 20% temas e 10% interesses recentes. Sinais desconhecidos são neutros, e somente recomendações com evidência positiva entram no rodízio. As prioridades de coleções e favoritos de obra permanecem."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.1 · 23/12/2026\n\n- Temas das fichas abrem a Estante da mídia correspondente, no acervo, com o tema na busca. A rota é mantida se o painel for remontado.\n- Abas principais voltam ao perfil inicial configurado em Preferências. Trocar apenas a mídia continua preservando a busca durante a visita.\n\n')
 docs['Guia de uso'][1]+="\n\n## Navegação · 3.4.1\n\nAs abas principais restauram a mídia inicial e os filtros configurados em Preferências. As sub-abas de mídia mantêm a busca durante a mesma visita. Ao tocar num tema em uma ficha, a Estante abre com a mídia correspondente, a busca pelo tema e o filtro Tenho quando aplicável.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.2 · 23/12/2026\n\n- Corrigida a abertura do editor de obras e do Registro Rápido: a atualização dos identificadores editoriais usa o seletor de formato corretamente.\n- Trocas de formato com a mesma unidade preservam o total digitado; trocas de plataforma preservam o objetivo do jogo. Rascunhos fechados não continuam gravando.\n- Testes de integração dos formulários usam fichas sintéticas e executam abertura, edição e salvamento, incluindo histórico e metadados.\n\n')
 docs['Guia de uso'][1]+="\n\n## Editores · 3.4.2\n\nA edição e o Registro Rápido foram restaurados para todas as mídias. A troca de formato preserva o total digitado quando a unidade continua igual; ISSN e Sem ISBN acompanham o formato. O protocolo de importação permanece o mesmo.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.3 · 23/12/2026\n\n- Caixas de seleção padronizadas em todos os formulários e operações: quadradas, compactas, com proporção fixa, marca verde-água e estados parcial, desabilitado e foco.\n- Sem ISBN, datas desconhecidas, retrato, estúdio e duração aproximada têm alinhamento consistente; rótulos não são comprimidos pelas regras dos campos de texto.\n- Controles nativos mantêm os eventos, o acesso pelo teclado e os dados existentes.\n\n')
 docs['Guia de uso'][1]+="\n\n## Caixas de seleção · 3.4.3\n\nOs controles de seleção dos formulários e listas compartilham o mesmo estilo, com tamanho fixo e uma área de toque maior nos rótulos. A seleção parcial é indicada por um traço.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.4 · 23/12/2026\n\n- O editor de temporadas oferece Excluir Temporada, com confirmação e proteção de avaliações, progresso, histórico e última temporada. As outras temporadas não são renumeradas.\n- Temporadas excluídas não retornam na busca online; a adição manual ou reimportação explícita por JSON restaura a temporada. O botão de busca tem nome mais claro.\n\n')
 docs['Guia de uso'][1]+="\n\n## Temporadas · 3.4.4\n\nO botão de setas circulares busca metadados de temporadas e episódios online, incluindo títulos e lançamentos, sem inventar datas. A engrenagem abre o editor: Excluir Temporada remove os dados internos da temporada selecionada quando ela não tem histórico, progresso ou avaliação e existe outra temporada na ficha. Confirme a exclusão. Use + Temporada ou uma importação explícita para restaurá-la; buscas online não recriam temporadas excluídas.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.5 · 23/12/2026\n\n- Exclusão individual de episódios no editor de temporadas, com confirmação e aplicação ao salvar. Histórico e numeração já consumida permanecem protegidos.\n- Lixeiras de temporadas e episódios seguem o botão compacto dos demais editores.\n- Cards de coleções exibem o título cadastrado, sem sufixo automático de volume.\n\n')
 docs['Guia de uso'][1]+="\n\n## Episódios e títulos · 3.4.5\n\nUse a lixeira na linha de um episódio e salve a temporada. Episódios posteriores sem histórico são renumerados; se a exclusão afetar registros existentes, é bloqueada. A busca online não recompõe o trecho reorganizado; alterações manuais e importação explícita continuam disponíveis. A posição na coleção não acrescenta Vol. ao título apresentado no card.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.6 · 23/12/2026\n\n- Estante, Autores e Coleções aceitam várias mídias simultaneamente, com botões nas cores respectivas.\n- Preferências permitem escolher mídias iniciais e filtros por combinação; perfis antigos foram preservados.\n- Busca e temas permanecem ao alternar mídias durante a mesma visita.\n\n')
 docs['Guia de uso'][1]+="\n\n## Seleção de mídias · 3.4.6\n\nToque nas mídias para acrescentar ou retirar da seleção. O botão de grade (Todas) limpa a seleção específica e mostra todas; retirar a última mídia também retorna a Todas. Em Preferências, Mídias iniciais define a combinação de entrada de cada aba e Filtros por seleção permite configurar combinações específicas. Combinações novas sem perfil próprio usam filtros de mídia neutros, preservando os filtros comuns quando aplicáveis. Busca e temas são mantidos durante a visita.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.7 · 23/12/2026\n\n- Seletores de mídia compactos e uniformes em Estante, Autores, Coleções e Preferências. Rótulos sem quebra de palavra, grade responsiva, botão Todas consistente e espaçamento reduzido.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.8 · 23/12/2026\n\n- Ao alterar a seleção de mídias, Estante, Autores e Coleções conservam a ordenação e todos os filtros compatíveis; somente opções incompatíveis retornam ao estado neutro. A entrada na aba principal e Restaurar Filtros continuam usando as preferências configuradas.\n\n')
 docs['Guia de uso'][1]+="\n\n## Filtros durante a seleção de mídias · 3.4.8\n\nAo adicionar ou retirar mídias durante a mesma visita, os filtros atuais permanecem se forem compatíveis com a nova seleção. Quando uma opção deixa de existir, é desativada; não reaparece automaticamente ao voltar à mídia anterior. Preferências por combinação continuam disponíveis ao entrar em uma aba principal ou restaurar filtros.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.9 · 23/12/2026\n\n- Comprar: o filtro explícito de temas e as contagens por mídia usam as mesmas etiquetas efetivas da ficha individual, inclusive Curto/Longo. A extensão da coleção permanece no cálculo de afinidade, não na filtragem dos cartões de obras.\n\n')
 docs['Guia de uso'][1]+="\n\n## Filtros de temas no Início · 3.4.9\n\nContinuar, Comprar e Lançamentos filtram pelas etiquetas efetivas da obra individual (incluindo temas herdados e Curto/Longo automático). A extensão total da coleção permanece na classificação dos cartões de coleção e na afinidade. Um volume Longo nunca entra no filtro Curto apenas porque sua coleção é Curto, e vice-versa. Os pesos e prioridades de compra não mudam.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.10 · 23/12/2026\n\n- Autores falecidos preservam a cor dos corações da avaliação média. Retrato, fundo, detalhes e interação continuam seguindo o acinzentamento previsto, sem mudanças nas notas.\n\n')
 docs['Guia de uso'][1]+="\n\n## Avaliações de autores falecidos · 3.4.10\n\nO acinzentamento de autoria falecida não afeta os corações da avaliação média. O retrato e os demais detalhes continuam neutros, com cor ao interagir, assim como antes.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.4.11 · 23/12/2026\n\n- Acinzentamento seletivo em obras, coleções, Continuar, atividade, Diário e obra em foco: capas e detalhes decorativos mantêm a intensidade prevista; avaliações, progresso, marcadores e ações conservam suas cores. A lua/calendário não depende da situação da obra.\n\n')
 docs['Guia de uso'][1]+="\n\n## Acinzentamento seletivo · 3.4.11\n\nAs cores de estrelas, corações, marcadores, progresso e ações são independentes do acinzentamento decorativo de obras e coleções. Os estados e o retorno de cor ao interagir permanecem os mesmos.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.5.0 · 23/12/2026\n\n- Coleções editoriais e agrupamentos independentes não criam prioridade de continuação nem agregam avaliações e duração no cálculo de afinidade. A composição automática pode ser editada sem alterar a classificação temática.\n- Pesos de autores favoritos, avaliações autorais, temas e interesses recentes configuráveis em Preferências; padrão 40/30/20/10, total sempre 100%.\n- Exportação local do acervo em JSON completo ou TXT datado, com obras, coleções, mídias, perfis, metadados e estado atual.\n\n')
 docs['Guia de uso'][1]+="\n\n## Composição e afinidades · 3.5.0\n\nEm Editar Coleção, Composição distingue Sequência narrativa (uma amostra e uma ordem de continuação) de Obras independentes (cada obra é uma amostra, sem ordem obrigatória). A classificação temática permanece separada. Em Preferências, ajuste os quatro pesos de Afinidades, com soma de 100%, e salve. Restaurar padrão recupera 40/30/20/10. Os filtros, rodízio e prioridades de continuação de sequências continuam disponíveis.\n\nEm Sistema → Exportar Acervo, gere um JSON estruturado ou TXT datado com todas as obras e coleções dos dois perfis, inclusive wishlist e lançamentos anunciados. O JSON inclui autores e metadados de episódios; é um retrato para consulta, não um pacote de importação. Copie o texto ou salve em Sistema/Exportações. Não inclui diário, resenhas ou histórico detalhado e não envia dados pela rede.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.5.1 · 23/12/2026\n\n- Os quatro pesos de Afinidades agora têm controles deslizantes coloridos, porcentagens atualizadas ao arrastar e ajuste de 5%. Os rótulos novos seguem Title Case. O texto redundante no final de Afinidade foi removido. A soma de 100%, restauração e salvamento continuam iguais.\n\n')
 docs['Guia de uso'][1]+="\n\n## Controles de Afinidades · 3.5.1\n\nArraste as bolinhas coloridas para ajustar cada peso de 0 a 100 em passos de 5%. No teclado, use as setas para precisão. Ajuste o total até 100% e selecione Salvar. Restaurar Padrão recupera a distribuição original. Pesos anteriores fora dos múltiplos de 5 são arredondados na interface, preservando o total; só serão aplicados ao salvar.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.5.2 · 23/12/2026\n\n- Barra única de Afinidades: três divisores brancos com sombra discreta, movimento contínuo e pesos em passos de 1%. Ao se encontrarem, os divisores empurram os vizinhos; a soma é sempre 100%. Porcentagens centralizadas nas cores dos títulos; valores zero e pesos anteriores são preservados.\n\n')
 docs['Guia de uso'][1]=docs['Guia de uso'][1].replace(/## Controles de Afinidades · 3\.5\.1[\s\S]*$/,'## Controles de Afinidades · 3.5.2\n\nArraste um dos três divisores brancos da barra para redistribuir os pesos adjacentes em passos de 1%. Divisores que se encontram empurram os vizinhos; o total é sempre 100%. Use as setas do teclado ou o toque, e selecione Salvar. Restaurar Padrão recupera a distribuição original.\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.5.3 · 23/12/2026\n\n- Painel de Afinidades mais compacto, sem o indicador redundante de total. Valores e percentuais centralizados como uma única linha tipográfica; restauração pelo ícone de atualização.\n\n')
 docs['Guia de uso'][1]=docs['Guia de uso'][1].replace('## Controles de Afinidades · 3.5.2','## Controles de Afinidades · 3.5.3').replace('Restaurar Padrão recupera a distribuição original.\n', 'O ícone de atualização restaura a distribuição original.\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.6.0 · 23/12/2026\n\n- Seis opções cronológicas independentes na Estante e em Coleções, incluindo datas de cadastro, lançamento e última atividade. O cadastro usa um timestamp estável para fichas novas e a criação do arquivo para fichas antigas; o consumo é obtido do histórico sem confundir cadastro pendente com atividade. Preferências, filtros, agrupamento e demais ordenações preservados.\n\n')
 docs['Guia de uso'][1]+="\n\n## Ordenações Cronológicas · 3.6.0\n\nEm Estante e Coleções, Ordem distingue Adicionados Recentemente / Adicionados Há Mais Tempo (cadastro da ficha), Lançamentos Recentes / Lançamentos Antigos (publicação/estreia) e Última Atividade / Atividade Mais Antiga (último registro real de consumo). Fichas novas registram a data de cadastro separadamente; para fichas anteriores, usa-se a criação do arquivo, quando conhecida, que pode refletir uma cópia ou sincronização. Datas ausentes ficam no fim em ambas as direções. Coleções usam a data de sua ficha, sua estreia (ou o lançamento mais antigo de seus componentes) e a última atividade de seus componentes, independentemente do filtro de mídia. As preferências antigas Recentes e Antigos passam a Última Atividade e Atividade Mais Antiga. As demais ordenações e recomendações não mudam.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 3.6.1 · 23/12/2026\n\n- Cronologia: botão Período à esquerda da busca, com altura uniforme e filtros em linha própria. Intervalos ativos permanecem identificados; em telas estreitas, a data completa permanece disponível ao abrir o seletor.\n\n')
 docs['Guia de uso'][1]+="\n\n## Período na Cronologia · 3.6.1\n\nO botão Período fica à esquerda da busca e indica quando um intervalo está selecionado. Em telas estreitas, um intervalo longo usa o rótulo compacto Período; toque para conferir as datas. Os filtros continuam na linha abaixo.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.7.0 · 23/12/2026\n\n- Recomendado: lista completa de obras elegíveis para consumo ou compra, ordenada pela afinidade, sem rodízio, limite de quantidade ou exclusão por paridade. Busca, filtros de mídia, finalidade e temas; cartões compactos com pontuação e ação contextual. Cronologia acessível pelo relógio; Comprar e Continuar inalterados.\n\n")
 docs['Guia de uso'][1]+="\n\n## Recomendado · 3.7.0\n\nA aba Recomendado combina obras disponíveis para consumir e compras possíveis em uma lista completa, da maior para a menor afinidade (0 a 5, não uma avaliação pessoal). Os cartões mostram a principal razão ou a ausência de evidência forte. Prioridades existentes desempatam; não há ordem alfabética nem rodízio. Filmes e séries disponíveis, obras do acervo e próximos itens de sequências podem ser registrados; Wishlist recebe a ação de Comprar. Obras concluídas, pausadas, abandonadas ou indisponíveis não são sugeridas. Sequências respeitam a continuidade e as oportunidades de completar a coleção; agrupamentos independentes não exigem ordem; o botão Ver Mais carrega todos os restantes em lotes, sem excluir o último cartão. Os filtros de Comprar, Continuar e seus adiamentos são específicos do Início e não alteram esta consulta completa. Os filtros da nova aba podem ser definidos em Preferências. Cronologia permanece no relógio da navegação.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.7.1 · 23/12/2026\n\n- Cronologia: corrige o início do ano no filtro Este Ano e valida os intervalos e meses. Botão Período à direita da busca; demais filtros e dados preservados.\n\n")
 docs['Guia de uso'][1]=docs['Guia de uso'][1].replace('## Período na Cronologia · 3.6.1','## Período na Cronologia · 3.7.1').replace('O botão Período fica à esquerda da busca','O botão Período fica à direita da busca')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.7.2 · 23/12/2026\n\n- Recomendado: selos Lacre Orgânico em sobreposição ao card, notas com ponto decimal e quatro faixas de afinidade coloridas, filtro por faixa, animação breve respeitando redução de movimento. Removidos a barra sob a nota e o cabeçalho de contagem. Algoritmo, prioridades e filtros anteriores preservados.\n\n")
 docs['Guia de uso'][1]+="\n\n## Selos de Afinidade · 5.8.9\n\nEm Recomendado, os selos utilizam as notas exibidas com uma casa decimal: Muito Alta 4.2–5.0 (verde), Alta 3.8–4.1 (verde-lima), Moderada 3.5–3.7 (âmbar), Baixa 0.5–3.4 (vermelho). O filtro Afinidades combina com busca, mídia, temas e finalidade; Todas restaura a faixa neutra nas Preferências. A classificação representa a pontuação, não a confiança estatística das amostras. O algoritmo de afinidade e a ordem das sugestões permanecem inalterados.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.7.3 · 23/12/2026\n\n- Recomendado: peso tipográfico dos números nos lacres reduzido de 700 para 500, sem alterar tamanho, cores, contorno ou funcionamento.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 3.7.4 · 23/12/2026\n\n- Recomendado: lacres de afinidade com números em peso regular (400), preservando o restante do estilo.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.0.0 · 23/12/2026\n\n- Motor preditivo local: regressão regularizada, efeitos autorais e temáticos aprendidos por perfil, interações positivas e negativas, especialização por mídia, confiança e prioridade de compra separadas.\n- Diagnóstico Preditivo: validação por grupos independentes e cronológica; comparação com 3.7.4 e média anterior. Lacres permanecem com a aparência anterior e mostram detalhes ao toque.\n- Automático por padrão; modo manual preserva pesos existentes. Nenhuma ficha ou avaliação é alterada.\n\n")
 docs['Guia de uso'][1]+="\n\n## Afinidades preditivas · 4.0.0\n\nA nota do lacre estima a avaliação futura (0–5), não prioridade nem confiança. Toque para abrir a composição da previsão. O motor usa regressão regularizada local, com uma amostra por sequência, efeitos por autoria, mídia, temas e pares com evidência de contraste. A preferência declarada é um sinal adicional. Avaliações sem data mantêm evidência histórica, mas não definem interesses recentes. Em Sistema → Afinidades, Automático aprende os efeitos por perfil; Manual escala fatores em relação à referência 15/25/50/10 e preserva pesos salvos. Diagnóstico Preditivo compara a 4.0 com 3.7.4 e a média, por grupos (sem datas) ou cronologicamente (somente datas confiáveis). Os resultados são retrospectivos e não garantem precisão futura. Todos os dados ficam no vault.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.0.1 · 23/12/2026\n\n- Sistema: controles de afinidade e Diagnóstico Preditivo reorganizados; resultados gráficos de validação, composição da previsão e indicadores de evidência mais legíveis.\n- Estatísticas: único seletor de perfil; autorias com pesquisa sem acentos e expansão em blocos de oito; mapa cruzado de combinações temáticas, seleção de eixos e detalhe por célula. Fórmula, histórico e preferências preservados.\n\n")
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.0.2 · 23/12/2026\n\n- Afinidades: interface compacta, sem textos explicativos redundantes, indicadores e ações centralizados, títulos e rótulos padronizados.\n- Combinações Temáticas: mapa de calor completo de 19 temas manuais, com células exclusivamente coloridas, sem rolagem lateral e comparação dos perfis pelos triângulos.\n- Diagnóstico Preditivo: exportação local JSON pseudonimizada com ambos os métodos, coeficientes, amostras, resultados e erros por tema e mídia. Motor e dados pessoais preservados.\n\n")
 docs['Guia de uso'][1]+="\n\n## Apresentação das afinidades · 4.0.2\n\nO seletor superior de Estatísticas controla todos os indicadores e as preferências temáticas. A matriz exibe os 19 temas manuais, sem rolagem horizontal; Curto e Longo são classificadores de duração, não pares aprendidos. Células positivas são verdes, negativas são rosas, neutras são cinzas e sem evidência são escuras. Em Ambos, o triângulo superior direito representa Meu Perfil; o inferior esquerdo, Perfil Dela. A escala de intensidade é relativa à maior interação exibida e é compartilhada pelos dois perfis. A matriz respeita o perfil e a mídia, mas conserva todos os temas mesmo com filtro temático. Toque para abrir o coeficiente, as amostras e as obras avaliadas. A busca de autorias ignora acentos e maiúsculas; Ver Mais acrescenta oito resultados.\n\nEm Sistema > Afinidades > Diagnóstico Preditivo, Exportar JSON executa os métodos ainda não realizados para o perfil escolhido e salva um arquivo em Sistema/Exportações. O pacote phantasmagoria/affinity-diagnostic/1 inclui evidências, pesos, coeficientes, amostras pseudonimizadas, métricas, previsões, resíduos, grupos de validação e recortes por tema e mídia. Não inclui nomes de autores, títulos, caminhos, resenhas ou imagens. Notas, datas e preferências permanecem dados pessoais: compartilhe o arquivo somente quando desejar uma análise. O arquivo não ajusta o motor automaticamente; permite comparar propostas e testar calibragem em dados independentes."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.0.3 · 23/12/2026\n\n- Mapa temático: títulos das linhas alinhados à esquerda, coluna de rótulos mais estreita, quadrados responsivos preservados.\n- Diagnóstico Preditivo: Copiar JSON executa os métodos restantes e copia o mesmo pacote da exportação em formato compacto; se a área de transferência estiver bloqueada, oferece seleção manual.\n\n")
 docs['Guia de uso'][1]+="\n\n## Copiar Diagnóstico · 5.8.8\n\nCopiar JSON copia o resumo das validações do perfil selecionado para colar no projeto. O ícone à direita inclui também as amostras, os coeficientes e os resultados individuais. Exportar JSON salva o relatório completo em Sistema/Exportações. Se a cópia automática estiver bloqueada, o texto fica selecionado para cópia manual."
 docs['Guia de uso'][1]+="\n\n## Páginas lidas · 5.8.6\n\nNa Visão Geral, a barra abaixo do calendário divide as páginas lidas entre livros, mangás e quadrinhos. O total inclui o progresso conhecido e a extensão das leituras concluídas. Uma revisita marcada após uma conclusão inicia nova contagem. Com filtro de período, entram os avanços registrados nas datas selecionadas. Páginas sem data entram apenas no total geral. Atividade usa o mesmo total. Episódios contam o primeiro progresso conhecido e os avanços por temporada, respeitando marcações avulsas.\n"
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.1.0 · 23/12/2026\n\n- Motor híbrido: regressão estrutural regularizada e similaridade entre obras independentes; a nota prevista é separada da ordenação.\n- Aprendizado prospectivo por perfil, com previsões anteriores às avaliações, comparação de motores e calibração automática conservadora.\n- Diagnóstico inclui erro prospectivo, motor ativo, previsões validadas, ranking (AUC), Top 20% e comparação com 4.0, 3.7.4 e média. Exportação e cópia preservam a privacidade.\n\n")
 docs['Guia de uso'][1]+="\n\n## Histórico do motor · 4.1.0\n\nAutomático usa a regressão 4.0 e um modelo de vizinhança com similaridade de temas (65%), autoria compartilhada (25%) e mídia (10%), quadrada e ponderada por amostra independente; três unidades de prior histórico moderam o sinal. A configuração inicial da versão 4.1 era Híbrido (35% de vizinhança ajustados à evidência), comparada a Estrutural (0%) e Similaridade (70%). Menos de oito amostras ou pouca evidência reduzem a vizinhança. O ranking usa ainda a frequência de notas altas entre obras semelhantes, sem alterar a nota exibida. Manual mantém os pesos e a fórmula estrutural; não aplica a escolha automática.\n\nAo abrir o vault e atualizar as fichas, o motor registra previsões locais para obras pendentes ou em andamento ainda não avaliadas, sem histórico avaliado na mesma sequência. Previsões são renovadas após 30 dias, dez novas amostras ou alteração relevante de preferências, metadados ou modo. Só uma primeira avaliação manual datada depois da previsão é validada por sequência; importações históricas, reavaliações e volumes adicionais não aumentam a evidência prospectiva. Não é necessário executar o diagnóstico para aprender.\n\nA calibração exige pelo menos 36 previsões independentes validadas e 12 novas desde a última decisão: seleciona a alternativa no bloco anterior de pelo menos 24 e compara no bloco recente de pelo menos 12, com ao menos seis notas altas e seis baixas na seleção, quatro de cada na validação. Usa MAE + 0.4 × (1 − AUC), exige ganho de 0.035 nos dois blocos, sem piorar o MAE ou AUC em mais de 0.02. Se a evidência for insuficiente, conserva o modelo. A escolha é feita separadamente por perfil, com janela de até 120 avaliações; o limite de 360 validações foi removido na versão 6.0. As validações retrospectivas sempre testam a configuração inicial 4.1, sem usar a escolha calibrada no futuro.\n\nO diagnóstico exportável inclui métricas, decisões e previsões prospectivas sem títulos, nomes, caminhos ou hashes de fichas. O registro fica nas preferências locais do plugin; preserve-as no backup e na sincronização. Uma obra sem previsão anterior não conta como teste prospectivo. Erro prospectivo mede a nota registrada antes da avaliação, não uma garantia de gosto ou confiança estatística. O AUC mede a separação entre avaliações altas (≥4.25) e demais; Top 20% mede a proporção de notas altas no quinto superior do ranking."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.2.0 · 23/12/2026\n\n- Comprar e Recomendado (compras): motivos temáticos identificados como Afinidade Temática ou Sinergia Temática, sem rótulos isolados nem perda dos pares; motivos autoexplicativos preservados.\n- Estatísticas e Diagnóstico: proporções de avaliações altas e baixas por obras independentes, considerando a participação de cada característica nos componentes avaliados de uma sequência. Contagens absolutas e médias observadas continuam disponíveis.\n- Fórmula preditiva, calibração 4.1 e registros prospectivos preservados.\n\n")
 docs['Guia de uso'][1]+="\n\n## Evidência Proporcional · 4.2.0\n\nA previsão continua usando a regressão regularizada e o motor híbrido da 4.1: a quantidade bruta de notas baixas não é uma penalidade isolada de um tema. Cada obra avulsa ou coleção de composição sequencial é uma amostra independente; a nota da série agrega os componentes avaliados, sem inventar notas para componentes não avaliados. Coleções independentes (editoriais, antologias) contam suas obras separadamente.\n\nNas estatísticas, os percentuais Altas (média real da obra independente ≥ 4.25, exibida como 4.3) e Baixas (menor que 3) são proporções da evidência observada. Cada sequência oferece uma unidade de evidência no total; se uma característica aparece em apenas parte dos volumes avaliados, recebe essa fração da unidade. A média observada da sequência é a média aritmética de suas notas; o modelo preditivo continua usando sua ponderação histórica. A contagem de amostras mostra as obras independentes que apresentaram a característica, sem somar volumes como obras. Wishlist e obras sem nota não compõem a porcentagem de avaliações. O diagnóstico exporta as contagens de componentes, massa, média e proporções por tema, autoria pseudonimizada e par.\n\nNa seção Comprar, os motivos explícitos são preservados. Afinidade Temática identifica um tema aprendido; Sinergia Temática identifica uma interação positiva entre os dois temas. Essas indicações não mudam a ordem de compra."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.2.1 · 23/12/2026\n\n- O botão + da navegação abre o mesmo menu Adicionar do Início em todas as abas. Ações contextuais das fichas preservadas.\n\n")
 docs['Guia de uso'][1]+="\n\n## Adicionar · 4.2.1\n\nO botão + do cabeçalho abre o mesmo menu em todas as abas: Obra, Registro Rápido, Coleção, Autor, Pensamento e Ideia."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n'+"## 4.3.0 · 23/12/2026\n\n- Séries e Filmes são mídias distintas na Estante, Autores, Coleções, Recomendado e Estatísticas. Anime mantém filmes e séries de anime. Ordem: Livros, Quadrinhos, Mangás, Anime, Séries, Filmes, Jogos e Outros. Outros usa ícone compacto.\n- Preferências das abas antes agrupadas em Filmes migram para Séries e Filmes; fichas e avaliações permanecem intactas.\n\n")
 docs['Guia de uso'][1]+="\n\n## Mídias · 4.3.0\n\nSéries e Minisséries não animadas aparecem em Séries; Filme, Curta e Documentário aparecem em Filmes, salvo as classificações de Anime já suportadas. A barra de mídia permite combinar qualquer seleção. Outros mantém música, podcasts e vídeos no agrupamento geral. As seleções anteriores de Filmes nos filtros cumulativos são expandidas para Séries e Filmes; os filtros específicos continuam válidos. Em Estatísticas, escolha a mídia desejada. O motor de afinidade já distinguia essas categorias e não foi alterado."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.0 · 23/12/2026\n\n- Duração audiovisual por episódio, temporada e obra, com cálculo integral, disponível, previsto, consumido e restante.\n- Curto e Longo dinâmicos, sem classificação Curto definitiva em obras abertas.\n- Diagnóstico e importação de durações granulares.\n\n')
 docs['Guia de uso'][1]+="\n\n## Duração audiovisual · 4.4.0\n\nEdite Minutos por Episódio na obra ou temporada, e Min. na lista de episódios. A prioridade é episódio > temporada > obra. Marque Aproximada se a fonte fornece uma média. A duração total manual é alternativa quando não há cálculo completo. Toque no campo Duração ou Prevista para consultar as cinco métricas. Curto exige extensão integral conhecida; Longo pode ser decidido pelo limite já ultrapassado. Episódios sem data ou status de lançamento não são considerados disponíveis automaticamente."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.1 · 23/12/2026\n\n- Cards compactos do Início: removida a duração restante do Continuar; mantidos temporada, progresso e porcentagem. Durações nas fichas, cálculos e estatísticas preservadas.\n\n')
 docs['Guia de uso'][1]+="\n\n## Cards compactos · 4.4.1\n\nContinuar mostra temporada, progresso e porcentagem, sem duração restante. Consulte as durações na ficha ou nas estatísticas."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.2 · 23/12/2026\n\n- Datas de consumo existentes são adotadas sem a antiga marcação de estimativa. Novos históricos exigem datas pessoais fornecidas; ano, situação e progresso sem dia ficam sem data. Durações aproximadas continuam disponíveis.\n\n')
 docs['Guia de uso'][1]+="\n\n## Diagnóstico Preditivo · 4.4.2\n\nDatas existentes são definitivas para o vault. A importação não inventa dias: quando apenas o ano é fornecido, mantém o ano e o progresso sem registrar uma data de consumo. Uma amostra é parcial quando algum componente está sem data; Sem Data indica ausência completa."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.3 · 23/12/2026\n\n- Temas dos cartões no iPad e demais telas de toque: mantenha o dedo sobre um cartão por um instante para mostrar os temas, sem abrir a ficha. Toque normal e rolagem continuam funcionando; no iPad com trackpad, basta passar o cursor. No computador, o hover permanece nativo.\n- iPad: barras de mídia, navegação, busca, ordenação e filtros compactos; seletores de 26 px com contorno e cantos iguais aos outros controles, adaptados a painéis estreitos.\n\n')
 docs['Guia de uso'][1]+="\n\n## Temas por toque · 4.4.3\n\nNo iPad, pressione o cartão ou a capa por um instante para revelar os temas, ou passe o cursor com o trackpad. O toque breve abre a ficha normalmente. No computador, basta passar o mouse."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.4 · 24/12/2026\n\n- Preferências: botão Restaurar Tudo na mesma linha de Configurar Aba, com confirmação. Restaura mídias, filtros e preferências de todas as abas; preserva as demais configurações e o acervo.\n\n')
 docs['Guia de uso'][1]+="\n\n## Preferências · 4.4.4\n\nEm Sistema → Preferências, escolha qual aba restaurar e confirme. Não altera temas, afinidades, identidade ou registros pessoais."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.5 · 24/12/2026\n\n- Adicionados Recentemente passa a ser a ordenação padrão da Estante e das Coleções. Ordenações salvas e Favoritos Primeiro continuam disponíveis.\n- Ícone e texto do botão Restaurar Tudo centralizados.\n\n')
 docs['Guia de uso'][1]+="\n\n## Ordem padrão · 4.4.5\n\nEstante e Coleções usam Adicionados Recentemente sem uma ordenação configurada. Preferências personalizadas continuam válidas. Restaurar Aba adota os novos padrões para a aba selecionada."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.6 · 24/12/2026\n\n- Restaurar Aba substitui Restaurar Tudo: restaura somente a aba selecionada em Configurar Aba, incluindo todos os seus perfis de mídia e combinações. As demais abas e dados pessoais permanecem intactos.\n\n')
 docs['Guia de uso'][1]+="\n\n## Restaurar Aba · 4.4.6\n\nEm Sistema → Preferências, escolha a aba em Configurar Aba e toque em Restaurar Aba. A confirmação identifica a aba; seus filtros, mídias, ordenações e buscas voltam aos padrões. As outras abas não são restauradas. Esse comportamento substitui o Restaurar Tudo das versões anteriores."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.7 · 24/12/2026\n\n- Guia de Estrelinhas no Início, antes de Atualizações Recentes: escala de 0.5 a 5.0 por experiência pessoal, exemplos clicáveis do acervo e preferência independente dos Ecos.\n- Autores usa Melhor Avaliação como ordenação padrão; Favoritos Primeiro permanece disponível.\n\n')
 docs['Guia de uso'][1]+="\n\n## Guia de Estrelinhas · 4.4.7\n\nO painel apresenta as dez pontuações por satisfação com a experiência, sem relação obrigatória com a marcação de favorito. Mostra até três obras do perfil pessoal com a nota exata (séries e animes usam a meia estrela mais próxima, com empate para cima), priorizadas pela data de registro da avaliação. Em cada nota, uma coleção serializada aparece pelo volume avaliado mais recentemente naquela faixa. Fichas antigas sem esse dado entram depois, por término/consumo conhecido quando disponível; não inventa datas nem mistura o acervo da namorada. Resultados são recalculados ao atualizar o Início. Em Sistema → Preferências → Início, escolha Mostrar ou Ocultar Guia de Estrelinhas; Restaurar Aba volta a mostrá-lo. Autores passa a usar Melhor Avaliação como padrão; as escolhas personalizadas permanecem válidas."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.8 · 24/12/2026\n\n- Guia de Estrelinhas: faixas horizontais compactas em coluna única, cores de semáforo (verde, cinza e vermelho), descrições em tons correspondentes e capas salientes clicáveis à direita. Removidos o subtítulo e os rótulos redundantes dos exemplos.\n\n')
 docs['Guia de uso'][1]+="\n\n## Guia de Estrelinhas · Visual 4.4.8\n\nAs notas aparecem em faixas de 5.0 a 0.5. Os exemplos aparecem apenas como capas na extremidade direita; toque na capa para abrir a ficha. Os critérios e a preferência de exibição permanecem iguais."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.9 · 24/12/2026\n\n- Guia de Estrelinhas: estrelas com as cores normais das avaliações, rótulos junto à nota e às estrelas, e cards com a paleta das afinidades (verde, verde-claro, amarelo e vermelho), aplicada às faixas de avaliação. Capas maiores e cards ligeiramente mais altos; capas mantidas na extremidade direita, inclusive quando houver somente uma. O hover mostra o nome da obra e reproduz o balanço padrão das capas.\n\n')
 docs['Guia de uso'][1]+="\n\n## Guia de Estrelinhas · Visual 4.4.9\n\nOs rótulos aparecem imediatamente após as estrelas, com a cor da faixa da nota. As estrelas usam o mesmo preenchimento padrão das avaliações. Os cards usam a paleta das afinidades, com faixas próprias da escala de notas. Passe o cursor sobre uma capa ou mantenha um toque prolongado para ver o título da obra."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.10 · 24/12/2026\n\n- Guia de Estrelinhas: removida a dica duplicada das capas, mantendo o título da obra e a acessibilidade. Hover dos cards com brilho glass discreto, borda realçada e ampliação sutil; o balanço das capas continua independente. Respeita a preferência por movimento reduzido.\n\n')

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.11 · 24/12/2026\n\n- Guia de Estrelinhas: pequeno ponto separador entre as estrelas e o rótulo. A nota 4.0 passa a se chamar Ótima.\n\n')

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.12 · 24/12/2026\n\n- Guia de Estrelinhas: separador circular de 4 px com espaçamento simétrico e alinhamento vertical refinado do número, estrelas, ponto e rótulo.\n\n')

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.4.13 · 24/12/2026\n\n- Guia de Estrelinhas: cada coleção serializada é representada somente pela obra avaliada mais recentemente, antes da seleção por nota. Obras de coleções independentes continuam elegíveis individualmente.\n\n')
 docs['Guia de uso'][1]+="\n\n## Guia de Estrelinhas · Coleções serializadas\n\nUma coleção serializada pode aparecer uma vez por nota. Se dois volumes receberam 4.0 e outro recebeu 5.0, o mais recente entre os de 4.0 concorre nessa faixa e o de 5.0 concorre na dele. Obras avulsas e membros de coleções independentes concorrem individualmente. Cada faixa mostra até três capas do perfil pessoal."

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.0 · 24/12/2026\n\n- Históricos concretos e editáveis: consumo informado sem dia recebe um registro normal. O ano informado prevalece; sem informação pessoal, para conclusões usa-se o lançamento a partir de 2015 e um dia escolhido de forma estável entre 2015 e 2025 para obras anteriores. O lançamento e os limites de consumo são respeitados.\n- Avaliar, alterar ou retirar uma avaliação cria um registro próprio no Histórico e na Cronologia, separado do progresso. O registro pode ser editado ou excluído; a nota atual é recalculada.\n- Sistema → Diagnóstico → Corrigir Históricos permite revisar e confirmar a recuperação de registros ausentes, com Desfazer. Nenhuma reparação ocorre em segundo plano.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.1 · 24/12/2026\n\n- Visual dos registros de avaliação: destaque dourado discreto, estrelas preenchidas no padrão habitual, mudanças com seta e indicação de temporada. A edição agrupa data/hora e as duas notas em cartões adaptáveis. Cronologia compacta: título, situação, progresso e comentários curtos fluem na mesma linha quando houver espaço, com horário à direita. O progresso de episódios não é repetido em outra linha; textos significativos são preservados. Nenhum dado de consumo ou avaliação é modificado.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.2 · 24/12/2026\n\n- Alinhamento vertical de ícones, títulos, datas, status, notas e horários no Histórico, Cronologia e Atualizações Recentes. O botão Ver Mais das Atualizações Recentes abre diretamente a Cronologia.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.3 · 24/12/2026\n\n- Guia de Estrelinhas: até três capas por nota, sem repetir coleções serializadas, e uma geometria compartilhada de alinhamento vertical entre nota, estrelas, separador e rótulo.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.4 · 24/12/2026\n\n- Busca na Estante: correspondência exata do título aparece antes de resultados parciais ou de outros metadados, independentemente da ordenação escolhida. A ordem selecionada permanece entre os demais resultados; filtros e agrupamento continuam ativos.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.5 · 26/12/2026\n\n- Ao registrar ou alterar uma nota de 0,5 a 5, a obra é concluída com um registro comum de histórico, sem duplicar conclusões. Em séries e animes, somente as temporadas avaliadas e seus episódios lançados são concluídos; retirar a nota não desfaz o consumo.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.5.6 · 26/12/2026\n\n- Diagnóstico: Corrigir Conclusões por Nota, com prévia selecionável de obras e temporadas, datas de conclusão, preservação das notas e histórico e opção de desfazer. Episódios lançados depois da avaliação conhecida não são incluídos.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.6.0 · 26/12/2026\n\n- Diagnóstico unificado: registros e conclusões ausentes entram na mesma contagem, filtros, seleção e resolução; correções locais são agrupadas num lote reversível. As revisões de idioma ficam visíveis no mesmo fluxo.\n- Avaliações não são prova de conclusão de obras pausadas, abandonadas ou de temporadas parcialmente consumidas. Correção retroativa apenas para obras pendentes sem evidência de consumo anterior; as avaliações e históricos permanecem intactos.\n\n')
 docs['Guia de uso'][1]+="\n\n## Histórico editável · 4.5.0\n\nAs conclusões e avaliações são eventos comuns na ficha. Uma nota não muda o progresso nem distribui avaliações entre temporadas. A exportação pode recuperar início e conclusão do Histórico sem gravar nas fichas. Ao importar consumo sem dia exato, use consumedMonth (AAAA-MM) ou consumedYear (ano). Sem período, o painel usa o lançamento a partir de 2015 ou um dia de 2015 a 2025 para obras anteriores ou sem lançamento conhecido. A data respeita as sessões e a disponibilidade dos episódios. Confira e edite no Histórico. Não se criam horários nem sessões intermediárias. Se houver episódios posteriores, a data respeita sua disponibilidade. A avaliação aparece como evento próprio com nota, data e, quando registrada, hora. Uma alteração ou remoção registra a nota anterior e a nova. No Histórico, use Editar Avaliação para corrigir data, hora e notas; a nota atual acompanha os registros. Para completar fichas antigas, abra Diagnóstico → Corrigir Históricos, confira e aplique a prévia."
 docs['Guia de uso'][1]+="\n\n## Temporadas e episódios · 5.3.1\n\nToque na estrela de um episódio assistido ou abra Ações da obra → Avaliar episódios. A nota anterior da temporada vale para os episódios já vistos. A nota geral antiga serve de base quando não havia notas de temporada. Notas individuais têm prioridade. A temporada usa a média dos episódios vistos e avaliados. A obra usa a média das temporadas avaliadas com o mesmo peso. Sem nota não conta como zero.\n\nO círculo controla o consumo. Desmarcar desfaz a marcação automática sem criar um evento inverso. Textos, fixações, vínculos e notas são preservados. Para revisar pares antigos, abra Diagnóstico.\n\n## Página da obra · 5.2.1\n\nNa barra superior, use a pena para a resenha, o bloco de notas para anotar ou citar e a lista com sinal de mais para registrar progresso. As seções aparecem quando têm conteúdo. O Histórico inclui as datas de início e conclusão. Se ainda não houver temporadas, use Ações da obra para adicionar uma ou buscar episódios. Ver Mais traz os próximos registros sem sair da obra. Os links da Cronologia mostram o evento correspondente.\n\n## Ações da ficha · 5.2.0\n\nEm Editar Ficha → Ações da obra, Dados pessoais e datas permite revisar consumo, avaliação e histórico só daquela obra. Para consumo sem dia exato, escolha a situação e informe o período em AAAA ou AAAA-MM se souber. Corrigir metadados seleciona só a ficha aberta, inclusive em coleções. Use as ações para ver a afinidade, definir ou liberar o foco, reativar sugestões adiadas, registrar progresso e escrever uma resenha. Nas séries, confira a duração audiovisual e gerencie temporadas. As consultas usam os dados salvos. Salve ou descarte as alterações antes de abrir outro editor.\n\nEm Editar Coleção → Ações da coleção, consulte Publicação e consumo, organize obras ou revise os temas. Em Registrar Progresso, use Título Opcional, Revisita e Fixar Registro. Toque na metade esquerda de uma estrela para meia nota ou na direita para a nota inteira. As setas ajustam a nota e × limpa o valor. Para mudar os pesos de afinidade, mova as divisões da barra no modo Manual. Use Salvar para confirmar."
 docs.Verificação[1]+="\n\n## Datas de Lançamento · 5.6.5\n\nUma resposta sem data segura pode encerrar a busca mesmo se outro catálogo falhar. Sem resposta válida, falhas temporárias voltam à fila automaticamente. Erros permanentes ficam indisponíveis para nova consulta por Retomar.\n\n## Datas de Lançamento · 5.6.4\n\nEm Diagnóstico → Lançamentos, confira os avisos Restaurar data anterior. Selecione as correções e confirme a prévia. O painel compara a sugestão antiga com a ficha atual e exige um ISBN único. A opção Manter minha data preserva o valor atual. Registro Rápido → Desfazer Última Importação reverte o último lote.\n\nImpressos usam a edição cadastrada. Uma data histórica parcial só pode ganhar precisão no mesmo período. Mudanças de previsão exigem confirmação da editora para o ISBN e volume corretos. Sem evidência suficiente, a ficha é preservada sem alerta de divergência.\n\nManter minha data guarda a escolha para a ficha, o campo e o par de datas em conflito. Uma proposta diferente pode gerar novo alerta. Para rever uma divergência ainda presente, abra Datas Mantidas e use Desfazer. A decisão não altera a ficha. A mesma regra vale para autoria e estúdios.\n\nConsultar inicia a fila manualmente. Minimizar a janela mantém a consulta ativa. Ela volta sozinha ao recuperar a conexão. O sistema operacional pode limitar a execução em segundo plano. Pausar mantém a fila parada até Retomar. Fechar o Diagnóstico mantém as duas consultas em andamento. Falhas temporárias voltam ao fim da fila. Sem data segura, a ficha permanece intacta. No mesmo dispositivo, uma rodada ativa pode continuar ao reabrir o aplicativo. Retomar preserva resultados ainda válidos.\n\nO cadastro e Completar usam datas brasileiras de cinema. Sem evidência regional segura, o cadastro automático deixa o campo vazio. Em Copiar Pedido, confira a regra de cinema de IMPORTAR.md. O formato JSON não identifica o território da data por conta própria.\n\nPara cinema, a referência é a estreia brasileira. O Diagnóstico usa o AdoroCinema com título e direção compatíveis ou sinaliza para revisão uma data explicitamente brasileira no Wikidata. Sem confirmação regional, preserva a ficha.\n\nNo Diagnóstico, use Consultar para conferir datas ausentes, parciais, futuras ou de hoje ainda sem confirmação. A data completa passada prevalece sobre uma marca antiga de anúncio. Temporadas e episódios são avaliados separadamente. Apenas fichas com rota de consulta compatível entram na fila. A consulta usa títulos ou identificadores públicos. Pause e retome pelo mesmo botão. O filtro Lançamentos mostra as propostas por obra, inclusive temporadas e episódios cadastrados. Consulte a fonte e confirme a seleção. Desfaça pelo Registro Rápido. Sem edição ou data segura, a ficha fica intacta. Fontes disponíveis conforme a mídia e o identificador incluem Google Books, Open Library, Steam, AdoroCinema, Wikidata, TVMaze, AniList, Jikan, BrasilAPI, Apple e editoras com consulta por ISBN. Áudio sem ID exato exige revisão manual.\n\n## Data de Autores · 5.6.0\n\nUma consulta iniciada manualmente continua com a janela minimizada e respeita a conexão e o prazo do Wikidata. As consultas avançam sem pausas fixas entre lotes, respeitando o limite da fonte. O painel tenta retomar rodadas ativas ao reabrir no mesmo dispositivo. Pausar exige Retomar. A fila preserva as verificações válidas.\n\nA fila e o contador excluem autores com nascimento e falecimento completos confirmados pelo Wikidata e estúdios de jogos com fundação e encerramento confirmados. A confirmação local não expira por tempo. Datas parciais, divergentes ou sem confirmação continuam elegíveis. Se todas as fichas estiverem confirmadas, a linha fica oculta.\n\n\nEm Diagnóstico, use Consultar para iniciar a verificação no Wikidata. O mesmo botão permite pausar e retomar as fichas pendentes. Com a rodada completa, Consultar inicia uma nova conferência. Para estúdios vinculados a jogos, a consulta verifica Fundação e Encerramento. O filtro Autores mostra datas diferentes e mais precisas. Confira a fonte antes de resolver. Abrir o Diagnóstico e usar Reverificar apenas releem os resultados locais de autoria. Para desfazer o último lote, use Registro Rápido → Desfazer Última Importação.\n\n## Recuperação · 5.1.0\n\nRegistro Rápido mostra Recuperar Importação se um pacote foi interrompido e Desfazer Última Importação quando há um pacote reversível. Desfazer lote antigo usa o registro separado da importação anterior aos pacotes. Confira a data e a quantidade antes de confirmar."
 docs.Verificação[1]+="\n\n## Diagnóstico unificado · 4.6.0\n\nEm Sistema → Diagnóstico, use o filtro Histórico para conferir os registros ausentes. Uma nota isolada não indica conclusão nem autoriza criar uma data de consumo. Para consumos sem registro, confira a data sugerida no filtro Histórico e selecione as fichas que deseja corrigir. A operação admite desfazer. Séries com episódios não consumidos, obras pausadas, abandonadas ou em andamento não recebem alerta de conclusão só por uma avaliação. A resolução é individual ou em lote na mesma lista, reversível por Desfazer Importação em Lote.\n\n"
 docs.Verificação[1]+="\n\nAs revisões de idioma aparecem na mesma lista e têm seu total identificado. Use a busca, os filtros, Adiar e Resolver Seleção para todos os tipos de aviso. Registros inválidos, IDs repetidos, datas futuras e avaliações divergentes exigem revisão, sem reescrita automática."
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.6.1 · 26/12/2026\n\n- Temporadas com todos os episódios assistidos ficam concluídas mesmo sem nota; progresso parcial, total desconhecido e novos episódios recalculam a apresentação. O registro manual de progresso conclui a obra quando aplicável. O Diagnóstico pode registrar conclusões antigas comprovadas pelo progresso, sem modificar avaliações ou registros existentes.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.6.2 · 26/12/2026\n\n- Autores: Melhor Avaliação mantém a média por obra ou sequência e resolve empates pela quantidade de fichas avaliadas da maior nota à menor; o nome é o último desempate. Outros modos intactos. Diagnóstico Preditivo não exibe Datas Confirmadas; cálculo cronológico e exportação preservados.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 4.6.3 · 26/12/2026\n\n- Correção direcionada de temas para obras e fichas de coleções no Registro Rápido. Modos compartilhado e individual por JSON, prévia da herança e pedidos compactos; divergências do Diagnóstico podem ser resolvidas por ID, sem modificar dados pessoais.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 6.1.1 · 26/12/2026\n\n- Diagnóstico Preditivo mais compacto, com cores dos temas, tabelas responsivas e ano integrado aos indicadores do histórico.\n\n## 6.1.0 · 26/12/2026\n\n- Diagnóstico Preditivo unificado com Resumo, Desempenho, Temas, Histórico e guia pesquisável.\n\n## 6.0.0 · 26/12/2026\n\n- Afinidade adaptativa com seis motores, risco de rejeição e interesse separado da nota. Diagnóstico por ano, validação repetida e características narrativas opcionais.\n- Adiadas segue a ordem de leitura por coluna.\n\n## 5.8.9 · 26/12/2026\n\n- Adiadas ajusta de uma a três colunas ao tamanho da lista e da tela e mantém Reativar Todas fora da rolagem.\n- A faixa Moderada começa em 3.5. Baixa vai até 3.4. As previsões, os pesos, as cores de cada faixa e a ordem das sugestões permanecem iguais.\n\n## 5.8.8 · 26/12/2026\n\n- Diagnóstico Preditivo recupera o botão Copiar JSON para o resumo. O ícone à direita copia o diagnóstico completo. Cada ação confirma o conteúdo copiado.\n\n## 5.8.7 · 26/12/2026\n\n- Contagem de páginas e episódios corrigida. Calendário mensal compacto e legendas simplificadas.\n\n## 5.8.6 · 26/12/2026\n\n- Páginas lidas abaixo do calendário na Visão Geral. Ícone neutro para Copiar Resumo no Diagnóstico Preditivo.\n\n## 5.8.5 · 26/12/2026\n\n- Diagnóstico Preditivo com os três indicadores de dados ausentes na mesma linha e ícone para copiar o resumo ao lado de Copiar Completo.\n\n## 5.8.4 · 26/12/2026\n\n- Diagnóstico e Diagnóstico Preditivo exibem a versão em execução. A validação identifica os modelos pelo nome.\n\n## 5.8.3 · 26/12/2026\n\n- Espaçamento mais compacto no PDF do Recomendado, mantendo o tamanho do texto e uma faixa de afinidade por página.\n\n## 5.8.2 · 26/12/2026\n\n- Filtros de afinidade combináveis no Oráculo, Continuar, Comprar e Lançamentos.\n\n## 5.8.1 · 26/12/2026\n\n- Comprar e Consumir só aparecem em formatos adquiríveis no PDF e na lista copiável. Cada faixa de afinidade começa em uma nova página do PDF. Phantasmagoria permanece em todas as páginas e Recomendado aparece só na primeira.\n\n## 5.8.0 · 26/12/2026\n\n- Exportar Recomendado em PDF ou lista copiável com os filtros ativos, por faixa de afinidade e mídia.\n\n## 5.7.5 · 26/12/2026\n\n- Os cards agrupados de LEGO e Figures exibem apenas a contagem e o percentual abaixo da barra.\n\n## 5.7.4 · 26/12/2026\n\n- Pilha de capas restaurada para LEGO e Figures na Estante e em Coleções.\n\n## 5.7.3 · 26/12/2026\n\n- Recortar preserva a transparência da capa em PNG. Para refazer um recorte antigo, use Recortar com o original preservado.\n\n- Comprar mostra no máximo um item por formato de Outros, inclusive em Ver Mais, mesmo com poucas sugestões culturais.\n\n## 5.7.2 · 26/12/2026\n\n- Comprar intercala colecionáveis com obras culturais. Imagens de produtos preservam transparência e ajustam margens. O editor mantém o código ao lado da publicação. Cards individuais usam a sacola sem repetir a posse ou as peças. A Estante mostra a proporção adquirida e percentuais na cor da situação.\n\n## 5.7.1 · 26/12/2026\n\n- Comprar usa links cadastrados e buscas por fabricante e código. Cadastro e correções aceitam ASIN e vários links de compra.\n\n## 5.7.0 · 26/12/2026\n\n- LEGO e Figures em Outros, com fabricante, Código de Produto e peças para LEGO. Estoque e notas independem de consumo.\n\n## 5.6.5 · 26/12/2026\n\n- Lançamentos distingue ausência de data segura, indisponibilidade e novas tentativas.\n\n## 5.6.4 · 26/12/2026\n\n- Contagens de verificação junto aos títulos das consultas. Recuperação seletiva das datas de edição substituídas por sugestões bibliográficas anteriores.\n\n## 5.6.3 · 26/12/2026\n\n- Diagnóstico de impressos por edição. Datas históricas incompatíveis deixam de gerar alertas. A busca de capas não transfere o ano original para a ficha.\n\n## 5.6.2 · 26/12/2026\n\n- Alertas de datas com ações alinhadas e comparação em linha própria. Divergências entre anos passados em impressos com ISBN exigem revisão manual.\n\n## 5.6.1 · 26/12/2026\n\n- Manter minha data no Diagnóstico. Sugestões bibliográficas menos precisas deixam de gerar antecipações.\n\n## 5.6.0 · 26/12/2026\n\n- Diagnóstico contínuo. Fechar a janela mantém as consultas ativas. Fichas disponíveis avançam sem intervalo fixo entre elas. As fontes mantêm seus limites próprios.\n\n## 5.5.9 · 26/12/2026\n\n- As duas consultas de datas do Diagnóstico continuam com a janela minimizada enquanto o sistema permite a execução em segundo plano.\n\n## 5.5.8 · 26/12/2026\n\n- Consultas de datas repetem pendências com intervalos progressivos até concluir ou pausar.\n- Participação parcial em uma coleção mostra apenas as obras creditadas na ficha de autoria.\n\n## 5.5.7 · 26/12/2026\n\n- Data de Autores retoma a consulta de pessoas e estúdios depois de interrupções temporárias.\n\n## 5.5.6 · 26/12/2026\n\n- Datas de Lançamento aguarda o retorno da conexão e da janela ativa, isola falhas e repete tentativas pendentes.\n\n## 5.5.5 · 26/12/2026\n\n- Cadastro e pedidos de importação de filmes, curtas e documentários priorizam a estreia brasileira. Anos internacionais ficam restritos à identificação da obra.\n\n## 5.5.4 · 26/12/2026\n\n- Datas de Lançamento usa a estreia brasileira para cinema. Alertas antigos de outras regiões deixam de aparecer.\n\n## 5.5.3 · 26/12/2026\n\n- Removidas dicas repetidas no Diagnóstico, nas fichas, nos controles de avaliação e nos episódios. Mantidos nomes acessíveis e informações complementares.\n\n## 5.5.2 · 26/12/2026\n\n- Lançamentos já publicados com data completa saem da consulta. Busca por ISBN com fontes alternativas, novas consultas de áudio e controle compartilhado de requisições.\n\n## 5.5.1 · 26/12/2026\n\n- Data de Autores dispensa fichas com as duas datas completas confirmadas, inclusive estúdios de jogos.\n\n## 5.5.0 · 26/12/2026\n\n- Datas de Lançamento no Diagnóstico, com consulta manual, prévia, seleção e desfazer. Cinza Neutro para Péssima e Detestável.\n\n## 5.4.3 · 26/12/2026\n\n- Estúdios de jogos entram na conferência manual. O encerramento acinzenta o cartão e o logotipo e preserva a cor dos corações.\n\n## 5.4.2 · 26/12/2026\n\n- Data de Autores agora começa somente por comando no Diagnóstico. Use Consultar, Pausar ou Retomar.\n\n## 5.4.1 · 26/12/2026\n\n- Consultas de autoria com retomada por ficha, progresso separado de identificação e falhas isoladas. Péssima e Detestável em vermelho escuro dessaturado.\n\n## 5.4.0 · 26/12/2026\n\n- Conferência automática de nascimento e falecimento no Wikidata. Revise divergências no Diagnóstico, em Autores.\n\n## 5.3.1 · 26/12/2026\n\n- Guia e estatísticas usam a mesma faixa de meia estrela. Médias e afinidades preservam a precisão da obra. Datas alinhadas e nota à esquerda. Péssima e Detestável em cinza avermelhado.\n\n## 5.3.0 · 26/12/2026\n\n- Notas por episódio, médias por temporada e série, histórico compacto e limpeza reversível dos pares antigos no Diagnóstico.\n\n## 5.2.1 · 26/12/2026\n\n- A página oculta seções vazias. Use a barra superior para escrever a primeira resenha, anotar ou registrar progresso.\n\n## 5.2.0 · 26/12/2026\n\n- Página única para a obra, com resenha, histórico e anotações. Ver Mais expande cada lista separadamente.\n- Editores com Ficha e Ações, atalhos de capa compactos e Registro Rápido reorganizado.\n- Avaliação direta nas estrelas e ajustes de afinidade pela barra.\n\n## 5.1.0 · 26/12/2026\n\n- Contraste corrigido nas listas de seleção do painel e dos editores.\n- Ações nomeadas nas configurações de obras e coleções. Consulte afinidade, duração e publicação sem depender de cliques em números.\n- Título opcional e controles de registro visíveis. Seleção de meias estrelas e ajuste dos pesos por toque.\n- Registro Rápido identifica separadamente a recuperação de pacotes e o desfazer de lotes antigos.\n\n## 5.0.4 · 26/12/2026\n\n- Datas automáticas de consumo restauradas nas importações. Aceita mês e ano ou somente ano.\n- Diagnóstico propõe datas para consumos sem registro, com seleção, prévia e desfazer.\n\n## 5.0.3 · 26/12/2026\n\n- Notas preservam o progresso. O Diagnóstico não propõe conclusão por nota.\n- Exportações consultam o Histórico sem alterar fichas. O ano isolado é preservado sem inventar um dia.\n- Correções em referências, renomeação, idiomas e resumo de afinidade.\n\n## 5.0.2 · 26/12/2026\n\n- Guia de Estrelinhas mostra uma obra por coleção serializada em cada nota, com até três capas pessoais por faixa.\n\n## 5.0.1 · 26/12/2026\n\n- Compartilhado grava os temas nos volumes. Use o Diagnóstico para sincronizar fichas antigas, com prévia e desfazer.\n\n## 5.0.0 · 26/12/2026\n\n- Importação compacta, coleções com obras existentes, exportação Projeto, resolução temática local e cache de afinidade.\n\n')
 docs['Guia de uso'][1]+="\n\n## Referência histórica · 5.8.4\n\nO Diagnóstico Preditivo compara o Híbrido, que combina estrutura e similaridade, o Estrutural, o método Clássico e a Média das avaliações de treino. Maiores Erros usa o Híbrido na validação retrospectiva. Motor Ativo mostra o método usado no perfil. A versão no título identifica o plugin em execução.\n"
 docs['Guia de uso'][1]+="\n\n## Afinidade · 6.0.0\n\nEm Automático, o Adaptativo começa com o histórico do perfil e combina mídia, temas, autoria, interesses recentes e obras semelhantes. Uma sequência tem o peso de uma amostra. O bônus de autoria favorita continua na previsão. A preferência explícita por um tema atua na ordem de recomendação, com influência moderada pela média, quantidade, dispersão e validações anteriores. A nota do selo estima satisfação. A faixa Moderada começa em 3.5. Manual preserva os pesos e o cálculo estrutural.\n\nEm Comprar, o risco estimado de nota até 2.5 pode reduzir a prioridade sem modificar a nota prevista. O cálculo utiliza a frequência de rejeição entre amostras semelhantes com ajuste pela frequência geral do perfil. Antes de oito amostras, não há estimativa. A probabilidade é experimental. Uma diferença de prioridade não bloqueia a compra nem altera o acervo.\n\nDesde a 9.6.6, os traços narrativos manuais foram desativados. A classificação utiliza temas e tags; os dados legados são preservados apenas para compatibilidade.\n\n### Diagnóstico Preditivo\n\nPor Amostras faz cinco repetições de cinco divisões, mantendo uma sequência inteira no mesmo grupo. O painel mostra a média das repetições. Recortes e Erros usam a primeira divisão completa. Cronológico treina apenas com amostras datadas anteriores a cada alvo, até 48 alvos após pelo menos cinco amostras anteriores. Datas atribuídas ou aproximadas podem limitar a interpretação cronológica.\n\nMotores compara seis opções automáticas nas mesmas amostras. Sem preferências usa a mesma opção automática sem declarações atuais. Preferências e características atuais podem refletir conhecimento posterior à avaliação. As comparações são exploratórias. Referência preserva a comparação histórica, com Híbrido, Estrutural, Clássico e Média. Manual continua disponível e suas previsões reais entram no histórico quando usado.\n\nAdaptativo separa o interesse declarado da satisfação. Autoral combina o histórico híbrido e o bônus de autoria, sem reforço explícito dos temas. Contextual testa ainda uma contribuição temática calibrada na nota. Estrutural, Híbrido e Similaridade preservam as três alternativas anteriores.\n\nErro é a distância média em estrelas. Viés positivo indica otimismo. Os intervalos de 95% são aproximações para o erro médio a partir de dez amostras e não incluem toda a incerteza de treino. AUC compara a ordem de avaliações de pelo menos 4.25 com as demais. Top 20% mede a proporção dessas notas no quinto mais recomendado. Recortes separa mídia, faixa, confiança e risco. Erros mostra diferenças de pelo menos uma estrela.\n\n### Revisão anual\n\nNo Diagnóstico Preditivo, abra Histórico e selecione o ano desejado. A lista aparece após a primeira validação daquele ano. Uma previsão precisa existir antes de uma avaliação local. O ano corresponde à data da avaliação. Importações retroativas e novas notas da mesma sequência não geram evidências independentes. A última previsão elegível permanece disponível se a obra for concluída antes da avaliação. As validações anteriores continuam no histórico e apenas amostras com os seis resultados entram na comparação conjunta.\n\nUma alternativa pode substituir o motor automático após pelo menos 36 resultados comparáveis e melhora tanto nos dados de seleção quanto nos de confirmação. A janela de escolha considera até 120 resultados. O histórico validado permanece disponível por ano, sem o antigo corte de 360. Inclua os dados do plugin no backup do vault. Copiar JSON gera o resumo. O ícone copia o diagnóstico completo e Exportar JSON salva o arquivo local.\n\nEm Adiadas, leia de cima para baixo em cada coluna. O número de colunas acompanha o espaço e o tamanho da lista.\n"
 docs['Guia de uso'][1]+="\n\n## Diagnóstico Preditivo · 6.1.0\n\n### Primeiro uso\n\n**Executar Validação** — Roda os dois testes do perfil escolhido. Os resultados ficam juntos até fechar a janela. Repetir a análise não treina o motor nem altera notas.\n\n**Resumo** — Acompanhe primeiro as previsões reais. Use as simulações para investigar o que o motor consegue aprender do histórico. Cada teste responde a uma pergunta diferente.\n\n**Desempenho** — Compare motores, veja recortes, examine erros e consulte a referência histórica. Temas e Histórico ficam disponíveis mesmo antes de executar a validação.\n\n### Previsões reais\n\n**Motor ativo** — É o método usado pelo perfil. Manual usa os pesos escolhidos. As simulações comparam alternativas automáticas, inclusive quando o perfil está em Manual.\n\n**Previsões validadas** — Uma previsão existia antes da primeira nota local daquela obra ou sequência. Notas importadas retroativamente não contam. Poucos casos ainda dizem pouco sobre o desempenho futuro.\n\n**Erro prospectivo** — Média da distância entre a nota prevista antes da avaliação e a nota dada, em estrelas. Zero seria perfeito. Não é uma porcentagem. Inclui as previsões de motores anteriores.\n\n**Histórico anual** — O ano é o da avaliação. O resumo usa o valor registrado na época. A comparação entre motores exige que todos os seis tenham feito previsão para o mesmo caso. Uma validação pode aparecer só no resumo.\n\n### Cobertura\n\n**Fichas avaliadas** — Obras com nota elegível, incluindo volumes separados. Obras futuras e colecionáveis ficam de fora.\n\n**Amostras independentes** — Uma obra avulsa ou uma sequência conta uma vez. Antologias e coleções de obras independentes mantêm as avaliações separadas.\n\n**Sem data e datas parciais** — Sem data indica que nenhum componente avaliado tem data utilizável. Em datas parciais, só alguns têm. Ambos entram no teste por amostras. Datas atribuídas podem limitar a leitura cronológica.\n\n**Sem temas e sem autoria** — Número de fichas avaliadas sem essas informações. Zero indica cobertura completa. Um traço nas tabelas significa que falta evidência para calcular o campo.\n\n### Testes e métricas\n\n**Por amostras** — Esconde grupos inteiros e tenta prever suas notas. Faz cinco divisões em cinco repetições. N conta cada amostra uma vez. Recortes e erros usam a primeira repetição completa.\n\n**Cronológico** — Tenta prever até 48 casos datados, treinando só com avaliações de dias anteriores. Exige ao menos cinco amostras anteriores a cada alvo. Os dois testes podem incluir a mesma obra.\n\n**Erro absoluto médio** — Distância média em estrelas. Um erro de 0.62 equivale a pouco mais de meia estrela. Menor é melhor.\n\n**Erro até 0.5** — Parcela das previsões que ficaram no máximo meia estrela acima ou abaixo da nota real. Maior é melhor.\n\n**Ranking · AUC** — Chance de ordenar uma avaliação alta à frente de outra abaixo do corte. Empates valem metade. 50% equivale ao acaso. O corte interno é 4.25, exibido como 4.3. Uma única classe não permite cálculo.\n\n**Top 20%** — Entre as obras no quinto mais recomendado, quantas receberam nota alta. Empates na fronteira são ponderados. Compare com a frequência de notas altas no próprio acervo.\n\n**Viés** — Previsão menos nota real, em média. Positivo indica otimismo e negativo indica subestimação. Erros em sentidos opostos podem se cancelar.\n\n**Variação e intervalo** — A faixa entre repetições mostra o menor e o maior erro médio. O intervalo de 95% é uma aproximação para o erro médio com pelo menos dez amostras. Não é um intervalo de nota para uma obra.\n\n### Desempenho\n\n**Motores** — Compara as mesmas amostras com preferências atuais. Sem preferências retira as declarações atuais do motor automático em análise. As simulações podem refletir informações conhecidas depois da leitura ou sessão.\n\n**Adaptativo, Autoral e Contextual** — O Adaptativo usa o interesse declarado para ordenar. O Autoral preserva o bônus de autoria sem bônus temático explícito. O Contextual testa também esse bônus calibrado na nota.\n\n**Estrutural, Híbrido e Similaridade** — O Estrutural aprende padrões. O Híbrido combina esses padrões com obras semelhantes. Similaridade dá mais peso às obras próximas.\n\n**Recortes** — N é o tamanho do grupo. Mídia separa formatos. Faixa usa a nota prevista arredondada. Confiança reflete a quantidade e a proximidade das evidências. Uma sequência com várias mídias pode aparecer em mais de um grupo.\n\n**Risco de nota baixa** — Chance estimada de nota até 2.5. A coluna Real ≤ 2.5 mostra a proporção observada naquele grupo de risco. Isso é diferente da faixa Baixa de afinidade, que vai até 3.4.\n\n**Erros** — Mostra diferenças de pelo menos uma estrela, com previsão e nota real. Exibe até seis títulos por direção. Investigue padrões em várias obras antes de alterar preferências.\n\n**Referência** — Comparação histórica do Híbrido, Estrutural, Clássico e Média do treino sem preferências declaradas atuais. Acerto ≥ 4.3 mede quantas previsões altas realmente atingiram o corte. Previsões ≥ 4.3 é o total previsto nessa faixa.\n\n### Temas\n\n**Preferência** — Favorito e Evitado são escolhas do perfil. Curto e Longo são indicadores automáticos de extensão. Cada amostra pode ter vários temas.\n\n**N, média e desvio** — Quantidade de amostras com o tema, média de suas notas e dispersão em estrelas. Desvio pequeno indica notas mais parecidas. Uma média alta com poucos exemplos é incerta.\n\n**Influência** — Coeficiente da preferência declarada. Não representa estrelas somadas à obra. Um traço indica preferência não declarada. Zero indica influência calibrada nula ou muito pequena. Um tema ainda pode influenciar o modelo pelo histórico.\n\n**Validações por tema** — Casos anteriores em que foi possível medir a contribuição temática do Contextual. Não equivale ao total de amostras com esse tema.\n\n### Cópia e exportação\n\n**Copiar JSON** — Copia o resumo para colar no projeto. Se necessário, calcula os dois testes antes de copiar.\n\n**Ícone de cópia** — Copia o diagnóstico completo, incluindo amostras e resultados individuais do perfil selecionado.\n\n**Exportar JSON** — Salva o relatório completo em Sistema/Exportações no vault. Os dados são pessoais mesmo com identificadores anônimos."
 docs['Guia de uso'][1]+="\n\n## LEGO e Figures · 5.7.0\n\nEm Outros, escolha o formato no Registro Rápido. Vincule o fabricante como empresa. Informe o código oficial do set e o total de peças para LEGO. Em Figures, o código é opcional. Use Tenho, Wishlist, notas e favoritos. Não há progresso de montagem nem consumo. Na Estante, filtre por LEGO para ordenar por peças. Corrigir Fichas aceita códigos e peças."
 docs['Guia de uso'][1]+="\n\n## Comprar · 5.7.1\n\nEm Links de Compra, informe uma página HTTPS por linha. Comprar apresenta as lojas cadastradas. Na ausência de link da Amazon Brasil ou ASIN, a busca usa o código do set ou fabricante, código e título da miniatura. Sem código, usa o título e, para Figures, a coleção disponível. Use Corrigir Fichas para substituir ASIN ou a lista de links."
 docs['Guia de uso'][1]+="\n\n## Produtos · 5.7.5\n\nComprar considera favoritos, notas e itens adquiridos por coleção, ou fabricante para avulsos, separadamente em cada perfil. LEGO e Figures têm uma vaga cada em Comprar, inclusive em Ver Mais e ao combinar perfis. Consulte a Wishlist na Estante para ver todos os itens. A barra Acervo mede posse, sem gerar consumo ou amostras temáticas. O enquadramento visual mantém o arquivo original."
 docs['Guia de uso'][1]+="\n\n## Exportar Recomendado · 5.8.1\n\nUse o ícone à esquerda da busca. A prévia inclui todos os resultados dos filtros ativos, inclusive os de Ver Mais. Cada faixa de afinidade separa as mídias e ordena as obras pela nota decrescente sem exibir a pontuação. Só formatos adquiríveis exibem Comprar ou Consumir. Copiar Lista envia o texto para a área de transferência. Salvar PDF gera um arquivo A4 em Sistema/Exportações. Cada faixa começa em uma nova página. Só a primeira página traz o título Recomendado.\n"
 docs['Guia de uso'][1]+="\n\n## Filtros do Início · 5.8.2\n\nNo seletor de mídias do Oráculo, Continuar, Comprar e Lançamentos, marque uma ou mais faixas de afinidade e toque em Aplicar. Todas remove apenas o filtro de afinidade. Cada seção guarda sua seleção. O contador considera mídias, temas e afinidade. Em Comprar e Curadoria, Sem Afinidade inclui LEGO, Figures e obras sem pontuação. Você pode combinar essa opção com as outras faixas.\n"

 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 6.1.2 · 26/12/2026\n\n- Estante agrupa apenas as obras que atendem a todos os filtros. Um único resultado abre a ficha da obra.\n\n')
 docs['Guia de uso'][1]+='\n\n## Coleções na Estante · 6.1.2\n\nCada obra precisa atender a todos os filtros. Uma obra aparece sozinha. Duas ou mais podem ser agrupadas, com capas e indicadores dos resultados visíveis. Abra o grupo para consultar a coleção completa. Em dia continua sendo uma situação da coleção.'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 7.0.7 · 27/12/2026\n\n- Na Estante e em Coleções, passe o mouse para ver o título da obra em destaque. Mangás e quadrinhos serializados mantêm o nome da série. Ao sair, o nome da coleção retorna.\n\n## 7.0.6 · 27/12/2026\n\n- Na Estante, o título acompanha a capa em destaque ao folhear edições e volta com ela ao retirar o ponteiro. A capa favorita e o nome das coleções são preservados.\n\n## 7.0.5 · 27/12/2026\n\n- A Estante e as Coleções voltam a mostrar a pilha de LEGO e Figures em repouso, durante a troca de imagens e ao retirar o ponteiro.\n\n## 7.0.4 · 27/12/2026\n\n- Selecione uma edição para salvar a capa favorita. Paginação por edição na ficha, cartões com capa em destaque e ações de gerenciamento por contexto.\n\n## 7.0.3 · 27/12/2026\n\n- Miniaturas compactas e gerenciamento no canto da divisória Edições. Ícone discreto na barra superior para obras sem vínculo.\n\n## 7.0.2 · 27/12/2026\n\n- Baralho de produtos na Estante e em Coleções. Agrupar edições e Folhear capas em Preferências da Estante. Edições em leque, ficha com capas e seleção de edições, busca para vincular por título, autoria, editora ou ISBN.\n\n## 7.0.1 · 27/12/2026\n\n- O baralho move a capa inteira e antecipa a próxima, sem moldura parada ou contador sobre a arte.\n\n## 7.0.0 · 27/12/2026\n\n- Identidade de obra, edições vinculadas, leituras compartilhadas, filtros e capas interativas.\n\n')
 docs['Guia de uso'][1]+='\n\n## Obras e edições · 7.0\n\nUse Edições na ficha de um livro, mangá ou quadrinho. Confira conteúdo e divisão dos volumes antes de vincular. Uma obra tem uma nota por perfil. Cada edição mantém sua aquisição, ISBN, capa, idioma e paginação. Escolha uma edição ao registrar a sessão. Se trocar de paginação, informe a página inicial na nova edição. Em Leituras, marque outras edições participantes ou deixe todas desmarcadas. Use Revisita para iniciar uma releitura.\n\nNa Estante, as camadas alternam o agrupamento de edições e o leque indica uma coleção. Use Folhear capas para ativar ou desativar o movimento com mouse. No toque, abra a ficha e escolha a miniatura. Os filtros são aplicados antes do agrupamento.\n\nEm Diagnóstico, confira Possíveis edições da mesma obra. Compare datas, notas, resenhas e favoritos. Desfazer recupera o último lote no aparelho em que foi aplicado, enquanto os arquivos não tiverem sido alterados. Antes de excluir uma edição, desvincule-a.'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.0.0 · 27/12/2026\n\n- GitHub Sync opcional no Sistema. O Diagnóstico compara alterações locais e remotas.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.0.1 · 27/12/2026\n\n- GitHub Sync fecha as configurações. Os controles ficam visíveis e o token fica em Gerenciar Acesso após a conexão.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.0.2 · 27/12/2026\n\n- Corrigida a verificação de integridade dos arquivos do GitHub Sync. Se a primeira sincronização parou na revisão Git, toque em Sincronizar Agora.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.0 · 27/12/2026\n\n- Motor de Tags, classificação com prévia e desfazer, edição por identidade, estatísticas e calibração de afinidade por perfil.\n\n')
 docs['Guia de uso'][1]+='\n\n## Motor de Tags\n\nAbra o ícone de etiquetas na barra superior. Use **Classificar** para revisar o arquivo de propostas e selecione as alterações. Enquanto a prévia estiver aberta, nenhuma ficha muda. Os novos conceitos estão na aba Vocabulário. Confira as sugestões marcadas para revisão antes de incluí-las. **Desfazer** reverte o último lote compatível e protege edições posteriores.\n\nCada conceito tem nome, definição e ID permanente. Sinônimos usam o mesmo ID. Conceitos próximos podem ter uma associação justificada, sem efeito automático no cálculo. Na barra da obra, toque no ícone **Tags** à direita do coração, antes de **Edições** quando disponível. Selecione os conceitos e toque em **Salvar**. **Fechar** descarta a seleção feita na janela. Para as tags herdadas, use **Editar Coleção**. Ao cadastrar uma obra ou editar uma coleção, use a aba **Tags** do formulário. Na aba superior, toque em uma tag para ver a definição, as relações e as obras vinculadas sem perder a posição na grade. Revise divergências no Diagnóstico. Em **Estatísticas → Visão Geral**, a **Nuvem de Tags** acompanha o período de consumo. Toque em um termo para ver a frequência e as conexões, ou no ícone de lista para consultar todos os termos do período. **Afinidade por Tag** encerra **Estatísticas → Afinidade**. No detalhe de uma tag, os sinônimos curtos aparecem no título. Consulte os vínculos e as justificativas em **Relações**. Listas extensas de sinônimos ficam em **Relações** ou em **Sinônimos** quando não há vínculos. Nas consultas por tag, cada serialização inteiramente vinculada aparece como uma coleção. Fechar a lista retorna à janela de origem. A influência automática depende de ganho na calibração independente por perfil.\n'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.1 · 27/12/2026\n\n- Grade completa de tags e detalhes em janela própria. A edição passa à aba Tags de cada ficha. O Diagnóstico confere os temas compartilhados nos arquivos atuais.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.2 · 27/12/2026\n\n- Nuvem de frequência na Visão Geral, afinidade por tag depois da temática, retorno à janela anterior e um card por serialização quando todos os volumes têm as tags consultadas.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.3 · 27/12/2026\n\n- Sinônimos no cabeçalho das tags, relações em janela própria e seleção compacta na ficha. Afinidade por Tag encerra a aba Afinidade.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.4 · 27/12/2026\n\n- O ícone Tags abre o seletor na barra da obra, entre o coração e Edições. As edições usam a mesma classificação. Para tags herdadas, a janela dá acesso à coleção.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.5 · 27/12/2026\n\n- A afinidade aprende com combinações de tags por perfil. O modo Manual ganhou o controle Influência das Tags. O Diagnóstico Preditivo compara o mesmo motor com e sem essa contribuição, inclusive em novas previsões reais.\n\n')
 docs['Guia de uso'][1]+='\n\n## Afinidade e Tags · 8.1.5\n\nEm **Sistema → Afinidades**, o Automático aprende a intensidade da correção por perfil. Precisa de pelo menos dez narrativas e ganho consistente nos testes de calibração. Tags com o mesmo histórico de ocorrência dividem a contribuição. Em **Manual**, ajuste **Influência das Tags** e toque em **Salvar**. A régua colorida distribui 100% entre os quatro pesos. A régua azul controla quanto da correção aprendida com as tags será aplicado à estimativa. Por exemplo, 50% transforma um ajuste de +0,20 estrela em +0,10. A intensidade manual começa em 0%, fica no dispositivo e não interfere no Automático. A ficha mostra o efeito em estrelas.\n\nEm **Diagnóstico Preditivo → Tags**, escolha o perfil e toque em **Executar Validação**. Compare o erro e a ordenação com e sem tags. O teste por amostras repete a divisão cinco vezes. O cronológico usa somente avaliações anteriores ao primeiro componente do alvo. As previsões reais só entram na comparação se ambas as alternativas foram registradas antes da nota.\n'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.1.6 · 27/12/2026\n\n- As réguas do modo Manual agora têm o mesmo traço fino, inclusive no iPad. Os quatro pesos ficam juntos e a influência das tags tem ajuste independente.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.2.0 · 27/12/2026\n\n- Os pedidos priorizam o GitHub Sync. O Diagnóstico reúne as imagens em falta. O Registro Rápido confere capas, retratos e logotipos por ID, com prévia, seleção e opção de desfazer.\n\n')
 docs['Guia de uso'][1]+='\n\n## Imagens Locais · 8.2.0\n\nCom o GitHub Sync conectado, use Copiar Pedido para cadastrar ou corrigir metadados pelo GitHub. Confira a sincronização antes de importar as imagens. Os pacotes anteriores continuam disponíveis para uso local.\n\nEm Sistema → Diagnóstico → Completar Imagens, selecione as fichas e copie o pedido de até 20 imagens por lote. Abra o JSON de imagens no Registro Rápido, toque em Revisar e confira a prévia. Substituições exigem seleção explícita. Uma ficha ausente pode ser conferida novamente em Reverificar. Para desfazer a última importação, volte ao Registro Rápido. As imagens ficam apenas no vault.'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.2.1 · 27/12/2026\n\n- Exportar Acervo confere a cópia local e inclui as identidades do Sync. O Registro Rápido separa pedidos remotos e locais. Diagnóstico verifica datas e descarta consultas desatualizadas. O Desfazer preserva a identidade das fichas sincronizadas.\n\n')
 docs['Guia de uso'][1]+='\n\n## Ferramentas do Acervo · 8.2.1\n\nExportar Acervo usa as fichas locais e indica o estado da sincronização. Para incluir alterações externas, sincronize primeiro. O índice de consulta é privado. Em Corrigir Fichas, um pedido misto separa os IDs remotos confirmados dos complementos locais. No Diagnóstico, confira as prévias de datas antes de aplicar. Atualizar Catálogo consulta o índice das editoras. Backup e Recuperação restaura o plugin. Para reverter um lote sincronizado, use Recuperar no GitHub Sync.'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 8.3.5 · 28/12/2026 · Histórico consistente\n\n- Horário obrigatório na interface, importação e Sync. Eventos legados sem hora recebem 18:00 no consumo e a avaliação associada um minuto depois. O Diagnóstico oferece correção reversível.\n\n## 8.3.4 · 28/12/2026 · GitHub Sync\n\n- A engrenagem de Sistema mostra um ponto amarelo para lotes pendentes e vermelho para erros ou conflitos.\n\n## 8.3.3 · 28/12/2026 · Diagnóstico\n\n- O GitHub Sync alinha as ações à direita e agrupa os vínculos do último lote.\n\n## 8.3.2 · 28/12/2026 · Sistema\n\n- Os botões de Sistema voltam ao formato compacto da 8.3.0. As janelas mantêm seus ícones no título.\n\n## 8.3.1 · 28/12/2026 · Sistema e imagens\n\n- Novos painéis, conversão WebP local, conferência de vínculos e quarentena reversível.\n\n## 8.3.0 · 28/12/2026 · Armazenamento\n\n- Sistema → Otimizar Armazenamento mede a economia de imagens, permite comparar e desfazer e informa o tamanho dos backups. Novas imagens recebem otimização automática.\n\n## 8.2.3 · 28/12/2026 · GitHub Sync\n\n- Sincronizar Agora permite revisar e restaurar os vínculos de livros e autorias após uma troca de aparelho. Recuperar desfaz o lote.\n\n## 8.2.2 · 27/12/2026\n\n- Diagnóstico reúne metadados e imagens num pedido pelo ícone de robô. Resolver Tudo continua disponível com todos os alertas marcados.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.0 · Curadoria Inteligente\n\n- Modo opcional por perfil, oportunidades verificadas pelo Flick, seis cartões iniciais com Ver Mais sem limite, filtro e lacre no Recomendado. Preços e ofertas não alteram as fichas. Na ausência de uma edição válida, Comprar mantém o modo dinâmico.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.1 · Preferências do Início\n\n- Comprar é uma única preferência global na configuração da aba Início. O coração inclui o perfil dela, sem modo separado ou texto redundante.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.2 · Temas e preço máximo\n\n- Dica de temas única em iPadOS e desktop, ancorada ao cartão, com a paleta existente e atualização da capa em destaque. Preço máximo opcional nas preferências do Início, somente para oportunidades por preço.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.3 · Curadoria e navegação\n\n- Fontes aprovadas, comparação com o link padrão na rotina diária, supressão de links de compra equivalentes, preço e motivo alinhados. Preferências abertas em Início; Recomendado antes de Diário.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.4 · Curadoria e raridade\n\n- Navegação responsiva com largura intrínseca dos textos; Recomendado sem truncamento. Filtro único em quatro estados, brilho e shine de raridade independentes da promoção. Avaliação de disponibilidade mensal sincronizada por edição, com validade própria.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.0.5 · Degradê do filtro inteligente\n\n- O estado combinado preserva as duas cores em áreas sólidas, com transição central curta e direção horizontal, sem mudar o Shine nem os demais estados.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.0 · Cobertura da Curadoria\n\n- Diagnóstico mostra a última publicação por perfil, com verificações de preço e de raridade separadas. A rotina externa registra o progresso e retoma os itens pendentes em lotes.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.1 · Afinidades em Recomendado\n\n- Sem Afinidade mostra apenas cards sem previsão. Eles ficam ao fim da lista. Os motivos seguem a cor da mídia, inclusive em Outros.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.2 · Verificações no Diagnóstico\n\n- Curadoria e Raridade mostram a data completa e o progresso total dos dois perfis em cartões separados.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.3 · Estrela de Curadoria e Raridade\n\n- Em Recomendado, itens com ambos os destaques usam a mesma estrela em degradê dourado e roxo do filtro combinado.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.5 · Curadoria por coleção\n\n- Lacunas e próximo volume em toda a Curadoria. No Início, um LEGO e uma Figure pelo menor preço, além dos raros. Compras digitais só na Steam.\n\n## 9.1.4 · Preços em Recomendado\n\n- Preço Máximo vale só para a Curadoria do Início. Em Recomendado, Maior Preço e Menor Preço ordenam pelo valor exibido. Cards sem preço ficam no fim.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.6 · Recomendado\n\n- O menu Afinidades reúne as faixas de afinidade, Maior Preço e Menor Preço. Volte a Afinidades para restaurar a ordem habitual.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.7 · Guia de Estrelinhas\n\n- As capas seguem a data e a hora da última avaliação no histórico pessoal, inclusive após correções sincronizadas. A data de gravação só é usada quando falta o evento.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.1.8 · Ícone de Outros\n\n- Em Recomendado, os cards de compra sem selo de afinidade exibem o ícone de Outros na cor do card, acima da sacola.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.2.6 · Capas, Retratos e Abandono\n\n- A capa de uma obra ou coleção abandonada e o retrato de um autor falecido mantêm as cores originais na própria ficha. Nas outras páginas, continuam em cinza.\n- O progresso de uma obra abandonada aparece em vermelho com um X no lugar do círculo. O histórico mantém o X no registro de abandono mesmo depois de uma retomada.\n\n## 9.2.5 · Cobertura da Curadoria\n\n- O amarelo inclui os volumes fora da rodada por regra de sequência. A dica separa esses volumes dos itens verificados. O cinza indica casos sem resultado seguro.\n\n## 9.2.3 · Dicas das barras\n\n- As dicas aparecem abaixo de cada cartão, com o título amarelo em Curadoria e violeta em Raridade.\n\n## 9.2.2 · Histórico de Platina\n\n- A data da campanha fica preservada ao registrar o progresso da platina. Cada atualização ganha uma linha própria no histórico e no Diário.\n- Enquanto a meta estiver aberta, a situação aparece como Platina na cor de Em Andamento. Aos 100%, volta a Concluído.\n\n## 9.2.1 · Dicas do Diagnóstico\n\n- Em Curadoria e Raridade, apenas as faixas das barras exibem uma dica com a quantidade e o total.\n\n## 9.2.0 · Campanha e Platina\n\n- Os cards de jogos exibem o percentual registrado, mesmo depois de concluir a campanha. O troféu identifica a Platina.\n- Com o objetivo Platinar 100%, o jogo continua disponível para retomar até alcançar 100%. Com Zerar, concluir a campanha libera a sequência.\n\n## 9.1.11 · Cobertura da wishlist\n\n- Curadoria e Raridade usam a mesma base. A cor indica a porcentagem verificada, o cinza reúne itens fora da rodada e casos sem resultado seguro. Listras indicam pendências. Passe o cursor ou toque em cada faixa para ver as quantidades.\n\n## 9.1.10 · Links de compra\n\n- Compras diretas usam páginas conferidas da edição. O menu oferece uma busca quando não há página confirmada. O Diagnóstico conta análises concluídas, inclusive sem oferta.\n\n## 9.1.9 · Ícones de Recomendado\n\n- O ícone de Outros segue o tamanho e a espessura do traço da sacola.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.3.0 · GitHub Sync\n\n- Voltar à janela respeita o intervalo entre tentativas. Revisões concorrentes passam a ter uma espera progressiva. Sincronizar Agora continua disponível.\n- O diagnóstico identifica unidades inválidas no histórico.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.3.1 · Início e Estatísticas\n\n- Comprar e Curadoria ganham a opção Sem Afinidade, com uma bolinha cinza.\n- Estatísticas abre em Meu Perfil, com Ambos entre os dois perfis.\n- Em Continuar, o texto Platina fica cinza. A barra e o percentual mantêm a cor do card.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.3.3 · Motivos de Afinidade\n\n- Início e Recomendado usam os mesmos motivos curtos para compra e consumo, sem detalhar temas nem acrescentar prefixos de coleção.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.3.4 · Iniciar Coleção\n\n- Em Comprar e Recomendado, Iniciar Coleção volta a aparecer sozinho quando a sugestão é começar uma coleção. A afinidade continua valendo para a ordenação.\n\n')
 docs['Guia de uso'][1]+='\n\n## Jogos · Campanha e Platina\n\nEm Objetivo, escolha Zerar ou Platinar 100%. Ao terminar a campanha, registre Concluído com o percentual que você atingiu. A campanha já conta na coleção. Se a meta for a platina, use Registrar Progresso para atualizar o percentual. A próxima obra da coleção em ordem é liberada aos 100%. Se decidir parar na campanha, escolha Zerar. A troca do objetivo preserva o histórico. Para atualizar a platina depois da campanha, use Registrar Progresso com a data e o percentual da nova sessão. O lápis corrige o registro selecionado. A platina conta como atividade e a conclusão da campanha permanece no mês original.'
 docs['Guia de uso'][1]=docs['Guia de uso'][1].replace('Em Sistema → Diagnóstico → Completar Imagens, selecione as fichas e copie o pedido de até 20 imagens por lote.', 'Em Sistema → Diagnóstico, toque no robô para copiar um pedido com os campos verificáveis de todos os avisos visíveis ou só dos marcados. Use o filtro Imagens para pedir apenas capas, retratos e logotipos. Receba as imagens em lotes de até 20. Se houver correções locais, importe-as antes das imagens. Resolver Tudo executa as correções automáticas após a confirmação.')
 docs['Guia de uso'][1]+='\n\n## GitHub Sync · 8.0\n\nNo fim de Sistema, em GitHub Sync, conecte um token granular com leitura e escrita de conteúdo apenas em phantasmagoria-updates. Use Sincronizar Agora ou ative Automática. Para trocar o token ou desconectar, abra Gerenciar Acesso. O catálogo estruturado, ambos os perfis e as previsões ficam públicos. Imagens, comentários e resenhas ficam no vault. Compare conflitos no Diagnóstico e confira a prévia em Recuperar para desfazer um lote. No iPad, retome o Obsidian para concluir a fila. [Guia de sincronização](https://github.com/leonebeavi/phantasmagoria-updates/blob/main/GITHUB-SYNC.md)\n'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.7.1 · Lançamentos e Afinidades\n\n- O Sync atualiza automaticamente obras anunciadas após a data de lançamento cadastrada. Previsões mensais e anuais só vencem ao terminar o intervalo.\n- Sistema apresenta as amostras de afinidade por perfil e o Diagnóstico Preditivo em um bloco compacto, sem texto redundante.\n\n')
 docs['Guia de uso'][1]+='\n\n### Filtros de Comprar\n\nNo Início, abra os filtros de Comprar. Com a estrela roxa acesa, raros podem aparecer acima do preço máximo e fora das faixas de afinidade. Para ver volumes além das lacunas e do primeiro ou próximo volume, ative Todos os Volumes. Apague o valor para remover o teto. A contagem mostra a prévia. Toque em Aplicar para salvar ou feche para cancelar.\n'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.7.9 · Filtros de Comprar\n\n- O preço máximo e a estrela roxa saíram de Preferências e agora ficam com os outros filtros de Comprar. A estrela também libera raros da afinidade e da ordem dos volumes.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.9.1 · Ordem dos volumes em Comprar\n\n- A estrela roxa isenta raros apenas de preço e afinidade. O filtro Todos os Volumes continua independente.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 9.9.2 · Atualização e GitHub Sync\n\n- Verificar Atualizações pausa o GitHub Sync ao abrir a janela. Gravações já iniciadas terminam antes da instalação. Ao fechar sem instalar, a sincronização automática volta se estava ativada.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.1.3 · Comprar\n\nObras desejadas continuam em Comprar após a conclusão, mesmo sem destaque. Em empates na ordenação Inteligente, o menor preço conhecido vem primeiro no Início e em Recomendado.\n\n')
 docs['Guia de uso'][1]+='\n\n### Links e boxes · 10.2\n\nEm Editar Obra → Links, cole um ou mais endereços de produto, dê um título a cada opção e use a estrela para escolher a preferida. Para livros, mangás e quadrinhos, Comprar oferece buscas nas lojas sem link direto.\n\nEm Editar Coleção → Boxes, escolha toda a coleção ou volumes específicos. Informe os links do box, o preço total opcional e, se quiser, uma capa do vault. Aplique e salve a coleção. O box aparece nas fichas vinculadas. Marcar o box como Tenho permite conferir os volumes e desfazer a aquisição.\n\nAutomático prioriza o box até a primeira aquisição entre os volumes incluídos. Somente box mantém o conjunto até completar a compra. Individuais mantém as recomendações avulsas. No Início dinâmico e em Recomendado, cada box prioritário ocupa um card. No filtro de Curadoria, uma oferta individual não qualifica o box.'
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.2.0 · Links e boxes\n\nLinks com título, buscas por loja e boxes opcionais por coleção. Consulte Links e boxes no Guia de uso.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.2.1 · Boxes e compras\n\nASIN automático e ISBN independente. Abra a coleção para acessar a Wishlist e os links do box. Em Comprar, a lupa reúne as lojas sem link direto.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.2.2 · Boxes\n\nMenu de compra simplificado, preferências em botões e seletor de capa com prévias. Para retirar um box da Wishlist sem excluí-lo, use Acervo → Nenhum no editor de boxes.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.2.3 · Cards de boxes\n\nNo Início e em Recomendado, os boxes usam as capas da coleção, o ícone na cor do card, a autoria e o preço próprio quando informado.\n\n')
 docs.Changelog[1]=docs.Changelog[1].replace('# Histórico de versões\n\n','# Histórico de versões\n\n## 10.2.4 · Capas dos boxes\n\nA capa da frente agora tem o mesmo tamanho das individuais no Início e em Recomendado.\n\n')
 return docs
}
async function updateDocs666(core){
 const v=core.app.vault,docs=guides240()
 const prior170={"Changelog":["dd1b71a4cafcc2a4cd02221179d0e4b287a76d163b6602f5d1dd89ca230610df","198e42d61ca16fc826a5490ab1cc55b8e3fa96c0673aa3939045c564e9573a04","862290c47b94e5e1c1da9ea95d2ec9ec990aedcc6ffe2ffae42b1a4676920162","59dcee1fa54052103696fe635467724b63ab5706a6d9b3d72fde4750c0d28faf","fb62b9a05a1d426e852b9f5c1a19e53a8d6ff02e29a79ff95aa416354fea3613","9b6229a11dd122b750cf27c2c8cf6ae50005db298f926840b81a3d934d041dbf","7e05ce167ea8d2d3332d0fdbf5307f8dbff6e52b73e0b3110abe2128b4431e47","981be34097e768de92b26fe8fe5dec923409f90ca49a88cfb930d62548e38bc4","1af274a54e975fea7488bd094b4c02667dba43f513f2d13b0c7db066b19f8634","ce4a0c726780b3cb0cfaedfd55f3e226430574f8dd38652edc9b63688d408575","0b2e1cff014b83eb57cd4b088c50c7f70c8ba22e8351107cc1eb1126692939f4","89a1673d8b0f23d512f87bde906005a60b25cfa9bfa3ca0d5c4a101c2e5b7013","8c312b64aef8928fbe1154fbcd477fdf0b1f18af8012971c3f88cf5444d28587","74fab67343e3f4833a0e0530a688dfa3fbb803cb88cfea2216c2bf804eba246f","856f2f0ba5faa16e93cc0c856a63ad37668c29bef39f3cb7689ab67987354f6b","af49a799d7d005a3e466603f85a4d21996a7f4f488f45bf69833f85ec87963c0","612f29d98988ff01b22962b242e4a657a2054f6d788301f8c0e0471879fb8e32","2962a4655582c7241ad0eb1fcfe7a24aa95551dccefe41a29f534160f3721c88","8129f93a4b707e805ed7abd27b095a78b4c8b44ca528a04f1424534ad3f1002b","6183868b00cf4f1bc06c20489c26ce188da5058973a0c58735ece0fbd736f5c3","64959b31b45749bce58352505b402b88445d9a11a144ee9282ab4db068cf253a","696fe02c3571c5b9605ffd2a98f1e024f581336469a297c44c499a7a1169fe2f","fc15391c4a03d3f0c318ae5a88b424b8fe5accd2d661b76ef27de58e40948460","d687008ba122abf7ede005d63d78dfd4c1b0cf5838b0d72104ec5ba2684f5713","af50989277bdd3bf8f7b427b61888404327ba227737bfb276c1191553257402f","8db4acbad246d0bddffb744c0b746ce3be545c089f0907b6df54463a72aa62b4","d555eec938b2790f7e327f929507a608870f5f1f394e10fc817e4c1f782ab9ec","7ec800733f43f234d21c41701b91fd001cbd33fa7a7f62c3b7f2025ac299b92c","a1f0267c6da77d3430cad83f2d5e90acab5b9f414243a25a4c7f71b740e78d72","be4f17b70b79e072c69d594377c67f45d030e1490b9102706ea1b75a02b2892e","523232c9eaaed9c4c46347f4a37b328ab3d3baf11bf63be0084e9a8ec6d158e4","24ce3b6488047f23b09ab24d87acba7422444d795f97a00a90a21580c415e564","3db0228607d2efa487c41bb5b0536ef9a4e93c937987ad4f3b170675de4a402b","ba565f83bf281be46985df0589013408a10e0cca81b5963385d89f6029c1afb2","0d49011ba6e9536e590fcb57616545d896e31d0a2457dd1492c5fd411d5616f2","4704081dcf96f60c14f3f708bd37ab8fd5592c3543ea704f470cb07ccfd81775","ecb0926a562171539cc455bdc6241cb3a6e3874bb7933ba3ccc77148ec551124"],"Organização":["88e49a20b45251e21ea419ec0b834bd79423a75286257236f96a4a83bd7a520a","d8dadc4659224c61898da9210bfb84236038ed933cbe8b246fb74c20adf3bf92","50dd988ee6519df62dcf720998e8e7847ff4526eac9937046f2e79f2146e99d4","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c"],"Guia de uso":["c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","a33de82f5683c4515a4b49992cb60b8fdefae2330c27f81dba90f821ac4d795e","8ef2fd352fceedf4065f4767d0e16410a17e366356f6153f70adaf2bbb21b530","0ce9d3dd25fb6bac8c09ceb61a984063e7d219d89eeed9910fa7a39138c5af4e","8b21032dc85ade8f157ba7d7cd299c5e520ac0c7a9e63be5ef94503c4da54cbd","d29fbeff08d04a8b5486f2ca1b51a51841b2d644ca2a8d629b91325723fc3024","e3469d4f10c9bc339ed18dd2266c8a90540efa34d792ea01952738b1268819a8","a07da17346939d368a5b95432893dddf18910ec330e3c58f5a9cd8266ad08d06","d43a48713e13c8bdfe71565b9c202f165b110412442234838f18c7283c04c08f","25fcbe86eb3657a5cf5c24de01d04a51086e8aee72b92d53af11765576ace333","702f5d0bd410110e808d053332be9b68731685f07edbd2837760fc99453139f8","3f518dbe65299043778bc547ed55120b681e6ce0118aece7cd9b8da7932bcd71","640002e62e7c2de8b1de59b97599b486642d51c308d7512e121c75b63d900a86","52f292eb25fbcb968827d2b33b92c8a314665bd3624aa64191714ef8288bdba1","622edd33007d26975f156e097c5660fdfe61a855ecb7bc04f89c78f5341cea3b","b7cb5b084a62bc2aa43fdbddcfb40d4c2be011817283662ffcb87265dbb720d9","c07b304d22b51a4b67759b0eea4ccd2e30229d72da832253f6adfe77b38bd480","df5fda31ddbf43176cc113f32b90f6f4d3cfc6f7efe54e333d9b880178cdec8e","fb89a71f5b360570645f5006ce3348237cba352bfb341841f128e6b7d161bac4","9dd7e543c72a3a9ad4251c48cde3133539ccfdcbf0578476217d557a67e7f096","0df334175a8301cceba10886cc675efdaf9812d417907bae432835afde220c2f","8a9e12687245a5a185d03b85b353fb890214076bf7ad7425714e07338968e07e","56035926fbad09f4ff090838294e233d9e1eab44ba9f0a971ba9da1db8810b15","73d6856ae27cc853ef10608fb96d249b8ec6e0fd4571fee8a132c8d57c878ea8","9e115bfbd5bf11a51b59a75eb27f88df90f4a62644a75c2849b70c87c8f46f1a"],"Guia de estilo":["4a68eda16bd39e105d0cc34b3a764cad28fff36b18896367ee0772adc4f59c42","7ac290b9fc6f00e8ac50a71fda75787c921f79aaa13deac71427da23c848dacf","5f940f504084474a144434a03e8963a96fc53dee1c059a80d797a30e891da419","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8"],"Testes e manutenção":["d24d41a9feb36bbb46b1d1b7623ab1874607b787401da75fc88ef1947b536c86","8a22b724f3458c89929f64ba64a0a89d59da20e23b31073323fdffb6ac06342d","16d1a64e4b2c2f30f97959e689deebebb5c345a510aed271dcfc8974a19ab1a4","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788"],"Verificação":["8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84","ed54853e0a1c24971d050bbc44e1b0c6e8cd25a92c03db31647f7d5cf37488b6","db930c2affab64dfe4506bdc00ff16fb11f1fa385d1377be6b1964b7c617ad3c","fc565035ff927ba169b29942b51bae7299c461b32dd9f112438c4e8eee64dd12","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c"]}
 const hashes200={"Changelog":["c9740c830fce4c70bd7ab4a12656049cb4c299923b7b7ab5d02dd987cef7b79b","198e42d61ca16fc826a5490ab1cc55b8e3fa96c0673aa3939045c564e9573a04"],"Organização":["5f90e6927b41803b2d0b332880bcca2b53a6aa8da839ad33382765a444da945c","5842b58ecf5bf9a5cdb025ba11c595a40e3504de2081ea45412aad279e027af9"],"Guia de uso":["727e6dd8f6e383105ca5de0359e8e5c9a1cbe4b6337bbc69a5a62eb56866d4bc","e0b3c0a8f7cd5d31f614c1b9b18b4d9ef0abbf3a18dbb8d0e566452a16f22552"],"Guia de estilo":["094d9589a7c08986c8e6b8702ec3bc7966b9e7712f2ca02cc346b85610beb4e8","1b48d071d0e7e0eefb1957fe737e797402a4c69fcf31e112a3b16ea644e1f15a"],"Testes e manutenção":["7e4e97152451ec69ca593eac16cf8099c5ff1b874580ea514251c72ce69fd788","1fff6f2f0e8a62bf940c95b71857f71e742249cafde8ff6f005586fed94cb2ed"],"Verificação":["f8bd2dcf6443b13433616588b3ec5981f0511c7feb965ac627d5df7bddcec45c","31e0261349b42fe9a2792936ebbd885f1a3bca237762d68a423a4d19369c7281"]}
 const hashes201={"Changelog":"7667ec12705f77e9973aff5f00a406f1d2977c2fd68dc4817f9b01587ddaa040","Organização":"5c397876dd9961a5888306ed6b1d0437fe49d54a60967cd6ec87defd1a68c1db","Guia de uso":"57508aaa6e1d0e2c3df14ed64b87509cf2ec3833c9352bccee4d992f5ca49c66","Guia de estilo":"6925608b4e408fa2ae0493a9e5ba417bdd775f2d9a47ea20e6a2031838ca8061","Testes e manutenção":"0ac4b27847715c907638e3c2fafb8fcbe5660a5e5be750bc59bb9eaa474306a5","Verificação":"08f40438cbda371459b2eebbf27ac70a7554d05336f6bdf7dbf98034b02fc7e7"}
 const hashes202={"Changelog":"a6a94ae17574be132f01c93db87b501cc78a9dafebfa9bae0f6b414cfcae8cc6","Organização":"e77b85043125685a77e1e1d465d0acfdfe094faa14d486e34e916d299bffc73f","Guia de uso":"2913441ef4eb5d811ae6ab97494a89e9ca22e1abff40664ebc821102525b22b7","Guia de estilo":"7813b4933a9bc26882609150c938a42a780c581eff4bec92f1431335659ea3de","Testes e manutenção":"fd2c04a7efeac62b69404a1a0b17154007ea421193aa2bda410fdfb7b728dcab","Verificação":"82f1b8e5a342fcaa7760cad80aea706ea03b48d40304807a199b08a1872cca9a"}
 const hashes203={"Changelog":"2d8a570203a22c09423e6d5d7b4ef7f98123e32b335ac332e2ac63d0e3101e46","Organização":"43e90ef2a549b2eb7d14b57112d49b171e44f434dfc84223dcf86739ff081f61","Guia de uso":"792240751c5c24d99dcc378ae13d3dd453b9751c25d38ab6996c0ec235af3c3d","Guia de estilo":"a4b2eb747a0e702d2fde6150f64ca3c3837d7796f7b60df1b331ccb04dd9ee44","Testes e manutenção":"b16ed839a9a45d3b84d66f90c9ed7de3bb2e1d7bc85b7140fa1eb664299bafdc","Verificação":"4613f3b7ff79e5a213c438354e1cfc452a027e7c520d5adb9d1df03257be370f"}
 const hashes204={"Changelog":"b1c581ea5ffec16fd84f73282083c982616cbd1d46260da09b8272d459854eca","Organização":"4c6bec7dd524ab4be33bcb408fb38b24fc4fc02bdf0bc9a752b7a054ac9fb26d","Guia de uso":"2f3a56b4d0890230ae51ef82095dc2734a50aa07c74763446e1d32a444b603f1","Guia de estilo":"c99846ff0a71c363ecb751ca8e020ddd7f603bb5f38b8b05d2a2a830b21a83cb","Testes e manutenção":"bee0fee015f15e5c7db3f7d1826e77d6afd7d96ace99006c79208b8c25fe3bda","Verificação":"3d63714a75fbb92e1cec99da123014b1ab571cc8e14b7339342d6d9797baf7bb"}
 const hashes205={"Changelog":"2d906fcf61315f9b64e800eca54851c4dd97c2bfe1a62d740715cb1a6e896353","Organização":"c5dd1ed58d3e87917fbc52a08d346be75dc4ffd24cf37541602cbaab9ee3a2f2","Guia de uso":"691110dae3ed3aedf9ecae4ad8148e8439d01952d5a5f6f6c278f03208907695","Guia de estilo":"3ff61659c9e51c355f31b10bcbea4f8c9d718f6532f68d58c68c81e2f1fe6224","Testes e manutenção":"23428cb9a53358d516c074c96d00c7fdc1c48d14cd52785ba15ab840e77842e3","Verificação":"df4fa648e8da41e5770c22da289edc94128fd743cb5094a8154d392882a5e9ed"}
 const hashes206={"Changelog":"f21da69829b5269d29f3943ce77f18d5bd3f8a23398930f9f7f5e1dc24df5199","Organização":"6ffb1ff1d2050fe00adb882ad5f5584ed6bca1e0dd29dbc7c12094eb391eb04c","Guia de uso":"452b54ca5239e48868abea7a5df3d9b97934b78e1e2f883e43c5098ccdc0c4c8","Guia de estilo":"5a0edc1851238fef4f812c10a04eb8823fbc8dbefb38c10168b058e91d2e8ccc","Testes e manutenção":"24d0a0641f70ceee6b395bbedcd5bb3bcbc663a9ab7a9ffbbad76140d44199d6","Verificação":"e902358eb5eea6f3661c7cfad69c7d078fd759ffd4833f2308fa71eedcc25e58"}
 const hashes207={"Changelog":"cd708306499d45eac331c89d51dbeb5837db0dacc40c177273f0f5f7b4d781b4","Organização":"58b5d5c556e88016b462aff2cc9781a584a4da635ff295cf46819f931958adea","Guia de uso":"278daa6abf572f72e851b80ec0a9ca57a1568a00120f5bd3a54e59ebea03c27a","Guia de estilo":"c9a13935d18ccfcc4a0754e780c72ed27f0c531d024566642545fe46b398a7b4","Testes e manutenção":"e344f5d30f2061fe4f460f1b01bd9cf4ec5bb67eaa2d6cae7087bcb3d8926dbd","Verificação":"099df81fd9c34016bc5b7e1fbe7af14c9b4ecc58d23591399d0288133a181ef7"}
 const hashes208={"Changelog":"2853cf310e5955813704aa4df72bfc6b6db2e88321a444c7cd9ba27c7bdeecdf","Organização":"40ec9d94fc6ee7d7105085a6cced0927aabd7a8e50408b23a98f71c8fc451b0c","Guia de uso":"3aa0749b2d8fc87e05f886cb6316844e4ee61136082e7d884844077af4b505b8","Guia de estilo":"ab76ee9fca7d2aea2d96e43c3b48e4041619f66e154640e71e0beb306a1f1b77","Testes e manutenção":"41a6f07d87ca699ef330e2d38dc99363ad17a1653b256ec3d015a6055403e0bf","Verificação":"e1c0c20075ed4cc83b4346fd49ff2b72b04670c61587622e6ee254194d9f62c3"}
 const hashes209={"Changelog":"d562f8d7ec457642a8908aeb2184bb6c38ea66e4f3939ff45cb4adde9c58dd7a","Organização":"402ee43c7a02e2c45cb28349adc9b3295e65f859b372c4922fe3c1d957e074b2","Guia de uso":"a8473fd25f416c640a9478655f3a5f1c51c7e7217fea43715d92caf51404e957","Guia de estilo":"ef400ff720238655c245e72b4db3020884ce00e5c45cba2797fedd79007fe0a7","Testes e manutenção":"6cf07ab0ed3fc2ecd0ee9fec7155f26f8654aeadafbb6b76b5c9206f50b39d1b","Verificação":"45597830ad87678e0a4881c27033c554acc6db1fc2e4a3f0bcf907b54630ea08"}
 const hashes210={"Changelog":"ef5379bf130fbe3d48ae3599c4fcd90297fdd3b94068a7fa0d64a51fb4af2bea","Organização":"f86733bec4c18b26c34686b0d1a968f5103d53d2cabcf855020ee82f6a202229","Guia de uso":"73204a3e7c59b891201ed4e44fcdfc4c3e2306180fa19773296b91b1ce817718","Guia de estilo":"0f6ec13a5608bdf62d363c59677ee80b08853b2a96e0d388bf00dd7cf81cda47","Testes e manutenção":"0c89464c3859a070315694b637ef11989f4b1efce93bbe66c4c1aa09967eee30","Verificação":"c10b4093d25a7c9353dde1af74dbe1f75853277a906c0ab6d47573f2f3205dfc"}
 const hashes211={"Changelog":"f8565ed9d0c8c72df365512fb60180796b9daf1dfffa593e2a68c30b2ea29d7f","Organização":"8ef8f01bc8123541134b4fa53c57f6c9d3830b51765acf954aa5757a1be93717","Guia de uso":"402367e2d2d320af8d18d037f84c47c84fb03011a52271fb6521be8000ebcc8a","Guia de estilo":"d17aed69d1a795f4cdb8173b78e5490c1de8bd890bf6f181917db5b2225dc0ee","Testes e manutenção":"00838e66a79bc4ee18e5176a30fa12b4628b18692cc995b5e9e16f72df053ecf","Verificação":"54577be213c873bb75ceb2a9ad6f9382ffdd9ccc30e575160bb1e27b6159af1f"}
 const hashes212={"Changelog":"3144cbe7e6b31b64ca5363848090bb9329ceb9e3d2519709ee9e3d90a9e646af","Organização":"a976ac3ebf57e4f2b981ffb28962331ae5e03f084d37d7ceadf73be4db6a2c87","Guia de uso":"a9cd8234fb4c7c3641e7cd13e6761b1944340222b01a5b2ac68c9f1af7b0ef96","Guia de estilo":"34514f18feca5c7b3e4a2229e33687f6dda36c2f258028154d5ae24e2922067f","Testes e manutenção":"420ec2040de3c39e8ea25009e63fb2d55ce7b36bd3f0189a8b7a13e8ff06300c","Verificação":"621b0906a546696f48422036c5adaa150d0f69a5084896a20e731d83b74a75bd"}
 const hashes213={"Changelog":"ae3ddd4eab1f5bdad259a2de4aa602935d2cba690003b6c499efcb5e135533e5","Organização":"dcc5c04dec2559c44882eb7913f5af6ad4bd6da4dc99b11cf5e484eca0e07196","Guia de uso":"f41f146f6c4c342afb5cc3dbf99e5f333419dc6d1ef0f15c5a36b26cf1cf04ef","Guia de estilo":"369edd534d17a6a23b6b95f903ac5e8425a8d37e517496306c74c9adadfdbf74","Testes e manutenção":"83efcb0a9ff4fac3aae5d9899de8db87070f2b363a05eb452d6f71f5642ed5d8","Verificação":"93068739b8094797f5adc46ab05850994d1cc6b6fbefdf394e460e3c30ee923f"}
 const hashes214={"Changelog":"e96e9600ada23d9f2463c6a7c5fa0de7e76c7abf3b2e31ed06bc84ad16c934e0","Organização":"4c533330681b45bb6e74dd57e942c983f633373aac5c4e0cb97e51ea56bb268f","Guia de uso":"c363d071a6f3178151b2b8bb9679d6869e3a35f3a34f1e7077784cb5faa5845a","Guia de estilo":"aa4925731121fc66bc5c8b5b89854f92b21a588d0a8517763aad9181c8c721f9","Testes e manutenção":"ec787ffdbb093bb5a3b05203271cf40a480b1b0816c402bb320b281cc925fbd1","Verificação":"e5466ff8dc5e2593a64e1946a773c11cbba4759d2abf31327c6020dab60c9178"}
 const hashes215={"Changelog":"1cbf843928b138ca2c424b949483ed280091e4114d1d65852b90736053fcde5a","Organização":"3bcafebf8ed08150f720ac7b2883b99a27dc960bdeb7825ac3a587d908657f10","Guia de uso":"8b09c94093d84a16d0538d638fecaa2e169a54a4069a5173c1d174271dacc580","Guia de estilo":"15c3d130cf16c681282bdb082e2001336fd2925c6d4ea4a7d2c46e290cafd78a","Testes e manutenção":"89c72fac0131c85cf49e2bf078311b945146a4d8f7135563cd176a0cb93c2912","Verificação":"e0e97b046545cc45e3b07388a15fae17ae5859ec5fe522fe6b0f892389ad47f1"}
 const hashes2100={"Changelog":"d4e06f6e10e8db00cd03fe868639a29ecedbecd547c51fd325c011e3ff98be80","Organização":"a52b1ae63faa95cbd0cf8e09b18825f3375d873ad7535ffbd53d67893656844e","Guia de uso":"8c5b770eb48b55fab93febcf3e9467484054bab84c578ed4e9401eb8f528264e","Guia de estilo":"7085a3ba680e1e5fe27503f411ab79478d38619a73e80ec4bc326ae768261fa6","Testes e manutenção":"a2d2b463e3c67da2aa2f8dc5895fdebd2f2c1a53f717e827679c1ffa7d440220","Verificação":"71ccd915f6178fafd3b432460d3eaa311d0d6aa9def1e7c06b34f445b9f0d0ae"}
 const hashes2101={"Changelog":"bcf95388c055765073bc0cfc225a020182252f641a57aa0f1130f642d97f35ea","Organização":"edf3951125f678fc83ad31f1eb76754d7c86d3f7ae3780961d0f88f0fd466dd2","Guia de uso":"a48079b126f0381da8d4e4258fa619e00cd6da242781b890c55fcf2a259ea056","Guia de estilo":"58e6800b3f1fbd88a9514cac62906819a1d4ab63b731502d65eb2e945f746b55","Testes e manutenção":"b31f5fe340891a3e6225d1ced91038acdc76c1b10c119723564510381a96dc4f","Verificação":"14e8336cbed4e61d024d77099baa6d5cbd2eb59e650519a621860c447d0b73ae"}
 const hashes220={"Changelog":"9ad3bb8610f49191c006cbbba25946d11a0f789eaa425ff2aa30a5fd2b426818","Organização":"e30f62aa9bfe9bdb4f3ac3647856058ad931914648fa12f975c46444bcf21756","Guia de uso":"810681fbf2c2e1648b2a16b1c25c9ac0ce9c2072d4ccaf0e5e19ea5b6ef70f7d","Guia de estilo":"57396bf79eb87b0b912a93b4fe66cf6807a53ada211a513a9be80058690e5d0f","Testes e manutenção":"8c416bd2f583abe119d67c21b905bcf51e8f936fece5f6c83c17a836ab4525b5","Verificação":"27c878462e025336e89b2b345e9bcc314f8ddff19f846aae35793b6be1c7d78d"}
 const hashes221={"Changelog":"fa9fffd1574f6c47d7463d9fd6059711ac551e56b566bfdcf4a99ffb27a47c64","Organização":"2be82576b8cfad564d2fd611e4f0932454df43b7d85c83503d9a64cda1f12561","Guia de uso":"aa8fcd62ca5212b5fecf568e16a68a8a4d9d786b23b4601792b5ec986eb247e6","Guia de estilo":"781e58518bec682346811175baf4ec26beaff25c00d751822a72d9af3b644576","Testes e manutenção":"6856f0cf597687146fdceeaf12c9644ab807dc28549977413803f6600aae2dac","Verificação":"b7db9efd79f960ef368e93754cfb186525a862fbd65e02108aa24f204689b97b"}
 const hashes222={"Changelog":"b47284ee92be2c49a8c9febbb1b876975f751a1825bb6a40bcb2adea566e0b60","Organização":"6381f2631bf03f05e0fece36019a4dbb222f0326ebaa9ad600d3bfb8736341aa","Guia de uso":"2e096552b986e1914078527454088e95c912b111ffd37583f686785ee3806779","Guia de estilo":"50dc7754f49261192496686a7502577a4c6b8b92c07f4b3053039f1234046162","Testes e manutenção":"850a8f9aef0d59fc91a7d0f57429def34acacee69c743fe9a5af810246982cba","Verificação":"e6c1b369ed4bb28c3af4a6e01e54a5b010a9b0404e1b7d73f95525af03931b94"}
 const hashes230={"Changelog":"f8c90f377ee94c84b3adf3bbf879ad7afdae9ad8129a7f3b97796bf02279ad99","Organização":"c5eb7cc1bbdce4450896ddead71e8c38aa9616a7b4725467aef78f96e52eb22e","Guia de uso":"ec4f4cb26505fec0fd3b3646b8351e8c738e625712109bc22106309c1ee415d2","Guia de estilo":"dd6a31fa4d363a2d89f94e09e505d50d5cf0ead5a8ed714e27a2650b9feccd36","Testes e manutenção":"bbf732f894aff4c436177c0a0a04e8691178bd62c98d43a4d381db7f4570e0ed","Verificação":"484a9a304edfb11f68fb40cd9f44d0d20f8b35f3a917d36004db5cbbbd90f6cd"}
 const hashesRelease4413={"Changelog":"38773ede6beb928a6e090d768fca49587103f5de4f8b2e5e27b318a9e24beda0","Guia de uso":"770c46f50a2bfc32e5d1056c6de90f21f27b4407218f50bd55ab444a42689efc","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease4412={"Changelog":"5dc60c2a59a988f2a5d7a28807e5354088422554cb514d0db2532d3043956677","Guia de uso":"8bc6b424a0d468b8db0b5238643f4444e04cf975e0cd905e30fcc6cebad558ad"}
 const hashesRelease4411={"Changelog":"9c1d51fa34b659014fb7e41fbbf87a4874ce8ae137abad161847dcda6f86a6c8","Guia de uso":"8bc6b424a0d468b8db0b5238643f4444e04cf975e0cd905e30fcc6cebad558ad"}
 const hashesRelease4410={"Changelog":"747d1bed3e227c767e04c53a629279d92ba5ab55d5db284466dd586834d29203","Guia de uso":"8bc6b424a0d468b8db0b5238643f4444e04cf975e0cd905e30fcc6cebad558ad"}
 const hashesRelease449={"Changelog":"00d5c6ce661e368ae47409ce52f714de68879f72831de2c56b948c1d63594ce7","Guia de uso":"8bc6b424a0d468b8db0b5238643f4444e04cf975e0cd905e30fcc6cebad558ad"}
 const hashesRelease448={"Changelog":"bf24e4f0d41845a08522b5cde633c6820e562a45508fcca365c61b277144b9e5","Guia de uso":"3b7b15811d5a030032697bf2e5565fee63ffa459e4df685ab3a90eabf68e891b"}
 const hashesRelease447={"Changelog":"f10bc1ecf245e2e62a6159398435f6c11b3455a6fd261d918ff5312797eb6b52","Guia de uso":"b48bb81d09596a83e923c74c1e3c0fa0fbcc84e9cb1fc6b28099d2765d028ec1"}
 const hashesRelease446={"Changelog":"670e1daad859d313eac51feeb256277e27c472c3044a207a67a26360b36377b2","Guia de uso":"810f7cf7303f39673fb62f1a4b3027b2e573d98245d8783bd10df6383a936570"}
 const hashesRelease445={"Changelog":"5fbff3d114e5ae852c2db02074834cf3e402016fdc11a38a8225142cce0f8e02","Guia de uso":"667281e8657d6a5a88d5714c129b294eb6f94ea91d0c273d991e3295c28a4701"}
 const hashesRelease444={"Changelog":"764b67a1935254e908e9076f4a9174e2406f545d5ef376697135ae264459f48c","Guia de uso":"290bf0cea144728e3a8240175d7f2344c94d6965d21aaff09cb904a8a8bac226"}
 const hashesRelease443={"Changelog":"3628604b97205cd8c0c9169bd510bf037b63486c56495c454e8d3990a2dbd8a0","Guia de uso":"57c758d93ff588cdb45ff3b9aeafedb02b60c2d67d9711d12d20401857407c99"}
 const hashesRelease421={"Changelog":"a2795815399b0145011943410bf4fcb5b060b7b646ece58f8c86723d36388a08","Guia de uso":"909fc1b76b8414bfd79c801b178e3e5c94c3566a323f5d2fb6cbfeaad9823fe0"}
 const hashesRelease420={"Changelog":"ea4734772db432fdb22e27a8e22ad1480000def53ffdde0a6a6ccb3a12d548c5","Guia de uso":"f96b746bc80db0aeb195dce9ece098e0db757b79e50526acf8048aca1f94aa6b"}
 const hashesRelease410={"Changelog":"afb4b0f2b31004a9acd161f9cf17924197b9ea231903a13b049d26359409ad5b","Guia de uso":"555af79bd5dac1e444325f9b3775b680d05968f639e1711e789945450637395a"}
 const hashesRelease403={"Changelog":"e3aaf55f29eb6420bf4ba605590f282e324dbf61eca55e4b3ad21d0fa617e5cb","Guia de uso":"b0e1cda34b593397a30d1650dda1e1cbabcb91c3ce95401d64307496452a589e"}
 const hashesRelease402={"Changelog":"c67ebb8c45d40e3c6cc064ecdfecfa238c249d4641ea2fe1a6bda7b1b7db9f27","Guia de uso":"12ad32e1b14d91cf90a56516fb5e02a0d29201f647f98a8fa1393c1d54a694e9"}
 const hashesRelease401={"Changelog":"4c4a8a6292464756324d793abddbeed2d701fc0d4532045fba64b239fc1bd754","Guia de uso":"ff84fb101cbad19730717f1fb8230f14c805830c9b5abe16114d820b1311c54c"}
 const hashesRelease400={"Changelog":"202e4a2bbe5e8042fe6cef231962bbba2049e8121bdb51d2113830a6b95cc0c2","Guia de uso":"f12b41dcd2123a520dafc13d8bc9507ff291e1aa14e8c5fc9925ab7f438d2546"}
 const hashesRelease374={"Changelog":"322dd3b01e976b6e8aeea339801ed771d3ab3f3049b309b6ad7037297a0a25d6","Guia de uso":"043495bf249ac35ba5d02eecf5bc371f3965c3c0ce51923eea7a042fc82b2208"}
 const hashesRelease373={"Changelog":"fc028e968719e3dce542bd58262886b2b95956d92eac6fa026f1ab80b2d45cc9","Guia de uso":"043495bf249ac35ba5d02eecf5bc371f3965c3c0ce51923eea7a042fc82b2208"}
 const hashesRelease372={"Changelog":"a686d0d72bb9ce6c0108c5c120b6a9e7990dea49b774b0842710173d9dec0085","Guia de uso":"043495bf249ac35ba5d02eecf5bc371f3965c3c0ce51923eea7a042fc82b2208"}
 const hashesRelease371={"Changelog":"4dc6c902f1f5e5b24b1bc974226c0b7663e1d77550fbbb1e3e11f2b5baabb08f","Guia de uso":"120f23440f2502edd8a8435fb1c051e6c0c3b34b1934dfa861f24643da72366a"}
 const hashesRelease370={"Changelog":"cb20ebb3968dd97bd86ca248dea1788b39326b74bf4971f26c04713f6730ee8e","Guia de uso":"a11181ddae32b1fa8403dd1b7decfd158b7af9c0a685a13b33df5e459caf6dcf"}
 const hashesRelease361={"Changelog":"fa6688abda7af1eca4c4625e9152efb0ccbbd20e1013b8942c1c00d0c98d25dd","Guia de uso":"d7bf3f98c4bcb0c9db79110c61d483dd9cb78cffecbd835ad24511adbe4e0d47"}
 const hashesRelease356={"Changelog":"5c01fb79e7a8be58434867e6f2913b7e6f36d58d782fe7808087bb3aac9a57b8","Guia de uso":"2ea50c7edd1d8a785ef0e87a96d3f2be679b8edb1b829e1789dc3bf9b8518542"}
 const hashesRelease355={"Changelog":"d1d40fed7cbfa73bfb82967b48c4d3799aa5cde92d95f010efde2603855d8dab","Guia de uso":"58c8a7badc2efa8590e8c2fade9d9e6d94e483702a47559575ec41f18312fcc3"}
 const hashesRelease354={"Changelog":"34bc4273d67838a6adacbd3bd0a2c05b2ac04589a4a513bebca020f62af3a6e9","Guia de uso":"55baa96287e3370d117087cca22227d7aa26d2d18d5db66ab33c5e00343345a6"}
 const hashesRelease353={"Changelog":"b2148ed28412ea2b67c2619a841e9ba739d3b35099c27b2684a968e9d9606aa1","Guia de uso":"2b26c5ea9e9db57e5f80c22175757e2043f6cc4f014c7362ef48fbb29a6762c9"}
 const hashesRelease352={"Changelog":"0ac6942f808388a5de66385d61aa9c3dc5f9327d1519af4b397a5d8a5f69d063","Guia de uso":"6f4151da24bcecdac3935252513c9a10d2d52471a747535d3836308511348e05"}
 const hashesRelease351={"Changelog":"bc5a6a57632a5876788fc8b9de40c7edb796f468639981262ed2cdec09788a9e","Guia de uso":"e811cdc2aea09ed3c4cee1e5df60ea2cd611bf8a3919e000dda4cd42ba16b556"}
 const hashesRelease350={"Changelog":"5541ff759cc32e671ba56050e5298aeef3fe88da881b59ffe270c1f3b6458a10","Guia de uso":"0d8ffdbb93b96079908622ae173630c96701ca44414440937f9f22d6db56fcdf"}
 const hashesRelease349={"Changelog":"4ab01b41dbf897f1c9c8c28282edb87764cf7c6d27f85b656609753e9dc1fe87","Guia de uso":"ff0c38464de7b2e40ad69571cad3dec026c5b23253ee157a5a593dcb579ede1a"}
 const hashesRelease348={"Changelog":"17b42d44d1a7fa1875f3abe82036c8ac2ec94dcdcf5c40647414aca79ac53e0f","Guia de uso":"15b6ec6d5f94887c5a5a143101df944009db86b10844f5730e00c686dd26bbd7"}
 const hashesRelease347={"Changelog":"1121b045c21384b3fa3e4adc5d09fcade828246115fca5fe6a2d91fb5a4d7599","Guia de uso":"fe25e370557fedeb7a8ced1f50926b76684b311c3fc96392539404d919028158"}
 const hashesRelease346={"Changelog":"eee26df3cb08486f7c9c74c5c08f06fb8ce81416b76d50c28d951d45dcef3b82","Guia de uso":"fe25e370557fedeb7a8ced1f50926b76684b311c3fc96392539404d919028158"}
 const hashesRelease345={"Changelog":"81e0f0496b1143964102d61b1e4ac947d9a178243c3a2d25343cf376a36c56e2","Guia de uso":"4f43b753f0e71f8ab4275167878b0e250f79185770d327ac117e77621a8218e7"}
 const hashesRelease344={"Changelog":"d1867e4758260b1c2cdac090da9911bb58ef9b9a1635553606772c397593a785","Guia de uso":"87f3a8781dea1b74407d31a3972afed46f9b3189979858d6f6e522cd700ca9c1"}
 const hashesRelease343={"Changelog":"9b56d4d882b58cd220d39405731d16b33d12e52152b97ae30c15f06c23d05054","Guia de uso":"f5d634668cba25d66cbfdf472b23303d636802b4d6252b833a7bf804ea1bc7f5"}
 const hashesRelease342={"Changelog":"65eabdc971a76f3f76f2f944b342209eb55702a3d1bb9e1ac6784b4a1f48eb12","Guia de uso":"0059707b930bcb5dfa2c110945b0ff8a7393fe0337e9444a8891d79b17650247"}
 const hashesRelease341={"Changelog":"530033bfd7a599b227bd2babb7e782a23f9ab2f213c48a1adc51929ca2bda162","Guia de uso":"c1fe28a4d51438b82b5e03df4cb9ebd8f376d1e0576544505029506b719ff22b"}
 const hashesRelease340={"Changelog":"4952cfe4776f1d92d463e3b0e04b599fa262f62b2df14694c858796a412b344e","Guia de uso":"f584cbbe1b9a91c3b7e39a502b64282341c8c200b0e2643e5cc0a3931af899c9"}
 const hashesRelease330={"Changelog":"25397e3a3de89063a6b1d6647ca6c9cfabd2e6433f215891cd6330482148ac6b","Guia de uso":"7e4f75e25627a21bbcc5cfd66d5b101e67a34c647d32df229f260cf07b9a6add"}
 const hashesRelease325={"Changelog":"9b5620b059ed23933c2fe414c9c3ac1c1ec06a4f05c5b2d8dc58938d1ac43e7f","Guia de uso":"28ffae103a1949fe3c95258a264c6241ea0a3235ea2fe6bee82f65e2dd8a7b99"}
 const hashesRelease324={"Changelog":"4781021b6884bbf7efaf81ce078fb820bb130ec54a74b74dff5492575e416ebd","Guia de uso":"381b1adbd97a9f6a3984bd907b11ff0b1feb2470f0f2c50ce8d53d2ec2239c22"}
 const hashesRelease323={"Changelog":"c5f27049f2d695fe5f0c9c2baeda7d130c4aeb3eab53c0de99d36bd04c1d4f82","Guia de uso":"2e68b1d32f4da373b2d46c131bd38145c5fa5ae946c5a21216253feecfa6d339"}
 const hashesRelease322={"Changelog":"6caecfe7226786b093804535a44d1aa82d13711da09b053e4e2849af62319d75","Guia de uso":"93f7e9ab10d9998582da7cc8c7f1acbcee4620a66caf72e51f09d4bcd301b242"}
 const hashesRelease321={"Changelog":"7a2c006d4d5e8cfe82589cfc32b3c5ad578694b6fe7351faf67004fcf2feed04","Guia de uso":"a354e990bed7e9977e19a900338f78eba68ecb9266f95032b4445b713b36925f"}
 const hashesRelease320={"Changelog":"dfb3fe933b22ebddee31eeb9dfafd06ea6c3169ac0c9c3e873cab96ecd3974d4","Guia de uso":"1072ce9c3fc07b5b88e5912db437664fba0573365b243def67b5b960108624af"}
 const hashesRelease319={"Changelog":"8d5d2e605d50ffc82f67a9adc0392d7cb05d228192258987ea442805c260ac93","Guia de uso":"bc4762fff1442339d056822a8e7cf523bf555ea4060ee68acb7e3acb0ca22644"}
 const hashesRelease318={"Changelog":"b45c6d4f072ef03404930644e9aa1d92013a6a6cded67d90cd5aafe3301438ff","Guia de uso":"35c5d6d946d46379ae0c3197414a53fc28dc7f88db6770a86c1982955aef0d2e"}
 const hashesRelease317={"Changelog":"e46e2d5cc9091bba9c022fd13970982873ad604744322186cfcbb27e3ce1fd7d","Guia de uso":"35c5d6d946d46379ae0c3197414a53fc28dc7f88db6770a86c1982955aef0d2e"}
 const hashesRelease316={"Changelog":"d76d96746ae4023a0e5e495d38a224981ed9d1239019be339534bd2dffaca1c9","Guia de uso":"35c5d6d946d46379ae0c3197414a53fc28dc7f88db6770a86c1982955aef0d2e"}
 const hashesRelease315={"Changelog":"1246139def283f9cfdabe2370954d9c68e22aab9c6affc8299cbf3d20024af50","Guia de uso":"35c5d6d946d46379ae0c3197414a53fc28dc7f88db6770a86c1982955aef0d2e"}
 const hashesRelease314={"Changelog":"399251b81842a5134569c52b5c31a137f1a45cab92011c00e6532e7619f313b7","Guia de uso":"8946b517981632d45db177cce3ae9851da525202dbbfe511cae66fbe8f283161"}
 const hashesRelease313={"Changelog":"41edcbba645963a002de114d8bc9edf4d75377528a9640375a3f128b659ebe80","Guia de uso":"b65c3506e6d9b1c76afd38cc373b72ad917200803e4480fc4de9acfc0a6ae5b3"}
 const hashesRelease312={"Changelog":"d91667a76fb3923f8a81ac583fd9afcd3bd48908baf3bc9db1578498080ff2ef","Guia de uso":"0597498fccdd4d5c16fb895414db51eac586b300fe325beb570a322bb2f6c727"}
 const hashesRelease311={"Changelog":"d277d524607cf9fc4bfd4652ca5538b3194eaca3aa42a0de00d05f6b2e89b885","Guia de uso":"f27a809325126b8d64f4e60a04647889837a4adf7a59f4e16f0a45a36a9efba8"}
 const hashesRelease310={"Changelog":"d87f5a3d53e517267787824abf386b21821f3b9a82fdb7c980f3a3d21eb0d347"}
 const hashesRelease302={"Changelog":"62643f784866ff3ee41493f34ad2e284afa902ee798a384eff198ff15c6d5aaa","Guia de uso":"1b66a4f869fcf9054424b97e3cf6483aa4083ff3823232f2e5bb31c93fd69f75"}
 const hashesRelease2130={"Changelog":"a875e757ee0452e084983d686bf957775519392463966d72245bceea40a23783","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"b631b38d6753160a972121eb64931f3928d284bbb92bbfaf38e5cd62779dbb4e","Guia de estilo":"7eff6265186601ddb23316c703c99d9054c0d27c1c9c76765f668cabd1202a5c","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease2126={"Changelog":"4d38a9a01405e8f95fe204c6f032837d8bef742136f76a2f4e69bf64c29f6038","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"51b693994be1e9575f808d2011d1b2a169c47323b7be2127f9ade274eef32a99","Guia de estilo":"7eff6265186601ddb23316c703c99d9054c0d27c1c9c76765f668cabd1202a5c","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease2125={"Changelog":"f59d759a3f1ce87c4cc83e328e877c8bff04b135c6121048ff896af920dc2a8e","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"ef5d106ded4297ddbe97958dfa7b898f313fe7eabfc758594878982df9ed8e6a","Guia de estilo":"7eff6265186601ddb23316c703c99d9054c0d27c1c9c76765f668cabd1202a5c","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease2124={"Changelog":"da2f5a95d78e3957f15bab5fc9b55f8088de8e7b0dc650f5d6edb2fefe6a2b52","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"8807db2c2bc53004e4de96f7b257cb3587157bc486fdf4361ff08edf9b1800eb","Guia de estilo":"7eff6265186601ddb23316c703c99d9054c0d27c1c9c76765f668cabd1202a5c","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease2123={"Changelog":"683122a66e3d00273a10ef1d20522a546eedb4fc47c64cf6efde869a3f1b80dc","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"8807db2c2bc53004e4de96f7b257cb3587157bc486fdf4361ff08edf9b1800eb","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"845bea69c2a0447fb948b5f03932425cbaaac9ab38652027b2d4543eaeaecec9"}
 const hashesRelease2122={"Changelog":"dd1b71a4cafcc2a4cd02221179d0e4b287a76d163b6602f5d1dd89ca230610df","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2121={"Changelog":"e4b07babcd7abfcea9afda0d840099a9e6d1d02606d8078caa0005d82c4188d2","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2120={"Changelog":"4babe97839aad35f36a00032d1af0bc9a5bfacee65914d1a7b3ed943f8877a8d","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2114={"Changelog":"c890c1f178d970ffaa99045d31904b0eb35df22836994ad084febe9bc3d13919","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2113={"Changelog":"d601b6220bd420dc629ec33d9480b2c739955e5e19749055f6b960fbc8c41a7a","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2112={"Changelog":"3ce71c295769a6093f384599dc7779c8a3c6c12478377d9c85c6b888d4eb9fa5","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"c9ff5e06a5289776d1955d650e21aab09833d9094d7ed2c97d9a69a06d0a5b64","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2111={"Changelog":"38ac267d01bd2227c98f979ff3b1192b73893a9a2d0374dedb74da65458d638a","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"60411da76234c94dc8523becb25a3c8f5c866aff4b439aec73dcfd286651cc0b","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2110={"Changelog":"2fc4b2f265723a6f360077764ab2a4ed7f3aed53147c84e6d507b14b56a74daf","Organização":"85ec852984a787d8f10f1584fbde5d1f3a705c0c1dc9a30033db6fd5f9d56b19","Guia de uso":"60411da76234c94dc8523becb25a3c8f5c866aff4b439aec73dcfd286651cc0b","Guia de estilo":"662487ee89cbe26f6067aaa150d0924d30edfdfa7130c099294dad7920ca7a8d","Testes e manutenção":"c9cd4b8162f9a2816591ccd7638a4495f3798a51c316253a88bb65c28cb96da5","Verificação":"8ad82768003c41341f1f21af52e123759e22cfae9a5ac90931b6d30238daee84"}
 const hashesRelease2107={"Changelog":"f27d19d004390f12ebb51a44d3b8a7d9642287583ae373b96448c926d538138d","Organização":"7621908ba7a2c669a669b291b3aa04fb29700e70d1feb82d950f83a6925e4470","Guia de uso":"04dde537adcf34843e409ef0daede687f4968e72dd67ff464c640008c268f792","Guia de estilo":"7bcb267814d9682fc3512c1afdd44ee6152df3d80f4cab94545383fc8a0d6fb3","Testes e manutenção":"f4b8828ad1418863e4876bb21886b6a81eb92da8b3ff075c20fc1a850a02cd47","Verificação":"dce6c6926418c4526b8db529866b29bbafd0f849e4a9df7831e5dc9b76eea976"}
 const hashesRelease2106={"Changelog":"47421511dcf0c74a151de53b82af77674fa9ccf2fd5d50c2eab483538181c80c","Organização":"a72a4213c4ced976b19ba1a62bbd0b5efa9a0db19ebd6062f5f9efcc8ee8cb78","Guia de uso":"8586c33d33625d817609949892b8fea205fd01c5669a1e7b721e7ef1d3b4629a","Guia de estilo":"13b97ce212bc18bb415f53b84a7cbd05a3ddc4bc3c8f76a7316ac2e67f09e154","Testes e manutenção":"9f5edde38c15ae23d92439a8227e03fe01a968736200870d7c229958fb42ce5c","Verificação":"0944822bea719dbf20fb20c11f7b20c2e072d909d078e1be4192e63213ce0383"}
 const hashesRelease2105={"Changelog":"ac4ded72c15a93d4896b5c32f3a33f0f9233899ae40985817c4557c1c24b3e0c","Organização":"d9d937857265268debdd759a5f35c2fbe3a8c8a76e3097099350613c0a17aa71","Guia de uso":"c877096aafd21136b161f0c0bca99844ef8fd2ca5d8848f38ea29a6265f6a3fd","Guia de estilo":"606aa98b3ccb0f5172204fd9bf4820ea11d3c5f0cb31eb35e1c6721c45bc61f5","Testes e manutenção":"821273c00058b80425ceef87af2d2ea5a0d3325efd25a82cd1f7e864eae26806","Verificação":"f17ff46a4de25facc2e49e428fe4d472f3f58d687f01ead055defa69fe37cae7"}
 const hashesRelease2104={"Changelog":"32f1dbcb7e88c4ebe4276d758fb7f43db3e14e96e8a3f1482dc8f6ce06c9f94c","Organização":"9aed6940fadb1438fa1960dcbce47e8ed197dda5455b46de6a11e3fd15a653df","Guia de uso":"98063354b07d3ffebd36306ad3144993aadc6b3be10f9755b26f5d74a8f76d20","Guia de estilo":"4683f8d6b01801a0d36c66b5bae2d3cc706930d13f596ed78d25699c577d059e","Testes e manutenção":"0b26cd44faf911210a963987a7f398da28455db991fa001d3d49d2068e90538a","Verificação":"6f54b0131db1e03b3c3f96bddc4a868effce178e11863c35fe700893ebb21cec"}
 const hashesRelease2103={"Changelog":"18c9e136f8d1d5769917f603c21eca101595e041f297fb12cdfde6edbe6604fc","Organização":"02e03fd4308d667f6c7e8256b3c7d45b6fee9f90fb47ea63cd72e42a6643bdc5","Guia de uso":"80dc3b3ad9440b7802a74d8b84da984ad5e2dad1e782e6aaa0aaca3c95305c86","Guia de estilo":"b497e398f7f4f8b0d221c213baa279bfab2bbdc84f3beea935d3aa4a6c4959fe","Testes e manutenção":"5183af89a0822e6ee2e72775b026c20393c1013e671148cf30cde69d1c79037a","Verificação":"0056cc6c66bf94d21388a5ed36b6b70c8c81b726c74b907e337799bdc383ebc9"}
 const hashesRelease2102={"Changelog":"fe27582fd72115910ac06d87a9d45dc332dbb7cf196af768f8b0b7db8bcb329c","Organização":"452555a8a19951c6cd8594fa07a36bb56a43d41251a8820e4038eea049bc8e29","Guia de uso":"5fb7032e3f74d422701cd8c1eca2dbe7fdcb05993e35d9e785d4ff28ccce7753","Guia de estilo":"674f447f41706ccae0099fb521edae86e8a22830463ce5a6dac46b4cc46822ae","Testes e manutenção":"13f2630d68c3040cd050d3cb44e6227896d50c00aab1c6847f77f33f140149d4","Verificação":"fc9615d32b05abe953dfd162f4b3bd9b80ae9e90ec69babe47b5dc4c44b41d42"}
 const hashesRelease2101={"Changelog":"f698771077359b6ad6d309e8f9447fd68d214ceb636bfcb355f25e4ff23e1a75","Organização":"c99772db7ccbf52764160ba07347367c578eb429b547befe41da75269bf7e286","Guia de uso":"1bb263834742e7dad4c4180038e429908e462390aecb03a512698541567a25ba","Guia de estilo":"217f2d86546b608907209b9655cfb4bdabef96cda2db9f7babf33c8623e430a3","Testes e manutenção":"6be7d011993c756eba4ba504f74b4c7de3e96a76cace285d5e2bb33479365dc4","Verificação":"a811089bfd52b50744abd7bd49011b9c14eba18f4d28d7367e5c66614cba67b0"}
 const hashesRelease2100={"Changelog":"8898ec0baef6c100db01004968f673f1db4db0caa8e42a6b134a96e36c04f8a1","Organização":"771a9b8db58cd5ef6d278bdd7712d93fe10862fb76e080304c72778107ec8679","Guia de uso":"bd2cbdf4d8792c1c834e1824d35644427be4c13d814f54d6cd4848d701427a9e","Guia de estilo":"0a46bf39b0e908dbd49fdf46f9190dc016a9f78d1df161b14fea65872ecf5d29","Testes e manutenção":"18602e5b6b8cc9e97f86a014c35ef943fe75c75f8b953becdee44cc0822e3d84","Verificação":"a645b37fe089fcc22f90b504f8013429c2c95358fa2043ed414f636c8c32d7ae"}
 const hashes295={"Changelog":"71e98ea94850a04d7baff74ae11463659f30bbdaa3e83c6e93cf5cff7b568c1c","Organização":"c6f293e512f01e27a67e5466ef40c4cda4b216938956edd8ee75adcb78ce8b20","Guia de uso":"2380822e0d569efed2f5ca143e444d32d5111edd1e06447d79b38de4d2d61142","Guia de estilo":"0bdc3fce728b3ce145308ea0a2ef1ad6e79af62a916a374b9cb4fc155068a12e","Testes e manutenção":"1cc79b3a0d0856775539a779843dce632ec38e5a1697d434a8cdb9de6a307d7d","Verificação":"3a348b62b88ad0f0db2cf300edbb3c2a7b14ab6629149cd013c3b687eecd73f5"}
 const hashes294={"Changelog":"ebbf2199e52ba6346fada91a04176678947d3c2e5aabda8ca5b89725498e5898","Organização":"2570395f26a73aeb38d7c6523ab5d14ab9a487d9e0ec1b40e4c7e898df7a9d9f","Guia de uso":"26456d5a2ef4605fac40648ee3a98a0c2a0f5b5f19121e9f28ed3250c12f967f","Guia de estilo":"e1a1248580641910eeaa1d74c5792a16586f373916d2d06bbf843aea260905a4","Testes e manutenção":"80613e7ec907c75908dccf9780e7caac37cbe98e7401aeeb417ab3ae0d48ca40","Verificação":"636223c2007f25db6cf34f78c5fb282e12b91b07b0a46e50b353c8476d42ef6f"}
 const hashes293={"Changelog":"cb8e78652f717c16dafb69f91066dcf69bb8fa0c9375ac626ac1a4788167b4b2","Organização":"92e409c95f54ca98e5ceacde65b2b4a904c685ecfc8c969e0e2ae8d04581731b","Guia de uso":"6e92436f89e4b8b7bc13a08b0c519fc7b034a6391d2ee1024847e1a93bb4b035","Guia de estilo":"19984eb2d8ec7c1e7e073ec47fb6ff3f86abd498dbf96a051573d03f94db545d","Testes e manutenção":"c205be5809facd2171154fabe090cce83bfa2ab27f73619cf47e503a27ded5e4","Verificação":"e0d07e841a59895d8cd8d86b136acf23349f48c6b976d8dd5ebe23a6d873d81a"}
 const hashes292={"Changelog":"135d43f411fe672e7408b0ca3fb5e07d0ea6d768115df9d55617287c8bade94f","Organização":"0972c10d37fa765daeccac30a30abcab633677428276712fbbf0a0c714026312","Guia de uso":"a6548de2e5fa7704d4ef59288b59326b4d377501c9863ad318c819a3e47a1456","Guia de estilo":"00179817262000c7dad2e0f689650a11df0952353c48f7eb676058617cd67013","Testes e manutenção":"a0b91c92bd53c84f45b4afb5defa13cd3f6ed131d65907e837c6d19d8f0cdd1f","Verificação":"81020674d95c0e47179ec719af943c78b66d88672e082fe42ff07bf27e0e987b"}
 const hashes291={"Changelog":"40dd67f4d472a15e62f16c5c55b567809b791738fdbf3b1b366a62f41c3b7ed5","Organização":"346d927fe41cb4f74ab4755ac82bd1a8e23f93a004891bc067a71713367ff15b","Guia de uso":"c1fc80130b29b530b6e48ffc314cd72ce30af49c39fdcc6120d5f9b4beccf4a2","Guia de estilo":"ab28da4ed7bb6585d8c1ede0c8b680c6b915f2ae80959ffcc730aef1376b2dee","Testes e manutenção":"9687a2dbaa0a281c1f71116bacfa7dc4040593d1aeb3ed3f6a327bcb8e102d57","Verificação":"22040630e97f839d46879c25280f2bce9e014d1bcea0a3239547c930485498c4"}
 const hashes290={"Changelog":"917a24efa873423df741fce0b6c01a2be324837647ad00952ca74666ca930d01","Organização":"07559abbab17f8ae81a1af525c8aeaf7bfe9e05a246754d372b27e21d727bc49","Guia de uso":"07343b1a9dba76a0ce9f1146f28458f9171a8a87586bbd2c1e3eb417d3f9d515","Guia de estilo":"13d4fa8f7aa24d9e1966c7fb9aae3b816a1f2ed008ea2cdc6ea7856228cb39d1","Testes e manutenção":"cf29cd2f2d7fcd570010b3d7243b398cc6f7b803cc7ff5726b02dbf1a34702d4","Verificação":"c09e083cef5727d1a307e9e8cfda93174630434674306e3e15584d60de7816fc"}
 const hashes284={"Changelog":"56c04a681454054c3d3f9bb25abe5563d5f10d3a1fd814148a7d241a743e4d03","Organização":"92ad9d622bccecd6cfad94132bf39bee020e3869335a8fc26dfd8575e93edf04","Guia de uso":"f62a854d638c6bd90e5b2ca18517c9b27c09f50d8728114f6cec026bc2ac9d8c","Guia de estilo":"2ce62ae92fd60bce42a9b0fa6d483e923eebe656eff20c58a49a7c92222cff28","Testes e manutenção":"b5641568fe83463ce356b8f76444749865b2be648d10b8589bfcb21a38037c7d","Verificação":"2c2c161ba3d22c6b284b0cbde4526204b51e3a149d1adbdd26191eb6b6cc899a"}
 const hashes283={"Changelog":"a8a6d46325170a2105e33d133c67685c61a8a2b8cf2af4d8941b5b7c8a1235d3","Organização":"66087daa0dd65bbe58a313449ccbf1832f7bb875aeaabddfcf469d8188f9a86a","Guia de uso":"df8ac726117d5258c0efc382ca04ecad1e2c1060d2d1b97e3572283518e817be","Guia de estilo":"90a7df9d8eea73767d448314ef55c9c2dce5ce2f4d2ae800cf4ed00deede4ae0","Testes e manutenção":"b5bb333241558d079e5502d847e29d795a4b4b00a59cfaf2f0c452cdfa4d3c57","Verificação":"368d1eb585c68d580df54ea19e7eb1937ddf7bb6dd68e7529d9c1deed64d43ab"}
 const hashes282={"Changelog":"f15642aa94ee91f975e1a3a498f59e8cd064a9240981b25b8228af282d40d726","Organização":"f430012db0815b8f219677057856be85fb52c3d8e91c58e493a6a4ec63e48a83","Guia de uso":"3dad109a10c3887a0f8ee1b2e9aa77486df638f9cfd66ebc6adf27bf33087f9c","Guia de estilo":"ac4f7e80b2d16208e5c8d9155f23e89717ab5412d6f973648230d3a3d2b207ae","Testes e manutenção":"64d40b009b23b38abb590e018e34769911fe5204b6d09b608963ac36aafeda80","Verificação":"6d87974df7ec7244194b5b6f8d570d8ca5dcfabfe41eceec7bb473ae8e84e11d"}
 const hashes281={"Changelog":"c1ff18ff0ec545f14edd98dc6d888b9b4a226f940e9ec04567097ed5ead4edad","Organização":"9d3d292d87c2abd26f5e8b1ade632c9e67af5fd311ed15b14cc08c24a3bc6346","Guia de uso":"91a7cdce2ce743522afb81b3c559c75991e203d470b7662af0b93388fe5f75af","Guia de estilo":"bb33a860d4f3241542890074685f1cf448dd3fd8d6e25a220aad7239ee5b8fe7","Testes e manutenção":"d7c6f1a1db62b0c7f79d284f76945e90779c2ef9ab1468c31f8dfb15453616de","Verificação":"783eca819973e291e58bde49826c180311962aabe835a106ae99792633f71114"}
 const hashes280={"Changelog":"5603939f8e2d85a1e781a4859f7c6767739656bb1cab7ca4bcc9ccebf503eca2","Organização":"a9d995697561f728e1d69e49a3c414a30a2caf756e66bbb6967d96e89564db56","Guia de uso":"b5587057fc223cc50f1feea1e5614d861ce455d18a17abcacd1794bf879ad4a2","Guia de estilo":"e757040fb915bda3ac1c7cf0c7c1af28d50349363d31b30bdd86c8bbca3c8d00","Testes e manutenção":"f18d7af7a671a656341586d1d9c3906ccbd518fc88d770a6a74b0465aa3969b2","Verificação":"5fa910c2fb246d4ff623be7c2fb44d8120ac16fdaeccfd87b04da39e1d233b54"}
 const hashes276={"Changelog":"cd32da05c101cc0d1646f5e85ff9f08d33f8062054706db1d5aac6172037e53c","Organização":"65a7a2a50d0e9848bf69de049a79864e625283d4a0c9041a1f5859edd41249e3","Guia de uso":"8589e6a57aa8b3e95cddc1be4e5259e6e1b17acb55bfbdd4077de0365585d1ec","Guia de estilo":"af4eb5a438ae83a413cbed1934710f28c9b332558ecb22150918787510cd6393","Testes e manutenção":"57c37fb827ea29754797b97323ba72dbf59f88fd463896e736875d031455f737","Verificação":"f88a84685d02d0f4c041134600c71086af47e4b24e13b73ebd9fa532c4c451c0"}
 const hashes275={"Changelog":"f955467a4df78637d7adc3886ae5bfd162168a99e905ce305fe65c81fdc09923","Organização":"f2cd25f2e70a28bd6640475d8c216a636ee7ed64ad59221235cb01369b0d7f9d","Guia de uso":"a66816a0034ce6868b10171e166f410f771f518f7a6d521838a11a69f81d6932","Guia de estilo":"9208653d0811ef226a4de6f9ec8c6c559b98f67865b5dde733d940dbd3c7d563","Testes e manutenção":"8289c39a70f90d3abef9648cb3c479468dc4b81727637b8bd3b747e9ad9cdf65","Verificação":"379298ee3e72c9dec85d899cf9e0aa1802ff2212cb8d1ffd3684587305a7200c"}
 const hashes274={"Changelog":"b3d9d26ab792a3cf27768f4c83eb9e95befc7e0b9743d9af1b610be40a900b43","Organização":"7cae8bca2378b01dd5a22874cbe356d95404224587744fa35e850315994fffd2","Guia de uso":"feea02515fc09fb38d6e9aa15eca097bad5987b0a190584dd393847cecffcd2a","Guia de estilo":"21d57a83538341fa092209a784605a889ba64de3c898f3799e480f77b6989b55","Testes e manutenção":"a46276796115b2e4ee79dea825bafef2bffaf722e33b35dc87d50a6802cd82d7","Verificação":"01bcee4a2c9eee5218f3cbcf038275f6e0487ec743ce781779f7686c39c0d9c2"}
 const hashes273={"Changelog":"c1b57724fc52e2b27bbac9b0b0a0ed7c34b4592f8c64ae637ac6716472a2b6ba","Organização":"6b1aa0dcc6c6bcb3ea2dc3259f7b96cf97ec924175fe11cc40800a988ec24361","Guia de uso":"85d32286e4ffe15a1c00f0452e8ba181f5f2864907a64f42116ed206be6fd0f5","Guia de estilo":"56f63bf5f39ed7e7d9819aca0155922b99f218c733be16f021ec9002c4db5026","Testes e manutenção":"3087e66e771a3e869d30564a30a593aaf5a43bfc77c7559973354b9efd0326e3","Verificação":"e0b370737f410248b284d8d6a35d7a21051ef247bd58ff4c9982904843c965a8"}
 const hashes272={"Changelog":"d6b7ecbb5436da2ca2f47150ea013327d5373fa394356e2bdfd8415fe934c0c0","Organização":"3104981e03475e63cc1b9d423b57282950f5eb898c0765be040a2cacddf1ee42","Guia de uso":"316b888b3ba78fd6a9d062d965ac10246ad9d409da7970ed4554de74545f1cc7","Guia de estilo":"24d589794c26220a77dd04c94599e2630ac79fd969780572cb55b1965a540fee","Testes e manutenção":"c0ff789d973a8b6141e58e354a9b1630a4ff441d1c42a655a4e6457953b936e6","Verificação":"f8278707a52fd218f3298ac793d2ba05aebbc13ac222ce8bc7d86f9fe4c5f6dc"}
 const hashes271={"Changelog":"9e26ab4ab5994708e1848288c0f6600f88c49e8bb2984c76f5ed2e2d41149743","Organização":"a754156b32f999921661b0b400dbab4744e2656720a6ea4143bb9c656a6cb7b6","Guia de uso":"c8fd7a106c1e2899c4a03cff272cd938c849ccd8b10e9aa21a3536f98afd8edf","Guia de estilo":"fb5c228aa3aff8717e5c3915d2aeb94b960725f3a1ff6f189c071f1482baef91","Testes e manutenção":"a89d6a4d84632d5a054bf4057dd1f7461a5a8eaa983c8e9ca5b00ab85aa2701e","Verificação":"422ce2699a175a985ab598c87f168d7206439a6a138c04df96c5163d569e4ed8"}
 const hashes270={"Changelog":"ab144d2b4a1d9510d9f52c69443eb2af99b0a3442d733280e32e32f97c6586d7","Organização":"95cbbf96bdcef2bc3f2422bd8a7232ec58c8ec5f4706279c604a0ec097e143ce","Guia de uso":"b49e0e903f0201d31d7222bd0fa9f45db78325562f311666e1b9f34a0dc6c698","Guia de estilo":"b43a10f1c308027d8c540d947ae635b2320ee39a842f41758f37b6746b2119ca","Testes e manutenção":"7e2ddad8e2d372d7a0b33aae0344caf2f4c114d4782b0b5df6264772bcb916c6","Verificação":"161cffea688ecc1cbe608b0adfbe7b7709a11e84d26ca58fa31844917fa3b4b5"}
 const hashes266={"Changelog":"1d12ab02379e856fec2eb9874529088f2229a5ad486c971151cbc15c37621963","Organização":"66961ececb1c74882677f853a8c49003984de737ef350e5e71d49eab1314c9e5","Guia de uso":"eb84c248aea0e18a5452794b237efb0697e27e2db95b57dd45d94b8fd8095c14","Guia de estilo":"9d18581186d2ce38eaf1d610c9bbacf8821f5a8761a6d83c5a86f48b9fe18b06","Testes e manutenção":"aa5321c0a3d1f02a3ac068e9bd39f2ebb59aeef8ffa73c56723af264c3f22fd2","Verificação":"912ce2e39e21917c4d5c7f6bdd2af8921fe2c1485f38a4dd15c6a38565382e2d"}
 const hashes265={"Changelog":"e1e1d992bc3f4961e4178d06ea7c272d408fa098da825c7be189fa63bbbe5f93","Organização":"329725ce8206e9cebb411ac9a988e893a7b00757b4a7cf21afc241f12ea60570","Guia de uso":"ea5bbd808c6e4561f81313567ccaf66d31f069d340607440a2d38fe35e0af113","Guia de estilo":"b62d8f283b32c8d763ac418be350cfc78e8f5bbeb9ee60b166637bdf237e2a60","Testes e manutenção":"bdaf88f8c5235a14c9b8deb4f9e4c864d4fa6f5de2035e71fe4e95861cc6fda7","Verificação":"f2b0c3514f951b99ed0c4ea383d1ee4e35cffbe1848a18f9202779cb3a643167"}
 const hashes264={"Changelog":"2c958e8fc27e8d1dd888b18f9960edb6113f32ba62833badb27be40c317c2151","Organização":"a23bcfce573c5a9dc7534589c645ede8950514367584fc296e5069072d8a6e24","Guia de uso":"ae9bad64923cbccc6e7fe99632f1049cb01dd2e36fb24e1791072bb762d56da8","Guia de estilo":"b83c6d95988b9664f9ce07df79aaf20d061937739786b634281b45dac5829f1d","Testes e manutenção":"d960004328473c130f74fb8f2e9cf3790fbb7d31d54757bdd4d291a23d74b232","Verificação":"d1775100399814051af97c01324d9277e91ff6d20fa70f74d9672339b2ca6220"}
 const hashes263={"Changelog":"53bbb99428cb37ce1992a6559104d1f6ad5c0e612b78bfd0ff553c4f743420b3","Organização":"a53c2ab779fecb14ea1a12cf5787fcd503043fa60a5b4b28a8172000439ed431","Guia de uso":"a56074fa3d0cf221ba56017b28d9e6be3d18e3efcd55031035a9134aef69b68d","Guia de estilo":"602c599807ddd12624685d29a11422ee2f45eee0540f31ec46526906268c2956","Testes e manutenção":"14931a4349e01078c1126c1609faf990a83a6f3ee722dea8f3b9a0597ecff85a","Verificação":"5e2d20f62dc794869412169cae611b7fbd4f8fc14116baa661b9eed8894b7a3c"}
 const hashes262={"Changelog":"b770def09c9484b663250bf9e769138ff820789dbb30c07fce959bb85461d69b","Organização":"e3262fb9be31b3cabd450a6d72157d41c247a55e4bdaf03a36c3db4692255592","Guia de uso":"fab282a0ce014114017416d1bcf6ceda236abbb2a7dd3f0cdcb98a7f86757e52","Guia de estilo":"a23127a2aa33ef6a59c9184930ff20c36ad8726c8b84296e04f590b09b5111f7","Testes e manutenção":"3d560d2f8c5d6f7b70e22b381ac90ff26363873ae87ccfce30a2cd140905e84a","Verificação":"894a1f1f2d25d26e837d18d3065568cc66734dd21efde79099319cba6d641eee"}
 const hashes261={"Changelog":"d6ff7e7aaa5aabe276b2d440d135266a95de11d55a0120834234698037c85abb","Organização":"a0540ca180384156095690f9e578813dc1e9925fa8c01011dea4e466b0c86259","Guia de uso":"bb58470703116c801d88bea04543a4b6f28060b33a2b3696590da1d44165884c","Guia de estilo":"cf5fbb83ff3d4a67fb64ab95da86858e9e209299cedaf21dc53b5140991b0e39","Testes e manutenção":"0ab5ef52ad53efc92c9aad30a90c0cdab362997aeec6e4ce57d8343fe307b6f1","Verificação":"4396fa90140dcf931b369ea910c69da8af656244adc39a1407853cc7375fa52e"}
 const hashes260={"Changelog":"f692abf6b7b574a99c70a2ed5d899e8f28c41cc4fbd327feb8239d9fde72643c","Organização":"7a41e040347d73840175834f27357d475611c0f6f39530a67635e15eebd08797","Guia de uso":"3a224fb3e15eeaa8a97792bab964c6f243c3462c7c6a05597bfbaa4d58660a10","Guia de estilo":"4b939d86cfd9fcd7cd65335382c847de8b2246e9781b38b705800c827a6baf0e","Testes e manutenção":"b25b92b4e8af6ff54fcdd281430ec12367cf80ce8d0b9d29755e95945147047d","Verificação":"c1fac192cd266f5a7ca9924c5fba913d58a4c4267e89f68ee1fbf53f8f829611"}
 const hashes254={"Changelog":"49a7c613cfdac401f348fc6839f3fb7051cbdc9890bedd81af8e4c691a974e0f","Organização":"23ede1ff4aeb9f82acd00363e914e998b8f9c44d89a9db0ff2b46430e4d53307","Guia de uso":"0cad72c2c17117e4a0f8c814e8c66d0d0e04aeb27248810e75231b7da57b87cd","Guia de estilo":"e67ec15b52733ea7eb57f9e3514d60873f42cf7c4c0439656670d17f6170d621","Testes e manutenção":"9fb8e1309a3db46e9dd4c084ee37c4306f3dd5c3102827bf6743ed8f8c9230a1","Verificação":"26751715450edd63245b216e9b17e5bc80e28abf6dc2830e75e9c08b9fa79bdf"}
 const hashes253={"Changelog":"0220c9940e70e7ad92989337cdbbdf92bf9d17f778043008738528befa146f15","Organização":"981c9798a163b2b10eb5151dafb1289ed4f7c323b3b80c42faa69ff72e7f1d7e","Guia de uso":"ff2f1923e0d48a26a1ba9f839801fca1db22ee8da2a760bc51e20b4aefc73b89","Guia de estilo":"37bb4cf141960a5fa6d926b71177c0670cb8c24ac88593c63470d3dec8d47511","Testes e manutenção":"898ed9a5d59fbbf06fd43b60e6481c178374d79c50cc6b15554cda11eed78c50","Verificação":"14739134b5a87639a84b735a4db5163fc3103fab3416e6891b0ddbdc7ab36f16"}
 const hashes252={"Changelog":"bdc980b82e8d645427eb45c99ed1bf380404d1e398cbfff6acbd045568f75f0f","Organização":"0d8f821f65f132a5a2d246e404b50e80dc9168d7915940f596326251c4104d4f","Guia de uso":"ce418d45e4130ae81bf3a5a2b8f92e1c105719236e8948d501611e16e2871bb6","Guia de estilo":"e2063e16cfbf78a9849122f5e13469639685a7582f9eb359c6f395db9ed92f50","Testes e manutenção":"7a24ea7b99b79eb161ca14a0b5bf2fc7be23ad87211f473199162ec8bdd336e5","Verificação":"2fbbcaa4ff756c3b31b34d9dd37b2a2bf60633866cf7e1c744b82917e69ebac2"}
 const hashes251={"Changelog":"3f5f1fcd4c0c26f8028001bbccaf14571b5f8376cdce3ca672bf6ef37907d904","Organização":"1b2f7e736be6881c58a43c6b60696ae3cb8b2348b5bf5a229092a182f5fc484c","Guia de uso":"84d7bf0c6e6c3e3349e0542610fbb52841531e89df4014bd6c0c66a69e304b6a","Guia de estilo":"4b3585bcb999e6a788620dd9196b68cb7aad2bf8021ac883f8d37eb637db161d","Testes e manutenção":"033e7b4e85c7b9c4d3a3334c0f5f2d0550a7e964cfde78e8f35a1e5afa130a70","Verificação":"c44049f72123d3cf6525e4acbfa82e220eb593ed0b3a829a66193e713d1dddde"}
 const hashes250={"Changelog":"55bd35120ca305af360c18e856b133c15f06e6bac1ed311fb2231c48327641ee","Organização":"508a68f94e1b72ec01b797eb7c53836bf48361e26dd0f289b2e9fc66a64d6b50","Guia de uso":"8c6bc0a04b6b419109fff74bbd61d137875fa7830d5f43b4e20e62fb494dbbbd","Guia de estilo":"e865bcc22198700a7f50ec88e8e99c56206a5e4d7a1271009f0494abac35e0e5","Testes e manutenção":"e7e9c126f6bd11a6b82a14b467e945f077d2d86dba97386b1c088e8be9dc9231","Verificação":"f1d3c72a51e4fe2b730bce5dcf11c3237d8beaef5556cd4a73186d275d2144a4"}
 const hashes243={"Changelog":"a6e6d0908cbc35c67bb8a5a200d334ff34ceb3cc25136a955a388a056948b5c9","Organização":"7f9f1230b55d94bb9be36d8672ad87dbe93c5a6f0d6783f86f256c71a51e272f","Guia de uso":"4de9a62726f937811d4b07640ec588a1711ea7d3168a424eb61ef9fabce85b18","Guia de estilo":"6c45ae66b47de4166f73946df245101a5f2e88a1b1dabe16297fe466c81a4450","Testes e manutenção":"5922e2a8a8361080882482f3efdf3dc6c0a8c0a7f2ecb9af72c2a2082534d6b8","Verificação":"be2458610f2da5ceeb5589fdc95d6b38ab7d889af57df231ecbea1c59f9e4af7"}
 const hashes242={"Changelog":"9d5c4b3781658fc743ca2d96c4bef8949e2148d9d8ede5b3114ea11ebbe65266","Organização":"af63b58c1853733c7bb491e631ff230f52866261a8dad8c23e28f904f38e9b2f","Guia de uso":"b33d6fe129b67a98a8c99b0bc292336b2c25b0a3061cccd8a07924e1e74c3f77","Guia de estilo":"ac8aea3ed3706997edd77dedb43b62a25101b68f6ab9ac589455e511fa4674e4","Testes e manutenção":"a58d03882ccf4178cab5f8a3f08e14382fbc6fcf3c6857bdd77c6ba6cdc86375","Verificação":"f398028f2ba2d067b82767e933c9deb964b322680dd01d6bf44a0ba68b3dfa23"}
 const hashes240={"Changelog":"b39c262597415bf294776ca13552584ce944cf415ab1787195c8591d885dee91","Organização":"7e4d95af5b60bde9a3891354b38a0083c5512c8fef0bd3a4b3b7abe68bee20a5","Guia de uso":"c84c277cbafcb4462265aa2ee3ebbbbb7d33114b769d4487771bd91beff69c5f","Guia de estilo":"7231842e5a0f46d8403ed033f78bea60a1f3d56911b931033e9c8c7d34f9d68d","Testes e manutenção":"b3df8127d5a9d2a1f19f7a86921d75fa7c3a0b404b48d38e049f4ffa1331bca9","Verificação":"e33a1820f4b3a6de5fbe1d3392ff9e03db6d7f9e7a1f6f5e3dfc5424c277927d"}
 for(const [name,[hash,updated]] of Object.entries(docs)){
 const file=v.getAbstractFileByPath('Sistema/'+name+'.md')
 if(!file)continue
 const prior=await v.read(file)
 if(name==='Changelog'&&hash141(prior.replace(/\r\n/g,'\n'))==='b0c5dfbf7b62e094b037bc4df2da61f9c884af137d48585957363e944ced89a5'&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(name==='Changelog'&&hash141(prior.replace(/\r\n/g,'\n'))==='62eee9e2354307011fbadaf7e56d2e8b5ffed0cf68c1391531fb34c9ae66ee71'&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"3e263044da63ac3e0f2175a0324861fdb79f54581a9ae65f45809c76274e0f3e","Guia de uso":"8eac36d625a1f84e4612aa7ba635d4cb057348a4de6d9eee7554bcea3b61bb0f"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"97074a97308bfa9a8722f7d73fe5a6016e88ad1746bb38980cd3845b1c408212","Guia de uso":"8dc71a1e66cfea000a50a4786a311a6e55da5a499d6173581a102bf1f1f407eb"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"698b5e811e6bbeaecc42969527885bbce9a4fc782caf42092e81ef212ed91697","Guia de uso":"0e95d7dbb7135feac65e9a6d6930a91ea621b3d736252e6b35234c91fb5a3a8e"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"762cd7bd93a69d3547c57910a47cbb7e789de1ad5672e8cd16a4544c3d034433","Guia de uso":"ceb3e053c79857089b4bcf136b12b6772527b73e85a1265994bb805c1d509195"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"9cd585d6e17c07ed5350059fe946c4ab4634f94317fa8da71cda5b78331c31de","Guia de uso":"0b5b91df33c385adce19cf9368a62ff59b7ddb95c964e2c7e55599a4af009b47"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"4fc83b34b097b650a26779d153552ce281624774be7d67216f9ab0b19202779b","Guia de uso":"108a7c5604431f41fa7e31a22d2d0bcaefaa001112769b66df8f5731daabc34f"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"dea1c486cd1d50092d519f726e2c6c0afa81eb1c332c522f79a8793286f1231e","Guia de uso":"d714f5505da777b09f2c926e0c5e17aeb9b1bb6884d12d4b0c620aed2bc7ca3c"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"df68e06e8e05783a1bb4202870e43472f19632d7919ca96f965a7ba3c5db3cd7","Guia de uso":"ce8146fdae654f1d8aa1866e197555aca9ed9f73eb54807be797654edc7e3b0b"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"26a97a3644561ca8d774ef7aae2c93288da2ceb166ceaffaa1f5a19c99bceefc","Guia de uso":"3e5908d0182ee00382a1e12ae4caa7e8699965e4483cc515e3853211af93231f"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"b9211b70ac398d6050707346b321926c4cc57a515571de71bbd9c7401228998c","Guia de uso":"ed7b212527618290905e22e533e104380f8a0f2f6706a6dff9acdf779dcb2c0d"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"00686164b305d9a16adddfbaabb71678b0aded559bc5b5992fadf977d3193042","Guia de uso":"62416c2f59f81a802faef8a9b7f73d2edf6b0403a35a4062bb802db39ad4e481"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"0c3cfefcbe90d451e38e29f888b7d059462f73e0f8094ffc13a620b23ce3be4f","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"626df4688217637a246e74c5742a3749c2cb97c1652f84ca8ca7eb07cdc3677d","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"97bd3b35283d5e110c89483046a29bfde801f8388db0bff251670258c322f6ed","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"f3cfc7edd6d63e8171640cb412d662079aa684d6be9c1732dd25c8584c68084e","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"d3884268b81bdbff9a71552bad1abc11a2ceb2ee876cb8cc64066d669a4c2c99","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"bf572f2b3e9ca48b4856a8429614f398ec3a8804c1893692137af651c18ed74a","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"d7c02a665caa67b9b2074d809fa67b4035fe230c2b3c7ddfd0d95243341641ea","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"72994445b9cb9d1a58919db8b8864cb9538777eac6855cf30924d354dfd08f6f","Guia de uso":"ddef7597765d01020b6f79621f6aa8c063ca51aa6776c85472dda957c6d2e8da"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"8e43a5eb314d71bb975aed6234852f0a08edb4a23f93374e44047dc215ae92cc","Guia de uso":"a1294cfe8996bafcfbf0c07216eef788cff40ff751ca0addea0ea7639655dc6e"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"f616def31fb8e690b4e72e77dde5c6300c75e4af11300beed60e1e0dc5dd56f6","Guia de uso":"fac97854681d25f09302e9fbf7ac1f2b73f4d1804314097abcdba8cac1d2c1cc"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"55ee210021d847b10c2a73a62dd613e767956aef7009f24f2d30486ff7f655d4","Guia de uso":"fac97854681d25f09302e9fbf7ac1f2b73f4d1804314097abcdba8cac1d2c1cc"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"10f37a6d889fd1f104acbe7c37a9a60066560526723e707b5ad6a368fa6d770e","Guia de uso":"28e98624360c6f63a415b73ac96a01554f200065f78aed3b92148570fd17c080"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(({"Changelog":"1e3d6494a251034e614535ca4aa3fd99175c2b728f69a59ed4f098ec96106048","Guia de uso":"f900c199b0ea3da2557b5278cd0515962846519d1e37704c60b1704295c8798f"})[name]===hash141(prior.replace(/\r\n/g,'\n'))&&prior!==updated){await v.process(file,s=>s===prior?updated:s);continue}
 if(prior===updated||![hash,({"Changelog":"da7c13672ab173ba979dc593e7c3194f58e0a0823641c99a9a3817d2389168f8","Guia de uso":"aba70fcd52fee53d341420a1765e29606e760b928310900d33283943909e0a01","Verificação":"2d76994bc99988c5ebc3761796bd3d25648120a90852f4a9eee25f0af1806f0e"})[name],({"Changelog":"6a6abb1be56db56778ddcda1210862a7835d0d25fc3c7b4ac367aacc34b556df","Guia de uso":"089c4d4095b546d74af9d724ea10a2837d661a0222045de692fd936b06d08cd1","Verificação":"2d76994bc99988c5ebc3761796bd3d25648120a90852f4a9eee25f0af1806f0e"})[name],({"Changelog":"957709df6e6b5c3bc388af243843364c243ee0678b19bb3c43e02feaff5f53f9","Guia de uso":"8e587b63a21942990c5418f1bee0575a813a9a26a53272a9b977bc3296ea2c9c","Verificação":"2d76994bc99988c5ebc3761796bd3d25648120a90852f4a9eee25f0af1806f0e"})[name],({"Changelog":"d99082e6f45e324ec2f8d47b3111be7d0cead6defc164fd0756ad700e3586257","Guia de uso":"2bfb1a8b954d487c51561700ca3f92a0ccdd323e00d3fa5a5fef03f22f8e96c0","Verificação":"60eec0ab46616d518332f90e060c3cafc69854f80a75c13635a5bf1b44ef443a"})[name],({"Changelog":"f498b1e0b34e86435250d0b779b86625859b409d4556788c517a28ad8b342b18","Guia de uso":"5c6d474ccc09ca25c9f622f47aca04da1af3ec4e94d767cef678ea158a488afc","Verificação":"9051046efd47e23d75ba7306fa9acb59ce42a58f1bb6d08f270eed39e9fd34f4"})[name],({"Changelog":"314008ff6e00acaa497e0e63166c591ec42117ed2838b54fea86e63b02969e9f","Guia de uso":"f61e04717ec289b6d8140170ac50e6456f95488c7017ff4d0d018c65d2e58d1d","Verificação":"81823158ae9708c24d93ea7c354cfd50ada282560034dc259cdc3437e32b6dd6"})[name],({"Changelog":"48022619bff473abd51b37d0a4741fd9dcad7be40d9cc7ca00ea9a2badd7fb55","Guia de uso":"8e5d054fdb8b64d44b32767fe80706c4d68941a2bc9243990000fe298aa3a8ad"})[name],({"Changelog":"99ebc56cd59468f6011c71ac2e567e0d27f4bb66aa2f1efe954782dc226b757c","Guia de uso":"d9d41e9ea48f6cc4f4c2c86989e1e9c6a268124cb83b4ec6205948216ec8feca"})[name],...({'Changelog':['a2edaad8e753adb0b7d56a183e652cafedffca2747309834338096294c6f1aca','e2ce2567ea7d64344551adaaee1417a638ae234468df36f5af398b45864a4e14','68e294f73716b084182cb762cef0203f2712a5421dbf739edc65e5ce518bb162'],'Guia de uso':['f6707e7be268830efb7a602c153d1929d8b7d49aee78d9bbfedf487545e3d796','9ad741d1254c9649711a5e5bc2db3aaccd78cdfc0df4b657b50e4177343cb431']}[name]||[]),hashesRelease4413[name],hashesRelease4412[name],hashesRelease4411[name],hashesRelease4410[name],hashesRelease449[name],hashesRelease448[name],hashesRelease447[name],hashesRelease446[name],hashesRelease445[name],hashesRelease444[name],hashesRelease443[name],hashesRelease421[name],hashesRelease420[name],hashesRelease410[name],hashesRelease403[name],hashesRelease402[name],hashesRelease401[name],hashesRelease400[name],hashesRelease374[name],hashesRelease373[name],hashesRelease372[name],hashesRelease371[name],hashesRelease370[name],hashesRelease361[name],hashesRelease356[name],hashesRelease355[name],hashesRelease354[name],hashesRelease353[name],hashesRelease352[name],hashesRelease351[name],hashesRelease350[name],hashesRelease349[name],hashesRelease348[name],hashesRelease347[name],hashesRelease346[name],hashesRelease345[name],hashesRelease344[name],hashesRelease343[name],hashesRelease342[name],hashesRelease341[name],hashesRelease340[name],hashesRelease330[name],hashesRelease325[name],hashesRelease324[name],hashesRelease323[name],hashesRelease322[name],hashesRelease321[name],hashesRelease320[name],hashesRelease319[name],hashesRelease318[name],hashesRelease317[name],hashesRelease316[name],hashesRelease315[name],hashesRelease314[name],hashesRelease313[name],hashesRelease312[name],hashesRelease311[name],hashesRelease310[name],hashesRelease302[name],hashesRelease2130[name],hashesRelease2126[name],hashesRelease2125[name],hashesRelease2124[name],hashesRelease2123[name],hashesRelease2122[name],hashesRelease2121[name],hashesRelease2120[name],hashesRelease2114[name],hashesRelease2113[name],hashesRelease2112[name],hashesRelease2111[name],hashesRelease2110[name],hashesRelease2107[name],hashesRelease2106[name],hashesRelease2105[name],hashesRelease2104[name],hashesRelease2103[name],hashesRelease2102[name],hashesRelease2101[name],hashesRelease2100[name],hashes295[name],hashes294[name],hashes293[name],hashes292[name],hashes291[name],hashes290[name],hashes284[name],hashes283[name],hashes282[name],hashes281[name],hashes280[name],hashes276[name],hashes275[name],hashes274[name],hashes273[name],hashes272[name],hashes271[name],hashes270[name],hashes266[name],hashes265[name],hashes264[name],hashes263[name],hashes262[name],hashes261[name],hashes260[name],hashes254[name],hashes253[name],hashes252[name],hashes251[name],hashes250[name],hashes243[name],hashes242[name],hashes240[name],hashes230[name],hashes222[name],hashes221[name],hashes220[name],hashes2101[name],hashes2100[name],hashes215[name],hashes214[name],hashes213[name],hashes212[name],hashes211[name],hashes210[name],hashes209[name],hashes208[name],hashes207[name],hashes206[name],hashes205[name],hashes204[name],hashes203[name],hashes202[name],hashes201[name],...(hashes200[name]||[]),...(prior170[name]||[])].includes(hash141(prior.replace(/\r\n/g,'\n'))))continue
 await v.process(file,s=>s===prior?updated:s)
 }
 await cleanVault202(v)
 await audit202(v)
 await alignLogos203(v)
 await migrateData210(core)
}
const hash141=((module,process,define)=>{
/**
 * [js-sha256]{@link https://github.com/emn178/js-sha256}
 *
 * @version 0.11.1
 * @author Chen, Yi-Cyuan [emn178@gmail.com]
 * @copyright Chen, Yi-Cyuan 2014-2025
 * @license MIT
 */
!function(){"use strict";function t(t,i){i?(d[0]=d[16]=d[1]=d[2]=d[3]=d[4]=d[5]=d[6]=d[7]=d[8]=d[9]=d[10]=d[11]=d[12]=d[13]=d[14]=d[15]=0,this.blocks=d):this.blocks=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],t?(this.h0=3238371032,this.h1=914150663,this.h2=812702999,this.h3=4144912697,this.h4=4290775857,this.h5=1750603025,this.h6=1694076839,this.h7=3204075428):(this.h0=1779033703,this.h1=3144134277,this.h2=1013904242,this.h3=2773480762,this.h4=1359893119,this.h5=2600822924,this.h6=528734635,this.h7=1541459225),this.block=this.start=this.bytes=this.hBytes=0,this.finalized=this.hashed=!1,this.first=!0,this.is224=t}function i(i,r,s){var e,n=typeof i;if("string"===n){var o,a=[],u=i.length,c=0;for(e=0;e<u;++e)(o=i.charCodeAt(e))<128?a[c++]=o:o<2048?(a[c++]=192|o>>>6,a[c++]=128|63&o):o<55296||o>=57344?(a[c++]=224|o>>>12,a[c++]=128|o>>>6&63,a[c++]=128|63&o):(o=65536+((1023&o)<<10|1023&i.charCodeAt(++e)),a[c++]=240|o>>>18,a[c++]=128|o>>>12&63,a[c++]=128|o>>>6&63,a[c++]=128|63&o);i=a}else{if("object"!==n)throw new Error(h);if(null===i)throw new Error(h);if(f&&i.constructor===ArrayBuffer)i=new Uint8Array(i);else if(!(Array.isArray(i)||f&&ArrayBuffer.isView(i)))throw new Error(h)}i.length>64&&(i=new t(r,!0).update(i).array());var y=[],p=[];for(e=0;e<64;++e){var l=i[e]||0;y[e]=92^l,p[e]=54^l}t.call(this,r,s),this.update(p),this.oKeyPad=y,this.inner=!0,this.sharedMemory=s}var h="input is invalid type",r="object"==typeof window,s=r?window:{};s.JS_SHA256_NO_WINDOW&&(r=!1);var e=!r&&"object"==typeof self,n=!s.JS_SHA256_NO_NODE_JS&&"object"==typeof process&&process.versions&&process.versions.node&&"renderer"!=process.type;n?s=global:e&&(s=self);var o=!s.JS_SHA256_NO_COMMON_JS&&"object"==typeof module&&module.exports,a="function"==typeof define&&define.amd,f=!s.JS_SHA256_NO_ARRAY_BUFFER&&"undefined"!=typeof ArrayBuffer,u="0123456789abcdef".split(""),c=[-2147483648,8388608,32768,128],y=[24,16,8,0],p=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298],l=["hex","array","digest","arrayBuffer"],d=[];!s.JS_SHA256_NO_NODE_JS&&Array.isArray||(Array.isArray=function(t){return"[object Array]"===Object.prototype.toString.call(t)}),!f||!s.JS_SHA256_NO_ARRAY_BUFFER_IS_VIEW&&ArrayBuffer.isView||(ArrayBuffer.isView=function(t){return"object"==typeof t&&t.buffer&&t.buffer.constructor===ArrayBuffer});var A=function(i,h){return function(r){return new t(h,!0).update(r)[i]()}},w=function(i){var h=A("hex",i);n&&(h=b(h,i)),h.create=function(){return new t(i)},h.update=function(t){return h.create().update(t)};for(var r=0;r<l.length;++r){var s=l[r];h[s]=A(s,i)}return h},b=function(t,i){var r,e=require("crypto"),n=require("buffer").Buffer,o=i?"sha224":"sha256";r=n.from&&!s.JS_SHA256_NO_BUFFER_FROM?n.from:function(t){return new n(t)};return function(i){if("string"==typeof i)return e.createHash(o).update(i,"utf8").digest("hex");if(null===i||void 0===i)throw new Error(h);return i.constructor===ArrayBuffer&&(i=new Uint8Array(i)),Array.isArray(i)||ArrayBuffer.isView(i)||i.constructor===n?e.createHash(o).update(r(i)).digest("hex"):t(i)}},_=function(t,h){return function(r,s){return new i(r,h,!0).update(s)[t]()}},v=function(t){var h=_("hex",t);h.create=function(h){return new i(h,t)},h.update=function(t,i){return h.create(t).update(i)};for(var r=0;r<l.length;++r){var s=l[r];h[s]=_(s,t)}return h};t.prototype.update=function(t){if(!this.finalized){var i,r=typeof t;if("string"!==r){if("object"!==r)throw new Error(h);if(null===t)throw new Error(h);if(f&&t.constructor===ArrayBuffer)t=new Uint8Array(t);else if(!(Array.isArray(t)||f&&ArrayBuffer.isView(t)))throw new Error(h);i=!0}for(var s,e,n=0,o=t.length,a=this.blocks;n<o;){if(this.hashed&&(this.hashed=!1,a[0]=this.block,this.block=a[16]=a[1]=a[2]=a[3]=a[4]=a[5]=a[6]=a[7]=a[8]=a[9]=a[10]=a[11]=a[12]=a[13]=a[14]=a[15]=0),i)for(e=this.start;n<o&&e<64;++n)a[e>>>2]|=t[n]<<y[3&e++];else for(e=this.start;n<o&&e<64;++n)(s=t.charCodeAt(n))<128?a[e>>>2]|=s<<y[3&e++]:s<2048?(a[e>>>2]|=(192|s>>>6)<<y[3&e++],a[e>>>2]|=(128|63&s)<<y[3&e++]):s<55296||s>=57344?(a[e>>>2]|=(224|s>>>12)<<y[3&e++],a[e>>>2]|=(128|s>>>6&63)<<y[3&e++],a[e>>>2]|=(128|63&s)<<y[3&e++]):(s=65536+((1023&s)<<10|1023&t.charCodeAt(++n)),a[e>>>2]|=(240|s>>>18)<<y[3&e++],a[e>>>2]|=(128|s>>>12&63)<<y[3&e++],a[e>>>2]|=(128|s>>>6&63)<<y[3&e++],a[e>>>2]|=(128|63&s)<<y[3&e++]);this.lastByteIndex=e,this.bytes+=e-this.start,e>=64?(this.block=a[16],this.start=e-64,this.hash(),this.hashed=!0):this.start=e}return this.bytes>4294967295&&(this.hBytes+=this.bytes/4294967296<<0,this.bytes=this.bytes%4294967296),this}},t.prototype.finalize=function(){if(!this.finalized){this.finalized=!0;var t=this.blocks,i=this.lastByteIndex;t[16]=this.block,t[i>>>2]|=c[3&i],this.block=t[16],i>=56&&(this.hashed||this.hash(),t[0]=this.block,t[16]=t[1]=t[2]=t[3]=t[4]=t[5]=t[6]=t[7]=t[8]=t[9]=t[10]=t[11]=t[12]=t[13]=t[14]=t[15]=0),t[14]=this.hBytes<<3|this.bytes>>>29,t[15]=this.bytes<<3,this.hash()}},t.prototype.hash=function(){var t,i,h,r,s,e,n,o,a,f=this.h0,u=this.h1,c=this.h2,y=this.h3,l=this.h4,d=this.h5,A=this.h6,w=this.h7,b=this.blocks;for(t=16;t<64;++t)i=((s=b[t-15])>>>7|s<<25)^(s>>>18|s<<14)^s>>>3,h=((s=b[t-2])>>>17|s<<15)^(s>>>19|s<<13)^s>>>10,b[t]=b[t-16]+i+b[t-7]+h<<0;for(a=u&c,t=0;t<64;t+=4)this.first?(this.is224?(e=300032,w=(s=b[0]-1413257819)-150054599<<0,y=s+24177077<<0):(e=704751109,w=(s=b[0]-210244248)-1521486534<<0,y=s+143694565<<0),this.first=!1):(i=(f>>>2|f<<30)^(f>>>13|f<<19)^(f>>>22|f<<10),r=(e=f&u)^f&c^a,w=y+(s=w+(h=(l>>>6|l<<26)^(l>>>11|l<<21)^(l>>>25|l<<7))+(l&d^~l&A)+p[t]+b[t])<<0,y=s+(i+r)<<0),i=(y>>>2|y<<30)^(y>>>13|y<<19)^(y>>>22|y<<10),r=(n=y&f)^y&u^e,A=c+(s=A+(h=(w>>>6|w<<26)^(w>>>11|w<<21)^(w>>>25|w<<7))+(w&l^~w&d)+p[t+1]+b[t+1])<<0,i=((c=s+(i+r)<<0)>>>2|c<<30)^(c>>>13|c<<19)^(c>>>22|c<<10),r=(o=c&y)^c&f^n,d=u+(s=d+(h=(A>>>6|A<<26)^(A>>>11|A<<21)^(A>>>25|A<<7))+(A&w^~A&l)+p[t+2]+b[t+2])<<0,i=((u=s+(i+r)<<0)>>>2|u<<30)^(u>>>13|u<<19)^(u>>>22|u<<10),r=(a=u&c)^u&y^o,l=f+(s=l+(h=(d>>>6|d<<26)^(d>>>11|d<<21)^(d>>>25|d<<7))+(d&A^~d&w)+p[t+3]+b[t+3])<<0,f=s+(i+r)<<0,this.chromeBugWorkAround=!0;this.h0=this.h0+f<<0,this.h1=this.h1+u<<0,this.h2=this.h2+c<<0,this.h3=this.h3+y<<0,this.h4=this.h4+l<<0,this.h5=this.h5+d<<0,this.h6=this.h6+A<<0,this.h7=this.h7+w<<0},t.prototype.hex=function(){this.finalize();var t=this.h0,i=this.h1,h=this.h2,r=this.h3,s=this.h4,e=this.h5,n=this.h6,o=this.h7,a=u[t>>>28&15]+u[t>>>24&15]+u[t>>>20&15]+u[t>>>16&15]+u[t>>>12&15]+u[t>>>8&15]+u[t>>>4&15]+u[15&t]+u[i>>>28&15]+u[i>>>24&15]+u[i>>>20&15]+u[i>>>16&15]+u[i>>>12&15]+u[i>>>8&15]+u[i>>>4&15]+u[15&i]+u[h>>>28&15]+u[h>>>24&15]+u[h>>>20&15]+u[h>>>16&15]+u[h>>>12&15]+u[h>>>8&15]+u[h>>>4&15]+u[15&h]+u[r>>>28&15]+u[r>>>24&15]+u[r>>>20&15]+u[r>>>16&15]+u[r>>>12&15]+u[r>>>8&15]+u[r>>>4&15]+u[15&r]+u[s>>>28&15]+u[s>>>24&15]+u[s>>>20&15]+u[s>>>16&15]+u[s>>>12&15]+u[s>>>8&15]+u[s>>>4&15]+u[15&s]+u[e>>>28&15]+u[e>>>24&15]+u[e>>>20&15]+u[e>>>16&15]+u[e>>>12&15]+u[e>>>8&15]+u[e>>>4&15]+u[15&e]+u[n>>>28&15]+u[n>>>24&15]+u[n>>>20&15]+u[n>>>16&15]+u[n>>>12&15]+u[n>>>8&15]+u[n>>>4&15]+u[15&n];return this.is224||(a+=u[o>>>28&15]+u[o>>>24&15]+u[o>>>20&15]+u[o>>>16&15]+u[o>>>12&15]+u[o>>>8&15]+u[o>>>4&15]+u[15&o]),a},t.prototype.toString=t.prototype.hex,t.prototype.digest=function(){this.finalize();var t=this.h0,i=this.h1,h=this.h2,r=this.h3,s=this.h4,e=this.h5,n=this.h6,o=this.h7,a=[t>>>24&255,t>>>16&255,t>>>8&255,255&t,i>>>24&255,i>>>16&255,i>>>8&255,255&i,h>>>24&255,h>>>16&255,h>>>8&255,255&h,r>>>24&255,r>>>16&255,r>>>8&255,255&r,s>>>24&255,s>>>16&255,s>>>8&255,255&s,e>>>24&255,e>>>16&255,e>>>8&255,255&e,n>>>24&255,n>>>16&255,n>>>8&255,255&n];return this.is224||a.push(o>>>24&255,o>>>16&255,o>>>8&255,255&o),a},t.prototype.array=t.prototype.digest,t.prototype.arrayBuffer=function(){this.finalize();var t=new ArrayBuffer(this.is224?28:32),i=new DataView(t);return i.setUint32(0,this.h0),i.setUint32(4,this.h1),i.setUint32(8,this.h2),i.setUint32(12,this.h3),i.setUint32(16,this.h4),i.setUint32(20,this.h5),i.setUint32(24,this.h6),this.is224||i.setUint32(28,this.h7),t},(i.prototype=new t).finalize=function(){if(t.prototype.finalize.call(this),this.inner){this.inner=!1;var i=this.array();t.call(this,this.is224,this.sharedMemory),this.update(this.oKeyPad),this.update(i),t.prototype.finalize.call(this)}};var B=w();B.sha256=B,B.sha224=w(!0),B.sha256.hmac=v(),B.sha224.hmac=v(!0),o?module.exports=B:(s.sha256=B.sha256,s.sha224=B.sha224,a&&define(function(){return B}))}();
return module.exports})({exports:{}})

/*MIT License

Copyright (c) 2023 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.*/
const zip141=((self,module,exports,define)=>{
!function(f){typeof module!='undefined'&&typeof exports=='object'?module.exports=f():typeof define!='undefined'&&define.amd?define(f):(typeof self!='undefined'?self:this).fflate=f()}(function(){var _e={};"use strict";var t=(typeof module!='undefined'&&typeof exports=='object'?function(_f){"use strict";var e,t=";var __w=require('worker_threads');__w.parentPort.on('message',function(m){onmessage({data:m})}),postMessage=function(m,t){__w.parentPort.postMessage(m,t)},close=process.exit;self=global";try{e=require("worker_threads").Worker}catch(e){}exports.default=e?function(r,n,o,a,s){var u=!1,i=new e(r+t,{eval:!0}).on("error",(function(e){return s(e,null)})).on("message",(function(e){return s(null,e)})).on("exit",(function(e){e&&!u&&s(Error("exited with code "+e),null)}));return i.postMessage(o,a),i.terminate=function(){return u=!0,e.prototype.terminate.call(i)},i}:function(e,t,r,n,o){setImmediate((function(){return o(Error("async operations unsupported - update to Node 12+ (or Node 10-11 with the --experimental-worker CLI flag)"),null)}));var a=function(){};return{terminate:a,postMessage:a}};return _f}:function(_f){"use strict";var e={};_f.default=function(r,t,s,a,n){var o=new Worker(e[t]||(e[t]=URL.createObjectURL(new Blob([r+';addEventListener("error",function(e){e=e.error;postMessage({$e$:[e.message,e.code,e.stack]})})'],{type:"text/javascript"}))));return o.onmessage=function(e){var r=e.data,t=r.$e$;if(t){var s=Error(t[0]);s.code=t[1],s.stack=t[2],n(s,null)}else n(null,r)},o.postMessage(s,a),o};return _f})({}),n=Uint8Array,r=Uint16Array,e=Int32Array,i=new n([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),o=new n([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),s=new n([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),a=function(t,n){for(var i=new r(31),o=0;o<31;++o)i[o]=n+=1<<t[o-1];var s=new e(i[30]);for(o=1;o<30;++o)for(var a=i[o];a<i[o+1];++a)s[a]=a-i[o]<<5|o;return{b:i,r:s}},u=a(i,2),h=u.b,f=u.r;h[28]=258,f[258]=28;for(var l=a(o,0),c=l.b,p=l.r,v=new r(32768),d=0;d<32768;++d){var g=(43690&d)>>1|(21845&d)<<1;v[d]=((65280&(g=(61680&(g=(52428&g)>>2|(13107&g)<<2))>>4|(3855&g)<<4))>>8|(255&g)<<8)>>1}var y=function(t,n,e){for(var i=t.length,o=0,s=new r(n);o<i;++o)t[o]&&++s[t[o]-1];var a,u=new r(n);for(o=1;o<n;++o)u[o]=u[o-1]+s[o-1]<<1;if(e){a=new r(1<<n);var h=15-n;for(o=0;o<i;++o)if(t[o])for(var f=o<<4|t[o],l=n-t[o],c=u[t[o]-1]++<<l,p=c|(1<<l)-1;c<=p;++c)a[v[c]>>h]=f}else for(a=new r(i),o=0;o<i;++o)t[o]&&(a[o]=v[u[t[o]-1]++]>>15-t[o]);return a},m=new n(288);for(d=0;d<144;++d)m[d]=8;for(d=144;d<256;++d)m[d]=9;for(d=256;d<280;++d)m[d]=7;for(d=280;d<288;++d)m[d]=8;var b=new n(32);for(d=0;d<32;++d)b[d]=5;var w=y(m,9,0),x=y(m,9,1),z=y(b,5,0),k=y(b,5,1),M=function(t){for(var n=t[0],r=1;r<t.length;++r)t[r]>n&&(n=t[r]);return n},S=function(t,n,r){var e=n/8|0;return(t[e]|t[e+1]<<8)>>(7&n)&r},A=function(t,n){var r=n/8|0;return(t[r]|t[r+1]<<8|t[r+2]<<16)>>(7&n)},T=function(t){return(t+7)/8|0},D=function(t,r,e){return(null==r||r<0)&&(r=0),(null==e||e>t.length)&&(e=t.length),new n(t.subarray(r,e))};_e.FlateErrorCode={UnexpectedEOF:0,InvalidBlockType:1,InvalidLengthLiteral:2,InvalidDistance:3,StreamFinished:4,NoStreamHandler:5,InvalidHeader:6,NoCallback:7,InvalidUTF8:8,ExtraFieldTooLong:9,InvalidDate:10,FilenameTooLong:11,StreamFinishing:12,InvalidZipData:13,UnknownCompressionMethod:14};var C=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],I=function(t,n,r){var e=Error(n||C[t]);if(e.code=t,Error.captureStackTrace&&Error.captureStackTrace(e,I),!r)throw e;return e},U=function(t,r,e,a){var u=t.length,f=a?a.length:0;if(!u||r.f&&!r.l)return e||new n(0);var l=!e,p=l||2!=r.i,v=r.i;l&&(e=new n(3*u));var d=function(t){var r=e.length;if(t>r){var i=new n(Math.max(2*r,t));i.set(e),e=i}},g=r.f||0,m=r.p||0,b=r.b||0,w=r.l,z=r.d,C=r.m,U=r.n,F=8*u;do{if(!w){g=S(t,m,1);var E=S(t,m+1,3);if(m+=3,!E){var Z=t[(J=T(m)+4)-4]|t[J-3]<<8,q=J+Z;if(q>u){v&&I(0);break}p&&d(b+Z),e.set(t.subarray(J,q),b),r.b=b+=Z,r.p=m=8*q,r.f=g;continue}if(1==E)w=x,z=k,C=9,U=5;else if(2==E){var O=S(t,m,31)+257,G=S(t,m+10,15)+4,L=O+S(t,m+5,31)+1;m+=14;for(var H=new n(L),j=new n(19),N=0;N<G;++N)j[s[N]]=S(t,m+3*N,7);m+=3*G;var P=M(j),B=(1<<P)-1,Y=y(j,P,1);for(N=0;N<L;){var J,K=Y[S(t,m,B)];if(m+=15&K,(J=K>>4)<16)H[N++]=J;else{var Q=0,R=0;for(16==J?(R=3+S(t,m,3),m+=2,Q=H[N-1]):17==J?(R=3+S(t,m,7),m+=3):18==J&&(R=11+S(t,m,127),m+=7);R--;)H[N++]=Q}}var V=H.subarray(0,O),W=H.subarray(O);C=M(V),U=M(W),w=y(V,C,1),z=y(W,U,1)}else I(1);if(m>F){v&&I(0);break}}p&&d(b+131072);for(var X=(1<<C)-1,$=(1<<U)-1,_=m;;_=m){var tt=(Q=w[A(t,m)&X])>>4;if((m+=15&Q)>F){v&&I(0);break}if(Q||I(2),tt<256)e[b++]=tt;else{if(256==tt){_=m,w=null;break}var nt=tt-254;tt>264&&(nt=S(t,m,(1<<(it=i[N=tt-257]))-1)+h[N],m+=it);var rt=z[A(t,m)&$],et=rt>>4;if(rt||I(3),m+=15&rt,W=c[et],et>3){var it=o[et];W+=A(t,m)&(1<<it)-1,m+=it}if(m>F){v&&I(0);break}p&&d(b+131072);var ot=b+nt;if(b<W){var st=f-W,at=Math.min(W,ot);for(st+b<0&&I(3);b<at;++b)e[b]=a[st+b]}for(;b<ot;++b)e[b]=e[b-W]}}r.l=w,r.p=_,r.b=b,r.f=g,w&&(g=1,r.m=C,r.d=z,r.n=U)}while(!g);return b!=e.length&&l?D(e,0,b):e.subarray(0,b)},F=function(t,n,r){var e=n/8|0;t[e]|=r<<=7&n,t[e+1]|=r>>8},E=function(t,n,r){var e=n/8|0;t[e]|=r<<=7&n,t[e+1]|=r>>8,t[e+2]|=r>>16},Z=function(t,e){for(var i=[],o=0;o<t.length;++o)t[o]&&i.push({s:o,f:t[o]});var s=i.length,a=i.slice();if(!s)return{t:N,l:0};if(1==s){var u=new n(i[0].s+1);return u[i[0].s]=1,{t:u,l:1}}i.sort((function(t,n){return t.f-n.f})),i.push({s:-1,f:25001});var h=i[0],f=i[1],l=0,c=1,p=2;for(i[0]={s:-1,f:h.f+f.f,l:h,r:f};c!=s-1;)h=i[i[l].f<i[p].f?l++:p++],f=i[l!=c&&i[l].f<i[p].f?l++:p++],i[c++]={s:-1,f:h.f+f.f,l:h,r:f};var v=a[0].s;for(o=1;o<s;++o)a[o].s>v&&(v=a[o].s);var d=new r(v+1),g=q(i[c-1],d,0);if(g>e){o=0;var y=0,m=g-e,b=1<<m;for(a.sort((function(t,n){return d[n.s]-d[t.s]||t.f-n.f}));o<s;++o){var w=a[o].s;if(!(d[w]>e))break;y+=b-(1<<g-d[w]),d[w]=e}for(y>>=m;y>0;){var x=a[o].s;d[x]<e?y-=1<<e-d[x]++-1:++o}for(;o>=0&&y;--o){var z=a[o].s;d[z]==e&&(--d[z],++y)}g=e}return{t:new n(d),l:g}},q=function(t,n,r){return-1==t.s?Math.max(q(t.l,n,r+1),q(t.r,n,r+1)):n[t.s]=r},O=function(t){for(var n=t.length;n&&!t[--n];);for(var e=new r(++n),i=0,o=t[0],s=1,a=function(t){e[i++]=t},u=1;u<=n;++u)if(t[u]==o&&u!=n)++s;else{if(!o&&s>2){for(;s>138;s-=138)a(32754);s>2&&(a(s>10?s-11<<5|28690:s-3<<5|12305),s=0)}else if(s>3){for(a(o),--s;s>6;s-=6)a(8304);s>2&&(a(s-3<<5|8208),s=0)}for(;s--;)a(o);s=1,o=t[u]}return{c:e.subarray(0,i),n:n}},G=function(t,n){for(var r=0,e=0;e<n.length;++e)r+=t[e]*n[e];return r},L=function(t,n,r){var e=r.length,i=T(n+2);t[i]=255&e,t[i+1]=e>>8,t[i+2]=255^t[i],t[i+3]=255^t[i+1];for(var o=0;o<e;++o)t[i+o+4]=r[o];return 8*(i+4+e)},H=function(t,n,e,a,u,h,f,l,c,p,v){F(n,v++,e),++u[256];for(var d=Z(u,15),g=d.t,x=d.l,k=Z(h,15),M=k.t,S=k.l,A=O(g),T=A.c,D=A.n,C=O(M),I=C.c,U=C.n,q=new r(19),H=0;H<T.length;++H)++q[31&T[H]];for(H=0;H<I.length;++H)++q[31&I[H]];for(var j=Z(q,7),N=j.t,P=j.l,B=19;B>4&&!N[s[B-1]];--B);var Y,J,K,Q,R=p+5<<3,V=G(u,m)+G(h,b)+f,W=G(u,g)+G(h,M)+f+14+3*B+G(q,N)+2*q[16]+3*q[17]+7*q[18];if(c>=0&&R<=V&&R<=W)return L(n,v,t.subarray(c,c+p));if(F(n,v,1+(W<V)),v+=2,W<V){Y=y(g,x,0),J=g,K=y(M,S,0),Q=M;var X=y(N,P,0);for(F(n,v,D-257),F(n,v+5,U-1),F(n,v+10,B-4),v+=14,H=0;H<B;++H)F(n,v+3*H,N[s[H]]);v+=3*B;for(var $=[T,I],_=0;_<2;++_){var tt=$[_];for(H=0;H<tt.length;++H)F(n,v,X[rt=31&tt[H]]),v+=N[rt],rt>15&&(F(n,v,tt[H]>>5&127),v+=tt[H]>>12)}}else Y=w,J=m,K=z,Q=b;for(H=0;H<l;++H){var nt=a[H];if(nt>255){var rt;E(n,v,Y[257+(rt=nt>>18&31)]),v+=J[rt+257],rt>7&&(F(n,v,nt>>23&31),v+=i[rt]);var et=31&nt;E(n,v,K[et]),v+=Q[et],et>3&&(E(n,v,nt>>5&8191),v+=o[et])}else E(n,v,Y[nt]),v+=J[nt]}return E(n,v,Y[256]),v+J[256]},j=new e([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),N=new n(0),P=function(t,s,a,u,h,l){var c=l.z||t.length,v=new n(u+c+5*(1+Math.ceil(c/7e3))+h),d=v.subarray(u,v.length-h),g=l.l,y=7&(l.r||0);if(s){y&&(d[0]=l.r>>3);for(var m=j[s-1],b=m>>13,w=8191&m,x=(1<<a)-1,z=l.p||new r(32768),k=l.h||new r(x+1),M=Math.ceil(a/3),S=2*M,A=function(n){return(t[n]^t[n+1]<<M^t[n+2]<<S)&x},C=new e(25e3),I=new r(288),U=new r(32),F=0,E=0,Z=l.i||0,q=0,O=l.w||0,G=0;Z+2<c;++Z){var N=A(Z),P=32767&Z,B=k[N];if(z[P]=B,k[N]=P,O<=Z){var Y=c-Z;if((F>7e3||q>24576)&&(Y>423||!g)){y=H(t,d,0,C,I,U,E,q,G,Z-G,y),q=F=E=0,G=Z;for(var J=0;J<286;++J)I[J]=0;for(J=0;J<30;++J)U[J]=0}var K=2,Q=0,R=w,V=P-B&32767;if(Y>2&&N==A(Z-V))for(var W=Math.min(b,Y)-1,X=Math.min(32767,Z),$=Math.min(258,Y);V<=X&&--R&&P!=B;){if(t[Z+K]==t[Z+K-V]){for(var _=0;_<$&&t[Z+_]==t[Z+_-V];++_);if(_>K){if(K=_,Q=V,_>W)break;var tt=Math.min(V,_-2),nt=0;for(J=0;J<tt;++J){var rt=Z-V+J&32767,et=rt-z[rt]&32767;et>nt&&(nt=et,B=rt)}}}V+=(P=B)-(B=z[P])&32767}if(Q){C[q++]=268435456|f[K]<<18|p[Q];var it=31&f[K],ot=31&p[Q];E+=i[it]+o[ot],++I[257+it],++U[ot],O=Z+K,++F}else C[q++]=t[Z],++I[t[Z]]}}for(Z=Math.max(Z,O);Z<c;++Z)C[q++]=t[Z],++I[t[Z]];y=H(t,d,g,C,I,U,E,q,G,Z-G,y),g||(l.r=7&y|d[y/8|0]<<3,y-=7,l.h=k,l.p=z,l.i=Z,l.w=O)}else{for(Z=l.w||0;Z<c+g;Z+=65535){var st=Z+65535;st>=c&&(d[y/8|0]=g,st=c),y=L(d,y+1,t.subarray(Z,st))}l.i=c}return D(v,0,u+T(y)+h)},B=function(){for(var t=new Int32Array(256),n=0;n<256;++n){for(var r=n,e=9;--e;)r=(1&r&&-306674912)^r>>>1;t[n]=r}return t}(),Y=function(){var t=-1;return{p:function(n){for(var r=t,e=0;e<n.length;++e)r=B[255&r^n[e]]^r>>>8;t=r},d:function(){return~t}}},J=function(){var t=1,n=0;return{p:function(r){for(var e=t,i=n,o=0|r.length,s=0;s!=o;){for(var a=Math.min(s+2655,o);s<a;++s)i+=e+=r[s];e=(65535&e)+15*(e>>16),i=(65535&i)+15*(i>>16)}t=e,n=i},d:function(){return(255&(t%=65521))<<24|(65280&t)<<8|(255&(n%=65521))<<8|n>>8}}},K=function(t,r,e,i,o){if(!o&&(o={l:1},r.dictionary)){var s=r.dictionary.subarray(-32768),a=new n(s.length+t.length);a.set(s),a.set(t,s.length),t=a,o.w=s.length}return P(t,null==r.level?6:r.level,null==r.mem?o.l?Math.ceil(1.5*Math.max(8,Math.min(13,Math.log(t.length)))):20:12+r.mem,e,i,o)},Q=function(t,n){var r={};for(var e in t)r[e]=t[e];for(var e in n)r[e]=n[e];return r},R=function(t,n,r){for(var e=t(),i=""+t,o=i.slice(i.indexOf("[")+1,i.lastIndexOf("]")).replace(/\s+/g,"").split(","),s=0;s<e.length;++s){var a=e[s],u=o[s];if("function"==typeof a){n+=";"+u+"=";var h=""+a;if(a.prototype)if(-1!=h.indexOf("[native code]")){var f=h.indexOf(" ",8)+1;n+=h.slice(f,h.indexOf("(",f))}else for(var l in n+=h,a.prototype)n+=";"+u+".prototype."+l+"="+a.prototype[l];else n+=h}else r[u]=a}return n},V=[],W=function(t){var n=[];for(var r in t)t[r].buffer&&n.push((t[r]=new t[r].constructor(t[r])).buffer);return n},X=function(n,r,e,i){if(!V[e]){for(var o="",s={},a=n.length-1,u=0;u<a;++u)o=R(n[u],o,s);V[e]={c:R(n[a],o,s),e:s}}var h=Q({},V[e].e);return(0,t.default)(V[e].c+";onmessage=function(e){for(var k in e.data)self[k]=e.data[k];onmessage="+r+"}",e,h,W(h),i)},$=function(){return[n,r,e,i,o,s,h,c,x,k,v,C,y,M,S,A,T,D,I,U,Tt,it,ot]},_=function(){return[n,r,e,i,o,s,f,p,w,m,z,b,v,j,N,y,F,E,Z,q,O,G,L,H,T,D,P,K,kt,it]},tt=function(){return[pt,gt,ct,Y,B]},nt=function(){return[vt,dt]},rt=function(){return[yt,ct,J]},et=function(){return[mt]},it=function(t){return postMessage(t,[t.buffer])},ot=function(t){return t&&{out:t.size&&new n(t.size),dictionary:t.dictionary}},st=function(t,n,r,e,i,o){var s=X(r,e,i,(function(t,n){s.terminate(),o(t,n)}));return s.postMessage([t,n],n.consume?[t.buffer]:[]),function(){s.terminate()}},at=function(t){return t.ondata=function(t,n){return postMessage([t,n],[t.buffer])},function(n){n.data.length?(t.push(n.data[0],n.data[1]),postMessage([n.data[0].length])):t.flush()}},ut=function(t,n,r,e,i,o,s){var a,u=X(t,e,i,(function(t,r){t?(u.terminate(),n.ondata.call(n,t)):Array.isArray(r)?1==r.length?(n.queuedSize-=r[0],n.ondrain&&n.ondrain(r[0])):(r[1]&&u.terminate(),n.ondata.call(n,t,r[0],r[1])):s(r)}));u.postMessage(r),n.queuedSize=0,n.push=function(t,r){n.ondata||I(5),a&&n.ondata(I(4,0,1),null,!!r),n.queuedSize+=t.length,u.postMessage([t,a=r],[t.buffer])},n.terminate=function(){u.terminate()},o&&(n.flush=function(){u.postMessage([])})},ht=function(t,n){return t[n]|t[n+1]<<8},ft=function(t,n){return(t[n]|t[n+1]<<8|t[n+2]<<16|t[n+3]<<24)>>>0},lt=function(t,n){return ft(t,n)+4294967296*ft(t,n+4)},ct=function(t,n,r){for(;r;++n)t[n]=r,r>>>=8},pt=function(t,n){var r=n.filename;if(t[0]=31,t[1]=139,t[2]=8,t[8]=n.level<2?4:9==n.level?2:0,t[9]=3,0!=n.mtime&&ct(t,4,Math.floor(new Date(n.mtime||Date.now())/1e3)),r){t[3]=8;for(var e=0;e<=r.length;++e)t[e+10]=r.charCodeAt(e)}},vt=function(t){31==t[0]&&139==t[1]&&8==t[2]||I(6,"invalid gzip data");var n=t[3],r=10;4&n&&(r+=2+(t[10]|t[11]<<8));for(var e=(n>>3&1)+(n>>4&1);e>0;e-=!t[r++]);return r+(2&n)},dt=function(t){var n=t.length;return(t[n-4]|t[n-3]<<8|t[n-2]<<16|t[n-1]<<24)>>>0},gt=function(t){return 10+(t.filename?t.filename.length+1:0)},yt=function(t,n){var r=n.level,e=0==r?0:r<6?1:9==r?3:2;if(t[0]=120,t[1]=e<<6|(n.dictionary&&32),t[1]|=31-(t[0]<<8|t[1])%31,n.dictionary){var i=J();i.p(n.dictionary),ct(t,2,i.d())}},mt=function(t,n){return(8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31)&&I(6,"invalid zlib data"),(t[1]>>5&1)==+!n&&I(6,"invalid zlib data: "+(32&t[1]?"need":"unexpected")+" dictionary"),2+(t[1]>>3&4)};function bt(t,n){return"function"==typeof t&&(n=t,t={}),this.ondata=n,t}var wt=function(){function t(t,r){if("function"==typeof t&&(r=t,t={}),this.ondata=r,this.o=t||{},this.s={l:0,i:32768,w:32768,z:32768},this.b=new n(98304),this.o.dictionary){var e=this.o.dictionary.subarray(-32768);this.b.set(e,32768-e.length),this.s.i=32768-e.length}}return t.prototype.p=function(t,n){this.ondata(K(t,this.o,0,0,this.s),n)},t.prototype.push=function(t,r){this.ondata||I(5),this.s.l&&I(4);var e=t.length+this.s.z;if(e>this.b.length){if(e>2*this.b.length-32768){var i=new n(-32768&e);i.set(this.b.subarray(0,this.s.z)),this.b=i}var o=this.b.length-this.s.z;this.b.set(t.subarray(0,o),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(t.subarray(o),32768),this.s.z=t.length-o+32768,this.s.i=32766,this.s.w=32768}else this.b.set(t,this.s.z),this.s.z+=t.length;this.s.l=1&r,(this.s.z>this.s.w+8191||r)&&(this.p(this.b,r||!1),this.s.w=this.s.i,this.s.i-=2)},t.prototype.flush=function(){this.ondata||I(5),this.s.l&&I(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2},t}();_e.Deflate=wt;var xt=function(){return function(t,n){ut([_,function(){return[at,wt]}],this,bt.call(this,t,n),(function(t){var n=new wt(t.data);onmessage=at(n)}),6,1)}}();function zt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[_],(function(t){return it(kt(t.data[0],t.data[1]))}),0,r)}function kt(t,n){return K(t,n||{},0,0)}_e.AsyncDeflate=xt,_e.deflate=zt,_e.deflateSync=kt;var Mt=function(){function t(t,r){"function"==typeof t&&(r=t,t={}),this.ondata=r;var e=t&&t.dictionary&&t.dictionary.subarray(-32768);this.s={i:0,b:e?e.length:0},this.o=new n(32768),this.p=new n(0),e&&this.o.set(e)}return t.prototype.e=function(t){if(this.ondata||I(5),this.d&&I(4),this.p.length){if(t.length){var r=new n(this.p.length+t.length);r.set(this.p),r.set(t,this.p.length),this.p=r}}else this.p=t},t.prototype.c=function(t){this.s.i=+(this.d=t||!1);var n=this.s.b,r=U(this.p,this.s,this.o);this.ondata(D(r,n,this.s.b),this.d),this.o=D(r,this.s.b-32768),this.s.b=this.o.length,this.p=D(this.p,this.s.p/8|0),this.s.p&=7},t.prototype.push=function(t,n){this.e(t),this.c(n)},t}();_e.Inflate=Mt;var St=function(){return function(t,n){ut([$,function(){return[at,Mt]}],this,bt.call(this,t,n),(function(t){var n=new Mt(t.data);onmessage=at(n)}),7,0)}}();function At(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[$],(function(t){return it(Tt(t.data[0],ot(t.data[1])))}),1,r)}function Tt(t,n){return U(t,{i:2},n&&n.out,n&&n.dictionary)}_e.AsyncInflate=St,_e.inflate=At,_e.inflateSync=Tt;var Dt=function(){function t(t,n){this.c=Y(),this.l=0,this.v=1,wt.call(this,t,n)}return t.prototype.push=function(t,n){this.c.p(t),this.l+=t.length,wt.prototype.push.call(this,t,n)},t.prototype.p=function(t,n){var r=K(t,this.o,this.v&&gt(this.o),n&&8,this.s);this.v&&(pt(r,this.o),this.v=0),n&&(ct(r,r.length-8,this.c.d()),ct(r,r.length-4,this.l)),this.ondata(r,n)},t.prototype.flush=function(){wt.prototype.flush.call(this)},t}();_e.Gzip=Dt,_e.Compress=Dt;var Ct=function(){return function(t,n){ut([_,tt,function(){return[at,wt,Dt]}],this,bt.call(this,t,n),(function(t){var n=new Dt(t.data);onmessage=at(n)}),8,1)}}();function It(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[_,tt,function(){return[Ut]}],(function(t){return it(Ut(t.data[0],t.data[1]))}),2,r)}function Ut(t,n){n||(n={});var r=Y(),e=t.length;r.p(t);var i=K(t,n,gt(n),8),o=i.length;return pt(i,n),ct(i,o-8,r.d()),ct(i,o-4,e),i}_e.AsyncGzip=Ct,_e.AsyncCompress=Ct,_e.gzip=It,_e.compress=It,_e.gzipSync=Ut,_e.compressSync=Ut;var Ft=function(){function t(t,n){this.v=1,this.r=0,Mt.call(this,t,n)}return t.prototype.push=function(t,r){if(Mt.prototype.e.call(this,t),this.r+=t.length,this.v){var e=this.p.subarray(this.v-1),i=e.length>3?vt(e):4;if(i>e.length){if(!r)return}else this.v>1&&this.onmember&&this.onmember(this.r-e.length);this.p=e.subarray(i),this.v=0}Mt.prototype.c.call(this,r),!this.s.f||this.s.l||r||(this.v=T(this.s.p)+9,this.s={i:0},this.o=new n(0),this.push(new n(0),r))},t}();_e.Gunzip=Ft;var Et=function(){return function(t,n){var r=this;ut([$,nt,function(){return[at,Mt,Ft]}],this,bt.call(this,t,n),(function(t){var n=new Ft(t.data);n.onmember=function(t){return postMessage(t)},onmessage=at(n)}),9,0,(function(t){return r.onmember&&r.onmember(t)}))}}();function Zt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[$,nt,function(){return[qt]}],(function(t){return it(qt(t.data[0],t.data[1]))}),3,r)}function qt(t,r){var e=vt(t);return e+8>t.length&&I(6,"invalid gzip data"),U(t.subarray(e,-8),{i:2},r&&r.out||new n(dt(t)),r&&r.dictionary)}_e.AsyncGunzip=Et,_e.gunzip=Zt,_e.gunzipSync=qt;var Ot=function(){function t(t,n){this.c=J(),this.v=1,wt.call(this,t,n)}return t.prototype.push=function(t,n){this.c.p(t),wt.prototype.push.call(this,t,n)},t.prototype.p=function(t,n){var r=K(t,this.o,this.v&&(this.o.dictionary?6:2),n&&4,this.s);this.v&&(yt(r,this.o),this.v=0),n&&ct(r,r.length-4,this.c.d()),this.ondata(r,n)},t.prototype.flush=function(){wt.prototype.flush.call(this)},t}();_e.Zlib=Ot;var Gt=function(){return function(t,n){ut([_,rt,function(){return[at,wt,Ot]}],this,bt.call(this,t,n),(function(t){var n=new Ot(t.data);onmessage=at(n)}),10,1)}}();function Lt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[_,rt,function(){return[Ht]}],(function(t){return it(Ht(t.data[0],t.data[1]))}),4,r)}function Ht(t,n){n||(n={});var r=J();r.p(t);var e=K(t,n,n.dictionary?6:2,4);return yt(e,n),ct(e,e.length-4,r.d()),e}_e.AsyncZlib=Gt,_e.zlib=Lt,_e.zlibSync=Ht;var jt=function(){function t(t,n){Mt.call(this,t,n),this.v=t&&t.dictionary?2:1}return t.prototype.push=function(t,n){if(Mt.prototype.e.call(this,t),this.v){if(this.p.length<6&&!n)return;this.p=this.p.subarray(mt(this.p,this.v-1)),this.v=0}n&&(this.p.length<4&&I(6,"invalid zlib data"),this.p=this.p.subarray(0,-4)),Mt.prototype.c.call(this,n)},t}();_e.Unzlib=jt;var Nt=function(){return function(t,n){ut([$,et,function(){return[at,Mt,jt]}],this,bt.call(this,t,n),(function(t){var n=new jt(t.data);onmessage=at(n)}),11,0)}}();function Pt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),st(t,n,[$,et,function(){return[Bt]}],(function(t){return it(Bt(t.data[0],ot(t.data[1])))}),5,r)}function Bt(t,n){return U(t.subarray(mt(t,n&&n.dictionary),-4),{i:2},n&&n.out,n&&n.dictionary)}_e.AsyncUnzlib=Nt,_e.unzlib=Pt,_e.unzlibSync=Bt;var Yt=function(){function t(t,n){this.o=bt.call(this,t,n)||{},this.G=Ft,this.I=Mt,this.Z=jt}return t.prototype.i=function(){var t=this;this.s.ondata=function(n,r){t.ondata(n,r)}},t.prototype.push=function(t,r){if(this.ondata||I(5),this.s)this.s.push(t,r);else{if(this.p&&this.p.length){var e=new n(this.p.length+t.length);e.set(this.p),e.set(t,this.p.length)}else this.p=t;this.p.length>2&&(this.s=31==this.p[0]&&139==this.p[1]&&8==this.p[2]?new this.G(this.o):8!=(15&this.p[0])||this.p[0]>>4>7||(this.p[0]<<8|this.p[1])%31?new this.I(this.o):new this.Z(this.o),this.i(),this.s.push(this.p,r),this.p=null)}},t}();_e.Decompress=Yt;var Jt=function(){function t(t,n){Yt.call(this,t,n),this.queuedSize=0,this.G=Et,this.I=St,this.Z=Nt}return t.prototype.i=function(){var t=this;this.s.ondata=function(n,r,e){t.ondata(n,r,e)},this.s.ondrain=function(n){t.queuedSize-=n,t.ondrain&&t.ondrain(n)}},t.prototype.push=function(t,n){this.queuedSize+=t.length,Yt.prototype.push.call(this,t,n)},t}();function Kt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),31==t[0]&&139==t[1]&&8==t[2]?Zt(t,n,r):8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31?At(t,n,r):Pt(t,n,r)}function Qt(t,n){return 31==t[0]&&139==t[1]&&8==t[2]?qt(t,n):8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31?Tt(t,n):Bt(t,n)}_e.AsyncDecompress=Jt,_e.decompress=Kt,_e.decompressSync=Qt;var Rt=function(t,r,e,i){for(var o in t){var s=t[o],a=r+o,u=i;Array.isArray(s)&&(u=Q(i,s[1]),s=s[0]),s instanceof n?e[a]=[s,u]:(e[a+="/"]=[new n(0),u],Rt(s,a,e,i))}},Vt="undefined"!=typeof TextEncoder&&new TextEncoder,Wt="undefined"!=typeof TextDecoder&&new TextDecoder,Xt=0;try{Wt.decode(N,{stream:!0}),Xt=1}catch(t){}var $t=function(t){for(var n="",r=0;;){var e=t[r++],i=(e>127)+(e>223)+(e>239);if(r+i>t.length)return{s:n,r:D(t,r-1)};i?3==i?(e=((15&e)<<18|(63&t[r++])<<12|(63&t[r++])<<6|63&t[r++])-65536,n+=String.fromCharCode(55296|e>>10,56320|1023&e)):n+=String.fromCharCode(1&i?(31&e)<<6|63&t[r++]:(15&e)<<12|(63&t[r++])<<6|63&t[r++]):n+=String.fromCharCode(e)}},_t=function(){function t(t){this.ondata=t,Xt?this.t=new TextDecoder:this.p=N}return t.prototype.push=function(t,r){if(this.ondata||I(5),r=!!r,this.t)return this.ondata(this.t.decode(t,{stream:!0}),r),void(r&&(this.t.decode().length&&I(8),this.t=null));this.p||I(4);var e=new n(this.p.length+t.length);e.set(this.p),e.set(t,this.p.length);var i=$t(e),o=i.s,s=i.r;r?(s.length&&I(8),this.p=null):this.p=s,this.ondata(o,r)},t}();_e.DecodeUTF8=_t;var tn=function(){function t(t){this.ondata=t}return t.prototype.push=function(t,n){this.ondata||I(5),this.d&&I(4),this.ondata(nn(t),this.d=n||!1)},t}();function nn(t,r){if(r){for(var e=new n(t.length),i=0;i<t.length;++i)e[i]=t.charCodeAt(i);return e}if(Vt)return Vt.encode(t);var o=t.length,s=new n(t.length+(t.length>>1)),a=0,u=function(t){s[a++]=t};for(i=0;i<o;++i){if(a+5>s.length){var h=new n(a+8+(o-i<<1));h.set(s),s=h}var f=t.charCodeAt(i);f<128||r?u(f):f<2048?(u(192|f>>6),u(128|63&f)):f>55295&&f<57344?(u(240|(f=65536+(1047552&f)|1023&t.charCodeAt(++i))>>18),u(128|f>>12&63),u(128|f>>6&63),u(128|63&f)):(u(224|f>>12),u(128|f>>6&63),u(128|63&f))}return D(s,0,a)}function rn(t,n){if(n){for(var r="",e=0;e<t.length;e+=16384)r+=String.fromCharCode.apply(null,t.subarray(e,e+16384));return r}if(Wt)return Wt.decode(t);var i=$t(t),o=i.s;return(r=i.r).length&&I(8),o}_e.EncodeUTF8=tn,_e.strToU8=nn,_e.strFromU8=rn;var en=function(t){return 1==t?3:t<6?2:9==t?1:0},on=function(t,n){return n+30+ht(t,n+26)+ht(t,n+28)},sn=function(t,n,r){var e=ht(t,n+28),i=rn(t.subarray(n+46,n+46+e),!(2048&ht(t,n+8))),o=n+46+e,s=ft(t,n+20),a=r&&4294967295==s?an(t,o):[s,ft(t,n+24),ft(t,n+42)],u=a[0],h=a[1],f=a[2];return[ht(t,n+10),u,h,i,o+ht(t,n+30)+ht(t,n+32),f]},an=function(t,n){for(;1!=ht(t,n);n+=4+ht(t,n+2));return[lt(t,n+12),lt(t,n+4),lt(t,n+20)]},un=function(t){var n=0;if(t)for(var r in t){var e=t[r].length;e>65535&&I(9),n+=e+4}return n},hn=function(t,n,r,e,i,o,s,a){var u=e.length,h=r.extra,f=a&&a.length,l=un(h);ct(t,n,null!=s?33639248:67324752),n+=4,null!=s&&(t[n++]=20,t[n++]=r.os),t[n]=20,n+=2,t[n++]=r.flag<<1|(o<0&&8),t[n++]=i&&8,t[n++]=255&r.compression,t[n++]=r.compression>>8;var c=new Date(null==r.mtime?Date.now():r.mtime),p=c.getFullYear()-1980;if((p<0||p>119)&&I(10),ct(t,n,p<<25|c.getMonth()+1<<21|c.getDate()<<16|c.getHours()<<11|c.getMinutes()<<5|c.getSeconds()>>1),n+=4,-1!=o&&(ct(t,n,r.crc),ct(t,n+4,o<0?-o-2:o),ct(t,n+8,r.size)),ct(t,n+12,u),ct(t,n+14,l),n+=16,null!=s&&(ct(t,n,f),ct(t,n+6,r.attrs),ct(t,n+10,s),n+=14),t.set(e,n),n+=u,l)for(var v in h){var d=h[v],g=d.length;ct(t,n,+v),ct(t,n+2,g),t.set(d,n+4),n+=4+g}return f&&(t.set(a,n),n+=f),n},fn=function(t,n,r,e,i){ct(t,n,101010256),ct(t,n+8,r),ct(t,n+10,r),ct(t,n+12,e),ct(t,n+16,i)},ln=function(){function t(t){this.filename=t,this.c=Y(),this.size=0,this.compression=0}return t.prototype.process=function(t,n){this.ondata(null,t,n)},t.prototype.push=function(t,n){this.ondata||I(5),this.c.p(t),this.size+=t.length,n&&(this.crc=this.c.d()),this.process(t,n||!1)},t}();_e.ZipPassThrough=ln;var cn=function(){function t(t,n){var r=this;n||(n={}),ln.call(this,t),this.d=new wt(n,(function(t,n){r.ondata(null,t,n)})),this.compression=8,this.flag=en(n.level)}return t.prototype.process=function(t,n){try{this.d.push(t,n)}catch(t){this.ondata(t,null,n)}},t.prototype.push=function(t,n){ln.prototype.push.call(this,t,n)},t}();_e.ZipDeflate=cn;var pn=function(){function t(t,n){var r=this;n||(n={}),ln.call(this,t),this.d=new xt(n,(function(t,n,e){r.ondata(t,n,e)})),this.compression=8,this.flag=en(n.level),this.terminate=this.d.terminate}return t.prototype.process=function(t,n){this.d.push(t,n)},t.prototype.push=function(t,n){ln.prototype.push.call(this,t,n)},t}();_e.AsyncZipDeflate=pn;var vn=function(){function t(t){this.ondata=t,this.u=[],this.d=1}return t.prototype.add=function(t){var r=this;if(this.ondata||I(5),2&this.d)this.ondata(I(4+8*(1&this.d),0,1),null,!1);else{var e=nn(t.filename),i=e.length,o=t.comment,s=o&&nn(o),a=i!=t.filename.length||s&&o.length!=s.length,u=i+un(t.extra)+30;i>65535&&this.ondata(I(11,0,1),null,!1);var h=new n(u);hn(h,0,t,e,a,-1);var f=[h],l=function(){for(var t=0,n=f;t<n.length;t++)r.ondata(null,n[t],!1);f=[]},c=this.d;this.d=0;var p=this.u.length,v=Q(t,{f:e,u:a,o:s,t:function(){t.terminate&&t.terminate()},r:function(){if(l(),c){var t=r.u[p+1];t?t.r():r.d=1}c=1}}),d=0;t.ondata=function(e,i,o){if(e)r.ondata(e,i,o),r.terminate();else if(d+=i.length,f.push(i),o){var s=new n(16);ct(s,0,134695760),ct(s,4,t.crc),ct(s,8,d),ct(s,12,t.size),f.push(s),v.c=d,v.b=u+d+16,v.crc=t.crc,v.size=t.size,c&&v.r(),c=1}else c&&l()},this.u.push(v)}},t.prototype.end=function(){var t=this;2&this.d?this.ondata(I(4+8*(1&this.d),0,1),null,!0):(this.d?this.e():this.u.push({r:function(){1&t.d&&(t.u.splice(-1,1),t.e())},t:function(){}}),this.d=3)},t.prototype.e=function(){for(var t=0,r=0,e=0,i=0,o=this.u;i<o.length;i++)e+=46+(h=o[i]).f.length+un(h.extra)+(h.o?h.o.length:0);for(var s=new n(e+22),a=0,u=this.u;a<u.length;a++){var h;hn(s,t,h=u[a],h.f,h.u,-h.c-2,r,h.o),t+=46+h.f.length+un(h.extra)+(h.o?h.o.length:0),r+=h.b}fn(s,t,this.u.length,e,r),this.ondata(null,s,!0),this.d=2},t.prototype.terminate=function(){for(var t=0,n=this.u;t<n.length;t++)n[t].t();this.d=2},t}();function dn(t,r,e){e||(e=r,r={}),"function"!=typeof e&&I(7);var i={};Rt(t,"",i,r);var o=Object.keys(i),s=o.length,a=0,u=0,h=s,f=Array(s),l=[],c=function(){for(var t=0;t<l.length;++t)l[t]()},p=function(t,n){xn((function(){e(t,n)}))};xn((function(){p=e}));var v=function(){var t=new n(u+22),r=a,e=u-a;u=0;for(var i=0;i<h;++i){var o=f[i];try{var s=o.c.length;hn(t,u,o,o.f,o.u,s);var l=30+o.f.length+un(o.extra),c=u+l;t.set(o.c,c),hn(t,a,o,o.f,o.u,s,u,o.m),a+=16+l+(o.m?o.m.length:0),u=c+s}catch(t){return p(t,null)}}fn(t,a,f.length,e,r),p(null,t)};s||v();for(var d=function(t){var n=o[t],r=i[n],e=r[0],h=r[1],d=Y(),g=e.length;d.p(e);var y=nn(n),m=y.length,b=h.comment,w=b&&nn(b),x=w&&w.length,z=un(h.extra),k=0==h.level?0:8,M=function(r,e){if(r)c(),p(r,null);else{var i=e.length;f[t]=Q(h,{size:g,crc:d.d(),c:e,f:y,m:w,u:m!=n.length||w&&b.length!=x,compression:k}),a+=30+m+z+i,u+=76+2*(m+z)+(x||0)+i,--s||v()}};if(m>65535&&M(I(11,0,1),null),k)if(g<16e4)try{M(null,kt(e,h))}catch(t){M(t,null)}else l.push(zt(e,h,M));else M(null,e)},g=0;g<h;++g)d(g);return c}function gn(t,r){r||(r={});var e={},i=[];Rt(t,"",e,r);var o=0,s=0;for(var a in e){var u=e[a],h=u[0],f=u[1],l=0==f.level?0:8,c=(M=nn(a)).length,p=f.comment,v=p&&nn(p),d=v&&v.length,g=un(f.extra);c>65535&&I(11);var y=l?kt(h,f):h,m=y.length,b=Y();b.p(h),i.push(Q(f,{size:h.length,crc:b.d(),c:y,f:M,m:v,u:c!=a.length||v&&p.length!=d,o:o,compression:l})),o+=30+c+g+m,s+=76+2*(c+g)+(d||0)+m}for(var w=new n(s+22),x=o,z=s-o,k=0;k<i.length;++k){var M;hn(w,(M=i[k]).o,M,M.f,M.u,M.c.length);var S=30+M.f.length+un(M.extra);w.set(M.c,M.o+S),hn(w,o,M,M.f,M.u,M.c.length,M.o,M.m),o+=16+S+(M.m?M.m.length:0)}return fn(w,o,i.length,z,x),w}_e.Zip=vn,_e.zip=dn,_e.zipSync=gn;var yn=function(){function t(){}return t.prototype.push=function(t,n){this.ondata(null,t,n)},t.compression=0,t}();_e.UnzipPassThrough=yn;var mn=function(){function t(){var t=this;this.i=new Mt((function(n,r){t.ondata(null,n,r)}))}return t.prototype.push=function(t,n){try{this.i.push(t,n)}catch(t){this.ondata(t,null,n)}},t.compression=8,t}();_e.UnzipInflate=mn;var bn=function(){function t(t,n){var r=this;n<32e4?this.i=new Mt((function(t,n){r.ondata(null,t,n)})):(this.i=new St((function(t,n,e){r.ondata(t,n,e)})),this.terminate=this.i.terminate)}return t.prototype.push=function(t,n){this.i.terminate&&(t=D(t,0)),this.i.push(t,n)},t.compression=8,t}();_e.AsyncUnzipInflate=bn;var wn=function(){function t(t){this.onfile=t,this.k=[],this.o={0:yn},this.p=N}return t.prototype.push=function(t,r){var e=this;if(this.onfile||I(5),this.p||I(4),this.c>0){var i=Math.min(this.c,t.length),o=t.subarray(0,i);if(this.c-=i,this.d?this.d.push(o,!this.c):this.k[0].push(o),(t=t.subarray(i)).length)return this.push(t,r)}else{var s=0,a=0,u=void 0,h=void 0;this.p.length?t.length?((h=new n(this.p.length+t.length)).set(this.p),h.set(t,this.p.length)):h=this.p:h=t;for(var f=h.length,l=this.c,c=l&&this.d,p=function(){var t,n=ft(h,a);if(67324752==n){s=1,u=a,v.d=null,v.c=0;var r=ht(h,a+6),i=ht(h,a+8),o=2048&r,c=8&r,p=ht(h,a+26),d=ht(h,a+28);if(f>a+30+p+d){var g=[];v.k.unshift(g),s=2;var y,m=ft(h,a+18),b=ft(h,a+22),w=rn(h.subarray(a+30,a+=30+p),!o);4294967295==m?(t=c?[-2]:an(h,a),m=t[0],b=t[1]):c&&(m=-1),a+=d,v.c=m;var x={name:w,compression:i,start:function(){if(x.ondata||I(5),m){var t=e.o[i];t||x.ondata(I(14,"unknown compression type "+i,1),null,!1),(y=m<0?new t(w):new t(w,m,b)).ondata=function(t,n,r){x.ondata(t,n,r)};for(var n=0,r=g;n<r.length;n++)y.push(r[n],!1);e.k[0]==g&&e.c?e.d=y:y.push(N,!0)}else x.ondata(null,N,!0)},terminate:function(){y&&y.terminate&&y.terminate()}};m>=0&&(x.size=m,x.originalSize=b),v.onfile(x)}return"break"}if(l){if(134695760==n)return u=a+=12+(-2==l&&8),s=3,v.c=0,"break";if(33639248==n)return u=a-=4,s=3,v.c=0,"break"}},v=this;a<f-4&&"break"!==p();++a);if(this.p=N,l<0){var d=h.subarray(0,s?u-12-(-2==l&&8)-(134695760==ft(h,u-16)&&4):a);c?c.push(d,!!s):this.k[+(2==s)].push(d)}if(2&s)return this.push(h.subarray(a),r);this.p=h.subarray(a)}r&&(this.c&&I(13),this.p=null)},t.prototype.register=function(t){this.o[t.compression]=t},t}();_e.Unzip=wn;var xn="function"==typeof queueMicrotask?queueMicrotask:"function"==typeof setTimeout?setTimeout:function(t){t()};function zn(t,r,e){e||(e=r,r={}),"function"!=typeof e&&I(7);var i=[],o=function(){for(var t=0;t<i.length;++t)i[t]()},s={},a=function(t,n){xn((function(){e(t,n)}))};xn((function(){a=e}));for(var u=t.length-22;101010256!=ft(t,u);--u)if(!u||t.length-u>65558)return a(I(13,0,1),null),o;var h=ht(t,u+8);if(h){var f=h,l=ft(t,u+16),c=4294967295==l||65535==f;if(c){var p=ft(t,u-12);(c=101075792==ft(t,p))&&(f=h=ft(t,p+32),l=ft(t,p+48))}for(var v=r&&r.filter,d=function(r){var e=sn(t,l,c),u=e[0],f=e[1],p=e[2],d=e[3],g=e[4],y=on(t,e[5]);l=g;var m=function(t,n){t?(o(),a(t,null)):(n&&(s[d]=n),--h||a(null,s))};if(!v||v({name:d,size:f,originalSize:p,compression:u}))if(u)if(8==u){var b=t.subarray(y,y+f);if(p<524288||f>.8*p)try{m(null,Tt(b,{out:new n(p)}))}catch(t){m(t,null)}else i.push(At(b,{size:p},m))}else m(I(14,"unknown compression type "+u,1),null);else m(null,D(t,y,y+f));else m(null,null)},g=0;g<f;++g)d()}else a(null,{});return o}function kn(t,r){for(var e={},i=t.length-22;101010256!=ft(t,i);--i)(!i||t.length-i>65558)&&I(13);var o=ht(t,i+8);if(!o)return{};var s=ft(t,i+16),a=4294967295==s||65535==o;if(a){var u=ft(t,i-12);(a=101075792==ft(t,u))&&(o=ft(t,u+32),s=ft(t,u+48))}for(var h=r&&r.filter,f=0;f<o;++f){var l=sn(t,s,a),c=l[0],p=l[1],v=l[2],d=l[3],g=l[4],y=on(t,l[5]);s=g,h&&!h({name:d,size:p,originalSize:v,compression:c})||(c?8==c?e[d]=Tt(t.subarray(y,y+p),{out:new n(v)}):I(14,"unknown compression type "+c):e[d]=D(t,y,y+p))}return e}_e.unzip=zn,_e.unzipSync=kn;return _e});
return self.fflate})({})

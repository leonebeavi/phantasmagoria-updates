'use strict'
// Phantasmagoria 3.3.0 · Mesmo validador de formato do Registro Rápido. Uso local, sem rede.
const categories={'Literatura':['Livro','Conto','Poesia','Audiolivro'],'Quadrinhos':['Quadrinho','Mangá','Graphic novel','Webtoon'],'Cinema':['Filme','Curta','Documentário'],'Séries':['Série','Anime','Minissérie'],'Jogos':['Jogo','Jogo de tabuleiro'],'Música':['Álbum','EP','Música'],'Vídeos':['Vídeo'],'Podcasts':['Podcast'],'Outros':['Outro']};
const platforms15=['Nintendo','PlayStation','Xbox','Steam','Mobile','Outra'];
const categoryOf=x=>Object.keys(categories).find(k=>categories[k].includes(x))||'Outros';
const unit=f=>f==='Música'?'':f==='Audiolivro'?'Capítulos':({Literatura:'Páginas',Quadrinhos:'Páginas',Séries:'Episódios',Podcasts:'Episódios',Música:'Faixas',Jogos:'%',Cinema:'',Vídeos:''})[categoryOf(f)]??'Partes';
const collect=f=>['Livro','Conto','Poesia','Mangá','Quadrinho','Graphic novel','Jogo','Jogo de tabuleiro'].includes(f)
const game=f=>categoryOf(f)==='Jogos',series=f=>categoryOf(f)==='Séries';
const screen21=f=>['Filme','Curta','Série','Minissérie'].includes(f)
const folded=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const languages666={
 pt:'Português',en:'Inglês',es:'Espanhol',ja:'Japonês',fr:'Francês',de:'Alemão',it:'Italiano',ko:'Coreano',zh:'Chinês',
 ar:'Árabe',bn:'Bengali',bg:'Búlgaro',ca:'Catalão',hr:'Croata',da:'Dinamarquês',sk:'Eslovaco',sl:'Esloveno',fi:'Finlandês',el:'Grego',he:'Hebraico',hi:'Hindi',hu:'Húngaro',id:'Indonésio',ga:'Irlandês',is:'Islandês',la:'Latim',ms:'Malaio',nl:'Neerlandês',no:'Norueguês',fa:'Persa',pl:'Polonês',ro:'Romeno',ru:'Russo',sr:'Sérvio',sv:'Sueco',th:'Tailandês',ta:'Tâmil',cs:'Tcheco',tr:'Turco',uk:'Ucraniano',ur:'Urdu',vi:'Vietnamita',zxx:'Sem diálogos',other:'Outro'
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
function validLaunch(s){
 if(s==null||s==='')return true
 if(typeof s!=='string')return false
 if(!/^[1-9]\d{3}(-(?:0[1-9]|1[0-2])(-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(s))return false
 if(s.length<10)return true
 const [y,m,d]=s.split('-').map(Number)
 const leap=y%4===0&&(y%100!==0||y%400===0)
 return d<=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1]
}
function safeUrl260(raw){
 if(typeof raw!=='string'||raw.length>4096||!/^https:\/\/[^/]/i.test(raw)||/[\s\\\u0000-\u001f\u007f]/.test(raw))return false
 try{
  const u=new URL(raw),host=u.hostname
  if(u.protocol!=='https:'||u.username||u.password||u.port||host.length>253)return false
  if(!host.includes('.')||!host.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)))return false
  // URL normaliza inclusive formas abreviadas e hexadecimais de IPv4.
  return /\.[a-z][a-z0-9-]+$/.test(host)&&!/(^|\.)(localhost|localdomain|local|internal|lan|home|corp|intranet|arpa|onion|test|invalid|example|nip\.io|sslip\.io|lvh\.me|localtest\.me)$/.test(host)
 }catch{return false}
}
const date=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
// Planejamento puro, em dias de calendário. O chamador passa a data local de hoje.
function days262(w,today,seed='',dates=[w.release],floor='',ceiling=''){
 const fail=msg=>{throw Error((w.title?w.title+' · ':'')+msg)}
 if(!Array.isArray(dates))fail('Confira as datas de lançamento dos episódios.')
 if(!dates.length)return []
 const ms=86400000
 const iso=n=>new Date(n*ms).toISOString().slice(0,10)
 function day(d){
  const n=Date.parse(d+'T00:00:00Z')/ms
  if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isInteger(n)||iso(n)!==d)fail('Data inválida. Use AAAA-MM-DD.')
  return n
 }
 // A data parcial define uma janela, sem sugerir que a publicação ocorreu no primeiro dia.
 function period(d){
  if(d==null||d==='')return {lo:-Infinity,hi:Infinity}
  if(typeof d!=='string')fail('Confira o lançamento. Use AAAA, AAAA-MM ou AAAA-MM-DD.')
  if(/^\d{4}$/.test(d))return {lo:day(d+'-01-01'),hi:day(d+'-12-31')}
  if(/^\d{4}-\d{2}$/.test(d)){
   const lo=day(d+'-01'),end=new Date(lo*ms)
   end.setUTCMonth(end.getUTCMonth()+1)
   return {lo,hi:end.getTime()/ms-1}
  }
  const lo=day(d)
  return {lo,hi:lo}
 }
 const year=w.consumedYear,now=day(today),start=day('2015-01-01'),end=day('2025-12-31')
 if(year!=null&&(!Number.isInteger(year)||year<1000||year>9999))fail('Confira o ano de consumo. Use quatro dígitos.')
 const window262=period(year==null?'':String(year)),edition=period(w.release)
 const finished=w.finished?day(w.finished):null
 const last=Math.min(now,ceiling?day(ceiling):Infinity,window262.hi)
 const bound=Math.max(floor?day(floor):-Infinity,w.started?day(w.started):-Infinity,window262.lo,edition.lo)
 const conflict=()=>fail('Não há uma data de consumo possível. Confira o lançamento, o ano de consumo, as datas pessoais e a ordem dos registros.')
 if(bound>last||finished!==null&&(finished<bound||finished>last))conflict()
 const episodes=dates.length>1||!!w.seasons||['Anime','Série','Minissérie'].includes(w.format)
 const active=finished===null&&w.status!=='completed'&&w.status!=='Concluído'
 const snapshot=!episodes&&active&&(year==null||year===Number(today.slice(0,4)))
 // Cada dia de lançamento conhecido é mantido quando compatível com os limites pessoais.
 // Nos espaços livres, reservamos antes as datas necessárias para os episódios seguintes.
 const slots=[]
 let lower=bound
 for(let i=0;i<dates.length;i++){
  const r=period(dates[i]),explicit=i===dates.length-1&&finished!==null
  const old=year==null&&lower<=end&&r.lo<start&&(r.lo!==-Infinity||edition.lo<start)
  let lo=Math.max(lower,r.lo),hi=finished??last
  if(explicit)lo=hi=finished
  else if(snapshot)lo=hi=last
  else{
   if(year==null&&hi>=start)lo=Math.max(lo,start)
   if(old)hi=Math.min(hi,end)
   else if(r.lo===r.hi&&r.lo>=window262.lo)hi=Math.min(hi,lo)
   else if(r.hi>=lo)hi=Math.min(hi,r.hi)
  }
  if(lo>hi||lo<r.lo||lo<lower)conflict()
  slots.push({lo,hi,partial:r.hi!==Infinity&&r.lo!==r.hi&&r.lo===lo,estimated:!explicit})
  lower=lo
 }
 for(let i=slots.length-2;i>=0;i--)slots[i].hi=Math.min(slots[i].hi,slots[i+1].hi)
 // Mesmo pacote e mesma janela dão a mesma prévia, inclusive ao reabrir o aplicativo.
 let h=2166136261
 for(const ch of String(seed||w.title||w.release||''))h=Math.imul(h^ch.charCodeAt(0),16777619)
 function choose(a,b){
  h^=h<<13;h^=h>>>17;h^=h<<5
  return a+(h>>>0)%(b-a+1)
 }
 const result=[]
 for(let i=0;i<slots.length;){
  const a=slots[i]
  let n=a.lo
  if(a.lo!==a.hi){
   // Um episódio por dia, compartilhando o dia quando há menos dias que episódios.
   let j=i+1
   while(j<slots.length&&slots[j].lo!==slots[j].hi)j++
   const cap=j<slots.length?slots[j].lo-1:Infinity
   let limit=cap-(j-i-1)
   for(let k=i;k<j;k++)limit=Math.min(limit,slots[k].hi-(k-i))
   const min=a.lo+Number(a.partial&&a.lo<limit)
   if(limit>=min)n=choose(min,limit)
   for(;i<j;i++){
    const s=slots[i]
    n=Math.max(s.lo,Math.min(s.hi,cap,n))
    result.push({date:iso(n),estimated:true})
    n++
   }
  }else{
   result.push({date:iso(n),estimated:a.estimated})
   i++
  }
 }
 return result
}

// Somente a prévia precisa calcular datas. Depois da confirmação valem os registros ph6.
function packSeason320(sn,index){
 const eps=(sn.episodes||[]).map((ep,j)=>typeof ep==='string'?{number:j+1,title:ep}:{...ep,number:ep.number??j+1})
 const legacy=!!sn.episodes?.length&&!Object.hasOwn(sn,'number')&&!Object.hasOwn(sn,'total')&&!Object.hasOwn(sn,'release')&&!Object.hasOwn(sn,'releaseStatus')&&!sn.episodes.some(e=>typeof e==='object'&&(Object.hasOwn(e,'number')||Object.hasOwn(e,'releaseStatus')))
 return {number:sn.number??index+1,title:sn.title,release:sn.release,releaseStatus:sn.releaseStatus,total:sn.total??(legacy?eps.length:null),eps,legacy,extent:Math.max(sn.total||0,...eps.map(e=>e.number),0)}
}
function packReleased320(d,status,today){
 if(!d)return status!=='announced'
 const prefix=today.slice(0,d.length)
 return d<prefix||d===prefix&&(d.length===10||status==='released')
}
function packAvailable320(w,today){
 const available=[]
 for(const sn of (w.seasons||[]).map(packSeason320).sort((a,b)=>a.number-b.number)){
  const eps=new Map(sn.eps.map(e=>[e.number,e])),first=eps.get(1),sd=sn.release||first?.release,ss=sn.releaseStatus===undefined&&!sn.legacy&&!sn.total?'announced':sn.releaseStatus
  if(sd&&!packReleased320(sd,sn.release?ss:first?.releaseStatus||ss,today))break
  let all=true
  for(let i=1;i<=sn.extent;i++){
   const ep=eps.get(i),ed=ep?.release,es=ep?.releaseStatus
   const permitted=ed||es?packReleased320(ed,es,today):ss==='announced'||sn.release&&ss!=='released'?i===1&&!!sd:true
   if(!permitted){all=false;break}
   available.push({sn:sn.number,ep:i,release:ed||sd||''})
  }
  if(!all||!sn.total)break
 }
 return available
}
function units262(w,p,when=date()){
 if(!p)return null
 if('units' in p)return p.units
 const total=w.seasons?packAvailable320(w,when).length:game(w.format)?100:w.total
 if(!total)return null
 return Math.round(total*p.percent/100)
}
function timeline262(w,today,lower='',upper=''){
 const records=(w.records||[]).map(r=>({...r,n:units262(w,r.progress,r.date)}))
 const last=records.at(-1)
 const status=w.status||(w.finished?'completed':last?.status)||(w.progress||w.started?'in_progress':w.consumedYear?'completed':'pending')
 if(!last&&status==='pending')return []
 const season=!!w.seasons
 const consumptionDate=w.finished||(last?.status==='completed'&&!w.progress?last.date:today)
 const total=season?packAvailable320(w,consumptionDate).length:game(w.format)?100:w.total
 const n=status==='completed'&&!game(w.format)&&total?total:units262(w,w.progress,consumptionDate)
 const day=w.finished||(w.started&&status==='in_progress'&&!w.progress&&!last?w.started:'')
 if(season&&['completed','in_progress'].includes(status)&&!total&&w.seasons.some(s=>s.releaseStatus==='announced'||s.release||s.episodes?.some(e=>typeof e==='object'&&(e.release||e.releaseStatus==='announced'))))throw Error('Não há episódios confirmados como disponíveis para o consumo solicitado.')
 const complete=last?.status===status&&(!day||last.date===day)&&(n==null||n===last.n||last.n==null&&status==='completed')
 if(complete&&last.n==null&&n!=null)last.n=n
 if(w.started&&!records.some(r=>r.date===w.started&&r.status!=='pending')&&
    (status!=='in_progress'||day!==w.started||last)){
  records.push({date:w.started,status:'in_progress',n:null})
  records.sort((a,b)=>a.date.localeCompare(b.date))
 }
 if(!complete){
  const prev=records.at(-1)
  const floor=[lower,prev?.date||'',w.started||''].sort().at(-1)
  const seed=[w.owner,w.isbn||w.title,w.volume||'',w.consumedYear||''].join('/')
  if(day&&day>today)throw Error('Não é possível registrar consumo futuro.')
  if(season&&n>0&&!last){
   const slots=packAvailable320(w,w.finished||today)
   if(n>slots.length)throw Error('Há episódios futuros ou não confirmados entre os assistidos. Informe só o progresso já consumido.')
   const dates=slots.slice(0,n).map(ep=>ep.release)
   const plan=days262({...w,status},today,seed,dates,floor,upper)
   for(const [i,when] of plan.entries())records.push({...when,n:i+1,status:i+1===n?status:'in_progress'})
  }else{
   const when=day?{date:day}:days262({...w,status},today,seed,[w.release],floor,upper)[0]
   if(prev?.time&&when.date===prev.date)throw Error('Informe o último registro com horário para manter a ordem no mesmo dia.')
   records.push({...when,n,status})
  }
 }
 if(records.some(r=>r.date>today))throw Error('Não é possível registrar consumo futuro.')
 if(season)for(const r of records)if(r.n>packAvailable320(w,r.date).length)throw Error('Há episódios ainda não lançados na data de consumo.')
 if(w.consumedYear&&+records.at(-1).date.slice(0,4)!==w.consumedYear)throw Error('O ano de consumo não coincide com o último registro.')
 return records
}
function planDates262(works,today=date(),plans=new Map()){
 const groups=new Map()
 for(const w of works){
  const key=w.collection&&unit(w.format)==='Páginas'?w.collection:w
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(w)
 }
 for(const rows of groups.values()){
  const previous=new Map()
  rows.sort((a,b)=>(a.volume||0)-(b.volume||0))
  for(const [i,w] of rows.entries()){
   try{
    const y=w.consumedYear
    const anchor=y&&rows.slice(i+1).map(v=>v.finished||v.records?.at(-1)?.date).find(d=>d&&+d.slice(0,4)===y)
    const log=timeline262(w,today,y&&previous.get(y)||'',anchor||'')
    plans.set(w,log)
    if(log.length){
     const d=log.at(-1).date
     previous.set(+d.slice(0,4),d)
    }
   }catch(e){throw Error(w.title+' · '+e.message)}
  }
 }
 return plans
}

function validarConsumo261(w,fail){
 const states=['pending','in_progress','completed','paused','abandoned']
 const check=(o,allowed)=>{
  if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!allowed.includes(k)))fail('Confira os campos do consumo.')
 }
 const day=d=>{if(typeof d!=='string'||d.length!==10||!validLaunch(d))fail('Data pessoal inválida. Use AAAA-MM-DD.')}
 const total=series(w.format)?packAvailable320(w,w.finished||date()).length:game(w.format)?100:w.total
 function reading(o,record=false){
  if((record||'status' in o)&&!states.includes(o.status))fail('Situação de consumo inválida.')
  if(!('progress' in o))return
  const a=o.progress
  check(a,['units','percent','approximate'])
  if(('units' in a)===('percent' in a)||'approximate' in a&&typeof a.approximate!=='boolean')fail('Use somente units ou percent.')
  // Compatibilidade de leitura com a 2.6.1. A marca antiga não chega à ficha.
  delete a.approximate
  if('percent' in a&&(!unit(w.format)||!total))fail('Esta mídia não tem total para converter porcentagem. Informe a situação ou unidades.')
  const units='units' in a,n=units?a.units:a.percent,available=series(w.format)&&record?packAvailable320(w,o.date).length:total,max=units?available:100
  if(!Number.isFinite(n)||n<0||n>max||units&&(!unit(w.format)||!Number.isSafeInteger(n)||!available&&n>0))fail('Progresso incompatível com a obra.')
  if(o.status==='pending'&&n>0||!game(w.format)&&(o.status==='completed'||o.finished)&&max&&n!==max)fail('Confira a situação e o progresso.')
 }
 for(const k of ['started','finished'])if(k in w)day(w[k])
 if('consumedYear' in w&&(!Number.isInteger(w.consumedYear)||w.consumedYear<1000||w.consumedYear>9999||w.status==='pending'||w.finished&&+w.finished.slice(0,4)!==w.consumedYear))fail('Confira o ano de consumo e a situação.')
 if(w.consumedYear&&!w.status&&!w.records&&!w.progress)w.status='completed'
 for(const k of ['favorite','focus'])if(k in w&&typeof w[k]!=='boolean')fail('Use true ou false em '+k+'.')
 if('rating' in w&&(!Number.isFinite(w.rating)||w.rating<=0||w.rating>5))fail('A avaliação deve ser maior que zero e até 5.')
 if(w.finished&&w.started>w.finished||w.finished&&w.status&&w.status!=='completed'||w.started&&w.status==='pending')fail('Confira as datas e a situação de consumo.')
 reading(w)
 if('records' in w){
  if(!Array.isArray(w.records)||!w.records.length||w.records.length>500)fail('Informe de 1 a 500 registros por obra.')
  let previous=''
  for(const r of w.records){
   check(r,['date','time','text','status','progress'])
   day(r.date)
   if('time' in r&&(typeof r.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)))fail('Hora inválida. Use HH:MM ou omita.')
   const key=r.date+' '+(r.time||'')
   if(previous>key||w.finished&&r.date>w.finished||w.started&&r.date<w.started&&r.status!=='pending')fail('Confira a ordem dos registros e as datas da obra.')
   previous=key
   if('text' in r&&(typeof r.text!=='string'||!r.text.trim()||r.text.length>4000||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|<<|<[%!/?a-z]|!?\[\[|\]\s*\(|\x60|(?:javascript|data|file|obsidian|https?):/i.test(r.text)))fail('Use texto simples no registro.')
   reading(r,true)
  }
  if(!w.status&&!w.finished&&w.progress)reading({...w,status:w.records.at(-1).status})
  if(w.status==='pending'&&w.records.at(-1).status!=='pending')fail('Confira a situação do último registro.')
 }
}

// Validação sem I/O. A ferramenta no GitHub usa a mesma função.
const schema260='phantasmagoria/1'
const manualNames30=['Ação','Aventura','Ciência','Comédia','Cotidiano','Distopia','Drama','Erótico','Existencial','Fantasia','Gótico','Grotesco','Histórico','Mistério','Mitologia','Romance','Sci-Fi','Suspense','Terror'];
const fixKeys260=['themes','themeMode','collectionMode','durationMinutes','durationEstimated','summary','creator','publisher','portrait','cover','release','language','isbn','isbnUnavailable','issn','total','born','died','country','seasons','platform']
const personalStates280=['pending','in_progress','completed','paused','abandoned']
const personalKeys280=['stock','status','progress','started','finished','rating','favorite','collectionFavorite','owner','history']
function validatePersonal280(p){
 const fail=m=>{throw Error('Correção pessoal · '+m)}
 const keys=(o,allowed)=>{if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!allowed.includes(k)))fail('Campo não permitido. Confira IMPORTAR.md.')}
 const own=(o,k)=>Object.hasOwn(o,k)
 const owner=x=>['me','partner'].includes(x)
 const text=(x,max=350)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=max&&!/[\u0000-\u001f\u007f]/.test(x)
 const day=x=>typeof x==='string'&&x.length===10&&validLaunch(x)&&x<=date()
 const num=x=>Number.isSafeInteger(x)&&x>0&&x<=10000
 const status=x=>personalStates280.includes(x)
 function progress(x){
  keys(x,['units','percent'])
  const u=own(x,'units'),n=u?x.units:x.percent
  if(u===own(x,'percent')||!Number.isFinite(n)||n<0||(u?!Number.isSafeInteger(n)||n>1000000:n>100))fail('Use units (inteiro) ou percent (0–100).')
 }
 keys(p,['schema','personal'])
 if(!Array.isArray(p.personal)||!p.personal.length||p.personal.length>500)fail('Informe de 1 a 500 operações.')
 for(const op of p.personal){
  keys(op,['target','select','set','overwriteRatings'])
  const t=op.target,s=op.set
  keys(t,['kind','id','title','format','owner','publisher','language','release','isbn','volume'])
  if(!['work','collection'].includes(t.kind)||!text(t.title)||!owner(t.owner)||!(Object.values(categories).flat().includes(t.format)||t.kind==='collection'&&t.format==='mixed'))fail('Identifique título, mídia e proprietário.')
  if(own(t,'id')&&(typeof t.id!=='string'||!/^[0-9a-f]{64}$/.test(t.id)))fail('ID inválido. Use Copiar Pedido.')
  if(own(t,'publisher')&&!text(t.publisher)||own(t,'language')&&!Object.hasOwn(languages666,t.language)||own(t,'release')&&(!t.release||!validLaunch(t.release))||own(t,'isbn')&&(t.kind!=='work'||!isbnBR(t.isbn))||own(t,'volume')&&(t.kind!=='work'||!num(t.volume)))fail('Confira os dados de identificação da edição.')
  if(own(op,'select')){
   if(t.kind!=='collection')fail('Seleção somente em coleções.')
   const q=op.select
   keys(q,['range','ids','statuses'])
   if(own(q,'range')&&(!Array.isArray(q.range)||q.range.length!==2||!q.range.every(num)||q.range[0]>q.range[1]))fail('Intervalo inválido.')
   if(own(q,'ids')&&(!Array.isArray(q.ids)||!q.ids.length||q.ids.length>500||new Set(q.ids).size!==q.ids.length||q.ids.some(id=>typeof id!=='string'||!/^[0-9a-f]{64}$/.test(id))))fail('Seleção de IDs inválida.')
   if(own(q,'statuses')&&(!Array.isArray(q.statuses)||!q.statuses.length||new Set(q.statuses).size!==q.statuses.length||q.statuses.some(x=>!status(x))))fail('Filtro de situação inválido.')
  }
  keys(s,personalKeys280)
  if(!Object.keys(s).length)fail('Escolha pelo menos um campo pessoal.')
  if(own(s,'stock')&&!['owned','wishlist'].includes(s.stock)||own(s,'status')&&!status(s.status)||own(s,'owner')&&!owner(s.owner)||own(s,'favorite')&&typeof s.favorite!=='boolean')fail('Confira acervo, situação, proprietário ou favorito.')
  if(own(s,'collectionFavorite')&&(t.kind!=='collection'||Object.keys(op.select||{}).length||typeof s.collectionFavorite!=='boolean'))fail('collectionFavorite exige uma coleção inteira e true ou false.')
  if(own(s,'owner')&&(!t.id||t.kind==='collection'&&Object.keys(op.select||{}).length))fail('Mudança de proprietário exige ID e coleção inteira, ou obra avulsa.')
  for(const k of ['started','finished'])if(own(s,k)&&s[k]!==null&&!day(s[k]))fail('Data pessoal inválida ou futura.')
  if(s.started&&s.finished&&s.started>s.finished)fail('Início posterior à conclusão.')
  if(own(s,'rating')&&s.rating!==null&&(!Number.isFinite(s.rating)||s.rating<=0||s.rating>5))fail('Avaliação entre 0 (exclusivo) e 5, ou null para remover.')
  if(own(op,'overwriteRatings')&&(typeof op.overwriteRatings!=='boolean'||!own(s,'rating')))fail('overwriteRatings exige rating.')
  if(s.rating===null&&op.overwriteRatings!==true)fail('Remoção de avaliações exige overwriteRatings:true.')
  if(own(s,'progress'))progress(s.progress)
  if(own(s,'history')){
   const h=s.history
   keys(h,['mode','records'])
   if(h.mode==='clear'){if(own(h,'records'))fail('clear não recebe records.')}
   else if(h.mode==='replace'){
    if(!Array.isArray(h.records)||!h.records.length||h.records.length>500)fail('Informe de 1 a 500 registros, ou use clear.')
    let previous='';const seen=new Set()
    for(const r of h.records){
     keys(r,['date','time','status','progress','text'])
     if(!day(r.date)||!status(r.status)||own(r,'time')&&(typeof r.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))||own(r,'text')&&(typeof r.text!=='string'||r.text.length>4000||/[\u0000-\u001f\u007f]|<<|<[%!/?a-z]|!?\[\[|\]\s*\(|\x60|(?:javascript|data|file|obsidian|https?):/i.test(r.text)))fail('Registro inválido. Use data, situação, hora opcional e texto simples.')
     if(own(r,'progress'))progress(r.progress)
     const key=r.date+' '+(r.time||''),signature=JSON.stringify([key,r.status,r.progress?.units??null,r.progress?.percent??null,r.text||''])
     if(key<previous||seen.has(signature))fail('Registros fora de ordem ou repetidos.')
     previous=key;seen.add(signature)
    }
   }else fail('Use history.mode clear ou replace.')
  }
 }
 return p
}

function releaseWindow261(v,today){
 const d=v.release
 if(!d||!validLaunch(d))return null
 // Uma precisão mensal ou anual não equivale ao primeiro dia do intervalo.
 if(d.length<10&&d===today.slice(0,d.length))return 'period'
 return d>today?'future':'out'
}
function validSequence2100(before,sequence){
 const valid=a=>Array.isArray(a)&&a.length>=1&&a.length<=10000&&a.every(x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x))&&new Set(a).size===a.length
 return valid(before)&&valid(sequence)&&before.length===sequence.length&&sequence.every(x=>before.includes(x))
}
function validateOrders2100(p){
 if(Object.keys(p).some(k=>!['schema','orders'].includes(k))||!Array.isArray(p.orders)||!p.orders.length||p.orders.length>100)throw Error('Informe apenas schema e orders (1–100 coleções).')
 const groups=new Set()
 for(const o of p.orders){
  if(!o||typeof o!=='object'||Object.keys(o).some(k=>!['collection','before','sequence'].includes(k))||typeof o.collection!=='string'||!/^[0-9a-f]{64}$/.test(o.collection)||groups.has(o.collection)||!validSequence2100(o.before,o.sequence))throw Error('Ordem inválida: use os IDs completos, sem repetição, inclusão ou exclusão.')
  groups.add(o.collection)
 }
 return p
}
function validateDeletes2108(p,plans){
 const fail=()=>{throw Error('Exclusão inválida: use os identificadores e todos os campos do pedido copiado.')}
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
 const text=(s,empty=false)=>typeof s==='string'&&s.length<=500&&(empty||!!s.trim())&&!/[\u0000-\u001f\u007f]/.test(s)
 const target=(t,kind)=>{
  if(!obj(t)||Object.keys(t).length!==7||!['kind','id','title','owner','format','publisher','language'].every(k=>Object.hasOwn(t,k))||!['work','collection'].includes(t.kind)||kind&&kind!==t.kind||typeof t.id!=='string'||!/^[a-f0-9]{64}$/.test(t.id)||!text(t.title)||!['me','partner'].includes(t.owner)||!text(t.format,true)||!text(t.publisher,true)||!text(t.language,true))fail()
 }
 if(!obj(p)||Object.keys(p).some(k=>!['schema','deletions','cleanupOrphans','authors','collections','works'].includes(k))||!Array.isArray(p.deletions)||!p.deletions.length||p.deletions.length>500||'cleanupOrphans' in p&&typeof p.cleanupOrphans!=='boolean')fail()
 const selected=new Set()
 for(const op of p.deletions){
  if(!obj(op)||Object.keys(op).some(k=>!['target','cascade','members'].includes(k)))fail()
  target(op.target)
  if(selected.has(op.target.id))fail()
  selected.add(op.target.id)
  if(op.target.kind==='collection'){
   if(typeof op.cascade!=='boolean'||!Array.isArray(op.members)||op.members.length>10000)fail()
   const seen=new Set()
   for(const t of op.members){target(t,'work');if(seen.has(t.id)||t.owner!==op.target.owner)fail();seen.add(t.id)}
  }else if('cascade' in op||'members' in op)fail()
 }
 const register=['authors','collections','works'].some(k=>Object.hasOwn(p,k)&&(!Array.isArray(p[k])||p[k].length))
 if(!register)return {...p,authors:[],collections:[],works:[]}
 const {deletions,cleanupOrphans,...rest}=p
 const valid=validPack260(JSON.stringify(rest),plans)
 if(!valid.works.length||valid.works.some(w=>w.placement))throw Error('Substituição exige cadastro novo, sem inserção ou transferência de fichas existentes.')
 for(const c of valid.collections){
  const members=valid.works.filter(w=>w.collection===c.id),positions=new Set(members.map(w=>w.volume))
  if(!members.length||members.some((_,i)=>!positions.has(i+1))||c.publication==='ended'&&c.count!==members.length||c.publication==='ongoing'&&Math.max(c.count||0,c.announced||0)>members.length)throw Error(c.title+' · Informe todos os componentes conhecidos da nova edição, em sequência completa.')
 }
 return {...valid,deletions,...('cleanupOrphans' in p?{cleanupOrphans}:{})}
}

function validPack260(raw,plans){
 const fail=m=>{throw Error((here?here+' · ':'')+m)}
 let here=''
 if(typeof raw!=='string'||raw.length>5242880||new TextEncoder().encode(raw).length>5242880)fail('Use um arquivo JSON de até 5 MB.')
 let p
 try{p=JSON.parse(raw.trim())}catch{fail('JSON inválido. Cole o pacote inteiro ou abra o arquivo original.')}
 function keys(o,allowed){
  if(!o||typeof o!=='object'||Array.isArray(o))fail('Objeto esperado.')
  for(const k of Object.keys(o))if(!allowed.includes(k))fail('Campo não permitido · '+k.slice(0,64))
 }
 function list(a,n,min=1){
  if(!Array.isArray(a)||a.length<min||a.length>n)fail('A lista deve ter de '+min+' a '+n+' itens.')
  return a
 }
 function txt(s,k,n=250){
  if(typeof s!=='string'||!s.trim()||s.trim()!==s||s.length>n||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|<<|<[%!/?a-z]|!?\[\[|\]\s*\(|\x60|(?:javascript|data|file|obsidian|https?):/i.test(s)||/^(?:a confirmar|n\/a|pendente|desconhecid[ao]|a definir|tbd|tba|\.{3}|[-—?]+)$/i.test(s))fail('Confira '+k+' em texto simples.')
 }
 const link=(s,k)=>{if(!safeUrl260(s))fail('Informe URL HTTPS pública para '+k+'.')}
 const num=(n,k,max=1000000)=>{if(!Number.isSafeInteger(n)||n<1||n>max)fail('Número inválido para '+k+'.')}
 const id=s=>{if(typeof s!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(s))fail('Identificador inválido.')}
 const day=(s,k)=>{if(!s||!validLaunch(s))fail('Confira '+k+' · AAAA, AAAA-MM ou AAAA-MM-DD.')}
 const claim=(set,k,label)=>{if(set.has(k))fail(label+' repetido.');set.add(k)}
 function seasons(a){
  let count=0
  const seen=new Set()
  for(const [i,sn] of list(a,200,0).entries()){
   keys(sn,['number','title','total','release','releaseStatus','episodes'])
   if('number' in sn)num(sn.number,'temporada',10000)
   const n=sn.number??i+1
   claim(seen,n,'Temporada')
   if('title' in sn)txt(sn.title,'nome de temporada')
   if('total' in sn)num(sn.total,'total de episódios',5000)
   if('release' in sn&&sn.release!==null)day(sn.release,'estreia da temporada')
   if('releaseStatus' in sn&&!['announced','released',null].includes(sn.releaseStatus))fail('Confira a disponibilidade da temporada.')
   if(sn.releaseStatus==='released'&&sn.release&&sn.release>date().slice(0,sn.release.length))fail('Temporada futura não pode ser marcada como lançada.')
   const slots=new Set()
   for(const [j,ep] of list(sn.episodes??[],5000,0).entries()){
    if(++count>10000)fail('Mais de 10 mil episódios por obra.')
    let number=j+1
    if(typeof ep==='string')txt(ep,'episódio',500)
    else{
     keys(ep,['number','title','release','releaseStatus'])
     if('number' in ep){num(ep.number,'episódio',5000);number=ep.number}
     if('title' in ep)txt(ep.title,'episódio',500)
     if('release' in ep&&ep.release!==null)day(ep.release,'exibição')
     if('releaseStatus' in ep&&!['announced','released',null].includes(ep.releaseStatus))fail('Confira a disponibilidade do episódio.')
     if(ep.releaseStatus==='released'&&ep.release&&ep.release>date().slice(0,ep.release.length))fail('Episódio futuro não pode ser marcado como lançado.')
    }
    claim(slots,number,'Episódio')
    if(sn.total&&number>sn.total)fail('Episódio além do total confirmado.')
   }
  }
 }
 function field(k,x){
  if(k==='themes'){if(!Array.isArray(x)||x.length<1||x.length>4||new Set(x).size!==x.length||x.some(t=>!manualNames30.includes(t)))fail('Informe de 1 a 4 temas válidos, sem Curto/Longo.')}
  else if(k==='durationMinutes')num(x,k,1000000)
  else if(k==='durationEstimated'){if(typeof x!=='boolean')fail('Use true ou false.')}
  else if(['cover','portrait','source'].includes(k))link(x,k)
  else if(['born','died','release'].includes(k))day(x,k)
  else if(k==='total'||k==='count'||k==='volume')num(x,k,k==='total'?1000000:10000)
  else if(k==='seasons')seasons(x)
  else if(k==='language'){if(typeof x!=='string'||!Object.hasOwn(languages666,x))fail('Use o código do idioma.')}
  else if(k==='platform'){if(![...platforms15,'PC'].includes(x))fail('Confira a plataforma.')}
  else if(k==='isbn'){if(typeof x!=='string'||!isbnBR(x))fail('ISBN inválido.')}
  else if(k==='issn'){if(!issn330(x))fail('ISSN inválido.')}
  else if(k==='isbnUnavailable'){if(typeof x!=='boolean')fail('Use true ou false em isbnUnavailable.')}
  else if(k==='themeMode'){if(!['shared','individual'].includes(x))fail('Use shared ou individual em themeMode.')}
  else if(k==='collectionMode'){if(!['serial','independent'].includes(x))fail('Use serial ou independent em collectionMode.')}
  else if(k==='summary'){txt(x,k,4000);if(x.length<15)fail('Resumo incompleto.')}
  else txt(x,k,350)
 }
 function fields(o,arr){for(const k of arr)if(k in o)field(k,o[k])}
 const artKeys=['coverQuality','coverCorners','coverRatio']
 function checkArt(o,cover,allowAbsent=false){
  if('coverQuality' in o&&!['front','limited'].includes(o.coverQuality))fail('Use front ou limited em coverQuality.')
  if(!cover&&artKeys.some(k=>k in o)&&!(allowAbsent&&o.coverQuality==='limited'&&!('coverCorners' in o)&&!('coverRatio' in o)))fail('Tratamento ou qualidade sem capa.')
  if('coverRatio' in o&&(!('coverCorners' in o)||!Number.isFinite(o.coverRatio)||o.coverRatio<.2||o.coverRatio>5))fail('Confira a proporção da capa.')
  if('coverCorners' in o){
   const pts=list(o.coverCorners,4,4)
   for(const pair of pts)if(list(pair,2,2).some(x=>!Number.isFinite(x)||x<0||x>100))fail('Use coordenadas percentuais de 0 a 100.')
   for(let i=0;i<4;i++){
    const [x,y]=pts[i],[x1,y1]=pts[(i+1)%4],[x2,y2]=pts[(i+2)%4]
    if((x1-x)*(y2-y)-(y1-y)*(x2-x)<5)fail('Selecione os quatro cantos em sentido horário, começando no superior esquerdo.')
   }
  }
 }
 keys(p,['schema','authors','works','collections','fixes','personal','orders','deletions','cleanupOrphans'])
 if(p.schema!==schema260)fail('Formato incompatível. Use '+schema260+'.')
 if('deletions' in p)return validateDeletes2108(p,plans)
 if('cleanupOrphans' in p)fail('Limpeza requer uma operação de exclusão.')
 if('orders' in p)return validateOrders2100(p)
 if('personal' in p)return validatePersonal280(p)
 if('fixes' in p){
  keys(p,['schema','fixes'])
  const seen=new Set()
  for(const [i,f] of list(p.fixes,500).entries()){
   here='Correção '+(i+1)
   keys(f,['id','source','set','replace',...artKeys])
   if('replace' in f&&f.replace!==true)fail('Use replace apenas em pedidos de substituição.')
   if(typeof f.id!=='string'||!/^[0-9a-f]{64}$/.test(f.id))fail('Use o id do pedido.')
   claim(seen,f.id,'Identificador')
   link(f.source,'fonte');keys(f.set,fixKeys260)
   if(!Object.keys(f.set).length)fail('Informe os campos pedidos.')
   fields(f.set,fixKeys260)
   if(f.set.isbnUnavailable===true&&'isbn' in f.set)fail('ISBN e Sem ISBN são incompatíveis.')
   checkArt(f,f.set.cover)
   if(f.replace&&Object.keys(f.set).some(k=>!['cover','summary','creator','publisher','release','language','isbn','total','platform','seasons','issn','isbnUnavailable','themes','themeMode','collectionMode'].includes(k)))fail('Campo fora da substituição direcionada.')
  }
  return p
 }
 const names=new Set(),ids=new Set(),authors=new Set(),used=new Set(),slots=new Set(),books=new Set(),groups=new Map(),refs=new Set()
 for(const [i,a] of list(p.authors,300,0).entries()){
  here='Autoria '+(i+1)
  keys(a,['id','title','summary','country','organization','portrait','portraitUnavailable','born','died','source'])
  id(a.id);claim(ids,a.id,'Identificador');authors.add(a.id)
  txt(a.title,'nome da autoria');here=a.title
  if(a.title.includes(';'))fail('Separe as autorias em fichas distintas.')
  claim(names,folded(a.title).replace(/\s+/g,' '),'Nome')
  txt(a.country,'país');field('summary',a.summary);link(a.source,'fonte')
  if('organization' in a&&typeof a.organization!=='boolean')fail('Use true ou false para organization.')
  if('portraitUnavailable' in a&&(a.portraitUnavailable!==true||'portrait' in a))fail('Confira a disponibilidade do retrato.')
  if(!a.portraitUnavailable)link(a.portrait,'retrato ou logotipo')
  fields(a,['born','died'])
  if(a.born&&a.died&&a.died.slice(0,4)<a.born.slice(0,4))fail('Confira as datas biográficas.')
 }
 const base=['title','format','owner','authors','summary','source','publisher','release','language','cover','themes',...artKeys]
 function main(o,partial=false){
  txt(o.title,'título');here=o.title
  checkArt(o,o.cover,true)
  if(!['me','partner'].includes(o.owner))fail('Informe o acervo em owner.')
  if(!Object.values(categories).flat().includes(o.format))fail('Formato de mídia inválido.')
  if(!partial||'summary' in o)field('summary',o.summary);link(o.source,'fonte')
  const refs=new Set()
  for(const k of list(o.authors??[],40,partial?0:1)){
   if(!authors.has(k))fail('Autoria sem referência no pacote.')
   claim(refs,k,'Crédito');used.add(k)
  }
 }
 if(!Object.hasOwn(p,'collections'))p.collections=[]
 for(const [i,c] of list(p.collections,100,0).entries()){
  here='Coleção '+(i+1)
  keys(c,[...base,'id','publication','count','announced','expected','themeMode','collectionMode'])
  id(c.id);claim(ids,c.id,'Identificador');main(c)
  if('publication' in c&&!['ongoing','ended'].includes(c.publication))fail('Confira a situação editorial.')
  if(!c.publication&&['count','announced','expected'].some(k=>k in c))fail('Indique a situação editorial.')
  if(c.publication==='ended'||'count' in c)if(c.publication!=='ongoing'||c.count!==0)field('count',c.count)
  for(const k of ['announced','expected'])if(k in c)num(c[k],k,10000)
  if(c.count>c.announced||c.count>c.expected||c.announced>c.expected||c.publication==='ended'&&[c.expected,c.announced].some(v=>v&&v!==c.count))fail('Confira publicados, anunciados e total previsto.')
  fields(c,['publisher','release','language','cover','themes','themeMode','collectionMode'])
  groups.set(c.id,c)
 }
 used.clear()
 for(const [i,w] of list(p.works,100).entries()){
  here='Obra '+(i+1)
  keys(w,[...base,'stock','original','isbn','issn','isbnUnavailable','volume','collection','total','seasons','anime','platform','status','progress','started','finished','consumedYear','rating','favorite','focus','records','releaseStatus','placement','durationMinutes','durationEstimated'])
  const partial='releaseStatus' in w
  if(partial&&!['announced','released'].includes(w.releaseStatus))fail('Use announced ou released em releaseStatus.')
  if(w.releaseStatus==='released'&&w.release&&releaseWindow261(w,date())==='future')fail('Lançamento futuro não pode ser marcado como lançado.')
  if(w.releaseStatus==='announced'&&(!w.release||releaseWindow261(w,date())!=='out')&&([w.started,w.finished,w.consumedYear,w.records,w.progress,w.rating,w.focus].some(Boolean)||w.status&&w.status!=='pending'))fail('Obra ainda anunciada não pode receber consumo.')
  main(w,partial)
  if(!partial||'publisher' in w)field('publisher',w.publisher);if(!partial||'release' in w)day(w.release,'lançamento');if('cover' in w||!partial&&w.coverQuality!=='limited')link(w.cover,'capa')
  if(game(w.format)){
   if('language' in w)fail('Omita idioma em jogos.')
   if(w.format==='Jogo'&&(!partial||'platform' in w))field('platform',w.platform)
  }else if(!partial||'language' in w)field('language',w.language)
  if('platform' in w&&w.format!=='Jogo')fail('Plataforma só para jogos digitais.')
  if(collect(w.format)){
   if(!['owned','wishlist'].includes(w.stock))fail('Informe Tenho ou Wishlist em stock.')
  }else if('stock' in w)fail('Omita stock neste formato.')
  fields(w,['original','isbn','issn','isbnUnavailable','volume','total','themes','durationMinutes','durationEstimated']);if('durationEstimated' in w&&!w.durationMinutes)fail('Estimativa exige duração.');if('durationMinutes' in w&&unit(w.format)==='Páginas')fail('Use total de páginas.')
  if(['isbn','issn','isbnUnavailable'].some(k=>k in w)&&unit(w.format)!=='Páginas')fail('Identificador editorial incompatível com o formato.')
  if(w.isbnUnavailable===true&&'isbn' in w)fail('ISBN e Sem ISBN são incompatíveis.')
  if(w.isbn)claim(books,w.owner+'/'+isbnBR(w.isbn),'ISBN')
  if(!partial&&(unit(w.format)==='Páginas'||['Podcast','EP','Álbum','Audiolivro'].includes(w.format)))field('total',w.total)
  if(series(w.format)){if('seasons' in w)seasons(w.seasons)}
  else if('seasons' in w)fail('Temporadas exigem série, minissérie ou anime.')
  if('total' in w&&(!unit(w.format)||game(w.format)||series(w.format)))fail('Omita total neste formato.')
  if('anime' in w&&(!screen21(w.format)||typeof w.anime!=='boolean'))fail('Confira a classificação de anime.')
  validarConsumo261(w,fail)
  if('collection' in w){
   const c=groups.get(w.collection)
   if(!c)fail('Coleção ausente no pacote.')
   refs.add(c.id)
   if(c.owner!==w.owner)fail('A obra e a coleção precisam pertencer à mesma pessoa.')
   if('placement' in w&&!['insert','append'].includes(w.placement))fail('Use insert ou append em placement.')
   if(w.placement==='append'){if('volume' in w)fail('Omita volume ao acrescentar ao final.')}
   else num(w.volume,'posição',10000)
   const limit=c.publication==='ended'?c.count:c.announced||c.expected
   if(limit&&w.volume>limit)fail('Posição acima da quantidade anunciada ou prevista.')
   if(w.placement!=='append')claim(slots,c.id+'/'+w.volume,'Número na coleção')
   if(!w.placement&&unit(w.format)==='Páginas'){
    const number=w.title.match(/\bvol(?:ume)?\.?\s*(\d+)\s*$/i)
    if(number&&+number[1]!==w.volume)fail('O título e o número do volume divergem.')
   }
  }else if('volume' in w||'placement' in w)fail('Indique a coleção para este número.')
 }
 for(const c of groups.values()){
  const members=p.works.filter(w=>w.collection===c.id)
  if(members.some(w=>w.placement)&&members.some(w=>!w.placement))fail('Não misture posições legadas e inserções explícitas na mesma coleção.')
 }
 here=''
 planDates262(p.works,date(),plans)
 if(p.works.filter(w=>w.focus).length>1)fail('Apenas uma obra em foco por pacote.')
 for(const c of groups.values())if(!refs.has(c.id))fail('Coleção sem obras · '+c.title)
 for(const a of p.authors)if(!used.has(a.id))fail('Autoria sem obra · '+a.title)
 return p
}

module.exports=validPack260
if(require.main===module){
 try{
  const p=validPack260(require('node:fs').readFileSync(process.argv[2]||0,'utf8'))
  console.log('Formato válido · '+(p.deletions?p.deletions.length+' operações de exclusão · '+p.works.length+' novas obras':p.personal?p.personal.length+' operações de correção pessoal':p.fixes? p.fixes.length+' correções':p.works.length+' obras')+(p.personal?'. Confira as fichas e alterações na prévia.':'. Confira fontes e imagens antes de importar.'))
 }catch(e){console.error(e.message);process.exitCode=1}
}


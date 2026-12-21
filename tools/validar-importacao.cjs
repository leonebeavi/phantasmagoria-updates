'use strict'
// Phantasmagoria 2.6 · Mesmo validador de formato do Registro Rápido. Uso local, sem rede.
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
function isbnBR(value){
 const n=String(value||'').replace(/[\s.\-]/g,'').toUpperCase()
 if(/^97[89]\d{10}$/.test(n)&&[...n].reduce((a,v,i)=>a+v*(i%2?3:1),0)%10===0)return n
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
// Validação sem I/O. A ferramenta no GitHub usa a mesma função.
const schema260='phantasmagoria/1'
const fixKeys260=['summary','creator','publisher','portrait','cover','release','language','isbn','total','born','died','country','seasons','platform']
function validPack260(raw){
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
  for(const sn of list(a,200)){
   keys(sn,['title','episodes'])
   if('title' in sn)txt(sn.title,'nome de temporada')
   for(const ep of list(sn.episodes,5000)){
    if(++count>10000)fail('Mais de 10 mil episódios por obra.')
    if(typeof ep==='string')txt(ep,'episódio',500)
    else{
     keys(ep,['title','release'])
     if('title' in ep)txt(ep.title,'episódio',500)
     if(!ep.title&&!ep.release)fail('Episódio sem título ou data.')
     if('release' in ep){day(ep.release,'exibição');if(ep.release.length!==10)fail('Use a data completa da exibição.')}
    }
   }
  }
 }
 function field(k,x){
  if(['cover','portrait','source'].includes(k))link(x,k)
  else if(['born','died','release'].includes(k))day(x,k)
  else if(k==='total'||k==='count'||k==='volume')num(x,k,k==='total'?1000000:10000)
  else if(k==='seasons')seasons(x)
  else if(k==='language'){if(typeof x!=='string'||!Object.hasOwn(languages666,x))fail('Use o código do idioma.')}
  else if(k==='platform'){if(![...platforms15,'PC'].includes(x))fail('Confira a plataforma.')}
  else if(k==='isbn'){if(typeof x!=='string'||!isbnBR(x))fail('ISBN inválido.')}
  else if(k==='summary'){txt(x,k,4000);if(x.length<15)fail('Resumo incompleto.')}
  else txt(x,k,350)
 }
 function fields(o,arr){for(const k of arr)if(k in o)field(k,o[k])}
 keys(p,['schema','authors','works','collections','fixes'])
 if(p.schema!==schema260)fail('Formato incompatível. Use '+schema260+'.')
 if('fixes' in p){
  keys(p,['schema','fixes'])
  const seen=new Set()
  for(const [i,f] of list(p.fixes,500).entries()){
   here='Correção '+(i+1)
   keys(f,['id','source','set'])
   if(typeof f.id!=='string'||!/^[0-9a-f]{64}$/.test(f.id))fail('Use o id do pedido.')
   claim(seen,f.id,'Identificador')
   link(f.source,'fonte');keys(f.set,fixKeys260)
   if(!Object.keys(f.set).length)fail('Informe os campos pedidos.')
   fields(f.set,fixKeys260)
  }
  return p
 }
 const names=new Set(),ids=new Set(),authors=new Set(),used=new Set(),slots=new Set(),books=new Set(),groups=new Map(),refs=new Set()
 for(const [i,a] of list(p.authors,300).entries()){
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
 const base=['title','format','owner','authors','summary','source','publisher','release','language','cover']
 function main(o){
  txt(o.title,'título');here=o.title
  if(!['me','partner'].includes(o.owner))fail('Informe o acervo em owner.')
  if(!Object.values(categories).flat().includes(o.format))fail('Formato de mídia inválido.')
  field('summary',o.summary);link(o.source,'fonte')
  const refs=new Set()
  for(const k of list(o.authors,40)){
   if(!authors.has(k))fail('Autoria sem referência no pacote.')
   claim(refs,k,'Crédito');used.add(k)
  }
 }
 if(!Object.hasOwn(p,'collections'))p.collections=[]
 for(const [i,c] of list(p.collections,100,0).entries()){
  here='Coleção '+(i+1)
  keys(c,[...base,'id','publication','count'])
  id(c.id);claim(ids,c.id,'Identificador');main(c)
  if('publication' in c&&!['ongoing','ended'].includes(c.publication))fail('Confira a situação editorial.')
  if(c.publication==='ended'||'count' in c){if(!c.publication)fail('Indique a situação editorial.');field('count',c.count)}
  fields(c,['publisher','release','language','cover'])
  groups.set(c.id,c)
 }
 used.clear()
 for(const [i,w] of list(p.works,100).entries()){
  here='Obra '+(i+1)
  keys(w,[...base,'stock','original','isbn','volume','collection','total','seasons','anime','platform'])
  main(w)
  field('publisher',w.publisher);day(w.release,'lançamento');link(w.cover,'capa')
  if(game(w.format)){
   if('language' in w)fail('Omita idioma em jogos.')
   if(w.format==='Jogo')field('platform',w.platform)
  }else field('language',w.language)
  if('platform' in w&&w.format!=='Jogo')fail('Plataforma só para jogos digitais.')
  if(collect(w.format)){
   if(!['owned','wishlist'].includes(w.stock))fail('Informe Tenho ou Wishlist em stock.')
  }else if('stock' in w)fail('Omita stock neste formato.')
  fields(w,['original','isbn','volume','total'])
  if(w.isbn&&!['Literatura','Quadrinhos'].includes(categoryOf(w.format)))fail('ISBN incompatível com o formato.')
  if(['Livro','Mangá','Quadrinho','Graphic novel'].includes(w.format))field('isbn',w.isbn)
  if(w.isbn)claim(books,w.owner+'/'+isbnBR(w.isbn),'ISBN')
  if(unit(w.format)==='Páginas'||['Podcast','EP','Álbum','Audiolivro'].includes(w.format))field('total',w.total)
  if(series(w.format))seasons(w.seasons)
  else if('seasons' in w)fail('Temporadas exigem série, minissérie ou anime.')
  if('total' in w&&(!unit(w.format)||game(w.format)||series(w.format)))fail('Omita total neste formato.')
  if('anime' in w&&(!screen21(w.format)||typeof w.anime!=='boolean'))fail('Confira a classificação de anime.')
  if('collection' in w){
   const c=groups.get(w.collection)
   if(!c)fail('Coleção ausente no pacote.')
   refs.add(c.id)
   if(c.owner!==w.owner)fail('A obra e a coleção precisam pertencer à mesma pessoa.')
   num(w.volume,'posição',10000)
   if(c.count&&w.volume>c.count)fail('Posição acima da quantidade informada.')
   claim(slots,c.id+'/'+w.volume,'Número na coleção')
   if(unit(w.format)==='Páginas'){
    const number=w.title.match(/\bvol(?:ume)?\.?\s*(\d+)\s*$/i)
    if(number&&+number[1]!==w.volume)fail('O título e o número do volume divergem.')
   }
  }else if('volume' in w)fail('Indique a coleção para este número.')
 }
 here=''
 for(const c of groups.values())if(!refs.has(c.id))fail('Coleção sem obras · '+c.title)
 for(const a of p.authors)if(!used.has(a.id))fail('Autoria sem obra · '+a.title)
 return p
}

module.exports=validPack260
if(require.main===module){
 try{
  const p=validPack260(require('node:fs').readFileSync(process.argv[2]||0,'utf8'))
  console.log('Formato válido · '+(p.fixes? p.fixes.length+' correções':p.works.length+' obras')+'. Confira fontes e imagens antes de importar.')
 }catch(e){console.error(e.message);process.exitCode=1}
}

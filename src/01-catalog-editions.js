// O controle ao redor recebe o clique ou toque, sem abrir o visualizador do Obsidian.
function panelImage(host,options){
 const img=host?host.createEl('img',options):new Image()
 img.classList.add('ph-panel-image')
 return img
}
function vivid155(img){
 img.decoding='async'
 const button=img.closest?.('button,[role="button"]')
 for(const node of [img,button]){
  if(!node?.style)continue
  node.style.setProperty('opacity','1','important')
  if(!node.classList?.contains('wish160')&&!node.classList?.contains('half206'))node.style.setProperty('filter','none','important')
  node.style.setProperty('mix-blend-mode','normal','important')
 }
}
const artShapes270=new WeakMap()
const artShape270=value=>value==='square'||value==='circle'?value:'rectangle'
const unitArt270=shape=>artShape270(shape)!=='rectangle'
const artRatio270=shape=>unitArt270(shape)?'1':'5 / 7'
const artRadius270=(shape,other='4px')=>artShape270(shape)==='circle'?'50%':other
const artOptions270=[['rectangle','Retangular'],['square','Quadrado'],['circle','Círculo']]
function frameArt270(host,shape){
 host.addClass('artFrame270');host.dataset.artShape270=artShape270(shape)
 if(host.parentElement?.matches('.pile164,.lift1512.stack162')&&!host.parentElement.firstElementChild?.matches('.artFrame270'))host.parentElement.dataset.artShape270=host.dataset.artShape270
 return host
}
const touchFont=n=>n.ownerDocument?.defaultView?.matchMedia?.('(pointer: coarse)').matches?'16px':'12px';
const el=(p,t,text='',css='')=>{const n=p.createEl(t,{text});n.style.cssText=css;return n;};
function master(n,kind){if(kind==='button'){n.classList.add('pd-control');return n}const styles={height:'30px','min-height':'30px','max-height':'30px','border-radius':'6px',padding:'3px 8px','font-size':kind==='input'?touchFont(n):'12px','box-shadow':'none','background-color':'transparent',border:'1px solid var(--background-modifier-border)',color:kind==='select'?'var(--text-muted)':'var(--text-normal)','box-sizing':'border-box','min-width':'0'};for(const [k,v] of Object.entries(styles))n.style.setProperty(k,v,['background-color','border'].includes(k)||(kind==='select'&&k==='padding')?'':'important');if(kind==='select')n.style.setProperty('appearance','none','important');return n;}
function section(p,name){const h=el(p,'h2','','display:flex;align-items:center;gap:9px;margin:16px 0 10px;font-size:11px;font-weight:500;line-height:1.3;color:var(--text-muted)');for(const side of [0,1,2]){if(side===1)el(h,'span',name.toUpperCase(),'border:1px solid var(--background-modifier-border);border-radius:999px;padding:4px 10px;letter-spacing:.06em;white-space:normal;text-align:center');else el(h,'span','','flex:1;height:1px;background:var(--background-modifier-border)');}return h;}

const {requestUrl,parseYaml,stringifyYaml,Component,MarkdownRenderer,setIcon,Plugin,Modal,Notice,MarkdownRenderChild}=require('obsidian');
const present=str=>String(str).replace(/(^|[ \-])([\p{L}]+)/gu,(_,space,w)=>space+(space&&['a','o','as','os','e','de','da','do','das','dos','em','ou','no','na','nos','nas','ao','aos','por','para','com','sem','à','às','que','pelo','pela','pelos','pelas'].includes(w)?w:w.charAt(0).toUpperCase()+w.slice(1)));
const format124=v=>/^v[ií]deo[\s‑–-]*ensaio$/i.test(String(v||'').trim())?'Vídeo':v;
const categories={'Literatura':['Livro','Conto','Poesia','Audiolivro'],'Quadrinhos':['Quadrinho','Mangá','Graphic novel','Webtoon'],'Cinema':['Filme','Curta','Documentário'],'Séries':['Série','Anime','Minissérie'],'Jogos':['Jogo','Jogo de tabuleiro'],'Música':['Álbum','EP','Música'],'Vídeos':['Vídeo'],'Podcasts':['Podcast'],'Outros':['Outro','LEGO','Figures']};
function product570(f){return f==='LEGO'||f==='Figures'}
function code570(code,f){
 if(typeof code!=='string'||code!==code.trim()||code.length>96)return false
 return f==='LEGO'?/^[0-9]+(?:-[0-9]+)?$/.test(code):/^(?=.*[\p{L}\p{N}])[\p{L}\p{M}\p{N} ._+#&():/-]+$/u.test(code)
}
function maker570(m){return String(m.creator||m.author||'').trim().normalize('NFC').toLowerCase()}
function productKey570(m){
 if(!product570(m.format)||!maker570(m)||!code570(m.productCode,m.format))return ''
 return JSON.stringify([m.format,maker570(m),m.productCode.normalize('NFC').toUpperCase()])
}
// Mesmo critério nas quatro entradas. O importador e o Sync ainda validam os
// tipos e formatos próprios. No editor, erros antigos não bloqueiam outros campos.
const rules981=[
 {fields:['started','finished'],label:'Início posterior à conclusão',message:'Conclusão anterior ao início.',
  invalid:m=>m.started?.length===10&&m.finished?.length===10&&release800(m.started)&&release800(m.finished)&&m.started>m.finished},
 {fields:['consumedYear'],label:'Ano de consumo futuro',message:'Ano futuro.',
  invalid:(m,today)=>Number(m.consumedYear)>Number(today.slice(0,4))},
 {fields:['completionPercent'],label:'Percentual de conclusão inválido',message:'Percentual inválido.',
  invalid:m=>m.completionPercent!=null&&m.completionPercent!==''&&!(+m.completionPercent>=0&&+m.completionPercent<=100)},
 {fields:['rating','format'],label:'Avaliação fora dos intervalos de meia estrela',message:'Use intervalos de meia estrela.',
  invalid:m=>m.rating!=null&&m.rating!==''&&!series(m.format)&&!Number.isInteger(Number(m.rating)*2)}
]
// Identificadores opcionais: a ausência não é um valor inválido. Cada entrada
// conserva seus campos obrigatórios e seu próprio tipo de transporte.
const identifiers982={
 isbn:{fields:['isbn'],label:'ISBN inválido',message:'ISBN inválido.',invalid:m=>!!m.isbn&&!isbnBR(m.isbn)},
 issn:{fields:['issn'],label:'ISSN inválido',message:'ISSN inválido.',invalid:m=>!!m.issn&&!issn330(m.issn)},
 isbnUnavailable:{fields:['isbnUnavailable'],label:'Disponibilidade de ISBN inválida',message:'Use true ou false em isbnUnavailable.',
  invalid:m=>m.isbnUnavailable!=null&&typeof m.isbnUnavailable!=='boolean'},
 incompatible:{fields:['isbn','isbnUnavailable'],label:'ISBN e Sem ISBN incompatíveis',message:'ISBN e Sem ISBN são incompatíveis.',
  invalid:m=>m.isbnUnavailable===true&&!!m.isbn}
}
const productRules982=[
 {fields:['format','productCode'],label:'Código de Produto inválido',message:'Confira o Código de Produto.',
  invalid:m=>product570(m.format)&&m.productCode!=null&&m.productCode!==''&&!code570(m.productCode,m.format)},
 {fields:['format','total'],label:'Total de peças inválido',message:'Confira o total de peças.',
  invalid:m=>m.format==='LEGO'&&m.total!=null&&(!Number.isSafeInteger(+m.total)||+m.total<1||+m.total>1000000)}
]
const catalogRules982=[...Object.values(identifiers982),...productRules982]
function violations981(m,today=date(),previous,rules=rules981){
 return rules.filter(rule=>(!previous||rule.fields.some(k=>previous[k]!==m[k]))&&rule.invalid(m,today))
}
function entryIdentifiers982(isbn,issn,isbnUnavailable,previous){
 const rule=violations981({isbn,issn,isbnUnavailable},date(),null,Object.values(identifiers982))[0]
 if(rule===identifiers982.incompatible&&previous?.isbnUnavailable===true&&isbnBR(previous.isbn)===isbnBR(isbn))return
 if(rule===identifiers982.isbn)throw Error('ISBN inválido. Use ISBN de 10 ou 13 dígitos. Periódicos usam ISSN.')
 if(rule)throw Error(rule.message)
}
// A chave de transporte segue o contrato 800. Uma semelhança local não é ID de Sync.
function identityKey981(m,table){
 if(table==='authors')return 'autoria:'+folded(m.creatorKey||m.title)
 if(table==='collections')return 'coleção:'+folded(m.title)+':'+(m.format||'')
 const isbn=isbnBR(m.isbn)
 if(isbn)return 'isbn:'+isbn
 if(m.productCode)return 'produto:'+m.format+':'+JSON.stringify(m.credits)+':'+m.productCode
 return JSON.stringify([m.format,folded(m.title),m.collection,m.volume,m.release,m.platform,m.credits,m.edition,m.publisher])
}
function localIdentity981(m){
 if(m.type==='collection')return identityKey981(m,'collections')
 if(product570(m.format))return productKey570(m)
 return identityKey981({...m,collection:m.collection||null,volume:m.volume?String(m.volume):null,
  release:m.release||null,platform:m.platform||null,credits:folded(m.creator||m.author),
  edition:m.edition||null,publisher:m.publisher||null},'works')
}
function titles981(m){
 const titles=[m.title,m.original,...(Array.isArray(m.aliases)?m.aliases:[])]
 return titles.filter(x=>typeof x==='string'&&x.trim()).map(x=>{
  const base=volume150(x).collection||x
  return folded(base).replace(/\s+/g,' ')
 })
}
function distinctEdition981(a,b){
 return ['publisher','edition','language'].some(k=>a[k]&&b[k]&&folded(a[k])!==folded(b[k]))
}
// Os chamadores separam perfis antes da comparação. "review" nunca autoriza mescla.
function match981(a,b){
 if(a.type==='collection'||b.type==='collection')
  return a.type===b.type&&localIdentity981(a)===localIdentity981(b)?'same':'different'
 if(product570(a.format)||product570(b.format)){
  if(!sameProduct570(a,b))return 'different'
  return productKey570(a)&&productKey570(b)?'same':'review'
 }
 const isbn=isbnBR(a.isbn),other=isbnBR(b.isbn)
 if(isbn&&other)return isbn===other?'same':'different'
 if(a.format&&b.format&&format124(a.format)!==format124(b.format))return 'different'
 if(a.format==='Jogo'&&a.platform&&b.platform&&a.platform!==b.platform&&![a.platform,b.platform].includes('Outra'))return 'different'
 const names=titles981(a),others=titles981(b)
 if(!names.length||!names.some(t=>others.includes(t)))return 'different'
 const vol=m=>folded(m.volume||volume150(m.title).volume).replace(/^0+(?=\d)/,'')
 if(vol(a)!==vol(b))return 'different'
 if(distinctEdition981(a,b))return 'different'
 const year=m=>String(m.release||'').match(/^\d{4}/)?.[0]
 if(year(a)&&year(b)&&year(a)!==year(b))return 'different'
 const by=m=>folded(m.creator||m.author)
 if(by(a)&&by(b)&&by(a)!==by(b))return 'different'
 if(names[0]!==others[0]||!!isbn!==!!other||!!by(a)!==!!by(b))return 'review'
 if(a.collection&&b.collection&&a.collection!==b.collection&&String(a.collection).endsWith('.md')&&String(b.collection).endsWith('.md'))return 'different'
 if(!!a.collection!==!!b.collection||['platform','edition','publisher'].some(k=>!!a[k]!==!!b[k]))return 'review'
 return 'same'
}
async function checkEntry981(core,m,file,previous,addEdition){
 if(m.type!=='work'&&m.type!=='collection')return
 const key=localIdentity981(m)
 if(previous&&previous.type===m.type&&key&&key===localIdentity981(previous)&&
    previous.partner240===m.partner240&&previous.collection===m.collection)return
 const rows=core.rows()
 let review=false
 for(const row of sameOwner240(rows,m)){
  const b=row.m
  if(row.f.path===file?.path||b.type!==m.type)continue
  if(addEdition&&!isbnBR(m.isbn)&&!productKey570(m))continue
  if(key&&key===localIdentity981(b)){
   if(isbnBR(m.isbn))throw Error('Este ISBN já está na Estante.')
   if(product570(m.format))throw Error('Produto já cadastrado neste acervo.')
   throw Error('Essa ficha já existe.')
  }
  if(m.type==='collection'&&folded(m.title)===folded(b.title)&&groupAccepts22(row,m.format,rows))throw Error('Essa ficha já existe.')
  const match=match981(m,b)
  if(match==='same'&&m.collection===b.collection)throw Error('Essa ficha já existe.')
  if(match!=='different')review=true
 }
 if(review&&!await ask(core.app,'Conferir possível duplicata','Há outra ficha semelhante neste perfil. Confira autoria, volume e edição. Manter as fichas separadas?'))throw Error('Revise a identificação da ficha.')
}
function sameProduct570(a,b){
 if(a.format!==b.format||!product570(a.format)||maker570(a)!==maker570(b))return false
 if(a.productCode&&b.productCode)return !!productKey570(a)&&productKey570(a)===productKey570(b)
 return !!a.title&&folded(a.title)===folded(b.title)
}
function checkProduct570(m){
 if(!maker570(m)||maker570(m).includes(';'))return 'Informe o fabricante.'
 if(m.format==='LEGO'&&!m.productCode)return 'Confira o Código de Produto.'
 if(m.format==='LEGO'&&m.total==null)return 'Confira o total de peças.'
 const bad=violations981(m,date(),null,productRules982)[0]
 if(bad)return bad.message
 if(m.format==='Figures'&&m.total)return 'Figures não utiliza total.'
}
function noConsumption570(s){return ['status','progress','started','finished','consumedMonth','consumedYear','history','records','focus'].some(k=>Object.hasOwn(s,k))}
function cultural570(x){return !product570(x.m.format)}
function pieces570(m){return m.format==='LEGO'&&+m.total>0?m.total+(+m.total===1?' peça':' peças'):''}
const defaultArt14={"Mangás":["M2 4H22V20H2Z M2 10H22 M9 10V20",5],"Quadrinhos":["M2 4H22V20H2Z M2 12H22 M15 4V12 M9 12V20",5],"Anime":["M2 7H22V21H2Z M2 7L20 2L22 7 M8 5L11 7 M14 3L17 6 M10 11L16 14L10 17Z",7],"Séries":["M3 7H21V21H3Z M7 2L12 7L17 2",7],"Podcasts":["M3 17V11A9 9 0 0 1 21 11V17 M3 13H7V21H3Z M21 13H17V21H21Z",7],"Jogos":["M6 6H18Q21 6 22 17Q22 21 17 16H7Q2 21 2 17Q3 6 6 6 M6 11H10 M8 9V13 M15 12H15.5 M18 10H18.5",4],"Música":["M8 18V5L20 3V16 M8 18a3 3 0 1 1 0 -.1 M20 16a3 3 0 1 1 0 -.1",5],"Outros":["M4 4V20 M9 4V20 M14 5L20 20",4],"Vídeos":["M6 3L21 12L6 21Z",6],"Cinema":["M3 3H21V21H3Z M8 3V21 M16 3V21 M3 12H21",6],"Literatura":["M2 4Q8 2 12 6Q16 2 22 4V20Q16 18 12 22Q8 18 2 20Z M12 6V22",4]};
// The geometry is authored once for each shape, never cropped from a different format.
function placeholder271(category,shape,tone){
 const cat=Object.hasOwn(defaultArt14,category)?category:'Outros'
 const [glyph,petals]=defaultArt14[cat],square=unitArt270(shape)
 if(artShape270(shape)==='circle'){
  const orbit=Array.from({length:petals},(_,i)=>'<ellipse cx="0" cy="0" rx="59" ry="86" transform="rotate('+180*i/petals+')"/>').join('')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">'+
   '<defs><radialGradient id="g"><stop stop-color="'+tone+'" stop-opacity=".16"/><stop offset="1" stop-color="#151316"/></radialGradient></defs>'+
   '<circle cx="200" cy="200" r="200" fill="#121113"/><circle cx="200" cy="200" r="200" fill="url(#g)"/>'+
   '<g fill="none" stroke="'+tone+'"><circle cx="200" cy="200" r="184" stroke-width="1.6" opacity=".7"/><circle cx="200" cy="200" r="174" opacity=".27"/>'+
   '<path d="M200 62V92 M200 302V322 M44 200H87 M313 200H356" opacity=".32"/>'+
   '<path d="M200 48l3.8 8.2 8.2 3.8-8.2 3.8-3.8 8.2-3.8-8.2-8.2-3.8 8.2-3.8Z" fill="'+tone+'" opacity=".85"/>'+
   '<g transform="translate(200 196)"><g opacity=".52" stroke-width="1.25">'+orbit+'</g><circle r="67" opacity=".32"/><circle r="56" fill="#19161b" stroke-width="1.45"/><circle r="50" opacity=".65"/>'+
   '<path d="'+glyph+'" transform="translate(-36 -36) scale(3)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></g>'+
   '</g><text x="200" y="343" text-anchor="middle" font-family="Georgia,serif" font-size="17" letter-spacing="1.4" fill="'+tone+'">'+cat.toUpperCase()+'</text></svg>'
 }
 const w=400,h=square?400:560,cy=h/2,top=square?54:73,bottom=h-top,edge=h-18
 const orbit=Array.from({length:petals},(_,i)=>'<ellipse cx="0" cy="0" rx="70" ry="'+(square?102:115)+'" transform="rotate('+180*i/petals+')"/>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+
 '<defs><radialGradient id="g"><stop stop-color="'+tone+'" stop-opacity=".16"/><stop offset="1" stop-color="#151316"/></radialGradient></defs>'+
 '<rect width="'+w+'" height="'+h+'" fill="#121113"/><rect width="'+w+'" height="'+h+'" fill="url(#g)"/>'+
 '<g fill="none" stroke="'+tone+'"><path d="M18 44L44 18H356L382 44V'+(edge-26)+'L356 '+edge+'H44L18 '+(edge-26)+'Z" stroke-width="1.6" opacity=".7"/>'+
 '<rect x="26" y="26" width="348" height="'+(h-52)+'" rx="3" opacity=".27"/>'+
 '<path d="M200 '+(top+13)+'V'+(cy-122)+' M200 '+(cy+122)+'V'+(bottom-20)+' M48 '+cy+'H84 M316 '+cy+'H352" opacity=".32"/>'+
 '<path d="M200 '+(top-12)+'l3.8 8.2 8.2 3.8-8.2 3.8-3.8 8.2-3.8-8.2-8.2-3.8 8.2-3.8Z" fill="'+tone+'" opacity=".85"/>'+
 '<g transform="translate(200 '+cy+')"><g opacity=".52" stroke-width="1.25">'+orbit+'</g><circle r="76" opacity=".32"/><circle r="64" fill="#19161b" stroke-width="1.45"/><circle r="57" opacity=".65"/>'+
 '<path d="'+glyph+'" transform="translate(-42 -42) scale(3.5)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></g>'+
 '<path d="M117 '+(bottom+12)+'h166" opacity=".3"/></g>'+
 '<text x="200" y="'+(bottom+3)+'" text-anchor="middle" font-family="Georgia,serif" font-size="19" letter-spacing="2" fill="'+tone+'">'+cat.toUpperCase()+'</text></svg>'
}
function systemCover271(path){
 const m=String(path||'').normalize('NFC').match(/^Sistema\/Capas\/(?:(?:Quadrado|Círculo)\/)?([^/]+)\.svg$/)
 return !!m&&Object.hasOwn(defaultArt14,m[1])
}
const oldComicArt213={"rectangle":"c40d2f8a652387da5bc9a076c2f40cda43da58df50c36c52fb5af75c15442e1c","square":"694b8e3502a9e16ee98f905961c1e9c2e1a1b87faa8068f14993b15f11a89722","circle":"b56cca2c9989e5593b9b970b08ee9496e6f5bd9aebe47ab3f2e8bd24ddf5d2a0"}
const oldArtHashes271={"Podcasts":"be96919e98e335628611795364c0b7f4c8fdb10262977b9e235a3b028ee1035d","Cinema":"82d1058ad4bb9d8c5009214a79478f5b67ba940fac84d9eed5a1f737a07a5eb4","Literatura":"63ff22c63c38707366a9284dbf9bcd0a1f0b44064c8feb6b1ec012861a752c48","Outros":"2087e0eb7e870ba56279ab2b2557b36701a9abbadbf79c5eff0046b272594308","Vídeos":"c5a978f75f5bf9b2269f326b7746d73c3effb94089d93ae81860ef4ebfdeb513","Séries":"004fe302a7d0194e689bc76edfd23898eb6f3cb113050c601d50c25cde281307","Música":"0ccb6f90d6a7bde070576771db25284f26ec35899f30e3e099c0e271724540fc","Jogos":"42a88d337eb8693ccd6409e1adb31b883c4b6950fd0645d2b4e0abcc1822f8cd","Quadrinhos":"27bce2e39a1bb1bfe829398af81b77190a5b594c5bd0508448c4d0823428c04b"}
const media=Object.values(categories).flat().filter(f=>!['Graphic novel','Jogo de tabuleiro','EP'].includes(f));
const platforms15=['Nintendo','PlayStation','Xbox','Steam','Mobile','Outra'];
const categoryOf=x=>Object.keys(categories).find(k=>categories[k].includes(x))||'Outros';
// Associação principal compatível com as fichas existentes. Referências extras nunca duplicam a obra.
function extra22(m){
 const seen=new Set([m.collection])
 return (Array.isArray(m.additionalCollections22)?m.additionalCollections22:[]).filter(a=>{
  if(!a||typeof a.path!=='string'||!a.path||seen.has(a.path))return false
  seen.add(a.path);return true
 })
}
function project22(x,ref){
 return {...x,m:{...x.m,collection:ref.path,volume:ref.volume},source22:x}
}
function expand22(works,lookup,primary=false){
 return works.flatMap(x=>{
  const links=extra22(x.m).filter(a=>!lookup||lookup(a.path)?.m.type==='collection')
  if(!links.length)return [x]
  if(primary)return x.m.collection&&(!lookup||lookup(x.m.collection)?.m.type==='collection')?[x]:[project22(x,links[0])]
  const projected=links.map(a=>project22(x,a))
  return x.m.collection&&(!lookup||lookup(x.m.collection)?.m.type==='collection')?[x,...projected]:projected
 })
}
function members22(rows,path){
 if(!path)return []
 const result=[]
 for(const x of rows){
  if(x.m.type!=='work')continue
  if(x.m.collection===path)result.push(x)
  else{
   const a=extra22(x.m).find(v=>v.path===path)
   if(a)result.push(project22(x,a))
  }
 }
 return result.sort(compareMembers1032)
}
function compareMembers1032(a,b){
 return (+a.m.volume||Infinity)-(+b.m.volume||Infinity)||collator214.compare(String(a.m.volume||''),String(b.m.volume||''))
}
// Um índice por fonte, apenas durante a vida desta tela. Conserva os vínculos e a ordem de members22.
function membersForPanel1032(rows){
 let index
 return path=>{
  if(!path)return []
  if(!index){
   index=new Map()
   for(const w of expand22(rows.filter(x=>x.m.type==='work'))){
    const key=w.m.collection
    if(!key)continue
    if(!index.has(key))index.set(key,[])
    index.get(key).push(w)
   }
   for(const list of index.values())list.sort(compareMembers1032)
  }
  return index.get(path)?.slice()||[]
 }
}
function volumes22(m,vs){
 const printed=f=>['Livro','Quadrinho','Graphic novel','Mangá','Webtoon','Conto','Poesia','Audiolivro'].includes(f)
 return vs.length?vs.every(v=>printed(v.m.format)):!m.format||printed(m.format)
}
function heading22(m,vs){
 if(product570(m.format))return 'Itens'
 if(composition352(m,vs)==='independent')return 'Obras'
 if(volumes22(m,vs))return 'Volumes'
 const sections=new Set((vs.length?vs.map(v=>v.m):[m]).map(authorSection203))
 if([...sections].every(s=>s==='Filmes'||s==='Séries'||s==='Anime'))return 'Ordem para assistir'
 return sections.size===1&&sections.has('Jogos')?'Ordem para jogar':'Obras'
}
// A Estante agrupa somente depois da interseção de todos os filtros.

// 7.0 · O membro que guarda o histórico não depende da capa escolhida.
const printed700=m=>m?.type==='work'&&['Livro','Mangá','Quadrinho','Graphic novel','Webtoon'].includes(m.format)
const reviewFields1042=['review','reviewTitle','reviewDay','reviewClock','reviewEdited']
const sameReview1042=(a,b)=>a.review===b.review&&(a.reviewTitle||'')===(b.reviewTitle||'')
const shared700=['semanticIds','semanticMode','semanticParts','status','rating','ratedAt625','affinityRatedAt312',...reviewFields1042,'date','started','finished','consumo261','snapshot261','progress261','emptyHistory','estimatedDate','collection','volume','additionalCollections22','tags','themes','partner240','completedBefore20']
const workId700=x=>x.m.work700||x.f.path
const label700=m=>[m.title,m.publisher,String(m.release||'').slice(0,4),m.language,m.isbn].filter(Boolean).join(' · ')
function copy700(dst,src,keys){
 for(const k of keys)if(src[k]===undefined)delete dst[k];else dst[k]=src[k]
 return dst
}
function index700(rows){
 const groups=new Map(),bad=new Set(),ids=new Map(),owners=identities240(rows)
 for(const r of rows){
  const m=r.m
  if(!m.work700&&!m.hub700)continue
  if(!printed700(m)||!m.edition700||!m.work700)bad.add(r)
  if(ids.has(m.edition700)){bad.add(r);bad.add(ids.get(m.edition700))}
  ids.set(m.edition700,r)
  if(!groups.has(m.work700))groups.set(m.work700,[])
  groups.get(m.work700).push(r)
 }
 const by=new Map(),sets=[]
 for(const [id,list] of groups){
  const roots=list.filter(x=>x.m.hub700),root=roots[0],members=root?.m.hub700
  if(roots.length!==1||list.length<2||!Array.isArray(members)||members.length!==list.length||new Set(members).size!==list.length||list.some(x=>bad.has(x)||!members.includes(x.m.edition700)||x.m.format!==root.m.format||owners(x.m)!==owners(root.m)||x.m.rev700!==root.m.rev700||x!==root&&paths222(x.m).length)){
   list.forEach(x=>bad.add(x));continue
  }
  const set={id,root,list:members.map(k=>ids.get(k))}
  sets.push(set);for(const x of list)by.set(x.f.path,set)
 }
 return {by,bad,sets}
}
function representative700(list,root,has=x=>!!x.m.cover){
 const m=root.m,score=x=>{
  const id=x.m.edition700
  return m.pin700===id?0:m.status===states[0]&&m.active700===id?1:x.m.owned&&has(x)?2:m.used700?.includes(id)?3:has(x)?4:5
 }
 return [...list].sort((a,b)=>score(a)-score(b)||String(a.m.edition700).localeCompare(String(b.m.edition700)))[0]
}
function view700(rows){
 const idx=index700(rows)
 if(!idx.by.size)return {...idx,all:rows,culture:rows}
 const all=[],culture=[]
 for(const r of rows){
  const g=idx.by.get(r.f.path)
  if(!g){all.push(r);culture.push(r);continue}
  const a=g.root.m,m=copy700({...r.m},a,shared700)
  if(a[inherited330])m[inherited330]=a[inherited330]
  m.position=a.positions700?.[m.edition700]??(r===g.root?a.position:null)
  const x={...r,m,root700:g.root}
  all.push(x)
  if(r===g.root){
   const active=g.list.find(w=>w.m.edition700===a.active700)||r
   const owned=g.list.some(w=>w.m.owned)
   culture.push({...x,m:{...m,owned,wishlist:!owned&&g.list.some(w=>wish25(w.m)),position:a.positions700?.[active.m.edition700]??m.position,total:active.m.total??m.total}})
  }
 }
 return {...idx,all,culture}
}
function collapse700(rows,has){
 const map=new Map(),out=[]
 for(const x of rows){
  if(!x.root700){out.push(x);continue}
  const k=workId700(x)
  if(!map.has(k)){const slot={stack700:[]};map.set(k,slot);out.push(slot)}
  map.get(k).stack700.push(x)
 }
 for(const slot of map.values()){
  const vs=slot.stack700,root=vs[0].root700
  vs.sort((a,b)=>root.m.hub700.indexOf(a.m.edition700)-root.m.hub700.indexOf(b.m.edition700))
  Object.assign(slot,representative700(vs,root,has))
 }
 return out
}
const real700=e=>!ratingEvent450(e)&&e.status!==states[2]
function session700(m,entries){
 const current=entries.filter(real700).sort(order),positions={},used=new Set()
 for(const e of current){
  const d=e.data
  for(const k of d.with700||[])used.add(k)
  if(!d.edition700)continue
  used.add(d.edition700)
  if(d.n!=null&&!Object.hasOwn(positions,d.edition700))positions[d.edition700]=d.n
 }
 m.positions700=positions;m.used700=[...used];m.active700=current[0]?.data.edition700||''
 m.position=positions[m.edition700]??null
}
function pages700(entries,inRange){
 const runs=new Map();let sum=0
 for(const e of entries.filter(real700).sort((a,b)=>-order(a,b))){
  const d=e.data,id=d.read700||'legacy',key=d.edition700||'?'
  if(!runs.has(id))runs.set(id,{high:new Map(),last:null})
  const run=runs.get(id),prev=run.high.get(key),switched=run.last!==null&&run.last!==key
  const n=d.n??(e.status===states[1]?d.total:null)
  const start=d.from700??(switched?null:prev??0)
  if(Number.isSafeInteger(n)&&n>=0){
   if(start!=null&&inRange(e))sum+=Math.max(0,n-Math.max(prev||0,start))
   run.high.set(key,Math.max(n,prev||0))
  }
  run.last=key
 }
 return sum
}
function splitEvents700(r){
 const entries=history(r.body,true),prefix=entries.length?r.body.slice(0,entries[0].index):r.body
 let reading='',ended=false
 const events=entries.map(e=>{
  const d={...e.data,id:e.data.id||recordId121()}
  if(real700(e)){
   if(!reading||ended&&e.repeat)reading=recordId121()
   reading=d.read700||reading;d.read700=reading
   if(!Object.hasOwn(d,'edition700'))d.edition700=r.m.hub700?null:r.m.edition700
   if(!r.m.hub700)d.origin700??=r.m.edition700
   if(d.total==null&&r.m.total&&d.edition700===r.m.edition700)d.total=r.m.total
   ended=e.status===states[1]
  }
  return {...e,data:d}
 })
 return {prefix,events}
}
function join700(prefix,events){
 return [prefix.trimEnd()||'## Histórico',...events.map(e=>block(e.date,(e.repeat?'Revisita · ':'')+e.status,e.text,e.data).trimEnd())].join('\n\n')
}
function refresh700(r,events){
 const list=events.filter(e=>!ratingEvent450(e)&&!e.data.registration700).sort(order)
 if(list.some(real700)){
  syncHistory262(r.m,list)
  const first=[...list].reverse().find(real700)
  if(!r.m.started&&first?.status===states[0])r.m.started=first.date
  if(r.m.status===states[1])r.m.finished=list[0].date
 }
 session700(r.m,list)
}
function ensure700(ok,msg){if(!ok)throw Error(msg)}
function checkSet700(list,source){
 const owns=identities240(source),base=list[0]?.m,links=new Set(),isbn=new Set()
 ensure700(list.length>=2&&new Set(list.map(r=>r.f.path)).size===list.length,'Selecione fichas diferentes.')
 for(const {m} of list){
  ensure700(printed700(m)&&m.format===base.format&&owns(m)===owns(base),'Mídia ou perfil incompatível.')
  ensure700(paths222(m).length<=1,'Revise os vínculos de coleção antes de continuar.')
  if(m.collection)links.add(JSON.stringify([m.collection,String(m.volume||'')]))
  const k=isbnBR(m.isbn)
  if(k){ensure700(!isbn.has(k),'ISBN repetido. Revise a duplicata da edição.');isbn.add(k)}
 }
 ensure700(links.size<=1,'Coleções ou posições diferentes. Corrija em Organizar antes de vincular.')
}
function link700(list,source,options={}){
 checkSet700(list,source)
 const root=list[0],m=root.m,id=m.work700||m.solo700||recordId121(),rev=recordId121()
 const old=list.filter(x=>x.m.work700)
 ensure700(!old.length||m.hub700&&old.length===m.hub700.length&&old.every(x=>x.m.work700===id&&m.hub700.includes(x.m.edition700)),'Abra a obra vinculada primeiro. Desvincule conjuntos distintos antes de uni-los.')
 const collection=list.find(x=>x.m.collection)
 const owner=identities240(source)(m)
 const original=list.map(r=>({...r.m}))
 if(!options.resolve){
  const ratings=new Set(original.map(x=>x.rating).filter(Boolean)),reviews=original.filter(x=>x.review)
  ensure700(ratings.size<=1&&reviews.every(x=>sameReview1042(x,reviews[0])),'Notas ou resenhas divergentes. Compare as fichas no Diagnóstico.')
 }
 for(const r of list){
  r.m.edition700||=recordId121()
  r.m.work700=id;r.m.rev700=rev
 }
 const parsed=list.map((r,i)=>splitEvents700({...r,m:{...r.m,hub700:original[i].hub700}})),{prefix,events}=parsed[0],ids=new Set(events.map(e=>e.data.id))
 const origins={...m.origins700}
 for(let i=0;i<list.length;i++){
  const r=list[i],k=r.m.edition700
  if(!origins[k])origins[k]=copy700({},original[i],shared700.concat(['position']))
  if(!i||original[i].work700)continue
  const part=parsed[i]
  const taken=part.events.filter(real700)
  if(options.same&&taken.length){
   const readings=[...new Set(events.filter(real700).map(e=>e.data.read700))]
   ensure700(readings.length===1&&new Set(taken.map(e=>e.data.read700)).size===1,'Há várias leituras. Compare os registros separadamente.')
   const last=events.filter(real700).sort(order)[0]
   last.data.with700=[...new Set([...(last.data.with700||[]),k])]
   r.m.archived700=taken.map(e=>({date:e.date,status:e.status,repeat:!!e.repeat,text:e.text,data:e.data}))
  }else for(const e of taken){
   ensure700(!ids.has(e.data.id),'ID de sessão repetido. Confirme se é a mesma leitura.')
   ids.add(e.data.id);events.push(e)
  }
  r.body=join700(part.prefix,part.events.filter(e=>!real700(e)))
  for(const name of shared700)delete r.m[name]
  r.m.status=states[2];r.m.emptyHistory=true;r.m.partner240=owner
  delete r.m.position
 }
 m.origins700=origins;m.hub700=list.map(x=>x.m.edition700)
 if(collection)copy700(m,original[list.indexOf(collection)],['collection','volume'])
 m.partner240=owner
 for(const key of ['rating','review']){
  const chosen=original[options[key]??0],w=chosen[key]?chosen:original.find(x=>x[key])
  if(w)copy700(m,w,key==='rating'?['rating','ratedAt625','affinityRatedAt312']:key==='review'?reviewFields1042:['themes','tags'])
 }
 const tags=original[options.themes??0]
 const manual=rawManualThemes330(tags)
 syncThemes30(m,manual.length?manual:original.map(rawManualThemes330).find(t=>t.length)||[])
 if(!events.some(real700)){
  const prior=original.find(x=>x.status&&x.status!==states[2])
  if(prior)copy700(m,prior,['status','date','finished','started','consumo261','snapshot261'])
 }
 if(events.some(real700)){
  for(const e of events)if(!real700(e)&&!ratingEvent450(e)&&e.data.initial)e.data.registration700=true
 }
 root.body=join700(prefix,events)
 refresh700(root,events)
 return root
}
function unlink700(list,target,move=false){
 const root=list[0],m=root.m,key=target.m.edition700
 ensure700(root!==target&&m.hub700?.includes(key)&&list.length===m.hub700.length,'Selecione uma edição secundária ou transfira a ficha principal.')
 const a=splitEvents700(root),b=splitEvents700(target),out=[],keep=[]
 for(const e of a.events){
  const d=e.data
  if(real700(e)&&(d.origin700===key||!d.origin700&&move&&(d.edition700===key||d.with700?.includes(key))))out.push(e)
  else{
   if(d.edition700===key)d.edition700=null
   if(d.with700)d.with700=d.with700.filter(k=>k!==key)
   keep.push(e)
  }
 }
 const original=m.origins700?.[key]||{}
 const retained=m.origins700?.[m.edition700]||{}
 if(original.rating&&original.rating===m.rating&&retained.rating!==m.rating)copy700(m,retained,['rating','ratedAt625','affinityRatedAt312'])
 if(original.review&&sameReview1042(original,m)&&!sameReview1042(retained,m))copy700(m,retained,reviewFields1042)
 if(m.origins700?.[key])copy700(target.m,original,shared700.concat(['position']))
 if(!original.collection)target.m.partner240=m.partner240
 if(original.collection===m.collection&&m.collection){
  if(!m.origins700[m.edition700]?.collection){delete m.collection;delete m.volume}
  else {delete target.m.collection;delete target.m.volume;target.m.partner240=m.partner240}
 }
 if(m.operations700)target.m.operations700={...target.m.operations700,...m.operations700}
 const restored=b.events.concat(target.m.archived700||[],out)
 target.body=join700(b.prefix,restored)
 if(restored.some(real700))syncHistory262(target.m,restored.filter(e=>!ratingEvent450(e)).sort(order))
 for(const k of ['work700','rev700','archived700'])delete target.m[k]
 if(m.origins700)delete m.origins700[key];m.hub700=m.hub700.filter(k=>k!==key)
 if(m.pin700===key)delete m.pin700
 root.body=join700(a.prefix,keep)
 if(a.events.some(real700)&&!keep.some(real700))syncHistory262(m,[])
 refresh700(root,keep)
 const rev=recordId121()
 for(const x of list)if(x!==target)x.m.rev700=rev
 if(m.hub700.length===1)for(const k of ['hub700','rev700','active700','used700','positions700','pin700','origins700'])delete m[k]
 if(!m.hub700){
  m.solo700=m.work700;delete m.work700
 }
}
async function readSet700(core,list){
 return Promise.all(list.map(async x=>{
  const before=await core.app.vault.read(x.f),doc=splitDoc(before)
  ensure700(doc.m.work700===x.m.work700&&doc.m.rev700===x.m.rev700,'O vínculo mudou. Reabra a ficha.')
  return {f:x.f,before,...doc}
 }))
}
const changes700=list=>list.map(x=>({path:x.f.path,before:x.before,after:writeDoc(x.m,x.body),...(x.prefs261?{prefs261:x.prefs261}:{})}))



// Créditos de apresentação: listas completas, nunca alterações na ficha.
function creditNames1030(value,display=x=>x,publisher=false){
 const names=authorsOf(value).flatMap(x=>publisher?x.split(/\s+\/\s+|\s+·\s+/):[x])
 const seen=new Set()
 return names.map(x=>String(display(x.trim())||x.trim()).trim()).filter(x=>{
  const key=x.toLocaleLowerCase('pt-BR')
  if(!key||seen.has(key))return false
  seen.add(key);return true
 })
}
function fitCredits1030(names,width,measure,separator=' · '){
 if(!names.length)return ''
 const full=names.join(separator)
 if(measure(full)<=width)return full
 for(let n=names.length-1;n>0;n--){
  const candidate=names.slice(0,n).join(separator)+' +'+(names.length-n)
  if(measure(candidate)<=width)return candidate
 }
 return '+'+names.length
}
function collectionCredit1030(group,members,item,display){
 const m=group.m,selected=item&&item.m.type!=='collection'?item.m:null
 // Nunca atribuir a uma obra sem créditos a autoria de outro volume.
 const authors=selected?authorsOf(selected.creator).length?selected.creator:m.creator:
  authorsOf(m.creator).length?m.creator:members.flatMap(x=>authorsOf(x.m.creator))
 const publisher=selected?selected.publisher||m.publisher:
  m.publisher||members.flatMap(x=>creditNames1030(x.m.publisher,undefined,true))
 return {authors:creditNames1030(authors,display),publishers:creditNames1030(publisher,undefined,true)}
}
const creditObservers1030=new WeakMap()
// Leia as dimensões de todos os cards antes de alterar a geometria de qualquer um.
const creditQueues1032=new WeakMap()
let creditBatchCache1030=null
function flushCredits1032(readers){
 if(!readers.length)return
 const prevCache=creditBatchCache1030
 creditBatchCache1030=new Map()
 try{
  const writes=[]
  for(const read of readers)writes.push(read())
  for(const write of writes)write()
 }finally{
  creditBatchCache1030=prevCache
 }
}
function queueCredit1032(host,read){
 const doc=host.ownerDocument,win=doc?.defaultView
 if(!win?.queueMicrotask){read()();return}
 let pending=creditQueues1032.get(doc)
 if(!pending){
  pending=new Map()
  creditQueues1032.set(doc,pending)
  win.queueMicrotask(()=>{
   creditQueues1032.delete(doc)
   const readers=[]
   for(const [el,measure] of pending)if(el.isConnected)readers.push(measure)
   flushCredits1032(readers)
  })
 }
 pending.set(host,read)
}
const creditLastWidth1030=new WeakMap()
function observeCredit1030(el,refresh){
 const doc=el.ownerDocument,win=doc?.defaultView
 if(!win?.ResizeObserver)return
 let state=creditObservers1030.get(doc)
 if(!state){
  const callbacks=new WeakMap()
  const observer=new win.ResizeObserver(entries=>{
   const readers=[]
   for(const entry of entries){
    const target=entry.target
    if(!target.isConnected){observer.unobserve(target);callbacks.delete(target);creditLastWidth1030.delete(target);continue}
    const w=Math.round(entry.contentRect?.width??target.clientWidth)
    if(w>0&&creditLastWidth1030.get(target)===w)continue
    const read=callbacks.get(target)
    if(read)readers.push(read)
   }
   flushCredits1032(readers)
  })
  state={observer,callbacks};creditObservers1030.set(doc,state)
 }
 state.callbacks.set(el,refresh);state.observer.observe(el)
}
const creditCanvases1030=new WeakMap()
function creditMeasure1030(el){
 const doc=el.ownerDocument
 let ctx=creditCanvases1030.get(doc)
 if(!ctx){ctx=doc.createElement('canvas').getContext('2d');if(ctx)creditCanvases1030.set(doc,ctx)}
 if(!ctx)return text=>text.length*7
 const cacheKey=creditBatchCache1030&&!el.style?.fontSize&&!el.style?.fontWeight&&!el.style?.fontFamily?el.tagName+'|'+el.className:null
 let spec=cacheKey?creditBatchCache1030.get(cacheKey):null
 if(!spec){
  const style=doc.defaultView?.getComputedStyle(el)
  if(!style)return text=>text.length*7
  ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ')
  spec={font:ctx.font,spacing:parseFloat(style.letterSpacing)||0}
  if(cacheKey)creditBatchCache1030.set(cacheKey,spec)
 }
 const {font,spacing}=spec
 return text=>{ctx.font=font;return Math.ceil(ctx.measureText(text).width+Math.max(0,text.length-1)*spacing)+1}
}
const creditTips1030=new WeakMap()
// O Obsidian já exibe aria-label. title abriria uma segunda caixa do navegador.
// Leia a geometria apenas na interação, nunca durante a escrita em lote dos cards.
function clippedText1031(el){
 return !!el&&(el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight)
}
function overflowHint1031(el,full,textEl=el){
 const refresh=()=>{
  const label=typeof textEl==='function'?textEl():textEl
  const text=String(typeof full==='function'?full():full).trim()
  const hidden=label?.hidden||label?.getClientRects?.().length===0
  if(text&&label&&(hidden||label.textContent.trim()!==text||clippedText1031(label)||label!==el&&clippedText1031(el)))el.setAttribute('aria-label',text)
  else el.removeAttribute('aria-label')
 }
 el.addEventListener('pointerover',refresh)
 el.addEventListener('focus',refresh)
}
function creditTooltip1030(el){
 let touch=false
 // +N é calculado pelo baralho. Confira também o corte físico de um nome único.
 const current=()=>{
  const text=el.textContent
  const full=el.getAttribute('aria-label')
  if(full&&full!==text)return full
  if(text&&clippedText1031(el)){el.setAttribute('aria-label',text);return text}
  if(full)el.removeAttribute('aria-label')
  return ''
 }
 el.addEventListener('pointerover',current)
 el.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'})
 el.addEventListener('click',e=>{
  if(!touch)return
  touch=false
  const message=current()
  if(!message)return
  e.preventDefault();e.stopPropagation()
  const doc=el.ownerDocument,win=doc.defaultView
  creditTips1030.get(doc)?.()
  const tip=doc.createElement('div');tip.className='ph-creditTip1030';tip.setAttribute('role','tooltip')
  tip.textContent=message;doc.body.appendChild(tip)
  const a=el.getBoundingClientRect(),b=tip.getBoundingClientRect()
  tip.style.left=Math.max(8,Math.min(a.left,win.innerWidth-b.width-8))+'px'
  tip.style.top=Math.max(8,a.bottom+b.height+8>win.innerHeight?a.top-b.height-5:a.bottom+5)+'px'
  const close=()=>{tip.remove();clearTimeout(timer);doc.removeEventListener('pointerdown',close,true);doc.removeEventListener('scroll',close,true);creditTips1030.delete(doc)}
  const timer=setTimeout(close,4500)
  creditTips1030.set(doc,close);doc.addEventListener('pointerdown',close,true);doc.addEventListener('scroll',close,true)
 })
}
function setCreditText1030(el,names,width,separator,measure,tail=[],keepFirst=false){
 const full=[names.join(separator),...tail].filter(Boolean).join(' · ')
 let next=width>0?fitCredits1030(names,width,measure,separator):names.join(separator)
 if(keepFirst&&names.length&&next==='+'+names.length)next=firstCredit1031(names)
 for(const part of tail){
  const candidate=[next,part].filter(Boolean).join(' · ')
  if(width>0&&measure(candidate)>width)break
  next=candidate
 }
 if(el.textContent!==next)el.textContent=next
 if(full&&next!==full)el.setAttribute('aria-label',full);else el.removeAttribute('aria-label')
}
function creditLine1030(el,initial=[],separator=' · ',tail=[]){
 el.addClass('creditFit1030');creditTooltip1030(el)
 const inline=el.classList.contains('creditInline1030'),host=inline?el.parentElement:el
 let names=[]
 const refresh=()=>{
  let width=host.clientWidth
  if(width>0)creditLastWidth1030.set(host,Math.round(width))
  if(inline&&width){
   const siblings=[...host.children].filter(x=>x!==el&&!x.hidden)
   width=Math.max(1,width-siblings.reduce((sum,x)=>sum+x.getBoundingClientRect().width,0)-siblings.length*6)
  }
  const measure=creditMeasure1030(el)
  return ()=>{
   if(inline&&width)el.style.maxWidth=width+'px'
   setCreditText1030(el,names,width,separator,measure,tail)
  }
 }
 const update=value=>{
  names=value||[];el.hidden=!names.length&&!tail.length
  creditLastWidth1030.delete(host)
  queueCredit1032(host,refresh)
 }
 observeCredit1030(host,refresh);update(initial);return update
}
// A autoria tem prioridade, mas não pode reduzir a empresa a um contador sem nome.
function firstCredit1031(names){
 return names.length?names[0]+(names.length>1?' +'+(names.length-1):''):''
}
function creditPairLayout1031(names,studios,width,ma,mp){
 const a=names.length?ma(firstCredit1031(names)):0,p=studios.length?mp(firstCredit1031(studios)):0
 const both=!!(names.length&&studios.length),gap=both?6:0
 const stack=both&&a+p+gap>width
 if(stack||!both)return {stack,ab:width,pb:width,aw:width,wrapA:a>width,wrapP:p>width}
 const space=Math.max(1,width-gap),ab=Math.max(1,space-p),aw=Math.min(ab,ma(fitCredits1030(names,ab,ma)))
 return {stack:false,ab,pb:Math.max(1,space-aw),aw,wrapA:false,wrapP:false}
}
function creditPair1030(row,author,publisher,initial){
 row.addClass('creditPair1030')
 for(const el of [author,publisher]){el.addClass('creditFit1030');creditTooltip1030(el)}
 let names=[],studios=[]
 const refresh=()=>{
  const width=row.clientWidth,ma=creditMeasure1030(author),mp=creditMeasure1030(publisher)
  if(width>0)creditLastWidth1030.set(row,Math.round(width))
  const layout=width&&creditPairLayout1031(names,studios,width,ma,mp)
  return ()=>{
   if(!layout){
    setCreditText1030(author,names,0,' · ',ma);setCreditText1030(publisher,studios,0,' / ',mp);return
   }
   const {stack,ab,pb,aw,wrapA,wrapP}=layout
   row.classList.toggle('creditStack1031',stack)
   author.classList.toggle('creditWrap1031',wrapA);publisher.classList.toggle('creditWrap1031',wrapP)
   author.style.maxWidth=aw+'px';publisher.style.maxWidth=pb+'px'
   setCreditText1030(author,names,ab,' · ',ma,[],true);setCreditText1030(publisher,studios,pb,' / ',mp,[],true)
  }
 }
 const update=credits=>{
  names=credits.authors;studios=credits.publishers
  author.hidden=!names.length;publisher.hidden=!studios.length;row.hidden=!names.length&&!studios.length
  creditLastWidth1030.delete(row)
  queueCredit1032(row,refresh)
 }
 observeCredit1030(row,refresh);update(initial);return update
}
function deck700(core,card,pile,front,members,edition,cover,signal,fallback,onFront,onCredit){
 onCredit?.(front)
 const shelf=!edition&&typeof onFront==='function'
 if(!card||!pile||!members.length||!shelf&&(front?.noAutoArt1026||front?.manualArt1026&&!coverFile281(core.app,front)))return
 if(members.length>1)pile.setAttribute('aria-description',members.length+(edition?' edições':' obras'))
 const products=members.every(x=>product570(x.m.format))
 if(products&&members.length>1&&members.some(x=>coverFile281(core.app,x)))pile.addClass('productStack574')
 const available=x=>coverFile281(core.app,x),seen=new Set(),items=[]
 // Na Estante cada ficha ocupa uma posição, mesmo com imagem repetida ou ausente.
 for(const x of members){
  if(shelf){items.push(x);continue}
  const f=available(x)
  if(f&&!seen.has(f.path)){items.push(x);seen.add(f.path)}
 }
 const first=available(front)
 if(items.length<2&&(!first||edition||!onFront||front.m.type==='collection')){
  if(products&&members.length>1&&!items.length)fallback?.(pile,layers281(front,members,x=>!!available(x)))
  return
 }
 if(!first){
  front=items[0]
  const slot=pile.querySelector('.ph-art')
  if(!slot)return
  slot.empty();cover(slot,front)
 }
 let offset=shelf?items.findIndex(x=>x===front||x.f?.path&&x.f.path===front.f?.path):
  first?items.findIndex(x=>available(x).path===first.path):0
 if(offset<0){items.unshift(front);offset=0}
 else if(front.m.type!=='collection')items[offset]=front
 // O filtro pode excluir a capa representativa. Só defina a geometria após
 // incluir a frente na lista efetiva; uma camada extra exige sobreposição.
 const single=items.length<2
 const layers=[pile.querySelector('.ph-art')],shape=layers[0]?.dataset.artShape270
 if(!layers[0])return
 if(!single){
  if(products&&items.some(available))pile.addClass('productStack574')
  pile.addClass('stack162');pile.addClass('deck701');pile.dataset.artShape270=artShape270(shape)
  pile.style.setProperty('animation','none','important')
  pile.style.pointerEvents='none'
 }
 const view=pile.ownerDocument?.defaultView||globalThis,media=view.matchMedia?.('(prefers-reduced-motion: reduce)')
 let timer,turns=[],active=false,cursor=offset,observer,serial=0
 // Product layers rotate through the three original productStack574 positions.
 const poses=products?['translate(0%,5%) rotate(0deg) scale(.84)','translate(-19%,-12%) rotate(-10deg) scale(.54)','translate(19%,-12%) rotate(10deg) scale(.54)']:null
 const shelfGroup=shelf&&!products&&card.classList.contains('groupCard209')
 if(shelfGroup)pile.addClass('shelfDeck1029')
 const fullSize=shelfGroup||pile.classList.contains('ph-boxArt1023')
 const frontPose=fullSize?'translateY(0%) scale(1)':'translateY(2%) scale(.93)'
 const place=k=>products?poses[k]:!k?frontPose:'translate('+((k===1?1:-1)*(active?4.4:3.4))+'%,-1%) rotate('+((k===1?1:-1)*(active?7:5))+'deg) scale('+(fullSize ? .97 : .90)+')'
 function set(layer,i){
  if(layer.index700===i)return
  layer.empty();cover(layer,items[i],shape);layer.index700=i
  const img=layer.querySelector('img')
  if(img&&!shelf)img.addEventListener('error',()=>{layer.style.visibility='hidden';layer.bad700=true},{once:true})
 }
 function position(layer,k){
  layer.style.setProperty('z-index',String(4-k),'important')
  layer.style.transform=place(k)
  if(products){
   layer.style.opacity=k?'.72':'1'
   layer.setAttribute('aria-hidden',String(k!==0))
  }
 }
 function notifyFront(){
  if(active){card.setAttribute('data-theme-tip-live902',layers[0]?.getAttribute('data-theme-tip443')||'')}else card.removeAttribute('data-theme-tip-live902')
  onFront?.(single?front:items[cursor],active)
  onCredit?.(single?front:items[cursor])
 }
 function draw(skip){
  if(single){notifyFront();return}
  layers.forEach((layer,k)=>{
   layer.style.setProperty('transition',products||media?.matches?'none':'transform 300ms cubic-bezier(.22,.7,.25,1)','important')
   position(layer,k)
   layer.style.setProperty('animation','none','important')
   const i=(cursor+k)%items.length
   if(layer!==skip&&layer.index700!==i){layer.style.visibility='';layer.bad700=false;set(layer,i)}
  })
  notifyFront()
 }
 layers[0].index700=cursor
 while(layers.length<Math.min(3,items.length))layers.push(pile.createDiv({cls:'ph-art'}))
 draw()
 function stop(){
  if(!active)return
  active=false;serial++;clearTimeout(timer);turns.forEach(a=>a.cancel());turns=[];observer?.disconnect()
  pile.ownerDocument?.removeEventListener('visibilitychange',stop);view.removeEventListener?.('blur',stop)
  media?.removeEventListener?.('change',stop);signal?.removeEventListener('abort',stop)
  cursor=offset
  const original=layers.findIndex(x=>x.index700===offset)
  if(original>0)layers.unshift(...layers.splice(original))
  draw()
 }
 async function step(){
  const ticket=serial
  if(!active||!pile.isConnected||pile.ownerDocument.hidden||media?.matches)return stop()
  const lead=layers[0],img=lead.querySelector('img')
  if(!img||lead.bad700||!img.naturalWidth||!shelf&&img.src.startsWith('data:image/svg'))return stop()
  let attempts=0
  while(attempts++<items.length-1){
   const next=layers[1],target=next.querySelector('img')
   try{if(target?.decode)await target.decode()}catch{}
   if(serial!==ticket||!active)return
   if(shelf&&target?.src.startsWith('data:image/svg')&&!target.naturalWidth){
    try{await target.decode()}catch{}
    if(serial!==ticket||!active)return
   }
   if(target?.naturalWidth&&!next.bad700&&(shelf||!target.src.startsWith('data:image/svg')))break
   const id=next.index700;items.splice(id,1);if(id<cursor)cursor--;if(id<offset)offset--
   if(items.length<2)return stop()
   for(const l of layers)if(l.index700>=id)l.index700=l.index700===id?-1:l.index700-1
   if(layers.length>items.length)layers.pop().remove()
   draw()
  }
  if(layers[1]?.bad700||!layers[1]?.querySelector('img')?.naturalWidth)return stop()
  // Move the complete cover including its clipping mask and shadow.
  const count=layers.length
  const out='translate(25%,1%) rotate(7deg) scale('+(fullSize ? 1 : .93)+')'
  const back=place(count-1)
  turns=layers.map((layer,k)=>{
   layer.style.setProperty('transition','none','important')
   const frames=k?[
    {transform:place(k),easing:'cubic-bezier(.25,.58,.25,1)'},
    {transform:place(k-1),offset:.64},
    {transform:place(k-1)}
   ]:[
    {transform:place(0),opacity:1,easing:'cubic-bezier(.42,0,.25,1)'},
    {transform:out,opacity:1,offset:.34,easing:'ease-in-out'},
    {transform:out+' translateX(2%)',opacity:0,offset:.5},
    {transform:back,opacity:0,offset:.51,easing:'ease-out'},
    {transform:back,opacity:1}
   ]
   if(!products)return layer.animate(frames,{duration:560,fill:'both'})
   // Slide the foreground out on the right as the left item moves forward.
   // Only the retiring layer changes its image, behind the new foreground.
   const slide=k===0?[
    {transform:place(0),opacity:1},
    {transform:'translate(21%,0%) rotate(8deg) scale(.70)',opacity:.9,offset:.39},
    {transform:'translate(22%,-6%) rotate(10deg) scale(.59)',opacity:items.length>count ? .38 : .76,offset:.5},
    {transform:back,opacity:.72}
   ]:k===1?[
    {transform:place(1),opacity:.72},
    {transform:'translate(-12%,2%) rotate(-5deg) scale(.77)',opacity:1,offset:.5},
    {transform:place(0),opacity:1}
   ]:[
    {transform:place(2),opacity:.72},
    {transform:'translate(0%,-19%) rotate(0deg) scale(.50)',opacity:.62,offset:.49},
    {transform:place(1),opacity:.72}
   ]
   return layer.animate(slide,{duration:560,fill:'both',easing:'ease-in-out'})
  })
  const turn=turns[0]
  function tick(){
   if(ticket!==serial)return
   if(turn.currentTime<280&&turn.playState!=='finished'){view.requestAnimationFrame(tick);return}
   cursor=(cursor+1)%items.length;layers.push(layers.shift())
   layers.forEach(position)
   notifyFront()
   if(items.length>count){
    lead.style.visibility='';lead.bad700=false
    set(lead,(cursor+count-1)%items.length)
   }
   turn.finished.then(()=>{
    if(ticket!==serial)return
    turns.forEach(a=>a.cancel());turns=[];draw()
    timer=setTimeout(step,940)
   },()=>{})
  }
  view.requestAnimationFrame(tick)
 }
 card.addEventListener('pointerenter',e=>{
  if(active||e.pointerType!=='mouse'||core.settings.motion700===false||media?.matches||!layers[0].animate||signal?.aborted)return
  active=true;draw()
  if(view.IntersectionObserver){observer=new view.IntersectionObserver(entries=>{if(!entries[0]?.isIntersecting)stop()});observer.observe(card)}
  pile.ownerDocument.addEventListener('visibilitychange',stop);view.addEventListener?.('blur',stop)
  media?.addEventListener?.('change',stop);signal?.addEventListener('abort',stop,{once:true})
  if(!single)timer=setTimeout(step,600)
 })
 for(const name of ['pointerleave','pointercancel'])card.addEventListener(name,stop)
 card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')stop()})
}
function memberTitle707(group,members,item,title){
 if(!item||item.m.type==='collection')return title(group)
 return title(item)
}
function collectionTitle707(card,group,members,title){
 const original=title(group)
 let label,current,fade,hovering=false
 return (item,active)=>{
  // In the collection list the heading is created after the deck.
  if(!active&&!hovering)return
  if(active&&hovering&&current===item)return
  const entering=active&&!hovering
  hovering=active;current=item
  label??=card.querySelector('.copy158 strong')||card.querySelector('.p11-grouphead strong')
  if(!label)return
  const next=active?memberTitle707(group,members,item,title):original
  fade?.cancel();fade=null
  if(label.textContent===next)return
  const show=()=>{
   if(next===original)label.style.removeProperty('-webkit-line-clamp')
   else label.style.setProperty('-webkit-line-clamp','4')
   label.textContent=next
   if(label.animate&&!label.ownerDocument?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    fade=label.animate([{opacity:0},{opacity:1}],{duration:125,easing:'ease-out'})
  }
  if(!entering||!label.animate){show();return}
  const out=fade=label.animate([{opacity:1},{opacity:0}],{duration:100,easing:'ease-in',fill:'forwards'})
  out.onfinish=()=>{
   if(fade!==out)return
   out.cancel();show()
  }
 }
}
function editionTitle706(card,title){
 const label=card.querySelector('.copy158 strong')
 if(!label)return
 let last
 return item=>{
  if(!item||item===last)return
  last=item
  const text=title(item)
  if(label.textContent!==text)label.textContent=text
 }
}



const style700='.ed700{display:grid;gap:9px;margin:12px 0;font-size:12px;min-width:0}.ed700 label{display:grid;gap:3px;color:var(--text-muted);min-width:0}.ed700 :is(select,input:not([type=checkbox]),textarea){width:100%;min-width:0}.ed700 .bar700{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.ed700 .bar700 button{height:auto;min-height:31px;font-size:12px;white-space:normal}.ed700 .strip700{display:flex;gap:6px;overflow-x:auto;padding:2px}.ed700 .strip700 button{display:flex;align-items:center;gap:8px;flex:none;width:176px;height:auto;min-height:72px;white-space:normal;text-align:left;justify-content:start;padding:5px;font-size:11px;line-height:1.4;background:transparent;border:1px solid var(--background-modifier-border)}.ed700 .strip700 .chosen700{border-color:#72b8a9;color:#86c9b9}.ed700 img{width:42px;height:60px;object-fit:cover;border-radius:3px}.ed700 .case700{padding:10px;display:grid;gap:7px;border:1px solid var(--background-modifier-border);border-radius:6px;overflow-wrap:anywhere}.ed700 small{color:var(--text-muted);font-size:11.5px}.ed700 .issues700{max-height:40vh;overflow:auto;display:grid;gap:8px}'
function shell700(core,title){
 const d=new Modal(core.app);utility618(d);d.titleEl.setText(title.split(' · ').map((v,i)=>i?v:present(v)).join(' · '))
 d.titleEl.style.cssText='text-align:center;width:100%;padding-inline:24px;box-sizing:border-box;font-size:15px;font-weight:600'
 d.contentEl.createEl('style',{text:style700+design702});d.box=d.contentEl.createDiv({cls:'ed700 ed702'});d.open();return d
}
const go700=fn=>async()=>{try{await fn()}catch(e){new Notice(e.message||String(e))}}
function thumb700(core,host,x){
 const f=coverFile281(core.app,x)
 if(f){const img=panelImage(host);img.alt=x.m.title;img.loading='lazy';img.src=core.app.vault.getResourcePath(f)}
}
function compare700(core,box,x){
 const m=x.m,line=box.createDiv({cls:'bar700 ref702'})
 thumb700(core,line,x)
 const copy=line.createDiv();copy.style.flex='1 1 140px'
 copy.createEl('strong',{text:m.title})
 copy.createDiv({text:[m.publisher,String(m.release||'').slice(0,4),m.language,m.isbn].filter(Boolean).join(' · ')})
 copy.createDiv({text:[m.owned?'Tenho':wish25(m)?'Wishlist':'Sem aquisição',m.total?m.total+' pág.':'',m.status,m.rating?m.rating+' ★':'',m.finished||m.date,core.settings.stars12?.some(([p])=>p===x.f.path)?'★ Favorito':''].filter(Boolean).join(' · ')})
 if(m.review){const more=copy.createEl('details');more.createEl('summary',{text:m.reviewTitle||'Resenha'});more.createEl('small',{text:m.review})}
}
function undoButton700(core,host,done){
 const undo=()=>restore260(core,false,()=>{core.refresh();done?.()})
 if(host.classList.contains('foot702'))command702(host,'undo-2','Desfazer Último Lote',undo)
 else button(host,'Desfazer Último Lote',undo)
}
function confirm700(core,title,detail,changes,done){
 const d=shell700(core,title),box=d.box
 box.createDiv({text:detail})
 for(const c of changes)box.createEl('small',{text:(c.before===null?'Criar · ':'Atualizar · ')+c.path})
 const bar=box.createDiv({cls:'bar700'}),yes=button(bar,'Confirmar',go700(async()=>{
  if(yes.disabled)return
  yes.disabled=true
  try{await commit260(core,changes);d.close();done?.();core.refresh();new Notice('Alterações salvas. Desfazer disponível em Edições.')}finally{yes.disabled=false}
 }),true)
 button(bar,'Cancelar',()=>d.close())
}
function rootList700(set){return [set.root,...set.list.filter(x=>x!==set.root)]}
function linkDialog700(core,first,other,done){
 const src=core.rows(),idx=index700(src),set=idx.by.get(first.f.path),base=set?.root||first,owner=identities240(src)
 const dlg=shell700(core,'Vincular edições'),box=dlg.box
 const top=box.createDiv({cls:'top702'})
 top.createEl('strong',{text:'A · Obra de referência'})
 if(!set&&!other)command702(top,'plus','Nova edição',()=>create702(core,base,dlg),'main702')
 compare700(core,box,base)
 const search=formField(box,'B · Edição a vincular','')
 search.placeholder='Buscar título, autoria, editora ou ISBN'
 const candidates=src.filter(x=>x.f.path!==base.f.path&&printed700(x.m)&&x.m.format===base.m.format&&owner(x.m)===owner(base.m)&&!x.m.work700)
 const key=m=>norm30(m.title).split(/\s+[-–—·]\s+|:\s+/)[0]
 const score=m=>4*Number(key(m)===key(first.m))+Number(!!m.creator&&norm30(m.creator)===norm30(first.m.creator))
 candidates.sort((a,b)=>score(b.m)-score(a.m)||String(a.m.title).localeCompare(String(b.m.title),'pt-BR'))
 let seq=0
 const choices=box.createDiv({cls:'issues700'}),preview=box.createDiv({cls:'ed700'})
 const choose=go=>go700(async()=>{
  const ticket=++seq
  const rows=await readSet700(core,[...(set?rootList700(set):[base]),go])
  if(seq!==ticket)return
  checkSet700(rows,src)
  preview.empty();choices.empty();compare700(core,preview,go)
  command702(preview,'search','Escolher outra edição',()=>{search.oninput();search.focus()})
  const opt={},flags=[],r=rows.at(-1),two=[rows[0],r]
  for(const [k,t] of [['rating','Nota vigente'],['review','Resenha geral'],['tags','Temas manuais']]){
   const values=two.map(({m})=>k==='tags'?rawManualThemes330(m).join(', '):k==='review'&&m.review?[m.reviewTitle,m.review].filter(Boolean).join(' · '):m[k])
   const differ=k==='review'?!sameReview1042(two[0].m,two[1].m):values[0]!==values[1]
   if(values.every(Boolean)&&differ)opt[k]=formField(preview,t,'',[['','Escolha uma opção'],['0','A · '+String(values[0]).slice(0,80)],['1','B · '+String(values[1]).slice(0,80)]])
  }
  const starred=x=>!!core.settings.stars12?.some(([p,k])=>p===x.f.path&&k==='work')
  const fav=starred(base)!==starred(go)?formField(preview,'Favorito da obra','',[['','Escolha'],['1','Sim'],['0','Não']]):null
  for(const [i,x] of two.entries()){
   const ev=history(x.body).filter(real700)
   flags.push(ev.length)
   if(ev.length)preview.createEl('small',{text:(i?'B':'A')+' · '+ev.map(e=>[e.date,e.status,e.data.n!=null?e.data.n+' pág.':'',e.text].filter(Boolean).join(' · ')).join(' / ')})
  }
  const mode=flags.every(Boolean)?formField(preview,'Leituras encontradas','',[['','Comparar e escolher'],['keep','Manter leituras distintas'],['same','Mesma leitura · usar sessões de A e arquivar as de B']]):null
  preview.createEl('small',{text:'A obra passa a ter uma avaliação e uma posição na coleção. A aquisição de cada edição é preservada. Confira se o conteúdo é equivalente.'})
  button(preview,'Revisar vínculo',go700(async()=>{
   ensure700([...Object.values(opt),mode,fav].every(el=>!el||el.value!==''),'Resolva os conflitos antes de continuar.')
   const copy=rows.map(x=>({...x,m:JSON.parse(JSON.stringify(x.m))}))
   const pick=k=>opt[k]?.value==='1'?rows.length-1:0
   link700(copy,src,{resolve:true,same:mode?.value==='same',rating:pick('rating'),review:pick('review'),themes:pick('tags')})
   if(fav&&starred(base)!==!!+fav.value)copy[0].prefs261={favoriteBefore:starred(base),favoriteAfter:!!+fav.value}
   confirm700(core,'Vincular como edições',label700(copy[0].m)+' · '+copy.length+' edições · '+(copy[0].m.rating||'Sem nota')+' · '+(mode?.value==='same'?'Uma leitura compartilhada':'Históricos preservados'),changes700(copy),()=>{dlg.close();done?.()})
  }),true)
 })
 search.oninput=()=>{
  seq++;choices.empty();preview.empty();choices.scrollTop=0
  const q=norm30(search.value),digits=q.replace(/[^0-9x]/g,'')
  const matches=candidates.filter(({m})=>norm30([label700(m),m.creator,m.original,m.aliases].join(' ')).includes(q)||(digits.length>=4&&norm30(m.isbn).replace(/[^0-9x]/g,'').includes(digits)))
  let start=0
  function append(){
   for(const x of matches.slice(start,start+30))tile702(core,choices,x,[x],choose(x))
   start+=30
   if(start<matches.length){const more=command702(choices,'chevron-down','Ver mais',()=>{more.remove();append()})}
  }
  append()
  if(!choices.childElementCount)choices.createEl('small',{text:'Nenhuma ficha compatível.'})
 }
 if(other)choose(other)();else search.oninput()
 if(!set&&!other)undoButton700(core,box.createDiv({cls:'foot702'}),()=>{dlg.close();done?.()})
}
function create702(core,root,d){
 const a=new Entry(core,'obra');a.seed1516={title:root.m.title,creator:root.m.creator,format:root.m.format,partner240:root.m.partner240===true}
 a.addEdition700=root;d.close();a.open()
}
const coverQueue704=new WeakMap()
function favorite704(core,set,id){
 const root=set.root
 const task=(coverQueue704.get(core)||Promise.resolve()).catch(()=>{}).then(async()=>{
  await core.app.fileManager.processFrontMatter(root.f,m=>{
   ensure700(m.work700===root.m.work700&&m.rev700===root.m.rev700&&Array.isArray(m.hub700)&&(!id||m.hub700.includes(id)),'O vínculo mudou. Reabra a ficha.')
   if(id)m.pin700=id;else delete m.pin700
  })
  core.refresh()
 })
 coverQueue704.set(core,task)
 return task
}
function select700(core,x,set,done){
 if(!set)return linkDialog700(core,x,null,done)
 const d=shell700(core,'Gerenciar Edições'),box=d.box,root=set?.root||x
 box.addClass('manage704')
 const finish=()=>{d.close();done?.()}
 const bar=box.createDiv({cls:'row702'})
 command702(bar,'link','Vincular existente',()=>linkDialog700(core,root,null,finish),'main702')
 command702(bar,'plus','Nova edição',()=>create702(core,root,d))
 if(set){
  const target={value:x.m.edition700},grid=box.createDiv({cls:'strip700'}),cards=[]
  for(const y of set.list){
   cards.push(tile702(core,grid,y,set.list,go700(async()=>{
    target.value=y.m.edition700
    cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(set.list[i]===y)))
    await favorite704(core,set,target.value)
   }),target.value===y.m.edition700,root.m))
  }
  box.createDiv({cls:'divider704',text:'Edição Selecionada'})
  const action=box.createDiv({cls:'row702'})
  const selected=()=>set.list.find(x=>x.m.edition700===target.value)
  command702(action,'pencil','Editar Edição',()=>{d.close();new Entry(core,'work',selected().f).open()})
  command702(bar,'book','Editar Obra',()=>{d.close();new Entry(core,'work',root.f).open()})
  command702(bar,'book-open','Leituras',go700(()=>reading700(core,set,finish)))
  command702(action,'unlink','Desvincular',go700(async()=>{
   const list=await readSet700(core,rootList700(set))
   const t=list.find(r=>r.m.edition700===target.value)
   const u=shell700(core,'Separar edição'),pane=u.box
   compare700(core,pane,t)
   const dest=formField(pane,'Registros posteriores que usaram esta edição','keep',[['keep','Manter na obra'],['move','Levar para a edição separada']])
   pane.createDiv({text:'As sessões anteriores voltam às fichas de origem. A nota e a resenha atuais ficam na obra. A edição recupera os dados anteriores ao vínculo.'})
   button(pane,'Revisar',go700(async()=>{
    const files=list.map(r=>({...r,m:JSON.parse(JSON.stringify(r.m))})),target=files[list.indexOf(t)]
    if(target===files[0])transfer700(files)
    unlink700(files,target,dest.value==='move')
    confirm700(core,'Confirmar separação',files.map(r=>r.m.title+' · '+history(r.body).filter(real700).length+' registros · '+(r.m.rating||'Sem nota')).join(' / '),changes700(files),()=>{u.close();finish()})
   }))
  }),'warn702')
 }else compare700(core,box,root)
 const footer=box.createDiv({cls:'foot702'})
 command702(footer,'wand-sparkles','Capa Automática',go700(async()=>{await favorite704(core,set,null);finish()}))
 undoButton700(core,footer,finish)
}
function transfer700(list){
 const [a,b]=list,fields=shared700.concat(['hub700','origins700','pin700','active700','used700','positions700','operations700'])
 const old={...b.m}
 copy700(b.m,a.m,fields);copy700(a.m,old,fields)
 const A=splitEvents700(a),B=splitEvents700(b)
 b.body=join700(B.prefix,[...B.events,...A.events.filter(real700)])
 a.body=join700(A.prefix,A.events.filter(e=>!real700(e)))
 list[0]=b;list[1]=a
}
async function reading700(core,set,done){
 const [r]=await readSet700(core,[set.root]),{prefix,events}=splitEvents700(r)
 const d=shell700(core,'Leituras · '+r.m.title),box=d.box,groups=new Map()
 for(const e of events.filter(real700)){
  if(!groups.has(e.data.read700))groups.set(e.data.read700,[])
  groups.get(e.data.read700).push(e)
 }
 if(!groups.size){box.createDiv({text:'Nenhuma leitura registrada.'});return}
 const filter=formField(box,'Histórico por edição','',[['','Toda a obra'],...set.list.map(w=>[w.m.edition700,label700(w.m)])])
 const host=box.createDiv({cls:'issues700'}),items=[]
 for(const [id,ev] of groups){
  const row=host.createDiv({cls:'case700'})
  row.createEl('strong',{text:ev.map(e=>e.date).sort().filter((v,i,a)=>!i||i===a.length-1).join(' — ')})
  row.createEl('small',{text:ev.map(e=>[e.status,e.data.n!=null?e.data.n+' pág.':'',e.text].filter(Boolean).join(' · ')).join(' / ')})
  const used=new Set(ev.flatMap(e=>[e.data.edition700,...e.data.with700||[]]).filter(Boolean))
  const controls=set.list.map(x=>{
   const label=row.createDiv({cls:'bar700'}),b=check343(label);b.checked=used.has(x.m.edition700)
   thumb700(core,label,x);label.createEl('span',{text:label700(x.m)})
   return [b,x.m.edition700]
  })
  items.push({used,controls,ev,row})
 }
 filter.onchange=()=>{for(const i of items)i.row.hidden=!!filter.value&&!i.used.has(filter.value)}
 box.createEl('small',{text:'Sem seleção, a edição fica desconhecida. Cada sessão conserva sua própria paginação.'})
 button(box,'Revisar participação',go700(async()=>{
  for(const {controls,ev,used} of items){
   const ids=controls.filter(([b])=>b.checked).map(([,id])=>id)
   if(ids.length===used.size&&ids.every(id=>used.has(id)))continue
   for(const e of ev){
    if(!ids.includes(e.data.edition700))e.data.edition700=ids.length===1?ids[0]:null
    e.data.with700=ids.filter(k=>k!==e.data.edition700)
   }
  }
  r.body=join700(prefix,events);refresh700(r,events)
  confirm700(core,'Participação nas leituras',items.map(i=>i.ev[0].date+' · '+(i.controls.filter(([b])=>b.checked).map(([,k])=>label700(set.list.find(w=>w.m.edition700===k).m)).join(', ')||'Desconhecida')).join(' / '),changes700([r]),()=>{d.close();done?.()})
 }))
}
const design702=`
.ed702 .top702,.ed702 .foot702{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ed702 .top702 strong,.ed702 .ref702 strong{color:#bc9bee;font-size:13px}
.ed702 .ref702{gap:12px;padding:0 0 12px;border-bottom:1px solid var(--background-modifier-border);color:var(--text-muted);line-height:1.65}
.ed702 .ref702 img{width:54px;height:76px;border-radius:4px}
.ed702 .foot702{justify-content:flex-end;border-top:1px solid var(--background-modifier-border);padding-top:7px}
.ed702 .foot702 button.pd-control{font-size:11px!important;border:0!important;box-shadow:none!important;background:transparent!important;color:var(--text-muted)!important}
.ed702 .foot702 button.pd-control:hover{color:var(--text-normal)!important}
.ed702 .row702 button.cmd702{justify-content:center!important}
.ed702 .issues700 button.tile702{border-color:transparent!important;border-bottom-color:var(--background-modifier-border)!important}
.ed702 .issues700 button.tile702 .pic702,.ed702 .issues700 button.tile702 img{height:62px!important;flex-basis:44px}
.ed702 .issues700 button.tile702{min-height:76px!important}
.ed702 .issues700 button.tile702 .desc702 small:last-child{color:#78bcaa}

.ed702{display:grid;gap:10px;min-width:0;grid-template-columns:minmax(0,1fr);color:var(--text-normal);font-size:12px;line-height:1.45}
.ed702 .strip700,.ed702 .row702{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:8px;min-width:0;overflow:visible;padding:0}
.ed702 .row702{grid-template-columns:repeat(auto-fit,minmax(min(100%,136px),1fr));gap:6px}
.ed702.ed702 button.tile702,.ed702.ed702 button.cmd702{appearance:none!important;display:flex!important;position:relative!important;align-items:center!important;height:auto!important;max-height:none!important;min-height:34px!important;min-width:0!important;margin:0!important;padding:6px 10px!important;gap:8px!important;line-height:1.4!important;white-space:normal!important;box-sizing:border-box!important;border:1px solid var(--background-modifier-border)!important;border-radius:6px!important;background:transparent!important;color:var(--text-normal)!important;font-size:12px!important;box-shadow:none!important;cursor:pointer}
.ed702.ed702 button.tile702{width:100%!important;justify-content:flex-start!important;text-align:left!important;padding:8px!important;gap:12px!important;min-height:90px!important}
.ed702 .issues700{--ink704:#77bba9}
.ed702.ed702 button:is(.tile702,.cmd702):enabled:is(:hover,:focus-visible){background:var(--background-modifier-hover)!important;border-color:var(--ink704,#ac94d6)!important}
.ed702.ed702 button:is(.tile702,.cmd702):enabled:not(.warn702,.main702,[aria-pressed=true]):is(:hover,:focus-visible){color:var(--ink704,#ac94d6)!important}
.ed702.ed702 button.tile702:enabled:is(:hover,:focus-visible) .desc702 :is(strong,small),.ed702.ed702 button.cmd702:enabled:is(:hover,:focus-visible) svg{color:inherit!important}
.ed702.ed702 button[aria-pressed=true].tile702,.ed702.ed702 button.main702{border-color:#72b8a9!important;background:#72b8a90e!important;color:#86c9b9!important}
.ed702 button:focus-visible{outline:2px solid #c1a4ff!important;outline-offset:-3px}
.ed702.ed702 button.warn702{color:#ed9696!important}
.ed702 .cmd702 svg{width:15px;height:15px;display:block}
.ed702 .pic702{flex:0 0 52px;height:74px;display:grid;place-items:center;background:#8881;border-radius:4px;overflow:hidden;color:#b295ea}
.ed702 .pic702 img{width:100%!important;height:74px!important;object-fit:cover;margin:0!important;border-radius:4px}
.ed702 .desc702{display:grid;min-width:0;flex:1;gap:3px;white-space:normal!important;overflow-wrap:anywhere}
.ed702 .desc702 strong{font-size:13px!important;font-weight:600!important;color:inherit!important;line-height:1.35!important}
.ed702 .desc702 small,.ed702 small{font-size:11.5px!important;line-height:1.45!important;color:var(--text-muted);white-space:normal!important}
.ed702 .chosenMark702{width:16px;flex:none;color:#7dc4b4}
.ed702 .chosenMark702 svg{width:16px;height:16px}
.ed702 [aria-pressed=false] .chosenMark702{display:none}
.ed702 .issues700{display:grid;gap:6px;grid-template-columns:minmax(0,1fr);max-height:42vh;overflow:auto;padding-right:3px}
.ed702 .issues700:empty,.ed702 .ed700:empty{display:none}
.ed702 .case700{border-radius:7px;padding:12px;gap:9px}
.ed702 .case700[hidden]{display:none!important}
.ed702 .case700 .bar700{flex-wrap:nowrap;min-height:34px;border-top:1px solid var(--background-modifier-border);padding-top:6px;gap:9px}
.ed702 .case700 .bar700 img{width:30px;height:42px}
.ed702 .case700 .bar700 input{flex-shrink:0}
.ed702 .bar700 button{height:auto!important;min-height:34px!important;max-height:none!important;white-space:normal!important}
.ed702 .ed700{margin:0}
.ed702 label{gap:6px}
.ed702 .note702{padding:8px 10px;border-left:2px solid #ab91d8;overflow-wrap:anywhere;color:var(--text-muted)}
.ed702.ed702 .strip700{gap:20px 9px;padding:10px 1px;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr))}
.ed702.ed702 .strip700 button.tile702{
 --ink704:#ad91e5;display:flex!important;min-height:72px!important;gap:12px!important;padding:0 13px!important;overflow:visible!important;border-radius:9px!important;
 background:linear-gradient(105deg,color-mix(in srgb,var(--ink704) 11%,transparent),transparent 82%),#111012!important;
 border:1px solid color-mix(in srgb,var(--ink704) 24%,#19171b)!important;transition:border-color .2s,background-color .2s}
.ed702.ed702 .strip700 button.tile702[aria-pressed=true]{--ink704:#71bba8;border-color:#71bba890!important}
.ed702.ed702 .strip700 button.tile702:is(:hover,:focus-visible){border-color:var(--ink704)!important}
.ed702.ed702 .strip700 .pic702{flex:0 0 60px;width:60px;height:84px;margin-block:-7px;box-shadow:0 4px 10px #0008;border-radius:4px;transition:transform .25s ease}
.ed702.ed702 .strip700 .pic702 img{width:60px!important;height:84px!important}
.ed702.ed702 .strip700 .desc702{padding-block:9px;gap:3px}
.ed702 .strip700 .desc702 strong{color:var(--text-normal)!important;font-weight:600!important;font-size:13px!important}
.ed702 .strip700 .imprint704{color:var(--ink704);font-size:12px;line-height:1.4}
.ed702.ed702 .strip700 .desc702 small{font-size:11px!important;line-height:1.4!important}
.ed702.ed702 .strip700 .desc702 small:last-child{color:var(--ink704)}
.ed702.ed702.manage704 .row702{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.ed702.manage704 .cmd702{font-weight:500!important}
.ed702.manage704 .cmd702 svg{color:#ad91e5}
.ed702.manage704 .cmd702:is(.main702,.warn702) svg{color:currentColor}
.ed702.manage704 .divider704{display:flex;align-items:center;gap:10px;color:var(--text-muted);font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;margin:5px 0 1px}
.ed702.manage704 .divider704:before,.ed702.manage704 .divider704:after{content:'';height:1px;flex:1;background:var(--background-modifier-border)}
.ed702.manage704{gap:12px;margin:4px 0}
.ed702.manage704 .strip700{padding-block:11px}
@media(hover:hover) and (prefers-reduced-motion:no-preference){.ed702 .tile702:hover .pic702{transform:translateY(-3%) scale(1.06)}}
@media(max-width:430px){.ed702.ed702.manage704 .cmd702{padding-inline:4px!important;gap:4px!important;font-size:11.5px!important}}
.ed702.ed702 .foot702{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.ed702.ed702 .foot702 .cmd702{border-color:transparent!important;color:var(--text-muted)!important;font-size:11.5px!important}
.ed702.ed702.manage704 .strip700 button.tile702{min-height:90px!important}
.ed702.ed702.manage704 .strip700 .pic702{width:68px;flex-basis:68px;height:96px}
.ed702.ed702.manage704 .strip700 .pic702 img{height:96px!important;width:68px!important}

@media(pointer:coarse){.ed702.ed702 button.cmd702{min-height:40px!important}}
`
function command702(host,sym,text,fn,kind=''){
 const b=host.createEl('button',{cls:'cmd702'+(kind?' '+kind:'')});b.type='button';b.onclick=fn
 const icon=b.createEl('span');setIcon(icon,sym)
 b.createEl('span',{text:present(text)});return b
}
function tile702(core,host,x,list,fn,active,group,compact=false){
 const m=x.m,year=String(m.release||'').slice(0,4),title=String(m.title||'').trim()
 const b=host.createEl(fn?'button':'div',{cls:'tile702'})
 if(fn){b.type='button';b.onclick=fn}
 const pic=b.createDiv({cls:'pic702'})
 thumb700(core,pic,x)
 const img=pic.querySelector('img')
 if(img){img.alt='';img.onerror=()=>{img.remove();setIcon(pic,'book-open')}}else setIcon(pic,'book-open')
 const copy=b.createDiv({cls:'desc702'})
 let name=title
 const split=v=>String(v||'').split(/\s+[-–—·−‑]\s+|:\s+/),parts=split(title)
 if(parts.length>1&&list.length>1&&list.every(y=>norm30(split(y.m.title)[0])===norm30(parts[0]))){
  const suffix=parts.slice(1).join(' · ').trim()
  if(suffix&&list.filter(y=>norm30(y.m.title)===norm30(title)).length===1)name=suffix
 }
 const same=list.length>1&&list.every(y=>norm30(y.m.title)===norm30(title))
 if(same)name=[m.publisher,year].filter(Boolean).join(' · ')||title
 if(compact){
  const clash=list.some(y=>y!==x&&norm30(y.m.title)===norm30(title)&&(!same||m.publisher===y.m.publisher&&String(y.m.release||'').slice(0,4)===year))
  if(clash)name+=' · '+(m.isbn||('Ed. '+(list.indexOf(x)+1)))
  copy.createEl('strong',{text:name})
  if(!same&&!clash){
   const imprint=[m.publisher,year].filter(Boolean).join(' · ')
   if(imprint)copy.createEl('span',{cls:'imprint704',text:imprint})
  }
  b.setAttribute('aria-pressed',String(active))
  return b
 }
 copy.createEl('strong',{text:name})
 if(group){
  const notes=[m.translation700,m.credits700,m.notes700].filter(Boolean)
  if(notes.length)copy.createEl('small',{text:notes.join(' · ')})
 }
 const detail=[!same&&m.publisher,!same&&year,m.total&&m.total+' pág.',m.language&&String(m.language).toUpperCase()].filter(Boolean)
 if(group)b.addClass('bound704')
 const duplicate=list.some(y=>y!==x&&norm30(y.m.title)===norm30(title)&&m.publisher===y.m.publisher&&String(y.m.release||'').slice(0,4)===year)
 if(group){
  const imprint=[!same&&m.publisher,!same&&year].filter(Boolean).join(' · ')
  if(imprint)copy.createEl('small',{text:imprint})
  const spec=[m.total&&m.total+' pág.',m.language&&String(m.language).toUpperCase()].filter(Boolean).join(' · ')
  if(spec)copy.createEl('small',{text:spec})
 }else if(detail.length)copy.createEl('small',{text:detail.join(' · ')})
 if((!group||duplicate)&&m.isbn)copy.createEl('small',{text:'ISBN '+m.isbn})
 const meta=[m.owned?'Tenho':wish25(m)?'Wishlist':'',group?.used700?.includes(m.edition700)?'Utilizada':group?'Sem Uso':''].filter(Boolean)
 if(meta.length)copy.createEl('small',{text:meta.join(' · ')})
 if(active!=null){
  b.setAttribute('aria-pressed',String(active))
 }
 return b
}
function strip700(core,root,x,set,p,redraw,action){
 const h=section3(root,'Edições')
 h.addClass('section520')
 const manage=action(h,'sliders-horizontal','Gerenciar edições',()=>select700(core,x,set))
 manage.title='Gerenciar edições'
 manage.style.setProperty('--ph-ink','var(--text-muted)')
 const area=root.createDiv({cls:'ed702 compact703'})
 area.createEl('style',{text:design702})
 const strip=area.createDiv({cls:'strip700'})
 for(const y of set.list){
  const on=x.f.path===y.f.path
  tile702(core,strip,y,set.list,go700(async()=>{
   const pin=favorite704(core,set,y.m.edition700)
   if(!on){p.editionPath700=y.f.path;p.numericScroll313=true;redraw()}
   await pin
  }),on,set.root.m,true)
 }
}


function candidates700(src){
 const rows=src.filter(x=>printed700(x.m)&&!x.m.phExample161)
 const index=index700(src),own=identities240(src),buckets=new Map(),pairs=[],seen=new Set()
 for(const x of rows){
  if(index.bad.has(x)||x.m.work700&&!x.m.hub700)continue
  const m=x.m,keys=[m.title,m.original,...(Array.isArray(m.aliases)?m.aliases:[m.aliases])].filter(Boolean).map(t=>norm30(t).split(/[:–—]/)[0].replace(/[^\p{L}\p{N}]/gu,'')).filter(t=>t.length>=3)
  if(isbnBR(m.isbn))keys.push('isbn'+isbnBR(m.isbn))
  if(m.asin)keys.push('asin'+m.asin)
  for(const key of new Set(keys)){
   const k=[own(m),m.format,key].join('|')
   if(!buckets.has(k))buckets.set(k,[])
   const bucket=buckets.get(k)
   for(const y of bucket){
    const n=y.m,same=!!isbnBR(m.isbn)&&isbnBR(m.isbn)===isbnBR(n.isbn)||!!m.asin&&m.asin===n.asin
    if(!same&&(m.work700&&n.work700||m.volume&&n.volume&&+m.volume!==+n.volume||!authorsOf(m.creator).some(a=>authorsOf(n.creator).map(name177).includes(name177(a)))))continue
    const id=[x.f.path,y.f.path].sort().join('|')
    if(seen.has(id)||m.ignore700?.includes(n.edition700)||n.ignore700?.includes(m.edition700))continue
    seen.add(id)
    const rank=r=>r.m.hub700?100:r.m.status&&r.m.status!==states[2]?10:r.m.rating?5:r.m.owned?1:0
    const [a,b]=rank(x)>=rank(y)?[x,y]:[y,x]
    const conflict=m.rating&&n.rating&&m.rating!==n.rating
    const overlap=m.status!==states[2]&&n.status!==states[2]&&m.date&&n.date
    const kind=same?'Possível duplicata da edição':conflict?'Avaliações conflitantes':overlap?'Comparar leituras':m.publisher!==n.publisher||m.language!==n.language?'Edições diferentes':'Conferir equivalência'
    pairs.push({a,b,kind,same,safe:!same&&!conflict&&!overlap&&!m.work700&&!n.work700&&!b.m.rating&&!b.m.review&&!paths222(b.m).length&&!b.m.started&&!b.m.finished&&b.m.status===states[2]})
   }
   bucket.push(x)
  }
 }
 return {pairs,bad:index.bad}
}
function diagnose700(core,host,src,refresh){
 const {pairs,bad}=candidates700(src)
 if(!pairs.length&&!bad.size)return
 const panel=host.createEl('details',{cls:'ed700'})
 panel.createEl('style',{text:style700})
 panel.createEl('summary',{text:'Possíveis edições da mesma obra · '+(pairs.length+bad.size)})
 const rows=panel.createDiv({cls:'issues700'}),picked=new Set()
 let loaded=false
 panel.ontoggle=()=>{
  if(!panel.open||loaded)return
  loaded=true
  for(const x of bad){
   const row=rows.createDiv({cls:'case700'})
   row.createEl('strong',{text:'Vínculo incompleto · confira a sincronização'})
   compare700(core,row,x)
   button(row,'Revisar vínculo',go700(async()=>{
    const related=src.filter(w=>w.m.work700===x.m.work700&&x.m.work700)
    ensure700(related.length===1,'Há mais de uma ficha. Restaure a versão íntegra ou desfaça o último lote.')
    const [r]=await readSet700(core,[x])
    r.m.orphanBackup700=copy700({},r.m,['work700','rev700','hub700','origins700','pin700','used700','positions700','active700'])
    for(const k of Object.keys(r.m.orphanBackup700))delete r.m[k]
    confirm700(core,'Desfazer vínculo órfão','A ficha ficará independente. Confirme apenas se a sincronização terminou e as demais fichas não existem. Os metadados do vínculo ficarão arquivados.',changes700([r]),refresh)
   }))
  }
  for(const pair of pairs){
   const {a,b,kind,same,safe}=pair,row=rows.createDiv({cls:'case700'})
   const line=row.createDiv({cls:'bar700'})
   if(safe){const cb=check343(line);cb.setAttribute('aria-label','Selecionar '+a.m.title);cb.onchange=()=>cb.checked?picked.add(pair):picked.delete(pair)}
   line.createEl('strong',{text:kind})
   for(const x of [a,b])compare700(core,row,x)
   const actions=row.createDiv({cls:'bar700'})
   if(!same)button(actions,'Comparar e vincular',()=>linkDialog700(core,a,b,refresh))
   button(actions,'Abrir ficha',()=>core.openNative(a.f))
   button(actions,'Manter independentes e ignorar',go700(async()=>{
    const list=await readSet700(core,[a,b])
    for(const r of list)r.m.edition700||=recordId121()
    list[0].m.ignore700=[...new Set([...(list[0].m.ignore700||[]),list[1].m.edition700])]
    confirm700(core,'Ignorar sugestão',label700(a.m)+' / '+label700(b.m),changes700(list),refresh)
   }))
  }
 }
 const bar=panel.createDiv({cls:'bar700'})
 button(bar,'Revisar selecionadas',go700(async()=>{
  ensure700(picked.size,'Selecione pares sem conflitos.')
  const changes=[],used=new Set()
  for(const {a,b} of picked){
   for(const r of [a,b]){ensure700(!used.has(r.f.path),'Selecione pares sem fichas repetidas.');used.add(r.f.path)}
   const list=await readSet700(core,[a,b])
   ensure700(!history(list[1].body).some(real700)&&!core.settings.stars12?.some(([p])=>p===b.f.path),'Revise o histórico ou favorito individualmente.')
   link700(list,src);changes.push(...changes700(list))
  }
  confirm700(core,'Vincular pares compatíveis',picked.size+' pares selecionados. Cada par será uma obra.',changes,refresh)
 }))
 undoButton700(core,bar,refresh)
}



function validate700(p,keys,id){
 keys(p,['schema','op','id','owner','refs','add','rating','overwriteRatings','readings','representative','unlink'])
 id(p.id)
 ensure700(['me','partner'].includes(p.owner),'Informe o perfil.')
 const refs=p.refs||[],fresh=p.add?.works||[],n=refs.length+fresh.length
 ensure700(Array.isArray(refs)&&refs.every(x=>typeof x==='string'&&/^w[a-f0-9]{16}$/.test(x))&&new Set(refs).size===refs.length&&n<=100,'Confira as referências individuais.')
 const ix=i=>ensure700(Number.isInteger(i)&&i>=0&&i<n,'Índice de edição inválido.')
 if('unlink' in p){
  ensure700(p.unlink===true&&refs.length===1&&!p.add&&Object.keys(p).length===6,'Desvincule uma referência por vez.')
  return p
 }
 ensure700(n>=2,'Informe duas ou mais edições.')
 if(p.add){
  keys(p.add,['authors','works'])
  validPack260(JSON.stringify({schema:schema260,authors:[],collections:[],...p.add}))
  for(const w of fresh)ensure700(w.owner===p.owner&&printed700({...w,type:'work'})&&!w.collection&&!w.volume&&!noConsumption570(w)&&!('rating'in w)&&!('favorite'in w),'Use dados editoriais individuais e declare o consumo apenas na obra.')
 }
 if('representative' in p&&p.representative!==null)ix(p.representative)
 if('rating' in p)ensure700(typeof p.rating==='number'&&p.rating>=.5&&p.rating<=5&&Number.isInteger(2*p.rating),'Nota inválida.')
 if('overwriteRatings' in p)ensure700(p.overwriteRatings===true&&!!p.rating,'Substituição de nota inválida.')
 if('readings' in p){
  ensure700(Array.isArray(p.readings)&&p.readings.length<=100,'Confira as leituras.')
  const seen=new Set()
  for(const r of p.readings){
   keys(r,['id','editions','started','finished','consumedYear','consumedMonth','status','progress','records'])
   id(r.id);ensure700(!seen.has(r.id),'Leitura repetida.');seen.add(r.id)
   ensure700(Array.isArray(r.editions)&&new Set(r.editions).size===r.editions.length&&['completed','in_progress','paused','abandoned'].includes(r.status),'Confira as edições e a situação da leitura.')
   r.editions.forEach(ix)
   const sample={...r,format:'Livro',total:1000000};validarConsumo261(sample,msg=>{throw Error(msg)})
   timeline262(sample,date())
  }
 }
 return p
}
function export700(rows,settings){
 const idx=index700(rows)
 if(!idx.sets.length)return {}
 const owner=identities240(rows)
 return {identities700:idx.sets.map(g=>{
  const m=g.root.m
  return {owner:owner(m)?'partner':'me',work:g.id,primary:m.edition700,representative:m.pin700||null,editions:g.list.map(x=>({ref:ref500(x.m,x.f,settings),syncId:assetId820(x.f,x.m,settings),id:x.m.edition700,used:m.used700?.includes(x.m.edition700)||false,position:m.positions700?.[x.m.edition700]??null,translation:x.m.translation700,credits:x.m.credits700})),events:m.events700||[]}
 })}
}
async function plan700(core,p,records,stamp,active){
 const key=hash141(JSON.stringify([p.owner,p.id])),sum=hash141(JSON.stringify(p))
 const own=identities240(records),peer=x=>own(x.m)===(p.owner==='partner')
 const pool=records.filter(x=>printed700(x.m)&&peer(x)),idx=index700(records)
 const prior=pool.find(x=>x.m.operations700?.[key])
 const base={editions700:true,stamp,rows:[],changes:[],warnings:[],transfers:[],partner:p.owner==='partner',count:0}
 if(prior){
  ensure700(prior.m.operations700[key]===sum,'Mesmo ID com outros dados. Revise a operação.')
  base.rows.push({title:prior.m.title,action:'Manter',detail:'Operação já aplicada.'});return base
 }
 const picks=(p.refs||[]).map(ref=>{
  const r=one260(pool.filter(x=>ref500(x.m,x.f,core.settings)===ref),ref)
  ensure700(r&&!idx.bad.has(r),'Referência ausente ou vínculo incompleto · '+ref)
  return r
 })
 const g=idx.by.get(picks[0]?.f.path)
 ensure700(!picks.slice(1).some(x=>x.m.work700&&idx.by.get(x.f.path)!==g),'Não é possível unir grupos já vinculados.')
 const rawList=g?[...rootList700(g),...picks.filter(x=>!x.m.work700)]:picks
 const list=rawList.map(x=>({...x,...splitDoc(x.before)}))
 let root=list[0]
 if(p.unlink){
  ensure700(g,'Edição não vinculada.')
  const t=list.find(w=>w.f.path===picks[0].f.path)
  if(root===t)transfer700(list)
  unlink700(list,t,false);root=list[0]
  base.warnings.push('Sessões anteriores retornam à origem. A obra conserva os registros compartilhados posteriores.')
 }else{
  const added=[]
  if(p.add){
   const planned=await plan260(core,JSON.stringify({schema:schema260,authors:[],collections:[],...p.add}),active)
   ensure700(stamp===planned.stamp,'O acervo mudou. Reabra a prévia.')
   base.warnings.push(...planned.warnings)
   for(const c of planned.changes){
    if(!c.path.startsWith('Obras/')){base.changes.push(c);continue}
    ensure700(c.before===null,'Edição existente. Informe uma referência em refs.')
    const r={...splitDoc(c.after),before:null,f:{path:c.path}}
    added.push(r);list.push(r)
   }
   ensure700(added.length===p.add.works.length,'Uma edição já existe ou é ambígua. Use refs.')
   base.rows.push(...planned.rows.map(({cover261,...r})=>r))
  }
  const input=[...picks.map(x=>list.find(y=>x.f.path===y.f.path)),...added]
  const fav=r=>core.settings.stars12?.some(([f,k])=>f===r.f.path&&k==='work')||false
  ensure700(!list.slice(1).some(x=>!x.m.work700&&x.before&&fav(x)!==fav(list[0])),'Favoritos divergentes. Compare as edições no Diagnóstico.')
  ensure700(list.filter(x=>history(x.body).some(real700)).length<=1,'Compare as leituras no Diagnóstico antes de vincular.')
  root=link700(list,records)
  const m=root.m
  if(p.rating&&m.rating!==p.rating){
   ensure700(!m.rating||p.overwriteRatings,'Substituição exige overwriteRatings.')
   const prev={...m};m.rating=p.rating;m.ratedAt625=Date.now()
   root.body=appendHistory450(root.body,ratingLines450(prev,m,m.ratedAt625))
  }
  if('representative'in p)m.pin700=p.representative===null?'':input[p.representative].m.edition700
  const {events,prefix}=splitEvents700(root)
  for(const r of p.readings||[]){
   const edition=r.editions.map(i=>input[i].m),source=edition[0]
   const rid=hash141(JSON.stringify([m.work700,r.id]))
   ensure700(!events.some(e=>e.data.read700===rid),'ID de leitura já usado.')
   const w={...r,format:m.format,total:source?.total,release:source?.release}
   validarConsumo261(w,msg=>{throw Error(msg)})
   const entries=timeline262(w,date())
   const revisit=events.some(real700)
   for(const [i,e] of entries.entries()){
    ensure700(edition.every(x=>!x.release||e.date>=String(x.release)),'Edição indisponível na data informada.')
    events.push({date:e.date,repeat:revisit&&!i,status:personalStates280.includes(e.status)?({completed:states[1],in_progress:states[0],paused:states[3],pending:states[2],abandoned:states[4]})[e.status]:e.status,text:'',data:{id:recordId121(),read700:rid,edition700:source?.edition700||null,with700:edition.slice(1).map(x=>x.edition700),n:e.n??null,total:source?.total??null,u:'Páginas',...(e.time?{time:e.time}:{})}})
   }
   base.warnings.push('Leitura · '+entries.map(e=>e.date).join(' / ')+' · '+(edition.map(label700).join(' + ')||'Edição desconhecida'))
  }
  if(events.some(real700))for(const e of events)if(e.data.initial&&e.status===states[2])e.data.registration700=true
  root.body=join700(prefix,events);refresh700(root,events)
 }
 root.m.operations700={...root.m.operations700,[key]:sum}
 base.changes.push(...changes700(list))
 base.rows.push(...list.map(r=>({action:p.unlink?'Desvincular':'Vincular',title:r.m.title,detail:label700(r.m)+' · '+(r.m.status||'')+(r.m.rating?' · '+r.m.rating+' ★':'')})))
 base.count=base.changes.length
 return base
}



function logFields700(core,m,form,record,preferred,body,pos,total){
 const set=index700(core.rows()).sets.find(g=>g.id===m.work700)
 ensure700(set,'Vínculo incompleto. Confira a sincronização.')
 const entries=history(body).filter(real700).sort(order),last=entries[0]?.data
 const key=record?record.data.edition700:preferred??m.active700
 const line=form.createDiv({cls:'ph-line ph-pair'}),pick=formField(line,'Edição desta sessão',key||'',[['','Desconhecida'],...set.list.map(x=>[x.m.edition700,label700(x.m)])])
 const start=formField(line,'Página inicial (opcional)',record?.data.from700??'',null,'number')
 start.min='0'
 const sync=()=>{
  const v=set.list.find(x=>x.m.edition700===pick.value)
  pos.value=record&&key===pick.value?record.data.n??'':m.positions700?.[pick.value]??''
  total.value=record&&key===pick.value?record.data.total??'':v?.m.total??''
  total.readOnly=!!v?.m.total;pos.oninput?.()
 }
 pick.onchange=()=>{start.value='';sync()}
 sync()
 return (repeat,n)=>{
  ensure700(!start.value||Number.isSafeInteger(+start.value)&&+start.value>=0&&n!=null&&+start.value<=n,'Confira a página inicial da sessão.')
  const old=record?.data
  const read=old?.read700||(!repeat&&last?.read700)||recordId121()
  return {read700:read,edition700:pick.value||null,...(old?.origin700?{origin700:old.origin700}:{}),...(old?.with700?{with700:old.with700}:{}),...(start.value?{from700:+start.value}:{})}
 }
}
function validateEdits700(m,prior){
 ensure700(m.format===prior.format&&!!m.partner240===!!prior.partner240,'Desvincule antes de trocar a mídia ou o perfil.')
 if(!prior.hub700){
  ensure700(!m.collection,'Edite a coleção em Editar obra.')
  copy700(m,prior,shared700.concat(['position']))
 }
 ensure700(!(m.total&&m.positions700?.[m.edition700]>m.total),'A paginação não comporta o progresso registrado.')
}
async function createEdition700(core,first,path,m,raw){
 const src=core.rows(),g=index700(src).by.get(first.f.path),rows=await readSet700(core,g?rootList700(g):[first])
 ensure700(!m.rating&&!m.review&&!m.collection&&(m.status===states[2]||!m.status),'Cadastre a edição pendente, sem coleção ou nota. Registre a leitura na obra.')
 ensure700(!m.isbn||!src.some(x=>x.m.type==='work'&&isbnBR(m.isbn)&&isbnBR(m.isbn)===isbnBR(x.m.isbn)&&identities240(src)(x.m)===identities240(src)(first.m)),'ISBN já cadastrado. Use Vincular existente.')
 const fresh={f:{path},before:null,...splitDoc(raw)}
 rows.push(fresh);link700(rows,src)
 ensure700(await ask(core.app,'Adicionar edição?',label700(m)+' · '+first.m.title+' · Preservar nota, situação e histórico da obra?'),'Cadastro cancelado.')
 await commit260(core,changes700(rows))
 return core.app.vault.getAbstractFileByPath(path)
}


function visibleGroups612(matches,index,status){
 if(!index)return null
 const byGroup=new Map(),visible=new Map()
 for(const w of matches){
  const key=w.m.collection
  if(!index.has(key))continue
  if(!byGroup.has(key))byGroup.set(key,[])
  byGroup.get(key).push(w)
 }
 for(const [key,vs] of byGroup){
  if(vs.length<2)continue
  const entry=index.get(key)
  if(vs.length===entry.vs.length){visible.set(key,entry);continue}
  vs.sort((a,b)=>(+a.m.volume||Infinity)-(+b.m.volume||Infinity))
  // Numeração esparsa não representa volumes faltando no recorte.
  const {group}=entry
  const m={...group.m,creator:'',publisher:'',release:'',cover:'',total:vs.length,
   publication222:'closed',through222:undefined,announced261:undefined,expected261:undefined,status:''}
  const info209=collection209(m,vs.map(w=>({m:{...w.m,volume:undefined}})))
  if(status===current209){info209.status=current209;info209.shade=entry.info209.shade}
  visible.set(key,{group:{...group,m},vs,info209,partial612:true})
 }
 return visible
}
function sectionGroups22(index,p){
 if(mediaScope346(p.shelf)==='Todas'&&!p.format8)return index
 const out=new Map(index)
 for(const [key,entry] of index){
  const {group,vs}=entry
  const selected=vs.filter(({m})=>mediaMatches346(m,p.shelf)&&(!p.format8||mediaFormat346(m,p.shelf)===p.format8))
  if(!selected.length||selected.length===vs.length)continue
  const partial={...group,m:{...group.m,creator:'',publisher:'',format:'',cover:'',language:'',release:'',through222:undefined,announced261:undefined,expected261:undefined,total:group.m.total?selected.length:0}}
  // A seleção muda as obras visíveis, não a situação da coleção.
  out.set(key,{...entry,group:partial,vs:selected,info209:entry.info209||collection209(group.m,vs)})
 }
 return out
}
const keys22=['collection','volume','additionalCollections22','priorVolume22','partner240','tags']
function snapshot22(m){
 return Object.fromEntries(keys22.filter(k=>m[k]!==undefined).map(k=>[k,m[k]]))
}
function paths222(m){return [m.collection,...extra22(m).map(a=>a.path)].filter(Boolean)}
function moveText222(rows,m,path){
 const label=p=>{
  if(!p)return 'Avulso'
  const x=rows.find(y=>y.f.path===p)
  if(!x)return p.split('/').pop().replace(/\.md$/,'')
  const t=displayTitle252(x)
  const same=rows.filter(y=>y.m.type==='collection'&&displayTitle252(y)===t)
  return same.length<2?t:t+' · '+(x.m.format&&same.filter(y=>y.m.format===x.m.format).length===1?x.m.format:x.f.basename)
 }
 return [titleCase252(m.title),m.format].filter(Boolean).join(' · ')+'\n'+paths222(m).map(label).join(', ')+' → '+label(path)
}
async function checkGroups222(core,rows,paths){
 const v=core.app.vault
 for(const p of new Set(paths.filter(Boolean))){
  const x=rows.find(y=>y.f.path===p),f=v.getAbstractFileByPath(p)
  if(!x&&!f)continue
  if(!x||x.f!==f)throw Error('A coleção mudou. Reabra a ficha.')
  const m=splitDoc(await v.read(f)).m
  if(m.type!=='collection'||!!m.partner240!==!!x.m.partner240||String(m.title||m.titulo||f.basename)!==String(x.m.title||f.basename)||String(format124(m.format||m.midia)||'')!==String(x.m.format||'')||String(m.total||'')!==String(x.m.total||'')||!!m.phExample161!==!!x.m.phExample161)throw Error('A coleção mudou. Reabra a ficha.')
 }
}
function changeLink22(m,path,order,exclusive=false){
 const from=extra22(m),extras=from.filter(a=>a.path!==path)
 if(order!=null){
  if(!exclusive&&from.some(a=>a.path===path)){
   m.additionalCollections22=from.map(a=>a.path===path?{...a,volume:String(order)}:a)
   return
  }
  if(!m.collection&&!from.length&&m.volume!=null&&String(m.volume)!=='')m.priorVolume22=m.volume
  if(exclusive||m.collection!==path)extras.length=0
  m.collection=path;m.volume=String(order)
 }else if(m.collection===path){
  const next=extras.shift()
  if(next){m.collection=next.path;m.volume=String(next.volume||'')}
  else{
   delete m.collection
   if(m.priorVolume22!=null)m.volume=m.priorVolume22
   else delete m.volume
   delete m.priorVolume22
  }
 }
 if(extras.length)m.additionalCollections22=extras
 else delete m.additionalCollections22
}
function stamp22(m){return JSON.stringify(snapshot22(m))}
function restore22(m,prior){for(const k of keys22)if(k in prior)m[k]=prior[k];else delete m[k]}
async function writeLinks22(core,group,original,ordered,rows=core.rows(),active=()=>true){
 const {vault:v,fileManager:fm}=core.app,path=group.f.path
 if(core.writing22)throw Error('Aguarde a gravação anterior.')
 core.writing22=true
 const before=new Map(original.map(x=>[x.f.path,x])),after=new Map(ordered.map(a=>[a.x.f.path,a]))
 const changed=[],undo=[]
 const conflict=()=>Error('Os vínculos mudaram. Feche e reabra a seleção.')
 const read=async f=>splitDoc(await v.read(f)).m
 try{
  const moves=ordered.filter(a=>a.only222||!before.has(a.x.f.path)&&paths222(a.x.m).some(p=>p!==path))
  if(moves.length&&!await ask(core.app,'Transferir obras?',moves.map(a=>moveText222(rows,a.x.m,path)).join('\n\n')))return null
  await checkGroups222(core,rows,[path,...moves.flatMap(a=>paths222(a.x.m))])
  if(!active())throw conflict()
  if(after.size!==ordered.length||v.getAbstractFileByPath(path)!==group.f)throw conflict()
  const now=await read(group.f)
  if(now.type!=='collection'||!!now.partner240!==!!group.m.partner240||String(now.total||'')!==String(group.m.total||''))throw conflict()
  const actual=members22(core.rows(),path)
  if(actual.length!==before.size||actual.some(x=>!before.has(x.f.path)||String(before.get(x.f.path).m.volume||'')!==String(x.m.volume||'')))throw conflict()
  const positions=new Set(),belongs240=identities240(rows)
  for(const a of ordered){
   if(!before.has(a.x.f.path)&&belongs240(a.x.m)!==!!now.partner240)throw Error('A obra e a coleção pertencem a pessoas diferentes.')
   const n=String(a.volume||'').trim()
   if(!n)continue
   const id=/^\d+$/.test(n)?String(Number(n)):folded(n)
   if(positions.has(id))throw Error('Há posições repetidas. Ajuste a ordem antes de salvar.')
   positions.add(id)
  }
  if(+now.total>0&&(ordered.length>+now.total||ordered.some(a=>+a.volume>+now.total)))throw Error('O total da coleção foi atingido. Edite o total ou deixe-o vazio.')
  for(const key of new Set([...before.keys(),...after.keys()])){
   const previous=before.get(key),next=after.get(key)
   const x=next?.x||previous.source22||previous
   const old=await read(x.f),prior=snapshot22(old)
   if(v.getAbstractFileByPath(key)!==x.f||!['work','obra'].includes(old.type)||!!old.phExample161!==!!now.phExample161||stamp22(old)!==stamp22(x.m))throw conflict()
   if(String(old.title||old.titulo||x.f.basename)!==String(x.m.title||x.f.basename)||String(format124(old.format||old.midia)||'')!==String(x.m.format||''))throw conflict()
   if(previous&&next&&!next.only222&&String(previous.m.volume||'')===String(next.volume||''))continue
   const updated={...old}
   changeLink22(updated,path,next?.volume,next?.only222)
   preserveThemes330(updated,x.m)
   if(next&&collectionThemeMode330(now,ordered.map(a=>a.x))==='shared')sync501(updated,rawManualThemes330(now))
   if(!paths222(updated).length&&now.partner240===true)updated.partner240=true
   else delete updated.partner240
   changed.push({x,key,prior,result:snapshot22(updated)})
  }
  for(const {x,key,prior,result} of changed){
   if(!active()||v.getAbstractFileByPath(key)!==x.f||v.getAbstractFileByPath(path)!==group.f)throw conflict()
   await fm.processFrontMatter(x.f,m=>{
    if(stamp22(m)!==JSON.stringify(prior)||!['work','obra'].includes(m.type))throw conflict()
    restore22(m,result)
   })
   undo.push(async()=>fm.processFrontMatter(x.f,m=>{
    if(stamp22(m)!==JSON.stringify(result))throw conflict()
    restore22(m,prior)
   }))
  }
  return changed.length
 }catch(e){
  let failed=false
  for(const revert of undo.reverse())try{await revert()}catch{failed=true}
  if(failed)throw Error('A gravação foi interrompida. Reabra a coleção e confira os vínculos alterados.')
  throw e
 }finally{core.writing22=false;core.refresh()}
}
function manage22(core,group,arrange=false){
 const d=new Modal(core.app),c=d.contentEl,path=group.f.path
 d.modalEl.addClass('picker22')
 utility618(d)
 d.titleEl.setText(displayTitle252(group))
 const rows=core.rows(),owns240=identities240(rows)
 const all=rows.filter(x=>x.m.type==='work'&&owns240(x.m)===!!group.m.partner240&&!!group.m.phExample161===!!x.m.phExample161)
 const getTitle=x=>String(x.m.title||x.f.basename)
 const original=members22(rows.filter(x=>!!group.m.phExample161===!!x.m.phExample161),path)
 const selected=original.map(v=>({x:v.source22||v,volume:String(v.m.volume||'')}))
 const existing=new Set(original.map(v=>v.f.path))
 const ordered=arrange?[]:all.filter(v=>!existing.has(v.f.path)).sort((a,b)=>collator214.compare(getTitle(a),getTitle(b))||collator214.compare(String(a.m.release||''),String(b.m.release||'')))
 const titleByPath=new Map(rows.filter(r=>r.m.type==='collection').map(x=>[x.f.path,displayTitle252(x)]))
 let q,filter
 if(!arrange){
  const fields=c.createDiv({cls:'search22'})
  q=fields.createEl('input');filter=fields.createEl('select')
  q.type='search';q.placeholder='Buscar Obra ou Autoria';quietField657(q,q.placeholder)
  quietField657(filter,'Formato')
  filter.createEl('option',{text:'Todos os Formatos',value:''})
  for(const text of [...new Set(ordered.map(x=>x.m.format).filter(Boolean))].sort(collator214.compare))filter.createEl('option',{text,value:text})
 }
 const list=c.createDiv({cls:'rows22'}),error=c.createEl('small',{cls:'error22'})
 error.setAttribute('role','alert')
 const foot=c.createDiv({cls:'ph-foot'}),count=foot.createEl('small')
 let busy=false,limit=50
 const cancel=button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Salvar',async()=>{
  if(busy)return
  busy=true;c.inert=true
  try{
   if(group.f.path!==path)throw Error('A coleção mudou. Reabra a seleção.')
   const total=await writeLinks22(core,group,original,selected,rows,()=>d.modalEl.isConnected&&group.f.path===path)
   if(total===null){
    selected.splice(0,selected.length,...original.map(v=>({x:v.source22||v,volume:String(v.m.volume||'')})))
    render();return
   }
   d.close()
   if(total)new Notice('Coleção atualizada.')
  }catch(e){error.setText(e.message)}finally{busy=false;c.inert=false}
 },true)
 const sync=()=>{
  const edited=original.length!==selected.length||arrange&&selected.some((s,i)=>s.only222||original[i]?.f.path!==s.x.f.path||String(original[i].m.volume||'')!==s.volume)
  const total=+group.m.total||0
  count.setText(selected.length+(total?' / '+total:'')+(selected.length===1?' obra':' obras'))
  save.disabled=!edited||busy
  error.setText(total&&selected.length>total?'Aumente o total na ficha da coleção ou retire uma obra.':'')
 }
 function add(x){
  const used=new Set(selected.map(a=>+a.volume))
  let n=1
  const preferred=(volumes22(x.m,[])&&(x.m.volume||/(?:\bvol(?:ume)?\.?|#)\s*\d+/i.test(getTitle(x))&&volume150(getTitle(x)).volume))
  if(+preferred>0&&!used.has(+preferred))n=+preferred
  else while(used.has(n))n++
  selected.push({x,volume:String(n)})
  selected.sort((a,b)=>(+a.volume||Infinity)-(+b.volume||Infinity))
 }
 function remove(i){
  const compact=selected.every((a,j)=>+a.volume===j+1&&!volumes22(a.x.m,[]))
  selected.splice(i,1)
  if(compact)selected.forEach((a,j)=>a.volume=String(j+1))
 }
 function move(i,by){
  const j=i+by
  if(j<0||j>=selected.length)return
  const a=selected[i],b=selected[j]
  ;[a.volume,b.volume]=[b.volume,a.volume]
  ;[selected[i],selected[j]]=[b,a]
  render()
  const el=list.children[j]
  el?.scrollIntoView?.({block:'nearest'})
  el?.querySelector(by<0?'.up22':'.down22')?.focus({preventScroll:true})
 }
 function control(host,key,label,cls,fn){
  const b=button(host,'',fn);b.addClass(cls);setIcon(b,key);quiet657(b,label);return b
 }
 function drawItem(x,i){
  const title=displayTitle252(x),m=x.m
  const row=arrange?list.createDiv({cls:'member22'}):button(list,'',()=>{})
  const [sym,color]=mediaTone213(m)||['book-open','#b58af9']
  const badge=row.createEl('span',{cls:'badge22'})
  if(arrange)badge.setText(String(selected[i].volume||'·'))
  else setIcon(badge,sym)
  badge.style.color=color
  const copy=row.createDiv({cls:'copy22'})
  copy.createEl('strong',{text:title})
  const other=paths222(m).filter(p=>p!==path).map(p=>titleByPath.get(p)||p).join(', ')
  const label=[m.format,animeScreen203(m)&&m.format!=='Anime'?'Anime':'',String(m.release||'').slice(0,4),m.creator,other].filter(Boolean).join(' · ')
  copy.createEl('small',{text:label})
  if(arrange){
   if(extra22(m).length&&paths222(m).includes(path)){
    const keep=control(row,'check-check','Manter Só Aqui · '+title,'keep222',()=>{selected[i].only222=!selected[i].only222;render()})
    keep.setAttribute('aria-pressed',String(!!selected[i].only222))
   }
   control(row,'chevron-up','Subir · '+title,'up22',()=>move(i,-1)).disabled=i===0
   control(row,'chevron-down','Descer · '+title,'down22',()=>move(i,1)).disabled=i===selected.length-1
   control(row,'x','Retirar da Coleção · '+title,'remove22',()=>{remove(i);render()})
  }else{
   row.addClass('pick22')
   const check=row.createEl('span')
   const set=on=>{row.setAttribute('aria-pressed',String(on));setIcon(check,on?'check':'plus')}
   set(selected.some(a=>a.x===x))
   row.onclick=()=>{
    const i=selected.findIndex(a=>a.x===x)
    if(i===-1)add(x);else selected.splice(i,1)
    set(i===-1);sync()
   }
  }
 }
 function render(){
  const top=list.scrollTop
  list.empty()
  if(arrange)selected.forEach((a,i)=>drawItem(a.x,i))
  else{
   const matches=ordered.filter(x=>(!filter.value||x.m.format===filter.value)&&matchesText(q.value,getTitle(x),x.m.creator,x.m.aliases,x.m.original,x.m.format,x.m.publisher,x.m.productCode,x.m.isbn,x.m.platform))
   matches.slice(0,limit).forEach(drawItem)
   if(matches.length>limit)more254(list,()=>{limit+=50;render()})
  }
  if(!list.childElementCount)list.createEl('small',{text:arrange?'Nenhuma obra na coleção.':'Nenhuma obra encontrada.'})
  list.scrollTop=top;sync()
 }
 if(!arrange)q.oninput=filter.onchange=()=>{list.scrollTop=0;limit=50;render()}
 c.createEl('style',{text:`
 .modal.picker22{width:min(550px,94vw)!important;max-height:90dvh!important;overflow:auto}
 .picker22 .modal-title{padding-right:32px;overflow-wrap:anywhere;font-size:15px}
 .picker22 .search22{display:grid;grid-template-columns:1.6fr 1fr;gap:6px;margin:6px 0}
 .picker22 .search22>*{box-sizing:border-box!important;width:100%!important;min-width:0!important;font-size:12px!important;height:31px!important;padding:0 7px!important;color:var(--text-muted);background-color:transparent!important;border:1px solid var(--background-modifier-border)!important;border-radius:6px!important}
 .picker22 .rows22{max-height:min(45vh,410px);overflow-y:auto;overscroll-behavior:contain;padding:2px 0;margin:6px 0}
 .picker22 .rows22 button.pick22,.picker22 .member22{display:flex!important;gap:8px!important;align-items:center;justify-content:flex-start!important;width:100%!important;padding:7px 9px!important;margin:0 0 4px!important;border:1px solid var(--background-modifier-border)!important;border-radius:6px!important;background:transparent!important;font-size:12px!important;white-space:normal!important;text-align:left!important}
 .picker22 .badge22,.picker22 .pick22>span{flex:none;width:16px;display:flex;align-items:center;justify-content:center}
 .picker22 .rows22 svg{width:15px;height:15px}
 .picker22 .copy22{display:grid;flex:1;min-width:0;gap:1px}
 .picker22 .copy22>*{font-size:12px;line-height:1.34;text-align:left;white-space:normal;overflow-wrap:anywhere}
 .picker22 .copy22 small{color:var(--text-muted);font-size:11px}
 .picker22 .member22 button{flex:none;width:30px!important;height:32px!important;padding:0!important}
 .picker22 .keep222[aria-pressed=true],.picker22 .rows22 button.pick22[aria-pressed=true]{color:#71bba8!important;border-color:#71bba8aa!important;background:#71bba80e!important}
 .picker22 :is(.member22,.ph-foot) button:disabled{opacity:.4!important}
 .picker22 .ph-foot small{margin-right:auto}
 .picker22 .error22{color:#e1b767;display:block}
 @media(max-width:360px){.modal.picker22 .search22{grid-template-columns:1fr}}
 @media(max-width:480px){.picker22 .member22{gap:4px!important;padding-inline:4px!important}.picker22 .search22{grid-template-columns:1.28fr 1fr}}
 `})
 render();d.open()
}

function groupKinds21(m,vs){
 const labels=[...new Set(vs.map(x=>screenLabel21(x.m)).filter(Boolean))]
 if(!vs.length&&m.format)labels.unshift(screenLabel21(m))
 return labels
}
// Coleções e Estante compartilham os formatos, plataformas e categorias de mídia.
// As chaves da versão anterior continuam válidas na aba Todas.
function collectionFields252(works,d={},collections=[]){
 const name=section203('Coleções',d.collectionShelf252)
 const fmt=d.kind123==='Todos os Tipos'?'':d.kind123
 const source=shelfFields21(works.concat(collections||[]),{shelf:name,format8:fmt})
 const physical=source.some(([key])=>key==='collection')
 const fields=[['collectionShelf252','Mídias iniciais',scopeOptions346(name)],
  ['co9','Ordem',groupSort214('Favoritos Primeiro').filter(v=>(physical||!v.endsWith('Completas'))&&(!product570(fmt)||!v.endsWith('Progresso')))]]
 for(const [key,label,choices] of source){
  if(key==='collection')fields.push(['groupAcervo252',label,choices])
  if(key==='platform15')fields.push(['groupPlatform252',label,choices])
  if(key==='format8')fields.push(['kind123',label,[['Todos os Tipos','Todos'],...choices.slice(1)]])
 }
 fields.push(['groupStatus209','Situação',[['Situação','Todas'],...collectionStates209()]],
  ['favGroups160','Favoritos',[[false,'Todos'],[true,'Só Favoritos']]])
 if(product570(fmt))return fields.filter(([k])=>k!=='groupStatus209')
 return fields
}
function collectionValues252(works,d,collections){
 const fields=collectionFields252(works,d,collections)
 const out={groupStatus209:'Situação',groupAcervo252:'Todos',groupPlatform252:'',kind123:'Todos os Tipos'}
 for(const [key,,opts] of fields){
  const values=opts.map(o=>pair630(o)[0])
  const selected=key==='co9'?legacyOrder360(d[key]):d[key]
  out[key]=values.includes(selected)?selected:values[0]
 }
 return {fields,out}
}
function collectionRows252(groups,works,p,favorite,title,display,key,activity,editions=works,has){
 const eligible700=()=>groups207(collapse700(editions.filter(w=>matchesShelf21(w.m,{shelf:p.collectionShelf252,format8:p.kind123==='Todos os Tipos'?'':p.kind123,collection:p.groupAcervo252,platform15:p.groupPlatform252})),has),path=>byPath.get(path))
 const byPath=new Map(groups.map(x=>[x.f.path,x]))
 const index=groups207(works,path=>byPath.get(path))
 const scope={shelf:p.collectionShelf252,format8:p.kind123==='Todos os Tipos'?'':p.kind123,
  collection:p.groupAcervo252,platform15:p.groupPlatform252}
 const choices700=eligible700()
 const cards=[],sort=p.co9||'Adicionados Recentemente',dateSort=dateSortKey360(sort)
 for(const x of groups){
  if(p.favGroups160&&!favorite(x))continue
  const entry=index.get(x.f.path),vs=entry?.vs||[]
  const info=entry?.info209||collection209(x.m,vs)
  if(p.groupStatus209!=='Situação'&&(product570(x.m.format)||info.status!==p.groupStatus209))continue
  // Uma mesma obra precisa atender a todos os filtros de mídia e acervo.
  const hits=choices700.get(x.f.path)?.vs||[]
  if(vs.length?!hits.length:scope.collection!=='Todos'||!matchesShelf21(x.m,scope))continue
  const credits=new Map()
  for(const item of [x,...hits])for(const n of authorsOf(item.m.creator))credits.set(key(n),display(n))
  const d=dateSort?dateValue360(x,vs,dateSort,activity):null
  const physical=vs.filter(w=>collect(w.m.format))
  const capacity=physical.length===vs.length?info.total:physical.length
  const owned=capacity&&info.hasShelf?(physical.length===vs.length?info.owned:physical.filter(w=>w.m.owned).length)/capacity:null
  cards.push({x,vs,info,hits,credits,d,owned,done:info.total?info.ratio:null,
   creator:creatorKey214(x,vs,title,display),favorite:!!favorite(x),score:average624(vs)?.value??null,
   section:authorSections203.indexOf(authorSection203(hits[0]?.m||x.m)),format:groupKinds21(x.m,hits)[0]||''})
 }
 const cmp=collator214.compare
 function compare(a,b){
  if(dateSort)return compareDates360(a.d,b.d,dateSort)
  switch(sort){
   case 'Por Autoria':return compareCreator214(a.creator,b.creator)
   case 'Favoritos Primeiro':return Number(b.favorite)-Number(a.favorite)
   case 'Por Tipo':return a.section-b.section||Number(!a.format)-Number(!b.format)||cmp(a.format,b.format)
   case 'Nota':return ratioOrder126(a.score,b.score,false)
   case 'Mais Completas':case 'Menos Completas':return ratioOrder126(a.owned,b.owned,sort==='Menos Completas')
   case 'Maior Progresso':return progressGroup665(a.info)-progressGroup665(b.info)||ratioOrder126(a.done,b.done,false)
   case 'Menor Progresso':return ratioOrder126(a.done,b.done,true)
   default:return 0
  }
 }
 return cards.sort((a,b)=>compare(a,b)||cmp(title(a.x),title(b.x))||cmp(a.x.f.path,b.x.f.path))
}
const authorSections203=['Livros','Quadrinhos','Mangás','Anime','Séries','Filmes','Jogos','Outros']
const sectionNames203=()=>authorSections203
function mediaSections346(value){
 const raw=Array.isArray(value)?value:String(value??'').split(',')
 const aliases={Biblioteca:'Livros',Cinemateca:'Filmes',Ludoteca:'Jogos',Fonoteca:'Outros'}
 const selected=new Set(raw.map(v=>aliases[String(v).trim()]||String(v).trim()))
 return selected.has('Todas')?[]:authorSections203.filter(name=>selected.has(name))
}
function mediaScope346(value){
 const names=mediaSections346(value)
 return !names.length||names.length===authorSections203.length?'Todas':names.join(',')
}
function toggleMedia346(value,name){
 if(name==='Todas')return 'Todas'
 if(!authorSections203.includes(name))return mediaScope346(value)
 const current=mediaScope346(value),selected=new Set(current==='Todas'?[]:mediaSections346(current))
 if(selected.has(name))selected.delete(name);else selected.add(name)
 return mediaScope346([...selected])
}
function mediaMatches346(m,scope){
 const selected=mediaSections346(scope)
 return !selected.length||selected.includes(authorSection203(m))
}
const combined346=scope=>mediaScope346(scope).includes(',')
function scopeOptions346(scope){
 const name=mediaScope346(scope)
 return ['Todas',...authorSections203,...(combined346(name)?[[name,mediaSections346(name).join(' + ')]]:[])]
}
function mediaFormat346(m,scope){
 return mediaScope346(scope)==='Todas'||combined346(scope)?screenLabel21(m):m.format
}
function section203(tab,name){return mediaScope346(name)}
function mediaToggleStyle346(b,name,chosen){
 const scope=mediaScope346(chosen),on=name==='Todas'?scope==='Todas':scope!=='Todas'&&mediaSections346(scope).includes(name)
 const ink=name==='Todas'?'#71bba8':oracleTypes206[name][1]
 b.addClass('mediaToggle346');b.classList.toggle('ph-selected',on)
 b.setAttribute('aria-pressed',String(on));b.setAttribute('data-media346',name)
 b.style.setProperty('--ph-ink',ink,'important')
 if(on){
  for(const k of ['color','border-color','-webkit-text-fill-color'])b.style.setProperty(k,ink,'important')
  b.style.setProperty('background-color','color-mix(in srgb, '+ink+' 9%, transparent)','important')
 }
 return b
}
const mediaCSS347=`
/* 3.4.7: identical media geometry in shelf, authors, collections and preferences. */
.ph-home .mediaFrame347{container:media347 / inline-size;min-width:0;width:100%;max-width:100%;box-sizing:border-box}
.ph-home.ph-home.ph-home.ph-home .mediaToggles346{
 --mediaHeight347:26px;display:grid!important;grid-template-columns:var(--mediaHeight347) repeat(7,minmax(0,1fr)) var(--mediaHeight347)!important;
 width:100%!important;max-width:none!important;min-width:0!important;box-sizing:border-box;gap:5px!important;align-items:stretch!important;padding:0!important
}
.ph-home.ph-home.ph-home.ph-home .mediaToggles346>button.pd-control{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;grid-area:auto!important;
 box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:none!important;
 height:var(--mediaHeight347)!important;min-height:var(--mediaHeight347)!important;max-height:var(--mediaHeight347)!important;
 margin:0!important;padding:0 3px!important;border-radius:5px!important;
 font:400 11.5px/1.15 var(--font-interface,system-ui)!important;letter-spacing:normal!important;text-transform:none!important;
 white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;
 text-align:center;box-shadow:none!important;touch-action:manipulation
}
.ph-home.ph-home.ph-home.ph-home .mediaToggles346>button:is([data-media346="Todas"],[data-media346="Outros"]){padding:0!important;aspect-ratio:auto!important}
.ph-home .mediaToggles346>button:is([data-media346="Todas"],[data-media346="Outros"])>.ph-icon{display:inline-flex;align-items:center;justify-content:center}
.ph-home .mediaToggles346>button:is([data-media346="Todas"],[data-media346="Outros"]) svg{width:14px!important;height:14px!important}
.ph-home .mediaToggles346>button:focus-visible{outline:1px solid var(--ph-ink,#71bba8);outline-offset:1px}
@container media347 (max-width:560px){
 .ph-home.ph-home.ph-home.ph-home .mediaToggles346{grid-template-columns:repeat(5,minmax(0,1fr))!important;--mediaHeight347:32px}
}
@container media347 (max-width:360px){
 .ph-home.ph-home.ph-home.ph-home .mediaToggles346{grid-template-columns:repeat(3,minmax(0,1fr))!important}
}
@container media347 (max-width:220px){
 .ph-home.ph-home.ph-home.ph-home .mediaToggles346{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@container media347 (max-width:170px){
 .ph-home.ph-home.ph-home.ph-home .mediaToggles346{grid-template-columns:minmax(0,1fr)!important}
}
@media(pointer:coarse){
 .ph-home.ph-home.ph-home.ph-home .mediaToggles346{--mediaHeight347:36px}
}
`
function mediaIcon430(strip,change,name,icon){
 const b=button(strip,'',change)
 b.addClass('ph-action')
 const i=b.createEl('span',{cls:'ph-icon'});setIcon(i,icon)
 quiet657(b,name);b.setAttribute('title',name)
 return b
}
function mediaAll347(strip,change){return mediaIcon430(strip,change,'Todas','layout-grid')}
function mediaButtons346(strip,chosen,change,makeAll=null){
 strip.addClass('mediaToggles346')
 for(const name of ['Todas',...authorSections203]){
  const toggle=()=>change(toggleMedia346(chosen,name))
  const b=name==='Todas'&&makeAll?makeAll(toggle):name==='Todas'?mediaAll347(strip,toggle):name==='Outros'?mediaIcon430(strip,toggle,'Outros','shapes'):button(strip,name,toggle)
  mediaToggleStyle346(b,name,chosen)
 }
}
const legacyGroup203={Livros:'Biblioteca',Mangás:'Biblioteca',Quadrinhos:'Biblioteca',Filmes:'Cinemateca','Séries':'Cinemateca',Anime:'Cinemateca',Jogos:'Ludoteca',Outros:'Fonoteca'}
function authorFilters204(filters){
 if(!filters||filters.authorGroups204)return
 const prior=filters.profiles18?.Autores,home=filters.authorShelf1712
 if(prior){
  const profiles={...prior}
  const merged=home==='Mangás'?prior['Mangás']||prior.Quadrinhos:prior.Quadrinhos||prior['Mangás']
  if(merged)profiles.Quadrinhos={...merged}
  if(!profiles.Jogos&&(prior.Ludoteca||prior.Outros))profiles.Jogos={...(prior.Ludoteca||prior.Outros)}
  filters.profiles18={...filters.profiles18,Autores:profiles}
 }
 if(home)filters.authorShelf1712=section203('Autores',home)
 filters.authorGroups204=true
}
const studios203=new Set([
 'studio ghibli','ghibli','madhouse','kyoto animation','kyoani','ufotable','mappa','studio 4c','studio chizu','studio deen',
 'comix wave films','production ig','kinema citrus','tokyo movie shinsha','tms entertainment','topcraft','toei animation',
 'studio trigger','wit studio','bones','sunrise','a1 pictures','cloverworks','science saru','studio ponoc','studio khara',
 'studio pierrot','white fox','pa works','jc staff','doga kobo','gainax','shaft','orange animation','tezuka productions'
].map(s=>s.replace(/ /g,'')))
function animeScreen203(m){
 if(m.format==='Anime')return true
 if(!['Filme','Curta','Série','Minissérie'].includes(m.format))return false
 if(m.anime174===false)return false
 if(m.anime174===true||Number(m.mal174)>0)return true
 if([m.category,m.tags,m.genre,m.genres].flat().some(v=>/(^|[#,;/\s])anime($|[,;/\s])/.test(folded(v))))return true
 if(!['Filme','Curta'].includes(m.format))return false
 const studios=[m.studio174,m.publisher].flatMap(authorsOf)
 if(studios.some(n=>studios203.has(words1710(n).replace(/ /g,''))))return true
 const year=String(m.originalRelease||m.release||'').slice(0,4)
 if(!/^\d{4}$/.test(year))return false
 return [m.title,m.original,...(Array.isArray(m.aliases)?m.aliases:[])].filter(Boolean).some(t=>movies203.get(animeKey34(t))?.has(+year))
}
function authorSection203(m){
 const f=m.format
 if(categoryOf(f)==='Literatura')return 'Livros'
 if(categoryOf(f)==='Jogos')return 'Jogos'
 if(f==='Mangá')return 'Mangás'
 if(categoryOf(f)==='Quadrinhos')return 'Quadrinhos'
 if(animeScreen203(m))return 'Anime'
 if(categoryOf(f)==='Séries')return 'Séries'
 if(categoryOf(f)==='Cinema')return 'Filmes'
 return 'Outros'
}
// Só vínculos com fichas de coleção válidas podem substituir o volume.
const grouped207=settings=>settings?.groupShelf207!==false
function authorGroups558(works,lookup,books){
 const credited=new Set(books.map(x=>x.f.path)),index=groups207(works,lookup)
 for(const [path,{vs}] of index)if(vs.some(x=>!credited.has(x.f.path)))index.delete(path)
 return index
}
function groups207(works,lookup){
 const index=new Map()
 for(const work of expand22(works,lookup)){
  const path=work.m.collection
  if(!path)continue
  if(!index.has(path)){
   const group=lookup(path)
   if(group?.m.type!=='collection')continue
   index.set(path,{group,vs:[]})
  }
  index.get(path).vs.push(work)
 }
 for(const entry of index.values()){
  entry.vs.sort((a,b)=>(+a.m.volume||Infinity)-(+b.m.volume||Infinity))
  entry.info209=collection209(entry.group.m,entry.vs)
 }
 return index
}
function credits214(m,vs){
 const primary=authorsOf(m.creator)
 if(primary.length||!vs?.length)return primary
 // Mesma autoria na Estante e em Coleções, mesmo quando a busca mostra apenas um volume.
 return vs.slice().sort((a,b)=>(+a.m.volume||Infinity)-(+b.m.volume||Infinity)).flatMap(v=>authorsOf(v.m.creator))
}
const collator214=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'})
function creatorKey214(x,vs,title,display,collection){
 const first=credits214(x.m,vs)[0]
 const name=first?String(display(first)||first).trim():''
 const book=title(x)
 return {name,series:collection?title(collection):book,number:+x.m.volume||0,book,path:x.f.path}
}
function compareCreator214(a,b){
 const cmp=collator214.compare
 return Number(!a.name)-Number(!b.name)||cmp(a.name,b.name)||cmp(a.series,b.series)||
  a.number-b.number||cmp(a.book,b.book)||cmp(a.path,b.path)
}
// Cadastro, publicação e consumo são datas independentes. Ausentes ficam no fim em ambas as direções.
const dateSort360=[['recent','Última Atividade'],['old','Atividade Mais Antiga'],['addedRecent','Adicionados Recentemente'],['addedOld','Adicionados Há Mais Tempo'],['releaseRecent','Lançamentos Recentes'],['releaseOld','Lançamentos Antigos']]
const legacyOrder360=name=>name==='Recentes'?'Última Atividade':name==='Antigos'?'Atividade Mais Antiga':name
const dateSortKey360=name=>dateSort360.find(([id,label])=>id===name||label===legacyOrder360(name))?.[0]
const dateKey360=value=>{const d=launch(value);return d&&validLaunch(d)?d:''}
function activityFallback360(m){
 // Só use o resumo legado quando existir evidência de consumo (não um cadastro pendente).
 const state=normalize(m.storedStatus320||m.status,m.format)
 if(state===states[2]&&!m.position&&!m.started&&!m.finished)return ''
 return [m.date,m.started,m.finished].map(dateKey360).filter(Boolean).sort().at(-1)||''
}
function activityRecord360(m,entries){
 const last=entries.filter(e=>isActivity(e,false)&&dateKey360(e.date)).sort(order)[0]
 const t=String(last?.data?.time||''),d=dateKey360(last?.date)
 const record=d?d+(/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(t)?'T'+t:''):''
 // Metadados antigos podem ter datas explícitas de consumo sem histórico detalhado.
 return [record,...[m.started,m.finished].map(dateKey360),...(!entries.length?[activityFallback360(m)]:[])].filter(Boolean).sort().at(-1)||''
}
async function activityDates360(works,cached,signal,cache){
 const values=new Map();let next=0
 // Limite de concorrência para vaults grandes e dispositivos móveis.
 await Promise.all(Array.from({length:Math.min(8,works.length)},async()=>{
  while(!signal?.aborted&&next<works.length){
   const x=works[next++],f=x.f,stamp=f.stat?.mtime+'-'+f.stat?.size,hit=cache?.get(f.path)
   if(hit?.stamp===stamp){values.set(f.path,hit.value);continue}
   try{
    const {m,body}=splitDoc(await cached(f)),value=activityRecord360(m,history(body))
    if(signal?.aborted)return
    values.set(f.path,value)
    if(stamp===f.stat?.mtime+'-'+f.stat?.size&&cache){cache.set(f.path,{stamp,value});if(cache.size>3000)cache.delete(cache.keys().next().value)}
   }catch{if(!signal?.aborted)values.set(f.path,activityFallback360(x.m))}
  }
 }))
 return values
}
function dateValue360(x,vs,sort,activity){
 const m=x.m
 if(sort==='addedRecent'||sort==='addedOld'){
  for(const n of [m.addedAt360,x.f.stat?.ctime])if(typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=8640000000000000)return n
  return null
 }
 if(sort==='releaseRecent'||sort==='releaseOld'){
  // Uma coleção representa sua estreia, não o lançamento do último volume.
  return dateKey360(m.release)||(m.type==='collection'?(vs||[]).map(w=>dateKey360(w.m.release)).filter(Boolean).sort()[0]:'')||null
 }
 const value=w=>activity?.has(w.f.path)?activity.get(w.f.path):activityFallback360(w.m)
 return (m.type==='collection'?(vs||[]).map(value).filter(Boolean).sort().at(-1):value(x))||null
}
function compareDates360(a,b,sort){
 if(a==null||b==null)return Number(a==null)-Number(b==null)
 const cmp=a===b?0:a<b?-1:1
 return ['old','addedOld','releaseOld'].includes(sort)?cmp:-cmp
}
function shelfRows207(matches,index,sort,favorite,title,display=name=>name,allGroups=index,activity,query=''){
 sort=sort||'addedRecent'
 // A busca e os filtros atuam sobre os volumes. A paginação conta os cartões.
 const seen=new Set(),saved=new Set(),rows=[],exact=new Map()
 const key=value=>folded(value).replace(/\s+/g,' ')
 const term=key(queryThemes30(query).text)
 const isExact=x=>!!term&&(key(title(x))===term||key(x.m.title)===term)
 for(const work of matches){
  const item=index?.get(work.m.collection)?.group||work
  // Priorize o título do cartão exibido, depois um membro exato da coleção agrupada.
  // Apenas obras que passaram nos filtros podem promover o cartão.
  if(term){
   const priority=isExact(item)?2:item!==work&&isExact(work)?1:0
   if(priority>(exact.get(item)||0))exact.set(item,priority)
  }
  if((!sort||sort==='fav')&&(favorite(work)||item!==work&&favorite(item)))saved.add(item)
  if(seen.has(item))continue
  seen.add(item);rows.push(item)
 }
 if(!sort||sort==='fav')rows.sort((a,b)=>Number(saved.has(b))-Number(saved.has(a)))
 const az=(a,b)=>title(a).localeCompare(title(b),'pt-BR',{numeric:true})
 if(sort==='az')rows.sort(az)
 const dateSort=dateSortKey360(sort)
 if(dateSort){
  const keys=new Map(rows.map(x=>{const selected=index?.get(x.f.path),full=selected?.partial612?selected:allGroups?.get(x.f.path),canonical=full?.group||x;return [x,dateValue360(canonical,full?.vs,dateSort,activity)]}))
  rows.sort((a,b)=>compareDates360(keys.get(a),keys.get(b),dateSort)||az(a,b)||collator214.compare(a.f.path,b.f.path))
 }
 if(sort==='creator'){
  const keys=new Map()
  for(const x of rows){
   const group=allGroups?.get(x.m.collection)?.group
   keys.set(x,creatorKey214(x,index?.get(x.f.path)?.vs,title,display,group))
  }
  rows.sort((a,b)=>compareCreator214(keys.get(a),keys.get(b)))
 }
 if(sort==='type'){
  const keys=new Map()
  for(const x of rows){
   const source=x.m.type==='collection'?matches.find(w=>w.m.collection===x.f.path)?.m||x.m:x.m
   keys.set(x,[authorSections203.indexOf(authorSection203(source)),screenLabel21(source)||''])
  }
  rows.sort((a,b)=>keys.get(a)[0]-keys.get(b)[0]||collator214.compare(keys.get(a)[1],keys.get(b)[1])||az(a,b))
 }
 if(sort==='morePieces'||sort==='lessPieces'){
  const sizes=new Map()
  for(const x of matches)if(x.m.format==='LEGO'&&+x.m.total>0){
   const item=index?.get(x.m.collection)?.group||x
   sizes.set(item,(sizes.get(item)||0)+Number(x.m.total))
  }
  rows.sort((a,b)=>Number(sizes.has(b))-Number(sizes.has(a))||(sort==='morePieces'?-1:1)*((sizes.get(a)||0)-(sizes.get(b)||0))||az(a,b))
 }
 if(sort==='score'||sort==='high'||sort==='low'){
  const ranks=new Map()
  for(const x of rows){
   const vs=index?.get(x.f.path)?.vs
   if(!vs){ranks.set(x,sort==='score'?rating170(x.m.rating):[progressGroup665(x.m),ratio126(x.m)]);continue}
   if(sort==='score'){
    const ratings=vs.map(v=>rating170(v.m.rating)).filter(Boolean)
    ranks.set(x,ratings.length?ratings.reduce((a,b)=>a+b,0)/ratings.length:0)
   }else{
    const info=index.get(x.f.path).info209||collection209(x.m,vs)
    ranks.set(x,[progressGroup665(info),info.ratio])
   }
  }
  if(sort==='score')rows.sort((a,b)=>ranks.get(b)-ranks.get(a))
  else rows.sort((a,b)=>{
   const [ga,ra]=ranks.get(a),[gb,rb]=ranks.get(b)
   return (sort==='high'&&ga-gb)||ratioOrder126(ra,rb,sort==='low')||az(a,b)
  })
 }
 // A ordenação escolhida continua como desempate estável entre resultados da mesma prioridade.
 if(exact.size)rows.sort((a,b)=>(exact.get(b)||0)-(exact.get(a)||0))
 return rows
}
const shelfSort214=all=>[dateSort360.find(([id])=>id==='addedRecent'),['fav',all],...dateSort360.filter(([id])=>id!=='addedRecent'),['az','A – Z'],['creator','Por Autoria'],['type','Por Tipo'],['score','Nota'],['high','Maior Progresso'],['low','Menor Progresso']]
const groupSort214=all=>[...shelfSort214(all).map(([,name])=>name),'Mais Completas','Menos Completas']
// As duas telas usam os mesmos perfis e a mesma regra para escolher a aba.
function legacySection21(name,d={}){
 if(shelves.includes(name)){
  const f=d.format8
  if(f&&shelf(f)===name)return authorSection203({format:f})
  if(name==='Biblioteca'&&d.category==='Quadrinhos')return d.format8==='Mangá'?'Mangás':'Quadrinhos'
  if(name==='Cinemateca'&&d.category==='Vídeos')return 'Outros'
 }
 return section203('Estante',name)
}
function settings21(src={}){
 if(src.mediaTabs21)return src
 const filters={...src},prior=src.profiles18?.Estante||{}
 const home=src.shelf
 filters.shelf=legacySection21(home,{...src,...prior[home]})
 const profiles=Object.fromEntries(Object.entries(prior).filter(([key])=>combined346(key)).map(([key,v])=>[mediaScope346(key),v]))
 for(const name of ['Todas',...authorSections203]){
  const key=legacyGroup203[name]
  let old=prior[name]??prior[key]
  if(!old&&name==='Livros'&&prior.Fonoteca?.format8==='Audiolivro')old=prior.Fonoteca
  if(!old&&name==='Outros'&&prior.Cinemateca?.format8==='Vídeo')old=prior.Cinemateca
  const d={...src,...old},profile={}
  for(const k of ['collection','format8','platform15','sort8','status','favShelf160'])if(d[k]!=null)profile[k]=d[k]
  if(platforms15.includes(d.format8)){
   profile.platform15=d.format8;profile.format8='Jogo'
  }
  if(d.status==='watch201')profile.status=''
  else if(knownState125(d.status))profile.status=knownState125(d.status)
  profiles[name]=profile
 }
 if(combined346(filters.shelf)&&!profiles[filters.shelf]){
  const explicit=Object.fromEntries(['collection','format8','platform15','sort8','status','favShelf160'].filter(k=>src[k]!=null).map(k=>[k,src[k]]))
  if(Object.keys(explicit).length)profiles[filters.shelf]=explicit
 }
 filters.profiles18={...src.profiles18,Estante:profiles}
 for(const k of ['collection','format8','platform15','sort8','status','favShelf160','category'])delete filters[k]
 const oldStats={Literatura:'Livros',Cinema:'Filmes','Séries':'Séries','Música':'Outros','Podcasts':'Outros','Vídeos':'Outros'}
 filters.cat7=Object.hasOwn(oldStats,src.cat7)?oldStats[src.cat7]:section203('Estatísticas',src.cat7)
 filters.mediaTabs21=true
 return filters
}
function shelfFields21(works,d,grouped=true){
 const name=section203('Estante',d.shelf)
 const formats=new Set(media.filter(f=>mediaMatches346({format:f},name)))
 const platforms=new Set(platforms15)
 for(const {m} of works){
  if(!m.format||!mediaMatches346(m,name))continue
  formats.add(mediaFormat346(m,name))
  if(m.format==='Jogo'&&m.platform)platforms.add(m.platform)
 }
 if(mediaMatches346({format:'Anime'},name)){
  // Anime film/series formats have distinct labels only in cumulative views.
  // Keep an explicitly selected format valid even with no matching rows yet.
  for(const f of ['Filme','Curta','Série','Minissérie'])formats.add(mediaFormat346({format:f,anime174:true},name))
 }
 const fmt=formats.has(d.format8)?d.format8:''
 const fields=[['shelf','Mídias iniciais',scopeOptions346(name)],['sort8','Ordem',shelfSort214('Favoritos Primeiro')]]
 if(product570(fmt)){
  fields[1][2]=fields[1][2].filter(([k])=>!['high','low'].includes(k))
  if(fmt==='LEGO')fields[1][2].push(['morePieces','Mais Peças'],['lessPieces','Menos Peças'])
 }
 if(shelf25(name)&&(!fmt||collect(fmt)))fields.push(['collection','Acervo',['Todos','Tenho','Wishlist']])
 if(formats.size>1||name!=='Jogos')
  fields.push(['format8','Formato',[['','Todos'],...[...formats].sort(collator214.compare).map(f=>[f,present(f)])]])
 if(name==='Jogos'&&fmt!=='Jogo de tabuleiro'||mediaMatches346({format:'Jogo'},name)&&fmt==='Jogo')fields.push(['platform15','Plataforma',[['','Todas'],...[...platforms]]])
 if(!product570(fmt))fields.push(['status','Situação',[['','Todas'],...(grouped?collectionStates209():stateOrder125)]])
 fields.push(['favShelf160','Favoritos',[[false,'Todos'],[true,'Só favoritos']]])
 return fields
}
function matchesShelf21(m,p){
 return mediaMatches346(m,p.shelf)&&
  (!p.format8||mediaFormat346(m,p.shelf)===p.format8)&&
  (!p.platform15||m.format==='Jogo'&&m.platform===p.platform15)&&show25(m,p.collection)
}
function shelfValues21(works,d,grouped){
 const out={status:'',collection:'Todos',platform15:'',format8:'',category:'Tudo'}
 const fields=shelfFields21(works,d,grouped)
 for(const [k,,opts] of fields){
  const values=opts.map(o=>pair630(o)[0])
  out[k]=values.includes(d[k])?d[k]:values[0]
 }
 return {fields,out}
}
const authorSort447=['Melhor Avaliação','Favoritos Primeiro','A – Z','Mais Obras']
const navTabs903=['Início','Estante','Autores','Coleções','Recomendado','Diário']
const configTabs903=[...navTabs903,'Cronologia','Estatísticas']
function options630(works,d={},collections,onlyTab){
 const fav=k=>[k,'Favoritos',[[false,'Todos'],[true,'Só favoritos']]]
 let cachedFormats
 const getFormats=()=>cachedFormats??=[...new Set(works.map(x=>screenLabel21(x.m)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
 const log=k=>[[k+'Format','Formato',['Formatos',...getFormats(),'Sem Obra']],[k+'Order','Ordem',['Mais Recentes','Mais Antigos','Por Formato']]]
 const build=tab=>{
  switch(tab){
   case 'Estante':return shelfFields21(works,d)
   case 'Autores':return [['authorShelf1712','Mídias iniciais',scopeOptions346(d.authorShelf1712)],['order160','Ordem',authorSort447],fav('favAuthors160')]
   case 'Coleções':return collectionFields252(works,d,collections)
   case 'Recomendado':return [['recommendShelf370','Mídias iniciais',scopeOptions346(d.recommendShelf370)],['recommendMode370','Exibir',['Todos','Consumir','Comprar']],['recommendBand372','Afinidade ou Preço',recommendBands911]]
   case 'Diário':return [['dt9','Tipo',['Todos os Tipos','Comentário','Resenha','Ideia','Pensamento','Anotação','Citação']],...log('diary'),fav('onlyFav')]
   case 'Cronologia':return [['kind9','Eventos',['Todos','Progresso','Comentário','Resenha','Anotações']],['span630','Período',['Tudo','Hoje','7 Dias','Este Mês','Este Ano']],...log('timeline'),fav('favTimeline160')]
   case 'Estatísticas':return [['period','Período',[['','Tudo'],'Este Ano','Este Mês']],['cat7','Tipo',['Todas',...authorSections203]],['registrations','Registros',[[false,'Só Atividade'],[true,'Atividade + Cadastros']]]]
   case 'Início':return [['showEchoes253','Ecos',[[true,'Mostrar'],[false,'Ocultar']]],['showRatingGuide447','Guia de Estrelinhas',[[true,'Mostrar'],[false,'Ocultar']]]]
   default:return undefined
  }
 }
 if(onlyTab)return {[onlyTab]:build(onlyTab)}
 return {
 Estante:build('Estante'),
 Autores:build('Autores'),
 'Coleções':build('Coleções'),
 Recomendado:build('Recomendado'),
 'Diário':build('Diário'),
 Cronologia:build('Cronologia'),
 'Estatísticas':build('Estatísticas'),
 'Início':build('Início')
 }
}
const pair630=o=>Array.isArray(o)?o:[o,o]
function preset630(tab,works,saved={},today=date(),collections){
 if(tab==='Estatísticas')saved=settings21(saved)
 saved=scoped18(tab,saved,saved[scope18(tab)])
 if(tab==='Coleções')return {...collectionValues252(works,saved,collections).out,cg9:'',groupAuthor252:''}
 if(tab==='Estante')return {...shelfValues21(works,saved,true).out,author126:'',query9:'',finished:''}
 const defaults={}
 for(const [key,,opts] of options630(works,saved,collections,tab)[tab]||[]){
 const values=opts.map(o=>pair630(o)[0])
 defaults[key]=values.includes(saved[key])?saved[key]:values[0]
 }
 if(tab==='Autores')defaults.authorQ160=''
 if(tab==='Recomendado')Object.assign(defaults,{recommendQ370:'',showVolumes963:false})
 if(tab==='Diário')defaults.dq9=''
 if(tab==='Estatísticas')defaults.period=defaults.period==='Este Ano'?today.slice(0,4):defaults.period==='Este Mês'?today.slice(0,7):''
 if(tab==='Cronologia'){
 const week=new Date(today+'T12:00:00Z');week.setUTCDate(week.getUTCDate()-6)
 const from=({'Hoje':today,'7 Dias':week.toISOString().slice(0,10),'Este Mês':today.slice(0,8)+'01','Este Ano':today.slice(0,4)+'-01-01'})[defaults.span630]||''
 Object.assign(defaults,{timelineQ:'',date9:from,end9:from?today:'',mode9:!from?'Tudo':from===today?'Dia':'Intervalo'})
 }
 return defaults
}
function restored211(tab,p,settings,works,groups){
 const key=scope18(tab),saved={...settings.filters630}
 if(key)saved[key]=p[key]
 const base=preset630(tab,works,saved,undefined,groups)
 if(tab==='Estante'&&!grouped207(settings)&&base.status===current209)base.status=''
 return base
}
function resetState313(tab,p,settings,works,groups){
 const base={...restored211(tab,p,settings,works,groups),theme30:[]}
 if(tab==='Estatísticas')Object.assign(base,{since:'',until:'',annual:false,year7:null,statsStock31:'Acervo',statsOwner31:'me'})
 return base
}
function resetFilters313(core,p,works,groups){
 Object.assign(p,resetState313(p.tab,p,core.settings,works,groups),{limit:core.size})
 const key=prefKey30(p);p.prefKey30=key
 if(core.settings.viewPrefs30)delete core.settings.viewPrefs30[key]
 savePrefs30(core,p,works,groups);clearTimeout(core.prefTimer30);core.save()
}
function tint633(el,base){
 const initial=Array.from(el.options).some(o=>o.value===String(base))?String(base):el.options[0]?.value
 const update=()=>el.setAttribute('data-default633',String(el.value===initial))
 update();el.addEventListener('change',update)
}
const scope18=tab=>tab==='Estante'?'shelf':tab==='Autores'?'authorShelf1712':tab==='Coleções'?'collectionShelf252':tab==='Recomendado'?'recommendShelf370':null
function scoped18(tab,saved,name){
 const key=scope18(tab)
 if(!key)return saved
 if(tab==='Estante'){
  const old=name
  name=legacySection21(old,{...saved,...saved.profiles18?.Estante?.[old]})
  saved=settings21(saved)
 }
 const selected=section203(tab,name),profiles=saved.profiles18?.[tab]
 if(combined346(selected)){
  const common=Object.fromEntries(Object.entries(profiles?.Todas||{}).filter(([k])=>!['collection','format8','platform15','groupAcervo252','kind123','groupPlatform252'].includes(k)))
  const names=mediaSections346(selected)
  const stockKey=tab==='Estante'?'collection':tab==='Coleções'?'groupAcervo252':null
  if(stockKey&&names.every(n=>shelf25(n))){
   const stocks=names.map(n=>profiles?.[n]?.[stockKey])
   if(stocks[0]&&stocks.every(n=>n===stocks[0]))common[stockKey]=stocks[0]
  }
  const neutral=tab==='Estante'?{collection:'Todos',format8:'',platform15:''}:tab==='Coleções'?{groupAcervo252:'Todos',kind123:'Todos os Tipos',groupPlatform252:''}:{}
  return {...saved,...(saved.profiles18?neutral:{}),...common,...profiles?.[selected],[key]:selected}
 }
 const prior=tab==='Autores'&&selected!=='Todas'?legacyGroup203[selected]:null
 const merged=tab==='Autores'&&selected==='Mangás'?profiles?.Quadrinhos:null
 return {...saved,...(profiles?.[selected]??merged??(prior&&profiles?.[prior])),[key]:selected}
}
async function resetPreferences446(core,tab,works,collections,root){
 const settings=core.settings,fields=options630(works,{},collections)[tab]
 if(!fields)throw Error('Aba inválida.')
 const keys=['filters630','viewPrefs30','viewSearch319','lastMedia30']
 if(tab==='Estante')keys.push('motion700','groupEditions700')
 if(tab==='Início')keys.push('curation900','curationMax902','curationRareExempt974')
 const previous=keys.map(k=>[k,Object.hasOwn(settings,k),settings[k]])
 const filters={...settings.filters630}
 // Also clear stored fields that are conditionally absent from the current media.
 const conditional=tab==='Estante'?['collection','format8','platform15','category']:tab==='Coleções'?['groupAcervo252','kind123','groupPlatform252']:[]
 for(const key of [...fields.map(([key])=>key),...conditional])delete filters[key]
 if(filters.profiles18&&Object.hasOwn(filters.profiles18,tab)){
  filters.profiles18={...filters.profiles18}
  delete filters.profiles18[tab]
 }
 const next={filters630:filters,viewPrefs30:{...settings.viewPrefs30},viewSearch319:{...settings.viewSearch319},lastMedia30:{...settings.lastMedia30}}
 for(const key of Object.keys(next.viewPrefs30))if(key.startsWith(tab+'|'))delete next.viewPrefs30[key]
 delete next.viewSearch319[tab];delete next.lastMedia30[tab]
 if(tab==='Estante')for(const pref of ['motion700','groupEditions700'])if(Object.hasOwn(settings,pref))next[pref]=true
 if(tab==='Início'){next.curation900=false;next.curationMax902=null;next.curationRareExempt974=true}
 const pending=core.prefTimer30
 clearTimeout(pending);core.prefTimer30=null
 Object.assign(settings,next)
 try{if(await core.save()===false)throw Error('Não foi possível restaurar as preferências.')}
 catch(e){
  for(const [k,had,value] of previous)if(settings[k]===next[k]){if(had)settings[k]=value;else delete settings[k]}
  if(pending&&!core.prefTimer30)core.prefTimer30=setTimeout(()=>core.save(),250)
  throw e
 }
 for(const other of core.panels||[]){
  if(other.path||other.native)continue
  if(other.tab==='Recomendado'&&tab==='Início')core.queue24(other)
  if(other.tab===tab){
   if(tab==='Estante')clearHomeRoute341(core,other)
   initialDashboard341(core,other,tab,works,collections)
   core.queue24(other)
  }else if(other.tab==='Sistema'&&other.el!==root)core.queue24(other)
 }
}
function curationPriceSettings974(host,settings,refresh){
  const row=host.createDiv({cls:'divider582 priceFilters974 curationPriceField974'})
  const label=row.createEl('label',{text:'Preço Máximo (R$)'})
  const star=row.createEl('button',{cls:'curationRareExempt974'})
  star.type='button';curationShine900(star,'rarity')
  star.setAttribute('aria-description','Isentar raros dos filtros de preço e afinidade')
  let exempt=curationRareExempt974(settings)
  const paintStar=()=>{
    star.setAttribute('aria-pressed',String(exempt))
    star.setAttribute('aria-label',exempt?'Raros ignoram os filtros de preço e afinidade':'Raros seguem todos os filtros')
  }
  star.onclick=()=>{exempt=!exempt;paintStar();refresh()}
  paintStar()
  const input=row.createEl('input',{type:'text',placeholder:'Sem Limite'})
  master(input,'input');input.inputMode='decimal'
  label.htmlFor=input.id='ph-max974-'+(++labelId657)
  input.setAttribute('aria-description','Deixe em branco para remover o limite.')
  const max=curationMax902(settings)
  input.value=max===null?'':(max/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false})
  input.oninput=refresh
  return ()=>{
    try{
      const curationMax902=parseCurationMax902(input.value)
      input.removeAttribute('aria-invalid')
      return {curationMax902,curationRareExempt974:exempt}
    }catch{
      input.setAttribute('aria-invalid','true')
      return null
    }
  }
}
function preferences630(core,works,root,collections){
 let values={...settings21(core.settings.filters630||{})}
 const form=root.createDiv({cls:'prefs211'})
 form.style.cssText='display:flex;flex-wrap:wrap;gap:6px 10px;align-items:end;min-width:0;width:100%;box-sizing:border-box'
 const add=(host,title,opts,value,change)=>{
 const items=opts.map(pair630),active=items.find(([v])=>v===value)||items[0]
 const el=formField(host,present(title),String(active[0]),items.map(([v,label])=>[String(v),present(label)]))
 master(el,'select')
 el.parentElement.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:5px;min-width:0;font-size:12px;color:var(--text-muted);flex:1 0 var(--basis211)'
 el.style.setProperty('width','100%','important')
 el.onchange=()=>change(items.find(([v])=>String(v)===el.value)[0])
 return el
 }
 const start=tab=>section203(tab,values[scope18(tab)])
 let selected=start('Início')
 const header=form.createDiv({cls:'prefsHeader444'})
 header.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:6px;flex:1 0 100%;min-width:0;width:100%;box-sizing:border-box'
 const section=add(header,'Configurar aba',configTabs903,'Início',tab=>{selected=start(tab);paint()})
 const reset=button(header,'',async()=>{
  if(reset.disabled||core.resettingPrefs444)return
  const tab=section.value
  reset.disabled=true;core.resettingPrefs444=true;form.inert=true
  try{
   if(!await ask(core.app,'Restaurar Preferências · '+tab+'?','Somente a aba '+tab+' voltará aos padrões, incluindo suas mídias, filtros por seleção e ordenações, quando aplicável. As outras abas, temas, afinidades, identidade e registros pessoais serão preservados.'))return
   await resetPreferences446(core,tab,works,collections,root)
   values={...settings21(core.settings.filters630||{})}
   selected=start(section.value);paint()
   new Notice('Preferências de '+tab+' restauradas.')
  }catch(e){new Notice(e.message||'Não foi possível restaurar as preferências.')}
  finally{form.inert=false;reset.disabled=false;core.resettingPrefs444=false}
 })
 reset.addClass('prefsReset444')
 quiet657(reset,'Restaurar Preferências da Aba Selecionada')
 const resetIcon=reset.createSpan({cls:'prefsResetIcon445'});resetIcon.setAttribute('aria-hidden','true');setIcon(resetIcon,'rotate-ccw')
 const resetText=reset.createSpan({cls:'prefsResetText445',text:'Restaurar Aba'})
 for(const [k,v] of Object.entries({display:'inline-flex','align-items':'center','justify-content':'center',gap:'5px',height:'30px','min-height':'30px','max-height':'30px',width:'auto','min-width':'0','max-width':'100%',padding:'0 8px',margin:'0','border-radius':'6px','font-size':'11px','font-weight':'400','line-height':'1.2','white-space':'nowrap','box-shadow':'none','box-sizing':'border-box'}))reset.style.setProperty(k,v,'important')
 for(const el of [resetIcon,resetText])for(const [k,v] of Object.entries({display:'inline-flex','align-items':'center','justify-content':'center','align-self':'center',flex:'none',margin:'0',padding:'0','line-height':'1','vertical-align':'middle'}))el.style.setProperty(k,v,'important')
 for(const [k,v] of Object.entries({width:'14px',height:'14px','min-width':'14px','min-height':'14px','--icon-size':'14px','line-height':'0'}))resetIcon.style.setProperty(k,v,'important')
 const glyph=resetIcon.querySelector('svg')
 if(glyph)for(const [k,v] of Object.entries({display:'block',width:'14px',height:'14px',margin:'0',padding:'0',flex:'none'}))glyph.style.setProperty(k,v,'important')

 const grid=form.createDiv()
 grid.style.cssText='display:contents'
 const save=()=>{
  core.settings.filters630={...values};for(const k of Object.keys(core.settings.viewPrefs30||{}))if(k.startsWith(section.value+'|'))delete core.settings.viewPrefs30[k];if(core.settings.lastMedia30)delete core.settings.lastMedia30[section.value];core.save()
  for(const other of core.panels||[])if(other.tab===section.value&&!other.path){clearHomeRoute341(core,other);initialDashboard341(core,other,other.tab,works,collections);core.queue24(other)}
 }
 function paint(){
 grid.empty()
 const tab=section.value,key=scope18(tab)
 const local=scoped18(tab,values,selected)
 const fields=tab==='Estante'?shelfFields21(works,local,grouped207(core.settings)):options630(works,local,collections)[tab]
 form.dataset.count=String(fields.length+(key?-1:1)+(tab==='Início'&&curationMode900(core.settings)?1:0))
 form.classList.toggle('scoped211',!!key)
 if(key){
 const row=(label,scope,kind,change)=>{
  const wrap=grid.createDiv({cls:'mediaPrefs346 mediaFrame347'})
  const heading=wrap.createEl('span',{cls:'mediaPrefLabel346',text:present(label)})
  heading.id='ph-media346-'+(++labelId657)
  const strip=wrap.createDiv({cls:'profileTabs21 '+kind})
  strip.setAttribute('role','group');strip.setAttribute('aria-labelledby',heading.id)
  mediaButtons346(strip,scope,change)
 }
 row('Mídias iniciais',start(tab),'initialMedia346',name=>{values[key]=name;selected=name;save();paint()})
 row('Filtros por seleção',selected,'profileMedia346',name=>{selected=name;paint()})
 }
 for(const [k,title,opts] of fields){
 if(k===key)continue
 add(grid,title,opts,local[k],value=>{
 if(!key){values[k]=value;save();return}
 local[k]=value
 const valid=tab==='Estante'?shelfValues21(works,local,grouped207(core.settings)).out:preset630(tab,works,{...local,profiles18:undefined},undefined,collections)
 const profile={}
 for(const [field] of options630(works,valid,collections)[tab])if(field!==key)profile[field]=valid[field]
 const profiles=values.profiles18||{}
 values.profiles18={...profiles,[tab]:{...profiles[tab],[selected]:profile}}
 save()
 if(k==='format8'||k==='kind123')paint()
 })
 }
 if(tab==='Início'){
  const selector=add(grid,'Comprar',[['dynamic','Dinâmico'],['intelligent','Inteligente']],curationMode900(core.settings)?'intelligent':'dynamic',async v=>{
   const prior=core.settings.curation900
   core.settings.curation900=v==='intelligent'
   selector.disabled=true
   try{if(await core.save()===false)throw Error('Não foi possível salvar a preferência.')}
   catch(e){core.settings.curation900=prior;selector.value=curationMode900(core.settings)?'intelligent':'dynamic';new Notice(e.message);return}
   finally{selector.disabled=false}
   redrawCuration900(core);core.sync800?.schedule(500);paint()
  })
 }
 if(tab==='Estante'){
  const row=grid.createDiv()
  row.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:1 0 100%;min-width:0'
  for(const [pref,label] of [['groupEditions700','Agrupar edições'],['motion700','Folhear capas']]){
   add(row,label,[['on','Sim'],['off','Não']],core.settings[pref]===false?'off':'on',v=>{
    core.settings[pref]=v==='on';core.save()
    for(const panel of core.panels||[])if(!panel.path&&['Estante','Coleções'].includes(panel.tab))core.queue24(panel)
   })
  }
 }
 }
 paint()
}
function edit630(b,tone){
 b.addClass('edit630')
 for(const [k,v] of Object.entries({'--ph-ink':tone,color:tone,'-webkit-text-fill-color':'currentColor',background:'transparent',border:'0','box-shadow':'none',padding:'0',margin:'0',width:'24px',height:'24px'}))b.style.setProperty(k,v,'important')
 return b
}

// 2.0 · Routines shared by the home screen, editors and diagnostics.
function concise200(raw,limit=320){
 const text=String(raw??'').replace(/\s+/gu,' ').trim()
 if(!text)return ''
 // Keep complete sentences. Do not turn initials, abbreviations or decimals into sentence breaks.
 const ends=[...text.matchAll(/[.!?…]+[”’"»)]*(?=\s+|$)/gu)].filter(hit=>{
  const prefix=text.slice(0,hit.index)
  return !hit[0].startsWith('.')||!/(?:^|\s)(?:\p{Lu}|[Dd]ra?|[Ss]ra?|[Vv]ol|[Pp]rof|[Jj]r|[Ss]t|[Mm]rs?|[Mm]s)$/u.test(prefix)
 })
 const points=ends.map(x=>x.index+x[0].length).filter(i=>i<=limit)
 if(points.length){
  const stop=points[Math.min(1,points.length-1)]
  if(stop>=52||points.length>=2||stop===text.length)return text.slice(0,stop)
 }
 if(text.length<=limit)return text
 const first=text.slice(0,limit-1)
 const cut=Math.max(first.lastIndexOf(' — '),first.lastIndexOf('; '),first.lastIndexOf(', '))
 const brief=(cut>limit*.66?first.slice(0,cut):first.replace(/\s+\S*$/u,'')).replace(/[\s,;:–—-]+$/u,'')
 return Array.from(brief).slice(0,limit-1).join('')+'…'
}
function summaryTools200(input,header){
 const count=header.createEl('small'),shorten=button(header,'Encurtar',e=>{
  e.preventDefault();e.stopPropagation()
  if(original&&input.value===brief){input.value=original;original=brief=''}
  else{original=input.value;brief=concise200(original);input.value=brief}
  input.dispatchEvent(new Event('input',{bubbles:true}))
 })
 count.style.cssText='font-variant-numeric:tabular-nums;font-size:11px;color:var(--text-muted)'
 shorten.addClass('brief200')
 let original='',brief=''
 function update(){
  if(input.value!==brief)original=brief=''
  const n=Array.from(input.value).length
  count.setText(n+' caracteres')
  const rollback=!!original&&input.value===brief
  shorten.setText(rollback?'Desfazer':'Encurtar')
  shorten.style.setProperty('display',rollback||n>200&&concise200(input.value)!==input.value?'inline-flex':'none','important')
 }
 input.addEventListener('input',update);update()
}
function internalDate320(value){const d=launch(value);return d&&validLaunch(d)?d:''}
function seasonDate320(m,s){return internalDate320(m.seasonReleases320?.[s])||internalDate320(m.episodeReleases?.[s]?.[1])}
function releasedInternal320(value,status,today=date()){
 const d=internalDate320(value)
 if(!d)return status!=='announced'
 const prefix=today.slice(0,d.length)
 return d<prefix||d===prefix&&(d.length===10||status==='released')
}
function internalSchedule320(m){
 return !!(Object.keys(m.seasonReleases320||{}).length||Object.keys(m.seasonReleaseStatus320||{}).length||Object.values(m.episodeReleases||{}).some(e=>Object.values(e||{}).some(Boolean))||Object.values(m.episodeReleaseStatus320||{}).some(e=>Object.values(e||{}).some(Boolean)))
}
function episodeAvailable320(m,s,e,today=date()){
 const d=seasonDate320(m,s),ss=m.seasonReleaseStatus320?.[s],ed=internalDate320(m.episodeReleases?.[s]?.[e]),es=m.episodeReleaseStatus320?.[s]?.[e]
 if(d&&!releasedInternal320(d,m.seasonReleases320?.[s]?ss:m.episodeReleaseStatus320?.[s]?.[1]||ss,today)||!d&&ss==='announced'&&!ed&&es!=='released')return false
 if(ed||es)return releasedInternal320(ed,es,today)
 // An announced season with a known premiere does not imply that every later episode is out.
 if(ss==='announced'||m.seasonReleases320?.[s]&&ss!=='released')return e===1&&!!d
 return true
}
function seasonExtent320(m,s){return Math.max(0,+m.seasons?.[s]||0,+(m.season||1)===+s?+m.total||0:0,+m.knownEpisodes320?.[s]||0,...Object.keys(m.episodeNames?.[s]||{}).map(Number).filter(Number.isFinite),...Object.keys(m.episodeReleases?.[s]||{}).map(Number).filter(Number.isFinite),...Object.keys(m.episodeReleaseStatus320?.[s]||{}).map(Number).filter(Number.isFinite),...Object.keys(m.episodeDurations440?.[s]||{}).map(Number).filter(Number.isFinite))}
function seenEpisode320(r,e){return r.checked?r.checked.includes(e):e<=r.n}
function freezeCompleted320(m){
 if(m.status!==states[1])return
 migrateRatings230(m)
 const rows=seasonStats174(m).rows
 m.completedBefore20={...m.completedBefore20,...Object.fromEntries(rows.map(r=>[r.id,r.n]))}
 m.seasonPositions={...m.seasonPositions,...Object.fromEntries(rows.map(r=>[r.id,r.n]))}
}
function assertReleasedProgress320(m,s,n,when=date(),checks=null){
 if(!series(m.format)||!n)return
 if(!Number.isSafeInteger(n)||n>10000||n<0)throw Error('Quantidade de episódios inválida.')
 const list=checks||Array.from({length:n},(_,i)=>i+1)
 if(list.some(e=>!episodeAvailable320(m,s,e,when)))throw Error('Há episódios ainda não lançados na temporada '+s+' na data do registro.')
}
function seriesWaiting320(m,today=date()){
 return series(m.format)&&internalSchedule320(m)&&!nextEpisode200(m,today)
}
// A season is finished only when the complete known episode set has been watched.
function seasonComplete461(r){
 const total=r.t
 return Number.isSafeInteger(total)&&total>0&&r.known<=total&&r.n===total&&(!r.checked||Array.isArray(r.checked)&&r.checked.length===total&&new Set(r.checked).size===total&&r.checked.every(e=>Number.isInteger(e)&&e>=1&&e<=total))
}
function effectiveSeriesStatus320(m,today=date()){
 const status=normalize(m.status||m.estado)
 if(!series(m.format)||[states[3],states[4]].includes(status))return status
 if(status===states[1])return nextEpisode200(m,today)?states[0]:status
 const a=seasonStats174(m,today)
 if(a.n>0&&a.rows.every(seasonComplete461))return states[1]
 // Preserve the existing work-level rule for being caught up with released episodes.
 if(status===states[0]&&internalSchedule320(m)&&a.n>0&&a.rows.every(r=>r.n>=r.available))return states[1]
 if(status===states[2]&&a.n>0)return states[0]
 return status
}
function displayDate320(d){return d.split('-').reverse().join('/')}
function nextEpisode200(m,today=date()){
 if(!series(m.format)||m.phExample161||m.status===states[4]||release25(m,today)>0)return
 for(const r of seasonStats174(m,today).rows){
  const extent=r.t||r.known
  if(!extent){if(r.n)continue;return}
  if(!Number.isSafeInteger(r.n)||r.n<0||r.n>extent)return
  if(r.checked&&(!Array.isArray(r.checked)||r.checked.length!==r.n||new Set(r.checked).size!==r.n||r.checked.some(ep=>!Number.isInteger(ep)||ep<1||ep>extent)))return
  if(r.n===extent)continue
  let ep=r.n+1
  if(r.checked){const seen=new Set(r.checked);ep=1;while(seen.has(ep))ep++}
  if(ep==null||!episodeAvailable320(m,r.id,ep,today))return
  return {sn:r.id,ep,label:'T'+r.id+' · Ep. '+ep}
 }
}
function playable200(m,today=date(),group){
 return !product570(m.format)&&m.type==='work'&&!m.phExample161&&!wish25(m)&&!future261(group,m,today)
}
function nextVolume201(vs,today=date(),group){
 // Keep a deliberately started volume, even if it was read out of order.
 const available=m=>playable200(m,today,group)&&!seriesWaiting320(m,today)&&(normalize(m.status)!==states[2]||!collect(m.format)||!!m.owned)
 const real=vs.filter(x=>!x.m.phExample161)
 const reading=real.filter(x=>effectiveSeriesStatus320(x.m,today)===states[0]&&available(x.m))
 if(reading.length)return reading.sort((a,b)=>(b.f?.stat?.mtime||0)-(a.f?.stat?.mtime||0))[0]
 if(group&&composition352(group,real)==='independent')return real.find(x=>available(x.m)&&[states[2],states[3]].includes(effectiveSeriesStatus320(x.m,today)))
 const numbered=real.filter(x=>Number.isSafeInteger(+x.m.volume)&&+x.m.volume>0).sort((a,b)=>+a.m.volume-+b.m.volume)
 if(!numbered.length)return real.find(x=>[states[2],states[3]].includes(x.m.status)&&available(x.m))
 let expected=1
 for(let i=0;i<numbered.length;i++){
  const x=numbered[i]
  if(+x.m.volume!==expected||+numbered[i+1]?.m.volume===expected)return
  if(!resolved273(x.m,today))return available(x.m)?x:undefined
  expected++
 }
}
function orderResume291(next,mode,affinity,title){
 if(mode==='Há mais tempo')next.reverse()
 if(mode==='A – Z')next.sort((a,b)=>title(a).localeCompare(title(b),'pt',{numeric:true}))
 if(mode==='Por afinidade')next.sort((a,b)=>Number(b.m.status===states[0]||platinumPending920(b.m))-Number(a.m.status===states[0]||platinumPending920(a.m))||affinity(b)-affinity(a))
 return next
}
const homeKinds291=['resume','buy','launch']
const homeLabels291={resume:'Continuar',buy:'Comprar',launch:'Lançamentos'}
function splitMedia213(settings){
 if(settings.mediaSplit213)return
 const f=settings.filters630||{},profiles=f.profiles18||{}
 for(const [tab,scope,format] of [['Estante','shelf','format8'],['Autores','authorShelf1712',null],['Coleções','collectionShelf252','kind123']]){
  const p=profiles[tab]||{},old=p.Quadrinhos
  if(f[scope]==='Quadrinhos'&&format&&(old?.[format]??f[format])==='Mangá')f[scope]='Mangás'
  if(!old)continue
  const manga={...(p['Mangás']||old)},comics={...old}
  if(format){
   if(manga[format]&&manga[format]!=='Mangá')delete manga[format]
   if(comics[format]==='Mangá')delete comics[format]
  }
  profiles[tab]={...p,'Mangás':manga,Quadrinhos:comics}
 }
 f.profiles18=profiles;settings.filters630=f
 const expand=media=>Array.isArray(media)?[...new Set(media.flatMap(k=>k==='Quadrinhos'?['Mangás','Quadrinhos']:[k]))]:media
 if(Array.isArray(settings.oracleMedia206))settings.oracleMedia206=expand(settings.oracleMedia206)
 for(const kind of homeKinds291){
  const p=settings.home291?.[kind]
  if(p&&Array.isArray(p.media))p.media=expand(p.media)
 }
 settings.mediaSplit213=true
}
// 4.3: the old Filmes tab contained both live-action screen categories.
function splitScreen430(settings){
 if(settings.screenSplit430)return false
 const f=settings.filters630||{},profiles=f.profiles18||{}
 const expand=value=>{
  const selected=mediaSections346(value)
  return mediaScope346(selected.flatMap(n=>n==='Filmes'?['Séries','Filmes']:[n]))
 }
 const migrate=(entries,format)=>{
  const next={}
  for(const [key,data] of Object.entries(entries||{})){
   if(!data||typeof data!=='object')continue
   const name=mediaScope346(key),target=expand(key)
   // Explicitly saved new scopes win over the copies from the former combined tab.
   if(name==='Filmes'||name==='Séries,Filmes'){
    next[target]={...data}
    for(const medium of ['Séries','Filmes']){
     const copy={...data},value=format&&copy[format]
     if(value&&value!=='Todos os Tipos'&&(!mediaMatches346({format:String(value).replace(/ de anime$/,''),anime174:String(value).endsWith(' de anime')},medium)))delete copy[format]
     if(!next[medium])next[medium]=copy
    }
   }else next[target]={...data}
  }
  return next
 }
 for(const [tab,field,format] of [['Estante','shelf','format8'],['Autores','authorShelf1712',null],['Coleções','collectionShelf252','kind123'],['Recomendado','recommendShelf370',null]]){
  if(f[field]!=null)f[field]=expand(f[field])
  if(profiles[tab])profiles[tab]=migrate(profiles[tab],format)
  if(settings.viewPrefs30){
   const entries={}
   for(const [key,value] of Object.entries(settings.viewPrefs30))if(key.startsWith(tab+'|')){entries[key.slice(tab.length+1)]=value;delete settings.viewPrefs30[key]}
   for(const [key,value] of Object.entries(migrate(entries,format)))settings.viewPrefs30[tab+'|'+key]=value
  }
  if(settings.lastMedia30?.[tab]!=null)settings.lastMedia30[tab]=expand(settings.lastMedia30[tab])
 }
 f.profiles18=profiles;settings.filters630=f;settings.screenSplit430=true
 return true
}
function bands582(raw,kind){
 if(!Array.isArray(raw))return []
 const choices=kind==='buy'?allAffinityBands931:affinityBands372
 return choices.map(([name])=>name).filter(name=>raw.includes(name))
}
function matches582(x,bands,taste){
 if(!bands?.length)return true
 const score=cultural570(x)?taste.evaluate(x).score:null
 return bands.includes(affinityName931(score))
}
function queuePrefs291(settings,kind,now=Date.now()){
 const raw=settings?.home291?.[kind],seen=new Set(),deferred=[]
 for(const item of Array.isArray(raw?.deferred)?raw.deferred:[]){
  if(typeof item?.path!=='string'||!item.path||seen.has(item.path)||!(item.until===null||Number.isFinite(item.until)&&item.until>now))continue
  seen.add(item.path);deferred.push({path:item.path,until:item.until})
 }
 return {bands:bands582(raw?.bands,kind),media:oracleSelection206(raw?.media),deferred,showVolumes964:raw?.showVolumes964===true,themes:(Array.isArray(raw?.themes)?raw.themes:[]).filter(t=>themeNames30.includes(t))}
}
// Cards in the home queues are individual works, not collection cards.
// Affinity may use a collection length, but an explicit filter must match the work’s labels.
function queueVisible291(rows,prefs,taste){
 const hidden=new Set(prefs.deferred.map(x=>x.path))
 return rows.filter(x=>{
   if(hidden.has(queueIdentity320(x))||prefs.media.length&&!prefs.media.includes(oracleType206(x.m)))return false
   if(!matchThemes30(x.m,"",prefs.themes))return false
   if(prefs.showVolumes964!==true&&prefs.sequenceFilter962&&!prefs.sequenceFilter962(x))return false
   return prefs.exemptRare?.(x)||matches582(x,prefs.bands,taste)
 })
}
function remapHome291(settings,fn){
 if(!settings.home291)return
 for(const kind of homeKinds291){
  const pref=queuePrefs291(settings,kind)
  settings.home291[kind]={...pref,deferred:pref.deferred.map(x=>{const at=x.path.indexOf('#ph-launch:'),path=at<0?x.path:x.path.slice(0,at),next=fn(path);return {...x,path:next?(next+(at<0?'':x.path.slice(at))):next}}).filter(x=>x.path)}
 }
}
async function updateHome291(core,kind,fn,redraw,priceDraft){
  if(core.busyHome291)return false
  core.busyHome291=true
  const prior=core.settings.home291,applyPrice=kind==='buy'&&priceDraft
  const previous=applyPrice?{curationMax902:core.settings.curationMax902,curationRareExempt974:core.settings.curationRareExempt974}:null
  try{
    const pref=queuePrefs291(core.settings,kind),next={...prior,[kind]:fn(pref)}
    core.settings.home291=next
    if(applyPrice)Object.assign(core.settings,priceDraft)
    if(await core.save()===false)throw Error('Não foi possível salvar as preferências do Início.')
  }catch(err){
    core.settings.home291=prior
    if(previous)for(const [key,value] of Object.entries(previous)){
      if(value===undefined)delete core.settings[key]
      else core.settings[key]=value
    }
    new Notice(err.message||'Não foi possível salvar a recomendação.')
    return false
  }finally{core.busyHome291=false}
  redraw();return true
}
function chooseDelay291(core,kind,x,redraw){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d);d.modalEl.addClass('homeDelay291')
 d.titleEl.setText('Adiar · '+homeLabels291[kind])
 c.createDiv({cls:'delayTitle291',text:displayTitle252(x)+(x.launch320?' · '+x.launch320.label:'')})
 c.createEl('style',{text:`
 .modal.homeDelay291{width:min(356px,calc(100vw - 24px))!important}
 .delayTitle291{font-size:13px;font-weight:500;margin:0 0 12px;color:var(--text-normal)}
 .delayChoices291{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 .ph-util618 .delayChoices291 button.pd-control{width:100%;min-height:36px!important}
 `})
 const grid=c.createDiv({cls:'delayChoices291'})
 const apply=async until=>{
  if(await updateHome291(core,kind,p=>({...p,deferred:[...p.deferred.filter(y=>y.path!==queueIdentity320(x)),{path:queueIdentity320(x),until}]}),redraw))d.close()
 }
 for(const days of [1,7,30,null])button(grid,days===null?'Até reativar':days===1?'1 dia':days+' dias',()=>{
  const until=new Date();if(days!==null)until.setDate(until.getDate()+days)
  return apply(days===null?null:+until)
 })
 d.open()
}
function deferredDialog291(core,kind,rows,redraw){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d);d.modalEl.addClass('deferredModal291')
 d.titleEl.setText('Adiadas · '+homeLabels291[kind])
 c.createEl('style',{text:`
 .modal.deferredModal291{width:min(var(--delayWidth589,440px),calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;max-height:min(80vh,760px);max-height:min(80dvh,760px);display:flex;flex-direction:column;overflow:hidden}
 @media(min-width:730px){
 .modal.deferredModal291[data-layout589="medium"],.modal.deferredModal291[data-layout589="large"]{--delayWidth589:820px}}
 @media(min-width:730px) and (max-height:680px){.modal.deferredModal291[data-layout589="compact"]{--delayWidth589:820px}}
 @media(min-width:1100px){.modal.deferredModal291[data-layout589="large"]{--delayWidth589:1160px}}
 .modal.deferredModal291 .modal-content{container-type:inline-size;min-height:0;display:flex;flex-direction:column;overflow:hidden}
 .modal.deferredModal291 .ph-foot{flex:none;display:flex;justify-content:flex-end;margin-top:8px;padding-top:10px}
 .modal.deferredModal291 .ph-foot:empty{display:none}
 .deferredModal291 .deferredList291{display:grid;grid-template-columns:minmax(0,1fr);column-gap:24px;overflow:auto;min-height:0;max-height:60vh;max-height:60dvh;overscroll-behavior:contain;align-content:start;padding-right:4px}
 @container(min-width:650px){.deferredModal291 .deferredList291{grid-auto-flow:column;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--rowsTwo600),auto)}}
 @container(min-width:1000px){.deferredModal291 .deferredList291{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(var(--rowsThree600),auto)}}
 .deferredModal291 .delayRow291>div{min-width:0;overflow-wrap:anywhere}
 .deferredList291>.delayRow291{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:9px 2px;border-bottom:1px solid var(--background-modifier-border)}
 .deferredList291 strong{display:block;font-size:13px;font-weight:500;color:var(--tone291,var(--text-normal))}
 .deferredList291 small{display:block}
 .ph-util618 .deferredList291 button.pd-control{--tone618:#71bba8;white-space:nowrap!important}
 `})
 const list=c.createDiv({cls:'deferredList291'}),foot=c.createDiv({cls:'ph-foot'})
 const byPath=new Map(rows.map(x=>[queueIdentity320(x),x]))
 const paint=()=>{
  list.empty();foot.empty()
  const deferred=queuePrefs291(core.settings,kind).deferred.filter(i=>byPath.has(i.path)).sort((a,b)=>(a.until??Infinity)-(b.until??Infinity))
  d.modalEl.setAttribute('data-layout589',deferred.length>26?'large':deferred.length>8?'medium':deferred.length>4?'compact':'short')
  list.style.setProperty('--rowsTwo600',String(Math.max(1,Math.ceil(deferred.length/2))));list.style.setProperty('--rowsThree600',String(Math.max(1,Math.ceil(deferred.length/3))))
  const restore=async paths=>{
   if(await updateHome291(core,kind,p=>({...p,deferred:p.deferred.filter(x=>!paths.includes(x.path))}),redraw))paint()
  }
  if(!deferred.length){list.createEl('small',{text:'Nenhuma recomendação adiada.'});return}
  for(const item of deferred){
   const x=byPath.get(item.path),row=list.createDiv({cls:'delayRow291'}),name=row.createDiv()
   const tone=oracleMark206([oracleType206(x.m)])[1]
   name.style.setProperty('--tone291',tone)
   name.createEl('strong',{text:displayTitle252(x)+(x.launch320?' · '+x.launch320.label:'')})
   name.createEl('small',{text:item.until===null?'Até reativar':'Até '+new Date(item.until).toLocaleDateString('pt-BR')+' · '+new Date(item.until).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})})
   const b=button(row,'',()=>restore([item.path]));setIcon(b.createEl('span'),'rotate-ccw');b.createSpan({text:'Reativar'})
   quiet657(b,'Reativar · '+displayTitle252(x)+(x.launch320?' · '+x.launch320.label:''))
  }
  if(deferred.length>1)button(foot,'Reativar Todas',()=>restore(deferred.map(x=>x.path)),true)
 }
 paint();d.open()
}
// Comprar: identificadores locais dispersos, sem comparação de títulos.
const buyId325=x=>hash141('buy325|'+x.f.path)
const buyHashOrder325=(a,b)=>a===b?0:a<b?-1:1
const buyScoreDiff325=(a,b)=>Math.round(a*1e8)-Math.round(b*1e8)
// Measure alpha once per loaded local resource. Only cache coordinates, never decoded images.
const boundsCache572=new Map()
function bounds572(data,n){
 let l=n,t=n,r=-1,b=-1
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(data[4*(y*n+x)+3]<3)continue
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<l||b<t)return null
 return {l:Math.max(0,l-1)/n,r:Math.min(n,r+2)/n,t:Math.max(0,t-1)/n,b:Math.min(n,b+2)/n}
}
function art572(host,img,v,file){
 host.classList.add('product572')
 for(const node of [host,img])for(const [key,value] of [['background','transparent'],['box-shadow','none'],['border','0']])node.style.setProperty(key,value,'important')
 img.style.setProperty('object-fit','contain','important')
 img.style.setProperty('border-radius','0','important')
 if(host.dataset.artShape270==='circle'||(file&&['png','webp','avif','gif','jpg'].some(ext=>v.getAbstractFileByPath?.('Anexos/Originais/'+file.name+'.'+ext))))return
 img.addEventListener('load',()=>{
  const w=img.naturalWidth,h=img.naturalHeight,key=img.currentSrc||img.src
  if(!w||!h||!key||key.startsWith('data:'))return
  try{
   let box=boundsCache572.get(key)
   if(box===undefined){
    const c=img.ownerDocument.createElement('canvas'),n=192
    c.width=c.height=n
    const ctx=c.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(img,0,0,n,n)
    box=bounds572(ctx.getImageData(0,0,n,n).data,n)
    if(boundsCache572.size>=256)boundsCache572.delete(boundsCache572.keys().next().value)
    boundsCache572.set(key,box)
   }
   if(!box)return
   const ratio=host.dataset.artShape270==='square'?1:5/7
   const sx=Math.min(1,w/h/ratio),sy=Math.min(1,ratio*h/w)
   const scale=Math.min(8,.96/Math.max((box.r-box.l)*sx,(box.b-box.t)*sy))
   if(scale<=1.01)return
   const x=(1-box.r-box.l)*50*sx,y=(1-box.t-box.b)*50*sy
   img.style.setProperty('transform-origin','center','important')
   img.style.setProperty('transform','scale('+scale+') translate('+x+'%,'+y+'%)','important')
  }catch{} // Protected canvases keep the entire local image in view.
 },{once:true})
}
function stockTone572(n,total){return tone(!n?states[2]:n===total?states[1]:states[0])}
function stockFoot572(foot,vs){
 const n=vs.filter(x=>x.m.owned).length,total=vs.length,color=stockTone572(n,total)
 const ratio=total?n/total:0,label=n+' / '+total,percent=collectionPercent210(ratio)
 const fill=foot.createDiv({cls:'track158'}).createDiv()
 fill.style.backgroundColor=color;fill.style.width=100*ratio+'%'
 const line=foot.createDiv({cls:'line158'})
 line.createEl('span',{text:label}).style.color=color
 line.createEl('span',{cls:'pct158',text:percent}).style.color=color
 return label+' no acervo · '+percent
}
// Only explicit preferences and inventory, separated by profile. No consumption samples.
function interest572(works,groups,fav){
 const owner=identities240(groups),profiles=new Map()
 const key=m=>JSON.stringify([owner(m),m.format,m.collection||maker570(m)])
 for(const x of works){
  if(cultural570(x)||x.m.phExample161)continue
  const k=key(x.m),p=profiles.get(k)||{owned:0,likes:0,ratings:0,sum:0}
  if(x.m.owned)p.owned++
  if(fav(x))p.likes++
  const note=rating170(x.m.rating)
  if(note){p.ratings++;p.sum+=note-3}
  profiles.set(k,p)
 }
 return (x,g)=>{
  const p=profiles.get(key(x.m))||{},groupFav=g&&fav(g),ownFav=fav(x)
  const score=(ownFav?3:0)+(groupFav?1:0)+Math.min(.4,(p.owned||0)*.1)+Math.min(.3,(p.likes||0)*.1)+(p.ratings?p.sum/(p.ratings+2)*.3:0)
  return {score,reason:ownFav?'Favorito':groupFav?'Coleção favorita':p.owned&&x.m.collection?'Ampliar coleção':p.likes&&x.m.collection?'Favoritos na coleção':'Wishlist',family:key(x.m)}
 }
}
function mix572(priority,picks,products,rotation){
 const mixed=[...priority,...picks]
 const slots=new Map()
 for(const r of products){
  const format=r.x.m.format
  const {best,score,dayKey}=slots.get(format)||{}
  const value=(r.interest572?.score||0)-rotation.penalty(r.buyKey325)
  const diff=best?buyScoreDiff325(value,score):1
  if(diff<0)continue
  const key=hash141('shop572|'+rotation.day+'|'+r.buyKey325)
  if(diff>0||buyHashOrder325(key,dayKey)<0)slots.set(format,{best:r,score:value,dayKey:key})
 }
 let next=priority.length
 for(const {best} of [...slots.values()].sort((a,b)=>buyScoreDiff325(b.score,a.score)||buyHashOrder325(a.dayKey,b.dayKey))){
  const index=Math.max(next,best.reason==='Favorito'?0:2)
  mixed.splice(index,0,best);next=index+3
 }
 return mixed
}

function homePlan290(works,groups,isFav=()=>false,today=date(),affinity,members=membersForPanel1032(works)){
 if(!affinity){const p=tasteProfile400(works,groups,{today});affinity=x=>p.evaluate(x).score}
 const original=new Map(works.map(x=>[x.f.path,x]))
 const groupsByPath=new Map(groups.map(g=>[g.f.path,g])),composition=compositionIndex352(works,groups)
 const resumes=new Map(),shopping=new Map()
 const real=x=>!x.m.phExample161
 const bought=m=>!collect(m.format)||!!m.owned&&!wish25(m)
 const state=m=>effectiveSeriesStatus320(m,today)
 const when=x=>String(x?.m.finished||x?.m.date||x?.m.started||'')
 const eligibleBuy=(x,g)=>real(x)&&wish25(x.m)&&!x.m.owned&&![states[3],states[4]].includes(state(x.m))&&!future261(g?.m,x.m,today)
 const available=(x,g)=>real(x)&&cultural570(x)&&bought(x.m)&&!future261(g?.m,x.m,today)&&!seriesWaiting320(x.m,today)
 const titleOrder=(a,b)=>collator214.compare(a.x.m.title||a.x.f.basename||a.x.f.path,b.x.m.title||b.x.f.basename||b.x.f.path)
 const priorityOrder=(a,b)=>a.rank-b.rank||Number(b.fav)-Number(a.fav)||buyScoreDiff325(b.affinity,a.affinity)||b.when.localeCompare(a.when)
 const order=(a,b)=>priorityOrder(a,b)||titleOrder(a,b)
 const buyOrder=(a,b)=>priorityOrder(a,b)||buyHashOrder325(buyId325(a.x),buyId325(b.x))
 const add=(map,x,rank,reason,ref,g)=>{
  const row=original.get(x.f.path)
  if(!row)return
  const item={x:row,rank,reason,when:when(ref||row),fav:!!(isFav(row)||g&&isFav(g)),affinity:cultural570(row)?(map===shopping&&purchaseRating1001(row)||affinity(row)):0}
  const prior=map.get(row.f.path)
  if(!prior||(map===shopping?buyOrder:order)(item,prior)<0)map.set(row.f.path,item)
 }
 for(const g of groups){
  if(g.m.phExample161||composition.get(g.f.path)?.mode==='independent')continue
  const vs=members(g.f.path).filter(real)
  // Em coleções pausadas/abandonadas não sugerimos retomar nem comprar.
  if(!vs.length||[states[3],states[4]].includes(collection209(g.m,vs,today).status))continue
  // A ordem explícita é a mesma usada na ficha; não pule cadastro ausente ou posições duplicadas.
  const slots=new Map()
  let conflict=false
  for(const x of vs){
   const n=Number(x.m.volume)
   if(!Number.isSafeInteger(n)||n<1||n>10000||slots.has(n)){conflict=true;break}
   slots.set(n,x)
  }
  if(conflict)continue
  let i=1
  while(slots.has(i)&&resolved273(slots.get(i).m,today))i++
  const x=slots.get(i),previous=slots.get(i-1),active=vs.some(w=>state(w.m)===states[0]&&available(w,g))
  const printed=volumes22(g.m,vs),nextLabel=printed?'Próximo volume':'Próxima obra'
  if(x&&state(x.m)===states[2]){
   if(previous&&!active&&available(x,g)){
    // Reutiliza a regra do Oráculo para a primeira obra pendente da sequência.
    const next=nextVolume201(vs,today,g.m)
    if(next?.f.path===x.f.path)add(resumes,x,0,nextLabel,previous,g)
   }
   if(eligibleBuy(x,g)){
    if(previous||active)add(shopping,x,0,'Falta para continuar',previous||x,g)
    else if(i===1&&vs.every(w=>!w.m.owned&&wish25(w.m)))add(shopping,x,isFav(original.get(x.f.path))||isFav(g)?3:affinity(original.get(x.f.path))?4:5,printed?'Primeiro volume da coleção':'Primeira obra da coleção',x,g)
    else if(isFav(original.get(x.f.path))||isFav(g))add(shopping,x,3,'Iniciar coleção favorita',x,g)
    else if(affinity(original.get(x.f.path)))add(shopping,x,4,'Afinidade',x,g)
   }
  }else if(x&&state(x.m)===states[0]&&available(x,g)){
   // Só antecipa uma compra se a obra imediatamente seguinte ainda precisa ser adquirida.
   let j=i+1
   while(slots.has(j)&&resolved273(slots.get(j).m,today))j++
   const next=slots.get(j)
   if(next&&state(next.m)===states[2]&&eligibleBuy(next,g))add(shopping,next,1,nextLabel,x,g)
  }
  // Oportunidade secundária: um único item faltante de uma coleção encerrada e totalmente cadastrada.
  const total=Number(g.m.total)
  if(g.m.publication222==='ended'&&Number.isSafeInteger(total)&&total>=2&&total===slots.size&&[...slots.keys()].every(n=>n<=total)&&vs.every(w=>collect(w.m.format))){
   const missing=vs.filter(w=>!bought(w.m))
   if(missing.length===1&&eligibleBuy(missing[0],g))add(shopping,missing[0],2,'Completar coleção',missing[0],g)
  }
 }
 const shoppingInterest=interest572(works,groups,isFav)
 for(const x of works){
 const platinum920=platinumPending920(x.m)
 const episode920=series(x.m.format)&&effectiveSeriesStatus320(x.m,today)===states[0]&&nextEpisode200(x.m,today)
 if((platinum920||episode920)&&available(x,groupsByPath.get(x.m.collection))&&!paths222(x.m).some(path=>{const g=groupsByPath.get(path);return g&&(composition.get(path)?.mode==='independent'?dropped209(g.m):[states[3],states[4]].includes(collection209(g.m,members(path),today).status))}))add(resumes,x,0,platinum920?'Platina':'Próximo Episódio',x)
  // Os favoritos avulsos não criam recomendações que pulem a ordem de uma coleção.
  const linked=paths222(x.m).filter(path=>groupsByPath.has(path)),parent=groupsByPath.get(x.m.collection)||groupsByPath.get(linked[0])
  if(!cultural570(x)){
   if(eligibleBuy(x,parent)&&!linked.some(path=>dropped209(groupsByPath.get(path).m))){
    const interest=shoppingInterest(x,parent)
    add(shopping,x,4,interest.reason,x,parent)
    shopping.get(x.f.path).interest572=interest
   }
   continue
  }
  if(!serialPath352(x.m,composition)&&!linked.some(path=>dropped209(groupsByPath.get(path).m))&&eligibleBuy(x,parent)){
   if(isFav(x))add(shopping,x,3,'Favorito',x)
   else if(affinity(x))add(shopping,x,4,'Afinidade',x)
  }
 }
 return {
  resume:[...resumes.values()].sort(order),
  buy:[...shopping.values()].sort(buyOrder),
  hasWishlist:works.some(x=>eligibleBuy(x,groupsByPath.get(x.m.collection)))
 }
}
function oracle201(works,today=date(),collectionMeta=new Map()){
 works=works.filter(cultural570)
 const groups=new Map(),choices=new Set(),independent=new Set()
 for(const x of works){
  if(x.m.phExample161)continue
  for(const path of paths222(x.m)){
   if(!groups.has(path))groups.set(path,[])
   groups.get(path).push(x.m.collection===path?x:project22(x,extra22(x.m).find(v=>v.path===path)))
  }
 }
 for(const [path,vs] of groups){
  const g=collectionMeta.get(path)
  if(g&&composition352(g,vs)==='independent'){if(!dropped209(g))independent.add(path);continue}
  const next=nextVolume201(vs,today,g)
  if(next)choices.add(next.f.path)
 }
 return works.filter(x=>{
  const m=x.m,links=paths222(m)
  if(!playable200(m,today,collectionMeta.get(m.collection))||seriesWaiting320(m,today))return false
  if(platinumPending920(m)||[states[0],states[3]].includes(effectiveSeriesStatus320(m,today)))return true
  return m.status===states[2]&&(!collect(m.format)||!!m.owned)&&(!links.length||links.every(path=>independent.has(path))||choices.has(x.f.path))
 })
}
// Full actionable inventory, independent of the home shortlist, rotation and snoozes.
const affinityBands372=[['Muito Alta',4.2,'#82cc72'],['Alta',3.8,'#b7d477'],['Moderada',3.5,'#e6b561'],['Baixa',0,'#e28288']]
const affinityOptions372=['Afinidades',...affinityBands372.map(a=>a[0])]
const allAffinityBands931=[...affinityBands372,['Sem Afinidade',-1,'#999999']]
const priceOrders916=['Maior Preço','Menor Preço']
const recommendBands911=[...affinityOptions372,'Sem Afinidade','Inteligente',...priceOrders916]
function mergeRecommendationPrefs916(settings){
 const filters=settings.filters630
 const migrate=p=>{
  if(!p||!Object.hasOwn(p,'recommendOrder914'))return
  if(priceOrders916.includes(p.recommendOrder914)&&(!p.recommendBand372||p.recommendBand372===affinityOptions372[0]))p.recommendBand372=p.recommendOrder914
  delete p.recommendOrder914
 }
 migrate(filters)
 for(const p of Object.values(filters?.profiles18?.Recomendado||{}))migrate(p)
 for(const [key,p] of Object.entries(settings.viewPrefs30||{}))if(key.startsWith('Recomendado|'))migrate(p)
}
function compareIntelligent1013(a,b){
 const diff=b.rank-a.rank||b.affinity-a.affinity||b.opportunity-a.opportunity
 if(diff)return diff
 const price=r=>r.offers?.[0]?.price??r.tiePrice
 const x=price(a),y=price(b)
 if(Number.isFinite(x)!==Number.isFinite(y))return Number.isFinite(x)?-1:1
 if(Number.isFinite(x)&&x!==y)return x-y
 return buyHashOrder325(a.id,b.id)
}
function intelligentOrder1012(rows,ctx,plan,taste,regular=()=>null){
 // Reutiliza as prioridades da Curadoria sem transferir os filtros do Início.
 const ranked=curationOrder900(ctx,{bands:[],themes:[],media:[],deferred:[]},taste,plan)
 const priorities=new Map(plan.map(r=>[r.x.f.path,r]))
 const ranks=new Map(ranked.map(r=>[r.x.f.path,r]))
 const scores=ranked.filter(r=>cultural570(r.x)&&r.affinity>=0).map(r=>r.affinity)
 const neutral=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:2.5
 // Completa as obras sem oferta e os colecionáveis fora da seleção do Início.
 for(const row of rows){
  const {x}=row,path=x.f.path
  if(ranks.has(path))continue
  const p=priorities.get(path),offer=ctx.map.get(path)
  const affinity=row.box102?row.score:cultural570(x)?taste.evaluate(x.root700||x).score:neutral
  const opportunity=offer?.opportunity??0
  const priority=Math.max(p?.rank<=3?(4-p.rank)/4:0,p?.fav ? .5 : 0)
  const tiePrice=offer?.offers?.[0]?.price??regular(row)?.price
  ranks.set(path,{id:offer?.id||buyId325(x),tiePrice,affinity:Number.isFinite(affinity)?affinity:-1,
   opportunity,rank:(Number.isFinite(affinity)?affinity:0)*8+opportunity*.5+priority*10})
 }
 rows.sort((x,y)=>{
  const a=ranks.get(x.x.f.path),b=ranks.get(y.x.f.path)
  return compareIntelligent1013(a,b)
 })
}
function orderRecommendations914(rows,offers,order,regular=()=>null){
 const direction=order==='Menor Preço'?1:order==='Maior Preço'?-1:0
 if(!direction)return
 // A mesma oferta exibida no cartão. Resolva cada preço uma vez, nunca durante as comparações.
 const prices=new Map(rows.map(r=>{
  const promoted=offers.get(r.x.f.path)?.offers[0]?.price
  return [r,Number.isFinite(promoted)?promoted:regular(r)?.price]
 }))
 rows.sort((a,b)=>{
  const x=prices.get(a),y=prices.get(b)
  if(!Number.isFinite(x)||!Number.isFinite(y))return Number(Number.isFinite(y))-Number(Number.isFinite(x))
  return direction*(x-y)
 })
}
function affinityName931(score){return Number.isFinite(score)?affinityBand372(score).name:'Sem Afinidade'}
function matchesBand911(score,band){
 return band==='Inteligente'||band===recommendBands911[0]||priceOrders916.includes(band)||band===affinityName931(score)
}
function scoredFirst911(a,b){
 const hasA=Number.isFinite(a.score),hasB=Number.isFinite(b.score)
 return hasA&&hasB?b.score-a.score:Number(hasB)-Number(hasA)
}
function cardColor911(m){return (mediaTone213(m)||oracleTypes206.Outros)[1]}
function affinityBand372(score){
 const value=Number.isFinite(score)?Math.max(0,Math.min(5,score)):0
 const text=value.toFixed(1),shown=Number(text)
 const [name,,color]=affinityBands372.find(a=>shown>=a[1])||affinityBands372.at(-1)
 return {text,name,color}
}
const affinitySealCSS963=`
 .ph-home .recommendScore370{position:absolute;z-index:2;display:grid;place-items:center;right:-4px;top:-10px;width:43px;height:43px;isolation:isolate;color:var(--score370);font-size:17px;font-variant-numeric:tabular-nums;font-weight:400;line-height:1;letter-spacing:-.35px;transform:rotate(5deg);filter:drop-shadow(0 2px 3px #000b);pointer-events:auto;cursor:pointer;--edge372:color-mix(in srgb,var(--score370) 70%,#202020);--face372:color-mix(in srgb,var(--score370) 12%,#151515)}
 .ph-home .recommendScore370::before,.ph-home .recommendScore370::after{content:"";position:absolute;z-index:-2;inset:0;background:var(--edge372);clip-path:polygon(98.11% 50.00%,98.36% 51.90%,98.38% 53.81%,98.17% 55.70%,97.76% 57.56%,97.17% 59.38%,96.43% 61.15%,95.58% 62.85%,94.65% 64.51%,93.69% 66.12%,92.70% 67.69%,91.71% 69.23%,90.72% 70.75%,89.73% 72.25%,88.74% 73.74%,87.73% 75.21%,86.68% 76.65%,85.57% 78.04%,84.41% 79.39%,83.18% 80.67%,81.88% 81.88%,80.52% 83.01%,79.10% 84.07%,77.64% 85.06%,76.15% 86.00%,74.66% 86.91%,73.17% 87.81%,71.69% 88.72%,70.21% 89.67%,68.74% 90.65%,67.27% 91.69%,65.78% 92.76%,64.25% 93.86%,62.68% 94.95%,61.04% 95.99%,59.34% 96.94%,57.56% 97.76%,55.73% 98.40%,53.84% 98.83%,51.93% 99.01%,50.00% 98.94%,48.09% 98.62%,46.22% 98.06%,44.40% 97.29%,42.66% 96.35%,40.99% 95.30%,39.39% 94.18%,37.86% 93.05%,36.37% 91.94%,34.91% 90.91%,33.44% 89.97%,31.96% 89.13%,30.44% 88.40%,28.86% 87.75%,27.23% 87.15%,25.56% 86.58%,23.85% 86.00%,22.12% 85.37%,20.40% 84.65%,18.73% 83.83%,17.11% 82.89%,15.59% 81.81%,14.17% 80.60%,12.87% 79.27%,11.70% 77.83%,10.63% 76.30%,9.67% 74.71%,8.81% 73.07%,8.01% 71.39%,7.28% 69.70%,6.59% 67.98%,5.94% 66.25%,5.35% 64.51%,4.80% 62.75%,4.32% 60.97%,3.93% 59.16%,3.65% 57.34%,3.49% 55.50%,3.48% 53.66%,3.62% 51.82%,3.91% 50.00%,4.34% 48.21%,4.88% 46.45%,5.52% 44.74%,6.22% 43.07%,6.94% 41.43%,7.63% 39.83%,8.28% 38.23%,8.85% 36.63%,9.34% 35.00%,9.73% 33.32%,10.06% 31.59%,10.33% 29.79%,10.59% 27.93%,10.88% 26.03%,11.23% 24.09%,11.70% 22.17%,12.31% 20.29%,13.10% 18.49%,14.09% 16.80%,15.27% 15.27%,16.65% 13.92%,18.19% 12.76%,19.88% 11.79%,21.68% 11.02%,23.55% 10.41%,25.45% 9.95%,27.36% 9.58%,29.25% 9.28%,31.10% 9.01%,32.90% 8.73%,34.66% 8.41%,36.37% 8.06%,38.05% 7.65%,39.72% 7.19%,41.39% 6.71%,43.07% 6.22%,44.76% 5.75%,46.48% 5.34%,48.23% 4.99%,50.00% 4.74%,51.78% 4.60%,53.58% 4.57%,55.37% 4.64%,57.16% 4.81%,58.94% 5.07%,60.71% 5.38%,62.48% 5.75%,64.25% 6.14%,66.03% 6.56%,67.81% 7.01%,69.60% 7.49%,71.39% 8.01%,73.18% 8.60%,74.95% 9.29%,76.67% 10.09%,78.32% 11.02%,79.88% 12.10%,81.31% 13.34%,82.60% 14.74%,83.72% 16.28%,84.68% 17.94%,85.48% 19.69%,86.14% 21.51%,86.68% 23.35%,87.13% 25.19%,87.54% 27.00%,87.95% 28.75%,88.40% 30.44%,88.92% 32.06%,89.55% 33.62%,90.30% 35.13%,91.15% 36.63%,92.10% 38.13%,93.12% 39.65%,94.16% 41.22%,95.19% 42.84%,96.14% 44.54%,96.97% 46.30%,97.64% 48.13%)}
 .ph-home .recommendScore370::after{z-index:-1;inset:1.5px;background:var(--face372)}

 .ph-home .workStats963{position:relative;min-width:0}
 .ph-home .workStats963>.affinityDetail963{right:-8px;top:-24px}
 .ph-home .themeRow30:has(+.workStats963>.affinityDetail963){padding-inline:26px}
 @container(max-width:350px){.ph-home .workStats963>.affinityDetail963{top:-28px}}
 .ph-home .resume650.buy290:not(.recommend370)>div{position:relative;overflow:visible}
 .ph-home .buy290>.affinityBuy963,.ph-home .buy290>div>.affinityBuy963{width:33px;height:33px;font-size:13px;inset:auto auto -8px -5px}
 .ph-home .recommendScore370:is(:hover,:focus-visible,:active){background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;filter:drop-shadow(0 2px 3px #000b) drop-shadow(0 0 4px color-mix(in srgb,var(--score370) 70%,transparent));--edge372:color-mix(in srgb,var(--score370) 90%,#202020)}
 .ph-home .recommendScore370:focus-visible{outline:none;--edge372:var(--score370);filter:drop-shadow(0 2px 3px #000b) drop-shadow(0 0 2px var(--score370)) drop-shadow(0 0 4px color-mix(in srgb,var(--score370) 70%,transparent))}
 @media(prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home :is(.recommend370,.buy290)>div:is(:hover,:focus-within) .recommendScore370,.ph-home .workStats963:is(:hover,:focus-within) .affinityDetail963{animation:lacre372 220ms ease-in-out 1}
 }
 @keyframes lacre372{0%,100%{transform:rotate(5deg)}20%,60%{transform:rotate(-3deg)}40%,80%{transform:rotate(10deg)}}
`
// A nota pertence à obra do perfil. Edições vinculadas compartilham a mesma raiz.
// Nunca alterar a previsão em cache usada pelo diagnóstico preditivo.
function purchaseRating1001(x){
 const root=x.root700||x
 if(!cultural570(root)||x.m.partner240!==undefined&&!!x.m.partner240!==!!root.m.partner240)return 0
 return rating170(root.m.rating)
}
function purchaseAffinity1001(x,result){
 const score=purchaseRating1001(x)
 if(!score||result.rating1001)return result
 const priority=clamp400(score-(result.penalty||0))
 return {...result,score,rankScore:score,rating1001:true,predicted1001:result.score,
  priorityScore:priority,rankPriority:priority,purchasePriority600:priority,
  purchaseRisk600:0,risk600:null,qualifies:score>=3.65,entries:[],reason:'Nota Registrada'}
}
function purchaseTaste1001(taste){
 const evaluate=x=>purchaseAffinity1001(x,taste.evaluate(x))
 return {...taste,evaluate,explainBuy:(x,row)=>purchaseReason420(row,evaluate(x))}
}
function affinitySeal963(host,core,x,result,placement='',displayScore=result?.score){
 if(!cultural570(x)||!Number.isFinite(displayScore))return null
 const affinity=affinityBand372(displayScore),score=host.createEl('span',{cls:'recommendScore370'+(placement?' '+placement:''),text:affinity.text})
 score.setAttribute('role','button');score.setAttribute('tabindex','0')
 quiet657(score,(result.rating1001?'Nota Registrada ':'Afinidade ')+affinity.text+' de 5 · Ver detalhes')
 const open=e=>{e.stopPropagation();affinityDetails400(core,x,result)}
 score.onclick=open;score.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(e)}}
 score.setAttribute('data-affinity372',affinity.name);score.style.setProperty('--score370',affinity.color)
 return score
}
function detailAffinity963(x){return cultural570(x)&&!rating170((x.root700?.m||x.m).rating)}
function selection580(rows,display=x=>x){
 const clean=s=>String(s||'').normalize('NFC').replace(/[\u0000-\u0020\u007f-\u009f\s]+/g,' ').trim()
 const groups=new Map()
 for(const {x,mode,score} of [...rows].sort((a,b)=>b.score-a.score)){
  const band=affinityName931(score),media=authorSection203(x.m)
  if(!groups.has(band))groups.set(band,new Map())
  const sections=groups.get(band)
  if(!sections.has(media))sections.set(media,[])
  const author=authorsOf(x.m.creator).map(n=>clean(display(n))).filter(Boolean).join(', ')
  sections.get(media).push({name:clean(displayTitle252(x)),author,mode:collect(x.m.format)?mode:''})
 }
 return allAffinityBands931.filter(([name])=>groups.has(name)).map(([name,,color])=>({
  name,color,sections:authorSections203.filter(media=>groups.get(name).has(media)).map(media=>({media,items:groups.get(name).get(media)}))
 }))
}
function list580(groups){
 const lines=['✧  PHANTASMAGORIA  ·  Recomendado']
 for(const {name,sections} of groups){
  lines.push('','━━  '+(name==='Sem Afinidade'?name:'Afinidade '+name)+'  ━━')
  for(const {media,items} of sections){
   lines.push('',media.toUpperCase())
   for(const item of items)lines.push('• '+item.name+(item.author?' — '+item.author:'')+(item.mode?'  ·  '+item.mode:''))
  }
 }
 return lines.join('\n')
}
// A4, local only. Standard PDF fonts for selectable text, canvas fallback for other scripts.
async function pdf580(groups,day){
 const encode=s=>new TextEncoder().encode(s),chunks=[],offsets=[0],pages=[]
 let size=0,last=5,ops='',images='',y=0
 function put(value){const bytes=typeof value==='string'?encode(value):value;chunks.push(bytes);size+=bytes.length}
 function object(id,body,stream){
  offsets[id]=size;put(id+' 0 obj\n<< '+body+(stream?' /Length '+stream.length:'')+' >>\n')
  if(stream){put('stream\n');put(stream);put('\nendstream\n')}
  put('endobj\n')
 }
 put('%PDF-1.4\n')
 object(1,'/Type /Catalog /Pages 2 0 R')
 ;['Helvetica','Helvetica-Bold','Times-Roman'].forEach((font,i)=>object(i+3,'/Type /Font /Subtype /Type1 /BaseFont /'+font+' /Encoding /WinAnsiEncoding'))
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const bg='#141318',ink='#f4f0ed',muted='#b7b2bf',violet='#bb9ded',mint='#8acbbc'
 const rgb=color=>color.slice(1).match(/../g).map(c=>(parseInt(c,16)/255).toFixed(3)).join(' ')+' rg '
 const rect=(x,t,w,h,color)=>{ops+=rgb(color)+[x,842-t-h,w,h].join(' ')+' re f\n'}
 const font=(pt,f)=> (f===2?'bold ':'')+pt+'px '+(f===3?'Times New Roman,serif':'Arial,sans-serif')
 const win='€\u0000‚ƒ„…†‡ˆ‰Š‹Œ\u0000Ž\u0000\u0000‘’“”•–—˜™š›œ\u0000žŸ'
 function draw(s,x,t,pt,color,f=1){
  const codes=Array.from(s,c=>c.charCodeAt(0)<=255?c.charCodeAt(0):win.includes(c)?128+win.indexOf(c):-1)
  if(codes.includes(-1)){
   const c=document.createElement('canvas')
   ctx.font=font(pt,f);const w=Math.ceil(ctx.measureText(s).width)+4,h=pt+8
   c.width=w*3;c.height=h*3
   const pen=c.getContext('2d');pen.scale(3,3);pen.fillStyle=bg;pen.fillRect(0,0,w,h);pen.fillStyle=color;pen.font=ctx.font;pen.fillText(s,2,pt+2)
   const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.97).split(',')[1]),a=>a.charCodeAt(0)),id=++last
   object(id,'/Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
   c.width=c.height=1
   images+='/I'+id+' '+id+' 0 R '
   const hex=s.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')
   ops+='/Span << /ActualText <FEFF'+hex+'> >> BDC q '+w+' 0 0 '+h+' '+(x-2)+' '+(842-t-6)+' cm /I'+id+' Do Q EMC\n'
  }else ops+=rgb(color)+'BT /F'+f+' '+pt+' Tf '+x+' '+(842-t)+' Td <'+codes.map(n=>n.toString(16).padStart(2,'0')).join('')+'> Tj ET\n'
 }
 function wrap(s,pt,f,width){
  ctx.font=font(pt,f)
  const lines=[];let line=''
  for(const word of s.split(' ')){
   const next=line?line+' '+word:word
   if(ctx.measureText(next).width<width){line=next;continue}
   if(line)lines.push(line)
   line=''
   for(const c of word){if(ctx.measureText(line+c).width>=width){lines.push(line);line=''}line+=c}
  }
  if(line)lines.push(line)
  return lines
 }
 function start(){
  rect(0,0,595,842,bg)
  draw('P H A N T A S M A G O R I A',42,42,9,violet,2)
  draw(day.split('-').reverse().join('/'),503,42,9,muted)
  if(!pages.length)draw('Recomendado',41,83,34,ink,3)
  rect(42,pages.length?58:99,511,.7,'#4a424f')
  rect(42,794,511,.6,'#4a424f')
  draw(pages.length?'PHANTASMAGORIA':'PHANTASMAGORIA   /   RECOMENDADO',42,815,8,muted)
  draw(String(pages.length+1).padStart(2,'0'),532,815,9,violet,2)
  y=pages.length?73:114
 }
 function end(){
  const content=++last;object(content,'',encode(ops))
  pages.push(++last)
  object(last,'/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents '+content+' 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /XObject << '+images+'>> >>')
  ops=images=''
 }
 for(const band of groups){
  if(ops)end()
  start()
  let heading=true
  for(const {media,items} of band.sections){
   let section=true
   for(const {name,author,mode} of items){
    const width=mode?392:494
    const lines=[...wrap(name,12,2,width).map(t=>[t,12,ink,2,17]),...wrap(author,10,1,width).map(t=>[t,10,muted,1,14])]
    const advance=async()=>{
     end();if(pages.length%8===0)await new Promise(ok=>setTimeout(ok,0))
     start();heading=section=true
    }
    const header=()=>{
     if(heading){
      rect(42,y+5,3,18,band.color);draw(band.name==='Sem Afinidade'?band.name:'Afinidade '+band.name,54,y+20,19,band.color,3)
      y+=32;heading=false
     }
     if(section){draw(media.toUpperCase(),42,y+14,10,violet,2);rect(143,y+10,410,.5,'#443b50');y+=26;section=false}
    }
    const gap=12
    if(y+(heading?32:0)+(section?26:0)+Math.min(595,lines.reduce((n,l)=>n+l[4],gap))>780&&!heading)await advance()
    header()
    if(mode)draw(mode,502,y+14,10,mode==='Comprar'?violet:mint)
    for(const [s,pt,color,f,h] of lines){
     if(y+h>780){await advance();header()}
     draw(s,42,y+pt+2,pt,color,f);y+=h
    }
    rect(42,y+4,511,.4,'#323037');y+=gap
   }
  }
 }
 end()
 object(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.map(i=>i+' 0 R').join(' ')+']')
 const xref=size
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))put(String(n).padStart(10,'0')+' 00000 n \n')
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 const bytes=new Uint8Array(size);let pos=0
 for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length}
 return bytes.buffer
}
function export580(app,rows,display){
 if(!rows.length)return
 const groups=selection580(rows,display),text=list580(groups)
 const dlg=new Modal(app),root=dlg.contentEl
 utility618(dlg);dlg.titleEl.setText('Exportar Recomendado')
 const info=root.createEl('small',{text:rows.length+(rows.length===1?' obra selecionada':' obras selecionadas')})
 info.setAttribute('role','status')
 const preview=root.createEl('textarea',{cls:'list580'})
 preview.value=text;preview.readOnly=true;preview.spellcheck=false;preview.setAttribute('aria-label','Prévia da lista')
 preview.style.cssText='display:block;width:100%;height:min(45vh,420px);margin:12px 0;padding:14px;line-height:1.6;white-space:pre-wrap;user-select:text;-webkit-user-select:text'
 const foot=root.createDiv({cls:'ph-foot'})
 foot.style.cssText='display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap'
 button(foot,'Copiar Lista',async()=>{
  try{await navigator.clipboard.writeText(text);info.setText('Lista copiada.')}
  catch{preview.focus();preview.select();preview.setSelectionRange(0,text.length);info.setText('Use Copiar no texto selecionado.')}
 })
 const save=button(foot,'Salvar PDF',async()=>{
  if(save.disabled)return
  save.disabled=true;info.setText('Preparando PDF…')
  try{
   const day=date(),pdf=await pdf580(groups,day)
   const path=await saveCatalogSnapshot352(app.vault,{day,clock:new Date().toTimeString().slice(0,8),pdf},'pdf','Recomendado')
   info.setText('Salvo em '+path);new Notice('PDF salvo em '+path)
  }catch(e){info.setText('Não foi possível salvar o PDF. '+e.message)}
  finally{save.disabled=false}
 },true)
 dlg.open()
}

function recommendRows370(works,groups,taste,isFav=()=>false,today=date(),buyTaste=purchaseTaste1001(taste)){
 works=works.filter(cultural570)
 const meta=new Map(groups.map(g=>[g.f.path,g.m]))
 const index=compositionIndex352(works,groups),blocked=new Set()
 for(const g of groups){
  if(index.get(g.f.path)?.mode==='independent'?dropped209(g.m):[states[3],states[4]].includes(collection209(g.m,members22(works,g.f.path),today).status))blocked.add(g.f.path)
 }
 const eligible=x=>!x.m.phExample161&&(platinumPending920(x.m)||[states[0],states[2]].includes(effectiveSeriesStatus320(x.m,today)))&&!paths222(x.m).some(path=>blocked.has(path))&&!future261(meta.get(x.m.collection),x.m,today)
 const plan=homePlan290(works,groups,isFav,today,()=>1)
 const reasons=new Map(plan.resume.map(r=>[r.x.f.path,present(r.reason)]))
 const rows=new Map()
 const add=(x,mode,priority='',buyRow=null)=>{
  if(rows.has(x.f.path))return
  if(mode==='Comprar'){
   if(x.m.phExample161||!wish25(x.m)||x.m.owned||future261(meta.get(x.m.collection),x.m,today))return
  }else if(!eligible(x))return
  const a=(mode==='Comprar'?buyTaste:taste).evaluate(x)
  const reason=buyRow?purchaseReason420(buyRow,a)
   :priority||affinityReason420(a)||(isFav(x)?'Favorito':'Sem Afinidade Forte')
  rows.set(x.f.path,{x,mode,reason,score:a.score,rankScore:mode==='Comprar'&&a.purchaseRisk600?clamp400((a.rankScore??a.score)-a.purchaseRisk600):a.rankScore??a.score,qualifies:a.qualifies,priority:!!priority})
 }
 for(const x of oracle201(works,today,meta)){
  if(collect(x.m.format)&&(!x.m.owned||wish25(x.m)))continue
  if(effectiveSeriesStatus320(x.m,today)===states[0])add(x,'Consumir','Em Andamento')
  else add(x,'Consumir',reasons.get(x.f.path))
 }
 // O plano prioriza a continuidade do consumo. A lista de desejos determina a compra.
 for(const r of plan.buy)add(r.x,'Comprar',r.rank<=3?shortBuyReason312(r.reason):'',r)
 for(const x of works)if(wish25(x.m)&&!x.m.owned)add(x,'Comprar')
 return [...rows.values()].sort((a,b)=>b.rankScore-a.rankScore||b.score-a.score||Number(b.priority)-Number(a.priority)||buyHashOrder325(buyId325(a.x),buyId325(b.x)))
}
function openProgress200(core,f,m){
 if(product570(m.format))return
 const group=m.work700?index700(core.rows()).by.get(f.path):null
 if(m.work700&&!group)return new Notice('Vínculo incompleto. Confira o Diagnóstico.')
 const entry=new Entry(core,'log',group?.root.f||f),next=nextEpisode200(m)
 entry.preferred700=m.edition700
 if(next)entry.target174=next.sn
 entry.open()
}
function validRating21(value){
 return value==null||value===''||value===0||value==='0'||rating170(value)>0
}
function historyIssues21(list,body=''){
 const issues=[]
 if(body){
  const starts=new Set([...list,...(body.includes(' · Avaliação')?ratingsInHistory450(body):[])].map(e=>e.index))
  for(const x of body.matchAll(/^### \d{4}[-/][^\r\n]* · [^\r\n]+\r?\n(?:[ \t]*\r?\n)*[ \t]*<!-- ph6 /gm)){
   if(!starts.has(x.index)){issues.push('Conferir cabeçalho no histórico');break}
  }
 }
 if(list.some(e=>/^<!-- ph6(?: |$)/.test(e.raw||'')&&!/^<!-- ph6 .+ -->/.test(e.raw)))issues.push('Dados incompletos no histórico')
 if(list.some(e=>!e.date||e.date.length!==10||!validLaunch(e.date)))issues.push('Conferir data no histórico')
 if([...list,...(body.includes(' · Avaliação')?ratingsInHistory450(body):[])].some(e=>!emptyHistoryTime835(e.data.time)&&!validHistoryTime835(e.data.time)))issues.push('Conferir horário no histórico')
 if(list.some(e=>e.data.n!=null&&(!Number.isFinite(+e.data.n)||+e.data.n<0||+e.data.total>0&&+e.data.n>+e.data.total)))issues.push('Conferir progresso no histórico')
 if(body.includes(' · Avaliação')&&ratingsInHistory450(body).some(e=>!Object.hasOwn(e.data,'rating')||e.data.rating!==null&&!rating170(e.data.rating)||e.data.previousRating!=null&&!rating170(e.data.previousRating)||e.data.season!=null&&(!Number.isSafeInteger(e.data.season)||e.data.season<1)))issues.push('Conferir avaliação no histórico')
 return issues
}
function fieldWarnings200(m,ids,name){
 const out=[]
 if(m.type==='work'){
  if(product570(m.format)){
   const key=productKey570(m)
   if(key&&ids.has(key))out.push('Código de Produto repetido · '+ids.get(key))
   else if(key)ids.set(key,name)
  }
  for(const rule of violations981(m,date(),null,catalogRules982))out.push(rule.label)
  if(m.isbn){
   const id=isbnBR(m.isbn)
   if(id&&ids.has(id))out.push('ISBN repetido · '+ids.get(id))
   else if(id)ids.set(id,name)
  }
  if(m.position!=null&&m.position!==''&&(!Number.isFinite(+m.position)||+m.position<0))out.push('Progresso inválido')
  if(m.total!=null&&m.total!==''&&(!Number.isFinite(+m.total)||+m.total<0))out.push('Total inválido')
  if(!validRating21(m.rating))out.push('Avaliação fora da escala')
  if(m.owned&&wish25(m))out.push('Acervo · Tenho e Wishlist marcados')
  if(m.category&&m.format&&categoryOf(m.format)!==m.category)out.push('Formato e categoria divergentes')
  if(m.release&&!validLaunch(launch(m.release)))out.push('Lançamento inválido')
  if(['Anime','Filme','Série','Minissérie'].includes(m.format)&&folded(m.creator)&&folded(m.creator)===folded(m.publisher))out.push('Autoria igual ao estúdio · conferir crédito original')
  if(series(m.format)){
   for(const [k,list] of Object.entries(m.checked22||{})){
    const cap=Number(m.seasons?.[k])
    if(!Array.isArray(list)||new Set(list).size!==list.length||list.some(n=>!Number.isInteger(n)||n<1||cap>0&&n>cap))out.push('Episódios inconsistentes · T'+k)
   }
  }
 }
 if(m.type==='ph-author'){
  if([m.born,m.died].some(d=>d&&!validLaunch(launch(d))))out.push(m.organization?'Data de fundação ou encerramento inválida':'Data biográfica inválida')
  else if(m.born&&m.died&&launch(m.born).slice(0,Math.min(launch(m.born).length,launch(m.died).length))>launch(m.died).slice(0,Math.min(launch(m.born).length,launch(m.died).length)))out.push(m.organization?'Encerramento anterior à fundação':'Datas biográficas invertidas')
 }
 return out
}
function localCredit200(m,rows){
 if(!['Anime','Mangá','Quadrinho','Livro'].includes(m.format))return ''
 const key=animeKey34(m.title||'')
 const pool=rows.filter(({m:x})=>{
  if(x.phExample161||!['collection','work'].includes(x.type)||!authorsOf(x.creator).length||folded(x.creator)===folded(x.publisher))return false
  if(m.format==='Anime')return x.format==='Mangá'&&key.length>=5&&[x.title,x.original,...(Array.isArray(x.aliases)?x.aliases:[])].some(t=>t&&animeKey34(/(?:\bvol(?:ume)?\.?\s*|#)\d+$/i.test(t)?volume150(t).collection||t:t)===key)
  return x.type==='collection'&&x.format===m.format&&!!m.collection
 }).filter(x=>m.format==='Anime'||x.f.path===m.collection)
 const answers=new Map(pool.map(({m:x})=>[authorsOf(x.creator).map(name177).sort().join(';'),authorsOf(x.creator).join('; ')]))
 return answers.size===1?[...answers.values()][0]:''
}
function extraEpisodes200(m){
 const issues=[]
 if(m.episodeRatings530){
  for(const [s,a] of Object.entries(m.episodeRatings530)){
   const bad=!a||typeof a.custom!=='object'||!a.custom||Array.isArray(a.custom)||Object.entries(a.custom).some(([ep,n])=>!Number.isSafeInteger(+ep)||+ep<1||n!=null&&(!rating170(n)||n*2%1))
   if(bad)issues.push('Conferir avaliações dos episódios · T'+s)
  }
  if(!issues.length){
   const clone={...m}
   roll530(clone)
   if(rating170(clone.rating)!==rating170(m.rating)||Object.keys({...m.seasonRatings230,...clone.seasonRatings230}).some(s=>rating170(clone.seasonRatings230[s])!==rating170(m.seasonRatings230?.[s])))issues.push('Conferir médias de episódios e temporadas')
  }
 }
 for(const [sn,value] of Object.entries(m.seasonReleases320||{}))if(value&&!validLaunch(launch(value)))issues.push('Conferir exibição · T'+sn)
 for(const [sn,times] of Object.entries(m.episodeReleases||{})){
  let earlier=''
  for(const [ep,day] of Object.entries(times||{}).sort(([a],[b])=>+a-+b)){
   if(!day)continue
   const d=launch(day)
   if(!validLaunch(d)||d.length===10&&earlier&&earlier>d&&Date.parse(earlier)-Date.parse(d)>30*86400000)issues.push('Conferir exibição · T'+sn+' Ep. '+ep)
   if(d.length===10&&validLaunch(d))earlier=d
  }
 }
 return issues
}
function originalCredit200(m){
 const y=Number(launch(m.originalRelease||m.release).slice(0,4)),id=Number(m.mal174)
 if(!['Anime','Filme'].includes(m.format))return ''
 const candidates=known34(m.title).filter(r=>(m.format==='Filme')===r[2]&&(id?r[0]===id:!!y&&y===r[1]))
 return candidates.length===1?candidates[0][3]:''
}

function editionInfo200(m,cover,release,total,isbn,today=date()){
 if((m.cover||'')!==(cover||'')){
  const label=m.coverLabel200
  if(label&&m.editionNote200?.startsWith(label+'. '))m.editionNote200=m.editionNote200.slice(label.length+2)
  else if(label&&m.editionNote200===label)delete m.editionNote200
  delete m.coverSource200;delete m.coverLabel200
 }
 if(m.editionPending200&&total>0&&isbnBR(isbn)&&release?.length===10&&validLaunch(release)&&release<=today){
  delete m.editionPending200
  m.editionNote200=m.coverLabel200||''
 }
}

function logTarget666(core){
 const f=core.app.workspace.getActiveFile(),type=f&&core.meta(f).type
 const works=visible240(core).filter(x=>cultural570(x)&&x.m.type==='work')
 if(type==='work')return works.some(x=>x.f.path===f.path)?f:undefined
 if(type!=='collection')return (works.find(x=>x.f.path===core.settings.focus9)||works.find(x=>x.m.status===states[0]&&!wish25(x.m))||works[0])?.f
 const vs=members22(works,f.path)
 const group=core.meta(f)
 return collection209(group,vs).status===states[4]?undefined:nextVolume201(vs,date(),group)?.f
}
async function retireExamples2105(core){
 const v=core.app.vault,s=core.settings
 const hadSetting=Object.hasOwn(s,'examples161')
 delete s.examples161
 const first=!s.examplesRetired2105
 const kinds=new Set(['work','obra','collection','ph-author','thought','pensamento','idea','ideia','note','quote'])
 let removed=0,failed=0
 const candidates=v.getMarkdownFiles().filter(f=>first||core.app.metadataCache.getFileCache(f)?.frontmatter?.phExample161===true||/^Exemplo · /.test(f.basename))
 for(const f of candidates){
  const path=f.path
  try{
   if(v.getAbstractFileByPath(path)!==f)continue
   const raw=await v.read(f)
   let m
   try{m=splitDoc(raw).m}catch{
    if(core.app.metadataCache.getFileCache(f)?.frontmatter?.phExample161===true)failed++
    continue
   }
   if(m?.phExample161!==true||!kinds.has(m.type))continue
   if(v.getAbstractFileByPath(path)!==f||f.path!==path||await v.read(f)!==raw||v.getAbstractFileByPath(path)!==f){failed++;continue}
   await v.trash(f,false)
   removed++
  }catch{
   if(v.getAbstractFileByPath(path)===f)failed++
  }
 }
 if(!failed)s.examplesRetired2105=true
 else delete s.examplesRetired2105
 if(first||hadSetting||removed||failed)await core.save()
 if(removed||failed)core.refresh()
 if(failed)new Notice('Exemplos retirados da interface. '+failed+' arquivo(s) não puderam ser conferidos ou movidos à lixeira; nova tentativa ao reabrir o Obsidian.',10000)
 return {removed,failed}
}
function memberCover273(group,vs){
 const path=group.m.coverMember273
 return typeof path==='string'&&path?vs.find(x=>x.f.path===path):undefined
}
function chosenCover273(group,vs,fallback){
 const selected=memberCover273(group,vs)
 return selected?{...selected,m:{...selected.m,coverShape267:group.m.coverShape267}}:group.m.cover?group:fallback
}
function memberPicker273(modal,members,current,onPick){
 const box=new Modal(modal.app),host=box.contentEl
 utility618(box);box.titleEl.setText('Capa da Coleção')
 const q=host.createEl('input',{cls:'p9-search',attr:{type:'search',placeholder:'Buscar Obra'}});quietField657(q,q.placeholder);q.style.cssText='display:block;width:100%;margin:4px 0 10px';master(q,'input')
 const list=host.createDiv({cls:'memberCover273'})
 list.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(min(126px,100%),1fr));gap:9px;max-height:55vh;overflow-y:auto;padding:2px 0 8px'
 const paint=()=>{
  list.empty()
  for(const x of members.filter(x=>matchesText(q.value,x.m.title,x.f.basename,String(x.m.volume||'')))){
   const pick=button(list,'',()=>{box.close();onPick(x.f.path)})
   pick.style.cssText='display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;height:auto!important;min-height:0!important;padding:8px!important;white-space:normal!important;text-align:center;overflow-wrap:anywhere;min-width:0'
   pick.setAttribute('aria-pressed',String(x.f.path===current))
   const art=panelImage(pick),path=String(x.m.cover||'').replace(/^!?\[\[|\]\]$/g,'').split('|')[0]
   const file=path&&(modal.app.vault.getAbstractFileByPath(path)||modal.app.metadataCache.getFirstLinkpathDest(path,x.f.path))
   const shape=artShape270(x.m.coverShape267),category=mediaCategory213(x.m)||'Outros'
   const fallback=()=> 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(placeholder271(category,shape,media620[category]?.[1]||'#d6cebe'))
   art.alt='';art.loading='lazy';vivid155(art);art.style.cssText='width:100%;max-width:104px;aspect-ratio:' +artRatio270(shape)+';object-fit:cover;border-radius:'+artRadius270(shape)+';display:block'
   art.onerror=()=>{art.onerror=null;art.src=fallback()};art.src=imageFile(file)&&!systemCover271(file.path)?modal.app.vault.getResourcePath(file):fallback()
   const label=pick.createEl('span',{text:displayTitle252(x)});label.style.cssText='font-size:12px;line-height:1.35;margin-top:auto'
   if(x.f.path===current){pick.style.borderColor='var(--interactive-accent)';pick.style.color='var(--text-accent)'}
  }
  if(!list.childElementCount)list.createEl('small',{text:'Nenhuma obra encontrada.'})
 }
 q.oninput=paint;paint();box.open()
}
function coverPath281(m){return String(m.cover||'').replace(/^!?\[\[|\]\]$/g,'').split('|')[0]}
function coverFile281(app,x){
 const path=coverPath281(x.m)
 const file=path&&(app.metadataCache.getFirstLinkpathDest(path,x.f.path)||app.vault.getAbstractFileByPath(path))
 return file&&/^(png|jpe?g|webp|gif|svg|avif)$/i.test(file.extension)&&!systemCover271(file.path)?file:null
}
function orderCover281(vs){
 const pos=x=>Number.isFinite(+x.m.volume)&&+x.m.volume>0?+x.m.volume:Infinity
 return vs.slice().sort((a,b)=>pos(a)-pos(b)||collator214.compare(String(a.m.volume||''),String(b.m.volume||''))||collator214.compare(String(a.f.path||''),String(b.f.path||'')))
}
// Datas locais de consumo. A Estante só pede o histórico para desempatar obras independentes.
const artHistory1026=new WeakMap(),artReader1026=new WeakMap()
function artDates1026(body){
 const result=new Map()
 for(const e of history(body).filter(real700).sort(order)){
  if(e.data.estimatedDate||e.data.estimated||e.data.initial||![states[0],states[1]].includes(e.status))continue
  const stamp=e.date+' '+(e.data.time||'')
  if(!result.has(0))result.set(0,stamp)
  if(e.data.season&&!result.has(+e.data.season))result.set(+e.data.season,stamp)
 }
 return result
}
function bindArt1026(core,p,rows,cached,signal){
 const queue=new Set()
 let running=false
 async function drain(){
  let changed=false
  while(queue.size&&!signal.aborted){
   const batch=Array.from(queue).slice(0,4)
   await Promise.all(batch.map(async f=>{
    queue.delete(f)
    const stamp=stampFile821(f)
    try{
     const dates=artDates1026(await cached(f))
     if(signal.aborted||stamp!==stampFile821(f))return
     artHistory1026.set(f,{stamp,dates})
     if(dates.size)changed=true
    }catch{ /* A ficha continua disponível mesmo sem histórico legível. */ }
   }))
  }
  running=false
  if(changed&&!signal.aborted&&p.el.isConnected)core.draw(p)
 }
 const read=f=>{
  if(signal.aborted)return
  queue.add(f)
  if(!running){running=true;queueMicrotask(drain)}
 }
 for(const x of rows)artReader1026.set(x.m,read)
}
function artTime1026(x,sn=0){
 const entry=artHistory1026.get(x.f)
 if(entry&&entry.stamp===stampFile821(x.f))return entry.dates.get(sn)||(!sn&&x.m.finished)||''
 if(typeof x.body==='string')return artDates1026(x.body).get(sn)||(!sn&&x.m.finished)||''
 artReader1026.get(x.m)?.(x.f)
 return !sn&&x.m.finished||''
}
function lastArt1026(list,when){
 if(list.length<2)return list[0]
 let best,stamp=''
 for(const item of list){
  const time=when(item)
  if(time>=stamp){best=item;stamp=time}
 }
 return best
}
function releasedArt1026(m,x,today){
 const v=x.m,window=releaseWindow261(v,today)
 if(future261(m,v,today))return false
 if(window==='out'||v.releaseStatus==='released')return true
 if(window==='period')return false
 return !!(v.owned||v.phExample161||[states[0],states[1],states[3],states[4]].includes(normalize(v.status||v.estado))||
  m.releaseKnown2100?.includes(releaseKey2100(v))||!m.orderIndependent2100&&+v.volume>0&&+v.volume<=latest222(m))
}
function collectionArt1715(group,volumes,chosen,available=x=>!!coverPath281(x.m)&&!systemCover271(coverPath281(x.m)),today=date()){
 const m=group.m
 if(memberCover273(group,volumes)||m.cover&&!systemCover271(coverPath281(m)))return {...chosenCover273(group,volumes,chosen),manualArt1026:true}
 const ordered=orderCover281(volumes),released=ordered.filter(x=>releasedArt1026(m,x,today))
 const eligible=released.filter(x=>!wish25(x.m))
 const hasArt=x=>x.m.phExample161||available(x)
 const valid=eligible.filter(hasArt)
 const state=x=>normalize(x.m.status||x.m.estado)||states[2]
 const done=x=>state(x)===states[1]&&!platinumPending920(x.m)
 let first=valid.find(x=>state(x)===states[0])||valid.find(x=>platinumPending920(x.m))||
  valid.find(x=>state(x)===states[2])||valid.find(x=>state(x)===states[3])
 if(!first){
  const completed=valid.filter(done),independent=composition352(m,ordered)==='independent'
  const slots=new Set(ordered.map(x=>+x.m.volume).filter(n=>Number.isInteger(n)&&n>0))
  const total=Math.max(+m.total||0,+m.expected261||0,+m.announced261||0,+m.through222||0,...slots)
  const complete=m.publication222!=='ongoing'&&eligible.length===ordered.length&&ordered.every(done)&&
   (!total||(slots.size?slots.size:ordered.length)>=total)
  first=independent?lastArt1026(completed,x=>artTime1026(x)):complete?completed[0]:completed.at(-1)
  first=first||valid[0]
 }
 // Sem candidata normal, relaxe primeiro a Wishlist e depois o lançamento.
 if(!first)first=released.find(hasArt)||ordered.find(hasArt)
 if(!first)return {...group,noAutoArt1026:true}
 return m.coverShape267?{...first,m:{...first.m,coverShape267:m.coverShape267}}:first
}
function collectionFront1026(app,group,volumes,chosen){
 // Uma série pode ter apenas as imagens das temporadas.
 const front=collectionArt1715(group,volumes,chosen,x=>!!coverFile281(app,x)||!!seasonFront976(app,x).seasonArt976)
 return seasonFront976(app,front)
}
function layers281(front,vs,available=x=>!!coverPath281(x.m)&&!systemCover271(coverPath281(x.m))){
 const ordered=orderCover281(vs).filter(x=>x.f.path!==front.f.path)
 const real=[],missing=[]
 for(const x of ordered)(x.m.phExample161||available(x)?real:missing).push(x)
 return [front,...real,...missing]
}
function focus625(vs){
 const recent=(list,when)=>list.slice().sort((a,b)=>when(b)-when(a))[0]
 const changed=x=>Number(x.f.stat?.mtime)||0
 return recent(vs.filter(x=>x.m.status===states[0]&&!wish25(x.m)),changed)||
 recent(vs.filter(x=>rating170(x.m.rating)>0),x=>Number(x.m.ratedAt625)||changed(x))||
 vs.find(x=>x.m.cover&&!String(x.m.cover).includes('Sistema/Capas/'))||vs[0]
}
const languages666={
 pt:'Português',en:'Inglês',es:'Espanhol',ja:'Japonês',fr:'Francês',de:'Alemão',it:'Italiano',ko:'Coreano',zh:'Chinês',
 ar:'Árabe',bn:'Bengali',bg:'Búlgaro',ca:'Catalão',hr:'Croata',da:'Dinamarquês',sk:'Eslovaco',sl:'Esloveno',fi:'Finlandês',el:'Grego',he:'Hebraico',hi:'Hindi',hu:'Húngaro',id:'Indonésio',ga:'Irlandês',is:'Islandês',la:'Latim',ms:'Malaio',nl:'Neerlandês',no:'Norueguês',fa:'Persa',pl:'Polonês',ro:'Romeno',ru:'Russo',sr:'Sérvio',sv:'Sueco',th:'Tailandês',ta:'Tâmil',cs:'Tcheco',tr:'Turco',uk:'Ucraniano',ur:'Urdu',vi:'Vietnamita',zxx:'Sem diálogos',other:'Outro'
}
const aliases222=new Map()
for(const [code,label] of Object.entries(languages666)){
 aliases222.set(code,code)
 aliases222.set(label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),code)
}
for(const words of [
 'pt por portuguese ptbr','en eng english','es spa spanish castelhano castilian','ja jpn japanese 日本語','fr fra fre french','de deu ger german deutsch','it ita italian',
 'ko kor korean 한국어','zh zho chi cmn chinese mandarin mandarim 中文','ar ara arabic','bn ben bengali','bg bul bulgarian','ca cat catalan','hr hrv croatian',
 'da dan danish','sk slk slo slovak','sl slv slovenian','fi fin finnish','el ell gre greek','he heb hebrew','hi hin hindi','hu hun hungarian','id ind indonesian',
 'ga gle irish','is isl ice icelandic','la lat latin','ms msa may malay','nl nld dut dutch holandes','no nor nob nno nb nn norwegian','fa fas per persian farsi',
 'pl pol polish','ro ron rum romanian','ru rus russian русский','sr srp serbian','sv swe swedish','th tha thai','ta tam tamil','cs ces cze czech checo','tr tur turkish',
 'uk ukr ukrainian','ur urd urdu','vi vie vietnamese'
]){
 const [code,...aliases]=words.split(' ')
 for(const a of aliases)aliases222.set(a,code)
}
function langCode222(raw){
 if(Array.isArray(raw)){
  const codes=new Set(raw.map(langCode222))
  return codes.size===1?[...codes][0]:''
 }
 if(raw&&typeof raw==='object')return langCode222(raw.iso_639_1||raw.iso_639_2||raw.code||raw.name)
 const text=folded(raw).normalize('NFC').replaceAll('_','-').replace(/\s+/g,' ')
 if(!text)return ''
 if(aliases222.has(text))return aliases222.get(text)
 if(/^[a-z]{2,3}(?:-[a-z]{4})?(?:-[a-z]{2}|-\d{3})?$/.test(text))return aliases222.get(text.split('-')[0])||''
 if(/^(?:portugues|portuguese) (?:brasileiro|do brasil|de portugal|\((?:brasil|brazil|portugal)\))$|^brazilian portuguese$/.test(text))return 'pt'
 if(/^(?:english|ingles) \((?:us|uk|eua|united states|united kingdom)\)$/.test(text))return 'en'
 return ''
}
function marked222(m){return !!m?.language&&m.languageAuto222===m.language}
function print222(format){return ['Literatura','Quadrinhos'].includes(categoryOf(format))}
// originalLanguage já existe no Sync como texto. Mantém a ordem e grava um único código quando só há um idioma.
function languageCodes993(raw){
 const codes=new Set()
 const add=v=>{
  if(Array.isArray(v)){v.forEach(add);return}
  if(typeof v==='string'&&/[,;·|]/.test(v)){v.split(/[,;·|]/).forEach(add);return}
  const code=langCode222(v)
  if(code&&Object.hasOwn(languages666,code))codes.add(code)
 }
 add(raw)
 return [...codes]
}
function originalCodes993(m){
 const orig=languageCodes993(m.originalLanguage||m.original_language)
 return orig.length||print222(m.format)||m.languageAmbiguous222?orig:languageCodes993(m.language)
}
function setOriginal993(m,codes){
 const list=languageCodes993(codes)
 if(list.length)m.originalLanguage=list.join(',')
 return list
}
function editionCodes993(m,code){
 const explicit=languageCodes993(m.editionLanguage)
 if(!print222(m.format))return explicit
 // O idioma principal segue no campo de edição legado. Uma edição antiga
 // com duas referências conflitantes não é automaticamente bilíngue.
 const primary=languageCodes993(code||m.language||m.bookLanguage)[0]
 if(!primary)return explicit
 return explicit.includes(primary)?[primary,...explicit.filter(c=>c!==primary)]:[primary]
}
function sameLanguages10311(a,b){
 return a.length===b.length&&a.every(code=>b.includes(code))
}
function renderLanguages10311(info,orig,edition){
 if(!orig.length&&!edition.length)return
 const same=orig.length&&edition.length&&sameLanguages10311(orig,edition)
 const box=info.createDiv({cls:'languageDetail993'})
 box.setAttribute('role','group')
 const names=list=>list.map(c=>languages666[c]).join(' · ')
 const icon=(key,cls)=>{
  const el=box.createSpan({cls:'languageIcon10311 '+cls})
  el.setAttribute('aria-hidden','true')
  setIcon(el,key)
 }
 const label=(list,kind)=>{
  const el=box.createSpan({cls:'languageName10311',text:names(list)})
  el.setAttribute('aria-label',kind+': '+names(list))
 }
 icon('languages','languageSymbol10311')
 if(orig.length)label(orig,same?'Idioma original e da edição':'Idioma original')
 if(orig.length&&edition.length&&!same)icon('arrow-right','languageArrow10311')
 if(edition.length&&!same)label(edition,'Idioma da edição')
 return box
}
function languageDetail993(info,m,code){
 if(product570(m.format))return
 const printed=print222(m.format)
 const orig=originalCodes993(m)
 if(!printed&&!orig.length&&code&&!m.languageAmbiguous222)orig.push(...languageCodes993(code))
 return renderLanguages10311(info,orig,editionCodes993(m,code))
}
// Coleções usam os campos explícitos ou idiomas concordantes dos volumes, sem
// atribuir o idioma de uma edição ou adaptação a toda a coleção.
function collectionLanguages10311(info,m,volumes,code){
 if(product570(m.format))return
 const members=volumes.map(v=>v.m).filter(v=>!product570(v.format))
 const common=read=>{
  const values=members.map(read)
  return values.length&&values[0].length&&values.every(v=>sameLanguages10311(v,values[0]))?values[0]:[]
 }
 const formats=[m,...members].map(v=>v.format).filter(Boolean)
 const print=formats.length&&formats.every(print222)
 const audiovisual=formats.length&&formats.every(f=>!print222(f))
 const explicitOriginal=languageCodes993(m.originalLanguage||m.original_language)
 const explicitEdition=languageCodes993(m.editionLanguage)
 const manual=!marked222(m)?languageCodes993(m.language):[]
 const original=explicitOriginal.length?explicitOriginal:audiovisual&&manual.length?manual:common(originalCodes993)
 const edition=print&&manual.length?editionCodes993(m,manual[0]):explicitEdition.length?explicitEdition:common(v=>editionCodes993(v))
 if(print&&!edition.length)edition.push(...languageCodes993(code))
 if(audiovisual&&!original.length)original.push(...languageCodes993(code))
 return renderLanguages10311(info,original,edition)
}
function candidate222(raw){const code=langCode222(raw);return code==='other'?'':code}
// A chave de uma referência audiovisual reúne formato, título e autoria.
// A tabela guarda somente identificadores bibliográficos e códigos de idioma.
const audio230={"0070b8a50a9629eb6e12fa3a":"ja","019a8dddd94f11ee37d7c97f":"ja","038403a54eacbc3a90c7ce77":"ja","050024e55c9e2b093c746ca0":"en","05c51041798f810a15d4dbb6":"en","0818404a7fc2aca80edd4439":"ja","09940f8cb52f27a88693fc1a":"en","0c28f7e3cdfdec3c31b497f4":"ja","0ca1bd68cb69bd07551fd369":"ja","0e92483b784216bb182dd481":"ja","114edab81b185788e3b86a24":"en","18eff76e4f8db7faa666a85d":"ja","1bf98dc19caac42efbc6437e":"ja","205b29c6c73987aa709d6fd5":"ja","246fcad8b5c390b9b3e7edf0":"en","25b5448060f1d6004d88bf04":"ja","2ab9b8d8db404b0ac5e063c9":"ja","2d6c970c4c0e441a89d0c9fa":"ja","2e617e38773ed1d4c7be650c":"ja","2f47bfd81c21652925f4147f":"en","31395d56d36b50fe72577baf":"ja","31a90a9b1a7e14c9bbc02845":"ja","31bc672e9a08662a31d02cb4":"ja","320825d5e205eef00541ef98":"ja","365664adaab42651cab0a6ae":"ja","370d061d48658a8becee1b5e":"ja","3cd2838e1fa511ef92f25201":"ja","3d5b4a08edb333bdc7c61624":"ja","3e1715ca0365e16aa52445c4":"ja","3e7b707a6515e29c6c1d03c3":"ja","428cd1afdbbcb3e407e0b33f":"en","428f28d5ec969217f79525f7":"ja","42f9a330976f635c1ab95a97":"ja","466681e39cbd7a153b4c58aa":"ja","48a30d3642caea5e2708f1f6":"ja","4c7c835e69518626603fe514":"en","4d87800fbe8ea8f21cdb2914":"ja","4fe5fb495fb28e2b0ac337e7":"ja","503d40c9ca4de0688619677f":"en","514479fb50021167b7607344":"en","52362f9320852d6c54cd29b7":"es","54855b74a2dc834fe2536931":"ja","58270a0e314248d842b264f3":"en","5869e73992c4b5b90eea0874":"ja","58c0b567c29aa3afe236b338":"en","5c069beb6a16d59f3426e596":"ja","5d700e9357144073eb850dd5":"ja","62945589037aeee5477d8a59":"ja","667b4b6c1bdf999f500ee746":"en","674eb41621af7511489bcd6a":"en","696f5545d54dfe6bf7e94e71":"ja","697da03ca136c09d3d5488c7":"ja","69e3b1e54ec36867d7b45821":"ja","69f11908c0fac0d359ee7e15":"ja","6ab0bc059cfae4b8aa39c7dd":"ja","6d32ec035531c4fb8b5fb1f2":"ja","6e1ebc7fc16c42daf458aa1f":"en","6e779ee0b899a8ae877231eb":"ja","6edf3da32d130028e137af81":"ja","72b1b80927d5f8a665e409c4":"ja","757473628850a8498779eb8c":"ja","79e3361ab43b37603f5079d7":"en","7ccff7d9deb07ae4c028c9ad":"en","7ce070ae3832cb9a68923235":"en","7dbe5cdeb64b967510638a10":"en","7f1f564b45ace4bb0beb2b81":"ja","7f60d1199ff3142c3ac790f4":"en","8139954997d2c015f9210c1a":"ja","8315464fbf050b3c7bf515fe":"en","83f66a9bc09c978a98bfa706":"ja","85cd406ed322646f88ba9418":"ja","878ff7b6165eea3663b0bdfb":"en","8913bf3b4a06c6e68f66559f":"zxx","8a0ce374c874b5bec8d357b3":"en","8b58bc6111a05ec087a40c9d":"en","8e122291e0f78ffc9e40b8fa":"ja","8e9626f90ff8228f54fe47bf":"en","8f86ce6f65dd5bf36ea21c2a":"en","9020c1810df1068892e68822":"ja","90a4990a585f00ab97f2ea7a":"ja","90fa91111ff5f9f9ffe789fa":"ja","93ec3a515000fc0329ba1579":"en","94ef7637dd2a2f66a18e9913":"ja","961ac0961ce8952973fb4a54":"ja","9881d5f657f984dc1c434824":"ja","98eaae6a7f32bdae9f044557":"ja","9a1aa4fed2191194b3772980":"ja","a44847d8d19d27a1e87c0902":"ja","a55c4e1c99d75dc77f23c740":"en","a64b0affd5bf010f9342cdec":"ja","a71e9f5b2bf2be69c8db6ad8":"en","a7ce514206823e6fa1790cd3":"ja","a93acef00ae060815af86a88":"ja","aa29d565080e6b648c401220":"fr","aa4b4becf7b4d967ce201aa6":"ja","ab0f8babb368fd7361363e72":"ja","b0f7025bcf5808f453404165":"ja","b11c576e7961787ca5ad88fb":"ja","b2c9e9bca984d76bafe5e988":"ja","b3255125c512358b0801002a":"en","b3bf92ca6bfd101542e4446a":"en","b456a8ffb60b5df3325223e7":"en","b9278c7eb7c133a021912a36":"ja","b9e1005553c4166a81b09b1f":"ja","ba8f46fbc987c3f805d4eec1":"ja","bbec561627b31940a1ba49e9":"en","bf7662b1b6ed9751fd06a879":"en","c3e972d9cd63b6fc9b60ac7e":"ja","c6253abdddfde693941a348b":"en","c67f73aafeb762d37a6f66f3":"ja","c7c6391ff9fbe68b45cd7c39":"en","c9425ce376cf9ca9649b3790":"ja","ca6765be645cf0987353033b":"en","cc6ecfe08a35fa889198995e":"es","ccd122ca72e903d644328f07":"ja","cd1de009b85fa1cbaf3b158e":"ja","ce26c4b1714e39042588cd05":"en","d66b5e8babf125c48efe8551":"en","d6efaa46a5338300704b6e44":"ja","d7592cadfef6cc5cfb77e9ee":"ja","d8449d00d2fdd02878fa9d12":"en","d8f5adc1a22fee2c6baf3149":"ja","dd408e058ad90b8150ad342f":"ja","dd41f1aaf4cd38378e780415":"ja","de7d4a53141dec78346d271d":"en","deb9b90426c4fcc56029571b":"en","deeddeb39d88a51b36c2829f":"ja","e0e0052fbc871d214ebc99ad":"ja","e5b3eed3cc009829d42451d5":"ja","e914768a487e428285e4f28c":"ja","e940122fde60099d0ab6c710":"en","ee3f64cbf77a7bbe6a25c560":"en","ee7fbf97fad4ad6c0fb997fc":"ja","efe3b36826985210ce30393c":"ja","f0e8cba35a028eb74afe741f":"ja","f1b589896e89bd5579e339cf":"ja","f6531ef3d27104aabec6f7a6":"ja","f699da234fe93a15b28bf9ec":"es","f74123da55aa52ef6a9d7771":"en","f75b1f6ab363ae5088d2f2a8":"ja","fc13bd5ef749eea4aa8ad35a":"ja","fe85ebf5d7e63d84f9a0678d":"ja"}
const printed230={"volumes":[{"volume":1,"isbn":"9788583622246","release":"2018-07-06","total":168},{"volume":2,"isbn":"9788583622253","release":"2018-09-22","total":168},{"volume":3,"isbn":"9788583622260","release":"2018-11-15","total":168},{"volume":4,"isbn":"9788583622277","release":"2019-07-12","total":168},{"volume":5,"isbn":"9788583622284","release":"2019-09-25","total":168},{"volume":6,"isbn":"9788583622291","release":"2019-11-27","total":168},{"volume":7,"isbn":"9788583622307","release":"2020-02-22","total":168},{"volume":8,"isbn":"9786586799101","release":"2020-10-07","total":168},{"volume":9,"isbn":"9786586799781","release":"2022-01-11","total":160},{"volume":10,"isbn":"9788583623106","release":"2023-02-10","total":160},{"volume":11,"isbn":"9788583624790","release":"2024-09-06","total":148},{"volume":12,"isbn":"9788583627319","release":"2026-03-10","total":144},{"volume":13,"isbn":"9788583627302","release":"2026-06-26","total":128},{"volume":14,"isbn":"9788583629306","total":128}]}
function audioCode230(m){
 const credit=authorsOf(m.creator||m.author)[0]
 if(!credit||!m.title||!['Anime','Filme','Série','Minissérie','Curta'].includes(m.format))return ''
 const key=[m.format,m.title,credit].map(brWords).join('|')
 return audio230[hash141(key).slice(0,24)]||''
}
function book230(m){
 if(m.format!=='Mangá'||m.type==='collection'||m.kind==='collection')return null
 const parsed=volume150(m.title),n=+(parsed.volume||m.volume)
 if(!Number.isInteger(n)||n<1||n>printed230.volumes.length||parsed.volume&&m.volume&&+m.volume!==n)return null
 const book=printed230.volumes[n-1],publisher=brWords(m.publisher).replace(/^editora /,'').replace(/ editora$/,'').replace(/ /g,'')
 const title=brWords(parsed.collection||m.title)
 if(title!=='made in abyss'||publisher&&publisher!=='newpop')return null
 const name=brWords(authorsOf(m.creator||m.author)[0])
 if(name&&!['akihito tsukushi','tsukushi akihito'].includes(name))return null
 if(String(m.isbn??'').trim()?isbnBR(m.isbn)!==book.isbn:publisher!=='newpop'||!name)return null
 if(m.language&&langCode222(m.language)!=='pt')return null
 return book
}
function catalog230(m,rows=[],path=''){
 if(!m||m.phExample161||m.demo||game(m.format)||m.type&& !['work','obra','collection'].includes(m.type))return {}
 const group=m.type==='collection'||m.kind==='collection'
 if(!group){
  const audio=audioCode230(m)
  if(audio)return {language:audio}
  const b=book230(m)
  return b?{language:'pt',isbn:b.isbn,total:b.total,release:b.release||''}:{}
 }
 const vs=members22(rows,path).map(x=>x.m)
 if(!vs.length)return {}
 const name=brWords(m.title).replace(/ (?:anime(?: collection)?|collection)$/,'')
 if(name==='made in abyss'&&(!m.format||m.format==='Mangá')&&vs.every(x=>book230(x))){
  return {language:'pt',publication222:'ongoing'}
 }
 return {}
}
function fillEdition230(m){
 const b=book230(m)
 if(!b)return
 for(const key of ['isbn','total','release'])if(b[key]&&!String(m[key]??'').trim()&&!(key==='isbn'&&m.isbnUnavailable===true))m[key]=b[key]
 if(!m.language&&!m.languageAmbiguous222)saveLanguage222(m,'','pt')
}
function detected222(m,hint){
 if(product570(m?.format))return ''
 if(game(m.format))return ''
 if(m.languageAmbiguous222||hint?.languageAmbiguous222)return ''
 const hit=hint&&typeof hint==='object'&&!Array.isArray(hint)?hint.language:hint
 if(hit)return candidate222(hit)
 const print=print222(m.format)||!m.format&&!!(m.isbn||m.publisher)
 if(m.idioma)return candidate222(m.idioma)
 if(!print&&(m.originalLanguage||m.original_language))return candidate222(languageCodes993(m.originalLanguage||m.original_language)[0])
 const given=print?languageCodes993(m.editionLanguage)[0]||m.languageCode:m.languageCode
 if(given)return candidate222(given)
 if(m.format==='Audiolivro'||['Música','Vídeos','Podcasts'].includes(categoryOf(m.format))){
  if(m.audioLanguage||m.narrationLanguage)return candidate222(m.audioLanguage||m.narrationLanguage)
 }
 // Neither platform, subtitles nor supported language lists identify the original audio.
 if(!print)return m.type==='collection'?'':audioCode230(m)
 if(m.textLanguage||m.bookLanguage)return candidate222(m.textLanguage||m.bookLanguage)
 if(book230(m))return 'pt'
 const id=isbnBR(m.isbn)
 if(id&&gleipnir634.some(([isbn])=>isbn===id))return 'en'
 if(!id&&brWords(volume150(m.title||'').collection||m.title)==='gleipnir'&&/kodansha/i.test(m.publisher||''))return 'en'
 // A registration group alone identifies the ISBN agency, not the edition's language.
 const pub=brWords(m.publisher).replace(/^editora /,'')
 if(/^978(?:65|85)/.test(id)&&/^(?:jbc|panini(?: brasil)?|newpop|darkside(?: books)?|pipoca (?:e )?nanquim|intrinseca|aleph|grupo record|record|antofagica|companhia das letras|companhia das letrinhas|todavia|tabula|sextante|rocco|suma|suma de letras|devir brasil|globo livros|l pm|harpercollins brasil)$/.test(pub))return 'pt'
 if(/^(?:978[01]|9798)/.test(id)&&/^(?:viz(?: media)?|kodansha (?:usa|comics)|yen press|seven seas(?: entertainment)?|dark horse(?: comics)?|vertical comics|square enix manga books)$/.test(pub))return 'en'
 return ''
}
function edition666(m={}){
 if(m.language)return langCode222(m.language)
 return detected222(m)
}
function audioGroup230(m,vs){
 if(game(m.format)||m.languageAmbiguous222||vs.some(x=>x.m.languageAmbiguous222||game(x.m.format)))return null
 const families=new Set([m,...vs.map(x=>x.m)].map(x=>x.format).filter(Boolean).map(f=>print222(f)&&f!=='Audiolivro'?'print':f==='Audiolivro'?'audio':'other'))
 if(families.size>1)return null
 const known=vs.map(x=>edition666(x.m))
 const codes=new Set(known.filter(Boolean)),own=detected222(m)
 if(own)codes.add(own)
 if(codes.has('other')||codes.size>1)return null
 return {code:codes.values().next().value||'',pending:!families.has('print')&&known.some(code=>!code)}
}
function group666(m={},vs=[]){
 if(m.language&&!marked222(m))return langCode222(m.language)
 const audio=audioGroup230(m,vs)
 if(!audio||audio.pending)return ''
 return audio.code||(vs.length?'':langCode222(m.language))
}
function inherited222(rows,path,cache){
 if(cache?.has(path))return cache.get(path)
 const parent=rows.find(x=>x.f?.path===path&&x.m.type==='collection')?.m
 const members=members22(rows,path),items=[parent,...members.map(x=>x.m)].filter(Boolean)
 const publishers=new Set(items.map(x=>brWords(x.publisher)).filter(Boolean))
 const codes=new Set(items.map(x=>edition666(x)).filter(Boolean))
 const incompatible=items.some(x=>x.languageAmbiguous222||x.format&&(!print222(x.format)||x.format==='Audiolivro'))
 const info={code:!incompatible&&codes.size===1&&publishers.size<=1?[...codes][0]:'',publishers}
 cache?.set(path,info)
 return info
}
function language222(m={},rows=[],path='',hint=null,cache=null){
 if(product570(m?.format))return ''
 if(m.language&&!marked222(m))return langCode222(m.language)
 if(m.languageAmbiguous222||hint?.languageAmbiguous222)return ''
 const direct=detected222(m,hint)
 if(m.type==='collection'){
  const base=direct?{...m,language:direct,languageAuto222:direct,editionLanguage:direct}:m
  return group666(base,members22(rows,path))
 }
 const cached=marked222(m)?langCode222(m.language):''
 if(direct||cached)return cached||direct
 // Only editions of written works share a default. An adaptation can have different audio.
 if(!m.collection||m.format&&!print222(m.format)||m.format==='Audiolivro')return ''
 const shared=inherited222(rows,m.collection,cache),pub=brWords(m.publisher)
 if(pub&&shared.publishers.size&&!shared.publishers.has(pub))return ''
 return candidate222(shared.code)
}
function saveLanguage222(m,selected,code,ambiguous=false){
 if(product570(m?.format))return ''
 if(selected){m.language=selected;delete m.languageAuto222;delete m.languageAmbiguous222;return}
 if(ambiguous)m.languageAmbiguous222=true
 else delete m.languageAmbiguous222
 const auto=ambiguous?'':candidate222(code)
 if(auto)m.language=m.languageAuto222=auto
 else {delete m.language;delete m.languageAuto222}
}
function languageSelect222(area,m){
 const selected=marked222(m)?'':String(m.language||'')
 const options=[['','Automático'],...Object.entries(languages666)]
 if(selected&&!Object.hasOwn(languages666,selected))options.push([selected,languages666[langCode222(selected)]||selected])
 return formField(area,'Idioma',selected,options)
}
function languageEditor222(area,seed,read,rows,path=''){
 const box=area.createDiv({cls:'languages993'})
 const field=languageSelect222(box,seed)
 const other=formField(box,'Idioma Original','',[['','—'],...Object.entries(languages666)])
 const primary=field.parentElement,secondary=other.parentElement
 let printed=print222(read().format),dirty=false,editedEdition=false
 const initial=originalCodes993(seed),editions=editionCodes993(seed)
 let more=initial.slice(1),translated=editions.slice(1)
 other.value=printed?initial[0]||'':editions[0]||''
 const main=()=>printed?langCode222(other.value):langCode222(field.value)||field.auto222()
 const edition=()=>printed?langCode222(field.value)||field.auto222():langCode222(other.value)
 const note=()=>{dirty=true;field.refresh222()}
 function additional(original){
  const extra=box.createEl('label',{cls:'languagePlus993'})
  const name=original?'Original':'da Edição'
  extra.createSpan({text:'+',attr:{'aria-hidden':'true'}})
  const add=extra.createEl('select',{attr:{'aria-label':'Adicionar Idioma '+name}})
  add.createEl('option',{text:'Adicionar Idioma '+name,value:''})
  for(const [value,text] of Object.entries(languages666)){
   if(value!=='zxx'&&value!=='other')add.createEl('option',{value,text})
  }
  const chips=box.createDiv({cls:'languageChips993'})
  extra.classList.toggle('edition993control',!original)
  chips.classList.toggle('edition993control',!original)
  const update=list=>{
   if(original){more=list;dirty=true}
   else{translated=list;editedEdition=true}
   field.refresh222()
   box.dispatchEvent(new Event('change',{bubbles:true}))
  }
  add.addEventListener('change',()=>{
   const c=add.value;add.value=''
   const primary=original?main():edition(),list=original?more:translated
   if(c&&primary&&c!==primary&&!list.includes(c))update([...list,c])
  })
  return (first,list)=>{
   const others=list.filter(c=>c!==first)
   for(const option of add.options)option.disabled=!!option.value&&(option.value===first||others.includes(option.value))
   extra.hidden=!first||first==='zxx'||first==='other'
   chips.replaceChildren()
   chips.hidden=!others.length
   for(const c of others){
    const b=chips.createEl('button',{text:languages666[c],attr:{type:'button','aria-label':'Remover '+languages666[c]+' · '+name}})
    b.createSpan({text:'×',attr:{'aria-hidden':'true'}})
    b.addEventListener('click',e=>{e.preventDefault();update(list.filter(v=>v!==c));add.focus()})
   }
  }
 }
 const originalMore=additional(true),editionMore=additional(false)
 let lastPaint=''
 function render993(code){
  const isBook=print222(read().format)
  if(printed!==isBook){
   // Na mudança de formato, preservar o significado de cada controle.
   const next=other.value
   other.value=field.value||(printed?editions[0]:initial[0])||''
   field.value=next
   printed=isBook
   dirty=editedEdition=true
   code=field.auto222()
  }
  box.hidden=product570(read().format)
  const first=printed?langCode222(other.value):langCode222(field.value)||code
  const second=printed?langCode222(field.value)||code:langCode222(other.value)
  const key=JSON.stringify([printed,first,more,second,translated])
  if(key===lastPaint)return
  lastPaint=key
  for(const [label,original] of [[primary,!printed],[secondary,printed]]){
   const name=original?'Idioma Original':'Idioma da Edição'
   label.firstElementChild.textContent=name
   captionField1031(label.lastElementChild)
   label.classList.toggle('original993',original)
  }
  originalMore(first,more)
  editionMore(second,translated)
 }
 for(const el of [field,other])el.addEventListener('change',()=>{
  if(el===(printed?other:field)){
   const first=main()
   more=!first||first==='zxx'||first==='other'?[]:more.filter(c=>c!==first)
   note()
  }else{
   const first=edition()
   translated=!first||first==='zxx'||first==='other'?[]:translated.filter(c=>c!==first)
   editedEdition=true
   field.refresh222()
  }
 })
 const stamp=()=>{
  const a=read(),id=isbnBR(a.isbn)
  return JSON.stringify([a.title,a.format,id||a.isbn,print222(a.format)&&!id?a.publisher:''].map(folded))
 }
 let evidence={key:stamp(),code:marked222(seed)?candidate222(seed.language):'',mixed:!!seed.languageAmbiguous222}
 field.hint222=()=>evidence.key===stamp()?evidence:null
 field.auto222=()=>{
  const hint=field.hint222()
  const m={...read(),language:'',languageAuto222:'',languageAmbiguous222:!!hint?.mixed}
  return language222(m,rows(),path,hint?.code)
 }
 field.refresh222=()=>{
  const code=field.auto222()
  field.options[0].textContent=game(read().format)?'—':code?'Auto · '+languages666[code]:'Automático'
  render993(code)
 }
 field.apply222=(raw,mixed=false)=>{
  if(!field.value)evidence={key:stamp(),code:candidate222(raw),mixed:!!mixed}
  field.refresh222()
 }
 field.restore222=h=>{
  if(h&&typeof h==='object'&&h.key===stamp())evidence=h
  field.refresh222()
 }
 field.canApplyOriginal993=raw=>{
  const list=languageCodes993(raw),first=main()
  if(product570(read().format)||!list.length||dirty||initial.length>1||first&&!list.includes(first))return false
  return initial.length===0||list.some(c=>!initial.includes(c))
 }
 field.applyOriginal993=raw=>{
  if(!field.canApplyOriginal993(raw))return false
  const list=languageCodes993(raw),first=main()
  const principal=first||list[0]
  if(printed)other.value=principal
  else if(!first)field.apply222(principal)
  more=list.filter(c=>c!==principal)
  note()
  return true
 }
 field.draft993=()=>({second:other.value,more:[...more],translated:[...translated],dirty,editedEdition})
 field.restore993=data=>{
  if(!data)return
  other.value=data.second||''
  more=languageCodes993(data.more)
  translated=languageCodes993(data.translated)
  dirty=!!data.dirty
  editedEdition=!!data.editedEdition
  field.refresh222()
 }
 field.save222=target=>{
  if(product570(read().format))return
  const first=main()
  saveLanguage222(target,field.value,field.auto222(),!!field.hint222()?.mixed)
  if(dirty){
   if(first)setOriginal993(target,[first,...more])
   else delete target.originalLanguage
  }
  if(editedEdition){
   const firstEdition=edition()
   const codes=firstEdition?languageCodes993([firstEdition,...translated]):[]
   if(codes.length&&(!printed||codes.length>1||seed.editionLanguage))target.editionLanguage=codes.join(',')
   else delete target.editionLanguage
  }
 }
 field.refresh222()
 return field
}
function importLanguage222(m,rows,group){
 const target=group?.f.path||m.target22||''
 return language222({...m,type:'work',collection:target},group&&!rows.includes(group)?[...rows,group]:rows)
}
function languageMark668(host,code){
 const lang=langCode222(code)
 if(!lang||lang==='pt'||lang==='por')return
 const tag=lang==='zxx'?'Sem diálogos':lang==='other'?'OUT':lang==='eng'?'EN':lang.toUpperCase()
 if(lang!=='zxx'&&!/^[A-Z]{2,3}$/.test(tag))return
 const mark=host.createEl('span',{cls:'language668',text:(host.textContent.trim()?' · ':'')+tag})
 mark.style.cssText='white-space:nowrap;font-size:.9em;letter-spacing:.06em;font-weight:600;opacity:.9'
 if(languages666[lang])mark.setAttribute('aria-description',languages666[lang])
}
// Limpeza restrita às biografias consultadas por nome.
function text22(raw){
 let s=String(raw??'').slice(0,16000).normalize('NFC')
 s=s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi,'\n')
  .replace(/(?:^|\n)\s*(?:fontes?|source|cr[eé]ditos?|refer[eê]ncias?|mais informa[cç][oõ]es|saiba mais|links? externos?|compre (?:j[aá]|agora)|amazon|isbn)\s*[:·–—-].*$/gim,' ')
  .replace(/\[([^\]]{1,240})\]\([^)]*\)/g,'$1').replace(/\[\d+(?:[-, ]+\d+)*\]/g,' ')
 s=brText(s).replace(/(?:\s*\b(?:fonte|source|cr[eé]ditos?)\s*[:·–—-]\s*)?(?:https?:\/\/|www\.)\S+/ig,' ')
  .replace(/\s*(?:fonte(?:s| da (?:imagem|capa|biografia))?|source|cr[eé]ditos?)\s*[:·–—-].*$/i,'')
  .replace(/\s*\([^()]{0,500}\)/g,' ').replace(/\s*\([^()]{0,600}\)/g,' ')
  .replace(/\s*\[[^\]]{0,250}\]/g,' ').replace(/\s*\/[^/]{0,100}[ˈˌəɪɔɛʃʊ][^/]{0,100}\//g,' ')
  .replace(/[<>[\]`*_#|]/g,' ').replace(/^\s*(biografia|resumo|descrição|biography|summary)\s*[:·–—-]\s*/i,'')
  .replace(/\s+([,.!?;:])/g,'$1').replace(/\s+/g,' ').trim()
 return s
}
function clean625(raw){
 const s=text22(raw)
 if(s.length<38||/pode referir-se|desambigua[cç][aã]o|may refer to/i.test(s))return ''
 const promo=/\b(?:frete|compr[ae] (?:o|a|ja|agora|aqui)|pre-venda|carrinho|estoque|site oficial|adquira|aproveite|desconto|acesse|saiba mais|principais livrarias|clique|isbn|best[ -]?seller|imperdivel|vencedor[ae]?s?|premiad[ao]|aclamad[ao]|sucesso de vendas|milhoes de (?:copias|exemplares)|classico moderno|resenha|editora apresenta|a venda|cadastre|assine|confira|saiba|nao perca|amazon|goodreads|new york times|buy now|shop now|free shipping|order now|critically acclaimed|award-winning|copyright|wikipedia|pronuncia|pronunciation|ipa)\b|R\$|@[a-z0-9_]+|(?:[a-z0-9-]+\.)+(?:com|net|org)\b/
 const parts=s.replace(/\b(Dr|Sr|Sra|Srta|Mr|Mrs|Prof|Vol|Jr|St|Dra|[A-Z])\.\s/g,'$1\uE022 ').split(/(?<=[.!?])\s+(?=[“"'‘\p{Lu}\d])/u).map(t=>t.replaceAll('\uE022','.').trim())
 const ok=t=>t&&!promo.test(folded(t))&&!/^(?:sobre (?:o|a) autor|leia tambem|ficha tecnica|o autor|o tradutor)\b/.test(folded(t))&&!/^[a-záéíóúç]/.test(t)
 const fact=t=>/\b(?:publicad[ao]|escrit[ao] (?:por|em)|dirigid[ao]|lancad[ao]|elenco|desenvolvid[ao]|edicao|estreou|distribuid[ao]|producao|critica|edicoes|autoria|criticos|traduzid[ao]|vendeu|vendido|vendas|copias|sequencia chamada|plataformas|originalmente|reimpressa|plataformas|release|originally published|published by)\b/.test(folded(t))
 const limit=230
 const i=parts.slice(0,4).findIndex(ok)
 if(i<0)return ''
 let a=parts[i]
 a=a.replace(/^(.{1,110}?),\s*(?:nascid[ao]|nasc\.) [^,]{1,80},\s*(é|foi) /i,'$1 $2 ')
 const b=parts[i+1]
 if(b&&ok(b)&&!fact(b)&&a.length+b.length+1<=limit&&!/^(?:em \d|no final|no fim|por fim|finalmente|desde entao|apos o lancamento|ja o|por sua vez)\b/.test(folded(b)))a+=' '+b
 a=concise200(a,limit)
 return a.length>=36?a:''
}
const biographies250=new Map()
async function fetchBio250(name){
 const oshimi=t=>['shuzo oshimi','shuuzou oshimi','shuzou oshimi','oshimi shuzo'].includes(folded(t))
 if(oshimi(name))return clean625('Shuzo Oshimi é um mangaká japonês que explora a adolescência e a intimidade pelo terror psicológico. Em As Flores do Mal, o medo da exposição toma conta da vida de um estudante. Em Happiness, uma história de vampiros dá forma à experiência de se sentir estranho no próprio corpo.')
 if(coverPause.get('pt.wikipedia.org')>Date.now())return ''
 const data=await fetchCoverURL('https://pt.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrlimit=5&gsrsearch='+encodeURIComponent(name)+'&prop=extracts%7Cpageprops&exintro=1&explaintext=1&exlimit=5&redirects=1',true)
 const candidates=[]
 for(const page of data?.query?.pages||[]){
 if(brWords(name)!==brWords(page.title.replace(/\s*\([^)]*\)$/,''))||page.pageprops?.disambiguation!=null)continue
 const text=folded(page.extract).slice(0,650)
 if(!/escritor|autor|romancista|mangaka|quadrinista|artista|ilustrador|diretor|cineasta|poeta|roteirista|musico|cantor|compositor|jornalista|dramaturg|desenhista|produtor/.test(text))continue
 const result=clean625(page.extract)
 if(result)candidates.push(result)
 }
 return candidates.length===1?candidates[0]:''
}
async function previewBio250(host,author,m){
 const name=String(author||'').trim()
 if(m.phExample161||m.organization||name.length>200||!brWords(name))return
 let cached=biographies250.get(name)
 if(!cached||cached.until<=Date.now()){
  cached={until:Date.now()+300000,job:fetchBio250(name).catch(()=>'')}
  biographies250.set(name,cached)
  if(biographies250.size>120)biographies250.delete(biographies250.keys().next().value)
 }
 const text=await cached.job
 if(text&&host.isConnected)show625(host,text)
}
function show625(host,text){
 host.createDiv({cls:'synopsis625'}).createDiv({text:String(text)})
}
function volumes177(rows,f){
 return members22(rows,f.path)
}
function editor625(input,onBio){
 for(const [key,value] of Object.entries({'font-size':'13px','line-height':'18px','padding-block':'7px','box-sizing':'border-box','min-height':'106px','overflow-y':'auto'}))input.style.setProperty(key,value,'important')
 const header=input.parentElement.children[0]
 header.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap'
 if(onBio){
  const run=button(header,'Buscar',e=>{
   e.preventDefault();e.stopPropagation()
   if(input.value.trim())return new Notice('A biografia foi preservada. Limpe o campo para buscar outra.')
   onBio()
  })
  run.style.cssText='font-size:11px!important;line-height:16px;height:22px!important;min-height:22px!important;width:auto!important;padding:1px 7px!important;color:var(--text-accent)!important;border:1px solid #b58af970!important;background:#b58af912!important;border-radius:5px!important'
 }
 summaryTools200(input,header)
}
function rate625(core,file,m,author,hearts,name){
 if(author)return new Notice('A avaliação do autor é a média automática das obras e coleções.')
 const d=new Modal(core.app),box=d.contentEl,key='rating'
 utility618(d);box.addClass('ph-form');d.titleEl.setText('Avaliar Obra')
 d.modalEl.addClass('rating520')
 box.createDiv({cls:'scoreTitle520',text:name||m.title||file?.basename||''})
 const value=stars(box,m[key],true)
 const foot=box.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Salvar',async()=>{
  if(save.disabled)return
  save.disabled=true
  try{
   const n=value()
   if(n!==(rating170(m[key])||null)&&file)await core.app.vault.process(file,raw=>{
    const {m:data,body}=splitDoc(raw),before={...data},at=Date.now()
    if((rating170(data[key])||null)!==(rating170(m[key])||null))throw Error('A avaliação mudou. Reabra a ficha.')
    data[key]=n;data.ratedAt625=n?at:null
    if(n)data.affinityRatedAt312=data.ratedAt625;else delete data.affinityRatedAt312
    return appendRawHistory450(updateText260(raw,data),ratingLines450(before,data,at))
   })
   core.files1?.delete(file?.path)
   d.close();core.refresh()
  }catch(e){save.disabled=false;new Notice(e.message)}
 },true)
 d.open()
}

function rating170(value){
 if(typeof value!=='number'&&typeof value!=='string')return 0
 const n=Number(String(value).trim().replace(',','.'))
 return n>0&&n<=5?n:0
}
// Notes are keyed by season number, independent of episode counts and position.
// A base is frozen to an already viewed set. Sparse overrides include explicit clears.
function watched530(row){
 return row.checked?[...new Set(row.checked.map(Number))]:Array.from({length:Math.min(10000,row.n)},(_,i)=>i+1)
}
function seed530(m,s){
 return rating170(m.seasonRatings230?.[s])||(!m.episodeRatings530&&!Object.keys(m.seasonRatings230||{}).length?rating170(m.rating):0)||null
}
function baseline530(m,s){
 const a=m.episodeRatings530?.[s]
 return a?a.base:seed530(m,s)
}
function grade530(m,s,e){
 const a=m.episodeRatings530?.[s]
 if(!a)return seed530(m,s)
 if(a.custom&&Object.hasOwn(a.custom,e))return a.custom[e]
 return (a.ids?Object.hasOwn(a.ids,e):e<=a.through)?a.base:null
}
function group530(row,base,custom={}){
 const ids=watched530(row)
 return {base:base||null,custom,...(ids.every((n,i)=>n===i+1)?{through:ids.length}:{ids:Object.fromEntries(ids.map(e=>[e,true]))})}
}
function freeze530(m,rows,force=false){
 if(m.episodeRatings530)return
 const groups={}
 for(const r of rows){
  const n=seed530(m,r.id)
  if(n)groups[r.id]=group530(r,n)
 }
 if(force||Object.keys(groups).length)m.episodeRatings530=groups
}
function roll530(m,rows=seasonStats174(m).rows){
 if(!m.episodeRatings530)return
 const scores=seasonScores230(m)
 for(const r of rows){
  const a=m.episodeRatings530[r.id]
  if(!a)continue
  let sum=0,count=0
  for(const e of watched530(r)){
   const n=rating170(grade530(m,r.id,e))
   if(n){sum+=n;count++}
  }
  if(count)scores[r.id]=sum/count
  else delete scores[r.id]
 }
 m.seasonRatings230=scores;m.rating=seasonMean230(scores)
}
function putEpisode530(m,s,e,value,stamp=Date.now()){
 if(!series(m.format)||!Number.isSafeInteger(e)||e<1||value!=null&&(!rating170(value)||value*2%1))throw Error('Confira o episódio e a avaliação.')
 const rows=seasonStats174(m).rows,r=rows.find(r=>r.id===s)
 if(!r||!seenEpisode320(r,e))throw Error('Avalie apenas episódios já assistidos.')
 freeze530(m,rows,true)
 const a=m.episodeRatings530[s]??=group530(r,null)
 a.custom[e]=value||null
 roll530(m,rows)
 m.ratedAt625=m.rating?stamp:null
 if(m.rating)m.affinityRatedAt312=stamp;else delete m.affinityRatedAt312
}
function episodeLabel530(s,e){return 'T'+s+' · Ep. '+e}
function rateEpisode530(core,f,m,s,e,keepOpen){
 const rows=seasonStats174(m).rows.filter(r=>r.n>0)
 if(!rows.length)return new Notice('Marque um episódio como assistido para avaliar.')
 if(s&&!rows.some(r=>r.id===s&&seenEpisode320(r,e)))return new Notice('Confira os episódios assistidos.')
 const d=new Modal(core.app),box=d.contentEl
 utility618(d);box.addClass('ph-form');d.modalEl.addClass('rating520')
 d.titleEl.setText('Avaliar Episódio')
 let pick,prior
 if(!s){
  pick=box.createEl('select');quietField657(pick,'Episódio assistido')
  for(const r of rows)for(const ep of watched530(r))pick.createEl('option',{value:r.id+':'+ep,text:episodeLabel530(r.id,ep)+(m.episodeNames?.[r.id]?.[ep]?' · '+m.episodeNames[r.id][ep]:'')})
  const row=rows.find(r=>r.id===+m.season)||rows[0]
  s=row.id;e=watched530(row).at(-1);pick.value=s+':'+e
 }
 const name=box.createDiv({cls:'scoreTitle520'}),read=stars(box,null,true)
 const show=()=>{
  prior=grade530(m,s,e)
  name.setText(pick?m.title:episodeLabel530(s,e)+(m.episodeNames?.[s]?.[e]?' · '+m.episodeNames[s][e]:''))
  read.set(prior)
 }
 show()
 if(pick)pick.onchange=()=>{[s,e]=pick.value.split(':').map(Number);show()}
 const foot=box.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Salvar',async()=>{
  if(save.disabled)return
  const value=read(),sn=s,ep=e,old=prior
  if(value===old){d.close();return}
  save.disabled=true;if(pick)pick.disabled=true
  try{
   await core.app.vault.process(f,raw=>{
    const {m:x,body}=splitDoc(raw)
    if(x.format!==m.format||x.title!==m.title||x.episodeNames?.[sn]?.[ep]!==m.episodeNames?.[sn]?.[ep])throw Error('A ficha mudou. Reabra o episódio.')
    const entries=history(body).sort(order)
    const view={...x}
    if(!view.snapshot261&&entries.some(t=>t.data.n!=null))sync174(view,entries)
    if(grade530(view,sn,ep)!==old)throw Error('A nota mudou. Reabra o episódio.')
    const at=Date.now(),dt=dateTime450(at)
    putEpisode530(view,sn,ep,value,at)
    for(const k of ['episodeRatings530','seasonRatings230','rating','ratedAt625','affinityRatedAt312']){
     if(view[k]===undefined)delete x[k];else x[k]=view[k]
    }
    return appendRawHistory450(updateText260(raw,x),[ratingBlock450(dt.day,dt.time,old,value,sn,null,ep)])
   })
   keepOpen?.();core.files1?.delete(f.path);d.close();core.refresh()
  }catch(err){save.disabled=false;if(pick)pick.disabled=false;new Notice(err.message)}
 },true)
 d.open()
}
function seasonScores230(m){
 const stored=m.seasonRatings230
 if(stored!=null)return typeof stored==='object'&&!Array.isArray(stored)?{...stored}:{}
 return {}
}
function seasonMean230(scores){
 const values=Object.entries(scores).filter(([id])=>/^[1-9]\d*$/.test(id)).map(([,v])=>rating170(v)).filter(Boolean)
 return values.length?values.reduce((a,b)=>a+b,0)/values.length:null
}
function migrateRatings230(m){
 if(!m||m.type&&!['work','obra'].includes(m.type)||!series(m.format||m.midia))return false
 if(m.seasonRatings230==null)return false
 if(typeof m.seasonRatings230!=='object'||Array.isArray(m.seasonRatings230))return false
 const mean=seasonMean230(m.seasonRatings230)
 if((rating170(m.rating)||null)===mean)return false
 m.rating=mean
 return true
}
function putRatings230(m,changes){
 if(m.seasonRatings230!=null&&(typeof m.seasonRatings230!=='object'||Array.isArray(m.seasonRatings230)))throw Error('Confira as avaliações de temporada na ficha.')
 const scores=seasonScores230(m),rows=seasonStats174(m).rows
 if(m.episodeRatings530)m.episodeRatings530={...m.episodeRatings530}
 freeze530(m,rows,true)
 for(const [id,n] of changes){
  const row=rows.find(r=>r.id===+id)
  if(row?.n)m.episodeRatings530[id]=group530(row,n,m.episodeRatings530[id]?.custom)
  else if(m.episodeRatings530[id])m.episodeRatings530[id]={...m.episodeRatings530[id],base:n||null}
  if(n)scores[id]=n
  else delete scores[id]
 }
 m.seasonRatings230=scores
 m.rating=seasonMean230(scores)
 roll530(m,rows)
 m.ratedAt625=m.rating?Date.now():null
 if(m.rating)m.affinityRatedAt312=m.ratedAt625;else delete m.affinityRatedAt312
}
function seasonStars230(host,n){
 stars(host,n)
 const row=host.querySelector('.ph-stars')
 row.removeAttribute('aria-label')
 row.setAttribute('aria-hidden','true')
}
function rateSeasons230(core,f,m,only,keepOpen){
 const d=new Modal(core.app),box=d.contentEl,source={},watched=new Set(seasonStats174(m).rows.filter(r=>r.n).map(r=>r.id))
 const ids=only?[only]:seasonStats174(m).rows.map(r=>r.id)
 const fields=new Map()
 utility618(d);box.addClass('ph-form')
 d.modalEl.addClass(only?'rating520':'seasonsScore520')
 d.titleEl.setText(only?'Avaliar Temporada '+only:'Avaliar Temporadas')
 const list=box.createDiv()
 list.style.cssText='display:grid;gap:10px;max-height:55vh;overflow:auto;padding:4px 0 14px;min-width:0'
 for(const id of ids){
  if(!watched.has(id))continue
  source[id]=baseline530(m,id)
  const group=list.createDiv({cls:'seasonScore520'})
  group.style.cssText='display:flex;align-items:center;justify-content:'+(only?'center':'space-between')+';gap:4px 9px;flex-wrap:wrap'
  group.setAttribute('role','group')
  const name='Temporada '+id+(m.seasonTitles20?.[id]?' · '+m.seasonTitles20[id]:'')
  if(!only)group.createEl('span',{text:name}).style.cssText='font-size:12px;color:var(--text-muted);overflow-wrap:anywhere'
  quiet657(group,name)
  const read=stars(group,source[id],true,false,true)
  fields.set(id,read)
  const row=group.querySelector('.ph-stars')
  row.style.justifyContent='center'
  const clear=row.lastElementChild
  clear.setAttribute('aria-live','polite')
  row.setAttribute('role','group');quietField657(row,'Nota da Temporada '+id)
 }
 if(!fields.size)return new Notice('Marque um episódio como assistido antes de avaliar.')
 box.createEl('div',{text:'Nota em lote para episódios assistidos. As notas individuais têm prioridade.'}).style.cssText='color:var(--text-muted);font-size:12px;text-align:center;padding-bottom:10px'
 const foot=box.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Salvar',async()=>{
  if(save.disabled)return
  const changes=[]
  for(const [id,read] of fields)if(read()!==(rating170(source[id])||null))changes.push([id,read()])
  if(!changes.length){d.close();return}
  save.disabled=true
  try{
   await core.app.vault.process(f,raw=>{
    const {m:now,body}=splitDoc(raw)
    const live=seasonScores230(now),current530=seasonStats174(now).rows,ids=new Set(current530.map(r=>r.id))
    const before530=seasonStats174(m).rows
    for(const [id] of changes){
     const row=current530.find(r=>r.id===id),prior=before530.find(r=>r.id===id)
     if(!row?.n||!prior||JSON.stringify(watched530(row))!==JSON.stringify(watched530(prior)))throw Error('O progresso mudou. Reabra a temporada.')
    }
    if(changes.some(([id])=>!ids.has(id))){
     // Older files may keep season numbers only in progress entries.
     for(const {data} of history(body))if(data.u==='Episódios'&&data.season)ids.add(+data.season)
    }
    if(!series(now.format)||now.format!==m.format||changes.some(([id])=>!ids.has(id)||rating170(baseline530(now,id))!==rating170(source[id])||JSON.stringify(now.episodeRatings530?.[id])!==JSON.stringify(m.episodeRatings530?.[id])))throw Error('A temporada ou a nota mudou. Reabra a ficha.')
    const previous={...now,seasonRatings230:{...live},episodeRatings530:now.episodeRatings530?JSON.parse(JSON.stringify(now.episodeRatings530)):undefined}
    putRatings230(now,changes)
    return appendRawHistory450(updateText260(raw,now),ratingLines450(previous,now,now.ratedAt625||Date.now()))
   })
   keepOpen?.()
   core.files1?.delete(f.path);d.close();core.refresh()
  }catch(err){save.disabled=false;new Notice(err.message)}
 },true)
 d.open()
}
function animeGroup215(m,vs=[]){
 return m.format==='Anime'||((!m.format||screen21(m.format))&&vs.length>0&&vs.every(v=>animeScreen203(v.m)))
}
function count215(n,anime){
 return n+(anime?(+n===1?' título':' títulos'):(+n===1?' volume':' volumes'))
}
// A apresentação é separada do título original usado em links, arquivos e editores.
const smallTitle252=new Set('a o as os de do da dos das e em no na nos nas ao aos à às por para com sem que ou um uma uns umas pelo pela pelos pelas the of and in to on for at by or an with from vs van von'.split(' '))
function titleCase252(raw){
 if(typeof raw!=='string'||!raw)return raw
 const loud=!/\p{Ll}/u.test(raw.replace(/\bvol(?:ume)?\.?(?=\s*\d)/gi,''))
 const cap=w=>w.charAt(0).toUpperCase()+w.slice(1)
 return raw.replace(/[\p{L}\p{M}\d]+(?:['’][\p{L}\p{M}\d]+)*/gu,(w,i)=>{
  const lower=w.toLowerCase()
  if(lower==='xxxholic')return 'xxxHolic'
  const first=!i||/(?:^|[:;–—(\[/&]|\s-)\s*$/u.test(raw.slice(0,i))
  if(!first&&(smallTitle252.has(lower)||w==='ni'))return lower
  if(/^(?:CLAMP|MADK|DRCL|GOTH|JBC|DC|HQ|HQS|HP|RPG|USA|BR|UK|BBC|DNA|ISBN|LGBTQIA|IT|DVD|TV|REC|[IVX]+|[A-Z]+\d+[A-Z\d]*)$/.test(w))return w
  if(w!==lower&&!loud)return w
  if(/^[dlo]['’]/.test(lower))return ((!first&&lower[0]==='d')?'d':lower[0].toUpperCase())+lower[1]+cap(lower.slice(2))
  return cap(lower)
 })
}
function displayTitle252(x){
 const raw=x.m.title||x.f.basename
 return x.m.type==='work'||x.m.type==='collection'?titleCase252(raw):raw
}
function posterTitle21(label){return label}
function average624(volumes){
 const values=volumes.map(v=>rating170(v.m.rating)).filter(Boolean)
 if(!values.length)return null
 const anime=volumes.every(v=>animeScreen203(v.m))
 const value=values.reduce((a,b)=>a+b,0)/values.length
 const score=(Math.round((value+Number.EPSILON)*10)/10).toFixed(1).replace('.',',')
 return {value,score,label:'Média de '+score+' de 5 · '+count215(values.length,anime)+(values.length===1?' avaliado':' avaliados')}
}
// Each independently authored work or collection contributes one average; no rating is invented.
function authorAverage340(books,groups=null){
 const index=groups?compositionIndex352(books||[],groups):null,buckets=new Map(),seen=new Set()
 for(const x of books||[]){
  if(x.m.phExample161||seen.has(x.f.path))continue
  seen.add(x.f.path);const n=rating170(x.m.rating)
  if(!n)continue
  const g=index?sample352(x,index):paths222(x.m)[0]||x.f.path
  if(!buckets.has(g))buckets.set(g,[])
  buckets.get(g).push(n)
 }
 const rated=[...buckets.values()].map(xs=>xs.reduce((a,b)=>a+b,0)/xs.length)
 if(!rated.length)return null
 const value=rated.reduce((a,b)=>a+b,0)/rated.length,score=(Math.round((value+Number.EPSILON)*10)/10).toFixed(1).replace('.',',')
 return {value,score,n:rated.length,label:'Média de '+score+' de 5 · '+rated.length+' '+(rated.length===1?'obra ou coleção avaliada':'obras ou coleções avaliadas')}
}
// Only the Best Rated author sort uses this tie-break. Keep authorAverage340 and
// its per-sequence weighting unchanged. Count actual rated work cards once, not
// unrated works, repeated credits, episodes, or the size of the catalogue.
function authorRatingRank462(books,groups){
 const value=authorAverage340(books,groups)?.value||0,counts=new Map(),seen=new Set()
 for(const x of books||[]){
  if(x.m.phExample161||seen.has(x.f.path))continue
  seen.add(x.f.path);const n=rating170(x.m.rating)
  if(n)counts.set(n,(counts.get(n)||0)+1)
 }
 return {value,counts:[...counts].sort((a,b)=>b[0]-a[0])}
}
function compareAuthorRating462(a,b){
 const delta=b.value-a.value
 if(Math.abs(delta)>1e-9)return delta
 for(let i=0;i<Math.max(a.counts.length,b.counts.length);i++){
  const [scoreA,nA]=a.counts[i]||[0,0],[scoreB,nB]=b.counts[i]||[0,0]
  if(scoreA!==scoreB)return scoreB-scoreA
  if(nA!==nB)return nB-nA
 }
 return 0
}
function collectionStars211(host,volumes){
 const avg=average624(volumes)
 if(!avg)return
 stars(host,avg.value)
 const row=host.querySelector('.ph-stars')
 row.removeAttribute('aria-label')
 row.setAttribute('aria-hidden','true')
 return avg
}
function averageView624(host,volumes){
 const avg=average624(volumes)
 if(!avg)return
 const tag=host.createEl('span',{text:'★ '+avg.score,cls:'avg624'})
 tag.style.cssText='color:#e1b767;font-size:12px;line-height:16px;white-space:nowrap;font-variant-numeric:tabular-nums'
 tag.setAttribute('aria-label',avg.label)
 return tag
}
function stars(host,initial,edit=false,heart=false,quiet230=false){
 const path=heart?'M12 22C10 21 1 15 1 8.5C1 2 8 0 12 5C16 0 23 2 23 8.5C23 15 14 21 12 22Z':'M12 1.3 15.35 8.15 23 9.22 17.45 14.57 18.8 22.1 12 18.52 5.2 22.1 6.55 14.57 1 9.22 8.65 8.15Z'
 const colors=heart?['#ff535f','#59383e']:['#f7c226','#594e34']
 const shape='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+path+'"/></svg>')+'") center / 92% auto no-repeat'

 let rating=rating170(initial)||0;
 const row=host.createDiv({cls:'ph-stars'}),items=[];
 function paint(){
 items.forEach((item,i)=>{item.style.setProperty('--fill',Math.min(100,Math.max(0,100*(rating-i)))+'%')});
 if(!quiet230&&!edit)row.setAttribute('aria-label',rating?rating+' de 5':'Sem Avaliação');
 if(edit){
  clear.textContent=rating?String(rating)+'  ×':'Sem Nota'
  quiet657(clear,rating?'Limpar Avaliação de '+rating+' Estrelas':'Sem Nota')
  clear.disabled=!rating
 }
 }
 for(let i=0;i<5;i++){
 const item=row.createEl(edit?'button':'span');items.push(item)
 item.style.setProperty('display','inline-block','important')
 if(!edit)item.style.cssText+=';width:1.08em!important;height:1.08em!important'
 item.style.setProperty('-webkit-mask',shape,'important')
 item.style.setProperty('mask',shape,'important')
 item.style.setProperty('background','linear-gradient(90deg,'+colors[0]+' var(--fill),'+colors[1]+' var(--fill))','important')
 if(edit){
 item.type='button';quiet657(item,'Avaliar com '+(i+1)+' estrelas. Setas ajustam meia estrela.');
 item.onclick=e=>{const r=item.getBoundingClientRect();rating=i+(e.detail&&e.clientX<r.left+r.width/2 ? 0.5 : 1);paint()};
 item.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rating=Math.min(5,Math.max(0,rating+(e.key==='ArrowRight' ? 0.5 : -0.5)));paint()}};
 }
 }
 const clear=edit&&button(row,'Limpar',()=>{rating=0;paint()})
 if(edit)row.addClass('score520')
 paint();const read=()=>rating||null;read.set=x=>{rating=x||0;paint()};return read;
}
const states=['Em andamento','Concluído','Pendente','Pausado','Abandonado'];
const date=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const clean=t=>t.normalize('NFC').replace(/[\\/:*?"<>|#^[\]\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().replace(/^[. ]+|[. ]+$/g,'').slice(0,95);
const moving671=new WeakMap()
async function syncPage671(app,f,title){
 const v=app.vault,old=f.path,folder=old.slice(0,old.lastIndexOf('/')+1),name=clean(title)
 if(!name)return
 const stem=folder+name,eq=(a,b)=>a.normalize('NFC').toLowerCase()===b.normalize('NFC').toLowerCase()
 const occupied=p=>v.getAbstractFileByPath(p)||v.getAbstractFileByPathInsensitive?.(p)||v.getMarkdownFiles().find(x=>eq(x.path,p))
 let dest=stem+'.md',n=2
 while(true){
  const other=occupied(dest)
  if(!other||other===f)break
  dest=stem+' ('+(n++)+').md'
 }
 if(dest===old)return
 const rename=path=>app.fileManager.renameFile(f,path)
 try{
  try{await rename(dest)}catch(err){if(!eq(old,dest)||f.path!==old)throw err}
  if(f.path===old&&eq(old,dest)){
   const tmp=folder+'ph-rename-'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.md'
   if(occupied(tmp))throw Error()
   moving671.set(f,{old,tmp})
   try{
    await rename(tmp)
    if(occupied(dest))throw Error()
    await rename(dest)
   }catch(err){
    if(f.path===tmp)await rename(old)
    throw err
   }finally{moving671.delete(f)}
  }
  if(f.path!==dest)throw Error()
  if(n>2)new Notice('Nome já usado. Página salva como '+f.basename+'.')
 }catch(err){
  console.error('Phantasmagoria · Renomear página',err)
  new Notice('Ficha salva. Não foi possível renomear a página. Confira '+f.path+'.',9000)
 }
}

function note(data,body){
 return '---\n'+Object.entries(data).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n'+body+'\n';
}

const clock=()=>new Date().toTimeString().slice(0,5);
const unit=f=>f==='LEGO'?'Peças':f==='Figures'?'':f==='Música'?'':f==='Audiolivro'?'Capítulos':({Literatura:'Páginas',Quadrinhos:'Páginas',Séries:'Episódios',Podcasts:'Episódios',Música:'Faixas',Jogos:'%',Cinema:'',Vídeos:''})[categoryOf(f)]??'Partes';
const shelves=['Biblioteca','Cinemateca','Ludoteca','Fonoteca'];
const shelf=f=>f==='Audiolivro'?'Fonoteca':({'Cinema':'Cinemateca','Séries':'Cinemateca','Vídeos':'Cinemateca','Música':'Fonoteca','Podcasts':'Fonoteca','Jogos':'Ludoteca'})[categoryOf(f)]||'Biblioteca';
const collect=f=>product570(f)||['Livro','Conto','Poesia','Mangá','Quadrinho','Graphic novel','Jogo','Jogo de tabuleiro'].includes(f)
const wish25=m=>collect(m.format)&&!!m.wishlist
const shelf25=name=>mediaScope346(name)==='Todas'||mediaSections346(name).some(s=>['Livros','Mangás','Quadrinhos','Jogos','Outros'].includes(s))
const group25=(m,vs)=>vs.length?vs.some(x=>collect(x.m.format)):collect(m.format||'Livro')
function release25(m,today=date()){
 const d=launch(m.release)
 if(!d||!validLaunch(d))return -1
 if(d===today)return 0
 return d>today.slice(0,d.length)?1:-1
}
// Datas completas têm uma janela móvel de 30 dias, sem gravar consumo ou propriedade.
function launchCard2120(m,today=date(),group){
 const d=launch(m.release),window=releaseWindow261(m,today)
 if(window===null||m.phExample161)return null
 const days=d.length===10?(Date.parse(d)-Date.parse(today))/86400000:null
 const pending=normalize(m.status||m.estado)===states[2]&&(!collect(m.format)||!m.owned)
 if(days!==null){
  if(days>0)return {date:d,days,phase:'future'}
  if(days>=-30&&pending)return {date:d,days,phase:days===0?'today':'recent'}
  return null
 }
 // Não inferir um dia para uma previsão mensal/anual: mantenha o intervalo informado.
 if(window==='future'||window==='period'&&future261(group,m,today))return {date:d,days:null,phase:'future'}
 if(window==='period'&&d.length===7&&m.releaseStatus==='released'&&pending)return {date:d,days:null,phase:'period'}
 return null
}
function launchLabel2120(info){
 const d=info.date.split('-').reverse().join('/'),days=info.days
 if(info.phase==='period')return 'Lançado em '+d
 if(days===null)return d
 if(days===0)return 'Lançado hoje'
 if(days===-1)return 'Lançado ontem'
 if(days<0)return days>=-7?'Lançado na última semana':'Lançado no último mês'
 return d+(days===1?' · Amanhã':' · em '+days+' dias')
}
function launchAction2120(m,info,today=date(),group){
 if(wish25(m)&&!m.owned)return 'buy'
 if(info.phase==='future'||!playable200(m,today,group)||collect(m.format)&&!m.owned)return 'wait'
 return 'record'
}
function launches25(works,today=date(),groups=[]){
 const collections=new Map(groups.map(x=>[x.f.path,x.m]))
 const phase={today:0,recent:1,period:2,future:3}
 return works.map(x=>({x,info:launchCard2120(x.m,today,collections.get(x.m.collection))})).filter(r=>r.info).sort((a,b)=>{
  const order=phase[a.info.phase]-phase[b.info.phase]
  const dates=a.info.phase==='recent'?b.info.date.localeCompare(a.info.date):a.info.date.padEnd(10,'9').localeCompare(b.info.date.padEnd(10,'9'))
  return order||dates||collator214.compare(a.x.m.title,b.x.m.title)
 }).map(r=>r.x)
}
function queueIdentity320(x){return x.launch320?x.f.path+'#ph-launch:'+x.launch320.key:x.f.path}
function internalLaunches320(works,today=date(),groups=[]){
 const phase={today:0,recent:1,period:2,future:3},collections=new Map(groups.map(x=>[x.f.path,x.m])),rows=[]
 const upcoming=info=>info&&['today','future'].includes(info.phase)
 const orderDate=(a,b)=>a.date.padEnd(10,'9').localeCompare(b.date.padEnd(10,'9'))
 for(const x of works){
  const m=x.m
  if(m.phExample161)continue
  const base=launchCard2120(m,today,collections.get(m.collection))
  const original=base?{...x,launch320:undefined,launchInfo320:base}:null
  if(!series(m.format)){if(original)rows.push(original);continue}
  const seasons=seasonStats174(m,today).rows,selected=[]
  for(const r of seasons){
   const sn=r.id,d=seasonDate320(m,sn),status=m.seasonReleaseStatus320?.[sn]
   const candidate=(when,flag,ep)=>{
    if(!when||seenEpisode320(r,ep||1))return null
    const info=launchCard2120({...m,release:when,releaseStatus:flag||'announced',status:states[2]},today)
    if(!info)return null
    return {...x,launchInfo320:info,launch320:{sn,ep,key:'T'+sn+(ep?'E'+ep:''),label:ep?'T'+sn+' · Ep. '+ep:(m.seasonTitles20?.[sn]||'Temporada '+sn)}}
   }
   const premiere=candidate(d,m.seasonReleases320?.[sn]?status:m.episodeReleaseStatus320?.[sn]?.[1]||status,null)
   const episodes=Object.entries(m.episodeReleases?.[sn]||{}).map(([number,day])=>candidate(internalDate320(day),m.episodeReleaseStatus320?.[sn]?.[number],+number))
    .filter(e=>e&&e.launch320.ep>0&&upcoming(e.launchInfo320)&&!(e.launch320.ep===1&&e.launchInfo320.date===d))
    .sort((a,b)=>orderDate(a.launchInfo320,b.launchInfo320)||a.launch320.ep-b.launch320.ep)
   // A season that hasn't premiered gets its premiere, not later episodes.
   // For an ongoing season, the next dated episode is enough; old unseen episodes belong in Continuar.
   const next=episodes[0]
   const advanced=r.available>1||r.n>1
   const chosen=upcoming(premiere?.launchInfo320)?premiere:next||(!advanced?premiere:null)
   if(chosen)selected.push(chosen)
  }
  const first=seasons.find(r=>r.id===1),firstEvent=selected.find(e=>e.launch320.sn===1)
  const firstAdvanced=(first?.n||0)>1||Object.entries(m.episodeReleases?.[1]||{}).some(([ep,d])=>+ep>1&&internalDate320(d)&&releasedInternal320(d,m.episodeReleaseStatus320?.[1]?.[ep],today))
  // Preserve stand-alone premieres. A fresh work with a published schedule doesn't repeat an old opening.
  let showBase=!!original
  if(base&&['recent','period'].includes(base.phase)&&(firstAdvanced||upcoming(firstEvent?.launchInfo320)))showBase=false
  if(showBase)rows.push(original)
  for(const event of selected){
   const sub=event.launch320,info=event.launchInfo320
   if(showBase&&sub.sn===1&&(info.date===base.date&&(!sub.ep||sub.ep===1)||upcoming(base)&&orderDate(base,info)<=0))continue
   const r=seasons.find(a=>a.id===sub.sn)
   // Conflicting cross-cour metadata sometimes lists the new season premiere as the last episode of the previous season.
   // Prefer the new premiere when both have exactly the same date and no more episodes are known in the old season.
   if(sub.ep&&sub.ep===Math.max(r?.t||0,r?.known||0)&&selected.some(e=>!e.launch320.ep&&e.launch320.sn===sub.sn+1&&e.launchInfo320.date===info.date))continue
   rows.push(event)
  }
 }
 return rows.sort((a,b)=>{
  const x=a.launchInfo320,y=b.launchInfo320
  return phase[x.phase]-phase[y.phase]||(x.phase==='recent'?y.date.localeCompare(x.date):orderDate(x,y))||collator214.compare(a.m.title,b.m.title)||(a.launch320?.sn||0)-(b.launch320?.sn||0)||(a.launch320?.ep||0)-(b.launch320?.ep||0)
 })
}
// Resolve the same credits for the author grid, detail and manual date checks.
function gameCredits543(works,index){
 const paths=new Set()
 for(const {m} of works){
  if(m.phExample161||!['work','collection'].includes(m.type)||!game(m.format))continue
  for(const name of authorsOf(m.creator)){
   const author=index.find(name)
   if(author?.m.organization)paths.add(author.f.path)
  }
 }
 return paths
}
function lifeRows543(records,works){
 const authors=records.filter(x=>key540(x.m))
 const studios=gameCredits543(works,authors177(authors))
 return authors.filter(x=>!x.m.organization||studios.has(x.f.path))
}
function studioEntity543(e){
 if(!e||human22(e))return false
 const has=(p,...ids)=>(e.claims?.[p]||[]).some(c=>c.rank!=='deprecated'&&ids.includes(c.mainsnak?.datavalue?.value?.id))
 return has('P31','Q210167','Q112042224','Q1137109')||
  has('P31','Q783794','Q4830453','Q6881511','Q43229','Q891723','Q658255')&&has('P452','Q941594')
}
function deceased35(m,studio=false){
 if(m?.organization&&!studio)return false
 const when=launch(m?.died)
 return !!when&&validLaunch(when)&&when<=date()
}
function statusShade212(status,muted){
 if(muted||status===states[4])return 1
 if(status===states[2])return .2
 if(status===states[3])return .5
 return 0
}
function shade206(m,today=date(),collection){
 return statusShade212(normalize(m.status),future261(collection,m,today)||wish25(m))
}
// A situação pertence ao conjunto. Cada volume pesa uma unidade, inclusive para séries.
const current209='Em dia'
const publicationNames222={ongoing:'Em publicação',ended:'Encerrada'}
function knownThrough272(m){
 return m?.publication222==='ongoing'&&m.through222!=null&&String(m.through222).trim()!==''&&Number.isSafeInteger(+m.through222)&&+m.through222>=0&&+m.through222<=10000
}
function latest222(m){return knownThrough272(m)?+m.through222:0}
function releaseWindow261(v,today){
 const d=launch(v.release)
 if(!d||!validLaunch(d))return null
 // Uma precisão mensal ou anual não equivale ao primeiro dia do intervalo.
 if(d.length<10&&d===today.slice(0,d.length))return 'period'
 return d>today?'future':'out'
}
// Datas completas vencem no próprio dia. Datas parciais só vencem após o intervalo.
function effectiveReleaseStatus971(m,today=date()){
 return m.releaseStatus==='announced'&&releaseWindow261(m,today)==='out'?'released':m.releaseStatus
}
function announced261(m){
 return m.publication222==='ongoing'&&Number.isSafeInteger(+m.announced261)&&+m.announced261>0&&+m.announced261<=10000?+m.announced261:0
}
function future261(m,v,today){
 const state=releaseWindow261(v,today)
 if(state==='future')return true
 if(state==='out')return false
 if(v.releaseStatus==='announced')return true
 if(v.releaseStatus==='released')return false
 if(m?.orderIndependent2100)return !!v.editionPending200||!!m.releaseHints2100?.includes(releaseKey2100(v))
 if(knownThrough272(m)&&v.volume>latest222(m)&&(state==='period'||v.volume<=announced261(m)))return true
 return !!v.editionPending200&&(state==null||state==='period')&&!(knownThrough272(m)&&+v.volume>0&&+v.volume<=latest222(m))
}
function publication261(m,vs,today=date()){
 const open=m.publication222==='ongoing'
 const closed=m.publication222==='ended'
 const base=open?latest222(m):closed?+m.total||0:0
 const known=base>0||knownThrough272(m)
 const forecast=open?+m.expected261||null:+m.total||null
 const announced=Math.max(base,announced261(m),collectionLimit222(vs))
 const expected=forecast&&forecast>=announced?forecast:null
 if(m.orderIndependent2100||vs.some(r=>r.m.releaseStatus)){
  const future=vs.filter(r=>future261(m,r.m,today)).length
  const confirmed=vs.filter(r=>!future261(m,r.m,today)&&(r.m.releaseStatus==='released'||releaseWindow261(r.m,today)==='out'||m.releaseKnown2100?.includes(releaseKey2100(r.m))||!m.orderIndependent2100&&knownThrough272(m)&&+r.m.volume<=base)).length
  const published=known||confirmed||future?Math.min(Math.max(base,confirmed),Math.max(0,announced-future)):null
  return {published,announced:announced||null,expected,registered:vs.length}
 }
 // Uma pré-venda cadastrada nunca aumenta a quantidade de lançados.
 // Uma data forte substitui projeções antigas mesmo que a edição tenha sido adiada.
 const deferred=new Set(),released=new Set()
 let uncertain=false
 for(const [index,{m:v}] of vs.entries()){
  const n=Number.isSafeInteger(+v.volume)&&+v.volume>0?+v.volume:index+1
  if(future261(m,v,today)){if(n<=base)deferred.add(n)}
  else if(n>base){
   if(releaseWindow261(v,today)==='out')released.add(n)
   else uncertain=true
  }
 }
 const published=known||released.size||vs.length&&!uncertain?base-deferred.size+released.size:null
 return {published,announced:announced||null,expected,registered:vs.length}
}
function publicationPairs261(info){
 return [['Publicados',info.published],['Anunciados',info.announced],['Total Previsto',info.expected],['Cadastrados',info.registered],...(info.hasShelf?[['Adquiridos',info.owned]]:[]),['Concluídos',info.barDone]].map(([k,v])=>[k,String(v??'—')])
}
function publicationPanel261(app,group,vs){
 const d=new Modal(app)
 utility618(d)
 d.titleEl.setText('Publicação e Consumo')
 d.modalEl.style.maxWidth='min(92vw,440px)'
 const out=d.contentEl.createDiv({cls:'publicationSummary265'})
 out.style.cssText='border-block:1px solid var(--background-modifier-border);margin:4px 0 0'
 const info=collection209(group,vs),pairs=publicationPairs261(info)
 const closed=group.publication222==='ended',final=Number.isSafeInteger(+group.total)&&+group.total>0?String(+group.total):'—'
 const compact=[['Total Final',final],...pairs.slice(3)]
 const rows=closed?(info.hasShelf?[compact.slice(0,2),compact.slice(2)]:[compact]):[pairs.slice(0,3),pairs.slice(3)]
 const tones={'Adquiridos':'#b58af9','Concluídos':'#a4c47a'}
 for(const [i,items] of rows.entries()){
  const row=out.createDiv({cls:'publicationRow265'})
  row.style.cssText='display:grid;grid-template-columns:repeat('+items.length+',minmax(0,1fr));text-align:center;padding:9px 0'+(i?';border-top:1px solid var(--background-modifier-border)':'')
  for(const [j,[name,value]] of items.entries()){
   const cell=row.createDiv({cls:'publicationCell265'})
   cell.style.cssText='min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:4px;padding:2px 5px'+(j?';border-left:1px solid var(--background-modifier-border)':'')
   cell.createEl('small',{text:name}).style.cssText='font-size:12px;line-height:1.3'
   cell.createDiv({text:value}).style.cssText='font-size:16px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1.4;color:'+(value==='—'?'var(--text-muted)':tones[name]||'var(--text-normal)')
  }
 }
 d.open()
}
function savePublication222(m,state,n,announced,expected){
 delete m.total;delete m.through222;delete m.publication222
 if(Object.hasOwn(publicationNames222,state))m.publication222=state
 delete m.announced261;delete m.expected261
 if(state==='ongoing'){
  if(n!=null&&n!=='')m.through222=+n
  if(announced)m.announced261=+announced
  if(expected)m.expected261=+expected
 }else if(n)m.total=n
}
function publicationCount222(m,members){
 return m.publication222==='ongoing'?publication261(m,members).published??0:+m.total||0
}
function collectionLimit222(members){
 return members.reduce((n,w)=>Number.isSafeInteger(+w.m.volume)?Math.max(n,+w.m.volume):n,members.length)
}
const collectionStates209=()=>[states[2],states[0],states[3],current209,states[1],states[4]]
const dropped209=m=>normalize(m?.status||m?.estado)===states[4]
// A campanha conta no histórico e na coleção. A meta de platina governa a retomada.
function gamePercent920(m){
 const raw=m.position??(!m.platinum&&normalize(m.status)===states[1]?m.completionPercent:null)
 if(raw==null||typeof raw!=='number'&&(typeof raw!=='string'||!raw.trim()))return null
 const n=Number(raw)
 return Number.isFinite(n)&&n>=0&&n<=100?n:null
}
function platinumPending920(m){
 return !!m.platinum&&game(m.format)&&normalize(m.status||m.estado)===states[1]&&gamePercent920(m)!==100
}
function resolved273(m,today=date()){
 return !platinumPending920(m)&&[states[1],states[4]].includes(effectiveSeriesStatus320(m,today))
}
function collection209(m,vs,today=date()){
 const open=m.publication222==='ongoing'
 const declared=!open&&Number.isSafeInteger(+m.total)&&+m.total>0?+m.total:0
 const closed=!open
 const slots=new Map()
 let max=0,releasedBoundary=latest222(m),numbered=0,duplicate=false,active=false,paused=false,started=false
 for(const {m:v} of vs){
  const status=effectiveSeriesStatus320(v,today),finished=[states[1],states[4]].includes(status),dropped=status===states[4]
  const number=+v.volume
  const valid=Number.isSafeInteger(number)&&number>0&&number<=10000
  const key=valid?number:Symbol()
  if(valid){max=Math.max(number,max);numbered++}
  const prior=slots.get(key)
  if(prior)duplicate=true
  const upcoming=future261(m,v,today)
  if(valid&&(!upcoming||finished))releasedBoundary=Math.max(releasedBoundary,number)
  const fraction=finished?1:status===states[2]?0:
   series(v.format)&&status!==states[0]?ratio126({...v,status:states[0]}):ratio126({...v,status})
  const part=Math.max(0,Math.min(1,fraction||0))
  active||=status===states[0]
  paused||=status===states[3]
  started||=finished||part>0
  slots.set(key,{owned:prior?.owned||collect(v.format)&&!!v.owned,done:prior?.done||finished,
   dropped:dropped&&(!prior||prior.dropped),progress:Math.max(prior?.progress||0,part),
   upcoming:upcoming&&(!prior||prior.upcoming),muted:(wish25(v)||upcoming)&&(!prior||prior.muted)})
 }
 const pub=publication261(m,vs,today),size=slots.size,total=Math.max(size,max,declared,latest222(m),announced261(m))
 let owned=0,done=0,units=0,future=0,abandoned=0,muted=0
 for(const v of slots.values()){
  if(v.owned)owned++
  if(v.done)done++
  else if(v.upcoming)future++
  if(v.dropped)abandoned++
  if(v.muted)muted++
  units+=v.progress
 }
 // Anunciados ainda não cadastrados só podem ser ignorados se a fronteira publicada é conhecida,
 // e se todas as posições até ela e até o último cadastro estão presentes sem duplicações.
 const completeSet=!duplicate&&size===total&&(!numbered||numbered===size)&&(!declared||declared===total)
 const trailingAnnouncements=!duplicate&&open&&knownThrough272(m)&&size<total&&total===pub.announced&&size===numbered&&[...slots.keys()].filter(n=>typeof n==='number'&&n<=releasedBoundary).length===releasedBoundary
 const covered=completeSet||trailingAnnouncements
 let status=states[2]
 if(dropped209(m)||vs.length&&vs.every(({m:v})=>dropped209(v)))status=states[4]
 else if(active)status=states[0]
 else if(paused)status=states[3]
 else if(done&&completeSet&&done===total&&closed)status=states[1]
 else if(done&&covered&&done+future===size&&open)status=current209
 else if(started)status=states[0]
 const shade=statusShade212(status,future261(null,m,today)||(size?muted===size:wish25(m)))
 const barTotal=Math.max(0,total-abandoned),barDone=Math.max(0,done-abandoned),barUnits=Math.max(0,units-abandoned)
 const ratio=barTotal?barUnits/barTotal:total?units/total:0
 return {...pub,status,shade,total,done,owned,units,barTotal,barDone,barUnits,ratio,hasShelf:group25(m,vs)}
}
function matchStatus209(m,status,index){
 if(product570(m.format)&&status)return false
 if(!status)return true
 const entry=index?.get(m.collection)
 if(status===current209)return entry?.info209.status===current209
 return status===m.status&&!(status===states[0]&&wish25(m))
}
function collectionNames210(m,vs,index,display){
 const names=new Map()
 for(const name of credits214(m,vs)){
  const key=index.key(name)
  if(!names.has(key))names.set(key,display(name))
 }
 return [...names.values()].join(' · ')
}
function collectionPercent210(ratio){
 const pct=Math.round(ratio*100)
 if(pct===0&&ratio>0)return '<1%'
 if(pct===100&&ratio<1)return '>99%'
 return pct+'%'
}
function collectionShade206(m,vs,today=date()){return collection209(m,vs,today).shade}
function applyShade206(card,level){
 // Páginas próprias preservam sempre a cor da capa ou retrato.
 if(card.classList.contains('detailArt9510'))level=0
 const parts351=card.classList.contains('poster158')||card.classList.contains('p9-group')||card.classList.contains('p14-comment')||card.parentElement?.classList.contains('resume650')||card.parentElement?.classList.contains('updates650')||card.classList.contains('ph-tile')&&!!card.querySelector('.partner-mark240')
 card.classList.toggle('shadeParts351',!!parts351)
 card.classList.toggle('wish160',level===1)
 const partial=level>0&&level<1
 card.classList.toggle('half206',partial)
 if(partial)card.style.setProperty('--ph-gray212',String(level))
 else card.style.removeProperty('--ph-gray212')
 if(level){
  card.style.removeProperty('filter')
  if(card.classList.contains('ph-art'))card.tabIndex=0
 }
 return card
}
const show25=(m,filter)=>filter==='Tenho'?collect(m.format)&&!!m.owned&&!m.wishlist:filter==='Wishlist'?wish25(m):true


const stateOrder125=[states[2],states[0],states[3],states[1],states[4]];
const stateNames125=new Map(states.map(x=>[x.toLowerCase(),x]));
for(const [index,names] of [[2,['Quero começar','Ainda não comecei','Para assistir','Não assistido','Para ouvir']],[0,['Estou jogando']],[1,['Zerado','Assistido','Ouvida']],[3,['Em pausa']]]){
 for(const name of names)stateNames125.set(name.toLowerCase(),states[index])
}
const knownState125=s=>stateNames125.get(String(s||'').trim().toLowerCase());
const normalize=s=>knownState125(s)||states[2];
// O Sync suporta IDs de evento com prefixo, mas só aceita situações canônicas.
// O tipo fica estável mesmo se o objetivo mudar ou os registros vierem fora de ordem.
const platinumId921=()=>'platina-'+recordId121()
const platinumEvent921=e=>e?.status===states[1]&&e.data?.u==='%'&&String(e.data.id||'').startsWith('platina-')
const platinumLog921=(m,record)=>record?platinumEvent921(record):!!m.platinum&&game(m.format)&&normalize(m.status)===states[1]
const statusTone921=m=>tone(platinumPending920(m)?states[0]:m.status)
const eventTone921=e=>tone(platinumEvent921(e)&&e.data.n!==100?states[0]:normalize(e.status))
function eventLabel921(m,e){
 return platinumEvent921(e)?'Platina':statusText({...m,platinum:false,status:e.status})
}
function campaign921(entries){
 for(let i=entries.length-1;i>=0;i--){
 const e=entries[i]
 if(e.status===states[1]&&!e.repeat&&!platinumEvent921(e))return e
 }
}
function gameLog921(m,record,state,repeat,n,day,time,entries){
 const afterCampaign=platinumLog921(m,record)||!record&&m.platinum&&!!campaign921(entries)
 const post=!repeat&&state===states[1]&&afterCampaign
 if(post){
 const campaign=campaign921(entries)
 const finished=m.finished||campaign?.date
 if(finished&&(day<finished||day===finished&&campaign?.date===day&&time<campaign.data.time))throw Error('A platina precisa ser registrada a partir da conclusão da campanha.')
 if(n==null||n<0||n>100)throw Error('Informe a porcentagem da platina de 0 a 100.')
 }
 const paired=!post&&!record&&!repeat&&state===states[1]&&m.status!==states[1]&&m.platinum&&n===100
 const trophy=paired?block(day,states[1],'',{id:platinumId921(),time,n:100,total:100,u:'%'}):''
 return {id:record?.data.id||(post?platinumId921():recordId121()),n:paired?null:n,trophy}
}
const statusText=m=>product570(m.format)?(m.owned?'Tenho':wish25(m)?'Wishlist':''):platinumPending920(m)?'Platina':present(effectiveSeriesStatus320(m));
const choices=()=>stateOrder125;

function numeric(r,label,value,min=0){
 const x=formField(r,label,value??'',null,'number');x.min=min;x.step=1;x.inputMode='numeric';return x
}
function recordId121(){
 if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()
 const a=globalThis.crypto.getRandomValues(new Uint8Array(16))
 a[6]=64|(a[6]&15);a[8]=128|(a[8]&63)
 return [...a].map((v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('')
}
// 8.3.5 · One invariant for every new history record; seconds from older versions are preserved.
const validHistoryTime835=t=>typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(t)
const emptyHistoryTime835=t=>t==null||t===''
function historyTime835(t,rating=false){
 if(emptyHistoryTime835(t))return rating?'18:01':'18:00'
 if(!validHistoryTime835(t))throw Error('Horário inválido no histórico. Use HH:MM.')
 return t
}
function afterHistoryTime835(t){
 const [h,m]=historyTime835(t).split(':').map(Number),n=Math.min(h*60+m+1,1439)
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function relatedConsumption835(rows,r){
 const list=rows.filter(e=>e.kind!=='rating'&&e.status!==states[2]&&e.day===r.day&&(e.season||null)===(r.season||null))
 const matches=r.episode530?list.filter(e=>e.markedOn===true&&e.markedEpisode===r.episode530||e.n===r.episode530&&!e.markedEpisode):
 list.filter(e=>e.status===states[1]||e.status===states[4]||e.status==='Abandonado'||r.season&&e.total>0&&e.n===e.total)
 return matches.length===1?matches[0]:matches.length>1?matches.sort((a,b)=>String(b.time||'').localeCompare(String(a.time||'')))[0]:null
}
function normalizeEventTimes835(events,prior={}){
 let out=events
 for(const [id,e] of Object.entries(events)){
  const old=prior[id]
  if(emptyHistoryTime835(e.time)&&validHistoryTime835(old?.time)&&old.day===e.day&&old.status===e.status&&old.kind===e.kind&&(old.season||null)===(e.season||null)&&(old.episode530||null)===(e.episode530||null)){
   if(out===events)out={...events}
   out[id]={...e,time:old.time}
  }
 }
 for(const [id,e] of Object.entries(out))if(e.kind!=='rating'&&emptyHistoryTime835(e.time)){
  if(out===events)out={...events}
  out[id]={...e,time:historyTime835(e.time)}
 }
 for(const [id,e] of Object.entries(out))if(e.kind==='rating'&&emptyHistoryTime835(e.time)){
  if(out===events)out={...events}
  const c=relatedConsumption835(Object.values(out),e)
  out[id]={...e,time:c?afterHistoryTime835(c.time):historyTime835(e.time,true)}
 }
 return out
}
function historyTimePlan835(raw){
 const {m,body}=splitDoc(raw)
 if(!['work','obra'].includes(m.type)||m.phExample161)return {after:raw,details:[],warnings:[]}
 const all=history(body,true),map=Object.fromEntries(all.map((e,i)=>[i,{...e.data,day:e.date,status:e.status}]))
 const normalized=normalizeEventTimes835(map),details=[]
 if(normalized===map)return {after:raw,details,warnings:[]}
 let next=body
 for(let i=all.length-1;i>=0;i--){
  const e=all[i],n=normalized[i]
  if(!emptyHistoryTime835(e.data.time))continue
  const tail=body.slice(e.start,e.end),meta=tail.match(/^(\s*)<!-- ph6 [^\r\n]+ -->/),data={...e.data,time:n.time}
  if(!meta&&!data.id)data.id=recordId121()
  if(!meta)data.v=1
  const tag='<!-- ph6 '+JSON.stringify(data)+' -->'
  const replaced=meta?meta[1]+tag+tail.slice(meta[0].length):'\n'+tag+tail
  next=next.slice(0,e.start)+replaced+next.slice(e.end)
  details.push(e.date+' · '+e.status+' · '+n.time)
 }
 const at=raw.length-body.length
 if(at<0||raw.slice(at)!==body)throw Error('Não foi possível localizar o histórico.')
 return {after:raw.slice(0,at)+next,details:details.reverse(),warnings:[],time835:true}
}
function block(day,state,body,data={time:day===date()?clock():state==='Avaliação'?'18:01':'18:00'}){
 const {estimated,...record}=data;
 record.time=historyTime835(record.time,record.kind==='rating'||state==='Avaliação');return '### '+day+' · '+state+'\n<!-- ph6 '+JSON.stringify({id:recordId121(),...record,v:1})+' -->\n\n'+body.trim().replace(/^### (?=\d{4}-\d\d-\d\d · )/gm,'### \\')+'\n'
}
const order=(a,b)=>b.date.localeCompare(a.date)||String(b.data.time||'').localeCompare(String(a.data.time||''))||(a.status===states[1]&&b.status===states[1]?Number(platinumEvent921(b))-Number(platinumEvent921(a)):0)||b.index-a.index;

function progressMarker(host,n,total,record,color){
 if(!dropped209(record))return arc(host,n,total,color)
 const cross=host.createEl('span',{cls:'ph-icon'})
 cross.style.color=tone(states[4])
 cross.setAttribute('aria-hidden','true')
 setIcon(cross,'x')
 if(host.classList.contains('p7-value'))host.prepend(cross)
}
function arc(host,n,t,color='#71bba8'){
 if(!t)return;
 const a=host.createEl('span',{cls:'p7-arc'});
 a.style.setProperty('--angle',Math.max(0,Math.min(1,n/t))*360+'deg');a.style.setProperty('--tone',color);
 a.setAttribute('aria-hidden','true')
}
const game=f=>categoryOf(f)==='Jogos',series=f=>categoryOf(f)==='Séries';
const tone=s=>({'Em dia':'#86bce5','Concluído':'#90bf76','Em andamento':'#72bfad','Pausado':'#e6b766','Abandonado':'#ed8195',[states[2]]:'#9aabdf'})[s]||'#aba7a0';
const mark=(n,t,u,season)=>[season?'T'+season:'',n==null?'':u==='%'?n+'%':({Páginas:'p. ',Episódios:'Ep. ',Capítulos:'Cap. ',Faixas:'Faixa ',Partes:'Parte '})[u]+n+(t?' / '+t:'')].filter(Boolean).join(' · ');
const progressGroup665=m=>m.status==='Abandonado'?2:m.status==='Concluído'&&!platinumPending920(m)?1:0
function ratio126(m){
 if(series(m.format)&&effectiveSeriesStatus320(m)===states[0]){const a=seasonStats174(m);if(a.availableT)return a.n/a.availableT}
 if(m.status===states[1]){
 if(!game(m.format))return 1
 const n=gamePercent920(m)
 return n==null?(m.platinum?null:1):n/100
 }
 if(m.status===states[2])return 0
 const pr=progress(m)
 return pr?.t>0&&m.position!=null?Math.min(1,Math.max(0,pr.n/pr.t)):null
}
const ratioOrder126=(a,b,asc)=>a==null||b==null?Number(a==null)-Number(b==null):(asc?1:-1)*(a-b)
function seasonStats174(m,today=date()){
 const map={...m.seasons},pos={...m.seasonPositions},current=+m.season||1
 if(m.total)map[current]=+m.total
 if(m.position!=null)pos[current]=+m.position
 const sources=[map,pos,m.seasonTitles20,m.seasonReleases320,m.seasonReleaseStatus320,m.knownEpisodes320,m.episodeNames,m.episodeReleases,m.episodeReleaseStatus320,m.completedBefore20,m.seasonDurations440,m.episodeDurations440]
 const ids=[...new Set([current,...sources.flatMap(x=>Object.keys(x||{}).map(Number))])].filter(i=>Number.isSafeInteger(i)&&i>0&&i<=10000).sort((a,b)=>a-b)
 const rows=ids.map(id=>{
 const t=+map[id]||null,known=Math.max(seasonExtent320(m,id),+pos[id]||0,+m.completedBefore20?.[id]||0),n=(m.storedStatus320||m.status)===states[1]?(m.completedBefore20?.[id]??(t||+pos[id]||0)):+pos[id]||0
 const checked=m.checked22?.[id]
 const seen530=Array.isArray(checked)?new Set(checked):null
 let available=0
 for(let e=1;e<=Math.min(10000,known);e++)if((seen530?seen530.has(e):e<=n)||episodeAvailable320(m,id,e,today))available++
 return {id,t,n,known,available,checked,last:checked?.[checked.length-1]||n}
 })
 return {rows,n:rows.reduce((s,x)=>s+x.n,0),t:rows.every(x=>x.t)?rows.reduce((s,x)=>s+x.t,0):null,availableT:rows.reduce((s,x)=>s+x.available,0),u:'Episódios'}
}
function sync174(m,entries){
 migrateRatings230(m)
 const pos={},map={...m.seasons},sets={}
 for(const {data:e} of entries){
 if(e.u!=='Episódios')continue
 const i=+e.season||1
 if(e.total&&!(i in map)&&!m.episodeLayout345?.[i])map[i]=e.total
 if(e.n!=null&&!(i in pos)){
 pos[i]=e.n
 if(Array.isArray(e.checked22)&&e.checked22.length===e.n)sets[i]=e.checked22
 }
 for(const [k,v] of Object.entries(e.prior22||{}))if(!(k in pos))pos[k]=v
 }
 for(const [k,v] of Object.entries(m.completedBefore20||{}))if(!(k in pos))pos[k]=v
 m.seasons=map;m.seasonPositions=pos;if(Object.keys(sets).length)m.checked22=sets;else if(!m.completedBefore20)delete m.checked22
 if(m.status===states[1]&&internalSchedule320(m)&&!m.completedBefore20)m.completedBefore20=Object.fromEntries(seasonStats174({...m,status:states[0]},date()).rows.map(r=>[r.id,pos[r.id]||0]))
 let i=+m.season||1
 if(m.status===states[0])while(map[i]>0&&pos[i]===+map[i]&&Object.hasOwn(map,i+1))i++
 m.season=i;m.position=pos[i]??null;m.total=map[i]||null
}
function match174(rows,m){
 const y=String(m.release||'').match(/\b(?:19|20)\d\d\b/)?.[0]
 const names=[m.title,m.original].filter(Boolean).map(words1710)
 const hits=rows.filter(x=>[x.meta.title,...(x.names||[])].some(t=>t&&names.includes(words1710(t)))&&(!y||String(x.meta.release||'').startsWith(y)))
 return hits.length===1?hits[0].meta:null
}
function episodeValues174(m){
 // O mesmo campo pode aparecer mais de uma vez, até em páginas distintas.
 // Uma divergência invalida apenas essa chave, inclusive se vier uma terceira cópia.
 const conflicts=new WeakMap()
 function unique(target,key,value){
  if(conflicts.get(target)?.has(key))return
  const old=target[key]
  if(old===undefined){target[key]=value;return}
  if(old===value||typeof value==='object'&&old.minutes===value.minutes)return
  if(!conflicts.has(target))conflicts.set(target,new Set())
  conflicts.get(target).add(key)
  delete target[key]
 }
 function jikan(e,names,dates){
  if(!Number.isSafeInteger(e.mal_id)||e.mal_id<1)return
  if(e.title)unique(names,e.mal_id,String(e.title))
  const day=String(e.aired||'').slice(0,10)
  if(day.length===10&&validLaunch(day))unique(dates,e.mal_id,day)
 }
 function checkNames(sn,names,dates){
  for(const ep of conflicts.get(names)||[])if(m.episodeNames?.[sn]?.[ep])delete dates?.[ep]
 }
 return {unique,jikan,checkNames}
}
async function episodes174(m,strict550=false){
 const {unique,jikan,checkNames}=episodeValues174(m)
 const anime=m.format==='Anime'
 const studio=anime&&!m.studio174?(async()=>{
 for(const name of new Set([m.title,m.original].filter(Boolean))){
 const result=match174(await catalog('anime174',name),m)
 if(result)return result
 }
 })().catch(()=>null):null
 const tv=async()=>{
 let id=+m.tv174
 if(!id){
 for(const title of new Set([m.title,m.original].filter(Boolean))){
 const hit=match174((await catalog('tv',title)).filter(x=>!anime||x.meta.animation174),m)
 if(hit){id=hit.tv174;break}
 }
 }
 if(!Number.isSafeInteger(id)||id<1)return null
 const url='https://api.tvmaze.com/shows/'+id
 const load550=async path=>{try{return await fetchCoverURL(url+path,true)}catch(e){if(strict550)throw e;return []}}
 const [eps,ss]=await Promise.all([load550('/episodes'),load550('/seasons')])
 const seasons={},episodeNames={},episodeReleases={},seasonReleases320={},knownEpisodes320={},episodeDurations440={}
 for(const e of ss)if(Number.isSafeInteger(e.number)&&e.number>0){
  if(e.premiereDate&&validLaunch(e.premiereDate))unique(seasonReleases320,e.number,e.premiereDate)
  if(e.episodeOrder>0&&Number.isSafeInteger(e.episodeOrder))unique(seasons,e.number,e.episodeOrder)
 }
 const starts={}
 for(const e of eps)if(e.type!=='special'&&Number.isSafeInteger(e.number)&&e.number>0)starts[e.season]=Math.min(starts[e.season]||Infinity,e.number)
 let prior=0
 const offsets={}
 for(const key of Object.keys(starts)){
 offsets[key]=starts[key]===prior+1?prior:0
 prior+=seasons[key]||0
 }
 for(const e of eps){
 const i=e.season,j=Number.isSafeInteger(e.number)?e.number-(offsets[i]||0):null
 if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j)||i<1||j<1||j>10000||e.type==='special')continue
 knownEpisodes320[i]=Math.max(knownEpisodes320[i]||0,j)
 if(e.airdate?.length===10&&validLaunch(e.airdate))unique(episodeReleases[i]??={},j,e.airdate)
 if(e.name&&e.name!=='TBA')unique(episodeNames[i]??={},j,String(e.name))
 if(minutes440(e.runtime))unique(episodeDurations440[i]??={},j,runtime440(e.runtime,true))
 }
 // Um nome remoto ambíguo não pode contornar a conferência do título local em compare550.
 for(const [sn,row] of Object.entries(episodeNames))checkNames(sn,row,episodeReleases[sn])
 for(const table of [episodeNames,episodeReleases,episodeDurations440])
  for(const sn of Object.keys(table))if(!Object.keys(table[sn]).length)delete table[sn]
 for(const [sn,n] of Object.entries(knownEpisodes320))if(seasons[sn]&&seasons[sn]<n)delete seasons[sn]
 return Object.keys(seasons).length||Object.keys(seasonReleases320).length||Object.keys(knownEpisodes320).length?{seasons,episodeNames,episodeReleases,seasonReleases320,knownEpisodes320,episodeDurations440,tv174:id}:null
 }
 const [a,b]=await Promise.all([studio,strict550?tv():tv().catch(()=>null)])
 const data=b||{}
 const count=m.count174||a?.count174
 if(!b&&count&&!m.tv174){
 data.seasons={1:count}
 const mal=+(m.mal174||a?.mal174)
 if(Number.isSafeInteger(mal)&&mal>0){
 const names={},dates={}
 for(let page=1;page<=Math.min(10,Math.ceil(count/100));page++){
 if(page>1)await new Promise(r=>setTimeout(r,400))
 const response=await fetchCoverURL('https://api.jikan.moe/v4/anime/'+mal+'/episodes?page='+page,true).catch(()=>null)
 if(!Array.isArray(response?.data))break
 for(const e of response.data)if(e.mal_id<=count)jikan(e,names,dates)
 if(!response.pagination?.has_next_page)break
 }
 checkNames(1,names,dates)
 if(Object.keys(names).length)data.episodeNames={1:names}
 if(Object.keys(dates).length)data.episodeReleases={1:dates}
 }
 }
 if(anime)data.studio174=m.studio174||a?.studio174||''
 return data
}
function apply174(m,data,refresh=false){
 if(Object.keys(m.excludedSeasons344||{}).length){
  data={...data}
  for(const key of ['seasons','knownEpisodes320','seasonReleases320','episodeReleases','episodeNames','episodeDurations440'])
   if(data[key])data[key]=Object.fromEntries(Object.entries(data[key]).filter(([sn])=>!m.excludedSeasons344[sn]))
 }
 if(Object.keys(m.episodeLayout345||{}).length){
  data={...data}
  for(const key of ['seasons','knownEpisodes320'])if(data[key])data[key]=Object.fromEntries(Object.entries(data[key]).filter(([sn])=>!m.episodeLayout345[sn]))
  for(const key of ['episodeNames','episodeReleases','episodeDurations440'])if(data[key])data[key]=Object.fromEntries(Object.entries(data[key]).map(([sn,eps])=>[sn,m.episodeLayout345[sn]?Object.fromEntries(Object.entries(eps||{}).filter(([ep])=>+ep<m.episodeLayout345[sn])):eps]))
 }
 migrateRatings230(m);freezeCompleted320(m)
 const i=m.season||1
 const old={...m.seasons}
 if(m.total)old[i]=+m.total
 m.seasons={...old}
 for(const [key,t] of Object.entries(data.seasons||{})){
 if(!m.manualTotals20?.[key]&&t>=(m.seasonPositions?.[key]||(+key===+i?m.position:0)||0)&&(!old[key]||refresh&&old[key]===m.imported174?.[key]&&t>=old[key]))m.seasons[key]=t
 }
 if(data.knownEpisodes320){m.knownEpisodes320={...m.knownEpisodes320};for(const [sn,n] of Object.entries(data.knownEpisodes320))m.knownEpisodes320[sn]=Math.max(m.knownEpisodes320[sn]||0,n)}
 if(data.seasons)m.imported174={...m.imported174,...data.seasons}
 if(data.seasonReleases320){const releases={...m.seasonReleases320};for(const [sn,d] of Object.entries(data.seasonReleases320))if(d&&validLaunch(d)&&!releases[sn]&&!m.seasonReleaseLocks320?.[sn])releases[sn]=d;m.seasonReleases320=releases}
 if(data.episodeReleases){
 const releases={...m.episodeReleases}
 for(const [sn,eps] of Object.entries(data.episodeReleases)){
 if(!/^[1-9]\d*$/.test(sn))continue
 const season={...releases[sn]}
 for(const [ep,value] of Object.entries(eps||{}))if(/^[1-9]\d*$/.test(ep)&&(!m.seasons[sn]||+ep<=+m.seasons[sn])&&!season[ep]&&!m.episodeReleaseLocks320?.[sn]?.[ep]&&value&&validLaunch(value))season[ep]=value
 releases[sn]=season
 }
 m.episodeReleases=releases
 }
 if(data.episodeDurations440){for(const [sn,eps] of Object.entries(data.episodeDurations440))for(const [ep,value] of Object.entries(eps||{}))if(runtimeRecord440(value)&&(!m.seasons[sn]||+ep<=+m.seasons[sn])&&!m.episodeDurations440?.[sn]?.[ep])((m.episodeDurations440??={})[sn]??={})[ep]=value}
 if(data.tv174)m.tv174=data.tv174
 if(data.episodeNames){
 const names={...m.episodeNames}
 for(const [key,list] of Object.entries(data.episodeNames)){
 names[key]={...names[key]}
 for(const [j,name] of Object.entries(list))if(!m.manualNames20?.[key]?.[j]&&!String(names[key][j]??'').trim()&&String(name??'').trim()&&(!m.seasons[key]||+j<=m.seasons[key]))names[key][j]=name
 }
 m.episodeNames=names
 }
 if(m.status===states[1])for(const r of seasonStats174(m).rows)if(!(r.id in m.completedBefore20))m.completedBefore20[r.id]=0
 m.season=i;m.total=m.seasons[i]||null
 if(!m.publisher&&data.studio174)m.publisher=data.studio174
 if(!m.studio174&&data.studio174)m.studio174=data.studio174
}
function autoEp530(data){
 if(data?.u!=='Episódios')return null
 if(data.episode530)return {ep:+data.episode530,on:true}
 const a=/^(Assistido|Desmarcado) · T(\d+) Ep\. (\d+)$/.exec(data.heading||'')
 return a&&+a[2]===+data.season?{ep:+a[3],on:a[1]==='Assistido'}:null
}
function epMark530(data){
 const a=autoEp530(data)
 return a?episodeLabel530(data.season,a.ep)+(a.on?'':' · Desmarcado'):mark(data.n,data.total,data.u,data.season)
}
function safeMark530(rec,linked){
 return !rec.text&&!rec.repeat&&!rec.data.pin&&!linked.has(rec.data.id)&&(!rec.data.heading||!!autoEp530({...rec.data,episode530:null}))
}
function swapBody530(raw,body,next){
 if(!body||!raw.endsWith(body))throw Error('Não foi possível conferir o histórico.')
 return raw.slice(0,-body.length)+next
}
function uncheck530(core,f,raw,m,body,entries,rows,sn,ep,checks,state){
 const linked=new Set(core.rows().filter(x=>x.m.work===f.path&&x.m.eventId).map(x=>x.m.eventId))
 const rec=entries.find(e=>{
  const a=autoEp530(e.data)
  return +e.data.season===sn&&a?.ep===ep
 })
 if(rec&&autoEp530(rec.data).on&&safeMark530(rec,linked)){
  // Later automatic events contain cumulative checked sets. Keep them replayable.
  const patches=[{rec,text:''}]
  for(const later of entries.slice(0,entries.indexOf(rec))){
   const d=later.data
   if(!d.episode530||!Array.isArray(d.checked22)||!safeMark530(later,linked))continue
   const same=+d.season===sn
   if(same&&!d.checked22.includes(ep)||!same&&!d.prior22?.[sn])continue
   const fresh={...d}
   if(same){fresh.checked22=d.checked22.filter(n=>n!==ep);fresh.n=fresh.checked22.length}
   else{fresh.prior22={...d.prior22,[sn]:d.prior22[sn]-1}}
   const status=later.status===states[1]&&state!==states[1]?states[0]:later.status
   patches.push({rec:later,text:block(later.date,status,'',fresh)+'\n'})
  }
  let next=body
  for(const p of patches.sort((a,b)=>b.rec.index-a.rec.index))next=next.slice(0,p.rec.index)+p.text+next.slice(p.rec.end)
  raw=swapBody530(raw,body,next)
  entries=history(next).sort(order)
 }
 const last=entries[0]
 m.seasonPositions=Object.fromEntries(rows.map(r=>[r.id,r.id===sn?checks.size:r.n]))
 m.checked22=Object.fromEntries(rows.filter(r=>r.checked||r.id===sn).map(r=>[r.id,r.id===sn?[...checks].sort((a,b)=>a-b):r.checked]))
 m.season=sn;m.position=checks.size;m.total=m.seasons?.[sn]||rows.find(r=>r.id===sn).t||null
 m.status=state;delete m.completedBefore20
 if(state===states[1])m.completedBefore20={...m.seasonPositions}
 if(last){
  m.date=last.date
  if(last.status===state&&+last.data.season===sn&&JSON.stringify(last.data.checked22)===JSON.stringify(m.checked22[sn])&&rows.length===1)delete m.snapshot261
  else m.snapshot261=snapshotConsumo261(m,last)
 }
 else{
  delete m.snapshot261;m.emptyHistory=true
  if(state===states[2]){m.date='';delete m.estimatedDate;delete m.consumo261;delete m.progress261}
 }
 roll530(m)
 return updateText260(raw,m)
}
function compactLegacy530(raw,linked){
 const {m,body}=splitDoc(raw)
 if(!series(m.format))return null
 const all=history(body,true),drop=new Set(),stack=new Map()
 for(const rec of [...all].sort(order).reverse()){
  if(ratingEvent450(rec))continue
  const a=autoEp530(rec.data)
  if(!a||!safeMark530(rec,linked)||!Array.isArray(rec.data.checked22)){stack.clear();continue}
  const k=rec.data.season+':'+a.ep
  if(a.on){stack.set(k,rec);continue}
  const prior=stack.get(k);stack.delete(k)
  if(!prior||!prior.data.checked22.includes(a.ep)||rec.data.checked22.includes(a.ep))continue
  if(JSON.stringify(prior.data.checked22.filter(n=>n!==a.ep))!==JSON.stringify(rec.data.checked22))continue
  drop.add(prior);drop.add(rec)
 }
 if(!drop.size)return null
 let next=body
 for(const rec of all.reverse())if(drop.has(rec))next=next.slice(0,rec.index)+next.slice(rec.end)
 const remaining=history(next).sort(order)
 if(!remaining.length&&normalize(m.status,m.format)!==states[2])return null
 if(remaining.length){
  m.date=remaining[0].date
  if(historyMismatch460({...m,snapshot261:null},remaining)||m.snapshot261)m.snapshot261=snapshotConsumo261(m,remaining[0])
 }else{m.date='';m.emptyHistory=true;delete m.snapshot261}
 const after=updateText260(swapBody530(raw,body,next),m)
 return {after,details:['Remover '+drop.size/2+' par(es) de marcação e desmarcação sem comentários',...Array.from(drop).filter(r=>autoEp530(r.data).on).map(r=>episodeLabel530(r.data.season,autoEp530(r.data).ep))],warnings:[],compact530:true}
}
async function toggle22(core,f,sn,ep,desired,expected201){
 await core.app.vault.process(f,raw=>{
 const {m,body}=splitDoc(raw),entries=history(body).sort(order)
 if(!series(m.format))throw Error('Confira o formato da obra.')
 if(!m.snapshot261&&entries.some(e=>e.data.n!=null))sync174(m,entries)
 if(!Number.isSafeInteger(ep)||!Number.isSafeInteger(sn)||typeof desired!=='boolean')throw Error('Confira a temporada e o episódio.')
 if(expected201){
  const now=nextEpisode200(m)
  if(!playable200(m)||m.title!==expected201.title||m.status!==expected201.status||m.format!==expected201.format||now?.sn!==sn||now?.ep!==ep)throw Error('O progresso ou a ficha mudou. Confira o próximo episódio.')
 }
 const rows=seasonStats174(m).rows,r=rows.find(a=>a.id===sn)
 if(!r||ep<1||ep>(r.t||r.known||r.last))throw Error('A temporada mudou. Reabra a ficha.')
 if(desired&&!episodeAvailable320(m,sn,ep))throw Error('Este episódio ainda não foi lançado.')
 const checks=new Set(r.checked||Array.from({length:r.n},(_,i)=>i+1))
 if(checks.has(ep)===desired)return raw
 freeze530(m,rows)
 if(desired)checks.add(ep);else checks.delete(ep)
 const checked22=[...checks].sort((a,b)=>a-b)
 const total=rows.reduce((a,b)=>a+(b.id===sn?checks.size:b.n),0)
 const finished=total>0&&rows.every(b=>{
  const next=b.id===sn?{...b,n:checks.size,checked:checked22}:b
  return seasonComplete461(next)||internalSchedule320(m)&&next.n>=b.available
 })
 const state=finished?states[1]:[states[3],states[4]].includes(m.status)?m.status:total?states[0]:states[2]
 if(!desired)return uncheck530(core,f,raw,m,body,entries,rows,sn,ep,checks,state)
 const day=date(),time=clock()
 if(entries[0]&&(entries[0].date>day||entries[0].date===day&&entries[0].data.time>time))throw Error('Confira a data do último registro.')
 const data={season:sn,n:checks.size,total:r.t,u:'Episódios',time,checked22,episode530:ep}
 if(m.snapshot261||m.status===states[1]||!entries.some(e=>e.data.n!=null))data.prior22=Object.fromEntries(rows.filter(a=>a.id!==sn&&a.n).map(a=>[a.id,a.n]))
 delete m.consumo261;delete m.snapshot261;delete m.progress261;m.status=state;m.date=day;m.season=sn;delete m.estimatedDate;delete m.completedBefore20;delete m.emptyHistory
 if(finished)m.completedBefore20=Object.fromEntries(rows.map(a=>[a.id,a.id===sn?checks.size:a.n]))
 sync174(m,[{data},...entries])
 for(const old of rows)if(old.id!==sn&&old.checked)(m.checked22??={})[old.id]=old.checked
 roll530(m)
 return appendRawHistory450(updateText260(raw,m),[block(day,state,'',data)])
 })
 core.files1?.delete(f.path);core.refresh()
}
// A seleção de arte é local e não cria obras ou edições no acervo.
function seasonArt976(x,sn){
 const cover=x.m.seasonCovers976?.[sn]
 return cover?{...x,seasonArt976:sn,m:{...x.m,cover,coverShape267:x.m.seasonShapes976?.[sn]}}:null
}
function seasonReleased1026(m,r,today){
 const s=r.id,d=seasonDate320(m,s),status=m.seasonReleaseStatus320?.[s]
 if(!episodeAvailable320(m,s,1,today))return false
 if(d||status==='released'||m.episodeReleaseStatus320?.[s]?.[1]==='released')return true
 if(status==='announced')return false
 return r.n>0||s===1&&(releaseWindow261(m,today)==='out'||m.releaseStatus==='released')
}
function seasonFront976(app,x){
 const m=x.m
 if(x.manualArt1026&&coverFile281(app,x)||x.seasonArt976||!m.showSeasonCovers976||!series(m.format))return x
 const today=date(),{rows}=seasonStats174(m,today)
 const art=new Map()
 let fallback
 for(const r of rows){
  const pick=seasonArt976(x,r.id)
  if(!pick||!coverFile281(app,pick))continue
  if(!fallback)fallback=pick
  if(seasonReleased1026(m,r,today))art.set(r.id,pick)
 }
 if(!art.size)return fallback||x
 const valid=rows.filter(r=>art.has(r.id))
 const partial=r=>r.n>0&&!seasonComplete461(r)
 const active=valid.find(r=>r.id===+m.season&&partial(r))||valid.find(partial)
 const next=active||valid.find(r=>!seasonComplete461(r))
 if(next)return art.get(next.id)
 const complete=m.publication222!=='ongoing'&&rows.every((r,i)=>r.id===i+1&&seasonComplete461(r)&&seasonReleased1026(m,r,today))
 const last=m.semanticMode==='individual'?lastArt1026(valid,r=>artTime1026(x,r.id)):complete?valid[0]:valid.at(-1)
 return art.get(last?.id)||x
}
function seasonDeck976(core,card,x,cover,signal){
 const front=seasonFront976(core.app,x)
 if(!series(x.m.format))return
 const today=date(),members=seasonStats174(x.m,today).rows.filter(r=>seasonReleased1026(x.m,r,today)).map(r=>seasonArt976(x,r.id)).filter(row=>row&&coverFile281(core.app,row))
 const count=members.length
 if(front===x){
  if(!coverFile281(core.app,x))return
  members.unshift(x)
 }
 const pile=card.querySelector('.lift1512')
 if(!pile||members.length<2)return
 deck700(core,card,pile,front,members,true,cover,signal,undefined,undefined,card.creditFront1030)
 pile.setAttribute('aria-description',count===1?'Uma capa de temporada':count+' capas de temporadas')
}
function saveSeasonArt976(m,sn,art){
 if(!art)return
 for(const [key,value] of [['seasonCovers976',art.value],['seasonShapes976',art.value&&art.shape]]){
  const map={...m[key]}
  if(value)map[sn]=value
  else delete map[sn]
  if(Object.keys(map).length)m[key]=map
  else delete m[key]
 }
}
const seasonFields344=['seasonCovers976','seasonShapes976','episodeRatings530','seasons','seasonPositions','checked22','episodeNames','episodeReleases','seasonReleases320','seasonReleaseStatus320','episodeReleaseStatus320','knownEpisodes320','seasonReleaseLocks320','episodeReleaseLocks320','imported174','manualTotals20','manualNames20','seasonTitles20','completedBefore20','seasonRatings230','episodeLayout345','seasonDurations440','episodeDurations440']
function removeSeason344(m,entries,sn){
 if(!series(m.format)||!Number.isSafeInteger(sn)||sn<1)throw Error('Confira a temporada.')
 const rows=seasonStats174(m).rows,current=+m.season||1,r=rows.find(x=>x.id===sn)
 if(!r)throw Error('A temporada não existe mais. Reabra a ficha.')
 if(rows.length<=1)throw Error('Mantenha pelo menos uma temporada. Edite a temporada existente.')
 const linked=entries.some(({data:e})=>+(e.season||0)===sn||e.u==='Episódios'&&+(e.season||1)===sn||Object.hasOwn(e.prior22||{},sn))
 const score=rating170(seasonScores230(m)[sn])
 if(Object.keys(m.episodeRatings530?.[sn]?.custom||{}).length||linked||r.n>0||r.last>0||r.checked?.length||+m.seasonPositions?.[sn]>0||+m.completedBefore20?.[sn]>0||score||current===sn&&m.snapshot261)throw Error('Esta temporada tem histórico, progresso ou avaliação. Remova esses vínculos antes de excluí-la.')
 const next=JSON.parse(JSON.stringify(m))
 for(const key of seasonFields344){
  if(next[key]&&Object.hasOwn(next[key],sn)){delete next[key][sn];if(!Object.keys(next[key]).length)delete next[key]}
 }
 if(current===sn){
  const remaining=rows.filter(x=>x.id!==sn)
  const last=entries.find(({data:e})=>e.u==='Episódios'&&e.n!=null&&remaining.some(x=>x.id===+(e.season||1)))
  const preferred=(last&&remaining.find(x=>x.id===+(last.data.season||1)))||remaining.find(x=>x.n<x.available)||remaining[0]
  next.season=preferred.id
  next.total=preferred.t??null
  next.position=next.seasonPositions?.[preferred.id]??(preferred.n||null)
 }
 next.excludedSeasons344={...next.excludedSeasons344,[sn]:true}
 return next
}
function episodeProtectedThrough345(m,entries,sn){
 const rated530=Object.keys(m.episodeRatings530?.[sn]?.custom||{}).map(Number)
 const r=seasonStats174(m).rows.find(x=>x.id===sn)
 let n=Math.max(0,...rated530,r?.n||0,r?.last||0,+m.seasonPositions?.[sn]||0,+m.completedBefore20?.[sn]||0,...(m.checked22?.[sn]||[]).map(Number))
 for(const {data:e} of entries){
  if(e.u!=='Episódios')continue
  n=Math.max(n,+e.prior22?.[sn]||0)
  if(+(e.season||1)!==sn)continue
  n=Math.max(n,+e.n||0,...(Array.isArray(e.checked22)?e.checked22:[]).map(Number),Number(String(e.heading||'').match(/\bEp\.\s*(\d+)/i)?.[1])||0)
 }
 return n
}
function episodeMapExtent345(...maps){
 return Math.max(0,...maps.flatMap(x=>Object.entries(x).filter(([k,v])=>/^[1-9]\d*$/.test(k)&&+k<=5000&&String(v??'').trim()).map(([k])=>+k)))
}
function shiftEpisodeMap345(map,ep){
 const affected=Object.entries(map).filter(([k])=>/^[1-9]\d*$/.test(k)&&+k>=ep).sort((a,b)=>+a[0]-+b[0])
 for(const [k] of affected)delete map[k]
 for(const [k,v] of affected)if(+k>ep)map[+k-1]=v
}
async function editSeason20(core,f,id){
 try{
 const src=await core.app.vault.read(f),{m,body}=splitDoc(src)
 if(!series(m.format))throw Error('Confira o formato da obra.')
 migrateRatings230(m)
 const entries=history(body).sort(order),view={...m}
 if(entries.some(e=>e.data.n!=null))sync174(view,entries)
 const rows=seasonStats174(view).rows
 const used=rows.filter(r=>r.t||r.n||r.known||Object.hasOwn(m.knownEpisodes320||{},r.id)||m.seasonTitles20?.[r.id]||seasonDate320(m,r.id)||m.seasonReleaseStatus320?.[r.id]||entries.some(e=>e.data.n!=null&&+(e.data.season||1)===r.id))
 const current=rows.find(r=>r.id===id)
 if(id&&!current)throw Error('Reabra a ficha para atualizar as temporadas.')
 const initial=id||used.reduce((max,r)=>Math.max(max,r.id),0)+1
 const dlg=new Modal(core.app),c=dlg.contentEl
 dlg.titleEl.setText(id?'Editar Temporada '+id:'Nova Temporada')
 dlg.modalEl.addClass('ph-form-modal','seasonEditor320','seasonEditor323');c.addClass('ph-form')
 dlg.modalEl.style.setProperty('--seasonInk323',(mediaTone213(m)||media620.Séries)[1])
 const grid=c.createDiv({cls:'seasonFields323'})
 const field=(host,label,value,type='text')=>{
 const el=formField(host,label,value,null,type)
 el.parentElement.addClass('seasonField323')
 el.addClass('seasonInput323')
 if(type==='number'){el.min='1';el.step='1';el.inputMode='numeric'}
 return el
 }
 const number=id?null:field(grid,'Temporada',initial,'number');if(number)number.parentElement.style.order='-2'
 const runtimes=JSON.parse(JSON.stringify(m.episodeDurations440?.[id]||{}))
 const names={...m.episodeNames?.[id]},before={...names},releases={...m.episodeReleases?.[id]},beforeReleases={...releases},statuses={...m.episodeReleaseStatus320?.[id]}
 const nameLocks={...m.manualNames20?.[id]},releaseLocks={...m.episodeReleaseLocks320?.[id]}
 const protection=id?Math.max(episodeProtectedThrough345(m,entries,id),episodeProtectedThrough345(view,entries,id)):0
 let extent=current?.known||0,deletedFrom=null,deletingEpisode=false
 const title=field(grid,'Nome da Temporada',m.seasonTitles20?.[id]||'')
 let seasonCover
 if(m.showSeasonCovers976){
  dlg.core=core
  const area=c.createDiv({cls:'seasonCoverEditor976'})
  seasonCover=coverEditor(dlg,area,{cover:m.seasonCovers976?.[id],coverShape267:m.seasonShapes976?.[id]},()=>({
   name:[m.title||f.basename,'Temporada '+(id||number.value),title.value.trim()].filter(Boolean).join(' · '),
   format:m.format,creator:m.creator,seasonArt976:true
  }))
 }
 title.placeholder='Opcional';if(!id)title.parentElement.style.gridColumn='1/-1'
 const count=field(grid,'Total de Episódios',current?.t||'','number');count.placeholder='Opcional';if(!id)count.parentElement.style.order='-1'
 const premiere=field(grid,'Lançamento da Temporada',m.seasonReleases320?.[id]?displayDate320(m.seasonReleases320[id]):'');premiere.placeholder=m.episodeReleases?.[id]?.[1]?displayDate320(m.episodeReleases[id][1]):'DD/MM/AAAA'
 premiere.addClass('seasonDate323')
 const availability=formField(grid,'Disponibilidade',m.seasonReleaseStatus320?.[id]||'', [['','Automática'],['announced','Anunciada'],['released','Lançada']])
 availability.parentElement.addClass('seasonField323');availability.addClass('seasonInput323','seasonAvailability323')
 const toneStatus=el=>el.setAttribute('data-release323',el.value||'auto')
 toneStatus(availability);availability.onchange=()=>toneStatus(availability)
 const seasonRuntime=runtimeEditor440(grid,'Minutos por Episódio',runtimeRecord440(m.seasonDurations440?.[id]),m.episodeDurationMinutes?String(m.episodeDurationMinutes):'Padrão da Obra')
 seasonRuntime.row.style.gridColumn='1/-1'
 c.createEl('style',{text:`
 .modal.ph-form-modal.seasonEditor323{width:min(760px,calc(100vw - 24px))!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto!important;overscroll-behavior:contain}
 .seasonEditor323 .seasonFields323{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:9px 12px;padding:12px;border:1px solid color-mix(in srgb,var(--seasonInk323) 23%,var(--background-modifier-border));border-radius:8px;background:color-mix(in srgb,var(--seasonInk323) 4%,transparent)}
 .seasonEditor323 .seasonField323{display:grid;gap:4px;min-width:0;font-size:12px;color:var(--text-muted)}
 .seasonEditor323 .seasonField323>span{font-weight:500}
 .seasonEditor323 .seasonInput323{width:100%;min-width:0;height:34px!important;font-size:13px}
 .seasonEditor323 :is(.seasonDate323,.epDate320){color:color-mix(in srgb,var(--seasonInk323) 70%,var(--text-normal))!important;font-variant-numeric:tabular-nums}
 .seasonEditor323 :is(input,select):focus-visible{border-color:var(--seasonInk323)!important;outline-color:var(--seasonInk323)!important}
 .seasonEditor323 .episodeBar323{display:flex;align-items:center;gap:7px;margin:14px 0 7px;flex-wrap:wrap}
 .seasonEditor323 .episodeBar323>strong{color:var(--seasonInk323);font-size:13px;font-weight:600;margin-inline-end:auto}
 .seasonEditor323 .episodeRange323{width:auto;max-width:100%;font-size:12px;height:28px!important}
 .seasonEditor323 .episodeBar323>.episodeAdd323{min-height:28px!important;height:28px!important;color:var(--seasonInk323)!important;border:1px solid color-mix(in srgb,var(--seasonInk323) 45%,transparent)!important;background:color-mix(in srgb,var(--seasonInk323) 8%,transparent)!important;box-shadow:none!important;padding:0 9px!important;font-size:12px!important}
 .seasonEditor323 .episodeHeader323,.seasonEditor323 .episodeEdit320{display:grid;grid-template-columns:40px minmax(0,1.55fr) minmax(88px,.8fr) minmax(96px,.8fr) minmax(85px,.65fr) 24px;align-items:center;gap:7px;min-width:0}
 .seasonEditor323 .episodeHeader323{padding:3px 6px 6px;font-size:11px;font-weight:500;color:var(--text-muted);border-bottom:1px solid color-mix(in srgb,var(--seasonInk323) 21%,transparent)}
 .seasonEditor323 .episodeList323{display:grid;gap:0;max-height:min(49dvh,510px);overflow-y:auto;overscroll-behavior:contain;padding:0 2px;scrollbar-gutter:stable;min-width:0}
 .seasonEditor323 .episodeEdit320{padding:5px 4px;border-bottom:1px solid color-mix(in srgb,var(--seasonInk323) 11%,var(--background-modifier-border))}
 .seasonEditor323 .runtimeEditor440{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:8px}
 .seasonEditor323 .runtimeCompact440{display:flex;align-items:center;gap:4px;min-width:0}
 .seasonEditor323 .runtimeCompact440 input[type=number]{flex:1 1 0;min-width:0}
 .seasonEditor323 .runtimeEstimate440{display:inline-flex!important;align-items:center;gap:3px;white-space:nowrap;font-size:11px;min-width:0}
 .seasonEditor323 .runtimeEstimate440 input{width:var(--ph-checkSize343,16px)!important;height:var(--ph-checkSize343,16px)!important}
 .seasonEditor323 .episodeEdit320:last-child{border-bottom:0}
 .seasonEditor323 .episodeEdit320:focus-within{background:color-mix(in srgb,var(--seasonInk323) 6%,transparent);border-radius:5px}
 .seasonEditor323 .episodeIndex323{color:var(--seasonInk323);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
 .seasonEditor323 .episodeEdit320 input,.seasonEditor323 .episodeEdit320 select{width:100%;min-width:0;font-size:12px;height:31px!important;border-radius:5px!important}
 .seasonEditor323 .epTitle320{color:var(--text-normal)!important}
 .seasonEditor323 :is(.seasonAvailability323,.epStatus320)[data-release323=auto]{color:var(--text-muted)!important}
 .seasonEditor323 :is(.seasonAvailability323,.epStatus320)[data-release323=announced]{color:var(--seasonInk323)!important}
 .seasonEditor323 :is(.seasonAvailability323,.epStatus320)[data-release323=released]{color:#71bba8!important}
 .seasonEditor323 .ph-foot{margin-top:11px;padding-top:9px;border-top:1px solid var(--background-modifier-border)}
 @media(max-width:540px){
  .seasonEditor323 .seasonFields323{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:8px;gap:8px}
  .seasonEditor323 .episodeHeader323{display:none!important}
  .seasonEditor323 .episodeEdit320{grid-template-columns:44px minmax(0,1fr) minmax(85px,1fr) 24px;gap:4px 6px;padding:7px 2px}
  .seasonEditor323 .episodeIndex323{grid-area:1/1/4/2;align-self:center}
  .seasonEditor323 .epTitle320{grid-area:1/2/2/4}
  .seasonEditor323 .epDate320{grid-area:2/2}
  .seasonEditor323 .epStatus320{grid-area:2/3}
  .seasonEditor323 .runtimeCompact440{grid-area:3/2/4/4;max-width:128px}
  .seasonEditor323 .episodeTrash345{grid-area:1/4/4/5;align-self:center}
  .seasonEditor323 .episodeList323{max-height:46dvh}
 }
 `})
 const toolbar=c.createDiv({cls:'episodeBar323'})
 toolbar.createEl('strong',{text:'Episódios'})
 const rangeHost=toolbar.createDiv({cls:'episodeRangeHost323'})
 const addEpisode=button(toolbar,'+ Episódio',()=>{
 const n=visibleExtent()
 if(!valid(n+1)||n>=5000)return
 if(count.value)count.value=String(n+1);else extent=n+1
 start=n+1;paint();list.lastElementChild?.querySelector('input')?.focus()
 })
 addEpisode.addClass('episodeAdd323')
 const header=c.createDiv({cls:'episodeHeader323'})
 for(const label of ['Ep.','Título','Lançamento','Disponibilidade','Min.'])header.createEl('span',{text:label})
 const list=c.createDiv({cls:'episodeList323'})
 let start=1
 const size=25,valid=n=>Number.isSafeInteger(n)&&n>0
 function visibleExtent(){
  const n=count.value?+count.value:extent
  return Math.min(5000,Math.max(valid(n)?n:0,episodeMapExtent345(names,releases,statuses,runtimes),protection))
 }
 async function deleteEpisode(i){
  if(deletingEpisode)return
  if(i<=protection)return new Notice('O episódio ou outro posterior possui histórico ou progresso. A numeração registrada foi preservada.')
  deletingEpisode=true
  try{
   const n=visibleExtent()
   if(i>n)return
   if(n===1&&id&&entries.some(({data:e})=>e.u==='Episódios'&&+(e.season||1)===id))return new Notice('A temporada possui registros vinculados. Preserve ao menos um episódio.')
   const msg='Ep. '+String(i).padStart(2,'0')+(names[i]?' · '+names[i]:'')+' será removido ao salvar.'+(i<n?' Os episódios seguintes serão renumerados.':'')
   if(!await ask(core.app,'Excluir Episódio?',msg)||!dlg.modalEl.isConnected)return
   for(const map of [names,before,releases,beforeReleases,statuses,nameLocks,releaseLocks,runtimes])shiftEpisodeMap345(map,i)
   if(count.value&&valid(+count.value)&&i<=+count.value)count.value=+count.value>1?String(+count.value-1):''
   extent=n-1
   deletedFrom=Math.min(deletedFrom??i,i)
   paint()
  }finally{deletingEpisode=false}
 }
 function paint(){
 list.empty();rangeHost.empty()
 const n=visibleExtent()
 header.style.display=valid(n)?'':'none'
 if(!valid(n)){rangeHost.style.display='none';return}
 start=Math.floor((Math.min(n,Math.max(1,start))-1)/size)*size+1
 const end=Math.min(n,start+size-1)
 rangeHost.style.display=n>size?'':'none'
 if(n>size){
  const range=rangeHost.createEl('select',{cls:'episodeRange323'})
  range.setAttribute('aria-label','Intervalo de Episódios')
  for(let p=1;p<=n;p+=size)range.createEl('option',{value:String(p),text:'Ep. '+p+'–'+Math.min(n,p+size-1)})
  range.value=String(start);range.onchange=()=>{start=+range.value;paint()}
 }
 for(let i=start;i<=end;i++){
 const row=list.createDiv({cls:'episodeEdit320'})
 row.createEl('span',{cls:'episodeIndex323',text:'Ep. '+String(i).padStart(2,'0')})
 const input=row.createEl('input',{cls:'epTitle320',type:'text',value:names[i]||'',placeholder:'Título'})
 input.setAttribute('aria-label','Nome do episódio '+i);input.oninput=()=>{names[i]=input.value}
 const when=row.createEl('input',{cls:'epDate320',type:'text',value:releases[i]?displayDate320(releases[i]):'',placeholder:'DD/MM/AAAA'})
 when.setAttribute('aria-label','Lançamento do episódio '+i);when.oninput=()=>{releases[i]=when.value}
 const st=row.createEl('select',{cls:'epStatus320'})
 for(const [v,label] of [['','Automático'],['announced','Anunciado'],['released','Lançado']])st.createEl('option',{value:v,text:label})
 st.value=statuses[i]||'';st.setAttribute('aria-label','Disponibilidade do episódio '+i);toneStatus(st);st.onchange=()=>{statuses[i]=st.value;toneStatus(st)}
 const runtime=runtimeEditor440(row,'Duração do Episódio '+i,runtimeRecord440(runtimes[i]),seasonRuntime.input.value||String(m.episodeDurationMinutes||'Min.'),true)
 const updateRuntime=()=>{if(runtime.input.value)runtimes[i]={minutes:runtime.input.value,estimated:runtime.estimate.checked};else delete runtimes[i]}
 runtime.input.addEventListener('input',updateRuntime);runtime.estimate.addEventListener('change',updateRuntime)
 const trash=button(row,'',()=>deleteEpisode(i))
 trash.addClass('p9-trash','episodeTrash345');setIcon(trash,'trash-2');quiet657(trash,'Excluir Episódio '+i)
 }
 list.scrollTop=0
 }
 count.oninput=paint;paint()
 const foot=c.createDiv({cls:'ph-foot'})
 if(id){
  let deleting=false
  const trash=button(foot,'',async()=>{
   if(deleting||trash.disabled)return
   deleting=true;trash.disabled=true
   try{
    const original=splitDoc(src)
    const next=removeSeason344(original.m,history(original.body).sort(order),id)
    const name=original.m.seasonTitles20?.[id]||'Temporada '+id
    if(!await ask(core.app,'Excluir Temporada?',name+' será removida com seus episódios e datas. As outras temporadas e o histórico serão preservados. A busca automática não a recriará.'))return
    await core.app.vault.process(f,raw=>{
     if(raw!==src)throw Error('A ficha mudou. Reabra a temporada antes de excluir.')
     return updateText260(raw,next)
    })
    core.files1?.delete(f.path);core.open22?.get(f)?.delete(id)
    dlg.close();core.refresh();new Notice('Temporada '+id+' excluída.')
   }catch(e){new Notice(e.message)}finally{deleting=false;trash.disabled=false}
  })
  trash.addClass('p9-trash','seasonTrash344');setIcon(trash,'trash-2');quiet657(trash,'Excluir Temporada '+id)
 }
 button(foot,'Cancelar',()=>dlg.close())
 const save=button(foot,'Salvar',async()=>{
 if(save.disabled)return
 save.disabled=true
 try{
 const sn=id||+number.value,n=count.value?+count.value:null
 if(!valid(sn)||sn>10000||n!=null&&(!valid(n)||n>5000))throw Error('Use números inteiros positivos para a temporada e o total opcional.')
 const release=launch(premiere.value);if(release&&!validLaunch(release))throw Error('Confira a data de lançamento da temporada.');if(availability.value==='released'&&release>date().slice(0,release.length))throw Error('Temporada futura não pode ser marcada como lançada.')
 if(!id&&used.some(r=>r.id===sn))throw Error('Essa temporada já existe. Use a engrenagem para editá-la.')
 const min=Math.max(protection,episodeProtectedThrough345(m,entries,sn))
 if(n!=null&&n<min)throw Error('Há progresso até o episódio '+min+'. Confira o total.')
 if(n!=null&&[names,releases,statuses,runtimes].some(obj=>Object.keys(obj).some(k=>+k>n&&String(obj[k]||'').trim())))throw Error('Há dados de episódios além do total. Apague esses dados antes de reduzir.')
 const max=n??Math.max(extent,min,episodeMapExtent345(names,releases,statuses,runtimes))
 const clean={},locked={...nameLocks}
 for(const [key,value] of Object.entries(names)){
 const name=String(value||'').trim()
 if(+key<=max&&name)clean[key]=name
 if(name!==String(before[key]||''))locked[key]=true
 if(+key>max)delete locked[key]
 }
 for(const key of Object.keys(locked))if(+key>max)delete locked[key]
 const updated=JSON.parse(JSON.stringify(m));freezeCompleted320(updated)
 const sr=seasonRuntime.read(),epRuntime={}
 for(const [key,value] of Object.entries(runtimes)){
  if(+key>max)continue
  const item=runtimeRecord440(value)
  if(!item)throw Error('Confira a duração do episódio '+key+'.')
  epRuntime[key]=item
 }
 updated.seasonDurations440={...updated.seasonDurations440}
 updated.episodeDurations440={...updated.episodeDurations440}
 if(sr)updated.seasonDurations440[sn]=sr;else delete updated.seasonDurations440[sn]
 if(Object.keys(epRuntime).length)updated.episodeDurations440[sn]=epRuntime;else delete updated.episodeDurations440[sn]
 for(const key of durationMapKeys440)if(!Object.keys(updated[key]).length)delete updated[key]
 if(deletedFrom!=null)updated.episodeLayout345={...updated.episodeLayout345,[sn]:Math.min(updated.episodeLayout345?.[sn]||deletedFrom,deletedFrom)}
 if(updated.excludedSeasons344?.[sn]){delete updated.excludedSeasons344[sn];if(!Object.keys(updated.excludedSeasons344).length)delete updated.excludedSeasons344}
 updated.seasons={...updated.seasons};if(n!=null)updated.seasons[sn]=n;else delete updated.seasons[sn]
 updated.knownEpisodes320={...updated.knownEpisodes320,[sn]:max}
 saveSeasonArt976(updated,sn,seasonCover)
 updated.episodeNames={...updated.episodeNames,[sn]:clean};updated.seasonTitles20={...updated.seasonTitles20,[sn]:title.value.trim()};updated.manualNames20={...updated.manualNames20,[sn]:locked}
 const seasonDates={...updated.seasonReleases320};if(release)seasonDates[sn]=release;else delete seasonDates[sn];updated.seasonReleases320=seasonDates
 if(release!==String(m.seasonReleases320?.[sn]||''))updated.seasonReleaseLocks320={...updated.seasonReleaseLocks320,[sn]:true}
 const releaseStates={...updated.seasonReleaseStatus320};if(availability.value)releaseStates[sn]=availability.value;else if(!id&&!n&&!max&&!release)releaseStates[sn]='announced';else delete releaseStates[sn];updated.seasonReleaseStatus320=releaseStates
 const days={},epStates={},epLocks={...releaseLocks}
 for(const [key,value] of Object.entries(releases)){const d=launch(value);if(d&&!validLaunch(d))throw Error('Confira a data do episódio '+key+'.');if(statuses[key]==='released'&&d>date().slice(0,d.length))throw Error('Episódio futuro não pode ser marcado como lançado.');if(d&&+key<=max)days[key]=d;if(d!==String(beforeReleases[key]||''))epLocks[key]=true}
 for(const [key,value] of Object.entries(statuses))if(value&&+key<=max)epStates[key]=value
 for(const key of Object.keys(epLocks))if(+key>max)delete epLocks[key]
 updated.episodeReleases={...updated.episodeReleases,[sn]:days};updated.episodeReleaseStatus320={...updated.episodeReleaseStatus320,[sn]:epStates};updated.episodeReleaseLocks320={...updated.episodeReleaseLocks320,[sn]:epLocks}
 if(updated.status===states[1]&&!Object.hasOwn(updated.completedBefore20||{},sn))(updated.completedBefore20??={})[sn]=0
 if(deletedFrom!=null||n!==current?.t)updated.manualTotals20={...updated.manualTotals20,[sn]:true}
 if(+(m.season||1)===sn)updated.total=n
 const out=src.replace(/^(\uFEFF?---\r?\n)[\s\S]*?(\r?\n---(?:\r?\n|$))/,(_,open,end)=>open+stringifyYaml(updated).trimEnd()+end)
 await core.app.vault.process(f,raw=>{if(raw!==src)throw Error('A ficha mudou. Reabra a temporada antes de salvar.');return out})
 core.files1?.delete(f.path);dlg.close();core.refresh();new Notice('Temporada '+sn+' salva.')
 }catch(e){new Notice(e.message)}finally{save.disabled=false}
 },true)
 dlg.open()
 }catch(e){new Notice(e.message)}
}
async function refreshSeasons521(core,f){
 const src=await core.app.vault.read(f),doc=splitDoc(src),x=doc.m
 if(!series(x.format))throw Error('Confira o formato da obra.')
 const data=await episodes174(x)
 if(!data.seasons&&!data.seasonReleases320&&(!data.studio174||x.publisher))throw Error('Nenhuma temporada confirmada. Confira o título e o ano.')
 apply174(x,data,true)
 const entries=history(doc.body).sort(order)
 if(entries.some(e=>e.data.n!=null))sync174(x,entries)
 await core.app.vault.process(f,s=>{if(s!==src)throw Error('A ficha mudou. Tente novamente.');return writeDoc(x,doc.body)})
 core.refresh();new Notice(data.seasons||data.seasonReleases320?'Temporadas atualizadas.':'Estúdio atualizado. Nenhuma temporada confirmada.')
}
function panel174(root,core,f,m,cached,aggregate230){
 const head=section3(root,'Temporadas')
 head.style.setProperty('display','none','important')
 const box=root.createDiv()
 box.addClass('seasons17');box.style.setProperty('--media322',(mediaTone213(m)||media620.Séries)[1])
 const label=head.children[0]
 const add=button(head,'',()=>editSeason20(core,f))
 add.addClass('sync18')
 setIcon(add,'plus');quiet657(add,'Adicionar Temporada')
 const update=button(head,'',async()=>{
 if(update.disabled)return
 update.disabled=true
 setIcon(update,'loader')
 try{await refreshSeasons521(core,f)}catch(e){new Notice(e.message)}finally{update.disabled=false;setIcon(update,'refresh-cw')}
 })
 update.addClass('sync18');update.style.gridColumn='1';update.style.justifySelf='start'
 quietField657(update,'Buscar Temporadas e Episódios Online')
 setIcon(update,'refresh-cw')
 if(m.phExample161)update.remove()
 cached(f).then(src=>{
 if(!box.isConnected)return
 const doc=splitDoc(src),x=doc.m,entries=history(doc.body).sort(order)
 if(!x.snapshot261&&entries.some(e=>e.data.n!=null))sync174(x,entries)
 const {rows,n,t,availableT}=seasonStats174(x)
 const scores230=seasonScores230(x)
 const content521=rows.some(r=>r.known||r.n||r.t||r.checked?.length||rating170(scores230[r.id])||x.seasonTitles20?.[r.id]?.trim?.()||seasonDate320(x,r.id)||x.seasonReleaseStatus320?.[r.id]||entries.some(e=>e.data.n!=null&&+(e.data.season||1)===r.id))
 if(!content521){head.remove();box.remove();return}
 head.style.removeProperty('display')
 const opened=core.open22?.get(f)
 const panels=new Map()
 const keepOpen230=()=>{
  core.open22??=new WeakMap()
  core.open22.set(f,new Map([...panels].filter(([,panel])=>panel.open).map(([id,panel])=>[id,panel.querySelectorAll('.ep17').length])))
 }
 if(aggregate230)aggregate230.onclick=()=>rateSeasons230(core,f,x,null,keepOpen230)
 label.setText('TEMPORADAS · '+n+(availableT?' / '+availableT+' EP. · '+Math.round(n/availableT*100)+'%':' EP. VISTOS'))
 const nextSeason530=nextEpisode200(x)?.sn
 for(const r of rows){
 const done=seasonComplete461(r),active=!done&&(r.n>0||nextSeason530===r.id)
 const wrap=box.createDiv({cls:'seasonCard230'})
 const n230=rating170(scores230[r.id])||(r.n?seed530(x,r.id):0)
 const rate=button(wrap,'',()=>rateSeasons230(core,f,x,r.id,keepOpen230))
 rate.addClass('seasonRate230')
 rate.dataset.season=String(r.id)
 rate.setAttribute('aria-haspopup','dialog')
 if(!n230)rate.addClass('unrated230')
 seasonStars230(rate,n230)
 const rated530=watched530(r).filter(e=>grade530(x,r.id,e)).length
 rate.title='T'+r.id+' · '+rated530+' de '+r.n+' assistidos com nota'+(n230?' · Média '+Number(n230.toFixed(2)):'')
 if(n230)rate.querySelector('.ph-stars').prepend(Object.assign(rate.ownerDocument.createElement('b'),{className:'mean530',textContent:String(Number(n230.toFixed(2)))}))
 quiet657(rate,'Avaliar Temporada '+r.id+(n230?' · '+String(n230).replace('.',',')+' de 5':''))
 const premiere=seasonDate320(x,r.id),upcoming=!r.available&&!r.n&&(!!premiere||x.seasonReleaseStatus320?.[r.id]==='announced')
 const d=wrap.createEl('details',{cls:'season17 '+(done?'finished':active?'watching':upcoming?'announced322':'')})
 quietField657(d,(x.seasonTitles20?.[r.id]||'Temporada '+r.id)+' · '+(done?'Concluída':r.n>0?'Em andamento':'Pendente'))
 panels.set(r.id,d)
 const h=d.createEl('summary')
 const label976='T'+String(r.id).padStart(2,'0')
 const row976=x.showSeasonCovers976&&seasonArt976({m:x,f},r.id)
 const file976=row976&&coverFile281(core.app,row976)
 const badge976=h.createEl('span',{cls:'number17',text:label976})
 if(file976){
  badge976.empty()
  const poster=panelImage(badge976)
  poster.alt=label976;poster.loading='lazy'
  badge976.title=label976;badge976.addClass('seasonPoster976')
  poster.onerror=()=>{badge976.removeAttribute('title');badge976.removeClass('seasonPoster976');badge976.setText(label976)}
  poster.src=core.app.vault.getResourcePath(file976)
 }
 const body=h.createDiv({cls:'seasonSummary322'}),line=body.createDiv({cls:'line17'})
 line.createEl('strong',{text:x.seasonTitles20?.[r.id]||'Temporada '+r.id})
 if(r.available||r.n)line.createEl('span',{cls:'seasonCount322',text:r.n+(r.available?' / '+r.available:'')+' Ep.'})
 else if(r.t)line.createEl('span',{cls:'seasonCount322',text:r.t+' Ep.'})
 const seasonRuntime=runtimeRecord440(x.seasonDurations440?.[r.id])||runtime440(x.episodeDurationMinutes,x.episodeDurationEstimated);if(seasonRuntime)line.setAttribute('title',(seasonRuntime.estimated?'≈ ':'')+formatDuration440(seasonRuntime.minutes)+' / Ep.')
 if(premiere){
  const time=body.createEl('time',{cls:'seasonPremiere322'});time.dateTime=premiere
  setIcon(time.createSpan({cls:'seasonCalendar322'}),upcoming?'calendar-clock':'calendar-days')
  time.createSpan({text:displayDate320(premiere)})
 }
 if(r.available){
 const track=body.createDiv({cls:'track17'})
 if(r.available<=32)track.style.setProperty('--step',100/r.available+'%')
 if(r.checked&&r.available<=32){
 const fill=track.createDiv()
 fill.style.background=r.checked.length?'linear-gradient(to right,'+Array.from({length:r.available},(_,i)=>(r.checked.includes(i+1)?'var(--t)':'transparent')+' '+100*i/r.available+'% '+100*(i+1)/r.available+'%').join(',')+')':'transparent'
 }else track.createDiv().style.width=Math.max(0,Math.min(100,r.n/r.available*100))+'%'
 }
 const rail=h.createEl('span',{cls:'rail19'})
 const edit=button(rail,'',event=>{event.preventDefault();event.stopPropagation();return editSeason20(core,f,r.id)})
 edit.addClass('editSeason20');setIcon(edit,'settings');quiet657(edit,'Editar Temporada '+r.id+' e Episódios')
 const log=button(rail,'',event=>{
 event.preventDefault();event.stopPropagation()
 const e=new Entry(core,'log',f);e.target174=r.id;e.open()
 })
 setIcon(log,'list-plus');quiet657(log,'Registrar Progresso · Temporada '+r.id);if(internalSchedule320(x)&&!r.available)log.disabled=true
 d.ontoggle=()=>{
 if(!d.open||d.childElementCount>1)return
 const list=d.createDiv({cls:'episodes17'})

 let j=1,next=r.n+1
 const checked=r.checked?new Set(r.checked):null
 if(checked){next=1;while(checked.has(next))next++}
 const more=more254(list,draw)
 function draw(){
 const end=Math.max(r.t||0,r.known,r.last),limit=Math.min(end,Math.max(j+49,opened?.get(r.id)||0))
 for(;j<=limit;j++){
 const name=x.episodeNames?.[r.id]?.[j],ep=j,seen=checked?checked.has(j):j<=r.n
 const available=episodeAvailable320(x,r.id,ep),when=internalDate320(x.episodeReleases?.[r.id]?.[ep])||(ep===1?seasonDate320(x,r.id):'')
 const row=list.createDiv({cls:'ep17 '+(seen?'seen':available&&j===next?'next':!available?'announced322':'')+(when?' dated322':'')})
 row.createEl('span',{cls:'episodeNumber322',text:'Ep. '+String(j).padStart(2,'0')})
 const title=row.createEl('span',{cls:'episodeTitle322',text:name||(seen?'Assistido':!available?'Anunciado':j===next?'Próximo Episódio':'Pendente')})
 const duration=episodeRuntime440(x,r.id,ep);if(duration)title.setAttribute('title',(duration.estimated?'≈ ':'')+formatDuration440(duration.minutes))
 if(seen){
  row.addClass('scored530')
  const n=grade530(x,r.id,ep),b=button(row,n?Number(n.toFixed(2))+' ★':'☆',ev=>{ev.stopPropagation();rateEpisode530(core,f,x,r.id,ep,keepOpen230)})
  b.addClass('scoreEpisode530')
  quiet657(b,'Avaliar '+episodeLabel530(r.id,ep)+(n?' · '+Number(n.toFixed(2))+' de 5':''))
 }
 if(when){const t=row.createEl('time',{cls:'episodeDate322',text:displayDate320(when)});t.dateTime=when}
 const mark=button(row,'',async event=>{
 event.stopPropagation()
 if(mark.disabled)return
 mark.disabled=true
 try{
 core.open22??=new WeakMap()
 core.open22.set(f,new Map([...panels].filter(([,panel])=>panel.open).map(([id])=>[id,id===r.id?j-1:50])))
 await toggle22(core,f,r.id,ep,!seen)
 }catch(err){mark.disabled=false;new Notice(err.message)}
 })
 mark.setAttribute('aria-pressed',String(seen));if(!seen&&!available)mark.disabled=true
 setIcon(mark,seen?'check-circle':'circle')
 quiet657(mark,(seen?'Desmarcar':'Marcar como Assistido')+' · T'+r.id+' Ep. '+ep)
 }
 if(!end){more.remove();list.remove();return}
 if(j<=end)list.appendChild(more);else more.remove()
 }
 draw()
 }
 if(opened?opened.has(r.id):active||rows.length===1)d.open=true
 }
 }).catch(()=>{head.style.removeProperty('display');label.setText('Não foi possível ler as temporadas.')})
}
function displayPages704(m,events){
 const id=m.edition700
 if(!id||!m.total)return null
 const last=events.filter(real700).sort(order).find(e=>e.data.edition700===id||e.data.with700?.includes(id))
 if(!last)return null
 if(last.status===states[1])return m.total
 return last.data.edition700===id?last.data.n??null:null
}
function progress(m){
 if(product570(m.format)||m.work700&&m.position==null)return null
 if(series(m.format)&&internalSchedule320(m)){const next=nextEpisode200(m),a=seasonStats174(m),r=next?a.rows.find(x=>x.id===next.sn):a.rows.find(x=>x.id===+(m.season||1));if(r?.available)return {n:r.n,t:r.available,u:'Episódios',season:r.id}}
 if(m.position==null&&m.status===states[0]&&!series(m.format))return null
 if(game(m.format)){
 const n=gamePercent920(m)
 return n==null?null:{n,t:100,u:'%'}
 }
 if(!unit(m.format)||(!m.total&&m.position==null))return null;
 return {n:m.position??(m.status===states[1]?m.total:0),t:m.total,u:unit(m.format),season:m.season}
}
function flag(host,m){
 const s=host.createEl('span',{cls:'p7-state',text:statusText(m)});s.style.setProperty('--tone',statusTone921(m));return s
}
const refLabel=r=>[r.date.split('-').reverse().join('/'),r.data.time,mark(r.data.n,r.data.total,r.data.u,r.data.season)].filter(Boolean).join(' · ');










let labelId657=0
function quiet657(el,name){
 const label=el.createEl('span',{text:name})
 label.hidden=true;label.style.cssText='display:none!important'
 label.id='ph-name657-'+(++labelId657)
 el.setAttribute('aria-labelledby',label.id)
}
function button(el,text,fn,selected=false){
 const b=el.createEl('button',{text});if(b.classList)master(b,'button');b.type='button';b.onclick=fn;if(selected){b.addClass('ph-selected');b.setAttribute('aria-pressed','true');for(const k of ['color','border-color','-webkit-text-fill-color'])b.style.setProperty(k,'#71bba8','important')}return b;
}
// A rolagem pertence ao painel visível, nunca à janela inteira.
function scrollHost24(root){
 const win=root?.ownerDocument?.defaultView
 let nearest=null,semantic=null
 for(let el=root?.parentElement;el;el=el.parentElement){
  if(!win?.getComputedStyle||!/^(auto|scroll|overlay)$/.test(win.getComputedStyle(el).overflowY))continue
  if(el.scrollHeight>el.clientHeight+1)return el
  nearest??=el
  if(el.matches?.('.markdown-preview-view, .cm-scroller, .markdown-reading-view'))semantic??=el
 }
 return semantic||nearest||root?.closest?.('.markdown-preview-view, .cm-scroller, .markdown-reading-view')||null
}
function scrollKey24(el,...key){el?.setAttribute?.('data-scroll-key24',JSON.stringify(key));return el}
function scrollPoint24(root,sc,anchor){
 if(!sc||!root?.getBoundingClientRect||!sc.getBoundingClientRect)return null
 const box=sc.getBoundingClientRect(),y=sc.scrollTop
 const anchors=anchor?[anchor]:Array.from(root.querySelectorAll?.('[data-scroll-key24]')||[])
 const nearby=anchors.map(el=>({key:el.getAttribute('data-scroll-key24'),rect:el.getBoundingClientRect()}))
  .filter(a=>a.key&&(anchor||a.rect.bottom>box.top&&a.rect.top<box.bottom))
  .sort((a,b)=>Math.abs(a.rect.top-box.top)-Math.abs(b.rect.top-box.top)).slice(0,8)
  .map(a=>({key:a.key,offset:a.rect.top-box.top}))
 return {y,nearby}
}
function restorePoint24(root,sc,point){
 if(!sc||!point||sc.isConnected===false)return
 let y=point.y
 if(y<=0&&!point.nearby.length&&sc.scrollTop<=0)return
 // No topo, mantenha o topo; só reposicione por uma âncora quando já se estava lendo.
 if(point.y>0&&point.nearby.length){
  const known=new Map(Array.from(root.querySelectorAll?.('[data-scroll-key24]')||[]).map(el=>[el.getAttribute('data-scroll-key24'),el]))
  for(const a of point.nearby){
   const el=known.get(a.key)
   if(!el)continue
   y=sc.scrollTop+el.getBoundingClientRect().top-sc.getBoundingClientRect().top-a.offset
   break
  }
 }
 const max=Math.max(0,sc.scrollHeight-sc.clientHeight)
 y=Math.max(0,Math.min(y,max))
 if(Number.isFinite(y)&&Math.abs(sc.scrollTop-y)>.5)sc.scrollTop=y
}
function localScroll24(root,change,anchor=null){
 const sc=scrollHost24(root)
 const point=anchor?scrollPoint24(root,sc,anchor):sc?{y:sc.scrollTop,nearby:[]}:null
 if(!point)return change()
 const previous=root.style.overflowAnchor
 root.style.overflowAnchor='none'
 try{return change()}finally{restorePoint24(root,sc,point);root.style.overflowAnchor=previous}
}
function openScroll24(p,sc,point,minHeight){
 const root=p.el,old={minHeight:root.style.minHeight,overflowAnchor:root.style.overflowAnchor}
 const ticket={sc,point,old,pending:0,ready:false,cancelled:false}
 // Preserva a altura enquanto conteúdo assíncrono ainda estiver vazio.
 if(point.y>0)root.style.minHeight=Math.max(0,minHeight)+'px'
 root.style.overflowAnchor='none'
 const cancel=e=>{
  if(e.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))return
  ticket.cancelled=true
 }
 for(const event of ['wheel','touchmove','pointerdown','keydown'])sc.addEventListener(event,cancel,{passive:true})
 ticket.release=()=>{
  for(const event of ['wheel','touchmove','pointerdown','keydown'])sc.removeEventListener(event,cancel)
  root.style.minHeight=old.minHeight
 }
 p.hold24=ticket
 return ticket
}
function finishScroll24(p,ticket,restore=true){
 if(!ticket||p.hold24!==ticket)return
 delete p.hold24
 try{ticket.release();if(restore&&!ticket.cancelled)restorePoint24(p.el,ticket.sc,ticket.point)}
 finally{p.el.style.overflowAnchor=ticket.old.overflowAnchor}
}
function deferScroll24(p){
 const ticket=p.hold24
 if(ticket)ticket.pending++
 return ticket
}
function finishLocalScroll24(p,ticket){
 if(!ticket||p.hold24!==ticket)return
 ticket.pending=Math.max(0,ticket.pending-1)
 if(ticket.ready&&!ticket.pending)finishScroll24(p,ticket)
}
function recentMore452(host,go){
 return more254(host,()=>go('Cronologia'))
}
function more254(host,run,expanded){
 const b=button(host,expanded?'Ver Menos':'Ver Mais',run)
 b.addClass('more254')
 if(typeof expanded==='boolean')b.setAttribute('aria-expanded',String(expanded))
 return b
}
// A expansão das filas é local, independente e não navega para a Estante.
function homeQueue292(root,host,rows,render,panel,kind,cap=6){
 const state=panel.homeExpanded292??={}
 if(rows.length<=cap)state[kind]=false
 let expanded=!!state[kind],shown=expanded?rows.length:Math.min(rows.length,cap)
 for(const row of rows.slice(0,shown))render(row)
 if(rows.length<=cap)return
 const more=more254(root,()=>localScroll24(root,()=>{
  expanded=!expanded;state[kind]=expanded
  if(expanded){for(const row of rows.slice(shown))render(row);shown=rows.length}
  else {while(shown>cap){host.lastElementChild.remove();shown--}}
  more.setText(expanded?'Ver Menos':'Ver Mais')
  more.setAttribute('aria-expanded',String(expanded))
 },expanded?more:null),expanded)
 scrollKey24(more,'queue-more',kind)
 return more
}
function splitDoc(raw){
 const match=raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
 if(!match)throw Error('Propriedades ausentes. Confira o arquivo.');
 const m=parseYaml(match[1]),text=raw.slice(match[0].length).trimStart();
 return {m,body:text.replace(/^# [^\n]*(?:\n|$)/,'').trimStart()}
}
function history(body,includeRatings=false){
 const items=[],rx=/^### (\d{4}-\d\d-\d\d) · (Revisita · )?([^\r\n]+)\r?$/gm;
 const ranges=[];let start=null,token
 for(const line of body.matchAll(/^ {0,3}(`{3,}|~{3,})(.*)$/gm)){
 if(start===null){start=line.index;token=line[1]}
 else if(line[1].startsWith(token)&&!line[2].trim()){ranges.push([start,line.index]);start=null}
 }

 for(const x of body.matchAll(rx))if(/^\s*<!-- ph6 /.test(body.slice(x.index+x[0].length,x.index+x[0].length+25))||knownState125(x[3])&&!ranges.some(([a,b])=>a<x.index&&x.index<b))items.push({index:x.index,start:x.index+x[0].length,date:x[1],repeat:!!x[2],status:knownState125(x[3])||x[3]});
 items.forEach((x,i)=>{x.end=items[i+1]?.index??body.length;x.text=body.slice(x.start,x.end).trim();x.data={};x.raw=x.text;
 const meta=x.text.match(/^<!-- ph6 (.+) -->/);
 if(meta){x.data=JSON.parse(meta[1]);x.text=x.text.slice(meta[0].length).trim()}});
 for(const e of items)if(e.data.v)e.text=e.text.replace(/^### \\(?=\d{4}-\d\d-\d\d · )/gm,'### ');
 return includeRatings?items:items.filter(e=>!ratingEvent450(e))
}

const ratingEvent450=e=>e?.status==='Avaliação'&&e.data?.kind==='rating'
const ratingsInHistory450=body=>history(body,true).filter(ratingEvent450)
function ratingText450(d){
 const value=n=>n==null?'Sem nota':Number(n).toFixed(1)+' ★'
 const label=d.episode530?episodeLabel530(d.season,d.episode530)+' · ':d.season?'Temporada '+d.season+' · ':''
 return label+(d.rating==null?'Avaliação removida'+(d.previousRating!=null?' · '+value(d.previousRating):''):d.previousRating!=null&&d.previousRating!==d.rating?value(d.previousRating)+' → '+value(d.rating):value(d.rating))
}
// 4.5.1 — compact, readable rating events without replacing the stored text.
function ratingEventLabel451(d){
 return d.rating==null?'Avaliação removida':d.previousRating!=null&&d.previousRating!==d.rating?'Avaliação alterada':'Avaliação'
}
function ratingHistory451(host,d){
 const rail=host.createDiv({cls:'ratingHistory451'})
 const group=(value,previous=false)=>{
  const part=rail.createDiv({cls:'ratingValue451'+(previous?' ratingPrevious451':'')})
  if(value==null){part.createEl('span',{cls:'ratingNone451',text:'Sem nota'});return}
  part.createEl('strong',{cls:'ratingScore451',text:Number(value).toFixed(1)})
  stars(part,value,false,false,true)
  part.querySelector('.ph-stars')?.setAttribute('aria-hidden','true')
 }
 if(d.previousRating!=null&&d.previousRating!==d.rating){
  group(d.previousRating,true)
  const arrow=rail.createEl('span',{cls:'ratingArrow451'});setIcon(arrow,'arrow-right');arrow.setAttribute('aria-hidden','true')
 }
 group(d.rating)
 return rail
}
// Baralhos de eventos · apenas projeção dos registros já existentes, nunca os modifica.
function activityOrder1032(a,b){
 return String(b.d||'').localeCompare(String(a.d||''))||String(b.time||'').localeCompare(String(a.time||''))||(b.rec?.index||0)-(a.rec?.index||0)
}
function activityDecks1032(events,lookup,profile){
 const minute=e=>validHistoryTime835(e.time)?Number(e.time.slice(0,2))*60+Number(e.time.slice(3,5))+Number(e.time.slice(6)||0)/60:null
 const batch=e=>{const d=e.rec?.data;return typeof d?.batchId==='string'&&d.batchId.trim()?d.batchId:null}
 const subject=e=>e.x.f.path
 const scope=e=>profile(e.x.m)
 const validDay=e=>/^\d{4}-\d{2}-\d{2}$/.test(e.d||'')
 const rating=e=>ratingEvent450(e.rec)
 const auto=e=>e.rec?.data&&autoEp530(e.rec.data)
 const ep=e=>{const d=e.rec?.data||{},a=auto(e);if(a)return a.on&&Number.isInteger(a.ep)&&a.ep>0?a.ep:null
  const n=rating(e)?+d.episode530:d.u==='Episódios'?+d.n:0
  return Number.isInteger(n)&&n>0?n:null
 }
 const plain=e=>{
  const r=e.rec,d=r?.data||{}
  if(!r||e.review||e.x.m.type!=='work'||!validDay(e)||r.repeat||d.pin||platinumEvent921(r))return false
  if(rating(e))return Number.isFinite(d.rating)&&d.previousRating==null&&(!r.text?.trim()||r.text.trim()===ratingText450(d))&&!d.heading
  return !!knownState125(r.status)&&!r.text?.trim()&&(!d.heading||!!auto(e)?.on)&&(!auto(e)||auto(e).on)
 }
 const compatible=(a,b)=>{
  if(a.d!==b.d||scope(a)!==scope(b))return false
  const ba=batch(a),bb=batch(b)
  if(ba||bb)return !!ba&&ba===bb
  const x=minute(a),y=minute(b)
  return x!==null&&y!==null&&Math.abs(x-y)<=30
 }
 const sameScope=(r,s)=>{const a=r.rec.data||{},b=s.rec.data||{};return String(a.season||'')===String(b.season||'')&&ep(r)===ep(s)}
 const pair=(a,b)=>plain(a)&&plain(b)&&compatible(a,b)&&subject(a)===subject(b)&&rating(a)!==rating(b)&&normalize((rating(a)?b:a).rec.status)===states[1]&&sameScope(a,b)
 const collection=e=>{
  const m=e.x.m,primary=lookup(m.collection)
  if(primary?.m.type==='collection'&&profile(primary.m)===scope(e))return primary
  const links=extra22(m).map(a=>lookup(a.path)).filter(x=>x?.m.type==='collection'&&profile(x.m)===scope(e))
  return links.length===1?links[0]:null
 }
 const classify=e=>{
  if(!plain(e))return null
  const d=e.rec.data||{},m=e.x.m,kind=rating(e)?'rating':normalize(e.rec.status),number=ep(e),season=Number(d.season)
  const base=[scope(e),e.d,m.format],result=(type,key,id,ref)=>({type,key:JSON.stringify([...base,type,key,kind]),id,ref,kind})
  if(number&&Number.isInteger(season)&&season>0&&(rating(e)||[states[0],states[1]].includes(kind))){
   // Sessões de episódios podem completar a temporada no último evento.
   return {type:'episode',key:JSON.stringify([...base,'episode',subject(e),season,rating(e)?'rating':'progress']),id:number,season,ref:e.x,kind:rating(e)?'rating':'progress'}
  }
  if(Number.isInteger(season)&&season>0&&!number)return result('season',subject(e),season,e.x)
  const ed=d.edition700||m.edition700
  if(d.edition700&&m.work700&&kind===states[2])return result('edition',m.work700,ed,e.x)
  const c=collection(e)
  if(c)return result('collection',c.f.path,subject(e),c)
  if(ed&&m.work700&&kind===states[2])return result('edition',m.work700,ed,e.x)
  return null
 }
 const summarize=(rows,type,ref,kind,season)=>{
  const range=rows.every(e=>minute(e)!==null)?rows.map(e=>e.time).sort():[]
  const time=!range.length?'':range[0]===range.at(-1)?range[0]:range[0]+'–'+range.at(-1)
  return {deck1032:true,rows,type,ref,kind,season,d:rows[0].d,time,key:JSON.stringify(rows.map(e=>[subject(e),e.rec.data?.id||e.rec.index,e.d,e.time]))}
 }
 const out=[]
 for(let i=0;i<events.length;){
  const first=events[i],next=events[i+1]
  if(next&&pair(first,next)){out.push(summarize([first,next],'pair',first.x,'pair'));i+=2;continue}
  const spec=classify(first)
  if(!spec){out.push(first);i++;continue}
  const rows=[first],ids=new Set([spec.id])
  let j=i+1
  for(;j<events.length;j++){
   const e=events[j],s=classify(e)
   if(!s||s.key!==spec.key||ids.has(s.id)||!compatible(first,e))break
   // Não absorva uma conclusão/avaliação que constitui um par com o próximo evento.
   if(events[j+1]&&pair(e,events[j+1]))break
   rows.push(e);ids.add(s.id)
  }
  const min=batch(first)?2:3
  if(rows.length>=min)out.push(summarize(rows,spec.type,spec.ref,spec.kind,spec.season))
  else out.push(...rows)
  i=j
 }
 return out
}
function activityRecent1032(cards,limit){
 // Preserva a preferência antiga pelo evento mais recente de cada ficha, mas só depois de formar os baralhos.
 const seen=new Set(),out=[]
 for(const item of cards){
  const rows=item.deck1032?item.rows:[item],keys=rows.map(e=>e.x.f.path+(e.review?'#review':''))
  if(keys.every(k=>seen.has(k)))continue
  keys.forEach(k=>seen.add(k));out.push(item)
  if(out.length===limit)break
 }
 return out
}

// Automatic episode actions are already represented by the progress summary.
function episodeTimeline451(rec){
 const heading=rec?.data?.heading||'',match=/^(Assistido|Desmarcado) · T(\d+) Ep\. (\d+)$/.exec(heading)
 if(!match||rec.data.u!=='Episódios')return {inline:'',preview:heading}
 const duplicate=match[1]==='Assistido'&&Number(match[2])===Number(rec.data.season)&&Number(match[3])===Number(rec.data.n)
 return {inline:duplicate?'':heading,preview:''}
}
// Uma entrada na Cronologia é uma prévia, não uma segunda página de leitura.
function timelineExcerpt451(source){
 const lines=String(source??'').trim().split(/\r?\n/),prose=[]
 let tables=0,code=0,attachments=0,fence='',omitted=false
 const divider=line=>line.includes('|')&&line.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').every(cell=>/^\s*:?-{3,}:?\s*$/.test(cell))
 for(let i=0;i<lines.length;i++){
  const line=lines[i],marker=line.match(/^\s*(`{3,}|~{3,})/)
  if(fence){if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length)fence='';continue}
  if(marker){fence=marker[1];code++;continue}
  if(line.includes('|')&&divider(lines[i+1]||'')){
   tables++;i++
   while(lines[i+1]?.trim()&&lines[i+1].includes('|')&&!divider(lines[i+2]||''))i++
   continue
  }
  if(!line.trim()||/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line))continue
  const clean=line.replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g,()=>{attachments++;return ''}).trim()
  if(clean){
   if(prose.length<2&&prose.join('\n').length+clean.length<=1600)prose.push(clean)
   else omitted=true
  }
 }
 const text=prose.join('\n'),labels=[tables?tables+' '+(tables===1?'tabela':'tabelas'):'',code?code+' '+(code===1?'bloco de código':'blocos de código'):'',attachments?attachments+' '+(attachments===1?'anexo':'anexos'):''].filter(Boolean)
 const formatted=/[\r\n*_~`\[\]<>\\|$]|^(?:#{1,6}\s|[-+]\s|\d+[.)]\s)/.test(text)
 return {text,labels,omitted,formatted}
}
function timelinePreview451(host,source,render){
 const {text,labels,omitted,formatted}=timelineExcerpt451(source)
 if(!text&&!labels.length&&!omitted)return
 const summary=labels.join(' · ')
 if(!formatted||!render){
  const brief=[summary,text||(!summary&&omitted?'Entrada longa':'')].filter(Boolean).join(' · ')
  host.createEl('span',{cls:'timelineComment451 timelineCompact1036',text:brief+(omitted&&text?'…':'')})
  return
 }
 const block=host.createDiv({cls:'timelineComment451 timelineCompact1036 timelineFormatted1036'})
 if(summary)block.createEl('span',{cls:'timelineSummary1036',text:summary+' · '})
 const target=block.createDiv({cls:'timelineMarkdown1036'})
 return Promise.resolve().then(()=>render(target,text)).then(()=>{
  // A entrada inteira continua sendo o único alvo interativo da linha.
  for(const node of target.querySelectorAll('a,button,input,select,textarea,img,iframe,video,audio')){
   const label=node.textContent||node.getAttribute('alt')||node.getAttribute('aria-label')||'Anexo'
   node.replaceWith(target.ownerDocument.createTextNode(label))
  }
  if(!target.textContent.trim())target.setText('Abra a entrada para ler.')
  if(omitted)target.append('…')
 }).catch(()=>{target.empty();target.setText('Abra a entrada para ler o texto formatado.')})
}
const ratingHistoryCSS451=`
.ratingLog451.ph-event{--ratingInk451:#e1b767;padding:8px 10px!important;border-radius:7px!important;border:1px solid color-mix(in srgb,var(--ratingInk451) 32%,var(--background-modifier-border))!important;background:linear-gradient(105deg,color-mix(in srgb,var(--ratingInk451) 8%,var(--background-primary)),var(--background-primary) 73%)!important;min-width:0}
.ratingLog451>.p13-header{display:flex!important;align-items:center!important;gap:10px!important;min-width:0}
.ratingLog451 .ph-eventhead{display:flex!important;align-items:center!important;flex:1 1 auto!important;gap:6px!important;flex-wrap:wrap!important;min-width:0;max-height:none!important;overflow:visible!important}
.ratingLog451 .ph-eventhead>.ratingEventLabel451{color:var(--ratingInk451)!important;white-space:nowrap}
.ratingLog451 .ratingSeason451{font-size:11px;line-height:1.35;color:var(--text-muted);white-space:nowrap}
.ratingLog451 .ratingHistory451{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-left:auto;flex:0 0 auto;min-width:0;max-width:100%;flex-wrap:wrap}
.ratingLog451 .ratingValue451{display:flex;align-items:center;gap:5px;flex:none;white-space:nowrap;min-width:0;font-size:12px}
.ratingLog451 .ratingScore451{font-size:14px;line-height:1;font-weight:600;color:var(--ratingInk451)!important;font-variant-numeric:tabular-nums}
.ratingLog451 .ratingPrevious451 .ratingScore451{color:var(--text-muted)!important}
.ratingLog451 .ratingHistory451 .ph-stars{display:flex!important;align-items:center!important;justify-content:center;flex:none;gap:1px!important;margin:0!important;padding:0!important;line-height:1!important;min-height:0!important;height:16px!important;background:none!important;flex-wrap:nowrap!important;font-size:11px!important}
.ratingLog451 .ratingHistory451 .ph-stars>span{margin:0!important;flex:none;font-size:11px!important;align-self:center!important}
.ratingLog451 .ratingArrow451{display:inline-flex;align-items:center;justify-content:center;color:var(--text-muted);flex:none}
.ratingLog451 .ratingArrow451 svg{width:13px;height:13px}
.ratingLog451 .ratingNone451{font-size:12px;color:var(--text-muted);line-height:1.3}
.ratingLog451>.p13-header>button.ph-action{flex:0 0 auto;align-self:center}
.ratingLog451:is(:hover,:focus-within){border-color:color-mix(in srgb,var(--ratingInk451) 65%,var(--background-modifier-border))!important;box-shadow:0 2px 12px #e1b76712}
@media(max-width:560px){.ratingLog451 .ratingHistory451{margin-left:0;justify-content:flex-start;flex:0 1 auto}.ratingLog451>.p13-header{align-items:flex-start!important}}
/* Chronology: flow title, status, progress and short comments together.
   The clock is always reserved on the right; content wraps only when necessary. */
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:start!important;gap:0 9px!important;line-height:1.4!important;min-width:0}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451{grid-column:1;grid-row:1;display:block!important;min-width:0;line-height:1.4!important;overflow-wrap:anywhere;white-space:normal;text-align:left;margin:0!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>strong{font-size:13px!important;font-weight:600;white-space:normal!important;color:var(--text-normal)!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>small{display:inline!important;font-size:11px!important;color:var(--text-muted);white-space:normal!important;line-height:inherit!important;margin-left:6px}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>.timelineComment451{font-size:11px!important;line-height:inherit!important;color:var(--text-muted);white-space:pre-wrap!important;overflow-wrap:anywhere}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>time{grid-column:2;grid-row:1;white-space:nowrap;align-self:start;justify-self:end;line-height:1.7;margin:0!important}
/* 4.5.2 — event icon, text and controls share the same optical center. */
.ph-home.ph-home .updates650>button.activityRow452{--eventLine452:18px;display:grid!important;grid-template-columns:18px minmax(0,1fr)!important;align-items:center!important}
.ph-home.ph-home .updates650>button.activityRow452>.ph-icon{display:grid!important;place-items:center!important;align-self:center!important;justify-self:center!important;width:18px!important;height:18px!important;min-height:18px!important;max-height:18px!important;line-height:0!important;margin:0!important;padding:0!important;transform:none!important}
.ph-home.ph-home .updates650>button.activityRow452>.ph-icon svg{display:block!important;width:16px!important;height:16px!important;margin:0!important;padding:0!important;transform:none!important;vertical-align:middle!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451{align-items:center!important;align-self:center!important;line-height:var(--eventLine452)!important;margin-block:0!important;padding-block:0!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-start!important;gap:0 6px!important;line-height:var(--eventLine452)!important;min-height:var(--eventLine452)!important;align-self:center!important;padding-block:0!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>:is(strong,small,.timelineComment451){display:block!important;flex:0 1 auto!important;align-self:center!important;min-width:0!important;line-height:var(--eventLine452)!important;margin:0!important;padding-block:0!important;max-width:100%;white-space:normal!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>small{display:block!important;max-width:100%;margin-left:0!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>.timelineLine451>.timelineComment451{white-space:pre-wrap!important}
.ph-home.ph-home .updates650>button.activityRow452>.copy650.timelineCopy451>time{align-self:center!important;line-height:var(--eventLine452)!important;min-height:var(--eventLine452)!important;margin:0!important;padding:0!important}
.ph-home.ph-home .ph-events .p13-log{--eventLine452:18px}
.ph-home.ph-home .ph-events .p13-log>.p13-header{align-items:center!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>.ph-eventhead{align-items:center!important;align-self:center!important;line-height:var(--eventLine452)!important;min-height:var(--eventLine452)!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>.ph-eventhead>.ph-icon{display:grid!important;place-items:center!important;align-self:center!important;flex:0 0 18px!important;width:18px!important;height:18px!important;line-height:0!important;margin:0!important;padding:0!important;transform:none!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>.ph-eventhead>.ph-icon svg{display:block!important;width:18px!important;height:18px!important;margin:0!important;transform:none!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>.ph-eventhead>:is(span:not(.ph-icon),strong){display:inline-flex!important;align-items:center!important;align-self:center!important;line-height:var(--eventLine452)!important;min-height:var(--eventLine452)!important;margin-block:0!important;padding-block:0!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>.ph-eventhead>.ratingHistory451{align-items:center!important;align-self:center!important;min-height:var(--eventLine452)!important;line-height:var(--eventLine452)!important}
.ph-home.ph-home .ph-events .p13-log .ratingHistory451 .ratingValue451{align-items:center!important;line-height:var(--eventLine452)!important}
.ph-home.ph-home .ph-events .p13-log .ratingHistory451 .ratingScore451,.ph-home.ph-home .ph-events .p13-log .ratingHistory451 .ratingNone451{display:inline-flex!important;align-items:center!important;line-height:var(--eventLine452)!important}
.ph-home.ph-home .ph-events .p13-log .ratingHistory451 .ph-stars{height:var(--eventLine452)!important;align-items:center!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>button.ph-action{display:grid!important;place-items:center!important;align-self:center!important;line-height:0!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>button.ph-action>.ph-icon{display:grid!important;place-items:center!important;line-height:0!important;margin:0!important;padding:0!important}
.ph-home.ph-home .ph-events .p13-log>.p13-header>button.ph-action>.ph-icon svg{display:block!important;margin:0!important;transform:none!important}
/* Rating event editor: independent controls, responsive cards. */
.ratingEdit451.ph-form{display:flex;flex-direction:column;gap:12px}
.ratingEdit451 .ratingDates451{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:9px;align-items:stretch}
.ratingEdit451 .ratingDates451>label{min-width:0;display:flex;flex-direction:column;gap:5px}
.ratingEdit451 .ratingDates451>label>input{box-sizing:border-box;width:100%!important;min-width:0!important;min-height:36px!important}
.ratingEdit451 .ratingFooter451{margin-top:2px;display:flex!important;align-items:center;justify-content:flex-end;gap:6px;padding-top:11px!important}
.ratingEdit451 .ratingFooter451>.ratingDelete451{margin-right:auto!important;color:#ed8195!important;border-color:color-mix(in srgb,#ed8195 48%,var(--background-modifier-border))!important}
@media(max-width:350px){.ratingEdit451 .ratingDates451{grid-template-columns:minmax(0,1fr)}}
`
function ratingBlock450(day,time,previous,rating,season=null,id=null,episode530=null){
 const data={kind:'rating',...(episode530?{episode530}:{}),rating:rating??null,...(previous!==undefined?{previousRating:previous??null}:{}),...(season?{season}:{}),...(time?{time}:{}),...(id?{id}:{})}
 return block(day,'Avaliação',ratingText450(data),data)
}
function dateTime450(at=Date.now()){
 const d=new Date(at),p=n=>String(n).padStart(2,'0')
 if(!Number.isFinite(d.getTime()))return null
 return {day:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),time:p(d.getHours())+':'+p(d.getMinutes())}
}
function ratingChanges450(before,after){
 if(!after||after.phExample161)return []
 const rows=[]
 if(series(after.format)&&after.seasonRatings230!=null){
  const a=before&&series(before.format)?seasonScores230(before):{},b=seasonScores230(after)
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
   const old=before?baseline530(before,key):null,next=baseline530(after,key)
   if(old!==next)rows.push({previous:old,rating:next,season:Number(key)})
  }
 }else{
  const old=rating170(before?.rating)||null,next=rating170(after.rating)||null
  if(old!==next)rows.push({previous:old,rating:next,season:null})
 }
 return rows
}
function ratingLines450(before,after,at=Date.now(),consumptionBody=null){
 const d=dateTime450(at)
 const events=consumptionBody==null?[]:history(consumptionBody).filter(e=>e.status!==states[2]).sort(order)
 return ratingChanges450(before,after).map(r=>{
  const c=events.find(e=>!r.season||(e.data.season||null)===r.season)
  const stamp=c?{day:c.date,time:afterHistoryTime835(c.data.time)}:d
  return ratingBlock450(stamp.day,stamp.time,r.previous,r.rating,r.season)
 })
}
function appendHistory450(body,lines){
 if(!lines.length)return body
 return [body.trimEnd(),...(!/^## Histórico\s*$/m.test(body)?['## Histórico']:[]),...lines.map(l=>l.trimEnd())].filter(Boolean).join('\n\n')+'\n'
}
function appendRawHistory450(raw,lines){
 if(!lines.length)return raw
 const body=splitDoc(raw).body
 return raw.trimEnd()+'\n\n'+[...(!/^## Histórico\s*$/m.test(body)&&!/^### \d{4}-\d\d-\d\d · /m.test(body)?['## Histórico']:[]),...lines.map(l=>l.trimEnd())].join('\n\n')+'\n'
}
function withoutRatingEvents450(body){
 let next=body
 for(const e of ratingsInHistory450(body).reverse())next=next.slice(0,e.index)+next.slice(e.end)
 return next
}
function retainRatingBlocks450(body){
 return ratingsInHistory450(body).map(e=>body.slice(e.index,e.end).trimEnd())
}
function ratingStamp450(e){
 return Date.parse(e.date+'T'+(e.data.time||'00:00')+':00')
}
function updateRatingFromEvents450(m,body,season,ep){
 const entries=ratingsInHistory450(body).sort(order),latest=entries.find(e=>(e.data.season||null)===(season||null)&&(e.data.episode530||null)===(ep||null))
 if(series(m.format)&&season){
  if(!seasonStats174(m).rows.some(r=>r.id===season))return
  const a=m.episodeRatings530?.[season]
  if(a){
   if(ep){
    if(latest)a.custom[ep]=latest.data.rating
    else delete a.custom[ep]
   }else a.base=latest?.data.rating||null
   roll530(m)
  }else{
  const scores=seasonScores230(m)
  if(latest?.data.rating)scores[season]=latest.data.rating;else delete scores[season]
  m.seasonRatings230=scores;m.rating=seasonMean230(scores)
  }
 }else if(!series(m.format)||m.seasonRatings230==null)m.rating=latest?.data.rating??null
 const stamp=entries[0]&&ratingStamp450(entries[0])
 m.ratedAt625=m.rating&&Number.isFinite(stamp)?stamp:null
 if(Object.hasOwn(m,'affinityRatedAt312')){if(m.rating&&m.ratedAt625)m.affinityRatedAt312=m.ratedAt625;else delete m.affinityRatedAt312}
}
function editRatingEvent450(core,f,record){
 const d=new Modal(core.app),root=d.contentEl
 utility618(d);root.addClass('ph-form');root.addClass('ratingEdit451');d.modalEl.addClass('editScore520');d.titleEl.setText(record.data.episode530?'Editar Avaliação · '+episodeLabel530(record.data.season,record.data.episode530):record.data.season?'Editar Avaliação · Temporada '+record.data.season:'Editar Avaliação')
 const dates=root.createDiv({cls:'ratingDates451'}),day=formField(dates,'Data',record.date,null,'date'),time=formField(dates,'Hora',historyTime835(record.data.time,true),null,'time')
 const panels=root.createDiv({cls:'ratingPanels451'})
 const prior=panels.createDiv({cls:'ratingPanel451'});prior.createEl('small',{text:'Nota anterior'});const old=stars(prior,record.data.previousRating,true)
 const next=panels.createDiv({cls:'ratingPanel451 ratingNew451'});next.createEl('small',{text:'Nota registrada'});const score=stars(next,record.data.rating,true)
 const foot=root.createDiv({cls:'ph-foot ratingFooter451'});let busy=false
 const commit=async(remove=false)=>{
  if(busy)return
  if(!remove&&(!validLaunch(day.value)||day.value.length!==10||day.value>date()||!validHistoryTime835(time.value))){new Notice('Confira a data e o horário da avaliação.');return}
  if(remove&&!await ask(core.app,'Excluir Avaliação','Remover este evento? A nota atual será recalculada a partir dos registros restantes da mesma obra ou temporada.'))return
  busy=true
  try{
   await core.app.vault.process(f,raw=>{
    const {m,body}=splitDoc(raw),live=ratingsInHistory450(body).find(e=>e.data.id===record.data.id)
    if(!live||live.date!==record.date||live.raw!==record.raw)throw Error('A avaliação mudou. Reabra o histórico.')
    const line=remove?'':ratingBlock450(day.value,time.value,old(),score(),record.data.season,live.data.id,record.data.episode530)+'\n'
    const nextBody=body.slice(0,live.index)+line+body.slice(live.end)
    updateRatingFromEvents450(m,nextBody,record.data.season,record.data.episode530)
    return writeDoc(m,nextBody)
   })
   core.files1?.delete(f.path);core.refresh();d.close()
  }catch(e){new Notice(e.message);busy=false}
 }
 button(foot,'Excluir',()=>commit(true)).addClass('ratingDelete451');button(foot,'Cancelar',()=>d.close());button(foot,'Salvar',()=>commit(),true);d.open()
}

// Phantasmagoria 3.0 — controlled, cross-media themes.
const themePalette30=Object.freeze({'Ação':'#d68561','Aventura':'#79b5aa','Ciência':'#a4a8b2','Comédia':'#dac47b','Cotidiano':'#b9b49e','Distopia':'#a38b73','Drama':'#849dca','Erótico':'#ca709f','Existencial':'#a29bc5','Fantasia':'#8bbd88','Gótico':'#9b76b6','Grotesco':'#a1a36b','Histórico':'#c9ac81','Mistério':'#b29ad5','Mitologia':'#d1bd92','Romance':'#e19eac','Sci-Fi':'#79becf','Suspense':'#c6a170','Terror':'#ce626e','Curto':'#8dbbb8','Longo':'#b69ac9'})
const norm30=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const themeNames30=Object.keys(themePalette30),manualNames30=themeNames30.slice(0,-2)
const tag30=t=>'tema/'+norm30(t)
const themeName30=t=>themeNames30.find(n=>norm30(n)===norm30(t).replace(/^#?(tema\/)?/,''))
const tagList30=m=>Array.isArray(m?.tags)?m.tags:typeof m?.tags==='string'?m.tags.split(/[ ,]+/).filter(Boolean):[]
const rawManualThemes330=m=>manualNames30.filter(t=>tagList30(m).some(a=>String(a).replace(/^#/, '')===tag30(t))).slice(0,4)
const inherited330=Symbol('Temas Herdados')
const manualThemes30=m=>m?.[inherited330]?.themes??rawManualThemes330(m)
function collectionThemeMode330(m,members=[]){
 if(['shared','individual'].includes(m.themeMode))return m.themeMode
 if(categoryOf(m.format)!=='Quadrinhos'||/\b(antologia|antologias|coletanea|coletaneas|biblioteca|franquia|universo|contos|historias|oneshots|one shots|obras completas|obras de)\b/.test(norm30(m.title)))return 'individual'
 if(!members.length)return m.orderIndependent2100?'individual':'shared'
 const stems=members.map(x=>volume150(x.m.title||'').collection||(x.m.volume&&norm30(x.m.title)===norm30(m.title)?x.m.title:'')).map(norm30)
 if(members.length===1)return !stems[0]?'individual':'shared'
 const counts=new Map()
 for(const stem of stems)if(stem)counts.set(stem,(counts.get(stem)||0)+1)
 return Math.max(0,...counts.values())>=Math.ceil(members.length*2/3)?'shared':'individual'
}
const compositionCache352=new WeakMap()
function inferComposition352(m,members=[]){
 if(product570(m?.format))return 'independent'
 if(['serial','independent'].includes(m?.collectionMode))return m.collectionMode
 if(!m)return 'serial'
 const title=norm30(m.title),summary=norm30(m.summary)
 if(/\b(biblioteca|antologia|antologias|coletanea|coletaneas|linha editorial|colecao editorial|selo|catalogo|obras completas|obras de|contos|one shots|oneshots)\b/.test(title)||/\b(colecao editorial|linha editorial|obras independentes|titulos independentes|sem (uma )?sequencia|nao exigem (uma )?sequencia|agrupamento por autoria|reune obras independentes)\b/.test(summary))return 'independent'
 if(/\b(saga|trilogia|tetralogia|pentalogia|series|serie|franquia|ciclo|cronicas)\b/.test(title)||/\b(narrativa serializada|sequencia narrativa|historia continua)\b/.test(summary))return 'serial'
 const names=members.map(x=>norm30(x.m?.title)).filter(Boolean),stems=names.map(t=>norm30(volume150(t).collection||'')).filter(Boolean),counts=new Map()
 for(const stem of stems)counts.set(stem,(counts.get(stem)||0)+1)
 if(names.length&&Math.max(0,...counts.values())>=Math.ceil(names.length*2/3))return 'serial'
 if(m.themeMode==='shared')return 'serial'
 // Existing sequential franchises in audiovisual media and games keep their order.
 if(m.format&&!volumes22(m,[]))return 'serial'
 if(!m.format&&!title)return 'serial' // sparse legacy collections keep their existing order
 if(m.themeMode==='individual')return 'independent'
 if(norm30(m.format)==='manga'&&!names.length)return 'serial'
 if(categoryOf(m.format)==='Quadrinhos')return collectionThemeMode330(m,members)==='shared'||!title?'serial':'independent'
 // Named book collections with distinct titles are independent unless explicitly a saga.
 if(norm30(m.format)==='livro'||volumes22(m,[]))return 'independent'
 return 'serial'
}
function composition352(m,members=[]){
 return ['serial','independent'].includes(m?.collectionMode)?m.collectionMode:(m&&compositionCache352.get(m))||inferComposition352(m,members)
}
function compositionIndex352(works,groups){
 const byPath=new Map(groups.map(g=>[g.f.path,{g,members:[]}]))
 for(const w of works)if(w.m.type==='work'&&!w.m.phExample161)for(const path of paths222(w.m)){const entry=byPath.get(path);if(entry)entry.members.push(w)}
 for(const e of byPath.values())e.mode=composition352(e.g.m,e.members)
 return byPath
}
const serialPath352=(m,index)=>paths222(m).find(p=>index.get(p)?.mode==='serial')
const sample352=(x,index)=>serialPath352(x.m,index)||workId700(x)
function themeContext330(rows){
 const groups=new Map(),members=new Map()
 for(const x of rows)if(x.m.type==='collection')groups.set(x.f.path,{x,members:[]})
 for(const x of rows)if(x.m.type==='work')for(const path of paths222(x.m))if(groups.has(path))groups.get(path).members.push(x)
 for(const g of groups.values()){compositionCache352.set(g.x.m,inferComposition352(g.x.m,g.members.filter(x=>!x.m.phExample161)));g.mode=collectionThemeMode330(g.x.m,g.members);g.themes=rawManualThemes330(g.x.m);g.title=g.x.m.title||g.x.f.basename}
 return groups
}
function match501(m,themes){
 const stored=tagList30(m).map(t=>String(t).replace(/^#/,'')).filter(t=>/^tema\//i.test(t)&&!['tema/curto','tema/longo'].includes(t))
 return JSON.stringify(stored)===JSON.stringify(themes.map(tag30))
}
function sync501(m,themes){
 if(!themes.length||match501(m,themes))return false
 if(paths222(m).length!==1)throw Error('Revise os vínculos de '+m.title+' antes de sincronizar temas.')
 m.tags=[...tagList30(m).filter(t=>!/^#?tema\//i.test(t)||/^#?tema\/(curto|longo)$/i.test(t)),...themes.map(tag30)]
 return true
}
async function members501(v,path,members,themes){
 const changes=[]
 for(const x of members){
  if(match501(x.m,themes))continue
  const before=await v.read(x.f),m=splitDoc(before).m
  if(!['work','obra'].includes(m.type)||m.collection!==path||stamp22(m)!==stamp22(x.m))throw Error('Revise os vínculos e temas de '+x.f.basename+'.')
  if(sync501(m,themes))changes.push({path:x.f.path,before,after:updateText260(before,m),theme501:themes})
 }
 return changes
}
async function save501(core,f,before,after){
 const prior501=splitDoc(before).m,final501=splitDoc(after).m
 if(prior501.themeMode===final501.themeMode&&JSON.stringify(rawManualThemes330(prior501))===JSON.stringify(rawManualThemes330(final501)))return false
 const m=splitDoc(after).m,members=members22(core.rows(),f.path),themes=rawManualThemes330(m)
 if(collectionThemeMode330(m,members)!=='shared'||!themes.length)return false
 const changes=await members501(core.app.vault,f.path,members,themes)
 if(!changes.length)return false
 if(!await ask(core.app,'Sincronizar temas?',m.title+' · '+themes.join(', ')+' · substituir os temas de '+changes.length+' volume(s). É possível desfazer.'))throw Error('Alteração cancelada.')
 await commit260(core,[{path:f.path,before,after},...changes])
 return true
}
function batch501(local){
 const changes=new Map(),fields988=[]
 for(const j of local){
  const c=j.history460.change
  if(c.meta988){fields988.push(c);continue}
  if(changes.has(c.path)){
   const prior=changes.get(c.path)
   if(prior.before!==c.before||!!prior.release550===!!c.release550)throw Error('Correções repetidas na mesma ficha.')
   const [dates,h]=prior.release550?[prior,c]:[c,prior]
   const m=splitDoc(h.after).m,t=splitDoc(dates.after).m
   for(const k of ['release','seasonReleases320','episodeReleases'])if(Object.prototype.hasOwnProperty.call(t,k))m[k]=t[k]
   changes.set(c.path,{...h,after:updateText260(h.after,m)})
   continue
  }
  changes.set(c.path,c)
 }
 if(fields988.length)merge988(changes,fields988)
 for(const j of local)for(const c of j.history460.volumes||[]){
  const prior=changes.get(c.path)
  if(!prior){changes.set(c.path,c);continue}
  if(prior.before!==c.before||prior.theme501)throw Error('Conflito entre alterações. Reverifique o Diagnóstico.')
  const m=splitDoc(prior.after).m
  sync501(m,c.theme501)
  changes.set(c.path,{...prior,after:updateText260(prior.after,m),theme501:c.theme501})
 }
 return [...changes.values()]
}
// A ordem de gravação não altera a identidade dos temas manuais. Duplicatas,
// temas a mais e temas ausentes continuam exigindo conferência.
function divergentMembers811(members,themes){
 const expected=new Set(themes.map(tag30))
 return members.filter(({m})=>{
  const tags=tagList30(m).map(t=>String(t).replace(/^#/,'')).filter(t=>/^tema\//i.test(t)&&!/^tema\/(curto|longo)$/i.test(t))
  return tags.length!==expected.size||new Set(tags).size!==expected.size||tags.some(t=>!expected.has(t))
 })
}
function themeDivergence463(m,members){
 const canonical=rawManualThemes330(m)
 return canonical.length>0&&collectionThemeMode330(m,members)==='shared'&&divergentMembers811(members,canonical).length>0
}
// O índice do Obsidian pode refletir só parte de uma importação. Use os
// frontmatters que o próprio Diagnóstico leu nesta passagem, sem herança,
// campos semânticos ou textos dos volumes.
function indexThemeRow811(list,f,{m,raw}){
 if(m.phExample161)return
 if(m.type==='collection')list.push({m:{...m,title:m.title||m.titulo,format:format124(m.format||m.midia)},f,raw,source:m})
 else if(['work','obra'].includes(m.type)&&paths222(m).length)list.push({f,m:{type:'work',title:m.title||m.titulo,...snapshot22(m)}})
}
async function diagnoseThemes811(v,rows,warn,alive){
 for(const {x,members,mode,themes} of themeContext330(rows).values()){
  if(!alive())return
  const {m,f,raw:before}=x
  if(product570(m.format)||mode!=='shared')continue
  if(!themes.length){warn(f,'Sem temas');continue}
  const divergent=divergentMembers811(members,themes)
  if(!divergent.length)continue
  let plan
  if(inferComposition352(m,members)===inferComposition352({...m,themeMode:'shared'},members)){
   try{
    const volumes=await members501(v,f.path,divergent,themes)
    if(volumes.length)plan={theme500:true,volumes,before,after:m.themeMode==='shared'?before:updateText260(before,{...x.source,themeMode:'shared'}),details:['Sincronizar temas',themes.join(', '),'substituir temas em '+volumes.length+' de '+members.length+' volumes']}
   }catch{ /* vínculos ambíguos ou alterações posteriores exigem revisão */ }
  }
  if(alive())warn(f,'Temas divergentes da coleção',null,null,plan)
 }
}

function inheritedFor330(m,ctx){
 const path=paths222(m).find(p=>ctx.has(p)),g=ctx.get(path)
 return g?.mode==='shared'?{path,title:g.title,themes:g.themes}:null
}
function resolveThemes330(m,ctx){
 delete m[inherited330]
 if(m.type==='work'||m.type==='obra'){const info=inheritedFor330(m,ctx);if(info)m[inherited330]=info}
 return m
}

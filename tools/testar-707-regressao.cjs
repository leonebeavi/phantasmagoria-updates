'use strict'
// Run with node tools/testar-707-regressao.cjs path/to/main.js
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const previous=fs.readFileSync(path.join(__dirname,'testar-611-regressao.cjs'),'utf8')
const marker='const cases=String.raw`'
const cases=String.raw`
  await test('7.0.7 · Prévia por composição e mídia da capa',async()=>{
   const row=(format,title,type='work')=>({m:{format,title,type},f:{path:title+'.md'}})
   const group=row('Filme','Saga Exemplo','collection')
   const film=row('Filme','A Viagem'),manga=row('Mangá','Saga Exemplo Vol. 1'),comic=row('Quadrinho','Saga Exemplo Vol. 2')
   const members=[film,manga,comic],name=x=>x.m.title
   const preview=x=>memberTitle707(group,members,x,name)
   eq(preview(film),name(film),'movie saga')
   eq(preview(group),name(group),'custom art')
   group.m.collectionMode='serial'
   for(const item of [manga,comic,row('Webtoon','Parte 2'),row('Graphic novel','Parte 3')])eq(preview(item),name(group),'serialized comic')
   eq(preview(film),name(film),'mixed movie')
   group.m.collectionMode='independent'
   eq(preview(comic),name(comic),'independent comic')
   eq(preview(manga),name(manga),'independent manga')
   const legacy=row('Mangá','Exemplo','collection')
   const volumes=[1,2,3].map(i=>row('Mangá','Exemplo Vol. '+i))
   eq(memberTitle707(legacy,volumes,volumes[1],name),name(legacy),'legacy numbered manga')
   for(const cls of ['copy158','p11-grouphead']){
    const card=document.body.createEl('button'),follow=collectionTitle707(card,group,members,name)
    follow(film,false)
    const label=card.createDiv({cls}).createEl('strong',{text:name(group)})
    follow(film,true);eq(label.textContent,name(film),'enter')
    follow(comic,true);eq(label.textContent,name(comic),'advance')
    follow(film,false);eq(label.textContent,name(group),'leave')
    card.remove()
   }
  })

  await test('7.0.5 · Produtos com imagem na Estante e em Coleções',async()=>{
   const rows=[],make=(key,m)=>{const f=add(key+'.md',m,'');rows.push(f);return f}
   const root=document.body.createDiv({cls:'ph-home'}),original=app.metadataCache.getFirstLinkpathDest
   const d=Object.assign(Object.create(Diary.prototype),core,{rows:()=>core.rows().filter(x=>rows.includes(x.f)),size:100,settings:{groupShelf207:true,filters630:{mediaTabs21:true,shelf:'Todas'},motion700:false}})
   try{
    app.metadataCache.getFirstLinkpathDest=path=>path.startsWith('Mock705/')?{name:path.split('/')[1],extension:'png',path}:null
    for(const format of ['LEGO','Figures']){
     const g=make('Coleções/Linha '+format,{type:'collection',title:'Linha '+format,format,creator:'Exemplo',total:4,collectionMode:'independent'})
     for(const i of [1,2,3,4])make('Obras/Modelo '+format+i,{type:'work',format,title:'Modelo '+format+i,creator:'Exemplo',collection:g.path,volume:i,cover:'Mock705/'+format+i+'.png',status:states[2],productCode:'10'+i,wishlist:i>2,owned:i<=2,emptyHistory:true})
    }
    for(const tab of ['Estante','Coleções']){
     const panel={el:root,native:false,path:null,tab,sub:'Visão Geral',stack:[],limit:100}
     d.drawBody24(panel)
     const piles=root.querySelectorAll('.productStack574')
     eq(piles.length,2,tab+' · two groups')
     for(const pile of piles){
      const layers=pile.querySelectorAll('.ph-art')
      eq(layers.length,3,tab+' · three positions')
      eq(new Set(layers.map(x=>x.style.transform)).size,3,tab+' · distinct transforms')
      assert(layers.every(x=>x.querySelector('img')&&!x.hidden&&x.style.visibility!=='hidden'&&Number(x.style.opacity)>0),tab+' · visible layers')
      assert(+layers[0].style.opacity>+layers[1].style.opacity&&+layers[0].style.opacity>+layers[2].style.opacity,tab+' · front')
     }
     captureFixture('deck705'+(tab==='Estante'?'Shelf':'Groups'),root,root)
    }
   }finally{
    app.metadataCache.getFirstLinkpathDest=original
    clearTimeout(d.prefTimer30);root.remove();for(const f of rows)store.delete(f.path)
   }
  })

  await test('6.1.2 · Estante com filtros simultâneos e abertura da ficha',async()=>{
   const selected=[],make=(key,m)=>{const f=add(key+'.md',m,'');selected.push(f);return f}
   const g=make('Coleções/Grupo Teste',{type:'collection',title:'Grupo Teste',format:'Livro',total:3})
   const work=(volume,title,owned,status)=>make('Obras/'+title,{type:'work',title,format:'Livro',collection:g.path,volume,owned,wishlist:!owned,status})
   const done=work(1,'Volume Alpha',true,states[1]),pending=work(2,'Volume Beta',true,states[2]),wish=work(3,'Volume Delta',false,states[2])
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{rows:()=>core.rows().filter(x=>selected.includes(x.f)),size:100,settings:{groupShelf207:true,filters630:{mediaTabs21:true,shelf:'Livros'}}})
   let opened
   d.openNative=f=>{opened=f.path};d.draw=p=>d.drawBody24(p);d.drawBody24(p)
   const names=()=>[...root.querySelectorAll('.copy158 strong')].map(x=>x.textContent)
   const status=v=>change([...root.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')),v)
   const ownership=v=>change(root.querySelector('select.p8-Acervo'),v)
   const query=v=>change(root.querySelector('input.p9-search'),v)
   eq(names(),['Grupo Teste'],'full group')
   status(states[2]);eq(names(),['Grupo Teste'],'two pending')
   root.querySelector('.groupCard209').click();eq(opened,g.path,'open group')
   ownership('Tenho');eq(names(),['Volume Beta'],'intersection')
   assert(!root.querySelector('.groupCard209'),'no grouped card')
   root.querySelector('.poster158').click();eq(opened,pending.path,'open matching work')
   query('Alpha');eq(names(),[],'no false matches')
   query('');status(states[1]);eq(names(),['Volume Alpha'],'completed')
   ownership('Wishlist');eq(names(),[],'none in wishlist completed')
   status(states[2]);eq(names(),['Volume Delta'],'wishlist')
   ownership('Todos');query('Beta');eq(names(),['Volume Beta'],'search')
   query('');status('');eq(names(),['Grupo Teste'],'reset')
   clearTimeout(d.prefTimer30);root.remove();for(const f of selected)store.delete(f.path)
  })
  await test('6.1.2 · recorte sem alterar volumes, progresso ou capa original',async()=>{
   const group={m:{type:'collection',title:'Teste',total:9,coverMember273:'v1'},f:{path:'G'}}
   const vs=[1,4,9].map(volume=>({m:{type:'work',format:'Livro',collection:'G',volume,status:volume===9?states[2]:states[1],owned:true},f:{path:'v'+volume}}))
   const index=groups207(vs,()=>group),original=JSON.stringify([group,vs])
   const e=visibleGroups612([vs[2],vs[1]],index).get('G')
   eq(e.vs.map(x=>x.m.volume),[4,9],'order');eq(e.info209.ratio,.5,'partial progress')
   eq(collectionArt1715(e.group,e.vs,e.vs[0],()=>true).f.path,'v4','visible art')
   eq(visibleGroups612([],index).size,0,'empty');eq(visibleGroups612(vs,null),null,'disabled')
   eq(JSON.stringify([group,vs]),original,'no mutation')
  })
  await test('6.1.2 · diagnóstico interno',async()=>{const checks=selfCheck();console.log('internal',checks.length);eq(checks.filter(c=>!c[1]),[],'self check')})
`
if(previous.split(marker).length!==2)throw Error('Missing integration harness')
const additions=String.raw`
  {
   const example700={
  "schema":"phantasmagoria/2","op":"editions","id":"exemplo-obra-001","owner":"me",
  "add":{"works":[
    {"title":"O Jardim de Névoa","format":"Livro","owner":"me","releaseStatus":"released","publisher":"Editora Aurora","release":"2019","total":176,"stock":"owned","isbn":"9780000000019","source":"https://example.org/jardim-1"},
    {"title":"O Jardim de Névoa","format":"Livro","owner":"me","releaseStatus":"released","publisher":"Editora Granada","release":"2020","total":232,"stock":"wishlist","isbn":"9780000000026","source":"https://example.org/jardim-2"}
  ]},
  "rating":4,"representative":0,"readings":[{"id":"leitura-1","editions":[0],"status":"completed","consumedYear":2022}]
}

   const files=new Map(),savedAdapter=vault.adapter,savedDir=vault.configDir,savedTrash=vault.trash
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   vault.configDir='.obsidian';vault.trash=async f=>store.delete(f.path)
   const getRows=()=>core.rows().filter(x=>x.m.type==='work')
   const plan=async p=>plan260(core,JSON.stringify(p))
   const rejects=async fn=>{let caught=false;try{await fn()}catch{caught=true}assert(caught,'expected rejection')}
   let root,extra,work,refs
   await test('7.0 · duas fichas em um pacote, uma leitura e uma avaliação',async()=>{
    const z=await plan(example700)
    eq(z.changes.length,2,'change count');await apply260(core,z)
    const v=view700(getRows());eq([v.all.length,v.culture.length,v.bad.size],[2,1,0],'projection')
    root=v.sets[0].root;extra=v.sets[0].list[1];work=root.m.work700
    eq(v.all.map(x=>x.m.rating),[4,4],'shared rating')
    eq(extra.m.wishlist,true,'wishlist')
    eq(root.m.used700,[root.m.edition700],'read membership')
    const loading=await statsSummary31(v.culture,[],{read,range:'2022'})
    eq(loading.pages,176,'one length')
    eq(history(splitDoc(get(root.f).raw).body).filter(real700).length,1,'one record')
   })
   await test('7.0.6 · Título da edição em destaque na Estante sem alterar a capa favorita',async()=>{
    const host=document.body.createDiv({cls:'ph-home'}),p={el:host,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
    const rows=JSON.parse(JSON.stringify(getRows()))
    const first=rows.find(y=>y.m.hub700),second=rows.find(y=>!y.m.hub700)
    const last=JSON.parse(JSON.stringify(second))
    last.f.path='Obras/Terceira.md';last.m.edition700='terceira';first.m.hub700.push(last.m.edition700);rows.push(last)
    first.m.pin700=first.m.edition700
    delete first.m.cover
    second.m.title='Exemplo - Edição de Bolso';second.m.cover='Mock706/bolso.png'
    last.m.title='Exemplo - Edição Especial';last.m.cover='Mock706/especial.png'
    const cache=core.app.metadataCache,prior=cache.getFirstLinkpathDest
    const d=Object.assign(Object.create(Diary.prototype),core,{rows:()=>rows,size:100,settings:{filters630:{mediaTabs21:true,shelf:'Livros'}}})
    try{
     cache.getFirstLinkpathDest=path=>path.startsWith('Mock706/')?{name:path.split('/')[1],extension:'png',path}:null
     d.drawBody24(p)
     const card=host.querySelector('.poster158'),label=card.querySelector('.copy158 strong')
     eq(label.textContent,posterTitle21(displayTitle252(second)),'fallback title')
     const preview=editionTitle706(card,x=>posterTitle21(displayTitle252(x)))
     preview(last);eq(label.textContent,displayTitle252(last),'third title')
     preview(second);eq(label.textContent,displayTitle252(second),'original displayed title')
     eq(first.m.pin700,first.m.edition700,'favorite preserved')
    }finally{cache.getFirstLinkpathDest=prior;clearTimeout(d.prefTimer30);host.remove()}
   })

   await test('7.0 · reimportação idempotente e proteção de ID',async()=>{
    eq((await plan(example700)).changes.length,0,'same payload')
    await rejects(()=>plan({...example700,rating:5}))
    await rejects(()=>plan({...example700,id:'bad',readings:[{id:'new',editions:[4],status:'completed'}]}))
   })
   await test('7.0 · índice privado e exportação das sessões',async()=>{
    const out=JSON.parse(compact500(await exportRows503(vault,getRows()),core.settings))
    eq(out.identities700[0].work,work,'stable id')
    eq(out.identities700[0].events.length,1,'sessions')
    refs=out.identities700[0].editions.map(x=>x.ref)
    eq(new Set(refs).size,2,'individual refs')
   })
   await test('7.0 · Estante real, pilha, busca por ISBN e filtro de aquisição',async()=>{
    const host=document.body.createDiv({cls:'ph-home'}),p={el:host,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
    const d=Object.assign(Object.create(Diary.prototype),core,{size:100,settings:{filters630:{mediaTabs21:true,shelf:'Livros'}}})
    let opened
    d.openNative=f=>{opened=f.path};d.draw=p=>d.drawBody24(p);d.drawBody24(p)
    const cards=()=>[...host.querySelectorAll('.poster158')]
    eq(cards().length,1,'grouped')
    eq(host.querySelectorAll('.shelfSearch207 button').length,1,'clean toolbar')
    change(host.querySelector('select.p8-Acervo'),'Wishlist');cards()[0].click();eq(opened,extra.f.path,'wishlist')
    change([...host.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')),states[2]);eq(cards().length,0,'not pending')
    change([...host.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')),'')
    change(host.querySelector('select.p8-Acervo'),'Todos')
    change(host.querySelector('input.p9-search'),extra.m.isbn);cards()[0].click();eq(opened,extra.f.path,'ISBN')
    change(host.querySelector('input.p9-search'),'')
    d.settings.groupEditions700=false;d.drawBody24(p);eq(cards().length,2,'individual')
    p.path=extra.f.path;d.drawBody24(p);eq(host.querySelectorAll('.strip700 button').length,2,'switcher')
    eq(host.querySelectorAll('.compact703 small,.tools702').length,0,'compact editions');eq(host.querySelectorAll('.compact703').length,1,'edition strip')
    clearTimeout(d.prefTimer30);host.remove()
   })
   await test('7.0.4 · Paginação e preferência de capa',async()=>{
    const a={work700:'w',rev700:2,hub700:['a','b'],edition700:'a'},g={root:{f:{},m:a}}
    const data={edition700:'a',with700:['b'],n:400,total:400}
    const events=[{status:states[1],date:'2020-12-01',data}]
    const b={edition700:'b',total:400}
    eq(displayPages704(b,events),400,'shared completion')
    eq(displayPages704({...b,total:232},events),232,'local total')
    eq(displayPages704({...b,edition700:'c'},events),null,'unused')
    eq(displayPages704(b,[{...events[0],status:states[0]}]),null,'partial')
    const saved={...a},stub={app:{fileManager:{processFrontMatter:async(f,cb)=>cb(saved)}},refresh(){}}
    await favorite704(stub,g,'b');eq(saved.pin700,'b','favorite')
    await Promise.all([favorite704(stub,g,'a'),favorite704(stub,g,'b')]);eq(saved.pin700,'b','order')
    await favorite704(stub,g,null);eq(saved.pin700,undefined,'automatic')
    saved.rev700=3
    let blocked=false
    try{await favorite704(stub,g,'a')}catch{blocked=true}
    eq(blocked,true,'stale')
   })
   await test('7.0 · modelo de afinidade e cinco edições',async()=>{
    const list=getRows(),a=predictorData400(list,[],{}).samples.me
    eq(a.length,1,'one sample')
    const all=JSON.parse(JSON.stringify(list)),m=all.find(r=>r.m.hub700).m
    for(let i=0;i<3;i++){const key='copy'+i;m.hub700.push(key);all.push({f:{path:key},m:{...extra.m,edition700:key}})}
    eq(predictorData400(all,[],{}).samples.me.length,1,'five copies one sample')
    eq(collapse700(view700(all).all).length,1,'one card')
   })
   await test('7.0 · identidade estável após renomear, perfil isolado, sync incompleto',async()=>{
    const [a,b]=getRows()
    eq(index700([a]).bad.size,1,'incomplete')
    eq(index700([a,{...b,f:{path:'renamed'}}]).sets[0].id,work,'rename')
    eq(index700([a,{...b,m:{...b.m,partner240:true}}]).sets.length,0,'owner')
    eq(index700([a,{...b,m:{...b.m,rev700:'other'}}]).bad.size,2,'revision mismatch')
   })
   await test('7.0 · desvincular e desfazer preservando bytes',async()=>{
    const prior=getRows().map(x=>get(x.f).raw)
    const p={schema:schema500,op:'editions',id:'remove',owner:'me',refs:[refs[1]],unlink:true}
    const z=await plan(p);await apply260(core,z)
    eq(view700(getRows()).culture.length,2,'separate')
    eq((await plan(p)).changes.length,0,'idempotent unlink')
    await undo260(core);eq(getRows().map(x=>get(x.f).raw),prior,'exact restore')
   })
   await test('7.0 · leitura com várias edições, troca, posição inicial e releitura',async()=>{
    const entry=(read700,edition700,n,date,from700)=>({date,status:states[0],data:{read700,edition700,n,from700}})
    const rows=[entry('a','x',80,'2022-01-01'),entry('a','y',106,'2022-01-02'),entry('a','y',120,'2022-01-03'),entry('b','x',20,'2027-02-02')]
    eq(pages700(rows,e=>e.date.startsWith('2022')),94,'no artificial pages')
    eq(pages700(rows,e=>e.date.startsWith('2027')),20,'new run')
    rows[1].data.from700=100;eq(pages700(rows,()=>true),120,'explicit baseline')
   })
   await test('7.0 · conflitos, datas iguais, desvincular o membro principal',async()=>{
    const fixture=(n,rating)=>{const m={type:'work',format:'Livro',title:'Exemplo',rating,total:100,status:states[1],language:n?'pt':'en',translation700:'Tradução '+n}
     return {m,body:'## Histórico\n\n'+block('2022-05-02',states[1],'',{n:100}),f:{path:'v'+n}}}
    const vs=[fixture(0,4),fixture(1,5)]
    await rejects(()=>link700(vs,vs))
    link700(vs,vs,{resolve:true,rating:1});eq(vs[0].m.rating,5,'rating choice')
    eq(history(vs[0].body).length,2,'same day independent')
    const a=vs[0];transfer700(vs);unlink700(vs,a)
    eq(vs.map(x=>history(x.body).length),[1,1],'restored histories')
    const rows=[fixture(0,4),fixture(1,4)];link700(rows,rows,{same:true})
    eq(history(rows[0].body).length,1,'opt-in consolidation')
    unlink700(rows,rows[1]);eq(history(rows[1].body).length,1,'archive returned')
   })
   await test('7.0 · coleção, dois níveis de filtro e vínculos inválidos',async()=>{
    const list=getRows(),a=list.find(x=>x.m.hub700)
    a.m.collection='C';a.m.volume=1
    const group={f:{path:'C'},m:{type:'collection',title:'Grupo'}}
    const rows=view700([...list,group])
    eq(members22(rows.culture,'C').length,1,'single position')
    eq(collapse700(rows.all.filter(x=>x.m.wishlist))[0].f.path,extra.f.path,'filter before pin')
    eq(visibleGroups612(rows.culture,groups207(rows.culture,()=>group)).size,0,'one result')
    const bad=[{f:{path:'a'},m:{...a.m,volume:2}},a];await rejects(()=>checkSet700(bad,bad))
   })

   await test('7.0 · sessão real na segunda edição e paginação sem conversão',async()=>{
    const initial=get(root.f).raw,e=new Entry(core,'log',root.f)
    e.preferred700=extra.m.edition700;await e.open()
    assert(clicked(e,'Registrar'),'log not open '+notices.slice(-1))
    eq(+input(e,'Total de Páginas').value,232,'edition total')
    change(input(e,'Página'),120);change(input(e,'Página Inicial (opcional)'),106)
    change(input(e,'Situação'),states[0]);clicked(e,'Registrar').click()
    await wait(()=>!e.modalEl.isConnected,'session failed')
    const doc=splitDoc(get(root.f).raw),event=history(doc.body).sort(order)[0]
    eq(event.data.edition700,extra.m.edition700,'edition selected')
    eq(doc.m.total,176,'primary total');eq(doc.m.positions700[extra.m.edition700],120,'secondary position')
    eq(pages700(history(doc.body),()=>true),190,'increment only')
    get(root.f).raw=initial
   })
   await test('7.0 · edição editorial independente e rejeição de exclusão sem separação',async()=>{
    const before=get(extra.f).raw,original=splitDoc(before),e=new Entry(core,'work',extra.f)
    await e.open()
    assert(clicked(e,'Salvar'),'edit not open')
    change(input(e,'Tradução'),'Exemplo de tradução')
    clicked(e,'Salvar').click();await wait(()=>!e.modalEl.isConnected,'edit not saved')
    const updated=splitDoc(get(extra.f).raw)
    eq(updated.m.translation700,'Exemplo de tradução','editing')
    eq(updated.m.work700,original.m.work700,'identity kept')
    eq(updated.m.wishlist,true,'wishlist kept')
    get(extra.f).raw=before
    await rejects(()=>apply260(core,{changes:[{path:extra.f.path,before,after:null}]}))
   })
   await test('7.0 · anexar edição nova ao grupo, duas edições em uma leitura e reimportar',async()=>{
    const third={...example700.add.works[0],title:'Edição de bolso do Jardim',isbn:'9780000000033',total:320}
    const p={schema:schema500,op:'editions',owner:'me',id:'another',refs:[refs[0]],add:{works:[third]},readings:[{id:'second',status:'completed',editions:[0,1],finished:'2024-09-12'}]}
    const z=await plan(p);await apply260(core,z)
    const g=index700(getRows()).sets[0];eq(g.list.length,3,'new group')
    eq(g.root.m.used700.length,2,'participation')
    eq(history(splitDoc(get(root.f).raw).body).filter(real700).length,2,'one reread')
    eq((await plan(p)).changes.length,0,'reimport')
    await undo260(core);eq(getRows().length,2,'undo created')
   })
   await test('7.0 · fichas existentes, agrupamento sugerido, adesão manual e falha transacional',async()=>{
    const m={type:'work',format:'Livro',title:'O Exemplo',creator:'Ana Fictícia',status:states[2],emptyHistory:true}
    const a=add('Obras/Ex A.md',{...m,publisher:'A',owned:true}),b=add('Obras/Ex B.md',{...m,publisher:'B',wishlist:true})
    const both=getRows().filter(x=>[a,b].includes(x.f)),raw=both.map(x=>get(x.f).raw)
    eq(candidates700(both).pairs.length,1,'diagnosis')
    const p={schema:schema500,op:'editions',id:'existing',owner:'me',refs:both.map(x=>ref500(x.m,x.f,core.settings))}
    const z=await plan(p),process=vault.process
    let failed=false
    vault.process=async(f,fn)=>{if(!failed&&f===b){failed=true;throw Error('interrupted')}return process(f,fn)}
    try{await rejects(()=>apply260(core,z))}finally{vault.process=process}
    eq(both.map(x=>get(x.f).raw),raw,'rollback')
    const link=await plan(p);await apply260(core,link)
    eq(index700(getRows()).sets.length,2,'linked existing')
    await undo260(core);store.delete(a.path);store.delete(b.path)
   })

   vault.adapter=savedAdapter;vault.configDir=savedDir;vault.trash=savedTrash;store.clear()
  }

`
const suite=previous.replace(marker,()=>marker+cases).replace("eq(payload.version,'6.1.1','version')","eq(payload.version,'7.0.7','version')")
const fullSuite=suite.replace("const marker=",()=> "harness=harness.replace(/  await test[(]..ontrole compartilhado:/,found=>"+JSON.stringify(additions)+"+found)\nconst marker=")
vm.runInThisContext('(function(require,__dirname,__filename){'+fullSuite+'\n})',{filename:__filename})(require,__dirname,__filename)

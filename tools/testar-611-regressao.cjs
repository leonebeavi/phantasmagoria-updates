'use strict'
// Run the previous release's integration suite plus targeted tests using its synthetic Obsidian/DOM harness.
// No real vault or network access. Usage: node tools/testar-611-regressao.cjs CAMINHO_DO_MAIN_JS
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
let harness=fs.readFileSync(path.join(__dirname,'testar-460-regressao.cjs'),'utf8')
// Atualiza apenas as expectativas antigas do guia, sem alterar a suíte histórica em disco.
if(!harness.includes("eq(names(5),['Guia Avulsa'],'older serial volume cannot appear in another score')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(names(5),['Guia Avulsa'],'older serial volume cannot appear in another score')","eq(names(5),['Guia Série Vol. 1','Guia Avulsa'],'first score keeps its own representative')")
if(!harness.includes("eq(names(3.5),[],'former representative removed')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(names(3.5),[],'former representative removed')","eq(names(3.5),['Guia Série Vol. 2'],'new rating elsewhere does not remove this example')")
if(!harness.includes("composição e isolamento global de coleções"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("composição e isolamento global de coleções","composição e representação por faixa de avaliação")
if(!harness.includes("eq(names(5),[],'older serial member and partner do not appear')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(names(5),[],'older serial member and partner do not appear')","eq(names(5),['Antigo'],'other scores independent, partner excluded')")
if(!harness.includes("eq(names(1.5),[],'legacy member deduplicated across notes')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(names(1.5),[],'legacy member deduplicated across notes')","eq(names(1.5),['Legado 1'],'legacy score still represented')")
if(!harness.includes("eq(names(.5),[],'additional serial memberships recognized')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(names(.5),[],'additional serial memberships recognized')","eq(names(.5),['Complementar antigo'],'additional serial memberships per score')")
if(!harness.includes("eq(full.get(5),[],'older volume must not replace latest member excluded by score limit')"))throw Error('Teste anterior do guia não encontrado.')
harness=harness.replace("eq(full.get(5),[],'older volume must not replace latest member excluded by score limit')","eq(full.get(5).map(x=>x.f.path),['Antigo'],'a full bin does not suppress another score')")
harness=harness.replace("requestUrl:async()=>{throw Error('network disabled in fixture')}","requestUrl:async req=>{if(ctx.mock540)return ctx.mock540(req);throw Error('network disabled in fixture')}")
harness=harness.replace('setTimeout,clearTimeout,queueMicrotask','setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask')
const v503=harness.split('\n')
v503[1155]="   const copyButton=box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Copiar JSON');assert(copyButton,'copy action');navigator.clipboard.text=null;copyButton.click();await wait(()=>navigator.clipboard.text&&!copyButton.disabled,'copy automatically runs both methods without saving');assert(!exports.size,'copy does not save to vault');const copied=JSON.parse(navigator.clipboard.text);eq(copied.validation.grouped.n,10,'grouped copied');eq(copied.validation.chronological.n,5,'chronological copied');assert(!navigator.clipboard.text.includes('\\n'),'compact payload');await wait(()=>box.contentEl.textContent.includes('Simulações · Adaptativo'),'group validation completes')\n   assert(copyButton.classList.contains('affinityExport402')&&copyButton.title.includes('resumo'),'summary label')\n   assert(box.contentEl.textContent.includes('Amostras sem data')&&box.contentEl.textContent.includes('Obras sem temas')&&box.contentEl.textContent.includes('Obras sem autoria'),'coverage')\n   const full585=box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Copiar diagnóstico completo')\n   assert(full585.classList.contains('copyFull588')&&full585.querySelector('span').dataset.icon==='copy'&&full585.getAttribute('aria-labelledby')&&full585.title.includes('completo'),'full icon');navigator.clipboard.text=null;full585.click();await wait(()=>navigator.clipboard.text&&!full585.disabled,'copy details')\n   const details585=JSON.parse(navigator.clipboard.text)\n   assert(!exports.size&&!copied.samples&&details585.samples.length===10,'summary and full copy')"
v503[1159]="   assert(exportPath.startsWith('Sistema/Exportações/Phantasmagoria Diagnóstico Preditivo Meu Perfil ')&&exportPath.endsWith('.json'),'export path');eq(payload.schema,'phantasmagoria/affinity-diagnostic/1','schema');eq(payload.profile,'me','selected profile');eq(payload.version,'4.6.0','version');delete copied.generatedAt;delete payload.generatedAt;eq(copied,payload,'copy and export have identical diagnostic content')\n   delete details585.generatedAt;eq(details585,payload,'complete copy matches full export')"
v503[1156]="   assert(box.contentEl.textContent.includes('Erro absoluto médio'));captureFixture('affinityReport402',box.modalEl,box.modalEl)\n   eq(box.titleEl.textContent,'Diagnóstico Preditivo · '+VERSION140,'active plugin')\n   assert(!box.contentEl.querySelector('select'),'no dropdown');assert(!box.contentEl.querySelectorAll('button').some(b=>['Por Amostras','Cronológico'].includes(b.textContent)),'no method choice')"
v503[1167]="   const tap610=name=>box.contentEl.querySelectorAll('button').find(b=>b.textContent===name).click();tap610('Temas');assert(!box.contentEl.textContent.includes('Influência dos temas')&&box.contentEl.querySelector('.themeTable611'),'themes');captureFixture('themes610',box.modalEl,box.modalEl);tap610('Resumo')"
v503[1169]="   await wait(()=>box.contentEl.textContent.includes('Simulações · Adaptativo')&&!box.contentEl.querySelectorAll('button').find(b=>b.textContent==='Executar Validação').disabled,'unified validation');tap610('Desempenho');assert(box.contentEl.textContent.includes('Cronológico · 5')&&box.contentEl.textContent.includes('Por amostras · 10'),'two reports');captureFixture('models610',box.modalEl,box.modalEl);tap610('Recortes');tap610('Erros');tap610('Referência');assert(box.contentEl.textContent.includes('Maiores Erros · Híbrido'),'reference');captureFixture('ref610',box.modalEl,box.modalEl);tap610('?');const guide610box=modalList.at(-1);const search610=guide610box.contentEl.querySelector('input');search610.value='vies';search610.oninput();assert(guide610box.contentEl.textContent.includes('Viés'),'accent independent search');guide610box.close();tap610('Perfil Dela');assert(!box.contentEl.textContent.includes('Simulações · Adaptativo'),'separate profile validation')"

v503[582]="   eq(visible().length,24,'first page')\n   const exported580=()=>{root.querySelector('.export580').click();const dlg=modalList.at(-1),text=dlg.contentEl.querySelector('.list580').value;dlg.close();return text}\n   eq(exported580().split('• ').length-1,ranked.length,'all pages exported')"
v503[612]="   eq(visible().length,1,'media filter');assert(find('Compra'),'home snooze removed full result')\n   const one580=exported580()\n   assert(one580.includes('MANGÁS')&&one580.includes('Reco Compra')&&one580.includes('Afinidade '+purchasedBand)&&one580.split('• ').length===2,'filtered export')"
v503[162]="   const x=add('Obras/Mídia '+format+'.md',{type:'work',title:'Mídia '+format,format,creator:product570(format)?'Oficina Modelo':'',...(format==='LEGO'?{productCode:'0001',total:17}:{}),date:'2025-01-01',status:states[2],summary:'antes',...(format==='Jogo'?{platform:'Steam'}:{}),phExample161:true},'## Histórico')"
v503[922]="   eq(ratingScale447.map(r=>r[3]),[0,0,1,1,2,2,3,3].map(i=>affinityBands372[i][2]).concat(['#89898c','#89898c']),'paired guide palette')"
v503[923]="   eq(tier(.5).style.getPropertyValue('--ratingTone447'),'#89898c','red low')"
v503[679]="   const b=add('Obras/Fixture Histórico Ausente.md',{...film,title:'Fixture Histórico Ausente',status:states[1],date:'',emptyHistory:true,consumedYear:2022},'## Histórico\\n\\n'+note(4))"
v503[774]="   eq(result.completion,1,'dated');eq(result.ratingCount,0,'unknown rating timestamp')"
v503[775]="   eq(history(d.body).length,1,'one event')"
v503[641]="   eq(p.after,raw,'rating is not completion');eq(d.m.status,states[2],'pending retained')"
v503[642]="   eq(history(d.body).length,0,'no consumption');eq(ratingsInHistory450(d.body)[0].data.id,'rating-retro','rating retained')"
v503[644]="   assert(!older.date,'no invented historic day')"
v503[650]="   eq(historyPlan460(original,today).details,[],'no proposed repairs')"
v503[689]="   eq(alerts.length,1,'only missing dated consumption')"
v503[691]="   assert(!alerts.some(row=>row.textContent.includes('Pendente → Concluído')),'no completion by rating')"
v503[707]="   await wait(()=>history(splitDoc(get(b).raw).body).length===1,'history batch commit');eq(get(a).raw,before[0],'pending unchanged');assert(splitDoc(get(b).raw).m.date.startsWith('2022-'),'period')"
v503[710]="   eq(await undo260(core),1,'one correction in one undo');eq([a,b,c,d].map(f=>get(f).raw),before,'byte exact restore')"
v503[717]="   await test('5.0.3: avaliação importada sem consumo',async()=>{"
v503[720]="   eq(m.rating,3.5,'rating');assert(m.ratedAt625>0,'timestamp');eq(m.date,'','date');eq(m.status,states[2],'pending');eq(history(r.history261).length,0,'no completion');eq(ratingsInHistory450(r.history261).length,1,'rating event')"
v503[722]="   await test('5.0.3: avaliar manualmente preserva progresso',async()=>{"
v503[731]="   eq(d.m.status,states[0],'partial');eq(d.m.position,80,'page unchanged');eq(history(d.body).length,0,'no completion');eq(ratingsInHistory450(d.body).length,1,'rating')"
v503[732]="   const id=ratingsInHistory450(d.body)[0].data.id"
v503[733]="   await rate(4);d=splitDoc(get(f).raw);eq(history(d.body).length,0,'still no completion');eq(ratingsInHistory450(d.body)[0].data.id,id,'preserved ID')"
v503[734]="   eq(d.m.position,80,'rerating preserves position')"
v503[737]="   await test('5.0.3: avaliação de temporada sem marcar episódios',async()=>{"
v503[746]="   eq(ratingLines450(previous,d.m).length,1,'rating recorded')"
v503[747]="   eq(seasonStats174(d.m).rows.map(r=>r.n),[1,0,0],'untouched seasons');eq(d.m.status,states[0],'in progress')"
v503[749]="   eq(seasonStats174(d.m).n,1,'future season not filled')"
v503[752]="   await test('5.0.3: avaliação de jogos e situação explícita',async()=>{"
v503[754]="   const lines=ratingLines450({...m,rating:null},m)"
v503[755]="   eq(m.status,states[0],'game status');eq(m.position,40,'game progress preserved');eq(history(lines[0]).length,0,'no consumption')"
v503[1239]="   const modal=await exportCatalog352({...core,app:{...core.app,vault:v},rows:()=>rows,settings});assert(modal.contentEl.querySelector('textarea').value.includes('Mangá Fixture'));captureFixture('export352',modal.contentEl,modal.contentEl);clicked(modal,'Salvar JSON').click();await wait(()=>saved.size===3,'export modal json save');assert([...saved.keys()].some(x=>x.endsWith('.json')));clicked(modal,'TXT').click();assert(modal.contentEl.querySelector('textarea').value.startsWith('PHANTASMAGORIA'));clicked(modal,'Salvar TXT').click();await wait(()=>saved.size===4,'export modal txt save');modal.close()"
v503[540]=v503[540].replace("[3.64,'3.6','Baixa','#e28288']","[3.64,'3.6','Moderada','#e6b561'],[3.5,'3.5','Moderada','#e6b561'],[3.46,'3.5','Moderada','#e6b561'],[3.44,'3.4','Baixa','#e28288'],[3.4,'3.4','Baixa','#e28288']")
v503[1154]=v503[1154].replace('Amostras Independentes','Amostras independentes')
harness=v503.join('\n')
const marker='  return {tests,notices}'
if(harness.split(marker).length!==2)throw Error('Harness de integração incompatível.')
const cases=String.raw`
  const silent553=b=>!b.title&&!b.getAttribute('title')&&!b.getAttribute('aria-label')
  const name553=(host,b)=>String(b.getAttribute('aria-labelledby')||'').split(' ').map(id=>host.querySelectorAll('span').find(e=>e.id===id)?.textContent).join(' ')
  await test('5.0.3 · datas de consumo em ambos os formatos, sem alterar a ficha',async()=>{
   const m={type:'work',format:'Livro',title:'Exemplo de histórico',status:states[1],owner:'me'}
   const f={path:'Obras/Exemplo.md',basename:m.title,stat:{ctime:1}}
   const body='## Histórico\n\n'+block('2025-01-01',states[1],'',{id:'abc'})
   const rows=await exportRows503({cachedRead:async()=>writeDoc(m,body)},[{m,f}])
   eq(JSON.parse(compact500(rows,{})).profiles.me.works[0][17],'2025-01-01','compact')
   eq(JSON.parse(catalogSnapshot352(rows,{}).json).works[0].finished,'2025-01-01','full')
   eq(!!m.finished,false,'read only')
   eq(!!consumptionDates503({...m,status:states[0]},body).finished,false,'reopened')
   eq(!!consumptionDates503({...m,consumedYear:2024},body).finished,false,'different year')
   eq(!!consumptionDates503({...m,estimatedDate:true},body).finished,false,'estimate')
   eq(!!consumptionDates503(m,block('2025-02-01',states[1],'',{initial:true})).finished,false,'initial state')
  })
  await test('5.0.3 · cadastro com nota sem consumo ou dia fictício',async()=>{
   const defaults={format:'Livro',owner:'me',stock:'wishlist',releaseStatus:'released',source:'https://example.org/livro'}
   const p={schema:schema500,op:'add',defaults,columns:['title','rating'],rows:[['Romance Novo 503',4]]}
   const z=await plan260(core,JSON.stringify(p)),d=splitDoc(z.changes[0].after)
   eq([d.m.status,d.m.rating,!!d.m.date,history(d.body).length],['Pendente',4,false,0],'rating only')
  })
  await test('5.0.3 · edit e personal preservam livro e série em andamento',async()=>{
   for(const [format,position,props] of [['Livro',50,{total:250}],['Série',3,{season:1,seasons:{1:10,2:10},total:10,seasonPositions:{1:3,2:0}}]]){
    const title='Exemplo 503 '+format,path='Obras/'+title+'.md'
    add(path,{type:'work',format,title,position,status:states[0],...props},'## Histórico')
    for(const p of [{schema:schema500,op:'edit',format,owner:'me',columns:['title'],rows:[[title]],set:{rating:4}},{schema:schema260,personal:[{target:{kind:'work',title,owner:'me',format},set:{rating:4}}]}]){
     const z=await plan260(core,JSON.stringify(p)),m=splitDoc(z.changes[0].after).m
     eq([m.status,m.position,m.rating,!!m.seasonRatings230,!!m.finished],[states[0],position,4,false,false],format)
    }
    store.delete(path)
   }
  })
  await test('5.0.4 · mês no cadastro /1 e /2, período em edição e exportação',async()=>{
   const defaults={format:'Livro',owner:'me',stock:'wishlist',releaseStatus:'released',source:'https://example.org/livro',status:'completed',consumedMonth:'2024-02',release:'2024-02-28'}
   const title='Exemplo de data 504'
   const pkg={schema:schema500,op:'add',defaults,columns:['title'],rows:[[title]]}
   for(const p of [pkg,{schema:schema260,authors:[],collections:[],works:[{...defaults,title}]}]){
    const z=await plan260(core,JSON.stringify(p)),d=splitDoc(z.changes[0].after)
    assert(['2024-02-28','2024-02-29'].includes(d.m.date),'leap month')
    eq(consumptionDates503(d.m,d.body).finished,d.m.date,'export')
   }
   const path='Obras/'+title+'.md'
   add(path,{type:'work',format:'Livro',title,status:states[2],total:100},'## Histórico')
   for(const fields of [{consumedMonth:'2023-09'},{consumedYear:2022},{}]){
    const set={status:'completed',...fields}
    for(const p of [{schema:schema500,op:'edit',owner:'me',format:'Livro',columns:['title'],rows:[[title]],set},{schema:schema260,personal:[{target:{kind:'work',format:'Livro',title,owner:'me'},set}]}]){
     const z=await plan260(core,JSON.stringify(p)),d=splitDoc(z.changes[0].after)
     eq(history(d.body).length,1,'one event')
     assert(d.m.date.startsWith(String(fields.consumedMonth||fields.consumedYear||'20')),'within chosen period')
    }
   }
   store.delete(path)
  })
  await test('5.0.4 · datas válidas sem alterar progresso ou inferir consumo',async()=>{
   const today='2026-06-05',w={title:'Exemplo',format:'Livro',total:300,progress:{units:30},consumedMonth:'2026-06'}
   for(const status of ['paused','in_progress','abandoned']){
    const e=timeline262({...w,status},today)[0]
    assert(e.date>='2026-06-01'&&e.date<=today,'within known month')
    eq([e.n,e.status],[30,status],'progress')
   }
   for(const x of [{consumedMonth:'2024-13'},{consumedMonth:'2026-07'},{consumedYear:2025},{release:'2026-06-06'}]){
    let bad=false;try{timeline262({...w,...x},today)}catch{bad=true}assert(bad,'impossible date refused')
   }
   eq(timeline262({rating:5},today),[],'rating alone')
   const raw=writeDoc({type:'work',format:'Livro',title:'Exemplo',status:states[3],position:20,total:300,emptyHistory:true,consumedYear:2023},'## Histórico')
   const p=historyPlan460(raw,today),d=splitDoc(p.after)
   assert(d.m.date.startsWith('2023-'),'legacy year')
   eq([d.m.status,d.m.position],[states[3],20],'preserved')
   eq(historyPlan460(p.after,today).after,p.after,'idempotent')
  })
  await test('5.1 · ficha, afinidade, duração, foco, adiamento e proteção da edição',async()=>{
   const title='Amostra QA 510',path='Obras/'+title+'.md',f=add(path,{...base,title},hist)
   const before=get(f).raw,settings=core.settings
   core.settings={home291:{launch:{deferred:[{path:path+'#ph-launch:1',until:null},{path:path+'2#ph-launch:1',until:null}]}}}
   const e=await checkOpen('work',f),toggle=clicked(e,'Ações da obra')
   assert(toggle&&toggle.getAttribute('aria-expanded')==='false','collapsed initially')
   toggle.click()
   const run=async name=>{const b=clicked(e,name);assert(b,'missing control '+name);await b.onclick()}
   await run('Detalhes da afinidade')
   let box=modalList.at(-1);assert(box.titleEl.textContent.includes('Afinidade · '+title),'affinity details '+notices.slice(-1));box.close()
   await run('Duração audiovisual');box=modalList.at(-1);eq(box.titleEl.textContent,'Duração Audiovisual','duration');box.close()
   await run('Definir como foco');eq(core.settings.focus9,path,'focus')
   await run('Voltar ao foco automático');assert(!core.settings.focus9,'automatic')
   await run('Reativar em Lançamentos')
   eq(core.settings.home291.launch.deferred.map(x=>x.path),[path+'2#ph-launch:1'],'exact path only')
   const field=input(e,'Título');field.value='Não salvo'
   await run('Avaliar temporadas');assert(e.modalEl.isConnected&&field.value==='Não salvo','dirty guard')
   field.value=title
   await run('Avaliar temporadas');box=modalList.at(-1);eq(box.titleEl.textContent,'Avaliar Temporadas','saved version '+notices.slice(-1));box.close()
   eq(get(f).raw,before,'no silent writes')
   core.settings=settings;store.delete(path)
  })
  await test('5.1 · coleção sem contador, ações por perfil e proteção de preferências',async()=>{
   const f=add('Coleções/Teste510.md',{title:'Teste510',type:'collection',format:'Livro'},'')
   const e=await checkOpen('collection',f)
   clicked(e,'Ações da coleção').click()
   assert(!clicked(e,'Organizar obras'),'no empty batch')
   await clicked(e,'Publicação e consumo').onclick()
   const box=modalList.at(-1);eq(box.titleEl.textContent,'Publicação e Consumo','publication');box.close();e.close()
   const hidden=add('Obras/Oculta510.md',{type:'work',title:'Oculta510',format:'Filme',partner240:true,status:states[2]},'')
   const appCore={...core,settings:{focus9:'anterior'},save:async()=>false}
   let blocked=false;try{await setFocus510(appCore,'nova')}catch{blocked=true}
   assert(blocked&&appCore.settings.focus9==='anterior','focus rollback')
   const d=new Entry(appCore,'work',hidden);await d.open()
   clicked(d,'Ações da obra').click();assert(!clicked(d,'Detalhes da afinidade'),'hidden partner');d.close()
   store.delete(hidden.path);store.delete(f.path)
  })
  await test('5.1 · título opcional, revisita e fixação em novo registro',async()=>{
   const f=add('Obras/Log510.md',{type:'work',title:'Log510',format:'Filme',status:states[2],date:'2025-01-01'},'## Histórico')
   const e=await checkOpen('log',f),heading=input(e,'Título Opcional')
   assert(heading&&!heading.parentElement.parentElement.hidden,'title visible')
   change(heading,'Título de teste')
   clicked(e,'Revisita').click();clicked(e,'Fixar Registro').click()
   await save(e,'Registrar')
   const r=history(splitDoc(get(f).raw).body)[0]
   assert(r.repeat&&r.data.pin&&r.data.heading==='Título de teste','round trip');store.delete(f.path)
  })
  await test('5.2 · meias estrelas por ponteiro e teclado, limpar e pesos só na barra',async()=>{
   const host=document.body.createDiv(),read=stars(host,4,true),s=host.querySelectorAll('.score520 button')
   assert(!host.querySelector('select'),'duplicate select')
   eq(s.length,6,'five stars and clear')
   s[2].onclick({detail:1,clientX:5});eq(read(),2.5,'half')
   s[2].onkeydown({key:'ArrowRight',preventDefault(){}});eq(read(),3,'keyboard')
   s[5].click();eq(read(),null,'clear')
   s[4].click();eq(read(),5,'whole star')
   const panel=tasteWeightsPanel352(host,{...core,settings:{}},{})
   eq(panel.querySelectorAll('.weightBoundary354').length,3,'three boundaries')
   assert(!panel.querySelector('details')&&!panel.querySelector('.fine510'),'no second panel')
   host.remove()
  })
  await test('5.2 · página contínua, duas listas independentes e atalho antigo',async()=>{
   const body='## Histórico\n\n'+Array.from({length:17},(_,i)=>block('2025-01-'+String(i+1).padStart(2,'0'),states[0],'Evento '+i,{id:'qa520-'+i})).join('\n\n')
   const f=add('Obras/Amostra 520.md',{type:'work',title:'Amostra 520',format:'Livro',summary:'Apresentação de teste',review:'Teste de resenha',status:states[0],rating:3.5},body)
   const ns=Array.from({length:10},(_,i)=>add('Notas/Amostra 520 '+i+'.md',{type:'note',title:'Nota '+i,work:f.path,date:'2025-01-02',eventId:'qa520-16'},'Texto'))
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
   const d=Object.assign(Object.create(Diary.prototype),core),size=()=>[root.querySelectorAll('.workHistory520 .ph-event').length,root.querySelectorAll('.workNotes520 .ph-note-card').length]
   d.drawBody24(p)
   await wait(()=>root.querySelector('.workHistory520 .more254'),'first history '+root.querySelector('.workHistory520')?.textContent)
   eq(size(),[5,3],'preview')
   assert(root.querySelector('.reader17')&&!root.querySelector('.tab17'),'continuous')
   captureFixture('page520',root,root)
   await root.querySelector('.workNotes520 .more254').onclick();eq(size(),[5,9],'more notes')
   await root.querySelector('.workHistory520 .more254').onclick();eq(size(),[15,9],'more events')
   await root.querySelector('.workHistory520 .more254').onclick()
   await root.querySelector('.workNotes520 .more254').onclick()
   eq(size(),[17,10],'last pages')
   assert(!root.querySelector('.more254'),'no extra pager')
   delete p.work520;p.seek='qa520-0';p.sub='Histórico';d.drawBody24(p)
   await wait(()=>root.querySelector('.workHistory520 .v-highlight'),'deep link')
   eq(size(),[17,3],'old link')
   root.remove();for(const file of [f,...ns])store.delete(file.path)
  })
  await test('5.2 · avaliação única e ações sem perda de rascunho',async()=>{
   const f=add('Obras/Editor 520.md',{type:'work',title:'Editor 520',format:'Livro',status:states[2]},'')
   const before=get(f).raw
   rate625(core,f,splitDoc(before).m,false,null,'Editor 520')
   const modal=modalList.at(-1)
   assert(modal.contentEl.querySelector('.score520')&&!modal.contentEl.querySelector('select'),'one score')
   captureFixture('score520',modal.contentEl,modal.modalEl)
   clicked(modal,'Cancelar').click()
   const e=await checkOpen('work',f),field=input(e,'Título')
   field.value='Rascunho'
   captureFixture('editor520',e.contentEl,e.modalEl)
   clicked(e,'Ações da obra').click()
   assert(e.contentEl.querySelector('.closed520'),'form hidden')
   captureFixture('actions520',e.contentEl,e.modalEl)
   clicked(e,'Ficha').click()
   assert(!e.contentEl.querySelector('.closed520'),'form restored')
   eq(field.value,'Rascunho','draft');field.value='Editor 520';e.close();eq(get(f).raw,before,'no writes');store.delete(f.path)
  })
  await test('5.1 · desfazer e recuperar distinguem os dois históricos',async()=>{
   const files=new Map(),adapter={exists:async p=>files.has(p),read:async p=>files.get(p)}
   const d={...core,app:{...app,vault:{...vault,adapter,configDir:'.obsidian'}}}
   const {undo,pending}=txFiles260(d)
   files.set(log150(d),JSON.stringify({files:[{}]}));files.set(undo,'[]')
   for(const recover of [false,true]){
    if(recover)files.set(pending,'[]')
    const area=document.body.createDiv(),msg=area.createEl('span')
    quickTools260(d,area,{value:''},msg,()=>[],()=>{})
    await wait(()=>area.textContent.includes(recover?'Recuperar Importação':'Desfazer Última Importação')&&(recover||area.textContent.includes('Desfazer lote antigo')),'restore labels')
    eq(area.querySelectorAll('.transfer520 button').length,2,'transfer');eq(area.querySelectorAll('.manage520 button').length,3,'management');captureFixture('quick520',area,area)
    eq(area.textContent.includes('Desfazer lote antigo'),!recover,'recovery priority')
    area.remove()
   }
  })
  await test('5.1 · dados pessoais e correção direcionada usam a ficha aberta, inclusive homônimos',async()=>{
   const title='Homônimo 510',m={title,type:'work',format:'Filme',status:states[2],release:'2020-01-01'}
   const f=add('Obras/Homônimo A 510.md',m,'## Histórico'),other=add('Obras/Homônimo B 510.md',{...m,release:'2021-01-01'},'## Histórico')
   const original=[get(f).raw,get(other).raw],open=async()=>{
    const editor=await checkOpen('work',f)
    clicked(editor,'Ações da obra').click()
    return editor
   }
   let e=await open()
   const old=core.settings.stars12
   await clicked(e,'Adicionar aos favoritos').onclick()
   assert(core.settings.stars12.some(([path,k])=>path===f.path&&k==='work'),'favorite exact path')
   await clicked(e,'Remover dos favoritos').onclick();core.settings.stars12=old
   await clicked(e,'Dados pessoais e datas').onclick()
   let box=modalList.at(-1)
   assert(box.contentEl.querySelectorAll('.batch-list280 label').length===1,'personal scoped')
   const control=name=>box.contentEl.querySelector('[data-ph-field="'+name+'"]')
   change(control('Consumo'),'completed')
   change(control('Período de consumo sem dia exato'),'2023-02')
   clicked(box,'Copiar Pedido').click()
   await wait(()=>navigator.clipboard.text.includes('2023-02'),'period included '+box.contentEl.querySelector('.batch-feedback294').textContent)
   assert(navigator.clipboard.text.includes('consumedMonth')&&navigator.clipboard.text.includes('2020-01-01')&&!navigator.clipboard.text.includes('2021-01-01'),'right edition')
   box.close()
   e=await open();await clicked(e,'Corrigir metadados').onclick()
   box=modalList.at(-1)
   eq(box.contentEl.querySelectorAll('.works261 label').length,1,'metadata scoped')
   assert(box.contentEl.querySelector('.works261 input').checked,'selected')
   box.close()
   eq([get(f).raw,get(other).raw],original,'no side effects')
   store.delete(f.path);store.delete(other.path)
  })
  await test('5.1 · contraste das listas, grupos, item selecionado e cores do sistema',async()=>{
   const luminance=hex=>{
    assert(/^#[a-f\d]{6}$/i.test(hex),'opaque RGB')
    const values=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
    return values[0]*.2126+values[1]*.7152+values[2]*.0722
   }
   for(const mode of ['light','dark']){
    const rule=selectCSS510.split('\n').find(s=>s.includes('color-scheme:'+mode+'!important'))
    const tones=Object.fromEntries([...rule.matchAll(/--pd-popup-(\w+):(#[a-f0-9]{6})/ig)].map(m=>[m[1],luminance(m[2])]))
    for(const [a,b] of [['fg','bg'],['muted','bg'],['selected','active']]){
     const ratio=(Math.max(tones[a],tones[b])+.05)/(Math.min(tones[a],tones[b])+.05)
     assert(ratio>=4.5,mode+' contrast '+a+' '+ratio)
    }
   }
   for(const name of ['.ph-home','.ph-form','.ph-form-modal','.ph-util618','.seasonEditor323'])assert(selectScope510.includes(name),'scope '+name)
   for(const css of ['option,optgroup','-webkit-text-fill-color:currentColor','option:checked','forced-colors:active','HighlightText','color-scheme:dark','color-scheme:light'])assert(selectCSS510.includes(css),'popup CSS '+css)
   assert(selectCSS510.split('\n').every(line=>line.includes(selectScope510)),'no global select override')
  })
  await test('5.2 · textos longos, resenha e notas vinculadas',async()=>{
   const text='Detalhes da amostra. '.repeat(35)+'Fim do relato.'
   const f=add('Obras/Texto 520.md',{type:'work',title:'Texto 520',format:'Filme',status:states[1],review:'Resenha de teste'},'## Histórico\n\n'+block('2025-02-02',states[1],text,{id:'e520'}))
   const note=add('Notas/Texto 520.md',{title:'Nota longa',type:'thought',eventId:'e520',date:'2025-02-02',work:f.path},text)
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',sub:'Resenha',seek:'review',stack:[],limit:5}
   const d=Object.assign(Object.create(Diary.prototype),core)
   d.drawBody24(p)
   assert(root.querySelector('.reader17.v-highlight'),'review location')
   await wait(()=>root.querySelectorAll('.read654').length===2,'long notes and events')
   for(const key of ['.workHistory520','.workNotes520']){
    const zone=root.querySelector(key)
    assert(!zone.querySelector('.more254'),'short list')
    assert(!zone.textContent.includes('Fim do relato.'),'preview')
    p.hold24={pending:0}
    await zone.querySelector('.read654').onclick({stopPropagation(){},detail:1})
    assert(zone.textContent.includes('Fim do relato.'),'full text')
   }
   root.remove();store.delete(f.path);store.delete(note.path)
  })
  await test('5.2 · obra vazia e coleção, ações acessíveis sem abas de leitura',async()=>{
   const f=add('Obras/Vazia 520.md',{type:'work',title:'Vazia 520',format:'Jogo',status:states[2]},'')
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',sub:'Visão Geral',stack:[],limit:5}
   const d=Object.assign(Object.create(Diary.prototype),core);d.drawBody24(p)
   await wait(()=>!root.querySelector('.workHistory520'),'empty history')
   eq(root.querySelectorAll('.section520').length,0,'empty sections omitted')
   assert(!root.querySelector('.tab17')&&!root.querySelector('.more254'),'no tabs or extra controls')
   eq(root.querySelectorAll('.workShortcut521').length,3,'actions')
   for(const key of ['list-plus','sticky-note','feather'])assert(root.querySelector('.workShortcut521 [data-icon="'+key+'"]'),'shortcut '+key)
   assert(!root.querySelector('.workBar520 [data-icon="plus"]'),'no generic plus')
   assert(!root.querySelector('.workNotes520')&&!root.querySelector('.reader17'),'no placeholders')
   assert(root.querySelectorAll('.workShortcut521').every(b=>silent553(b)&&name553(root,b)),'shortcuts')
   captureFixture('empty521',root,root)
   const b=root.querySelector('.workShortcut521 [data-icon="sticky-note"]').parentElement
   b.click();eq(modalList.at(-1).titleEl.textContent,'Novo Registro','first note');modalList.at(-1).close()
   root.remove();store.delete(f.path)
   const g=add('Coleções/Amostra 520.md',{type:'collection',format:'Livro',title:'Coleção de teste'},'')
   const e=await checkOpen('collection',g)
   captureFixture('collection520',e.contentEl,e.modalEl)
   clicked(e,'Ações da coleção').click()
   assert(clicked(e,'Publicação e consumo')&&clicked(e,'Corrigir metadados'),'collection controls')
   clicked(e,'Ficha').click()
   assert(!e.contentEl.querySelector('.closed520'),'form restored');e.close();store.delete(g.path)
  })
  await test('5.2.1 · seções independentes e histórico somente com datas',async()=>{
   for(const key of ['started','review','rating','note']){
    const f=add('Obras/Única '+key+'.md',{title:'Única '+key,type:'work',format:'Livro',status:states[2],...(key==='started'?{started:'2025-03-01'}:{review:key==='review'?'Resenha':'   '})},key==='rating'?'## Histórico\n\n'+ratingBlock450('2025-03-01','',null,4):'')
    const n=key==='note'&&add('Notas/Única.md',{type:'quote',title:'Amostra',work:f.path,date:'2025-03-01'},'Texto')
    const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',stack:[],limit:5}
    Object.assign(Object.create(Diary.prototype),core).drawBody24(p)
    await wait(()=>!root.querySelector('.workHistory520')||root.querySelector('.workHistory520 .p7-by')||root.querySelector('.ratingLog451'),'history resolved')
    eq(root.querySelectorAll('.section520').length,1,key)
    assert(root.querySelector('.section520').textContent.includes(key==='review'?'RESENHA':key==='note'?'ANOTAÇÕES':'HISTÓRICO'),'section name')
    if(key==='rating')assert(root.querySelector('.section520 [data-icon="list-plus"]'),'history icon')
    root.remove();store.delete(f.path);if(n)store.delete(n.path)
   }
  })
  await test('5.2.1 · omitir temporada provisória e preservar temporada anunciada',async()=>{
   for(const announced of [false,true]){
    const f=add('Obras/Série 521.md',{title:'Série 521',type:'work',format:'Anime',status:states[2],season:1,...(announced?{seasonReleaseStatus320:{1:'announced'}}:{})},'')
    const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',stack:[],limit:5}
    Object.assign(Object.create(Diary.prototype),core).drawBody24(p)
    await wait(()=>!root.querySelector('.workHistory520'),'resolved')
    eq(!!root.querySelector('.seasons17'),announced,'season')
    if(announced)assert(root.querySelector('.seasonCard230'),'announced card')
    else{
     const e=await checkOpen('work',f);clicked(e,'Ações da obra').click()
     assert(clicked(e,'Adicionar temporada')&&clicked(e,'Buscar temporadas e episódios'),'season tools');e.close()
    }
    root.remove();store.delete(f.path)
   }
  })
  const series530=(name,props={},body='')=>add('Obras/'+name+'.md',{type:'work',title:name,format:'Anime',status:states[2],season:1,total:4,seasons:{1:4},...props},body)
  const inspect530=f=>splitDoc(get(f).raw)
  await test('5.3 · círculo sem título, lacunas, desfazer e estatísticas',async()=>{
   const f=series530('Lacunas')
   await toggle22(core,f,1,3,true)
   let d=inspect530(f),h=history(d.body)
   eq(h.length,1,'one event');assert(!h[0].data.heading,'no heading');eq(epMark530(h[0].data),'T1 · Ep. 3','real episode')
   await toggle22(core,f,1,1,true);await toggle22(core,f,1,3,false)
   d=inspect530(f);h=history(d.body)
   eq(h.length,1,'one left');eq(d.m.checked22[1],[1],'actual checked');eq(h[0].data.episode530,1,'surviving mark')
   eq(h[0].data.checked22,[1],'replay after removal')
   eq(statsProgress31(h,()=>true).episodes,1,'first explicit episode')
   await toggle22(core,f,1,1,false)
   d=inspect530(f);eq(history(d.body).length,0,'no inverse log');eq(d.m.status,states[2],'back to pending')
   store.delete(f.path)
  })
  await test('5.3 · herança congelada, meia estrela, médias iguais por temporada e histórico',async()=>{
   const f=series530('Médias',{status:states[0],position:2,checked22:{1:[1,3]},seasonPositions:{1:2,2:1},seasons:{1:4,2:2},seasonRatings230:{1:4,2:2},rating:3})
   await toggle22(core,f,1,2,true)
   let d=inspect530(f)
   eq([1,2,3,4].map(i=>grade530(d.m,1,i)),[4,null,4,null],'new episode blank')
   const prior=history(d.body)
   rateEpisode530(core,f,d.m,1,2)
   let dlg=modalList.at(-1)
   dlg.contentEl.querySelectorAll('.ph-stars button')[4].onclick({detail:1,clientX:3});await save(dlg)
   d=inspect530(f)
   eq(d.m.seasonRatings230[1],12.5/3,'exact mean')
   eq(d.m.rating,(12.5/3+2)/2,'unweighted seasons')
   eq(history(d.body).map(x=>[x.data,x.text,x.date]),prior.map(x=>[x.data,x.text,x.date]),'rating only')
   eq(historyIntegrity460(d.m,d.body),[],'diagnostic')
   const event=ratingsInHistory450(d.body)[0];eq(event.data.episode530,2,'episode stored')
   editRatingEvent450(core,f,event);dlg=modalList.at(-1)
   dlg.contentEl.querySelectorAll('.ph-stars')[1].querySelectorAll('button')[0].click();await save(dlg)
   d=inspect530(f);eq(d.m.rating,2.5,'edited mean')
   await toggle22(core,f,1,2,false);d=inspect530(f)
   eq(d.m.rating,3,'unseen excluded');eq(history(d.body).length,0,'removed just mark');eq(ratingsInHistory450(d.body).length,1,'retained rating')
   await toggle22(core,f,1,2,true);eq(inspect530(f).m.rating,2.5,'own rating returns')
   store.delete(f.path)
  })
  await test('5.3 · nota geral antiga, episódios futuros, progresso parcial e lote',async()=>{
   const m={format:'Série',type:'work',rating:4.5,seasons:{1:2,2:4},seasonPositions:{1:2,2:1},status:states[0]}
   putEpisode530(m,2,1,2.5)
   eq([m.rating,grade530(m,1,1),grade530(m,2,2)],[3.5,4.5,null],'old rating')
   let refused=false;try{putEpisode530(m,2,2,4)}catch{refused=true}
   assert(refused,'unseen refused');putRatings230(m,[[2,5]])
   eq(grade530(m,2,1),2.5,'individual wins');eq(m.rating,3.5,'mean preserved')
   putEpisode530(m,2,1,null);eq(m.rating,4.5,'unrated season excluded')
  })
  await test('5.3 · limpeza seletiva de pares antigos e proteção de texto e vínculos',async()=>{
   const make=(id,on,text='')=>block('2025-01-02',on?states[0]:states[2],text,{id,season:1,n:on?1:0,total:4,u:'Episódios',checked22:on?[2]:[],heading:(on?'Assistido':'Desmarcado')+' · T1 Ep. 2'})
   const f=series530('Reversão',{},make('a',true)+make('b',false)),raw=get(f).raw
   assert(!compactLegacy530(raw,new Set(['a'])),'link protected')
   const plan=compactLegacy530(raw,new Set())
   eq(history(splitDoc(plan.after).body).length,0,'preview');eq(get(f).raw,raw,'no writes')
   assert(!compactLegacy530(writeDoc(inspect530(f).m,make('a',true,'Comentário')+make('b',false)),new Set()),'comment protected')
   store.delete(f.path)
  })
  await test('5.3 · conclusão automática, desmarcar, pausa e abandono',async()=>{
   for(const status of [states[2],states[3],states[4]]){
    const f=series530('Estado',{status,total:2,seasons:{1:2}})
    await toggle22(core,f,1,1,true)
    eq(inspect530(f).m.status,status===states[2]?states[0]:status,'partial')
    if(status===states[2]){
     await toggle22(core,f,1,2,true);eq(inspect530(f).m.status,states[1],'complete without rating')
     await toggle22(core,f,1,2,false);eq(inspect530(f).m.status,states[0],'reopen')
    }
    await toggle22(core,f,1,1,false);eq(inspect530(f).m.status,status,'restore');store.delete(f.path)
   }
  })
  await test('5.3 · estrelas na lista, exportação, troca de nota em lote e ação do editor',async()=>{
   const f=series530('Amostra de episódio',{status:states[0],position:2,seasonPositions:{1:2},seasonRatings230:{1:4},rating:4,episodeNames:{1:{1:'Início',2:'Um episódio com nome extenso para testar o espaço disponível'}},episodeReleases:{1:{1:'2024-01-01',2:'2024-01-08',3:'2024-01-15',4:'2024-01-22'}}})
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',stack:[],limit:5}
   const d=Object.assign(Object.create(Diary.prototype),core)
   d.drawBody24(p)
   await wait(()=>root.querySelector('.season17'),'seasons')
   const card=root.querySelector('.season17');card.open=true;card.ontoggle()
   const buttons=root.querySelectorAll('.scoreEpisode530')
   eq(buttons.length,2,'only seen episodes')
   const row531=root.querySelector('.scored530');assert(row531.children.indexOf(buttons[0])<row531.children.indexOf(row531.querySelector('.episodeDate322')),'score before date')
   assert(buttons.every(b=>silent553(b)&&name553(root,b).includes('Avaliar')),'episode names')
   captureFixture('episodes530',root,root)
   buttons[0].onclick({stopPropagation(){}})
   let dlg=modalList.at(-1)
   eq(dlg.titleEl.textContent,'Avaliar Episódio','inline rating')
   dlg.contentEl.querySelectorAll('.ph-stars button')[4].click();await save(dlg)
   let m=inspect530(f).m
   eq(m.rating,4.5,'individual')
   rateSeasons230(core,f,m,1);dlg=modalList.at(-1)
   dlg.contentEl.querySelectorAll('.ph-stars button')[2].click();await save(dlg)
   const doc=inspect530(f);m=doc.m
   eq([grade530(m,1,1),grade530(m,1,2),m.rating],[5,3,4],'custom before bulk')
   eq(ratingsInHistory450(doc.body).length,2,'two different rating events')
   eq(historyIntegrity460(m,doc.body),[],'no false mismatch')
   const snapshot=JSON.parse(catalogSnapshot352([{f,m}]).json)
   eq(snapshot.works[0].seasons[0].episodes.map(e=>e.rating||null),[5,3,null,null],'export')
   const e=await checkOpen('work',f);clicked(e,'Ações da obra').click()
   await clicked(e,'Avaliar episódios').onclick()
   dlg=modalList.at(-1);eq(dlg.contentEl.querySelectorAll('option').length,2,'picker');dlg.close()
   root.remove();store.delete(f.path)
  })
  await test('5.3 · desmarcar preserva a anotação vinculada e seu registro',async()=>{
   const f=series530('Vínculo')
   await toggle22(core,f,1,1,true)
   const eventId=history(inspect530(f).body)[0].data.id
   assert(eventId,'id')
   const note=add('Notas/Teste 530.md',{type:'note',title:'Texto',work:f.path,eventId,date:'2025-01-02'},'Texto vinculado')
   const before=get(note).raw
   await toggle22(core,f,1,1,false)
   const d=inspect530(f)
   eq(history(d.body).map(x=>x.data.id),[eventId],'linked entry')
   eq(get(note).raw,before,'unchanged note')
   eq(d.m.position,0,'progress')
   store.delete(note.path);store.delete(f.path)
  })
  await test('5.3.1 · uma obra com várias notas, duas temporadas e média fora da escala',async()=>{
   const f=series530('Fração',{status:states[0],position:2,seasonPositions:{1:2,2:1},seasons:{1:4,2:2}})
   const m=inspect530(f).m
   putEpisode530(m,1,1,3);putEpisode530(m,1,2,4);putEpisode530(m,2,1,4)
   eq(m.rating,3.75,'unweighted seasons')
   const x={m,f},rows=[x,{m,f}],read=async()=>writeDoc(m,ratingBlock450('2025-01-01','16:00',null,3,1,null,1)+ratingBlock450('2025-01-02','16:00',null,4,1,null,2))
   const d=await statsSummary31(rows,[],{read})
   eq(d.ratings,[3.75],'single exact mean');eq(d.count,0,'ratings are not activity')
   eq(statsRatingRows312(d.rated,[],'media').map(a=>[a.value,a.n]),[[3.75,1]],'media')
   const a=predictorData400(rows,[]).samples
   eq(a.me.map(v=>[v.rating,v.rows.length]),[[3.75,1]],'one sample');eq(a.partner.length,0,'isolated')
   const bins=ratingExamples447(rows)
   eq([...bins.values()].flat().length,1,'one cover');eq(bins.get(4)[0].f.path,f.path,'nearest half')
   eq(ratingBand531(3.74),3.5,'below tie');eq(m.rating,3.75,'no rounding in metadata')
   putEpisode530(m,2,1,2)
   eq(ratingExamples447(rows).get(3).length,1,'moved to new tier')
   eq(predictorData400(rows,[]).samples.me.length,1,'same sample')
   eq([...ratingExamples447(rows,[],new Set([f.path])).values()].flat().length,0,'partner hidden')
   store.delete(f.path)
  })
  await test('5.3.1 · cinco pares de cores e dez faixas',async()=>{
   const colors=ratingScale447.map(x=>x[3])
   eq(new Set(colors).size,5,'five colors')
   for(let i=0;i<10;i+=2)eq(colors[i],colors[i+1],'pair')
   eq(ratingScale447.map(x=>ratingBand531(x[0])),ratingScale447.map(x=>x[0]),'preserve scale')
  })
  const author540={type:'ph-author',title:'Pessoa Sintética',personId202:'Q101',born:'1950',country:'Brasil',portraitUnknown200:true,summary:'Exemplo',creatorKey:'pessoa sintetica'}
  const claim540=(time,precision=11,rank='normal')=>({rank,mainsnak:{datavalue:{value:{time:'+'+time+'T00:00:00Z',precision}}}})
  const entity540=id=>({id,claims:{P31:[{mainsnak:{datavalue:{value:{id:'Q5'}}}}],P569:[claim540('1950-01-04')],P570:[claim540('2024-05-07')]}})
  await test('5.4 · precisão, conflitos, futuro, desconhecido, organização e calendário',async()=>{
   const item=record540(entity540('Q101'),'Q101')
   eq(changes540(author540,item).map(c=>c.d),['1950-01-04','2024-05-07'],'both dates')
   eq(changes540({...author540,birthUnknown:true},item).map(c=>c.k),['died'],'respect unknown')
   eq(changes540({...author540,born:'1950-04-02',died:'2024-05-07'},{...item,born:'1950',died:''}),[],'no loss')
   eq(changes540({...author540,born:'1951-04-02'},{...item,born:'1950'})[0].manual,true,'less precise disagreement')
   eq(changes540({...author540,organization:true},item),[],'studios')
   eq(changes540({...author540,personId202:'Q102'},item),[],'different identity')
   eq(changes540(author540,{...item,at:Date.now()-9*day540}),[],'expired')
   const e=entity540('Q101')
   e.claims.P570.push(claim540('2024-05-02'))
   eq(record540(e,e.id).died,'','disputed')
   e.claims.P570[0].rank='preferred';eq(record540(e,e.id).died,'2024-05-07','preferred')
   for(const c of [claim540('2024-02-30'),claim540('2999-01-01'),claim540('2020-01-01',11,'deprecated'),{...claim540('2020-01-01'),qualifiers:{P1480:[]}}]){
    e.claims.P570=[c];eq(record540(e,e.id).died,'','unsupported')
   }
   e.claims.P31=[];assert(!record540(e,e.id).id,'human required')
  })
  await test('5.4 · lotes, cache, falha de rede, nomes ambíguos e cancelamento',async()=>{
   const rows=Array.from({length:14},(_,i)=>({f:{path:'Autores/'+i+'.md'},m:{...author540,personId202:'Q'+(101+i)}}))
   const anonymous={m:{...author540,personId202:''},f:{path:'Autores/Teste.md'}}
   const app540={settings:{},rows:()=>[],save:async()=>true}
   const calls=[],lookup=async ids=>{calls.push(ids.length);return Object.fromEntries(ids.map(id=>[id,entity540(id)]))}
   await scan540(app540,lifeRows543([...rows,rows[0],{f:{path:'Autores/Org.md'},m:{...author540,organization:true}},anonymous],[]),()=>true,lookup,async()=>undefined,async()=>{})
   eq(calls,[12,2],'group ids')
   const cache=app540.settings.life540
   eq(queue540([...rows,anonymous],cache,Date.now()),[],'no repeats')
   eq(queue540([...rows,anonymous],cache,Date.now()+day540+1).length,14,'daily')
   assert(!cache[key540(anonymous.m)].id,'no guess')
   cache.Q101.at-=day540+10
   let failed=false
   try{await scan540(app540,rows,()=>true,async()=>{throw Error('offline')})}catch{failed=true}
   assert(failed&&cache.Q101.died==='2024-05-07','retained')
   let active=true
   await scan540(app540,rows,()=>active,async ids=>{active=false;return lookup(ids)})
   eq(queue540(rows,app540.settings.life540,Date.now()).length,1,'cancelled')
  })
  await test('5.4 · Diagnóstico de autores, prévia, seleção e reversão integral',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   const f=add('Autores/Pessoa Sintética.md',author540,'Conteúdo preservado')
   const orig=get(f).raw,oldCache=core.settings.life540
   core.settings.life540={Q101:record540(entity540('Q101'),'Q101')}
   try{
    await inspectVault(core,()=>{},null,{mode:'Autores'})
    const dlg=modalList.at(-1)
    const row=dlg.contentEl.querySelectorAll('.diag-alert').find(r=>r.textContent.includes('Datas de autoria'))
    captureFixture("dates542",dlg.contentEl,dlg.modalEl)
    assert(dlg.contentEl.querySelector('.dates542').textContent.includes('Data de Autores'),'title case')
    assert(clicked(dlg,'Consultar'),'manual button')
    assert(row&&!row.hidden&&row.textContent.includes('04/01/1950')&&row.textContent.includes('07/05/2024'),'preview')
    eq(row.querySelector('a').href,'https://www.wikidata.org/wiki/Q101','source')
    eq(get(f).raw,orig,'read only')
    row.querySelector('input[type=checkbox]').click()
    clicked(dlg,'Resolver Seleção').click();await wait(()=>modalList.at(-1)!==dlg,'confirm')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(f).raw).m.died==='2024-05-07','commit')
    await wait(()=>!core.lock150,'unlocked')
    eq(splitDoc(get(f).raw).m,{...author540,born:'1950-01-04',died:'2024-05-07'},'other fields')
    assert(!plan540(get(f).raw,core.settings.life540.Q101),'resolved')
    eq(await undo260(core),1,'undo');eq(get(f).raw,orig,'byte exact')
   }finally{
    core.settings.life540=oldCache
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('5.4 · identificação sem vínculo exige nome e evidência independente',async()=>{
   const e={...entity540('Q101'),labels:{pt:{value:author540.title}}}
   const m={...author540,personId202:'',born:'1950-01-04'}
   eq((await discover540(m,[],async()=>[{e}])).id,e.id,'full birth')
   assert(!await discover540(m,[],async()=>[{e},{e}]),'ambiguous')
   assert(!await discover540({...m,born:'1950'},[],async()=>[{e}]),'name alone')
   assert(!await discover540({...m,title:'Outro'},[],async()=>[{e}]),'wrong name')
   eq((await discover540({...m,born:'1950'},['Exemplo'],async()=>[{e}],async(e,p,ts)=>ts.includes('Exemplo'))).id,e.id,'work evidence')
  })
  await test('5.4.2 · somente por comando, sem sobreposição, pausa e desconexão',async()=>{
   const d={...core,settings:{checkAuthors540:true}},old=navigator.onLine
   let count=0,release
   const scan=async(c,r,active)=>{count++;await new Promise(ok=>release=ok);assert(!active(),'interrupted')}
   try{
    navigator.onLine=false;await consult542(d,scan,async()=>{d.pause542=true});eq(count,0,'offline')
    navigator.onLine=true
    const task=consult542(d,scan);await consult542(d,scan);eq(count,1,'single request')
    d.pause542=true;release();await task;assert(!d.scanning540,'manual pause')
    d.dead541=true;await consult542(d,scan);eq(count,1,'unload')
   }finally{navigator.onLine=old}
  })
  await test('5.4 · caminho completo do cliente HTTP com respostas simuladas',async()=>{
   const calls=[],m={...author540,personId202:'',born:'1950-01-04',summary:'Texto privado'}
   const local={settings:{},save:async()=>true,rows:()=>[]}
   try{
    globalThis.mock540=async req=>{
     const url=new URL(req.url),q=url.searchParams
     calls.push(req.url)
     eq(url.hostname,'www.wikidata.org','public host')
     const data=q.get('action')==='wbsearchentities'?{search:[{id:'Q101',label:m.title}]}:{entities:{Q101:{...entity540('Q101'),labels:{pt:{value:m.title}}}}}
     return {status:200,text:JSON.stringify(data)}
    }
    await scan540(local,[{m,f:{path:'Autores/Interno.md'}}],()=>true)
    eq(calls.length,2,'name then entity')
    assert(calls.every(url=>!url.includes('1950')&&!url.includes('Interno')&&!url.includes('privado')),'minimal query')
    eq(local.settings.life540[key540(m)].died,'2024-05-07','resolved death')
    calls.length=0
    await scan540(local,[{m:author540}],()=>true)
    eq(calls.length,1,'identifier only')
    eq(new URL(calls[0]).searchParams.get('ids'),'Q101','correct id')
    eq(local.settings.life540.Q101.born,'1950-01-04','resolved birth')
   }finally{delete globalThis.mock540}
  })
  await test('5.4.1 · falha no meio de 712 fichas não bloqueia as seguintes',async()=>{
   const rows=Array.from({length:712},(_,i)=>({m:{...author540,personId202:'Q'+(100+i)}}))
   const d={settings:{},save:async()=>true}
   const keys=rows.map(x=>key540(x.m))
   const lookup=async ids=>Object.fromEntries(ids.filter(id=>id!=='Q170').map(id=>[id,entity540(id)]))
   let failed=false
   try{await scan540(d,rows,()=>true,lookup,null,async()=>{})}catch{failed=true}
   assert(failed,'partial')
   eq(progress541(keys,d.settings.life540),{checked:711,unknown:0,failed:1,total:712},'isolated')
   const calls=[]
   await scan540(d,rows,()=>true,async ids=>{calls.push(...ids);return {Q170:entity540('Q170')}})
   eq(calls,['Q170'],'retry only the gap')
   eq(progress541(keys,d.settings.life540).checked,712,'finished')
  })
  await test('5.4.1 · lotes grandes, identidades incertas e cache de nomes',async()=>{
   const d={settings:{},save:async()=>true,rows:()=>[]}
   const rows=Array.from({length:12},(_,i)=>({m:{...author540,personId202:'Q'+(100+i)}}))
   const alias={m:{...author540,personId202:''},f:{path:'Autores/Teste.md'}}
   const noId={m:{...author540,title:'Incerto',personId202:''},f:{path:'Autores/Outro.md'}}
   const lookup=async ids=>{if(ids.length>4)throw Error('timeout');return Object.fromEntries(ids.map(id=>[id,entity540(id)]))}
   const keys=rows.map(x=>key540(x.m))
   await scan540(d,rows,()=>true,lookup,null,async()=>{})
   eq(progress541(keys,d.settings.life540).checked,12,'split')
   await scan540(d,[alias,noId],()=>true,lookup,m=>m===alias.m?entity540('Q200'):undefined,async()=>{})
   const cache=d.settings.life540
   eq(progress541([key540(alias.m),key540(noId.m)],cache),{checked:2,unknown:1,failed:0,total:2},'no match is processed')
   cache[key540(alias.m)].at-=day540+1
   await scan540(d,[alias,noId],()=>true,lookup,()=>{throw Error('name lookup repeated')})
   eq(d.settings.life540[key540(alias.m)].id,'Q200','reuse verified ID')
  })
  await test('5.4.1 · limite de consultas preserva resultados e respeita a espera',async()=>{
   const d={settings:{},save:async()=>true}
   const rows=Array.from({length:20},(_,i)=>({m:{...author540,personId202:'Q'+(100+i)}}))
   let count=0,failed=false
   globalThis.mock540=async req=>{
    assert(req.headers['Api-User-Agent'].includes('Phantasmagoria'),'agent')
    if(++count===2)return {status:429,headers:{'retry-after':'150'}}
    const ids=new URL(req.url).searchParams.get('ids').split('|')
    return {status:200,json:{entities:Object.fromEntries(ids.map(id=>[id,entity540(id)]))}}
   }
   try{
    try{await scan540(d,rows,()=>true,items22,null,async()=>{})}catch{failed=true}
    assert(failed&&coverPause.get('www.wikidata.org')>Date.now()+140000,'retry-after')
    eq(count,2,'stop');eq(queue540(rows,d.settings.life540,Date.now()).length,8,'resume')
   }finally{coverPause.delete('www.wikidata.org');delete globalThis.mock540}
  })
  await test('5.4.2 · abrir e reverificar sem internet, botão explícito e nova rodada',async()=>{
   const prev=new Map(store),raw=core.rawMeta330,on=vault.on,off=vault.offref,settings=core.settings
   let calls=0
   try{
    store.clear();core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
    core.settings={checkAuthors540:true}
    const f=add('Autores/Teste.md',author540,'Texto'),before=get(f).raw
    globalThis.mock540=async req=>{calls++;return {status:200,json:{entities:{Q101:entity540('Q101')}}}}
    await inspectVault(core,()=>{},null,{mode:'Autores'})
    const dlg=modalList.at(-1)
    eq(calls,0,'no automatic query')
    await dlg.contentEl.querySelectorAll('button').find(b=>b.textContent.includes('Reverificar')).onclick()
    eq(calls,0,'local only')
    const fresh=modalList.at(-1)
    await clicked(fresh,'Consultar').onclick()
    eq(calls,1,'manual')
    await wait(()=>modalList.at(-1).contentEl.querySelectorAll('.dates562').some(r=>r.textContent.includes('Datas de autoria')&&r.textContent.includes('Wikidata')),'automatic results')
    const done=modalList.at(-1)
    await clicked(done,'Consultar').onclick()
    eq(calls,2,'new round even with valid cache')
    eq(get(f).raw,before,'no file writes')
   }finally{
    delete globalThis.mock540;core.settings=settings
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of prev)store.set(k,v)
    core.rawMeta330=raw;vault.on=on;vault.offref=off
   }
  })
  const studio543={...author540,title:'Estúdio Modelo',creatorKey:'estúdio modelo',organization:true,personId202:'Q564',born:'2000',photoLabel:'Logotipo'}
  const studioItem543=()=>({id:'Q564',labels:{pt:{value:studio543.title}},claims:{P31:[{mainsnak:{datavalue:{value:{id:'Q210167'}}}}],P571:[claim540('2000-02-05')],P576:[claim540('2021-03-07')]}})
  await test('5.4.3 · identidade, fundação, encerramento e cache separados',async()=>{
   const e=studioItem543(),m=studio543
   const item=record540(e,e.id,Date.now(),date(),true)
   eq(changes540(m,item).map(x=>x.d),['2000-02-05','2021-03-07'],'studio dates')
   assert(!record540(e,e.id).id&&!record540(entity540(e.id),e.id,Date.now(),date(),true).id,'separate entity types')
   assert(key540(m)!==key540({...m,organization:false}),'separate cache')
   eq(changes540({...m,organization:false},item),[],'cross-type blocked')
   eq(changes540({...m,birthUnknown:true},item).map(x=>x.k),['died'],'unknown foundation')
   eq(changes540({...m,died:'2022-01-05'},{...item,died:''}).map(x=>x.k),['born'],'never erase')
   const old=writeDoc(m,'Texto original')
   const p=plan540(old,item)
   assert(p.details[0].includes('Fundação')&&p.details[1].includes('Encerramento'),'labels')
   eq(splitDoc(p.after).m,{...m,born:item.born,died:item.died},'metadata')
   eq(plan540(p.after,item),null,'no repeat')
   delete e.claims.P576
   e.claims.P582=[claim540('2021-03-07')]
   e.claims.P570=[claim540('2021-03-07')]
   eq(record540(e,e.id,Date.now(),date(),true).died,'','ignore relationship and death dates')
   assert(!deceased35({...m,died:'2999-01-01'},true)&&!deceased35({...m,died:'31/02/2022'},true),'invalid or future')
  })
  await test('5.4.3 · cartão e página de estúdio, cor dos corações e vínculo por jogo',async()=>{
   const original=new Map(store);store.clear()
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Autores',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{size:100,settings:{filters630:{mediaTabs21:true,authorShelf1712:'Jogos',profiles18:{}}}})
   d.draw=p=>d.drawBody24(p)
   try{
    const m={...studio543,died:'2021-03-07'}
    const f=add('Autores/Estúdio Modelo.md',m,'')
    add('Autores/Coletivo.md',{...m,title:'Coletivo',creatorKey:'coletivo',personId202:''},'')
    add('Obras/Exemplo.md',{type:'work',format:'Jogo',platform:'Steam',title:'Exemplo',creator:'Outro; Estúdio Modelo',status:states[1],rating:4.5},'')
    add('Obras/Livro.md',{type:'work',format:'Livro',title:'Livro',creator:'Coletivo'},'')
    eq(lifeRows543(files177(d),d.rows()).map(x=>x.f.path),[f.path],'only games')
    d.drawBody24(p)
    const card=root.querySelectorAll('.poster158').find(c=>c.querySelector('.copy158 strong')?.textContent===m.title)
    assert(card&&card.classList.contains('deceasedAuthor350')&&card.classList.contains('wish160'),'gray')
    assert(card.querySelector('.ph-stars').children.every(x=>x.style.getPropertyValue('background').includes('#ff535f')),'hearts')
    p.path=f.path;p.native=true;d.drawBody24(p)
    assert(root.querySelector('.bio160 .wish160'),'gray logo')
    assert(root.textContent.includes('Fundação em 2000')&&root.textContent.includes('Encerramento em 07/03/2021'),'detail')
   }finally{clearTimeout(d.prefTimer30);root.remove();store.clear();for(const [k,v] of original)store.set(k,v)}
  })
  await test('5.4.3 · consulta manual no Diagnóstico com identificação por nome e homônimo humano',async()=>{
   const original=new Map(store),settings=core.settings
   store.clear();core.settings={}
   const m={...studio543,personId202:''},e=studioItem543(),human=entity540('Q565')
   const f=add('Autores/Estúdio Modelo.md',m,'')
   const before=get(f).raw
   add('Obras/Jogo.md',{type:'work',format:'Jogo',title:'Jogo',creator:m.title},'')
   const calls=[]
   try{
    globalThis.mock540=async req=>{
     const q=new URL(req.url).searchParams
     calls.push(q.get('action'))
     return {status:200,json:q.get('action')==='wbsearchentities'?{search:[e,human].map(x=>({id:x.id,label:m.title}))}:{entities:{Q564:e,Q565:human}}}
    }
    await consult542(core)
    eq(calls,['wbsearchentities','wbgetentities'],'search')
    const item=core.settings.life540[key540(m)]
    eq(item.id,e.id,'studio selected')
    eq(item.died,'2021-03-07','closure')
    eq(get(f).raw,before,'preview only')
    await consult542(core);eq(calls.length,3,'cached ID')
    eq(core.settings.life540[key540(m)].born,'2000-02-05','direct ID')
   }finally{delete globalThis.mock540;core.settings=settings;store.clear();for(const [k,v] of original)store.set(k,v)}
  })
  await test('5.4.3 · Diagnóstico de estúdio, prévia, seleção e reversão integral',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   add('Obras/Teste de Estúdio.md',{type:'work',format:'Jogo',title:'Teste de Estúdio',creator:studio543.title,status:states[2],platform:'Steam'},'')
   const f=add('Autores/Estúdio Modelo.md',studio543,'Conteúdo preservado')
   const orig=get(f).raw,oldCache=core.settings.life540
   core.settings.life540={[key540(studio543)]:record540(studioItem543(),'Q564',Date.now(),date(),true)}
   try{
    await inspectVault(core,()=>{},null,{mode:'Autores'})
    const dlg=modalList.at(-1)
    const row=dlg.contentEl.querySelectorAll('.diag-alert').find(r=>r.textContent.includes('Datas de autoria'))
    const lines553=dlg.contentEl.querySelectorAll('.dates542')
    eq(lines553.length,2,'both consultations')
    for(const line of lines553){
     const b=line.querySelector('button')
     assert(silent553(b)&&name553(line,b)==='Consultar '+line.querySelector('.caption542').querySelector('span').textContent,'distinct accessible name')
    }
    for(const b of dlg.contentEl.querySelectorAll('.diag-top230 button'))assert(silent553(b)&&b.textContent.trim(),'toolbar')
    core.scanning540=true;core.lifeProgress540()
    const action553=lines553[0].querySelector('button')
    assert(silent553(action553)&&name553(lines553[0],action553)==='Pausar Data de Autores','pause')
    const cache553=core.settings.life540
    core.settings.life540={[key540(studio543)]:{...cache553[key540(studio543)],pending542:true}}
    core.scanning540=false;core.lifeProgress540()
    assert(silent553(action553)&&name553(lines553[0],action553)==='Retomar Data de Autores','resume without hover')
    core.settings.life540=cache553;core.lifeProgress540()
    captureFixture("studio543",dlg.contentEl,dlg.modalEl)
    assert(dlg.contentEl.querySelector('.dates542').textContent.includes('Data de Autores'),'title case')
    assert(clicked(dlg,'Consultar'),'manual button')
    assert(row&&!row.hidden&&row.textContent.includes('05/02/2000')&&row.textContent.includes('07/03/2021'),'preview')
    eq(row.querySelector('a').href,'https://www.wikidata.org/wiki/Q564','source')
    assert(row.textContent.includes('Fundação')&&row.textContent.includes('Encerramento')&&!row.textContent.includes('Falecimento'),'studio labels');eq(get(f).raw,orig,'read only')
    row.querySelector('input[type=checkbox]').click()
    clicked(dlg,'Resolver Seleção').click();await wait(()=>modalList.at(-1)!==dlg,'confirm')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(f).raw).m.died==='2021-03-07','commit')
    await wait(()=>!core.lock150,'unlocked')
    eq(splitDoc(get(f).raw).m,{...studio543,born:'2000-02-05',died:'2021-03-07'},'other fields')
    assert(!plan540(get(f).raw,core.settings.life540[key540(studio543)]),'resolved')
    eq(await undo260(core),1,'undo');eq(get(f).raw,orig,'byte exact')
   }finally{
    core.settings.life540=oldCache
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  const doc=m=>"---\n"+stringifyYaml(m).trimEnd()+"\n---\n"
  const film550={type:'work',format:'Filme',title:'Filme Modelo',imdb22:'tt1234567',release:'2098-02-05',status:states[2],creator:'Pessoa Modelo'}
  const remote550={region554:'BR',release:'2099-03-07',url:'https://www.adorocinema.com/filmes/filme-1234567/'}
  const item550=(m,r=remote550)=>({at:Date.now(),...compare550(m,r)})
  await test('5.5 · guia neutro, precisão parcial, datas passadas e inválidas',async()=>{
   eq(ratingScale447.slice(-2).map(x=>x[3]),['#89898c','#89898c'],'neutral')
   eq(month550('September 2028'),'2028-09','month');eq(month550('Q4 2029'),'','quarter')
   for(const release of ['', '2001','2001-11','2098-02-05',date()])eq(fields550({...film550,release}).length,1,'eligible')
   eq(fields550({...film550,release:'2000-01-01'}),[],'past')
   eq(item550(film550,{...remote550,release:'2099-02-29'}).changes,[],'invalid')
   eq(item550(film550,{...remote550,release:'2098'}).changes,[],'same year')
   const m={...film550,release:'2099'}
   eq(item550(m,{...remote550,release:'2099-02'}).changes[0].d,'2099-02','month only')
   assert(plan550(doc(m),item550(m)).details[0].includes('Maior precisão'),'precision')
   assert(plan550(doc(film550),item550(film550,{...remote550,release:'2097-02-05'})).details[0].includes('Antecipação'),'earlier')
   assert(plan550(doc(film550),item550(film550,{...remote550,release:'2099'})).manual,'do not lose precision')
   assert(plan550(doc({...film550,started:'2020-01-01'}),item550(film550)).manual,'consumed')
   assert(!plan550(doc(m),item550(film550)),'outdated')
  })
  await test('5.5 · consulta por ID, ano diferente e plataforma correta',async()=>{
   const m={...film550,format:'Jogo',platform:'Steam',steamAppId:123}
   try{
    globalThis.mock540=async req=>({status:200,json:req.url.includes('cinemeta')?{meta:{id:film550.imdb22,type:'movie',name:film550.title,released:'2099-03-07T00:00:00Z'}}:{123:{data:{type:'game',steam_appid:123,name:m.title,release_date:{date:'7 Mar, 2099'}}}}})
    assert(!await cinema554(film550,async()=>[]),'no region, no change')
    eq((await lookup550(m)).release,'2099-03-07','game')
    assert(!await lookup550({...m,title:'Outro jogo'}),'wrong title')
    assert(!await lookup550({...m,platform:'PlayStation 5'}),'console')
   }finally{delete globalThis.mock540}
  })
  await test('5.5 · ISBN exato, sem mistura de edições',async()=>{
   const m={type:'work',title:'Livro Modelo',format:'Livro',isbn:'9780306406157',publisher:'Editora Modelo',release:'2027'}
   try{
    globalThis.mock540=async req=>({status:200,json:{items:[{volumeInfo:{title:m.title,publisher:m.publisher,industryIdentifiers:[{identifier:m.isbn}],publishedDate:'2027-04'}}]}})
    eq((await lookup550(m)).release,'2027-04','date')
    assert(!await lookup550({...m,isbn:'9780140328721'}),'other ISBN')
    assert(!await lookup550({...m,publisher:'Outra Empresa'}),'other imprint')
   }finally{delete globalThis.mock540}
  })
  await test('5.5 · TVMaze, temporadas e episódios cadastrados, sem novos episódios',async()=>{
   const m={...film550,imdb22:'',format:'Série',release:'2000-01-01',seasons:{1:2},tv174:72,episodeReleases:{1:{1:'2098-02-05'}},episodeNames:{1:{2:'Outra parte'}}}
   try{
    globalThis.mock540=async req=>({status:200,json:req.url.endsWith('/episodes')?[1,2,3].map(number=>({number,season:1,name:'Parte '+number,airdate:'2098-03-01'})):req.url.endsWith('/seasons')?[{number:1,premiereDate:'2098-03-01'}]:{id:72,name:m.title,premiered:'2000-01-01'}})
    const remote=await lookup550(m)
    const p=plan550(doc(m),item550(m,remote))
    eq(p.details.length,2,'season and episode')
    eq(splitDoc(p.after).m,{...m,seasonReleases320:{1:'2098-03-01'},episodeReleases:{1:{1:'2098-03-01'}}},'only dates')
   }finally{delete globalThis.mock540}
  })
  await test('5.5 · pausa, retomada, consulta repetida e falha de rede',async()=>{
   const c={settings:{},save:async()=>true},q=[{m:film550},{m:film550},{m:{...film550,title:'Filme B'}}],calls=[]
   const ask=async m=>{calls.push(m.title);return remote550}
   await consult550(c,q,async m=>{c.releaseState550.pause542=true;return ask(m)})
   eq(calls.length,1,'pause')
   await consult550(c,q,ask,async()=>{})
   eq(calls.length,2,'resume')
   await consult550(c,q,async()=>{throw Error()},async()=>{c.releaseState550.pause542=true})
   assert(c.releaseState550.pause542,'pause after failure')
   await consult550(c,q,ask,async()=>{})
   eq(calls.length,4,'dedup')
  })
  await test('5.5 · Diagnóstico de lançamento, prévia, seleção e reversão integral',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   const f=add('Obras/Filme Modelo.md',film550,'Conteúdo preservado')
   const orig=get(f).raw,oldCache=core.settings.dates550
   core.settings.dates550={[key550(film550)]:item550(film550)}
   try{
    await inspectVault(core,()=>{},null,{mode:'Lançamentos'})
    const dlg=modalList.at(-1)
    const row=dlg.contentEl.querySelectorAll('.diag-alert').find(r=>r.textContent.includes('Datas de lançamento'))
    captureFixture("film550",dlg.contentEl,dlg.modalEl)
    assert(row.querySelector('.heading562').querySelector('a')&&row.querySelector('.choices562').querySelectorAll('button').length===2&&row.querySelector('.values562'),'separate date actions')
    assert(dlg.contentEl.querySelector('.dates542').textContent.includes('Datas de Lançamento'),'title case')
    assert(clicked(dlg,'Consultar'),'manual button')
    assert(row&&!row.hidden&&row.textContent.includes('05/02/2098')&&row.textContent.includes('07/03/2099'),'preview')
    eq(row.querySelector('a').href,'https://www.adorocinema.com/filmes/filme-1234567/','source')
    assert(row.textContent.includes('Adiamento'),'label');eq(get(f).raw,orig,'read only')
    row.querySelector('input[type=checkbox]').click()
    clicked(dlg,'Resolver Seleção').click();await wait(()=>modalList.at(-1)!==dlg,'confirm')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(f).raw).m.release==='2099-03-07','commit')
    await wait(()=>!core.lock150,'unlocked')
    eq(splitDoc(get(f).raw).m,{...film550,release:'2099-03-07'},'other fields')
    assert(!plan550(get(f).raw,core.settings.dates550[key550(film550)]),'resolved')
    eq(await undo260(core),1,'undo');eq(get(f).raw,orig,'byte exact')
   }finally{
    core.settings.dates550=oldCache
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('5.5.1 · confirmação permanente exige duas datas exatas e a identidade correta',async()=>{
   const p={...author540,born:'1950-01-04',died:'2024-05-07'},old=Date.now()-450*day540
   const item=record540(entity540('Q101'),'Q101',old)
   assert(verified551(p,item),'expired cache still proves both dates')
   for(const patch of [{born:'1950'},{died:'2024-05'},{died:''},{born:''},{died:'2024-05-08'},{birthUnknown:true},{organization:true},{personId202:'Q102'}])assert(!verified551({...p,...patch},item),'reopen')
   for(const patch of [{failed541:Date.now()},{pending542:true},{id:''},{born:'1950'},{died:''},{studio543:true}])assert(!verified551(p,{...item,...patch}),'insufficient evidence')
   eq(remaining551([{m:p}],{}).length,1,'local dates alone are insufficient')
   eq(queue540([{m:p}],{Q101:item},Date.now()),[],'old verification skipped')
  })
  await test('5.5.1 · rodadas manuais preservam autores e estúdios encerrados e consultam ativos',async()=>{
   const prior=new Map(store),settings=core.settings
   store.clear()
   const p={...author540,born:'1950-01-04',died:'2024-05-07'},s={...studio543,born:'2000-02-05',died:'2021-03-07'}
   const old=Date.now()-30*day540
   const cache={Q101:record540(entity540('Q101'),'Q101',old),'studio:Q564':record540(studioItem543(),'Q564',old,date(),true)}
   core.settings={life540:cache}
   try{
    add('Autores/Pessoa Sintética.md',p,'')
    add('Autores/Estúdio Modelo.md',s,'')
    add('Obras/Modelo.md',{type:'work',format:'Jogo',title:'Modelo',creator:s.title},'')
    let calls=[]
    const scan=async(c,rows,active)=>scan540(c,rows,active,async ids=>{
     calls.push(...ids)
     const live=entity540('Q777');delete live.claims.P570
     return {Q777:live}
    })
    await consult542(core,scan)
    eq(calls,[],'all settled')
    add('Autores/Ativo.md',{...author540,personId202:'Q777',title:'Ativo',creatorKey:'ativo',born:p.born},'')
    await consult542(core,scan)
    await consult542(core,scan)
    eq(calls,['Q777','Q777'],'only live author fetched')
    eq(core.settings.life540.Q101.at,old,'author retained')
    eq(core.settings.life540['studio:Q564'].at,old,'studio retained')
    eq(remaining551(lifeRows543(files177(core),core.rows()),core.settings.life540).length,1,'visible count')
   }finally{core.settings=settings;store.clear();for(const [k,v] of prior)store.set(k,v)}
  })
  await test('5.5.1 · estúdio sem ID, prévia, seleção e reversão integral',async()=>{
   const anonymous551={...studio543,personId202:''}
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   add('Obras/Teste de Estúdio.md',{type:'work',format:'Jogo',title:'Teste de Estúdio',creator:studio543.title,status:states[2],platform:'Steam'},'')
   const f=add('Autores/Estúdio Modelo.md',anonymous551,'Conteúdo preservado')
   const orig=get(f).raw,oldCache=core.settings.life540
   core.settings.life540={[key540(anonymous551)]:record540(studioItem543(),'Q564',Date.now(),date(),true)}
   try{
    await inspectVault(core,()=>{},null,{mode:'Autores'})
    const dlg=modalList.at(-1)
    const row=dlg.contentEl.querySelectorAll('.diag-alert').find(r=>r.textContent.includes('Datas de autoria'))
    captureFixture("studio543",dlg.contentEl,dlg.modalEl)
    assert(dlg.contentEl.querySelector('.dates542').textContent.includes('Data de Autores'),'title case')
    assert(clicked(dlg,'Consultar'),'manual button')
    assert(row&&!row.hidden&&row.textContent.includes('05/02/2000')&&row.textContent.includes('07/03/2021'),'preview')
    eq(row.querySelector('a').href,'https://www.wikidata.org/wiki/Q564','source')
    assert(row.textContent.includes('Fundação')&&row.textContent.includes('Encerramento')&&!row.textContent.includes('Falecimento'),'studio labels');eq(get(f).raw,orig,'read only')
    row.querySelector('input[type=checkbox]').click()
    clicked(dlg,'Resolver Seleção').click();await wait(()=>modalList.at(-1)!==dlg,'confirm')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(f).raw).m.died==='2021-03-07','commit')
    await wait(()=>!core.lock150,'unlocked')
    eq(splitDoc(get(f).raw).m,{...anonymous551,born:'2000-02-05',died:'2021-03-07'},'other fields')
    assert(!plan540(get(f).raw,core.settings.life540[key540(anonymous551)]),'resolved')
    const saved=splitDoc(get(f).raw).m
    assert(verified551(saved,core.settings.life540[key540(saved)]),'verified after new key')
    eq(await undo260(core),1,'undo');eq(get(f).raw,orig,'byte exact')
   }finally{
    core.settings.life540=oldCache
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('5.5.2 · encerramento da consulta por data, mesmo com anúncio antigo',async()=>{
   const past={...film550,release:'2001-02-03',releaseStatus:'announced'}
   assert(!target552(past),'stale flag')
   assert(!target552({...past,release:date(),releaseStatus:'released'}),'confirmed today')
   assert(target552({...past,release:'2001-02'}),'partial')
   assert(target552({...past,release:'2098-04-01'}),'future')
   assert(!target552({...film550,format:'Jogo',platform:'Xbox'}),'wrong platform')
   const show={...past,format:'Série',seasons:{1:2},seasonReleases320:{1:past.release},seasonReleaseStatus320:{1:'announced'},episodeReleases:{1:{1:past.release,2:'2099'}},episodeReleaseStatus320:{1:{1:'announced'}}}
   eq(fields550(show).map(f=>[f.s,f.e]),[[1,2]],'only future episode')
   let sent=0
   await consult550({settings:{},save:async()=>true},[{m:past}],async()=>{sent++})
   eq(sent,0,'no network')
  })
  await test('5.5.2 · ISBN, queda de fonte, precisão e discordância',async()=>{
   const code='9780306406157',m={title:'Modelo',format:'Livro',isbn:code,publisher:'Modelo',release:'2020'}
   const g=publishedDate=>({items:[{volumeInfo:{title:m.title,publisher:m.publisher,industryIdentifiers:[{identifier:code}],publishedDate}}]})
   const ol={title:m.title,publishers:[m.publisher],isbn_13:[code],publish_date:'March 7, 2020'}
   const r=await printDates552(m,code,async url=>{if(url.includes('googleapis'))throw Error('429');return ol})
   eq(r.release,'2020-03-07','fallback')
   eq((await printDates552(m,code,async u=>u.includes('googleapis')?g('2020'):ol)).release,r.release,'precision')
   assert(!await printDates552({...m,release:''},code,async u=>u.includes('googleapis')?g('2022'):ol),'conflict')
   const br='9788535914849'
   assert(!await printDates552({...m,isbn:br},br,async()=>({isbn:br,title:m.title,year:2025})),'year alone')
  })
  await test('5.5.2 · requisições simultâneas, isolamento, pausa, erro e retomada',async()=>{
   const url='https://example.org/test',host='example.org'
   let calls=0
   try{
    globalThis.mock540=async req=>{calls++;return {status:200,text:'{"item":{"name":"A"}}'}}
    const [a,b]=await Promise.all([fetchCoverURL(url,true),fetchCoverURL(url,true)])
    a.item.name='B';eq(b.item.name,'A','independent objects');eq(calls,1,'one call')
    await Promise.all(['q1','q2'].map(body=>request552({url,method:'POST',body})))
    eq(calls,3,'different queries')
    globalThis.mock540=async()=>{calls++;return {status:429,headers:{'Retry-After':'100'}}}
    for(let n=0;n<2;n++)try{await fetchCoverURL(url,true)}catch{}
    eq(calls,4,'blocked');assert(coverPause.get(host)>Date.now()+90000,'server delay')
    coverPause.delete(host)
    globalThis.mock540=async()=>new Promise(()=>{})
    let timed=false
    try{await request552({url},10)}catch{timed=true}
    assert(timed&&!inflight552.size,'timeout cleanup')
    globalThis.mock540=async()=>({status:200,json:{ok:true}})
    assert((await fetchCoverURL(url,true)).ok,'retry')
   }finally{coverPause.delete(host);delete globalThis.mock540}
  })
  await test('5.5.2 · publicação editorial, catálogo e áudio',async()=>{
   eq(publication552({'Número da edição':['2020']}),'','edition not year')
   eq(publication552({'Ano de publicação':['2027'],'Lançamento':['10/02/2027']}),'2027-02-10','precision')
   eq(publication552({'Ano de publicação':['2025'],'Lançamento':['2027']}),'','conflicting years')
   const m={type:'work',format:'Álbum',creator:'Banda Modelo',title:'Modelo',release:'2020'}
   const b={collectionId:1,collectionName:m.title,artistName:m.creator,collectionType:'Album',releaseDate:'2020-06-01T00:00:00Z',collectionViewUrl:'https://music.apple.com/br/album/1'}
   const hit=await audioDates552(m,async()=>({results:[b]}))
   assert(plan550(doc(m),item550(m,hit)).manual,'manual without ID')
   assert(!await audioDates552(m,async()=>({results:[b,{...b,collectionId:2}]})),'ambiguous')
  })
  await test('5.5.2 · editora por ISBN, precedência e rejeição de identificadores divergentes',async()=>{
   const code='9788535914849',m={type:'work',format:'Livro',isbn:code,title:'Livro Modelo',publisher:'Rocco',release:'2098'}
   let calls=0
   const candidate=await printDates552(m,code,async url=>{
    assert(url.startsWith('https://rocco.com.br/'),'publisher')
    calls++
    return [{name:m.title,sku:code,attributes:[{name:'Data de publicação',terms:[{name:'14/05/2098'}]}]}]
   })
   eq(calls,1,'short circuit')
   assert(plan550(doc(m),item550(m,candidate)).details[0].includes('14/05/2098'),'verified date')
   eq(parse140('dark',[{productName:m.title,ISBN:[code],items:[{ean:'9780306406157',images:[{imageUrl:'https://example.org/c.jpg'}]}]}]),[],'different SKU')
  })
  await test('5.5.2 · pausa de uma fonte não cancela consulta das outras',async()=>{
   const ctx={settings:{},save:async()=>true},game={...film550,format:'Jogo',platform:'Steam',title:'Jogo'}
   let calls=0
   await consult550(ctx,[{m:film550},{m:{...film550,title:'Outro'}},{m:game}],async m=>{
    calls++
    if(m!==game&&calls<6)throw Error('429')
    return {url:'https://store.steampowered.com/app/123/',release:'2099-06-01'}
   },async()=>{})
   eq(calls,7,'retry blocked family')
   assert(ctx.settings.dates550[key550(game)].changes.length&&!ctx.releaseState550.retry540,'game result and resume')
  })
  await test('5.5.3 · avaliação silenciosa e nomes acessíveis dinâmicos',async()=>{
   const root=document.body.createDiv(),read=stars(root,0,true)
   const buttons=root.querySelectorAll('button')
   assert(buttons.length===6&&buttons.every(silent553),'no tooltips')
   assert(name553(root,buttons[0]).includes('meia estrela'),'keyboard')
   read.set(2.5)
   assert(name553(root,buttons[5]).includes('2.5')&&buttons.every(silent553),'changed score')
   buttons[5].click()
   eq(name553(root,buttons[5]),'Sem nota','clear')
   root.remove()
  })
  await test('5.5.4 · cinema brasileiro, datas em anos diferentes e cache internacional',async()=>{
   const m={...film550,release:'2027-01-21'}
   const foreign={release:'2026-12-25',url:'https://www.imdb.com/title/tt1234567/'}
   const local={meta:{title:'Título nacional',author:m.creator},names:[m.title],brDate554:cinemaDate554('21 de janeiro de 2027 No cinema | Terror'),brLink554:remote550.url}
   eq(local.brDate554,m.release,'date')
   eq(cinemaDate554('21 de janeiro de 2027 em streaming'),'','streaming excluded')
   eq(cinemaDate554('31 de fevereiro de 2027 No cinema'),'','invalid date')
   eq(cinemaDate554('7 de março de 2027 Nos cinemas'),'2027-03-07','month')
   const day='2026-12-26'
   const remote=await cinema554(m,async k=>k==='adoroBR'?[local]:[])
   eq(compare550(m,remote,day).changes,[],'same date')
   eq(compare550(m,foreign,day).changes,[],'foreign excluded')
   assert(!plan550(doc(m),{at:Date.now(),id:foreign.url,changes:[{s:0,e:0,old:m.release,d:foreign.release}]},day),'old plan rejected')
   assert(!await cinema554(m,async()=>[local,local]),'ambiguous')
   assert(!await cinema554(m,async()=>[{...local,meta:{...local.meta,author:'Outra Pessoa'}}]),'wrong credit')
   for(const [release,label] of [['2027-02-03','Adiamento'],['2027-01-12','Antecipação']]){
    const p=plan550(doc(m),{at:Date.now(),...compare550(m,{...remote,release},day)},day)
    assert(p.details[0].includes('Brasil · '+label),'regional label')
    eq(splitDoc(p.after).m.release,release,'apply')
   }
  })
  await test('5.5.4 · Wikidata exige Brasil explícito sem conflito',async()=>{
   const claim=(country,d)=>({...claim540(d),qualifiers:{P291:[{datavalue:{value:{id:country}}}]}})
   const br=claim('Q155','2099-03-07'),us=claim('Q30','2098-12-25')
   const read=(...P577)=>brazilClaim554({claims:{P577}})
   eq(read(us,claim540('2098-12-25')),'','foreign or unqualified')
   eq(read(us,br),'2099-03-07','regional')
   eq(read(br,claim('Q155','2099-03-08')),'','conflict')
   const remote=await cinema554(film550,async key=>key==='wdFilm'?[{meta:{...film550,wdId22:'Q123'},brDate554:read(br)}]:[])
   assert(plan550(doc(film550),item550(film550,remote)).manual,'review')
  })
  await test('5.5.5 · cadastro regional, ano internacional, homônimos e conflitos',async()=>{
   const h={format:'Filme',title:'Filme Modelo',author:'Pessoa Modelo',release:'2026-12-25',imdb22:'tt1234567'}
   const br={meta:{title:'Título brasileiro',author:h.author},names:[h.title],brDate554:'2027-01-21',brLink554:'https://www.adorocinema.com/filmes/filme-1234567/'}
   for(const format of ['Filme','Curta','Documentário']){
    const x=cinemaResult555({...h,format},[br])
    eq(draft150({format},x).release,'2027-01-21','Brazilian release')
    eq(draft150({format,release:'2027-02-10'},x).release,'2027-02-10','manual date')
    eq(cinemaResult555({...h,format},[]).release,'','no global fallback')
   }
   eq(cinemaResult555(h,[{...br,meta:{...br.meta,author:'Outra Pessoa'}}]).release,'','other director')
   eq(cinemaResult555(h,[{...br,meta:{...br.meta,imdb22:'tt7654321'}}]).release,'','other id')
   eq(cinemaResult555(h,[br,{...br,brDate554:'2027-01-28'}]).release,'','conflict')
   eq(cinemaResult555({...h,format:'Série'},[br]).release,h.release,'tv unchanged')
   eq(h.release,'2026-12-25','original unchanged')
  })
  await test('5.5.5 · busca de cadastro e pedidos do projeto',async()=>{
   const original=avLookup22,seed={title:'Filme Modelo',format:'Filme'}
   try{
    avLookup22=async key=>key==='localFilm'?[{meta:{title:seed.title,author:'Pessoa Modelo',release:'2026'}}]:key==='adoroBR'?[{meta:{title:seed.title,author:'Pessoa Modelo',release:'2027'},brDate554:'2027-01-21',brLink554:'https://www.adorocinema.com/filmes/filme-1234567/'}]:[]
    const list=await search150(seed,false,()=>true,false,true,partial=>assert(!partial.some(x=>x.release==='2026'),'no interim foreign date'),{},true)
    assert(list.length&&list.every(x=>x.release==='2027-01-21'),'only BR date')
   }finally{avLookup22=original}
   for(const partner of [true,false])assert(prompt260('Filme',partner).includes('estreia brasileira'),'prompt')
   const fix=targetPrompt261([{fields:['release'],format:'Filme'}])
   assert(fix.includes('estreia brasileira')&&fix.includes('source'),'fix prompt')
   assert(!targetPrompt261([{fields:['themes']}]).includes('estreia brasileira'),'only if requested')
  })

  await test('5.5.6 · conexão, janela oculta e pausa voluntária',async()=>{
   const c={settings:{},save:async()=>true},q=[{m:film550},{m:{...film550,title:'Outro'}}],old=navigator.onLine,h=document.hidden
   let n=0,waits=0
   try{
    await consult550(c,q,async()=>{if(++n===1)navigator.onLine=false;return remote550},async ms=>{
     if(ms!==1000)return
     assert(++waits<=2,'wait bounded')
     navigator.onLine=true;document.hidden=waits===1
    })
    eq([n,waits],[2,1],'automatic continuation')
    navigator.onLine=false
    await consult550(c,q,async()=>{throw Error()},async()=>{c.releaseState550.pause542=true})
    assert(c.releaseState550.pause542&&!c.releaseState550.scanning540,'manual pause while waiting')
   }finally{navigator.onLine=old;document.hidden=h}
  })
  await test('5.5.6 · falhas isoladas, persistência e retomada seletiva',async()=>{
   let writes=0
   const c={settings:{},save:async()=>++writes>1},q=Array.from({length:5},(_,i)=>({m:{...film550,title:'Teste '+i}})),calls=[]
   await consult550(c,q,async m=>{calls.push(m.title);if(calls.length<=3||m===q[0].m)throw Error('timeout');return remote550},async()=>{if(calls.length===8)c.releaseState550.pause542=true})
   eq(calls.length,8,'three failures do not skip family')
   eq(progress541(q.map(x=>key550(x.m)),c.settings.dates550).checked,4,'four successes')
   const retry=[]
   await consult550(c,q,async m=>{retry.push(m.title);return remote550},async()=>{})
   eq(retry,['Teste 0'],'retry only failure')
  })
  await test('5.5.6 · limite temporário preserva a fila',async()=>{
   const c={settings:{},save:async()=>true},game={...film550,format:'Jogo',platform:'Steam',title:'Jogo'},calls=[]
   const before565=Date.now,start565=Date.now();Date.now=()=>start565;try{
   let waited=0
   await consult550(c,[{m:film550},{m:{...film550,title:'Outro'}},{m:game}],async m=>{
    calls.push(m.title);if(calls.length===1)throw Error('429')
    if(calls.length===4)assert(waited>=60000,'cooldown');else eq(waited,0,'immediate')
    return remote550
   },async ms=>{waited+=ms;assert(waited<70000,'bounded')})
   eq(calls,[film550.title,'Outro','Jogo',film550.title],'order')
   assert(!c.releaseState550.retry540,'recovered')
   }finally{Date.now=before565}
  })
  await test('5.5.6 · 636 fichas, bloqueio prolongado e retomada',async()=>{
   const c={settings:{},save:async()=>true},q=Array.from({length:636},(_,i)=>({m:{...film550,title:'Teste '+i,...(i>=100?{format:'Jogo',platform:'Steam'}:{})}}))
   let games=0,blocked=0,restored=0
   await consult550(c,q,async m=>{
    if(m.format==='Jogo'){games++;return}
    if(++blocked<=4)throw Error('429')
    restored++;return remote550
   },async()=>{})
   eq([games,blocked,restored],[536,104,100],'recover without clicking')
   eq(progress541(q.map(x=>key550(x.m)),c.settings.dates550).checked,636,'complete')
  })

  async function authors557(run){
   const prior=new Map(store),settings=core.settings,old=navigator.onLine,h=document.hidden,now=Date.now,host='www.wikidata.org',limit=coverPause.get(host)
   let clock=now()
   try{
    store.clear();core.settings={};coverPause.delete(host);Date.now=()=>clock
    add('Autores/Pessoa Sintética.md',author540,'')
    add('Autores/Estúdio Modelo.md',studio543,'')
    add('Obras/Modelo.md',{type:'work',format:'Jogo',title:'Modelo',creator:studio543.title},'')
    await run(host,async ms=>{clock+=ms;if(clock-now()>3000000)throw Error('loop')},{Q101:entity540('Q101'),Q564:studioItem543()})
   }finally{
    Date.now=now;document.hidden=h;navigator.onLine=old;core.settings=settings
    store.clear();for(const [k,v] of prior)store.set(k,v)
    if(limit)coverPause.set(host,limit);else coverPause.delete(host)
   }
  }
  await test('5.5.7 · autores e estúdios retomam após perda de conexão e janela oculta',()=>authors557(async(host,tick,data)=>{
   let calls=0,waits=0
   const scan=(c,rows,active)=>scan540(c,rows,active,async ids=>{
    if(++calls===1)navigator.onLine=false
    return data
   },null,tick)
   await consult542(core,scan,async ms=>{await tick(ms);navigator.onLine=true;document.hidden=++waits===1})
   eq([calls,waits],[2,1],'resumed')
   eq(core.settings.life540.Q101.died,'2024-05-07','author')
   eq(core.settings.life540['studio:Q564'].born,'2000-02-05','studio')
  }))
  await test('5.5.7 · Retry-After e retomada só do estúdio pendente',()=>authors557(async(host,tick,data)=>{
   const calls=[];let until
   const scan=(c,rows,active)=>scan540(c,rows,active,async ids=>{
    calls.push(ids.slice().sort())
    if(calls.length===1)return {Q101:data.Q101}
    if(calls.length===2){until=Date.now()+150000;coverPause.set(host,until);throw Error('429')}
    return data
   },null,tick)
   await consult542(core,scan,tick)
   eq(calls,[['Q101','Q564'],['Q564'],['Q564']],'selective')
   assert(Date.now()>=until&&!core.retry540,'server delay')
  }))
  await test('5.5.7 · falha isolada tem nova tentativa',()=>authors557(async(host,tick,data)=>{
   let calls=0
   await consult542(core,(c,rows,active)=>scan540(c,rows,active,async ids=>{
    calls++
    if(calls===1)return {Q564:data.Q564}
    if(calls===2)throw Error('timeout')
    return data
   },null,tick),tick)
   eq(calls,3,'single retry');assert(!core.retry540,'completed')
  }))
  await test('5.5.7 · pausa voluntária durante espera e limite persistente',()=>authors557(async(host,tick,data)=>{
   let calls=0
   const scan=(c,rows,active)=>scan540(c,rows,active,async()=>{
    if(++calls===5)return data;coverPause.set(host,Date.now()+60000);throw Error('429')
   },null,tick)
   coverPause.set(host,Date.now()+5000)
   await consult542(core,scan,async()=>{core.pause542=true})
   eq(calls,0,'no request while paused')
   await consult542(core,scan,tick)
   eq(calls,5,'auto');assert(!core.retry540&&!core.scanning540,'automatic resume')
  }))
  await test('5.5.8 · participação parcial, coautoria e coleção completa',async()=>{
   const group={f:{path:'C.md'},m:{type:'collection',title:'Trio'}}
   const works=['A; B','B','A; B'].map((creator,i)=>({f:{path:i+'.md'},m:{type:'work',format:'Livro',title:'Volume '+i,volume:i+1,creator,collection:'C.md'}}))
   const lookup=k=>k==='C.md'?group:null
   const people=people177([],works,authors177([]))
   const shown=name=>{
    const books=people.get(folded(name)).books,idx=authorGroups558(works,lookup,books)
    return [...new Set(books.map(x=>(idx.get(x.m.collection)?.group||x).f.path))]
   }
   eq(shown('A'),['0.md','2.md'],'only credited')
   eq(shown('B'),['C.md'],'all credited')
   eq(groups207(works,lookup).get('C.md').vs.length,3,'global intact')
  })
  await test('5.5.8 · contagem regressiva, espera progressiva e pausa',async()=>{
   const c={settings:{},save:async()=>true},seen=[]
   let calls=0
   await consult550(c,[{m:film550}],async()=>{calls++;throw Error('429')},async()=>{
    if(c.releaseState550.wait556){seen.push(c.releaseState550.wait556);c.releaseState550.pause542=true}
   })
   assert(calls===1&&seen[0].includes('automática'),'pause while waiting')
   eq([1,2,3,4,15].map(n=>backoff558(n,60000)),[60000,120000,240000,480000,900000],'progressive')
  })
  await test('5.5.8 · reinício respeita pausa e não repete rodada completa',async()=>{
   const previous=globalThis.localStorage,map=new Map(),c={app:{vault:{getName:()=>'Teste'}},settings:{},rows:()=>{throw Error('unexpected restart')},save:async()=>true}
   try{
    globalThis.localStorage={setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),getItem:k=>map.get(k)}
    resume558(c)
    intent558(c,true,true);assert(intent558(c,true)&&!intent558(c,false),'independent')
    intent558(c,true,false);resume558(c)
    c.settings.dates550={[key550(film550)]:{at:Date.now(),id:'ok'}}
    intent558(c,true,true)
    let count=0
    await consult550(c,[{m:film550}],async()=>{count++},async()=>{},true)
    assert(!count&&!intent558(c,true),'finished')
    await consult550(c,[{m:film550},{m:{...film550,title:'Teste pendente'}}],async()=>{count++;return remote550},async()=>{},true)
    eq(count,1,'resume pending only')
   }finally{globalThis.localStorage=previous}
  })
  await test('5.5.9 · ambas as filas avançam minimizadas com falha temporária',()=>authors557(async(host,tick,data)=>{
   document.hidden=true;navigator.onLine=true
   let authors=0,films=0,steps=0
   const wait=async ms=>{
    if(++steps>250){core.pause542=true;core.releaseState550.pause542=true;throw Error('visibility gate')}
    await tick(ms)
   }
   const scan=(c,rows,active)=>scan540(c,rows,active,async ids=>{
    if(++authors===1){coverPause.set(host,Date.now()+60000);throw Error('429')}
    return data
   },null,wait)
   await Promise.all([consult542(core,scan,wait),consult550(core,[{m:film550},{m:{...film550,title:'Outro'}}],async()=>{
    if(++films===1)throw Error('timeout')
    return remote550
   },wait)])
   eq([authors,films],[2,3],'automatic retry hidden')
   assert(document.hidden&&core.settings.life540.Q101.died&&core.settings.life540['studio:Q564'].born,'hidden authors')
   eq(Object.values(core.settings.dates550).filter(x=>x.at).length,2,'hidden releases')
  }))
  await test('5.5.9 · minimizar durante uma requisição preserva resposta e pausa manual',()=>authors557(async(host,tick,data)=>{
   let calls=0
   await consult542(core,(c,rows,active)=>scan540(c,rows,active,async()=>{
    document.hidden=true;calls++;return data
   },null,tick),tick)
   eq(calls,1,'no duplicate')
   assert(core.settings.life540.Q101.died,'accepted while hidden')
   await consult550(core,[{m:film550},{m:{...film550,title:'Outro'}}],async()=>{calls++;core.releaseState550.pause542=true;return remote550},tick)
   eq(calls,2,'pause respected')
  }))
  await test('5.6.0 · fechar o Diagnóstico preserva as duas consultas em execução',()=>authors557(async(host,tick,data)=>{
   const old=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   let release
   const hold=new Promise(resolve=>release=resolve)
   let a,b
   try{
    add('Obras/Filme Simulado.md',film550,'')
    await inspectVault(core,()=>{})
    const dlg=modalList.at(-1)
    assert(core.lifeProgress540&&core.releaseState550.lifeProgress540,'both rows')
    a=consult542(core,(c,rows,active)=>scan540(c,rows,active,async()=>{await hold;return data},null,tick),tick)
    b=consult550(core,[{m:film550}],async()=>{await hold;return remote550},tick)
    dlg.close()
    assert(!core.lifeProgress540&&!core.releaseState550.lifeProgress540,'detached')
    assert(core.scanning540&&core.releaseState550.scanning540,'running')
    release();await Promise.all([a,b])
    assert(core.settings.life540.Q101.died&&core.settings.dates550[key550(film550)].at,'saved with dialog closed')
   }finally{release();await Promise.all([a,b]);core.rawMeta330=old;vault.on=oldOn;vault.offref=oldOff}
  }))
  await test('5.6.0 · 542 lançamentos, sem esperas entre respostas conclusivas',async()=>{
   const c={settings:{},save:async()=>true},q=Array.from({length:542},(_,i)=>({m:{...film550,title:'Filme '+i}}))
   let calls=0,waited=0
   await consult550(c,q,async()=>{if(++calls===1)throw Object.assign(Error('missing'),{status560:404})},async ms=>{waited+=ms})
   eq([calls,waited],[542,0],'no sleep')
   eq(progress541(q.map(x=>key550(x.m)),c.settings.dates550),{checked:542,unknown:542,failed:0,total:542},'no match')
  })
  await test('5.6.0 · prazo curto da fonte não retém outra obra da mesma mídia',async()=>{
   const c={settings:{},save:async()=>true},log=[]
   let ms=0
   await consult550(c,[{m:film550},{m:{...film550,title:'B'}}],async m=>{
    log.push(m.title)
    if(log.length===1)throw Object.assign(Error('429'),{retryAt558:Date.now()+3000})
    if(log.length===2)eq(ms,0,'other work')
    return remote550
   },async dt=>{ms+=dt})
   eq(log,[film550.title,'B',film550.title],'order')
   assert(ms>=2990&&ms<=3010,'server interval')
  })
  await test('5.6.1 · ano bibliográfico e cache anterior não antecipam impresso',async()=>{
   const m={type:'work',format:'Mangá',title:'Modelo Vol. 6',volume:6,isbn:'9788535914849',release:'2098-02-08'}
   const url='https://brasilapi.com.br/api/isbn/v1/'+m.isbn
   for(const release of ['2023','2023-01','2023-01-02']){
    eq(compare550(m,{url,release}).changes,[],'weak')
    assert(!plan550(doc(m),{id:url,at:Date.now(),changes:[{s:0,e:0,old:m.release,d:release}]}),'cached')
   }
   assert(!plan550(doc(m),item550(m,{url,release:'2098-02-15'})),'unverified change')
   assert(!plan550(doc(m),item550(m,{url:'https://rocco.com.br/livro',release:'2026-01-08'})),'URL alone')
  })
  await test('5.6.1 · manter data, reconsultar e desfazer no Diagnóstico',async()=>{
   const save561=core.save,prior=new Map(store),settings=core.settings,old=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   const f=add('Obras/Teste.md',film550,'Anotação')
   const raw=get(f).raw
   core.settings={...settings,keptDates561:{},dates550:{[key550(film550)]:item550(film550)}}
   try{
    await inspectVault(core,()=>{},null,{mode:'Lançamentos'})
    const dlg=modalList.at(-1)
    core.save=async()=>false
    clicked(dlg,'Manter minha data').click()
    await wait(()=>dlg.contentEl.textContent.includes('Não foi possível salvar a decisão'),'save failure')
    eq(core.settings.keptDates561,{},'rollback')
    core.save=async()=>true
    clicked(dlg,'Manter minha data').click()
    await wait(()=>modalList.at(-1)!==dlg&&modalList.at(-1).contentEl.textContent.includes('Datas Mantidas'),'kept')
    const second=modalList.at(-1)
    const has=k=>core.settings.keptDates561[k]
    assert(!plan550(raw,item550(film550),date(),f.path,has),'persistent')
    assert(plan550(raw,item550(film550),date(),'Outra.md',has),'separate file')
    assert(plan550(raw,item550(film550,{...remote550,release:'2099-04-02'}),date(),f.path,has),'new proposal')
    eq(get(f).raw,raw,'untouched')
    clicked(second,'Desfazer').click()
    await wait(()=>modalList.at(-1)!==second&&modalList.at(-1).contentEl.textContent.includes('Manter minha data'),'restored')
    eq(get(f).raw,raw,'unchanged')
   }finally{
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of prior)store.set(k,v)
    core.save=save561;core.settings=settings;core.rawMeta330=old;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('5.6.1 · manter nascimento sem ocultar falecimento',async()=>{
   const m={...author540,born:'1950-01-03',died:'2024-05-06'}
   const item=record540(entity540('Q101'),'Q101'),raw=doc(m)
   const p=plan540(raw,item,'A.md',()=>false)
   eq(p.keep561.length,2,'separate fields')
   const next=plan540(raw,item,'A.md',k=>k===p.keep561[0].key)
   eq(splitDoc(next.after).m.born,m.born,'kept')
   eq(splitDoc(next.after).m.died,'2024-05-07','other alert')
  })
  await test('5.6.3 · período da edição, precisão e cache antigo',async()=>{
   const m={type:'work',format:'Livro',title:'Modelo',publisher:'Modelo',isbn:'9788535914849',release:'2020'}
   const query=async (seed,d)=>printDates552(seed,seed.isbn,async url=>url.includes('googleapis')?{items:[{volumeInfo:{title:m.title,publisher:m.publisher,industryIdentifiers:[{identifier:m.isbn}],publishedDate:d}}]}:{})
   for(const d of ['1985','1985-03-20','2019-12','2021-04-01']){
    assert(!await query(m,d),'historical '+d)
    assert(!plan550(doc(m),{at:Date.now(),id:'https://books.google.com/books?vid=ISBN'+m.isbn,changes:[{s:0,e:0,old:m.release,d}]}),'legacy')
   }
   const month={...m,release:'2020-11'}
   assert(!await query(month,'2020-10-22'),'other month')
   const candidate=await query(month,'2020-11-22')
   assert(plan550(doc(month),item550(month,candidate)).details[0].includes('Maior precisão'),'same month')
   assert(!plan550(doc({...month,language:'en'}),item550(month,candidate)),'edition changed')
   assert(!await query({...m,release:''},'1985'),'single aggregate without date')
  })
  await test('5.6.3 · ISBN, idioma, volume, editora e paginação',async()=>{
   const m={type:'work',format:'Mangá',title:'Modelo Vol. 6',publisher:'Modelo',volume:6,language:'pt',total:180,isbn:'9788535914849',release:'2020'}
   const b={title:m.title,publisher:m.publisher,language:'pt',pageCount:180,industryIdentifiers:[{identifier:m.isbn}],publishedDate:'2020-02-20'}
   const query=x=>printDates552(m,m.isbn,async u=>u.includes('googleapis')?{items:[{volumeInfo:{...b,...x}}]}:{})
   assert(await query({}),'exact')
   for(const mismatch of [{language:'ja'},{title:'Modelo'},{title:'Modelo Vol. 7'},{publisher:''},{publisher:'Outro'},{pageCount:200},{industryIdentifiers:[...b.industryIdentifiers,{identifier:'9780306406157'}]}])assert(!await query(mismatch),'mismatch '+JSON.stringify(mismatch))
  })
  await test('5.6.3 · previsão da editora e confirmação entre catálogos',async()=>{
   const m={type:'work',format:'Livro',title:'Exemplo',publisher:'Rocco',isbn:'9788535914849',release:'2098-05-01'}
   const hit=await printDates552(m,m.isbn,async()=>[{name:m.title,sku:m.isbn,attributes:[{name:'Data de publicação',terms:[{name:'07/07/2098'}]}]}])
   assert(plan550(doc(m),item550(m,hit)).details[0].includes('Adiamento'),'publisher')
   const seed={...m,publisher:'Modelo',release:''}
   const release='2022-02-02'
   const result=await printDates552(seed,seed.isbn,async u=>u.includes('googleapis')?{items:[{volumeInfo:{title:m.title,publisher:seed.publisher,industryIdentifiers:[{identifier:m.isbn}],publishedDate:release}}]}:{title:m.title,publishers:[seed.publisher],isbn_13:[m.isbn],publish_date:release})
   assert(plan550(doc(seed),item550(seed,result)),'two sources')
  })
  await test('5.6.3 · capa da obra não fornece lançamento da edição',async()=>{
   try{
    globalThis.mock540=async()=>({status:200,json:{docs:[{title:'Modelo',first_publish_year:1985,cover_i:123,editions:{docs:[{title:'Modelo',cover_i:123}]}}]}})
    const hits=await catalog('books','Modelo')
    assert(hits.length===1&&!hits[0].meta.release&&!hits[0].name.includes('1985'),'no original year')
   }finally{delete globalThis.mock540}
  })
  await test('5.6.4 · recuperação por edição, seleção, desfazer e contagem compacta',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir,oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref,settings=core.settings
   store.clear();vault.configDir='.obsidian';core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   const m={type:'work',title:'Livro Modelo',publisher:'Modelo',format:'Livro',release:'1985',isbn:'9788535914849',status:states[2],rating:4,total:300}
   const f=add('Obras/Livro Modelo.md',m,'Texto preservado'),raw=get(f).raw
   add('Autores/Exemplo.md',author540,'')
   const key=old=>'r'+key550({...m,release:old}).slice(-64)
   const hit=old=>({at:Date.now()-10*day540,id:'https://books.google.com/books?vid=ISBN'+m.isbn,changes:[{s:0,e:0,old,d:m.release}]})
   const cache={[key('2020')]:hit('2020')}
   core.settings={dates550:cache,life540:{Q101:{at:Date.now(),id:''}}}
   try{
    const idx=index564(cache,[{f,m}])
    assert(restoreDate564(raw,m,f.path,idx),'match')
    for(const x of [{...m,release:'2019'},{...m,publisher:'Outro'},{...m,volume:3},{...m,isbn:'9780306406157'}])assert(!restoreDate564(doc(x),x,f.path,idx),'preserve edits')
    assert(!restoreDate564(raw,m,f.path,index564(cache,[{m,f},{m,f:{path:'Outra.md'}}])),'duplicate')
    assert(!restoreDate564(raw,m,f.path,index564({...cache,[key('2018')]:hit('2018')},[{m,f}])),'ambiguous')
    await inspectVault(core,()=>{},null,{mode:'Lançamentos'})
    const dlg=modalList.at(-1),row=dlg.contentEl.querySelectorAll('.diag-alert').find(r=>r.textContent.includes('Restaurar data anterior'))
    assert(row&&row.textContent.includes('1985 → 2020'),'preview')
    const label=dlg.contentEl.querySelector('.label564')
    assert(label.querySelector('.hint542')&&label.querySelector('span'),'compact')
    captureFixture('restore564',dlg.contentEl,dlg.modalEl)
    row.querySelector('input[type=checkbox]').click()
    clicked(dlg,'Resolver Seleção').click();await wait(()=>modalList.at(-1)!==dlg,'confirm')
    clicked(modalList.at(-1),'Confirmar').click()
    await wait(()=>splitDoc(get(f).raw).m.release==='2020','commit')
    await wait(()=>!core.lock150,'unlocked')
    eq(splitDoc(get(f).raw).m,{...m,release:'2020'},'release only')
    assert(get(f).raw.includes('Texto preservado'),'body')
    eq(await undo260(core),1,'undo');eq(get(f).raw,raw,'restored')
   }finally{
    core.settings=settings
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir;core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff
   }
  })
  await test('5.6.5 · consulta parcial e cache de falhas de lançamentos',async()=>{
   const q=Array.from({length:529},(_,i)=>({m:{type:'work',format:'Livro',isbn:'9788535914849',title:'Modelo '+i,publisher:'Modelo',release:'2020'}}))
   const keys=q.map(x=>key550(x.m)),dates550=Object.fromEntries(keys.map((k,i)=>[k,i<108?{at:Date.now(),id:i<30?'ok':''}:{failed541:Date.now()}]))
   const c={settings:{dates550},save:async()=>true}
   let calls=0
   await consult550(c,q,async m=>{
    if(++calls>421){c.releaseState550.pause542=true;throw Error('loop')}
    return printDates552(m,m.isbn,async url=>{
     if(url.includes('googleapis'))throw Object.assign(Error('429'),{status560:429})
     return {key:'/books/OL1M',isbn_13:[m.isbn],title:m.title}
    })
   },async()=>{},true)
   eq(calls,421,'only failed')
   eq(progress541(keys,c.settings.dates550),{checked:529,unknown:499,failed:0,total:529},'no safe date')
   assert(q.every(({m})=>m.release==='2020')&&!Object.values(c.settings.dates550).some(x=>x.changes?.length),'no change')
  })
  await test('5.6.5 · erro definitivo não retém a fila nem recebe confirmação',async()=>{
   const q=[{m:film550},{m:{...film550,title:'Outro'}}],c={settings:{},save:async()=>true},keys=q.map(x=>key550(x.m))
   let calls=0
   await consult550(c,q,async m=>{
    if(++calls>2)c.releaseState550.pause542=true
    if(m===film550)throw Object.assign(Error('403'),{status560:403})
    return remote550
   },async()=>{})
   eq(calls,2,'no loop')
   assert(c.settings.dates550[keys[0]].unavailable565,'unavailable')
   eq(progress541(keys,c.settings.dates550).checked,1,'no false success')
   await consult550(c,q,async()=>{calls++;return remote550},async()=>{})
   eq(calls,3,'selective retry')
  })
  await test('5.6.5 · falha transitória em todos os catálogos continua até resposta',async()=>{
   const c={settings:{},save:async()=>true},m={type:'work',format:'Livro',isbn:'9788535914849',title:'Modelo',publisher:'Modelo',release:'2020'}
   let n=0
   await consult550(c,[{m}],async()=>{
    n++
    if(n>6)c.releaseState550.pause542=true
    return printDates552(m,m.isbn,async url=>{
     if(url.includes('googleapis'))throw Object.assign(Error('503'),{status560:503})
     if(n<6)throw SyntaxError('invalid JSON')
     throw Object.assign(Error('missing'),{status560:404})
    })
   },async()=>{})
   eq(n,6,'automatic retry')
   eq(progress541([key550(m)],c.settings.dates550).unknown,1,'no date')
  })
  await test('5.6.5 · consulta brasileira parcial não sugere outra região',async()=>{
   const m={...film550,creator:'Pessoa Modelo'}
   for(const source of ['wdFilm','adoroBR'])assert(!await cinema554(m,async k=>{if(k===source)throw Error('timeout');return []}),'no date')
  })
  const source570='https://example.org/item',description570='Uma miniatura de teste para conferir a identificação de produtos físicos.'
  const author570={title:'Fábrica Modelo',id:'fab',organization:true,summary:description570,source:source570,country:'Brasil',portraitUnavailable:true}
  function fixture570(format){
   return {title:'Modelo '+format,authors:['fab'],owner:'me',format,release:'2022',source:source570,stock:'wishlist',summary:description570,coverQuality:'limited',favorite:true,rating:4,...(format==='LEGO'?{productCode:'00123',total:608}:{productCode:'00-A/2.3'})}
  }
  for(const format of ['LEGO','Figures']){
   const work=fixture570(format),authors=[author570],collection={authors:['fab'],id:'g',title:'Linha '+format,summary:description570,source:source570,owner:'me',format}
   const item={...work,volume:1,collection:'g'},pack={schema:schema260,authors,works:[item],collections:[collection]}
   await test('5.7.0 · '+format+' cadastro /1 e /2, coleção, estoque, nota, exportações',async()=>{
    for(const payload of [pack,{schema:schema500,op:'add',authors,collections:[collection],columns:Object.keys(item),rows:[Object.values(item)]}]){
     const plan=await plan260(core,JSON.stringify(payload))
     const docs=plan.changes.map(c=>({...splitDoc(c.after),f:{path:c.path}}))
     const x=docs.find(x=>x.m.type==='work'),m=x.m
     assert(m.collection&&m.creator===author570.title&&docs.some(x=>x.m.organization),'linked')
     assert(!history(x.body).length&&!m.date&&!m.language&&!m.isbn&&!m.issn&&!m.position&&m.wishlist&&m.rating===4,'no consumption')
     assert(!progress(m)&&!playable200(m)&&!fieldWarnings200(m,new Map(),m.title).length,'no progress or false warnings')
     const data=JSON.parse(compact500(docs,{})),full=JSON.parse(catalogSnapshot352(docs,{}).json).works[0]
     eq([full.productCode,full.total,full.status],[work.productCode,work.total,undefined],'full')
     eq(data.profiles.me.works[0][data.works.indexOf('productCode')],work.productCode,'compact')
     assert(fieldChoices261([x]).productCode&&!!fieldChoices261([x]).total===(format==='LEGO'),'correction')
    }
   })
   await test('5.7.0 · '+format+' registro, edição, correção, perfis e proteção contra consumo',async()=>{
    const e=await checkOpen('quick',null),title='Produto '+format
    change(input(e,'Formato'),format);change(input(e,'Título'),title);change(input(e,'Fabricante'),author570.title);change(input(e,'Código de Produto'),work.productCode)
    if(format==='LEGO')change(input(e,'Total de Peças'),'608')
    await save(e)
    const path='Obras/'+title+'.md',r=store.get(path),d=splitDoc(r.raw)
    try{
     assert(!history(d.body).length&&!d.m.date&&d.m.productCode===work.productCode&&!d.m.language,'quick')
     const target={title,productCode:work.productCode,kind:'work',owner:'me',format}
     const set={stock:'wishlist',rating:3.5}
     for(const p of [{schema:schema260,personal:[{target,set}]},{schema:schema500,op:'edit',format,owner:'me',columns:['title','productCode'],rows:[[title,work.productCode]],set}]){
      const plan=await plan260(core,JSON.stringify(p)),after=splitDoc(plan.changes[0].after)
      assert(after.m.wishlist&&!after.m.date&&after.m.rating===3.5&&!history(after.body).length,'personal')
     }
     const patch={productCode:'00075',...(format==='LEGO'?{total:771}:{})}
     const id=fixId260(path,r.raw,[...Object.keys(patch),'$replace'])
     for(const p of [{schema:schema260,fixes:[{id,replace:true,set:patch,source:source570}]},{schema:schema500,op:'fix',columns:['id','source','replace','set'],rows:[[id,source570,true,patch]]}]){
      const z=await plan260(core,JSON.stringify(p)),m=splitDoc(z.changes[0].after).m
      assert(m.productCode==='00075'&&m.owned===d.m.owned&&(format!=='LEGO'||m.total===771),'fix')
     }
    }finally{store.delete(path)}
   })
   await test('5.7.0 · '+format+' duplicatas, elegibilidade e isolamento',async()=>{
    const m={...work,type:'work',creator:author570.title,status:states[2],wishlist:true},x={m,f:{path:'Obras/Produto.md'}}
    assert(duplicate150(m,{...m,title:'Alternativo'})&&!duplicate150(m,{...m,creator:'Outra fábrica'})&&!duplicate150(m,{...m,format:format==='LEGO'?'Figures':'LEGO'}),'identity')
    assert(authorSection203(m)==='Outros'&&matchesShelf21(m,{shelf:'Outros',format8:format,collection:'Wishlist'}),'shelf')
    assert(homePlan290([x],[]).buy.length&&!oracle201([x]).length&&!recommendRows370([x],[],{}).length,'purchase only')
    assert(!predictorData400([x],[]).samples.me.length,'affinity')
    for(const bad of [{status:'completed'},{consumedYear:2019},{progress:{percent:20}},{isbn:'9788535914849'},{productCode:123},format==='LEGO'?{total:0}:{total:5}]){
     let rejected=false
     try{validPack260(JSON.stringify({...pack,works:[{...item,...bad}]}))}catch{rejected=true}
     assert(rejected,'invalid '+JSON.stringify(bad))
    }
   })
  }
  await test('5.7.0 · Outros preservados, Figures sem código e ordem por peças',async()=>{
   const w=fixture570('Figures');delete w.productCode
   validPack260(JSON.stringify({schema:schema260,authors:[author570],works:[w]}))
   for(const f of ['Música','Álbum','Podcast','Outro','Vídeo'])assert(media.includes(f)&&!collect(f)&&authorSection203({format:f})==='Outros','legacy '+f)
   const q=[608,771].map(total=>({m:{format:'LEGO',total},f:{path:String(total)}}))
   eq(shelfRows207(q,null,'morePieces',()=>false,x=>x.f.path).map(x=>x.m.total),[771,608],'order')
  })
  await test('5.7.0 · Diagnóstico de produtos sem exigências culturais',async()=>{
   const old=new Map(store),oldRaw=core.rawMeta330,oldOn=vault.on,oldOff=vault.offref
   store.clear();core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   try{
    for(const format of ['LEGO','Figures'])add('Obras/'+format+'.md',{type:'work',title:format,format,creator:'Oficina',status:states[2],owned:true,summary:'Produto fictício',emptyHistory:true},'## Histórico')
    await inspectVault(core,()=>{},null,{})
    const dlg=modalList.at(-1),alerts=dlg.contentEl.querySelectorAll('.diag-alert').map(r=>r.textContent).join(' ')
    assert(alerts.includes('total de peças')&&alerts.includes('código de produto')&&!/idioma|ISBN|ISSN|Sem temas|progresso|histórico|Duração/i.test(alerts),alerts)
    dlg.close()
   }finally{store.clear();for(const [k,v] of old)store.set(k,v);core.rawMeta330=oldRaw;vault.on=oldOn;vault.offref=oldOff}
  })
  for(const format of ['LEGO','Figures'])await test('5.7.0 · '+format+' agrupar fichas existentes e abrir ficha',async()=>{
   const old=new Map(store)
   try{
    const rows=[['A '+format,'011'],['B '+format,'012']]
    for(const [title,productCode] of rows){
     const f=add('Obras/'+title+'.md',{type:'work',title,format,creator:author570.title,productCode,...(format==='LEGO'?{total:608}:{}),status:states[2],owned:true,emptyHistory:true},'## Histórico')
     const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:true,path:f.path,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
     try{
      const d=Object.assign(Object.create(Diary.prototype),core);d.drawBody24(p)
      assert(root.textContent.includes(productCode)&&!root.textContent.includes('Registrar')&&!root.textContent.includes('Pendente'),root.textContent.slice(0,210))
     }finally{root.remove()}
    }
    const z=await plan260(core,JSON.stringify({schema:schema500,op:'edit',format,owner:'me',columns:['title','productCode'],rows,group:{title:'Linha '+format,source:source570,summary:description570}}))
    const docs=z.changes.map(c=>splitDoc(c.after).m)
    assert(docs.some(m=>m.type==='collection')&&docs.filter(m=>m.type==='work'&&m.collection&&!m.date).length===2,'group')
   }finally{store.clear();for(const [k,v] of old)store.set(k,v)}
  })
  const id571='B0TEST0001',url571='https://www.amazon.com.br/dp/'+id571,other571='https://shop.example.org/a?variant=01',raw571='https://amazon.com.br/Modelo/gp/product/'+id571+'/ref=abc?tag=foo&th=1&psc=1'
  await test('5.7.1 · Produtos existentes, buscas de set e contexto',async()=>{
   for(const [m,q] of [
    [{format:'LEGO',title:'Flor',productCode:'00013'},'LEGO 00013'],
    [{format:'LEGO',title:'LEGO Flor Vol. 7',volume:7},'LEGO Flor'],
    [{format:'Figures',creator:'Modelo',productCode:id571,title:'Modelo Lua',collection:'Coleções/Universo.md'},'Modelo '+id571+' Lua'],
    [{format:'Figures',creator:'Modelo',title:'Universo Lua',collection:'Coleções/Modelo Universo.md'},'Modelo Universo Lua'],
    [{format:'Figures',title:'Lua'},'Lua']]){
     const before=JSON.stringify(m),u=new URL((await shops639(m))[0].url)
     eq([u.pathname,u.searchParams.get('k'),JSON.stringify(m)],['/s',q,before],'search')
    }
  })
  await test('5.7.1 · Prioridade, variantes, ISBN e Steam',async()=>{
   eq(list571([raw571,url571,other571+'&utm_source=a']),[url571,other571],'canonical')
   eq(list571([url571+'?seller=2&ref_=foo&variant=07']),[url571+'?seller=2&variant=07'],'specific')
   const m={format:'LEGO',title:'Modelo',asin:'B0TEST0002',shopLinks639:[other571,raw571,url571]}
   eq((await shops639(m)).map(x=>x.url),[url571,other571],'manual')
   eq((await shops639({...m,shopLinks639:[]}))[0].url,url571.slice(0,-1)+'2','asin')
   eq((await shops639({format:'Livro',isbn:'9780306406157'}))[0].url,'https://www.amazon.com.br/dp/0306406152','isbn')
   const g={format:'Jogo',platform:'Steam',title:'Modelo',steamAppId:42}
   eq((await shops639(g))[0].url,steam202(42,'Modelo').url,'steam')
   eq((await shops639({...g,shopLinks639:[other571]}))[0].url,other571,'manual store')
  })
  await test('5.7.1 · URLs inseguras, buscas e identificadores inválidos',async()=>{
   for(const bad of [{asin:1234567890},{asin:'A123'},{asin:'A12345678!'},{shopLinks639:other571},...['http://shop.example.org/p','https://127.0.0.1/p','https://x.local/p','https://user@shop.example.org/a','https://www.amazon.com.br/s?k=foo','https://www.amazon.com.br/dp/1234','https://shop.example.org/search?q=test'].map(x=>({shopLinks639:[x]}))]){
    let blocked=false
    try{validPack260(JSON.stringify({schema:schema260,authors:[author570],works:[{...fixture570('Figures'),...bad}]}))}catch{blocked=true}
    assert(blocked,'invalid '+JSON.stringify(bad))
   }
  })
  await test('5.7.1 · Cadastro /1 e /2, extração e índice privado',async()=>{
   for(const format of ['LEGO','Figures']){
    const w={...fixture570(format),shopLinks639:[raw571,other571,url571]},authors=[author570]
    for(const payload of [{schema:schema260,authors,works:[w]},{schema:schema500,op:'add',authors,columns:Object.keys(w),rows:[Object.values(w)]}]){
     const z=await plan260(core,JSON.stringify(payload)),docs=z.changes.map(c=>({...splitDoc(c.after),f:{path:c.path}}))
     const m=docs.find(x=>x.m.type==='work').m
     eq([m.asin,m.shopLinks639],[id571,[url571,other571]],'import')
     const data=JSON.parse(compact500(docs,{})),r=data.profiles.me.works[0]
     eq([r[data.works.indexOf('asin')],r[data.works.indexOf('shopLinks639')]], [id571,[url571,other571]],'private')
    }
   }
  })
  await test('5.7.1 · Edição aditiva, correções, prévia e desfazer',async()=>{
   const old=new Map(store),adapter=vault.adapter,files=new Map(),oldDir=vault.configDir
   store.clear();vault.configDir='.obsidian'
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   try{
    const format='Figures',title='Estrela Modelo',productCode='A-01',m={type:'work',format,title,productCode,creator:'Modelo',wishlist:true,shopLinks639:[other571],rating:4,emptyHistory:true,status:states[2]}
    const f=add('Obras/Estrela Modelo.md',m,'## Histórico'),raw=get(f).raw
    const set={asin:id571,shopLinks639:[raw571]},target={title,format,kind:'work',owner:'me',productCode}
    for(const p of [{schema:schema260,personal:[{target,set}]},{schema:schema500,op:'edit',owner:'me',format,columns:['title','asin','shopLinks639'],rows:[[title,id571,[raw571]]]}]){
     const z=await plan260(core,JSON.stringify(p)),next=splitDoc(z.changes[0].after).m
     eq([next.shopLinks639,next.asin,next.rating],[[other571,url571],id571,4],'merge')
    }
    const fields=Object.keys(set),id=fixId260(f.path,raw,[...fields,'$replace'])
    const choices=fieldChoices261([{m,f}]);assert(choices.asin&&choices.shopLinks639,'fields')
    const targets=await targetRead261(core,[{m,f}],fields,()=>true)
    assert(targets?.[0].productCode===productCode&&targets[0].id===id,'request')
    for(const p of [{schema:schema260,fixes:[{id,replace:true,source:source570,set}]},{schema:schema500,op:'fix',columns:['id','replace','source','set'],rows:[[id,true,source570,set]]}]){
     const z=await plan260(core,JSON.stringify(p)),next=splitDoc(z.changes[0].after).m
     eq([next.shopLinks639,next.asin,next.rating],[[url571],id571,4],'replace')
     eq(get(f).raw,raw,'preview')
     await commit260(core,z.changes);eq(splitDoc(get(f).raw).m.shopLinks639,[url571],'commit')
     await undo260(core);eq(get(f).raw,raw,'undo')
    }
   }finally{store.clear();for(const [k,v] of old)store.set(k,v);vault.adapter=adapter;vault.configDir=oldDir}
  })
  await test('5.7.1 · Lote de impressos e jogo, ASIN explícito e links antigos',async()=>{
   const authors=[author570],defaults={authors:['fab'],stock:'owned',owner:'me',summary:description570,release:'2024',coverQuality:'limited',publisher:'Editora Modelo',source:source570}
   const columns=['title','format','asin','shopLinks639','total','language']
   const rows=['Livro','Mangá','Quadrinho','Graphic novel'].map((f,i)=>['Exemplo '+f,f,'B0TEST000'+i,[other571],80,'pt'])
   const batch={schema:schema500,op:'add',authors,defaults,columns,rows}
   const z=await plan260(core,JSON.stringify(batch)),works=z.changes.map(c=>splitDoc(c.after).m).filter(m=>m.type==='work')
   assert(works.length===4&&works.every(m=>m.asin&&m.shopLinks639[0]===other571),'print')
   const g=await plan260(core,JSON.stringify({schema:schema260,authors,works:[{...defaults,title:'Jogo Modelo',format:'Jogo',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/42/']}]}))
   assert(g.changes.some(c=>splitDoc(c.after).m.shopLinks639?.length),'game')
   eq((await shops639({format:'LEGO',asin:id571,shopLinks639:['https://www.amazon.com.br/s?k=outro']}))[0].url,url571,'legacy search')
   eq(list571([url571+'?th=2&variant=04&tag=fake']),[url571+'?th=2&variant=04'],'variant')
  })
  await test('5.7.3 · Canal alfa e extensão da capa',async()=>{
   for(const a of [0,128,255]){
    const c={getContext:()=>({getImageData:()=>({data:[0,0,0,255,42,42,42,a]})}),toBlob:(cb,type)=>cb({type})}
    eq(coverExt573(await jpeg261(c,alpha573(c))),a===255?'.jpg':'.png','format')
   }
  })
  await test('5.7.3 · Comprar, uma vaga por formato de Outros com 62 itens',async()=>{
   const make=(name,format,collection)=>({m:{type:'work',format,title:name,creator:'Empresa',status:states[2],collection,wishlist:true},f:{path:'Obras/'+name+'.md'}})
   const items=Array.from({length:62},(_,i)=>make('Item '+i,'LEGO','Linha A'))
   const books=Array.from({length:8},(_,i)=>make('Obra '+i,'Livro'))
   const day='2026-11-02',pref={media:[],deferred:[]}
   const taste={evaluate(x){assert(cultural570(x),'contamination');return {qualifies:true,score:4,authorKeys:[],sample:x.f.path,media:'Livro',owner:'me'}}}
   const run=(list,p=pref,when=day,s={})=>pairedBuys324(curatedBuys31(homePlan290(list,[],x=>x===items[1],when,()=>4).buy,p,taste,18,buyRotation325(s,when)))
   const all=run([...items,...books]),top=all.slice(0,6)
   eq([all.length,top.filter(r=>cultural570(r.x)).length,top[0].x.f.path],[9,5,items[1].f.path],'mix')
   eq(run([items[2]]).length,1,'last odd product')
   const figure=make('Figura','Figures','Linha B');figure.m.partner240=true
   const both=[...items,figure,make('Figura 2','Figures','Linha C')]
   for(const cultural of [[],books.slice(0,1),books]){
    const rows=run([...both,...cultural])
    eq(rows.filter(r=>!cultural570(r.x)).map(r=>r.x.m.format).sort(),['Figures','LEGO'],'expanded list')
    eq(rows.filter(r=>cultural570(r.x)).length,cultural.length,'preserve cultural picks')
   }
   eq(run([...both,...books],{media:['Outros'],deferred:[]}).length,2,'filtered')
   eq(run([...both,...books],{media:['Livros'],deferred:[]}).length,8,'only books')
   const ordinary=items.slice(2),s={},one=run(ordinary);recordBuyRotation325(s,day,one)
   const ids=r=>r.slice(0,6).map(i=>i.x.f.path)
   eq(ids(run(ordinary,pref,day,s)),ids(one),'stable')
   assert(ids(run(ordinary,pref,'2026-11-03',s)).some(v=>!ids(one).includes(v)),'rotation')
   assert(!run(items,{media:[],deferred:[{path:items[1].f.path}]}).some(r=>r.x===items[1]),'deferred')
   const owned=make('Tenho','LEGO','Linha A');Object.assign(owned.m,{owned:true,wishlist:false,rating:5})
   const other=make('Outro','LEGO','Linha A');other.m.partner240=true
   const score=interest572([owned,other,...items],[],()=>false)
   assert(score(items[0]).score>0&&score(other).score===0,'isolation')
  })
  await test('5.7.4 · Acervo 2/62, paleta, margens transparentes e segurança',async()=>{
   const root=document.body.createDiv()
   try{
    const label=stockFoot572(root,Array.from({length:62},(_,i)=>({m:{owned:i<2}})))
    eq(root.querySelector('.line158 span').textContent,'2 / 62','compact count')
    assert(label.includes('2 / 62')&&root.querySelector('.pct158').textContent==='3%','percentage')
    eq([stockTone572(0,62),root.querySelector('.pct158').style.color,stockTone572(62,62)],[tone(states[2]),tone(states[0]),tone(states[1])],'colors')
    const a=new Uint8ClampedArray(400)
    eq(bounds572(a,10),null,'transparent')
    a[4*34+3]=255;a[4*65+3]=255
    eq(bounds572(a,10),{l:.3,r:.7,t:.2,b:.8},'alpha')
    eq(bounds572(a.fill(255),10),{l:0,r:1,t:0,b:1},'opaque')
   }finally{root.remove()}
  })
  await test('5.7.2 · Grade, editor e colunas de produtos em dois formatos',async()=>{
   const old=new Map(store),root=document.body.createDiv({cls:'ph-home'})
   store.clear()
   try{
    for(const format of ['LEGO','Figures']){
     const g=add('Coleções/Exemplos '+format+'.md',{type:'collection',title:'Exemplos '+format,format,creator:'Fábrica',total:4,collectionMode:'independent'},'')
     const items=['Folhas','Miniatura de Exposição','Jardim','Espécime'].map((name,i)=>add('Obras/'+name+' '+format+'.md',{type:'work',format,title:name,creator:'Fábrica',collection:g.path,volume:i+1,status:states[2],productCode:'00'+i,...(format==='LEGO'?{total:121}:{}),wishlist:i!==1,owned:i===1,emptyHistory:true},'## Histórico'))
     const e=await checkOpen('work',items[0])
     assert(input(e,'Código de Produto').closest('.ph-side154')&&input(e,'Título').closest('.ph-main154'),'columns')
     captureFixture('form572'+format,e.contentEl,e.modalEl)
     e.close()
     const d=Object.assign(Object.create(Diary.prototype),core,{size:24,settings:{groupShelf207:true,filters630:{mediaTabs21:true,shelf:'Todas',profiles18:{}}}})
     const p={el:root,native:true,path:g.path,tab:'Início',sub:'Visão Geral',stack:[],limit:24}
     d.drawBody24(p)
     const cards=root.querySelectorAll('.single572')
     assert(cards.length===4&&cards.every(card=>!card.querySelector('.foot158')&&card.style.getPropertyValue('--hue')&&!card.textContent.includes('Wishlist')),'cards '+cards.length)
     captureFixture('products572'+format,root,root)
     p.native=false;p.path=null;p.tab='Estante';d.drawBody24(p)
     assert(root.querySelector('.groupCard209 .pct158')?.textContent==='25%','group')
     assert(root.querySelector('.groupCard209 .productStack574')?.querySelectorAll('.ph-art').length===3,'product stack')
     captureFixture('shelf572'+format,root,root)
    }
   }finally{root.remove();store.clear();for(const [k,v] of old)store.set(k,v)}
  })
  await test('5.8 · Separadores, ordem, privacidade e PDF sem sobrescrever',async()=>{
   const item=(title,score,format='Filme')=>({x:{m:{title,type:'work',format,creator:'Autoria',summary:'SEGREDO'},f:{path:'PRIVADO'}},score,mode:'Consumir'})
   const groups=selection580([item('Beta',4.03),item('Alfa',4.19),item('Gama',4.13,'Livro'),item('Delta',4.72)])
   const text=list580(groups)
   eq(groups.map(g=>g.name),['Muito Alta','Alta'],'bands')
   assert(text.includes('FILMES')&&text.includes('LIVROS')&&text.indexOf('Alfa')<text.indexOf('Beta')&&!/[0-9]|PRIVADO|SEGREDO/.test(text),'text')
   const paths=new Set(),v={getAbstractFileByPath:p=>paths.has(p),createFolder:async p=>paths.add(p),createBinary:async(p,b)=>{assert(b.byteLength===7,'binary');paths.add(p)}}
   const save=()=>saveCatalogSnapshot352(v,{day:'2026-01-02',clock:'10:20:30',pdf:new Uint8Array(7).buffer},'pdf','Recomendado')
   assert((await save()).endsWith('10-20-30.pdf')&&(await save()).endsWith(' (2).pdf'),'collision')
  })
  await test('5.8.1 · PDF separa afinidades e mantém a marca em todas as páginas',async()=>{
   const create=document.createElement
   try{
    document.createElement=function(tag,...args){return tag==='canvas'?{getContext:()=>({measureText:s=>({width:s.length*7})})}:create.call(this,tag,...args)}
    const groups=affinityBands372.map(([name,,color],i)=>({name,color,sections:[{media:'Filmes',items:Array(i===2?24:1).fill({name:'Exemplo',author:'Modelo',mode:'Consumir'})}]}))
    const pdf=Buffer.from(await pdf580(groups,'2026-12-26')).toString('latin1')
    const pages=pdf.split('\nstream\n').slice(1).map(x=>x.split('endstream')[0])
    const hex=s=>Buffer.from(s).toString('hex')
    eq(pages.length,5,'page count')
    const sample=groups[0].sections[0].items[0]
    const dense=await pdf580([{...groups[0],sections:[{media:'Filmes',items:Array(29).fill(sample)}]}],'2026-12-26')
    const split=Buffer.from(dense).toString('latin1').split('\nstream\n').slice(1)
    eq(split.map(s=>s.split(hex('Exemplo')).length-1),[14,15],'compact pages')
    pages.forEach((page,i)=>{
     eq(groups.filter(g=>page.includes(hex('Afinidade '+g.name))).map(g=>g.name),[groups[[0,1,2,2,3][i]].name],'one band')
     eq(page.includes(hex('Recomendado')),i===0,'heading')
     eq(page.includes(hex('RECOMENDADO')),i===0,'footer')
     assert(page.includes(hex('P H A N T A S M A G O R I A')),'brand')
    })
   }finally{document.createElement=create}
  })
  await test('5.8.1 · Ações só para formatos adquiríveis',async()=>{
   const rows=['Filme','Série','Anime','Livro','Jogo'].map((format,i)=>({x:{m:{format,title:'Exemplo',type:'work'}},score:4,mode:i%2?'Comprar':'Consumir'}))
   const groups=selection580(rows),text=list580(groups)
   eq(groups.flatMap(g=>g.sections.flatMap(s=>s.items.map(t=>t.mode))).filter(Boolean).sort(),['Comprar','Consumir'],'PDF actions')
   eq(text.split('  ·  Comprar').length,2,'buy once')
   eq(text.split('  ·  Consumir').length,2,'consume once')
   assert(!text.split('\n').some(line=>line.endsWith('·  ')),'no trailing separator')
  })
  await test('5.8.2 · Oráculo e filas combinam afinidade, temas e mídia',async()=>{
   const works=['Filme','Livro','Filme','Filme','LEGO'].map((format,i)=>({m:{type:'work',title:'Teste '+i,format,owned:true,status:i===2?states[0]:states[2],tags:[tag30(i===3?'Drama':'Terror')]},f:{path:'item'+i}}))
   const taste={evaluate(x){assert(cultural570(x),'product');return {score:[4.27,4.1,4.05,3.7][works.indexOf(x)]}}}
   const base={media:['Filmes'],themes:['Terror'],deferred:[],bands:['Alta']}
   const bag=bands=>oracleBag206(works,'focus',base.media,date(),new Map(),bands,taste,base.themes)
   eq(bag(['Alta']).map(x=>x.f.path),['item2'],'active fallback')
   eq(bag(['Moderada']).length,0,'strict theme')
   eq(bag(['Muito Alta','Alta']).map(x=>x.f.path),['item0'],'pending fallback and rounding')
   eq(queueVisible291(works,base,taste).map(x=>x.f.path),['item2'],'cross')
   eq(queueVisible291(works,{...base,deferred:[{path:'item2'}]},taste).length,0,'hidden')
   eq(queueVisible291(works,{...base,media:[],themes:[],bands:['Baixa']},taste).length,0,'product excluded')
   eq(pairedBuys324([{rank:4,x:works[0]}],['Muito Alta']).length,1,'single filtered')
   const prefs={home291:{resume:base}}
   eq(queuePrefs291(prefs,'resume').bands,['Alta'],'persist')
   eq(queuePrefs291(prefs,'buy').bands,[],'isolated')
   eq(bands582(['bad','Alta','Alta']),['Alta'],'sanitize')
   for(const kind of [null,...homeKinds291]){
    const core={settings:{oracleThemes30:base.themes,oracleMedia206:base.media},app:{}}
    let saved
    const launch=()=>oracleDialog206(core,works,{f:{path:'focus'}},(m,b)=>{saved=[m,b]},new Map(),kind?{kind,media:base.media,count:(media,bands)=>queueVisible291(works,{...base,media,bands},taste).length}:null,taste)
    launch()
    const dlg=modalList.at(-1),c=dlg.contentEl,buttons=c.querySelectorAll('.bands582 button')
    eq(buttons.length,4,'four bands')
    buttons[1].click()
    assert(c.querySelector('.oracleFoot206 small').textContent.startsWith('1 '),'count')
    buttons[0].click();assert(!saved,'draft')
    c.querySelector('.divider582 button').click()
    assert(buttons.every(b=>b.getAttribute('aria-pressed')==='false'),'reset')
    buttons[1].click();buttons[0].click()
    c.querySelector('.oracleFoot206 button').click()
    eq(saved,[['Filmes'],['Muito Alta','Alta']],'apply')
   }
  })
  await test('5.8.6 · páginas lidas',async()=>{
   const book={format:'Livro',total:200,status:states[1],finished:'2026-03-01'}
   const entry=(n,date,repeat=false)=>({date,status:n===200?states[1]:states[0],repeat,data:{u:'Páginas',n}})
   const log=[entry(200,'2026-03-01'),entry(80,'2025-12-02'),entry(80,'2026-01-01')]
   eq(readPages586(book,log,()=>true),200,'progress')
   eq(readPages586(book,log,e=>e.date.startsWith('2026')),120,'range')
   eq(readPages586(book,log.concat(entry(200,'2026-05-01',true)),()=>true),400,'reread')
   const rows=[book,{format:'Mangá',position:37,status:states[0]},{format:'Quadrinho',total:55,status:states[1]},{format:'Audiolivro',total:20,status:states[1]},{format:'Livro',total:400,status:states[2]}].map((m,i)=>({m,f:{path:i+'.md'}}))
   const data=await statsSummary31([...rows,rows[0]],[],{read:async()=>writeDoc({},'')})
   eq(data.pages586,{Livros:200,'Mangás':37,Quadrinhos:55},'media')
   const root=document.body.createDiv({cls:'ph-home'}),stats=root.createDiv({cls:'stats31'})
   pagesCard586(stats,{Livros:8640,'Mangás':6720,Quadrinhos:3840})
   eq(stats.querySelector('.pagesBar586').children.length,3,'segments')
   captureFixture('pages586',root,root);root.remove()
  })
  await test('6.1.1 · resumo, paleta, ano único e navegação anual',async()=>{
   const box=new Modal(core.app);utility618(box);box.modalEl.addClass('affinityModal401');box.modalEl.addClass('lab610')
   const body=box.contentEl;body.addClass('ph-affinity400');affinityStyles400(body);box.titleEl.setText('Diagnóstico Preditivo · '+VERSION140)
   const stats={n:3,mae:.75,within:.67},item={n:3,displayed:stats,byBand:[{name:'Alta',n:3,mae:.75,bias:.1,within:.67}]}
   const learning={years:{2026:item},active:'adaptive',validated:3,displayed:stats}
   const prefs=themeNames30.map((name,i)=>({name,sign:i<5?i===0?-1:1:0,n:18,mean:4.2,sd:.7,influence:.1}))
   const tap=name=>body.querySelectorAll('button').find(b=>b.textContent===name).click()
   const panel=body.createDiv({cls:'affinityLab400'})
   const render=()=>dashboard610(panel,{},learning,prefs,new Map(),'me',false)
   render();assert(!panel.textContent.includes('Previsões reais'),'summary')
   tap('Temas');const cells=panel.querySelectorAll('tr').map(r=>r.querySelector('td')).filter(Boolean)
   eq(cells.map(c=>c.style.getPropertyValue('color')),prefs.map(p=>themePalette30[p.name]),'theme palette')
   captureFixture('allThemes611',box.modalEl,box.modalEl)
   tap('Histórico');assert(!panel.querySelector('.yearSwitch611')&&!panel.textContent.includes('Previsões reais'),'single year')
   eq(panel.querySelector('.affinityKpi401').querySelector('strong').textContent,'2026','inline year')
   captureFixture('year611',box.modalEl,box.modalEl)
   learning.years[2027]={...item,displayed:{...stats,n:12}};panel.empty();render();tap('Histórico')
   captureFixture('years611',box.modalEl,box.modalEl)
   const year=()=>panel.querySelector('.yearSwitch611').querySelector('strong').textContent
   eq(year(),'2027','latest');tap('‹');eq(year(),'2026','previous');tap('›');eq(year(),'2027','next')
   box.close()
  })
  await test('6.0 · interesse separado, autoria, manual, risco e confiança',async()=>{
   const ws=Array.from({length:25},(_,i)=>({f:{path:'model'+i},m:{type:'work',title:'Item '+i,format:'Livro',creator:'Pessoa '+i,status:i===24?states[2]:states[1],rating:i===24?null:i<8?1.5:4.5,tags:[tag30(i<8||i===24?'Terror':'Drama')]}}))
   const data=predictorData400(ws,[],{}),model=fit400(data.samples.me),d=data.describe(ws[24])
   const a=predict410(model,d),b=predict410(model,d,{preferred:['Terror']}),c=predict410(model,d,{favoriteAuthorOf:()=>true})
   eq(a.engine,'adaptive','new auto');assert(Math.abs(a.score-b.score)<1e-8&&a.rankScore<b.rankScore,'interest does not inflate displayed score')
   assert(c.score>a.score&&a.risk600>.3&&a.purchaseRisk600>0,'favorite author and risk')
   const manual={mode:'manual',preferred:['Terror'],manualWeights:weights400}
   eq(predict410(model,d,manual).score,predict400(model,d,manual).score,'manual unchanged')
   const profile=tasteProfile400(ws,[],{}),p=profile.evaluate(ws[24])
   assert(p.rankPriority<p.rankScore&&p.score===a.score,'buy only')
   eq(predict410(fit400([]),d).risk600,null,'cold start')
   eq(engine600({active:'neighbors',changes:[{}]}),'neighbors','prior promotion')
  })
  await test('6.0 · virada, conclusão antes da nota, importação e isolamento',async()=>{
   const day=new Date(2026,11,31,23,59).getTime(),after=day+120000
   const rows=[0,1,2].map(i=>({f:{path:'test'+i+'.md'},m:{type:'work',title:'S'+i,creator:'Pessoa',format:'Livro',partner240:i===2,status:states[2],tags:[tag30('Terror')]}}))
   const go=(ledger,t)=>advanceLearning410(predictorData400(rows,[],{today:'2027-01-01'}),ledger,{},t)
   const v=go(null,day);eq(v.profiles.me.pending.length,2,'pending');eq(v.profiles.partner.pending.length,1,'separate')
   const original=JSON.stringify(v)
   rows[0].m.status=states[1]
   const mid=go(v,day+5000);eq(mid.profiles.me.pending.length,2,'keep pending after finishing')
   rows[0].m.rating=4;rows[0].m.affinityRatedAt312=after;rows[1].m.rating=2
   const next=go(mid,after+1),report=prospective410(next,'me')
   eq(report.validated,1,'only prospective');eq(report.years[2027].paired,1,'same six');eq(report.items[0].capturedAt,day,'frozen')
   eq(go(next,after+200).profiles.me.total,1,'no duplicate');eq(JSON.stringify(v),original,'prior ledger unchanged')
   eq(prospective410(next,'partner').validated,0,'isolated')
   const old=JSON.parse(JSON.stringify(next));for(const key of engines600)delete old.profiles.me.resolved[0].predictions[key]
   const legacy=prospective410(go(old,after+500),'me')
   eq(legacy.validated,1,'previous forecast kept');eq(legacy.years[2027].paired,0,'no retroactive comparisons')
   const panel=document.body.createDiv();dashboard610(panel,{},report,[],new Map(),'me',false)
   panel.querySelectorAll('button').find(b=>b.textContent==='Histórico').click();assert(panel.textContent.includes('Adaptativo'),'annual report');panel.remove()
  })
  await test('6.0 · promoção com reserva, histórico sem corte anual',async()=>{
   const base=new Date(2027,0,1).getTime()
   const resolved=Array.from({length:400},(_,i)=>{
    const actual=i%2?5:2
    return {actual,capturedAt:base+i*1000,ratedAt:base+i*1000+100,displayed:3.5,predictions:Object.fromEntries(all600.map(k=>[k,{score:k==='author6'?actual:3.5,rank:k==='author6'?actual:3.5}]))}
   })
   const p={generation600:6,active:'adaptive',pending:[],seen:[],resolved:resolved.slice(0,35),total:35}
   calibration410(p,base+500000);eq(p.active,'adaptive','insufficient')
   p.resolved=resolved.slice(0,36);p.total=36
   for(const r of p.resolved.slice(-12))r.predictions.author6={score:1,rank:1}
   calibration410(p,base+500000);eq(p.active,'adaptive','reserve rejects')
   p.resolved=resolved;p.total=400
   const next=advanceLearning410(predictorData400([],[]),{v:1,profiles:{me:p}},{},base+600000)
   eq(next.profiles.me.active,'author6','promotion');eq(next.profiles.me.resolved.length,400,'preserve year')
  })
  await test('6.0 · eixos opcionais, ausência neutra, desfazer escolha e perfis',async()=>{
   const target={f:{path:'story.md'},m:{title:'Estudo',type:'work',format:'Livro'}},stub={app:core.app,settings:{},save:async()=>true}
   const parent={close(){}},root=document.body.createDiv()
   traitsEditor600(stub,root,target,'me',parent)
   const edit=async n=>{
    root.querySelector('button').click();const dlg=modalList.at(-1),inputs=dlg.contentEl.querySelectorAll('select')
    eq(inputs.length,8,'axes');inputs[0].value=String(n)
    await dlg.contentEl.querySelector('button').onclick()
   }
   await edit(1);eq(traits600(stub.settings.traits600,'me','story.md'),['0|1'],'saved')
   eq(traits600(stub.settings.traits600,'partner','story.md'),[],'private')
   await edit(0);eq(traits600(stub.settings.traits600,'me','story.md'),[],'cleared');root.remove()
  })
  await test('6.0 · validação repetível, recortes, incerteza e anonimização',async()=>{
   const w=Array.from({length:15},(_,i)=>({f:{path:'private/'+i},m:{type:'work',format:'Livro',creator:'PRIVATE_AUTHOR',title:'PRIVATE_TITLE'+i,tags:[tag30('Drama')],status:states[1],rating:1+(i%5),finished:'2025-01-'+String(i+1).padStart(2,'0')}}))
   const opt={preferred:['Drama']},a=await crossvalidate400(w,[],opt),b=await crossvalidate400(w,[],opt)
   eq(a.lab,b.lab,'repeatable');eq(a.lab.repeats,5,'5 times');eq(a.lab.first.n,15,'one per sequence')
   assert(a.lab.first.mae95&&a.lab.byBand.length&&a.lab.byConfidence.length&&a.lab.byMedia.length,'reports')
   const data=predictorData400(w,[],opt),snap=affinityDiagnosticSnapshot402(data,'me',opt,new Map([['me group',a]]))
   assert(!/PRIVATE_|private\//.test(snap.json),'anonymous');assert(JSON.parse(snap.json).validation.grouped.lab.averages.adaptive,'six engines')
   const root=document.body.createDiv();dashboard610(root,{},prospective410(null,'me'),[],new Map([['me group',a]]),'me',false)
   for(const name of ['Desempenho','Recortes','Erros','Referência','Motores'])root.querySelectorAll('button').find(x=>x.textContent===name).click()
   root.remove()
  })
  await test('6.0 · características com contraste e validações de preferências',async()=>{
   const ws=Array.from({length:10},(_,i)=>({f:{path:'item'+i},m:{type:'work',title:'Teste '+i,format:'Filme',tags:[tag30('Drama')],status:states[1],rating:i<5?5:2}}))
   const traits=Object.fromEntries(ws.map((x,i)=>[learningKey410('me',x.f.path),[i<5?1:-1]]))
   const data=predictorData400(ws,[],{traits}),m=fit400(data.samples.me),row=data.describe(ws[0])
   const plus=predict410(m,row),minus=predict410(m,{...row,traits:['0|-1']})
   assert(plus.score>minus.score,'supported traits')
   const resolved=Array.from({length:10},()=>({actual:5,capturedAt:1,ratedAt:2,themeSigns:{Drama:[1,.1]},predictions:Object.fromEntries(all600.map(k=>[k,{score:4,rank:4}]))}))
   const opt={learning410:{profiles:{me:{resolved}}}}
   eq(validated600(opt,'me','Drama',1).n,10,'prospective matches')
   assert(themeTrust600(m,'Drama',1,opt)>themeTrust600(m,'Drama',1),'positive validation')
   eq(validated600(opt,'partner','Drama',1),null,'independent')
   eq(validated600(opt,'me','Drama',-1),null,'preference changed')
  })
  await test('5.8.9 · lista de adiadas mantém prazos, ações e escopo',async()=>{
   const rows=Array.from({length:25},(_,i)=>({m:{title:i===2?'Um título longo para testar a quebra de linha em uma tela estreita':'Exemplo Vol. '+(i+1),format:'Mangá',type:'work'},f:{path:'teste'+i+'.md'}}))
   const deferred=rows.map((x,i)=>({path:x.f.path,until:i<7?Date.now()+86400000:null}))
   const stub589={app:core.app,settings:{home291:{launch:{deferred},buy:{deferred}}},save:async()=>true}
   deferredDialog291(stub589,'launch',rows,()=>{})
   const box=modalList.at(-1),root=box.contentEl,items=()=>root.querySelectorAll('.delayRow291')
   eq(box.modalEl.getAttribute('data-layout589'),'medium','two-column layout');eq(items().length,25,'all rows');assert(items()[0].textContent.includes('Até ')&&items()[24].textContent.includes('Até reativar'),'deadlines')
   captureFixture('deferred589',box.modalEl,box.modalEl)
   items()[0].querySelector('button').click();await wait(()=>items().length===24,'restore one')
   root.querySelector('.ph-foot').querySelector('button').click();await wait(()=>!items().length,'restore all')
   eq(stub589.settings.home291.buy.deferred.length,25,'other list preserved');box.close()
  })
  await test('5.8.9 · filtros por faixa seguem a nota exibida',async()=>{
   const x={m:{type:'work',format:'Livro'},f:{path:'test.md'}}
   for(let i=0;i<=500;i++){
    const score=i/100,n=Number(score.toFixed(1)),label=n>=4.3?'Muito Alta':n>=4?'Alta':n>=3.5?'Moderada':'Baixa'
    eq(affinityBand372(score).name,label,'score '+score)
    eq(affinityOptions372.slice(1).filter(b=>matches582(x,[b],{evaluate:()=>({score})})),[label],'filter '+score)
   }
  })
  await test('5.8.7 · totais por período e temporada',async()=>{
   const ep=(n,date,season=1,extra={})=>({date,status:states[0],data:{u:'Episódios',season,n,...extra}})
   const list=[ep(11,'2026-11-01'),ep(13,'2026-12-24'),ep(2,'2026-12-25',2,{prior22:{1:13}})]
   const all=()=>true,dec=e=>e.date.startsWith('2026-12')
   eq(statsProgress31(list,all).episodes,15,'first progress plus second season')
   eq(statsProgress31(list,dec).episodes,4,'carry over')
   eq(statsProgress31([ep(1,'2026-12-01',1,{checked22:[8],episode530:8}),ep(1,'2026-12-02',1,{checked22:[8],episode530:8})],all).episodes,1,'isolated episode')
   const rows=[{format:'Livro',total:305},{format:'Série',seasons:{1:13,2:12},completedBefore20:{1:13,2:3}}].map((m,i)=>({m:{...m,status:states[1],finished:'2026-12-24'},f:{path:i+'.md'}}))
   const data=await statsSummary31(rows,[],{range:'2026-12',read:async()=>writeDoc({},'')})
   eq([data.pages,data.episodes],[305,16],'dated completions')
  })

  await test('5.0.2: uma sequência em dez faixas, recência por nota e somente perfil pessoal',async()=>{
   const g={m:{type:'collection',title:'Ciclo',format:'Mangá',collectionMode:'serial'},f:{path:'Ciclo'}}
   const work=(name,n,t,meta={})=>({m:{type:'work',format:'Mangá',title:name,rating:n,ratedAt625:t,...meta},f:{path:name,basename:name,stat:{mtime:9999-t}}})
   const works=[],partner=new Set()
   for(let i=1;i<=10;i++){
    const n=i/2
    works.push(work('recente'+i,n,200+i,{collection:'Ciclo',volume:i}),work('antigo'+i,n,100+i,{collection:'Ciclo',volume:i+10}),work('parceira'+i,n,500+i,{collection:'Ciclo',volume:20+i}))
    partner.add('parceira'+i)
   }
   const before=JSON.stringify([works,g])
   for(const order of [works,works.slice().reverse()]){
    const bins=ratingExamples447(order,[g],partner)
    for(let i=1;i<=10;i++)eq(bins.get(i/2).map(x=>x.f.path),['recente'+i],'exact score '+i/2)
   }
   eq(JSON.stringify([works,g]),before,'selection does not mutate metadata')
  })
  await test('5.0.2: três vagas, duplicatas, avulsas e obras independentes',async()=>{
   const groups=['serial','independent'].map(k=>({f:{path:k},m:{type:'collection',format:'Livro',title:k,collectionMode:k}}))
   const row=(title,at,collection)=>({f:{path:title},m:{title,type:'work',format:'Livro',collection,ratedAt625:at,rating:4}})
   const a=row('A',50,'serial'),b=row('B',45,'serial'),c=row('C',40,'independent'),d=row('D',35,'independent'),e=row('E',60),f=row('F',55)
   const names=xs=>ratingExamples447(xs,groups).get(4).map(x=>x.f.path)
   eq(names([c,a,b,d,a]),['A','C','D'],'skip duplicate and refill')
   eq(names([d,a,c,e,b,f]),['E','F','A'],'recent standalone works get individual slots')
  })
  await test('4.6.1: temporadas completas sem nota, progresso parcial e ampliação do total',async()=>{
   for(const format of ['Anime','Série','Minissérie']){
    const base={type:'work',title:'Fixture '+format,format,status:states[0],season:1,total:3,position:3,seasons:{1:3},seasonPositions:{1:3}}
    eq(effectiveSeriesStatus320(base),states[1],'complete without rating')
    eq(effectiveSeriesStatus320({...base,status:states[2]}),states[1],'legacy pending with all episodes')
    eq(effectiveSeriesStatus320({...base,total:4,seasons:{1:4}}),states[0],'expanded total')
    for(const status of [states[3],states[4]])eq(effectiveSeriesStatus320({...base,status}),status,'explicit pause or abandonment')
    const future={...base,total:4,seasons:{1:4},episodeReleases:{1:{4:'2099-01-01'}}}
    assert(!seasonComplete461(seasonStats174(future).rows[0]),'unreleased episode does not finish season')
    const unknown={...base,total:null,seasons:{},knownEpisodes320:{1:3}}
    assert(!seasonComplete461(seasonStats174(unknown).rows[0]),'unknown total is not final')
    assert(!seasonComplete461({...seasonStats174(base).rows[0],checked:[1,1,3]}),'invalid watched set is not final')
   }
   const m={type:'work',title:'Fixture temporada sem nota',format:'Anime',status:states[0],season:1,total:3,position:2,seasons:{1:3},seasonPositions:{1:2},date:'2025-01-01'}
   const event=block('2025-01-01',states[0],'Original',{season:1,n:2,total:3,u:'Episódios',id:'prior-461'})
   const f=add('Obras/Fixture 461.md',m,'## Histórico\n\n'+event)
   const render=async()=>{
    const root=document.body.createDiv({cls:'ph-home'});panel174(root,core,f,splitDoc(get(f).raw).m,read)
    await wait(()=>root.querySelector('details.season17'),'season panel render')
    const detail=root.querySelector('details.season17'),out={finished:detail.classList.contains('finished'),label:root.querySelectorAll('span').find(e=>e.id===detail.getAttribute('aria-labelledby'))?.textContent,unrated:!!root.querySelector('.unrated230')};root.remove();return out
   }
   eq(await render(),{finished:false,label:'Temporada 1 · Em andamento',unrated:true},'partial card')
   const e=await checkOpen('log',f)
   change(input(e,'Episódio'),'3');await save(e,'Registrar')
   let d=splitDoc(get(f).raw)
   eq(d.m.status,states[1],'manual last episode persists completed');eq(d.m.position,3,'progress');eq(history(d.body).sort(order)[0].status,states[1],'completion event');eq(ratingsInHistory450(d.body).length,0,'no invented rating')
   eq(history(d.body).find(r=>r.data.id==='prior-461').text,'Original','old history unchanged')
   eq(await render(),{finished:true,label:'Temporada 1 · Concluída',unrated:true},'completed card without rating')
   await toggle22(core,f,1,2,false)
   d=splitDoc(get(f).raw);eq(d.m.status,states[0],'unmark reopens');eq(d.m.position,2,'only two watched');eq(await render(),{finished:false,label:'Temporada 1 · Em andamento',unrated:true},'reopened card')
   await toggle22(core,f,1,2,true)
   d=splitDoc(get(f).raw);eq(d.m.status,states[1],'checkbox completion');eq(ratingsInHistory450(d.body).length,0,'no ratings on checkbox path')
   const card=d.m;freezeCompleted320(card);card.total=4;card.seasons[1]=4;card.knownEpisodes320={1:4};get(f).raw=writeDoc(card,d.body)
   eq(effectiveSeriesStatus320(card),states[0],'new episode reopens work');eq(await render(),{finished:false,label:'Temporada 1 · Em andamento',unrated:true},'new episode reopens card')
   store.delete(f.path)
  })
  await test('4.6.1: conclusão de uma temporada não completa as demais; diagnóstico retroativo preserva registros',async()=>{
   const m={type:'work',title:'Fixture várias temporadas',format:'Série',status:states[0],season:1,total:3,position:2,seasons:{1:3,2:2},seasonPositions:{1:2,2:0},date:'2025-01-01'}
   const original=block('2025-01-01',states[0],'Original',{season:1,n:2,total:3,u:'Episódios',id:'prior-multi-461'})
   const f=add('Obras/Fixture multi 461.md',m,'## Histórico\n\n'+original)
   const e=await checkOpen('log',f);change(input(e,'Episódio'),'3');await save(e,'Registrar')
   const d=splitDoc(get(f).raw),r=seasonStats174(d.m).rows
   eq(d.m.status,states[0],'series remains in progress');eq(r.map(seasonComplete461),[true,false],'seasons independent')
   eq(r.map(x=>x.n),[3,0],'other season untouched');store.delete(f.path)
   const legacy={...m,seasons:{1:3},seasonPositions:{1:3},position:3}
   const log=block('2025-01-01',states[0],'Registro antigo',{id:'legacy-461',season:1,n:3,total:3,u:'Episódios'})
   const raw=writeDoc(legacy,'## Histórico\n\n'+log),plan=historyPlan460(raw,date()),fixed=splitDoc(plan.after)
   eq(fixed.m.status,states[1],'retroactive completion based on progress')
   eq(history(fixed.body)[0].data.id,'legacy-461','original event ID');eq(history(fixed.body)[0].text,'Registro antigo','original comment')
   eq(history(fixed.body).length,2,'one additional completion');eq(ratingsInHistory450(fixed.body).length,0,'no rating')
   eq(historyPlan460(plan.after,date()).after,plan.after,'repair idempotent')
  })
  await test('4.6.2: melhor avaliação desempata por quantidade em cada nota, sem inflar média',async()=>{
   const work=(id,rating,collection='')=>({f:{path:'Obras/Ficticia '+id+'.md'},m:{type:'work',title:'Ficticia '+id,format:'Jogo',rating,collection}})
   const best=work('A',5),extra=work('B',5),third=work('C',5),unrated=work('D',null),weak=work('E',4.5)
   const rank=xs=>authorRatingRank462(xs,[])
   assert(compareAuthorRating462(rank([best]),rank([best,extra,third]))>0,'three perfect ratings beat one')
   eq(compareAuthorRating462(rank([best]),rank([best,unrated,best])),0,'unrated and duplicate credit do not count')
   assert(compareAuthorRating462(rank([best]),rank([best,extra,third,weak]))<0,'larger average always wins')
   assert(compareAuthorRating462(rank([best,weak,weak]),rank([best,extra,work('F',4),work('G',4.5)]))<0,'higher exact mean remains first')
   const left=rank([work('H',5),work('I',3)]),right=rank([work('J',4),work('K',4)])
   eq(left.value,right.value,'equal average');assert(compareAuthorRating462(left,right)<0,'five-star count before lower scores')
   assert(compareAuthorRating462(rank([unrated]),rank([work('L',0.5)]))>0,'unrated last')
   eq(rank([work('M',4.75),work('N',5)]).counts,[[5,1],[4.75,1]],'fractional general series average never becomes five stars')
  })
  await test('4.6.3: seleção temática, pedidos compactos, diagnóstico, prévia, aplicação e desfazer reais',async()=>{
   const originalStore=new Map(store),files=new Map(),originalAdapter=vault.adapter,oldDir=vault.configDir
   store.clear();vault.configDir='.obsidian'
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>{files.set(p,t)},read:async p=>files.get(p),remove:async p=>{files.delete(p)}}
   const g=add('Coleções/Fixture Arco.md',{type:'collection',title:'Fixture Arco',format:'Mangá',creator:'Pessoa Fictícia',collectionMode:'serial',tags:['pessoal','tema/terror']},'## Resumo original')
   const base={type:'work',format:'Mangá',creator:'Pessoa Fictícia',publisher:'Editora Fictícia',total:170,language:'pt',status:states[0],rating:4.5,position:23,date:'2026-01-01',collection:g.path,owned:true,summary:'Sinopse fictícia.',tags:['pessoal','tema/drama','tema/curto']}
   const a=add('Obras/Fixture Arco Vol. 1.md',{...base,title:'Fixture Arco Vol. 1',volume:1},'## Histórico\n\n'+block('2026-01-01',states[0],'Registro original',{n:23,total:170,u:'Páginas',id:'fixture-theme'}))
   const b=add('Obras/Fixture Arco Vol. 2.md',{...base,title:'Fixture Arco Vol. 2',volume:2,tags:['pessoal','tema/misterio','tema/curto']},'## Histórico')
   const loose=add('Obras/Fixture Avulsa.md',{...base,title:'Fixture Avulsa',collection:'',tags:['pessoal','tema/drama','tema/curto']},'## Histórico')
   const missing=add('Obras/Fixture Sem Temas.md',{...base,title:'Fixture Sem Temas',collection:'',tags:['pessoal']},'## Histórico')
   const hidden=add('Coleções/Fixture Oculta.md',{type:'collection',title:'Fixture Oculta',format:'Livro',partner240:true,tags:[]},'')
   const snapshot=()=>[g,a,b,loose,missing,hidden].map(f=>get(f).raw)
   const before=snapshot(),source='https://example.org/arco'
   const pack=fixes=>JSON.stringify({schema:'phantasmagoria/1',fixes})
   const fix=(f,set,replace=true)=>({id:fixId260(f.path,get(f).raw,[...Object.keys(set),...(replace?['$replace']:[])]),source,...(replace?{replace:true}:{}),set})
   const rows=()=>core.rows(),row=f=>rows().find(x=>x.f.path===f.path)
   const reject=async(fn,msg)=>{let error;try{await fn()}catch(e){error=e}assert(error,msg+' · accepted invalid request')}
   const checkExcept=(f,raw,except)=>{
    const old=splitDoc(raw),now=splitDoc(get(f).raw)
    const omit=m=>Object.fromEntries(Object.entries(m).filter(([k])=>!except.includes(k)))
    eq(omit(now.m),omit(old.m),'metadata outside scope '+f.path);eq(now.body,old.body,'history unchanged '+f.path)
   }
   try{
    const s=targetRows261(core)
    assert(s.collections.some(x=>x.f===g)&&!s.collections.some(x=>x.f===hidden),'collection/owner scope')
    assert(fieldChoices261([row(g)]).themeMode&&fieldChoices261([row(g)]).themes,'collection fields')
    assert(!fieldChoices261([row(g)]).total&&!fieldChoices261([row(g)]).isbn,'incompatible collection fields')
    assert(!fieldChoices261([row(a)]).themes&&!fieldChoices261([row(a)]).themeMode,'inherited work protected')
    assert(fieldChoices261([row(loose)]).themes&&!fieldChoices261([row(loose)]).themeMode,'individual work themes only')
    target261(core)
    const dlg=modalList.at(-1),selector=dlg.contentEl.querySelector('.group261 select')
    change(selector,'collections')
    const first=[...dlg.contentEl.querySelectorAll('.works261 label')].find(x=>x.textContent.includes('Fixture Arco'))
    first.querySelector('input').click()
    const fields=[...dlg.contentEl.querySelectorAll('.fields261 input')]
    fields.find(x=>x.value==='themeMode').click()
    fields.find(x=>x.value==='themes').click()
    const cover=fields.find(x=>x.value==='cover');if(cover.checked)cover.click()
    clicked(dlg,'Gerar Pedido').click()
    await wait(()=>!dlg.contentEl.querySelector('.review261').hidden,'theme request preview')
    const prompt=dlg.contentEl.querySelector('.review261 textarea').value
    assert(prompt.includes('themeMode')&&prompt.includes('replace:true')&&prompt.includes('Mitologia')&&!prompt.includes('Para cover, procure'),'only theme instructions')
    const payload=JSON.parse(prompt.split('\n\n').at(-1));eq(payload.length,1,'one collection instead of two volumes')
    eq(payload[0].fields,['themeMode','themes'],'only chosen fields')
    assert(!Object.hasOwn(payload[0],'rating')&&!Object.hasOwn(payload[0],'summary')&&!Object.hasOwn(payload[0],'status'),'no private history or free text')
    dlg.close()
    const issue=(f,reason)=>({file260:f,meta222:row(f).m,kind:row(f).m.type,issue:{reason}})
    assert(themeDivergence463(row(g).m,[row(a),row(b)]),'automatic divergence')
    const d=await diagnosticTargets260(app,[issue(g,'Temas divergentes da coleção'),issue(missing,'Sem temas')],()=>true,rows())
    eq(d.skipped,0,'diagnostic both issues supported')
    const gt=d.targets.find(t=>t.title==='Fixture Arco'),mt=d.targets.find(t=>t.title==='Fixture Sem Temas')
    assert(gt.replace===true&&!mt.replace,'only divergence replacement permitted')
    eq(gt.fields,['themeMode','themes'],'divergence fields');eq(mt.fields,['themes'],'missing themes fields')
    const dp=prompt260('',false,d.targets);assert(dp.includes('somente no item cujo pedido traz replace:true')&&!dp.includes('Para cover, procure'),'compact mixed diagnostic')
    const gf={id:gt.id,source,replace:true,set:{themeMode:'shared',themes:['Grotesco','Terror']}},mf={id:mt.id,source,set:{themes:['Drama']}}
    const planned=await plan260(core,pack([gf,mf]));eq(snapshot(),before,'preview is read-only')
    eq(planned.changes.map(x=>x.path),[g.path,missing.path,a.path,b.path],'shared writes include both members')
    assert(planned.rows.some(r=>r.details.some(([k,v])=>k==='Herança'&&v.includes('2 obra(s)'))),'inheritance preview')
    await apply260(core,planned)
    eq(manualThemes30(row(a).m),['Grotesco','Terror'],'first work inherits')
    eq(manualThemes30(row(b).m),['Grotesco','Terror'],'second work inherits')
    for(const [f,i] of [[a,1],[b,2]]){
     checkExcept(f,before[i],['tags'])
     eq(splitDoc(get(f).raw).m.tags,['pessoal','tema/curto','tema/grotesco','tema/terror'],'persisted canonical tags')
    }
    checkExcept(g,before[0],['tags','themeMode']);checkExcept(missing,before[4],['tags'])
    assert(!themeDivergence463(row(g).m,[row(a),row(b)]),'divergence resolved')
    eq(await undo260(core),4,'one transaction undone');eq(snapshot(),before,'exact recovery')
    await reject(()=>plan260(core,pack([fix(a,{themes:['Terror']})])),'reject inherited edit')
    await reject(()=>plan260(core,pack([fix(loose,{themeMode:'individual'})])),'reject mode on work')
    await reject(()=>plan260(core,pack([fix(g,{themes:['Curto']})])),'derived theme invalid')
    await reject(()=>plan260(core,pack([fix(g,{themes:['Drama','Drama']})])),'duplicate theme invalid')
    await reject(()=>plan260(core,pack([fix(g,{themes:['Ação','Aventura','Drama','Gótico','Terror']})])),'limit')
    await reject(()=>plan260(core,pack([fix(g,{themeMode:'automatic'})])),'invalid mode')
    const mis=fix(g,{themeMode:'shared',themes:['Drama']});delete mis.set.themes
    await reject(()=>plan260(core,pack([mis])),'field id restricts scope')
    const stale=fix(loose,{themes:['Drama','Terror']});get(loose).raw+='\nAlteração posterior'
    await reject(()=>plan260(core,pack([stale])),'stale id');get(loose).raw=before[3]
    const individual=await plan260(core,pack([fix(a,{themes:['Terror','Existencial']}),fix(g,{themeMode:'individual'})]))
    await apply260(core,individual)
    eq(manualThemes30(row(a).m),['Existencial','Terror'],'sort canonical and final mode independent of JSON order')
    eq(manualThemes30(row(b).m),['Mistério'],'stored theme restored')
    checkExcept(a,before[1],['tags']);checkExcept(g,before[0],['themeMode']);eq(get(b).raw,before[2],'other volume preserved')
    eq(await undo260(core),2,'undo mixed mode transaction');eq(snapshot(),before,'byte exact rollback')
    const untouched=await plan260(core,pack([fix(loose,{themes:['Drama']})]))
    eq(untouched.changes.length,0,'no-op does not rewrite')
    assert(!targetPrompt261([{id:'x',title:'Teste',fields:['themes']}]).includes('ISBN é texto'),'no unrelated ISBN guidance')
   }finally{
    for(const modal of modalList.filter(x=>x.modalEl.isConnected))modal.close()
    store.clear();for(const [k,v] of originalStore)store.set(k,v)
    vault.adapter=originalAdapter;vault.configDir=oldDir
   }
  })
  await test('5.0.1: modo explícito, lacunas, individual, conflito e repetição',async()=>{
   const m={type:'collection',title:'Teste',themeMode:'shared',tags:['tema/terror']}
   const x={type:'work',collection:'Coleções/Teste.md',tags:['pessoal','tema/longo']}
   assert(themeDivergence463(m,[{m:x}]),'missing')
   assert(!themeDivergence463({...m,themeMode:'individual'},[{m:x}]),'individual')
   assert(!themeDivergence463({...m,tags:[]},[{m:x}]),'empty group')
   assert(sync501(x,['Terror']),'write')
   eq(x.tags,['pessoal','tema/longo','tema/terror'],'preserve automatic and personal')
   assert(!sync501(x,['Terror'])&&!themeDivergence463(m,[{m:x}]),'stable')
   assert(themeDivergence463({...m,tags:['tema/drama']},[{m:x}]),'explicit drift')
   let bad=false;try{sync501({...x,collection:''},['Drama'])}catch{bad=true}assert(bad,'broken link')
  })
  await test('5.0: operações, escopo de perfil, coleção, herança local e cache',async()=>{
   store.clear();vault.configDir='.obsidian';const files=new Map()
   vault.adapter={exists:async p=>files.has(p)||store.has(p)||dirs.has(p),write:async(p,t)=>files.set(p,t),read:async p=>files.get(p),remove:async p=>files.delete(p)}
   core.rawMeta330=f=>splitDoc(get(f).raw).m;vault.on=()=>({});vault.offref=()=>{}
   vault.trash=async f=>{store.delete(f.path)}
   const mk=(n,partner240=false)=>add('Obras/Test '+n+partner240+'.md',{type:'work',title:'Teste '+n,format:'Filme',partner240,status:states[2],durationMinutes:80,creator:'A',summary:'Resumo de teste sem spoilers.',release:'2001',tags:['tema/drama']},'## Histórico')
   const a=mk(1),b=mk(2),hidden=mk(1,true),orig=[a,b,hidden].map(f=>get(f).raw)
   const current=()=>JSON.parse(compact500(core.rows(),core.settings))
   const x=current();eq(x.profiles.me.works.length,2,'mine');eq(x.profiles.partner.works.length,1,'partner')
   const pack={schema:schema500,op:'edit',owner:'me',format:'Filme',columns:['title','rating'],rows:[['Teste 2',4],['Teste 1',5]],group:{title:'Saga teste',summary:'Uma saga de teste para validação.',source:'https://example.org/saga',collectionMode:'serial',themeMode:'individual'}}
   const preview=async p=>plan260(core,JSON.stringify(p))
   const reject=async p=>{let bad=false;try{await preview(p)}catch{bad=true}assert(bad,'must reject '+JSON.stringify(p))}
   await reject({...pack,rows:[['Teste 2',6]]});await reject({...pack,rows:[['Teste 1',4],['Teste 1',5]]});await reject({...pack,owner:'partner'})
   const plan=await preview(pack);eq(plan.changes.length,3,'one batch');await apply260(core,plan)
   eq(core.meta(a).rating,5,'rating');eq(core.meta(a).status,states[2],'independent consumption');eq(+core.meta(b).volume,1,'ordered');eq(get(hidden).raw,orig[2],'partner protected')
   eq((await preview(pack)).changes.length,0,'idempotent')
   await undo260(core);eq([a,b,hidden].map(f=>get(f).raw),orig,'restore exactly')
   const shared=await preview({...pack,group:{...pack.group,themeMode:'shared',themes:['Drama','Terror']}})
   await apply260(core,shared)
   for(const f of [a,b])eq(rawManualThemes330(splitDoc(get(f).raw).m),['Drama','Terror'],'new shared collection writes tags')
   await undo260(core);eq([a,b,hidden].map(f=>get(f).raw),orig,'restore new shared group')
   const one=await preview({schema:schema500,op:'edit',owner:'me',format:'Filme',columns:['ref'],rows:[[x.profiles.me.works[0][0]]],set:{rating:3.5}})
   eq(one.changes.length,1,'ref')
   const m={type:'collection',title:'Fixture Arco',format:'Mangá',collectionMode:'serial',tags:['tema/terror']}
   const g=add('Coleções/Arco.md',m,'Corpo'),prev=get(g).raw
   const vol=add('Obras/Arco.md',{type:'work',title:'Fixture Arco Vol. 1',format:'Mangá',collection:g.path,volume:1,tags:['tema/drama'],total:150,status:states[2]},'## Histórico')
   const vr=get(vol).raw
   await inspectVault(core,()=>{},null,{})
   const dlg=modalList.at(-1),alert=[...dlg.contentEl.querySelectorAll('.diag-alert')].find(e=>e.textContent.includes('Temas divergentes'))
   assert(alert&&alert.textContent.includes('Sincronizar temas'),'local preview')
   alert.querySelector('input[type=checkbox]').click();clicked(dlg,'Resolver Seleção').click()
   await wait(()=>modalList.at(-1)!==dlg,'batch confirmation');clicked(modalList.at(-1),'Confirmar').click()
   await wait(()=>core.meta(g).themeMode==='shared'&&!core.lock150,'shared confirmed')
   eq(rawManualThemes330(splitDoc(get(vol).raw).m),['Terror'],'member synchronized')
   await undo260(core);eq(get(vol).raw,vr,'member restored');eq(get(g).raw,prev,'theme restored')
   dlg.close()
   const sample={id:'one',rating:4,weight:1,rows:[{md:'Filmes',themes:['Drama'],authors:['A'],timing:{historyWeight:1,weight:1}}]}
   const m1=fitCached500([sample],'me'),m2=fitCached500([sample],'me')
   assert(m1.coefficients===m2.coefficients,'reuse')
   eq(m2.base,fit400([sample]).base,'equivalent');assert(fitCached500([{...sample,rating:1}],'me').base!==m2.base,'invalidates')
  })
  await test('5.0.1: Diagnóstico, cinco coleções explícitas, 57 volumes e reversão',async()=>{
   store.clear();const volumes=[],groups=[]
   for(const [i,n] of [11,5,24,14,3].entries()){
    const g=add('Coleções/Teste '+i+'.md',{title:'Teste '+i,format:'Mangá',type:'collection',themeMode:'shared',tags:['tema/drama','tema/terror']},'Corpo')
    groups.push([g,get(g).raw])
    for(let k=1;k<=n;k++){
     const title='Teste '+i+' Vol. '+k
     const w=add('Obras/'+title+'.md',{type:'work',title,collection:g.path,volume:k,format:'Mangá',total:180,status:states[2],tags:k%2?['tema/fantasia','extra']:['extra']},'## Histórico')
     volumes.push([w,get(w).raw])
    }
   }
   await inspectVault(core,()=>{},null,{})
   const dlg=modalList.at(-1),alerts=[...dlg.contentEl.querySelectorAll('.diag-alert')].filter(e=>e.textContent.includes('Sincronizar temas'))
   eq(alerts.length,5,'all shown')
   for(const x of alerts)x.querySelector('input[type=checkbox]').click()
   clicked(dlg,'Resolver Seleção').click()
   await wait(()=>modalList.at(-1)!==dlg,'confirm');clicked(modalList.at(-1),'Confirmar').click()
   await wait(()=>get(volumes.at(-1)[0]).raw!==volumes.at(-1)[1]&&!core.lock150,'batch complete')
   for(const [w] of volumes)eq(splitDoc(get(w).raw).m.tags,['extra','tema/curto','tema/drama','tema/terror'],'exact tags')
   for(const [g,raw] of groups){eq(get(g).raw,raw,'shared collection untouched');assert(!themeDivergence463(core.meta(g),members22(core.rows(),g.path)),'no drift')}
   eq(await undo260(core),57,'one undo');for(const [w,raw] of volumes)eq(get(w).raw,raw,'byte exact undo')
   dlg.close()
  })
  await test('5.0: retomada, catálogo, lote compacto, validação e rejeição de dados fora do escopo',async()=>{
   const url='https://example.org/teste',isbn='9786555986624',row={title:'Teste do índice',format:'Livro',isbn,owner:'me',releaseStatus:'released',stock:'wishlist',source:url}
   const pkg={schema:schema500,op:'add',defaults:{format:row.format,owner:row.owner,releaseStatus:row.releaseStatus,stock:row.stock,source:url},columns:['title','isbn'],rows:[[row.title,isbn]]}
   const raw=JSON.stringify(pkg)
   assert(await draft500(core,raw),'stage');eq(await file140(vault.adapter,draftPath500(core)),raw,'resume exact payload')
   assert(!await draft500(core,'other'),'do not overwrite interrupted draft');await clearDraft500(core,raw)
   eq(await file140(vault.adapter,draftPath500(core)),null,'clear draft')
   const index=new Map([[isbn,{meta:{title:row.title,publisher:'Editora',total:144,release:'2020'},url:url+'.jpg'}]])
   const item={...row};eq(enrich500([item],index).length,1,'ISBN enrichment');eq(item.total,144,'pages');eq(item.cover,url+'.jpg','cover')
   eq(enrich500([{...row,title:'Outro'}],index),[],'wrong title blocked')
   const prev=editions132;editions132=new Map([[isbn,{meta:{title:row.title,publisher:'Editora',total:144,release:'2020'}}]])
   try{
    const plan=await plan260(core,raw);eq(plan.changes.length,1,'add preview');eq(splitDoc(plan.changes[0].after).m.total,144,'catalog pages')
   }finally{editions132=prev}
   const fix={schema:schema500,op:'fix',defaults:{replace:true},columns:['id','source','set'],rows:[['a'.repeat(64),url,{themes:['Terror']}]]}
   eq(validPack260(JSON.stringify(fix)).fixes[0].replace,true,'compact fix')
   for(const p of [{...fix,columns:['id','id','set']},{...fix,defaults:{status:'completed'}},{...pkg,columns:['title']},{...pkg,rows:[]}]){
    let refused=false;try{validPack260(JSON.stringify(p))}catch{refused=true}assert(refused,'invalid compact data')
   }
  })
`
vm.runInThisContext('(function(require,__dirname){'+harness.replace("eq(copied,payload,'copy and export have identical diagnostic content')","eq(copied,summary500(payload),'compact copy matches full metrics')").replace("eq(payload.version,'4.6.0','version')","eq(payload.version,'6.1.1','version')").replace("assert(box.contentEl.textContent.includes('Amostras Independentes'));","assert(box.contentEl.textContent.includes('Amostras Independentes'));assert(!box.contentEl.textContent.includes('Datas Confirmadas'),'redundant date KPI removed');").replace(marker,()=>cases+'\n'+marker)+'\n})',{filename:__filename})(require,__dirname)

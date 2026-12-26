'use strict'
// Run the previous release's integration suite plus targeted tests using its synthetic Obsidian/DOM harness.
// No real vault or network access. Usage: node tools/testar-461-regressao.cjs CAMINHO_DO_MAIN_JS
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const harness=fs.readFileSync(path.join(__dirname,'testar-460-regressao.cjs'),'utf8')
const marker='  return {tests,notices}'
if(harness.split(marker).length!==2)throw Error('Harness de integração incompatível.')
const cases=String.raw`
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
    const detail=root.querySelector('details.season17'),out={finished:detail.classList.contains('finished'),label:detail.getAttribute('aria-label'),unrated:!!root.querySelector('.unrated230')};root.remove();return out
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
`
vm.runInThisContext('(function(require,__dirname){'+harness.replace("eq(payload.version,'4.6.0','version')","eq(payload.version,'4.6.2','version')").replace("assert(box.contentEl.textContent.includes('Amostras Independentes'));","assert(box.contentEl.textContent.includes('Amostras Independentes'));assert(!box.contentEl.textContent.includes('Datas Confirmadas'),'redundant date KPI removed');").replace(marker,()=>cases+'\n'+marker)+'\n})',{filename:__filename})(require,__dirname)

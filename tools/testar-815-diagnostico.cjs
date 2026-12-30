'use strict'
// CHROME=/caminho/chromium node tools/testar-815-diagnostico.cjs main.js [phantasmagoria.css]
// Diálogo do plugin, dados sintéticos, área de transferência e vault em memória.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{icons.copy=require('lucide').Copy}catch{}
const fixture=String.raw`
const saved=new Map(),contents=[]
Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>contents.push(JSON.parse(t))}})
Object.assign(fixtureVault,{getAbstractFileByPath:p=>saved.has(p),createFolder:async()=>{},create:async(p,t)=>saved.set(p,JSON.parse(t))})
const semantic810={
 privateA:{name:'Memória cultural',definition:'Presença das memórias.',aliases:['Lembrança']},
 privateB:{name:'Teatro e cinema',definition:'Representações da arte.'},
 privateC:{name:'Tag reservada',definition:'Somente outro perfil.'}
}
const create=(i,partner=false)=>{
 const id='PRIVADO'+(partner?'p':'m')+i,md={type:'work',format:'Livro',title:id,creator:'AUTORIA_PRIVADA',review:'RESENHA_PRIVADA',partner240:partner,
   status:states[1],rating:partner?3:(i%2?5:1),tags:[tag30('Drama')],semanticIds:[partner?'privateC':i%2?'privateA':'privateB']}
 if(!partner)md.finished=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)
 return {id,f:{path:'PRIVADO/'+id+'.md',basename:id},m:md}
}
const works=[...Array.from({length:32},(_,i)=>create(i)),...Array.from({length:7},(_,i)=>create(i,true))]
Object.assign(window.fixture,{
 close:()=>opened.at(-1).close(),copy:()=>contents.at(-1),export:()=>[...saved.values()].at(-1),
 catalog(){
  while(opened.length)opened.at(-1).close()
  const semantic810={},list=Array.from({length:32},(_,i)=>{
   const w=create(i),id='private'+i
   semantic810[id]={name:'Assunto '+(i+1)+(i===31?' '+'Subterrâneo'.repeat(6):''),aliases:['Palavra'+(100+i)]}
   const topics=manualNames30
   w.m.tags=[tag30(topics[i%topics.length])]
   w.m.semanticIds=[id]
   return w
  })
  d.settings={semantic810}
  affinityLab400(d,list,[],{...predictionSettings400(d.settings),today:'2026-12-27'},false)
 },
 show(weights,empty=false,prospective=false){
  while(opened.length)opened.at(-1).close()
  const settings={semantic810,...(weights?{tasteMode400:'manual',tasteWeights352:weights}:{})}
  d.settings=settings
  const opts={...predictionSettings400(settings),today:'2026-12-27'}
  if(prospective){
   const test=[create(120),create(121)],at=Date.parse('2026-12-26T12:00:00Z')
   for(const x of test)Object.assign(x.m,{rating:null,finished:null,status:states[2]})
   const data=()=>predictorData400([...works,...test],[],opts)
   const before=advanceLearning410(data(),null,opts,at)
   delete before.profiles.me.pending[0].tagPair815
   for(const [i,x] of test.entries())Object.assign(x.m,{rating:i?5:1,affinityRatedAt312:at+100})
   settings.affinityLearning410=opts.learning410=advanceLearning410(data(),before,opts,at+200)
  }
  affinityLab400(d,empty?[]:works,[],opts,true)
 }
})
window.fixture.show()
`
const program=harness+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:width===1210?834:940},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#bb92fa;background:#080606;color:#cecdc3;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select{color:inherit;border:1px solid #292828;background:transparent;border-radius:5px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:#100f0f;border:1px solid #292828;box-shadow:0 6px 26px #000b;border-radius:24px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const modal=p.locator('.modal').last(),lab=p.locator('.lab610'),view=lab.locator('.view610')
  const act=x=>touch?x.tap():x.click()
  const click=name=>act(modal.getByRole('button',{name,exact:true}))
  const wait=()=>p.waitForFunction(()=>document.querySelector('.lab610 .affinityRun401')?.disabled===false)
  const shot=async name=>{if(process.env.PH_SHOTS)await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}
  const fits=async()=>assert.deepEqual(await modal.evaluate(el=>[el,...el.querySelectorAll('table,div,button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[])
  const display=()=>view.innerText()
  const copy=()=>p.evaluate(()=>fixture.copy())
  const safe=data=>assert.doesNotMatch(JSON.stringify(data),/PRIVADO|AUTORIA_PRIVADA|RESENHA_PRIVADA|private[A-C]|Memória|Lembrança|Teatro|reservada|undefined/)
  const openTags=async()=>{await click('Tags');await click('Com e sem tags')}
  const bar=name=>view.getByRole('group',{name,exact:true})
  const selected=async(group,name)=>{
   const controls=bar(group).getByRole('button')
   const chosen=bar(group).getByRole('button',{name,exact:true})
   assert.equal(await chosen.getAttribute('aria-pressed'),'true',group+' · '+name)
   const states=await controls.evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-pressed')))
   assert.equal(states.filter(s=>s==='true').length,1,group)
   assert.ok(states.every(s=>s==='true'||s==='false'),group)
  }
  const choose=async(group,name)=>{
   const b=bar(group).getByRole('button',{name,exact:true})
   if(await b.getAttribute('aria-pressed')!=='true')await act(b)
   await selected(group,name)
   await clean()
  }
  const setMethod=name=>choose('Método',name)
  const origin=name=>choose('Origem das previsões',name)
  const recortes=async(errors=false)=>{
   await selected('Recorte','Confiança')
   const options=['Faixa','Mídia','Risco ≤ 2,5',...(errors?['Acima da nota','Abaixo da nota']:[]),'Confiança']
   for(const name of options){
    const btn=bar('Recorte').getByRole('button',{name,exact:true})
    if(name==='Risco ≤ 2,5'&&!await btn.count())continue
    await choose('Recorte',name)
    const expected=name.endsWith(' da nota')?'Obra':name
    const heading=view.getByRole('columnheader').first()
    if(expected==='Obra'&&(await display()).includes('Nenhum resultado'))continue
    assert.equal(await heading.textContent(),expected)
   }
  }
  const page=async current=>{
   const nav=view.locator('.nav1001:visible')
   const counter=await nav.innerText()
   const match=counter.match(/(\d+)\s*\/\s*(\d+)/)
   assert.ok(match,'Contador de páginas · '+counter)
   assert.equal(Number(match[1]),current)
   assert.ok(Number(match[2])>1)
  }
  const paginate=async()=>{
   const items=view.locator('.item1001')
   const before=await items.allTextContents()
   assert.ok(before.length>0&&before.length<=7)
   await page(1)
   await click('Próxima página')
   await clean()
   await page(2)
   assert.notDeepEqual(await items.allTextContents(),before)
   await click('Página anterior')
   await clean()
   await page(1)
   assert.deepEqual(await items.allTextContents(),before)
  }
  const back=()=>click('Voltar')
  const clean=async()=>{
   await fits()
   assert.deepEqual(await lab.evaluate(el=>[...el.querySelectorAll('button.a1001')].filter(b=>{
    const tips=Number(b.hasAttribute('title'))+Number(b.hasAttribute('aria-label'))
    return tips!==(b.innerText.trim()?0:1)||b.closest('[role=group][aria-label]')||b.querySelector('[title],[aria-label]')
   }).map(b=>b.className)),[],'Uma dica só nos ícones sem legenda')
   assert.equal(await lab.locator('select').count(),0,'Nenhum seletor nativo no diagnóstico')
   assert.equal(await modal.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return r.left>=-2&&r.right<=innerWidth+2
   }),true,'Largura da janela')
   assert.equal(await view.locator('.tabs610,[role=tablist],summary,details').count(),0)
   assert.doesNotMatch(await display(),/Por ano da avaliação|Use Validar|Aguardando as primeiras|O erro|amostras com tags|Quanto menor|Sem dados de/i)
   assert.equal(await view.evaluate(el=>[el,...el.querySelectorAll('div')].some(e=>e.scrollHeight>e.clientHeight+2&&/scroll|auto/.test(getComputedStyle(e).overflowY))),false)
  }
  try{
   await lab.waitFor()
   await clean()
   await shot('resumo')
   await click('Tags')
   await clean()
   await shot('inicio')
   assert.match(await display(),/Tags/)
   assert.doesNotMatch(await display(),/reservada/i)
   const query=view.getByLabel('Buscar Tag ou Sinônimo')
   await query.fill('lembranca')
   assert.match(await display(),/Memória Cultural/)
   assert.doesNotMatch(await display(),/Teatro/)
   await query.fill('sem correspondencia')
   assert.match(await display(),/Nenhum resultado/)
   await query.fill('')
   await back()
   await click('Executar Validação')
   await wait()
   await clean()
   await shot('previsoes')
   assert.match(await display(),/Novas/)
   assert.match(await display(),/Continuações/)
   await click('Novas')
   assert.match(await display(),/Extremos/i)
   assert.match(await display(),/Confiança/i)
   await clean()
   await back()
   await click('Detalhes da validação')
   await clean()
   await selected('Método','Cronológico')
   if(!touch){
    const method=bar('Método').getByRole('button',{name:'Por amostras'})
    const ink=async()=>method.evaluate(b=>{
     const icon=b.querySelector('svg'),caption=b.querySelector('span:not(.icon1001,[hidden])')
     const center=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2}
     return [getComputedStyle(icon).stroke,getComputedStyle(caption).color,Math.abs(center(icon)-center(caption))]
    })
    await p.mouse.move(0,0)
    const [idle]=await ink()
    await method.hover()
    await method.evaluate(b=>Promise.all(b.getAnimations({subtree:true}).filter(a=>a.transitionProperty).map(a=>a.finished)))
    const [stroke,label,offset]=await ink()
    assert.notEqual(stroke,idle,'Realce do método')
    assert.equal(stroke,label,'Ícone e legenda na mesma cor')
    assert.ok(offset<=1,'Ícone e legenda centralizados')
    await p.mouse.move(0,0)
   }
   await recortes(true)
   await choose('Recorte','Faixa')
   await setMethod('Por amostras')
   await selected('Recorte','Faixa')
   await choose('Recorte','Confiança')
   await recortes(true)
   await setMethod('Cronológico')
   await back()
   await selected('Origem das previsões','Simulação')
   await origin('Registradas')
   assert.doesNotMatch(await display(),/27 avaliações/)
   await origin('Simulação')
   await click('Temas')
   await clean()
   await back()
   await click('Histórico')
   await clean()
   await back()
   await openTags()
   assert.match(await display(),/32 amostras/i)
   await setMethod('Cronológico')
   assert.match(await display(),/27 amostras/i)
   await clean()
   await shot('testes')
   await back();await back()
   await click('Copiar JSON')
   await wait()
   const summary=await copy()
   await openTags()
   safe(summary)
   assert.equal(summary.profile,'me')
   assert.equal(summary.samples,undefined)
   assert.equal(summary.tags815.samples,32)
   assert.equal(summary.tags815.seenTags,2)
   assert.deepEqual(summary.protocol.tags815,{revision:'9.7',mode:'auto',engine:'unified',pairedBySequence:true,
    gain:'maeWithout-maeWith',declaredPreferencesOmitted:true,prospective:'recordedPairsOnly'})
   assert.equal(summary.tags815.engine,'unified')
   assert.equal(summary.engine,'9.7')
   assert.equal(summary.prospective.tags815,null)
   for(const [method,n] of [['grouped',32],['chronological',27]]){
    const result=summary.validation[method].tags815
    assert.equal(result.n,n)
    assert.equal(result.mode,'auto')
    assert.equal(result.engine,summary.tags815.engine)
    assert.ok(result.maeWith<result.maeWithout)
    assert.ok(result.affected>0)
    await setMethod(method==='grouped'?'Por amostras':'Cronológico')
    assert.ok((await display()).includes(result.maeWith.toFixed(3).replace('.',',')))
   }
   await back();await back()
   assert.equal(summary.validation.chronological.comparison1000.novas.n,27)
   assert.equal(summary.validation.chronological.comparison1000.continuacoes.n,0)
   await act(lab.locator('.copyFull588'))
   await wait()
   const full=await copy()
   safe(full)
   assert.equal(full.samples.length,32)
   assert.equal(full.observed.tags815.length,2)
   assert.deepEqual(full.validation.grouped.tags815,summary.validation.grouped.tags815)
   assert.ok(full.samples.every(s=>s.rows.every(r=>r.tags815.length===1&&/^T\d+$/.test(r.tags815[0]))))
   await click('Exportar JSON')
   await wait()
   const saved=await p.evaluate(()=>fixture.export())
   safe(saved)
   delete full.generatedAt
   delete saved.generatedAt
   assert.deepEqual(full,saved)
   await click('Guia do diagnóstico')
   await modal.getByLabel('Buscar no guia').fill('tags')
   assert.match(await modal.innerText(),/Com e sem Tags/)
   await fits()
   await shot('guia')
   await p.evaluate(()=>fixture.close())
   await click('Perfil Dela')
   await click('Tags')
   assert.match(await display(),/Tag Reservada/)
   assert.doesNotMatch(await display(),/Teatro|Memória|Cronológico/)
   await back()
   await click('Copiar JSON')
   await wait()
   const partner=await copy()
   safe(partner)
   assert.equal(partner.profile,'partner')
   assert.equal(partner.tags815.samples,7)
   assert.equal(partner.validation.grouped.tags815.n,7)
   assert.equal(partner.validation.chronological.tags815,null)
   await openTags()
   await setMethod('Cronológico')
   assert.match(await display(),/Histórico datado insuficiente/)
   await click('Meu Perfil')
   await openTags()
   await setMethod('Cronológico')
   assert.match(await display(),/27 amostras/i)
   await p.evaluate(()=>fixture.show(null,false,true))
   assert.match(await display(),/Registradas/i)
   assert.match(await display(),/Novas/)
   assert.doesNotMatch(await display(),/Simulação|NaN|undefined|Infinity/)
   await click('Histórico')
   assert.match(await view.locator('.year1003').innerText(),/2026/)
   await recortes()
   await clean()
   await back()
   await click('Novas')
   await clean()
   await shot('registradas')
   await back()
   await openTags()
   await selected('Método','Registradas')
   await clean()
   assert.match(await display(),/Diferença incerta/)
   await back();await back()
   await click('Copiar JSON')
   await wait()
   const retro=await copy()
   safe(retro)
   assert.equal(retro.prospective.validated,2)
   assert.equal(retro.prospective.comparison1000.novas.n,2)
   assert.equal(retro.prospective.comparison1000.continuacoes.n,0)
   assert.equal(retro.prospective.tags815.n,1)
   assert.equal(retro.prospective.tags815.affected,1)
   await fits()
   await shot('reais')
   const weights={favoriteAuthors:10,authors:25,themes:60,recent:5,secret:'PRIVADO'}
   for(const tags of [60,0]){
    await p.evaluate(opts=>fixture.show(opts),tags?{...weights,tags}:weights)
    await click('Tags')
    assert.match(await display(),/Memória Cultural/)
    assert.doesNotMatch(await display(),/Manual ·|Adaptativo/)
    await back()
    await click('Copiar JSON')
    await wait()
    const legacy=await copy()
    safe(legacy)
    assert.equal(legacy.settings.manualWeights,undefined)
    assert.deepEqual(legacy.settings,summary.settings)
    assert.deepEqual(legacy.tags815,summary.tags815)
    assert.deepEqual(legacy.protocol,summary.protocol)
    for(const [method,validation] of Object.entries(legacy.validation)){
     const r=validation.tags815
     assert.equal(r.mode,'auto')
     assert.equal(r.engine,'unified')
     assert.ok(r.affected>0&&r.maeWith<r.maeWithout)
     assert.deepEqual(r,summary.validation[method].tags815)
    }
    await fits()
    await shot(tags?'legado-com-tags':'legado-sem-tags')
   }
   await p.evaluate(()=>fixture.catalog())
   await clean()
   await click('Temas')
   await clean()
   await paginate()
   await back()
   await click('Tags')
   assert.equal(await view.locator('.item1001').count()<=7,true)
   await clean()
   await paginate()
   await view.getByLabel('Buscar Tag ou Sinônimo').fill('Palavra131')
   assert.match(await display(),/Assunto 32/)
   assert.ok((await view.locator('.item1001').textContent()).length>60,'Tag extensa')
   assert.equal(await view.locator('.item1001').count(),1)
   await clean()
   await p.evaluate(()=>fixture.show(null,true))
   await click('Executar Validação')
   await wait()
   assert.match(await display(),/Amostras insuficientes/)
   assert.doesNotMatch(await display(),/NaN|undefined|Infinity/)
   await fits()
   await shot('vazio')
   assert.deepEqual(errors,[])
   console.log('PASS '+width+' · Diagnóstico Preditivo, dois métodos, perfis, pesos legados, busca, guia, cópias e exportação')
  }catch(err){console.error(width,await p.evaluate(()=>fixture.notifications),await display().catch(()=>''));await shot('falha');throw err}
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

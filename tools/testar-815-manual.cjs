'use strict'
// node tools/testar-815-manual.cjs main.js [phantasmagoria.css]
// Modelo e preferências em memória. A opção CSS também testa a interface com Playwright.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {manualWeights815,preferences800,applyPrefs800,predictionSettings400,tasteProfile400,predict410,derive800,predictionRow800,advanceLearning410,learningKey410}=
 new Function('require','module',source+'\nreturn {manualWeights815,preferences800,applyPrefs800,predictionSettings400,tasteProfile400,predict410,derive800,predictionRow800,advanceLearning410,learningKey410}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const day='2026-12-27',legacy={favoriteAuthors:12,authors:33,themes:40,recent:15}
const settings=tags=>({tasteMode400:'manual',tasteWeights352:{...legacy,...(tags===undefined?{}:{tags})},
 semantic810:{a:{name:'Um',definition:'Conceito de teste.'},b:{name:'Dois',definition:'Segundo conceito.'},c:{name:'Três',definition:'Sem suporte.'},alias:{name:'Anterior',mergedInto:'a'}}})
const row=(id,semanticIds,partner240=false,rating)=>({id,f:{path:'Obras/'+id+'.md'},m:{type:'work',title:id,format:'Livro',tags:['tema/terror'],semanticIds,partner240,
 ...(rating?{rating,status:'Concluído',finished:'2026-11-20'}:{status:'Pendente'})}})
const group=row('serie',['c']);Object.assign(group.m,{type:'collection',collectionMode:'serial',semanticMode:'shared'})
const volumes=Array.from({length:12},(_,i)=>{
 const x=row('v'+i,[],false,5)
 return {...x,m:{...x.m,volume:i+1,collection:group.f.path}}
})
const a=row('a',['a']),b=row('b',['b']),other=row('outra',['a'],true),c=row('c',['c']),blank=row('vazia',[]),alias=row('alias',['a','alias'])
const works=[a,b,other,c,blank,alias,...volumes,...[false,true].flatMap(p=>Array.from({length:8},(_,i)=>row((p?'p':'m')+i,[i%2?'a':'b'],p,Boolean(i%2)!==p?5:1)))]
const opts=tags=>({...predictionSettings400(settings(tags)),today:day})
const model=tags=>tasteProfile400(works,[group],opts(tags))
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,x+' ≠ '+y)
async function engine(){
 for(const x of [undefined,null,0,-1,1.5,110,NaN,Infinity,'50',{}])assert.deepEqual(manualWeights815({...legacy,tags:x,secret:'LOCAL'}),legacy)
 const local=settings(73),prefs=preferences800(local)
 assert.deepEqual(prefs.common,{mode:'manual',weights:legacy})
 applyPrefs800(local,{...prefs,common:{...prefs.common,weights:{...legacy,authors:32,recent:16}}})
 assert.equal(local.tasteWeights352.tags,73)
 assert.equal(local.tasteWeights352.authors,32)
 assert.throws(()=>applyPrefs800(local,{...prefs,common:{...prefs.common,weights:{...legacy,tags:80}}}),{code:'integrity'})
 const base=model(),zero=model(0),half=model(50),full=model(100)
 const raw=full.models.me,d=full.data.describe(a),initial=base.evaluate(a),positive=full.evaluate(a)
 assert.deepEqual(initial,zero.evaluate(a))
 assert.equal(predict410(raw,d,{...opts(100),semanticOff810:true}).score,initial.score)
 assert.equal(positive.engine,'manual')
 assert.equal(positive.rankScore,positive.score)
 assert(positive.score>initial.score&&full.evaluate(b).score<base.evaluate(b).score)
 assert(full.evaluate(other).score<base.evaluate(other).score)
 assert.equal(full.evaluate(alias).score,positive.score)
 assert.equal(full.evaluate(c).semantic810,undefined,'Uma única série não basta')
 assert.deepEqual(full.evaluate(blank),base.evaluate(blank))
 assert.equal(positive.semantic810.parts[0].n,4)
 assert.equal(positive.entries.filter(e=>e.kind==='semantic810').length,1)
 close(half.evaluate(a).semantic810.delta,positive.semantic810.delta/2)
 close(positive.score-initial.score,positive.contributions.semantic810)
 const clipped=predict410({...raw,base:raw.base+4.95-initial.score},d,opts(100))
 assert.equal(clipped.score,5)
 close(clipped.semantic810.parts.reduce((n,t)=>n+t.delta,0),.05)
 const records=[group,...works],derived=await derive800(records,settings(100),day)
 for(const x of works){
  const r=full.evaluate(x)
  assert.deepEqual(derived['affinity_'+r.owner][x.id],predictionRow800(r,day))
 }
 assert.deepEqual(await derive800(records,settings(0),day),await derive800(records,settings(),day))
 const t=Date.parse(day+'T12:00:00Z'),before=advanceLearning410(full.data,null,opts(),t),after=advanceLearning410(full.data,before,opts(100),t+1000)
 const pending=l=>l.profiles.me.pending.find(r=>r.work===learningKey410('me',a.f.path))
 assert.equal(pending(after).displayed,positive.score)
 assert.equal(pending(before).displayed,initial.score)
 assert.deepEqual(pending(after).predictions,pending(before).predictions)
 console.log('8.1.5 · Tags no Manual, escala, legado, perfis, séries, Sync e registro prospectivo OK')
}
async function ui(css){
 const {chromium,devices}=require('playwright')
 const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
 const {harness,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style,icons}')(source,require)
 try{icons.tags=require('lucide').Tags;icons['refresh-cw']=require('lucide').RefreshCw}catch{}
 const fixture=`
 const root=document.querySelector('main'),core={settings:{tasteMode400:'manual',tasteWeights352:{...legacy,local:'PRIVADO'}},save:async()=>!window.fail}
 const redraw=()=>{root.empty();affinitySettings400(root,core,{},[],[],predictionSettings400(core.settings),false,redraw)}
 affinityLab400=(_,works,groups,options)=>{window.options=options}
 Object.assign(window,{core,redraw})
 redraw()
 `
 const program=harness+'\nHTMLElement.prototype.setAttrs=function(o){for(const [k,v] of Object.entries(o))this.setAttribute(k,v)};\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+fixture+'\n})();'
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1210,640,390,320]){
   const touch=width!==640
   const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:touch?2:1})
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3000)
   await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#928f8b;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#b58af9;background:#100f0f;color:#cecdc3;font:14px system-ui;max-width:664px;margin:auto;padding:12px}*{box-sizing:border-box}button{color:inherit;border:1px solid #292828;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}</style><main class="ph-home p140"></main>')
   await p.addStyleTag({content:css})
   await p.evaluate(({program,icons,touch,legacy})=>new Function('icons','touch','legacy',program)(icons,touch,legacy),{program,icons,touch,legacy})
   // Stress a mobile theme with oversized sliders and thumbs.
   await p.addStyleTag({content:`
   body .ph-home input[type=range]{background:grey!important;border:3px solid grey!important;min-height:34px!important;padding:4px!important}
   body .ph-home input[type=range]::-webkit-slider-thumb{width:44px!important;height:28px!important}
   `})
   const slider=p.getByRole('slider',{name:'Influência das Tags'}),button=name=>p.getByRole('button',{name,exact:true})
   const click=x=>touch?x.tap():x.click(),save=button('Salvar')
   const state=()=>p.evaluate(()=>core.settings.tasteWeights352)
   assert.equal(await slider.inputValue(),'0')
   assert(await save.isDisabled())
   const checkRail=async percent=>{
    const track=await p.locator('.tagTrack816').boundingBox(),knob=await p.locator('.tagHandle816').boundingBox()
    const rail=await p.locator('.weightRail354').boundingBox(),first=await p.locator('.weightHandle354').first().boundingBox()
    assert.equal(await slider.evaluate(el=>getComputedStyle(el).opacity),'0')
    assert.equal(await slider.getAttribute('aria-valuetext'),percent+'%')
    assert.equal(await p.locator('.tagWeight815 strong').innerText(),percent+'%')
    assert.equal(track.height,rail.height)
    assert(track.height<=6&&track.width>85)
    assert.equal(knob.width,first.width)
    assert.equal(knob.width,knob.height)
    assert(Math.abs(knob.x+knob.width/2-track.x-track.width*percent/100)<1)
   }
   await checkRail(0)
   if(touch){
    const bounds=await slider.boundingBox()
    assert(bounds.width>90&&bounds.height>=44)
    for(const [x,v] of [[Math.floor(bounds.width)-2,100],[2,0]]){
     await slider.tap({position:{x,y:12}})
     await checkRail(v)
    }
    await slider.tap({position:{x:Math.round(bounds.width/2),y:Math.round(bounds.height/2)}})
    assert(Math.abs(Number(await slider.inputValue())-50)<=1)
   }
   const baseRail=await p.locator('.weightRail354').boundingBox(),knob=await p.locator('.weightHandle354').first().boundingBox()
   const y=knob.y+knob.height/2
   await p.mouse.move(knob.x+knob.width/2,y)
   await p.mouse.down()
   await p.mouse.move(baseRail.x+.22*baseRail.width,y,{steps:5})
   await p.mouse.up()
   const weights=async()=>p.locator('.weightNumber353').allTextContents()
   assert.deepEqual(await weights(),['22','23','40','15'])
   await p.getByRole('slider').first().fill('12')
   assert.deepEqual(await weights(),['12','33','40','15'])
   await slider.fill('72');await slider.press('ArrowRight')
   assert.equal(await slider.inputValue(),'73')
   await checkRail(73)
   assert.deepEqual(await weights(),['12','33','40','15'])
   assert.equal(await p.locator('.tagHandle816').evaluate(e=>getComputedStyle(e).outlineStyle),'solid')
   assert.deepEqual(await state(),{...legacy,local:'PRIVADO'})
   await p.evaluate(()=>window.fail=true);await click(save)
   assert.deepEqual(await state(),{...legacy,local:'PRIVADO'})
   assert(await save.isEnabled())
   await p.evaluate(()=>window.fail=false);await click(save)
   assert.deepEqual(await state(),{...legacy,tags:73,local:'PRIVADO'})
   await click(button('Diagnóstico Preditivo'))
   assert.deepEqual(await p.evaluate(()=>window.options.manualWeights),{...legacy,tags:73})
   await click(button('Automático'))
   assert.equal(await slider.count(),0)
   await click(button('Manual'))
   assert.equal(await slider.inputValue(),'73')
   assert(await save.isDisabled())
   assert.deepEqual(await p.locator('main').evaluate(el=>[el,...el.querySelectorAll('div,button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[])
   if(process.env.PH_SHOTS)await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-manual.png')})
   await click(button('Restaurar Padrão'));assert.equal(await slider.inputValue(),'0')
   await click(save)
   await checkRail(0)
   if(process.env.PH_SHOTS)await p.locator('main').screenshot({path:path.join(process.env.PH_SHOTS,width+'-default.png')})
   assert.deepEqual(await state(),{favoriteAuthors:15,authors:25,themes:50,recent:10,local:'PRIVADO'})
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await browser.close()}
 console.log('8.1.6 · Réguas, toque, arraste, teclado, rascunho, salvar, reabrir, desfazer falha e restaurar OK')
}
;(async()=>{await engine();if(process.argv[3])await ui(fs.readFileSync(process.argv[3],'utf8'))})().catch(e=>{console.error(e);process.exitCode=1})

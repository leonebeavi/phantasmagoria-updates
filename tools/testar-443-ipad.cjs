'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const media=source.match(/const mediaCSS347=`([\s\S]*?)`/)[1]
const ipad=source.match(/const tabletCSS443=`([\s\S]*?)`/)[1]
const handler=source.slice(source.indexOf('function ipad443('),source.indexOf('const shadeRoots206='))
const base=`
*{box-sizing:border-box}body{margin:0;font:12px Arial;background:#111;color:#ccc;--background-modifier-border:#555;--text-muted:#aaa;--font-interface:Arial}
.ph-home{margin:auto;width:min(640px,95vw);container-type:inline-size}
.ph-nav{display:flex;gap:5px;margin-bottom:12px}.ph-nav button{height:26px}
.ph-bar{display:flex;align-items:center;gap:5px;margin:10px 0}
input,select,button{font:inherit;color:#ddd;background:#171717;border:1px solid #555}
.is-mobile select{border-radius:28px!important;height:44px!important;min-height:44px!important;padding:8px 16px!important}
.is-mobile input,.is-mobile button{min-height:26px}
.authorTools330 input{flex:2 1 160px;min-width:0}.authorTools330 select{flex:1 1 125px;min-width:0}
.authorTools330 button{width:26px}.card{margin-top:12px;width:150px;height:100px}
`
const html='<meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+media+ipad+'</style><body class="is-mobile"><main class="ph-home"><nav class="ph-nav"><button>Início</button><button>Autores</button></nav><div class="mediaFrame347"><div class="ph-bar mediaToggles346">'+['Todas','Livros','Quadrinhos','Mangás','Anime','Séries','Filmes','Jogos','Outros'].map(x=>'<button data-media346="'+x+'" class="pd-control">'+(x==='Todas'||x==='Outros'?'◇':x)+'</button>').join('')+'</div></div><div class="ph-bar authorTools330 filterWide313"><input placeholder="Buscar Autor ou Obra"><select><option>Favoritos Primeiro</option><option>A – Z</option></select><button class="ph-action">★</button><button class="ph-action">↶</button></div><div class="card" data-theme-tip443="Terror · Mistério"><button class="open650">Obra</button><button class="ph-action">Ação</button></div></main>'
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),args:['--no-sandbox']})
 try{
  const p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true})
  await p.setContent(html)
  await p.addScriptTag({content:'const require=()=>({Platform:{isIosApp:true,isTablet:true}});'+handler+';window.ctrl=new AbortController();watchThemeHold443(document.querySelector("main"),ctrl.signal);window.opens=0;window.actions=0;document.querySelector(".open650").onclick=()=>opens++;document.querySelector(".card .ph-action").onclick=()=>actions++;'})
  const sizing=()=>p.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect(),cs=s=>getComputedStyle(document.querySelector(s));return {nav:rect('.ph-nav button').height,media:[...document.querySelectorAll('.mediaToggles346 button')].map(x=>x.getBoundingClientRect().height),input:rect('input').height,select:rect('select').height,action:rect('.authorTools330 button').height,radius:cs('select').borderRadius,appearance:cs('select').appearance,navGap:rect('.mediaFrame347').top-rect('.ph-nav').bottom,toolsGap:rect('.authorTools330').top-rect('.mediaToggles346').bottom,overflow:document.querySelector('.mediaToggles346').scrollWidth>document.querySelector('.mediaToggles346').clientWidth}})
  let a=await sizing();assert.equal(a.nav,26);assert.ok(a.media.every(x=>x===26));assert.equal(a.input,26);assert.equal(a.select,26);assert.equal(a.action,26);assert.equal(a.radius,'5px');assert.equal(a.appearance,'none');assert.ok(a.navGap<=8&&a.toolsGap<=8);assert.equal(a.overflow,false)
  await p.setViewportSize({width:834,height:1194});a=await sizing();assert.ok(a.media.every(x=>x===26));assert.equal(a.select,26);assert.equal(a.overflow,false)
  await p.setViewportSize({width:410,height:834});a=await sizing();assert.ok(a.media.every(x=>x===30));assert.equal(a.select,30);assert.equal(a.overflow,false)
  await p.setViewportSize({width:1194,height:834})
  const cd=await p.context().newCDPSession(p),box=await p.locator('.open650').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
  const touch=(type,pts)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  await touch('touchStart',[{x,y}]);await p.waitForTimeout(550);assert.equal(await p.locator('[role=tooltip]').textContent(),'Terror · Mistério');await touch('touchEnd',[]);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>opens),0)
  await p.touchscreen.tap(x,y);assert.equal(await p.evaluate(()=>opens),1);assert.equal(await p.locator('[role=tooltip]').count(),0)
  await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+40,y:y+35}]);await p.waitForTimeout(510);assert.equal(await p.locator('[role=tooltip]').count(),0);await touch('touchEnd',[])
  await p.locator('.card .ph-action').tap();assert.equal(await p.evaluate(()=>actions),1)
  await p.mouse.move(x,y);await p.waitForTimeout(530);assert.equal(await p.locator('[role=tooltip]').count(),1);await p.mouse.move(5,5);assert.equal(await p.locator('[role=tooltip]').count(),0)
  await p.mouse.move(x,y);await p.waitForTimeout(530);assert.equal(await p.locator('[role=tooltip]').count(),1);await p.evaluate(()=>ctrl.abort());assert.equal(await p.locator('[role=tooltip]').count(),0)
  await p.close()
  const desktop=await b.newPage({viewport:{width:1194,height:834}});await desktop.setContent(html.replace('class="is-mobile"',''))
  await desktop.addScriptTag({content:'const require=()=>({Platform:{isIosApp:false,isTablet:false}});'+handler+';watchThemeHold443(document.querySelector("main"),new AbortController().signal)'})
  assert.equal(await desktop.locator('main.ph-ipad443').count(),0);await desktop.locator('.open650').hover();await desktop.waitForTimeout(550);assert.equal(await desktop.locator('[role=tooltip]').count(),0)
  console.log('PASS: iPad portrait/landscape and narrow panel geometry; touch hold, tap, movement, independent control, trackpad hover, abort and desktop scope.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

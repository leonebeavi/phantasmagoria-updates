'use strict'
// Chromium visual regression on actual synthetic dashboard DOM and plugin CSS.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const {chromium}=require('playwright')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'phantasmagoria-author-shade-'))
const main=path.resolve(process.argv[2]||'main.351.js'),fixture=path.join(temp,'fixture.json')
const sibling=path.join(__dirname,'testar-351.cjs')
try{if(process.env.PH_EXISTING_FIXTURE)fs.copyFileSync(process.env.PH_EXISTING_FIXTURE,fixture);else cp.execFileSync(process.execPath,[fs.existsSync(sibling)?sibling:path.join(__dirname,'testar.351.cjs'),main],{env:{...process.env,PH_LAYOUT_FIXTURE:fixture},stdio:'pipe'})}
catch(e){console.error(e.stderr?.toString()||e);process.exit(1)}
const fixtures=JSON.parse(fs.readFileSync(fixture,'utf8')),f=fixtures.authors350
const source=fs.readFileSync(main,'utf8'),globalCSS=[...source.matchAll(/sheet\.textContent\+=`([\s\S]*?)`/g)].map(m=>m[1]).join('\n')
const phoneCSS=source.match(/if\(phone29\(\)\)sheet\.textContent=`([\s\S]*?)`/)?.[1]||''
const base=`
:root{color-scheme:dark;--font-interface:Arial,sans-serif;--text-normal:#ceccc9;--text-muted:#a19d9a;--background-primary:#111;--background-secondary:#1a1a1a;--background-modifier-border:#353535;--text-accent:#b58af9}
*{box-sizing:border-box}body{margin:0;background:#111;color:var(--text-normal);font:13px/1.4 var(--font-interface)}
.ph-home{margin:30px auto;container-type:inline-size;overflow-wrap:anywhere}.ph-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 8px}.ph-card{display:flex;flex-direction:column;min-width:0;color:var(--text-normal);font:inherit;border:1px solid #353535}
.ph-stars{display:flex;justify-content:center;gap:0}.ph-art{position:relative;aspect-ratio:5/7;}
[hidden]{display:none!important}
`
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),args:['--no-sandbox']})
 try{
  for(const touch of [false,true]){
   const context=await b.newContext({viewport:{width:1000,height:1000},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
   const p=await context.newPage()
   await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+'\n'+(touch?phoneCSS:'')+'\n'+globalCSS+'\n'+f.styles.join('\n')+'</style><div class="ph-home" style="width:640px"></div>')
   await p.evaluate(f=>{
    const from=n=>{
     const el=document.createElement(n.tag);el.className=n.classes
     for(const [k,v] of Object.entries(n.attributes))el.setAttribute(k,v)
     Object.assign(el.dataset,n.dataset)
     for(const [k,v,priority] of n.style){const marked=/!important\s*$/i.test(v);el.style.setProperty(k,v.replace(/!important\s*$/i,''),marked?'important':priority)}
     el.hidden=n.hidden;el.disabled=n.disabled
     if(n.text)el.append(document.createTextNode(n.text))
     for(const child of n.children)el.append(from(child))
     return el
    }
    const grid=from(f.node)
    for(const wrap of [...grid.children])if(!wrap.textContent.includes('Fixture'))wrap.remove()
    document.querySelector('.ph-home').append(grid)
   },f)
   const named=name=>p.locator('.poster158').filter({has:p.locator('.copy158 strong',{hasText:name})})
   const dead=named('Autor Fixture Falecido'),alive=named('Autor Fixture Vivo'),studio=named('Estúdio Fixture Encerrado'),unrated=named('Autor Fixture Sem Nota')
   for(const loc of [dead,alive,studio,unrated])assert.equal(await loc.count(),1)
   const get=loc=>loc.evaluate(c=>{
    const rate=c.querySelector('.ph-stars'),art=c.querySelector('.ph-art'),copy=c.querySelector('.copy158'),foot=c.querySelector('.foot158')
    const filters=e=>{const f=[];for(let a=e;a;a=a.parentElement)f.push(getComputedStyle(a).filter);return f}
    const cr=c.getBoundingClientRect(),rr=rate?.getBoundingClientRect()
    return {card:getComputedStyle(c).filter,ink:getComputedStyle(c).getPropertyValue('--hue').trim(),art:getComputedStyle(art).filter,copy:getComputedStyle(copy).filter,foot:getComputedStyle(foot).filter,heartFilters:rate?filters(rate):[],colors:rate?[...rate.children].map(e=>getComputedStyle(e).backgroundImage):[],position:rr?[rr.x-cr.x,rr.y-cr.y,rr.width,rr.height]:null}
   })
   const inactive=await get(dead),normal=await get(alive),org=await get(studio),none=await get(unrated)
   assert.equal(inactive.card,'none')
   assert.equal(inactive.ink,'#aaa')
   for(const v of [inactive.art,inactive.copy,none.art])assert.equal(v,'grayscale(1)')
   assert.equal(inactive.foot,'none')
   assert(inactive.heartFilters.every(f=>!f.includes('grayscale')),'rating ancestor shaded')
   assert.deepEqual(inactive.colors,normal.colors)
   assert(inactive.colors[0].includes('rgb(255, 83, 95)'))
   assert.deepEqual(inactive.position,normal.position,'rating geometry changed')
   assert(inactive.position[2]>60&&inactive.position[3]>10,'heart dimensions must be visible')
   assert.equal(none.colors.length,0)
   assert.equal(normal.art,'none');assert.equal(org.art,'none')
   // Other grayscale cards still use the existing parent-level filter.
   const ordinary=await p.evaluateHandle(()=>{const g=document.querySelector('.ph-grid'),c=g.querySelector('.deceasedAuthor350').cloneNode(true);c.classList.remove('deceasedAuthor350');g.append(c);return c})
   assert.equal(await ordinary.evaluate(c=>getComputedStyle(c).filter),'grayscale(1)')
   await ordinary.evaluate(c=>c.remove())
   if(touch)await dead.evaluate(c=>c.classList.add('touchShade206','press206'))
   else await dead.hover()
   await p.waitForTimeout(300)
   const interacting=await get(dead)
   assert.equal(interacting.art,'none');assert.deepEqual(interacting.colors,normal.colors)
   if(touch)await dead.evaluate(c=>c.classList.remove('press206'))
   else await p.mouse.move(0,0)
   await p.waitForTimeout(300)
   const restored=await get(dead)
   assert.equal(restored.art,'grayscale(1)');assert.deepEqual(restored.colors,normal.colors)
   if(process.env.PH_AUTHOR_SCREENSHOT)await p.screenshot({path:process.env.PH_AUTHOR_SCREENSHOT+(touch?'-touch':'-desktop')+'.png'})
   console.log('PASS '+(touch?'touch':'desktop')+' · hearts retain color, geometry and fills; deceased details and normal card shades preserved')
   // Render actual work, grouped-work and collections markup from the dashboard.
   const render=async(key)=>{
    const f=fixtures[key]
    await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+'\n'+(touch?phoneCSS:'')+'\n'+globalCSS+'\n'+f.styles.join('\n')+'</style><div class="ph-home" style="width:640px"></div>')
    await p.evaluate(f=>{
     const from=n=>{
      const el=document.createElement(n.tag);el.className=n.classes
      for(const [k,v] of Object.entries(n.attributes))el.setAttribute(k,v)
      Object.assign(el.dataset,n.dataset)
      for(const [k,v,priority] of n.style){const marked=/!important\s*$/i.test(v);el.style.setProperty(k,v.replace(/!important\s*$/i,''),marked?'important':priority)}
      el.hidden=n.hidden;el.disabled=n.disabled
      if(n.text)el.append(document.createTextNode(n.text))
      for(const child of n.children)el.append(from(child))
      return el
     }
     const root=from(f.node)
     if(root.matches('.ph-grid,.p9-groups'))for(const wrap of [...root.children])if(!wrap.textContent.includes('Fixture'))wrap.remove()
     document.querySelector('.ph-home').append(root)
    },f)
    await p.mouse.move(0,0)
   }
   const shadeCheck=async(loc,amount)=>{
    const v=await loc.evaluate(c=>{
     const chain=e=>{const a=[];for(;e;e=e.parentElement)a.push(getComputedStyle(e).filter);return a}
     const stars=c.querySelector('.ph-stars'),foot=c.querySelector('.foot158,.stats209'),art=[...c.querySelectorAll('.ph-art')]
     return {filters:chain(stars),color:getComputedStyle(stars.firstElementChild).backgroundImage,foot:foot?chain(foot):[],art:art.map(e=>getComputedStyle(e).filter),fill:foot?.querySelector('.track158>div,.p9-track>div')?.style.backgroundColor,decor:getComputedStyle(c).getPropertyValue('--shadeDecor351').trim(),bg:getComputedStyle(c).backgroundImage}
    })
    assert(v.filters.every(x=>!x.includes('grayscale')),'stars ancestor filtered')
    assert(v.color.includes('rgb(247, 194, 38)'),'gold stars missing')
    assert(v.foot.every(x=>!x.includes('grayscale')),'progress ancestor filtered')
    assert(v.art.length&&v.art.every(x=>x===(amount?'grayscale('+amount+')':'none')),JSON.stringify(v.art))
    if(amount===1)assert.equal(v.decor,'0%')
    if(amount===.5)assert(v.decor.includes('0.5')||v.decor==='50%',v.decor)
    return v
   }
   await render('works351')
   for(const [name,shade] of [['Fixture Pausada',.5],['Fixture Wishlist',1],['Fixture Abandonada',1],['Fixture Normal',0],['Fixture Pendente',.2]]){
    const card=named(name);assert.equal(await card.count(),1)
    const v=await shadeCheck(card,shade)
    if(name==='Fixture Pausada')assert.equal(v.fill,'rgb(230, 183, 102)')
    assert(v.bg.includes('color(srgb'),'decorative color missing: '+v.bg)
   }
   const paused=named('Fixture Pausada')
   if(touch)await paused.evaluate(c=>c.classList.add('touchShade206','press206'))
   else await paused.hover()
   await p.waitForTimeout(300);await shadeCheck(paused,0)
   if(touch)await paused.evaluate(c=>c.classList.remove('press206'))
   else await p.mouse.move(0,0)
   await p.waitForTimeout(300);await shadeCheck(paused,.5)
   await render('grouped351')
   await shadeCheck(named('Coleção Fixture Cinza'),.5)
   await render('collections351')
   const collection=p.locator('.p9-group').filter({has:p.locator('.p11-grouphead strong',{hasText:'Coleção Fixture Cinza'})})
   assert.equal(await collection.count(),1);await shadeCheck(collection,.5)
   await render('focus351')
   assert.equal(await p.locator('.p9-book').evaluate(e=>getComputedStyle(e).filter),'grayscale(0.5)')
   for(const sel of ['.p11-sky','.p11-state','.p14-track','.p11-actions','.p11-ident']){
    assert.equal(await p.locator(sel).evaluate(e=>getComputedStyle(e).filter),'none',sel+' must retain color')
   }
   console.log('PASS '+(touch?'touch':'desktop')+' · gold stars, status, progress and focus controls retain color; all shade levels, grouped collections and interaction preserved')
   await context.close()
  }
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

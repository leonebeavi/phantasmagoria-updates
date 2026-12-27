'use strict'
// node tools/testar-705-capas.cjs main.js (playwright + Chromium)
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const js=fs.readFileSync(process.argv[2],'utf8')
const fragment=js.slice(js.indexOf('function deck700('),js.indexOf('const style700='))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const touch of [false,true]){
 const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width:touch?820:1024,height:800}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.setContent('<meta name="viewport" content="width=device-width"><style>.lift{isolation:isolate;position:relative;width:140px;height:200px}.ph-art{position:absolute;inset:0}.ph-art img{width:100%;height:100%}</style><main></main>')
 const css=js.split('\n').filter(line=>line.trim().startsWith('.ph-home')&&/productStack574|\.deck701|\.stack162>\.ph-art/.test(line)).join('\n')
 await p.addStyleTag({content:css})
 await p.addScriptTag({content:fragment+String.raw`
 HTMLElement.prototype.addClass=function(v){this.classList.add(v)}
 HTMLElement.prototype.createEl=function(t,o={}){const x=document.createElement(t);this.append(x);if(o.cls)x.className=o.cls;if(o.text)x.textContent=o.text;return x}
 HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
 HTMLElement.prototype.empty=function(){this.replaceChildren()}
 const artShape270=()=>'',setIcon=()=>{},coverFile281=(a,x)=>x.hidden?null:{path:x.path}
 const cover=(a,x)=>{if(product570(x.m.format))a.classList.add('product572');a.dataset.id=x.path;const i=a.createEl('img');i.src=x.broken?'data:image/png;base64,abc':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a3sAAAAASUVORK5CYII='}
 const product570=f=>f==='LEGO'||f==='Figures'
 function load(n,edition,settings={},skip=false,format='Livro'){
  const host=document.querySelector('main')
  host.className='ph-home'
  const group=format==='LEGO'
  const wrap=host.createEl('span',{cls:group?'p9-groups':'ph-grid'})
  const b=wrap.createEl('button',{cls:group?'p9-group':'poster158'}),lift=b.createDiv({cls:group?'lift lift1512 pile164':'lift lift1512'})
  b.dataset.format=format
  const rows=Array.from({length:n},(_,k)=>({path:String(k),m:{format},hidden:skip&&k===1,broken:skip&&k===2}))
  cover(lift.createDiv({cls:'ph-art'}),rows[0]);b.onclick=()=>b.dataset.opened='original'
  const ac=new AbortController();b.abort=()=>ac.abort()
  deck700({app:{},settings},b,lift,rows[0],rows,edition,cover,ac.signal)
 }
 load(100,false);load(3,true);load(2,true,{motion700:false});load(5,false,{},true);load(1,true);load(2,false);load(33,false,{},false,'Figures');load(62,false,{},false,'LEGO')
 load(2,false,{},false,'Figures');load(1,false,{},false,'LEGO')
 load(3,false,{motion700:false},false,'Figures');load(3,false,{motion700:false},false,'LEGO')
 `})
 const card=i=>p.locator('button').nth(i),front=i=>card(i).evaluate(b=>[...b.querySelectorAll('.ph-art')].sort((a,b)=>+b.style.zIndex-+a.style.zIndex)[0].dataset.id)
 assert.equal(await card(0).locator('img').count(),3)
 assert.equal(await p.locator('.lift span').count(),0)
 // Inspect the painted layers by computed stacking order, not the creation order.
 const layers=i=>card(i).evaluate(button=>Array.from(button.querySelectorAll('.ph-art'),el=>{
  const img=el.querySelector('img')
  const box=img.getBoundingClientRect()
  const style=getComputedStyle(el)
  let alpha=1
  for(let node=img;node;node=node.parentElement){
   const css=getComputedStyle(node)
   if(css.visibility!=='visible'||css.display==='none')alpha=0
   alpha*=Number(css.opacity)
  }
  const matrix=new DOMMatrixReadOnly(style.transform==='none'?undefined:style.transform)
  return {id:el.dataset.id,z:Number(style.zIndex)||0,alpha,loaded:img.complete&&img.naturalWidth>0,
   x:box.left+box.width/2,y:box.top+box.height/2,width:box.width,height:box.height,scale:Math.hypot(matrix.a,matrix.b)}
 }).filter(x=>x.alpha>.1&&x.loaded&&x.width>0&&x.height>0).sort((a,b)=>b.z-a.z))
 async function stack(i,first=0){
  const count=i===9?1:i===8?2:3
  const total=i===6?33:i===7?62:count
  const expected=Array.from({length:count},(_,k)=>String((first+k)%total))
  const actual=await layers(i)
  const label='product '+i+' · '+JSON.stringify(actual)
  assert.deepEqual(actual.map(x=>x.id),expected,label)
  const [top,...back]=actual
  for(const item of back){
   assert(item.z<top.z&&item.scale<top.scale&&item.y<top.y,label)
   assert(Math.abs(item.x-top.x)>top.width*.06,label)
  }
  if(back.length===2)assert((back[0].x-top.x)*(back[1].x-top.x)<0,label)
 }
 const leave=()=>p.mouse.move(1000,790)
 const moving=i=>p.waitForFunction(i=>document.querySelectorAll('button')[i].getAnimations({subtree:true})
  .some(a=>a.effect.target.classList.contains('ph-art')&&a.effect.getTiming().duration>350&&a.currentTime>65),i,{timeout:2500})
 await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))))
 for(const i of [6,7,8,9,10,11])await stack(i)
 if(touch){
  for(const i of [6,7]){
   await card(i).tap();await p.waitForTimeout(1250);await stack(i)
   assert.equal(await card(i).getAttribute('data-opened'),'original')
  }
 }else{
  for(const i of [6,7,8]){
   await card(i).hover();await moving(i)
   assert((await layers(i)).length>=2,'only one layer in motion for product '+i)
   await leave();await p.waitForTimeout(370);await stack(i)
   await card(i).hover();await p.waitForTimeout(1280);await stack(i,1)
   await p.waitForTimeout(1500);await stack(i,i===8?0:2)
   await leave();await p.waitForTimeout(370);await stack(i)
  }
  for(const i of [9,10,11]){
   await card(i).hover();await p.waitForTimeout(1280);await stack(i)
   assert.equal(await card(i).evaluate(b=>b.getAnimations({subtree:true}).length),0)
   await leave()
  }
  await card(5).hover()
  await p.waitForFunction(()=>document.querySelectorAll('button')[5].getAnimations({subtree:true}).some(a=>a.effect.getTiming().duration===560&&a.currentTime>70),null,{timeout:2500})
  assert.deepEqual(await card(5).evaluate(b=>b.getAnimations({subtree:true}).map(a=>a.effect.target.className)),['ph-art','ph-art'])
  await p.mouse.move(800,700)
  assert.equal(await card(5).evaluate(b=>b.getAnimations({subtree:true}).length),0)
  await card(5).hover();await p.waitForTimeout(1300);assert.equal(await front(5),'1')
  await p.waitForTimeout(1500);assert.equal(await front(5),'0')
 }
 assert.equal(await card(4).locator('img').count(),1)
 if(touch){
 await card(1).tap();await p.waitForTimeout(1050);assert.equal(await front(1),'0');assert.equal(await card(1).getAttribute('data-opened'),'original')
 }else{
 for(let i=0;i<6;i++){await card(0).hover();await p.mouse.move(800,700)}
 await p.waitForTimeout(1000);assert.equal(await front(0),'0')
 await card(0).hover();await p.waitForTimeout(1030);assert.equal(await front(0),'1')
 await p.waitForTimeout(1500);assert.equal(await front(0),'2')
 await card(0).click();assert.equal(await card(0).getAttribute('data-opened'),'original')
 await p.mouse.move(800,700);assert.equal(await front(0),'0')
 await card(1).hover();await p.waitForTimeout(1050);assert.equal(await front(1),'1')
 await card(1).evaluate(b=>b.abort());assert.equal(await front(1),'0')
 await card(2).hover();await p.waitForTimeout(1050);assert.equal(await front(2),'0')
 await card(3).hover();await p.waitForTimeout(1050);assert.equal(await front(3),'3')
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const i of [6,7]){
  await card(i).hover();await p.waitForTimeout(1280);await stack(i)
  assert.equal(await card(i).evaluate(b=>b.getAnimations({subtree:true}).length),0)
 }
 await card(0).hover();await p.waitForTimeout(1050);assert.equal(await front(0),'0')
 }
 assert.deepEqual(errors,[]);await p.close();console.log('PASS · Figures e LEGO ·',touch?'toque':'mouse, ciclo, cancelamento e acessibilidade')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


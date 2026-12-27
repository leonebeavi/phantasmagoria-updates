'use strict'
// node tools/testar-707-capas.cjs main.js (playwright + Chromium)
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const js=fs.readFileSync(process.argv[2],'utf8')
const fragment=js.slice(js.indexOf('function deck700('),js.indexOf('const style700='))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const touch of [false,true]){
 const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width:touch?820:1024,height:800}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.setContent('<meta name="viewport" content="width=device-width"><style>button{width:158px;vertical-align:top}.copy158,.p11-grouphead{height:40px}.lift{isolation:isolate;position:relative;width:140px;height:200px}.ph-art{position:absolute;inset:0}.ph-art img{width:100%;height:100%}</style><main></main>')
 const css=js.split('\n').filter(line=>line.trim().startsWith('.ph-home')&&/productStack574|\.deck701|\.stack162>\.ph-art/.test(line)).join('\n')
 await p.addStyleTag({content:css})
 await p.addScriptTag({content:fragment+String.raw`
 HTMLElement.prototype.addClass=function(v){this.classList.add(v)}
 HTMLElement.prototype.createEl=function(t,o={}){const x=document.createElement(t);this.append(x);if(o.cls)x.className=o.cls;if(o.text)x.textContent=o.text;return x}
 HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
 HTMLElement.prototype.setText=function(t){this.textContent=t}
 HTMLElement.prototype.empty=function(){this.replaceChildren()}
 const artShape270=()=>'',setIcon=()=>{},coverFile281=(a,x)=>x.hidden?null:{path:x.path}
 const cover=(a,x)=>{if(product570(x.m.format))a.classList.add('product572');a.dataset.id=x.path;const i=a.createEl('img');i.alt=x.m.title;i.src=x.broken?'data:image/png;base64,abc':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a3sAAAAASUVORK5CYII='}
 const product570=f=>f==='LEGO'||f==='Figures'
 const composition352=(m,vs)=>m.collectionMode
 const categoryOf=format=>['Mangá','Quadrinho','Graphic novel','Webtoon'].includes(format)?'Quadrinhos':'Outros'
 window.writes=0
 const write=()=>{window.writes++}
 function load(n,edition,settings={},skip=false,format='Livro',mode='independent',tab=format==='LEGO'){
  const host=document.querySelector('main')
  host.className='ph-home'
  const group={f:{path:'group.md'},m:Object.freeze({type:'collection',format,collectionMode:mode,title:'Coleção Exemplo'})}
  const wrap=host.createEl('span',{cls:tab?'p9-groups':'ph-grid'})
  const b=wrap.createEl('button',{cls:tab?'p9-group':'poster158'}),lift=b.createDiv({cls:tab?'lift lift1512 pile164':'lift lift1512'})
  b.dataset.format=format
  const rows=Array.from({length:n},(_,k)=>({path:String(k),f:{path:'item'+k+'.md'},m:Object.freeze({type:'work',format,title:(edition?'Exemplo - Edição ':'Volume ')+(k+1),pin700:'pin-original'}),hidden:skip&&k===1,broken:skip&&k===2}))
  const addTitle=()=>b.createDiv({cls:tab?'p11-grouphead':'copy158'}).createEl('strong',{text:edition?rows[0].m.title:group.m.title})
  if(!tab)addTitle()
  b.rows=rows;b.settings=settings;b.original=JSON.stringify([rows,settings])
  cover(lift.createDiv({cls:'ph-art'}),rows[0]);b.onclick=()=>b.dataset.opened='original'
  const ac=new AbortController();b.abort=()=>ac.abort()
  const core={save:write,app:{vault:{modify:write,process:write},fileManager:{processFrontMatter:write}},settings}
  const onFront=edition?editionTitle706(b,x=>x.m.title):collectionTitle707(b,group,rows,x=>x.m.title)
  deck700(core,b,lift,rows[0],rows,edition,cover,ac.signal,undefined,onFront)
  if(tab)addTitle()
  b.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse')return
   const name=b.querySelector('strong'),record=b.samples=[],start=performance.now()
   const sample=()=>{
    record.push({text:name.textContent,opacity:Number(getComputedStyle(name).opacity)})
    if(performance.now()-start<300)requestAnimationFrame(sample)
   }
   sample()
  })
 }
 load(100,false);load(3,true);load(2,true,{motion700:false});load(5,false,{},true);load(1,true);load(2,false);load(33,false,{},false,'Figures');load(62,false,{},false,'LEGO')
 load(2,false,{},false,'Figures');load(1,false,{},false,'LEGO')
 load(3,false,{motion700:false},false,'Figures');load(3,false,{motion700:false},false,'LEGO')
 load(2,true);load(5,true,{},true)
 load(3,false,{},false,'Filme','serial');load(3,false,{},false,'Filme','serial',true)
 load(3,false,{},false,'Mangá','serial');load(3,false,{},false,'Quadrinho','serial',true)
 load(3,false,{},false,'Quadrinho','independent');load(3,false,{},false,'Mangá','independent',true)
 load(3,false,{motion700:false},false,'Filme','serial')
 load(3,false,{},false,'Filme','independent',true)
 `})
 const card=i=>p.locator('button').nth(i),front=i=>card(i).evaluate(b=>[...b.querySelectorAll('.ph-art')].sort((a,b)=>+b.style.zIndex-+a.style.zIndex)[0].dataset.id)
 // Observe caption and actual foreground in the same browser frame.
 async function editionAt(i,k){
  const shown=await card(i).evaluate(b=>{
   const lead=[...b.querySelectorAll('.ph-art')].sort((a,b)=>+getComputedStyle(b).zIndex-+getComputedStyle(a).zIndex)[0]
   return [lead.dataset.id,lead.querySelector('img').alt,b.querySelector('.copy158 strong').textContent]
  })
  const title='Exemplo - Edição '+(k+1)
  assert.deepEqual(shown,[String(k),title,title],'caption for edition '+k+' on card '+i)
 }
 // Read foreground and title in one frame for shelf and collections.
 async function collectionAt(i,k=null){
  const shown=await card(i).evaluate(b=>{
   const lead=[...b.querySelectorAll('.ph-art')].sort((a,b)=>+getComputedStyle(b).zIndex-+getComputedStyle(a).zIndex)[0]
   return [lead.dataset.id,lead.querySelector('img').alt,b.querySelector('.copy158 strong,.p11-grouphead strong').textContent]
  })
  if(k===null)assert.equal(shown[2],'Coleção Exemplo','group on card '+i)
  else assert.deepEqual(shown,[String(k),'Volume '+(k+1),'Volume '+(k+1)],'member '+k+' on card '+i)
 }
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
 async function stack(i,first=0,hovering=false){
  await collectionAt(i,hovering?first:null)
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
 const leave=()=>p.mouse.move(1,1)
 const moving=i=>p.waitForFunction(i=>document.querySelectorAll('button')[i].getAnimations({subtree:true})
  .some(a=>a.effect.target.classList.contains('ph-art')&&a.effect.getTiming().duration>350&&a.currentTime>65),i,{timeout:2500})
 await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))))
 for(const i of [6,7,8,9,10,11])await stack(i)
 for(const i of [14,15,16,17,18,19,20,21])await collectionAt(i)
 if(touch){
  for(const i of [14,15]){
   await card(i).tap();await p.waitForTimeout(360);await collectionAt(i)
   assert.equal(await card(i).getAttribute('data-opened'),'original')
  }
 }else{
  for(const i of [14,15,16,17,18,19,20]){
   const enabled=![16,17,20].includes(i)
   await card(i).hover();await p.waitForTimeout(330)
   await collectionAt(i,enabled?0:null)
   assert.equal(await card(i).locator(".copy158 strong,.p11-grouphead strong").evaluate(e=>e.style.webkitLineClamp),enabled?"4":"")
   const samples=await card(i).evaluate(b=>b.samples)
   if(enabled)assert(samples.some(e=>e.opacity<0.95),'no fade on '+i+' '+JSON.stringify(samples))
   else assert(samples.every(e=>e.text==='Coleção Exemplo'),'serialized or disabled title changed')
   await p.waitForTimeout(750)
   assert.equal(await front(i),i===20?'0':'1')
   await collectionAt(i,enabled?1:null)
   await leave();await collectionAt(i)
   assert.equal(await front(i),'0')
  }
  await card(15).hover();await p.waitForTimeout(50);await leave()
  await p.waitForTimeout(330);await collectionAt(15)
  await card(21).hover();await p.waitForTimeout(330);await collectionAt(21,0)
  await card(21).evaluate(b=>b.abort());await collectionAt(21)
  await leave()
 }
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
   await card(i).hover();await p.waitForTimeout(1280);await stack(i,1,true)
   await p.waitForTimeout(1500);await stack(i,i===8?0:2,true)
   await leave();await p.waitForTimeout(370);await stack(i)
  }
  for(const i of [9,10,11]){
   await card(i).hover();await p.waitForTimeout(1280);await stack(i,0,i===9)
   assert.equal(await card(i).evaluate(b=>b.getAnimations({subtree:true}).length),0)
   await leave()
  }
  await card(5).hover()
  await p.waitForFunction(()=>document.querySelectorAll('button')[5].getAnimations({subtree:true}).some(a=>a.effect.getTiming().duration===560&&a.currentTime>70),null,{timeout:2500})
  assert.deepEqual(await card(5).evaluate(b=>b.getAnimations({subtree:true}).map(a=>a.effect.target.className)),['ph-art','ph-art'])
  await leave()
  await collectionAt(5)
  assert.equal(await card(5).evaluate(b=>b.querySelector('.lift').getAnimations({subtree:true}).length),0)
  await p.waitForTimeout(200)
  assert.equal(await card(5).evaluate(b=>b.getAnimations({subtree:true}).length),0)
  await card(5).hover();await p.waitForTimeout(1300);assert.equal(await front(5),'1')
  await p.waitForTimeout(1500);assert.equal(await front(5),'0')
 }
 assert.equal(await card(4).locator('img').count(),1);await editionAt(4,0)
 if(touch){
 await card(1).tap();await p.waitForTimeout(1050);await editionAt(1,0);assert.equal(await front(1),'0');assert.equal(await card(1).getAttribute('data-opened'),'original')
 }else{
 for(let i=0;i<6;i++){await card(0).hover();await leave()}
 await p.waitForTimeout(1000);assert.equal(await front(0),'0')
 await card(0).hover();await p.waitForTimeout(1030);assert.equal(await front(0),'1');await collectionAt(0,1)
 await p.waitForTimeout(1500);assert.equal(await front(0),'2');await collectionAt(0,2)
 await card(0).click();assert.equal(await card(0).getAttribute('data-opened'),'original')
 await leave();assert.equal(await front(0),'0');await collectionAt(0)
 await editionAt(12,0)
 await card(12).hover();await moving(12);await editionAt(12,0)
 await p.waitForTimeout(500);await editionAt(12,1)
 await p.waitForTimeout(1500);await editionAt(12,0)
 await p.waitForTimeout(1500);await editionAt(12,1)
 await leave();await editionAt(12,0)
 await card(13).hover();await p.waitForTimeout(1100);await editionAt(13,3)
 await leave();await editionAt(13,0)
 await card(1).hover();await p.waitForTimeout(1050);assert.equal(await front(1),'1');await editionAt(1,1)
 await card(1).evaluate(b=>b.abort());assert.equal(await front(1),'0');await editionAt(1,0)
 await card(2).hover();await p.waitForTimeout(1050);assert.equal(await front(2),'0');await editionAt(2,0)
 await card(3).hover();await p.waitForTimeout(1050);assert.equal(await front(3),'3');await collectionAt(3,3)
 await card(12).hover();await p.waitForTimeout(1050);await editionAt(12,1)
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);await editionAt(12,0)
 await leave();await card(12).hover();await p.waitForTimeout(1100);await editionAt(12,0)
 for(const i of [6,7]){
  await card(i).hover();await p.waitForTimeout(1280);await stack(i)
  assert.equal(await card(i).evaluate(b=>b.getAnimations({subtree:true}).length),0)
 }
 await card(0).hover();await p.waitForTimeout(1050);assert.equal(await front(0),'0');await collectionAt(0)
 await card(15).hover();await p.waitForTimeout(330);await collectionAt(15)
 }
 assert.equal(await p.evaluate(()=>window.writes),0)
 assert(await p.evaluate(()=>[...document.querySelectorAll('button')].every(b=>b.original===JSON.stringify([b.rows,b.settings]))))
 assert.deepEqual(errors,[]);await p.close();console.log('PASS · Títulos de edições, coleções, Figures e LEGO ·',touch?'toque':'mouse, ciclo, cancelamento e acessibilidade')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


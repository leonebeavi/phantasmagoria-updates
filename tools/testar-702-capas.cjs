'use strict'
// node tools/testar-702-capas.cjs main.js (playwright + Chromium)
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
 await p.addScriptTag({content:fragment+String.raw`
 HTMLElement.prototype.addClass=function(v){this.classList.add(v)}
 HTMLElement.prototype.createEl=function(t,o={}){const x=document.createElement(t);this.append(x);if(o.cls)x.className=o.cls;if(o.text)x.textContent=o.text;return x}
 HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
 HTMLElement.prototype.empty=function(){this.replaceChildren()}
 const artShape270=()=>'',setIcon=()=>{},coverFile281=(a,x)=>x.hidden?null:{path:x.path}
 const cover=(a,x)=>{a.dataset.id=x.path;const i=a.createEl('img');i.src=x.broken?'data:image/png;base64,abc':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a3sAAAAASUVORK5CYII='}
 const product570=f=>f==='LEGO'||f==='Figures'
 function load(n,edition,settings={},skip=false,format='Livro'){
  const b=document.querySelector('main').createEl('button'),lift=b.createDiv({cls:'lift'})
  const rows=Array.from({length:n},(_,k)=>({path:String(k),m:{format},hidden:skip&&k===1,broken:skip&&k===2}))
  cover(lift.createDiv({cls:'ph-art'}),rows[0]);b.onclick=()=>b.dataset.opened='original'
  const ac=new AbortController();b.abort=()=>ac.abort()
  deck700({app:{},settings},b,lift,rows[0],rows,edition,cover,ac.signal)
 }
 load(100,false);load(3,true);load(2,true,{motion700:false});load(5,false,{},true);load(1,true);load(2,false);load(33,false,{},false,'Figures');load(62,false,{},false,'LEGO')
 `})
 const card=i=>p.locator('button').nth(i),front=i=>card(i).evaluate(b=>[...b.querySelectorAll('.ph-art')].sort((a,b)=>+b.style.zIndex-+a.style.zIndex)[0].dataset.id)
 assert.equal(await card(0).locator('img').count(),3)
 assert.equal(await p.locator('.lift span').count(),0)
 if(!touch){
  for(const i of [6,7]){
   const visible=()=>card(i).evaluate(b=>[...b.querySelectorAll('.ph-art')].filter(n=>Number(getComputedStyle(n).opacity)>0).map(n=>n.dataset.id))
   assert.deepEqual(await visible(),['0'])
   await card(i).hover();await p.waitForTimeout(1250);assert.deepEqual(await visible(),['1'])
   await p.waitForTimeout(1500);assert.deepEqual(await visible(),['2'])
   await p.mouse.move(800,700);assert.deepEqual(await visible(),['0'])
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
 await p.emulateMedia({reducedMotion:'reduce'});await card(0).hover();await p.waitForTimeout(1050);assert.equal(await front(0),'0')
 }
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',touch?'toque':'mouse, ciclo, cancelamento e acessibilidade')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


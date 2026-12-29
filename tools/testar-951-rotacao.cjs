'use strict'
// Prévia e exportação de imagens sintéticas no editor real, sem rede ou vault.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
function extract(name){const start=source.indexOf('function '+name+'(');assert.notEqual(start,-1);const end=source.indexOf('\n}',start);return source.slice(start,end+2)}
const program=[
 'const artShapes270=new WeakMap(),selectedArt261=new WeakMap()',
 ...source.split('\n').filter(l=>/^const (artShape270|unitArt270|artRadius270|artOptions270)=/.test(l)),
 extract('alpha573'),extract('jpeg261'),extract('button'),
 'async '+extract('crop'),
].join('\n')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({...devices['iPad Mini']})
  await page.evaluate(program=>{
   Object.assign(HTMLElement.prototype,{
    createEl(t,o={}){const el=document.createElement(t);if(o.text)el.textContent=o.text;if(o.cls)el.className=o.cls;this.append(el);return el},
    createDiv(o){return this.createEl('div',o)},addClass(...c){this.classList.add(...c)},setText(t){this.textContent=t}
   })
   const setup=`
   function master(el){el.classList.add('pd-control')}
   class Notice{constructor(message){throw Error(message)}}
   class Modal{constructor(){this.contentEl=document.createElement('div');this.titleEl=this.contentEl.createEl('h2')}
   open(){document.body.append(this.contentEl)}close(){this.contentEl.remove();this.onClose?.()}}
   `
   new Function(setup+'\n'+program+`
   window.openCrop=async (transparent=false,rect=false)=>{
    window.saved=null
    const sample=document.createElement('canvas');sample.width=rect?160:80;sample.height=80
    const c=sample.getContext('2d'),w=sample.width/2
    for(const [color,x,y] of [['red',0,0],['lime',1,0],['blue',0,1],['yellow',1,1]]){
     if(transparent&&x===0&&y===0)continue
     c.fillStyle=color;c.fillRect(x*w,y*40,w,40)
    }
    const blob=await new Promise(resolve=>sample.toBlob(resolve,'image/png'))
    await crop({},blob,{shape267:'square',preview150:true},out=>{window.saved=out})
   }
   window.pixels=async (file=false)=>{
    let canvas=document.querySelector('canvas')
    if(file){const img=await createImageBitmap(window.saved);canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0)}
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
    return [[.3,.3],[.7,.3],[.3,.7],[.7,.7]].map(([x,y])=>Array.from(c.getImageData(Math.floor(w*x),Math.floor(h*y),1,1).data))
   }
   `)()
  },program)
  const rotation=page.getByLabel('Rotação')
  const rotate=async degrees=>rotation.evaluate((el,val)=>{el.value=String(val);el.dispatchEvent(new Event('input',{bubbles:true}))},degrees)
  const sample=async(x,y)=>page.evaluate(([x,y])=>{const c=document.querySelector('canvas');return Array.from(c.getContext('2d').getImageData(Math.floor(c.width*x),Math.floor(c.height*y),1,1).data)},[x,y])
  const opaqueCorners=async()=>{for(const [x,y] of [[.001,.001],[.999,.001],[.001,.999],[.999,.999]])assert.equal((await sample(x,y))[3],255)}
  const colors={r:[255,0,0,255],g:[0,255,0,255],b:[0,0,255,255],y:[255,255,0,255],t:[0,0,0,0]}
  const verify=async(expected,file=false)=>{
   const values=await page.evaluate(file=>pixels(file),file)
   expected.forEach((k,i)=>values[i].forEach((v,j)=>assert.ok(Math.abs(v-colors[k][j])<9,`${k}: ${values[i]}`)))
  }
  await page.evaluate(()=>openCrop())
  await verify(['r','g','b','y'])
  assert.equal(await rotation.getAttribute('min'),'-180')
  assert.equal(await rotation.getAttribute('max'),'180')
  assert.equal(await rotation.getAttribute('step'),'1')
  assert.deepEqual(await sample(.55,.2),colors.g)
  await rotate(30);assert.deepEqual(await sample(.55,.2),colors.r);await opaqueCorners()
  for(const axis of ['Horizontal','Vertical'])await page.getByLabel(axis).evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}))})
  await opaqueCorners()
  for(const axis of ['Horizontal','Vertical'])await page.getByLabel(axis).evaluate(el=>{el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}))})
  await rotate(90);await verify(['b','r','y','g'])
  await rotate(-90);await verify(['g','y','r','b'])
  await rotate(180);await verify(['y','b','g','r'])
  await rotate(0);await verify(['r','g','b','y'])
  await page.getByRole('button',{name:'Cancelar'}).tap()
  assert.equal(await page.evaluate(()=>window.saved),null)
  await page.evaluate(()=>openCrop(true))
  await rotate(-90);await verify(['g','y','t','b'])
  await page.getByRole('button',{name:'Usar Capa'}).tap()
  await page.waitForFunction(()=>!!window.saved)
  await verify(['g','y','t','b'],true)
  assert.equal(await page.evaluate(()=>saved.type),'image/png')
  await page.evaluate(()=>openCrop(false,true))
  await rotate(90);await verify(['b','r','y','g'])
  await page.getByRole('button',{name:'Fundo Desfocado'}).tap()
  await verify(['b','r','y','g'])
  await rotate(0);await verify(['r','g','b','y'])
  await page.getByRole('button',{name:'Usar Capa'}).tap()
  await page.waitForFunction(()=>!!window.saved)
  await verify(['r','g','b','y'],true)
  console.log('Rotação livre · ângulos intermediários, preenchimento, dois sentidos, proporções, transparência, fundo desfocado, cancelamento e exportação OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

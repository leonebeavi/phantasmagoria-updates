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
  const left=page.getByRole('button',{name:'Girar 90° à esquerda'}),right=page.getByRole('button',{name:'Girar 90° à direita'})
  const colors={r:[255,0,0,255],g:[0,255,0,255],b:[0,0,255,255],y:[255,255,0,255],t:[0,0,0,0]}
  const verify=async(expected,file=false)=>{
   const values=await page.evaluate(file=>pixels(file),file)
   expected.forEach((k,i)=>values[i].forEach((v,j)=>assert.ok(Math.abs(v-colors[k][j])<9,`${k}: ${values[i]}`)))
  }
  await page.evaluate(()=>openCrop())
  await verify(['r','g','b','y'])
  await right.tap();await verify(['b','r','y','g'])
  await left.tap();await verify(['r','g','b','y'])
  for(let n=0;n<4;n++)await right.tap()
  await verify(['r','g','b','y'])
  await page.getByRole('button',{name:'Cancelar'}).tap()
  assert.equal(await page.evaluate(()=>window.saved),null)
  await page.evaluate(()=>openCrop(true))
  await left.tap();await verify(['g','y','t','b'])
  await page.getByRole('button',{name:'Usar Capa'}).tap()
  await page.waitForFunction(()=>!!window.saved)
  await verify(['g','y','t','b'],true)
  assert.equal(await page.evaluate(()=>saved.type),'image/png')
  await page.evaluate(()=>openCrop(false,true))
  await right.tap();await verify(['b','r','y','g'])
  await page.getByRole('button',{name:'Fundo Desfocado'}).tap()
  await verify(['b','r','y','g'])
  await left.tap();await verify(['r','g','b','y'])
  await page.getByRole('button',{name:'Usar Capa'}).tap()
  await page.waitForFunction(()=>!!window.saved)
  await verify(['r','g','b','y'],true)
  console.log('Rotação · dois sentidos, 360°, proporções, transparência, fundo desfocado, cancelamento e exportação OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

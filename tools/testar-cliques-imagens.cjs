'use strict'
// CHROME=/caminho/do/chromium node tools/testar-cliques-imagens.cjs main.js [phantasmagoria.css]
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style,icons}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style,icons}')(source,require)
function part(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+start.length)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const cover=part('const cover=(host,x,shape)=>','const stack164=')
const face=part('function face160(host,a){','const editAuthor160=')
const go=part("const go=row.createEl('button',{cls:'open650'})\n go.onclick=()=>open(x)"," art.style.setProperty(")
const setup=`
 const canvas=document.createElement('canvas')
 canvas.width=80;canvas.height=110
 const file={path:'teste.png',extension:'png'},vault160={getResourcePath:()=>canvas.toDataURL(),getAbstractFileByPath:()=>file}
 this.app={vault:vault160,metadataCache:{getFirstLinkpathDest:()=>file}}
 const x={m:{title:'Teste',cover:file.path,portrait:file.path},name:'Teste',f:{path:'teste.md'}}
 const root=document.body.createDiv({cls:'ph-home'}),row=root.createDiv()
 const hoverThemes30=()=>{},title=x=>x.m.title,mediaIcons=media620,logo202=()=>false
 const counts=window.counts={opened:0,links:0,choices:0,images:0}
 const open=()=>counts.opened++
 // Simula o observador de imagens do aplicativo, mesmo durante a captura.
 document.addEventListener('click',e=>{if(e.target instanceof HTMLImageElement)counts.images++},true)
 ${cover}
 ${face}
 ${go}
 row.id='home'
 const link=root.createEl('a',{href:'#obra'});link.id='link'
 link.addEventListener('click',()=>counts.links++)
 face160(link,x)
 const page=root.createDiv();page.id='obra';cover(page,x)
 const storage=document.body.createDiv({cls:'ph831'});storage.id='storage'
 picture831(vault160,storage,file.path)
 const choose=root.createEl('button');choose.id='pick'
 choose.onclick=()=>counts.choices++
 const result=typeof panelImage==='function'?panelImage():new Image()
 result.src=canvas.toDataURL();choose.append(result)
 const other=document.body.createEl('img');other.src=canvas.toDataURL();other.id='other'
`
const program=`${harness}
;(()=>{
 ${source}
 ;(()=>{
  ${style}
  document.head.appendChild(sheet)
 })()
 ;(function(){${setup}}).call({})
})()`
async function run(browser,touch){
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width:touch?820:1200,height:980}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1">')
 if(process.argv[3])await page.addStyleTag({path:process.argv[3]})
 await page.addStyleTag({content:'body img{display:block;width:64px;height:80px} #home button,#link{display:block;width:100px;height:auto}'})
 await page.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
 await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
 for(const selector of ['#home img','#link img','#obra img','#storage img','#pick img']){
  const box=await page.locator(selector).boundingBox()
  assert(box&&box.width&&box.height,selector)
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
  assert.equal(await page.evaluate(()=>counts.images),0,selector)
 }
 assert.deepEqual(await page.evaluate(()=>[counts,location.hash,document.querySelectorAll('.modal').length]),[{opened:1,links:1,choices:1,images:0},'#obra',0])
 await page.locator('#home button').press('Enter')
 assert.equal(await page.evaluate(()=>counts.opened),2)
 await page.locator('#other').click({timeout:2000})
 assert.equal(await page.evaluate(()=>counts.images),1)
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const touch of [false,true])await run(browser,touch)
  console.log('Cliques em imagens, toque, teclado e isolamento do painel OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

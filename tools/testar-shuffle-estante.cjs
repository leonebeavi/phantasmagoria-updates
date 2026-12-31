const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const source=fs.readFileSync(require.resolve('../core/main.js'),'utf8')
const fragment=source.slice(source.indexOf('function deck700('),source.indexOf('const style700='))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>button{position:relative;width:180px;height:240px}.ph-art{position:absolute;top:0;left:0}</style>')
  await page.addScriptTag({content:fragment+String.raw`
   HTMLElement.prototype.addClass=function(c){this.classList.add(c)}
   HTMLElement.prototype.empty=function(){this.replaceChildren()}
   HTMLElement.prototype.createDiv=function({cls}){const d=document.createElement('div');d.className=cls;this.append(d);return d}
   const product570=()=>false,artShape270=()=>'',coverFile281=(_,x)=>x.m.cover?{path:x.m.cover}:null
   const group={f:{path:'g'},m:{type:'collection',title:'Exemplo',format:'Mangá'}}
   const title=x=>x.m.title
   function render(host,x){
    const img=document.createElement('img')
    img.src=x.m.cover||'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="160"></svg>')
    img.alt=title(x);host.append(img)
   }
   function make(missing){
    const c=document.createElement('button')
    document.body.append(c)
    c.innerHTML='<div class="pile"></div><div class="copy158"><strong>Exemplo</strong></div>'
    const pile=c.firstChild
    const png=document.createElement('canvas').toDataURL()
    const rows=[1,2,3,4].map(n=>({f:{path:'v'+n},m:{type:'work',format:'Mangá',title:'Exemplo Vol. '+n,cover:missing||n%2?'':png}}))
    const front=missing?{...group,noAutoArt1026:true}:rows[1]
    render(pile.createDiv({cls:'ph-art'}),front)
    deck700({app:{},settings:{}},c,pile,front,rows,false,render,null,null,collectionTitle707(c,group,rows,title))
   }
   make(false);make(true)
  `})
  for(const index of [0,1]){
   const card=page.locator('button').nth(index)
   await card.hover()
   for(const n of index?[1,2,3,4]:[2,3,4,1]){
    await page.waitForFunction(([i,n])=>{
     const card=document.querySelectorAll('button')[i]
     const front=[...card.querySelectorAll('.ph-art')].find(x=>x.style.zIndex==='4')?.querySelector('img')
     return front?.alt==='Exemplo Vol. '+n&&front.alt===card.querySelector('strong').textContent&&front.naturalWidth&&front.src.startsWith('data:image/svg')===!!(i||n%2)
    },[index,n],{timeout:4500})
   }
   await page.mouse.move(900,500)
   await page.waitForTimeout(350)
   assert.equal(await card.locator('strong').textContent(),'Exemplo')
   assert.equal(await card.evaluate(c=>[...c.querySelectorAll('.ph-art')].find(x=>x.style.zIndex==='4').firstChild.alt),'Exemplo Vol. '+(index?1:2))
  }
  assert.deepEqual(errors,[])
  console.log('Shuffle da Estante OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

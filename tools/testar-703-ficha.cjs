const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2],'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 const p=await browser.newPage()
 await p.setContent('<style>body{background:#101010;color:#ddd;font:12px system-ui;--text-normal:#ddd;--text-muted:#aaa;--background-modifier-border:#303030}button{height:26px!important;max-height:26px!important;overflow:hidden}.ph-section{text-align:center}</style><main></main>')
 await p.addScriptTag({content:src.slice(src.indexOf("const design702="),src.indexOf("function candidates700("))+String.raw`
 HTMLElement.prototype.addClass=function(c){this.classList.add(c)}
 const action=(el,s,t,fn)=>{const b=el.createEl('button');b.onclick=fn;return b}
 HTMLElement.prototype.createEl=function(t,o={}){const n=document.createElement(t);this.append(n);n.className=o.cls||'';n.textContent=o.text||'';return n}
 HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
 const norm30=x=>String(x).toLowerCase(),setIcon=(el,s)=>el.textContent=s==='check'?'✓':'◇',section3=(el,text)=>el.createDiv({cls:'ph-section',text}),go700=fn=>fn,wish25=()=>false,thumb700=(c,el,y)=>el.style.background=y.m.color
 const list=['First Edition','Deluxe Edition'].map((s,i)=>({f:{path:s},m:{title:'Exemplo - '+s,publisher:'Editora Aurora',total:400,release:'2018',language:'pt',owned:true,edition700:s,color:i?'#883549':'#ad8529'}}))
 const holder=document.querySelector('main'),state={}
 function render(){holder.replaceChildren();strip700({},holder,list.find(x=>x.f.path===state.editionPath700)||list[0],{list,root:list[0]},state,render,action)}
 render()`})
 for(const width of [640,460,320,280]){
 await p.locator('main').evaluate((e,w)=>e.style.width=w+'px',width)
 assert.equal(await p.locator('.ph-section button[title="Gerenciar edições"]').count(),1)
 assert.equal(await p.locator('.compact703 button').count(),2)
 assert.equal(await p.locator('.compact703 small').count(),0)
 const cards=p.locator('.tile702')
 assert.equal(await cards.count(),2)
 assert.equal(await cards.first().locator('strong').innerText(),'First Edition')
 const [a,b]=await Promise.all([cards.first().boundingBox(),cards.last().boundingBox()])
 assert.equal(a.y===b.y,width>=460)
 assert(a.height>=56&&a.height<=60)
 assert(await p.locator('main').evaluate(n=>n.scrollWidth<=n.clientWidth&&[...n.querySelectorAll('button')].every(b=>b.scrollHeight<=b.clientHeight+1)))
 await cards.last().click();assert.equal(await cards.last().getAttribute('aria-pressed'),'true')
 await cards.first().click()
 console.log('PASS',width)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

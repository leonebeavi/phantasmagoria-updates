'use strict'
// CHROME=... PH_SHOTS=... node tools/testar-814-barra.cjs main.js [phantasmagoria.css]
// Renderiza a ficha real. O destino do atalho é registrado sem abrir o editor.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
const tools=['home','star','heart','tags','layers','feather','sticky-note','list-plus']
try{
 const lib=require('lucide')
 for(const key of [...tools,'book-open','sliders-horizontal'])icons[key]=lib[key.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
}catch{}
const fixture=String.raw`
const work=(title,format,meta={})=>({f:{path:'Obras/'+title+'.md',basename:title,extension:'md'},m:{type:'work',title,format,status:states[2],date:date(),...meta}})
const rows=[
 work('Livro avulso','Livro',{total:144}),
 work('Filme avulso','Filme'),
 work('Modelo','LEGO'),
 work('Livro principal','Livro',{work700:'obra',edition700:'A',hub700:['A','B']}),
 work('Outra edição','Livro',{work700:'obra',edition700:'B'}),
 work('Miniatura','Figures')
]
d.rows=()=>rows
fixtureVault.cachedRead=async f=>'---\n'+JSON.stringify(rows.find(x=>x.f===f).m)+'\n---\n'
fixtureVault.getAbstractFileByPath=path=>rows.find(x=>x.f.path===path)?.f
openTags814=(core,file,origin)=>calls.push([core===d,file.path,origin?.querySelector('[data-icon]')?.dataset.icon])
window.fixture.render=(i,docked)=>{
 fixturePanel.native=true
 fixturePanel.path=rows[i].f.path
 fixturePanel.view=docked?{containerEl:document.querySelector('section')}:null
 window.fixture.redraw()
}
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
const layout=`<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{--text-muted:#928f8b;--text-normal:#cecdc3;--background-primary:#100f0f;--background-modifier-border:#292828;--font-interface:system-ui;--text-accent:#b58af9;background:#100f0f;color:#cecdc3;font:14px system-ui;margin:0;padding:12px}
*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #292828;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}
main,.view-header{margin:auto;max-width:640px}main{container-type:inline-size}.view-header{display:flex;align-items:center}
</style><section><div class="view-header"><div class="view-header-title-container"></div></div><main class="ph-home p140"></main></section>`
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 if(process.env.PH_SHOTS)fs.mkdirSync(process.env.PH_SHOTS,{recursive:true})
 for(const [width,barWidth,touch,docked] of [
  [1210,640,true,true],[1024,640,false,true],[664,300,true,true],[499,475,true,false],
  [390,366,true,false],[320,296,true,false],[568,260,true,true]
 ]){
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1})
  p.setDefaultTimeout(3000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent(layout)
  if(css)await p.addStyleTag({content:css})
  await p.addStyleTag({content:'main,.view-header{width:'+barWidth+'px!important}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  const bar=p.locator('.workBar520')
  const shot=async name=>{
   if(!process.env.PH_SHOTS)return
   await p.waitForTimeout(200)
   await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png'),clip:{x:0,y:0,width,height:62}})
  }
  for(const i of [0,1,2,3,4,5]){
   await p.evaluate(([i,docked])=>fixture.render(i,docked),[i,docked])
   const product=i===2||i===5
   const expected=tools.filter(k=>k==='layers'?i===0:!product||!['tags','list-plus'].includes(k))
   assert.deepEqual(await bar.locator('button [data-icon]').evaluateAll(els=>els.map(el=>el.dataset.icon)),expected)
   if(i===0)await shot('barra')
   const size=await bar.evaluate(el=>[el.clientWidth,el.scrollWidth,el.classList.contains('p7-docked'),...Array.from(el.querySelectorAll('button'),b=>[b.offsetWidth,b.offsetHeight,b.offsetTop])])
   assert.equal(size[2],docked)
   assert(Math.abs(size[0]-barWidth)<=2&&size[1]<=size[0],'Barra '+width+' px · '+JSON.stringify(size))
   assert.equal(new Set(size.slice(3).map(x=>x[2])).size,1)
   assert(await bar.evaluate(el=>{
    const bounds=el.getBoundingClientRect()
    return Array.from(el.querySelectorAll('button')).every(b=>{
     const box=b.getBoundingClientRect()
     return box.left>=bounds.left-.1&&box.right<=bounds.right+.1&&box.height>=24
    })
   }),'Botão cortado na barra de '+barWidth+' px')
   if(!product){
    const tags=bar.getByRole('button',{name:'Tags',exact:true})
    assert.deepEqual(size[6].slice(0,2),size[5].slice(0,2))
    if(!touch&&i===0){await tags.hover();await shot('hover')}
    assert.equal(await tags.getAttribute('aria-haspopup'),'dialog')
    if(touch)await tags.tap()
    else if(i===1)await tags.press('Enter')
    else await tags.click()
    const title=['Livro avulso','Filme avulso',null,'Livro principal','Livro principal'][i]
    assert.deepEqual(await p.evaluate(()=>fixture.calls.pop()),[true,'Obras/'+title+'.md','tags'])
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS · Barra '+barWidth+' px · '+(touch?'toque':'mouse')+' · '+(docked?'cabeçalho':'ficha')+' · ordem, tamanho, acesso, edições e colecionáveis')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-820-diagnostico.cjs main.js [phantasmagoria.css]
// Somente dados sintéticos. Sem rede, token ou área de transferência do computador.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
try{
 const lucide=require('lucide')
 for(const name of ['image-plus','chevron-left','chevron-right','list-checks','file-output','refresh-cw','arrow-up-right'])icons[name]=lucide[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())]
}catch{}
const fixture=String.raw`
const docs=new Map()
const picture={path:'Anexos/Capas/privado.jpg',extension:'jpg'}
const add=(id,type,title,other={})=>{
 const m={type,title,summary:'texto privado',...other}
 const dir=type==='ph-author'?'Autores':type==='work'?'Obras':'Coleções'
 const f={path:dir+'/'+id+'.md',basename:title,extension:'md',stat:{size:100,ctime:1,mtime:1}}
 docs.set(f.path,{f,m})
 ;(d.settings.syncIds800??={})[f.path]=id
}
const defaults={creator:'Autora',format:'Livro',total:150,language:'Português',publisher:'Editora',release:'2000',isbnUnavailable:true,tags:['tema/drama']}
for(let i=0;i<22;i++)add('book'+i,'work','Caderno '+(i+1),{...defaults,partner240:i===0})
add('saved','work','Com Capa',{...defaults,cover:'[['+picture.path+']]'})
add('later','work','Adiado',defaults)
d.settings.snoozed661=[{path:'Obras/later.md',reason:'Falta preencher · capa',until:Date.now()+300000}]
add('auto','collection','Automática',{...defaults})
add('a','ph-author','Autora',{birthUnknown:true,country:'Brasil'})
add('b','ph-author','Companhia',{birthUnknown:true,organization:true,country:'Brasil'})
add('none','ph-author','Sem Foto',{portraitUnknown200:true})
add('missing','work','Edição Especial',{...defaults,cover:'[[Anexos/Capas/faltante.jpg]]',isbnUnavailable:false,isbn:'9788535909555',edition:'Outra',rating:4})
const read=async f=>'---\n'+JSON.stringify(docs.get(f.path).m)+'\n---\n\nNota privada\n'
Object.assign(fixtureVault,{getMarkdownFiles:()=>[...docs.values()].map(o=>o.f),getFiles:()=>[...fixtureVault.getMarkdownFiles(),picture],getAbstractFileByPath:p=>p===picture.path?picture:docs.get(p)?.f,read,cachedRead:read})
Object.assign(fixtureApp.metadataCache,{getFileCache:f=>({frontmatter:docs.get(f.path)?.m}),getFirstLinkpathDest:p=>fixtureVault.getAbstractFileByPath(p)})
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async raw=>calls.push(raw)}})
Object.assign(window.fixture,{inspect:()=>inspectVault(d,null,null,{mode:'Imagens'}),docs,change(){docs.get('Obras/missing.md').f.stat.mtime++}})
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,1024,390,320]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;width:min(560px,95vw);height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:var(--background-primary);box-shadow:0 6px 26px #000b,0 0 0 100vmax #0008;border:1px solid var(--background-modifier-border);border-radius:24px}.modal-title{font-size:14px;font-weight:550;margin-bottom:12px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  await p.evaluate(()=>fixture.inspect())
  const diag=p.locator('.diag230'),action=diag.locator('.imagesAction820'),child=p.locator('.imageRequest820')
  const click=x=>touch?x.tap():x.click()
  const btn=(el,name)=>el.getByRole('button',{name,exact:true})
  const copy=btn(child,'Copiar Pedido')
  const shot=async name=>{if(process.env.PH_SHOTS)await p.screenshot({path:path.join(process.env.PH_SHOTS,width+'-'+name+'.png')})}
  const fits=async el=>assert(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'layout '+width+' '+el)
  assert(await action.isVisible())
  await fits(diag.locator('.diag-batch230'))
  await shot('diag')
  const firstJob=diag.locator('.diag-alert:visible input[type=checkbox]').first()
  await click(firstJob)
  await fits(diag.locator('.diag-batch230'))
  await shot('selected')
  await click(action)
  await child.locator('.assetList820 label').first().waitFor()
  assert.equal(await child.locator('.assetList820 label').count(),1)
  await click(btn(child,'Voltar'))
  await click(firstJob)
  await click(action)
  const items=child.locator('.assetList820 label')
  await items.first().waitFor()
  const read=async()=>{
   await click(copy)
   const prompt=await p.evaluate(()=>fixture.calls.at(-1))
   assert.match(prompt,/"op":"assets"/)
   assert.doesNotMatch(prompt.split('\n').at(-1),/Obras\/|Anexos\/|Autores\/|\.md|\.jpg|partner|privad|rating|summary|partner240|["']replace["']/i)
   return JSON.parse(prompt.split('\n').at(-1))
  }
  await fits(child);await shot('request')
  assert.equal(await items.count(),20)
  const first=await read()
  assert.equal(first.length,20)
  await click(btn(child,'Próximo Lote'))
  await items.first().waitFor()
  const second=await read()
  const both=[...first,...second]
  assert.deepEqual(both.map(t=>t.id).sort(),[...Array.from({length:22},(_,i)=>'book'+i),'missing','a','b'].sort())
  assert.equal(both.find(t=>t.id==='b').organization,true)
  assert.equal(both.filter(t=>t.field==='portrait').length,2)
  const all=child.getByText('Selecionar Lote')
  await click(all);assert(await copy.isDisabled())
  await click(items.first());assert.equal((await read()).length,1)
  const q=child.locator('input[type=search]')
  await q.fill('Edição Especial')
  await items.first().waitFor()
  if(await copy.isDisabled())await click(items.first())
  const [edition]=await read()
  assert.equal(edition.id,'missing')
  await p.evaluate(()=>fixture.change())
  await click(copy);assert(await copy.isDisabled())
  await click(btn(child,'Voltar'))
  assert(await diag.isVisible())
  const filter=diag.locator('.tools200 input').first()
  await filter.fill('Automática');assert(!await action.isVisible())
  await filter.fill('Companhia');assert(await action.isVisible())
  await click(action);await items.first().waitFor()
  assert.deepEqual((await read()).map(t=>t.id),['b'])
  assert.deepEqual(errors,[])
  await p.close()
  console.log('PASS',width,'· Diagnóstico, pendências, lotes, filtro, seleção, privacidade e revisão')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

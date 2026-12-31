'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style,launch,icons}=Function('source','require',
 base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+';return {harness,style,launch,icons}')(source,require)
const setup=String.raw`
const g={f:{path:'grupo.md',basename:'Trilogia'},m:{type:'collection',title:'Trilogia',format:'Livro'}}
const books=[1,2,3].map(i=>({f:{path:'v'+i+'.md',basename:'Livro '+i},m:{type:'work',title:'Livro '+i,format:'Livro',volume:i,collection:g.f.path,wishlist:true}}))
d.rows=()=>[g,...books];d.settings={curation900:false};d.panels.add(fixturePanel)
const url='https://www.amazon.com.br/dp/B012345678'
const m=books[0].m
books.forEach(x=>{x.m.creator='Autoria Teste';x.m.cover=x.f.basename+'.jpg'})
fixtureVault.read=async f=>note(d.rows().find(r=>r.f.path===f.path).m,'')
const scope=()=>partnerScope240(d),taste={evaluate:x=>({score:x.m.volume+2})}
const packs=()=>priorityBoxes102(d,[g],books,scope(),taste)
const original=tasteProfile400
tasteProfile400=(...args)=>{const t=original(...args);return {...t,evaluate:x=>({...t.evaluate(x),score:4,qualifies:true})}}
fixtureApp.fileManager={processFrontMatter:async(f,apply)=>apply([g,...books].find(x=>x.f===f).m)}
d.refresh=()=>{}
obs.Menu=class{
 constructor(){this.entries=[]}
 addItem(fn){const item={setTitle(v){this.name=v;return this},setIcon(){return this},setDisabled(){return this},onClick(f){this.fn=f;return this}};fn(item);this.entries.push(item)}
 addSeparator(){}
 showAtPosition(){window.entries=this.entries}
}
const coverFile={path:'Capas/Trilogia.jpg',extension:'jpg'}
fixtureVault.getFiles=()=>[coverFile]
fixtureVault.getResourcePath=file=>{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=112;canvas.height=168
 ctx.fillStyle=file===coverFile?'#526680':'#A56842'
 ctx.fillRect(0,0,112,168)
 return canvas.toDataURL()
}
fixtureVault.getAbstractFileByPath=path=>path===coverFile.path?coverFile:books.some(x=>x.m.cover===path)?{path,extension:'jpg'}:null
window.qa={
 removeArt:()=>{delete g.m.boxCovers102;fixture.redraw()},
 collection:()=>{fixturePanel.path=g.f.path;fixture.redraw()},
 reset:()=>{fixturePanel.path=null;fixture.redraw()},
 wish:enabled=>{for(const x of books)x.m.wishlist=enabled;fixture.redraw()},
 short:()=>{
  const b=g.m.purchaseBoxes102[0],l=b.links[0],original={...l}
  l.url='https://a.co/d/test';l.title='Amazon BR'
  const menu=menuProducts102(d,books[0].f,{...m,shopLinks639:[]},[],[])
  Object.assign(l,original)
  return [menu.entries[0][0],menu.search[0][0].map(x=>x.name)]
 },

 acquire:()=>acquireBox102(d,packs().get('v1.md')),
 owned:()=>books.map(x=>[x.m.owned,x.m.wishlist]),
 curated:()=>{
  const generatedAt=new Date().toISOString(),id=assetId820(books[0].f,m,d.settings)
  const row={id,reason:'sale',offers:[{price:5000,url,store:'Amazon',checkedAt:generatedAt}]}
  d.settings.curation900=true
  d.sync800.curation900={generatedAt,profiles:{me:{rows:[row]},partner:{rows:[]}}}
  d.sync800.links917={schema:'phantasmagoria/links/1',generatedAt,profiles:{me:{[id]:[url]},partner:{}}}
  fixture.redraw()
 },
 individual:()=>{g.m.boxMode102='single';fixture.redraw();g.m.boxMode102='auto'},

 editor:()=>boxEditor102(d,g.m,books,g.m.title,()=>{}),
 full:()=>new Entry(d,'collection',g.f).open(),
 links:()=>editLinks639(d,books[0].f,m,(urls,labels)=>{m.shopLinks639=urls;m.linkLabels102=labels}),
 check:()=>{
  const box=g.m.purchaseBoxes102[0]
  pick800(g.m,meta800.collections,'Coleção');pick800(m,meta800.works,'Livro')
  const all=packs(),b=all.get('v1.md')
  const menu=menuProducts102(d,books[0].f,m,[],[{name:'Amazon BR',url}])
  const partial=()=>{books[1].m.owned=true;const n=packs().size;g.m.boxMode102='box';const forced=packs().size;delete books[1].m.owned;g.m.boxMode102='single';const off=packs().size;g.m.boxMode102='auto';return [n,forced,off]}
  const modes=partial()
  box.members=books.slice(1).map(x=>assetId820(x.f,x.m,d.settings))
  const subset=[...packs().keys()]
  box.members=[]
  const other=scope();other.full.add('v3.md')
  return [b.score,all.size,menu.entries.map(e=>e[0]),menu.search.map(([s])=>s.map(v=>v.name)),modes,subset,boxes102(d,[g],books,other).has('v3.md')]
 },
 show:tab=>{fixturePanel.tab=tab;fixturePanel.recommendMode370='Comprar';fixture.redraw()},
 state:()=>[g.m,notifications]
}
`
const program=harness+"\nobs.requestUrl=async()=>({status:200,text:'<link rel=canonical>'.replace('rel=canonical','rel=\"canonical\" href=\"https://www.amazon.com.br/dp/B001222333\"')});obs.Notice.prototype.hide=()=>{};obs.parseYaml=s=>Object.fromEntries(s.trim().split('\\n').map(l=>[l.split(': ')[0],JSON.parse(l.slice(l.indexOf(': ')+2))]));"+'\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+launch.slice(0,launch.lastIndexOf('window.fixture.redraw()'))+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch()
 try{
 for(const width of [1024,390]){
 const page=await browser.newPage({viewport:{width,height:800}})
 page.setDefaultTimeout(2000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent('<style>*{box-sizing:border-box}.modal{position:fixed;inset:10px 5px auto;max-height:94vh;width:min(560px,94vw);overflow:auto;margin:auto;z-index:99;padding:16px;background:#201f20;color:white;--background-primary:#181818;--background-secondary:#222;--text-muted:#aaa;--text-normal:#eee;--background-modifier-border:#353535}</style><main class="ph-home p140"></main>')
 await page.addStyleTag({content:css})
 await page.evaluate(({program,icons})=>Function('icons','touch',program)(icons,false),{program,icons})
 const click=text=>page.getByText(text,{exact:true}).last().click()
 await page.evaluate(()=>qa.editor())
 await click('Adicionar box')
 await click('Somente Box')
 assert.equal(await page.locator('.ph-recommend1022 [aria-pressed=true]').innerText(),'Somente Box')
 await click('Automático')
 const layout=()=>page.locator('.ph-settings1021').evaluate(e=>[e.offsetHeight,e.offsetTop])
 const before=await layout()
 await click('Capa')
 assert.equal(await page.locator('.ph-coverList1022').count(),1)
 assert.deepEqual(await layout(),before)
 await click('Capas/Trilogia.jpg')
 assert.equal(await page.locator('.ph-cover1022').getAttribute('title'),'Capas/Trilogia.jpg')
 await page.locator('.ph-link102 input').last().fill('https://www.amazon.com.br/dp/B098765432')
 await page.locator('.ph-pair102 input').last().fill('119,90')
 const asin=page.locator('.ph-pair102 input').first()
 assert.equal(await asin.inputValue(),'B098765432')
 await page.locator('.ph-link102 input').last().fill('https://a.co/d/test')

 assert.equal(await asin.inputValue(),'B001222333')
 await page.locator('.ph-link102 input').last().fill('https://www.amazon.com.br/dp/B098765432')
 await page.locator('.ph-pair102 input').nth(1).fill('9780306406157')
 assert(await page.locator('.ph-shop102').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 await click('Aplicar')
 await page.evaluate(()=>qa.links())
 await page.locator('.ph-link102 input').last().fill('https://www.amazon.com.br/dp/B012345678')
 await page.locator('.ph-link102 input').first().fill('Capa dura')
 await click('Aplicar')
 const result=await page.evaluate(()=>qa.check())
 const box=await page.evaluate(()=>qa.state()[0].purchaseBoxes102[0])
 assert.deepEqual([box.asin,box.isbn,box.owned,box.wishlist],['B098765432','9780306406157',false,true])
 assert.deepEqual(await page.evaluate(()=>qa.short()),['Box Trilogia · Amazon BR',['Mercado Livre','Shopee','Estante Virtual']])
 assert.deepEqual(result,[4,3,['Box Trilogia · Amazon BR','Capa dura'],Array(1).fill(['Mercado Livre','Shopee','Estante Virtual']),[0,2,0],['v2.md','v3.md'],false])
 const verifyCard=async()=>{
  const card=page.locator('.open650').filter({has:page.locator('.ph-package102')}).first()
  assert.equal(await card.locator('strong').innerText(),'Trilogia')
  assert.equal(await card.locator('.homeAuthor291').innerText(),'Autoria Teste')
  assert.equal(await card.locator('.deck701 .ph-art img').count(),3)
  assert.equal(await card.locator('.regularPrice957').count(),1)
  const size=await card.evaluate(el=>{
   const measure=node=>{const {width,height}=node.getBoundingClientRect();return [Math.round(width),Math.round(height)]}
   const standard=document.createElement('div')
   standard.className='artFrame270'
   const sibling=el.cloneNode(false)
   sibling.appendChild(standard);el.after(sibling)
   const reference=measure(standard)
   sibling.remove()
   const front=[...el.querySelectorAll('.ph-boxArt1023>.ph-art')].find(layer=>layer.style.zIndex==='4')
   return [measure(front.querySelector('img')),reference]
  })
  assert.deepEqual(size[1],[60,84])
  assert.deepEqual(size[0],size[1])
 }
 await page.evaluate(()=>qa.show('Recomendado'))
 await verifyCard()
 assert.equal(await page.locator('.recommend370 .ph-package102').count(),1)
 assert.equal(await page.locator('.recommend370 .ph-boxPrice102').count(),1)
 await page.evaluate(()=>qa.removeArt())
 await verifyCard()
 if(width===1024){
  const deck=page.locator('.recommend370 .deck701')
  await deck.hover()
  await page.waitForFunction(()=>document.querySelector('.recommend370 .deck701 .ph-art:nth-child(2)')?.style.zIndex==='4',null,{timeout:3500})
  await page.mouse.move(1,1)
  await verifyCard()
  await page.waitForFunction(()=>document.querySelector('.recommend370 .deck701 .ph-art')?.style.zIndex==='4')
 }
 await page.evaluate(()=>qa.wish(false))
 assert.equal(await page.locator('.recommend370 .ph-package102').count(),1)
 await page.evaluate(()=>qa.wish(true))
 await page.evaluate(()=>qa.show('Início'))
 await verifyCard()
 const home=page.locator('.buy290 .ph-package102')
 assert.equal(await home.count(),1)
 assert.match(await page.locator('.buy290 .ph-boxPrice102').innerText(),/119,90/)
 await page.evaluate(()=>qa.curated())
 assert.equal(await page.locator('.buy290 .open650').count(),0)
 await page.evaluate(()=>qa.individual())
 assert.equal(await home.count(),0)
 assert.equal(await page.locator('.buy290 .open650').count(),1)
 await page.evaluate(()=>qa.collection())
 await page.locator('.ph-boxStats1021 button').filter({hasText:'Wishlist'}).click()
 assert.deepEqual(await page.evaluate(()=>window.entries.map(x=>x.name)),['Amazon BR','Marcar como Tenho','Pesquisar nas Lojas'])
 await page.evaluate(()=>window.entries.at(-1).fn())
 assert.deepEqual(await page.evaluate(()=>window.entries.map(x=>x.name)),['Mercado Livre','Shopee','Estante Virtual'])
 await page.evaluate(()=>qa.reset())
 await page.evaluate(()=>qa.full())
 await page.locator('.ph-boxButton102').click()
 assert.equal(await page.locator('.ph-shop102 .ph-box102').count(),1)
 await click('Cancelar')
 await page.evaluate(()=>fixture.opened.at(-1).close())
 await page.evaluate(()=>qa.acquire())
 await click('Confirmar')
 assert.deepEqual(await page.evaluate(()=>qa.owned()),Array(3).fill([true,false]))
 assert.equal(await page.evaluate(()=>qa.state()[0].purchaseBoxes102[0].owned),true)
 await page.evaluate(()=>{const n=fixture.notifications.at(-1);n.querySelector('button').click()})
 assert.deepEqual(await page.evaluate(()=>qa.owned()),Array(3).fill([undefined,true]))
 assert.equal(await page.evaluate(()=>qa.state()[0].purchaseBoxes102[0].wishlist),true)
 assert.deepEqual(errors,[])
 await page.close()
 }
 console.log('10.2.4 · ASIN, boxes, perfis, links e recomendações OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

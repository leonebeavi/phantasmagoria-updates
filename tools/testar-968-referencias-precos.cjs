'use strict'
// node tools/testar-968-referencias-precos.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const api=Function('require','module',source+'\nreturn {manualPriceCache968,GitHub800,Sync800}')((n)=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}:require(n),{exports:{}})
const make=(id,price,kind='estimate')=>({id,price,kind})
const doc={schema:'phantasmagoria/manual-price-references/1',currency:'BRL',unit:'centavos',researchDate:'2026-01-15',profiles:{me:{rows:[make('w1',15000,'historical'),make('w5',15000),make('w6',16000,'reference'),make('w7',17000),make('w8',18000),make('w11',9900)]},partner:{rows:[make('w11',21000)]}}}
const payload=JSON.stringify(doc),blob=crypto.createHash('sha1').update('blob '+Buffer.byteLength(payload)+'\0'+payload).digest('hex')
const root='b'.repeat(40),child='c'.repeat(40),root2='d'.repeat(40)
const cache=api.manualPriceCache968({blob,document:doc})
assert.equal(cache.index.me.get('w11').price,9900);assert.equal(cache.index.partner.get('w11').price,21000)
assert.throws(()=>api.manualPriceCache968({blob,document:{...doc,profiles:{me:{rows:[make('w1',1),make('w1',2)]}}}}),/inválid/i)
assert.throws(()=>api.manualPriceCache968({blob,document:{...doc,profiles:{me:{rows:[make('w1',0)]}}}}),/inválid/i)
assert.throws(()=>api.manualPriceCache968({blob,document:{...doc,currency:'USD'}}),/inválid/i)
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
// Same purely synthetic commerce fixture as the work-page regression.
const work=fs.readFileSync(require.resolve('./testar-960-preco-obra.cjs'),'utf8')
const fixture=work.slice(work.indexOf('const setup=`')+'const setup=`'.length,work.indexOf('const root=document.body.createDiv'))
const setup=fixture+`
const manual=manualPriceCache968({blob:${JSON.stringify(blob)},document:${payload}})
core.sync800.manualPrices968=manual
const host=document.body.createDiv({cls:'ph-home'}),controller=new AbortController()
const get=i=>workCommerce960(core,scope,rows,rows[i-1],now)
host.style.setProperty('--text-muted','#999')
const appearance=el=>{if(!el)return null;const v=getComputedStyle(el);return [v.color,v.fontSize,v.fontWeight,v.lineHeight,v.fontFamily,v.whiteSpace,v.overflowWrap,v.fontVariantNumeric]}
const card=i=>{const r=host.createDiv({cls:'resume650'});r.style.setProperty('--ink650','#d86697');const h=r.createDiv({cls:'copy650'});regularPriceLine957(h,core,scope,rows[i-1]);const el=h.querySelector('small');return {text:el?.textContent??null,manual:!!el?.classList.contains('manualPrice968'),style:appearance(el)}}
const page=i=>{const h=host.createDiv({cls:'ph-hero workHero520'}),d=get(i);h.style.setProperty('--workTint520','#d86697');workPriceStrip960(h,core,rows[i-1],d,controller.signal);const fallback=h.querySelector('.workPriceManual968'),actual=h.querySelector('.workPriceAmount960:not(.workPriceManual968)');return {fallback:fallback?.textContent??null,actual:actual?.textContent??null,style:appearance(fallback||actual),unavailable:!!h.querySelector('.workPriceUnavailable960'),offer:!!h.querySelector('.workPriceShop960'),rare:!!h.querySelector('.workPriceRare960')}}
const initial={card1:card(1),card5:card(5),page1:page(1),page2:page(2),page5:page(5),page6:page(6),page7:page(7),page8:page(8),page11:page(11),sortFallback:regularWorkPrice9510(core,scope,rows[4])}
core.sync800.observations957.index=observations957({defaultChecks:{me:{w5:[check(5,12990)]}}},now)
const found={card:card(5),page:page(5)}
core.sync800.observations957.index=observations957({defaultChecks:{me:{w5:[check(5,null,'unavailable')]}}},now)
const lost={card:card(5),page:page(5)}
core.settings.curation900=false
const disabled=card(5)
return {initial,found,lost,disabled}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 let calls=[],corrupted=false
 const request=async p=>{
  const path=p.url.split('/git/')[1];calls.push(path)
  if(path==='trees/'+root||path==='trees/'+root2)return {status:200,json:{sha:path.slice(6),truncated:false,tree:[{path:'references',type:'tree',mode:'040000',sha:child}]}}
  if(path==='trees/'+child)return {status:200,json:{sha:child,truncated:false,tree:[{path:'manual-prices.json',type:'blob',mode:'100644',sha:blob,size:Buffer.byteLength(payload)}]}}
  if(path==='blobs/'+blob)return {status:200,text:corrupted?payload.replace('15000','15001'):payload}
  throw Error('Rota inesperada '+path)
 }
 const client=new api.GitHub800('synthetic-credential',request)
 const parsed=await client.readManualPrices968(root,null);assert.equal(parsed.index.me.get('w5').price,15000)
 assert.equal(await client.readManualPrices968(root2,parsed),parsed)
 assert.equal(calls.filter(x=>x.startsWith('blobs/')).length,1)
 assert(calls.every(x=>x.startsWith('trees/')||x.startsWith('blobs/')))
 corrupted=true;await assert.rejects(()=>client.readManualPrices968(root,null),/divergente/)
 const files=new Map(),sync={core:{panels:[]},path:k=>k,ad:{exists:async p=>files.has(p),read:async p=>files.get(p),write:async(p,v)=>files.set(p,v),remove:async p=>files.delete(p)},manualPrices968:null,curationError900:false,observations957:{original:true}}
 await api.Sync800.prototype.refreshManualPrices968.call(sync,{readManualPrices968:async()=>parsed},root)
 assert.equal(sync.manualPrices968,parsed);assert.equal(files.size,1);assert(files.has('referencias968'));assert.deepEqual(sync.observations957,{original:true})
 await api.Sync800.prototype.refreshManualPrices968.call(sync,{readManualPrices968:async()=>{throw Error('offline')}},root2)
 assert.equal(sync.manualPrices968,parsed);assert.equal(sync.curationError900,false)
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage();await page.addStyleTag({content:css});const v=await page.evaluate(p=>Function('icons','touch',p)({},false),program)
  const i=v.initial
  assert(!i.card1.manual&&i.card1.text.includes('65,90'));assert(i.card5.manual&&i.card5.text.includes('150,00'))
  assert(i.page1.actual.includes('65,90')&&!i.page1.fallback);assert(i.page2.actual.includes('27,45')&&!i.page2.fallback)
  assert(i.page5.unavailable&&i.page5.fallback.includes('150,00')&&!i.page5.offer)
  assert.deepEqual(i.card5.style,i.card1.style,'A referência deve herdar exatamente o estilo do preço regular no card')
  assert.deepEqual(i.page5.style,i.page1.style,'A referência deve usar exatamente o estilo do preço regular na ficha')
  assert.notEqual(i.card5.style[0],'rgb(153, 153, 153)','O preço deve usar a cor do card, não cinza puro')
  assert(i.page6.rare&&i.page6.fallback.includes('160,00'));assert(i.page7.fallback.includes('170,00'));assert(!i.page8.fallback)
  assert(i.page11.fallback.includes('210,00')&&!i.page11.fallback.includes('99,00'))
  assert.equal(i.sortFallback,null)
  assert(!v.found.card.manual&&v.found.card.text.includes('129,90'));assert(v.found.page.actual.includes('129,90')&&!v.found.page.fallback)
  assert(v.lost.card.manual&&v.lost.page.unavailable&&v.lost.page.fallback.includes('150,00')&&!v.lost.page.offer)
  assert.equal(v.disabled.text,null)
 }finally{await browser.close()}
 console.log('9.6.8 · referências independentes, hash/cache, perfis, API prevalece, indisponibilidade, sem oferta artificial nem ordenação OK')
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-960-preco-obra.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
assert(source.includes('workPriceStrip960(info,this,x,commerce960,filterAbort313.signal)'))
const position=source.indexOf('workPriceStrip960(info,this,x,commerce960,filterAbort313.signal)')
assert(source.indexOf('const val=field(meta,\'Acervo\',\'Wishlist\'',source.indexOf('const commerce960=workCommerce960'))<position)
assert(source.indexOf('if(m.summary){',position)>position)
assert(source.includes('menu639(e.currentTarget,this,f,m,commerce960?.flag)'))
const setup=`
const now=Date.now(),when=new Date(now).toISOString(),old=new Date(now-60*86400000).toISOString()
const rows=Array.from({length:11},(_,i)=>({f:{path:'f'+(i+1)},m:{title:'Obra '+(i+1),type:'work',format:'Livro',wishlist:true,owned:i===7}}))
const url=id=>'https://www.amazon.com.br/dp/B'+String(id).padStart(9,'0')
const check=(id,price,status='available',condition='new')=>({url:url(id),checkedAt:when,price,status,condition})
const index=observations957({defaultChecks:{me:{w1:[check(1,6590)],w2:[check(2,6590)],w3:[check(3,12990,'available','used')],w4:[check(4,8990)],w5:[check(5,null,'unavailable')],w8:[check(8,700)],w9:[check(9,4590,'available',null)],w10:[check(10,200)]},partner:{w10:[check(10,7890)],w11:[check(11,null,'unavailable')]}}},now)
const curated=(id,checkedAt=when)=>({id:'w'+id,reason:'deal',opportunity:1,exceptional:false,offers:[{url:url(id),store:'Amazon',price:2745,referencePrice:8990,condition:'new',checkedAt}]})
const rare=(id,checkedAt=when)=>({id:'w'+id,checkedAt,reason:'limitedAvailability',sources:['https://example.com']})
const core={settings:{curation900:true,syncIds800:Object.fromEntries(rows.map((x,i)=>[x.f.path,'w'+(i+1)]))},sync800:{observations957:{index},curation900:{generatedAt:when,profiles:{me:{rows:[curated(2),curated(4),curated(9,old)]},partner:{rows:[]}}},rarity904:{profiles:{me:{rows:[rare(3),rare(4),rare(6),rare(8),rare(9,old)]},partner:{rows:[rare(10),rare(11)]}}},links917:{schema:'phantasmagoria/links/1',generatedAt:when,profiles:{me:{w1:[url(1)],w2:[url(2)],w3:[url(3)],w4:[url(4)],w9:[url(9)]},partner:{w10:[url(10)]}}}}}
const scope={full:new Set(['f10','f11']),include:true,rows}
const root=document.body.createDiv({cls:'ph-home'})
root.style.setProperty('--text-normal','#ccc')
root.style.setProperty('--text-muted','#999')
root.style.setProperty('--background-modifier-border','#343037')
root.style.setProperty('--background-primary','#111')
const controller=new AbortController()
const get=i=>workCommerce960(core,scope,rows,rows[i-1],now)
const data=rows.map((x,i)=>{const d=get(i+1);return d?{price:d.offer?.price??d.observation?.price??null,flag:!!d.flag,rare:!!d.rare,available:!!d.offer||d.observation?.available===true,observed:!!d.observation,expires:!!d.expires}:null})
window.render960=(width,id)=>{
 root.empty();root.style.width=width+'px'
 const hero=root.createDiv({cls:'ph-hero workHero520'});hero.style.setProperty('--workTint520','#d86697')
 hero.createDiv({cls:'p11-jacket'}).createDiv({cls:'ph-art'})
 const info=hero.createDiv(),meta=info.createDiv({cls:'ph-stats157 p7-fields'})
 meta.setText('Indicadores')
 const strip=workPriceStrip960(info,core,rows[id-1],get(id),controller.signal)
 const summary=info.createDiv({cls:'p7-summary',text:'Sinopse da obra.'})
 if(!strip)return {strip:false,children:info.children.length}
 const line=strip.querySelector('button'),mark=strip.querySelector('.workPriceStar960'),panel=strip.querySelector('.workPriceDetails960')
 const a=line.getBoundingClientRect(),b=strip.getBoundingClientRect()
 return {strip:true,text:line.textContent,children:info.children.length,sequence:Array.from(info.children).map(x=>x.className),color:mark&&getComputedStyle(mark).color,fill:mark?.querySelector('path').getAttribute('fill'),panel:panel.textContent,hidden:panel.hidden,quiet:[line,panel].every(el=>!el.hasAttribute('aria-label')&&!el.hasAttribute('title')&&!el.hasAttribute('data-theme-tip443')&&!!el.ownerDocument.getElementById(el.getAttribute('aria-labelledby'))?.hidden),bounds:a.left>=b.left-1&&a.right<=b.right+1&&a.width>0,fit:line.scrollWidth<=line.clientWidth+1}
}
core.settings.curation900=false
const disabled=workCommerce960(core,scope,rows,rows[3],now)
core.settings.curation900=true
return {data,disabled:{rare:!!disabled?.rare,price:disabled?.offer?.price??disabled?.observation?.price??null},displayed:window.render960(640,4)}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:850}})
  await page.addStyleTag({content:css})
  const v=await page.evaluate(program=>Function('icons','touch',program)({},false),program)
  assert.deepEqual(v.data.map(x=>x&&[x.price,x.flag,x.rare,x.available,x.observed]),[
   [6590,false,false,true,true],[2745,true,false,true,false],[12990,false,true,true,true],[2745,true,true,true,false],
   [null,false,false,false,true],[null,false,true,false,false],null,null,[4590,false,false,true,true],[7890,false,true,true,true],[null,false,true,false,true]
  ])
  assert.deepEqual(v.disabled,{rare:true,price:null})
  assert(v.data[3].expires&&v.data[5].expires)
  for(const width of [640,480,390,280])for(let id=1;id<=11;id++){
   const r=await page.evaluate(([w,id])=>window.render960(w,id),[width,id])
   if([7,8].includes(id)){assert(!r.strip);assert.equal(r.children,2);continue}
   assert(r.strip&&r.bounds&&r.fit&&r.hidden&&r.quiet)
   assert.deepEqual(r.sequence,['ph-stats157 p7-fields','workPriceStrip960','p7-summary'])
   if(id===4){assert(r.fill.startsWith('url(#'));assert(r.text.includes('89,90')&&r.text.includes('27,45')&&r.text.includes('Edição Rara'))}
   if([3,6,10,11].includes(id))assert.equal(r.color,'rgb(169, 138, 224)')
   if(id===2)assert.equal(r.color,'rgb(225, 183, 103)')
   if(id===9)assert(!r.panel.includes('Novo')&&!r.panel.includes('Usado'))
   if(id===6)assert(!r.text.includes('Indisponível'))
   if([5,11].includes(id))assert(r.text.includes('Indisponível')&&r.panel.includes('loja verificada'))
  }
  await page.evaluate(()=>window.render960(640,4))
  const button=page.locator('.workPriceLine960'),details=page.locator('.workPriceDetails960')
  await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');assert(await details.isVisible())
  await page.keyboard.press('Escape');assert.equal(await button.getAttribute('aria-expanded'),'false');assert(!await details.isVisible())
  await button.click();await page.mouse.click(10,10);assert(!await details.isVisible())
  console.log('9.6.0 · faixa A, sete estados, perfis, validade, condições, 4 larguras e detalhes OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

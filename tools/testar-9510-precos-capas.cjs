'use strict'
// node tools/testar-9510-precos-capas.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
assert(source.includes("const workArt=jacket.createDiv({cls:'ph-art detailArt9510'})"))
assert(source.includes("const portrait35=info.createDiv({cls:'ph-art detailArt9510'})"))
assert(!source.includes('gray160(workArt,x)'))
assert(!source.includes("portrait35.classList.add('wish160')"))
assert(source.includes('orderRecommendations914(rows,cur900.map,p.recommendBand372,r=>regularWorkPrice9510(this,scope240,r.x))'))
const setup=`
const now=Date.UTC(2026,0,15),when=new Date(now).toISOString()
const rows=Array.from({length:7},(_,i)=>({x:{f:{path:'f'+(i+1)},m:{type:'work',format:'Livro',wishlist:true,owned:i===5}},mode:'Comprar'}))
const check=(id,price,status='available')=>({url:'https://www.amazon.com.br/dp/B00000000'+id,checkedAt:when,price,status,condition:'new'})
const index=observations957({defaultChecks:{me:{w1:[check(1,9500)],w2:[check(2,2000)],w3:[check(3,6000)],w4:[check(4,1000,'unavailable')],w6:[check(6,500)],w7:[check(7,1000)]},partner:{w7:[check(7,3000)]}}},now)
const core={settings:{curation900:true,syncIds800:Object.fromEntries(rows.map((r,i)=>[r.x.f.path,'w'+(i+1)]))},sync800:{observations957:{index},curation900:{profiles:{me:{rows:[{id:'w2'},{id:'w3'}]},partner:{rows:[]}}}}}
const scope={full:new Set(['f7']),include:true}
const offers=new Map([['f1',{offers:[{price:4200}]}]])
const run=order=>{
 const result=[...rows],seen=[]
 orderRecommendations914(result,offers,order,r=>{seen.push(r.x.f.path);return regularWorkPrice9510(core,scope,r.x)})
 return {ids:result.map(r=>r.x.f.path),seen}
}
const root=document.body.createDiv({cls:'ph-home'})
const art=(host,detail,level)=>{
 const card=host.createDiv({cls:'ph-art'+(detail?' detailArt9510':'')})
 applyShade206(card,level)
 return [card.classList.contains('wish160'),card.classList.contains('half206'),card.style.getPropertyValue('--ph-gray212')]
}
return {ascending:run('Menor Preço'),descending:run('Maior Preço'),affinities:run('Afinidades'),shade:[art(root,true,1),art(root,true,.55),art(root,false,1),art(root,false,.55)],price:regularWorkPrice9510(core,scope,rows[1].x)?.price,detail:regularWorkPrice9510(core,scope,rows[1].x,true)}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:850}})
  await page.addStyleTag({content:css})
  const v=await page.evaluate(program=>Function('icons','touch',program)({},false),program)
  assert.deepEqual(v.ascending.ids,['f2','f7','f1','f3','f4','f5','f6'])
  assert.deepEqual(v.descending.ids,['f3','f1','f7','f2','f4','f5','f6'])
  assert.equal(new Set(v.ascending.seen).size,v.ascending.seen.length)
  assert.deepEqual(v.affinities.ids,['f1','f2','f3','f4','f5','f6','f7'])
  assert.deepEqual(v.affinities.seen,[])
  assert.equal(v.price,2000);assert.equal(v.detail,null)
  assert.deepEqual(v.shade,[[false,false,''],[false,false,''],[true,false,''],[false,true,'0.55']])
  console.log('9.5.10 · ordenação com preços regulares, perfis, indisponibilidade e arte de detalhe sem acinzentamento OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

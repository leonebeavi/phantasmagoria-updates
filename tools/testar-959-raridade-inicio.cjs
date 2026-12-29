'use strict'
// node tools/testar-959-raridade-inicio.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
assert(source.includes('rare959=rarityContext904(this,scope240,editions700)'))
assert(source.includes('curationCardMark959(row,null,rare959.map.get(x.f.path))'))
assert(source.includes('...(rare959.expires?[rare959.expires]:[])'))
assert.equal((source.match(/homeRarity959\((row|r),x\)/g)||[]).length,3)
const startCSS=source.indexOf('const activityStyle252=')
const activity=source.slice(startCSS,source.indexOf('\x60})',startCSS)+3)
const setup=`
const root=document.body.createDiv({cls:'ph-home'})
root.createEl('style',{text:curationCSS900})
${activity}
activityStyle252()
const now=Date.UTC(2026,0,15),when=new Date(now).toISOString(),old=new Date(now-60*86400000).toISOString()
const rows=[1,2,3,4,5,6].map(i=>({f:{path:'f'+i},m:{type:'work',format:'Livro',wishlist:i!==5,owned:i===2}}))
const rare=(id,checkedAt=when)=>({id,checkedAt,reason:'limitedAvailability',sources:['https://example.com']})
const core={settings:{curation900:false,syncIds800:Object.fromEntries(rows.map((x,i)=>[x.f.path,'w'+(i+1)]))},sync800:{rarity904:{profiles:{me:{rows:[rare('w1'),rare('w2'),rare('w3',old),rare('w5')]},partner:{rows:[rare('w4')]}}}}}
const scope={full:new Set(['f4']),include:false}
window.paint959=(width,include)=>{
 root.style.width=width+'px'
 for(const prev of root.querySelectorAll('.resume650'))prev.remove()
 const ctx=rarityContext904(core,{...scope,include},rows,now)
 const result={}
 for(const cls of ['continue290','buy290','launches25','recommend370']){
  const host=root.createDiv({cls:'resume650 '+cls})
  const marked=[]
  for(const x of rows){
   const row=host.createDiv()
   row.createEl('button',{cls:'open650',text:x.f.path})
   const flag=cls==='recommend370'&&(x===rows[0]||x===rows[5])
   curationCardMark959(row,flag,ctx.map.get(x.f.path))
   const mark=row.querySelector('.curationShine900')
   const rect=row.getBoundingClientRect()
   if(mark){const mr=mark.getBoundingClientRect(),st=getComputedStyle(mark);marked.push({id:x.f.path,color:st.color,position:st.position,dx:Math.round(mr.left-rect.left),dy:Math.round(mr.top-rect.top),width:mr.width,fill:mark.querySelector('path').getAttribute('fill'),label:mark.getAttribute('aria-label')})}
  }
  result[cls]=marked
 }
 return result
}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:850}})
  await page.addStyleTag({content:css})
  await page.evaluate(program=>Function('icons','touch',program)({},false),program)
  for(const width of [640,390,280])for(const include of [false,true]){
   const result=await page.evaluate(([width,include])=>window.paint959(width,include),[width,include])
   for(const cls of ['continue290','buy290','launches25']){
    assert.deepEqual(result[cls].map(x=>x.id),include?['f1','f4']:['f1'])
    for(const m of result[cls]){
     assert.equal(m.color,'rgb(169, 138, 224)')
     assert.equal(m.position,'absolute')
     assert(m.dx>=-13&&m.dx<=-10&&m.dy>=-13&&m.dy<=-10&&m.width===24)
     assert.equal(m.fill,'currentColor');assert(m.label.includes('Disponibilidade Limitada'))
    }
   }
   assert(result.recommend370.find(x=>x.id==='f1').fill.startsWith('url(#'))
   assert.equal(result.recommend370.find(x=>x.id==='f6').color,'rgb(225, 183, 103)')
  }
  console.log('9.5.9 · Raridade vigente no Início, perfis, posição e regressão de Recomendado OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
const setup=`
const root=document.body.createDiv({cls:'ph-home'})
root.createEl('style',{text:affinitySealCSS963})
const work={f:{path:'test.md',basename:'Teste'},m:{title:'Teste',format:'Mangá',type:'work'}}
const core={app:{},settings:{}}
const result={score:4.6}
const hero=root.createDiv({cls:'ph-hero workHero520'}),info=hero.createDiv()
const themes=info.createDiv({cls:'themeRow30',text:'Fantasia · Grotesco · Terror'})
const meta=info.createDiv({cls:'workStats963'});meta.style.minHeight='54px'
meta.createDiv({cls:'p7-fields ph-stats157',text:'Situação     Páginas     Avaliação     Acervo'})
const detail=affinitySeal963(meta,core,work,result,'affinityDetail963')
const cards=root.createDiv({cls:'resume650 buy290'}),card=cards.createDiv();card.style.minHeight='72px'
const buy=affinitySeal963(card,core,work,result,'affinityBuy963')
const rec=root.createDiv({cls:'resume650 recommend370'}),r=rec.createDiv();r.style.cssText='position:relative;min-height:72px'
const original=affinitySeal963(r,core,work,result)
let chosen=null
const bounds=el=>{const {x,y,width,height,right,bottom}=el.getBoundingClientRect();return {x,y,width,height,right,bottom}}
window.layout=width=>{
 root.style.width=width+'px'
 return {detail:bounds(detail),meta:bounds(meta),buy:bounds(buy),card:bounds(card),original:bounds(original),r:bounds(r),
 colors:[detail,buy,original].map(el=>getComputedStyle(el).color),tips:[detail,buy,original].map(el=>el.hasAttribute('aria-label')||el.hasAttribute('title'))}
}
window.openFilters=()=>{
 oracleDialog206(core,[work],null,(media,bands,on)=>{chosen=on},null,{kind:'buy',media:[],bands:[],sequence962:false,count:(media,bands,on)=>on?1:3})
 const modal=document.querySelector('.oracleModal206'),btn=modal.querySelector('.sequenceFilter962'),row=modal.querySelector('.sequenceRow962'),foot=modal.querySelector('.oracleFoot206')
 return {button:bounds(btn),row:bounds(row),foot:bounds(foot),off:btn.getAttribute('aria-pressed')}
}
window.toggleFilters=()=>{
 const modal=document.querySelector('.oracleModal206'),btn=modal.querySelector('.sequenceFilter962')
 btn.click()
 const pressed=btn.getAttribute('aria-pressed'),count=modal.querySelector('.oracleFoot206 small').textContent
 modal.querySelector('.oracleFoot206 button').click()
 return {pressed,count,chosen}
}
return {unrated:detailAffinity963(work),rated:detailAffinity963({...work,m:{...work.m,rating:4}}),editionRated:detailAffinity963({...work,root700:{m:{...work.m,rating:4}}}),product:detailAffinity963({...work,m:{...work.m,format:'LEGO'}})}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [640,450,320,280]){
   const page=await browser.newPage({viewport:{width:width+40,height:840}})
   await page.addStyleTag({content:css})
   const eligibility=await page.evaluate(program=>Function('icons','touch',program)({},false),program)
   assert.deepEqual(eligibility,{unrated:true,rated:false,editionRated:false,product:false})
   const x=await page.evaluate(w=>window.layout(w),width)
   assert(x.detail.y<x.meta.y&&x.detail.bottom>x.meta.y&&x.detail.right>x.meta.right-8)
   assert(x.buy.x<x.card.x&&x.buy.bottom>x.card.bottom&&x.buy.y>x.card.y)
   assert(x.original.x>x.r.x&&x.original.y<x.r.y)
   assert(x.buy.width<x.original.width&&x.detail.width<x.original.width)
   assert(x.colors.every(c=>c===x.colors[0])&&x.tips.every(v=>!v))
   const f=await page.evaluate(()=>window.openFilters())
   assert(f.button.width<f.row.width*.75&&f.foot.y>=f.button.bottom+5&&f.off==='false')
   assert.deepEqual(await page.evaluate(()=>window.toggleFilters()),{pressed:'true',count:'1 recomendação',chosen:true})
   await page.close()
  }
  console.log('9.6.3 · selos, geometria, avaliação, edições, filtro compacto OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

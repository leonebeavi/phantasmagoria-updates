'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8'),css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
const setup=`
const core={app:{},settings:{semantic810:{tag1:{name:'Arte Visual'}}}},x={f:{basename:'Teste'},m:{title:'Teste'}}
window.detail968=(weight,pair=true,tags=true)=>{
 for(const modal of [...document.querySelectorAll('.affinityModal401')])modal.remove()
 const result={score:4,base:3.65,confidence:'Alta',similar:36,samples:148,engine:'manual',
 contributions:{media:.13,authors:0,favoriteAuthors:0,themes:.31,recent:-.04},
 entries:pair?[{kind:'pair',label:'Fantasia + Terror',n:12,delta:.04}]:[],
 semantic810:tags?{weight,delta:.02,parts:[{id:'tag1',n:2,delta:.02}]}:null,
 tagNote815:tags?null:'Ainda faltam amostras.'}
 affinityDetails400(core,x,result)
 const modal=document.querySelector('.affinityModal401'),blocks=[...modal.querySelectorAll('.affinityBlock401')]
 return {titles:blocks.map(b=>b.querySelector('h4').textContent),body:modal.textContent}
}
`
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+setup+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  for(const width of [900,390]){
   const page=await browser.newPage({viewport:{width,height:1000}})
   await page.addStyleTag({content:css})
   await page.evaluate(program=>Function('icons','touch',program)({},false),program)
   const result=await page.evaluate(()=>window.detail968(1))
   assert.deepEqual(result.titles,['Composição da Previsão','Combinações Temáticas','Tags e Afinidades'])
   assert(!result.body.includes('Influência aplicada à correção'));assert(result.body.includes('2 narrativas avaliadas'))
   const manual=await page.evaluate(()=>window.detail968(.7))
   assert.equal(manual.titles.at(-1),'Tags e Afinidades · 70%')
   assert.deepEqual((await page.evaluate(()=>window.detail968(1,false))).titles,['Composição da Previsão','Tags e Afinidades'])
   const empty=await page.evaluate(()=>window.detail968(1,true,false))
   assert(!empty.titles.includes('Tags e Afinidades'));assert(empty.body.includes('Ainda faltam amostras.'))
   await page.close()
  }
  console.log('9.6.9 · detalhes de afinidade, título, ordem, percentual variável e ausência de dados OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

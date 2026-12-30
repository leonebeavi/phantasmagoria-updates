'use strict'
// node tools/testar-1001-nota-interface.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const source=fs.readFileSync(process.argv[2],'utf8'),css=fs.readFileSync(process.argv[3],'utf8')
const {harness,launch,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,icons}')(source,require)
const panel=launch.indexOf('const fixturePanel=')
assert(panel>0,'Montagem do Obsidian sintético indisponível')
const fixture=String.raw`
const prediction=Object.freeze({
 score:3.74,rankScore:3.5,engine:'unified',base:3.5,confidence:'Média',samples:8,similar:2,entries:[],
 contributions:{authors:0,context600:0,favoriteAuthors:0,neighbors:.245811,themes:0}
})
for(const [title,rating] of [['Leitura Avaliada',4],['Leitura sem Nota',null]]){
 const x={f:{basename:title,path:title+'.md'},m:{title,format:'Livro',owned:false,status:'Concluído',rating}}
 const row=document.querySelector('main').createDiv({cls:'buy290'})
 affinitySeal963(row,d,x,purchaseAffinity1001(x,prediction),'affinityBuy963')
}
window.closeDetails=()=>opened.at(-1).close()
`
const program=harness+'\n;(()=>{\n'+source+'\n'+launch.slice(0,panel)+'\n'+fixture+'\n})();'

async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1280,390]){
   const touch=width<500
   const page=await browser.newPage({viewport:{width,height:900},isMobile:touch,hasTouch:touch})
   page.setDefaultTimeout(3000)
   await page.route('**/*',r=>r.abort())
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main class="ph-home"></main>')
   await page.addStyleTag({content:css})
   await page.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
   const badges=page.locator('main .affinityBuy963')
   assert.deepEqual(await badges.allInnerTexts(),['4.0','3.7'])
   for(const [title,label,kpi,score] of [
    ['Leitura Avaliada','Nota Registrada','Nota Registrada','4.0'],
    ['Leitura sem Nota','Afinidade','Nota Prevista','3.7']
   ]){
    const name=label+' '+score+' de 5 · Ver detalhes'
    const badge=page.getByRole('button',{name,exact:true})
    assert.equal(await badge.count(),1,name)
    if(touch)await badge.tap()
    else await badge.click()
    const modal=page.locator('.affinityModal401')
    assert.equal(await modal.locator('.modal-title').innerText(),label+' · '+title)
    const first=modal.locator('.affinityKpi401').first()
    assert.equal(await first.locator('small').textContent(),kpi)
    assert.equal(await first.locator('strong').textContent(),score)
    await page.evaluate(()=>window.closeDetails())
   }
   await page.close()
  }
 }finally{await browser.close()}
}
main().then(()=>console.log('OK · Compras · Nota Registrada e Nota Prevista · mouse e toque')).catch(e=>{console.error(e);process.exitCode=1})

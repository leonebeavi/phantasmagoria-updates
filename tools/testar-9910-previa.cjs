'use strict'
// node tools/testar-9910-previa.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const setup=fs.readFileSync(path.join(__dirname,'testar-989-compacto.cjs'),'utf8')
const {source,icons,host,marker,css}=Function('require','__dirname',setup.slice(0,setup.indexOf('const inspect=root=>'))+'\nreturn {source,icons,host,marker,css}')(require,__dirname)
const series9910=String.raw`
for(const [mal174,title,count,release] of [[26,'Texhnolyze',22,'2003-04-17'],[1454,'Kemonozume',13,'2006-08-05']]){
 add('anime'+mal174,'work',title,{mal174,format:'Anime',language:'ja',release,episodePublication:'ended',seasons:{1:count},knownEpisodes320:{1:count},seasonReleases320:{1:release},seasonReleaseLocks320:{1:true}})
}
`
const program=source.replace(marker,series9910+'\n'+marker)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [1280,390]){
   const touch=width<500
   const page=await browser.newPage({viewport:{width,height:900},isMobile:touch,hasTouch:touch})
   await page.route('**/*',r=>r.abort())
   await page.setContent(host)
   await page.addStyleTag({content:css+'\n.diag230{height:85vh!important;overflow:auto!important}'})
   await page.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
   await page.evaluate(()=>fixture.inspect())
   const diag=page.locator('.diag230'),line=diag.locator('.dates542').filter({hasText:'Datas de Lançamento'})
   assert.equal(await line.locator('.fail999:visible').count(),0)
   for(const [name,domain] of [['Texhnolyze','www.fujitv.co.jp'],['Kemonozume','www.allcinema.net']]){
    const row=diag.locator('.diag-alert').filter({hasText:name}).filter({has:page.locator('a[href*="'+domain+'"]')})
    assert.equal(await row.count(),1,'Uma prévia por série')
    assert.equal(await row.getByText('Resolver',{exact:true}).count(),1,'Confirmação disponível')
   }
   await page.close()
  }
  console.log('Duas prévias de episódios na abertura local do Diagnóstico em tela estreita e larga.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Acervo sintético. Verifica o trabalho realizado por tela sem depender da velocidade da máquina.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'phantasmagoria.css','utf8')
const {harness,launch,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,icons}')(source,require)
const panel=launch.indexOf('const fixturePanel=')
assert(panel>0)
const fixture=String.raw`
d.registerEvent=()=>{}
d.size=60
d.settings.filters630=settings21({})
mergeRecommendationPrefs916(d.settings)
splitMedia213(d.settings)
const files=new Map(),meta=new Map()
function add(folder,m){
 const path=folder+'/'+m.title+'.md'
 const f={path,basename:m.title,name:m.title+'.md',extension:'md',stat:{mtime:1710000000000+files.size,ctime:1700000000000,size:500}}
 files.set(path,f);meta.set(f,{frontmatter:m});return path
}
const n=432
const groups=Math.floor(n/6)
for(let i=0;i<groups;i++){
 const format=['Livro','Mangá','Quadrinho'][i%3]
 const title='Série de teste '+(100+i),creator=i===0?'Ana; Nome longo para abreviar; Outra autoria do exemplo':i===1?'Bia':'Autoria '+i+'; Créditos '+(i%18)
 const collection=add('Coleções',{type:'collection',title,creator,format,date:'2026-01-01',count:4})
 for(let j=1;j<=4;j++){
   const finished=j===1 && i%3
   add('Obras',{type:'work',title:title+' Vol. '+j,creator,format,collection,volume:j,status:finished?'Concluído':j===2&&i%4===1?'Em andamento':'Pendente',owned:!!finished,date:'2026-01-01',total:200,release:'2025-04-01',themes:['Aventura','Fantasia'],...(finished?{rating:4}:{})})
 }
}
for(let i=0;i<n-groups*4;i++)add('Obras',{type:'work',title:'Livro avulso '+(i+2000),creator:'Escritor '+i,format:'Livro',status:i%8===1?'Em andamento':'Pendente',date:'2026-01-03',release:'2025-05-01',total:200,themes:['Terror','Mistério']})
Object.assign(fixtureVault,{getMarkdownFiles:()=>[...files.values()],getFiles:()=>[...files.values()],getAbstractFileByPath:p=>files.get(p)||null,cachedRead:async()=>'',read:async()=>''})
Object.assign(fixtureApp.metadataCache,{getFileCache:f=>meta.get(f),on(){}})
delete d.rows
d.vaultIndex=new VaultIndex(d)
const fixturePanel={el:document.querySelector('main'),native:false,path:null,tab:'Início',sub:'Visão Geral',stack:[],limit:d.size}
d.panels.add(fixturePanel)
const stockTest1032=[
 {m:{type:'work',collection:'A',volume:'2',additionalCollections22:[{path:'B',volume:'3'},{path:'B',volume:'2'}]}},
 {m:{type:'work',collection:'A',volume:1}},
 {m:{type:'work',additionalCollections22:[{path:'B',volume:'Extra'}]}},
 {m:{type:'work',collection:'B',volume:'Anexo'}},
 {m:{type:'collection',collection:'A'}}
]
const byCollection=membersForPanel1032(stockTest1032)
for(const key of ['A','B','C','']){
 const list=byCollection(key)
 const canonical=JSON.stringify(members22(stockTest1032,key))
 if(JSON.stringify(list)!==canonical)throw Error('Vínculos ou ordem divergentes em '+key)
 list.pop()
 if(JSON.stringify(byCollection(key))!==canonical)throw Error('A consulta alterou o índice')
}
window.panel1032=fixturePanel
d.draw(fixturePanel)
`
const program=harness+'\n;(()=>{\n'+source+'\n'+launch.slice(0,panel)+'\n'+fixture+'\n})();'
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:1366}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.abort())
  await page.setContent('<main class="ph-home" style="max-width:640px;margin:auto"></main>')
  await page.addStyleTag({content:css})
  await page.evaluate(({program,icons})=>new Function('icons','touch',program)(icons,false),{program,icons})
  const result=await page.evaluate(async()=>{
   const nav=title=>[...document.querySelectorAll('main .ph-nav button')].find(b=>b.textContent.trim()===title).click()
   const cards=()=>[...document.querySelectorAll('main .p9-group')]
   const search=text=>{
    const q=document.querySelector('main .p9-search')
    q.value=text
    q.dispatchEvent(new Event('input',{bubbles:true}))
   }
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   nav('Estante')
   nav('Coleções')
   const first=cards().length
   search('Série de teste 171')
   await frame();await frame();await frame()
   const filtered=cards().map(c=>c.textContent)
   search('')
   const abandoned=document.querySelector('main .p9-groups')
   const before=abandoned.childElementCount
   for(const t of ['Autores','Início','Coleções','Estante','Coleções'])nav(t)
   for(let i=0;i<30&&cards().length<72;i++)await frame()
   await frame();await frame()
   return {first,filtered,before,after:abandoned.childElementCount,tab:window.panel1032.tab,
    count:cards().length,keys:new Set(cards().map(c=>c.dataset.scrollKey24)).size,
    credits:cards().every(c=>c.querySelector('.creditFit1030:not([hidden])')?.textContent)}
  })
  assert.deepEqual(errors,[])
  assert(result.first>0&&result.first<72)
  assert.equal(result.filtered.length,1)
  assert.match(result.filtered[0],/171/)
  assert.equal(result.before,result.after)
  assert.equal(result.tab,'Coleções')
  assert.equal(result.count,72)
  assert.equal(result.keys,72)
  assert(result.credits)
  const compact=page.locator('.p9-group .creditFit1030:not([hidden])').filter({hasText:/^Ana/}).first()
  const complete=page.locator('.p9-group .creditFit1030:not([hidden])').filter({hasText:/^Bia$/}).first()
  await compact.waitFor({state:'visible',timeout:3000})
  await complete.waitFor({state:'visible',timeout:3000})
  const card=compact.locator('xpath=ancestor::*[contains(@class,"p9-group")][1]')
  await card.hover({position:{x:14,y:14}})
  await page.locator('.ph-theme-tip443').waitFor({state:'visible',timeout:2500})
  await compact.hover()
  await page.waitForTimeout(500)
  assert.match(await compact.textContent(),/\+\d+$/)
  assert.equal(await compact.getAttribute('aria-label'),'Ana · Nome longo para abreviar · Outra autoria do exemplo')
  assert.equal(await compact.getAttribute('title'),null)
  assert.equal(await page.locator('.ph-theme-tip443').count(),0)
  await compact.dispatchEvent('pointerdown',{pointerType:'touch',isPrimary:true})
  await compact.dispatchEvent('click')
  assert.deepEqual(await page.locator('.ph-creditTip1030').allTextContents(),[await compact.getAttribute('aria-label')])
  await page.mouse.click(1,1)
  await complete.hover()
  assert.equal(await complete.getAttribute('aria-label'),null)
  assert.equal(await complete.getAttribute('title'),null)
  assert.equal(await page.locator('.ph-creditTip1030,.ph-theme-tip443').count(),0)
  const bars=await page.evaluate(async()=>{
   const rows={}
   for(const name of ['Estante','Autores','Coleções','Recomendado','Diário','Cronologia','Tags','Estatísticas','Sistema']){
    const nav=document.querySelector('main .ph-nav')
    ;[...nav.querySelectorAll('button')].find(b=>b.textContent.trim()===name).click()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const menu=document.querySelector('main .ph-nav').getBoundingClientRect()
    const fields=[...document.querySelectorAll('main :is(.ph-bar,.ph-settings,.tagBar811,.statControls313) :is(input,select,button)')]
    const items=fields.map(e=>({r:e.getBoundingClientRect(),icon:e.matches('.ph-action')})).filter(x=>x.r.width&&x.r.height&&x.r.top<menu.bottom+105)
    rows[name]={
     lines:[...new Set(items.map(x=>Math.round(x.r.top-menu.bottom)))].sort((a,b)=>a-b),
     sizes:[...new Set(items.flatMap(({r,icon})=>icon?[r.height,r.width]:[r.height]))]
    }
   }
   return rows
  })
  for(const [name,{lines,sizes}] of Object.entries(bars)){
   assert.deepEqual(sizes,[26],name+' · altura e ícones quadrados')
   if(name!=='Sistema')assert.equal(lines[0],12,name+' · distância da navegação')
   for(let i=1;i<lines.length;i++)assert.equal(lines[i]-lines[i-1],31,name+' · 26 px + intervalo de 5 px')
  }
  assert.deepEqual(errors,[])
  console.log('PASS navegação, vínculos, dicas, dimensões das barras e cancelamento de lotes por busca e troca de aba')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/testar-993-idiomas.cjs core/main.js core/phantasmagoria.css
// Interface, dados, cofre e transporte inteiramente simulados.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
process.argv[2] ||= path.join(__dirname,'../core/main.js')
const source=fs.readFileSync(process.argv[2],'utf8')
const css=fs.readFileSync(process.argv[3]||path.join(__dirname,'../core/phantasmagoria.css'),'utf8')
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const dom=Function(fixture.slice(fixture.indexOf('const harness=String.raw'),fixture.indexOf('const launch=String.raw'))+'\nreturn harness')()
const program=dom+'\n;(()=>{\n'+source+'\nObject.assign(window,{languageEditor222,languageDetail993,collectionLanguages10311,languageCodes993,originalCodes993,setOriginal993,language222})})()'
async function roundtrip(){
 const {token}=require('./testar-800-transporte.cjs')
 const {api,vault}=require('./testar-800-sync.cjs').harness()
 const a=vault(), b=vault(),file='Obras/Obra.md'
 a.put(file,api.writeDoc({type:'work',title:'Obra',format:'Filme',language:'sv',originalLanguage:'sv,da',editionLanguage:'pt,en,fr'},''))
 const book='Obras/Livro.md'
 a.put(book,api.writeDoc({type:'work',title:'Livro',format:'Livro',language:'pt',originalLanguage:'ja,en',editionLanguage:'pt,ja'},''))
 const x=await a.start(), y=await b.start()
 await x.setToken(token);await x.run();await y.setToken(token);await y.run()
 const local=b.read(file).m
 assert.deepEqual([local.language,local.originalLanguage,local.editionLanguage],['sv','sv,da','pt,en,fr'])
 const edition=b.read(book).m
 assert.deepEqual([edition.language,edition.originalLanguage,edition.editionLanguage],['pt','ja,en','pt,ja'])
 b.change(book,m=>{m.editionLanguage='pt,ja,en'})
 await y.run();await x.run()
 const back=a.read(book).m
 assert.deepEqual([back.language,back.originalLanguage,back.editionLanguage],['pt','ja,en','pt,ja,en'])
}
async function main(){
 await roundtrip()
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
  for(const width of [320,820]){
   const page=await browser.newPage({hasTouch:true,viewport:{width,height:780}})
   await page.route('**/*',r=>r.abort())
   await page.setContent('<main class="ph-form"><div class="ph-line ph-pair"></div><div class="detail"></div></main>')
   await page.addStyleTag({content:css})
   // Estilos estáticos montados pelo painel nas fichas de obras e coleções.
   const byStart=source.indexOf('.ph-home .p7-caption:has(+.by626)')
   const byEnd=source.indexOf('.ph-home .p7-caption+.by626.compactBy295',byStart)
   assert(byStart>=0&&byEnd>byStart)
   await page.addStyleTag({content:source.slice(byStart,byEnd)+
    '.ph-home .ph-hero.workHero520 .p7-by{line-height:1.55;overflow-wrap:anywhere}'+
    '.ph-home .shelf625 .p7-by{font-size:12px;color:var(--text-muted);margin:3px 0 9px}'})

   const results=await page.evaluate(program=>{
    new Function('icons','touch',program)({},true)
    const area=document.querySelector('.ph-line')
    const mount=m=>{
     area.replaceChildren()
     const field=languageEditor222(area,m,()=>m,()=>[])
     const select=(el,code)=>{el.value=code;el.dispatchEvent(new Event('change',{bubbles:true}))}
     const save=()=>{const doc={...m};field.save222(doc);return doc}
     return {field,save,select,other:area.querySelectorAll('select')[1],plus:area.querySelector('.languagePlus993 select'),plusEdition:area.querySelector('.languagePlus993.edition993control select')}
    }
    const base={type:'work',title:'Exemplo',format:'Mangá',language:'pt'}
    const book=mount(base),clean=book.save()
    book.select(book.other,'ja')
    const translated=book.save()
    book.select(book.plus,'en')
    book.select(book.plusEdition,'ja')
    book.select(book.plusEdition,'es')
    const bilingual=book.save()
    const bilingualRestore=mount(base)
    bilingualRestore.field.restore993(book.field.draft993())
    const paired=bilingualRestore.save()
    area.querySelector('.languageChips993.edition993control button').click()
    const removed=bilingualRestore.save()
    const audio={type:'work',title:'Exemplo',format:'Série',language:'fr'}
    const film=mount(audio)
    film.select(film.other,'pt')
    film.select(film.plus,'ja')
    film.select(film.plus,'en')
    film.select(film.plusEdition,'de')
    film.select(film.plusEdition,'fr')
    const multi=film.save(), draft=film.field.draft993()
    const restored=mount(audio)
    restored.field.restore993(draft)
    const rebuilt=restored.save()
    area.querySelector('.languageChips993 button').click()
    const short=restored.save()
    const figure=mount({...base,format:'Figures'})
    const hidden=figure.field.closest('.languages993').hidden
    const game=mount({type:'work',format:'Jogo',title:'Jogo'})
    game.select(game.field,'ja')
    game.select(game.other,'pt')
    const played=game.save()
    const remount=mount(multi),originals=window.originalCodes993(multi)
    const overwritten=remount.field.applyOriginal993(['de'])
    const present=remount.save()
    const info=document.querySelector('.detail')
    window.languageDetail993(info,multi,multi.language)
    const overflow=area.scrollWidth>area.clientWidth+1
    const widths=[...area.querySelectorAll('select')].map(el=>el.getBoundingClientRect().width)
    const codes=languageCodes993(['sv','Swedish','da','da'])
    const legacy={...base,originalLanguage:'Japonês, Ainu'}
    const legacyFields=mount(legacy)
    legacyFields.select(legacyFields.field,'en')
    const preserved=legacyFields.save()
    const avSource=mount({type:'work',title:'Teste',format:'Filme'})
    const ok=avSource.field.canApplyOriginal993(['fr','ja','en'])
    const updated=avSource.field.applyOriginal993(['fr','ja','en'])
    const again=avSource.field.applyOriginal993(['fr','ja','en'])
    const fetched=avSource.save()
    const bookFields=mount(base)
    const applied=bookFields.field.applyOriginal993(['en','da'])
    return {base,clean,translated,bilingual,paired,removed,multi,rebuilt,short,played,hidden,originals,overwritten,present,caption:info.innerText,overflow,widths,codes,applied,source:bookFields.save(),preserved,ok,updated,again,fetched}
   },program)
   assert.deepEqual(results.clean,results.base)
   assert.deepEqual(results.translated,{...results.base,originalLanguage:'ja'})
   assert.equal(results.multi.originalLanguage,'fr,ja,en')
   assert.equal(results.multi.editionLanguage,'pt,de,fr')
   assert.deepEqual(results.bilingual,{...results.base,originalLanguage:'ja,en',editionLanguage:'pt,ja,es'})
   assert.deepEqual(results.paired,results.bilingual)
   assert.deepEqual(results.removed,{...results.bilingual,editionLanguage:'pt,es'})
   assert.equal(results.short.editionLanguage,'pt,de,fr')
   assert.equal(results.multi.language,'fr')
   assert.deepEqual(results.rebuilt,results.multi)
   assert.equal(results.short.originalLanguage,'fr,en')
   assert.deepEqual(results.originals,['fr','ja','en'])
   assert(results.hidden)
   assert.equal(results.played.editionLanguage,'pt')
   assert.equal(results.played.originalLanguage,'ja')
   assert(!results.overwritten)
   assert.deepEqual(results.present,results.multi)
   assert.match(results.caption,/Francês · Japonês · Inglês/)
   assert.match(results.caption,/Português · Alemão · Francês/)
   assert(!results.overflow)
   assert(results.widths.every(w=>w>0))
   assert.deepEqual(results.codes,['sv','da'])
   assert.equal(results.preserved.originalLanguage,'Japonês, Ainu')
   assert.equal(results.preserved.language,'en')
   assert(results.ok&&results.updated&&!results.again)
   assert.equal(results.fetched.language,'fr')
   assert.equal(results.fetched.originalLanguage,'fr,ja,en')
   assert(results.applied)
   assert.equal(results.source.originalLanguage,'en,da')
   assert.equal(results.source.language,'pt')
   // Mesmo layout das fichas, com metadados/temas reais em torno do idioma.
   const layout=await page.evaluate(()=>{
    const root=document.createElement('div')
    root.className='ph-home';root.style.setProperty('--text-muted','#aaaaaa');document.body.append(root)
    const sample=(m,code,collection=false,volumes=[])=>{
     const frame=root.createDiv({cls:collection?'shelf625':'ph-hero workHero520'})
     frame.style.display='block';frame.style.width='min(100%, 420px)'
     const host=frame.createDiv({cls:collection?'panel625':'detail-test'})
     // O botão de autoria preserva dimensões e posição; só o detalhe aproxima.
     host.createDiv({cls:'p7-caption',text:'Baby Vol. 3'})
     const by=host.createDiv({cls:'by626'})
     const author=by.createEl('button',{cls:'pd-control author626',text:'Chang Sheng'})
     const previous=host.createDiv({cls:'p7-by',text:'Mangá · Comix Zone · 21/02/2026'})
     if(collection)collectionLanguages10311(host,m,volumes,code)
     else languageDetail993(host,m,code)
     const themes=host.createDiv({cls:'themeRow30'})
     themes.style.cssText='display:flex;justify-content:center;gap:4px;margin:6px 0 4px'
     themes.createEl('button',{text:'Terror'}).style.height='20px'
     const row=host.querySelector('.languageDetail993')
     if(!row)return {empty:true}
     const r=row.getBoundingClientRect(),p=previous.getBoundingClientRect(),t=themes.getBoundingClientRect()
     const nodes=[...row.children],rects=nodes.map(el=>el.getBoundingClientRect())
     const textRect=el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect()}
     const a=textRect(author),d=textRect(previous),l=textRect(row.querySelector('.languageName10311'))
     return {names:[...row.querySelectorAll('.languageName10311')].map(n=>n.textContent),
      nameColors:[...row.querySelectorAll('.languageName10311')].map(el=>getComputedStyle(el).color),
      icons:[...row.querySelectorAll('.languageIcon10311')].map(el=>({name:el.dataset.icon,color:getComputedStyle(el).color,stroke:getComputedStyle(el.firstChild).stroke,size:[el.getBoundingClientRect().width,el.getBoundingClientRect().height],svg:[el.firstChild.getBoundingClientRect().width,el.firstChild.getBoundingClientRect().height]})),
      gaps:rects.slice(1).map((v,i)=>v.left-rects[i].right),center:Math.abs((rects[0].left+rects.at(-1).right)/2-(r.left+r.right)/2),
      before:r.top-p.bottom,after:t.top-r.bottom,overflow:row.scrollWidth>row.clientWidth+1,
      authorHeight:author.getBoundingClientRect().height,authorGap:p.top-by.getBoundingClientRect().bottom,
      creditMargin:getComputedStyle(previous).marginTop,collection,inkGaps:[d.top-a.bottom,l.top-d.bottom]}
    }
    const book={format:'Mangá',originalLanguage:'zh',language:'pt'}
    const translated=sample(book,'pt')
    const same=sample({...book,originalLanguage:'pt'},'pt')
    const only=sample({format:'Filme',originalLanguage:'ja'},'ja')
    const bilingual=sample({...book,originalLanguage:'zh,ja',editionLanguage:'pt,en'},'pt')
    const empty=sample({format:'Mangá'},'')
    const collection=sample({format:'Mangá',type:'collection'},'pt',true,[{m:book},{m:book}])
    const mixed=sample({format:'Mangá',type:'collection'},'',true,[{m:book},{m:{...book,originalLanguage:'ja',language:'en'}}])
    root.classList.add('theme-light')
    const light=sample(book,'pt')
    return {translated,same,only,bilingual,empty,collection,mixed,light}
   })
   assert.deepEqual(layout.translated.names,['Chinês','Português'])
   assert.deepEqual(layout.translated.icons.map(i=>i.name),['languages','arrow-right'])
   assert.deepEqual(layout.translated.icons.map(i=>i.color),['rgb(179, 154, 217)','rgb(131, 182, 171)'])
   assert.deepEqual(layout.translated.icons.map(i=>i.stroke),layout.translated.icons.map(i=>i.color))
   assert.deepEqual(layout.light.icons.map(i=>i.color),['rgb(118, 81, 168)','rgb(50, 121, 108)'])
   assert(layout.translated.nameColors.every(c=>c==='rgb(170, 170, 170)'))
   assert.deepEqual(layout.collection.icons.map(i=>i.color),layout.translated.icons.map(i=>i.color))
   assert.deepEqual(layout.same.names,['Português'])
   assert.deepEqual(layout.only.names,['Japonês'])
   assert.equal(layout.same.icons.length,1)
   assert.equal(layout.only.icons.length,1)
   assert.deepEqual(layout.bilingual.names,['Chinês · Japonês','Português · Inglês'])
   assert(layout.empty.empty&&layout.mixed.empty)
   assert.deepEqual(layout.collection.names,layout.translated.names)
   for(const result of [layout.translated,layout.same,layout.only,layout.bilingual,layout.collection]){
    assert(!result.overflow&&result.center<1)
    assert(result.gaps.every(v=>Math.abs(v-5)<1))
    assert(result.icons.every(i=>i.size.every(v=>v===12)&&i.svg.every(v=>v===12)))
    assert.equal(result.before,0)
    assert.equal(result.after,4)
    assert.equal(result.creditMargin,result.collection?'0px':'-3px')
    assert.equal(result.authorGap,result.collection?0:-3)
    assert.equal(result.authorHeight,22)
    if(result.names.length===2&&!result.names.some(n=>n.includes(' · '))){
     assert(result.inkGaps.every(v=>v>=0)&&Math.abs(result.inkGaps[0]-result.inkGaps[1])<=2)
    }
   }
   await page.close()
  }
 }finally{await browser.close()}
 console.log('Idiomas · originais, tradução, seleção, retomada, detalhes e Sync em dois dispositivos simulados')
}
main().catch(e=>{console.error(e);process.exitCode=1})

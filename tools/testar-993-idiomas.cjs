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
const program=dom+'\n;(()=>{\n'+source+'\nObject.assign(window,{languageEditor222,languageDetail993,languageCodes993,originalCodes993,setOriginal993,language222})})()'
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
   await page.close()
  }
 }finally{await browser.close()}
 console.log('Idiomas · originais, tradução, seleção, retomada, detalhes e Sync em dois dispositivos simulados')
}
main().catch(e=>{console.error(e);process.exitCode=1})

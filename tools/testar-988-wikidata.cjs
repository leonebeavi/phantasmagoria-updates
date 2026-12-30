'use strict'
// node tools/testar-988-wikidata.cjs core/main.js
const fs=require('node:fs'),assert=require('node:assert/strict')
const core=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../core/main.js'),'utf8')
const part=core
function extract(name,js=core){
 const start=js.search(new RegExp('^(async )?function '+name+'\\(','m'))
 const end=js.indexOf('\n}',start)
 assert.ok(start>=0&&end>start,'Falta função '+name)
 return js.slice(start,end+2)
}
const helpers=['isbnBR','pc202','steamId202','wikiLanguage222','sourceLanguage222','json552','title983'].map(n=>extract(n))
const lib=['external988','wikiFields988','eligibleDuration993','languageCodes993'].map(n=>extract(n,part))
lib.push("const languages666={pt:'Português',en:'Inglês',ja:'Japonês'}")
lib.push("const blank988=v=>v==null||v==='',date=()=> '2026-12-30',future261=()=>false")
let log=[],entities={},ids=['Q5'],err=null
const request552=async req=>{
 const url=new URL(req.url)
 assert.equal(url.origin+url.pathname,'https://query.wikidata.org/sparql')
 assert.match(req.headers['Api-User-Agent'],/Phantasmagoria/)
 const query=url.searchParams.get('query')
 assert.match(query,/VALUES .*LIMIT 2$/)
 assert.doesNotMatch(query,/Fictício|Nomes privados|Partner|senha/i)
 log.push(query)
 if(err)throw err
 return {text:JSON.stringify({results:{bindings:ids.map(id=>({item:{value:'http://www.wikidata.org/entity/'+id,type:'uri'}}))}})}
}
const items22=async(list,props)=>{
 assert.ok(list.length===1&&/^Q\d+$/.test(list[0]))
 log.push([list[0],props])
 return entities
}
const unit=f=>['Livro','Mangá','Quadrinho'].includes(f)?'Páginas':''
const langCode222=s=>['pt','en','ja'].includes(s)?s:''
const {external988,wikiFields988}=Function('request552','items22','unit','langCode222','VERSION140',helpers.concat(lib,'return {external988,wikiFields988}').join('\n'))(request552,items22,unit,langCode222,'teste')
const claim=value=>({rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}})
const item=id=>claim({id})
const entity=(id,title,claims)=>({type:'item',id,labels:{pt:{value:title}},claims})
const minutes={amount:'+104',unit:'http://www.wikidata.org/entity/Q7727'}
const film={type:'work',format:'Filme',title:'Fictício',imdb22:'tt1234567',comment:'Nomes privados',profile:'Partner'}
const book={type:'work',format:'Livro',title:'Fictício',isbn:'9788535914849'}
const game={type:'work',format:'Jogo',title:'Fictício',steamAppId:134,platform:'PC'}
const anime={type:'work',format:'Anime',title:'Fictício',mal174:137}
const movie=()=>({P31:[item('Q11424')],P345:[claim('tt1234567')],P364:[item('Q5287')],P2047:[claim(minutes)]})
const edition=()=>({P31:[item('Q3331189')],P212:[claim('978-85-359-1484-9')],P407:[item('Q5146')],P364:[item('Q1860')],P1104:[claim({unit:'1',amount:'+307'})],P123:[item('Q9')]})
const seed=(claims,title='Fictício')=>{log=[];ids=['Q5'];entities={Q5:entity('Q5',title,claims),Q9:entity('Q9','Editora',{})}}
const get=async(m,s=external988(m),active)=>wikiFields988(m,s,active)
const skip=async(m,s,a)=>assert.deepEqual(await get(m,s,a),{fields:{}})
async function test(){
 seed(movie())
 for(const m of [{...film,type:'collection'},{...film,imdb22:'tt0000001" \\ ?leak'},{...film,phExample161:true},{...book,isbn:'9788535914848'},{...game,platform:'Switch'},{...anime,mal174:-2},{...film,imdb22:'',wdId22:'Q5'}])assert.equal(external988(m),null)
 await skip(film,{property:'P345',value:'tt7654321'})
 await skip(film,external988(film),()=>false)
 assert.equal(log.length,0)
 assert.deepEqual(await get(film),{qid:'Q5',fields:{durationMinutes:104,language:'ja'}})
 assert.equal(log.length,2)
 ids=['Q5','Q6'];await skip(film)
 ids=[];await skip(film)
 seed(movie(),'Incompatível');await skip(film)
 seed(movie());await skip({...film,wdId22:'Q6'})
 // A língua manual prevalece. O conflito não deve bloquear P2047 de uma identidade segura.
 const manual={...film,language:'en'}
 assert.deepEqual(await get(manual),{qid:'Q5',fields:{durationMinutes:104}})
 assert.equal(manual.language,'en')
 seed({...movie(),P345:[claim('tt1234568')]});await skip(film)
 seed({...movie(),P31:[item('Q5398426')]});await skip(film)
 seed({...movie(),P2047:[claim(minutes),claim(minutes)]})
 assert.equal((await get(film)).fields.durationMinutes,104)
 for(const bad of [[claim({...minutes,unit:'1'})],[{...claim(minutes),qualifiers:{P1:[]}}],[claim({...minutes,lowerBound:'+100'})]]){
  seed({...movie(),P2047:bad,P364:[item('Q5287'),item('Q1860')]})
  assert.deepEqual((await get(film)).fields,{originalLanguage:'ja,en'})
 }
 seed(movie())
 assert.deepEqual((await get({...film,durationUnknown:true,languageAmbiguous222:true})).fields,{})
 seed({...movie(),P577:[claim({precision:11,time:'+2020-01-02T00:00:00Z'})]})
 const byQid={...film,imdb22:'',wdId22:'Q5',release:'2020-02-03'}
 assert.equal((await get(byQid)).fields.durationMinutes,104)
 assert.equal(log.length,1)
 await skip({...byQid,release:'2021'})
 seed(edition())
 assert.deepEqual((await get(book)).fields,{publisher:'Editora',language:'pt',total:307})
 assert.match(log[0],/"978-85-359-1484-9"/)
 await skip({...book,editionLanguage:'en'})
 await skip({...book,volume:'2'})
 seed({...edition(),P478:[claim('4')]});await skip({...book,volume:'2'})
 seed({...edition(),P212:[claim('978-85-359-1484-8')]});await skip(book)
 seed({...edition(),P123:[item('Q9'),item('Q8')]})
 assert.deepEqual((await get({...book,total:33})).fields,{language:'pt'})
 seed({P31:[item('Q7889')],P1733:[claim('134')],P123:[item('Q9')],P178:[item('Q10')]})
 assert.deepEqual((await get(game)).fields,{publisher:'Editora'})
 seed({P31:[item('Q63952888')],P4086:[claim('137')],P364:[item('Q5287')],P2047:[claim(minutes)]})
 assert.deepEqual((await get(anime)).fields,{language:'ja'})
 assert.match(log[0],/wdt:P4086/)
 err=Object.assign(Error('Limite'),{status560:429})
 await assert.rejects(()=>get(film),{status560:429})
 console.log('OK · Wikidata por identificador · sem rede')
}
test().catch(e=>{console.error(e);process.exitCode=1})

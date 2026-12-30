'use strict'
// Fichas sintéticas. Nenhum acesso externo, cofre ou gravação.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const host={exports:{}}
const fixture=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
 .replace("process.argv[2]||'main.js'","process.argv[2]||"+JSON.stringify(path.join(__dirname,'../core/main.js')))
 .replace('return {Sync800,GitHub800','return {safeProposal995,candidate988,metadataResult988,Sync800,GitHub800')
Function('require','module',fixture)(require,host)
const {api}=host.exports.harness()
const now=Date.now(),day=86400000
function check(m,job,entry,key,expected,tag){
 const before=JSON.stringify([m,job,entry]),value=entry.fields[key]
 assert.equal(api.safeProposal995(m,job,entry,key,value),expected,tag+' · '+key)
 assert.equal(JSON.stringify([m,job,entry]),before,'O critério é somente de leitura')
}
const work={type:'work',title:'Título de Teste',creator:'Autoria de Teste'}
const book={...work,isbn:'9780306406157',format:'Livro',originalLanguage:'ja'}
const google=api.candidate988(book,{books:true})
assert.equal(google.source.property,'isbn')
const values={publisher:'Edição de Teste',language:'pt',total:232}
const entry=api.metadataResult988(google,{fields:values},now)
for(const key of Object.keys(values)){
 check(book,google,entry,key,true,'ISBN exato')
 check({...book,[key]:values[key]},google,entry,key,false,'Preservar o campo')
 check(book,google,{...entry,source:'TMDB'},key,false,'Fonte diferente')
 check(book,google,{...entry,due:now-1},key,false,'Resultado vencido')
 check(book,google,{...entry,at:now+day},key,false,'Relógio incorreto')
 check(book,google,{...entry,due:now+31*day},key,false,'Prazo inválido')
 check(book,google,{...entry,source:'Q781'},key,true,'Alternativa Wikidata com o mesmo ISBN')
 check(book,{...google,identity9811:'isbn'},entry,key,false,'Identificador sugerido')
 for(const extra of [{isbn:'9781632367631'},{editionPending200:true},{releaseStatus:'announced'},{languageAmbiguous222:true},{phExample161:true}]){
  check({...book,...extra},google,entry,key,false,'Identidade ou edição a revisar')
 }
}
check({...book,position:14},google,entry,'total',false,'Progresso existente')
check({...book,editionLanguage:'es'},google,entry,'language',false,'Edição em espanhol')
check(book,google,{...entry,fields:{publisher:'Unknown'}},'publisher',false,'Editora ausente')
const local={...work,title:'Gleipnir Vol. 1',format:'Mangá',volume:1,isbn:'9781632367631',creator:'Sun Takeda',status:'Lido'}
const paper=api.candidate988(local)
const localEntry=api.metadataResult988(paper,{},now)
check(local,paper,localEntry,'total',true,'Edição local conferida')
check({...local,creator:'Outro Autor'},paper,localEntry,'total',false,'Crédito conflitante')
const game={...work,format:'Jogo',title:'Exemplo Steam',platform:'Steam',shopLinks639:['https://store.steampowered.com/app/12345/Exemplo_Steam/']}
const shop=api.candidate988(game)
const purchase=api.metadataResult988(shop,{},now)
check(game,shop,purchase,'steamAppId',true,'Link exato')
const film={...work,format:'Filme',imdb22:'tt1234567',release:'2012-05'}
const movie=api.candidate988(film)
const wikidata=api.metadataResult988(movie,{fields:{language:'fr',durationMinutes:129},qid:'Q470'},now)
for(const key of ['language','durationMinutes']){
 check(film,movie,wikidata,key,true,'IMDb validado no Wikidata')
 check({...film,imdb22:'tt1234568'},movie,wikidata,key,false,'IMDb alterado')
 check({...film,wdId22:'Q33'},movie,wikidata,key,false,'QID em conflito')
}
check(film,movie,{...wikidata,fields:{release:'2012-05-14'}},'release',false,'Lançamento parcial')
check({...film,durationEstimated:true},movie,wikidata,'durationMinutes',false,'Estimativa preservada')
check({...film,durationUnknown:true},movie,wikidata,'durationMinutes',false,'Duração desconhecida')
const show={...work,format:'Série',tv174:42}
const tv=api.candidate988(show)
const tvEntry=api.metadataResult988(tv,{fields:{language:'da'}},now)
check(show,tv,tvEntry,'language',true,'TVmaze identificado')
check({...show,tv174:43},tv,tvEntry,'language',false,'Série trocada')
for(const [format,property,source,key,value] of [
 ['Filme','tmdb994','TMDB','language','en'],
 ['Anime','ani994','AniList','mal174',91],
 ['Jogo','igdb994','IGDB','steamAppId','319'],
 ['Livro','local','local','release','2020-01-01']
]){
 const m={...work,format}
 check(m,{kind:'metadata',source:{property},m,local:{}},{...entry,source,fields:{[key]:value}},key,false,'Confirmação manual')
}
console.log('Diagnóstico · lacunas verificadas, preservação de dados, divergências, prazo e fontes conferidos.')

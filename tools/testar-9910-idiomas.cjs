'use strict'
// node tools/testar-9910-idiomas.cjs core/main.js · apenas registros sintéticos
const assert=require('node:assert/strict'),fs=require('node:fs')
const harness=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harness.replace('return {Sync800,',
 'return {set9910(send,items){request552=send;items22=items},candidate988,originalJob9910,lookup988,metadataResult988,proposals988,originalCodes993,editionCodes993,Sync800,'))(mock,require)
const {api}=mock.exports.harness()
const claim=value=>({rank:'normal',mainsnak:{snaktype:'value',datavalue:{value}}})
const ref=id=>claim({id})
const title='Edição experimental'
const manga={type:'work',format:'Mangá',title,language:'pt',creator:'Exemplo',isbn:'9788535914849',publisher:'Exemplo',total:140,release:'2021-04-08'}
const film={type:'work',format:'Filme',title,imdb22:'tt1234567'}
const edition={P31:[ref('Q3331189')],P212:[claim(manga.isbn)],P407:[ref('Q5146')],P629:[ref('Q88')]}
const parent={P407:[ref('Q5287'),ref('Q1860')]}
let data,visited=[]
const entity=(id,claims)=>({type:'item',id,labels:{pt:{value:title}},claims})
const seed=(e=edition,o=parent)=>{visited=[];data={Q55:entity('Q55',e),Q88:entity('Q88',o)}}
api.set9910(async req=>{
 assert(!decodeURIComponent(req.url).includes(title))
 return {json:{results:{bindings:[{item:{type:'uri',value:'https://www.wikidata.org/entity/Q55'}}]}}}
},async ids=>{visited.push(...ids);return data})
async function plans(m,books=false){
 const base=api.candidate988(m,{books})
 const job=api.originalJob9910(m,base)||base
 if(!job)return []
 const found=await api.lookup988(job,()=>true)
 const entry=api.metadataResult988(job,found,Date.now())
 const raw=api.writeDoc(m,'texto privado')
 const queue={jobs:{[job.id]:entry}}
 const result=api.proposals988(raw,m,queue,null,{books})
 assert(!JSON.stringify(queue).includes('texto privado'))
 for(const plan of result)assert(plan.after.includes('texto privado'))
 return result
}
async function run(){
 seed()
 const [p]=await plans(manga)
 assert.equal(p.key,'originalLanguage')
 assert.equal(p.meta988.value,'ja,en')
 assert.match(p.details[0],/Japonês, Inglês/)
 assert.deepEqual(visited,['Q55','Q88'])
 const after=api.splitDoc(p.after).m
 assert.equal(after.language,'pt')
 assert.deepEqual(api.originalCodes993(after),['ja','en'])
 assert.deepEqual(api.editionCodes993(after),['pt'])
 assert.deepEqual(await plans(after),[])
 assert.deepEqual(await plans({...manga,originalLanguage:'ko'}),[])
 assert.deepEqual(await plans({...manga,creator:'Outra',volume:5}),[])
 assert.deepEqual(await plans({...manga,isbnUnavailable:true}),[])
 seed()
 const [secondary]=await plans({...manga,total:undefined},true)
 assert.equal(secondary.key,'originalLanguage')
 assert.equal(secondary.meta988.provider,'Wikidata')
 seed({...edition,P629:[]})
 assert.deepEqual(await plans(manga),[])
 seed({...edition,P629:[ref('Q88'),ref('Q89')]})
 assert.deepEqual(await plans(manga),[])
 seed({...edition,P407:[ref('Q1860')]})
 assert.deepEqual(await plans(manga),[])
 seed(edition,{...parent,P629:[ref('Q111')]})
 assert.deepEqual(await plans(manga),[])
 seed(edition,{P407:[ref('Q5287'),ref('Q4321')]})
 assert.deepEqual(await plans(manga),[])
 seed({...edition,P407:[ref('Q5146'),ref('Q1860')]})
 const [paired]=await plans({...manga,language:undefined,originalLanguage:'ja'})
 const updated=api.splitDoc(paired.after).m
 assert.equal(updated.language,'pt')
 assert.deepEqual(api.editionCodes993(updated),['pt','en'])
 assert.deepEqual(api.originalCodes993(updated),['ja'])
 seed({P31:[ref('Q11424')],P345:[claim(film.imdb22)],P364:[ref('Q5287'),ref('Q1860')]})
 const [av]=await plans({...film,editionLanguage:'pt'})
 const movie=api.splitDoc(av.after).m
 assert.equal(movie.language,'ja')
 assert.deepEqual(api.originalCodes993(movie),['ja','en'])
 assert.deepEqual(api.editionCodes993(movie),['pt'])
 assert.deepEqual(await plans({...film,language:'pt'}),[])
 console.log('Idiomas · ISBN, obra distinta, origem e edição multilíngues, Google, prévia e conflitos')
}
run().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// node tools/medir-9811-identidade.cjs core/main.js
// Referências públicas congeladas. Sem consultas, credenciais ou dados do acervo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const sample=require('./amostra-9811-identidade.json')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const hints=new Function('require','module',source+'\nreturn hints9811')(name=>{
 if(name!=='obsidian')throw Error('Dependência inesperada')
 return obs
},{exports:{}})
function measure(rows,key,size){
 assert.equal(rows.length,size)
 assert.equal(new Set(rows.map(r=>r.expected)).size,size)
 let proposed=0,confirmed=0
 for(const {input,expected,source,reference} of rows){
  assert(!Object.hasOwn(input,key))
  assert.equal(typeof expected,'string')
  if(key==='imdb22'){
   assert(!JSON.stringify(input).includes(expected))
   assert.match(source,/^https:\/\/(www\.rottentomatoes\.com\/m|a24films\.com\/films)\//)
   assert.equal(reference.match(/^https:\/\/www\.imdb\.com\/(?:pt\/)?title\/(tt\d+)\/?$/)?.[1],expected)
  }else{
   assert.match(input.shopLinks639[0],/^https:\/\/www\.lego\.com\/en-us\/product\//)
   assert.equal(reference.match(/^https:\/\/brickset\.com\/sets\/(\d+)(?:-1(?:\/[^/]+)?)?$/)?.[1],expected)
  }
  const result=hints(Object.freeze({...input}))
  if(Object.hasOwn(result,key))proposed++
  if(result[key]===expected)confirmed++
 }
 console.log(key+' · propostas '+proposed+'/'+size+' · concordâncias '+confirmed+'/'+proposed)
 assert.equal(proposed,size)
 assert.equal(confirmed,proposed)
}
measure(sample.films,'imdb22',5)
measure(sample.lego,'productCode',4)

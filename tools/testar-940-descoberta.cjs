'use strict'
// Avaliações e fichas sintéticas. Não acessa rede nem vault.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const {tagLookup940,tagOnly940,tagAxis940,tagAxesById941,tagFacets940,tag30,
       predictionSettings400,tasteProfile400,semanticSummary815,crossvalidate400}=new Function('require','module',code+
  '\nreturn {tagLookup940,tagOnly940,tagAxis940,tagAxesById941,tagFacets940,tag30,predictionSettings400,tasteProfile400,semanticSummary815,crossvalidate400}')(n=>n==='obsidian'?obs:require(n),{exports:{}})
const reg={a:{name:'Romantasia',aliases:['Romantasy']},b:{name:'Dragões'},c:{name:'Academia Militar'},j:{name:'Jogos de Morte'},d:{name:'Desativada',mergedInto:'b'}}
const fixture=(path,fields)=>({f:{path,basename:path},m:{type:'work',format:'Livro',title:path,...fields}})
const group=fixture('arco',{type:'collection',semanticMode:'shared',semanticIds:['a','d']})
const book=fixture('vol',{collection:'arco',semanticIds:['c']})
const tv=fixture('tv',{format:'Série',semanticMode:'individual',semanticParts:{s1:['c']}})
const hub=fixture('hub',{work700:'one',hub700:['1','2'],semanticIds:['j']})
const edition=fixture('ed',{work700:'one'})
const lookup=tagLookup940([book,tv,hub,edition],[group],reg)
assert(tagOnly940('ROMANTASY + dragoes',lookup(book)))
assert(!tagOnly940('academia militar',lookup(book)))
assert(!tagOnly940('romantasia, jogos de morte',lookup(book)))
assert(tagOnly940('academia militar',lookup(tv)))
assert(tagOnly940('jogos de morte',lookup(edition)))
assert.equal(tagAxis940(reg.a),'Subgênero')
assert.equal(tagAxis940(reg.c),'Ambientação')
let field
const host={createEl(){return field={setAttribute(){},createEl(){return {}}}}}
const accepts=tagFacets940(host,Object.entries(reg),()=>{})
field.value='Subgênero'
assert(accepts('a')&&!accepts('c'))
// Cobertura das dimensões e uso com etiquetas locais, renomeadas ou importadas.
assert.equal(tagAxesById941.size,708)
assert.equal(new Set(tagAxesById941.values()).size,13)
for(const [id,axis] of tagAxesById941){
  assert.match(id,/^t[0-9a-f]{16}$/)
  assert.equal(tagAxis940({name:'Outro nome'},id),axis)
}
assert.equal(tagAxis940({name:'Desconhecida',aliases:['protagonista com deficiencia']}),'Personagens')
assert.equal(tagAxis940({name:'FANTASIA MILITAR'}),'Subgênero')
assert.equal(tagAxis940({name:'Folclore Japonês'}),'Tradições')
assert.equal(tagAxis940({name:'Etiqueta sem correspondência'}),'Elementos')
const id941=[...tagAxesById941].find(([,a])=>a==='Assuntos')[0]
const pick941=tagFacets940(host,[[id941,reg.a],['local',reg.c]],()=>{})
field.value='Assuntos'
assert(pick941(id941)&&!pick941('local'))
field.value=''
assert(pick941(id941)&&pick941('local'))
// Preferências fortes em uma tag com combinatórias muito variadas (motor unificado 9.7).
const day=n=>new Date(Date.UTC(2026,0,n)).toISOString().slice(0,10)
const registry=Object.fromEntries(Array.from({length:22},(_,i)=>['t'+i,{name:'Teste '+i,definition:'Exemplo sintético '+i}]))
let seed=313
const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const works=Array.from({length:125},(_,i)=>{
  const yes=next()<.5,ids=[yes?'t0':'t1']
  for(let j=2;j<22;j++)if(next()<.24)ids.push('t'+j)
  return fixture('w'+i,{status:'Concluído',finished:day(i+1),rating:yes?5:1,tags:[tag30('Drama')],semanticIds:ids})
})
;(async()=>{
  const opt={...predictionSettings400({semantic810:registry}),today:day(160)}
  const taste=tasteProfile400(works,[],opt),me=taste.models.me
  assert.equal(semanticSummary815(taste.models.partner,opt,'partner').weight,0)
  assert((me.coefficients.get('g|t0')||0)>0,'Tag positiva dominante deve receber peso positivo')
  assert((me.coefficients.get('g|t1')||0)<0,'Tag negativa dominante deve receber peso negativo')
  const cv=await crossvalidate400(works,[],opt)
  assert(cv.tags815&&cv.tags815.gain>0.3&&cv.tags815.aucWith>0.95,'Tags combinatórias devem reduzir o MAE e elevar a AUC significativamente')
  console.log('Descoberta 9.7, herança, filtros, perfis, validação e pesos conferidos.')
})().catch(e=>{console.error(e);process.exitCode=1})

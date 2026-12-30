'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const api=Function('require','module',source+'\nreturn {series915,unique915,samples915,allowed915,curationContext900,buySelection979}')((n)=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}:require(n),{exports:{}})
const scope={include:true,full:new Set(),rows:[{f:{path:'c'},m:{type:'collection',collectionMode:'serial'}}]}
const xs=Array.from({length:10},(_,i)=>({f:{path:'p'+i},m:{title:'Teste',format:'Mangá',type:'work',collection:'c',volume:String(i+1),owned:[1,3,7].includes(i+1),wishlist:true}}))
const visible=()=>xs.filter(api.series915(scope,xs)).map(x=>+x.m.volume)
assert.deepEqual(visible(),[2,4,5,6,8])
const now=new Date().toISOString(),stamp={checkedAt:now},url='https://www.amazon.com.br/dp/B000000012'
const core={settings:{curation900:true,syncIds800:Object.fromEntries(xs.map(x=>[x.f.path,x.f.path]))},sync800:{curation900:{generatedAt:now,profiles:{me:{rows:xs.map(x=>({id:x.f.path,offers:[{url,price:300,...stamp}]}))},partner:{rows:[]}}},rarity904:{profiles:{me:{rows:[{id:'p9',...stamp}]}}}}}
core.sync800.links917={schema:'phantasmagoria/links/1',generatedAt:core.sync800.curation900.generatedAt,profiles:Object.fromEntries(Object.entries(core.sync800.curation900.profiles).map(([profile,group])=>[profile,Object.fromEntries(group.rows.map(row=>[row.id,row.offers.map(o=>o.url)]))]))}
for(const view of ['Início','Recomendado'])assert.deepEqual([...api.curationContext900(core,scope,xs,Date.now(),view).map.keys()],['p1','p3','p4','p5','p7','p9'])
// A estrela não libera o volume 10. Só Todos os Volumes permite exibi-lo.
const base=api.curationContext900(core,scope,xs),rare=new Map([['p9',true]])
const buy=(exempt,overrides={})=>{
 const prefs={media:[],bands:[],themes:[],deferred:[],sequenceFilter962:api.series915(scope,xs),...overrides}
 const settings={curationRareExempt974:exempt}
 const result=api.buySelection979(base,rare,prefs,settings,[],{evaluate:()=>({score:3})})
 return result.items.map(x=>x.f.path).sort()
}
const sequence=['p1','p3','p4','p5','p7']
for(const exempt of [true,false]){
 assert.deepEqual(buy(exempt),sequence)
 assert.deepEqual(buy(exempt,{showVolumes964:true}),[...sequence,'p9'])
 assert.deepEqual(buy(exempt,{showVolumes964:true,deferred:[{path:'p9',until:null}]}),sequence)
}
assert.deepEqual(buy(true,{bands:['Alta']}),[])
assert.deepEqual(buy(true,{bands:['Alta'],showVolumes964:true}),['p9'])
xs.forEach(x=>x.m.owned=false)
assert.deepEqual(visible(),[1])
scope.rows[0].m.collectionMode='independent'
assert.equal(visible().length,10)
const rows=['LEGO','LEGO','Figures','Figures','LEGO','Livro'].map((format,i)=>({x:{m:{format}},rare915:i===4,offers:[{price:[800,100,500,600,900,400][i]}]}))
assert.deepEqual(api.samples915(rows),[rows[1],rows[2],rows[4],rows[5]])
const steam={url:'https://store.steampowered.com/app/1234/'},game={format:'Jogo',platform:'Steam'}
assert.equal(api.unique915(game,[{url:'https://store.steampowered.com/search/?term=teste'}],[steam]).length,0)
assert(!api.allowed915(game,url))
assert(!api.allowed915({format:'Jogo'},'https://store.playstation.com/pt-br/product/test'))
for(const domain of ['magazineluiza.com.br','rihappy.com.br','amazon.com.br.invalid'])assert(!api.allowed915({},'https://'+domain+'/p'))
console.log('9.1.5 OK')

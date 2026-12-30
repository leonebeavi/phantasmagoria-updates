'use strict'
// Somente dados sintéticos; não consulta lojas nem o repositório real.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
if(!globalThis.crypto?.subtle)globalThis.crypto=crypto.webcrypto
const source=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api=Function('require','module',source+'\nreturn {validateCuration900,curationContext900,curationOrder900,curationFresh900,curationPriceLine900,curationShine900,curationCSS900,curationMode900,GitHub800,Sync800,homeQueue292}')((n)=>n==='obsidian'?obs:require(n),{exports:{}})
const at=Date.now(),stamp=new Date(at).toISOString(),ids=Array.from({length:42},(_,i)=>'w'+i)
const item=(id,opportunity=80)=>({id,reason:'deal',opportunity,exceptional:false,offers:[{store:'Loja Teste',url:'https://www.estantevirtual.com.br/livro/'+id,price:2000,referencePrice:3500,referenceKind:'observed',condition:'new',checkedAt:stamp}]})
const doc={schema:'phantasmagoria/curation/1',generatedAt:stamp,sourceRevision:'a'.repeat(40),profiles:{me:{eligible:42,checked:42,complete:true,rows:ids.map(id=>item(id))},partner:{eligible:1,checked:1,complete:true,rows:[item('wP')]}}}
const cp=structuredClone
assert.equal(api.validateCuration900(doc),doc)
for(const change of [
 d=>d.profiles.me.rows.push(d.profiles.me.rows[0]),d=>d.profiles.me.rows[0].offers[0].url='https://user:pass@example.com/x',d=>d.profiles.me.rows[0].offers[0].url='https://example.com/x?token=secret',
 d=>d.profiles.me.rows[0].offers[0].referencePrice=1000,d=>delete d.profiles.me.rows[0].offers[0].referenceKind,d=>d.profiles.me.rows[0].offers[0].cover='https://example.com/cover.jpg',
 d=>d.generatedAt=new Date(at+86400000).toISOString(),d=>d.profiles.me.complete=false,d=>d.profiles.me.checked=0,d=>d.profiles.me.rows[0].opportunity=101
]){const d=cp(doc);change(d);assert.throws(()=>api.validateCuration900(d),/Curadoria inválida/)}
const rows=[...ids,'wP','wX'].map((id,i)=>({f:{path:'Obras/'+id+'.md',stat:{ctime:i}},m:{type:'work',title:'Exemplo '+i,format:i===2?'LEGO':'Livro',wishlist:true}}))
const core={settings:{curation900:{me:true,partner:true},syncIds800:Object.fromEntries(rows.map((r,i)=>[r.f.path,[...ids,'wP','wX'][i]]))},sync800:{curation900:doc}}
core.sync800.links917={schema:'phantasmagoria/links/1',generatedAt:core.sync800.curation900.generatedAt,profiles:Object.fromEntries(Object.entries(core.sync800.curation900.profiles).map(([profile,group])=>[profile,Object.fromEntries(group.rows.map(row=>[row.id,row.offers.map(o=>o.url)]))]))}
const scope={include:false,full:new Set([rows[42].f.path])}
const ctx=api.curationContext900(core,scope,rows,at)
assert.equal(ctx.map.size,42)
assert.equal(api.curationContext900(core,{...scope,include:true},rows,at).map.size,43)
rows[0].m.owned=true;assert.equal(api.curationContext900(core,scope,rows,at).map.size,41);rows[0].m.owned=false
rows[0].m.wishlist=false;assert.equal(api.curationContext900(core,scope,rows,at).map.size,41);rows[0].m.wishlist=true
const prefs={bands:[],themes:[],media:[],deferred:[]}
const taste={evaluate:x=>({score:x===rows[1]?5:1})}
const sorted=api.curationOrder900(ctx,prefs,taste,[])
assert.equal(sorted.length,42);assert.equal(sorted[0].x,rows[1])
// Outros participam do mérito pela média de afinidade virtual, sem pontuação persistida.
const mixedRows=[
 ['Livro','alto',4,1000],['Livro','baixo',2,1000],
 ['LEGO','lego',null,900],['LEGO','lego-caro',null,1200],
 ['Figures','figure',null,1000]
].map(([format,id,score,price])=>({id,x:{f:{path:id+'.md'},m:{type:'work',format,wishlist:true},score},opportunity:50,offers:[{price}]}))
const mixedContext={map:new Map(mixedRows.map(r=>[r.x.f.path,r]))}
const mixedTaste={evaluate:x=>{assert(Number.isFinite(x.score),'Outros não devem ser avaliados pelo motor de afinidade');return {score:x.score}}}
const mixed=api.curationOrder900(mixedContext,prefs,mixedTaste,[])
assert.equal(mixed[0].id,'alto');assert.equal(mixed.at(-1).id,'baixo')
assert.deepEqual(new Set(mixed.slice(1,-1).map(r=>r.id)),new Set(['lego','figure']))
assert(mixed.slice(1,-1).every(r=>r.affinity===3&&r.x.score===null))
assert(mixedRows.every(r=>!Object.hasOwn(r,'affinity')))
const onlyOthers={map:new Map(mixedRows.filter(r=>r.x.score===null).map(r=>[r.x.f.path,r]))}
assert(api.curationOrder900(onlyOthers,prefs,mixedTaste,[]).every(r=>r.affinity===2.5))

assert.equal(api.curationOrder900(ctx,{...prefs,deferred:[{path:rows[1].f.path,until:null}]},taste,[]).length,41)
core.settings.curation900=false;assert.equal(api.curationContext900(core,scope,rows,at).active,false);assert.equal(api.curationContext900(core,{...scope,include:true},rows,at).active,false);core.settings.curation900=true;assert.equal(api.curationContext900(core,scope,rows,at).map.size,42);assert.equal(api.curationContext900(core,{...scope,include:true},rows,at).map.size,43);assert.equal(api.curationMode900({curation900:{me:false,partner:true}}),true);assert.equal(api.curationMode900({curation900:{me:false,partner:false}}),false);assert.equal(api.curationMode900({}),false);assert(!source.includes("function curationSettings900("));assert(source.includes("if(tab==='Início'){\n  const selector=add(grid,'Comprar'"));assert(!source.includes("curationSettings900(this"))
assert.equal(api.curationContext900(core,scope,rows,at+36*3600000).active,false)
const noOffers=cp(doc);noOffers.profiles.me={eligible:42,checked:42,complete:true,rows:[]};core.sync800.curation900=noOffers
assert.equal(api.curationContext900(core,scope,rows,at).active,true);assert.equal(api.curationContext900(core,scope,rows,at).map.size,0)
const partial=cp(doc);partial.profiles.me={eligible:42,checked:1,complete:false,rows:[item('w0')]};assert.equal(api.validateCuration900(partial),partial)
const captures=[]
const node={createEl:(tag,options)=>{captures.push([tag,options]);return node},createSpan:options=>{captures.push(['span',options]);return node},setAttribute(){}}
api.curationPriceLine900(node,item('w0'));assert.equal(captures[1][0],'s');assert.match(captures[2][1].text,/20,00/)
captures.length=0;const noRef=item('w0');delete noRef.offers[0].referencePrice;delete noRef.offers[0].referenceKind;api.curationPriceLine900(node,noRef);assert(!captures.some(([tag])=>tag==='s'))
assert.match(api.curationCSS900,/left:-12px;top:-12px;width:24px;height:24px/);assert.match(api.curationCSS900,/0 0 20px color-mix\(in srgb,var\(--ink650\) 18%,transparent\)/)
const payload=JSON.stringify(doc),blob=crypto.createHash('sha1').update('blob '+Buffer.byteLength(payload)+'\0'+payload).digest('hex'),root='b'.repeat(40),child='c'.repeat(40)
let falsify=false
const request=async p=>{
 const path=p.url.split('/git/')[1]
 if(path==='trees/'+root)return {status:200,json:{sha:root,truncated:false,tree:[{path:'curation',type:'tree',mode:'040000',sha:child}]}}
 if(path==='trees/'+child)return {status:200,json:{sha:child,truncated:false,tree:[{path:'daily.json',type:'blob',mode:'100644',sha:blob,size:Buffer.byteLength(payload)}]}}
 if(path==='blobs/'+blob)return {status:200,text:falsify?payload.replace('Loja Teste','Loja Falsa'):payload}
 throw Error('unexpected '+path)
}
;(async()=>{
 const client=new api.GitHub800('synthetic-credential',request)
 assert.deepEqual(await client.readCuration900(root),doc)
 falsify=true;await assert.rejects(()=>client.readCuration900(root),/divergente/)
 console.log('9.0 · validação, ofertas, integridade Git, perfis, edições, expiração, preço, ordenação e 42 itens sem corte OK')
})().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.js','utf8')
const api=Function('require','module',src+'\nreturn {validateRarity904,rarityContext904,curationNext904,curationMatches904,curationFilterStates904,curationShine900,paintCurationFilter904,curationCSS900,GitHub800,Sync800}')((n)=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}:require(n),{exports:{}})
const now=Date.UTC(2026,0,15),when=new Date(now).toISOString(),cp=x=>JSON.parse(JSON.stringify(x)),source='https://pipocaenanquim.com.br/exemplo.html'
const rare=(id,checkedAt=when)=>({id,reason:'outOfPrint',checkedAt,sources:[source]})
const doc={schema:'phantasmagoria/rarity/1',generatedAt:when,sourceRevision:'a'.repeat(40),profiles:{me:{eligible:4,checked:2,complete:false,rows:[rare('w1'),rare('w2'),rare('w3',new Date(now-46*86400000).toISOString())]},partner:{eligible:1,checked:1,complete:true,rows:[rare('w4')]}}}
assert.deepEqual(api.validateRarity904(doc,now),doc)
for(const modify of [d=>d.schema='bogus',d=>d.profiles.me.rows[0].sources=['https://azuosmetal.com.br/x'],d=>d.profiles.me.rows[0].sources=['https://pipocaenanquim.com.br.evil.com/x'],d=>d.profiles.me.rows[0].checkedAt='bad',d=>d.profiles.me.rows[0].reason='cheap',d=>d.profiles.me.rows.push(rare('w1')),d=>d.profiles.partner.checked=0,d=>d.profiles.me.rows[0].id='__proto__']){const bad=cp(doc);modify(bad);assert.throws(()=>api.validateRarity904(bad,now))}
const rows=[1,2,3,4,5].map(i=>({f:{path:'f'+i},m:{type:'work',format:'Livro',wishlist:true,owned:i===2}}))
const core={settings:{curation900:false,curationMax902:10,syncIds800:Object.fromEntries(rows.map((x,i)=>[x.f.path,'w'+(i+1)]))},sync800:{rarity904:doc}}
const scope={include:false,full:new Set(['f4'])}
assert.deepEqual([...api.rarityContext904(core,scope,rows,now).map.keys()],['f1'])
assert.deepEqual([...api.rarityContext904(core,{...scope,include:true},rows,now).map.keys()],['f1','f4'])
assert.equal(api.rarityContext904(core,scope,rows,now+46*86400000).map.size,0)
assert.equal(api.rarityContext904({...core,sync800:{}},scope,rows,now).map.size,0)
let state='off';const seq=[];for(let i=0;i<4;i++){state=api.curationNext904(state);seq.push(state)}assert.deepEqual(seq,['curation','rarity','both','off'])
for(const [state,c,r,want] of [['off',0,0,true],['curation',1,0,true],['curation',0,1,false],['rarity',1,0,false],['rarity',0,1,true],['both',0,1,true],['both',1,0,true],['both',1,1,true],['both',0,0,false]])assert.equal(api.curationMatches904(state,c,r),want)
assert.match(api.curationCSS900,/left:-12px;top:-12px;width:24px;height:24px/)
assert.match(api.curationCSS900,/18%,transparent/)
assert.match(api.curationCSS900,/data-filter904="both"/)
assert.match(src,/await this.refreshRarity904\(api,remote.tree\)/)
assert.match(src,/Math.min\(\+tomorrow,cur900.expires\?\?Infinity,rare904.expires\?\?Infinity\)/)
console.log('Raridade: schema, ciclo, união, preço/mode independentes, expiração, perfis e segurança OK.')
// Rarity comes from its own hash-verified blob, never a daily fallback.
const crypto=require('node:crypto'),root='b'.repeat(40),child='c'.repeat(40)
const payload=JSON.stringify(doc),blob=crypto.createHash('sha1').update('blob '+Buffer.byteLength(payload)+'\0'+payload).digest('hex')
let corrupted=false
const request=async p=>{
 const path=p.url.split('/git/')[1]
 if(path==='trees/'+root)return {status:200,json:{sha:root,truncated:false,tree:[{path:'curation',type:'tree',mode:'040000',sha:child}]}}
 if(path==='trees/'+child)return {status:200,json:{sha:child,truncated:false,tree:[{path:'rarity.json',type:'blob',mode:'100644',sha:blob,size:Buffer.byteLength(payload)}]}}
 if(path==='blobs/'+blob)return {status:200,text:corrupted?payload.replace('w1','wX'):payload}
 throw Error('unexpected '+path)
}
;(async()=>{const client=new api.GitHub800('synthetic-credential',request);assert.deepEqual(await client.readCuration900(root,'rarity'),doc);assert.equal(await client.readCuration900(root),null)
corrupted=true;await assert.rejects(()=>client.readCuration900(root,'rarity'),/divergente/)
const sync={rarity904:doc,core:{settings:{curation900:false}}};await api.Sync800.prototype.refreshRarity904.call(sync,{readCuration900:async()=>{throw Error('offline')}},root)
assert.equal(sync.rarity904,doc);assert.equal(sync.rarityError904,true)
console.log('Raridade: blob independente autenticado e preservado em falha.')
})().catch(e=>{console.error(e);process.exitCode=1})

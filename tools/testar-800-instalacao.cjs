// node tools/testar-800-instalacao.cjs main-anterior.js manifest-anterior.json main-atual.js
const fs=require('node:fs'),assert=require('node:assert/strict')
const [js,manifest,target]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const load=code=>new Function('require','module',code+'\nreturn {prepare141,apply141,updateDocs666,guides240,VERSION140}')(n=>n==='obsidian'?obs:require(n),{exports:{}})
const old=load(js),next=load(target)
const release=JSON.parse(fs.readFileSync('version.json','utf8'))
const root='.obsidian/plugins/phantasmagoria-core/',key=root+'manifest.json',main=root+'main.js'
const fixture=()=>{
 const data=new Map([[main,js],[key,manifest]]),adapter={exists:async p=>data.has(p),read:async p=>data.get(p),write:async(p,t)=>data.set(p,t)}
 return {data,adapter,d:{app:{vault:{configDir:'.obsidian',adapter}}}}
}
async function run(){
 assert.equal(old.VERSION140,JSON.parse(manifest).version);assert.equal(next.VERSION140,release.updates[old.VERSION140].to)
 const {data,d}=fixture(),download=async path=>fs.readFileSync(path,'utf8')
 const plan=await old.prepare141(d,release,download)
 assert.deepEqual(plan.changes.map(c=>c.path),[main,key])
 await old.apply141(d,plan);assert.equal(data.get(main),target);assert.equal(JSON.parse(data.get(key)).version,next.VERSION140)
 assert([...data.keys()].some(k=>k.includes('backup')))
 const fail=fixture();let once=true
 const put=fail.adapter.write
 fail.adapter.write=async(p,s)=>{if(p===key&&once){once=false;throw Error('disco')}await put(p,s)}
 await assert.rejects(old.apply141(fail.d,plan));assert.equal(fail.data.get(main),js);assert.equal(fail.data.get(key),manifest)
 await assert.rejects(old.prepare141(fail.d,release,async p=>(await download(p))+' '))
 const guide=old.guides240(),docs=new Map(Object.entries(guide).map(([k,v])=>['Sistema/'+k+'.md',v[1]]))
 const v={getAbstractFileByPath:path=>docs.has(path)?{path}:null,read:async f=>docs.get(f.path),process:async(f,fn)=>docs.set(f.path,fn(docs.get(f.path)))}
 docs.set('Sistema/Organização.md','customizado')
 await next.updateDocs666({app:{vault:v}})
 for(const name of ['Changelog','Guia de uso'])assert.equal(docs.get('Sistema/'+name+'.md'),next.guides240()[name][1])
 assert.equal(docs.get('Sistema/Organização.md'),'customizado')
 console.log('Atualizador '+old.VERSION140+' → '+next.VERSION140+', backup, falha, restauração, integridade e guias OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Apenas configuração e vault em memória. Não há acesso ao GitHub ou ao armazenamento do usuário.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class{},Component:class{},Modal:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse}
const api=new Function('module','require',code+'\nreturn {checkpoint982,recoveryPreview982,recoverLocal982}')({},name=>{
 assert.equal(name,'obsidian')
 return obs
})
async function check(){
 const files=['Um','Dois'].map((title,i)=>({
  basename:title,path:'Obras/'+title+'.md',stat:{ctime:i+1,mtime:1,size:100},
  raw:'---\n'+JSON.stringify({type:'work',title})+'\n---\nConteúdo local'
 }))
 const one=files[0].path,two=files[1].path,id='a'.repeat(16),other='b'.repeat(16)
 const storage=new Map(),local=new Map()
 const app={
  vault:{getName:()=>'Ensaio',configDir:'.obsidian',
   getMarkdownFiles:()=>files,getAbstractFileByPath:p=>files.find(x=>x.path===p),read:async f=>f.raw,
   adapter:{
    exists:async p=>storage.has(p),read:async p=>storage.get(p),
    write:async (p,s)=>{assert.match(p,/^\.obsidian\/plugins\/phantasmagoria-core\/identidades-locais-982\.json$/);storage.set(p,s)},
    remove:async p=>storage.delete(p)
   }
  },
  loadLocalStorage:key=>local.get(key),saveLocalStorage:(key,value)=>local.set(key,value)
 }
 const sync={busy:false,auto:true,configured:true,state:{seq:1,paths:{['w'+id]:one,['w'+other]:two}}}
 const settings={identity500:{[one]:id,[two]:other},syncIds800:{},private:'não exportar'}
 const core={app,settings,sync800:sync,save:async()=>true}
 const point=()=>api.checkpoint982(core)
 const preview=()=>api.recoveryPreview982(core)
 const restore=(plan,undo)=>api.recoverLocal982(core,plan,undo)
 sync.busy=true
 await assert.rejects(point,/Aguarde/)
 sync.busy=false
 assert.equal(await point(),2)
 const [[p,raw]]=storage
 assert(!/Um|Dois|Obras\/|Conteúdo|não exportar|Ensaio/.test(raw))
 assert.equal((await preview()).items.length,0)
 delete settings.identity500
 let plan=await preview()
 assert.equal(plan.items.length,2)
 await assert.rejects(()=>restore(plan),/automática/)
 assert.equal(sync.auto,true)
 sync.auto=false
 const filtered={...plan,items:plan.items.filter(x=>x.path===one)}
 const before=JSON.stringify(files)
 assert.equal(await restore(filtered),1)
 assert.deepEqual(settings.identity500,{[one]:id})
 await assert.rejects(()=>restore(filtered))
 assert.deepEqual(settings.syncIds800,{})
 assert.equal(await restore(filtered,true),1)
 assert.deepEqual(settings.identity500,{})
 assert.equal(JSON.stringify(files),before)
 settings.identity500[one]=other
 assert.equal((await preview()).items.length,0)
 delete settings.identity500[one]
 files[0].raw+='!'
 await assert.rejects(()=>restore(filtered))
 assert.equal((await preview()).items.length,1)
 files[0].raw=files[0].raw.slice(0,-1)
 files[0].path='Obras/Renomeada.md'
 assert.equal((await preview()).items.length,1)
 files[0].path=one
 files[0].stat.ctime++
 assert.equal((await preview()).items.length,1)
 files[0].stat.ctime--
 settings.syncIds800[one]='w'+other
 assert.equal((await preview()).items.length,0)
 delete settings.syncIds800[one]
 sync.state.seq++
 await assert.rejects(()=>restore(filtered))
 sync.state.seq--
 core.save=async()=>false
 await assert.rejects(()=>restore(filtered))
 assert.deepEqual(settings.identity500,{})
 assert.equal(sync.busy,false)
 app.vault.getName=()=>'Outro vault'
 await assert.rejects(preview)
 app.vault.getName=()=>'Ensaio'
 storage.set(p,raw+' ')
 await assert.rejects(preview)
 storage.set(p,raw)
 local.clear()
 await assert.rejects(preview)
 assert.equal(JSON.stringify(files),before)
 console.log('OK · ponto local, prévia, seleção, desfazer, isolamento, conflitos e proteção de IDs')
}
check().catch(e=>{console.error(e);process.exitCode=1})

'use strict'
// Agendamento determinístico de uma sessão do Diagnóstico. Sem dados ou rede reais.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},requestUrl(){throw Error('Rede')}}
const env={onLine:true},scheduled=new Set(),listeners={}
const events={hidden:false,addEventListener(k,f){listeners[k]=f},removeEventListener(k,f){if(listeners[k]===f)delete listeners[k]}}
const api=Function('require','module','navigator','document','window','setTimeout','clearTimeout','globalThis',source+
 '\nreturn {startDiagnostic995,queueRead987,init(fn){lookup987=fn}}')(
 name=>{assert.equal(name,'obsidian');return obs},{exports:{}},env,events,events,f=>{scheduled.add(f);return f},f=>scheduled.delete(f),{navigator:env,document:events,window:events})
const key='phantasmagoria.queue.987',store=new Map()
const records=Array.from({length:2344},(_,i)=>({m:i<3?{type:'work',format:'Série',title:'Exemplo '+i,tv174:i+1,language:'pt',rating:3}:{type:'work',title:'Acervo '+i,format:'Livro',isbnUnavailable:true},f:{path:'Teste/'+i+'.md',stat:{mtime:1,size:10}}}))
const by=new Map(records.map(({f})=>[f.path,f]))
let calls=[],show=[],progress=[],readCount=0,allowed=true
const app={loadLocalStorage:k=>store.get(k),saveLocalStorage(k,v){assert.equal(k,key);store.set(k,v)},
 vault:{getAbstractFileByPath:p=>by.get(p),modify(){assert.fail('Escrita automática')},process(){assert.fail('Escrita automática')}}}
const core={app,settings:{},rows(){readCount++;return records},async save(){return true}}
function start(){
 const box={contentEl:{isConnected:true}}
 api.startDiagnostic995(core,box,records,[],()=>allowed,async batch=>show.push(...batch.map(x=>x.job.key)),(...x)=>progress.push(x))
 return ()=>{box.contentEl.isConnected=false;box.onClose()}
}
async function tick(){
 const fn=[...scheduled][0]
 assert(fn,'Ciclo esperado')
 scheduled.delete(fn);await fn()
}
async function until(done){
 for(let i=0;i<150&&!done();i++)await tick()
 assert(done())
}
const result=id=>({id:'https://www.tvmaze.com/shows/'+id,changes:[{s:0,e:0,old:'',d:'2024-01-02'}]})
async function run(){
 api.init(async j=>{calls.push(j.m.tv174);return result(j.m.tv174)})
 assert.equal(scheduled.size,0)
 store.set(key,JSON.stringify({version:1,enabled:false,jobs:{}}))
 let close=start()
 assert.equal(calls.length,0)
 env.onLine=false
 await until(()=>!scheduled.size)
 assert.equal(calls.length,0)
 assert.equal(api.queueRead987(core).enabled,true)
 env.onLine=true;listeners.online()
 core.sync800={busy:true}
 await tick();assert.equal(calls.length,0)
 core.sync800.busy=false
 await tick();assert.deepEqual(calls,[1])
 assert(progress.some(([n,total])=>n===1&&total===3))
 assert.equal(show.length,1)
 allowed=false;await tick();assert.equal(calls.length,1)
 allowed=true;events.hidden=true;events.hasFocus=()=>false
 await tick()
 assert.deepEqual(calls,[1,2],'A segunda consulta precisa ocorrer mesmo com a janela oculta')
 assert.equal(scheduled.size,1,'A próxima consulta continua agendada em segundo plano')
 assert(progress.some(([n,total])=>n===2&&total===3))
 close();assert.equal(scheduled.size,0)
 const cached=store.get(key)
 close=start();await until(()=>!scheduled.size)
 assert.deepEqual(calls,[1,2,3]);assert(!store.get(key).includes('Exemplo'))
 assert.notEqual(store.get(key),cached)
 events.hidden=false;events.hasFocus=()=>true
 close();assert.deepEqual(listeners,{})
 close=start();await until(()=>!scheduled.size);close()
 assert.equal(calls.length,3,'Consultas válidas não devem se repetir')
 assert.equal(readCount,0,'Não reler o acervo inteiro ao processar cada consulta')
 assert.equal(scheduled.size,0)
 store.clear();core.settings={}
 api.init(async job=>{job.m.title='Alterado';records[0].f.stat.mtime++;return result(1)})
 close=start();await until(()=>records[0].f.stat.mtime===2);close()
 assert(!Object.values(api.queueRead987(core).jobs).some(j=>j.state==='review'))
 console.log('Diagnóstico · 2.344 registros sintéticos, rede, visibilidade, Sync, retomada, cache e edição concorrente.')
}
run().catch(e=>{console.error(e);process.exitCode=1})

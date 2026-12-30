'use strict'
// node tools/testar-987-fila.cjs core/main.js · sem rede, credenciais ou arquivos do acervo.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const script=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../core/main.js'),'utf8')
const code=script.slice(script.indexOf('function coverage989('),script.indexOf('// INICIO METADADOS 988'))+script.split('// INICIO FILA 987')[1]?.split('// FIM FILA 987')[0]
assert(code&&script.includes('// FIM FILA 987'),'Bloco da fila ausente')
const key='phantasmagoria.queue.987',day=86400000,start=Date.parse('2026-12-30T11:00:00Z')
// Exercita os mesmos critérios de revisão, validade do cache e elegibilidade da interface.
const helpers=['key550','fields550','key540','personId202','lifeRevision821','lifeCurrent821','validLaunch',
 'changes540','current541','verified551','permanent565'].map(name=>{
 const i=script.indexOf('\nfunction '+name+'('),j=script.indexOf('\n}',i)
 assert(i>=0&&j>i,'Função ausente '+name)
 return script.slice(i+1,j+2)
}).join('\n')
const hash141=s=>require('node:crypto').createHash('sha256').update(String(s)).digest('hex')
const tv=(id=1,title='Série de teste')=>({type:'work',format:'Série',title,tv174:id,rating:4,summary:'Texto local'})
const person=()=>({type:'ph-author',title:'Autoria de teste',personId202:'Q123456'})
const result=()=>({id:'https://www.tvmaze.com/shows/1',changes:[{s:0,e:0,old:'',d:'2026-01-02'}]})
const storage=()=>new Map([[key,JSON.stringify({version:1,enabled:true,jobs:{}})]])
function fixture(items=[tv()],local=storage(),settings={}){
 let now=start
 const notes=items.map((m,i)=>({f:{path:'Teste/'+i+'.md'},m})),calls=[],writes=[]
 const app={
  loadLocalStorage:k=>local.get(k)??null,
  saveLocalStorage(k,s){assert.equal(k,key);assert.equal(typeof s,'string');JSON.parse(s);local.set(k,s)},
  fileManager:{processFrontMatter(){writes.push('processFrontMatter')}},
  vault:{modify(){writes.push('modify')},process(){writes.push('process')}}
 }
 const core={app,settings,rows:()=>notes.filter(x=>x.m.type==='work'),save:async()=>true}
 const navigator={onLine:true}
 const env={candidate988:()=>null,navigator,document:{hidden:false,visibilityState:'visible'},Notice:class {},URL,Date,
  setTimeout,clearTimeout,day540:day,coverPause:new Map(),date:()=>new Date(now).toISOString().slice(0,10),
  files177:()=>notes.filter(x=>x.m.type==='ph-author'),series:f=>f==='Série',lifeRows543:rows=>rows.filter(x=>x.m.type==='ph-author'&&!x.m.organization),
  qid22:q=>/^Q[1-9]\d*$/.test(q),hash141,isbnBR:()=>'',categoryOf:()=>'',states:['','Concluído'],
  internalDate320:v=>v||'',seasonStats174:()=>({rows:[]}),datesMatch22:(a,b)=>a.startsWith(b)||b.startsWith(a)}
 const cycle=vm.runInNewContext(helpers+'\n'+code+'\n;cycle987',env)
 const read=()=>JSON.parse(local.get(key)),jobs=()=>Object.values(read().jobs)
 const enabled=enabled=>app.saveLocalStorage(key,JSON.stringify({...read(),enabled}))
 const tick=async(lookup=result)=>{
  await cycle(core,async job=>{calls.push(job);return lookup(job)},()=>now)
  assert.deepEqual(writes,[],'A fila deve propor, sem gravar fichas')
 }
 return {tick,local,settings,calls,notes,navigator,core,enabled,jobs,read,at:ms=>{now=ms}}
}
async function run(){
 const damaged=fixture()
 damaged.local.set(key,JSON.stringify({version:1,enabled:true,jobs:{orphan:null,broken:{due:'agora',tries:-1}}}))
 await damaged.tick()
 assert.equal(damaged.jobs().length,1,'Reconstrói os itens inválidos sem travar o Diagnóstico')
 const noSave=fixture()
 noSave.core.save=async()=>false
 await assert.rejects(()=>noSave.tick(),/salvar evidências/)
 assert.equal(Object.keys(noSave.settings.dates550||{}).length,0,'Descartar cache sem persistência')
 assert.equal(noSave.jobs()[0].state,'pending')
 const off=fixture()
 off.enabled(false);await off.tick()
 assert.equal(off.calls.length,0,'Fila desligada')
 off.enabled(true);off.navigator.onLine=false;await off.tick()
 assert.equal(off.calls.length,0,'Sem rede')
 off.navigator.onLine=true;off.core.releaseState550={scanning540:true};await off.tick()
 assert.equal(off.calls.length,0,'Consulta manual de lançamentos em curso')
 const manual=fixture([person()])
 manual.core.scanning540=true;await manual.tick()
 assert.equal(manual.calls.length,0,'Consulta manual de autoria em curso')

 const ignored=fixture([{...tv(),tv174:undefined},{...tv(),format:'Filme'},{...tv(),format:'Livro',isbn:'9788535914849'},
  {...person(),personId202:''},{...tv(),phExample161:true}])
 await ignored.tick()
 assert.equal(ignored.calls.length,0,'Sem ID estável ou mídia não elegível')

 const ok=fixture([tv(),tv()]),before=structuredClone(ok.notes)
 await ok.tick()
 assert.equal(ok.calls.length,1)
 assert.equal(ok.calls[0].kind,'tv')
 assert.equal(ok.jobs().length,1,'A mesma revisão da série não deve se repetir')
 assert.equal(ok.jobs()[0].state,'review')
 const cached=Object.values(ok.settings.dates550||{})
 assert.equal(cached.length,1)
 assert.equal(cached[0].changes[0].d,'2026-01-02')
 await ok.tick()
 assert.equal(ok.calls.length,1,'Não repetir enquanto houver evidência atual')
 assert.deepEqual(ok.notes,before)
 assert(!/Série de teste|Texto local|Teste\//.test(ok.local.get(key)),'Sem título, texto ou caminho na fila local')

 const author=fixture([person()])
 await author.tick(job=>({id:job.m.personId202,born:'1980-02-03',died:''}))
 assert.equal(author.calls[0]?.kind,'author')
 assert.equal(Object.values(author.settings.life540||{})[0]?.born,'1980-02-03')
 assert.equal(author.notes[0].m.born,undefined)

 const limit=fixture([tv(),tv(2,'Outra série')])
 await limit.tick()
 assert.equal(limit.calls.length,1,'No máximo uma pesquisa por ciclo')

 const changed=fixture()
 await changed.tick(()=>{
  changed.notes[0].m={...tv(),release:'2025-12-31'}
  return result()
 })
 assert.equal(changed.notes[0].m.release,'2025-12-31')
 assert.equal(Object.keys(changed.settings.dates550||{}).length,0,'Descartar resposta de revisão antiga')
 const pause=fixture()
 await pause.tick(()=>{pause.enabled(false);return result()})
 assert.equal(pause.calls.length,1)
 assert.equal(pause.read().enabled,false,'Uma resposta tardia não pode religar a fila')
 assert.equal(Object.keys(pause.settings.dates550||{}).length,0,'Descartar resultado após pausa')

 const fail=()=>{throw Error('Falha temporária simulada')}
 const first=fixture()
 await first.tick(fail)
 const retry=first.jobs()[0]
 assert.equal(retry.state,'retry');assert.equal(retry.tries,1);assert(retry.due>start)
 const restart=fixture([tv()],first.local,first.settings)
 restart.at(retry.due-1);await restart.tick(fail)
 assert.equal(restart.calls.length,0,'Reiniciar preserva o prazo da tentativa')
 restart.at(retry.due+1);await restart.tick(fail)
 const second=restart.jobs()[0]
 assert.equal(second.tries,2)
 assert(second.due-(retry.due+1)>retry.due-start,'Intervalos crescentes')
 restart.at(second.due+1);await restart.tick()
 assert.equal(restart.jobs()[0].state,'review')
 const limited=fixture(),min=start+6*3600000
 await limited.tick(()=>{throw Object.assign(Error('Limite'),{status560:429,retryAt558:min})})
 assert(limited.jobs()[0].due>=min,'Respeitar a pausa informada pela fonte')
 const unavailable=fixture()
 await unavailable.tick(()=>{throw Object.assign(Error('Ausente'),{status560:404})})
 assert.equal(unavailable.jobs()[0].state,'unavailable')
 await unavailable.tick()
 assert.equal(unavailable.calls.length,1,'Sem repetição imediata de erro definitivo')
 console.log('Fila 9.8.7 · revisão, pausa, armazenamento local, limites, falhas e retomada OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})

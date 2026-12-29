#!/usr/bin/env node
'use strict'
// O relógio determina a rodada. O coletor do Flick decide o que as páginas demonstram.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {cycle,queuePath,verifySnapshot,resolved}=require('./curadoria-910.cjs')
const clock=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hourCycle:'h23',hour:'2-digit'})
// O modo mensal só lê os dois arquivos da raridade. A rotina conjunta
// mantém o tratamento das migrações e a ordem das duas filas.
function monthlyStart(period, offset=0){
  const [year,month]=period.split('-').map(Number)
  const midnight=Date.UTC(year,month-1+offset,1)
  // Localizar 04h em São Paulo sem presumir um deslocamento UTC fixo.
  for(let i=0;i<12;i++){
    const t=new Date(midnight+i*3600000)
    if(Number(clock.format(t))===4&&cycle('daily',t).endsWith('-01'))return t.toISOString()
  }
  throw new Error('Horário de abertura do ciclo inválido')
}
function inspect(read,now,only){
  assert(only===undefined||only==='rarity','Modo de execução desconhecido')
  const h=Number(clock.format(new Date(now))), local=cycle('daily',now)
  const jobs=[]
  for(const kind of only?[only]:['rarity','daily']){
    const q=read(queuePath(kind)),p=read('curation/'+kind+'.json')
    const status={kind,period:cycle(kind,now),sourceRevision:q.sourceRevision}
    const before=kind==='daily'?h<8:local.endsWith('-01')&&h<4
    // Uma rodada 9.0.5 ainda pode publicar fora da fila, antes de salvar o checkpoint privado.
    const cooldown=90*60000
    if(q.migration&&Date.parse(now)-Date.parse(p.generatedAt)<cooldown&&!q.managed){
      jobs.push({...status,action:'aguardar-legado'});continue
    }
    try {
      assert(q.kind===kind&&p.schema===(kind==='rarity'?'phantasmagoria/rarity/1':'phantasmagoria/curation/1'),'Fila incompatível')
      verifySnapshot(q,p,kind==='daily'?read('curation/observations.json'):undefined)}
    catch(e){
      jobs.push({...status,action:Date.parse(now)-Date.parse(p.generatedAt)<cooldown?'aguardar-legado':'reconciliar',why:e.message.slice(0,120)})
      continue
    }
    if(only){
      const period=status.period
      assert(q.cycle<=period&&Date.parse(q.updatedAt)<=Date.parse(now)+300000,'A fila é posterior ao relógio da execução')
      if(before)return [{...status,action:'aguardar-ciclo',nextAt:monthlyStart(period)}]
      if(q.cycle!==period)return [{...status,action:'pesquisar'}]
      const remaining=Object.values(q.entries).filter(e=>!resolved(e))
      const coverage=q.profiles
      if(!remaining.length)return [{...status,action:'aguardar-ciclo',nextAt:monthlyStart(period,1),coverage}]
      const next=remaining.reduce((a,e)=>Math.min(a,e.retryAt?Date.parse(e.retryAt):0),Infinity)
      if(!Number.isFinite(next)||next<=Date.parse(now))return [{...status,action:'pesquisar',coverage}]
      const nextAt=new Date(Math.min(next,Date.parse(monthlyStart(period,1)))).toISOString()
      return [{...status,action:'aguardar-repeticao',nextAt,coverage}]
    }
    if(before&&q.cycle!==status.period){jobs.push({...status,action:'aguardar-ciclo'});continue}
    const due=q.cycle!==status.period||Object.values(q.entries).some(e=>
      (kind==='daily'&&e.validUntil&&Date.parse(e.validUntil)<=Date.parse(now))||
      (!resolved(e)&&(!e.retryAt||Date.parse(e.retryAt)<=Date.parse(now))))
    const complete=Object.values(q.profiles).every(p=>p.complete)
    jobs.push({...status,action:due?'pesquisar':complete?'conferir-catalogo':'aguardar-repeticao',coverage:q.profiles})
  }
  // Evita duas tarefas em disputa e respeita a rodada manual, inclusive se ela passar à coleta diária.
  if(!only&&jobs.some(j=>j.action==='aguardar-legado'))return [{action:'aguardar-legado'}]
  // Às 08h a prioridade é a abertura da coleta diária. Outras rodadas percorrem as duas filas.
  return h===8?jobs.reverse():jobs
}
module.exports={inspect}
if(require.main===module){
  const dir=process.argv[2]
  assert(dir)
  console.log(JSON.stringify(inspect(file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')),new Date().toISOString(),process.argv[3])))
}

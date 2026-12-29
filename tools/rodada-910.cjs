#!/usr/bin/env node
'use strict'
// O relógio determina a rodada. O coletor do Flick decide o que as páginas demonstram.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {cycle,queuePath,verifySnapshot,resolved}=require('./curadoria-910.cjs')
const clock=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hourCycle:'h23',hour:'2-digit'})
function inspect(read,now){
  const h=Number(clock.format(new Date(now))), local=cycle('daily',now)
  const jobs=[]
  const rarity=read('curation/rarity.json'),daily=read('curation/daily.json')
  for(const kind of ['rarity','daily']){
    const q=read(queuePath(kind)), p=kind==='rarity'?rarity:daily
    const status={kind,period:cycle(kind,now),sourceRevision:q.sourceRevision}
    const before=kind==='daily'?h<8:local.endsWith('-01')&&h<4
    // Uma rodada 9.0.5 ainda pode publicar fora da fila, antes de salvar o checkpoint privado.
    const cooldown=90*60000
    if(q.migration&&Date.parse(now)-Date.parse(p.generatedAt)<cooldown&&!q.managed){
      jobs.push({...status,action:'aguardar-legado'});continue
    }
    try {verifySnapshot(q,p,kind==='daily'?read('curation/observations.json'):undefined)}
    catch(e){
      jobs.push({...status,action:Date.parse(now)-Date.parse(p.generatedAt)<cooldown?'aguardar-legado':'reconciliar',why:e.message.slice(0,120)})
      continue
    }
    if(before&&q.cycle!==status.period){jobs.push({...status,action:'aguardar-ciclo'});continue}
    const due=q.cycle!==status.period||Object.values(q.entries).some(e=>
      (kind==='daily'&&e.validUntil&&Date.parse(e.validUntil)<=Date.parse(now))||
      (!resolved(e)&&(!e.retryAt||Date.parse(e.retryAt)<=Date.parse(now))))
    const complete=Object.values(q.profiles).every(p=>p.complete)
    jobs.push({...status,action:due?'pesquisar':complete?'conferir-catalogo':'aguardar-repeticao',coverage:q.profiles})
  }
  // Evita duas tarefas em disputa e respeita a rodada manual, inclusive se ela passar à coleta diária.
  if(jobs.some(j=>j.action==='aguardar-legado'))return [{action:'aguardar-legado'}]
  // Às 08h a prioridade é a abertura da coleta diária. Outras rodadas percorrem as duas filas.
  return h===8?jobs.reverse():jobs
}
module.exports={inspect}
if(require.main===module){
  const dir=process.argv[2]
  assert(dir)
  console.log(JSON.stringify(inspect(file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')),new Date().toISOString())))
}

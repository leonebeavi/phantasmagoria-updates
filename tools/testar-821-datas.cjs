'use strict'
// node tools/testar-821-datas.cjs main.js · dois vaults e Git simulados em memória
const assert=require('node:assert/strict'),fs=require('node:fs')
const {token}=require('./testar-800-transporte.cjs')
const harnessSource=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harnessSource.replace('return {Sync800,','return {record540,key550,key540,plan540,plan550,queue540,scan540,consult550,fields550,progress541,validLife821,fieldLabel800,syncValue800,Sync800,'))(mock,require)
function scopedDates({record540}){
 const claim=(value,rank='normal')=>({rank,mainsnak:{snaktype:'value',datavalue:{value}}})
 const year=n=>claim({time:'+'+n+'-00-00T00:00:00Z',precision:9})
 const label={snaktype:'value',datavalue:{type:'monolingualtext',value:{language:'pt',text:'Nome posterior'}}}
 const rename={...year(1999),qualifiers:{P5168:[label]}}
 const read=(k,dates,org=true)=>{
  const claims={P31:[claim({id:org?'Q210167':'Q5'})],[k]:dates}
  const row=record540({id:'Q77',claims},'Q77',1000,'2026-12-30',org)
  return row[k==='P576'||k==='P570'?'died':'born']
 }
 for(const k of ['P571','P576']){
  assert.equal(read(k,[year(1976),rename]),'1976')
  assert.equal(read(k,[{...rename,rank:'preferred'},year(1976)]),'1976')
  assert.equal(read(k,[rename]),'')
  assert.equal(read(k,[year(1976),year(1999)]),'')
  assert.equal(read(k,[year(1976),{...year(1999),rank:'preferred'}]),'1999')
  assert.equal(read(k,[year(1976),{...year(1999),rank:'deprecated'}]),'1976')
  for(const qualifiers of [{P1480:[{}]},{P5168:[]},{P5168:[{snaktype:'unknownvalue'}]}])
   assert.equal(read(k,[year(1976),{...year(1999),qualifiers}]),'')
 }
 assert.equal(read('P569',[year(1976),rename],false),'')
}
async function main(){
 const {api,server,vault}=mock.exports.harness()
 scopedDates(api)
 const {validLife821:valid}=api
 for(const born of ['','1980','1980-02','1980-02-29','29/02/1980','2/1980'])assert(valid({born,died:'1980'}))
 assert(valid({birthUnknown:true,birthday:'29/02'}))
 for(const m of [{born:'1900-02-29'},{born:'1999-12',died:'1999-11'},{birthday:'31/04'},{born:'2999'},{born:'1980',birthUnknown:true},{died:'2023-13'}])assert(!valid(m))
 assert.equal(api.fieldLabel800(['cards','id','meta','died'],true),'Catálogo · Encerramento')
 assert.equal(api.fieldLabel800(['cards','id','meta','episodeReleases','1','2']),'Catálogo · Lançamentos por Episódio · 1 · 2')
 const a=vault(),b=vault(),p='Autores/Pessoa.md',w='Obras/Filme.md'
 const author={type:'ph-author',title:'Pessoa',personId202:'Q101',born:'1950'}
 const film={type:'work',format:'Filme',creator:'Pessoa',title:'Filme'}
 const series={type:'work',format:'Série',title:'Série',seasons:{1:2},seasonReleaseLocks320:{1:true},episodeReleaseLocks320:{1:{1:true}}}
 assert.deepEqual(api.fields550(series).map(x=>[x.s,x.e]),[[0,0],[1,2]])
 assert.notEqual(api.key550(series),api.key550({...series,seasonReleaseLocks320:{}}))
 assert.notEqual(api.key550(film),api.key550({...film,aliases:['Alternativo']}))
 const legacy={id:'Q101',at:Date.now(),born:'1950-01-02',died:'2015-03-04'}
 assert.equal(api.key540({...author,organization:true}),'studio:Q101')
 assert.equal(api.key540({...author,personId202:'',source:'https://www.wikidata.org/wiki/Q101'}),'Q101')
 a.core.settings.life540={Q101:{...legacy}}
 a.put(p,api.writeDoc({...author,portrait:'PRIVATE.png'},'PRIVATE'))
 a.put(w,api.writeDoc({...film,cover:'PRIVATE.png'},'PRIVATE'))
 let x=await a.start()
 await x.setToken(token);await x.run()
 assert(!api.plan540(a.files.get(p),a.core.settings.life540.Q101))
 const y=await b.start();await y.setToken(token);await y.run()
 const id=path=>Object.keys(x.state.paths).find(k=>x.state.paths[k]===path)
 const ap=id(p),fw=id(w)
 const claim=d=>({mainsnak:{datavalue:{value:{time:'+'+d+'T00:00:00Z',precision:11}}}})
 const entity={id:'Q101',claims:{P31:[{mainsnak:{datavalue:{value:{id:'Q5'}}}}],P569:[claim(legacy.born)],P570:[claim(legacy.died)]}}
 const lookup=async ids=>{assert.deepEqual(ids,['Q101']);return {Q101:entity}}
 const scan=async done=>api.scan540(a.core,[{m:a.read(p).m}],()=>true,done||lookup)
 const remote={url:'https://www.wikidata.org/wiki/Q102',region554:'BR',release:'2018-05-02'}
 if(!globalThis.navigator)globalThis.navigator={onLine:true}
 await scan()
 await api.consult550(a.core,[{m:a.read(w).m}],async()=>remote)
 const life=a.core.settings.life540.Q101,release=a.core.settings.dates550[api.key550(film)]
 assert(life.revision821&&release.revision821)
 for(const [path,plan] of [[p,api.plan540(a.files.get(p),life)],[w,api.plan550(a.files.get(w),release)]]){
  assert(plan&&!plan.manual&&plan.after!==plan.before)
  a.put(path,plan.after);x.dirty(path)
 }
 await x.run();await y.run()
 assert.equal(b.read(p).m.born,legacy.born)
 assert.equal(b.read(w).m.release,remote.release)
 assert(!JSON.stringify(server.calls).includes('PRIVATE'))
 assert(!JSON.stringify(server.calls).includes('revision821'))
 const edit=async fn=>{const gh=new api.GitHub800(token,server.request),base=await gh.read(),r=structuredClone(base.rows);fn(r);await gh.write(base,r)}
 b.change(p,m=>{m.born='1948-03'})
 b.change(w,m=>{m.release='2018-03'})
 await y.run();await x.run()
 assert.equal(a.read(p).m.born,'1948-03')
 assert(!api.plan540(a.files.get(p),life)&&!api.plan550(a.files.get(w),release))
 const queue=()=>api.queue540([{m:a.read(p).m}],a.core.settings.life540,Date.now())
 assert.equal(queue().length,1)
 assert.equal(api.progress541(['Q101'],a.core.settings.life540,Date.now(),[{m:a.read(p).m}]).checked,0)
 // Uma resposta iniciada antes da atualização remota não pode reverter a data.
 await scan(async ids=>{
  const value=await lookup(ids)
  b.change(p,m=>{m.born='1949'})
  await y.run();await x.run()
  return value
 })
 const reopen=async()=>{a.core.settings=JSON.parse(JSON.stringify(a.core.settings));x=await a.start();await x.run()}
 await reopen()
 assert.equal(queue().length,1)
 assert(!api.plan540(a.files.get(p),a.core.settings.life540.Q101))
 a.core.settings.life540={Q101:legacy}
 await reopen()
 assert.equal(queue().length,1)
 assert(!api.plan540(a.files.get(p),a.core.settings.life540.Q101))
 await assert.rejects(scan(async()=>{throw Error('offline')}))
 assert.equal(queue().length,1)
 await scan()
 assert.equal(queue().length,0)
 assert(api.plan540(a.files.get(p),a.core.settings.life540.Q101))
 // Conflitos de mesmo campo e combinações cronologicamente impossíveis.
 a.change(p,m=>{m.born='1951'})
 b.change(p,m=>{m.born='1952'})
 await y.run();await x.run()
 assert.deepEqual(x.conflicts.map(c=>c.field),['Catálogo · Nascimento'])
 await x.resolve({[x.conflicts[0].key]:'remote'})
 assert.equal(a.read(p).m.born,'1952')
 a.change(p,m=>{m.born='1975'})
 b.change(p,m=>{m.died='1960';m.country='Brasil'})
 b.change(w,m=>{m.release='2018-04'})
 await y.run();await x.run()
 assert.equal(a.read(w).m.release,'2018-04');assert.equal(a.read(p).m.country,'Brasil')
 assert.equal(a.read(p).m.born,'1975');assert.equal(a.read(p).m.died,legacy.died)
 await reopen()
 assert.deepEqual(x.conflicts.map(c=>c.field),['Catálogo · Nascimento e Falecimento'])
 assert.match(api.syncValue800(x.conflicts[0].local,x.conflicts[0]),/Nascimento · 1975\nFalecimento · 2015-03-04/)
 await x.resolve({[x.conflicts[0].key]:'remote'})
 assert.equal(a.read(p).m.born,'1952');assert.equal(a.read(p).m.died,'1960')
 const safe=server.head(),before=a.files.get(p)
 for(const change of [r=>r.authors[ap].died='1951',r=>r.authors[ap].born='1952-02-30',r=>r.works[fw].release='2023-02-29']){
  await edit(change);await assert.rejects(x.run());assert.equal(a.files.get(p),before)
  server.reset(safe)
 }
 await edit(r=>{r.authors[ap].died='1981';r.works[fw].release='2018-04-10'})
 const process=a.v.process
 let n=0
 a.v.process=async(f,fn)=>{if(++n===2)throw Error('interrupção');return process(f,fn)}
 await assert.rejects(x.run());assert.equal(a.files.get(p),before);assert.equal(a.read(w).m.release,'2018-04')
 a.v.process=process;await reopen()
 assert.equal(a.read(p).m.died,'1981');assert.equal(a.read(w).m.release,'2018-04-10')
 assert.equal(a.read(p).m.portrait,'PRIVATE.png');assert.equal(a.read(w).m.cover,'PRIVATE.png')
 await x.undo();assert.equal(a.read(p).m.died,'1960');assert.equal(a.read(w).m.release,'2018-04')
 await x.run();await y.run()
 a.change(w,m=>{m.release='2018-04-01'})
 b.change(w,m=>{m.release='2018-04-02'})
 await y.run();await x.run()
 assert.deepEqual(x.conflicts.map(c=>c.field),['Catálogo · Lançamento'])
 await x.resolve({[x.conflicts[0].key]:'local'});await y.run()
 assert.equal(b.read(w).m.release,'2018-04-01')
 // Alterações compatíveis e independentes continuam mescladas.
 a.change(p,m=>{m.born='1952-11'})
 b.change(p,m=>{m.died='1960-04'})
 await y.run();await x.run();await y.run()
 assert.equal(x.conflicts.length,0);assert.equal(y.conflicts.length,0)
 assert.equal(a.read(p).m.died,'1960-04');assert.equal(b.read(p).m.born,'1952-11')
 console.log('8.2.1 · Datas · dois vaults, precisão, travas, conflitos, cache, interrupção, recuperação e desfazer OK')
}
main().catch(error=>{console.error(error);process.exitCode=1})

'use strict'
// Sem acervo real. Uso: node tools/testar-bench-afinidade.cjs [core/main.js]
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const target=path.resolve(process.argv[2]||'core/main.js')
const bench=path.resolve(__dirname,'bench-afinidade.cjs')
const {api,buildFromSync}=require(bench)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ph-bench-'))
const syncDir=path.join(dir,'sync')
function table(name,columns,rows){
 const dest=path.join(syncDir,name)
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(path.join(dest,'0.json'),JSON.stringify({columns,rows}))
}
try{
 const key='SinalSinteticoPrivado',extras=[1,2,3,4,5]
 const credit=id=>[{id}],base='2017-03-02',fim='2017-03-04'
 table('works',['owner','$id','title','format','credits','themes','deleted','collection'],[
  ['me','w1',key,'Livro',credit('a1'),['Drama']],
  ['me','w2','B','Livro',credit('a2'),['Drama']],
  ['me','w3','C','Livro',credit('a1'),['Drama']],
  ['partner','w4','D','Livro',credit('a1'),['Drama']],
  ['me','w5','E','Livro',credit('a3'),['Drama'],true],
  ['partner','w6','F','Livro',[],['Drama'],false,'c1'],
  ...extras.map(i=>['partner','p'+i,'Obra '+i,'Livro',[{name:key}],['Drama']])
 ])
 table('collections',['owner','$id','title','format','credits','collectionMode'],[
  ['partner','c1','Série de teste','Livro',credit('a2'),'serial']
 ])
 const state=['$id','rating','date','status','finished','affinityRatedAt312','deleted','favorite']
 table('me',state,[
  ['w1',5,base,'Concluído',fim],['w2',1,base,'Concluído',fim,+new Date(2019,9,12,12)],
  ['w3',4,base,'Concluído',fim,null,true],['w5',2,base,'Concluído'],['w4',1,base,'Concluído'],['a1',null,null,null,null,null,false,true]
 ])
 table('partner',state,[['w4',3,base,'Concluído'],['w1',1,base,'Concluído'],
  ...extras.map(i=>['p'+i,2+i/2,'2018-04-0'+i,'Concluído'])])
 table('preferences',['avoided','$id','favorite'],[
  [['Terror'],'partner',['Drama']],[[],'common',[]],[['Drama'],'me',['Terror']]
 ])
 const {works,groups,options}=buildFromSync(syncDir)
 const d=api.predictorData400(works,groups,options)
 const of=id=>d.describe(works.find(x=>x.id===id))
 const now=new Date()
 const tests={
  credits:of('w1').authors.length===1&&of('w1').authors[0]!==of('w2').authors[0]&&of('w1').authors[0]===of('w3').authors[0],
  inherited:of('w6').authors[0]===of('w2').authors[0],
  named:of('p1').authors[0]===of('p2').authors[0]&&of('p1').authors[0]!==of('w1').authors[0],
  stars:options.favoriteAuthorOf(of('w1').authors[0])&&!options.favoriteAuthorOfPartner(of('w1').authors[0]),
  favorites:options.preferred.includes('Terror')&&options.preferredPartner.includes('Drama'),
  avoided:options.avoided.includes('Drama')&&options.avoidedPartner.includes('Terror'),
  currentDay:d.today===[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'),
  dates:of('w1').timing.day===fim&&of('w2').timing.day==='2019-10-12',
  deleted:works.length===10&&of('w3').rating===null,
  profiles:of('w1').rating===5&&of('w4').rating===3&&d.samples.me.length===2&&d.samples.partner.length===6
 }
 assert.deepEqual(Object.keys(tests).filter(k=>!tests[k]),[])
 for(const who of ['me','partner','invalid']){
  const run=spawnSync(process.execPath,[bench,target,'--sync','--profile='+who],{cwd:dir,encoding:'utf8'})
  assert.ok(!run.stdout.includes(key)&&!run.stderr.includes(key))
  if(who==='invalid'){assert.notEqual(run.status,0);continue}
  assert.equal(run.status,0,run.stderr)
  const result=JSON.parse(run.stdout)
  assert.equal(result.profile,who)
  assert.equal(result.meSamples,2)
  assert.equal(result.partnerSamples,6)
  assert.equal(result.cv5x5?.n??0,who==='partner'?6:0)
 }
 console.log('Benchmark Sync: créditos, datas, perfis, preferências e privacidade OK')
}finally{fs.rmSync(dir,{recursive:true,force:true})}

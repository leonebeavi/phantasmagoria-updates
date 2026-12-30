'use strict'
// Apenas fichas sintéticas. Não usa o Sync remoto nem arquivos de configuração do usuário.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const obs={Plugin:class{},Component:class{},Modal:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse}
const api=new Function('module','require',source+'\nreturn {respectDelays981,bindIssue981,delayFields981,sameDelay981,partitionDelay981,dateDecisions981,dateKey561,adjustDates981,ref500,fixId260,prepareDiagnostic822}')({},name=>{
 assert.equal(name,'obsidian')
 return obs
})
const f={path:'Obras/Exemplo.md',stat:{ctime:1,mtime:2,size:100}}
const work={type:'work',title:'Exemplo',format:'Livro',publisher:'Editora'}
const config={identity500:{},syncIds800:{},keptDates561:{}}
const missing=labels=>api.bindIssue981({path:f.path,reason:'Falta preencher · '+labels},f,work,config)
const legacy={path:f.path,reason:'Falta preencher · autoria, ISBN',until:Date.now()+10000}
const pending=api.delayFields981(legacy)
assert.equal(pending.length,2)
const changed=missing('editora, ISBN')
const part=api.partitionDelay981(changed,pending)
assert.equal(part.active,true)
assert.equal(part.paused.length,1)
assert.equal(part.paused[0].until,legacy.until)
assert.equal(changed.reason,'Falta preencher · editora')
assert.equal(legacy.reason,'Falta preencher · autoria, ISBN')
assert.equal(api.partitionDelay981(missing('ISBN'),pending).active,false)
const partial={born:'1970',country:'Brasil',source:'ok',portrait:'retrato',blob:true,presetPhoto:true}
api.respectDelays981(partial,new Set(['born','portrait']))
assert.deepEqual(partial,{country:'Brasil',source:'ok'})
const autor={path:'@autor/autoria',reason:'Autor incompleto',fields:'Falta preencher · biografia, nacionalidade'}
const person={...autor,fields:'Falta preencher · país, nascimento'}
assert.equal(api.partitionDelay981(person,api.delayFields981(autor)).paused.length,1)
assert.equal(person.fields,'Falta preencher · nascimento')
const invalid=isbn=>api.bindIssue981({path:f.path,reason:'ISBN inválido'},f,{...work,isbn},config)
assert.equal(api.sameDelay981(invalid('1'),invalid('2')),false)
assert.equal(api.sameDelay981(invalid('1'),invalid('1')),true)
const kept=()=>api.dateDecisions981(f,work,config,keys=>{undo=keys})
const key=(decide,field='release/0/0',old='2000',suggested='2001')=>api.dateKey561(f.path,work,field,old,suggested,decide)
let undo=[]
const legacyKey=key()
config.keptDates561[legacyKey]=true
let decide=kept()
assert.equal(decide(key(decide),'Teste'),true)
config.keptDates561=api.adjustDates981(config.keptDates561,undo,false)
assert.deepEqual(config.keptDates561,{})
const canonical=key(decide)
config.keptDates561=api.adjustDates981({},canonical,true)
const postponed=missing('ISBN')
config.identity500['Obras/Outro.md']=api.ref500(work,f,config).slice(1)
f.path='Obras/Outro.md'
work.publisher='Outra editora'
work.isbn='9780000000000'
decide=kept()
assert.equal(key(decide),canonical)
assert.equal(decide(key(decide),'Teste'),true)
assert.equal(decide(key(decide,'release/1/0'),'Teste'),false)
assert.equal(decide(key(decide,undefined,'1999'),'Teste'),false)
const proposed=key(decide,undefined,'2000','2002')
assert.equal(decide(proposed,'Teste'),false)
assert.deepEqual(Object.keys(api.adjustDates981(config.keptDates561,proposed,true)),[proposed])
assert.equal(api.sameDelay981(postponed,missing('ISBN')),true)
config.syncIds800[f.path]='w1111111111111111'
assert.equal(api.sameDelay981(postponed,missing('ISBN')),true)
decide=kept()
assert.equal(decide(key(decide),'Teste'),true)
const bound=missing('ISBN')
assert.equal(bound.entity981,'w1111111111111111')
config.syncIds800[f.path]='w2222222222222222'
assert.equal(api.sameDelay981(bound,missing('ISBN')),false)
delete work.isbn
const raw='---\n'+JSON.stringify(work)+'\n---\n'
assert.notEqual(api.fixId260(f.path,raw,['publisher']),api.fixId260(f.path,raw+' ',['publisher']))
assert.notEqual(api.fixId260(f.path,raw,['publisher']),api.fixId260(f.path,raw,['publisher','isbn']))
async function correction(){
 const app={vault:{read:async()=>raw,getAbstractFileByPath:p=>p===f.path?f:null}}
 const item={issue:bound,file260:f,meta222:work,kind:'work'}
 const plan=await api.prepareDiagnostic822(app,[item],()=>true,[{f,m:work}],{settings:config})
 assert.equal(plan.has(item),false)
 config.syncIds800[f.path]=bound.entity981
 const valid=await api.prepareDiagnostic822(app,[item],()=>true,[{f,m:work}],{settings:config})
 assert.equal(valid.has(item),true)
}
correction().then(()=>console.log('OK · Adiamentos parciais, datas, desfazer, IDs e rejeição por troca de identidade')).catch(e=>{console.error(e);process.exitCode=1})

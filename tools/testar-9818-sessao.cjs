'use strict'
// Exercita a cópia solicitada pelo comando, sem Obsidian, rede ou cofre.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const command=source.split('\n').find(l=>l.includes("id:'copy-session-summary'"))
assert(command)
const copied=[],notices=[]
const obsidian={
 Platform:{isIosApp:true,isTablet:true},
 Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},
 Notice:class{constructor(message){notices.push(message)}}
}
const navigator={clipboard:{async writeText(s){copied.push(s)}}}
const {opening,record,report,register}=vm.runInNewContext(source+'\n;({opening:opening9818,record:sourceEvent9818,report:sessionSummary9818,register:function(){'+command+'}})',{
 module:{exports:{}},require(k){assert.equal(k,'obsidian');return obsidian},navigator,
 TextEncoder,TextDecoder,URL,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout
},{timeout:5000})
;(async()=>{
 const app=new Proxy({},{get(){throw Error('O resumo não deve consultar o aplicativo nem o cofre')}})
 let copy
 register.call({app,addCommand(c){copy=c.callback}})
 assert.match(report(app),/Sem aberturas/)
 for(const ms of [753.3,95,10,30,20,50,60])opening(app,'editor','portrait',ms)
 for(const ms of [120,110,112])opening(app,'diagnostic','landscape',ms)
 opening(app,'editor','landscape',24)
 opening(app,'editor','portrait',NaN)
 opening(app,'editor','privado',111)
 opening(app,'privado','portrait',111)
 for(const event of ['search','found','applied','search','empty','search','error'])record(app,'Jogo',event,2)
 record(app,'Série','search')
 record(app,'privado','search')
 record(app,'Filme','privado')
 record(app,'Jogo','__proto__')
 assert.equal(copied.length,0)
 assert.match(report({}),/Sem aberturas/)
 await copy()
 assert.equal(copied.length,1)
 const s=copied[0]
 assert.match(s,/iPadOS/)
 assert.match(s,/Editor · Retrato · Primeira 753 ms · Mediana das Últimas 5 Reaberturas 30 ms/)
 assert.match(s,/Diagnóstico · Paisagem · Primeira 120 ms · Mediana das Últimas 2 Reaberturas 111 ms/)
 assert.match(s,/Editor · Paisagem · Primeira 24 ms/)
 assert(s.includes('Jogo | 3 | 1 | 1 | 1 | 1 | 2'))
 assert(s.includes('Série | 1 | 0 | 0 | 0 | 0 | 0'))
 assert.doesNotMatch(s,/privado|Filme|__proto__|undefined|NaN/)
 assert.equal(s,report(app))
 navigator.clipboard.writeText=async()=>{throw Error('privado')}
 await copy()
 assert.deepEqual(notices,['Resumo da sessão copiado.','Não foi possível copiar o resumo da sessão.'])
 assert.equal(copied.length,1)
 console.log('Sessão · agregação local, isolamento, medianas e cópia explícita OK')
})().catch(e=>{console.error(e);process.exitCode=1})

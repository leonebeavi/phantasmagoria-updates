'use strict'
// Phantasmagoria 8.2.0 — uses the installed production validator, preventing CLI drift.
// No vault data, external requests or plugin activation.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
function createValidator(mainPath){
 const filename=path.resolve(mainPath||process.env.PHANTASMAGORIA_MAIN||path.join(__dirname,'../../.obsidian/plugins/phantasmagoria-core/main.js'))
 if(!fs.existsSync(filename))throw Error('Informe o caminho do main.js instalado como segundo argumento ou PHANTASMAGORIA_MAIN.')
 const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
 const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:crypto.webcrypto})
 vm.runInContext(fs.readFileSync(filename,'utf8'),ctx,{filename})
 return raw=>{ctx.__input=raw;try{return vm.runInContext('validPack260(__input)',ctx,{timeout:30000})}finally{delete ctx.__input}}
}
let validator
module.exports=raw=>(validator??=createValidator())(raw)
module.exports.createValidator=createValidator
if(require.main===module){
 try{
  const p=createValidator(process.argv[3])(fs.readFileSync(process.argv[2]||0,'utf8'))
  if(p.op==='assets'){
   console.log('Imagens locais · '+p.rows.length+' linhas válidas. Confira IDs, imagens e substituições na prévia do vault.')
   return
  }
  if(p.op==='semantic'){
   console.log('Classificação válida · '+p.rows.length+' propostas. Confira a identidade das fichas e o vocabulário local na prévia.')
   return
  }
  const products=(p.works||[]).filter(w=>['LEGO','Figures'].includes(w.format)).length
  if(products)console.log('Produtos físicos · '+products+' · confira o fabricante e as duplicatas na prévia.')
  if(p.fixes?.some(f=>'productCode' in f.set||'total' in f.set))console.log('O painel confere o formato e a unidade na ficha de destino.')
  const purchases=(p.works||p.fixes||p.personal||p.edits||[]).map(x=>x.op?.set||x.set||x).filter(x=>x.asin||x.shopLinks639)
  if(purchases.length)console.log('Compra · '+purchases.length+' · confira edição, variante e lojas na prévia. A validação é local.')
  const themed=p.fixes?.some(f=>'themes' in f.set||'themeMode' in f.set)
  console.log('Formato válido · '+(p.op==='editions'?((p.refs||[]).length+(p.add?.works||[]).length)+' edição(ões)':p.edits?p.edits.length+' obras existentes':p.deletions?p.deletions.length+' operações de exclusão':p.personal?p.personal.length+' correções pessoais':p.orders?p.orders.length+' operações de ordem':p.fixes?p.fixes.length+' correções':(p.works||[]).length+' obras')+'. Confira fontes, imagens e alterações na prévia.'+(themed?' Temas/modo: taxonomia validada; tipo da ficha, ID e herança são conferidos no vault.':''))
 }catch(e){console.error(e.message);process.exitCode=1}
}

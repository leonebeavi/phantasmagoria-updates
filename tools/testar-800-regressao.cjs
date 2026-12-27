// Mesmas verificações funcionais da 7.0.7, com a versão pública atual.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const code=fs.readFileSync(path.join(__dirname,'testar-707-regressao.cjs'),'utf8')
 .replace("eq(payload.version,'7.0.7','version')","eq(payload.version,'8.0.0','version')")
vm.runInThisContext('(function(require,__dirname,__filename){'+code+'\n})',{filename:__filename})(require,__dirname,__filename)

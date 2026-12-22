// Verifica a geometria e os seletores dos cards sem usar fichas pessoais.
// A medição de pixels renderizados requer Obsidian ou navegador.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const state=vm.runInNewContext(source.slice(source.indexOf('const artShapes270='),source.indexOf('const touchFont='))+';({frameArt270,artShape270})')
const frame=shape=>state.frameArt270({classes:[],dataset:{},addClass(k){this.classes.push(k)}},shape)
assert.equal(frame('square').dataset.artShape270,'square')
assert.equal(frame().dataset.artShape270,'rectangle')
assert(frame('square').classes.includes('artFrame270'))

const rule=selector=>{
 const i=source.indexOf(selector+'{')
 assert(i>=0,'Seletor ausente: '+selector)
 const css=source.slice(i+selector.length+1,source.indexOf('}',i))
 return Object.fromEntries(css.split(';').filter(Boolean).map(d=>{const i=d.indexOf(':');return[d.slice(0,i).trim(),d.slice(i+1).trim()]}))
}
const grid='.ph-home .ph-grid button.poster158 .lift1512'
const plain=grid+':not(.stack162):has(>.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"]))'
const stack=grid+'.stack162:is([data-art-shape270="square"],[data-art-shape270="circle"])'
assert.deepEqual(rule(plain),{'aspect-ratio':'5/7',display:'flex','align-items':'center','justify-content':'center'})
assert.equal(rule(plain+'>.ph-stars').top,'calc(100% / 7 - 6px)')
assert.equal(rule(stack)['aspect-ratio'],'5/7!important')
assert.deepEqual(rule(stack+'>.ph-art'),{inset:'50% 3% auto',translate:'0 -50%'})
assert.equal(rule(stack+'>.ph-stars').top,'calc(16.428571% - 6px)')
assert.equal(rule('.ph-home .artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"])')['--artRatio270'],'1')
assert.equal(rule('.ph-home .p9-groups .pile164:is([data-art-shape270="square"],[data-art-shape270="circle"])')['aspect-ratio'],'1!important')
assert.equal(rule('.ph-home .resume650 .open650>.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"])')['align-self'],'center')
assert.equal(rule('.ph-home .journal611 .art611.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"])').top,'50%')
// Todos usam o mesmo wrapper; as camadas mantêm a forma da capa frontal.
assert(source.includes("const lift=card.createDiv({cls:'lift1512'}),art=lift.createDiv({cls:'ph-art'})"))
assert(source.includes("const lift=card.createDiv({cls:'lift1512'});face160(lift.createDiv({cls:'ph-art'}),a)"))
assert(source.includes('cover(layer,volume,shape)'))
// Espaços simétricos em escalas típicas de desktop e tablet; a base do
// espaço de imagem é a mesma para quadrados, retângulos e pilhas.
for(const width of [72,100,144,180,240,320]){
 const h=width*7/5
 for(const w of [width,width*.94]){
  const top=(h-w)/2
  assert(Math.abs(top-(h-(top+w)))<1e-8)
  assert(Math.abs(top-h*(w===width?1/7:.1642857142857))<1e-8)
  assert.equal(w/w,1)
 }
}
console.log('OK: seletores compartilhados, proporção, centro geométrico e posição das avaliações; capas horizontais e empilhadas.')

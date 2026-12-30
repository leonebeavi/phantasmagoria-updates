'use strict'
// Exercita as funções do núcleo instalado sem ler fichas do usuário.
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(process.argv[2] || 'core/main.js', 'utf8')
function between(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length)
  assert.ok(a >= 0 && b > a, start)
  return source.slice(a, b)
}
const reason = new Function(between('const reasons222=', 'function item222(') + '\nreturn reason222')()
const warnings = [
  'Conferir horário no histórico', 'Conferir avaliação no histórico', 'Data futura no histórico',
  'Avaliação divergente do histórico', 'Avaliação T12 divergente do histórico',
  'Conferir médias de episódios e temporadas', 'Conferir avaliações dos episódios · T1',
  'Duração manual divergente da derivada', 'Data de fundação ou encerramento inválida',
  'Encerramento anterior à fundação', 'Datas de lançamento', 'Datas de autoria · Wikidata',
  'Histórico · horários ausentes', 'Histórico · marcações desfeitas', 'Histórico · registros ausentes',
  'Conferir exibição · T1 Ep. 3', 'Episódios inconsistentes · T4', 'Capa sem vínculo',
  'Falta preencher · idioma, editora', 'Conferir cabeçalho no histórico'
]
for (const label of warnings) assert.equal(reason({ reason: label }), label)
for (const prefix of ['Código de Produto repetido', 'Tags', 'Histórico', 'ISBN repetido', 'Conferir vínculo']) {
  assert.equal(reason({ reason: prefix + ' · arquivo particular.md' }), prefix)
}
assert.equal(reason({ reason: 'Falta preencher · outro campo, idioma' }), 'Falta preencher · idioma')
assert.equal(reason({ reason: 'Avaliação T2 divergente do histórico · privado' }), 'Revisão manual da ficha')
assert.equal(reason({ reason: 'Autor incompleto', fields: 'Datas de autoria · Wikidata' }), 'Datas de autoria · Wikidata')
let opened = false, photo, title
class Modal {
  titleEl = { setText: value => { title = value } }
  contentEl = { createEl(tag) {
    assert.equal(tag, 'img')
    return photo = { classList: { add(v) { assert.equal(v, 'ph-panel-image') } }, style: {} }
  } }
  open() { opened = true }
}
const view = between("button(actions,'Ver Capa',()=>{", 'const path=img.path,mtime=')
const run = new Function('Modal','img','v','core','button','actions',
  between('function panelImage(', 'function vivid155(') + '\n' + view)
run(Modal, { basename: 'órfã' }, { getResourcePath: () => 'local' }, {}, (_,label,fn) => fn(), {})
assert.ok(opened)
assert.equal(title,'órfã')
assert.equal(photo.alt, title)
assert.equal(photo.src, 'local')
for (const name of ['statsRatings284', 'context571', 'shops639']) assert.ok(!source.includes(name))
console.log('Diagnóstico · motivos, privacidade e abertura da capa sem vínculo OK')
// Isole cada função sem depender da próxima seção da interface.
const tagHelpers = ['tagMode815', 'tagReason815'].map(name =>
  between('function ' + name + '(', '\n}') + '\n}'
).join('\n')
const tags = new Function('labels410', tagHelpers +
  '\nreturn info => [tagMode815(info), tagReason815(info)]')({unified:'Unificado'})
const [mode, explanation] = tags({samples:12,tagged:10,supported:5,weight:1,calibration:{joint970:true}})
assert.equal(mode,'Unificado')
assert.match(explanation,/tags junto/)

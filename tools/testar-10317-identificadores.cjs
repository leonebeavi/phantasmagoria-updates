// Regressão sintética: o cabeçalho só monta a linha de ISSN quando o número é válido.
const fs=require('node:fs'), assert=require('node:assert/strict'), vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8');
const boundary=source.indexOf('languageDetail993(info,m,language222(m,all,');
assert(boundary>0);
const line=source.slice(0,boundary).trimEnd().split('\n').at(-1);
assert.match(line,/issn330\(m\.issn\)/);
const normalize=source.match(/function issn330\(value\)\{[\s\S]*?\n\}/)[0];
const render=vm.runInNewContext(normalize+'\n((info,m)=>{'+line+'})');
for(const [m,expected] of [
  [{isbnUnavailable:true},[]],
  [{isbnUnavailable:false},[]],
  [{},[]],
  [{isbn:'9780306406157'},[]],
  [{issn:'0000-0000',isbnUnavailable:true},[]],
  [{issn:'1234-5679',isbnUnavailable:true},['ISSN 1234-5679']],
  [{issn:'12345679'},['ISSN 1234-5679']]
]){
  const nodes=[];
  const info={createDiv({cls}){assert.equal(cls,'p7-by');const node={style:{},text:null,setText(t){this.text=t}};nodes.push(node);return node}};
  render(info,Object.freeze(m));
  assert.deepEqual(nodes.map(n=>n.text),expected);
}
assert.match(source,/absent330\.createEl\('span',\{text:'Sem ISBN'\}\)/);
assert.match(source,/button\(actions,'Sem ISBN'/);
console.log('Cabeçalho: ausência de ISBN invisível, sem linha vazia; ISSN válido e controles preservados.');

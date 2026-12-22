// Testa a montagem e seleção do diálogo sem abrir o vault pessoal.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../main.js'),'utf8')
const types=['Livros','Mangás','Quadrinhos','Filmes','Séries','Anime','Jogos','Música','Podcasts','Vídeos','Outros']
const oracleTypes206=Object.fromEntries(types.map(k=>[k,['icon','#aaa']]))
let modal
class Node{
 constructor(tag,opts={}){this.tag=tag;this.children=[];this.classes=new Set(opts.cls?[opts.cls]:[]);this.text=opts.text;this.attrs={};this.id='';this.style={setProperty(){}};this.classList={toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)}}
 createEl(tag,opts={}){const el=new Node(tag,opts);this.children.push(el);return el}
 createDiv(opts){return this.createEl('div',opts)}
 addClass(k){this.classes.add(k)}
 setText(t){this.text=t}
 setAttribute(k,v){this.attrs[k]=v}
}
class Modal{constructor(){modal=this;this.modalEl=new Node('div');this.titleEl=new Node('h2');this.contentEl=new Node('div')}open(){this.opened=true}close(){this.opened=false}}
const context={Modal,utility618(d){d.contentEl.addClass('ph-util618')},button(el,text,onclick){const b=el.createEl('button',{text});b.onclick=onclick;return b},setIcon(){},oracleTypes206,oracleAll206:['grid','#aaa'],homeLabels291:{buy:'Comprar',resume:'Continuar',launch:'Lançamentos'},labelId657:0,oracleSelection206:xs=>xs||[],oracleType206:m=>m.type,oracleBag206:(works,focus,selected)=>works.filter(x=>!selected.length||selected.includes(x.m.type)),date:()=> '2032-01-01'}
vm.createContext(context)
vm.runInContext(source.slice(source.indexOf('function oracleDialog206('),source.indexOf('const shadeRoots206=')),context)
for(const kind of ['buy','resume','launch','oracle'])for(let n=0;n<=types.length;n++){
 const rows=types.slice(0,n).map(type=>({m:{type}}))
 let applied=null
 context.oracleDialog206({app:{},settings:{}},rows,{f:{path:'focus'}},x=>applied=Array.from(x),null,kind==='oracle'?undefined:{kind,media:[],rows})
 const grid=modal.contentEl.children.find(n=>n.classes.has('oracleOptions206'))
 const foot=modal.contentEl.children.find(n=>n.classes.has('oracleFoot206'))
 const controls=grid.children
 assert.equal(grid.classes.has('paired206'),n%2===1)
 assert.equal(controls.length,n+1)
 assert.equal((controls.length+(grid.classes.has('paired206')?0:1))%2,0)
 assert.deepEqual(controls.slice(1).map(b=>b.children[1].text),types.slice(0,n))
 assert.equal(controls[0].children[1].text,'Todas as Mídias')
 assert.equal(controls[0].attrs['aria-pressed'],'true')
 if(kind==='oracle')assert.equal(foot.children[0].text,n===0?'Nenhuma outra obra disponível.':n===1?'1 opção para sortear':n+' opções para sortear')
 else assert.match(foot.children[0].text,new RegExp('^'+n+' recomenda'))
 if(n){
  controls[1].onclick()
  assert.equal(controls[0].attrs['aria-pressed'],'false')
  assert.equal(controls[1].attrs['aria-pressed'],'true')
  if(n>1)controls[2].onclick()
  controls[0].onclick()
  assert.equal(controls[0].attrs['aria-pressed'],'true')
  for(const b of controls.slice(1))assert.equal(b.attrs['aria-pressed'],'false')
  controls[1].onclick()
 }
 foot.children[1].onclick()
 assert.deepEqual(applied,n?[types[0]]:[])
 assert.equal(modal.opened,false)
}
assert(source.includes('.oracleOptions206:not(.paired206) button:first-child{grid-column:1/-1}'))
assert(source.includes('.oracleBody206 .oracleOptions206{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'))
assert(source.includes('@container(max-width:246px){.oracleBody206 .oracleOptions206{grid-template-columns:1fr}}'))
console.log('OK: 48 combinações de disponibilidades em Comprar, Continuar, Lançamentos e Oráculo, grade adaptativa, seleção, limpar, aplicar e contagem.')

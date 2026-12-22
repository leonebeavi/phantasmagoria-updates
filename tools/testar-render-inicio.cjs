// Exercita a renderização real de Lançamentos com o escopo do bloco Início.
// O DOM e as operações de escrita do Obsidian são substituídos por elementos fictícios.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
class Node{
 constructor(tag,parent=null,opts={}){this.tag=tag;this.parent=parent;this.children=[];this.text=opts.text||'';this.attrs={};this.classes=new Set((opts.cls||'').split(' ').filter(Boolean));this.classList={add:k=>this.classes.add(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};this.style={setProperty:(k,v)=>this.style[k]=v}}
 createEl(tag,opts={}){const n=new Node(tag,this,opts);this.children.push(n);return n}
 createDiv(opts={}){return this.createEl('div',opts)}
 addClass(k){this.classes.add(k)}
 setAttribute(k,v){this.attrs[k]=v}
 setText(s){this.text=s}
 get childElementCount(){return this.children.length}
 get lastElementChild(){return this.children.at(-1)}
 remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
}
const errors=[]
const ctx={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),module:{exports:{}},crypto:require('node:crypto').webcrypto,console:{...console,error:(...args)=>errors.push(args)},TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl,Node}
vm.createContext(ctx)
vm.runInContext(source,ctx)
const between=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j)}
const launch=between('const launches121=','\n const pickFocus=')
const section=between(' const section291=','\n section291(\'resume\'')
const defer=between(' const defer291=','\n\nif(this.settings.order12')
const call=between(source.includes('const launchStart2121=')?'const launchStart2121=':'launches121()\n','section3(root,\'Atualizações Recentes\');')
const run=vm.runInContext(`(function(root,works,p,events,groups=[]){
 const date=()=> '2032-03-01'
 const kinds={work:['book-open','#fff']},mediaIcons=media620
 const title=x=>x.m.title
 const display674=x=>x
 const markedTitle240=()=>{}
 const quiet657=(n,label)=>n.setAttribute('aria-label',label)
 const icon=(n,key)=>{n.glyph=key}
 const action=(host,key,label,run)=>{const b=button(host,'',run);b.addClass('ph-action');icon(b,key);quiet657(b,label);return b}
 const open=x=>events.push(['open',x.f.path])
 const cover=(n,x)=>{if(x.m.failArt)throw Error('Falha de imagem simulada');n.asset=x.f.path}
 const oracleLayers209=(n,colors)=>{n.colors=colors}
 const oracleDialog206=(...args)=>events.push(['filter',args.at(-1).kind])
 const chooseDelay291=(core,kind,x)=>events.push(['defer',kind,x.f.path])
 const deferredDialog291=(core,kind)=>events.push(['restore',kind])
 const menu639=(b,core,f,m)=>events.push(['buy',f.path])
 const Notice=class{constructor(message){events.push(['notice',message])}}
 ${launch}
 if(true){
  const prefs291=Object.fromEntries(homeKinds291.map(k=>[k,queuePrefs291(this.settings,k)]))
  const redraw291=()=>{}
  const log9=x=>events.push(['record',x.f.path])
  ${section}
  ${defer}
  ${call}
  section3(root,'Atualizações Recentes')
 }
})`,ctx)
function row(title,release,extra={}){
 return {f:{path:'Obras/'+title+'.md'},m:{type:'work',format:'Livro',title,release,status:'Pendente',wishlist:true,creator:'Autoria',...extra}}
}
const rows=[row('Hoje','2032-03-01'),row('Ontem','2032-02-29',{format:'Filme',wishlist:false}),row('Amanhã','2032-03-02',{format:'Filme',wishlist:false}),...Array.from({length:7},(_,n)=>row('Volume '+n,'2032-03-'+String(n+3).padStart(2,'0')))]
const root=new Node('div'),panel={},events=[],core={settings:{home291:{launch:{media:['Livros','Filmes'],deferred:[]}}}}
run.call(core,root,rows,panel,events)
const header=root.children.find(n=>n.attrs['data-queue291']==='launch')
const grid=root.children.find(n=>n.classes.has('launches25'))
const recent=root.children.find(n=>n.children.some(x=>x.text==='ATUALIZAÇÕES RECENTES'))
assert(header,'Cabeçalho de Lançamentos ausente')
assert(grid,'Cards de Lançamentos ausentes')
assert(recent,'Atualizações Recentes não foi renderizada')
assert(!errors.length,'Falha durante renderização: '+errors.map(x=>String(x[1])).join('; '))
const tools=header.children.find(x=>x.classes.has('homeTools291'))
assert.equal(tools.children.length,2);assert.equal(tools.children[0].colors.length,2)
tools.children[0].onclick();tools.children[1].onclick()
const cards=()=>grid.children.filter(x=>x.tag==='div')
assert.equal(cards().length,6)
const buttons=c=>c.children.filter(n=>n.tag==='button')
assert.equal(buttons(cards()[0]).length,3)
assert.equal(buttons(cards()[0])[0].children[0].style.filter,undefined)
assert.equal(buttons(cards()[2])[0].children[0].style.filter,'grayscale(1)')
const more=root.children.find(n=>n.classes.has('more254'));assert(more)
more.onclick();assert.equal(cards().length,rows.length);assert(recent.parent===root)
more.onclick();assert.equal(cards().length,6)
buttons(cards()[0])[0].onclick()
buttons(cards()[0])[1].onclick()
buttons(cards()[0])[2].onclick()
buttons(cards()[1])[2].onclick()
assert.equal(buttons(cards()[2])[2].disabled,true)
assert.deepEqual(events.map(e=>e[0]),['filter','restore','open','defer','buy','record'])
assert.equal(events[0][1],'launch');assert.equal(events[3][1],'launch')
// Todos os lançamentos adiados: o relógio de recuperação e o restante do Início ficam visíveis.
const hidden=new Node('div')
run.call({settings:{home291:{launch:{media:[],deferred:rows.map(x=>({path:x.f.path,until:null}))}}}},hidden,rows,{},[])
assert(hidden.children.some(n=>n.attrs['data-queue291']==='launch'))
assert(hidden.children.some(n=>n.children.some(x=>x.text==='ATUALIZAÇÕES RECENTES')))
assert.equal(hidden.children.find(n=>n.classes.has('launches25')).children.filter(n=>n.tag==='div').length,0)
// Uma falha numa obra não deixa cards parciais nem impede Atualizações Recentes.
const broken=new Node('div'),brokenEvents=[]
broken.createDiv({cls:'protected'})
run.call({settings:{}},broken,[row('Falha','2032-03-01',{failArt:true})],{},brokenEvents)
assert(broken.children.some(n=>n.classes.has('protected')))
assert(!broken.children.some(n=>n.classes.has('launches25')))
assert(broken.children.some(n=>n.children.some(x=>x.text==='ATUALIZAÇÕES RECENTES')))
assert.equal(errors.length,1)
assert.equal(brokenEvents[0][0],'notice')
console.log('OK: renderização real do cabeçalho, cards, cores, filtro, relógio, comprar/registrar, expansão e Atualizações Recentes; escopo e lista adiada.')

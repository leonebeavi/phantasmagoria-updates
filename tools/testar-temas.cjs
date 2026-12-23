const fs=require('fs'),vm=require('vm'),assert=require('assert')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const path=process.argv[2],src=fs.readFileSync(path,'utf8')
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto})
vm.runInContext(src,ctx)
const tests=vm.runInContext(`
class Element{
 constructor(tag='div',opts={}){this.tag=tag;this.children=[];this.parentElement=null;this.cls=opts.cls||'';this.text=opts.text||'';this.value=opts.value||'';this.style={setProperty:(k,v)=>this.style[k]=v};this.attrs={};this.listeners={}}
 createEl(tag,opts){const el=new Element(tag,opts);el.parentElement=this;this.children.push(el);return el}
 createDiv(opts){return this.createEl('div',opts)}
 addClass(c){this.cls+=' '+c}
 empty(){this.children=[];this.text=''}
 setText(t){this.text=t}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 querySelector(c){for(const ch of this.children){if(ch.cls.split(' ').includes(c.slice(1)))return ch;const found=ch.querySelector(c);if(found)return found}return null}
 insertBefore(el,before){this.children.splice(this.children.indexOf(el),1);this.children.splice(this.children.indexOf(before),0,el)}
}
const makeForm=()=>{const form=new Element(),main=form.createDiv({cls:'ph-main154'}),side=form.createDiv({cls:'ph-side154'}),summary=formField(main.createDiv({cls:'ph-wide'}),'Resumo','','', 'textarea'),format=new Element('select');return {form,main,side,summary,format}}
const modal={app:{},persist(){}}
const checks=[]
function test(n,f){try{checks.push([n,!!f()])}catch(e){checks.push([n,false,e.stack])}}
test('nova coleção sem tema salva',()=>{const a=makeForm(),m={type:'collection',title:'Coleção de Teste'};const e=themeEditor30(modal,a.form,m,a.format,false,a.summary);e.save(m);return JSON.stringify(m.tags)==='[]'&&writeDoc(m,'').includes('Coleção de Teste')&&a.main.querySelector('.themeEditor30')!==null})
test('nova coleção com temas e rascunho; sem duração',()=>{const a=makeForm(),m={type:'collection',tags:['custom']};const e=themeEditor30(modal,a.form,m,a.format,false,a.summary);e.restore({themes30:['Sci-Fi','Ação','Longo']});e.save(m);return JSON.stringify(m.tags)==='["custom","tema/acao","tema/sci-fi"]'&&e.read().themes30.join()==='Ação,Sci-Fi'&&!a.side.querySelector('.durationEditor30')})
test('nova obra audiovisual salva duração, temas e metatema',()=>{const a=makeForm();a.format.value='Filme';const m={type:'work',format:'Filme'};const e=themeEditor30(modal,a.form,m,a.format,true,a.summary);e.restore({themes30:['Terror'],duration30:'148',estimate30:true});e.save(m);return m.durationMinutes===148&&m.durationEstimated===true&&m.tags.join()==='tema/terror,tema/longo'&&e.read().estimate30})
test('editar uma obra preserva os dados existentes',()=>{const a=makeForm();a.format.value='Filme';const m={type:'work',format:'Filme',durationMinutes:148,durationEstimated:true,durationSource30:'source',tags:['custom','tema/terror','tema/longo']};const e=themeEditor30(modal,a.form,m,a.format,true,a.summary);e.save(m);return m.durationSource30==='source'&&m.durationMinutes===148&&m.tags.join()==='custom,tema/terror,tema/longo'})
test('trocar para livro remove duração e usa páginas',()=>{const a=makeForm();a.format.value='Filme';const m={type:'work',format:'Filme',durationMinutes:148,durationEstimated:true};const e=themeEditor30(modal,a.form,m,a.format,true,a.summary);a.format.value='Livro';a.format.listeners.change();m.format='Livro';m.total=200;e.save(m);return !('durationMinutes' in m)&&m.tags.join()==='tema/curto'&&a.side.querySelector('.durationEditor30').style.display==='none'})
test('duração em horas/minutos sem aproximação na apresentação',()=>durationLabel30({durationMinutes:148,durationEstimated:true})==='2h 28min'&&durationLabel30({durationMinutes:60})==='1h'&&durationLabel30({durationMinutes:45})==='45min'&&durationLabel30({durationMinutes:119.8})==='2h')
test('indicador de duração com tooltip apenas quando estimada',()=>{const h=new Element(),field=(host,label,text,color)=>{const el=host.createDiv();el.createEl('small',{text:label});const v=el.createEl('span',{text});v.style.color=color;return v};const a=durationField30(h,{format:'Filme',durationMinutes:148,durationEstimated:true},field,'blue');const b=durationField30(h,{format:'Filme',durationMinutes:90},field,'blue');const c=durationField30(h,{format:'Livro',durationMinutes:148},field,'blue');return a.text==='2h 28min'&&a.parentElement.attrs.title==='Duração aproximada'&&a.style.color==='blue'&&!b.parentElement.attrs.title&&!c&&h.children.length===2})
checks
`,ctx)
const entry=src.slice(src.indexOf('class Entry extends Modal'),src.indexOf('function phone29()',src.indexOf('class Entry extends Modal')))
const review=src.slice(src.indexOf('class Review extends Modal'),src.indexOf('class Entry extends Modal'))
tests.push(['escopo de Entry e Review',entry.includes('const themeEdit30=')&&entry.includes('themeEdit30?.save(m)')&&!review.includes('themeEditor30')&&!src.includes('chosenThemes30')])
for(const [name,result,err] of tests) console.log(result?'PASS':'FAIL',name,err||'')
if(tests.some(t=>!t[1]))process.exitCode=1

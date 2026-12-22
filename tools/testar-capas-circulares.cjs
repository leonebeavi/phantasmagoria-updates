// Testa o código real de recorte e geração dos SVGs com objetos DOM/Vault simulados.
// A inspeção de pixels da interface requer Obsidian/iPadOS.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const between=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j)}
let modal,draws=[],blobs=[]
class Node{
 constructor(tag,opts={},parent=null){this.tag=tag;this.text=opts.text||'';this.parentElement=parent;this.children=[];this.attrs={};this.style={setProperty:(k,v)=>this.style[k]=v,removeProperty:k=>delete this.style[k]};this.dataset={};this.cls=opts.cls||''}
 createEl(tag,opts={}){const x=new Node(tag,opts,this);this.children.push(x);return x}
 createDiv(opts={}){return this.createEl('div',opts)}
 addClass(k){this.cls+=' '+k}
 setAttribute(k,v){this.attrs[k]=v}
 setText(s){this.text=s}
 getContext(){return {fillRect(){},drawImage:(...a)=>draws.push(a),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},createLinearGradient:()=>({addColorStop(){}})}}
 toBlob(fn,type){const b=new Blob(['test'],{type});blobs.push({w:this.width,h:this.height,type});fn(b)}
}
const context={Blob,URL,Uint8ClampedArray,Math,Modal:class{constructor(){this.contentEl=new Node('div');this.titleEl=new Node('h');modal=this}open(){}close(){this.onClose?.()}},Image:class{naturalWidth=800;naturalHeight=800;async decode(){}},Notice:class{constructor(msg){throw Error(msg)}},button:(host,text,fn)=>{const b=host.createEl('button',{text});b.onclick=fn;return b},document:{createElement:tag=>new Node(tag)},selectedArt261:new WeakMap(),media620:{}}
vm.createContext(context)
vm.runInContext(between('const artShapes270=','const touchFont=')+'\n'+between('const defaultArt14=','const oldComicArt213=')+'\n'+between('async function crop(app,blob,info,done){','// Relatório local.')+'\n'+between('async function syncArt271(v){','function guides240(){')+'\n;globalThis.a={artShape270,unitArt270,artRatio270,artRadius270,artOptions270,artShapes270,frameArt270,placeholder271,systemCover271,crop,syncArt271,defaultArt14};',context)
const a=context.a
async function main(){
 assert.equal(a.artShape270('circle'),'circle')
 assert.equal(a.artShape270('invalid'),'rectangle')
 assert.equal(a.artRatio270('circle'),'1')
 assert.equal(a.artRadius270('circle'),'50%')
 assert.equal(a.artRadius270('square'),'4px')
 const frame=new Node('div');a.frameArt270(frame,'circle');assert.equal(frame.dataset.artShape270,'circle')
 const items=new Map(),dirs=new Set()
 const vault={getFiles:()=>[...items.values()],getAbstractFileByPath:p=>items.get(p)||null,adapter:{exists:async p=>items.has(p)||dirs.has(p)},createFolder:async p=>dirs.add(p),create:async (p,content)=>items.set(p,{path:p,extension:'svg',content}),read:async f=>f.content}
 // Already supplied files must not be overwritten.
 const prior={path:'Sistema/Capas/Quadrado/Literatura.svg',extension:'svg',content:'personalizado'}
 items.set(prior.path,prior)
 context.hash141=()=>'';context.oldArtHashes271={};context.oldComicArt213={}
 await a.syncArt271(vault);await a.syncArt271(vault)
 assert.equal(items.size,33);assert.equal(items.get(prior.path).content,'personalizado')
 assert(dirs.has('Sistema/Capas/Círculo'))
 for(const cat of Object.keys(a.defaultArt14)){
  const file=items.get('Sistema/Capas/Círculo/'+cat+'.svg')
  assert(file);assert(a.systemCover271(file.path));assert(a.systemCover271(file.path.normalize('NFD')))
  assert.match(file.content,/width="400" height="400"/)
  assert.match(file.content,/<circle cx="200" cy="200" r="200"/)
  assert(!file.content.includes('<rect'))
  assert.match(a.placeholder271(cat,'rectangle','#fff'),/width="400" height="560"/)
  assert.match(a.placeholder271(cat,'square','#fff'),/width="400" height="400"/)
 }
 assert(!a.systemCover271('Anexos/Capas/Círculo/Literatura.svg'))
 const input=new Blob(['img'],{type:'image/jpeg'})
 let result
 await a.crop({},input,{preview150:true,shape267:'rectangle'},out=>result=out)
 const root=modal.contentEl
 const canvas=root.children.find(n=>n.tag==='canvas')
 const shapeBar=root.children.find(n=>n.cls.includes('cropShapes270'))
 const modeBar=root.children.find(n=>n.cls==='cropChoices270')
 const saveBar=root.children.find(n=>n.cls.includes('cropSave270'))
 assert.deepEqual(shapeBar.children.map(n=>n.text),['Retangular','Quadrado','Círculo'])
 assert.equal(canvas.height,1120);assert.equal(canvas.style.borderRadius,'6px')
 shapeBar.children[2].onclick()
 assert.equal(canvas.width,800);assert.equal(canvas.height,800);assert.equal(canvas.style.borderRadius,'50%')
 assert.equal(shapeBar.children[2].attrs['aria-pressed'],'true')
 modeBar.children[1].onclick()
 const last=draws.at(-1)
 assert(Math.hypot(last[3],last[4])<=704+1e-8,'Imagem inteira dentro do círculo no modo desfocado')
 shapeBar.children[1].onclick()
 assert.equal(canvas.style.borderRadius,'6px');assert.equal(canvas.height,800)
 shapeBar.children[2].onclick()
 await saveBar.children.at(-1).onclick()
 assert(result);assert.equal(a.artShapes270.get(result),'circle')
 assert.deepEqual(blobs.at(-1),{w:800,h:800,type:'image/jpeg'})
 const auto=await a.crop({},input,{auto150:true,shape267:'circle'})
 assert.equal(a.artShapes270.get(auto),'circle')
 // Forma não é gravada dentro do arquivo JPEG; a ficha conserva a propriedade.
 assert(src.includes("if(unitArt270(cover.shape)||k==='collection'&&cover.shapeExplicit)m.coverShape267=cover.shape"))
 assert(src.includes('portraitShape267:path.shape'))
 assert(src.includes('artShapeExplicit270:cover?.shapeExplicit'))
 assert(src.includes('coverShape267:artShape270(m.coverShape267||art&&artShapes270.get(art))'))
 assert(src.includes('.artFrame270.artFrame270[data-art-shape270="circle"]{border-radius:50%!important}'))
 console.log('OK: 3 formas, 33 SVGs, recorte real com 2 modos, prévia circular, máscara reversível, metadados, arquivos antigos preservados.')
}
main().catch(e=>{console.error(e);process.exitCode=1})

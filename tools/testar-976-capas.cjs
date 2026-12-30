'use strict'
const fs=require('node:fs'),{chromium}=require('playwright')
const read=p=>fs.readFileSync(p,'utf8')
const fixture=read(__dirname+'/testar-800-interface.cjs')
const harness=fixture.split('const harness=String.raw`')[1].split('\n`')[0]
const launch=fixture.split('const launch=String.raw`')[1].split('window.fixture=')[0]
async function check(){
 const f={path:'Teste.md',basename:'Teste'},m={title:'Teste',type:'work',format:'Série',season:3,seasons:{1:12,2:13,3:13,4:10},seasonPositions:{1:12,2:13},position:0,total:13,cover:'geral.jpg'}
 const x={f,m},app=d.app
 const expect=(v,label)=>{if(!v)throw Error(label)}
 Object.assign(app.vault,{getAbstractFileByPath:path=>path&&path.endsWith('.jpg')?{path,extension:'jpg'}:null,getResourcePath:()=>document.createElement('canvas').toDataURL(),read:async()=>raw})
 for(let i=1;i<=4;i++)saveSeasonArt976(m,i,{value:i+'.jpg',shape:'portrait'})
 const diagnosis={...m,cover:'',showSeasonCovers976:true}
 expect(!missing170(diagnosis,f).includes('capa')&&missing170(diagnosis,f).includes('idioma'),'diagnóstico por temporada')
 expect(missing170({...diagnosis,showSeasonCovers976:false},f).includes('capa'),'diagnóstico comum')
 expect(localCoverPaths978(diagnosis,f,v=>({path:v.cover})).length===4,'capas em uso')
 const front=()=>seasonFront976(app,x).m.cover
 expect(front()==='geral.jpg','desligada')
 m.showSeasonCovers976=true
 expect(front()==='3.jpg','próxima')
 m.position=2
 expect(front()==='3.jpg','em andamento')
 m.position=13
 expect(front()==='4.jpg','avanço')
 m.seasonPositions[4]=10
 expect(front()==='4.jpg','concluída')
 saveSeasonArt976(m,4,{value:''})
 expect(front()==='geral.jpg','sem capa')
 m.position=0;delete m.seasonPositions[4]
 const raw='---\n'+JSON.stringify(m)+'\n---\n'
 const root=document.body.createDiv({cls:'ph-home'})
 panel174(root,d,f,m,async()=>raw)
 await new Promise(r=>setTimeout(r,80))
 expect(root.querySelectorAll('.seasonPoster976 img').length===3,'miniaturas '+root.innerText.slice(0,65))
 expect(root.querySelector('.number17:not(.seasonPoster976)')?.textContent==='T04','número')
 const card=root.createEl('button'),pile=card.createDiv({cls:'lift1512'})
 pile.createDiv({cls:'ph-art',text:front()})
 seasonDeck976(d,card,x,(host,row)=>host.setText(row.m.cover),new AbortController().signal)
 expect(pile.classList.contains('stack162')&&pile.textContent.includes('3.jpg'),'pilha '+pile.className+' '+pile.textContent)
 const editor=new Entry(d,'work',f)
 document.body.append(editor.modalEl)
 await editor.onOpen()
 const toggle=editor.contentEl.querySelector('.seasonSwitch976 input')
 expect(toggle?.checked,'opção '+notifications.join(' '))
 const label=toggle.closest('label'),side=editor.contentEl.querySelector('.ph-side154')
 const rect=toggle.getBoundingClientRect(),caption=label.querySelector('span').getBoundingClientRect()
 expect(side.contains(label)&&side.querySelector('.v-cover').nextElementSibling===label,'posição na coluna de capa')
 expect(rect.width>=14&&rect.width<=22&&rect.height===rect.width&&caption.width>60&&caption.left>=rect.right,'controle e texto visíveis '+[rect.width,rect.height,caption.width])
 expect(!editor.contentEl.querySelector('.ph-fields>.seasonSwitch976'),'sem faixa')
 let saved
 app.vault.process=async(file,cb)=>{saved=cb(raw)}
 toggle.click()
 const btn=[...editor.contentEl.querySelectorAll('button')].find(b=>b.textContent.includes('Salvar'))
 expect(btn,'salvar')
 btn.click()
 await new Promise(r=>setTimeout(r,190))
 expect(saved&&!splitDoc(saved).m.showSeasonCovers976&&splitDoc(saved).m.seasonCovers976[3]==='3.jpg','persistência '+notifications.join(' '))
 await editSeason20(d,f,3)
 expect(document.querySelector('.seasonCoverEditor976 img'),'editor '+notifications.join(' '))
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1280,1024,390]){
 const p=await b.newPage({viewport:{width,height:900}})
 await p.setContent('<main></main>')
 await p.addStyleTag({content:read(process.argv[3]||'core/phantasmagoria.css')})
 const source=read(process.argv[2]||'core/main.js')
 const seasonStyle=source.slice(source.lastIndexOf("root.createEl('style'",source.indexOf(".ph-home .seasons17{display:grid")),source.indexOf("\n`})",source.indexOf(".ph-home .seasons17{display:grid"))).split("`")[1]
 await p.addStyleTag({content:seasonStyle})
 const style=source.slice(source.indexOf(" const sheet=document.createElement('style')",source.indexOf('module.exports=class Diary')),source.indexOf(' document.head.appendChild(sheet)'))
 const diagnose=source.split('\n').find(x=>x.includes('const creators682='))+'\n'+source.slice(source.indexOf(' function missing170('),source.indexOf(' return missing\n',source.indexOf(' function missing170(')))+' return missing}\n'
 const program=harness+'\nObject.assign(obs,{parseYaml:JSON.parse,stringifyYaml:JSON.stringify});return (async()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n'+launch+'\n'+diagnose+'\nreturn ('+check+')()})()'
 await p.evaluate(program=>new Function('icons','touch',program)({},innerWidth<1200),program)
 await p.evaluate(()=>{
  document.querySelectorAll('.modal').forEach(e=>e.remove())
  const root=document.querySelector('.seasons17')
  root.style.maxWidth='640px'
  root.querySelectorAll('details').forEach(e=>e.open=false)
 })
  p.setDefaultTimeout(2500)
 const card=p.locator('details.season17').first(),poster=card.locator('.seasonPoster976')
 const box=await card.boundingBox(),art=await poster.boundingBox()
 console.log(width,box.height,art.width,art.height,box.y-art.y)
 if(art.width<59||art.y>=box.y||art.y+art.height<=box.y+box.height)throw Error('Sobreposição')
 await p.mouse.move(art.x+art.width/2,art.y+art.height/2)
 await p.waitForTimeout(360)
 if((await poster.boundingBox()).width<=art.width)throw Error('Hover')
 await p.mouse.click(art.x+art.width/2,art.y+art.height/2)
 if(!await card.evaluate(e=>e.open))throw Error('Abrir temporada')
 await p.mouse.move(0,0)
 await p.waitForTimeout(340)
 const first=await card.locator('.ep17').first().boundingBox()
 if(first.y<art.y+art.height)throw Error('Colisão com episódio')
 await p.close()
 }
 console.log('Capas por temporada OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})

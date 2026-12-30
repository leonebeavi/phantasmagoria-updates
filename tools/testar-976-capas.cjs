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
 await editor.onOpen()
 const toggle=editor.contentEl.querySelector('.seasonSwitch976 input')
 expect(toggle?.checked,'opção '+notifications.join(' '))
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
 for(const width of [1024,390]){
 const p=await b.newPage({viewport:{width,height:900}})
 await p.setContent('<main></main>')
 await p.addStyleTag({content:read(process.argv[3]||'core/phantasmagoria.css')})
 const program=harness+'\nObject.assign(obs,{parseYaml:JSON.parse,stringifyYaml:JSON.stringify});return (async()=>{\n'+read(process.argv[2]||'core/main.js')+'\n'+launch+'\nreturn ('+check+')()})()'
 await p.evaluate(program=>new Function('icons','touch',program)({},true),program)
 await p.close()
 }
 console.log('Capas por temporada OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})

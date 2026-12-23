const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
let now='2026-12-23T12:00:00'
class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return +new Date(now)}}
class El{
 constructor(tag='div',o={}){this.tag=tag;this.text=o.text||'';this.value=o.value??'';this.children=[];this.parentElement=null;this.attrs={...o.attr};this.style={setProperty:(k,v)=>this.style[k]=v,removeProperty:k=>delete this.style[k]};this.classes=new Set((o.cls||'').split(' ').filter(Boolean));this.classList={add:(...x)=>x.forEach(k=>this.classes.add(k)),toggle:(x,y)=>y?this.classes.add(x):this.classes.delete(x),contains:x=>this.classes.has(x),remove:(...x)=>x.forEach(k=>this.classes.delete(k))};this.isConnected=true}
 get options(){return this.children.filter(e=>e.tag==='option')}get childElementCount(){return this.children.length}
 get textContent(){return this.text+this.children.map(e=>e.textContent).join('')}set textContent(v){this.text=v;this.empty(false)}
 createEl(t,o){const e=new El(t,o);this.children.push(e);e.parentElement=this;return e}createDiv(o){return this.createEl('div',o)}createSpan(o){return this.createEl('span',o)}
 addClass(...x){this.classList.add(...x)}removeClass(x){this.classList.remove(x)}setText(t){this.textContent=t}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
 disconnect(){this.isConnected=false;for(const c of this.children)c.disconnect()} empty(clear=true){for(const c of this.children)c.disconnect();this.children=[];if(clear)this.text=''}
 remove(){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.disconnect()}
 all(fn){return [...(fn(this)?[this]:[]),...this.children.flatMap(x=>x.all(fn))]}querySelectorAll(s){return this.all(e=>e.classes.has(s.slice(1)))}
 closest(s){for(let x=this;x;x=x.parentElement)if(s.split(',').some(v=>x.classes.has(v.trim().slice(1))))return x;return null}
 addEventListener(){} removeEventListener(){}
}

let modal;const notices=[];const stub={Plugin:class{},Modal:class{constructor(){this.modalEl=new El('div',{cls:'modal'});this.titleEl=this.modalEl.createEl('h3');this.contentEl=this.modalEl.createDiv();modal=this}open(){this.opened=true}close(){this.opened=false}},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{},Notice:class{constructor(s){notices.push(s)}},setIcon:()=>{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date:FakeDate,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,getModal:()=>modal,notices,setNow:s=>{now=s}})
vm.runInContext(fs.readFileSync(process.argv[2]||'main.320.js','utf8'),ctx)
;(async()=>await vm.runInContext(String.raw`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const prior={type:'work',title:'Guerreiras Mágicas de Rayearth (2026)',format:'Anime',status:states[1],season:1,total:10,seasons:{1:10},position:10,seasonPositions:{1:10},rating:4.5,release:'2026',finished:'2026-12-21'}
 const m=JSON.parse(JSON.stringify(prior)),f={path:'Obras/Rayearth - Teste.md',basename:'Rayearth - Teste'}
 const s=[{number:2,release:'2027-01-06',episodes:[{number:1,release:'2027-01-06'}]}]
 assert(series260(m,s));assert(!series260(m,s))
 const a=seasonStats174(m);eq([a.n,a.availableT,a.rows[1].t],[10,10,null]);assert.equal(effectiveSeriesStatus320(m),states[1]);assert(!nextEpisode200(m))
 eq(m.completedBefore20,{1:10,2:0});assert.equal(m.rating,4.5)
 const events=internalLaunches320([{f,m}]);eq(events.map(x=>[x.launch320?.key,x.launchInfo320.phase,x.launchInfo320.date]),[['T2','future','2027-01-06']])
 assert.equal(queueIdentity320(events[0]),f.path+'#ph-launch:T2');assert(!extraEpisodes200(m).length)
 assert.throws(()=>assertReleasedProgress320(m,2,1),/não lançados/)
 assert.throws(()=>data262(m,{n:11,date:'2026-12-23'}),/episódios disponíveis/)
 const body='\nTexto de teste preservado.\n\n'+block('2026-12-21',states[1],'Registro fictício',{season:1,n:10,total:10,u:'Episódios',time:'12:00',checked22:Array.from({length:10},(_,i)=>i+1)})
 let raw='---\n'+JSON.stringify(m)+'\n---\n'+body
 const core={app:{vault:{process:async(f,fn)=>{raw=fn(raw)}}},refresh(){}}
 await assert.rejects(toggle22(core,f,2,1,true),/não foi lançado/)
 setNow('2027-01-06T12:00:00')
 eq([nextEpisode200(m).sn,nextEpisode200(m).ep],[2,1])
 assert.equal(effectiveSeriesStatus320(m),states[0]);assert.equal(seasonStats174(m).availableT,11)
 assert.equal(internalLaunches320([{f,m}])[0].launchInfo320.phase,'today')
 await toggle22(core,f,2,1,true)
 let updated=splitDoc(raw);eq([seasonStats174(updated.m).n,seasonStats174(updated.m).availableT,updated.m.rating],[11,11,4.5]);assert(updated.body.includes(body.trim()));assert.equal(history(updated.body).length,2)
 assert(!nextEpisode200(updated.m));assert.equal(updated.m.status,states[1]);assert(!internalLaunches320([{f,m:updated.m}]).length)
 // A data de estreia é inferida sem gravá-la na temporada. Correção pontual e remoção.
 const synthetic={type:'work',format:'Série',title:'Fixture sem dados pessoais',status:states[2],season:1}
 assert(series260(synthetic,[{number:1,episodes:[{number:1,release:'2027-01'},{number:2,release:'2099-12-31'},{number:3,releaseStatus:'announced'}]}]))
 assert.equal(seasonDate320(synthetic,1),'2027-01');assert(!synthetic.seasonReleases320?.[1])
 assert(!episodeAvailable320(synthetic,1,1));assert(!episodeAvailable320(synthetic,1,2));assert(!episodeAvailable320(synthetic,1,3))
 assert(series260(synthetic,[{number:1,episodes:[{number:1,release:'2027-01',releaseStatus:'released'}]}]));assert(episodeAvailable320(synthetic,1,1));assert(!episodeAvailable320(synthetic,1,2))
 assert(series260(synthetic,[{number:1,episodes:[{number:2,release:null}]}]));assert(!synthetic.episodeReleases?.[1]?.[2]);assert(!extraEpisodes200(synthetic).length)
 assert(!series260(synthetic,[{number:1,episodes:[{number:2,release:null}]}]))
 const legacy={type:'work',format:'Anime',status:states[2],season:1,total:2,seasons:{1:2}}
 assert.equal(seasonStats174(legacy).availableT,2);assert.equal(nextEpisode200(legacy).ep,1);assert(!extraEpisodes200(legacy).length)
 const separate={...synthetic,seasonReleases320:{1:'2099-01-01'},episodeReleases:{1:{1:'2099-01-01',2:'2099-01-02'}}}
 eq(internalLaunches320([{f,m:separate}]).map(x=>x.launch320.key),['T1','T1E2'])
 const noDates={...synthetic,seasonReleases320:{},episodeReleases:{},seasonReleaseStatus320:{1:'announced'}}
 assert.equal(internalLaunches320([{f,m:noDates}]).length,0)
 setNow('2026-12-23T12:00:00')
 let baseRaw='---\n'+JSON.stringify(prior)+'\n---\n'+body
 const pf={...f,stat:{mtime:1,size:baseRaw.length}}
 const v={configDir:'.obsidian',adapter:{exists:async()=>false},getMarkdownFiles:()=>[pf],getFiles:()=>[pf],cachedRead:async()=>baseRaw,getAbstractFileByPath:p=>p===pf.path?pf:null}
 const app={vault:v,metadataCache:{getFirstLinkpathDest:()=>null}}
 const pc={app,settings:{}}
 let correction={schema:'phantasmagoria/1',fixes:[{id:fixId260(pf.path,baseRaw,['seasons','$replace']),source:'https://example.org/catalogue',replace:true,set:{seasons:s}}]}
 const plan=await plan260(pc,JSON.stringify(correction));assert.equal(plan.changes.length,1);assert.equal(splitDoc(plan.changes[0].after).body,splitDoc(baseRaw).body)
 baseRaw=plan.changes[0].after;pf.stat={mtime:2,size:baseRaw.length}
 const repeat=await plan260(pc,JSON.stringify(correction));assert.equal(repeat.changes.length,0)
 // Editar a data via modal real em DOM simulado; salvar e remover.
 let uiRaw=baseRaw;const editor={app:{vault:{read:async()=>uiRaw,process:async(f,fn)=>{uiRaw=fn(uiRaw)}}},refresh(){}}
 await editSeason20(editor,pf,2);let dialog=getModal();assert(dialog.opened,notices.join('; '))
 const input=label=>dialog.contentEl.all(x=>x.tag==='label'&&x.children[0]?.text===label)[0]?.children[1]
 assert(input('Lançamento da Temporada'));input('Lançamento da Temporada').value='07/01/2027'
 const episode=dialog.contentEl.all(x=>x.attrs['aria-label']==='Lançamento do episódio 1')[0];assert(episode);episode.value='07/01/2027';episode.oninput()
 await dialog.contentEl.all(x=>x.tag==='button'&&x.text==='Salvar')[0].onclick()
 assert(!dialog.opened,notices.join('; '));let edit=splitDoc(uiRaw);assert.equal(edit.m.seasonReleases320[2],'2027-01-07');assert.equal(edit.m.episodeReleases[2][1],'2027-01-07');assert.equal(edit.body,splitDoc(baseRaw).body)
 await editSeason20(editor,pf,2);dialog=getModal();input('Lançamento da Temporada').value='';const ep2=dialog.contentEl.all(x=>x.attrs['aria-label']==='Lançamento do episódio 1')[0];ep2.value='';ep2.oninput();await dialog.contentEl.all(x=>x.tag==='button'&&x.text==='Salvar')[0].onclick()
 edit=splitDoc(uiRaw);assert(!edit.m.seasonReleases320[2]);assert(!edit.m.episodeReleases[2]?.[1]);assert.equal(edit.body,splitDoc(baseRaw).body)
 console.log('PASS edição manual de estreia e episódio, remoção de datas e preservação do histórico (DOM simulado)')
 console.log('PASS planejamento do importador e reimportação idempotente, histórico byte a byte')
 let pack={schema:'phantasmagoria/1',fixes:[{id:'a'.repeat(64),source:'https://example.org/catalogue',replace:true,set:{seasons:s}}]}
 validPack260(JSON.stringify(pack));pack.fixes[0].set.seasons=[{number:2,release:'2027-02-30'}];assert.throws(()=>validPack260(JSON.stringify(pack)))
 console.log('PASS Rayearth: estreia, deduplicação, disponibilidade, retomar, registro, histórico, notas; atualização parcial, remoção, datas imprecisas, anúncios sem data e retrocompatibilidade')
})()`,ctx))().catch(e=>{console.error(e);process.exitCode=1})
